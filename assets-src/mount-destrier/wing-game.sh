#!/bin/bash
# THE STILLS OF assets-src/mount-destrier/wing-game-proof.py: THE NEAR WING DRAWN BY THE GAME (the lead's orders of
# Dec 7, 2026, 12:53 AM MT: `Report with a sheet of stills drawn by the game itself, at true size`, and of 3:18 AM MT
# for the wing laid BACK: `one proof sheet: the four windows at true size and 300 percent, facing left too`).
# First the light pack (wing-sweep-pack.sh: the shared pack alone packed anew from this tree's parts, by links, into
# out/work/rider/sweep/; not the whole `npm run art`, nothing of public/assets/ or packs.json written).
# Then a window (the four of the game): the field at the step of the marks (wing-cut-marks.json, `proof.step`: no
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
bash assets-src/mount-destrier/wing-sweep-pack.sh
base=/out/work/rider/sweep/assets/
for key in ${WINDOWS:-wide ipad phoneUpright phoneSideways}; do
  if [ "$key" = wide ]; then tail=wing; else tail="$key-wing"; fi
  node src/world/rider/dev/proof.mjs --floor "$step" --window "$key" --tag wing --base "$base"
  pick=$(python3 assets-src/rider/moment-proof.py floor-pick "$step" "" "$tail")
  echo "$key: $pick"
  place=$(echo "$pick" | sed -n 's/^--place "\(.*\)"$/\1/p')
  node src/world/rider/dev/proof.mjs --wing "$step" --holy "$stage" --window "$key" --place "$place" --box "$box" --base "$base"
done
