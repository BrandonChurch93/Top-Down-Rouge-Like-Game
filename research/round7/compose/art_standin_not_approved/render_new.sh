#!/bin/sh
# render_new.sh <module> <moment>...: render each new moment at the three Text sizes, keep the pictures and the PASS or MISS lines
D=/home/user/workspace/tdr_r6; mod=$1; shift; cd /tmp/compose
for sc in 1 1.25 1.5; do
  for mo in "$@"; do
    rm -rf out/$mod
    DK_REPO=$D nice -n 19 python3 make.py $mod --moment $mo --text-scale $sc --no-board > /tmp/render_${mod}_${mo}_$sc.log 2>&1
    mkdir -p pics/$mod/$sc; cp out/$mod/* pics/$mod/$sc/ 2>/dev/null
    echo "$mod $mo at $sc: $(grep -cE '^\s*MISS' /tmp/render_${mod}_${mo}_$sc.log) MISS lines; $(tail -1 /tmp/render_${mod}_${mo}_$sc.log | cut -c1-110)"
  done
done
