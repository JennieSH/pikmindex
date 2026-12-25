#!/usr/bin/env python3
"""
Pikmin Decor Wiki Scraper  (stdlib only — no pip required)
Fetches decor data from Pikmin Wiki and diffs against decor.json.

Usage:
  python3 scripts/scrape_wiki.py           # show new/missing entries
  python3 scripts/scrape_wiki.py --apply   # write new entries into decor.json

After --apply:
  New entries are appended with empty mandarinDisplayName — fill those in manually.
  Existing entries are never modified.
"""

import json
import re
import sys
import unicodedata
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen

REGULAR_URL = "https://www.pikminwiki.com/Decor_Pikmin"
SPECIAL_URL  = "https://www.pikminwiki.com/Special_Decor_Pikmin"
DECOR_JSON   = Path(__file__).parent.parent / "public/data/decor.json"

SPECIAL_ICON = "https://pikmin.wiki.gallery/images/thumb/0/01/Special_icon.png/48px-Special_icon.png"

COLOR_MAP = {
    "Red": "red", "Yellow": "yellow", "Blue": "blue", "White": "white",
    "Purple": "purple", "Rock": "rock", "Winged": "winged", "Ice": "ice",
}
COLOR_ORDER = ["red", "yellow", "blue", "white", "purple", "rock", "winged", "ice"]

# Categories renamed on the wiki: slug of the current wiki name -> id in decor.json.
# decor.json ids are keys of the user's saved collection, so they must not change.
CATEGORY_ID_ALIASES = {
    "shrine-temple": "shrines-and-temples",
}

# "A Red Restaurant Decor Pikmin with Chef Hat (Rare) decor from Pikmin Bloom."
ALT_DECOR = re.compile(
    r"^An? (\w+) (.+?) Decor Pikmin with (.+?) decor from Pikmin Bloom"
)
# "Restaurant Decor Pikmin icon in Pikmin Bloom."
ALT_ICON = re.compile(r"^(.+?) (?:Decor Pikmin )?icon (?:in|from) Pikmin Bloom")
ALT_ICON_FALLBACK = re.compile(r"^(.+?) (?:Decor Pikmin )?icon")

SKIP_H2 = {
    "Contents", "Notes", "References", "See also", "History",
    "Navigation menu", "External links", "Obtaining", "Strategies",
    "Gallery", "Trivia", "Animations", "Badges",
}


# ── Helpers ───────────────────────────────────────────────────────────────────

def slugify(name: str) -> str:
    # Normalize accented chars: é → e, ü → u, etc.
    s = unicodedata.normalize("NFD", name.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[()]+", "", s)
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")


def abs_url(src: str) -> str:
    return ("https:" + src) if src.startswith("//") else src


def fetch(url: str) -> str:
    req = Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; pikmin-scraper/1.0)"})
    with urlopen(req, timeout=20) as r:
        return r.read().decode("utf-8", errors="replace")


NUMBERED_VARIANT_BASES = {
    "leaf-hat",
    "theme-park-ticket",
    "battery",
    "fairy-lights",
}


def _extract_variant_number(name: str, sample_image_url: str) -> int | None:
    letter_match = re.search(r"\b([A-F])$", name.strip())
    if letter_match:
        return ord(letter_match.group(1)) - ord("A") + 1

    filename_match = re.search(r"_([0-9]+)\.(?:png|jpg|jpeg|webp)$", sample_image_url, re.IGNORECASE)
    if filename_match:
        return int(filename_match.group(1))

    return None


def canonical_variant_id(name: str, color_urls: dict) -> str:
    base_slug = slugify(name)

    for prefix in NUMBERED_VARIANT_BASES:
        if base_slug == prefix or base_slug.startswith(prefix + "-"):
            sample_image_url = color_urls.get("red") or next(iter(color_urls.values()), "")
            number = _extract_variant_number(name, sample_image_url)
            if number is not None:
                return f"{prefix}-{number}"
            return prefix

    return base_slug


def make_variant(name: str, color_urls: dict) -> dict:
    first = color_urls.get("red") or next(iter(color_urls.values()), "")
    return {
        "id": canonical_variant_id(name, color_urls),
        "displayName": name,
        "mandarinDisplayName": "",
        "imageUrl": first,
        "imageUrls": {c: color_urls[c] for c in COLOR_ORDER if c in color_urls},
    }


