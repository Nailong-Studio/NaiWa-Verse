#!/usr/bin/env python3
"""奶蛙朋友圈 · NAIWA CIRCLE — GitHub 仓库采集 / 刷新 / 候选扫描。

用法：
    python3 scripts/collect_friends.py --refresh --images
    python3 scripts/collect_friends.py --scan --out /tmp/friends-candidates.json --summary /tmp/friends-summary.md
    python3 scripts/collect_friends.py --prune-images
    python3 scripts/collect_friends.py --check

数据文件：docs/friends.json（人工审核后的收录名单；脚本只刷新动态元数据，不自动收录新仓库）。
"""
from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import io
import json
import math
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
FRIENDS_JSON = DOCS / "friends.json"
FRIENDS_DIR = DOCS / "friends"
AVATAR_DIR = FRIENDS_DIR / "avatars"
PREVIEW_DIR = FRIENDS_DIR / "previews"
UA = "naiwa-circle-collector"
API = "https://api.github.com"

CATEGORIES = [
    {"id": "official", "name": "本家", "en": "NAILONG STUDIO", "desc": "奶蛙宇宙、奶蛙壁纸与 Nailong Studio 的自家仓库。"},
    {"id": "pets", "name": "桌宠与桌面搭子", "en": "DESKTOP PALS", "desc": "蹲在桌面上的奶蛙、奶龙：桌宠、状态宠物、文件助手、清理器与 AI 工作挂件。"},
    {"id": "games", "name": "游戏与互动", "en": "PLAYGROUND", "desc": "网页小游戏、同人游戏、视觉小说、圣诞树与 3D 互动玩具。"},
    {"id": "stickers", "name": "表情包与聊天搭子", "en": "STICKERS & BOTS", "desc": "奶蛙 / 奶龙表情包图库，AstrBot、NoneBot、QQ 机器人与聊天插件。"},
    {"id": "visual", "name": "光标壁纸与美化", "en": "CURSOR & SKIN", "desc": "鼠标指针、安卓图标、PPT 模板、桌面与编辑器主题。"},
    {"id": "archive", "name": "档案馆与模型素材", "en": "ARCHIVE & 3D", "desc": "二创档案馆、GIF / 图库、3D 模型、Blender / GLB 资产、奶龙大学与校园站。"},
    {"id": "research", "name": "识别数据与研究", "en": "AI & DATA", "desc": "奶龙 / 奶蛙识别模型、声音克隆、数据集、Benchmark 与奶龙学。"},
    {"id": "tools", "name": "站点与创作工具", "en": "TOOLS & MAKERS", "desc": "生成器、表情包管理、音乐工作台、Agent Skill 与各种小工具。"},
]
CATEGORY_IDS = {c["id"] for c in CATEGORIES}

# 候选扫描关键词：发现层可以宽，进不进朋友圈仍由人工审核决定。
SCAN_QUERIES = [
    "奶蛙 in:name,description,readme",
    "奶蛙 表情包 in:name,description,readme",
    "奶蛙 桌宠 in:name,description,readme",
    "奶蛙 游戏 in:name,description,readme",
    "奶家人 in:name,description,readme",
    "奶科生物 in:name,description,readme",
    "Naiwa in:name,description",
    "NaiLoong in:name,description,readme",
    "Naifrog in:name,description,readme",
    '"milky frog" in:name,description,readme',
    "milkyfrog in:name,description,readme",
    "奶龙 in:name,description",
    "奶龙 表情包 in:name,description,readme",
    "奶龙 桌宠 in:name,description,readme",
    "奶龙 游戏 in:name,description,readme",
    "奶龙 壁纸 in:name,description,readme",
    "Nailong in:name,description",
    "topic:naiwa",
    "topic:nailong",
    "topic:milky-frog",
]

RELATED_RE = re.compile(
    r"奶蛙|奶龙|奶家人|奶科|奶蛋|奶娃|naiwa|nailoong|nailong|milky\s*frog|milkyfrog|naifrog|naidan",
    re.I,
)
NAME_RE = re.compile(r"奶蛙|奶龙|奶家人|奶科|naiwa|nailoong|nailong|milky\s*frog|milkyfrog|naifrog", re.I)

