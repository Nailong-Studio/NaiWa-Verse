/**
 * 把 npm 上的小型浏览器库打成可直接 <script> 引入的本地 vendor 文件。
 * 目前只有 focus-trap（+ tabbable）：用 MIT 库替换手写 Tab 焦点循环。
 *
 * 用法：node scripts/build-vendor.mjs [--check]
 *   --check 只比对磁盘文件是否与当前 node_modules 版本一致，不写盘（CI 用）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEST = path.join(ROOT, 'docs', 'vendor', 'focus-trap');
const CHECK = process.argv.includes('--check');

const readPkg = (name) => JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', name, 'package.json'), 'utf8'));
const focusPkg = readPkg('focus-trap');
const tabbablePkg = readPkg('tabbable');

const bundle = await build({
  stdin: {
    contents: "export { createFocusTrap } from 'focus-trap';",
    resolveDir: ROOT,
    sourcefile: 'focus-trap-entry.js',
    loader: 'js',
  },
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'NVFocusTrap',
  target: ['es2020'],
  legalComments: 'none',
  banner: { js: `/*! focus-trap v${focusPkg.version} + tabbable v${tabbablePkg.version} (MIT) | bundled by scripts/build-vendor.mjs */` },
  write: false,
  logLevel: 'silent',
});

const outputs = {
  'focus-trap.min.js': bundle.outputFiles[0].text,
  LICENSE: fs.readFileSync(path.join(ROOT, 'node_modules', 'focus-trap', 'LICENSE'), 'utf8'),
  'LICENSE.tabbable': fs.readFileSync(path.join(ROOT, 'node_modules', 'tabbable', 'LICENSE'), 'utf8'),
};

let stale = 0;
fs.mkdirSync(DEST, { recursive: true });
for (const [name, content] of Object.entries(outputs)) {
  const file = path.join(DEST, name);
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (CHECK) {
    if (current !== content) {
      console.error(`vendor out of sync: docs/vendor/focus-trap/${name} (run npm run build:vendor)`);
      stale++;
    }
  } else if (current !== content) {
    fs.writeFileSync(file, content);
    console.log(`wrote docs/vendor/focus-trap/${name} (${Buffer.byteLength(content)} bytes)`);
  }
}
if (CHECK) {
  if (stale) process.exit(1);
  console.log('vendor in sync: focus-trap v' + focusPkg.version + ' + tabbable v' + tabbablePkg.version);
}