def _refresh_available_colors(cat_entry: dict) -> None:
    all_colors = {c for v in cat_entry["variants"] for c in v.get("imageUrls", {}).keys()}
    cat_entry["availablePikminColors"] = [c for c in COLOR_ORDER if c in all_colors]


def canonical_category_id(name: str) -> str:
    slug = slugify(name)
    return CATEGORY_ID_ALIASES.get(slug, slug)


def make_category(name: str, cat_type: str, icon: str, variants_data: dict) -> dict:
    variants = [make_variant(n, u) for n, u in variants_data.items()]
    variants.sort(key=lambda v: (0 if "rare" in v["id"] else 1, v["displayName"]))
    all_colors = {c for v in variants for c in v["imageUrls"]}
    return {
        "category": {
            "id": canonical_category_id(name),
            "type": cat_type,
            "icon": icon or SPECIAL_ICON,
            "displayName": name,
            "mandarinDisplayName": "",
        },
        "variants": variants,
        "availablePikminColors": [c for c in COLOR_ORDER if c in all_colors],
    }


# ── Regular page parser ───────────────────────────────────────────────────────

class RegularParser(HTMLParser):
    """
    Scans <table class="wikitable"> and reads every <img> alt text.
    Alt text format: "A Red Restaurant Decor Pikmin with Chef Hat (Rare) decor from Pikmin Bloom."
    """

    def __init__(self):
        super().__init__()
        self._table_depth = 0  # nesting depth inside wikitables
        self.icons: dict[str, str] = {}
        self.data: dict[str, dict[str, dict[str, str]]] = {}  # cat -> variant -> color -> url
        self.cat_order: list[str] = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "table":
            if "wikitable" in a.get("class", ""):
                self._table_depth += 1
        elif tag == "img" and self._table_depth > 0:
            alt = a.get("alt", "")
            src = abs_url(a.get("src", ""))

            m = ALT_ICON.match(alt)
            if m:
                self.icons[m.group(1)] = src
                return

            m = ALT_ICON_FALLBACK.match(alt)
            if m:
                self.icons[m.group(1)] = src
                return

            m = ALT_DECOR.match(alt)
            if m:
                color_name, cat, variant = m.group(1), m.group(2), m.group(3)
                color = COLOR_MAP.get(color_name)
                if color:
                    if cat not in self.data:
                        self.data[cat] = {}
                        self.cat_order.append(cat)
                    self.data[cat].setdefault(variant, {})[color] = src

    def handle_endtag(self, tag):
        if tag == "table" and self._table_depth > 0:
            self._table_depth -= 1

    def result(self) -> list[dict]:
        return [
            make_category(cat, "regular", self.icons.get(cat, ""), self.data[cat])
            for cat in self.cat_order
        ]


# ── Special page parser ───────────────────────────────────────────────────────

