## v1.18.4（2027-01-01）· 修正 PWA 清单中的旧统计口径

- **PWA 清单**：`docs/manifest.webmanifest` 的安装说明从旧文案「2257 件藏品、16 个星座、215 位…」改为当前真实数据「**2253 件藏品、13 个星座、230 位奶蛙 / 奶龙朋友圈朋友**」，安装到桌面 / 手机后看到的描述不再过期。
- **版本同步**：`VERSION` / `docs/assets.json` / `docs/sw.js` 缓存版本升至 v1.18.4，作品数据分片重建；README 三语版本徽章同步。

## v1.18.3（2027-01-01）· 品牌化 README 与多语言门面

- **全新三语 README**：`README.md`（English）、`README.zh-CN.md`（简体中文）、`README.ja.md`（日本語）重写为重点优先的项目门面：品牌横幅、首页动态 GIF、三张核心截图、8 个页面速览、三步本地运行与四仓联动 CTA；修正旧版中文 README 残留的 2257 件 / 16 星座口径为 **2253 件 / 13 星座**，英文 README 的 16-constellation 笔误同步修正。
- **新增 `readme/` 媒体**：`banner.webp`、`demo.gif`（首页狂笑循环 + 星海，2.6 MB）、`home.webp` / `atlas.webp` / `family.webp` 与 `logo.png`，全部随仓库自托管。
- **文档口径同步**：`CONTRIBUTING.md` 改为 2253 件 / 13 星座；`docs/AUDIT.md` 顶部注明为 v1.11 审计快照、当前口径以 `docs/assets.json` 为准。
- **版本同步**：`VERSION` / `docs/assets.json` / `docs/sw.js` 缓存版本升至 v1.18.3，作品数据分片重新生成；无运行时行为改动。

## v1.18.2（2026-12-31）· 引入 focus-trap / esbuild / html-validate

- **focus-trap v8.2.6（含 tabbable v6.5.3，MIT）替换手写 Tab 焦点循环**：新增 `scripts/build-vendor.mjs`，用 esbuild 0.28.2 把 npm 包打成 `docs/vendor/focus-trap/focus-trap.min.js`（IIFE 全局 `NVFocusTrap`）并随包保存两份 LICENSE；`NV.focusableIn` / `NV.trapTab` 删除，改为 `NV.createTrap()` 包装 `createFocusTrap()`（Esc 由页面自己处理、不点击外部关闭、不自动还原焦点）。搜索面板与奶蛙朋友圈名片弹层改用 focus-trap 处理 Tab / Shift+Tab 循环与外部焦点回收，原手写代码全部移除；`check_site.py` 要求 vendor 文件存在，`content-check.yml` 增加 `npm run check:vendor` 确保 vendor 与依赖版本同步。
- **html-validate 11.29.0 接入内容门禁**：新增 `.htmlvalidate.json` 与 `npm run check:html`，用推荐规则检查全部 9 个构建页；修复 12 个缺 `type="button"` 的按钮、1 处模板行尾空格；按站点有意设计关闭 `no-inline-style` / `no-autoplay`（静音装饰循环视频）/ `prefer-native-element`（历史页可点击画框），并设置小写 doctype。
- **依赖**：devDependencies 新增 `focus-trap`、`esbuild`、`html-validate`；`package-lock.json` 同步。缓存版本 / `VERSION` / `assets.json` 升至 v1.18.2。

## v1.18.1（2026-12-31）· 全量审计：无障碍标注、星图 URL 状态与 QA 服务器越界修复

- 无障碍：首页 / 奶家人页 / 历史页中带 `aria-label` 的普通 `div` 补齐 `role="group"`（`#rail`、`#homeLaughCard`、`#laughCard`、`#gameRing`、`#hmDots`、`.tl-jumpbar`），循环视频补 `role="img"`；朋友详情弹层的两个动态 `<img>` 补透明占位 `src`、`#fdTitle` 与 `#hmTitle` 补默认文本，消除 html-validate 的 aria-label 误用、缺 src 与空标题问题。
- 星图（`atlas.html`）：修复从星图切到「方格」视图且没有搜索词 / 类型筛选时 URL 不记录 `view=grid`，刷新后错误退回星图视图的问题。
- QA 本地静态服务器：路径越界检查由 `fp.startsWith(DOCS)` 前缀比较改为 `path.relative()` 判定（`docs` 的兄弟目录前缀可绕过旧检查）；仅影响本地 `npm run qa` 测试服务器。
- 版本同步：`VERSION` / `docs/assets.json` / `docs/sw.js` 缓存版本升至 v1.18.1；模板重新生成保持同步。

## v1.18.0（2026-12-31）· 无障碍收口（skip link / aria-current / 统一焦点工具）+ Dependabot

- **跳到主内容**：`site/partials/header.njk` 顶部新增键盘首个焦点 `.nv-skip`「跳到主内容」，指向紧随页头的 `#nv-main`（`tabindex="-1"`）；平时移出视口，聚焦时以金色胶囊按钮显示在左上角，回车后焦点落到正文起点；样式写入 `docs/nv.css`，8 页模板统一重建生效。
- **当前导航语义**：所有页面的主导航当前项在 `.on` 之外加 `aria-current="page"`，读屏器可识别当前页面。
- **焦点工具统一**：`docs/nv.js` 新增 `NV.focusableIn(container)` / `NV.trapTab(container, e)` / `NV.restoreFocus(el)`；`docs/nv-search.js` 的搜索面板 Tab 循环与关闭后焦点恢复改调这三个工具，删除重复实现。
- **QA 断言**：`scripts/qa.mjs` 页面矩阵新增每页 skip link 与目标存在性检查；桌面端首页断言首个 Tab 聚焦并显示 skip link、回车后 hash 变为 `#nv-main` 且焦点落在正文目标。
- **生态维护**：新增 `.github/dependabot.yml`（npm 与 GitHub Actions 每周一分组检查更新，最多 5 个 PR）。
- **作品档案数据分片**：新增 `scripts/build-work-data.py`，从 `docs/assets.json` 生成 `docs/work-index.json`（编号 → 星座，42 KB / gzip 5.4 KB）、`docs/work-cats.json` 与 13 个星座分片 `docs/data/work-<id>.json`；`docs/nv.js` 新增 `NV.loadWork(no)`，`work.html` 按编号只取所属星座分片 + 分类表（离线且分片未缓存时自动退回外壳预缓存的 `assets.json`；QA 离线作品馆断言改为核对正文含「苏格拉底之死」「取走原图」）（`NW-1-003` 所在经典星座分片 152 KB / gzip 21 KB，原 `assets.json` 2.1 MB / gzip 248 KB；最大 `art` 分片 gzip 120 KB）。SW 外壳补 `work-index.json` / `work-cats.json`；`check_site.py` 必需文件、`content-check` / `qa` / `cloudflare-pages` 三个 workflow 加 `build-work-data.py --check`；`package.json` 加 `build:work-data` / `check:work-data`。
- 缓存版本同步为 `nv-v1.18.0`，`VERSION` / `docs/assets.json` 升至 1.18.0。

- **验证**：`npm run build:templates`、`npm run check:templates`、`python3 scripts/build-work-data.py --check`、`python3 scripts/check_site.py`、`npm run build:search`、`npm run qa`（含 skip link 断言与作品页分片加载）、`npm run qa:lighthouse` 全绿（作品页性能由 0.28–0.36 提升到 0.38–0.47）；本地截图确认 skip link 聚焦显示与首页布局无回归。

# 变更日志 · 奶蛙宇宙 · NAIWA VERSE

## v1.17.0（2026-12-31）· 长文阅读体验 + 模块化拆分 + 全站旧数据清理

- **前世今生长文阅读（对照 gwern.net 的边注 / 阅读模式与 the-monospace-web 的专注阅读）**：
  - 边注浮层：每个有 `.chain` 考据说明的里程碑，在正文末尾生成「边注」按钮（`aria-expanded` / `aria-controls`），无 JS 时说明仍平铺；点击在宽屏以浮层展开、点击外部或 `Esc` 关闭，≤1000px 自动改为文内展开，专注模式下同样随文展开。
  - 专注阅读：章节条右侧新增「专注阅读」开关（快捷键 `F`，偏好存 `nv_hist_focus`）——隐藏顶栏 / 页脚 / 背景星尘 / 预序章 / 四视角 / 资料区与时间线左侧影像，正文改为 840px 单栏、字号 15px、行高 2.15，保留章节条与退出按钮；进入 / 退出时刷新 ScrollTrigger 防错位。
  - 阅读进度与里程碑导航：章节条显示「已读 N%」（按时间线滚动比例计算，`requestAnimationFrame` 节流）；`J` / `K` 跳到下一 / 上一里程碑，输入框、搜索面板与灯箱打开时不抢键。
- **JS 模块化**：`docs/nv.js`（520 行）拆为 `nv.js`（250 行：动效开关 / Lenis / 滚动入场 / 视差 / 倾斜 / 全站浮层 / 阅读进度）与 `nv-search.js`（278 行：⌘K 搜索面板 + Pagefind + Service Worker 注册与更新提示）；8 页模板在 `nv.js` 后加载 `nv-search.js`，Service Worker 预缓存清单、`check_site.py` 必需文件与 `_headers` 防缓存规则同步；缓存版本 `nv-v1.17.0`。
- **旧数据 / 旧命名清理**：全站替换残留旧组织名（Issue 模板、`collect_friends.py`、`friends.json`、首页文案）；搜索面板纠错「星图 2081 颗 → 2253 颗」「奶家人 37 位 → 36 位」；首页家族统计 37 / 39 → 36 / 38（与 `family.json` 一致）、朋友圈静态文案 215 位 / 202 位作者 → 230 位 / 217 位；README 中英同步修正 NW-16 → NW-13、215 → 230、37 节点 / 39 边 → 36 / 38、37 张头像 → 36 张。
- **OpenSeadragon 瓦片评估结论（暂不引入）**：盘点馆藏分辨率——2253 件中 ≥3840px 仅 4 件（4K 星座仅 NW-6-001 3840×3616、NW-6-002 3840×3822），2560–3839px 34 件、1920–2559px 96 件、<1920px 2119 件；当前 GLightbox 放大 + 原图直链（详情页「打开原图」）已满足浏览，引入瓦片会为 4 件图多带一套运行时并增加全部 2253 件的构建复杂度，待 ≥4K 藏品占比明显提升后再评估。
- **验证**：`npm run build:templates` → `python3 scripts/check_site.py`、`npm run check:templates`、`npm run build:search`、`npm run qa`（含历史页专注 / 边注 / J-K 新断言）通过；本地无头截图查看历史页常规、边注展开、专注阅读与移动端。


## v1.16.1（2026-12-31）· Service Worker 更新提示 + 缓存版本 v1.16.1

- **新版本提示（补齐 v1.16.0 的 SW 更新提示项）**：`docs/nv.js` 在页面原本已受 Service Worker 接管时监听 `controllerchange`——新版本 `sw.js` 安装并 `skipWaiting` + `clients.claim` 接管后，页面底部弹出「奶蛙宇宙有新版本 · 刷新查看」提示条（`role="status"`，`.nv-update-toast`）；首次访问（此前无 controller）不弹，点「刷新查看」调用 `location.reload()`。
- 缓存版本常量同步为 `nv-v1.16.1`，旧 `nv-v1.16.0-*` 缓存随 `activate` 自动清理。
- **验证**：`python3 scripts/check_site.py` PASS、`npm run check:templates` 同步；本地 Playwright 触发 `controllerchange` 截图确认提示条样式（首次访问不弹）；CI QA（27 组巡检 + 搜索 / 灯箱 / 离线）与 Lighthouse 通过。

## v1.16.0（2026-12-31）· 全文搜索 + 离线外壳 + 自动化 QA 门禁

- **全站全文搜索（Pagefind 1.6.0）**：`pagefind` 加入 devDependencies，`npm run build:search` 在 `docs/pagefind/` 生成静态索引（9 页 / 4619 词 / 704 KB，不提交、已写进 `.gitignore`）；Cloudflare Pages 部署 workflow 在 `npm run build:templates` 后自动建索引。搜索面板在原有星体 / 奶家人 / 朋友圈 / 外链同步结果之后异步追加「页面全文」区（最多 4 条，摘录命中词高亮，索引未构建时静默退回本地结果，不报错）；支持「最近搜索」（localStorage 最多 5 条）和可点击空态热词 + 星图搜索兜底。
- **Service Worker 离线外壳（对照 immich PWA / sw-messaging 思路手写）**：新增 `docs/sw.js`（`nv-v1.16.0`），安装期预缓存 9 页 + 404 + 核心 CSS / JS / JSON / 图标（字体与大图留给运行时，避免首装过大）；导航 network-first 失败回退同路径缓存（忽略查询串）→ `404.html`；`*.json` network-first；CSS / JS / 字体 stale-while-revalidate；图片 / 音视频运行时缓存上限 240 条；版本常量变更自动清旧缓存，`skipWaiting` + `clients.claim` 立即接管；`nv.js` 只在 https / localhost 注册且失败静默；`_headers` 给 `sw.js` / `nv.js` / `nv.css` / `/pagefind/*` 加 `max-age=0, must-revalidate`。
- **自动化 QA 门禁（Playwright 1.66 + axe-core 4.14 + Lighthouse 13.9）**：
  - `scripts/qa.mjs`：9 页 × 360 / 768 / 1440 三档视口巡检 console error / pageerror / 同源请求失败、横向溢出、axe WCAG 2.0/2.1 A+AA（serious / critical 必须为 0）；交互回归覆盖搜索面板（Pagefind 全文 → 跳转 → 最近搜索 → 空态）、作品馆灯箱（打开 → 方向键翻图 → Esc）、Service Worker 注册接管与离线打开作品馆 / 前世今生；输出 `qa-artifacts/report.json` 与关键页截图。
  - `scripts/lighthouse.mjs`：移动端跑首页 / 作品档案 / 星图，阈值 a11y / 最佳实践 / SEO ≥ 0.90，性能首页与星图 ≥ 0.60、作品页 ≥ 0.35 基线（作品页需先取 2.2 MB `assets.json` 再取原图，慢网模拟下 LCP 偏慢，实测 0.46–0.60，后续可拆数据 / 子集化字体）。本地实测：首页 0.78 / 0.96 / 1 / 1，作品页 0.60 / 1 / 1 / 1，星图 0.98 / 0.97 / 1 / 1。
  - `.github/workflows/qa.yml`：push / PR（docs / site / scripts / package / workflow 变更）与手动触发，`npm ci` → 渲染模板 → 建索引 → `check_site.py` → Playwright QA → Lighthouse，上传 `qa-artifacts`。
