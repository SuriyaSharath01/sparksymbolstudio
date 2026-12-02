import json
import re
from difflib import SequenceMatcher
from pathlib import Path

manifest_path = Path("src/data/spark-core-250.json")
symbols_dir = Path("public/symbols/spark-core")

manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
symbols = manifest.get("symbols", [])
done_items = [s for s in symbols if s.get("status") == "done"]
todo_items = [s for s in symbols if s.get("status") == "todo"]


def check_header(file_path: Path, ext: str) -> tuple[bool, str]:
    raw = file_path.read_bytes()
    if len(raw) < 12:
        return False, f"TOO_SMALL ({len(raw)} bytes)"

    if ext == ".webp":
        if raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
            return True, "RIFF/WEBP"
        snippet = raw[:64].decode("utf-8", errors="replace").strip()
        return False, f"INVALID_WEBP_HEADER ({snippet!r})"

    if ext == ".svg":
        text = raw.lstrip(b"\xef\xbb\xbf").decode("utf-8", errors="replace").lstrip()
        if "<svg" in text[:2048].lower():
            return True, "SVG_MARKUP"
        return False, f"INVALID_SVG_HEADER ({text[:80]!r})"

    return True, f"EXT_{ext}"


refs = set()
bad = []
ok = 0
webp_ok = 0
svg_ok = 0

for item in done_items:
    slug = item.get("slug", "<missing-slug>")
    svg_path = item.get("svgPath", "")
    filename = Path(svg_path).name if svg_path else f"{slug}.webp"
    refs.add(filename)
    file_path = symbols_dir / filename
    ext = file_path.suffix.lower()

    if not file_path.exists():
        bad.append((slug, filename, "MISSING"))
    elif not file_path.is_file():
        bad.append((slug, filename, "NOT_A_FILE"))
    elif file_path.stat().st_size == 0:
        bad.append((slug, filename, "EMPTY"))
    else:
        valid_hdr, hdr_detail = check_header(file_path, ext)
        if not valid_hdr:
            bad.append((slug, filename, hdr_detail))
        else:
            ok += 1
            if ext == ".webp":
                webp_ok += 1
            elif ext == ".svg":
                svg_ok += 1

disk = {
    p.name
    for p in symbols_dir.iterdir()
    if p.is_file() and p.suffix.lower() in {".svg", ".webp", ".png", ".jpg", ".jpeg"}
}
orphans = sorted(disk - refs)

print(
    f"Done verified: {ok}/{len(done_items)} ({webp_ok} valid WebP, {svg_ok} valid SVG) "
    f"| Total manifest: {len(symbols)}, Todo: {len(todo_items)}"
)

if todo_items:
    todo_slug_list = ", ".join(t.get("slug", "<no-slug>") for t in todo_items)
    print(f"Remaining todo ({len(todo_items)}): {todo_slug_list}")
else:
    print("Remaining todo (0): all manifest symbols complete.")

stems = [(fn, Path(fn).stem.lower()) for fn in sorted(disk)]
todo_hits = []
for item in todo_items:
    slug = item.get("slug", "").lower()
    compact_slug = slug.replace("_", "")
    slug_tokens = set(re.findall(r"[a-z0-9]+", slug))
    hits = []
    for fn, stem in stems:
        compact_stem = stem.replace("_", "")
        stem_tokens = set(re.findall(r"[a-z0-9]+", stem))
        if compact_stem == compact_slug:
            hits.append(fn)
        elif slug_tokens and slug_tokens.issubset(stem_tokens):
            hits.append(fn)
        elif SequenceMatcher(None, compact_slug, compact_stem).ratio() >= 0.80:
            hits.append(fn)
    if hits:
        todo_hits.append((slug, hits[:3]))

if todo_hits:
    print(f"Advisory near-matches on disk for {len(todo_hits)}/{len(todo_items)} todo slugs:")
    for slug, h in todo_hits[:10]:
        print(f"  ~ {slug:<18} -> {', '.join(h)}")
    if len(todo_hits) > 10:
        print(f"  ... and {len(todo_hits) - 10} more")

for slug, fn, err in bad:
    print(f"  BAD: {slug} ({fn}) -> {err}")

for o in orphans:
    print(f"  ORPHAN: {o}")

if bad or orphans:
    raise SystemExit(f"Verification failed: {len(bad)} bad, {len(orphans)} orphans")

print("SYMBOL ASSET CHECK PASSED: 0 missing, 0 empty, 0 invalid headers, 0 orphans.")
