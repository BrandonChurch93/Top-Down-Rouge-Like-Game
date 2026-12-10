#!/bin/bash
# THE CENSER'S CURLS, "A WREATH THAT TURNS AND NOT SMOKE THAT DRIFTS": THE STILLS OF THE SHEET (assets-src/fx-censer/drift_sheet.py), the lead's order of
# Dec 8, 2026, 2:32 PM MT: "ONE sheet first, nothing built: the game as it is beside two or three offers in which the curls differ (in size, in strength, in
# where they stand on the ring, or by a slow drift), each shown as a few pictures a third of a second apart on the darkest floor and the palest paving, the
# computer and the upright phone at true size".
#
#   bash assets-src/fx-censer/drift_stills.sh <a copy of the pack made by drift_pack.py> [d|p] [wide|phoneUpright]     (no case: all four, ONE RIDE AT A TIME)
#
# A case is TWO RIDES of the dev page's rider carrying the Censer alone (--starter censer, the page's seed), the same ride twice (the paint changes nothing
# in the state: the sheet's script proves his place equal in every picture of the two):
#   seen: as a player sees it. At each of PICTURES ticks a third of a second apart (the rules' ticks a second read by name) the Censer's circle the SCENE
#         lists is painted by the game's own painter and by the three offers (src/world/effects/dev/drift.ts), each a CUT about the knight at its own size.
#   bare: for the measure alone, the knight's picture painted by nothing (--hiderider: he stands over the upper curls), with the eight pieces laid as the
#         game lays its one frame (offer 0, the proof of the pieces) and a twin with no ground look at all.
# The ticks of a case were found by a scan of the same ride (every 20th tick from 140 to 520, no picture kept): a run of pictures in which no body of the
# ride stands within 1.4 radii of him (MEASURED on the scans of Dec 8: the grass 240 to 320 in both windows; the paving 640 to 680 in the
# computer's window, one body at 1.36 radii at 700. The paving's first clean run, 220 to 280, has him beside the south wall, which stands over the lower half
# of the ring: thrown away on a look). Into out/work/cd_<floor>_<window>_<seen|bare>/. Never beside a tsc or a packer; the free disk is read before each ride.
set -u
cd "$(git rev-parse --show-toplevel)"
PACK=$1
PICTURES=4   # PICK: "a few pictures"
HZ=$(node -e "console.log(JSON.parse(require('fs').readFileSync('src/data/settings.json','utf8')).sim_step_hz.value)")
STEP=$((HZ / 3))
# case: floor window level first-tick
CASES="${DRIFT_CASES:-d wide 1.1 240
d phoneUpright 1.1 240
p wide 1.5 640
p phoneUpright 1.5 640}"
mkdir -p /tmp/cd
echo "$CASES" | while read -r F W LEVEL T; do
  [ -n "${2:-}" ] && [ "$2" != "$F" ] && continue
  [ -n "${3:-}" ] && [ "$3" != "$W" ] && continue
  MORE=$(seq -s, "$T" "$STEP" $((T + STEP * (PICTURES - 1))))
  for RIDE in seen bare; do
    FREE=$(df -m . | awk 'NR==2 {print $4}')
    if [ "$FREE" -lt 1750 ]; then echo "$F $W $RIDE: under 1,750 MB free ($FREE): not run"; exit 3; fi
    O=out/work/cd_${F}_${W}_${RIDE}; rm -rf "$O"
    if [ "$RIDE" = "seen" ]; then EXTRA=""; OFFERS="1,2,3"; else EXTRA="--hiderider"; OFFERS="0,1,2,3"; fi
    node src/world/effects/dev/still.mjs --windows "$W" --level "$LEVEL" --zoom 0.75 --starter censer $EXTRA --tick $((T - 1)) --more "$MORE" \
      --censerdrift "$OFFERS" --censerdriftfacts "$PACK/censer-drift.json" --packed "$PACK" --out "$O" > "/tmp/cd/still_${F}_${W}_${RIDE}.log" 2>&1
    X=$?
    rm -rf "$O/assets" "$O/.vite"; rm -f "$O"/level-*-t$((T - 1))-*.png
    [ "$RIDE" = "bare" ] && rm -f "$O"/level-*-painted.png   # the whole pictures of the seen ride stay: the script proves a cut equal to its own px of them
    echo "$F $W $RIDE: ticks $MORE; exit $X; $(ls "$O" | wc -l) files; free $(df -m . | awk 'NR==2 {print $4}') MB"
    if [ "$X" -ne 0 ]; then exit "$X"; fi
  done
done
