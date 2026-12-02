#!/bin/bash
# copies new or changed DIFF.md texts into _snap and keeps _counts.tsv; prints what changed
W=/home/user/workspace/dk_decisions/round7/look_diff_collator
O=/home/user/workspace/dk_compose/out
cd $O
for f in */look/DIFF.md; do s=${f%%/*}
  case $s in _example*|examples|proof) continue;; esac
  if [ ! -f $W/_snap/$s.md ]; then st=NEW; elif ! cmp -s $f $W/_snap/$s.md; then st=CHANGED; else continue; fi
  if [ $st = CHANGED ]; then echo "--- $s: new or changed lines:"; diff $W/_snap/$s.md $f | grep '^>' | cut -c1-${CUT:-260} | head -n ${MAXL:-14}; fi
  cp $f $W/_snap/$s.md; echo "$st $s $(wc -l < $f) lines"
  c=$(awk '/^## Counts/{f=1;next} f&&NF{print;exit}' $f | tr '\t' ' ' | cut -c1-200)
  h=$(head -8 $f | grep -oE '[0-9]{1,2}:[0-9]{2}( to [0-9]{1,2}:[0-9]{2})? PM' | head -1)
  if [ -n "$c" ]; then grep -v "^$s	" $W/_counts.tsv > $W/_counts.tmp; printf '%s\t%s\t%s\n' "$s" "$c" "${h:-not written}" >> $W/_counts.tmp; mv $W/_counts.tmp $W/_counts.tsv
  elif ! grep -q "^$s	" $W/_counts.tsv; then printf '%s\t%s\t%s\n' "$s" "none written (see my count below the table)" "${h:-not written}" >> $W/_counts.tsv
  else awk -F'\t' -v s=$s -v h="$h" 'BEGIN{OFS="\t"} $1==s&&h!=""{$3=h} {print}' $W/_counts.tsv > $W/_counts.tmp; mv $W/_counts.tmp $W/_counts.tsv; echo "  (no Counts section; row kept: $(grep "^$s	" $W/_counts.tsv | cut -f2 | cut -c1-80))"; fi
done
