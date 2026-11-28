#!/usr/bin/env bash
# The timed second edit: one colour (cloak crimson -> royal blue) and one part moved (ice crown 10 cm forward, 8 cm up),
# applied to the variant set (alternate armour + both horse parts). Everything after the two values is automatic.
set -euo pipefail
cd "$(dirname "$0")/.."
T0=$(date +%s); echo "edit start $(TZ=America/Boise date +%H:%M:%S) MT"
bash tools/render_set.sh edit --opts '{"armour":"alt","colours":{"cloak":["#2a58b8","#0c1c56"]},"offsets":{"M_icecrown":[0.10,0,0.08]}}' --mut faceplate,icecrown
T1=$(date +%s)
( cd ../site && python3 tools/pack_knight.py edit | tail -1 && node tools/shot.mjs ACE2 out/edit_scene.png --knight=blender --kset=edit --warm=21.2 | tail -1 )
T2=$(date +%s)
echo "edit end $(TZ=America/Boise date +%H:%M:%S) MT: render+ink $((T1-T0)) s, pack+screenshot $((T2-T1)) s, total $((T2-T0)) s"
