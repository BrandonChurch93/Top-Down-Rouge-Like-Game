#!/usr/bin/env bash
# Copy the test into the game repo at research/blender-test/ (no frames/passes, no node_modules, no clips).
set -euo pipefail
B=/home/user/workspace/blender-test; R=/home/user/workspace/game/research/blender-test
rm -rf "$R"; mkdir -p "$R"
mkdir -p "$R/pipeline" && cp -r "$B/work/bt" "$B/work/tools" "$B/kit/CONTRACT.md" "$B/kit/refs" "$R/pipeline/"
rm -rf "$R/pipeline/out" "$R/pipeline/bt/__pycache__" "$R/pipeline/tools/__pycache__"
mkdir -p "$R/site" && cp -r "$B/site/index.html" "$B/site/src" "$B/site/vendor" "$B/site/assets" "$B/site/tools" "$R/site/"
find "$R" -name "__pycache__" -prune -exec rm -rf {} +
cp "$B/tools/"*.py "$B/tools/"*.sh "$R/pipeline/tools/" 2>/dev/null || true
mkdir -p "$R/tripo" && cp "$B/tripo/"* "$R/tripo/"
mkdir -p "$R/results" && cp "$B/final/"*.png "$R/results/" 2>/dev/null || true
mkdir -p "$R/reviews" && cp "$B/review_gait/"*.md "$B/review_look/"*.md "$R/reviews/" 2>/dev/null || true
mkdir -p "$R/blend" && cp "$B/blend/"*.blend "$R/blend/"
printf "frames/\nsite/out/\n__pycache__/\n" > "$R/.gitignore"
mkdir -p "$R/working-inputs" && cp "$B/inputs/"*Contact* "$R/working-inputs/"
cp "$B/README.md" "$R/README.md"
du -sh "$R"; find "$R" -size +50M
