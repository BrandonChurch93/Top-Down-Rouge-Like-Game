#!/bin/bash
# cycles until the MT clock passes $1 (HHMMSS)
cd /home/user/workspace/dk_decisions/round7/look_diff_collator
while [ $(TZ=America/Boise date +%H%M%S) -lt $1 ]; do
  r=$(bash _watch2.sh 45 | head -1)
  if [ "$r" != "no change" ]; then echo "$(TZ=America/Boise date +%H:%M:%S) $r" | cut -c1-300; bash _cycle.sh 2>&1 | grep -E "bad ids|K unmerged|questions" | cut -c1-200; python3 _open/chk.py 0; fi
done
echo END $(TZ=America/Boise date +%H:%M:%S)
