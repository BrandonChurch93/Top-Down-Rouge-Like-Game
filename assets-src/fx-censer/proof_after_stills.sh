#!/bin/bash
# O1036, THE PROOF AFTER (kit/addenda/022 rule 7 and 049 rule 7; the lead's order of Dec 8, 2026, 11:17 AM MT): the stills and the films of the
# BUILT GAME, the scene showing the Censer's smoke at its own setting by a layer of its own and the pack holding the paler curl.
#
#   bash assets-src/fx-censer/proof_after_stills.sh <pack folder> stills|films [p|d] [wide|phoneUpright]     (no case: all four, ONE RIDE AT A TIME)
#
# THE RIDES are those of the sheet before the build (outside_mark_stills.sh): the dev page's rider carrying the Censer alone (--starter censer
# --meet 200, the page's seed) on the palest paving (level 1.5) and the darkest floor (level 1.1), in the computer's and the upright phone's own
# fields. NOTHING is laid by the page's hand but ONE STAND-IN MARK (a copy of the boss's round mark out of
# assets-src/fx-bell/weapons-palettes-mark-scan.json, in a copy of the state: dev.ts, marksStand; it hurts nobody): the strength of the smoke is
# the scene's own, read back from the drawn tree (dev.ts, smokeShown) and said in the facts.
#   stills: at the case's tick (the scene lists a gem inside the Censer's circle there) the mark half way through its tell; beside the game's own
#           still its twins for the measure alone (--groundas 0,own: no ground look at all; the scene's own once more without the mark and with
#           the hold inside a mark off). Into out/work/pa_<floor>_<window>/.
#   films:  FILM_S seconds from tick FILM_FROM at the rules' ticks a second, the mark laid on the first tick at share FILM_SHARE of its tell so
#           that it goes through its half and ends inside the film. Into out/work/pa_film_<floor>_<window>/film-<window>.mp4 (never committed).
# Never beside a tsc or a packer; the free disk is read before each ride and the ride's copy of the pack removed after it.
set -u
cd "$(git rev-parse --show-toplevel)"
PACK=$1; WHAT=$2
FILM_FROM=400   # PICK: twenty ticks before a beat of the Censer (it beats every 60 ticks from 0), the rider among the bodies since tick 200
FILM_TICKS=240  # PICK: four seconds at the rules' ticks a second (read below), "a few seconds"
FILM_SHARE=0.1  # PICK: the share of its tell the stand-in mark is laid at on the film's first tick (it ends about two seconds in)
HZ=$(node -e "console.log(JSON.parse(require('fs').readFileSync('src/data/settings.json','utf8')).sim_step_hz.value)")
# case: floor window level tick dxL dyL   (the mark's middle from him, in L: as on the sheet before the build)
CASES="p wide 1.5 421 2.05 -2.05
p phoneUpright 1.5 421 0 -2.9
d wide 1.1 484 -2.9 0
d phoneUpright 1.1 421 0 2.9"
echo "$CASES" | while read -r F W LEVEL T DX DY; do
  [ -n "${3:-}" ] && [ "$3" != "$F" ] && continue
  [ -n "${4:-}" ] && [ "$4" != "$W" ] && continue
  FREE=$(df -m . | awk 'NR==2 {print $4}')
  if [ "$FREE" -lt 1750 ]; then echo "$F $W: under 1,750 MB free ($FREE): not run"; exit 3; fi
  if [ "$WHAT" = "stills" ]; then
    O=out/work/pa_${F}_${W}; rm -rf "$O"
    node src/world/effects/dev/still.mjs --windows "$W" --level "$LEVEL" --zoom 0.75 --starter censer --meet 200 --tick $((T - 1)) --more "$T" \
      --marksat "$T" --marksstand "circle,$DX,$DY,0.5" --marksfrom assets-src/fx-bell/weapons-palettes-mark-scan.json \
      --groundas "0,own" --packed "$PACK" --out "$O" > "/tmp/pa/still_${F}_${W}.log" 2>&1
    X=$?
    rm -f "$O"/level-*-t$((T - 1))-*.png "$O"/level-*-ground0-nodim.png
  else
    O=out/work/pa_film_${F}_${W}; rm -rf "$O"
    node src/world/effects/dev/still.mjs --windows "$W" --level "$LEVEL" --zoom 0.75 --starter censer --meet 200 --film "$FILM_FROM:none:$FILM_TICKS" --filmto 1 \
      --marksat "$FILM_FROM" --marksstand "circle,$DX,$DY,$FILM_SHARE" --marksfrom assets-src/fx-bell/weapons-palettes-mark-scan.json \
      --packed "$PACK" --out "$O" > "/tmp/pa/film_${F}_${W}.log" 2>&1
    X=$?
  fi
  rm -rf "$O/assets" "$O/.vite"
  echo "$F $W $WHAT: exit $X; $(ls "$O" | wc -l) files; free $(df -m . | awk 'NR==2 {print $4}') MB (ticks a second $HZ)"
  if [ "$X" -ne 0 ]; then exit "$X"; fi
done
