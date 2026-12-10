#!/bin/bash
# The still jobs of THE WING'S FILM OF THREE PANES (wing_three_film.py; the lead's ruling of Dec 8, 2026, 1:16 PM MT: "a few seconds of film before
# anything is built, gallop and standing, both floors, and nothing built until I have seen it move. ONE PANE MORE IN IT, by paint alone on the dev page:
# the offer with its feathers grown out to the blows own reach ... So three stand beside each other: as built, the offer no longer than the horse, the
# offer at the reach.").
# NOTHING BUILT. WHAT IS OF THE GAME and what is not: the scene lists the sweep's light and, in the job `built`, the GAME'S OWN PAINTER lays it; the
# knight's wing is his painter's own, from the game's pack (public/assets). The jobs `offer` and `reach` are the dev page's alone
# (src/world/effects/dev/wings.ts, wingRooted and WING_AT_REACH; still.mjs --wingsrooted [reach]), on the very item the SCENE lists. The dev page tells
# the scene one sweep alone (dev.ts, flashHere `holy`: the rules' two boxes and the line's event of that tick), since no ride of the page reaches the Holy
# line, and hands the rider's painter the stage and the sweep's tick (dev.ts, wingBeat). The state is not touched.
#   a ride: a floor (d the darkest floor, level 1.1; p the palest paving, level 1.5) and a gait (g at the gallop, s standing: halted HALT_BEFORE ticks
#           before the sweep); the computer; riding right.
#   its four jobs: built, offer, reach, and wing (the twin: the wing alone, the light's look painted by nothing, still.mjs --hide).
# Two jobs at once, never beside a tsc or a packer; every job's stills are cut, lossless and unscaled, to the film's pane as it ends (the disk).
#   [W3_JOBS="reach"] [W3_AT_ONCE=1] bash assets-src/fx-flare/wing_three_stills.sh [d|p] [g|s]      (none named: the two floors, the two gaits, in turn;
#   W3_JOBS: those jobs alone; W3_AT_ONCE: so many jobs at once, 2 unless said: 1 where the disk is short, an uncut job being some 300 MB until it is cut)
# EVERY STILL IS DRAWN AT ITS TICK'S END (still.mjs --endshare), as wing_light_film_stills.sh says why.
# PICKS of this script: the tick of the sweep (wing_rooted_stills.sh's own R_AT, where the page's rider rides to the right), the ticks he is halted
# before it, the pictures before the sweep and after the beat's last. The beat is read by name (wings_last_beat.py); the stage is the rig's own.
cd "$(dirname "$0")/../.." || exit 1
LOGS=${W3_LOGS:-/tmp/w3/logs}; mkdir -p "$LOGS"
RIG=src/world/rider/rig.json
read -r BEAT SPREAD CLOSE < <(python3 assets-src/fx-flare/wings_last_beat.py "$RIG")
STAGE=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['wing']['fromStage'])" "$RIG")
AT=${W3_AT:-524}; HALT_BEFORE=10; LEAD=5; TAIL=6
MORE=$(seq -s, $((AT-LEAD)) $((AT+BEAT+TAIL-1)))
echo "the beat of the wing: $BEAT steps, spread from $SPREAD, closing from $CLOSE; the stage $STAGE; the sweep at $AT; ticks $((AT-LEAD)) to $((AT+BEAT+TAIL-1))"
one() {
  local NAME=$1 LEVEL=$2 GAIT=$3; shift 3
  local OUT=out/work/$NAME HALT=""
  [ "$GAIT" = s ] && HALT="--halt $((AT-HALT_BEFORE))"
  rm -rf "$OUT"
  # shellcheck disable=SC2086
  node src/world/effects/dev/still.mjs --windows wide --level "$LEVEL" --zoom 0.75 --starter knight_lance $HALT --tick $((AT-LEAD-1)) --more "$MORE" --endshare "$@" --packed public/assets --out "$OUT" > "$LOGS/$NAME.log" 2>&1
  echo "$NAME exit $? $(TZ=America/Boise date +%T)"
  rm -rf "$OUT/assets" "$OUT/.vite"
  python3 assets-src/fx-flare/wing_light_film.py cut "$OUT"
}
for F in ${1:-d p}; do
  LEVEL=1.1; [ "$F" = p ] && LEVEL=1.5
  for G in ${2:-g s}; do
    N="w3_${F}_${G}"; K=0
    for J in ${W3_JOBS:-built offer reach wing}; do
      case "$J" in built) MOREARGS="";; offer) MOREARGS="--wingsrooted";; reach) MOREARGS="--wingsrooted reach";; wing) MOREARGS="--hide mutation_holy";; *) echo "no such job: $J"; exit 1;; esac
      # shellcheck disable=SC2086
      one "${N}_$J" "$LEVEL" "$G" --pulse "$AT" --flash holy --wingbeat "$STAGE,$AT" $MOREARGS &
      K=$((K+1)); if [ $((K % ${W3_AT_ONCE:-2})) = 0 ]; then wait; else sleep 8; fi
    done
    wait
  done
done
echo "$AT $BEAT $SPREAD $CLOSE $STAGE $HALT_BEFORE $LEAD $TAIL" > "$LOGS/beat.txt"
echo ALL DONE
