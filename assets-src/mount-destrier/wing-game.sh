#!/bin/bash
# THE STILLS OF assets-src/mount-destrier/wing-game-proof.py: THE NEAR WING DRAWN BY THE GAME (the lead's order of
# Dec 7, 2026, 12:53 AM MT: `Report with a sheet of stills drawn by the game itself, at true size`).
# Before it: npm run art -- --out out/work/rider/assets (the packs of this tree, the wing's frames in the shared one).
# A window (the computer, the upright phone): the field at the step of the marks (wing-cut-marks.json, `proof.step`: no
# foe yet), its palest and its darkest piece found by measure (assets-src/rider/moment-proof.py floor-pick), then
# src/world/rider/dev/proof.mjs --wing: his picture on each piece on every key, without the wing and with each state
# of it, the Holy stage said by the proof page. Into out/work/rider/ (never committed). Nothing of the game is written.
#   bash assets-src/mount-destrier/wing-game.sh
set -e
cd "$(dirname "$0")/../.."
marks=assets-src/mount-destrier/wing-cut-marks.json
step=$(python3 -c "import json;print(json.load(open('$marks'))['proof']['step'])")
stage=$(python3 -c "import json;print(json.load(open('$marks'))['game']['fromStage'])")
box=$(python3 -c "import json;print(','.join(str(v) for v in json.load(open('$marks'))['proof']['boxL']))")
for key in wide phoneUpright; do
  if [ "$key" = wide ]; then tail=wing; else tail="$key-wing"; fi
  node src/world/rider/dev/proof.mjs --floor "$step" --window "$key" --tag wing --base /out/work/rider/assets/
  pick=$(python3 assets-src/rider/moment-proof.py floor-pick "$step" "" "$tail")
  echo "$key: $pick"
  place=$(echo "$pick" | sed -n 's/^--place "\(.*\)"$/\1/p')
  node src/world/rider/dev/proof.mjs --wing "$step" --holy "$stage" --window "$key" --place "$place" --box "$box" --base /out/work/rider/assets/
done
