#!/bin/sh
# THE ONE METHOD OF MEASURING FLASHES, a whole ride at one window (the lead's fx99 of Dec 11, 2026): the terms and the picks are those of
# assets-src/fx-flare/flash_guide.py, and no number of the measure is typed here: the block and the stretch are read from the tool.
#   sh assets-src/fx-flare/flash_guide_ride.sh <wide|ipad|phoneUpright|phoneSideways> <the stored ride> [<out, default out/work/guide>] [<words, default on,reduced,off>] [<by>]
# <by>: the ONE event of the rules the stretch is chosen by, by the rules' own name for it (riderHit: the stretch where the knight is hit most);
# left out, every event (the stretch is then the end of the boss fight on the stored rides measured). It stops where the ride reported none.
# One job after another, never two at once; it stops at the first that fails. It writes, under <out>:
#   busiest-<window>.json                      the stretch chosen by the ride (the steps in a row with the most events of the rules)
#   guide-<word>-<window>.f32 and .json        the drawn pictures of the stretch brought to blocks, at each word of the player's Flashing
#   guide-control/                             three drawn pictures of `on` as PNG, and control-on-<window>.json: the page's reading against the tool's
#   record-<window>.json                       the measure (never written over: remove it yourself to measure anew)
# No file the game loads is touched; nothing is committed by it.
set -e
W=$1; RIDE=$2; OUT=${3:-out/work/guide}; WORDS=${4:-on,reduced,off}; BY=${5:-}
[ -n "$W" ] && [ -f "$RIDE" ] || { echo "flash guide ride: a window and a stored ride are wanted"; exit 2; }
cd "$(dirname "$0")/../.."
TOOL=assets-src/fx-flare/flash_guide.py
FREE=$(df -m . | tail -1 | awk '{print $4}')
[ "$FREE" -ge 1200 ] || { echo "flash guide ride: $FREE MB free, under 1,200: no still job is started"; exit 3; }
python3 $TOOL selftest
BLOCK=$(python3 $TOOL terms --term BLOCK_CSS); SPAN=$(python3 $TOOL terms --term STRETCH_STEPS); EVERY=$(python3 $TOOL terms --term CONTROL_EVERY)
STILL="node src/world/effects/dev/still.mjs --windows $W --packed public/assets --out $OUT --replay $RIDE"
if [ -n "$BY" ]; then $STILL --busiest "$SPAN" --busiestby "$BY"; else $STILL --busiest "$SPAN"; fi
FIRST=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['first'])" "$OUT/busiest-$W.json")
for WORD in $(echo "$WORDS" | tr ',' ' '); do
  if [ "$WORD" = on ]; then $STILL --guide "$FIRST:$SPAN" --guideblock "$BLOCK" --guidecontrol "$EVERY"
  else $STILL --guide "$FIRST:$SPAN" --guideblock "$BLOCK" --flashing "$WORD"; fi
done
case ",$WORDS," in *,on,*) python3 $TOOL control --folder "$OUT" --window "$W" --word on;; esac
python3 $TOOL measure --folder "$OUT" --window "$W" --words "$WORDS" --head "$(GIT_NO_LAZY_FETCH=1 git rev-parse HEAD)" --record "$OUT/record-$W.json"
rm -rf assets-src/fx-flare/__pycache__
echo "flash guide ride: $W: ALL DONE"
