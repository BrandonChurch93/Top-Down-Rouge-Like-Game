#!/bin/bash
# waits until an OPEN*.md differs from its snapshot or a new one appears, or the limit (seconds) passes
W=/home/user/workspace/dk_decisions/round7/look_diff_collator
lim=${1:-600}; t=0
while :; do
  ch=""
  for f in $(find /home/user/workspace/dk_compose/out -maxdepth 3 -iname 'OPEN*.md' 2>/dev/null); do
    s=$(echo $f | sed 's#.*/out/##; s#/#__#g')
    if [ ! -f $W/_open/snap/$s ]; then ch="$ch NEWOPEN:$s"; elif ! cmp -s $f $W/_open/snap/$s; then ch="$ch OPEN:$s"; fi
  done
  if [ -n "$ch" ]; then echo "$ch"; TZ=America/Boise date; exit 0; fi
  [ $t -ge $lim ] && break
  sleep 20; t=$((t+20))
done
echo "no change"; TZ=America/Boise date
