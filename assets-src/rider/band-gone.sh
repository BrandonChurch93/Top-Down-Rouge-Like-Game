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
#   bash assets-src/rider/band-gone.sh more <tag>     the look in the iPad and on the sideways phone, and in the wide
#                                                     window with Flashing on, reduced and off and with Reduce Motion
#   python3 assets-src/rider/band-gone.py more <tag> "<words of the tree>"      the sheet of those
#   bash assets-src/rider/band-gone.sh game <tag> <t1,t2,...>      the same rise with further ticks after it (the flecks' strip)
#   python3 assets-src/rider/band-gone.py strip <tag> <tag as it was, or -> <ticks> <the worst tick> "<words of the tree>" "<what the test measured>"
#                                                     THE FLECKS OVER HIM (RIDER 23): one strip of ticks, the worst in it
#   python3 assets-src/rider/band-gone.py "<words of the tree>" "<words of the union>" <tick beside the elite> <tick of the game's cut>
# <tag>: r22 on RIDER 22, r23 on RIDER 23 (the windows, the settings and the strip). THE STILLS OF RIDER 21 (tag r21) are those of the sheet of offers, made on ab48ee51 by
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
    node src/world/rider/dev/proof.mjs --replay replays/la1-1-all-seed-0.json --revive 600 --limit 16000 --prompt 0 $w ${3:+--more $3} --base "$BASE" --tag $TAG
  done ;;
more)
  # THE OTHER WINDOWS AND THE SETTINGS (band-gone.py more): the iPad and the sideways phone; and in the wide window
  # Flashing on, reduced and off and Reduce Motion, each at the breath's least and at its most. `bare` is the look
  # with no fleck: where a setting lays no fleck, the look and `bare` are one picture.
  ACROSS=$(python3 assets-src/rider/edge-offers.py across)
  TICKS=$(python3 assets-src/rider/band-gone.py breath)
  GOLD="none=auraGlaze:0,auraHigh:0,ringSlots:0,fleckCount:0;look=ring:1,across:$ACROSS;edge=ring:0,fleckCount:0;bare=ring:1,across:$ACROSS,fleckCount:0"
  P="node src/world/rider/dev/proof.mjs --replay replays/la1-1-none-seed-0.json --floor 2"
  for k in ipad phoneSideways; do
    $P --window $k
    place=$(python3 assets-src/rider/moment-proof.py floor-pick 2 x $k | sed -n 's/^--place "\(.*\)"$/\1/p')
    $P --window $k --place "$place" --after "$TICKS" --base "$BASE" --tag $TAG --gold "$GOLD"
  done
  $P
  place=$(python3 assets-src/rider/moment-proof.py floor-pick 2 x | sed -n 's/^--place "\(.*\)"$/\1/p')
  $P --place "$place" --after "$TICKS" --base "$BASE" --tag $TAG-on --gold "$GOLD"
  $P --place "$place" --after "$TICKS" --base "$BASE" --tag $TAG-reduced --gold "$GOLD" --flashing reduced
  $P --place "$place" --after "$TICKS" --base "$BASE" --tag $TAG-off --gold "$GOLD" --flashing off
  $P --place "$place" --after "$TICKS" --base "$BASE" --tag $TAG-calm --gold "$GOLD" --reduce on ;;
*) echo "floor, game or more"; exit 1 ;;
esac
