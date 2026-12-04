#!/bin/bash
# THE EDGE THAT READS AS A LINE: THE STILLS OF THE SHEET OF TWO OFFERS (edge-offers.py; the lead's order of Dec 4,
# 2026, 5:45 AM MT, and the manager's BUILD-48 in the lead's mail of 6:12 AM MT). NOTHING OF THE GAME IS WRITTEN:
# each offer's 25 frames rim-<key> go under out/work/rider/ (untracked), are packed from there into a proof pack of
# their own, and the proof page is pointed at that pack. Run alone from the repo's root:
#   bash assets-src/rider/edge-offers.sh floor [looks]     the look as built and the two offers on the palest and the
#                                                          darkest floor, the wide window and the upright phone
#   bash assets-src/rider/edge-offers.sh elite [looks]     the same three in a rise by the rules, weapons firing and an
#                                                          elite beside him, the wide window; the look wanted on the
#                                                          upright phone too: on a tree that holds the scene's item
#                                                          and the contract's form (the ring is then the scene's own)
#   python3 assets-src/rider/edge-offers.py sheet "<words of the tree>" "<words of the elite's tree>" <tick> <tick>
# [looks]: `built side broken` where none is named.
set -e
LOOKS=${2:-built side broken}
WANTED=side
for o in $LOOKS; do
  if [ "$o" = built ]; then
    npm run art -- --out out/work/rider/assets > out/work/rider/rim-pack.log 2>&1
  else
    python3 assets-src/rider/edge-offers.py frames $o
    npm run art -- --src out/work/rider/offer-src-$o --out out/work/rider/assets-$o > out/work/rider/offer-pack-$o.log 2>&1
  fi
done
git status --short -- public src/world/sheets | grep . && { echo "a proof pack touched the tree"; exit 1; }
base() { if [ "$1" = built ]; then echo /out/work/rider/assets/; else echo /out/work/rider/assets-$1/; fi; }
# the levers a look sets beside its frames (edge-offers.py, LEVERS): by the page's hand, rig.json is not written
levers() { python3 assets-src/rider/edge-offers.py levers $1; }
case "$1" in
floor)
  # as gold-proof.sh: the ring's width from the data, else from the plan's own line; the still at the breath's most
  ACROSS=$(python3 assets-src/rider/edge-offers.py across)
  TICK=$(python3 assets-src/rider/edge-offers.py most)
  P="node src/world/rider/dev/proof.mjs --replay replays/la1-1-none-seed-0.json --floor 2"
  for k in wide phoneUpright; do
    w=""; pick=""
    if [ "$k" != wide ]; then w="--window $k"; pick="$k"; fi
    $P $w
    place=$(python3 assets-src/rider/moment-proof.py floor-pick 2 x $pick | sed -n 's/^--place "\(.*\)"$/\1/p')
    for o in $LOOKS; do
      $P $w --place "$place" --after "$TICK" --base "$(base $o)" --tag $o \
        --gold "none=auraGlaze:0,auraHigh:0,ringSlots:0,fleckCount:0;look=ring:1,across:$ACROSS$(levers $o);edge=ring:0,fleckCount:0$(levers $o)"
    done
  done ;;
elite)
  for o in $LOOKS; do
    for k in wide phoneUpright; do
      w=""
      if [ "$k" != wide ]; then w="--window $k"; [ "$o" = "$WANTED" ] || continue; fi
      node src/world/rider/dev/proof.mjs --replay replays/la1-1-all-seed-0.json --revive 600 --limit 16000 --prompt 0 $w \
        --base "$(base $o)" --tag elite-$o $( [ -z "$(levers $o)" ] || echo --gold "look=$(levers $o | cut -c2-)" ) || true
    done
  done ;;
*) echo "floor or elite"; exit 1 ;;
esac
