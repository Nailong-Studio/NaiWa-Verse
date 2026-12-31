#!/usr/bin/env node
/**
 * 奶蛙宇宙 · 前端质量门禁（qa.mjs）
 * ---------------------------------------------------------------
 * 在本地起一个只读静态服务器（docs/），用真实 Chromium 做三件事：
 *   1. 矩阵巡检：9 个页面 × 360 / 768 / 1440 三档视口
 *      - 控制台 error / pageerror / 同源请求失败 必须为 0
 *      - 横向溢出（scrollWidth 超出视口）必须为 0
 *      - 注入 axe-core 跑 WCAG 2.0/2.1 A+AA，serious / critical 必须为 0
 *      - 关键页面留存视口截图到 qa-artifacts/screens/
 *   2. 交互回归：全站搜索（Pagefind 全文 + 最近搜索 + 空态）、作品馆灯箱（开→→→Esc）
 *   3. 长文阅读：前世今生边注浮层、专注阅读、阅读进度、J/K 里程碑导航
 *   4. 离线外壳：Service Worker 安装、接管、离线打开作品馆与前世今生
 * 依赖：playwright、axe-core（npm ci 后先跑 npm run build:search 生成 docs/pagefind/）
 * 用法：npm run qa        （可用 CHROME_PATH 指定浏览器，CI 用 Playwright 自带 Chromium）
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
const OUT = path.join(ROOT, 'qa-artifacts');
const SCREENS = path.join(OUT, 'screens');
const AXE_SRC = fs.readFileSync(path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.wasm': 'application/wasm'
};

const VIEWPORTS = [
  { name: 'mobile', width: 360, height: 780 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 }
];
const PAGES = [
  { path: '/', key: 'home' },
  { path: '/work.html?id=NW-1-003', key: 'work' },
  { path: '/atlas.html', key: 'atlas' },
  { path: '/history.html', key: 'history' },
  { path: '/family.html', key: 'family' },
  { path: '/friends.html', key: 'friends' },
  { path: '/collect.html', key: 'collect' },
  { path: '/links.html', key: 'links' },
  { path: '/404.html', key: '404' }
];
const SHOT_KEYS = new Set(['home', 'work', 'atlas', 'history']);
const SW_VERSION = (fs.readFileSync(path.join(DOCS, 'sw.js'), 'utf8').match(/const VERSION = '([^']+)'/) || [])[1] || '';

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let pathname;
      try { pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); }
      catch { res.writeHead(400); return res.end('bad url'); }
      if (pathname.endsWith('/')) pathname += 'index.html';
      const fp = path.normalize(path.join(DOCS, pathname));
      const rel = path.relative(DOCS, fp);
      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) { res.writeHead(403); return res.end('forbidden'); }
      fs.readFile(fp, (err, buf) => {
        if (err) {
          let body = 'not found';
          try { body = fs.readFileSync(path.join(DOCS, '404.html')); } catch {}
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          return res.end(body);
        }
        res.writeHead(200, {
          'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream',
          'Cache-Control': 'no-store'
        });
        res.end(buf);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

const failures = [];
const results = { generatedAt: new Date().toISOString(), swVersion: SW_VERSION, matrix: [], functional: {}, failures };
function check(ok, label, detail) {
  if (!ok) failures.push(detail ? `${label}: ${detail}` : label);
  return ok;
}
function line(ok, msg) { console.log(`${ok ? '  ✓' : '  ✗'} ${msg}`); }

async function runMatrix(browser, base) {
  console.log('\n[1/5] 页面矩阵（9 页 × 3 视口）· 控制台 / 溢出 / axe WCAG A+AA');
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
    for (const pgInfo of PAGES) {
      const page = await ctx.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('requestfailed', (req) => {
        const f = req.failure();
        if (f && !/ERR_ABORTED/.test(f.errorText) && req.url().startsWith(base)) errors.push(`requestfailed: ${req.url()} (${f.errorText})`);
      });
      let row = { viewport: vp.name, page: pgInfo.key, url: pgInfo.path, overflow: null, axe: null, errors };
      try {
        await page.goto(base + pgInfo.path, { waitUntil: 'load', timeout: 45000 });
        // 入场动画（.rv-item）初始 opacity:0，滚动到视口才加 .in；先让全页进入「已显示」终态，
        // 否则 axe 会把屏幕外尚未揭示的文字按 0.x 透明度算对比度（误报）。等待过渡结束后再巡检。
        await page.evaluate(() => {
          document.querySelectorAll('.rv-item').forEach((el) => { el.style.transitionDelay = '0ms'; el.classList.add('in'); });
        });
        await page.waitForTimeout(pgInfo.key === 'atlas' ? 1400 : 1050);
        if (SHOT_KEYS.has(pgInfo.key) && (vp.name === 'mobile' || vp.name === 'desktop')) {
          await page.screenshot({ path: path.join(SCREENS, `${vp.name}-${pgInfo.key}.png`) });
        }
        const overflow = await page.evaluate(() => Math.max(
          document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0
        ) - window.innerWidth);
        row.overflow = overflow;
        const skip = await page.evaluate(() => {
          const a = document.querySelector('.nv-skip');
          const target = a ? document.querySelector(a.getAttribute('href')) : null;
          return { present: !!a, target: !!target, text: a ? a.textContent.trim() : '' };
        });
        row.skip = skip;
        if (pgInfo.key !== '404') check(skip.present && skip.target && skip.text.length > 0, `${vp.name}/${pgInfo.key} skip link present`, JSON.stringify(skip));
        if (vp.name === 'desktop' && pgInfo.key === 'home') {
          await page.keyboard.press('Tab');
          const focused = await page.evaluate(() => {
            const el = document.activeElement;
            const r = el ? el.getBoundingClientRect() : null;
            return { cls: el ? String(el.className) : '', tag: el ? el.tagName : '', visible: !!r && r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 };
          });
          check(/nv-skip/.test(focused.cls) && focused.visible, 'desktop/home first Tab reveals skip link', JSON.stringify(focused));
          await page.keyboard.press('Enter');
          await page.waitForTimeout(120);
          const jumped = await page.evaluate(() => ({ hash: location.hash, id: document.activeElement ? document.activeElement.id : '' }));
          row.skipJump = jumped;
          check(jumped.hash === '#nv-main' && jumped.id === 'nv-main', 'desktop/home skip link jumps to main target', JSON.stringify(jumped));
        }
        await page.addScriptTag({ content: AXE_SRC });
        const axeRes = await page.evaluate(async () => {
          const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
          return r.violations.map((v) => ({
            id: v.id, impact: v.impact, help: v.help,
            nodes: v.nodes.length,
            targets: v.nodes.slice(0, 3).map((n) => n.target.join(' '))
          }));
        });
        const serious = axeRes.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        row.axe = {
          totalViolations: axeRes.length,
          totalNodes: axeRes.reduce((a, v) => a + v.nodes, 0),
          blocking: serious
        };
        const ok = errors.length === 0 && overflow <= 1 && serious.length === 0;
        results.matrix.push(row);
        line(ok, `${vp.name.padEnd(7)} ${pgInfo.key.padEnd(8)} errors=${errors.length} overflow=${overflow}px axe(serious/critical)=${serious.reduce((a, v) => a + v.nodes, 0)}`);
        if (!ok) {
          if (errors.length) console.log('      ' + errors.slice(0, 4).join('\n      '));
          if (overflow > 1) console.log(`      overflow ${overflow}px`);
          for (const v of serious) console.log(`      axe ${v.id} ×${v.nodes}: ${v.targets.join(' | ')}`);
        }
        check(errors.length === 0, `${vp.name}/${pgInfo.key} console errors`, errors.slice(0, 3).join(' ; '));
        check(overflow <= 1, `${vp.name}/${pgInfo.key} horizontal overflow`, `${overflow}px`);
        check(serious.length === 0, `${vp.name}/${pgInfo.key} axe serious/critical`, serious.map((v) => v.id).join(','));
      } catch (e) {
        row.error = String(e && e.message || e);
        results.matrix.push(row);
        line(false, `${vp.name.padEnd(7)} ${pgInfo.key.padEnd(8)} EXCEPTION ${row.error}`);
        check(false, `${vp.name}/${pgInfo.key} visit`, row.error);
      }
      await page.close();
    }
    await ctx.close();
  }
}

async function runPalette(browser, base) {
  console.log('\n[2/5] 全站搜索：Pagefind 全文 / 最近搜索 / 空态');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const out = { pagefind: false, recent: false, emptyState: false, screenshot: 'screens/palette-pagefind.png' };
  try {
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.waitForTimeout(400);
    await page.evaluate(() => window.NV.openPalette());
    await page.waitForSelector('#nvPalInput', { state: 'visible' });
    await page.fill('#nvPalInput', '蒙娜丽莎');
    await page.waitForSelector('#nvPal .nv-pal-pf-item', { timeout: 8000 });
    const pfText = await page.locator('#nvPal .nv-pal-pf-item').first().innerText();
    out.pagefind = /前世今生/.test(pfText) && /蒙娜丽莎/.test(pfText);
    await page.screenshot({ path: path.join(OUT, 'screens', 'palette-pagefind.png') });
    // 点击全文结果 → 写入最近搜索并跳转
    await page.locator('#nvPal .nv-pal-pf-item').first().click();
    await page.waitForURL('**/history.html', { timeout: 5000 });
    out.navigatedTo = page.url();
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.waitForTimeout(400);
    await page.evaluate(() => window.NV.openPalette());
    await page.waitForTimeout(250);
    const chips = await page.locator('#nvPal .nv-pal-hot button').allInnerTexts();
    out.recentChips = chips;
    out.recent = chips.includes('蒙娜丽莎');
    // 空态：同步与全文都搜不到
    await page.fill('#nvPalInput', '不存在的词xyz');
    await page.waitForSelector('#nvPal .nv-pal-empty', { timeout: 8000 });
    const emptyText = await page.locator('#nvPal .nv-pal-empty').innerText();
    out.emptyState = /没找到/.test(emptyText) && /在星图搜索/.test(emptyText);
  } catch (e) {
    out.error = String(e && e.message || e);
  }
  line(out.pagefind, `Pagefind 全文：「蒙娜丽莎」→ 前世今生（${out.pagefind}）`);
  line(out.emptyState, `空态提示 + 星图兜底链接（${out.emptyState}）`);
  line(out.recent, `最近搜索芯片（${(out.recentChips || []).slice(0, 3).join(' / ')}）`);
  line(errors.length === 0, `面板无 JS 异常（${errors.length}）`);
  check(out.pagefind, 'palette Pagefind full-text', out.error || '');
  check(out.emptyState, 'palette empty state', out.error || '');
  check(out.recent, 'palette recent searches', out.error || '');
  check(errors.length === 0, 'palette pageerror', errors.join('; '));
  results.functional.palette = out;
  await ctx.close();
}

