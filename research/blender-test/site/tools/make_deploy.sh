#!/usr/bin/env bash
# Copy only what the browser needs into ../../bt-deploy (the folder that is hosted).
set -euo pipefail
cd "$(dirname "$0")/.."
D=../../bt-deploy
rm -rf "$D"; mkdir -p "$D"
cp -r index.html src vendor assets "$D"/
find "$D" -name "*.py" -o -name "__pycache__" | xargs rm -rf
du -sh "$D"