- **外链巡检**：新增 `.lychee.toml` + `.github/workflows/links.yml`（每周一 03:23 UTC + 手动 + 链接数据 / 模板变更），lychee 扫描 `docs/**/*.html` 与 `docs/links.json`；`accept` 含 429 / 206，排除反爬实测返回 412 的 B 站与可能跳验证码的抖音短链及 w3 SVG 命名空间；报告上传 artifact，`fail: false` 并在有失败时自动开 issue（`links` / `automated` 标签）。
- **无障碍修复（首轮 axe 扫出的 serious 全清）**：删掉与可见文本不符的 `aria-label`（首页家族拼图 / 朋友圈卡片 / 奶蛙壁纸卡片、奶家人 BGM 按钮、朋友圈 231 张名片链接、星图轨道 6 张卡、全站动效按钮改 `title`）；历史页大图按钮改为内容命名并把光晕 / 叠图 / 编号做 `aria-hidden="true"`；`#skymap3d` 补 `role="img"`；首页头像跑马灯克隆轨道链接加 `tabindex="-1"` 移出 Tab 序；`scripts/check_site.py` 必需文件加入 `docs/sw.js`。
- **验证**：`python3 scripts/check_site.py` PASS；`npm run check:templates` 通过；`npm run build:search` 生成索引；`npm run qa` 27 组巡检 + 搜索 / 灯箱 / 离线全绿；`npm run qa:lighthouse` 达标；已人工查看首页 / 作品 / 星图 / 历史 / 搜索面板截图。

## v1.15.0（2026-12-30）· 星体查看器 + 响应式大图 + 星图 3D 轻量档

- **星体档案灯箱（对照 MultimediaViewer 的预加载与元数据面板）**：`work.html` 点击主图 / 动图（或聚焦后 Enter/Space）打开 GLightbox，复用 v1.13.0 已自托管的 GLightbox 3.3.1，不新增外部依赖；灯箱内 `←` / `→` 在本星座全部图片 / 动图间翻图，`Esc` 关闭并回到原页面；灯箱打开时页面级方向键自动让路，不误跳详情页。
  - 预加载：打开时预热前后两张原图，每次翻图后再预热新位置的前后两张；鼠标悬停或键盘聚焦「上一个 / 下一个星体」入口时预热对应大图。
  - 元数据：灯箱标题 / 说明复用馆藏标题、编号、星座、尺寸与文件大小；灯箱改暗色（#0b0912 面板 + 金线 + 米白标题）与站内黑金主题统一。
  - 详情页顺带修掉「复制档案链接」按钮因浏览器默认底色导致文字发白看不清的问题（`.cta button.btn-ghost` 补 `background: transparent`）；键盘提示补充「点击大图可放大（灯箱内 ←/→ 翻图，Esc 关闭）」。
- **响应式大图**：详图按 `srcset` 在 480w 缩略图与原始大图之间由浏览器自选（`sizes="(max-width: 720px) 92vw, 678px"`），移动端 1x 直接命中约 25 KB 缩略图；主图补 `width` / `height` 与 `decoding="async"`，全站模板 59 处 `<img>` 统一加 `decoding="async"`（首屏主视觉本来就是视频，不存在大图模糊占位需求）。
- **星图 3D 轻量档（对照 folio-2025 的 Quality 分级）**：`sky3d.js` 对触屏 / 窄屏 / ≤4 核设备启用轻量档——DPR 上限 2→1.5、关抗锯齿、背景星 1500→700、星云 3→2；离屏（IntersectionObserver，160px 提前量）或标签页隐藏时停掉 `requestAnimationFrame`，回来再续；桌面仍保持原画质与 13 个星座标签。
- **验证**：`python3 scripts/check_site.py` PASS；`npm run check:templates` 同步 8 页；本地 1440 / 1100 / 390（1x、2x）截图与交互复查：灯箱起点正确、←/→ 翻图并预加载相邻原图、Esc 关闭且不改 URL、页面方向键正常切上 / 下一件；gif / video / audio 三类页面无 console error；9 个页面 × 桌面 / 移动端 0 console error、0 横向溢出。

## v1.14.2（2026-12-29）· 全网奶蛙表情包大收集：+161 张（GIF 62）

- **来源**：从公开奶蛙表情大全 naiwa.meme 拉取全部 212 张表情包（静图 + GIF），逐图对照奶蛙特征审核，剔除 6 张非奶蛙（圆头奶龙 / 特朗普真人梗 / 白猫 / 奶蛋蛋形），再按 MD5 与感知哈希去掉与馆藏重复或近重复的 45 张（精确 21、近重复 22、另 2 张同组），**新收 161 张**（GIF 62 + 静图 99）。
- 全部入表情收藏 **NW-2-583…743**；全库 2092 → **2253 件**，表情收藏 582 → 743，13 星座不变；原页标题、简介、作者与许可逐条写入 sidecar 与 narrative（152 张原页未标许可，按社区二创标注「版权归原作者，侵权可下架」；9 张 MIT / 1 张 CC BY 4.0）。
- 题图覆盖：大笑 / 上班 / 职场 / 上学 / 睡觉 / 吃瓜 / 喝奶茶 / 火锅 / 麦当劳 / 猫耳 / 圣诞 / 宇航员 / 名画 / 表情包文字梗等；所有新图都是绿眼圈梨形奶蛙，无奶龙官方图。
- 同步首页、星图、全站搜索、收集页、README、AUDIT、friends 文案与 check_site 期望值 2253；新增 161 张缩略图与 sidecar，门禁 PASS。

## v1.14.1（2026-12-29）· 恢复「前世今生」奶龙前史例外 + 新收 11 件奶蛙 + 新增 15 位奶蛙朋友

- **「前世今生」恢复为例外**：前一轮清理误删了前世今生的 2020 奶龙前史与 4 张史料图；现恢复 2020–2026 完整时间线、`prelude` 三张前史卡与旧版 meta 描述，并单独放回 4 张奶龙史料图到 `docs/history/`（仰头捧腹大笑 / 表情 01 / 换脸龙玉涛 / 切换狂笑模式），页面明确标注「仅前世今生保留，不进馆藏」。馆藏、星图、壁纸仍不收奶龙。
- **继续收奶蛙（不要奶龙）**：新收 11 件逐图核验过的奶蛙图，全部入表情收藏（NW-2-572…582）：`YHSome/BigNaiWa2` 的 3×3 行进奶蛙九宫格拆帧（行进 / 路锥 / 铁桶 / 举旗 / 看报 / 生气 / 盖章 / 吹泡泡 / 授勋），`HXH25/naiwa-studio` 的站立与捧腹大笑。全库 2081 → **2092 件**，表情收藏 571 → 582，13 星座不变。
- **新收 15 位奶蛙朋友**：只选奶蛙 / 奶家人且不含奶龙的仓库，朋友圈 215 → 230（桌宠 4、游戏 9、模型素材 1、工具 1）。
- 门禁同步 `check_site.py` 2092；历史页 11 个里程碑配图 0 死图，新增 11 件为真奶蛙（绿眼圈 / 奶家人），无奶龙混入。

## v1.14.0（2026-12-29）· 逐图复核：清掉 176 件「官方奶龙」与奶龙式图

- **逐图视觉审计**：对照多张奶龙官方图（站姿绿眼短身、闭眼灰手捧腹大笑、圣诞帽/彩虹/墨镜等官方衍生）与奶蛙官图（梨形无颈、扁平绿眼圈、小横嘴、灰蹼手），逐张看完 2257 件全部 16 个分类，清掉 176 件奶龙官方 / 奶龙式图，保留 2081 件奶蛙与奶家人。
  - **整星座移除**：大笑藏馆（42，全部为奶龙官方捧腹大笑模板及换色换装，含用户点名的 `仰头捧腹大笑`）、姿势立绘（24，圆头黑眼奶龙式 AI 换装）、姿势壁纸（24，同上派生）。
  - **高清壁纸 22→3**：仅留 03 / 04 / 06 三张绿眼圈奶蛙，删 19 张奶龙大笑、圣诞、墨镜头像、举旗。
  - **4K 5→2**：留「托腮沉思 04」「抱头震惊 02」，删「叉腰指点 03」「张臂平衡 05」「捶头大笑 01」。
  - **艺术场景 1080→1070**：删 10 张圆头黑眼 / 奶龙式：喝奶茶、捧杯小憩、泡泡浴、看书、记笔记、捧腹大笑立绘、趴着微笑、NVIDIA 双人、粉色气泡、气泡镜面。
  - **表情收藏 611→571**：删 40 张含奶龙特征的图：表情 01 / 04 / 06–21（粉/红/圣诞/自拍/举旗/比心/脚丫等奶龙捧腹大笑衍生）、委屈低落、悠闲站立、立绘招手/站立/雀跃、胜利欢呼、自信叉腰、委屈、开心挥手、眨眼卖萌、换脸龙玉涛等圆头黑眼 Q 版；保留绿眼圈的 `表情 02 / 03 / 05 / 22–25`。
  - **桌宠 79→70**：删 9 张闭眼大笑帧与白底奶龙式帧（002–005、029、070–073），留绿眼圈待机/倾听/躺平帧。
  - **官方圣影 6→2**：删「圣殿序曲」视频+封面、「壁纸隧道」、「大笑藏馆巡展」（含奶龙画面）；留「圣殿巡行」「大笑」（奶蛙官网原片）。
  - **同人短片 5→4**：删「奶蛙爆笑短片」（后半段出现奶龙大笑）；其余保留。
- **星座重组**：剩余 13 个星座按原顺序重编为 NW-1…NW-13，全库 `no` 连续、`categoryIndex` 同步；奶家人仍独立成星座，现为 NW-13（119 件）。
- **页面同步**：`index.html` 顶栏文案「十三星座 / 2081 件」；首页 INTAKE 与前世今生 4 处引用奶龙图（仰头捧腹大笑、表情 01、表情 04、换脸龙玉涛）全部换成绿眼圈奶蛙馆藏（表情 02/03/05、晚霞浮空）；移除「姿势壁纸」来源分支与 `?zone=poses-wall` 死链；README / AUDIT / manifest / check_site 计数统一 2081 & 13 星座。
- **验证**：`check_site.py --offline` PASS（2081 件 / 13 星座 / NW 编号连续 / 站内链接 0 死链）；本地 & 线上 1440 / 390 实拍无 console error、无 4xx。

## v1.13.0（2026-12-29）· 3D 星图 + 前世今生影像时间轴

- **星图 3D 化**：新增自托管 **Three.js r188 + OrbitControls**（MIT，`docs/vendor/three/`）与 `docs/sky3d.js`，把 2D SVG 星图升级为可拖拽旋转、滚轮缩放、点击星区的 3D 星系：16 个星座（共 2257 件）按旋臂分布在三维空间，发光星点/连线/星云/背景星海，DOM 标签随投影跟随并做碰撞避让；自动旋转在鼠标进入星图或点击后暂停，支持 ＋/－/重置/自动旋转按钮；`NV.motion` 关闭时停转；WebGL 不可用自动保留原 2D SVG。
  - 交互：点击 3D 星区或标签调用原 `selectZone`，与星区列表、URL `?zone=`、2D 数据共用；原 2D `#skymap` 仅作为 fallback。
- **前世今生影像化**：11 个里程碑全部补上对应馆藏照片（起点「手滑刷出了平行宇宙」、传播「仰头捧腹大笑/表情 01」、Seedance「奶蛙官网狂笑海报」、换脸「奶蛙换脸龙玉涛」、扩散「切换狂笑模式」、校园「桥头猫咪和奶蛙立牌」、出生记录「破壳第一天」、建馆「蒙娜丽莎/呐喊」、出海「慕尼黑工业大学奶蛙纸板」、权利边界「奶蛙 Logo」、归档「奶蛙官网首页实拍」），移动端每节点直接显示图文。
  - 桌面端新增固定影像舞台（sticky）：滚动时间线时照片从后往前切换、标题/日期/图注同步、进度条由 **GSAP 3.15.1 + ScrollTrigger** 滚动驱动；点击照片用 **GLightbox 3.3.1** 看大图/放大/左右翻；无 GSAP 自动降级滚动监听。
  - 依赖自托管：`docs/vendor/gsap/{gsap.min.js,ScrollTrigger.min.js,README.txt}`、`docs/vendor/glightbox/{...}`。
- **验证**：`check_site.py --offline` PASS；本地 1440/390 无 console error、0 4xx；星图 3D `has-sky3d`、16 标签、点击「奶家人」切到 `?zone=family`、拖拽旋转截图正常；历史页 11 图 / 11 舞台 slide / 11 点、滚动到第 6 节点舞台切到「毕业典礼上的第一块立牌」、GLightbox 打开正常、移动端 390 无横向溢出。

## v1.12.8（2026-12-29）· 奶蛙档案起源描述去掉奶龙名称，家族检索不再命中奶龙

- `family.json` 的 `naiwa` 节点 `desc` 改写为「AI 生图偏差」中性表述，不再出现奶龙名称；奶家人页搜索「奶龙」0 成员，搜索「奶蛙」正常命中。

## v1.12.7（2026-12-29）· 清查并移除混入的奶龙官方角色/素材，馆藏只留奶蛙与奶家人

- **移除官方奶龙素材 5 件**：`NW-16-030 真正的奶龙`、`NW-16-052 奶龙本龙`、`NW-16-064 奶龙扮蛙，身价过亿`、`NW-16-069 奶龙 8 EE6`（`character=奶龙` / `characterGroup=nailong`），以及联动图 `NW-2-022 爆笑奶蛙踹飞奶龙`；连同原图、缩略图、登记卡一并删除。
- **奶家人数据**：`family.json` 移除 `nailong` 节点与 `nailong → naiwa` 关系，节点 37 → 36、关系 39 → 38；删除 `family/avatars/nailong.webp`；奶家人星座 123 → 119 件，大笑藏馆 43 → 42 件；`NW-2-*` / `NW-16-*` 剩余条目重新连续编号，画廊引用同步。
- **页面与口径**：奶家人页、首页、星图、全网搜集、前世今生文案同步为 2257 件 / 36 位 / 38 条 / 119 件；奶家人页关系口径和前史页移除奶龙官方角色与创作者介绍块（历史时间线只保留奶蛙自身节点与必要背景）；README、manifest、friends.json、AUDIT.md、SOURCES.md 同步更新。
- **未动**：奶蛙官网（milkyfrog.com）素材、76 款奶蛙游戏、215 位朋友圈（含之前按“奶龙也可以”收录的奶龙社区仓库，均为社区项目不是官方素材）、外链总账里的奶龙背景链接。
- **验证**：`check_site.py --offline` PASS（2257 件、16 星座、NW 编号连续、无死链）；本地奶家人页 36 张卡 / 36 节点 / 38 关系 / 搜索「奶龙」0 成员；首页、星图、搜集、历史页 2257 同步、无 2262 残留、无 console error / 0 4xx。

