#!/bin/bash
# THE STILLS OF assets-src/rider/ways-sheet.py (the lead's order of Dec 6, 2026, 12:21 AM MT: the knight riding away
# and toward as working pictures beside HIS TWO PAINTED SIDES, on the palest and the darkest floor of land 1, the
# computer and the upright phone at the closer view). Before it: npm run art (the packs of this tree in public/assets/).
# A window: the field at step 2 (no foe yet) of MY OWN RIDE whose field starts at the zoom asked (a row of the setting
# field_zoom_start_choices, the start's own fieldZoomStart), its palest and darkest piece found by measure
# (moment-proof.py floor-pick), then his picture alone on each at the gallop by the page's hand, looking right and
# looking left. Into out/work/rider/floor[-<key>]-ways/ (never committed). Nothing of the game is written.
#   bash assets-src/rider/ways.sh <zoom row>
set -e
cd "$(dirname "$0")/../.."
zoom=${1:?the zoom row, a row of field_zoom_start_choices}
for key in wide phoneUpright; do
  if [ "$key" = wide ]; then tail=ways; else tail="$key-ways"; fi
  node src/world/rider/dev/proof.mjs --floor 2 --window "$key" --zoom "$zoom" --tag ways --base /public/assets/
  pick=$(python3 assets-src/rider/moment-proof.py floor-pick 2 "" "$tail")
  echo "$key: $pick"
  place=$(echo "$pick" | sed -n 's/^--place "\(.*\)"$/\1/p')
  node src/world/rider/dev/proof.mjs --floor 2 --window "$key" --zoom "$zoom" --tag ways --place "$place" --sides --base /public/assets/
done
