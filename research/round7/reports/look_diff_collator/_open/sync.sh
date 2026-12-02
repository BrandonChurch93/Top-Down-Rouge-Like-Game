#!/bin/bash
# copies new or changed OPEN*.md texts into _open/snap; prints what came
W=/home/user/workspace/dk_decisions/round7/look_diff_collator
for f in $(find /home/user/workspace/dk_compose/out -maxdepth 3 -iname 'OPEN*.md' 2>/dev/null | sort); do
  s=$(echo $f | sed 's#.*/out/##; s#/#__#g')
  if [ ! -f $W/_open/snap/$s ]; then st=NEW; elif ! cmp -s $f $W/_open/snap/$s; then st=CHANGED; else continue; fi
  cp $f $W/_open/snap/$s; echo "$st $s $(wc -l < $f) lines $(wc -c < $f) bytes $(TZ=America/Boise date -r $f '+%-I:%M %p')"
done
