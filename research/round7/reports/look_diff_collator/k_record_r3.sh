#!/bin/sh
# usage: trial3.sh <out folder> <script folder>
R=/home/user/workspace/dk_decisions/round7/lead/farm/r3
cd "$2" && nice python3 -B k_measure.py --compose /home/user/workspace/dk_compose --out "$1" --names-as research/round7/compose/k-measure --rebuild none --rasters --round $R --layouts-by-size $R/layouts --sent 100,125,150 --lays /tmp/look_diff_collator/lay --lay-tool /home/user/workspace/dk_compose/lay.py --first-record /home/user/workspace/dk_decisions/round7/look_diff_collator/first_record/k_measure.tsv --snapshot 'round 3, epoch 1796198952 (1:09:12 AM MT, Wed Dec 2, 2026); `compose.py` md5 4502097299c00e9373bf95fb7da7092b; `parts/parts.json` md5 c16bba823d4435c44a3fb046298f8582; `lay.py` md5 a0ad6bbcd0649731ca8005f604d6944c (STATED in `research/round7/lead/farm/r3/SNAPSHOT.txt`)'
echo "exit code $?"
