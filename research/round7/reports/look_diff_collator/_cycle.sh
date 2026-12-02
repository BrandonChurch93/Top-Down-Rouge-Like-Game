#!/bin/bash
# one pass: digest kept current (until 10:40 PM MT), OPEN files gathered
W=/home/user/workspace/dk_decisions/round7/look_diff_collator; cd $W
hm=$(TZ=America/Boise date +%H%M)
if [ "$hm" -lt 2241 ]; then
  bash _sync.sh | grep -E '^(NEW|CHANGED)' | tr '\n' ';'; echo
  bash _build.sh | tr '\n' ' '; head -1 _tools/fix02.log; tail -1 _parts/03.md | sed 's/.*read them in the file): /K unmerged: /'
fi
bash _open/sync.sh
python3 _open/ogen.py
TZ=America/Boise date
