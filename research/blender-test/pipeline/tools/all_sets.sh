#!/usr/bin/env bash
cd "$(dirname "$0")/.."
bash tools/render_set.sh plain
bash tools/render_set.sh cam65 --elev 65
bash tools/render_set.sh variant --opts '{"armour":"alt"}' --mut faceplate,icecrown
bash tools/render_set.sh attack --anim attack
