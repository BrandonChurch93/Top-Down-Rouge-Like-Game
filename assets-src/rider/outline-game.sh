#!/bin/bash
# THE STILLS OF assets-src/rider/outline-game.py (the lead's order of Dec 4, 2026, 3:56 PM MT, point 5). Before it:
#   npm run art -- --out out/work/rider/assets                      (this tree's frames: the dark edge alone)
#   a copy of assets-src/ under out/work/rider/pale-src/ with rider/edge, mount-destrier/edge, mount-destrier/frost and
#   mount-destrier/part.json as they lie at 32c0616d (the pale line, as on main), then
#   npm run art -- --src out/work/rider/pale-src --out out/work/rider/assets-pale
# A window: the field at step 2 (no foe yet), its palest and darkest piece found by measure, then his picture alone on
# each, as he stands and at the gallop by the page's hand, once on each pack. Nothing of the game is written.
set -e
cd "$(dirname "$0")/../.."
for key in wide ipad phoneUpright phoneSideways; do
  node src/world/rider/dev/proof.mjs --floor 2 --window "$key"
  if [ "$key" = wide ]; then pick=$(python3 assets-src/rider/moment-proof.py floor-pick 2 ""); else pick=$(python3 assets-src/rider/moment-proof.py floor-pick 2 "" "$key"); fi
  echo "$key: $pick"
  place=$(echo "$pick" | sed -n 's/^--place "\(.*\)"$/\1/p')
  node src/world/rider/dev/proof.mjs --floor 2 --window "$key" --place "$place" --gallop --tag edge
  node src/world/rider/dev/proof.mjs --floor 2 --window "$key" --place "$place" --gallop --tag pale --base /out/work/rider/assets-pale/
done