async function runLightbox(browser, base) {
  console.log('\n[3/5] 作品馆灯箱：打开 → 方向键翻图 → Esc 关闭');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const out = { opened: false, navigated: false, closed: false, firstTitle: '', nextTitle: '' };
  try {
    await page.goto(base + '/work.html?id=NW-1-003', { waitUntil: 'load' });
    await page.waitForTimeout(500);
    await page.locator('.art-main').first().click();
    await page.waitForSelector('.glightbox-container', { timeout: 5000 });
    await page.waitForTimeout(600);
    const visible = async () => page.evaluate(() => {
      const el = document.querySelector('.glightbox-container');
      return !!el && getComputedStyle(el).opacity !== '0' && getComputedStyle(el).display !== 'none';
    });
    out.opened = await visible();
    out.firstTitle = (await page.locator('.gslide.current .gslide-title').allInnerTexts())[0] || '';
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(700);
    out.nextTitle = (await page.locator('.gslide.current .gslide-title').allInnerTexts())[0] || '';
    out.navigated = !!out.nextTitle && out.nextTitle !== out.firstTitle;
    await page.keyboard.press('Escape');
    await page.waitForTimeout(800);
    out.closed = !(await visible());
  } catch (e) {
    out.error = String(e && e.message || e);
  }
  line(out.opened, `灯箱打开（${out.firstTitle || '无标题'}）`);
  line(out.navigated, `→ 翻到下一张（${out.nextTitle || '无变化'}）`);
  line(out.closed, 'Esc 关闭灯箱');
  check(out.opened, 'lightbox open', out.error || '');
  check(out.navigated, 'lightbox arrow-right', out.error || '');
  check(out.closed, 'lightbox Esc close', out.error || '');
  check(errors.length === 0, 'lightbox pageerror', errors.join('; '));
  results.functional.lightbox = out;
  await ctx.close();
}

