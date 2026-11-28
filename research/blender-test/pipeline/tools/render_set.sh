#!/usr/bin/env bash
# bash tools/render_set.sh <set name> [preview.py args...]   -> ../frames/<set>/ rendered and inked
set -euo pipefail
cd "$(dirname "$0")/.."
S="$1"; shift
rm -rf "../frames/$S"
T0=$(date +%s)
bash tools/bl.sh tools/preview.py -- --horse real --knight real --out "../frames/$S" "$@" 2>&1 | grep -E "RENDERED|Error|Traceback" || true
python3 tools/post.py "../frames/$S" --jobs 2 | tail -1
echo "SET $S done in $(( $(date +%s) - T0 )) s"
