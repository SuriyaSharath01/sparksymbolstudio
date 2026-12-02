import argparse
from pathlib import Path
from PIL import Image, ImageOps


def convert_image(src_path: Path, dst_path: Path, size: int, quality: int) -> None:
    with Image.open(src_path) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode in ("RGBA", "LA") or ("transparency" in im.info):
            rgba = im.convert("RGBA")
            bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
            composited = Image.alpha_composite(bg, rgba).convert("RGB")
        else:
            composited = im.convert("RGB")

        fitted = ImageOps.contain(composited, (size, size), method=Image.Resampling.LANCZOS)
        canvas = Image.new("RGB", (size, size), (255, 255, 255))
        offset = ((size - fitted.width) // 2, (size - fitted.height) // 2)
        canvas.paste(fitted, offset)

        dst_path.parent.mkdir(parents=True, exist_ok=True)
        canvas.save(dst_path, format="WEBP", quality=quality, method=6)


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert/resize raw symbol artwork into clean WebP files.")
    parser.add_argument("--input-dir", default="/tmp/spark_raw", help="Folder containing raw generated images")
    parser.add_argument("--output-dir", default="public/symbols/spark-core", help="Target Spark Core folder")
    parser.add_argument("--size", type=int, default=512, help="Target square pixel dimension (default: 512)")
    parser.add_argument("--quality", type=int, default=88, help="WebP quality 1-100 (default: 88)")
    parser.add_argument(
        "--clean",
        action="store_true",
        help="Delete processed raw source files from --input-dir after successful conversion",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Preview target paths and files to remove without writing or deleting anything",
    )
    args = parser.parse_args()

    src_dir = Path(args.input_dir)
    dst_dir = Path(args.output_dir)

    if not src_dir.exists():
        if args.dry_run:
            print(f"[DRY RUN] Staging directory {src_dir} does not exist yet; nothing would be created.")
            return
        src_dir.mkdir(parents=True, exist_ok=True)
        print(f"Created staging directory {src_dir}. Drop raw images there (e.g. my.png) and re-run.")
        return

    exts = {".png", ".jpg", ".jpeg", ".webp"}
    candidates = [p for p in sorted(src_dir.iterdir()) if p.is_file() and p.suffix.lower() in exts]

    if not candidates:
        print(f"No raw image files found in {src_dir}.")
        return

    converted = 0
    cleaned = 0
    for src in candidates:
        slug = src.stem.lower().replace("-", "_").replace(" ", "_")
        target = dst_dir / f"{slug}.webp"

        if args.dry_run:
            would_remove = args.clean and (src.resolve() != target.resolve())
            clean_note = " [would remove raw]" if would_remove else ""
            print(f"  [DRY RUN] {src.name:<24} -> {target} ({args.size}x{args.size}, q={args.quality}){clean_note}")
            converted += 1
            if would_remove:
                cleaned += 1
            continue

        convert_image(src, target, args.size, args.quality)
        converted += 1

        cleaned_note = ""
        if args.clean and target.exists() and target.stat().st_size > 0:
            if src.resolve() != target.resolve():
                src.unlink()
                cleaned += 1
                cleaned_note = " [removed raw]"

        print(f"  {src.name:<24} -> {target.name} ({args.size}x{args.size}, {target.stat().st_size} bytes){cleaned_note}")

    if args.dry_run:
        msg = f"\n[DRY RUN] Would convert {converted} symbol(s) into {dst_dir}/"
        if args.clean:
            msg += f" and remove {cleaned} raw file(s) from {src_dir}/"
        print(msg)
        return

    summary = f"\nConverted {converted} symbol(s) into {dst_dir}/"
    if args.clean:
        summary += f" and removed {cleaned} raw file(s) from {src_dir}/"
    print(summary)


if __name__ == "__main__":
    main()
