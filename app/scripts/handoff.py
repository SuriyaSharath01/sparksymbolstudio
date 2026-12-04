from datetime import datetime
from pathlib import Path
import subprocess
import sys

APP_DIR = Path("/Users/suriya/projects/care-comm-studio/app").resolve()
REPO_ROOT = APP_DIR.parent
OUT_FILE = Path.home() / "Desktop" / "SPARK_HANDOFF.md"
LEDGER_FILE = APP_DIR / "scripts" / "PROJECT_LEDGER.md"

CORE_FILES = [
    "package.json",
    "index.html",
    "vite.config.ts",
    "tailwind.config.ts",
    "tailwind.config.js",
    "tailwind.config.cjs",
    "src/index.css",
    "src/App.tsx",
    "src/components/SparkLogo.tsx",
    "src/components/public/PublicLayout.tsx",
    "src/components/public/LandingPage.tsx",
]

IGNORE_DIRS = {
    "node_modules", "dist", ".git", ".vite", "__pycache__",
    "build", ".vercel", ".idea", ".vscode", "coverage",
}
SECRET_KEYWORDS = (".env", ".pem", ".key", "secret", "credential", "id_rsa")
CODE_EXTS = {".ts", ".tsx", ".js", ".jsx", ".css", ".json", ".html", ".py", ".md"}
MAX_FILE_BYTES = 45_000

BOOT_PROMPT = """Ingest the attached `SPARK_HANDOFF.md` in full as the single live source of truth for **Spark Symbol Studio** (`/Users/suriya/projects/care-comm-studio/app`, running on `http://localhost:5173`).

Follow these four repo-integrity rules for this entire session:

1. **Strict File-Visibility Boundary (Zero Missed Files, Zero Guessing):**
   - Separate every file in `SPARK_HANDOFF.md` into two buckets:
     - **Bucket A (Full Source Loaded):** Files whose full code is printed in Section 4. You may patch these immediately.
     - **Bucket B (Tree-Only or Size-Skipped):** Files listed in Section 3 (`app/src/` tree or repo root) or marked `Skipped auto-dump` in Section 4. NEVER guess their imports, state, hooks, or markup. Before proposing any edit touching Bucket B, STOP and output a single one-line inspect command (`cd /Users/suriya/projects/care-comm-studio/app && python3 scripts/handoff.py <relative-path>` or `sed -n '<start>,<end>p' <relative-path>`).

2. **Asset & Style Ground Truth:**
   - Only reference static assets (`public/`) explicitly verified in Section 3's `app/public/` inventory. Never invent `/symbols/...` or image filenames.
   - Preserve all existing `@media print` A4/lanyard layout rules, dark clinical tokens, and `lowArousal` emerald states in `src/index.css` unless explicitly instructed to modify them.

3. **Three-Week Continuity & Anti-Regression Lock:**
   - Cross-reference Section 1 (`PROJECT_LEDGER.md`) and Section 2 (25-commit history + dirty working tree) so nothing built over the past three weeks is overwritten or regressed (single-mark `SparkLogo`, clean navbar with zero duplicate menus, clean `LandingPage` hero, `StudioWorkspace` fixes, offline Service Worker, NHS AIS Step 6 / CQC Reg 9 / Zero-PII guardrails).
   - If the working tree shows uncommitted changes in a file I ask to edit, flag that before patching so we never clobber unsaved work.

4. **Atomic Patch Discipline:**
   - Every code edit must ship as a single `cd /Users/suriya/projects/care-comm-studio/app && python3 - <<'PY' ... PY` script that validates every anchor in memory BEFORE writing any file to disk, prints surrounding context lines on mismatch without modifying files, checks for duplicate imports, and finishes with `npm run build`.
   - Whenever we finish a milestone in this chat, remind me to append a 1-line entry to `scripts/PROJECT_LEDGER.md` and re-run `python3 scripts/handoff.py` before rotating chats.

**Session Handshake (Reply in 5 tight bullets, then wait for my build instruction):**
1. **Git State:** Active branch, TypeScript check result, and exact list of uncommitted/dirty files (if any).
2. **Bucket A Loaded:** Exact list of files whose full source you have read in Section 4.
3. **Bucket B / Skipped Watchlist:** Total files in `app/src/` tree and any large files marked skipped (e.g. `StudioWorkspace.tsx`) that require inspection before editing.
4. **Verified Assets & Ledger:** Summary of verified `app/public/` folders and the current milestone from `PROJECT_LEDGER.md`.
5. **Ready Status:** Confirm zero gaps and wait for my next feature or fix."""


