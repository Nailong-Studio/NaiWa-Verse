#!/usr/bin/env python3
"""奶蛙宇宙 (NaiWa-Verse) 唯一的内容门禁。

本地运行与 CI 运行同一份脚本：
    python3 scripts/check_site.py
    python3 scripts/check_site.py --manifest docs/assets.json --offline

检查：仓库结构、清单完整性（2253 件 / 13 个星座 / NW 编号 / 文件存在）、站内链接、
无外部 CDN 依赖、版本号与 CHANGELOG 一致。全部通过才返回 0。
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
UA = {"User-Agent": "naiwa-verse-check"}


class Report:
    def __init__(self) -> None:
        self.sections: list[tuple[str, list[str]]] = []

    class _S:
        def __init__(self, name: str) -> None:
            self.name = name
            self.problems: list[str] = []

        def fail(self, msg: str) -> None:
            self.problems.append(msg)

        def expect(self, cond: bool, msg: str) -> None:
            if not cond:
                self.fail(msg)

        def __enter__(self):
            return self

        def __exit__(self, *_exc):
            return False

    def section(self, name: str):
        s = Report._S(name)
        self.sections.append((name, s.problems))
        return s

    def failed(self) -> bool:
        return any(p for _, p in self.sections)

    def render(self) -> None:
        for name, problems in self.sections:
            if problems:
                print(f"FAIL {name}")
                for p in problems:
                    print(f"  - {p}")
            else:
                print(f"OK   {name}")


def read(p: pathlib.Path) -> str:
    return p.read_text(encoding="utf-8", errors="ignore")


def check_structure(rep: Report) -> None:
    with rep.section("repository structure") as s:
        required = [
            "VERSION", "CHANGELOG.md", "README.md", "README.zh-CN.md", "LICENSE",
            "CONTRIBUTING.md", "SECURITY.md", "VERSIONING.md",
            "docs/index.html", "docs/atlas.html", "docs/work.html",
            "docs/history.html", "docs/collect.html", "docs/links.html", "docs/friends.html",
            "docs/family.html", "docs/404.html",
            "docs/assets.json", "docs/friends.json", "docs/work-index.json", "docs/work-cats.json",
            "docs/nv.css", "docs/nv.js", "docs/nv-search.js", "docs/stars.js", "docs/sw.js",
            "scripts/collect_friends.py",
            "docs/_headers", "docs/robots.txt", "docs/sitemap.xml",
            "docs/fonts/nv-serif-400.woff2", "docs/fonts/nv-serif-600.woff2",
            "docs/fonts/nv-sans-400.woff2", "docs/fonts/nv-sans-500.woff2",
        ]
        for f in required:
            s.expect((ROOT / f).exists(), f"missing required file {f}")


def check_manifest(rep: Report, manifest: dict) -> None:
    with rep.section("manifest") as s:
        cats = manifest.get("categories", [])
        items = manifest.get("items", [])
        s.expect(manifest.get("total") == len(items), f"total {manifest.get('total')} != items {len(items)}")
        s.expect(len(cats) == 13, f"expected 13 categories, got {len(cats)}")
        s.expect(len(items) == 2253, f"expected 2253 items, got {len(items)}")
        s.expect(sum(c.get("count", 0) for c in cats) == len(items), "category counts do not sum to items")
        cat_ids = {c["id"]: c for c in cats}
        seen_no: set[str] = set()
        per_cat: dict[str, int] = {}
        for it in items:
            cid = it.get("category")
            s.expect(cid in cat_ids, f"{it.get('no')}: unknown category {cid}")
            if cid not in cat_ids:
                continue
            per_cat[cid] = per_cat.get(cid, 0) + 1
            ci = cat_ids[cid]["index"]
            expected_no = f"NW-{ci}-{per_cat[cid]:03d}"
            s.expect(it.get("no") == expected_no, f"{it.get('no')} != expected {expected_no}")
            s.expect(it.get("no") not in seen_no, f"duplicate no {it.get('no')}")
            seen_no.add(it.get("no", ""))
            s.expect(it.get("categoryIndex") == ci, f"{it.get('no')}: categoryIndex mismatch")
            for field in ("title", "narrative", "file", "thumb", "type", "license", "source", "character", "characterGroup"):
                s.expect(bool(it.get(field)), f"{it.get('no')}: empty {field}")
            if not (DOCS / str(it.get("file", ""))).is_file():
                s.fail(f"{it.get('no')}: missing raw file {it.get('file')}")
            if not (DOCS / str(it.get("thumb", ""))).is_file():
                s.fail(f"{it.get('no')}: missing thumb {it.get('thumb')}")
            if it.get("type") in ("image", "gif"):
                pv = it.get("preview")
                s.expect(bool(pv), f"{it.get('no')}: missing preview field for {it.get('type')}")
                if pv and not (DOCS / pv).is_file():
                    s.fail(f"{it.get('no')}: missing preview {pv}")
            s.expect(str(it.get("raw", "")).startswith("./") is False and "://" not in str(it.get("raw", "")),
                     f"{it.get('no')}: raw should be a relative path")
        for c in cats:
            s.expect(per_cat.get(c["id"], 0) == c.get("count"), f"category {c['id']} count mismatch")


def check_friends(rep: Report) -> None:
    with rep.section("friends · 奶蛙朋友圈") as s:
        path = DOCS / "friends.json"
        if not path.is_file():
            s.fail("missing docs/friends.json")
            return
        doc = json.loads(path.read_text(encoding="utf-8"))
        cats = doc.get("categories", [])
        expected_cats = ["official", "pets", "games", "stickers", "visual", "archive", "research", "tools"]
        cat_ids = [c.get("id") for c in cats]
        s.expect(cat_ids == expected_cats, f"friend categories {cat_ids} != {expected_cats}")
        for c in cats:
            s.expect(bool(c.get("name")), f"friend category {c.get('id')} missing name")
            s.expect(bool(c.get("desc")), f"friend category {c.get('id')} missing desc")
        items = doc.get("items", [])
        s.expect(doc.get("total") == len(items), f"friends total {doc.get('total')} != items {len(items)}")
        s.expect(len(items) >= 100, f"expected at least 100 friends, got {len(items)}")
        seen: set[str] = set()
        owners = set()
        for it in items:
            repo = str(it.get("full_name", ""))
            s.expect(repo.count("/") == 1, f"bad full_name {repo!r}")
            low = repo.lower()
            s.expect(it.get("id") == low, f"{repo}: id {it.get('id')!r} != {low!r}")
            s.expect(low not in seen, f"duplicate friend {repo}")
            seen.add(low)
            owners.add(repo.split("/")[0])
            s.expect(it.get("category") in cat_ids, f"{repo}: bad category {it.get('category')}")
            for field in ("title", "blurb", "repo_url", "avatar", "preview", "owner", "pushed_at", "added"):
                s.expect(bool(it.get(field)), f"{repo}: empty {field}")
            s.expect(str(it.get("repo_url", "")).startswith("https://github.com/"), f"{repo}: bad repo_url")
            s.expect(isinstance(it.get("stars"), int) and it.get("stars") >= 0, f"{repo}: bad stars")
            s.expect(isinstance(it.get("tags"), list) and len(it.get("tags", [])) > 0, f"{repo}: empty tags")
            for field in ("avatar", "preview"):
                rel = str(it.get(field, ""))
                target = (DOCS / rel).resolve()
                try:
                    target.relative_to(DOCS.resolve())
                except ValueError:
                    s.fail(f"{repo}: {field} escapes docs/: {rel}")
                    continue
                s.expect(target.is_file(), f"{repo}: missing {field} {rel}")
                if target.is_file():
                    minimum = 100 if field == "avatar" else 2000
                    s.expect(target.stat().st_size > minimum, f"{repo}: {field} suspiciously small {rel}")
            s.expect(str(it.get("avatar", "")).startswith("friends/avatars/"), f"{repo}: avatar not in friends/avatars/")
            s.expect(str(it.get("preview", "")).startswith("friends/previews/"), f"{repo}: preview not in friends/previews/")
        html = read(DOCS / "friends.html")
        s.expect("friends.json" in html, "friends.html does not reference friends.json")
        s.expect("奶蛙朋友圈" in html, "friends.html missing title 奶蛙朋友圈")


def check_links(rep: Report, manifest: dict) -> None:
    valid_ids = {it["no"] for it in manifest.get("items", [])}
    valid_zones = {c["id"] for c in manifest.get("categories", [])}
    attr_re = re.compile(r'(?:src|href)="([^"]+)"')
    with rep.section("internal links & asset references") as s:
        for html in sorted(DOCS.glob("*.html")):
            raw_text = read(html)
            text = re.sub(r'<script.*?</script>', '', raw_text, flags=re.S | re.I)
            if html.name != "404.html":
                s.expect("nv.css" in raw_text, f"{html.name}: missing nv.css")
                s.expect("<title>" in raw_text, f"{html.name}: missing <title>")
            for raw_url in attr_re.findall(text):
                url = raw_url.strip()
                if url.startswith(("http://", "https://", "mailto:", "tel:", "data:", "#")):
                    continue
                u = urllib.parse.urlsplit(url)
                path = urllib.parse.unquote(u.path or "")
                if not path:
                    continue
                if u.query:
                    qs = urllib.parse.parse_qs(u.query)
                    if path == "work.html" and "id" in qs:
                        for i in qs["id"]:
                            s.expect(i in valid_ids, f"{html.name}: unknown work id {i}")
                    if path == "atlas.html" and "zone" in qs:
                        for z in qs["zone"]:
                            s.expect(z in valid_zones, f"{html.name}: unknown zone {z}")
                target = (DOCS / path.lstrip("/")).resolve()
                try:
                    target.relative_to(DOCS.resolve())
                except ValueError:
                    s.fail(f"{html.name}: link escapes docs/: {url}")
                    continue
                s.expect(target.exists(), f"{html.name}: broken link {url}")
        # fonts referenced in css exist
        css = read(DOCS / "nv.css")
        for m in re.findall(r'url\("([^"]+)"\)', css):
            if m.startswith("data:"):
                continue
            s.expect((DOCS / m).exists(), f"nv.css: missing asset {m}")


def check_no_external_cdn(rep: Report) -> None:
    banned = ["fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net", "unpkg.com", "cdnjs.cloudflare.com"]
    with rep.section("no external CDN dependencies") as s:
        for p in list(DOCS.glob("*.html")) + list(DOCS.glob("*.css")) + list(DOCS.glob("*.js")):
            t = read(p)
            for b in banned:
                s.expect(b not in t, f"{p.name}: references {b}")


def check_versions(rep: Report, manifest: dict) -> None:
    with rep.section("versions") as s:
        ver = read(ROOT / "VERSION").strip()
        s.expect(bool(re.fullmatch(r"v\d+\.\d+\.\d+", ver)), f"VERSION not semver: {ver!r}")
        s.expect(read(ROOT / "CHANGELOG.md").lstrip().startswith(f"#")
                 and f"## {ver}" in read(ROOT / "CHANGELOG.md"), f"CHANGELOG missing heading ## {ver}")
        s.expect(manifest.get("version") == ver.lstrip("v"), f"manifest version {manifest.get('version')} != {ver}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", default=str(DOCS / "assets.json"))
    ap.add_argument("--offline", action="store_true")
    args = ap.parse_args()
    manifest = json.loads(pathlib.Path(args.manifest).read_text(encoding="utf-8"))
    rep = Report()
    check_structure(rep)
    check_manifest(rep, manifest)
    check_friends(rep)
    check_links(rep, manifest)
    check_no_external_cdn(rep)
    check_versions(rep, manifest)
    rep.render()
    print("\nRESULT:", "FAIL" if rep.failed() else "PASS")
    return 1 if rep.failed() else 0


if __name__ == "__main__":
    sys.exit(main())
