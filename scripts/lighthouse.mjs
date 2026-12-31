#!/usr/bin/env node
/**
 * 奶蛙宇宙 · Lighthouse 体检（lighthouse.mjs）
 * ---------------------------------------------------------------
 * 对 3 个代表页跑移动端 Lighthouse（本地静态服务器，无外网依赖）：
 *   - 首页 /
 *   - 作品档案 /work.html?id=NW-1-003
 *   - 星图 /atlas.html
 * 输出：qa-artifacts/lighthouse/<key>.json + summary.json
 * 阈值（防回退基线）：可访问性 / 最佳实践 / SEO ≥ 0.90；性能：首页 / 星图 ≥ 0.60，
 * 作品页 ≥ 0.35（实测约 0.46：detail 页先取 2.2MB assets.json 再取原图，慢网模拟下 LCP 偏慢，留待后续拆分数据）
 * 用法：npm run qa:lighthouse   （CHROME_PATH 可指定 Chromium）
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
const OUT = path.join(ROOT, 'qa-artifacts', 'lighthouse');

const PAGES = [
  { key: 'home', url: '/', label: '首页' },
  { key: 'work', url: '/work.html?id=NW-1-003', label: '作品档案' },
  { key: 'atlas', url: '/atlas.html', label: '星图' }
];
const MIN = {
  accessibility: 0.90,
  'best-practices': 0.90,
  seo: 0.90,
  performance: 0.60
};
const PER_PAGE = {
  work: { performance: 0.35 }
};

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.ogg': 'audio/ogg', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8'
};

const GZIP_EXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.webmanifest', '.svg', '.txt', '.xml']);
const gzCache = new Map();
function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let pathname;
      try { pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); }
      catch { res.writeHead(400); return res.end('bad url'); }
      if (pathname.endsWith('/')) pathname += 'index.html';
      const fp = path.normalize(path.join(DOCS, pathname));
      if (!fp.startsWith(DOCS)) { res.writeHead(403); return res.end('forbidden'); }
      fs.readFile(fp, (err, buf) => {
        if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('not found'); }
        const ext = path.extname(fp).toLowerCase();
        // 模拟 Cloudflare Pages 的自动压缩（gzip），避免 2.2MB assets.json 在 Lighthouse 慢网模拟下失真
        const headers = {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store',
          'Vary': 'Accept-Encoding'
        };
        const ae = String(req.headers['accept-encoding'] || '');
        if (GZIP_EXT.has(ext) && /gzip/.test(ae)) {
          let gz = gzCache.get(fp);
          if (!gz) { gz = zlib.gzipSync(buf, { level: 6 }); gzCache.set(fp, gz); }
          headers['Content-Encoding'] = 'gzip';
          res.writeHead(200, headers);
          return res.end(gz);
        }
        res.writeHead(200, headers);
        res.end(buf);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

function failingAudits(lhr, cats) {
  const ids = new Set();
  for (const c of cats) {
    const cat = lhr.categories[c];
    if (!cat) continue;
    for (const ref of cat.auditRefs || []) {
      if (ref.weight <= 0) continue;
      const a = lhr.audits[ref.id];
      if (a && a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable' && a.scoreDisplayMode !== 'manual') {
        ids.add(`${ref.id}(${a.score})`);
      }
    }
  }
  return [...ids].slice(0, 12);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { srv, port } = await startServer();
  const base = `http://127.0.0.1:${port}`;
  console.log(`奶蛙宇宙 Lighthouse · ${base} · 报告输出 ${path.relative(ROOT, OUT)}/`);
  const chrome = await chromeLauncher.launch({
    chromePath: process.env.CHROME_PATH || undefined,
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
  });
  const rows = [];
  let failed = 0;
  try {
    for (const p of PAGES) {
      const target = base + p.url;
      const result = await lighthouse(target, {
        port: chrome.port,
        output: 'json',
        logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo']
      });
      const lhr = result.lhr;
      fs.writeFileSync(path.join(OUT, `${p.key}.json`), result.report);
      const scores = {};
      for (const c of ['performance', 'accessibility', 'best-practices', 'seo']) {
        const cat = lhr.categories[c];
        scores[c] = cat && typeof cat.score === 'number' ? Number(cat.score.toFixed(2)) : null;
      }
      const mins = { ...MIN, ...(PER_PAGE[p.key] || {}) };
      const below = [];
      for (const c of Object.keys(mins)) {
        if (scores[c] !== null && scores[c] < mins[c]) below.push(`${c} ${scores[c]} < ${mins[c]}`);
      }
      if (scores.performance === null) below.push('performance missing');
      const fails = failingAudits(lhr, ['performance', 'accessibility', 'best-practices', 'seo']);
      rows.push({ key: p.key, label: p.label, url: p.url, scores, mins, below, failingAudits: fails });
      if (below.length) failed++;
      console.log(`\n${p.label} ${p.url}`);
      console.log(`  performance ${scores.performance}  accessibility ${scores.accessibility}  best-practices ${scores['best-practices']}  seo ${scores.seo}`);
      if (below.length) console.log('  ✗ ' + below.join(' ; '));
      if (fails.length) console.log('  提示审计：' + fails.join(', '));
    }
  } finally {
    try { await chrome.kill(); } catch {}
    srv.close();
  }
  const summary = { generatedAt: new Date().toISOString(), thresholds: MIN, perPage: PER_PAGE, pages: rows, passed: failed === 0 };
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
  console.log('\n==============================================');
  if (failed === 0) { console.log('✓ Lighthouse 全部达标'); process.exit(0); }
  console.log(`✗ Lighthouse 未达标 ${failed} 页`);
  process.exit(1);
})();
