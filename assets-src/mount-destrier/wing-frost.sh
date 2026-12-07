#!/bin/bash
# THE STILLS OF assets-src/mount-destrier/wing-frost-proof.py: THE NEAR WING BESIDE THE FROST, DRAWN BY THE GAME.
# A LOOK: nothing cut, nothing wired, no take. A test holds the order of the frost and the wing
# (tests/world/rider/wing.test.ts) and no still showed them together; the wing was cut paler since.
# As wing-game.sh: the light pack (wing-sweep-pack.sh, the shared pack alone packed anew from this tree's parts into
# out/work/rider/sweep/; PACK=no leaves the one that stands), then for each window of the picks
# (wing-frost-marks.json) the field's palest and darkest piece by measure and, for each rank of the frost,
# src/world/rider/dev/proof.mjs --wing with --frost <rank>: the Holy stage and the frost's rank said by the proof
# page, every still the game's own. Into out/work/rider/wing-frost<rank>[-<window>]/ (never committed).
#   bash assets-src/mount-destrier/wing-frost.sh
#   WINDOWS=wide PACK=no bash assets-src/mount-destrier/wing-frost.sh      (one window, the pack as it stands)
set -e
cd "$(dirname "$0")/../.."
marks=assets-src/mount-destrier/wing-cut-marks.json
mine=assets-src/mount-destrier/wing-frost-marks.json
step=$(python3 -c "import json;print(json.load(open('$marks'))['proof']['step'])")
stage=$(python3 -c "import json;print(json.load(open('$marks'))['game']['fromStage'])")
box=$(python3 -c "import json;print(','.join(str(v) for v in json.load(open('$marks'))['proof']['boxL']))")
ranks=$(python3 -c "import json;print(' '.join(str(v) for v in json.load(open('$mine'))['ranks']))")
windows=${WINDOWS:-$(python3 -c "import json;print(' '.join(json.load(open('$mine'))['windows']))")}
if [ "${PACK:-yes}" = yes ]; then bash assets-src/mount-destrier/wing-sweep-pack.sh; fi
base=/out/work/rider/sweep/assets/
for key in $windows; do
  if [ "$key" = wide ]; then tail=wing; dir=out/work/rider/wing; end=""; else tail="$key-wing"; dir="out/work/rider/wing-$key"; end="-$key"; fi
  node src/world/rider/dev/proof.mjs --floor "$step" --window "$key" --tag wing --base "$base"
  pick=$(python3 assets-src/rider/moment-proof.py floor-pick "$step" "" "$tail")
  echo "$key: $pick"
  place=$(echo "$pick" | sed -n 's/^--place "\(.*\)"$/\1/p')
  for rank in $ranks; do
    node src/world/rider/dev/proof.mjs --wing "$step" --holy "$stage" --frost "$rank" --window "$key" --place "$place" --box "$box" --base "$base"
    rm -rf "out/work/rider/wing-frost$rank$end"
    mv "$dir" "out/work/rider/wing-frost$rank$end"
  done
done
