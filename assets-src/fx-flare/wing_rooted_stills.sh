#!/bin/bash
# The still jobs of THE SHEET OF THE LIGHT BEGUN AT THE WING (wing_rooted_sheet.py; the lead's rulings of Dec 7, 2026, 5:29 AM MT, (b), and 9:17 AM MT).
# NOTHING BUILT: the offer is the dev page's (src/world/effects/dev/wings.ts, wingRooted; still.mjs --wingsrooted), on the very item the SCENE lists.
# WHAT IS OF THE GAME and what is not: the scene lists the sweep's light and, in the job `built`, the GAME'S OWN PAINTER lays it; the knight's wing is his
# painter's own, from the game's pack (public/assets). The dev page tells the scene one sweep alone (dev.ts, flashHere `holy`: the rules' two boxes and the
# line's event of that tick), since no ride of the page reaches the Holy line, and hands the rider's painter the stage and the sweep's tick (dev.ts,
# wingBeat). The state is not touched.
#   a ride: a floor (d the darkest floor, level 1.1; p the palest paving, level 1.5), a window (wide, phoneUpright), a way (R, L) and a gait (g at the
#           gallop, s standing: halted HALT_BEFORE ticks before the sweep).
#   its four jobs: built (the game's own light), offer (the sheet's), wing (the twin: the wing alone, the light's look painted by nothing, still.mjs
#           --hide) and none (neither: no stage told, no sweep: for the px of the wing itself).
# Two jobs at once, never beside a tsc or a packer; every job's stills are cut, lossless and unscaled, to a pane about the knight as it ends (the disk).
#   bash assets-src/fx-flare/wing_rooted_stills.sh [d|p] [wide|phoneUpright]      (none named: the two floors, the two windows, in turn)
# PICKS of this script: the two ticks of the sweep. The page's rider rides a slow round (dev.ts, inputs): at R_AT he rides to the right and at L_AT to the
# left and up the window. WHY L_AT 876 and not the round's tick straight to the left (800): on the palest paving the round's lowest point lies at the
# level's lower wall, which stood under him at 800 (MEASURED on a scan of the four rides, Dec 8: the wall's top about 80 px under his point on the
# computer); at 876 he is clear of it (wing_light_film_stills.sh, the same tick). The steps shot: STEPS (the sheet shows some and measures all).
# ONE RIDE'S OWN TICK: on the palest paving on the upright phone the knight standing from HALT_BEFORE ticks before R_AT is hit by a foe 11 ticks after
# it (MEASURED, Dec 8: the still's facts, hitAt 535), and the show of the hit lies on him for the rest of the beat; that ride's sweep is at RS_P_PHONE_AT,
# where he stands unhit through the beat (MEASURED on a scan of 460, 480, 500 and 510). The sheet says the tick beside the row.
#   WR_ONLY=<a ride's name, as p_phoneUpright_R_s>: that ride alone.
# The beat (its steps) is read by name (wings_last_beat.py); the stage is the rig's own (`wing.fromStage`). No number of the game is typed here.
cd "$(dirname "$0")/../.." || exit 1
LOGS=${WR_LOGS:-/tmp/wr/logs}; mkdir -p "$LOGS"
RIG=src/world/rider/rig.json
read -r BEAT SPREAD CLOSE < <(python3 assets-src/fx-flare/wings_last_beat.py "$RIG")
STAGE=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['wing']['fromStage'])" "$RIG")
R_AT=${WR_R_AT:-524}; L_AT=${WR_L_AT:-876}; RS_P_PHONE_AT=500; HALT_BEFORE=10
STEPS="0 4 8 $SPREAD 16 20 $CLOSE"
echo "the beat of the wing: $BEAT steps, spread from $SPREAD, closing from $CLOSE; the stage $STAGE; the sweeps at $R_AT (R) and $L_AT (L); steps $STEPS"
one() {
  local NAME=$1 LEVEL=$2 WINDOW=$3 AT=$4 GAIT=$5; shift 5
  local OUT=out/work/$NAME HALT="" MORE
  [ "$GAIT" = s ] && HALT="--halt $((AT-HALT_BEFORE))"
  MORE=$(for A in $STEPS; do echo -n "$((AT+A)),"; done); MORE=${MORE%,}
  rm -rf "$OUT"
  # shellcheck disable=SC2086
  node src/world/effects/dev/still.mjs --windows "$WINDOW" --level "$LEVEL" --zoom 0.75 --starter knight_lance $HALT --tick $((AT-1)) --more "$MORE" --endshare "$@" --packed public/assets --out "$OUT" > "$LOGS/$NAME.log" 2>&1
  echo "$NAME exit $? $(TZ=America/Boise date +%T)"
  rm -rf "$OUT/assets" "$OUT/.vite"
  python3 assets-src/fx-flare/wing_rooted_sheet.py cut "$OUT" "$AT"
}
for F in ${1:-d p}; do
  LEVEL=1.1; [ "$F" = p ] && LEVEL=1.5
  for W in ${2:-wide phoneUpright}; do
    for WAY in R L; do
      AT=$R_AT; [ "$WAY" = L ] && AT=$L_AT
      for G in g s; do
        N="wr_${F}_${W}_${WAY}_${G}"
        [ -n "$WR_ONLY" ] && [ "wr_$WR_ONLY" != "$N" ] && continue
        A=$AT; [ "${F}_${W}_${WAY}_${G}" = p_phoneUpright_R_s ] && A=$RS_P_PHONE_AT
        one "${N}_built" "$LEVEL" "$W" "$A" "$G" --pulse "$A" --flash holy --wingbeat "$STAGE,$A" & sleep 8
        one "${N}_offer" "$LEVEL" "$W" "$A" "$G" --pulse "$A" --flash holy --wingbeat "$STAGE,$A" --wingsrooted & wait
        one "${N}_wing" "$LEVEL" "$W" "$A" "$G" --pulse "$A" --flash holy --wingbeat "$STAGE,$A" --hide mutation_holy & sleep 8
        one "${N}_none" "$LEVEL" "$W" "$A" "$G" & wait
      done
    done
  done
done
echo "$R_AT $L_AT $BEAT $SPREAD $CLOSE $STAGE $HALT_BEFORE" > "$LOGS/beat.txt"
echo ALL DONE
