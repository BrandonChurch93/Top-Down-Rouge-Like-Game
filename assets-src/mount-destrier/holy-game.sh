#!/bin/bash
# THE STILLS OF assets-src/mount-destrier/holy-game-proof.py: HOLY STAGE 3 DRAWN BY THE GAME (the lead's order of
# Dec 7, 2026, 6:44 AM MT: `Then a sheet DRAWN BY THE GAME, not laid by a script: the four windows at true size, halt
# and gallop, both facings, the palest and the darkest floor of land 1, and the stop step by step in one window`).
# First the light pack (wing-sweep-pack.sh: the shared pack alone packed anew from this tree's parts, by links, into
# out/work/rider/sweep/; not the whole `npm run art`, nothing of public/assets/ or packs.json written). Then, a
# window: the field at the step of the wing's marks, its palest and its darkest piece found by measure
# (assets-src/rider/moment-proof.py floor-pick), then src/world/rider/dev/proof.mjs --wing --holy <the rig's stage>
# --slow <holy-game-marks.json, `lost`> --sweep <`sweepEvery`>. Into out/work/rider/ (never committed). Nothing of the
# game is written.
#   bash assets-src/mount-destrier/holy-game.sh
set -e
cd "$(dirname "$0")/../.."
marks=assets-src/mount-destrier/wing-cut-marks.json
mine=assets-src/mount-destrier/holy-game-marks.json
step=$(python3 -c "import json;print(json.load(open('$marks'))['proof']['step'])")
stage=$(python3 -c "import json;print(json.load(open('src/world/rider/rig.json'))['wing']['raised']['fromStage'])")
box=$(python3 -c "import json;print(','.join(str(v) for v in json.load(open('$mine'))['boxL']))")
lost=$(python3 -c "import json;print(','.join(str(v) for v in json.load(open('$mine'))['lost']))")
every=$(python3 -c "import json;print(json.load(open('$mine'))['sweepEvery'])")
bash assets-src/mount-destrier/wing-sweep-pack.sh
base=/out/work/rider/sweep/assets/
for key in ${WINDOWS:-wide ipad phoneUpright phoneSideways}; do
  if [ "$key" = wide ]; then tail=wing; else tail="$key-wing"; fi
  node src/world/rider/dev/proof.mjs --floor "$step" --window "$key" --tag wing --base "$base"
  pick=$(python3 assets-src/rider/moment-proof.py floor-pick "$step" "" "$tail")
  echo "$key: $pick"
  place=$(echo "$pick" | sed -n 's/^--place "\(.*\)"$/\1/p')
  node src/world/rider/dev/proof.mjs --wing "$step" --holy "$stage" --window "$key" --place "$place" --box "$box" --slow "$lost" --sweep "$every" --base "$base"
done
