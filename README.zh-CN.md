<p align="center">
  <img src="readme/banner.webp" alt="奶蛙宇宙 · NAIWA VERSE" width="100%">
</p>

<p align="center">
  <a href="https://naiwa-verse.pages.dev/"><img src="https://img.shields.io/badge/在线-naiwa--verse.pages.dev-f6c544?style=for-the-badge&logo=cloudflare&logoColor=111111" alt="在线站点"></a>
  <a href="https://github.com/NaiwaStudio/NaiWa-Verse/releases/tag/v1.18.3"><img src="https://img.shields.io/badge/版本-v1.18.3-2f6b5b?style=for-the-badge" alt="版本 v1.18.3"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/许可-MIT-3b82f6?style=for-the-badge" alt="MIT 许可"></a>
  <a href="https://github.com/NaiwaStudio/NaiWa-Verse/stargazers"><img src="https://img.shields.io/github/stars/NaiwaStudio/NaiWa-Verse?style=for-the-badge&logo=github&color=f6c544" alt="GitHub 星标"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <img src="readme/demo.gif" alt="奶蛙宇宙首页：奶蛙狂笑循环、3D 星海与实时馆藏计数" width="88%">
</p>

## 一只奶蛙，一整个宇宙

**奶蛙宇宙（NaiWa Verse）** 是一座由爱好者维护的 **奶蛙与奶家人** 开放档案馆。它从一次 AI 误读开始，长成了一张会呼吸的星图：**13 个星座、2253 件登记在册的藏品**，加上前世今生编年史、来源账本和 230 位 GitHub 朋友。

- **13 个星座 · 2253 颗星**：每件藏品都有 `NW-<星座>-<序号>` 编号、来源登记卡、授权与故事。
- **8 个可交互页面**：星门、星图、星体档案、奶家人、前世今生、全网搜集、外链总账、奶蛙朋友圈。
- **真的会动**：首屏奶蛙官网狂笑原片、可拖拽的 36 位奶家人关系星图、76 款游戏封面 3D 环绕转盘、⌘K / Ctrl K 全站搜索、离线 PWA。
- **认真打磨**：零运行时框架、零外部 CDN、字体自托管；Nunjucks 模板、Pagefind 搜索、focus-trap、html-validate、Playwright + axe + Lighthouse 自动巡检。

<p align="center">
  <a href="https://naiwa-verse.pages.dev/"><b>🚀 立刻逛奶蛙宇宙 →</b></a><br>
  <sub>不用安装、不用登录；任意页面按 <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> 就能全站检索。</sub>
</p>

| 星门 · 首页 | 星图 · 13 个星座 | 奶家人 · 关系星图 |
| --- | --- | --- |
| ![首页奶蛙狂笑原片](readme/home.webp) | ![十三个星座可点击星图](readme/atlas.webp) | ![可拖拽的奶家人关系星图与馆藏](readme/family.webp) |

## 里面有什么

| 页面 | 可以做什么 |
| --- | --- |
| **星门** | 跟着狂笑原片进门，全站搜索，浏览 13 个星座与前世今生前瞻。 |
| **星图** | 点星空里的星座，切方格视图，按编号 / 作者 / 故事检索，或者随机看一颗。 |
| **星体档案** | 大图 / 视频 / 音频，角色归属、来源、授权与登记卡，一键复制档案链接。 |
| **奶家人** | 拖拽物理关系星图，查看 36 位成员与 38 条关系、官方狂笑原片自动循环、原创 BGM 与 3D 游戏封面环。 |
| **前世今生** | 从 2024-10-02 星野 AI 误读到今天的十一个里程碑，每个节点带证据强度与出处。 |
| **全网搜集** | 来源账本：每条外部来源、作者、许可与件数一目了然。 |
| **外链总账** | 63 条站外链接：B 站原创动画、手书、黏土手工、抖音 / 小红书与 GIF 图库。 |
| **奶蛙朋友圈** | 230 位奶蛙 / 奶龙 GitHub 朋友、8 个圈子：本地头像、仓库预览卡、随机串门、深链名片。 |

## 本地预览与校验

```bash
# 直接看：零构建
python3 -m http.server 8765 --directory docs   # 打开 http://127.0.0.1:8765

# 跑完整门禁
npm ci
npm run build:templates && npm run build:search
python3 scripts/check_site.py
npm run qa
```

- **唯一事实源**：`docs/assets.json`，原图旁配同名 `.txt` 登记卡（在 `docs/<星座目录>/`）。
- **版本与协作**：[CHANGELOG.md](CHANGELOG.md) · [VERSIONING.md](VERSIONING.md) · [CONTRIBUTING.md](CONTRIBUTING.md)
- **资料说明**：`docs/SOURCES.md` · `docs/DUPLICATES.md` · `docs/AUDIT.md` · `docs/VOICE.md`
- **朋友圈规则**：`docs/friends.json` 人工审核 + 每周 `friends-scan.yml` 自动找候选；只登记名片与链接，不镜像代码。

## 奶蛙工作室的其他作品

| 项目 | 是什么 |
| --- | --- |
| **[奶蛙壁纸 · NaiWa-Wallpaper](https://github.com/NaiwaStudio/NaiWa-Wallpaper)** | Windows / Linux 桌面客户端 + Chrome / Edge 新标签页扩展，内置 135 张壁纸。 |
| **[奶蛙的结合 · naiwa](https://github.com/NaiwaStudio/naiwa)** | 受《以撒的结合》启发的像素同人地牢游戏，浏览器即玩。 |
| **[奶家族像素表情包 · naiwa-pixel-stickers](https://github.com/NaiwaStudio/naiwa-pixel-stickers)** | 制作微信动态像素表情的 Codex Skill。 |

不收门票，只收星星。觉得好玩，点个 ⭐ 就是往功德箱里投了一盏灯。

## 授权与边界

代码采用 **MIT**。藏品按各自条目的授权使用（多数 MIT，部分 CC BY 4.0 或作者声明），原图旁登记卡逐件写明来源与许可。本站是非官方同人档案馆，只收奶蛙与奶家人，不包含奶龙官方角色与官方素材；奶蛙是网友对奶龙的二次创作，原型权利归原权利人。如你是权利人并认为某条内容不宜展示，请开 Issue，核实后下架或调整。
