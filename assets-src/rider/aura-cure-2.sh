#!/bin/bash
# THE AURA'S SECOND SHEET (the lead's orders of Dec 4, 2026, 1:26 and 1:34 AM MT): the knight with NO aura beside every
# offer, six stills a piece, and the light inside his outline through a rise by the rules. Nothing of the game is
# changed by it: every look is given to the painter by the proof page's hand (src/world/rider/index.ts, `Proof.gilt`),
# and the rim frames of (d), (e), (f) lie in a PROOF PACK under out/ alone (rim-frames.py). Run from the repo's root:
#   bash assets-src/rider/aura-cure-2.sh "<words of the tree>"
set -e
# The sheet's own picks, no number of the game. FALL: how far the light falls inward, in L. HIGH, LOW: the two
# strengths of the breath; BREATH_S its length; OUT_S the going out. The first sheet's cure is (b).
FALL=0.08
HIGH=${HIGH:-0.5}
LOW=${LOW:-0.3}
# OVER: a strength tried and left, measured beside the pick for how much of him it whitens (no still of it on the sheet)
OVER=${OVER:-0.8}
BREATH_S=1
OUT_S=0.15
AFTER=30
LOOKS="none=0,0,0,0;b=1,0.35,0.15,0.35;c=0.5,0.35,0.15,0.35;d=0,0,0,0,$HIGH;e=0.25,0,0,0,$HIGH;f=0,0,0.075,0,$HIGH;low=0,0,0,0,$LOW;over=0,0,0,0,$OVER"
python3 assets-src/rider/rim-frames.py $FALL
npm run art -- --src out/work/rider/rim-src --out out/work/rider/assets > out/work/rider/rim-pack.log 2>&1
# the committed pack and its sources are as they were
git status --short -- public assets-src/rider/part.json assets-src/mount-destrier/part.json src/world/rider/rig.json | grep . && { echo "the proof pack touched the tree"; exit 1; }
# the proof pack is the page's own default --base (/out/work/rider/assets/)
P="node src/world/rider/dev/proof.mjs --replay replays/la1-1-none-seed-0.json --floor 2"
for k in wide phoneUpright; do
  w=""; pick=""
  if [ "$k" != wide ]; then w="--window $k"; pick="$k"; fi
  $P $w
  place=$(python3 assets-src/rider/moment-proof.py floor-pick 2 x $pick | sed -n 's/^--place "\(.*\)"$/\1/p')
  $P $w --place "$place" --after $AFTER --gilt "$LOOKS"
done
# (d) through a rise by the rules, breathing and going out, and the same ticks with no aura to measure its light against
node src/world/rider/dev/proof.mjs --replay replays/la1-1-all-seed-0.json --revive 600 --limit 16000 --prompt 120 --last 9,0 --on yes --gilt "d=0,0,0,0,$HIGH,$LOW,$BREATH_S,$OUT_S;none=0,0,0,0" --tag two
python3 assets-src/rider/moment-proof.py gilt2 2 "$1" "$FALL|$2|$3"
