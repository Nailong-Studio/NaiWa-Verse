#!/usr/bin/env python3
"""Build compact data shards for work.html.

work.html only needs one constellation and the global categories table.
Instead of downloading the 2.1 MB assets.json on every detail view, it reads:
  docs/work-index.json      { version, total, map: { "NW-1-001": "classic", ... } }
  docs/work-cats.json       { version, generated, categories: [...] }
  docs/data/work-<id>.json  { id, count, items: [...] }

Usage:
  python3 scripts/build-work-data.py           # write shards
  python3 scripts/build-work-data.py --check   # fail if committed shards are stale
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
DATA = DOCS / "data"
NO_RE = re.compile(r"^NW-\d+-\d+$")


def dump(obj) -> str:
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n"


def build_outputs(manifest: dict) -> dict[Path, str]:
    version = str(manifest.get("version", ""))
    categories = manifest.get("categories", [])
    items = manifest.get("items", [])
    valid_cats = {c["id"] for c in categories}
    by_cat: dict[str, list] = {cid: [] for cid in valid_cats}
    index: dict[str, str] = {}
    for item in items:
        cid = item.get("category")
        no = item.get("no")
        if cid not in by_cat:
            raise SystemExit(f"item {no!r} has unknown category {cid!r}")
        if not no or not NO_RE.match(no):
            raise SystemExit(f"item has invalid no {no!r}")
        if no in index:
            raise SystemExit(f"duplicate item no {no}")
        index[no] = cid
        by_cat[cid].append(item)

    outputs: dict[Path, str] = {
        DOCS / "work-index.json": dump({"version": version, "total": len(items), "map": index}),
        DOCS / "work-cats.json": dump({
            "version": version,
            "generated": manifest.get("generated", ""),
            "categories": categories,
        }),
    }
    for cid, cat_items in by_cat.items():
        outputs[DATA / f"work-{cid}.json"] = dump({"id": cid, "count": len(cat_items), "items": cat_items})
    return outputs


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="只校验，不写入")
    args = ap.parse_args()
    manifest = json.loads((DOCS / "assets.json").read_text(encoding="utf-8"))
    outputs = build_outputs(manifest)
    if args.check:
        stale = []
        for path, text in outputs.items():
            if not path.exists() or path.read_text(encoding="utf-8") != text:
                stale.append(str(path.relative_to(ROOT)))
        expected = {p.name for p in outputs if p.parent == DATA}
        if DATA.is_dir():
            for extra in sorted(p.name for p in DATA.glob("work-*.json") if p.name not in expected):
                stale.append(f"docs/data/{extra} (stale)")
        if stale:
            print("work data shards out of date:")
            for item in stale:
                print("  -", item)
            print("run: python3 scripts/build-work-data.py")
            return 1
        print(f"work data shards in sync ({len(outputs)} files)")
        return 0
    DATA.mkdir(parents=True, exist_ok=True)
    expected = {p.name for p in outputs if p.parent == DATA}
    for extra in DATA.glob("work-*.json"):
        if extra.name not in expected:
            extra.unlink()
    changed = 0
    for path, text in outputs.items():
        old = path.read_text(encoding="utf-8") if path.exists() else None
        if old != text:
            path.write_text(text, encoding="utf-8")
            changed += 1
    total = sum(len(t.encode()) for t in outputs.values())
    print(f"wrote {len(outputs)} work data files ({changed} changed, {total:,} bytes raw)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
