#!/bin/bash
# THE STILLS OF assets-src/rider/lance-turn-sheet.py (the lead's order of Dec 6, 2026, 12:49 AM MT: THE LANCE THAT TURNS, a
# sheet, nothing built). Run in a tree that holds the blade on the ground (the scene's item and the marks painter's
# painter), after npm run art (the packs of that tree in public/assets/).
# A window: the field at step 2 (no foe yet) of MY OWN RIDE whose field starts at the zoom asked (a row of the setting
# field_zoom_start_choices), its palest and darkest piece found by measure (moment-proof.py floor-pick), then on each,
# at the gallop by the page's hand, riding up, down and the four aslant: his picture with the blade on the ground along
# the way, and the blade alone. Into out/work/rider/floor[-<key>]-lance/ (never committed). Nothing of the game is written.
#   bash assets-src/rider/lance-turn.sh <zoom row>
set -e
cd "$(dirname "$0")/../.."
zoom=${1:?the zoom row, a row of field_zoom_start_choices}
for key in wide phoneUpright; do
  if [ "$key" = wide ]; then tail=lance; else tail="$key-lance"; fi
  node src/world/rider/dev/proof.mjs --floor 2 --window "$key" --zoom "$zoom" --tag lance --base /public/assets/
  pick=$(python3 assets-src/rider/moment-proof.py floor-pick 2 "" "$tail")
  echo "$key: $pick"
  place=$(echo "$pick" | sed -n 's/^--place "\(.*\)"$/\1/p')
  node src/world/rider/dev/proof.mjs --floor 2 --window "$key" --zoom "$zoom" --tag lance --place "$place" --ways --base /public/assets/
done
