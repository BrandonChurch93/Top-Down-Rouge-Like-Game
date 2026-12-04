#!/bin/bash
# THE KNIGHT RISEN AT THE TOP WALL, THE INTERFACE ON (the lead's mails of Dec 4, 2026, 8:19 AM MT: `a still of it at
# the top wall ... how a ring cut by the wall looks`; 8:47 AM: `with the interface ON`; BUILD-53 point 3). The stills
# of wall-still.py, in the four windows: my own ride of a walled map by the rules (src/world/rider/dev/wall-ride.mjs),
# drawn by the game's own page (`npm run view`), once with the interface and once without, a named count of steps
# after the rise. Run alone from the repo's root, on a tree that holds the scene's item of the ring (R85), the
# contract's form (R86) and the data's `revive_aura_across_L`:
#   bash assets-src/rider/wall-still.sh [<level, default LA1.3>] [<steps after the rise, default 60>]
#   python3 assets-src/rider/wall-still.py "<words of the tree>"
set -e
LEVEL=${1:-LA1.3}
AFTER=${2:-60}
OUT=out/work/rider/wall
mkdir -p $OUT
for w in wide ipad phoneUpright phoneSideways; do
  node src/world/rider/dev/wall-ride.mjs --level $LEVEL --window $w --out $OUT/$w.json
  s=$(node -p "require('./$OUT/$w.facts.json').riseStep+$AFTER")
  npm run view -- --replay $OUT/$w.json --tick $s --window $w --out $OUT/view-$w | grep -E "still|PASS|FAIL"
  npm run view -- --replay $OUT/$w.json --tick $s --window $w --interface off --out $OUT/view-$w-off | grep -E "still|PASS|FAIL"
done
