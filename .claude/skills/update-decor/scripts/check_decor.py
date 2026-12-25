#!/usr/bin/env python3
"""Check public/data/decor.json. Exits 1 if there is any ERROR."""

import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
REL = "public/data/decor.json"
COLORS = ["red", "yellow", "blue", "white", "purple", "rock", "winged", "ice"]

errors: list[str] = []
warns: list[str] = []


def ids(data: dict) -> set[tuple[str, str]]:
    return {(d["category"]["id"], v["id"]) for d in data["definitions"] for v in d["variants"]}


data = json.loads((ROOT / REL).read_text(encoding="utf-8"))
defs = data["definitions"]

for cid, n in Counter(d["category"]["id"] for d in defs).items():
    if n > 1:
        errors.append(f"{cid}: duplicate category id")

image_owner: dict[str, str] = {}
shared: Counter = Counter()

for d in defs:
    cat = d["category"]
    cid = cat["id"]
    if cat["type"] not in ("regular", "special"):
        errors.append(f"{cid}: unknown type {cat['type']!r}")
    if not cat["mandarinDisplayName"].strip():
        errors.append(f"{cid}: category has no mandarinDisplayName")
    for vid, n in Counter(v["id"] for v in d["variants"]).items():
        if n > 1:
            errors.append(f"{cid}/{vid}: duplicate variant id")

    used = set()
    for v in d["variants"]:
        name = f"{cid}/{v['id']}"
        used |= set(v["imageUrls"])
        if "__" in name:
            errors.append(f"{name}: id contains '__', the collection key separator")
        if not v["mandarinDisplayName"].strip():
            errors.append(f"{name}: variant has no mandarinDisplayName")
        if ("rare" in v["id"]) != ("(rare)" in v["displayName"].lower()):
            warns.append(f"{name}: 'rare' in id does not match displayName {v['displayName']!r}")
        for url in set(v["imageUrls"].values()):
            owner = image_owner.setdefault(url, cid)
            if owner != cid:
                shared[(owner, cid)] += 1

    if d["availablePikminColors"] != [c for c in COLORS if c in used] or used - set(COLORS):
        errors.append(
            f"{cid}: availablePikminColors {d['availablePikminColors']} "
            f"does not match variant colors {sorted(used)}"
        )

for (a, b), n in shared.items():
    warns.append(f"{a} and {b} share {n} images: possibly one category renamed on the wiki")

head = subprocess.run(["git", "show", f"HEAD:{REL}"], cwd=ROOT, capture_output=True, text=True)
if head.returncode == 0:
    for cid, vid in sorted(ids(json.loads(head.stdout)) - ids(data)):
        errors.append(f"{cid}/{vid}: in HEAD but missing now (saved progress would be lost)")
else:
    warns.append("could not read HEAD, skipped the removed-id check")

for w in warns:
    print("WARN ", w)
for e in errors:
    print("ERROR", e)
print(f"{len(defs)} categories, {len(errors)} errors, {len(warns)} warnings")
sys.exit(bool(errors))
