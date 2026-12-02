#!/bin/bash
# writes section 1 of the digest from _counts.tsv and the files on disk
W=/home/user/workspace/dk_decisions/round7/look_diff_collator
O=/home/user/workspace/dk_compose/out
cd $O
{
echo "## 1. Files read"
echo
have=0; miss=""
echo "| Screen | Path | Lines | Writer's own counts by letter | Time in its header (MT) | File's clock time (MT) |"
echo "| --- | --- | --- | --- | --- | --- |"
for d in */; do d=${d%/}; case $d in _example*|examples|proof) continue;; esac
  f=$d/look/DIFF.md
  if [ -f $f ]; then have=$((have+1))
    c=$(awk -F'\t' -v s=$d '$1==s{print $2}' $W/_counts.tsv); t=$(awk -F'\t' -v s=$d '$1==s{print $3}' $W/_counts.tsv)
    [ -z "$c" ] && c="NOT YET READ INTO THIS DIGEST" && t=""
    echo "| $d | \`$O/$f\` | $(wc -l < $f) | $c | $t | $(TZ=America/Boise date -r $f '+%-I:%M %p') |"
  else miss="$miss $d"; fi
done
echo
echo "- MEASURED: $have of 47 screen folders under \`$O\` hold a \`look/DIFF.md\` at $(TZ=America/Boise date '+%-I:%M %p MT'). Not counted as screens: \`_example_parts\`, \`_example_pause\`, \`_example_store\`, \`examples\`, \`proof\`."
n=$(echo $miss | wc -w)
echo "- MEASURED: $n screens have no \`DIFF.md\` yet: $(echo $miss | sed 's/ /, /g')."
} > $W/_parts/01.md