# 扫描时排除的明显无关项目（命中名称或简介）。
NOISE_RE = re.compile(
    r"loongarch|openconverter|咸鱼之王|七日杀|anti-?cheat|nanobanana|soundpad|桌面恶搞|wallpaper engine",
    re.I,
)


# --------------------------------------------------------------------------
# 基础工具
# --------------------------------------------------------------------------
def read_token() -> str | None:
    for key in ("GITHUB_TOKEN", "GH_TOKEN"):
        value = os.environ.get(key)
        if value:
            return value.strip()
    try:
        value = subprocess.check_output(["gh", "auth", "token"], text=True, stderr=subprocess.DEVNULL).strip()
        if value:
            return value
    except Exception:
        pass
    hosts = pathlib.Path.home() / ".config" / "gh" / "hosts.yml"
    if hosts.is_file():
        m = re.search(r"oauth_token:\s*['\"]?([^\s'\"]+)", hosts.read_text(encoding="utf-8", errors="ignore"))
        if m:
            return m.group(1)
    return None


TOKEN = read_token()


def api_get(path: str, params: dict | None = None, retries: int = 4):
    url = API + path
    if params:
        url += "?" + urllib.parse.urlencode(params)
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": UA,
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if TOKEN:
        headers["Authorization"] = "Bearer " + TOKEN
    for attempt in range(retries + 1):
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.load(resp), resp.status, dict(resp.headers)
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="ignore")
            if exc.code in (403, 429) and attempt < retries:
                reset = exc.headers.get("x-ratelimit-reset")
                wait = 15
                if reset and reset.isdigit():
                    wait = max(5, min(90, int(reset) - int(time.time()) + 2))
                if "secondary rate" in body.lower() or exc.code == 429:
                    wait = min(wait, 30)
                print(f"  rate limited ({exc.code}), waiting {wait}s…", file=sys.stderr)
                time.sleep(wait)
                continue
            if exc.code >= 500 and attempt < retries:
                time.sleep(2 + attempt * 2)
                continue
            return {"_error": exc.code, "_message": body[:200]}, exc.code, dict(exc.headers)
        except (urllib.error.URLError, TimeoutError, ConnectionError) as exc:
            if attempt < retries:
                time.sleep(2 + attempt * 2)
                continue
            return {"_error": "network", "_message": str(exc)[:200]}, 0, {}
    return {"_error": "retry", "_message": "too many retries"}, 0, {}


def http_bytes(url: str, timeout: int = 30) -> bytes | None:
    headers = {"User-Agent": UA}
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status != 200:
                return None
            ctype = (resp.headers.get("content-type") or "").lower()
            if "image" not in ctype and not url.endswith((".png", ".jpg", ".jpeg", ".webp")):
                return None
            data = resp.read()
            return data if len(data) > 256 else None
    except Exception:
        return None


def today() -> str:
    return dt.date.today().isoformat()


# --------------------------------------------------------------------------
# 图片处理（头像 → 128px webp；GitHub OG 卡 → 640×320 webp；失败生成占位卡）
# --------------------------------------------------------------------------
def _pil():
    try:
        from PIL import Image, ImageDraw, ImageFont  # type: ignore
        return Image, ImageDraw, ImageFont
    except Exception:
        return None


def save_avatar(url: str, dest: pathlib.Path, force: bool = False) -> bool:
    if dest.exists() and not force:
        return True
    data = http_bytes(url)
    if not data:
        return False
    pil = _pil()
    if not pil:
        dest.write_bytes(data)
        return True
    Image, _, _ = pil
    try:
        im = Image.open(io.BytesIO(data)).convert("RGB")
        w, h = im.size
        s = min(w, h)
        left, top = (w - s) // 2, (h - s) // 2
        im = im.crop((left, top, left + s, top + s)).resize((128, 128), Image.LANCZOS)
        dest.parent.mkdir(parents=True, exist_ok=True)
        im.save(dest, "WEBP", quality=82, method=6)
        return True
    except Exception:
        return False


