#!/usr/bin/env node
// Renders site/pages/*.html with shared Nunjucks partials into docs/*.html.
// Static assets, JSON, images and scripts in docs/ are left untouched.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nunjucks from 'nunjucks';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = path.join(root, 'site', 'pages');
const meta = JSON.parse(fs.readFileSync(path.join(root, 'site', 'pages-meta.json'), 'utf8'));
const partialsDir = path.join(root, 'site', 'partials');
const outDir = path.join(root, 'docs');
const checkOnly = process.argv.includes('--check');

const env = nunjucks.configure([pagesDir, partialsDir], {
  autoescape: false,
  noCache: true,
  trimBlocks: true,
  lstripBlocks: true
});

const pages = fs.readdirSync(pagesDir).filter(f => f.endsWith('.html')).sort();
let mismatches = 0;
for (const name of pages) {
  const src = fs.readFileSync(path.join(pagesDir, name), 'utf8');
  const rendered = env.renderString(src, meta[name.replace(/\.html$/, '')] || {});
  const target = path.join(outDir, name);
  if (checkOnly) {
    const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
    if (current !== rendered) {
      mismatches++;
      console.error(`OUT OF DATE docs/${name} — run npm run build:templates`);
    }
  } else {
    fs.writeFileSync(target, rendered);
    console.log(`built docs/${name} (${Buffer.byteLength(rendered)} bytes)`);
  }
}
if (checkOnly) {
  if (mismatches) process.exit(1);
  console.log(`templates in sync (${pages.length} pages)`);
}