def is_secret(path: Path) -> bool:
    name = path.name.lower()
    return any(tok in name for tok in SECRET_KEYWORDS)


def run_cmd(cmd: list[str], cwd: Path) -> str:
    try:
        res = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=15)
        out = (res.stdout or res.stderr).strip()
        return out if out else "(clean / none)"
    except Exception as exc:
        return f"(unavailable: {exc})"


def get_git_root() -> Path:
    res = subprocess.run(
        ["git", "rev-parse", "--show-toplevel"],
        cwd=APP_DIR,
        capture_output=True,
        text=True,
        timeout=10,
    )
    if res.returncode == 0 and res.stdout.strip():
        return Path(res.stdout.strip()).resolve()
    return REPO_ROOT


def list_top_level(directory: Path) -> str:
    if not directory.exists():
        return "(not found)"
    items = []
    for p in sorted(directory.iterdir()):
        if p.name in IGNORE_DIRS or p.name == ".DS_Store" or is_secret(p):
            continue
        suffix = "/" if p.is_dir() else f" ({p.stat().st_size:,} B)"
        items.append(f"- `{p.name}{suffix}`")
    return "\n".join(items) if items else "(empty)"


def build_src_tree() -> str:
    src_dir = APP_DIR / "src"
    if not src_dir.exists():
        return "(src/ not found)"
    lines = []
    for path in sorted(src_dir.rglob("*")):
        if any(part in IGNORE_DIRS for part in path.parts) or path.name == ".DS_Store" or is_secret(path):
            continue
        if path.is_file():
            rel = path.relative_to(APP_DIR)
            try:
                line_count = len(path.read_text(encoding="utf-8", errors="ignore").splitlines())
                lines.append(f"- `{rel}` ({line_count} lines)")
            except Exception:
                lines.append(f"- `{rel}`")
    return "\n".join(lines)


def build_public_summary() -> str:
    pub_dir = APP_DIR / "public"
    if not pub_dir.exists():
        return "(public/ not found)"
    buckets: dict[str, list[str]] = {}
    for path in sorted(pub_dir.rglob("*")):
        if any(part in IGNORE_DIRS for part in path.parts) or path.name == ".DS_Store" or is_secret(path):
            continue
        if path.is_file():
            rel = path.relative_to(pub_dir)
            folder = str(rel.parent) if str(rel.parent) != "." else "/"
            buckets.setdefault(folder, []).append("/" + rel.as_posix())
    if not buckets:
        return "(empty)"
    lines = []
    for folder, files in sorted(buckets.items()):
        sample = ", ".join(f"`{f}`" for f in files[:6])
        extra = f" (+{len(files) - 6} more)" if len(files) > 6 else ""
        lines.append(f"- **`public/{folder.lstrip('/')}`** ({len(files)} files): {sample}{extra}")
    return "\n".join(lines)


def get_dirty_files(git_root: Path) -> list[Path]:
    res = subprocess.run(
        ["git", "status", "--porcelain"],
        cwd=git_root,
        capture_output=True,
        text=True,
        timeout=10,
    )
    dirty: list[Path] = []
    if res.returncode != 0:
        return dirty
    for line in res.stdout.splitlines():
        if len(line) < 4:
            continue
        rel_str = line[3:].strip().split(" -> ")[-1].strip('"')
        p = (git_root / rel_str).resolve()
        if (
            p.is_file()
            and not is_secret(p)
            and p.suffix.lower() in CODE_EXTS
            and p.name != "handoff.py"
            and not any(part in IGNORE_DIRS for part in p.parts)
        ):
            dirty.append(p)
    return dirty


def format_file_block(path: Path, git_root: Path, force: bool = False) -> str:
    try:
        rel = path.relative_to(git_root)
    except ValueError:
        rel = path
    if not path.exists() or is_secret(path):
        return ""
    size = path.stat().st_size
    if size > MAX_FILE_BYTES and not force:
        return (
            f"### `{rel}`\n"
            f"*(Skipped auto-dump: {size:,} bytes. Run `python3 scripts/handoff.py {rel}` when editing this file.)*\n"
        )
    ext = path.suffix.lstrip(".") or "txt"
    content = path.read_text(encoding="utf-8", errors="replace")
    return f"### `{rel}`\n```{ext}\n{content}\n```\n"