def _fallback_preview(dest: pathlib.Path, title: str, repo: str) -> bool:
    pil = _pil()
    if not pil:
        return False
    Image, ImageDraw, ImageFont = pil
    W, H = 640, 320
    im = Image.new("RGB", (W, H), (10, 8, 16))
    px = im.load()
    for y in range(H):
        for x in range(W):
            t = x / W
            px[x, y] = (
                int(10 + 28 * t),
                int(8 + 22 * t),
                int(16 + 14 * (1 - t)),
            )
    d = ImageDraw.Draw(im)
    # 星点
    import random
    rnd = random.Random(repo)
    for _ in range(46):
        x, y = rnd.randrange(W), rnd.randrange(H)
        c = rnd.choice([(217, 180, 91), (241, 210, 140), (120, 140, 190)])
        d.point((x, y), fill=c)
    d.rectangle((0, H - 6, W, H), fill=(217, 180, 91))
    font_paths = [
        "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
    def font(size: int):
        for p in font_paths:
            if pathlib.Path(p).exists():
                try:
                    return ImageFont.truetype(p, size)
                except Exception:
                    continue
        return ImageFont.load_default()
    d.text((38, 42), "NAIWA CIRCLE · 奶蛙朋友圈", font=font(19), fill=(217, 180, 91))
    d.text((38, 104), title[:22], font=font(42), fill=(245, 237, 219))
    d.text((38, 186), repo[:52], font=font(21), fill=(168, 158, 138))
    d.text((38, 266), "GitHub friend of NaiWa Verse", font=font(17), fill=(130, 122, 108))
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "WEBP", quality=82, method=6)
    return True


