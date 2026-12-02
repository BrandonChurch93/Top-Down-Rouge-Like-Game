#!/bin/bash
# reads lines: KEY x0 y0 x1 y1 name
cd /home/user/workspace/dk_decisions/round7/look_measurer_upright_run
while read k a b c d n; do [ -z "$k" ] && continue; ./r.sh $k $a $b $c $d $n ${MAXP:-1000000} | sed 's/px per pt.*//'; done
nice python3 q.py crops/*.png