async function runServiceWorker(browser, base) {
  console.log('\n[5/5] Service Worker：安装 → 接管 → 离线打开页面');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const page = await ctx.newPage();
  const out = { registered: false, controlled: false, cacheNames: [], offlineWork: false, offlineHistory: false };
  try {
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.waitForTimeout(400);
    out.registered = true;
    let controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
    if (!controlled) {
      await page.reload({ waitUntil: 'load' });
      await page.waitForTimeout(500);
      controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
    }
    out.controlled = controlled;
    out.cacheNames = await page.evaluate(() => caches.keys());
    await ctx.setOffline(true);
    await page.goto(base + '/work.html?id=NW-1-003', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(900);
    const workTitle = await page.title();
    const workText = await page.evaluate(() => document.body.innerText);
    out.offlineWork = /星体档案/.test(workTitle) && /苏格拉底之死/.test(workText) && /取走原图/.test(workText);
    out.offlineWorkTitle = workTitle;
    await page.goto(base + '/history.html', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(700);
    const histTitle = await page.title();
    const histLen = await page.evaluate(() => document.body.innerText.trim().length);
    out.offlineHistory = /前世今生/.test(histTitle) && histLen > 300;
    out.offlineHistoryTitle = histTitle;
    await ctx.setOffline(false);
  } catch (e) {
    out.error = String(e && e.message || e);
    try { await ctx.setOffline(false); } catch {}
  }
  line(out.registered, `SW 注册并激活（${SW_VERSION}）`);
  line(out.controlled, `页面已被 SW 接管（缓存：${out.cacheNames.join(', ') || '无'}）`);
  line(out.offlineWork, `离线打开作品馆（${out.offlineWorkTitle || '-'}）`);
  line(out.offlineHistory, `离线打开前世今生（${out.offlineHistoryTitle || '-'}）`);
  check(out.registered, 'SW registered', out.error || '');
  check(out.controlled, 'SW controls page', out.error || '');
  check(out.offlineWork, 'SW offline work page', out.error || '');
  check(out.offlineHistory, 'SW offline history page', out.error || '');
  results.functional.serviceWorker = out;
  await ctx.close();
}

async function runHistoryReading(browser, base) {
  console.log('\n[4/5] 前世今生：边注浮层 / 专注阅读 / 阅读进度 / J-K 导航');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const out = { notes: 0, noteOpen: false, noteEsc: false, focusOn: false, focusNote: false, jump: false, progress: false, focusOffKey: false };
  try {
    await page.goto(base + '/history.html', { waitUntil: 'load' });
    await page.waitForSelector('#histFocusBtn', { timeout: 5000 });
    await page.waitForTimeout(500);
    out.notes = await page.locator('.note-btn').count();
    await page.locator('.note-btn').first().click();
    out.noteOpen = await page.evaluate(() => {
      const c = document.querySelector('.tcard.note-on .chain.note-open');
      if (!c) return false;
      const r = c.getBoundingClientRect();
      return r.width > 100 && r.height > 20 && getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().position !== 'static';
    });
    await page.screenshot({ path: path.join(OUT, 'screens', 'history-note.png') });
    await page.keyboard.press('Escape');
    out.noteEsc = (await page.locator('.tcard.note-on .chain.note-open').count()) === 0;
    await page.locator('#histFocusBtn').click();
    await page.waitForTimeout(250);
    out.focusOn = await page.evaluate(() =>
      document.documentElement.classList.contains('nv-focus-read') &&
      getComputedStyle(document.querySelector('.hist-media')).display === 'none' &&
      getComputedStyle(document.querySelector('.prelude')).display === 'none' &&
      document.getElementById('histFocusBtn').getAttribute('aria-pressed') === 'true'
    );
    await page.screenshot({ path: path.join(OUT, 'screens', 'history-focus.png') });
    await page.locator('.note-btn').first().click();
    out.focusNote = await page.evaluate(() => {
      const c = document.querySelector('.tcard.note-on .chain.note-open');
      return !!c && getComputedStyle(c).position === 'static';
    });
    await page.keyboard.press('Escape');
    const y0 = await page.evaluate(() => window.scrollY);
    await page.keyboard.press('j');
    await page.waitForTimeout(1000);
    const y1 = await page.evaluate(() => window.scrollY);
    out.jump = y1 > y0 + 100;
    const pct = await page.locator('#histProgressTxt').innerText();
    out.progress = /已读 \d+%/.test(pct) && parseInt((pct.match(/\d+/) || ['0'])[0], 10) > 0;
    out.progressText = pct;
    await page.keyboard.press('f');
    await page.waitForTimeout(200);
    out.focusOffKey = await page.evaluate(() => !document.documentElement.classList.contains('nv-focus-read'));
  } catch (e) {
    out.error = String(e && e.message || e);
  }
  line(out.notes >= 3, `边注按钮数量（${out.notes}）`);
  line(out.noteOpen, `点击边注展开浮层（${out.noteOpen}）`);
  line(out.noteEsc, `Esc 关闭边注（${out.noteEsc}）`);
  line(out.focusOn, `专注阅读：隐藏左图与序章（${out.focusOn}）`);
  line(out.focusNote, `专注模式下边注改为随文展开（${out.focusNote}）`);
  line(out.jump, `J 跳到下一里程碑（${out.jump}）`);
  line(out.progress, `阅读进度更新（${out.progressText || '-'}）`);
  line(out.focusOffKey, `F 退出专注（${out.focusOffKey}）`);
  line(errors.length === 0, `页面无 JS 异常（${errors.length}）`);
  check(out.notes >= 3, 'history note buttons', out.error || '');
  check(out.noteOpen, 'history note opens', out.error || '');
  check(out.noteEsc, 'history note closes on Esc', out.error || '');
  check(out.focusOn, 'history focus mode', out.error || '');
  check(out.focusNote, 'history focus mode note inline', out.error || '');
  check(out.jump, 'history keyboard J jump', out.error || '');
  check(out.progress, 'history reading progress', out.error || '');
  check(out.focusOffKey, 'history F exits focus', out.error || '');
  check(errors.length === 0, 'history reading pageerror', errors.join('; '));
  results.functional.history = out;
  await ctx.close();
}

(async () => {
  fs.mkdirSync(SCREENS, { recursive: true });
  if (!fs.existsSync(path.join(DOCS, 'pagefind', 'pagefind.js'))) {
    console.error('缺少 docs/pagefind/：请先运行 npm run build:search');
    process.exit(2);
  }
  const { srv, port } = await startServer();
  const base = `http://127.0.0.1:${port}`;
  console.log(`奶蛙宇宙 QA · ${base} · 输出 ${path.relative(ROOT, OUT)}/`);
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  try {
    await runMatrix(browser, base);
    await runPalette(browser, base);
    await runLightbox(browser, base);
    await runHistoryReading(browser, base);
    await runServiceWorker(browser, base);
  } finally {
    await browser.close();
    srv.close();
  }
  results.passed = failures.length === 0;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(results, null, 2));
  console.log('\n==============================================');
  if (failures.length === 0) {
    console.log(`✓ QA 全部通过（${results.matrix.length} 组页面巡检 + 搜索/灯箱/历史阅读/离线）`);
    process.exit(0);
  } else {
    console.log(`✗ QA 失败 ${failures.length} 项：`);
    failures.forEach((f) => console.log('  - ' + f));
    process.exit(1);
  }
})();
