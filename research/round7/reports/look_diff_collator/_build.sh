#!/bin/bash
# rebuilds DIGEST.md from the snapshots in _snap (text only; no pictures)
W=/home/user/workspace/dk_decisions/round7/look_diff_collator
cd $W
bash _s1.sh
python3 _tools/fix02.py > _tools/fix02.log
cp _parts/03_hand.md _parts/03.md
python3 _tools/kcount.py >> _parts/03.md
python3 _tools/gen.py > _tools/gen.log 2>&1
cp _parts/10b_hand.md _parts/10b.md
python3 _tools/splitrows.py _parts/0[1-9].md _parts/10.md _parts/10b.md
NOW=$(TZ=America/Boise date '+%-I:%M %p MT')
{ sed "s/^Kept by the look DIFF collator.*/Kept by the look DIFF collator (\`\/root\/look_diff_collator\`), Mon Nov 30, 2026. This copy written $NOW./" _parts/00.md
  for n in 01 02 03 04 05 06 07 08 09 10; do cat _parts/$n.md; echo; done; cat _parts/10b.md; } > DIGEST.md
awk 'length>400{c++} END{print "lines over 400:", c+0}' DIGEST.md; wc -lc DIGEST.md
