#!/bin/bash
# THE KNIGHT RISEN IN THE UPPER LEFT CORNER OF A WALLED MAP, THE INTERFACE ON (my own NOT DONE line since the still
# at the top wall, wall-still.sh; BUILD-53 point 3 asked the corner), AND THE KNIGHT UNDER THE REVIVE PROMPT, ANEW
# (row O907 of work/OWED.md). The stills of corner-still.py, in the four windows, each MY OWN RIDE of a walled map
# by the rules (src/world/rider/dev/wall-ride.mjs), drawn by the game's own page (`npm run view`), with the
# interface and without:
#   the corner: --steer "0,-1;-1,0", the stick held up to the top wall, then left along it, each until he stands
#     in one place through a whole second; a still under the Revive prompt on the step the ride answers it, before
#     its answer, and a still a named count of steps after the rise;
#   the open: --steer none, the stick never touched: he stands where the level begins; a still under the prompt
#     and, without the interface, a still of him standing early in the ride (his own colours, to hold the prompt's
#     still against).
# Run alone from the repo's root, after `npm run art`:
#   bash assets-src/rider/corner-still.sh [<level, default LA1.3>] [<steps after the rise, default 60>]
#   python3 assets-src/rider/corner-still.py "<short name of the main>" "<words of the tree>"
set -e
LEVEL=${1:-LA1.3}
AFTER=${2:-60}
OUT=out/work/rider/corner
mkdir -p $OUT
view() { npm run view -- --replay $1 --tick $2 --window $3 ${5:+--interface off} --out $OUT/$4 | grep -E "still|PASS|FAIL"; }
for w in ${WINDOWS:-wide ipad phoneUpright phoneSideways}; do
  node src/world/rider/dev/wall-ride.mjs --level $LEVEL --window $w --steer "0,-1;-1,0" --after $AFTER --out $OUT/$w.json
  s=$(node -p "require('./$OUT/$w.facts.json').steps")
  p=$(node -p "require('./$OUT/$w.facts.json').promptStep")
  view $OUT/$w.json $s $w view-$w
  view $OUT/$w.json $s $w view-$w-off off
  view $OUT/$w.json $p $w prompt-$w
  view $OUT/$w.json $p $w prompt-$w-off off
  node src/world/rider/dev/wall-ride.mjs --level $LEVEL --window $w --steer none --after $AFTER --out $OUT/open-$w.json
  p=$(node -p "require('./$OUT/open-$w.facts.json').promptStep")
  e=$(node -p "2*require('./$OUT/open-$w.facts.json').hz")
  view $OUT/open-$w.json $p $w open-$w
  view $OUT/open-$w.json $p $w open-$w-off off
  view $OUT/open-$w.json $e $w stand-$w-off off
done
