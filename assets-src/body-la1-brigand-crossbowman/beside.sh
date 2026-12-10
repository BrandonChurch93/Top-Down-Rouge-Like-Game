#!/bin/bash
# THE TWO BODIES DRAWN BY THE GAME BESIDE A BOAR RAIDER, ON THE PALEST AND THE DARKEST FLOOR THEY STAND ON, IN THE
# FOUR WINDOWS (the lead's order of Dec 5, 2026, 2:05 AM MT). Run alone from the repo's root, after `npm run art`,
# on a tree that holds both bodies' lines of src/world/bodies/index.ts:
#   PHASE=rides  bash assets-src/body-la1-brigand-crossbowman/beside.sh    my own rides (beside-ride.mjs), each made twice
#   PHASE=floors bash ...                                                   the floor alone, by the game's own page, the interface off
#   python3 assets-src/body-la1-brigand-crossbowman/beside-sheet.py pick   the palest and the darkest moment of each (picks.json)
#   PHASE=stills bash ...                                                   those moments by the game's own page, the interface on
#   python3 assets-src/body-la1-brigand-crossbowman/beside-sheet.py sheet "<short name of the main>" "<words of the tree>"
# The Crossbowman is ridden in the level the roster first sends him in (game-plan/ENEMIES-rosters.md, Land 1: 4.
# `First met: Level 2`), the Herald in his (6. `First met: Level 4`). The Crossbowman's ride is made with the rules'
# test switch keptAlive (beside-ride.mjs, --kept): a standing knight falls in LA1.2 before the first Crossbowman comes.
set -e
OUT=out/work/bodies-q4/beside
mkdir -p $OUT
view() { npm run view -- --replay $1 --tick $2 --window $3 ${5:+--interface off} --out $OUT/$4 | grep -E "still|PASS|FAIL"; }
for w in ${WINDOWS:-wide ipad phoneUpright phoneSideways}; do
  for pair in crossbowman:LA1.2:--kept herald:LA1.4:; do
    b=${pair%%:*}; rest=${pair#*:}; lv=${rest%%:*}; kept=${rest#*:}
    if [ "$PHASE" = rides ]; then node assets-src/body-la1-brigand-crossbowman/beside-ride.mjs --level $lv --window $w --limit ${LIMIT:-16000} $kept --out $OUT/$b-$w.json; fi
    if [ "$PHASE" = floors ]; then
      s=$(node -p "require('./$OUT/$b-$w.facts.json').floor.step")
      view $OUT/$b-$w.json $s $w floor-$b-$w off
    fi
    if [ "$PHASE" = stills ]; then
      for f in palest darkest; do
        s=$(node -p "require('./$OUT/picks.json')['$w']['$b']['$f'].step")
        view $OUT/$b-$w.json $s $w $f-$b-$w
      done
    fi
  done
done
