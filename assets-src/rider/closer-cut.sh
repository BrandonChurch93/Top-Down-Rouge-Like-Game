#!/bin/bash
# THE KNIGHT AT THE CLOSER VIEW, TODAY BESIDE HIS KEYS CUT AT THAT SIZE (the lead's order of Dec 6, 2026, 1:25 AM MT:
# what a second cut of his keys at the iPad's closer size would cost, with one pair at 100 percent). A MEASURE AND A
# SHEET, NOTHING BUILT: no key, no part.json, no pack of the game is written. Before it: npm run art.
#   bash assets-src/rider/closer-cut.sh <zoom row>      (a row of the setting field_zoom_start_choices)
# 1. closer-cut.mjs: the megabytes by the packer's own cutter, and a scratch pack under out/work/rider/closer/assets/;
# 2. the game's own stills on the iPad at that row: the field at step 2 of MY OWN RIDE, its palest and darkest piece
#    by measure, his picture alone on each by the page's hand: once from the packs of this tree, once from the scratch;
# 3. closer-cut-sheet.py lays them side by side and proves they differ.
set -e
cd "$(dirname "$0")/../.."
zoom=${1:?the zoom row, a row of field_zoom_start_choices}
node assets-src/rider/closer-cut.mjs "$zoom"
node src/world/rider/dev/proof.mjs --floor 2 --window ipad --zoom "$zoom" --tag today --base /public/assets/
pick=$(python3 assets-src/rider/moment-proof.py floor-pick 2 "" ipad-today)
echo "$pick"
place=$(echo "$pick" | sed -n 's/^--place "\(.*\)"$/\1/p')
node src/world/rider/dev/proof.mjs --floor 2 --window ipad --zoom "$zoom" --tag today --place "$place" --sides --base /public/assets/
node src/world/rider/dev/proof.mjs --floor 2 --window ipad --zoom "$zoom" --tag closer --place "$place" --sides --base /out/work/rider/closer/assets/
python3 assets-src/rider/closer-cut-sheet.py
