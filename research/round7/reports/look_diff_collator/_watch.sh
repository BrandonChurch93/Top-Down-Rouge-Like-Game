#!/bin/bash
# waits until a DIFF.md differs from its snapshot, a new one appears, or the limit (seconds) passes
W=/home/user/workspace/dk_decisions/round7/look_diff_collator
lim=${1:-200}; t=0
while :; do
  ch=""
  for f in /home/user/workspace/dk_compose/out/*/look/DIFF.md; do
    s=$(basename $(dirname $(dirname $f)))
    case $s in _example*|examples|proof) continue;; esac
    if [ ! -f $W/_snap/$s.md ]; then ch="$ch NEW:$s"; elif ! cmp -s $f $W/_snap/$s.md; then ch="$ch CHANGED:$s"; fi
  done
  if [ -n "$ch" ]; then echo "$ch"; TZ=America/Boise date; exit 0; fi
  [ $t -ge $lim ] && break
  sleep 15; t=$((t+15))
done
echo "no change"; TZ=America/Boise date
