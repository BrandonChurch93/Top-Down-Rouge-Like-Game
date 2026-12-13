#!/bin/bash
# The still jobs of THE LIGHT OF THE WING SWEEP IN THE GAME, A WORKING LOOK (row O2121; the lead's fx171 of Dec 13, 2026, 4:30 AM MT: "THE THIRD PANE, the
# offer at the blows reach in the form of a spread wing, is THE WORKING LOOK"; "Show it on the palest paving on the sheet of your hand-in."). The sheet is
# made of them by wing_game_sheet.py.
# WHAT IS OF THE GAME and what is not: the scene lists the sweep's light and THE GAME'S OWN PAINTER lays it (src/world/effects/mutations.ts: wingsAs, wingLight,
# wingsOf); the knight's wing is his painter's own, from the game's pack (public/assets). NOT OF THE GAME: the dev page tells the scene one sweep alone (dev.ts,
# flashHere `holy`: the rules' two boxes and the line's event of that tick), since no ride of the page reaches the Holy line, and hands the rider's painter the
# stage and the sweep's tick (dev.ts, wingBeat). And in the jobs `told`: THE STAND-IN FOR THE SCENE'S WORDS (dev.ts, wingsTold; still.mjs --wingstold): the page
# hands the game's painter each box with his facing and his way and at the place of the first picture it was drawn in, as the scene's builder is to list it
# (the lead's fx174 of 6:16 AM MT, (1)); until his head stands the game itself lays the look as built (the job `built`). The state is not touched.
#   the ride: the palest paving (level 1.5), the page's own rider at the gallop; R: riding right, the sweep at R_AT; L: riding left, the sweep at L_AT
#   (wing_rooted_stills.sh's own two ticks).
#   the jobs: told (Flashing on), reduced (the same under Flashing reduced), built (the game as it lists the sweep today), twin (the wing alone: the look
#   painted by nothing, still.mjs --hide), none (no stage told and no sweep: for the px of the drawn wing itself), left (told, riding left), phone (told, the
#   upright phone).
# ONE JOB AT A TIME, and none begun unless node is 0, chrome is 0, the disk holds 2,400 MB free and /dev/shm no more than 900 MB (the prober's bounds).
# REMOVES NOTHING: every job draws into ONE folder (WG_OUT, whose copy of the pack is laid over itself by each job) and its stills and facts are then MOVED,
# whole, into the job's own folder under out/work/o2121/. A job's folder that already holds a still is not drawn again.
#   bash assets-src/fx-flare/wing_game_stills.sh <job> [<job> ...]
# EVERY STILL IS DRAWN AT ITS TICK'S END (still.mjs --endshare), as wing_light_film_stills.sh says why.
# PICKS of this script: the pictures after the sweep's tick (AFTER: the steps of the light's life, read by name below, so that the last shows it gone), the ticks of `left`
# and `phone` (the hit's step and the steps the light stands whole).
cd "$(dirname "$0")/../.." || exit 1
export GIT_NO_LAZY_FETCH=1
RUN=${WG_OUT:-out/work/m3-o2983}; KEEP=out/work/o2121; LOGS=${WG_LOGS:-/tmp/gs/o2121/logs}; mkdir -p "$LOGS" "$KEEP"
RIG=src/world/rider/rig.json
STAGE=$(python3 -B -c "import json,sys; print(json.load(open(sys.argv[1]))['wing']['fromStage'])" "$RIG")
# the light's life in steps: `w_lance_hit_s` in whole ticks at `sim_step_hz`, as index.ts counts it (sunderLifeTicks; src/sim/contract/ticks.ts), by name
LIFE=$(python3 -B -c "
import json
s = json.load(open('src/data/settings.json'))
ms = round(s['w_lance_hit_s']['value'] * 1000)
print((ms * s['sim_step_hz']['value'] + 999) // 1000)")
R_AT=524; L_AT=876; AFTER=$LIFE
echo "the stage $STAGE; the light's life $LIFE steps; the sweeps at $R_AT (R) and $L_AT (L); $AFTER pictures after the sweep's tick"
one() {
  local NAME=$1 WINDOW=$2 TICK=$3 MORE=$4; shift 4
  local DIR="$KEEP/$NAME" L="$LOGS/$NAME.log"
  if ls "$DIR"/*.png > /dev/null 2>&1; then echo "$NAME NOT BEGUN: $DIR holds stills"; return 3; fi
  local free nodes chromes shm
  free=$(df -m /home/user | awk 'NR==2{print $4}'); nodes=$(pgrep -c node); chromes=$(pgrep -c chrome); shm=$(du -sm /dev/shm | cut -f1)
  echo "== $NAME begun $(TZ=America/Boise date '+%b %d, %Y, %I:%M:%S %p MT'); free $free MB; /dev/shm $shm MB; node $nodes chrome $chromes; HEAD $(git rev-parse HEAD); still.mjs $(md5sum < src/world/effects/dev/still.mjs | cut -c1-32); dev.ts $(md5sum < src/world/effects/dev/dev.ts | cut -c1-32); mutations.ts $(md5sum < src/world/effects/mutations.ts | cut -c1-32)" > "$L"
  if [ "$nodes" != 0 ] || [ "$chromes" != 0 ] || [ "$free" -lt 2400 ] || [ "$shm" -gt 900 ]; then echo "== NOT BEGUN: a bound is not met" >> "$L"; echo "$NAME NOT BEGUN: free $free node $nodes chrome $chromes shm $shm"; return 8; fi
  if ls "$RUN"/level-*.png "$RUN"/FACTS-*.json > /dev/null 2>&1; then echo "== NOT BEGUN: $RUN holds stills of another job" >> "$L"; echo "$NAME NOT BEGUN: $RUN holds stills"; return 7; fi
  echo "== node src/world/effects/dev/still.mjs --windows $WINDOW --level 1.5 --zoom 0.75 --starter knight_lance --tick $TICK --more $MORE --endshare $* --packed public/assets --out $RUN" >> "$L"
  # shellcheck disable=SC2086
  timeout 900 nice node src/world/effects/dev/still.mjs --windows "$WINDOW" --level 1.5 --zoom 0.75 --starter knight_lance --tick "$TICK" --more "$MORE" --endshare "$@" --packed public/assets --out "$RUN" >> "$L" 2>&1
  local code=$?
  mkdir -p "$DIR"
  mv "$RUN"/level-*.png "$RUN"/FACTS-*.json "$DIR"/ 2>> "$L"
  echo "== exit $code; ended $(TZ=America/Boise date '+%I:%M:%S %p MT'); stills $(ls "$DIR" | grep -c png); free $(df -m /home/user | awk 'NR==2{print $4}') MB; node $(pgrep -c node) chrome $(pgrep -c chrome)" >> "$L"
  echo "$NAME exit $code; $(tail -n 1 "$L")"
  return $code
}
for J in "$@"; do
  SWEEP="--pulse $R_AT --flash holy --wingbeat $STAGE,$R_AT"
  ALL=$(seq -s, $R_AT $((R_AT + AFTER)))
  case "$J" in
    told) one told wide $((R_AT - 1)) "$ALL" $SWEEP --wingstold;;
    reduced) one reduced wide $((R_AT - 1)) "$ALL" $SWEEP --wingstold --flashing reduced;;
    built) one built wide $((R_AT - 1)) "$ALL" $SWEEP;;
    twin) one twin wide $((R_AT - 1)) "$ALL" $SWEEP --hide mutation_holy;;
    none) one none wide $((R_AT - 1)) "$R_AT";;
    left) one left wide $((L_AT - 1)) "$(seq -s, $L_AT $((L_AT + 2)))" --pulse $L_AT --flash holy --wingbeat "$STAGE,$L_AT" --wingstold;;
    lefttwin) one lefttwin wide $((L_AT - 1)) "$(seq -s, $L_AT $((L_AT + 2)))" --pulse $L_AT --flash holy --wingbeat "$STAGE,$L_AT" --hide mutation_holy;;
    phone) one phone phoneUpright $((R_AT - 1)) "$(seq -s, $R_AT $((R_AT + 2)))" $SWEEP --wingstold;;
    *) echo "no such job: $J"; exit 1;;
  esac || { echo "STOPPED at $J"; exit 2; }
done
echo ALL DONE
