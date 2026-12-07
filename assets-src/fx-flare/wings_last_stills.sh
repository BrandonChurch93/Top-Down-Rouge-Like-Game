#!/bin/bash
# The still jobs of the sheet of the wing sweep's light lasting toward the wing's spread (wings_last_sheet.py; the lead's order of Dec 7, 2026, 2:32 AM MT),
# two at once, never beside a tsc or a packer. NOTHING OF THE GAME: the wings' boxes are laid by the dev page (dev.ts, wingsLast).
#   rides: g  the gallop (the page's rider steers at the crowd from tick 900 and is not halted), the light laid at tick 910
#          s  standing (halted at tick 950), the light laid at tick 960
#   ways:  built (the game's own painter and the scene's kept steps), fade, second (the two offers, painted by the page), none (the twin: nothing laid)
#   words: on, red (flashing reduced)
# The wing's beat (its steps, where the spread begins and where it ends) is read by name from the knight painter's own rig file at his handed-in head
# (src/world/rider/rig.json at 5f26f224, key `wing`, read by the hosting's file reader; a copy is handed in as $1) and from src/data: no number of it is typed here.
# Each still is cut, lossless and unscaled, to a piece about the knight's place of the state (for the disk alone; wings_last_beat.py); the cut is written into the facts.
# Run from the clone's root: [WL_FLOOR=d] bash assets-src/fx-flare/wings_last_stills.sh <the rig's copy> ; then the sheet's script.
cd "$(dirname "$0")/../.." || exit 1
RIG=${1:?a copy of the rig file of the knight painter}
LOGS=${WL_LOGS:-/tmp/wl-logs}; mkdir -p "$LOGS"
# the floor: p the palest paving (level 1.5, folders wl_...), d the darkest floor (level 1.1, folders wld_...)
if [ "${WL_FLOOR:-p}" = d ]; then LEVEL=1.1; PRE=wld; else LEVEL=1.5; PRE=wl; fi
read -r BEAT SPREAD CLOSE < <(python3 assets-src/fx-flare/wings_last_beat.py "$RIG")
echo "the beat of the wing: $BEAT steps, spread from $SPREAD, closing from $CLOSE"
one() {
  local R=$1 W=$2 F=$3 AT HALT="" FF="" WF="" OUT AGES MORE
  if [ "$R" = g ]; then AT=910; else AT=960; HALT="--halt 950"; fi
  [ "$F" = red ] && FF="--flashing reduced"
  [ "$W" != none ] && WF="--wingslast $W,$AT,$SPREAD,$CLOSE"
  # the ages shown: every step to two past the scene's kept steps, the steps about the spread's first, some of the spread, its last, the first of the closing, the beat's last
  AGES="0 1 2 3 4 5 6 7 8 $((SPREAD-1)) $SPREAD $((SPREAD+1)) $((SPREAD+5)) $((SPREAD+10)) $((SPREAD+15)) $((CLOSE-2)) $((CLOSE-1)) $CLOSE $((BEAT-1))"
  MORE=$(for A in $AGES; do echo -n "$((AT+A)),"; done); MORE=${MORE%,}
  OUT=out/work/${PRE}_${R}_${W}_$F
  rm -rf "$OUT"
  # shellcheck disable=SC2086
  node src/world/effects/dev/still.mjs --windows wide --level "$LEVEL" --zoom 0.75 --starter knight_lance --meet 900 $HALT --tick $((AT-1)) --more "$MORE" $WF $FF --packed public/assets --out "$OUT" > "$LOGS/${PRE}_${R}_${W}_$F.log" 2>&1
  echo "$R $W $F exit $? $(TZ=America/Boise date +%T)"
  rm -rf "$OUT/assets" "$OUT/.vite"
  CUT=1 python3 assets-src/fx-flare/wings_last_beat.py "$OUT" "$AT"
}
if [ -n "$WL_ONE" ]; then one $WL_ONE; exit; fi
for R in g s; do for F in on red; do
  one "$R" built "$F" & one "$R" none "$F" & wait
  one "$R" fade "$F" & one "$R" second "$F" & wait
done; done
echo ALL DONE