## v1.12.6（2026-12-29）· Lenis 平滑滚动 + 跨页 View Transitions + Speculation Rules 预取

- **平滑滚动**：自托管 **Lenis 1.3.32**（MIT，`docs/vendor/lenis/lenis.min.js` + LICENSE），仅桌面滚轮生效，触屏保留原生；`nv.js` 在动效开启时初始化、关闭时销毁，返回原生动效开关；搜索面板结果、奶家人右侧档案面板、朋友圈弹窗加 `data-lenis-prevent`，内部滚动不被页面接管。
- **跨页转场**：`nv.css` 增加 `@view-transition { navigation: auto }`，顶栏与页脚命名共享元素、正文 180–280ms 淡入；不支持或 `prefers-reduced-motion` 自动跳过。
- **预取加速**：共享页脚增加 `speculationrules`，同源文档 moderate 预取，站内跳转更快；不支持浏览器忽略。
- **验证**：本地 8 页 + 390 宽无 console error / 0 4xx；滚轮从 0 → 853 平滑滚动；锚点 `#family-strip` 滚到 752；⌘K 搜索面板 11 条结果且内部可滚；动效关闭后 Lenis 销毁、原生滚动恢复（752 → 1252）；`family?char=naidan#graph` 仍定位到 3223 并选中奶蛋；档案面板滚轮只滚面板、页面位移 0；站内导航跨页无报错；`check_site.py --offline` PASS。

## v1.12.5（2026-12-29）· 8 个页面接入 Nunjucks 共享模板（header / footer 只维护一份）

- **模板去重**：新增 `site/pages/`（8 个页面模板）、`site/partials/header.njk`、`site/partials/footer.njk`、`site/pages-meta.json`；每页重复的顶栏、移动菜单按钮、GitHub 徽标、搜索入口与页脚只维护一份，页面通过 `{% include %}` 引用；`work.html`、`family.html` 等页面的导航高亮与页脚说明由 `pages-meta.json` 提供。
- **构建工具**：`scripts/build-templates.mjs` 用 **Nunjucks 3.2.4**（BSD-2-Clause）把 `site/pages/*.html` 渲染到 `docs/*.html`，其余 JSON / 图片 / 脚本等静态资产原样保留；`npm run build:templates` / `npm run check:templates` 一条命令重建或校验；`package.json` + `package-lock.json` 只含一个 devDependency。
- **输出收口**：8 个 docs 页面除页脚链接统一为「首页 / 星图 / 前世今生 / 全网搜集 / 外链 / 奶家人 / 朋友圈 + 站外」外，正文、内联脚本与样式逐字不变；修复旧页脚链接不一致。
- **CI**：`content-check.yml` 与 `cloudflare-pages.yml` 增加 `setup-node@v4` + `npm ci` + 模板同步校验/构建；新增 `site/**`、`package*.json` 触发路径。
- **验证**：`npm run check:templates`、`check_site.py --offline` PASS；本地 8 个页面无 console error / 0 4xx，导航 active 各 1 个，页脚链接 10 条，family force-graph / friends / atlas / index 交互回归通过。

## v1.12.4（2026-12-29）· 修复 force-graph 首次自适应缩放偶发过大

- **修复**：去掉 `requestAnimationFrame` 里过早调用的 `zoomToFit`（节点尚未铺开时 bbox 过小，偶发把奶蛙节点放大到占满画布）；改为在 `onEngineTick` 第 18 个物理步后执行一次 `zoomToFit(0, 42)`，动效关闭时完成适配后再暂停渲染。
- **验证**：本地与线上多次刷新中心亮度一致、无异常放大；深链 `?char=naidan#graph` 选中奶蛋；动效关闭下筛选「核心家族」11 张卡、切卡「小奶蛙」、重置布局正常；`check_site.py --offline` PASS。

## v1.12.3（2026-12-29）· 奶家人关系图改用 force-graph（开源替换手写物理/绘制/拖拽）

- **开源替换**：`family.html` 自写约 210 行 canvas 力导向物理 + 碰撞 + 拖拽 + 命中测试，改用自托管 **force-graph 1.52.1**（MIT，`docs/vendor/force-graph/force-graph.min.js` 225 KB / gzip 75 KB + LICENSE）；保留点击、拖拽、缩放/平移、悬停、节点图片、关系标签/光粒、查询高亮与动效开关。
- **精简**：删除 `initLayout` / `stepPhysics` / `drawGraph` / `resizeGraph` / `startGraph` / 指针拖拽命中代码；筛选/搜索/选中/重置仍调用原 `renderCards` / `renderPanel` / URL `?char=` 深链。
- **验证**：本地 1440 / 390 无横向溢出、0 console error / 0 4xx；深链 `?char=naidan#graph` 选中奶蛋；点击画布节点可选中奶蛙；分组筛选「奶科生物」8 张卡；搜索「奶蛋」2 条；重置布局、动效关闭重绘均正常；`check_site.py` PASS。

## v1.12.2（2026-12-28）· 朋友圈清理已删除旧仓 + 本家主页刷新

- **移除旧名片**：`NaiwaStudio/NaiWa-NewTab` 已并入壁纸仓 `extension/` 并删除旧仓库；奶蛙朋友圈移除该条名片并清理其头像/预览图，朋友 216 → **215**（本家 4 → 3），作者仍 202；`friends.json`、`friends.html` 静态数、首页 `#circle`、`manifest.webmanifest`、README 中英文同步。
- **本家主页 & 描述刷新**：`NaiWa-Wallpaper` 主页改为 `https://naiwawallpaper.pages.dev/`，`NaiWa-Verse` 主页改为 `https://naiwa-verse.pages.dev/`；宇宙仓库描述从旧 408 件更新为 2262 件 / 16 星座 / 215 位朋友圈；两个仓库 topics 同步为当前主题。
- 馆藏 2262 件与 16 星座不变；`check_site.py` PASS。

## v1.12.1（2026-12-28）· 奶蛙朋友圈主题复核：移除 1 条泛青蛙项目

- **主题复核**：邀请前逐条复核 217 位朋友的仓库 README / 描述，移除 `Xalzeroph/MilkyFrogs`——README 只写 Milky Frogs / GitHub Profile SVG，与奶蛙、Naiwa、奶龙无明确关联；清理其头像与预览图 2 个文件。其余 216 位均有明确关联（包括需读 README 才能确认的奶蛙语音采样工作台、奶蛙动作识别、奶蛙表情飞书面板等，已逐一核对）。
- **数量同步**：朋友 217 → **216**，作者 203 → **202**，站点与创作工具 20 → **19**；其余圈子不变（本家 4、桌宠 77、游戏 43、表情包 11、视觉 18、档案 23、研究 21）。`friends.html`、首页 `#circle`、`manifest.webmanifest`、README 中英文同步；`friends.json` 的 `updated` 仍为 2026-12-28。
- **口径**：2262 件馆藏与 16 星座不变；本版只做主题复核与数字同步，不新增/移除其他项目。

## v1.12.0（2026-12-28）· 奶蛙朋友圈上线：217 位开源朋友 / 8 个圈子 / 每周自动候选

- **新页面 `docs/friends.html`**：「奶蛙朋友圈 · NAIWA CIRCLE」——217 位奶蛙 / 奶龙 / 奶家人相关 GitHub 朋友、8 个圈子、203 位作者、合计 1.9k 星标。首屏通讯录 + 头像带 + 统计 +「最近在忙」横向动态条；圈子 chips、搜索、排序（推荐 / 星标 / 最近更新 / 刚出生 / 名字）、随机串门、`?id=owner/repo` 深链名片弹窗（预览卡、作者、简介、GitHub 原简介、标签、8 项数据、去 GitHub / 项目主页 / 复制地址、Tab 焦点陷阱、Esc 关闭、点遮罩关闭）。
- **收录数据 `docs/friends.json`**（v1.0.0，人工审核名单）：`official` 本家 4、`pets` 桌宠与桌面搭子 77、`games` 游戏与互动 43、`stickers` 表情包与聊天搭子 11、`visual` 光标壁纸与美化 18、`archive` 档案馆与模型素材 23、`research` 识别数据与研究 21、`tools` 站点与创作工具 20。每条含仓库名片、中文标题、人工简介、标签、星标 / 派生 / 语言 / 许可 / 归档 / fork / 创建 / 最近推送 / topics / 作者与本地图片路径；归档与派生仓在名片上标注。
- **素材**：`docs/friends/avatars/` 203 张作者头像（128px WebP）+ `docs/friends/previews/` 217 张 GitHub OG 预览卡（640×320 WebP），共 420 文件 4.0MB；只存名片元数据与预览图，不镜像代码。
- **采集脚本 `scripts/collect_friends.py`**：`--refresh --images` 刷新已收录仓库动态元数据与缺失图片（`--force-images` 重下全部，OG 失败生成占位卡）、`--scan` 只读扫描 20 组关键词输出候选 JSON + Markdown 表格、`--check` 结构校验、`--prune-images` 清理未引用图片。
- **每周发现与投稿**：`.github/workflows/friends-scan.yml` 每周一 02:17 UTC 扫描未收录候选，有候选则创建 / 更新唯一 GitHub Issue（不自动上线），并上传 artifact 保留 30 天；`.github/ISSUE_TEMPLATE/friend-submit.yml`（自荐 / 认领）与 `friend-removal.yml`（修改 / 下架）供作者使用。
- **站内入口与联动**：8 个页面顶栏 + 页脚加「朋友圈」（861–1220px 顶栏七项导航收紧适配，861px 以下进手机菜单）；首页新增 `#circle` 奶蛙朋友圈 teaser（10 张动态头像 + 217 / 8 / 203 统计 + 链接）；⌘K / Ctrl+K 全站搜索新增「奶蛙朋友圈」页面入口与朋友圈分组（搜「桌宠」「奶龙」可直达 4 张名片 + 查看全部 217 位），占位符改为「搜星体、奶家人、朋友圈与站外链接…」；404 页加「看朋友圈」；sitemap / manifest / `_headers` 缓存规则 / README 中英文同步。
- **门禁**：`scripts/check_site.py` 新增 `friends · 奶蛙朋友圈` 段，校验 8 个圈子 id/名称/描述、`total == len(items)`、≥100 位、id 唯一且等于小写 full_name、分类合法、必填字段、GitHub URL、tags 非空、头像 / 预览图在 `docs/friends/` 下且存在（头像 >100B、预览 >2KB）、`friends.html` 引用 `friends.json`。
- **验收**：`check_site.py --offline` PASS（v1.12.0）；`collect_friends.py --scan` 实测 20 组关键词 0 报错产出 40 候选（含 `andybi0403/naiwa`、`TwinJades/tokenworks-nailong` 等）；头条 217 卡 0 破图、搜索「奶龙」60 位 / 圈子过滤 / 排序 / 随机串门 / 深链 `yugh6/naiwa` 弹窗 / 复制地址 / Tab 0 逃逸 / Esc 焦点还原、390 / 320 无横向溢出、console 0 error；待线上部署后复测。

## v1.11.1（2026-12-28）· 细节打磨二轮：档案标签换行 / 手机统计与浮动控件 / 星图深链与键盘可达 / 菜单无障碍

- **星体档案信息表**：`.meta-tbl` 标签列原先被 flex 收缩压成两行（「来/源」「授/权」竖排），改为标签不收缩、不换行，值列右对齐并允许断行；320 / 1440 实测全部标签单行。
- **首页手机统计**：≤520px 四格由 3+1 孤行改为 2×2 网格（2262 件 / 16 星座 / 11 纪元 / 2024 出生年），并隐藏竖分隔线。
- **奶家人页**：≤820px 把「动效」与「BGM」两枚固定胶囊由上下两行并到同底一行（左 BGM、右动效），少挡一截正文；搜索无匹配时说明关系图只画 37 位核心，54 种奶科生物收在星图 NW-16 并给出直达链接；`#fsGallery` 静态兜底 0→99。
- **星图**：`?zone=family&type=gif` 深链保留星区进入星图视图（此前被强制切成全站动图方格）；搜索状态下切回星图视图会同步清空搜索框与 q；「随机看一颗」只抽当前星区和当前类型；「星图视图 / 方格视图」由 span 改为真实 button（键盘 Enter / 空格可用，`aria-pressed` 同步）。
- **顶栏手机菜单**：补 `aria-controls` / `aria-expanded`；打开后焦点进入首个导航项，Esc 收起并把焦点还给菜单按钮，点外部或激活导航链接时收起，`aria-label` 随开合同步。
- **静态数字与文案**：首页 `<title>` / lede 改为「奶蛙与奶家人」（总库含 123 件奶家人）；全网搜集 `cs-ext` 1860→1933、`cs-cat` 15→16；manifest 2189/15→2262/16；README 中英文同步 16 星座、`family/`、`AUDIT.md` 与角色归属；首页与星图搜索占位文案缩短，320px 可完整显示。
- **验收**：2262 件 / 16 星座；8 视口（320→1920）× 12 页面矩阵无横向溢出、无越界控件、0 console error；`check_site.py --offline` PASS。

## v1.11.0（2026-12-28）· 全库审计重构：严格分类 / 身份核对 / 描述纠错 / 去重 + 77 件奶家人补录

- **规模**：2189 → **2262 件**，15 → **16 个星座**。新增 `family` 奶家人星座（123 件）；`classic` 184、`laugh-gallery` 43、`emotes` 611、`art` 1080、其余 11 类不变。
- **分类重构**：把混在 `emotes`/`art` 的 62 件奶蛋、奶校徽、奶龙、奶科生物迁入 `family`；`emotes` 611 件现在 100% 是奶蛙；大笑藏馆移出 8 件并非在笑的图（站姿、雀跃、发呆、怒吼、惊慌、背影对称）；校徽 22 件统一归入 `family` 并逐张重写标题与描述。
- **身份字段**：全库 2262 件补齐 `character` / `characterGroup`；新增 `naiwa / core / variant / bio / zodiac / fan / emblem / nailong` 八类归属；作品页新增「角色归属」行。奶龙 4 件标为原型，不再写成「龙形奶蛙」。
- **描述纠错**：修正 4 条严重错配（灰猫、大黄鸭、长颈鹿、模型元话术）、2 条截断/脏格式、3 条身份错写、8 条大笑描述不匹配、22 条校徽模板描述、11 条生肖描述；修正《苏格拉底之死》《梅杜萨之筏》、两幅《马拉之死》等 7 个标题；6 组同名不同图加副标题；2262 张登记卡全部重建。
- **去重**：全库 SHA-256 精确重复 0 组；dHash 117 对逐组看图，删 3 条真重复（列车打盹、二奶破纸、北京烤鸭静图 vs 动图），保留 36 组有意派生；此前 lin `naiwa` 缺收 18 件中 16 件确为重复图、2 件为绳套暗示，均不补录。
- **身份剔除**：删除 1 件与奶蛙无关的《洗碗机的工作原理》GIF；6 件纯人类少女 / 其他 IP 图（恶搞之家奶易丝、猫娘女仆装奶龙、奶蛙幻化成人类少女、奶莉的诱惑、奶莉坐在树上、脚踩开壳张嘴就吃）不收入 77 件补录。
- **补录 77 件**：从 lin-alg/NaiLoong `others` 漏收的 83 件里补入 54 种奶科生物、奶狗/奶鱼/奶马/奶蛇生肖、奶霸、奶龙 2 件、品牌拟物梗 15 件、奶蛙版《戴珍珠耳环的白发少女》1 件；全部为 WebP（长边≤1600）或原 GIF，带 480 缩略图、登记卡与原始 SHA-256。
- **口径核查**：复查 WencueCryforme/NaiWa-Universe（63 媒体，实际全部已覆盖）与 nit5607/naiwa-art-style（28 件全部字节一致），无新增；naiwa.meme 仅站内展示授权投稿不搬运。
- **文档**：新增 `docs/AUDIT.md` 全库审计报告；`docs/SOURCES.md` 第十五批；`docs/DUPLICATES.md` v1.11.0 记录；README / 星图 / 首页 / 搜索 / 统计同步 2262 与 16 星座。

