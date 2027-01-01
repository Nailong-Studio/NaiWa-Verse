<p align="center">
  <img src="readme/banner.webp" alt="NaiWa Verse — 奶蛙宇宙" width="100%">
</p>

<p align="center">
  <a href="https://naiwa-verse.pages.dev/"><img src="https://img.shields.io/badge/LIVE-naiwa--verse.pages.dev-f6c544?style=for-the-badge&logo=cloudflare&logoColor=111111" alt="Live site"></a>
  <a href="https://github.com/NaiwaStudio/NaiWa-Verse/releases/tag/v1.18.4"><img src="https://img.shields.io/badge/version-v1.18.4-2f6b5b?style=for-the-badge" alt="Version v1.18.4"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3b82f6?style=for-the-badge" alt="MIT License"></a>
  <a href="https://github.com/NaiwaStudio/NaiWa-Verse/stargazers"><img src="https://img.shields.io/github/stars/NaiwaStudio/NaiWa-Verse?style=for-the-badge&logo=github&color=f6c544" alt="GitHub stars"></a>
</p>

<p align="center">
  <b>English</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <img src="readme/demo.gif" alt="NaiWa Verse home page: the laughing Milky Frog loop, 3D starfield and live archive counters" width="88%">
</p>

## A tiny frog. A whole universe.

**NaiWa Verse** is a fan-run open archive of **Naiwa (奶蛙)** and the Naiwa family — the fan re-creation of Nailong. It started with one AI misread and grew into a living star atlas: **2,253 catalogued assets across 13 constellations**, an origin chronicle, a provenance ledger, and a circle of 230 GitHub friends.

- **13 constellations, 2,253 stars** — every asset is numbered `NW-<category>-<index>` with its own source card, licence and narrative.
- **8 interactive pages** — Star Gate, Star Atlas, Celestial Record, Naiwa Family, Origin & Afterlife, Open Collection, External Link Ledger and Naiwa Circle.
- **See it move** — the laughing Frog loop in the hero, a draggable 36-member family graph, a 3D game-cover ring, 76 game covers, ⌘K/Ctrl+K quick search and offline PWA support.
- **Built to last** — zero runtime framework, zero external CDN, self-hosted fonts; Nunjucks templates, Pagefind search, focus-trap, html-validate, Playwright + axe + Lighthouse QA.

<p align="center">
  <a href="https://naiwa-verse.pages.dev/"><b>🚀 Open the live archive →</b></a><br>
  <sub>No install, no login. Press <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> anywhere to search.</sub>
</p>

| Star Gate | Star Atlas | Naiwa Family |
| --- | --- | --- |
| ![Home page with the Milky Frog laugh loop](readme/home.webp) | ![13-constellation interactive star atlas](readme/atlas.webp) | ![Draggable Naiwa family graph and gallery](readme/family.webp) |

## What is inside

| Page | What you can do |
| --- | --- |
| **Star Gate** | Walk in through the laughing Frog loop, search everything, browse the 13 constellations and the timeline. |
| **Star Atlas** | Click stars in the sky map, switch to grid view, search by number, author or story, or visit a random star. |
| **Celestial Record** | Open any asset in large: image / video / audio, character, source, licence and provenance card. |
| **Naiwa Family** | Drag the force-directed family graph, open 36 dossiers and 38 relations, play the official loop + original BGM, spin the 3D cover ring. |
| **Origin & Afterlife** | Eleven milestones from the 2024-10-02 AI misread to today, each with an evidence grade and source. |
| **Open Collection** | Read the source ledger: every external source, author, licence and count. |
| **External Link Ledger** | 63 off-site links to Bilibili films, fan animation, clay creators, Douyin / Xiaohongshu finds and GIF archives. |
| **Naiwa Circle** | 230 Naiwa / Nailong GitHub friends across 8 circles — avatars, preview cards, search, random visit and deep-link profiles. |

## Try / run locally

```bash
# read-only preview — no build needed
python3 -m http.server 8765 --directory docs   # http://127.0.0.1:8765

# full check (templates, links, search index, QA)
npm ci
npm run build:templates && npm run build:search
python3 scripts/check_site.py
npm run qa
```

- **Single source of truth**: `docs/assets.json` · per-item provenance cards in `docs/<category>/*.txt`
- **Architecture & history**: [CHANGELOG.md](CHANGELOG.md) · [VERSIONING.md](VERSIONING.md) · [CONTRIBUTING.md](CONTRIBUTING.md)
- **Data notes**: `docs/SOURCES.md` · `docs/DUPLICATES.md` · `docs/AUDIT.md` · `docs/VOICE.md`
- **Circle rules**: `docs/friends.json` + weekly `friends-scan.yml`; metadata and links only, never mirrored code.

## More from Naiwa Studio

| Project | What it is |
| --- | --- |
| **[NaiWa-Wallpaper](https://github.com/NaiwaStudio/NaiWa-Wallpaper)** | Windows / Linux desktop client + Chrome / Edge new-tab extension with 135 bundled wallpapers. |
| **[naiwa](https://github.com/NaiwaStudio/naiwa)** | *The Binding of Naiwa* — a fan-made pixel roguelike playable in your browser. |
| **[naiwa-pixel-stickers](https://github.com/NaiwaStudio/naiwa-pixel-stickers)** | Codex Skill for making animated WeChat pixel stickers of the Naiwa family. |

If this archive makes you smile, a ⭐ on the repos keeps the lights on. No donation, no account.

## Licence & boundaries

Code is **MIT**. Assets keep their per-item licences (mostly MIT, some CC BY 4.0 or author statements) and are documented in their provenance cards. This is an unofficial fan archive: it only covers Naiwa and the Naiwa family, not official Nailong characters or assets. Naiwa is a fan re-creation of Nailong; rights to the original character belong to the original rights holders. If you are a rights holder and want something adjusted or removed, please open an issue.
