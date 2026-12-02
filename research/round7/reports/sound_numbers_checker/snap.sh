#!/bin/bash
# snap.sh <name>: copy the writer's files as they stand now into builds/<name>/ (read only use)
set -e
W=/home/user/workspace/dk_decisions/round7/sound_plan_writer
D=/home/user/workspace/dk_decisions/round7/sound_numbers_checker/builds/$1
mkdir -p "$D"
for f in cut.py SOUND.md cues.tsv music.tsv coverage.tsv ORDER.tsv BUDGET.txt COUNTS.txt rates.json budget.json SECOND-CUT.tsv SETS.tsv MUSIC-PLAN.md; do [ -f "$W/$f" ] && cp -p "$W/$f" "$D/"; done
( cd "$D" && sha256sum * > ../$1.sha256 )
TZ=America/Boise date '+%-I:%M %p' > "$D/../$1.time"
echo "$D copied at $(cat $D/../$1.time)"
python3 /home/user/workspace/dk_decisions/round7/sound_numbers_checker/scripts/whole.py "$D" || echo "NOT ONE BUILD: copy again when the writer's build has ended"
