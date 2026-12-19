#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$ROOT/module.json")"
OUT="$ROOT/inogda-landing-v${VERSION}.zip"
rm -f "$OUT"
cd "$ROOT"
python3 - "$OUT" "$VERSION" <<'PY'
import sys, zipfile, pathlib
out, version = sys.argv[1], sys.argv[2]
root = pathlib.Path(".")
skip_dirs = {".git", "tools"}
skip_files = {".gitignore", pathlib.Path(out).name}
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        if any(part in skip_dirs for part in path.parts):
            continue
        if path.name in skip_files or path.suffix == ".zip":
            continue
        zf.write(path, path.as_posix())
print(f"Built {out} ({version})")
PY
