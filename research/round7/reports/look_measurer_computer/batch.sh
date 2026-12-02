#!/bin/sh
# usage: batch.sh "KEY x0 y0 x1 y1 name" ...
cd /home/user/workspace/dk_decisions/round7/look_measurer_computer
for a in "$@"; do nice python3 rc.py $a 2>&1 | grep -o 'crops/.*' ; done
