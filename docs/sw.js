/* ================= 奶蛙宇宙 · Service Worker（离线外壳 v1.18.0） =================
 * 目标：弱网/离线时首页、作品馆、星图、前世今生等核心页面仍可打开；已看过的图与字体可复用。
 * 策略：
 *   - 安装期预缓存：9 个页面 + 404 + 核心 CSS/JS/JSON + 图标（不预缓存字体和大图，避免首装过大）
 *   - 导航请求（HTML）：网络优先 → 离线回退同路径缓存（忽略查询串）→ 404.html
 *   - 数据清单（*.json）：网络优先，失败回退缓存
 *   - 样式/脚本/字体：stale-while-revalidate（先返回缓存，后台更新）
 *   - 图片/音视频等媒体：运行时缓存（上限 240 条，超出淘汰最旧）
 *   - 版本常量变化时清掉旧缓存；skipWaiting + clients.claim 让新版本立即接管
 * 说明：仅在同源 GET 生效；不拦截外链与 POST；不缓存 /pagefind/ 索引（搜索在离线时静默退回本地筛选）。
 */
const VERSION = 'nv-v1.18.0';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const MAX_RUNTIME = 240;

const SHELL = [
  './', './index.html', './work.html', './atlas.html', './history.html',
  './family.html', './friends.html', './collect.html', './links.html', './404.html',
  './nv.css', './nv.js', './nv-search.js', './stars.js',
  './assets.json', './family.json', './friends.json', './links.json', './work-index.json', './work-cats.json',
  './manifest.webmanifest', './icons/icon-32.png', './icons/icon-192.png',
  './icons/apple-touch-icon.png', './official/mf-logo.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.indexOf(VERSION + '-') !== 0).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function isCacheable(res) {
  return !!res && res.ok && res.type === 'basic';
}

async function trimCache(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  if (keys.length <= max) return;
  await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
}

async function networkFirst(req, fallback) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await fetch(req);
    if (isCacheable(res)) {
      const put = new URL(req.url).search ? Promise.resolve() : cache.put(req, res.clone());
      put.catch(() => {});
    }
    return res;
  } catch (e) {
    const hit = (await cache.match(req, { ignoreSearch: true })) ||
      (fallback ? await cache.match(fallback) : undefined);
    return hit || new Response(
      '<!doctype html><meta charset="utf-8"><title>离线中 · 奶蛙宇宙</title><body style="background:#0a0812;color:#efe7d4;font:15px/1.9 sans-serif;padding:14vh 8vw;text-align:center">现在离线，这一页还没有缓存。<br>联网后再打开一次，就能离线看啦。</body>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function staleWhileRevalidate(req, media) {
  const name = media ? RUNTIME_CACHE : SHELL_CACHE;
  const cache = await caches.open(name);
  const cached = await cache.match(req, { ignoreSearch: true });
  const network = fetch(req).then((res) => {
    if (isCacheable(res)) {
      const put = cache.put(req, res.clone()).catch(() => {});
      if (media) trimCache(name, MAX_RUNTIME).catch(() => {});
      return put.then(() => res);
    }
    return res;
  }).catch(() => null);
  if (cached) {
    network.catch(() => {});
    return cached;
  }
  const fresh = await network;
  return fresh || new Response('', { status: 504, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // 搜索索引不参与缓存
  if (url.pathname.indexOf('/pagefind/') === 0) return;

  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req, './404.html'));
    return;
  }
  if (/\.json$/i.test(url.pathname)) {
    event.respondWith(networkFirst(req));
    return;
  }
  if (/\.(?:png|jpe?g|webp|gif|svg|ico|mp4|webm|mp3|wav|ogg|avif)$/i.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(req, true));
    return;
  }
  if (/\.(?:css|js|woff2?|ttf|otf)$/i.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(req, false));
  }
});
