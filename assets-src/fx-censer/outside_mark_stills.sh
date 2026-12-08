#!/bin/bash
# O1036, the Censer's smoke outside a mark: THE STILLS OF THE SHEET (assets-src/fx-censer/outside_mark_sheet.py), from the built game.
#
#   bash assets-src/fx-censer/outside_mark_stills.sh [p|d] [wide|phoneUpright]      (no word: all four, ONE RIDE AT A TIME)
#
# One ride a case of the dev page's rider carrying the Censer alone (--starter censer --meet 200, seed of the page), stopped at a tick at which
# the scene lists a gem inside the Censer's circle (found by a scan of every tick 361 to 499 of the same ride, no picture kept). At that tick ONE
# stand-in mark is laid half through its tell: a copy of the boss's round mark out of assets-src/fx-bell/weapons-palettes-mark-scan.json
# (dev.ts, marksStand: it hurts nobody), its middle off him on the side away from the gems so that its painted rim crosses the smoke.
# Each still is then drawn again by the dev page's hand (still.mjs, --groundas): no ground look, the scene's cap, the stronger smoke; each of
# them without the mark and with the hold inside a mark off (dev.ts, dimShown).
# The cap is READ BY NAME from src/data/settings.json. The stronger strength is in no file of src/data on this main:
#   PICK 0.45: kit/PROGRESS.md l.1242 (Decision 270: censer_smoke_alpha_max_outside_mark stands at 0.45) and kit/addenda/022-the-censers-smoke-outside-a-mark.md.
# The floors: p the palest (level 1.5), d the darkest (level 1.1). The free disk is read before each ride and the ride's copy of the pack removed after it.
set -u
cd "$(git rev-parse --show-toplevel)"
STRONGER=0.45
CAP=$(node -e "console.log(JSON.parse(require('fs').readFileSync('src/data/settings.json','utf8')).weapon_ground_alpha_max.value)")
# case: floor window level tick dxL dyL   (the mark's middle from him, in L: about the mark's own radius and half again, away from the gems)
CASES="p wide 1.5 421 2.05 -2.05
p phoneUpright 1.5 421 0 -2.9
d wide 1.1 484 -2.9 0
d phoneUpright 1.1 421 0 2.9"
echo "$CASES" | while read -r F W LEVEL T DX DY; do
  [ -n "${1:-}" ] && [ "$1" != "$F" ] && continue
  [ -n "${2:-}" ] && [ "$2" != "$W" ] && continue
  FREE=$(df -m . | awk 'NR==2 {print $4}')
  echo "$F $W: level $LEVEL, tick $T, the mark $DX,$DY L from him; free $FREE MB"
  if [ "$FREE" -lt 1700 ]; then echo "under 1,700 MB free: not run"; exit 3; fi
  O=out/work/cz_${F}_${W}
  rm -rf "$O"
  node src/world/effects/dev/still.mjs --windows "$W" --level "$LEVEL" --zoom 0.75 --starter censer --meet 200 --tick $((T - 1)) --more "$T" \
    --marksat "$T" --marksstand "circle,$DX,$DY,0.5" --marksfrom assets-src/fx-bell/weapons-palettes-mark-scan.json \
    --groundas "0,$CAP,$STRONGER" --packed public/assets --out "$O" > "/tmp/cz_${F}_${W}.log" 2>&1
  X=$?
  rm -rf "$O/assets" "$O/.vite"; rm -f "$O"/level-*-t$((T - 1))-*.png   # the pack's copy and the tick before, which the sheet does not read
  echo "$F $W: exit $X; $(ls "$O" | wc -l) files; free $(df -m . | awk 'NR==2 {print $4}') MB"
  [ "$X" -ne 0 ] && exit "$X"
done
