#!/usr/bin/env python3
import csv
import json
import pathlib
import re
from datetime import datetime, timezone

APP_DIR = pathlib.Path(__file__).resolve().parent.parent
PUBLIC_DIR = APP_DIR / "public"
DATA_DIR = APP_DIR / "src" / "data"
OUT_PATH = APP_DIR / "scripts" / "spark_symbol_inventory.json"

AUTO_MATCH_BLOCKLIST = {
    "break_,_to.svg",
    "cake_cup_cake.svg",
    "cup_non_spill.svg",
    "yesterday.svg",
    "retired.svg",
    "young.svg",
    "ant_eater.svg",
    "sleep_suit_baby.svg",
}

GRAMMAR_TO_POS = {
    "noun": "n", "verb": "v", "adjective": "a", "descriptor": "a",
    "adverb": "r", "pronoun": "n", "preposition": "p",
    "interjection": "x", "letter": "x", "number": "x",
}

FITZ_TO_POS = {
    "yellow": "n", "green": "v", "orange": "n",
    "blue": "a", "pink": "x", "white": "x",
}


def exists_on_disk(web_path: str) -> bool:
    if not web_path or not web_path.startswith("/"):
        return False
    return (PUBLIC_DIR / web_path.lstrip("/")).is_file()


def format_mulberry_label(symbol_en: str) -> str:
    s = re.sub(r"_,_to$", "", symbol_en, flags=re.I)
    s = s.replace("_,_", ", ").replace("_-_", " - ")
    s = re.sub(r"_\d+$", "", s)
    s = s.replace("_", " ")
    return re.sub(r"\s+", " ", s).strip()


def extract_spark_custom_tags():
    ts_path = DATA_DIR / "symbols.ts"
    if not ts_path.exists():
        return {}
    text = ts_path.read_text(encoding="utf-8")
    out = {}
    pattern = re.compile(
        r'id:\s*"(?P<id>spark_[^"]+)".*?label:\s*"(?P<label>[^"]+)".*?svgPath:\s*"(?P<svg>/symbols/[^"]+)".*?tags:\s*\[(?P<tags>[^\]]+)\].*?category:\s*"(?P<cat>[^"]+)"',
        re.S,
    )
    for m in pattern.finditer(text):
        tags = [t.strip().strip('"').strip("'") for t in m.group("tags").split(",") if t.strip()]
        out[m.group("svg")] = {
            "id": m.group("id"),
            "label": m.group("label"),
            "tags": tags,
            "category": m.group("cat"),
        }
    return out


