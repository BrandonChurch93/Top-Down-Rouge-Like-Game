#!/usr/bin/env bash
# The lance's point of the knight: the packs as the page sees them, the game's pictures of every key he rides on
# both sides in the wide window and of one key of the gallop and one of the halt in the other three, then the
# measure and its sheet (assets-src/rider/lance-measure.py). The pictures lie under out/ and are never committed.
#   bash assets-src/rider/lance-measure.sh [<step>]
set -euo pipefail
cd "$(dirname "$0")/../.."
STEP="${1:-2}"
mkdir -p out/work/rider
npm run art -- --out out/work/rider/assets > out/work/rider/rim-pack.log 2>&1
node src/world/rider/dev/proof.mjs --lance "$STEP"
for w in ipad phoneUpright phoneSideways; do node src/world/rider/dev/proof.mjs --lance "$STEP" --few --window "$w"; done
python3 assets-src/rider/lance-measure.py