## v1.10.0（2026-12-28）· 细节巡检：320px 星座卡 / 搜索面板焦点 / 外链跳转条 / 对比度

- **320px 适配修复**：`.zodiac` 在 ≤520px 改为 `repeat(2,minmax(0,1fr))`，`.zcell` 设 `min-width:0` 并缩小 padding / 英文标签字距，修复 15 张星座卡右侧溢出视口（原先两列按内容撑到 152px，两列总宽 304px，超出 280px 容器与 320px 视口）；≤350px 隐藏首页 `.hl-meta` 与奶家人 `.laugh-meta` 规格药丸，不再被卡片右缘裁切（保留主标题药丸）。
- **全站快速搜索焦点管理**：补全 Tab 焦点陷阱（输入框、结果项、更多链接、热词按钮之间循环，40 次 Tab 0 次逃逸；全局兜底捕获外部焦点）；Esc / 关闭时把焦点还给触发元素（顶部搜索按钮、⌘K 前焦点）；`aria-modal` 语义与键盘操作一致。
- **外链总账联合筛选**：关键词 / 平台筛选时，顶部「分区跳转」只保留仍有结果的分区（隐藏的 section 不再有死锚点），清空后 6 个跳转全部恢复；实测搜「橡皮泥」只剩「手工 10」。
- **对比度与可读性**：`--dim` 从 #6c6458 提至 #82796b，页脚文字提亮至 #998f80 / 说明 #918878，移动端 `.f-note` 字号由 9.5px 提到 10.5px 并放宽 max-width，暗底小字更清楚。
- **文案与真实性**：首页 `#sister` 区块的「看运行实拍」改为「看浏览器插件实拍与桌面场景」，与奶蛙壁纸站的「桌面场景示意（真实壁纸 + 客户端界面合成）」口径一致。
- **复核项**：全量回归 9 页 × 320/360/390/768/844×390/1024/1440/1920，无横向滚动、无 console error；历史时间线滚动到底高亮第 11 章；工作台空 id / 错 id / 历史 hash #era-5 直达正常；外链页 63 条全部可检索；`check_site.py --offline` PASS；截图复查 320px 全套页面。

## v1.9.1（2026-12-28）· 首页新增姊妹产品「奶蛙壁纸」入口 + 全站页脚互链

- **首页新增 `#sister` 区块**：接在「全网搜集」之后、页脚之前，展示奶蛙壁纸浏览器插件真实新标签页实拍（`official/wallpaper-peek.webp`）与两件产品说明（Chrome / Edge 新标签页插件 v1.7.6 + Windows / Linux 桌面客户端 v0.0.3，205 张内置，支持在线预览与 zip 直接下载），整卡跳转 `https://naiwawallpaper.pages.dev/`。
- **全站页脚互链**：7 个页面 `.f-links` 增加「奶蛙壁纸 ↗」，与奶蛙官网、GitHub 并列；奶蛙壁纸新站顶部与页脚也已反向链接奶蛙宇宙。
- 配合奶蛙壁纸 v1.1.0 产品站上线（运行实拍 + 独立下载页）。
## v1.9.0（2026-12-28）· 全站快速搜索 + 星图热门检索 + 奶家人深链 + 外链检索 + 时间线章节条

- **全站快速搜索面板（⌘K / Ctrl+K）**：任意页面（含 404）按 ⌘K / Ctrl+K，或点顶栏「搜索」/ 手机顶栏新增的搜索圆按钮，打开统一搜索面板；空态给出 8 个页面快捷跳转与热门词；输入后在 `assets.json`（2189 件星体）、`family.json`（37 位奶家人）、`links.json`（63 条外链）中并行检索，分组展示「页面 / 奶家人 / 星体 / 站外链接」，星体带缩略图与编号星座类型，可 `↑↓` 选择、`↵` 打开、`Esc` / 点遮罩关闭，星体命中超过 8 条时给「在星图查看全部 N 颗 →」。首页搜索框的 `⌘ K` 提示与顶栏搜索都改为唤起面板；手机端全站都有搜索入口。数据只在首次打开面板时懒加载并缓存。
- **星图增强**：新增热门检索行（奶蛙大笑 / 奶蛋 / 4K 大图 / 动态图 / 奶校徽 / 圣诞）与「随机看一颗 ✦」按钮；支持 `?type=gif|image|video|audio` 深链并同步 `type` 到 URL；搜索匹配纳入形态名称（动图/视频/音频）；热门词、类型筛选、搜索与 URL 状态保持一致。
- **奶家人互联**：首页 17 张官方家族跑马灯与 8 位成员拼贴全部改为 `family.html?char=<id>#graph` 深链，奶家人页读取 `char` 后自动选中该角色并把图谱滚入视口；图谱工具条新增「随机看一位 ✦」。
- **星体档案快捷操作**：新增「复制档案链接」按钮（剪贴板失败有 fallback，成功后显示「已复制 ✓」）；支持 `←` / `→` 键在同星座上一个 / 下一个星体间切换（输入框、视频、面板打开时不触发），并显示快捷键提示。
- **外链总账检索**：新增关键词搜索框（匹配标题/UP 主/备注/平台/分区名），与平台按钮叠加筛选，显示「显示 X / 63 条」；无结果有「清空筛选」空态并可一键重置。
- **前世今生章节条**：自动为 11 个时间线节点生成 sticky 章节跳转条（高亮当前里程碑、横向可滚动、点击平滑跳转并写 hash），`.stage` 改为 `overflow:clip` 让 sticky 生效且仍裁剪横向装饰。
- **其他修复**：首页奶家人 teaser 文案去掉过期的“右侧循环的是…”（视频现在在首屏与奶家人页），改为说明点头像直接进图谱找人；全网搜集外链加载按钮文案从「展开全部」改为准确的「展开更多」（每次 +120）；≤380px 隐藏顶栏 GitHub 计数避免搜索按钮挤压；`.stage{min-height:100vh}` 保持。
- **验收**：本地 1440 / 390 / 360 全站 8 页无报错无横向溢出；⌘K 在 8 页均能开合、空态 8 项、搜「奶蛋」= 2 位奶家人 + 13 颗星、搜「大笑」= 77 颗星 + 1 星体外链 + 站外链接、搜「NW-12-005」首项即「大笑」、无结果空态有入口；热门词全部有结果；`type=gif` 直链 170 件；随机星/外链+120/章节粘性定位/外链搜索/复制链接/←→ 切换全部实测；手机 360 顶栏搜索按钮与标题间距 118px 无重叠；`check_site.py --offline` PASS。

## v1.8.0（2026-12-28）· 星海真正可见 + 奶蛙应用图标 + 首页游戏墙 + 搜索快捷键 + 404 奶蛙化

- **修复星海被盖住**：`#stars` 原来 `z-index:0` 排在 `.nebula` 不透明渐变之前，整张 3D 星海被背景盖住（Canvas 在动但人眼看不到）；调整为 `.nebula z0 → #stars z1 → .grain z2 → .page z3`，并把 Canvas 从整页高度（桌面 1440×数千 px / 手机数千万像素）改为 **视口固定 100vw×100vh**（`position:fixed`，DPR≤1.5，星数按视口计算）——现在所有页面都能直接看到 3D 星流、拖尾、十字星芒与流星，内存与重绘量也大幅下降。
- **奶蛙官方应用图标**：`icons/icon-32.png`、`icon-192.png`、`icon-512.png`（官方奶蛙思考脸满版）、`icon-maskable-512.png` / `apple-touch-icon.png`（黄底 + 白底圆角徽章）、根目录 `favicon.ico` 全部由 `official/mf-logo.webp` 生成；8 个页面 `<head>` 补 32/192/apple-touch 图标，`manifest.webmanifest` 图标表更新。
- **首页奶蛙游戏墙**：新增 `#home-games` 区块「奶蛙游戏 76 款，点开就笑」，从 `official/games.json` 取前 12 款封面（农场/矿工/滑雪/大合成/合成大奶蛙/神跑/羽毛球/Jump/小窝/召唤神龙/放屁/冒险队），6 列桌面 / 3 列手机；卡片支持 `data-tilt` 3D 倾斜、悬停黄边与投影；入口指向 `family.html#games-wall` 的 76 款完整素材墙与 3D 封面环。
- **⌘K / Ctrl+K 搜索**：`nv.js` 增加全局快捷键聚焦页面搜索框（`input[type=search]`，首页与星图均生效），Esc 失焦；首页搜索条 `<kbd>⌘ K</kbd>` 可点击聚焦并带提示。
- **404 奶蛙化**：`404.html` 改为大号奶蛙官方 Logo 圆头像（上下轻浮）+「奶蛙也迷路了」+ 四个按钮（回到奶蛙宇宙 / 打开星图 / 看奶家人 / 奶蛙官网 ↗）；`.stage{min-height:100vh}` 修复 404 背景在短页面出现的横向接缝。
- **全局页脚**：7 个页面 footer 增加「奶蛙官网 ↗」链接（`https://milkyfrog.com/`），与 GitHub 并列。
- **验收**：本地 1440/390 全站无报错无横向溢出；`#stars` 计算样式 `position:fixed / 1440×1000 / z-index:1`，截图可见星点；首页游戏卡 12 张加载、倾斜绑定；Ctrl+K 聚焦 `search`；404 头像加载、4 个按钮、背景无接缝；`check_site.py --offline` PASS。

## v1.7.0（2026-12-28）· 一眼就是奶蛙网站：官网狂笑原片进首页 + 奶氏家族跑马灯 + 全站奶蛙 Logo

- **首页首屏重做**：右栏换成奶蛙官网狂笑原片大舞台（`homeLaugh`：720×1122 / 17.5s，静音自动循环，奶油底 + 奶蛙黄 #FFD83D + 墨黑 + HA 装饰 + 哈哈气泡 + 「哈哈哈哈哈 / MILKY FROG / 点一下就够了 / 赛博诵经 / 笑到发抖」ticker）；左栏标题「奶蛙」用奶蛙黄高亮块 + 倾斜描边，副标题写明奶蛙官网狂笑原片 / 奶氏家族 17 位 / 76 款奶蛙游戏 / 2189 件奶蛙星骸；新增官网同款徽章「奶蛙 Milky Frog · 民间非官方档案馆 LIVE LOOP」与三个入口按钮。原《星月夜》主星视觉让位给奶蛙本尊，星月夜仍在星图/名画分类中。
- **奶氏家族头像跑马灯**：首屏下方新增 `#family-strip`，从 `family.json` 读取官网 No.00–16 共 17 位官方顺序与头像，双份 `.fs-half` 无缝横向滚动（38s，悬停暂停），含「打开奶家人关系图谱」入口。
- **全站奶蛙 Logo**：8 个页面（含 404）顶栏 `.brand` 从星轨 SVG 换成奶蛙官网官方 Logo `official/mf-logo.webp`（黄圈圆头像），任何页面第一眼都带奶蛙脸。
- **首页奶家人 teaser**：原来重复播放官网视频改为奶氏家族 6 张官方头像拼贴（奶蛙/奶蛋/奶鼠/奶狗/奶鸡/奶猫），配合 3D 倾斜与 8 张关联头像；移除 teaser 视频及旧兜底脚本，首页只保留首屏 1 个自动循环视频。
- **视频兜底**：首页 `#homeLaughPlay`「▶ 点一下，让奶蛙狂笑」在暂停/被拦截时显示；`.home-laugh.paused` 暂停浮动、气泡与 ticker，首次点击页面/点按钮可重试播放并自动开动效；受 `NV.motion` 开关控制。
- **首屏细节**：`.home-laugh` 支持 pointer 3D 倾斜与 7s 轻微上下浮动；移动端 860px 以下单列，标题 60px、「奶蛙」黄块不换行，视频高 430px；无横向溢出（360/390/768/1024/1440 均验证）。
- **元信息/文档**：`index.html` title/description/og:image 改为奶蛙官网狂笑原片与 2189 件奶蛙藏品；VERSION v1.7.0、assets.json version 1.7.0（2189 不变）、README/README.zh-CN 更新。
- **验收**：本地主页视频自动循环（`paused=false / ct` 递增），`#fsTrack` 34 项（17×2）、teaser 6 头像、Logo 加载、3D 倾斜生效、暂停时播放按钮可见且点击恢复；360/390/768/1024/1440 无横向溢出无报错；`check_site.py --offline` PASS。

## v1.6.0（2026-12-27）· 全站动效复活：3D 星海 / 3D 倾斜 / 游戏封面 3D 环 / 动效开关 + 修复镜像 503

