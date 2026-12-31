# NaiWa Verse · 奶蛙宇宙

**A fan-run archive that started with one AI misread: 2253 assets, 13 constellations, an origin chronicle and a provenance ledger.**

[![Live](https://img.shields.io/badge/live-naiwa--verse.pages.dev-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://naiwa-verse.pages.dev/)
[![Stars](https://img.shields.io/github/stars/NaiwaStudio/NaiWa-Verse?style=for-the-badge&label=Star&color=FFD700&logo=github)](https://github.com/NaiwaStudio/NaiWa-Verse/stargazers)
[![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](LICENSE)

**English** · [简体中文](README.zh-CN.md)

---

## What this is

A small archive indexed as a star atlas. The universe is the navigation system, not wallpaper:

- **Constellations** = 13 asset categories
- **Stars** = every catalogued asset, numbered `NW-<category>-<index>` (e.g. `NW-1-037`)
- **Orbits** = the origin & afterlife timeline

Eight pages ship in `docs/`:

| Page | File | What it holds |
| --- | --- | --- |
| Home · Gate | `docs/index.html` | Official Milky Frog laugh loop in the hero, 17-avatar family marquee, search, constellation index, timeline preview, recent intake |
| Star Atlas | `docs/atlas.html` | Interactive 16-constellation sky map, orbital showcase, index cards, grid view and full search |
| Celestial Record | `docs/work.html?id=NW-1-037` | Large image / video / audio, number, character attribution, source, licence, provenance card, same-constellation picks |
| Naiwa Family | `docs/family.html` | 36 core family members and 38 relations (54 extra bio species live in atlas zone NW-13): draggable force-directed star graph, character dossiers with gallery images, an autoplaying official Milky Frog laugh loop (switchable), a recreation of the official site backdrop, original BGM, a 76-game cover + 6-screenshot asset wall, and a drag-spinnable 3D game-cover ring |
| Origin & Afterlife | `docs/history.html` | Eleven milestones from the 2024-10-02 Xingye AI misread to the 2026-12 family atlas, with evidence grades and references |
| Open Collection | `docs/collect.html` | Source ledger: every external source, author, licence and count, plus external stars |
| External Link Ledger | `docs/links.html` | 63 off-site links: Bilibili films, fan animation, clay/craft UP creators, Douyin / Xiaohongshu shares, GIF & meme archives — links only |
| Naiwa Circle | `docs/friends.html` | 230 Naiwa / Nailong GitHub friends across 8 circles: local avatars + GitHub preview cards, circle filters, search, sort, random visit, `?id=owner/repo` deep-linked profile modal; metadata only, with self-submit / removal issue forms and a weekly candidates workflow |

Fully static, zero build step, zero external CDN dependencies; self-hosted woff2 font subsets. Site-wide 3D perspective starfield, pointer-driven 3D card tilt and scroll reveals; the homepage hero loops the official Milky Frog laugh video, highlights “奶蛙” in frog yellow, every page header and favicon/PWA icon uses the official Milky Frog face, and the homepage adds a 12-game cover wall, and every page has a ⌘K/Ctrl+K quick-search palette (stars, family, circle, links, pages) plus a mobile search button; a visible “✦ 动效” switch (bottom-right) controls motion instead of silently following OS reduced-motion.

## Single source of truth

- **`docs/assets.json`** — 2253 items across 13 categories: `no`, title, narrative, character, characterGroup, form, file, thumbnail, preview, source, licence and sidecar card.
- **Originals** live in `docs/<category>/` with a same-named `.txt` provenance card.
- **Thumbnails** in `docs/thumbs/` (≤480px), **previews** in `docs/preview/` (≤1600px WebP).
- See `docs/SOURCES.md`, `docs/DUPLICATES.md`, `docs/AUDIT.md`, `docs/VOICE.md`.

Numbering: `NW-<category index>-<3-digit index>` — *Classic Masters* is category 1, so `NW-1-037` is *Girl with a Pearl Earring*.

## Naiwa Circle (奶蛙朋友圈)

- **Data**: `docs/friends.json` — 230 curated friends in 8 circles with stars, language, licence, last push, owner, local avatar and GitHub OG preview paths.
- **Images**: `docs/friends/avatars/` (128px WebP) and `docs/friends/previews/` (640×320 WebP).
- **Script**: `python3 scripts/collect_friends.py --refresh --images` refreshes metadata/images for accepted repos; `--scan` only discovers candidates (JSON + Markdown); `--check` validates the file; `--prune-images` removes unused images.
- **Weekly discovery**: `.github/workflows/friends-scan.yml` scans 20 queries every Monday and opens/updates a candidates GitHub Issue. Nothing goes live without manual curation — add the repo to `friends.json`, then run `--refresh --images`.
- **Rules**: index cards and links only, never mirror code; only public repos clearly related to Naiwa / Nailong / the frog family; archived and fork repos are labelled.

## Verify locally

```bash
npm ci                        # installs build + QA/search dev tooling (Nunjucks, Pagefind, Playwright, axe-core, Lighthouse)
npm run build:templates       # renders site/pages/*.html + shared partials into docs/*.html
npm run build:search          # builds the Pagefind full-text index into docs/pagefind/ (gitignored)
npm run check:templates       # verifies docs/*.html are in sync with templates
python3 scripts/check_site.py      # manifest, links, asset files, versions, circle
npx playwright install chromium    # first time only, for local QA
npm run qa                    # 9 pages × 3 viewports: console/overflow/axe WCAG A+AA + palette + lightbox + SW offline
npm run qa:lighthouse         # mobile Lighthouse on home / work detail / atlas (CHROME_PATH optional)
python3 -m http.server 8765 --directory docs
```

CI: `content-check` runs the site gate; `qa.yml` runs Playwright + axe + Lighthouse on docs/site/scripts/package changes and uploads `qa-artifacts/`; `links.yml` checks external links weekly with lychee (report artifact + issue on failure). Pushes to `main` under `docs/**` build the search index and deploy to Cloudflare Pages (`naiwa-verse`).

## Sister repository

[NaiWa-Wallpaper](https://github.com/NaiwaStudio/NaiWa-Wallpaper) is the **wallpaper software repo** — Windows/Linux desktop client plus the browser new-tab extension (`extension/`). NaiWa-Verse is the single home for all assets.

## Licence & boundaries

NaiWa (奶蛙) is a fan re-creation of Nailong (奶龙); rights to the original character belong to the original rights holders. Assets are used under their per-item licences (mostly MIT, some CC BY 4.0 or author statements). If you are a rights holder and want something adjusted, open an issue.
- This archive only collects **Naiwa and his Naiwa family**. Official Nailong characters and official assets are not included; Naiwa is a fan re-creation of Nailong and rights to the original character belong to the original rights holders.
