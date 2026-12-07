#!/bin/bash
# The still jobs of the SCRATCH film of the wing sweep's light riding with him under the knight's wing (wing_film.py; the lead's order of Dec 7, 2026,
# 3:45 AM MT: "ONE film at the gallop on the darkest floor with offer A AND THE WINGS PICTURE OVER IT from that sha, true speed then a quarter, computer;
# beside it the same ride as built today. Scratch, no sha of the game"). Two jobs at once, never beside a tsc or a packer. NOTHING OF THE GAME.
#   wf_today  the ride as built today: this tree's rider (no wing), the game's own pack, the wings' boxes laid by the page at tick AT as built
#   wf_none   its twin: nothing laid
#   wf_a      OFFER A (dev.ts, wingsLast 'fade': listed anew at his place every step, faded to nothing at the step the wing begins to close) and THE WING
#             playing its beat from the same tick (dev.ts, wingBeat), on the knight painter's rider laid over this tree FOR THE RUN ALONE
#   wf_wing   its twin: the wing alone, no light
# THE JOIN, scratch: the knight painter's src/world/rider/index.ts and rig.json of f633fb0d (agent/knight-wing-back; read by the hosting's file reader, no
# fetch) are copied over this tree's for the two last jobs and taken back by git checkout at the end; his wing's frames are in a scratch pack of the shared
# pack alone (his own recipe, assets-src/mount-destrier/wing-sweep-pack.sh at that head: every part of the pack `common` by links, his mount-destrier laid
# over; the other packs are the game's by links). Nothing of either is committed here.
# The part ui-kit of that pack (his health bar and the digits) is not in this sparse tree: its part.json and the 14 files it names were read by the hosting's
# file reader at main and linked in as a part; without it the scratch pack held no bar under him and no digit (seen on the first make, made again).
#   bash assets-src/fx-flare/wing_film_stills.sh <his files' folder (holds src/world/rider/index.ts, rig.json)> <the scratch pack's folder>
# The beat (its steps, the spread's first, the closing's first) is read by name (wings_last_beat.py); the level is the darkest floor of land 1 (1.1).
cd "$(dirname "$0")/../.." || exit 1
HIS=${1:?the folder of the files of the knight painter}; PACK=${2:?the scratch pack}
LOGS=${WF_LOGS:-/tmp/wf/logs}; mkdir -p "$LOGS"
git diff --quiet -- src/world/rider/ || { echo "src/world/rider/ is not this tree's own: stop"; exit 1; }
read -r BEAT SPREAD CLOSE < <(python3 assets-src/fx-flare/wings_last_beat.py "$HIS/src/world/rider/rig.json")
STAGE=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['wing']['fromStage'])" "$HIS/src/world/rider/rig.json")
# PICKS of this script: the tick the light is laid at; the pictures shown before it and after the beat's last. WF_AT=850 is the film's: in this ride he
# gallops one way from tick 802 to 900, unhurt (a scan of the ride, 801 to 935: out/work/wf_scan, his place and his hurt each tick); at 910, the sheet's
# tick, he is hit at tick 935 and the scene's white and the hurt's outline lie on him for the last 17 steps of the wing's beat (the first make, not sent).
AT=${WF_AT:-910}; LEAD=5; TAIL=6
MORE=$(seq -s, $((AT-LEAD)) $((AT+BEAT+TAIL-1)))
echo "the beat of the wing: $BEAT steps, spread from $SPREAD, closing from $CLOSE; the stage $STAGE; ticks $((AT-LEAD)) to $((AT+BEAT+TAIL-1))"
one() {
  local NAME=$1 PACKED=$2; shift 2
  local OUT=out/work/$NAME
  rm -rf "$OUT"
  node src/world/effects/dev/still.mjs --windows wide --level 1.1 --zoom 0.75 --starter knight_lance --meet 900 --tick $((AT-LEAD-1)) --more "$MORE" "$@" --packed "$PACKED" --out "$OUT" > "$LOGS/$NAME.log" 2>&1
  echo "$NAME exit $? $(TZ=America/Boise date +%T)"
  rm -rf "$OUT/assets" "$OUT/.vite"
  python3 assets-src/fx-flare/wing_film.py cut "$OUT"
}
# WF_ONLY=join: the two jobs of the join alone (the scratch pack made anew)
if [ "${WF_ONLY:-}" != join ]; then one wf_today public/assets --wingslast "built,$AT,$SPREAD,$CLOSE" & sleep 20; one wf_none public/assets & wait; fi
cp "$HIS/src/world/rider/index.ts" "$HIS/src/world/rider/rig.json" src/world/rider/
one wf_a "$PACK" --wingslast "fade,$AT,$SPREAD,$CLOSE" --wingbeat "$STAGE,$AT" & sleep 20; one wf_wing "$PACK" --wingbeat "$STAGE,$AT" & wait
git checkout -- src/world/rider/
git diff --quiet -- src/world/rider/ && echo "src/world/rider/ is this tree's own again"
echo "$AT $BEAT $SPREAD $CLOSE $STAGE" > "$LOGS/beat.txt"
echo ALL DONE