- **为什么之前“不动”**：① 旧代码在系统/手机开启「减少动态效果」时会停掉全站动画、星空、视频、气泡与 BGM 自动播放；② 自动播放被拦截时视频只停在静态 Poster，播放引导不可靠；③ GitHub Pages 镜像整站 922MB 超过 Pages 稳定体积上限，出现 `nv.css` / 视频 / 脚本 503，页面看起来错乱或静止。
- **动效开关**：全站右下角新增「✦ 动效 · 开 / ✧ 动效 · 关」浮动按钮（`nv.js`，localStorage `nv_motion`，默认开）；不再随系统 `prefers-reduced-motion` 自动停掉整站，只有用户主动关才暂停动画/视频/星空/图谱/3D 环；关闭时鼠标仍可复位并显示静态帧。
- **3D 星海**：重写 `stars.js`——透视投影星流（近星拖尾、缓慢向观众流动）、十字星芒、星尘指针斥力/回位弹簧、偶发流星；所有页面生效，受动效开关控制。
- **自动播放兜底**：`family.html` 视频被拦截或暂停时显示「▶ 点一下，让奶蛙狂笑」脉冲按钮，点击舞台/按钮/任意首次触摸均可重试播放；`index.html` 奶家人入口视频新增「▶ 点一下，看奶蛙狂笑」引导（第一次点播视频、第二次点进奶家人），不再只有静态 Poster。
- **真 3D 动效**：`nv.js` 新增 `NV.bindTilt()`，桌面指针在 `.laugh-card`、`.fam-teaser-visual`、`.zcell`、`.tl-col`、`.mcard`、`.loop-card`、`.gshot`、`.gcover` 上产生带阻尼的 3D 透视倾斜；`family.html` 游戏素材墙新增 **16 款奶蛙游戏封面 3D 圆柱环**（自动旋转、拖动甩转带惯性、暂停/继续按钮、离屏自动暂停、动效关时停止）；封面环用真实游戏封面做 3D 空间排布。
- **更多界面动起来**：官方展厅 HA 摇摆、点阵背景缓慢漂移、狂笑卡呼吸金边、官网实拍卡片上下浮动、材料卡悬停浮起、动态卡片轻入场（`cardIn`）；物理星图新增沿关系流动的金色光粒与选中/悬停边光晕；首页/星图卡片可 3D 倾斜。
- **修复镜像 503**：`.github/workflows/pages.yml` 改为部署 `.github/pages-mirror/` 轻量跳转页（1KB 级，脚本自动把 `/NaiWa-Verse/<path>` 转发到 `https://naiwa-verse.pages.dev/<path>`），不再上传 922MB 的 `docs/` 到 GitHub Pages；主站仍为 Cloudflare Pages。
- **小修**：`404.html` 补载 `stars.js` 与 `nv.js`（有星海与动效开关）；动效按钮点击不再误触发 BGM；`docs/index.html` 不再用旧 reduced-motion 停视频脚本；`family.html` 内所有 `prefers-reduced-motion` 停视频/停气泡规则移除，改由 `html.motion-off` 控制。
- **验收**：本地 1440/768/390/360 全站逐页无报错、无横向溢出、reveal 全部触发；默认桌面与模拟 `prefers-reduced-motion: reduce` 下视频均自动循环、气泡与动效运行；动效关后视频暂停/星空停止/图谱停止/3D 环停止，重载保持关闭，点「▶ 点一下，让奶蛙狂笑」自动重新开启并播放；3D 倾斜实测产生 `--tilt-x/--tilt-y`；3D 封面环旋转与拖动实测变化；关系光粒帧间变化；视频暂停时播放按钮可见且点击恢复；`check_site.py --offline` 通过。

## v1.5.0（2026-12-27）· 官网狂笑原片循环 + 官网/游戏素材库 + 原创星海 BGM

- **3D 展位 → 官网原片循环**：移除自建 3D 奶蛙与 PBR 贴图（`family-3d.js`、本地 three.js、`family/tex/`），首屏换成奶蛙官网 `mf-stream.mp4`（720×1122 / 17.5s / 790 KB / H.264+AAC）`autoplay loop muted playsinline` 自动循环；保留静音/原声切换、点击播放回退与 `prefers-reduced-motion` 静态 Poster 支持。
- **官网背景内容**：`family.html` 新增奶油底 `#FFFCF2` 官网展厅（`#official`）——复刻官网的墨黑巨字「点一下，就狂笑。」、黄色高亮、HA 装饰、点阵纹理、手机舞台与「哈哈哈哈哈 / MILKY FROG / 笑到发抖」滚动 ticker；拉回官网首页实拍 `site-home.webp`、Poster、Logo 与 17 张官方家族头像展示。首页奶家人 teaser 同步换成官网原片自动循环（页面内共 2 个自动循环视频）。
- **选片台**：拉来 3 段候选视频——官网原片（默认）、馆藏高清版（NW-12-005 转 H.264 720×982 / 15.4s）、社区短片（NW-13-003，480×600 / 14.2s）；可在 `#loop-picker` 一键换首屏循环片段，选择写入 localStorage，并自动滚回首屏。
- **奶蛙游戏素材墙**：从 milkyfrog.com/games 拉取 76 款游戏封面（官网雪碧图裁切为 256×256 WebP，`official/games/covers/`）与元数据 `official/games.json`；实际打开 6 款网页游戏截取 960×600 实拍（奶蛙农场、奶蛙矿工、合成大奶蛙、奶蛙神跑、奶蛙放屁、奶娃 Jump），封面可点去玩，默认展示 18 款 + 展开全部 76 款。
- **原创背景音乐**：《星海狂笑 / Cosmic Giggle》——text_to_music 生成并做 150s 无缝循环（`official/bgm-cosmic-giggle.m4a`，AAC 128k / 2.44 MB，不含第三方采样）；右下角固定 BGM 开关，首次点击/触摸页面后自动响起（音量 0.42），可开关并记忆；视频原声开启时 BGM 降到 0.12；reduced-motion 不自动播放。
- **文档/门禁**：VERSION v1.5.0、assets.json version 1.5.0（馆藏仍 2189）、manifest 同步；README / README.zh-CN / SOURCES（第十五批）/ DUPLICATES / history.html 馆志更新；新增 `docs/official/README.md` 逐项来源表；`check_site.py --offline` 通过。
- **验收**：本地 + 线上视频 `paused=false / muted=true / loop=true` 自动循环、BGM 首次点击后播放并随开关记忆、选片台切换 hd 后 `currentSrc` 与时长更新、游戏墙 76 封面 + 6 实拍、移动端 360/390 与平板 768 无横向溢出、reduced-motion 显示 Poster + 播放按钮且无气泡动画。

## v1.4.0（2026-12-27）· 奶家人关系图谱 + 63 件角色图 + 3D 展位 + 历史扩充

- **藏品规模**：2126 → **2189 件**（+63）：`emotes` 589 → **650**、`art` 1084。新件来自 lin-alg/NaiLoong（@Musemantic 投稿）的奶蛋 8、高校奶校徽 22、奶家人/奶科生物/十二生肖 33；逐件补写准确描述、配缩略图与登记卡，分类计数与编号连续。
- **奶家人关系图谱**：新增 `docs/family.html` + `docs/family.json`——**37 位成员、39 条关系**，5 个分组（核心家族 / 衍生形态 / 奶科生物 / 十二生肖 / 高校·社群）；角色档案面板含官方/派生头像、简介、特征标签、可点击关系 chips 与馆藏画廊（26 人共 91 件关联图，11 人仅官方头像并如实标注）；全员名录卡片 + 搜索 + 分组筛选 + 重置布局。
- **物理星图**：Canvas 2D 力导向图谱——节点斥力、关系弹簧、向心引力与阻尼；支持拖拽节点（带相邻成员联动）、点击选中、悬停高亮、脉冲选中环、边标签；尊重 `prefers-reduced-motion`；移动端 390px 无横向溢出。
- **3D 奶蛙本尊展位**：`docs/family-3d.js` + 本地 `three@0.160.0`（`docs/vendor/`，无 CDN）——LatheGeometry 梨形身体、独立肚皮贴片、眼睑/手/脚、金色轨道环与 110 颗轨道微粒；程序化生成 PBR 高清贴图（皮肤/肚皮 albedo·normal·rough、眼睛、2048×1024 星云环境全景，`docs/family/tex/`）并启用 ACES 色调映射与 PMREM 环境反射；拖拽=弹簧阻尼+惯性、指针视差、漂浮呼吸、眨眼、点击大笑挤压回弹；离屏/隐藏自动暂停；WebGL 失败或 reduced-motion 回退静态实拍图。
- **前世今生扩充**：新增“奶龙前史与奶爸/狼爸核对”区块（2020 奶龙诞生、第七印象、谢承恩“奶龙之父/奶爸”、2024.10 误读、2026.12.16 律师声明），时间线补入 2026.02 Seedance 2.0 大笑、2026.12.16 权利声明、2026.12.27 图谱上线，共 11 个节点；新增 4 条参考资料（虎嗅、新浪财经、北京日报、奶蛙官网/《当代中国》）。
- **全站**：导航删除冗余「检索」改为「奶家人」（保留顶部搜索）；首页新增奶家人 teaser（3D 实拍图 + 8 张头像 + 63 件新图统计）；`stars.js` 活星野新增 60+ 星尘微粒的指针斥力/回位弹簧物理；sitemap 补入 `family.html` 与 `links.html`；README / manifest / collect 初始统计（2189 / 1860 / 17）/ `check_site.py` 同步 2189。
- **验收**：离线门禁 `check_site.py --offline` 通过；全站桌面 1440 与手机 390 逐页截图巡检（首页、星图、奶家人、前世今生、全网搜集、外链、星体档案、404），修复 3D 回退层显隐、奶霸头像路径 404 等问题。

## v1.3.1（2026-12-27）· 语音复核清理 + 63 条外链总账

- **语音复核**：移除 5 件不合格音频——`奶蛋 · 安~迪~` 是另一个角色「奶蛋」的语音（源仓库 `data/naidan/voice.json`），`桌宠提示音 · 忙碌 / 出错 / 倾听 / 目标` 是 Codex-Voice-Input 脚本生成的普通通知音（`ASSET-NOTICE.md` 明确不是奶蛙语音）；`audio` 19 → **14**，全库 2131 → **2126**。`嘟噗` 经源仓库 `data/naiwa/voice.json` 核验确属奶蛙语音，予以保留；4 条启动语音与 Boop / Croak / Send 三个项目音效保留。音频编号顺延，对应文件、缩略图与登记卡同步清理。
- **外链总账**：新增 `docs/links.html` + `docs/links.json`，登记 **63 条**站外链接：B 站 44 条（原创动画/3D 短片、手书/描改/舞蹈/鬼畜、橡皮泥/超轻黏土/脆皮捏捏手工 UP 主、整活/抽象系列）、抖音 9 条、小红书 2 条、动态图/表情包/图库站 7 条、爱奇艺 1 条；含平台搜索入口与抖音/小红书分享短链，打不开或下载不了的平台只留链接、不搬运文件。
- **页面**：全站主导航新增「外链」；`docs/collect.html` 站外视频区与 `docs/links.html` 互链；`docs/SOURCES.md` 增补语音复核与外链口径；README / Manifest / 首页 / 星图 / 门禁同步 2126，`collect.html` 初始统计 2126 / 1797 / 17。
- **授权口径**：抖音/小红书/第三方图库站（naiwa.meme、memebako、ddsck 等）未取得再分发许可的内容只登记外链；外链版权归原作者与平台所有，可按 Issue 下架。

## v1.3.0（2026-12-27）· 描述分类重编 + 语音/视频补录（19 件）

- **藏品规模**：2112 → **2131 件**：`audio` 音效语音 2 → **19**（新增 17 件）；`fan-videos` 同人短片 3 → **5**（新增 2 支）；`classic` 62 → **183**、`laugh-gallery` 26 → **51**、`art` 52 → **1082**、`emotes` 1765 → **589**（1666 件社区投稿按画面重新归类），其余星座不变。
- **逐图重写描述**：1666 件 lin-alg/NaiLoong 社区投稿全部重新逐图核对，用一句 18–50 字中文写清主体动作、场景/道具与清晰可见的文字，替换原「标签模板」式描述；同名登记卡同步改写。
- **分类重编**：按画面（名画改编 / 大笑主题 / 艺术场景 / 带字表情）重新分类，1666 件社区投稿拆分为 classic 121 件、laugh-gallery 25 件、art 1030 件、emotes 490 件；v1.1.0 的 408 件编号保持不变，社区件按新分类续编，文件与缩略图移入对应星座目录。
- **新增语音/音效 17 件**：lin-alg/NaiLoong 社区语音 6 件（魔性长笑、Hola~ 嘎巴跌、嘎脚塞、嘎嘎滴啦水、嘟噗、奶蛋 · 安~迪~）；alaricchanchs-crypto/dsh-naiwa-studio 7 件（4 句启动语音 + boop / croak / send，CC BY-NC 4.0）；liaosongjie/Codex-Voice-Input 4 件桌宠提示音（MIT）。
- **新增同人视频 2 件**：alaricchanchs-crypto/dsh-naiwa-studio《赛博开机 · 全息奶蛙》（5.6 秒 1080p，含 TTS 语音与音效，CC BY-NC 4.0）；XiangyuBi0519/naiwa-pet《桌宠动作全状态预览》（约 9 秒屏录，无音轨，MIT）。
- **站外视频登记**：全网搜集页新增「站外视频」区块，登记《奶蛙·彼岸》（B 站，8 分 27 秒，项目 syydaniel/naiwa-beyond）与《奶蛙测试 The Naiwa Test》（抖音，9:16，项目 ericchan916/naiwa-test）；因无可再分发视频文件，仅提供外链。
- **未收录**：B 站切片二次上传的 mp3、来源不明或素材站音频、B 站来源视频均未收录，原因写入 `docs/SOURCES.md`。
- **页面与门禁**：首页 / 星图 / Manifest / README / CONTRIBUTING / `scripts/check_site.py` 总数同步 2131；`docs/collect.html` 初始计数同步 2131 / 1802 / 17，并新增站外视频区块；`docs/SOURCES.md` 增补第十三批，`docs/DUPLICATES.md` 补登记。

## v1.2.0（2026-12-27）· 全网表情库大入库（1704 件）

