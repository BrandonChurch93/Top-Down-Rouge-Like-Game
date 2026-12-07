#!/bin/bash
# The still jobs of the film of THE WING'S LIGHT WITH THE TRUE WING PLAYING, AT THE GALLOP (wing_light_film.py; the lead's order of Dec 7, 2026, 7:55 AM MT:
# "one film of the light with the true wing playing at the gallop, as my ruling of 5:29 AM asks before it is wired. Stage 2 switched on by the dev page; the
# darkest floor and the palest paving; computer at true size and the upright phone; true speed, then a quarter; a few seconds.").
# WHAT IS OF THE GAME and what is not: the SCENE lists the light and the GAME'S OWN PAINTER lays it (src/world/effects/mutations.ts, sweepListed); the knight's
# wing is his painter's own on this tree (src/world/rider/). The dev page tells the scene one sweep alone (dev.ts, flashHere `holy`: the rules' two boxes and
# the line's event of that tick), since no ride of the page reaches the Holy line, and hands the rider's painter the stage and the sweep's tick (dev.ts,
# wingBeat): the rider's item has no field that says the sweep's tick, so in the game the wing rests folded. The state is not touched.
# A floor and a window make one ride of three jobs: `lit` (the light and the wing), `wing` (its twin: the wing alone, the light's look painted by nothing,
# still.mjs --hide) and `none` (neither: no stage told, no sweep; WLF_ONLY=none makes these alone, two rides at once). Two jobs at once, never beside a tsc or a packer; every job's stills are cut to the film's pane as it ends (the disk).
#   bash assets-src/fx-flare/wing_light_film_stills.sh [d|p] [wide|phoneUpright]      (none named: the two floors, the two windows, in turn)
# THE PACK, scratch: the wing's frames are in no pack of the game yet (public/assets/common holds none at main c1274b26: the first make of this film showed
# NO WING and was thrown away), so the shared pack alone is packed anew from this tree's parts by the knight painter's own recipe
# (assets-src/mount-destrier/wing-sweep-pack.sh, word for word but for the folder; the part ui-kit, not in this sparse tree, read at main by the hosting's
# file reader and linked in), the other packs the game's by links. Committed nowhere; nothing of public/assets/ or of src/world/sheets/packs.json is written.
#   WLF_PACK=<the scratch pack's assets folder> bash assets-src/fx-flare/wing_light_film_stills.sh ...
# EVERY STILL IS DRAWN AT ITS TICK'S END (still.mjs --endshare): the page draws the still of the tick it tells the sweep on at the tick's end, and a film
# whose other stills stood at their ticks' beginnings held one picture at the sweep (the second make, thrown away).
# The beat (its steps) is read by name (wings_last_beat.py); the stage is the rig's own (`wing.fromStage`).
cd "$(dirname "$0")/../.." || exit 1
LOGS=${WLF_LOGS:-/tmp/wlf/logs}; mkdir -p "$LOGS"
PACK=${WLF_PACK:?the scratch pack that holds the frames of the wing}
RIG=src/world/rider/rig.json
read -r BEAT SPREAD CLOSE < <(python3 assets-src/fx-flare/wings_last_beat.py "$RIG")
STAGE=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['wing']['fromStage'])" "$RIG")
# PICKS of this script (wing_film_stills.sh's own): the tick of the sweep (in this ride he gallops one way from tick 802 to 900 on the darkest floor, unhurt);
# the pictures shown before it and after the beat's last
AT=${WLF_AT:-850}; LEAD=5; TAIL=6
MORE=$(seq -s, $((AT-LEAD)) $((AT+BEAT+TAIL-1)))
echo "the beat of the wing: $BEAT steps, spread from $SPREAD, closing from $CLOSE; the stage $STAGE; ticks $((AT-LEAD)) to $((AT+BEAT+TAIL-1))"
one() {
  local NAME=$1 LEVEL=$2 WINDOW=$3; shift 3
  local OUT=out/work/$NAME
  rm -rf "$OUT"
  node src/world/effects/dev/still.mjs --windows "$WINDOW" --level "$LEVEL" --zoom 0.75 --starter knight_lance --meet 900 --tick $((AT-LEAD-1)) --more "$MORE" --endshare "$@" --packed "$PACK" --out "$OUT" > "$LOGS/$NAME.log" 2>&1
  echo "$NAME exit $? $(TZ=America/Boise date +%T)"
  rm -rf "$OUT/assets" "$OUT/.vite"
  python3 assets-src/fx-flare/wing_light_film.py cut "$OUT"
}
for F in ${1:-d p}; do
  LEVEL=1.1; [ "$F" = p ] && LEVEL=1.5
  if [ "${WLF_ONLY:-}" = none ]; then one "wlf_${F}_wide_none" "$LEVEL" wide & sleep 20; one "wlf_${F}_phoneUpright_none" "$LEVEL" phoneUpright & wait; continue; fi
  for W in ${2:-wide phoneUpright}; do
    one "wlf_${F}_${W}_lit" "$LEVEL" "$W" --pulse "$AT" --flash holy --wingbeat "$STAGE,$AT" & sleep 20
    one "wlf_${F}_${W}_wing" "$LEVEL" "$W" --pulse "$AT" --flash holy --wingbeat "$STAGE,$AT" --hide mutation_holy & wait
  done
  one "wlf_${F}_wide_none" "$LEVEL" wide & sleep 20; one "wlf_${F}_phoneUpright_none" "$LEVEL" phoneUpright & wait
done
echo "$AT $BEAT $SPREAD $CLOSE $STAGE" > "$LOGS/beat.txt"
echo ALL DONE
