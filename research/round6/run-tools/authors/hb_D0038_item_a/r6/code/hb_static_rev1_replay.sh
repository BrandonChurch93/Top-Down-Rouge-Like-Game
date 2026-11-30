#!/bin/sh
# Run from workspace root. These are static and must not gain timing cues.
set -eu
python3 r6/code/hb_r6_static_overlays.py AT122-2 --take 1 --motion none
python3 r6/code/hb_r6_static_overlays.py AT124-1 --take 3 --motion none
python3 r6/code/hb_r6_static_overlays.py AT124-2 --take 2 --motion none
python3 r6/code/hb_r6_static_overlays.py AT125-1 --take 2 --motion none
python3 r6/code/hb_r6_plates.py AT141-1
python3 r6/code/hb_r6_plates.py AT112-4
python3 r6/code/AT122-1_owl_plate.py --motion none