def copy_to_clipboard(text: str) -> bool:
    try:
        subprocess.run(["pbcopy"], input=text, text=True, check=True, timeout=5)
        return True
    except Exception:
        return False


def main() -> None:
    args = sys.argv[1:]
    run_tsc = "--check" in args
    extra_args = [a for a in args if a != "--check"]

    git_root = get_git_root()
    branch = run_cmd(["git", "branch", "--show-current"], git_root)
    status = run_cmd(["git", "status", "--short"], git_root)
    recent_commits = run_cmd(["git", "log", "-n", "25", "--oneline"], git_root)
    diff_stat = run_cmd(["git", "diff", "--stat"], git_root)

    tsc_report = "(skipped — pass `--check` to run `npx tsc --noEmit`)"
    if run_tsc:
        tsc_report = run_cmd(["npx", "tsc", "--noEmit"], APP_DIR)

    ledger_text = (
        LEDGER_FILE.read_text(encoding="utf-8", errors="replace").strip()
        if LEDGER_FILE.exists()
        else "(No PROJECT_LEDGER.md found)"
    )

    target_paths: list[tuple[Path, bool]] = []
    seen: set[Path] = set()

    def add_target(p: Path, force: bool = False) -> None:
        resolved = p.resolve()
        if resolved.is_file() and not is_secret(resolved) and resolved not in seen:
            target_paths.append((resolved, force))
            seen.add(resolved)

    for rel in CORE_FILES:
        add_target(APP_DIR / rel, force=False)

    for found in sorted((APP_DIR / "src").rglob("StudioWorkspace.tsx")):
        add_target(found, force=False)

    for dirty in get_dirty_files(git_root):
        add_target(dirty, force=False)

    for arg in extra_args:
        for base in (APP_DIR, git_root):
            candidate = (base / arg).resolve()
            if candidate.is_file():
                add_target(candidate, force=True)
                break

    sections = [
        "# SPARK SYMBOL STUDIO — LIVE REPO SNAPSHOT",
        f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} (UK) | Git Root: `{git_root}` | App Root: `{APP_DIR}`",
        "",
        "## 1. 3-Week Milestone & Architectural Ledger (`PROJECT_LEDGER.md`)",
        ledger_text,
        "",
        "## 2. Live Git State & 25-Commit Trajectory",
        f"- **Active Branch:** `{branch}`",
        f"- **TypeScript Check:** {tsc_report}",
        "",
        "### Working Tree (`git status --short`)",
        "```text",
        status,
        "```",
        "",
        "### Uncommitted Diff Summary (`git diff --stat`)",
        "```text",
        diff_stat,
        "```",
        "",
        "### Recent 25 Commits",
        "```text",
        recent_commits,
        "```",
        "",
        "## 3. Repo & App Structure",
        f"### Repo Root (`{git_root.name}/`)",
        list_top_level(git_root),
        "",
        "### App Root (`app/`)",
        list_top_level(APP_DIR),
        "",
        "### Verified Public Assets (`app/public/` — NEVER invent paths outside this list)",
        build_public_summary(),
        "",
        "### Complete `app/src/` File Tree",
        build_src_tree(),
        "",
        "## 4. Live Source Code (Core + Modified + Requested Files)",
    ]

    for path, forced in target_paths:
        block = format_file_block(path, git_root, force=forced)
        if block:
            sections.append(block)

    output_text = "\n".join(sections)
    OUT_FILE.write_text(output_text, encoding="utf-8")

    size_kb = OUT_FILE.stat().st_size / 1024
    est_tokens = len(output_text) // 4
    copied = copy_to_clipboard(BOOT_PROMPT)

    print(f"OK: Generated {OUT_FILE}")
    print(f"Stats: {size_kb:.1f} KB (~{est_tokens:,} tokens) | {len(target_paths)} files included | Branch: {branch}")
    if status != "(clean / none)":
        print("REMINDER: You have uncommitted local changes — consider a quick `git add -A && git commit` checkpoint before major edits.")
    if copied:
        print("CLIPBOARD READY: Drag SPARK_HANDOFF.md from Desktop into your new Gemini chat, press Cmd+V, and hit Enter.")
    else:
        print("Boot prompt:\n" + BOOT_PROMPT)


if __name__ == "__main__":
    main()