def save_preview(full_name: str, dest: pathlib.Path, title: str, force: bool = False) -> str:
    """返回 'ok' / 'fallback' / 'skip' / 'fail'。"""
    if dest.exists() and not force:
        return "skip"
    url = "https://opengraph.githubassets.com/1/" + full_name
    data = http_bytes(url, timeout=35)
    pil = _pil()
    if data and pil:
        Image, _, _ = pil
        try:
            im = Image.open(io.BytesIO(data)).convert("RGB")
            w, h = im.size
            target = 640 / 320
            # 居中裁成 2:1
            if w / h > target:
                nw = int(h * target)
                im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
            else:
                nh = int(w / target)
                im = im.crop((0, max(0, (h - nh) // 2), w, max(0, (h - nh) // 2) + nh))
            im = im.resize((640, 320), Image.LANCZOS)
            dest.parent.mkdir(parents=True, exist_ok=True)
            im.save(dest, "WEBP", quality=82, method=6)
            return "ok"
        except Exception:
            pass
    if _fallback_preview(dest, title, full_name):
        return "fallback"
    return "fail"


def image_jobs(items: list[dict], force: bool = False) -> None:
    AVATAR_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    jobs = []
    for it in items:
        owner = it["full_name"].split("/")[0].lower()
        repo = it["full_name"].split("/")[1].lower()
        avatar_dest = DOCS / it["avatar"]
        preview_dest = DOCS / it["preview"]
        jobs.append(("avatar", f"https://github.com/{owner}.png?size=160", avatar_dest, None, None))
        jobs.append(("preview", it["full_name"], preview_dest, it["title"], it["repo_url"]))
    stats = {"ok": 0, "fallback": 0, "skip": 0, "fail": 0}

    def run(job):
        kind, arg, dest, title, _ = job
        if kind == "avatar":
            ok = save_avatar(arg, dest, force=force)
            return ("avatar", "ok" if ok else "fail")
        res = save_preview(arg, dest, title or arg, force=force)
        return ("preview", res)

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for kind, res in pool.map(run, jobs):
            stats[res] = stats.get(res, 0) + 1
    print(f"images: {stats}")


# --------------------------------------------------------------------------
# 构建 / 刷新 friends.json
# --------------------------------------------------------------------------
def repo_to_item(curated: dict, data: dict) -> dict:
    full = data["full_name"]
    owner, repo = full.split("/", 1)
    full_l = full.lower()
    item = {
        "id": full_l,
        "full_name": full,
        "repo_url": data["html_url"],
        "owner": data["owner"]["login"],
        "owner_type": data["owner"].get("type", "User"),
        "title": curated.get("title") or repo,
        "blurb": curated.get("blurb", ""),
        "category": curated["category"],
        "tags": curated.get("tags", []),
        "featured": bool(curated.get("featured", False)),
        "added": curated.get("added") or today(),
        "homepage": "" if curated.get("hide_homepage") else (data.get("homepage") or ""),
        "repo_desc": data.get("description") or "",
        "stars": int(data.get("stargazers_count", 0)),
        "forks": int(data.get("forks_count", 0)),
        "language": data.get("language") or "",
        "license": (data.get("license") or {}).get("spdx_id") or "",
        "license_name": (data.get("license") or {}).get("name") or "",
        "archived": bool(data.get("archived", False)),
        "fork": bool(data.get("fork", False)),
        "topics": data.get("topics") or [],
        "created_at": (data.get("created_at") or "")[:10],
        "pushed_at": (data.get("pushed_at") or "")[:10],
        "updated_at": (data.get("updated_at") or "")[:10],
        "avatar": f"friends/avatars/{owner.lower()}.webp",
        "preview": f"friends/previews/{owner.lower()}__{repo.lower()}.webp",
    }
    if curated.get("hide_homepage"):
        item["hide_homepage"] = True
    return item


def sort_items(items: list[dict]) -> list[dict]:
    order = {c["id"]: i for i, c in enumerate(CATEGORIES)}
    return sorted(
        items,
        key=lambda x: (
            order.get(x.get("category"), 99),
            0 if x.get("category") == "official" else 1,
            0 if x.get("featured") else 1,
            -int(x.get("stars", 0)),
            x.get("full_name", "").lower(),
        ),
    )


def write_friends(items: list[dict], updated: str | None = None, version: str = "1.0.0") -> None:
    payload = {
        "version": version,
        "updated": updated or today(),
        "intro": "奶蛙朋友圈收录 GitHub 上与奶蛙、奶龙、奶家人相关的公开仓库：桌宠、游戏、表情包、光标壁纸、模型素材、数据研究与创作工具。只登记仓库名片与链接，不搬运代码；版权归各作者与仓库所有。",
        "categories": CATEGORIES,
        "total": len(items),
        "items": sort_items(items),
    }
    FRIENDS_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {FRIENDS_JSON.relative_to(ROOT)} · {len(items)} friends")


def cmd_refresh(args) -> int:
    if not FRIENDS_JSON.exists():
        print("friends.json missing; run initial build first", file=sys.stderr)
        return 1
    doc = json.loads(FRIENDS_JSON.read_text(encoding="utf-8"))
    cats = {c["id"] for c in doc.get("categories", [])}
    items = []
    failed = []
    renamed = []
    for i, old in enumerate(doc.get("items", [])):
        repo = old["full_name"]
        data, status, _ = api_get("/repos/" + urllib.parse.quote(repo, safe="/"))
        if status != 200 or "full_name" not in data:
            failed.append((repo, status, data.get("_message", "")[:80]))
            time.sleep(0.05)
            continue
        if data["full_name"] != repo:
            renamed.append((repo, data["full_name"]))
        if old.get("category") not in cats:
            failed.append((repo, "category", old.get("category")))
            continue
        old = dict(old)
        old["category"] = old["category"]
        item = repo_to_item(old, data)
        # 保留人工添加的日期与分类
        item["added"] = old.get("added") or today()
        items.append(item)
        if (i + 1) % 30 == 0:
            print(f"  refreshed {i + 1}/{len(doc.get('items', []))}…", flush=True)
        time.sleep(0.06)
    if failed:
        print("FAILED:", flush=True)
        for f in failed:
            print("  ", f, flush=True)
        return 1
    if renamed:
        print("RENAMED:", renamed)
    write_friends(items, updated=today(), version=doc.get("version", "1.0.0"))
    # 删除改名后旧的 preview 文件（如果 repo 名变化）
    for old_repo, new_repo in renamed:
        old_owner, old_name = old_repo.lower().split("/", 1)
        new_owner, new_name = new_repo.lower().split("/", 1)
        if old_name != new_name or old_owner != new_owner:
            stale = PREVIEW_DIR / f"{old_owner}__{old_name}.webp"
            if stale.exists():
                stale.unlink()
    if args.prune_images:
        prune_images(items)
    if args.images or args.force_images:
        image_jobs(items, force=args.force_images)
    return 0


def prune_images(items: list[dict] | None = None) -> None:
    if items is None:
        doc = json.loads(FRIENDS_JSON.read_text(encoding="utf-8"))
        items = doc.get("items", [])
    keep = {DOCS / it["avatar"] for it in items} | {DOCS / it["preview"] for it in items}
    removed = 0
    for folder in (AVATAR_DIR, PREVIEW_DIR):
        if not folder.exists():
            continue
        for p in folder.iterdir():
            if p.is_file() and p not in keep:
                p.unlink()
                removed += 1
    print(f"pruned {removed} unused image files")


def cmd_check(args) -> int:
    if not FRIENDS_JSON.exists():
        print("FAIL missing docs/friends.json")
        return 1
    doc = json.loads(FRIENDS_JSON.read_text(encoding="utf-8"))
    problems = []
    cats = doc.get("categories", [])
    cat_ids = [c.get("id") for c in cats]
    if cat_ids != [c["id"] for c in CATEGORIES]:
        problems.append("categories mismatch")
    items = doc.get("items", [])
    if doc.get("total") != len(items):
        problems.append(f"total {doc.get('total')} != {len(items)}")
    seen = set()
    for it in items:
        repo = it.get("full_name", "")
        if it.get("id") != repo.lower():
            problems.append(f"{repo}: id mismatch")
        if repo.lower() in seen:
            problems.append(f"{repo}: duplicate")
        seen.add(repo.lower())
        if it.get("category") not in cat_ids:
            problems.append(f"{repo}: bad category {it.get('category')}")
        for f in ("title", "blurb", "repo_url", "avatar", "preview"):
            if not it.get(f):
                problems.append(f"{repo}: empty {f}")
        if not str(it.get("repo_url", "")).startswith("https://github.com/"):
            problems.append(f"{repo}: bad repo_url")
        for f in ("avatar", "preview"):
            if it.get(f) and not (DOCS / it[f]).is_file():
                problems.append(f"{repo}: missing {f} {it[f]}")
    if problems:
        print("FAIL friends.json")
        for p in problems[:30]:
            print("  -", p)
        return 1
    print(f"OK   friends.json ({len(items)} friends, {len({i['full_name'].split('/')[0] for i in items})} owners)")
    return 0


# --------------------------------------------------------------------------
# 候选扫描（只读，不修改 friends.json）
# --------------------------------------------------------------------------
def score_candidate(it: dict, matched: list[str]) -> float:
    name = it["full_name"].lower()
    desc = (it.get("description") or "").lower()
    topics = " ".join(it.get("topics") or []).lower()
    score = 0.0
    if NAME_RE.search(name):
        score += 12
    if RELATED_RE.search(desc):
        score += 8
    if RELATED_RE.search(topics):
        score += 4
    score += min(int(it.get("stargazers_count", 0)), 300) / 20.0
    pushed = it.get("pushed_at") or ""
    if pushed >= (dt.date.today() - dt.timedelta(days=120)).isoformat():
        score += 4
    if it.get("archived"):
        score -= 5
    return round(score, 2)


def cmd_scan(args) -> int:
    doc = json.loads(FRIENDS_JSON.read_text(encoding="utf-8")) if FRIENDS_JSON.exists() else {}
    accepted = {it["full_name"].lower() for it in doc.get("items", [])}
    found: dict[str, dict] = {}
    meta = {"queries": len(SCAN_QUERIES), "errors": []}
    for idx, query in enumerate(SCAN_QUERIES, 1):
        data, status, _ = api_get(
            "/search/repositories",
            {"q": query, "sort": "stars", "order": "desc", "per_page": args.per_query},
        )
        if status != 200 or "items" not in data:
            meta["errors"].append(f"{query} → HTTP {status}")
            print(f"  [{idx}/{len(SCAN_QUERIES)}] {query} failed ({status})", file=sys.stderr)
            time.sleep(2.2)
            continue
        for it in data["items"]:
            full = it["full_name"]
            low = full.lower()
            if low in accepted or it.get("fork"):
                continue
            hay = " ".join([
                full,
                it.get("description") or "",
                " ".join(it.get("topics") or []),
            ])
            if not RELATED_RE.search(hay) or NOISE_RE.search(hay):
                continue
            if low not in found:
                found[low] = {
                    "full_name": full,
                    "repo_url": it["html_url"],
                    "description": it.get("description") or "",
                    "stars": it.get("stargazers_count", 0),
                    "language": it.get("language") or "",
                    "pushed_at": (it.get("pushed_at") or "")[:10],
                    "topics": it.get("topics") or [],
                    "matched": [],
                    "_score": 0.0,
                }
            if query not in found[low]["matched"]:
                found[low]["matched"].append(query)
        print(f"  [{idx}/{len(SCAN_QUERIES)}] {query} → {data.get('total_count', 0)} total, {len(found)} unique candidates so far", flush=True)
        time.sleep(2.1)

    candidates = []
    for c in found.values():
        c["score"] = score_candidate(
            {"full_name": c["full_name"], "description": c["description"], "topics": c["topics"],
             "stargazers_count": c["stars"], "pushed_at": c["pushed_at"]},
            c["matched"],
        )
        candidates.append(c)
    candidates.sort(key=lambda x: (-x["score"], -x["stars"], x["full_name"].lower()))
    candidates = candidates[: args.limit]

    out = {
        "generated_at": today(),
        "accepted_total": len(accepted),
        "queries": len(SCAN_QUERIES),
        "errors": meta["errors"],
        "candidates": candidates,
    }
    if args.out:
        pathlib.Path(args.out).write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    lines = [
        f"## 奶蛙朋友圈 · 每周候选仓库（{today()}）",
        "",
        f"已收录 **{len(accepted)}** 位朋友；本周自动扫描 **{len(SCAN_QUERIES)}** 组关键词，筛出 **{len(candidates)}** 个未收录候选。",
        "",
        "> 这里只是候选清单，**没有自动上线**。人工核对相关性、分类与文案后，把仓库加入 `docs/friends.json`，再运行 `python3 scripts/collect_friends.py --refresh --images`。",
        "",
    ]
    if candidates:
        lines += ["| 候选仓库 | ★ | 语言 | 最近更新 | 简介 | 命中关键词 |", "| --- | ---: | --- | --- | --- | --- |"]
        for c in candidates:
            desc = (c["description"] or "（无简介）").replace("|", "／").replace("\n", " ")[:86]
            lines.append(
                f"| [{c['full_name']}]({c['repo_url']}) | {c['stars']} | {c['language'] or '—'} | {c['pushed_at']} | {desc} | {'、'.join(q.split(' in:')[0] for q in c['matched'][:2])} |"
            )
    else:
        lines.append("本周没有新的候选仓库。")
    if meta["errors"]:
        lines += ["", "部分关键词请求失败：" + "；".join(meta["errors"])]
    lines += ["", "— 奶蛙朋友圈采集脚本 `scripts/collect_friends.py --scan`"]
    summary = "\n".join(lines) + "\n"
    if args.summary:
        pathlib.Path(args.summary).write_text(summary, encoding="utf-8")
    print(f"scan: {len(candidates)} candidates, {len(meta['errors'])} query errors")
    if args.summary:
        print(f"summary → {args.summary}")
    return 0


# --------------------------------------------------------------------------
# CLI
# --------------------------------------------------------------------------
def main() -> int:
    ap = argparse.ArgumentParser(description="奶蛙朋友圈 · GitHub 仓库采集 / 刷新 / 候选扫描")
    ap.add_argument("--refresh", action="store_true", help="刷新 friends.json 里已收录仓库的动态元数据")
    ap.add_argument("--images", action="store_true", help="下载缺失的头像与 GitHub OG 预览图")
    ap.add_argument("--force-images", action="store_true", help="强制重下全部图片")
    ap.add_argument("--prune-images", action="store_true", help="清理未被 friends.json 引用的头像/预览图")
    ap.add_argument("--check", action="store_true", help="校验 friends.json 结构与图片")
    ap.add_argument("--scan", action="store_true", help="扫描尚未收录的候选仓库（只读）")
    ap.add_argument("--out", default="/tmp/friends-candidates.json")
    ap.add_argument("--summary", default="/tmp/friends-summary.md")
    ap.add_argument("--per-query", type=int, default=50)
    ap.add_argument("--limit", type=int, default=80)
    args = ap.parse_args()
    if args.scan:
        return cmd_scan(args)
    if args.check:
        return cmd_check(args)
    if args.refresh:
        return cmd_refresh(args)
    if args.prune_images:
        prune_images()
        return 0
    ap.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())