- **全网搜集**：从开源表情库 [lin-alg/NaiLoong](https://github.com/lin-alg/NaiLoong)（投稿提交 Musemantic、bwz2026、linki2k）收录 1666 件奶蛙图片与动图；补录 WencueCryforme/NaiWa-Universe 33 件图/动图与 1 支短片；补录 nit5607/naiwa-art-style 4 件角色设定与合集海报。
- **藏品规模**：408 → **2112 件**；`emotes` 表情收藏 70 → 1765、`laugh-gallery` 22 → 26、`art` 48 → 52、`fan-videos` 2 → 3，其余星座不变。
- **清洗与去重**：扫描 1772 件候选（lin 1684 + Wencue 60 + nit 28），剔除字节级重复 37 件、画面近似重复 28 件、站标 2 件、含自缢 / 绳套暗示 2 件，共淘汰 69 件；另补 1 支短片。入库 1704 件无字节级重复，详见 `docs/SOURCES.md`、`docs/DUPLICATES.md`。
- **体积与格式**：社区批次 1534 张静态原片统一转存 WebP（长边 ≤1600、q85），144 张 GIF / 动图保留原始文件字节；逐件同名 `.txt` 登记卡保留原路径、投稿人与原始 SHA-256。
- **页面与门禁**：首页 / 星图 / Manifest / README / `scripts/check_site.py` 总数同步 2112；星图大类默认展示前 5 件，全网搜集页优先展示社区表情库（每次多展开 120 件）；`CONTRIBUTING.md` 同步。
- **授权说明**：新批次按 lin-alg/NaiLoong 图片说明（社区共有，自由使用需注明来源，商用需原作者同意）逐件署名；同时记录 2026-12-16 奶龙权利方声明，本站保持非商业、可下架。

## v1.1.0（2026-12-27）· 宇宙动效 + 全面去 nailoong 域名

- **活星野**：Canvas 星点呼吸、十字星芒闪烁、偶发流星；固定视口的星云缓慢漂移呼吸。
- **首页主视觉**：主星缓慢悬浮 + 光环脉动；两圈星轨反向旋转、虚线流动；三颗卫星各自浮动；桌面端鼠标轻微视差。
- **星图页**：天球星点闪烁、选中星座的双环流动、星座悬停辉光；轨道陈列画框轻浮、弧线流动、悬停放大。
- **全站微动效**：滚动入场（淡入上浮、逐项错峰）、时间轴节点呼吸与光点沿轴下行、按钮流光、来源行/档案条悬停反馈；全部尊重 `prefers-reduced-motion`。
- **域名与品牌**：Cloudflare Pages 项目切到新项目 **`naiwa-verse`**（https://naiwa-verse.pages.dev/），canonical / sitemap / robots / README / Issue 模板全部更新；GitHub 组织显示名改为 **NaiWa Studio**（slug 仍为 NaiwaStudio）。
- **素材登记卡**：121 份同名 `.txt` 中的旧产品名同步为 `NaiWa-Verse`（外部仓库名如 `lin-alg/NaiLoong` 保持原样）。

## v1.0.0（2026-12-27）· 重构为奶蛙宇宙（星图档案馆）

- **仓库更名**：`NaiLoong-Universe` → `NaiWa-Verse`，定位改为「奶蛙宇宙」总档案馆：前世今生 + 全网搜集 + 全部素材（408 件 / 15 星座）。
- **新站上线**：`docs/` 整体重做为「星图档案馆」——首页、星图（全星图 / 轨道陈列 / 档案条目 / 方格视图 / 全站检索）、星体档案（`work.html?id=`）、前世今生（8 个里程碑，证据等级 + 出处）、全网搜集（来源账本 + 外部星体）。
- **素材迁入**：从 `NaiWa-Wallpaper` 迁入 408 件原图、同名 `.txt` 登记卡与缩略图；新增 `preview/`（≤1600px WebP）供详情页使用。`docs/assets.json` 成为唯一事实源，统一编号 `NW-<星座序号>-<三位序号>`。
- **字体**：自托管 `NV Serif / NV Sans` 四个 woff2 子集（覆盖全站文字），无外部 CDN。
- **门禁**：`scripts/check_site.py` 重写——清单完整性（408 件、编号连续、文件存在）、站内链接、无外部 CDN、版本一致性；CI 与本地同一脚本。
- **清理**：移除旧八厅/长河单文件站与 `src/` 构建系统、旧图形生成脚本；`docs/` 旧构建产物清空重建。
- **姐妹仓**：`NaiWa-Wallpaper` 同步重构为「奶蛙壁纸软件仓」（桌面客户端 + 并入的浏览器新标签扩展）。

## v18.7.5（2026-11-20）· 路由双幕与响应式动效

- **路由转场重做**：改用 CSS 双幕，不再让原生 View Transition 与页面入场动画叠加。桌面左右合拢，手机上下合拢；深栗色幕布 + 金色接缝 + 缓慢旋转的虚线圆环，中央显示目的地标题（如“常设展”）。
- **换页时序**：幕布合拢 → 在遮罩下切换视图并归零滚动 → 幕布向两侧揭开 → 新页轻微上浮。旧页不再先跳回顶部，也不会在新页出现前瞬间消失。
- **响应策略**：`pointerdown` 点击涟漪、顶部金色进度条、`body.is-routing` 光标、`aria-busy`、`touch-action: manipulation` 与按钮 `:active` 按压反馈；导航队列保证快速连点只排队一次。
- **减少动态/低性能降级**：`prefers-reduced-motion` 直接换页，不展示幕布；低性能/低核心数设备保留合成层位移，不增加模糊与额外滤镜。
- **主题切换**：保留原生 View Transition 的圆形展开（从主题按钮位置），按钮图标旋转；不支持原生转场时使用底色软切，且主题转场不再与路由幕布共用一套伪元素。
- **切页滚动**：滚动归零移入换页回调；深链仍保留目标区块平滑定位。
- **代码清理**：删除旧 `fxwipe`、旧 `viewIn`、`setNavDir`、`setRouteOrigin`、`playNativeTransition` 与失效的 `__firstNav`/`__vtRunning` 路由分支；补齐 `relics` 文档标题。

## v18.7.4（2026-11-20）· 严格调试与交互/性能补强

- **修复“点了不动”**：全局按压样式不再对 `button` 做 transform，避免灯箱/放映厅左右箭头在 pointerdown 后被位移，pointerup 落到图片/父容器导致点击丢失；箭头、关闭、播放、安装等按钮已逐项实测。
- **修复灯箱/放映厅遮挡**：动画图片不再偷走 pointerup，图片层只负责显示；灯箱保留“再喂一口”点击兜底。
- **修复音乐开关**：菜单里的“圣殿配乐”改为直接调用共享 toggle，不再间接点隐藏按钮；播放被浏览器拦截时回退 UI 并短暂显示“受限”；首次手势排除 `#navMusic`，避免重复触发。
- **安装按钮反馈**：没有 `beforeinstallprompt` 时明确提示“请用菜单添加到主屏幕”，不再静默 return。
- **切页滚动**：站内 hash 链接统一接管，阻止浏览器先滚到旧页锚点；切换视图前先把旧页归零，再进入新页，实测从首页底部切到展厅第一帧 `scrollY=0`。
- **字体与浅色主题**：正文 500、标题 600；浅色主题金线与次要文字压深，正文/背景对比提高；继续使用站点自托管字体，不依赖 Google Fonts。
- **动态交互**：门厅新增“八厅罗盘”，8 个可点击厅节点 + 持续旋转圆环 + 呼吸中心 + 指针；品牌图标外圈加入旋转金色弧线；保留双向滑字带、两处打字机、页面入场与 View Transitions。
- **加载/性能**：首张 hero 改 `fetchpriority=high`，其余 hero 懒加载；字体 500/600 preload；背景音频改为首次手势后才播放，移除了首屏 `bgm.load()`/自动 `tryPlay()`，避免白下载 612KB。
- **门禁**：`build --check`、5 项单测、全部内联脚本 `node --check` 通过；8 视图移动端加载无 `pageerror`；图鉴筛选/再展、检索筛选/清空/随缘、灯箱翻页/关闭、展厅进入/暂停/翻页/退出均实测。

# 变更日志

## v18.7.3（2026-11-20）· 字体、配色与动态重构

**字体**

- 移除 Google Fonts 外链，改为站点内自托管 Noto Serif/Sans CJK SC 子集（OFL）
- 新增 4 个本地 woff2：宋体 400/600、黑体 400/500；国内网络不再请求 fonts.googleapis.com
- 中文标题改用 600 字重；正文由 300 提到 400，解决“太细、糊在一起”

**配色**

- 浅色主题整体加深：正文从暖棕灰提到近墨色，次要文字加深，金色描边加强
- 提升门厅导语、馆藏数字、说明文字对比度，避免与米色底混在一起

**动效**

- 门厅英文题签加入打字机效果
- 门厅与序言之间加入双行反向滑字带
- 页面切换改为瞬间归位到新页顶部，再淡入上浮，不再从旧页底部滑到顶部
- View Transitions 的新页入场增加 14px 上浮，保留金色光幕

## v18.7.2（2026-11-20）· 手机顶栏压缩

**修复**

- 手机顶栏由 82px 压到 64px：内边距 18→10、品牌图标 30→28，主题/菜单按钮保持 44px
- 首页门厅、内页页头、吸顶展厅导览统一从 70px 起（含刘海安全区），收掉顶栏与内容之间 14–26px 的空带
- 内页页头原 `padding-top:96px` 改为 70px；首页 masthead 原 88px 改为 70px
- 吸顶展厅导览 `top:96px` 改为 70px，仍不被顶栏遮挡
- 保留原有 44px 触控标准与全部交互逻辑

## v18.7.1（2026-11-20）· 手机端交互复核

**修复**

- 手机端展厅吸顶导览被 70px 顶栏压住：原 `top:52px`，滚到展厅中段时导览中心点会落到顶栏；现改为手机 96px、平板 88px、桌面 96px，保留下滚收起/停手回位
- 图鉴搜索框手机触控高度 32px → 44px；灯箱关闭按钮 38px → 44px
- 复核 320 / 360 / 390 / 430 / 844×390 横屏：无整页横向溢出，标题与页面控件无 nowrap 截断

**自动化交互回归**

- 菜单开合与导航、主题切换、每日圣像灯箱、展厅导览跳转、展厅横滑、沉浸放映厅开合与下一件、检索灯箱与翻页、检索清空、图鉴筛选/再展、回到顶部
- 10 项关键交互全部通过；此前发现的吸顶导览遮挡为真实回归，已修复

## v18.7.0（2026-11-20）· 双端分展

**手机 / 平板**

- 门厅不再在 ≤860px 砍掉第三幅画：三幅全部保留、三列排布；≤480px 三幅轻微错落，390 实测 111×166，768 实测 181×271，不再出现两幅被拉成 348×521 的失衡
- 首页目录 ≤640px 改为 2×2，390 首页高 2,355px（原 2,760px）；今日圣像 CTA 回到图片左下，最小高度 44px
- 朝圣页手机配色改 8 列一行（390 每颗 34px），「点亮 Star / 提交素材 / 共建社区」三列等宽 99×44；图鉴 CTA 通栏 350×48，不再单独缩成 200px
- 友站手机游戏组恢复 2 列，390 游戏卡宽 171px，友站手机页高 11,075px（原 12,433px）；761–1100px 官方组改 3 列，1024 的 5 张官方卡不再 4+1 落单
- 展厅 ≤760px 关闭 `content-visibility` 高度估算、横滑加 `scroll-snap`；手机作品卡不再因预估高度不同而跳动

**桌面 / 宽屏**

- 朝圣页官方圣影 ≥761px 固定 3 列：1440 视频卡 342×192，768 为 217×122，替代 v18.6 的 6 列空半排
- 内页页头统一从 96px 起（平板/桌面 96–118px），修复直接打开 `#visit` 时「返回目录 / 页名」被固定导航裁掉；`#halls` 等页面级深链改为回到页首
- ≤1280px 隐藏左下浮动音乐/音效按钮，避免压住平板正文；1440/1910 保留 48px 圆钮
- 1024 导航链接补到 40px 高，主题按钮 44×44；手机/平板 chips、展厅导览、纪年导航统一到 40px 触控区

**图鉴 / 检索**

- 图鉴与检索改分批呈现：手机首批 32 / 30 件、桌面 60 件，按钮显示「再展 N 件 · 余 M 件」；无 JS 时退回全部卡片
- 图鉴手机页高 43,202px → 4,560px，检索 11,436px → 3,722px；筛选/搜索会重置分批，检索计数随关键词/分类显示「命中 N 件」
- 修复图鉴分类筛选绑定失效（`#vaultChips` 不存在导致点击无反应），改用 `.vault-chips .vault-chip`

**兼容**

- 8 视图 × 360/390/430/768/1024/1440/1910 无整页横向溢出；`scrollWidth == viewport width`
- 亮/暗双主题 × 8 视图 × 390/1440 逐屏截图复核；深链 8 视图 × 5 宽度检查无页头被裁
- `build.py --check`、5 项单测、离线站点的结构/图鉴/本地引用/版本一致性门禁通过

## v18.6.0（2026-11-20）· 圣殿展陈系统

**版式**

- 七个内页统一为「展签横杆 + 居中题名」：返回目录 / 页名 / 副题在同一横杆，题名下方补回拱券与金线；图鉴、检索、游客中心补齐页头，不再从筛选器或卡片直接开场
- 内页首屏节奏统一：横杆下 22–34px 进入题名，题名到内容 22–32px；去掉 v18.2 的页头压缩特例
- 卡片统一为「展签」：2px 直角、1px 金线、纸色渐变底、顶部 1px 内高光；portal / relic / about / ally / search / vault 共用一套 hover（抬起 4px + 满金边 + 投影）
- 朝圣页领取板在亮色下由「暗岛」改为纸色展柜，图片仍压深色衬底；图注统一深色渐变，避免亮色主题下文字落进图里
- 图鉴与检索改为 4 列大图（≥210px），友站主组 4 列、官方组 5 列、游戏组 5 列；分组题头统一为「圆圈序号 + 标题 + 说明 + 金线」
- 移动端：隐藏页名副题、检索框整行、清空/随缘并排、筛选 chips 横向滑动、展厅「步入展厅」收到分组右上角

**动效**

- 门厅三幅画框错峰轻浮（7.4s / 8.6s / 9.4s），hover 再抬 6px
- 全站一层极轻金尘（两档速度、`prefers-reduced-motion` 与 ≤760px 关闭）
- 拱券呼吸、题名 `<em>` 鎏金渐变、视图切换淡入上浮 10px
- 卡片 hover 保留 v18.5.2 的图片微推与标题转亮，新增展柜灯式顶部柔光

**兼容**

- 406 件图鉴、8 间展厅、检索、灯箱、主题、Service Worker 行为不变；`build.py --check` 与 `check_site.py` 八项门禁全绿
- 8 视图 × 1440 / 390 / 1910 扫宽：无横向溢出、无 0 像素图；亮/暗双主题逐屏复验

## v18.5.2（2026-11-20）· 卡片 hover 统一

**视觉**

- 全站卡片 hover 收敛为同一套动作：金线点亮（边框转实金）+ 图片微推（1.02 倍）+ 标题转亮金
- 展厅作品卡：三处互相打架的 1.09 / 1.06 缩放与「悬停反而降饱和」统一为 1.03 倍、`saturate(1.04) brightness(1.03)`，边框由 45% 透明金改为满金；说明牌标题 hover 转 `--gold-bright`
- 图鉴卡、检索结果卡、友站卡、朝圣页壁纸/表情说明同步套用；`prefers-reduced-motion` 下所有位移归零，只保留颜色反馈

**工程**

- 产物仍是 `docs/index.html` 单文件；构建走 `src/parts/`，片段与产物均为 CRLF，脚本读写一律 `newline=""`
- 版本五处同源：`VERSION` / 本日志 / tag / `docs/sw.js` 缓存键 / GitHub Release

## v18.5.1（2026-11-20）· 源码拆分与构建器

**工程**

- `docs/index.html` 拆成 `src/parts/` 13 个片段，顺序由 `src/parts.json` 定义；拼接 + 图鉴生成 + 统计同步可逐字节复刻原产物（767,087 字符），拆分无损
- 新增 `scripts/build.py`：拼接片段 → 生成图鉴 → 同步首页统计 → 原子写回；`--check` 用于判断产物是否落后
- `scripts/build_vault.py` 的 360 行单体拆成 `scripts/vaultlib/` 包（`config` / `model` / `render` / `patch` / `cli`），原命令保留为薄封装，CI 与本地用法不变
- `docs/data/assets.json` 换成素材仓 v3.2.6 / 406 件快照，默认构建不再依赖线上清单，离线也能复现
- 新增 `scripts/tests/`（5 项单测：产物同步、占位替换、字节格式化、链接不双重编码、清单总数一致）；CI 增加单测与 `build.py --check`
- README / CONTRIBUTING 改写开发流程：改 `src/`、跑构建、不要手改 `docs/index.html`

**兼容**

- 页面字节不变：主题、图鉴、路由、灯箱、Service Worker 行为均无变化，仅缓存键随版本前移

## v18.5.0（2026-11-20）· 亮色主题

**主题**

- 新增亮色主题（`html[data-theme="light"]`），走「令牌先行」：主样式里五族半透明色（金 / 亮金 / 深底 / 玻璃 / 淡墨）与七个十六进制色统一改为 `color-mix(... var(--x) ...)`，全站 218 处 color-mix、556 处变量引用，颜色不再散落在选择器里
- 亮色不是反色：`--void / --ash / --gold / --ivory / --line` 等在 `[data-theme=light]` 下整体换肤（纸色底、赭金主色、墨色正文）；朝圣页领取板保留为「暗岛」，灯箱遮罩在亮色下仍用深色，保证图片与说明牌有对比
- 今日圣像横幅改为「图 + 纸色题签」：不再整幅蒙白，文字落在半透明纸签上，图片恢复通透
- 灯箱：关闭与翻页按钮改纸色描金，作品说明牌用近不透明纸色
- 拾遗对比度：图鉴分类 chip、搜索占位符、「轻触奏响」提示、页头 Logo、主按钮、移动端抽屉与关闭按钮

**交互**

- 顶栏新增主题开关（太阳 / 月亮），`localStorage` 记忆，首次访问跟随系统 `prefers-color-scheme`
- `<head>` 内联初始化脚本先于首屏绘制写入 `data-theme`，切换与刷新都不闪白
- 移动端把主题开关与汉堡按钮抬到抽屉之上（原先被 `z-index:130` 的抽屉盖住，只能点遮罩关闭），抽屉底色改为不透明纸色

**兼容**

- 暗色主题逐屏回归：首页 / 展厅 / 纪年 / 朝圣 / 友站 / 检索 / 游客中心 / 图鉴 × 1440·390·1910，无横向溢出、无 0 像素图
- 亮色同样跑完 8 视图 × 3 档宽度，页面宽度与容器一致

## v18.4.1（2026-11-20）· 素材仓 v3.2.6 对账

**修复**

- 上游素材仓已到 v3.2.6（406 件），站点仍停在 410 件，CI 的 `vault links` 因此报「410 cards but the manifest lists 406 items」
- 用 `build_vault.py` 从 `assets.json` 重建图鉴区块：406 张卡、分类 chip、计数器一并更新
- 表情素材 74 → 70 枚，「典藏原图」97 → 90 MB，由生成器按新清单重算
- 首页 meta、结构化数据、目录卡、朝圣页入口按钮里的「410 件」同步改为 406

## v18.4.0（2026-11-20）· 图鉴独立成视图

**结构**

- 「圣物图鉴」从朝圣页尾部的锚点区块，提升为独立视图 `#relics`：自带 `view__bar`（返回目录 / 圣物图鉴 / 素材总览）、分类 chips、搜索框与 410 张卡
- 导航新增「图鉴」，共 8 项；移动抽屉同步
- 朝圣页尾部改为一个入口按钮「打开圣物全图鉴 · 410 件素材」，页内不再塞 410 张卡（朝圣页图片数由 431 降到 21）
- 去掉新视图里重复的 `section__head`，标题只保留 `view__bar` 一处

**修复（v18.3.0 引入）**

- 上一版给图片补 `width`/`height` 后，`height` 属性作为表现提示覆盖了 `aspect-ratio`：图鉴卡高度按原图比例散开（204×270、204×480 混排），证言图与首页三幅画同样受影响
- 给 `.vault-card img`、`.search__card img`、`.masthead__art img` 补 `height:auto`，恢复 4:3 / 16:9 / 2:3 的统一裁切

## v18.3.0（2026-11-20）· 图片尺寸、无障碍与逐图取景

**性能 / 布局稳定**

- 645 个 `<img>` 中 642 个补上 `width` / `height`（按本地文件真实像素计算），图片未加载时不再撑出错误高度，CLS 有了约束
- 剩余 3 个是运行时注入的 `#dailyImg` / `#lbImg` / `#chamberImg`，尺寸由 JS 决定，保持原样

**无障碍**

- 208 个 `<figure>` 全部补 `aria-label`，内容取 `figcaption` 的 `<cite>` + 厅名，以「作品 · 厅」形式朗读
- 展厅 207 张作品卡不再是无名分组

**取景**

- 展厅横滑卡按图片真实长宽比逐图设置 `object-position`：竖构图 28%、方构图 38%、横构图 50%，替代原先全局 32%
- 没有改成 4:5：本馆藏大量横幅名画（《加冕》《之筏》《天启四骑士》），统一裁成 4:5 会左右切掉主体、且同屏可见卡数从 3 张降到 2 张

**节奏**

- 展厅之间上边距 56+64 → 40+48，`左右滑动` 到「壹·圣典」的空档由 294px 收到 88px；展厅页整页 7,050 → 6,660px

**说明**

- 全站 8 视图 × 1440 / 390 / 1910 三档扫描：无横向溢出、无 0 像素图片、无超宽图片

## v18.2.0（2026-11-20）· 内页节奏与版面清理

**版面**

- 七个内页的页头由 376px 压到 246px：去掉页头里的半圆拱图标与分割线，标题 `clamp(1.7rem,4.2vw,2.7rem)` → `clamp(1.6rem,3.4vw,2.2rem)`，`view__bar` 上留白同步收紧
- 朝圣页由两列改单列：壁纸 3 列 × 2 行、表情 6 列、视频 6 列，首卡下方原本近半屏的空洞消失，壁纸预览由 152px 放大到 380px
- 友站星图 5 张卡挤在 4 列、第二行只剩孤卡 → 列宽 252 → 202px，五卡单行；标题加 `text-wrap:balance`，不再出现「奶蛙官 / 网」这种单字换行

**说明**

- 本版只动版式，未改内容与数据；门禁 8/8 通过

## v18.1.2（2026-11-20）· 搜索引擎基建与取景修正

**新增**

- `docs/robots.txt` 与 `docs/sitemap.xml`，站点首次对爬虫给出明确入口
- `<link rel="canonical">` 指向主域 `https://nailoong-universe.pages.dev/`
- `WebSite` 结构化数据（JSON-LD），补 `name / alternateName / url / inLanguage`

**修复**

- `og:url` 与 `og:image` 仍指向 GitHub Pages 镜像，与主域不一致，已改到 Cloudflare 域
- 展厅横滑卡固定 `object-position:center`，竖构图名画的头部被裁掉，改为 `center 32%`
- 图鉴最小列宽 168px 在 1910 宽下只有 168px 一列，改为 190px（实测 6 列 / 203px）

**工程**

- `check_site.py` 的 HTML 门禁把 JSON-LD 当 JS 解析而误报，现跳过 `application/ld+json` 等非 JS 内联块

## v18.1.1（2026-11-20）· 顶栏回归修复

**修复**

- 移动抽屉里的「圣殿配乐 / 趣味音效」开关被 `.nav__links` 的横向 flex 当作普通导航项，在桌面顶栏挤成一行并压住「游客中心」。现默认 `display:none`，仅在 ≤860px 抽屉内展开，桌面顶栏恢复 7 项原貌。

## v18.1.0（2026-11-20）· 门厅重构与视觉对齐

**重构**

- 拆除满屏「圣殿之门」`hero` 与「画廊圣门」`temple3d` 两段，首页首屏改为紧凑门厅：标题、一句定位、三个数字与两个入口，右侧三幅竖排真迹
- 序言由整屏文字墙改为「左文右画」：一句主张 + 一句邀请 + 一幅《奶蛙圣殇》
- 「今日圣像」由纯文字卡改为 21:9 横幅大图，标题与厅名压在图上，按日期确定性轮换
- 圣殿目录补齐第四张卡「圣物图鉴」，四卡恢复等分
- 导航新增「纪年」，移动端改为抽屉式面板（含遮罩、Esc 关闭、`aria-expanded`）

**修复**

- 首页统计「90 MB」与实际 97 MB 不符，已校正
- 删除 `navigate()` 中 `#temple3d` 死分支
- 图鉴同步素材仓 v3.2.3，381 → 410 件

**移动端**

- 展厅首屏标题与「壹·圣典」之间原有 145px 空档，收紧展厅上下间距后降至 56px
- 常驻的音效/配乐浮标在 ≤640px 会压住正文与轮播箭头，改为收进导航抽屉，抽屉底部新增「圣殿配乐 / 趣味音效」开关并双向同步状态
- 抽屉里的当前项下划线原为通栏，改为左侧 34px 短金线，不再像分割线
- 修复 `.reveal` 元素在快速滚动或深链直达时停在 `opacity:0`、整块内容不可见的问题，补滚动兜底

**排版**

- 区块垂直间距由 `clamp(64px,10vw,120px)` 收敛到 `clamp(40px,5.6vw,80px)`，1910 宽下相邻区块由 240px 降至 160px
- 编年史纪元标题不再长期停在 40% 透明，基线提到 88%，滚动到视口时补到 100%

## v18.0.0（2026-11-02）· 内容治理与工程基线

**修复**

- **图鉴原图链接全面失效**：`docs/index.html` 中全部 385 张卡片的 `href` 被双重百分号编码
  （`%25E5…`），点击后落到素材站首页而非原图。根因是上一轮注入脚本对已经编码的
  `assets.json.raw` 又做了一次 `quote()`。现已全部还原为单次编码，抽样与全量抽查均返回真实图片。
- **83 件自托管圣像无原图入口**：这些作品的原图就存放在本仓库 `docs/assets/`，但
  `data-original` 被写成 `#`，灯箱「查看原图」因此被兜底逻辑隐藏。现已逐件指向自身原图，
  按钮文案由「查看仓库原图」改为「查看原图」，因为其中一部分并不在素材仓。
- **4 处多余闭合标签**：`docs/index.html` 存在 3 个多余的 `</div>` 与 1 个多余的 `</section>`，
  浏览器会静默忽略，但会干扰解析与后续自动化。现已移除，全页标签平衡。

**内容同步**

- **图鉴补齐至 387 件**：素材仓已有 387 件，官网图鉴停留在 385 件，缺「圣殿序曲（网页版）」
  与「圣殿序曲 · 封面」。现由 `scripts/build_vault.py` 从 `assets.json` 直接重建，
  分类 chip、卡片与计数器一并更新，缩略图补齐到本地。
- **首页统计改为数据推导**：`186 件 / 8 馆 / 32 枚 / 311 MB` 四项长期手写，已与真实馆藏脱节。
  现由 `collection.json` 与素材清单计算得出：187 件 / 8 馆 / 69 枚 / 97 MB。
  「典藏原图」只统计展厅实际引用的原作，不是整个库房的体积。
- **藏品索引重建**：`docs/data/collection.json` 重新导出，新增「大笑藏馆巡展 · 三」，共 187 件。

**工程基线**

- **新增 `scripts/build_vault.py`**：图鉴区块的单一生成器，带 `--check` 幂等校验与
  `--fetch-thumbs` 补齐缩略图。它取代了此前散落在工作区的一次性注入脚本，双重编码这类
  问题从此由生成器而非人工编辑兜住。
- **新增 `scripts/check_site.py`**：仓库唯一门禁，覆盖结构、图鉴一致性、缩略图、藏品索引、
  版本一致性、HTML 标签平衡与内联脚本语法、本地引用与外链抽样。CI 与本地跑同一条命令。
- **新增 `VERSIONING.md`**：SemVer 规则、版本出现位置清单与发布检查表。
- **版本号重置**：此前 `VERSION`、CHANGELOG、Service Worker 缓存三者互不一致
  （v17.8.0 / v17.7.2 / nw-v17.11.0）。自本次起三者严格同源，Service Worker 缓存升至
  `nw-v18.0.0`，老客户端会全量失效旧缓存。
- **移除 `site/`**：该目录是一套未完成的 Astro 重写版，只有 74/134 件内容、因缺 60 张缩略图
  而构建失败，且从未被任何工作流构建。它与 `docs/` 的静态站点重复，README 里却被描述成
  「旧版画廊（仅存档）」。按「只保留必要部分」原则删除，避免贡献者误改无效代码。
- **校验脚本去掉硬编码件数**：`scripts/export_collection.py` 原先把「藏品应为 186 件」写死，
  馆藏一增长就报错。改为校验非空、编号唯一与展厅数，件数交给数据本身。

## v17.8（2026-10-26）· 圣物全图鉴

- **全量资源接入**：「朝圣之路」新增「圣物全图鉴」，直接消费素材仓库的 `assets.json` 与 `thumbs/`，一次展示全部 215 件素材（名画/大笑藏馆/表情/艺术场景/高清/4K/帧图/圣影/品牌）
- **分类筛选 + 关键词检索**：9 个分类 chip + 实时件数 + 名称/叙事搜索，215 件全部静态渲染，缩略图懒加载
- **原图直达**：每件素材点击即打开 wallpaper 仓库原图，视频/动图/图片类型与体积在卡片上标注
- **同步机制**：素材仓新增 `scripts/build_assets.py` 与 `Assets Check` CI；官网侧 `docs/data/assets.json` + `docs/assets/relics/` 为同源产物
- **版本一致性**：Service Worker 缓存升至 `nw-v17.8.0`，游客中心文案与殿史纪年同步

## v17.7.2（2026-10-26）· 版本一致性

- Service Worker 缓存版本由 `nw-v17.6` 同步为 `nw-v17.7.2`，确保 PWA 客户端全量失效旧缓存
- 游客中心「殿史纪年」补 v17.7 条目，避免页面版本与发布版本脱节
- 无界面功能改动

## v17.7.1（2026-10-26）· 回归问题修补

- **纪元导航吸顶**：`.artwalk__nav` 的 sticky 顶部从 18px 调整为 88px（移动端 78px），不再钻进固定导航下方
- **移动端回顶按钮**：`#toTop` 在小屏移到左下，避免与右下角琴音按钮重叠
- **检索卡片标题**：小屏由单行省略改为最多两行，长标题可读性提升
- 首次回归验证：灯箱关闭回检索、Esc 关灯箱/退单厅、#halls/#chronicle 深链遮挡、原图外链 200、展厅卡片标题与音效按钮位置均通过

## v17.7（2026-10-26）· 体验修复

- **仓库原图外链修复**：配合 wallpaper v2.5 命名规范化，`classic/` 与 `frames/` 的 73 个「查看仓库原图」链接恢复可用
- **灯箱关闭回归来源视图**：从检索页打开作品后再关闭，保持在检索页并还原文档标题，不再跳回展厅
- **Esc 行为对齐说明**：灯箱按 Esc 可关闭；单厅深链 `#hall-N` 按 Esc 返回全部展厅；放映厅仍由自身 Esc 退出
- **深链导航遮挡修复**：直接打开 `#halls` / `#chronicle` 时视图头不再被固定导航遮住，`#era-N` 纪元锚点补 `scroll-margin`
- **移动端细节**：作品标题不再单行省略；音效/琴音按钮移至右下并缩小，避免压住卡片正文；导航触控目标提升到 44px；艺术史长河标题不再断词
- **文档校正**：README 技术描述改为「纯静态站点」（不再宣称单文件自包含）；仓库描述同步为 186 件馆藏

## v17.6（2026-10-18）· 趣味音效（响应 issue #1）

- **喂到哈哈大笑**：点开或翻页到任意一件圣像，奶娃笑六声（Web Audio 现场合成，音高逐级下滑 + 高次泛音，约 0.6s），对应「奶龙吃到就会哈哈大笑」
- **被吃噶就塞**：说明牌里再点一下大图（或聚焦后按 Enter/Space），先来一记下滑的「噶」再接两声闷下去的「塞」，对应「被吃就是噶就塞」
- **可关可记**：左下角新增音效按钮（与圣殿琴音同列），`aria-pressed` 播报状态，选择写进本机 `localStorage.nwSfx`，默认开启
- **不越浏览器规矩**：首次真实手势（pointerdown/keydown）之前一律不发声，规避自动播放拦截；无 `AudioContext` 的环境整块静默降级，不影响原有交互
- **零外部素材**：全部用振荡器合成，未引入任何音频文件，不涉及第三方音源版权
- 验证：`node --check`（内联 JS 46156 字符）通过、CSS 花括号 678/678 配平、`<dialog>`/`<button>`/`<svg>` 标签配对；jsdom 端到端 22 项断言全绿（装载/手势前静默/点开笑 12 振荡器/翻页再笑/被吃 3 振荡器/Enter 等效/无关键不发声/关闭后不发声/持久化 off→on），并与未改动页面做基线对照——页面错误 4 条、警告 1 条完全一致，即新增代码零引入

## v17.5（2026-09-29）· 分享与回访

- **分享卡片（OG/Twitter）**：补齐 `og:title/description/url/image/site_name/alt` + `twitter:card`（此前缺失，微信/QQ/Telegram 等分享无预览卡片）
- **无 JS 降级**：`.reveal/.stagger` 原本未做 `html.js` 门控，禁 JS 时内容停留在 `opacity:0` 不可见——新增 `<noscript>` 样式覆盖强制可见
- **今日圣像**：首页新增「今日圣像」卡——按本地日期确定性轮换（全站每天同一件），显示日期/标题/所属厅，一键前往观展
- **参观足迹**：游客中心新增「参观足迹」卡——最近看过的 8 件圣像（仅存本机 localStorage，隐私友好），缩略图 + 标题，点击重新打开，支持一键清空；殿史纪年补齐 v17.x 全部条目
- 验证：`node --check` + CSS 括号 670/670；Playwright 4 视口 × 6 视图 0 溢出 0 错误；OG 7 标签/每日轮换确定性/足迹记录·重开·清空/回归项全绿

## v17.4（2026-09-28）· 扩展：PWA / 随缘一观 / 复制深链

- **PWA 离线可装**：新增 `manifest.webmanifest`（名称/主题色 #0B0806/standalone）+ 由馆藏 logo 生成的 192/512/maskable 三枚图标；`sw.js` Service Worker——导航请求 network-first 离线回退外壳、同源媒体 cache-first 运行时缓存（只缓存 200 全量响应防视频 206 分片污染，上限 240 条自动淘汰）；游客中心「把圣殿装进口袋」安装按钮（`beforeinstallprompt` 捕获，已安装/不支持环境自动隐藏；`file://` 打开自动跳过注册）
- **「随缘一观」**：检索页新增随机开馆按钮，一键随机打开任意一件馆藏说明牌（复用 `window.NW.open` 索引，与灯箱编号体系一致）
- **「复制链接」**：灯箱说明牌新增一键复制当前作品深链（Clipboard API + `execCommand` 降级），复制成功「已复制 ✓」`role=status` 播报
- 验证：`node --check` 通过（内联 JS + sw.js）、manifest JSON 合法、CSS 括号配平；Playwright 4 视口 × 6 视图 0 溢出 0 页面错误；随机开馆/复制无崩溃/安装按钮默认隐藏/SW 在 file:// 下正确跳过全部实测；v17.3 行为回归（白屏修复/导航态/标题/检索）全绿

## v17.3（2026-09-28）· 体验补缺（全面审计）

- **路由健壮性**：非法厅号 `#hall-99` 不再白屏（原 `body.hall-solo .hall{display:none}` + 无校验导致八厅全隐藏）——回落全部展厅并清理脏 hash；作品深链兼容 `#w-NW-x-xxx` 带前缀写法，编号不存在时把地址栏复位为 `#halls`
- **文档标题同步**：切换视图更新 `document.title`（圣殿之门 / 常设展 / 艺术史长河…），单厅显示厅名、灯箱显示作品名，关闭后还原——浏览器历史与分享卡片直达语境
- **顶部导航当前态**：路由驱动 `.on` 高亮 + `aria-current="page"`（此前顶部导航完全没有当前视图指示）
- **键盘可达**：186 件作品大图补 `tabindex="0"` + `role="button"` + Enter/Space 打开说明牌（此前只有鼠标 click）；灯箱为原生 `<dialog>`，关闭后焦点自动回到触发图
- **放映厅焦点管理**：`role="dialog" aria-modal="true"`，进入即聚焦容器、Tab 圈闭在厅内、Esc 退出后焦点还原到触发按钮
- **无障碍细节**：新增 skip-link「跳到主内容」（Tab 首个即现）；检索空态 `role="status"` 播报；`section[id]` 统一 `scroll-margin-top` 防吸顶导航遮挡锚点；移动端导航点击区加大到 ≥40px
- 审计过程：静态走查（死链/空态/无障碍/路由逻辑）+ Playwright 动态矩阵（375/768/1440/1920 × 6 视图 0 横向溢出、0 控制台错误；白屏修复/标题/导航态/键盘/焦点圈闭/深链规范化/检索 12 件+空态 全部实测通过）

## v17.2（2026-09-28）· 细节点缀 / 过渡 / 画面动态

- **视图金色光幕过渡 `.fxwipe`**：每次切换视图触发一道金色光晕扫过（0.62s），与 View Transitions 叠加，跨浏览器一致；`prefers-reduced-motion` 下自动关闭
- **圣门金尘 `.dust`**：首页 Hero 注入 30 颗上浮金色微粒（JS 动态生成，随机尺寸/时长/延迟），呼应「圣光降临」氛围；减弱动效下不生成
- **首屏 Ken Burns 缓推慢摇**：四幅名画轮播叠加 `heroKB` 缩放位移，画面「活着」而非静帧
- **作品画面动态**：展厅作品悬停缓推放大 + 提亮（`scale(1.09)` + 饱和/亮度），传送门悬停流光、影音封面流光，强化「可交互的圣像」
- **圣咏宏大化（Web Audio 混响）**：`AudioContext` + `ConvolverNode` 合成 2.8s 教堂混响 + 主增益，使圣殿琴音更「宏大」；任何不支持/失败均静默回退普通播放
- **音频默认起播修复（关键 bug）**：原逻辑中「首次轻触」的 `pointerdown` 会先起播、紧接着按钮自身的 `click` 又暂停，导致「点了音乐键却没声音」；现让音乐键自身的手势交由其 `click` 处理，首次轻触不再双重开关，默认即有圣殿琴音（被浏览器拦截时首次交互即响）
- **View Transitions 加固**：首屏初始化跳过过渡（避免「aborted because of invalid state」）、重叠导航加 `__vtRunning` 守卫、捕获 `ready/finished/updateCallbackDone` 拒绝，杜绝控制台报错
- 验证：Playwright 双端（1440×900 / 390×844）× 全路由零控制台错误、零横向溢出；金尘注入 30 颗、光幕每次导航触发；音频单点 `play:1 / pause:0`（无双重开关）；减弱动效下金尘 0 颗、光幕不触发

## v17.1（2026-09-28）· 现代视觉层

- **View Transitions API**：视图切换接入 `document.startViewTransition`（渐进增强，不支持的环境自动回退原动画）
- **极光底幕**：全站新增四层径向渐变极光缓慢漂移，填合视图留白形成纵深
- **流光标题**：视图主标题金属渐变流光（`background-clip:text` + 位移动画）+ `text-wrap:balance` 防孤字
- **玻璃导航**：导航常驻毛玻璃（`backdrop-filter`）+ 底缘渐隐遮罩，链接下划线改为渐变延展动效
- **新组件**：顶部金色阅读进度条、右下角玻璃「回到顶部」圆钮（安全区适配，层级低于放映厅/灯箱）
- **装饰系统**：视图头部新增金线装饰分隔，填合标题与内容间空档（6 处视图头部统一）
- **现代 CSS**：`color-scheme:dark`、`accent-color`、`:has()` 画框破损警示态、`scrollbar-width` 细滚动条、`--ease-spring` 弹性缓动令牌
- **无障碍**：以上全部动效在 `prefers-reduced-motion` 下整体降级为静态
- 验证：双端 × 七路由零报错零溢出；极光/装饰线/进度条/回顶实测工作；层级核查（进度条 120 / 回顶 110 < 放映厅 1200 < 灯箱顶层）

## v17（2026-09-28）· 美术馆化改造

- **命名统一**：站内与素材仓同步「奶龙系 → 奶蛙」（7 件名画藏品 + 同名叙事 txt；「奶蛙雷帝杀龙」保留，杀龙为叙事情节）
- **作品说明牌**：灯箱升级为「左图右牌」展签布局，新增馆藏编号 `NW-<厅>-<序号>`、形制、原作对照（字段由页面已有数据推导）
- **馆藏检索 `#search`**：关键词（标题/叙事/展厅）+ 八厅筛选，结果直达作品说明牌，上限 120 条并提示缩小范围
- **单厅视图 `#hall-N`**：前言墙 + 馆藏网格（桌面多列 / 移动两列），可单独分享；带「← 全部展厅」返回
- **作品深链 `#w-<编号>`**：打开与翻页同步地址栏，分享链接可直接打开对应作品；关闭后回到 `#halls`
- **游客中心 `#about`**：参观须知 / 关于本馆 / 版权与二创 / 一起建殿 / 无障碍与性能 / 殿史纪年
- **放映厅**：巡展进度条 + 播放·暂停控制，退出自动暂停并释放解码
- **吸顶厅导航**：常设展八厅导航吸顶常驻，滚动时精准高亮当前所在厅（canonical scrollspy，八厅判定 8/8）
- **数据可校验**：`scripts/export_collection.py` 从页面导出 `docs/data/collection.json`（186 件藏品 + 自动校验件数 / 命名 / 叙事 / 原作外链），单一数据源雏形
- **文档同步**：README 重写体验亮点与技术矩阵、补常用入口表；PLAN.md 标注各 Phase 完成状态；本文件新增 v17 条目
- **修复**：字体 CDN 404（改 fonts.googleapis.com）；`@media` 少闭合花括号导致朝圣之路桌面端样式失效；影音厅封面点击不播放（`v.click()` → `play()`）；灯箱/放映厅视频无控制条；艺术史长河《最后的晚餐》误归中世纪；馆藏计数与描述失实；「奶娃」错字 131 处
- **性能**：全站懒加载 + 206 张 LQIP 模糊占位 + 解码淡入 + 失败兜底；沉浸巡展由「预载全厅」改为邻近预载；首屏图片数 238 → 8~11
- **多端**：≤640px 展厅卡片 78vw 沉浸宽度；≥1680px 版心放宽至 1360px；异形屏安全区适配；`content-visibility` 降低长列表渲染成本

## v16（2026-09-24）· 开源化 + 全面审计

- **审计修复**：补齐 `.work__frame video` 尺寸 CSS（影音厅视频在部分环境显示异常 / 点击不稳的根因）
- **开源化**：新增 CONTRIBUTING.md / CODE_OF_CONDUCT.md / SECURITY.md / Issue & PR 模板；README 全面重写为「奶蛙艺术圣殿」定位
- **素材仓**：wallpaper v2.0 全仓「奶龙→奶蛙」统一命名 + 分类目录 + 188 条叙事 txt
- **圣影重构**：官方圣影 · 一改为「圣殿巡行」（巨型奶蛙缓步巡行圣殿），替换旧版游动形象视频

## v15（2026-09-24）· 圣殿巡行

- 官方圣影 · 一：巨型奶蛙缓步巡行圣殿（Ken Burns 真实素材合成，8.4s）
- 旧版游动形象开场视频删除

## v14（2026-09-24）· 大笑藏馆

- 新增第八展厅「大笑藏馆」：30 件全网收集奶蛙素材（19 大笑 + 11 表情），全站 185 件
- 新增巡展圣影 · 三「大笑藏馆巡展」（12 幕 Ken Burns，29.4s）
- 素材 PNG→WEBP 压缩，发布包回归 50MB 限内

## v13（2026-09-24）· 画廊之门

- 3D 圣殿门（WebGL）替换为纯 CSS 3D 视差「画廊之门」（三层真实画作 + 双开金门 + 门缝圣光）
- 全站「奶龙」→「奶蛙」定位 + 背景收录（官方拉黑纠纷 / B 站考古 / 抽象新神）
- 作品名批量改名 82 件；原横向时间轴重构为「艺术史长河」纵向沉浸页
- 155 件描述逐件个性化重写（100% 唯一）

## v12 及更早

- 双平台部署链路（GitHub Pages + 豆包云）建立
- 八厅雏形 / 灯箱叙事 / 背景音乐 / 沉浸巡展等基础能力上线

## v16.4+（2026-09-24）· 功德化

- 官网：圣物陈列室预览修复（壁纸横版16:9 + 6件带名、表情12件带名）、视频封面、圣殿之门强化
- README：撤除豆包镜像入口（仅留 GitHub Pages + 素材仓）、加入口表 / 游客须知 / 香油钱 Star 引导
- CONTRIBUTING：幽默化重写（参与路径表格 / 圣殿守则）
- 移除空 submodule wallpapers、修正 resources/ports.yml 过时描述
