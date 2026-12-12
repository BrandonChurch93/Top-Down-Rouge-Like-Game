#!/bin/sh
# THE FLOORS' LIGHT MEASURED BY THE ONE METHOD (the lead's fb48 and fx99 of Dec 11, 2026: "you measure the floors
# light with his tool and his terms, so that the two give one number"). The tool is the effects painter's,
# assets-src/fx-flare/flash_guide.py; it reads one PNG a step, the whole window at its own size.
#   sh tests/world/light/dev/flash-guide.sh <window> <stored ride> <first step> <a name of the run>
# 180 steps, three ways, ONE WAY AT A TIME (a PNG a step fills the disk): the film of that way as PNGs
# (light-film.mjs --png), the tool's `reduce` on them, the pictures removed; then the tool's `measure` on the
# three: nolight (the game as it is), asitwas (the light before rule 28), rule28 (the light as the look stands).
# GUIDE is where the tool lies (its own folder's tree is where it writes, and where it reads by name
# src/data/settings.json, src/scenes/test/plan-values.json and the plan's line of the window). Until his head is
# under main the tool is laid as a copy under out/ (never committed) with links to those three:
#   GUIDE=out/work/flash/assets-src/fx-flare/flash_guide.py sh tests/world/light/dev/flash-guide.sh ...
# The record is <the tool's tree>/guide-<name>/record-<window>.json. Nothing here is a number of the game.
set -e
W=$1; RIDE=$2; FROM=$3; NAME=$4
GUIDE=${GUIDE:-assets-src/fx-flare/flash_guide.py}
# THE_THREE=no: the three ways stand in the folder already, the offer alone is made
# PAIRS="today:nolight eased:rule28": those ways alone in the place of the three (a way and its word in the
# record; the light before rule 28 is of yesterday and need not be drawn anew on every window)
PAIRS=${PAIRS:-today:nolight plain:asitwas eased:rule28}
# OVERLAY=<dir>: the src files of another's head laid over this tree for the drawing (light-film.mjs --overlay,
# tests/world/floors/dev/overlay-fetch.sh): the effects painter's own painters under the floors' light, so that
# his page and this one draw one picture where his head is not under this tree
# PUBLIC=<dir>: the packed pictures of that folder in the place of public/ (light-film.mjs --public)
# THE SHARE OF THE TICK every step is drawn at is the method's own term (the tool's k, SHARE_OF_TICK, read from
# the tool and typed nowhere here; light-film.mjs --share, and the tool's `reduce --share` writes it into the run's
# facts). SHARE=<0 to 1> rides another share: the tool's `measure` then refuses the run unless BESIDE=yes
# (measure --beside), and its record names it as not at the method's share.
SHARE=${SHARE:-$(python3 "$GUIDE" terms --term SHARE_OF_TICK)}
OVER="${OVERLAY:+--overlay $OVERLAY} ${PUBLIC:+--public $PUBLIC} --share $SHARE"
BESIDE=${BESIDE:+--beside}
WORDS=$(for pair in $PAIRS; do printf '%s,' "${pair##*:}"; done); WORDS=${WORDS%,}
for pair in $([ "$THE_THREE" = no ] || echo $PAIRS); do
  way=${pair%%:*}; word=${pair##*:}
  rm -rf "out/work/light/png-$NAME"
  node tests/world/light/dev/light-film.mjs --ride "$RIDE" --from "$FROM" --steps 180 --window "$W" --ways "$way" $OVER --png --out "out/work/light/png-$NAME"
  python3 "$GUIDE" reduce --pictures "out/work/light/png-$NAME/$way" --folder "guide-$NAME" --window "$W" --word "$word" --share "$SHARE"
  # the film's own facts kept beside the blocks (the share, the overlay, the pack it was drawn with)
  cp "out/work/light/png-$NAME/FACTS.json" "$(dirname "$GUIDE")/../../guide-$NAME/FACTS-$word.json"
  rm -rf "out/work/light/png-$NAME"
  df -Pm / | tail -1
done
# MEASURE=no: the ways named are drawn and reduced and no record is made here (ride-the-offer.mjs --fallback
# measures them itself, in a record of its own: the tool writes over no record)
[ "$THE_THREE" = no ] || [ "$MEASURE" = no ] || python3 "$GUIDE" measure --folder "guide-$NAME" --window "$W" --words "$WORDS" --record "guide-$NAME/record-$W.json" $BESIDE
# AN OFFER BESIDE THEM (a look's lines laid over the land's own, light-film.mjs --offers; of this seat, in no
# land's look): OFFER=<file.json> WORD=<its name in the record> adds one way more, in a record of its own
# beside the first (record-<window>-and-<word>.json: the tool writes over no record).
# LEAD=<steps>: so many steps are ridden with the offer before the first picture (light-film.mjs --lead; an
# offer whose light rises or falls over more steps than the film's own lead needs it).
if [ -n "$OFFER" ]; then
  stem=$(basename "$OFFER" .json)
  rm -rf "out/work/light/png-$NAME"
  node tests/world/light/dev/light-film.mjs --ride "$RIDE" --from "$FROM" --steps 180 --window "$W" --ways none --offers "$OFFER" ${LEAD:+--lead "$LEAD"} $OVER --png --out "out/work/light/png-$NAME"
  python3 "$GUIDE" reduce --pictures "out/work/light/png-$NAME/$stem" --folder "guide-$NAME" --window "$W" --word "$WORD" --share "$SHARE"
  cp "out/work/light/png-$NAME/FACTS.json" "$(dirname "$GUIDE")/../../guide-$NAME/FACTS-$WORD.json"
  rm -rf "out/work/light/png-$NAME"
  python3 "$GUIDE" measure --folder "guide-$NAME" --window "$W" --words "$WORDS,$WORD" --record "guide-$NAME/record-$W-and-$WORD.json" $BESIDE
fi
