#!/bin/bash
# THE AURA'S CURE, A SHEET FIRST (the manager's BUILD-40, point 7; the lead's order of Dec 4, 2026, 12:13 AM MT):
# the stills of the sheet `moment-proof.py gilt` lays, and the proof that the stills it sets side by side differ.
# Nothing of the game is changed by it: the cure's look is given to the painter by the proof page's hand
# (src/world/rider/index.ts, `Proof.gilt`; dev/level.ts, `gilt`). Run from the repo's root after
# `npm run art`; the stills lie under out/work/rider/, untracked.
#   bash assets-src/rider/aura-cure.sh "<words of the tree>"
set -e
# The cure's four shares (index.ts, `Gilt`: dye, sheen, rim, dark), the sheet's own picks and no number of the game.
CURE="cure=1,0.35,0.15,0.35"
NONE="none=0,0,0,0"
AFTER=30
# what the sheet says of Flashing, unless a still under Flashing reduced or off differs from its still under Flashing on
FLASH="THE AURA DOES NOT FLASH: MEASURED by differ.py, wide, both pieces: as built and the cure are the same stills, pixel for pixel, under Flashing on, reduced and off (the scene told the setting as the app tells it)."
P="node src/world/rider/dev/proof.mjs --base /assets/ --replay replays/la1-1-none-seed-0.json --floor 2"
for k in wide ipad phoneUpright phoneSideways; do
  w=""; f="out/work/rider/floor"; pick=""
  if [ "$k" != wide ]; then w="--window $k"; f="out/work/rider/floor-$k"; pick="$k"; fi
  $P $w
  place=$(python3 assets-src/rider/moment-proof.py floor-pick 2 x $pick | sed -n 's/^--place "\(.*\)"$/\1/p')
  # `none`: the same moment with no aura at all, against which the sheet measures what each look changes
  $P $w --place "$place" --after $AFTER --gilt "$CURE;$NONE"
  # the two states the sheet sets side by side are not one still, on either piece
  python3 assets-src/rider/differ.py "$f/aura-0.png" "$f/gilt-cure-0.png" "$f/aura-1.png" "$f/gilt-cure-1.png" "$f/gilt-none-0.png" "$f/gilt-cure-0.png" "$f/gilt-none-1.png" "$f/gilt-cure-1.png"
  if [ "$k" = wide ]; then
    # does the aura flash? the same stills under Flashing reduced and off
    for fl in reduced off; do
      $P --place "$place" --after $AFTER --gilt "$CURE" --flashing $fl --tag $fl
      for s in aura-0 aura-1 gilt-cure-0 gilt-cure-1; do
        if python3 assets-src/rider/differ.py "$f/$s.png" "$f-$fl/$s.png"; then FLASH="FLASHING CHANGES THE AURA (Flashing $fl, $s): the sheet does not show it yet."; fi
      done
    done
  fi
done
# the rise by the rules (the ring of dashes round him is the effects' painter's), a picture a named tick, as built and with the cure
node src/world/rider/dev/proof.mjs --base /assets/ --replay replays/la1-1-all-seed-0.json --revive 600 --limit 16000 --prompt 120 --on yes --gilt "$CURE" --tag cure
R=out/work/rider/revive-cure
for t in 00000 00006 00029 00059 00089 00118; do python3 assets-src/rider/differ.py "$R/rise-$t.png" "$R/gilt-cure-rise-$t.png"; done
# on the tick the safety ends nothing of either stands: the two stills are one
python3 assets-src/rider/differ.py "$R/rise-00119.png" "$R/gilt-cure-rise-00119.png" || true
python3 assets-src/rider/moment-proof.py gilt 2 "$1" "$FLASH"
