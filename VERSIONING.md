# Versioning & Release Policy

This repository follows [Semantic Versioning 2.0.0](https://semver.org/) as `vMAJOR.MINOR.PATCH`.

Every release keeps these in agreement:

| Where | Purpose |
| --- | --- |
| `VERSION` | single source of truth |
| `CHANGELOG.md` | newest heading must match `VERSION` |
| `docs/assets.json` → `version` | manifest version (without the leading `v`) |
| Git tag `vX.Y.Z` | points at the released commit |
| GitHub Release | title starts with the same `vX.Y.Z` |

## Which digit to bump

| Digit | When |
| --- | --- |
| **MAJOR** | Visitor-visible contract breaks: URL scheme, `assets.json` schema, NW numbering, removal of required files |
| **MINOR** | New capability or content class: new constellation, new page, new asset batch, search / atlas features |
| **PATCH** | Fixes without new surface: broken links, copy fixes, metadata corrections, accessibility |

## Release checklist

1. Update `VERSION`, add a `CHANGELOG.md` heading and bump `docs/assets.json` `version`.
2. Run `python3 scripts/check_site.py` — must print `RESULT: PASS`.
3. Commit with an imperative subject, tag `vX.Y.Z`, push `main` + tag.
4. Verify Cloudflare Pages (`nailoong-universe`) and GitHub Pages deployments.
