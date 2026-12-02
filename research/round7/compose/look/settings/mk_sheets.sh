#!/bin/bash
# makes the look sheets of Settings: reference beside the composed 100% picture
cd /home/user/workspace/dk_compose
R="/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 "
L="/home/user/workspace/dk_decisions/round6/review2/late_changes_checker/clean/"
S=/home/user/workspace/dk_decisions/round7/lead/g2/look/sbs.py
one(){ nice python3 $S "$1" "out/settings/$2_$3.webp" $3 "out/settings/look/$2_$3.jpg" --label "$4 | $2 $3"; }
for m in group_save:m1 save_from_pause:m8 save_cannot_save:m6 group_display:m6 scrolled_list:m6 save_read_only:m7; do
  mo=${m%%:*}; k=${m##*:}
  one "${R}UI69-3_${k}_c take 2 - Clean - 794x1741.webp" $mo upright_phone "R6 UI69-3_${k}_c take 2"
  one "${R}UI69-4_${k} take 2 - Clean - 1846x852.webp" $mo sideways_phone "R6 UI69-4_${k} take 2"
done
one "${R}UI69-2_m8 - Clean - 1448x1086.webp" save_from_pause ipad "R6 UI69-2_m8"
one "${R}UI69-2_m8 - Clean - 1448x1086.webp" group_save ipad "R6 UI69-2_m8 (carried: no m1 on the iPad in Round 6)"
for mo in save_cannot_save group_display scrolled_list; do one "${R}UI69-2_m6 take 2 - Clean - 1448x1086.webp" $mo ipad "R6 UI69-2_m6 take 2"; done
one "${R}UI69-1_m8 - Clean - 1672x941.webp" save_from_pause computer "R6 UI69-1_m8"
one "${L}UI34-1/m1.jpg" group_save computer "R5 UI34-1 m1"
one "${L}UI34-1/m6.jpg" save_cannot_save computer "R5 UI34-1 m6"
one "${L}UI34-1/m6.jpg" group_display computer "R5 UI34-1 m6"
one "${L}UI34-1/m7.jpg" save_read_only computer "R5 UI34-1 m7"
# P2C-82 (a), (b): the two tooltips on the sideways phone
one "${R}UI69-4_m8 take 2 - Clean - 1846x852.webp" save_from_pause_reason sideways_phone "R6 UI69-4_m8 take 2 (no tooltip painted)"
one "${R}UI69-4_m1 take 2 - Clean - 1846x852.webp" save_export_done sideways_phone "R6 UI69-4_m1 take 2 (no tooltip painted)"