class SpecialParser(HTMLParser):
    """
    Walks h2 sections; for each, reads the first wikitable below it.
    Color columns are identified by <th> headers.
    Variant names come from non-image first cells, or fall back to the category name.
    """

    def __init__(self):
        super().__init__()
        self._results: list[dict] = []

        # h2 tracking
        self._in_h2 = False
        self._in_headline = False
        self._h2_buf = ""

        # current section state
        self._cat_name: str | None = None
        self._variants: dict[str, dict[str, str]] = {}  # variant -> color -> url

        # table tracking
        self._table_depth = 0
        self._in_header_row = False
        self._color_cols: dict[int, str] = {}   # col_index -> color
        self._row_cells: list[dict] = []         # list of {text, imgs, col}
        self._cur_cell: dict | None = None
        self._col_counter = 0
        self._in_content = False  # inside #mw-content-text

    # ── flushing ──
    def _flush_section(self):
        if self._cat_name and self._variants:
            self._results.append(
                make_category(self._cat_name, "special", SPECIAL_ICON, self._variants)
            )

    def _flush_row(self):
        if not self._row_cells or not self._color_cols:
            self._row_cells = []
            return

        first = self._row_cells[0]
        label = " ".join(first["text"].split())  # normalize whitespace
        has_label = bool(label) and not first["imgs"]

        # Skip rows whose label is a placeholder (N/A, —, -)
        if has_label and label in ("N/A", "—", "-", "n/a"):
            self._row_cells = []
            return

        for cell in self._row_cells:
            col = cell["col"]
            color = self._color_cols.get(col)
            if color is None:
                continue
            for src in cell["imgs"]:
                variant_name = label if has_label else self._cat_name
                if variant_name:
                    self._variants.setdefault(variant_name, {})[color] = src

        self._row_cells = []

    # ── element handlers ──
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)

        # Track entry into main content area
        if tag == "div" and a.get("id") == "mw-content-text":
            self._in_content = True
            return
        if not self._in_content:
            return

        if tag == "h2":
            self._in_h2 = True
            self._h2_buf = ""
        elif tag == "span" and "mw-headline" in a.get("class", ""):
            self._in_headline = True

        elif tag == "table":
            if self._table_depth == 0 and self._cat_name:
                self._color_cols = {}
                self._in_header_row = True  # first row = header
            self._table_depth += 1

        elif tag == "tr" and self._table_depth > 0:
            self._flush_row()
            self._col_counter = 0

        elif tag in ("th", "td") and self._table_depth > 0:
            # handle colspan
            span = int(a.get("colspan", 1))
            self._cur_cell = {"text": "", "imgs": [], "col": self._col_counter}
            self._col_counter += span

        elif tag == "img" and self._cur_cell is not None:
            src = abs_url(a.get("src", ""))
            if src:
                self._cur_cell["imgs"].append(src)

    def handle_endtag(self, tag):
        if not self._in_content:
            return

        if tag == "h2" and self._in_h2:
            self._in_h2 = False
            self._in_headline = False
            section = self._h2_buf.strip()
            if section not in SKIP_H2:
                self._flush_section()
                self._cat_name = section
                self._variants = {}
                self._table_depth = 0
                self._color_cols = {}
                self._in_header_row = False
                self._row_cells = []

        elif tag == "span" and self._in_headline:
            self._in_headline = False

        elif tag == "table" and self._table_depth > 0:
            self._flush_row()
            self._table_depth -= 1

        elif tag in ("th", "td") and self._cur_cell is not None:
            if self._in_header_row and not self._cur_cell["imgs"]:
                color = COLOR_MAP.get(self._cur_cell["text"].strip())
                if color is not None:
                    self._color_cols[self._cur_cell["col"]] = color
            else:
                self._row_cells.append(self._cur_cell)
            self._cur_cell = None
            # NOTE: _in_header_row resets on </tr>, not here

        elif tag == "tr" and self._table_depth > 0:
            self._flush_row()
            self._col_counter = 0
            self._in_header_row = False  # subsequent rows are data rows

    def handle_data(self, data):
        if self._in_headline:
            self._h2_buf += data
        if self._cur_cell is not None:
            self._cur_cell["text"] += data

    def result(self) -> list[dict]:
        self._flush_section()
        return self._results


# ── Diff ─────────────────────────────────────────────────────────────────────

