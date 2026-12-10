#!/bin/bash
# THE LEGS, A LOOK (the lead's order of Dec 4, 2026, 4:19 PM MT): what assets-src/rider/legs-look.py sets side by side.
# NOTHING BUILT: each cure of assets-src/rider/edgelook.py is baked by the bake's own script in a thrown-away copy of
# the tree under out/work/rider/legs/<cure>/ (never committed), measured there by the knight's own judge, packed by
# the pack's own script into out/work/rider/assets-<cure>/, and shot in the game on the darkest place of the iPad's
# and the upright phone's windows, as he stands and at the gallop, beside the ruled edge (this tree's frames).
#   bash assets-src/rider/legs-look.sh [bake|pack|measure|stills]   (no word: all four; measure takes about six minutes)
set -e
cd "$(dirname "$0")/../.."
CURES="thindarkhalf thindark"            # the two cures shown (edgelook.py); `thin`, `thinhalf` and `warm` were baked and measured the same way and are not shown
step=${1:-all}

if [ "$step" = all ] || [ "$step" = bake ]; then
  for cure in $CURES; do
    copy=out/work/rider/legs/$cure
    rm -rf "$copy"
    mkdir -p "$copy/assets-src" "$copy/src/world/bodies" "$copy/game-plan"
    cp -a assets-src/rider assets-src/mount-destrier "$copy/assets-src/"                 # written by the bake: true copies
    cp -al assets-src/floor-la1 assets-src/fx-rings "$copy/assets-src/"                  # read alone: links
    cp -a src/data "$copy/src/data"; cp -a src/world/rider src/world/sheets src/world/floors "$copy/src/world/"
    cp -a src/world/bodies/plan-lines.json "$copy/src/world/bodies/"; cp -a game-plan/BALANCE-feel.md "$copy/game-plan/"; cp -a config "$copy/config"
    RIDER_EDGE_LOOK=$cure python3 "$copy/assets-src/rider/build-rig.py" > "$copy/bake.log"
    cmp src/world/rider/rig.json "$copy/src/world/rider/rig.json" || { echo "$cure: the rig's places moved; the stills would lie"; exit 1; }
  done
fi

if [ "$step" = all ] || [ "$step" = pack ]; then
  npm run art -- --out out/work/rider/assets >/dev/null
  for cure in $CURES; do
    copy=out/work/rider/legs/$cure
    # the pack's source: this tree's art with the cure's frames in the two parts
    src=out/work/rider/legs/$cure-src
    rm -rf "$src"; cp -al assets-src "$src"
    for d in rider/edge mount-destrier/edge mount-destrier/frost; do rm -rf "$src/$d"; cp -a "$copy/assets-src/$d" "$src/$d"; done
    for f in rider/part.json mount-destrier/part.json; do rm -f "$src/$f"; cp -a "$copy/assets-src/$f" "$src/$f"; done
    npm run art -- --src "$src" --out "out/work/rider/assets-$cure" >/dev/null
  done
fi

if [ "$step" = all ] || [ "$step" = measure ]; then
  # the knight's own judge in each copy; a cure under the marked floor stops it (exit 1) and leaves what it measured
  # in the copy's out/work/rider/contrast-stopped.json
  for cure in $CURES; do
    copy=out/work/rider/legs/$cure
    ( rm -f "$copy/out/work/rider/contrast-stopped.json" "$copy/assets-src/rider/proof/contrast.json"; nice python3 "$copy/assets-src/rider/contrast-pass.py" > "$copy/contrast.log" 2>&1; echo "exit $?" >> "$copy/contrast.log" ) &
  done
  wait
fi

if [ "$step" = all ] || [ "$step" = stills ]; then
  for key in ipad phoneUpright; do
    place=$(python3 -c "import json;p=json.load(open('out/work/rider/floor-$key-edge/place.json'))['places'][1];print(f'{p[0]},{p[1]}')")   # the darkest place, as found for the sheet of the dark edge alone (outline-game.sh)
    node src/world/rider/dev/proof.mjs --floor 2 --window "$key" --place "$place" --gallop --tag legs-ruled
    for cure in $CURES; do
      node src/world/rider/dev/proof.mjs --floor 2 --window "$key" --place "$place" --gallop --tag "legs-$cure" --base "/out/work/rider/assets-$cure/"
    done
  done
fi
