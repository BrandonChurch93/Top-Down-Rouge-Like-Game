#!/bin/sh
# prove.sh <module> [--moment M ...]: rebuild at the three Text sizes and compare each file with main's
R=/home/user/workspace/dusk-knight; D=/home/user/workspace/tdr_r6; mod=$1; shift; cd /tmp/compose
for sc in 1 1.25 1.5; do
  case $sc in 1) tag="";; 1.25) tag=_t125;; 1.5) tag=_t150;; esac
  rm -rf layouts/$mod
  DK_REPO=$D nice -n 19 python3 make.py $mod --text-scale $sc --no-render --no-board "$@" > /tmp/prove_${mod}_$sc.log 2>&1
  same=0; diff=0; new=0
  for f in layouts/$mod/*.json; do b=$(basename $f .json)
    if git -C $R cat-file -e origin/main:research/round7/compose/layouts/$mod/$b$tag.json 2>/dev/null; then
      if git -C $R show origin/main:research/round7/compose/layouts/$mod/$b$tag.json | cmp -s - $f; then same=$((same+1)); else diff=$((diff+1)); echo "DIFF $b$tag"; fi
    else new=$((new+1)); mkdir -p new/$mod; cp $f new/$mod/$b$tag.json; fi
  done
  echo "$mod at $sc: same $same, differ $diff, new $new; errors $(grep -c '^ERROR' /tmp/prove_${mod}_$sc.log); $(grep -E 'layout file' /tmp/prove_${mod}_$sc.log | cut -c1-120)"
done