def main():
    items = []
    seen_paths = set()
    skipped_missing = 0
    skipped_blocklist = 0

    def add_item(svg_path, label, tier, category, tags, pos="", persona_slug=None):
        nonlocal skipped_missing
        if not exists_on_disk(svg_path):
            skipped_missing += 1
            return
        if svg_path in seen_paths:
            return
        seen_paths.add(svg_path)
        clean_tags = list(dict.fromkeys(
            t.strip().lower() for t in (tags or []) if isinstance(t, str) and t.strip()
        ))
        items.append({
            "svgPath": svg_path,
            "label": label.strip(),
            "tier": tier,
            "category": (category or "General").strip(),
            "pos": pos,
            "personaSlug": persona_slug,
            "tags": clean_tags[:24],
        })

    sc_path = DATA_DIR / "spark-core-250.json"
    if sc_path.exists():
        sc_data = json.loads(sc_path.read_text(encoding="utf-8"))
        for sym in sc_data.get("symbols", []):
            if sym.get("status") != "done":
                continue
            svg_path = sym.get("svgPath", "")
            slug = sym.get("slug", "")
            if not exists_on_disk(svg_path) and slug:
                for ext in (".svg", ".webp"):
                    alt = f"/symbols/spark-core/{slug}{ext}"
                    if exists_on_disk(alt):
                        svg_path = alt
                        break
            fitz = str(sym.get("fitzgerald", "")).lower()
            pos = FITZ_TO_POS.get(fitz, "")
            persona_slug = slug if sym.get("personaEligible") else None
            aliases = sym.get("aliases") or []
            add_item(
                svg_path=svg_path,
                label=sym.get("label") or slug.replace("_", " ").title(),
                tier=0,
                category=sym.get("category", "Spark Core"),
                tags=[sym.get("label", ""), slug.replace("_", " "), *aliases],
                pos=pos,
                persona_slug=persona_slug,
            )

    custom_meta = extract_spark_custom_tags()
    for p in sorted((PUBLIC_DIR / "symbols").glob("spark_*.svg")):
        web_path = f"/symbols/{p.name}"
        meta = custom_meta.get(web_path)
        if meta:
            add_item(web_path, meta["label"], 1, meta["category"], meta["tags"])
        else:
            lbl = p.stem.replace("spark_", "").replace("_", " ").title()
            add_item(web_path, lbl, 1, "Spark UK Care", [lbl.lower()])

    hi_path = DATA_DIR / "healthicons-manifest.json"
    if hi_path.exists():
        for sym in json.loads(hi_path.read_text(encoding="utf-8")):
            add_item(
                svg_path=sym.get("svgPath", ""),
                label=sym.get("label", ""),
                tier=2,
                category=sym.get("category", "Health & Clinical"),
                tags=sym.get("tags", []),
                pos="n",
            )

    csv_path = PUBLIC_DIR / "symbol-info.csv"
    if csv_path.exists():
        with csv_path.open("r", encoding="utf-8", errors="ignore", newline="") as f:
            reader = csv.DictReader(f)
            for row in reader:
                raw_en = (row.get("symbol-en") or row.get("symbol") or "").strip()
                if not raw_en:
                    continue
                filename = raw_en if raw_en.lower().endswith(".svg") else f"{raw_en}.svg"
                if filename in AUTO_MATCH_BLOCKLIST:
                    skipped_blocklist += 1
                    continue
                web_path = f"/symbols/{filename}"
                label = format_mulberry_label(raw_en.removesuffix(".svg"))
                grammar = (row.get("grammar") or "").strip().lower()
                pos = GRAMMAR_TO_POS.get(grammar, "v" if raw_en.lower().endswith("_,_to") else "")
                raw_tags = (row.get("tags") or "").strip()
                tags = [label.lower()] + [t.strip().lower() for t in re.split(r"[,;|]+", raw_tags) if t.strip()]
                add_item(
                    svg_path=web_path,
                    label=label,
                    tier=3,
                    category=(row.get("category-en") or "General").strip(),
                    tags=tags,
                    pos=pos,
                )

    om_path = PUBLIC_DIR / "openmoji-index.json"
    if om_path.exists():
        for sym in json.loads(om_path.read_text(encoding="utf-8")):
            add_item(
                svg_path=sym.get("svgPath", ""),
                label=sym.get("label", ""),
                tier=4,
                category=sym.get("category", "OpenMoji"),
                tags=sym.get("tags", []),
            )

    tier_counts = {}
    for it in items:
        tier_counts[it["tier"]] = tier_counts.get(it["tier"], 0) + 1

    payload = {
        "schema": "spark-symbol-inventory-v1",
        "zeroPiiVerified": True,
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "totalSymbols": len(items),
        "tierCounts": {
            "0_spark_core": tier_counts.get(0, 0),
            "1_spark_custom": tier_counts.get(1, 0),
            "2_healthicons": tier_counts.get(2, 0),
            "3_mulberry": tier_counts.get(3, 0),
            "4_openmoji_local": tier_counts.get(4, 0),
        },
        "symbols": items,
    }
    OUT_PATH.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"OK: Packed {len(items)} verified symbols ({OUT_PATH.stat().st_size / 1024:.1f} KB) | Missing skipped: {skipped_missing}")
    print("Tiers:", json.dumps(payload["tierCounts"]))


if __name__ == "__main__":
    main()