def diff(wiki: list[dict], existing: list[dict]):
    existing_by_id = {d["category"]["id"]: d for d in existing}
    new_cats, new_variants, updated_variants = [], [], []

    for entry in wiki:
        cat_id = entry["category"]["id"]
        if cat_id not in existing_by_id:
            new_cats.append(entry)
        else:
            existing_variants = existing_by_id[cat_id]["variants"]
            existing_by_variant_id = {v["id"]: v for v in existing_variants}
            known_ids = {v["id"] for v in existing_variants}
            known_names = {v["displayName"].lower().strip() for v in existing_variants}
            known_primary_images = {
                v.get("imageUrl", "") for v in existing_variants if v.get("imageUrl")
            }
            known_color_images = {
                url
                for v in existing_variants
                for url in v.get("imageUrls", {}).values()
                if url
            }
            cat_display = entry["category"]["displayName"].lower().strip()
            fresh = []
            for v in entry["variants"]:
                if v["id"] in known_ids:
                    # Check if existing variant gained new colors
                    existing_v = existing_by_variant_id[v["id"]]
                    existing_colors = set(existing_v.get("imageUrls", {}).keys())
                    new_colors = {
                        c: url for c, url in v.get("imageUrls", {}).items()
                        if c not in existing_colors
                    }
                    if new_colors:
                        updated_variants.append({
                            "cat_id": cat_id,
                            "cat_name": entry["category"]["displayName"],
                            "variant_id": v["id"],
                            "variant_name": v["displayName"],
                            "new_colors": new_colors,
                        })
                elif (
                    v["displayName"].lower().strip() not in known_names
                    and v.get("imageUrl", "") not in known_primary_images
                    and not any(
                        url in known_color_images
                        for url in v.get("imageUrls", {}).values()
                    )
                    # Skip parser artifact: variant name = category name but category already
                    # has other variants (unlabeled-row fallback in SpecialParser)
                    and not (
                        v["displayName"].lower().strip() == cat_display
                        and len(existing_variants) > 0
                    )
                ):
                    fresh.append(v)
            if fresh:
                new_variants.append({
                    "cat_id": cat_id,
                    "cat_name": entry["category"]["displayName"],
                    "variants": fresh,
                })

    return new_cats, new_variants, updated_variants


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    apply_mode = "--apply" in sys.argv

    print("Reading decor.json ...")
    with open(DECOR_JSON, encoding="utf-8") as f:
        current_data = json.load(f)
    existing = current_data["definitions"]

    print(f"Fetching {REGULAR_URL} ...")
    p = RegularParser()
    p.feed(fetch(REGULAR_URL))
    regular_entries = p.result()
    print(f"  → {len(regular_entries)} regular categories")

    print(f"Fetching {SPECIAL_URL} ...")
    q = SpecialParser()
    q.feed(fetch(SPECIAL_URL))
    special_entries = q.result()
    print(f"  → {len(special_entries)} special categories")

    new_cats, new_variants, updated_variants = diff(regular_entries + special_entries, existing)

    if not new_cats and not new_variants and not updated_variants:
        print("\n✓ No new entries — decor.json is up to date.")
        return

    if new_cats:
        print(f"\n{'═'*52}")
        print(f"  NEW CATEGORIES ({len(new_cats)})")
        print(f"{'═'*52}")
        for cat in new_cats:
            c = cat["category"]
            print(f"  [{c['type']}] {c['displayName']}  (id: {c['id']})")
            for v in cat["variants"]:
                print(f"        + {v['displayName']}  [{', '.join(v['imageUrls'])}]")

    if new_variants:
        print(f"\n{'═'*52}")
        print(f"  NEW VARIANTS IN EXISTING CATEGORIES ({len(new_variants)})")
        print(f"{'═'*52}")
        for item in new_variants:
            print(f"  {item['cat_name']}  (id: {item['cat_id']})")
            for v in item["variants"]:
                print(f"        + {v['displayName']}  [{', '.join(v['imageUrls'])}]")

    if updated_variants:
        print(f"\n{'═'*52}")
        print(f"  NEW COLORS IN EXISTING VARIANTS ({len(updated_variants)})")
        print(f"{'═'*52}")
        for item in updated_variants:
            colors = ", ".join(item["new_colors"].keys())
            print(f"  {item['cat_name']} / {item['variant_name']}  (id: {item['variant_id']})")
            print(f"        + colors: {colors}")

    if not apply_mode:
        print("\nRun with --apply to update decor.json.")
        print("NOTE: New entries will have empty mandarinDisplayName — fill in manually.")
        return

    print("\nApplying ...")
    existing_by_id = {d["category"]["id"]: d for d in existing}

    for cat in new_cats:
        if cat["category"]["type"] == "regular":
            last_regular = max(
                (i for i, d in enumerate(existing) if d["category"]["type"] == "regular"),
                default=-1,
            )
            existing.insert(last_regular + 1, cat)
        else:
            existing.append(cat)
        print(f"  + category: {cat['category']['displayName']}")

    for item in new_variants:
        cat_entry = existing_by_id[item["cat_id"]]
        cat_entry["variants"].extend(item["variants"])
        _refresh_available_colors(cat_entry)
        names = ", ".join(v["displayName"] for v in item["variants"])
        print(f"  + variants in {item['cat_name']}: {names}")

    for item in updated_variants:
        cat_entry = existing_by_id[item["cat_id"]]
        for v in cat_entry["variants"]:
            if v["id"] == item["variant_id"]:
                v["imageUrls"].update(item["new_colors"])
                # Re-order imageUrls by COLOR_ORDER
                v["imageUrls"] = {c: v["imageUrls"][c] for c in COLOR_ORDER if c in v["imageUrls"]}
                colors = ", ".join(item["new_colors"].keys())
                print(f"  ~ updated colors in {item['cat_name']} / {item['variant_name']}: +{colors}")
                break
        _refresh_available_colors(cat_entry)

    with open(DECOR_JSON, "w", encoding="utf-8") as f:
        json.dump(current_data, f, ensure_ascii=False, indent=2)

    print("\n✓ decor.json updated.")
    print("  TODO: search for empty mandarinDisplayName: \"\" and fill them in.")


if __name__ == "__main__":
    main()
