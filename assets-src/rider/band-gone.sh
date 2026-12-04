#!/bin/bash
# THE EVEN BAND GOES FROM HIS BODY (RIDER 22; work/manager/BUILD-48.md in the lead's mail of Dec 4, 2026, 6:12 AM MT):
# THE STILLS OF THE SHEET THAT SETS RIDER 21 BESIDE RIDER 22 (band-gone.py). Nothing of the game is written: the
# proof pack goes under out/work/rider/assets (untracked) and the proof page is pointed at it. Run alone from the
# repo's root:
#   bash assets-src/rider/band-gone.sh floor <tag>    the look on the palest and the darkest floor, the wide window and
#                                                     the upright phone, by the page's hand (as edge-offers.sh floor)
#   bash assets-src/rider/band-gone.sh game <tag>     a rise by the rules, weapons firing and an elite beside him, the
#                                                     wide window and the upright phone: on a tree that holds the
#                                                     scene's item and the contract's form
#   python3 assets-src/rider/band-gone.py "<words of the tree>" "<words of the union>" <tick beside the elite> <tick of the game's cut>
# <tag>: r22 on this rev. THE STILLS OF RIDER 21 (tag r21) are those of the sheet of offers, made on ab48ee51 by
# `edge-offers.sh floor built` and `edge-offers.sh elite built` there and kept under out/work/rider/ as floor-r21,
# floor-phoneUpright-r21 and revive-r21 (no upright phone of the game's cut was taken of it).
set -e
TAG=${2:?a tag}
npm run art -- --out out/work/rider/assets > out/work/rider/rim-pack.log 2>&1
git status --short -- public src/world/sheets | grep . && { echo "a proof pack touched the tree"; exit 1; }
BASE=/out/work/rider/assets/
case "$1" in
floor)
  ACROSS=$(python3 assets-src/rider/edge-offers.py across)
  TICK=$(python3 assets-src/rider/edge-offers.py most)
  P="node src/world/rider/dev/proof.mjs --replay replays/la1-1-none-seed-0.json --floor 2"
  for k in wide phoneUpright; do
    w=""; pick=""
    if [ "$k" != wide ]; then w="--window $k"; pick="$k"; fi
    $P $w
    place=$(python3 assets-src/rider/moment-proof.py floor-pick 2 x $pick | sed -n 's/^--place "\(.*\)"$/\1/p')
    $P $w --place "$place" --after "$TICK" --base "$BASE" --tag $TAG \
      --gold "none=auraGlaze:0,auraHigh:0,ringSlots:0,fleckCount:0;look=ring:1,across:$ACROSS;edge=ring:0,fleckCount:0"
  done ;;
game)
  for k in wide phoneUpright; do
    w=""
    if [ "$k" != wide ]; then w="--window $k"; fi
    node src/world/rider/dev/proof.mjs --replay replays/la1-1-all-seed-0.json --revive 600 --limit 16000 --prompt 0 $w --base "$BASE" --tag $TAG
  done ;;
*) echo "floor or game"; exit 1 ;;
esac
