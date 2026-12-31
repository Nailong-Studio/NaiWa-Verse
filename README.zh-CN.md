# 奶蛙宇宙 · NAIWA VERSE

**从一次 AI 误读开始的非官方档案馆：2257 件藏品、16 个星座、前世今生与全网搜集素材。**

[![Live](https://img.shields.io/badge/live-naiwa--verse.pages.dev-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://naiwa-verse.pages.dev/)
[![Stars](https://img.shields.io/github/stars/NaiwaStudio/NaiWa-Verse?style=for-the-badge&label=Star&color=FFD700&logo=github)](https://github.com/NaiwaStudio/NaiWa-Verse/stargazers)
[![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](LICENSE)

[English](README.md) · **简体中文**

---

## 这是什么

一座以「星图」为索引方式的小型档案馆。宇宙不是背景：

- **星座** = 16 个素材分类
- **星体** = 每一件登记在册的素材，编号 `NW-<星座序号>-<三位序号>`（如 `NW-1-037`）
- **轨道** = 前世今生的编年史

站内有八个页面：

| 页面 | 路径 | 内容 |
| --- | --- | --- |
| 首页 · 星门 | `docs/index.html` | 奶蛙官网狂笑原片首屏循环、奶氏家族 17 张官方头像跑马灯（点头像深链到角色）、奶蛙游戏 12 款预览、搜索、十六星座索引、编年前瞻、最新入库 |
| 星图 | `docs/atlas.html` | 十六星座全星图（可点击）、星座轨道陈列、档案条目、方格视图、热门检索、随机看一颗与全站检索 |
| 星体档案 | `docs/work.html?id=NW-1-037` | 大图 / 视频 / 音频、编号、角色归属、来源、授权、登记卡与同星座推荐；复制档案链接、←/→ 切换同星座星体 |
| 奶家人 | `docs/family.html` | 36 位核心奶家人、38 条关系（另 54 种奶科生物收在星图 NW-13）：可拖拽物理星图（关系光粒流动）、角色档案与馆藏图；奶蛙官网狂笑原片自动循环/选片、官网背景复刻、原创星海 BGM、76 款游戏封面 + 3D 封面环绕转盘 + 6 张实拍 |
| 前世今生 | `docs/history.html` | 2024.10.02 星野 AI 误读 → 2026.12 奶家人图谱上线的十一个里程碑，每个节点标注证据强度与出处 |
| 全网搜集 | `docs/collect.html` | 来源账本：每一条外部来源、作者、许可与件数，以及可分批展开的外部星体一览 |
| 外链总账 | `docs/links.html` | 63 条站外链接：B 站原创动画、手书、橡皮泥/黏土手工 UP 主、抖音/小红书分享与 GIF 图库入口，支持关键词 + 平台联合检索 |
| 奶蛙朋友圈 | `docs/friends.html` | 230 位奶蛙 / 奶龙 GitHub 朋友、8 个圈子：本地头像 + GitHub 预览卡、圈子筛选、搜索、排序、随机串门、`?id=owner/repo` 深链名片弹窗；只收名片与链接，不搬代码；含自荐 / 认领 / 下架 Issue 表单与每周自动候选 |

全站纯静态输出、无运行时框架、无外部 CDN 依赖（页面由 `site/pages/` 经 Nunjucks 模板生成到 `docs/`，见「本地校验」）；字体为自托管 woff2 子集。任意页面可用 **⌘K / Ctrl+K** 唤起全站快速搜索面板（星体 / 奶家人 / 朋友圈 / 外链 / 页面），手机顶栏也有搜索按钮；前世今生带粘性章节跳转条。全站带透视 3D 星海、卡片 3D 指针倾斜与滚动入场；2026-12-28 起首页首屏直接循环奶蛙官网狂笑原片、标题奶蛙黄高亮、全站导航与 favicon/PWA 图标换奶蛙官方头像 Logo；首页另有 12 款奶蛙游戏墙、⌘K/Ctrl+K 搜索快捷键；右下角「✦ 动效」开关由站内显式控制（默认开，不再被系统「减少动态效果」一键停掉）。主站以 Cloudflare Pages 为准。

## 素材总清单

- **唯一事实源**：`docs/assets.json`（2257 件 · 16 个星座 · 每件含编号、标题、叙事、文件、缩略图、预览图、来源、授权、同名登记卡）
- **原图**：`docs/<星座目录>/`（与同名 `.txt` 登记卡一起）
- **缩略图**：`docs/thumbs/`（最大 480px）
- **预览图**：`docs/preview/`（最大 1600px，WebP）
- **来源、去重与审计**：`docs/SOURCES.md`、`docs/DUPLICATES.md`、`docs/AUDIT.md`、`docs/VOICE.md`

编号规则：`NW-<星座序号>-<三位序号>`。`圣典名画` 是 1 号星座，所以 `NW-1-037` 就是《戴珍珠耳环的少女》。

## 奶蛙朋友圈

- **数据**：`docs/friends.json`（230 位朋友 · 8 个圈子 · 唯一人工审核名单，含星标、语言、许可、最近推送、作者、本地头像与 GitHub 预览卡路径）
- **图片**：`docs/friends/avatars/`（作者头像，128px WebP）与 `docs/friends/previews/`（GitHub 自动生成的仓库预览卡，640×320 WebP）
- **脚本**：`python3 scripts/collect_friends.py --refresh --images`（刷新已收录仓库元数据与图片）；`--scan`（只读扫描候选，输出 JSON + Markdown 摘要）；`--check`（结构校验）；`--prune-images`（清理未引用图片）
- **每周发现**：`.github/workflows/friends-scan.yml` 每周一自动扫描 20 组关键词并把候选开成 / 更新到 GitHub Issue；**不会自动上线**，人工审核后写入 `friends.json` 并刷新
- **原则**：只登记仓库名片与链接，不镜像代码；明确与奶蛙 / 奶龙 / 奶家人相关的公开仓库才收录；归档 / 派生仓会在名片上标注

## 仓库结构

```
.
├── site/pages/           ← 8 个页面的模板源（共享 header / footer 由 partials 提供）
├── site/partials/        ← header.njk、footer.njk（统一导航与页脚，只改一处）
├── site/pages-meta.json  ← 每个页面的 active 导航、页脚说明与间距
├── docs/                 ← 构建后的静态站（模板渲染结果 + 全部素材，直接发布）
│   ├── index.html  atlas.html  family.html  work.html  history.html  collect.html  links.html  friends.html  404.html
│   ├── family.json  links.json  friends.json  ← 奶家人关系（36 节点 / 38 边）、外链总账、朋友圈 230 位朋友
│   ├── official/                      ← 官网狂笑原片 / Poster / Logo / 官网实拍 / 原创 BGM / 76 款游戏封面与实拍
│   ├── family/avatars/                ← 36 张角色头像（含 17 张官方家族头像）
│   ├── friends/avatars/ friends/previews/  ← 朋友圈作者头像（128px）与 GitHub 预览卡（640×320）
│   ├── nv.css  nv.js  nv-search.js  stars.js  ← 样式、全站脚本、搜索与离线模块、活星野（星尘指针物理）
│   ├── assets.json       ← 2257 件总清单（唯一事实源）
│   ├── preview/ thumbs/  ← 网页预览图与缩略图
│   ├── classic/ art/ emotes/ poses/ poses-wall/ pet/ hd/ 4k/ mobile/
│   ├── frames/ videos/ fan-videos/ audio/ assets/ laugh-gallery/ family/   ← 原图 + 同名 .txt 登记卡
│   ├── fonts/ icons/ manifest.webmanifest  robots.txt  sitemap.xml  _headers
│   └── SOURCES.md  DUPLICATES.md  AUDIT.md  VOICE.md
├── scripts/build-templates.mjs ← Nunjucks 模板渲染（site/pages → docs/*.html）
├── scripts/check_site.py ← 内容门禁（清单 / 链接 / 版本 / 朋友圈）
├── scripts/collect_friends.py ← 朋友圈刷新、候选扫描与图片处理
├── .github/workflows/friends-scan.yml / ISSUE_TEMPLATE/friend-*.yml ← 每周候选与自荐 / 下架入口
├── VERSION  CHANGELOG.md  VERSIONING.md
└── README.md  README.zh-CN.md  CONTRIBUTING.md  SECURITY.md  LICENSE
```

## 本地校验

```bash
# 改过 site/pages 或 site/partials 后先重新生成 docs/*.html
npm ci
npm run build:templates      # 或 npm run check:templates 校验 docs 是否与模板同步
npm run build:search         # 生成 Pagefind 全文索引到 docs/pagefind/（不提交）
python3 scripts/check_site.py
# → 清单 2253 件、NW 编号连续、全部文件存在、站内链接无死链、无外部 CDN
npx playwright install chromium   # 首次本地 QA 前装一次浏览器
npm run qa                   # 9 页 × 3 视口：console / 横向溢出 / axe WCAG A+AA + 搜索 / 灯箱 / SW 离线
npm run qa:lighthouse        # 首页 / 作品档案 / 星图移动端 Lighthouse（可选 CHROME_PATH）
# 本地预览
python3 -m http.server 8765 --directory docs
```

CI：`content-check` 每次 push / PR 跑内容门禁；`qa.yml` 在 docs / site / scripts / package 变更时跑 Playwright + axe + Lighthouse 并上传 `qa-artifacts/`；`links.yml` 每周用 lychee 巡检外链（报告 artifact，失败自动开 issue）；`main` 分支的 `docs/**` 变更会先建全文索引再部署到 Cloudflare Pages（`naiwa-verse` 项目）。

## 姐妹仓库

| 仓库 | 职责 |
| --- | --- |
| [NaiWa-Wallpaper](https://github.com/NaiwaStudio/NaiWa-Wallpaper) | **奶蛙壁纸软件仓**：Windows / Linux 桌面客户端 + 浏览器新标签扩展（`extension/`） |
| NaiWa-Verse（本仓） | 全部素材、前世今生、全网搜集与星体档案的唯一来源 |

## 授权与边界

- 馆藏只收**奶蛙与他的奶家人**，不收奶龙官方角色与官方素材；奶蛙是网友对「奶龙」的二次创作，角色原型权利归原权利人，本站只记录传播史与民间二创，不做官方设定。
- 素材按条目授权使用（多数为 MIT；部分为 CC BY 4.0 或作者声明）。原图与登记卡逐件写明来源与许可。
- 如你是权利人并认为某条内容不宜展示，请开 Issue，核实后下架或调整。

## 香油钱箱

不收门票，只收星星。点一下右上角的 ⭐，就是往功德箱里投了一盏灯。
