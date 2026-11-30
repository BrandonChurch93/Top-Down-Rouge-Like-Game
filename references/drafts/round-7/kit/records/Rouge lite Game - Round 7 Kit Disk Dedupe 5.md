# Disk dedupe 5 (Job 15)

painter_ab, 09:17 MT, Mon Nov 30 2026. Labels: MEASURED = read by code from our disk now. Scratch: `/dev/shm/pab15/` (walk.py, ana.py, link.py).

## Method

- MEASURED: walked /home/user/workspace and /home/user/.perplexity/attachments without following symlinks: 53548 regular files of 32 KiB (32,768 B) or more. Files were grouped by size, and only size groups with more than one inode were hashed (1293 inodes). A group counts when the same sha256 sits on more than one inode. Bytes freed = size x (inodes - 1).
- Not walked (standing rules): every .git folder, game/references/approved, any folder named key, keys or blind*, r6/state/keys, r6/kit/blind, r6/tmp/blind, r6/tmp/c1key, r6/tmp/fkey, r6/packets and x_kbb_packetG_seat. Packet folders inside game/research and r6/kit were hashed by code (no picture opened); their groups are left out of Part B and not named below.

## Total (MEASURED)

- 371 groups; 57,640,888 B could be freed by linking (all types, all places).

## By pair of top folders, two levels deep (MEASURED)

| folders in the group | bytes freed by linking |
|---|---|
| game/references + rr-deploy/r5 + rr5-deploy/r5 | 11,379,163 |
| game/research + r6/run-tools + r6/state | 11,343,084 |
| game/research | 7,145,641 |
| r6/kit | 6,450,226 |
| attachments/33192245fb3e41e4a7399c94bbd610fd + r6/kit + r6/tmp | 4,351,547 |
| attachments/a7ae60f27a3843d681d54dc42a23328b + game/research + r6/tk | 3,171,844 |
| r6/build15-prep + r6/tmp + rr6-deploy/assets6 | 3,102,197 |
| game/references + r6/build15-prep + r6/clean + r6/tmp + rr6-deploy/assets6 | 2,171,722 |
| game/references + r6/inbox | 1,460,948 |
| blender-test/kit + blender-test/site + blender-test/workB + blender-test/work_r4 + game/research + motion-test/art | 1,000,862 |
| r6/preview | 801,648 |
| game/research + r6/run-tools + r6/sweep | 531,096 |
| game/references + r6/kit | 489,505 |
| game/research + r6/run-tools | 412,566 |
| r6/build15-prep + r6/spec | 394,050 |
| r3/tmp | 387,972 |
| game/references + r5/clean + r6/clean | 386,712 |
| game/research + r6/code + r6/run-tools | 313,066 |
| game/references + rr-deploy/r4 + rr-pagea/r4 | 293,282 |
| r3/spec + r3/tmp + r6/keep | 222,154 |
| game/research + r6/run-tools + r6/tools | 190,212 |
| game/research + motion-test/art | 176,224 |
| blender-test/site + game/research + motion-test/art | 120,530 |
| game/research + r3/briefs | 117,285 |
| blender-test/stage + game/research | 101,571 |
| blender-test/site + bt-deploy/src + game/research | 97,258 |
| game/research + r6/run-tools + r6/spec | 96,482 |
| blender-test/stage + blender-test/workB + blender-test/work_r4 | 92,268 |
| game/research + motion-test/src + mt-deploy/src | 88,770 |
| blender-test/stage + blender-test/workB | 83,302 |
| rr-src + rr5-deploy | 68,209 |
| blender-test/stage | 65,894 |
| rr-deploy + rr-src/r3_backup | 61,897 |
| attachments/6479d47b7b1342b1a2bc20459f66d892 + attachments/ea6726934f9e48e080053cf695dbcf6d | 57,118 |
| attachments/bd5f4844a0b74982857b339eb9e91e5b + r6/inbox | 51,200 |
| attachments/3a7eb82971aa4235a2adc732f1545822 + r6/inbox | 51,200 |
| attachments/5d96879d49d74b0bbfcd9d3fa0193657 + attachments/a77bbdb86f1448b5bcb651a3fa5c2c3d | 51,200 |
| attachments/2355df1332bc4d7a9d74dcb597512288 + attachments/4af9930065d54e9cbd5e32562f15e9d7 | 51,200 |
| r3/tools + r6/keep | 49,223 |
| blender-test/stage + blender-test/work_r4 | 44,156 |
| game/research + r6/q7 | 42,810 |
| rr-src/r3_backup + rr-src/site4old | 40,614 |
| r6 + r6/verify | 32,980 |

## Under the rule of Part B (MEASURED)

| status | bytes (size x (inodes - 1)) |
|---|---|
| type | 15,274,120 |
| meets the rule | 14,872,069 |
| folder | 11,749,695 |
| packet or blind path (left out) | 7,299,241 |
| rr6-deploy (read-only to me) | 5,273,919 |
| recent | 3,171,844 |

- Groups that meet the rule: 13,427,377 B could actually be freed, because a game/ path is never unlinked and an attachment path is never linked over (game-only groups free 0).
- Two more holds of mine, on top of root's rule: paths under rr6-deploy (read-only to me) and packet or blind paths are left out whole. Paths under r5/, rr-deploy/r5 and rr5-deploy/r5 are skipped one by one (standing rule: never change a Round 5 file): 507 paths, about 11,765,875 B (11,379,163 B in the r5 deploy copies and 386,712 B in r5/clean).
- Done: 42 links, 2,341,496 B (sum of sizes; see DISK-DEDUPE-5.tsv). game status --porcelain was the same before and after (0 bytes both times).

## 15 largest groups (MEASURED)

| bytes freed | size | inodes | Part B | paths (first 3) |
|---|---|---|---|---|
| 11,343,084 | 5,671,542 | 3 | type | `game/research/round6/run-tools/state/landed.json`<br>`r6/run-tools/state/landed.json`<br>`r6/state/landed-build13-reader-baseline.json` |
| 3,355,951 | 3,355,951 | 2 | packet or blind path (left out) | (packet or blind paths, not named) |
| 3,171,844 | 3,171,844 | 2 | recent | (packet or blind paths, not named) |
| 3,137,639 | 3,137,639 | 2 | packet or blind path (left out) | (packet or blind paths, not named) |
| 2,980,682 | 2,980,682 | 2 | folder | (packet or blind paths, not named) |
| 2,546,008 | 2,546,008 | 2 | folder | `r6/kit/land2/raw/Rouge lite Game - Round 7 Kit K30 Take 1 Raw - 1536x1024.png`<br>`r6/kit/look/K30_t1/cuts/Handover/K30_t1/Rouge lite Game - Round 7 Kit K30 Take 1 Raw - 1536x1024.png`<br>`r6/kit/look/K30_t1/K30_t1/Rouge lite Game - Round 7 Kit K30 Take 1 Raw - 1536x1024.png` |
| 2,171,722 | 2,171,722 | 2 | rr6-deploy (read-only to me) | `rr6-deploy/assets6/evidence/UI86-4_m3_c_t2.webp`<br>`rr6-deploy/assets6/evidence/UI86-4_m3_c_t1.webp`<br>`game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI86-4_m3_c take 2 - Clean - 1844x853.webp` |
| 1,972,980 | 1,972,980 | 2 | folder | `r6/kit/land2/raw/Rouge lite Game - Round 7 Kit K08 Take 1 Raw - 1671x941.png`<br>`r6/kit/look/K08_t1/cuts/Handover/Rouge lite Game - Round 7 Kit K08 Take 1 Raw - 1671x941.png`<br>`r6/kit/look/K08_t1/raw/Rouge lite Game - Round 7 Kit K08 Take 1 Raw - 1671x941.png` |
| 1,931,238 | 1,931,238 | 2 | folder | `r6/kit/land2/raw/Rouge lite Game - Round 7 Kit K09 Take 1 Raw - 1672x941.png`<br>`r6/kit/look/K09_t1/Handover/Rouge lite Game - Round 7 Kit K09 Take 1 Raw - 1672x941.png`<br>`r6/kit/look/K09_t1/Rouge lite Game - Round 7 Kit K09 Take 1 Raw - 1672x941.png` |
| 1,370,865 | 1,370,865 | 2 | folder | (packet or blind paths, not named) |
| 444,464 | 222,232 | 3 | rr6-deploy (read-only to me) | `rr6-deploy/assets6/shown/FX13-5_m3_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX13-5_m1_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX13-5_m2_c_t1.jpg` |
| 418,706 | 209,353 | 3 | rr6-deploy (read-only to me) | `rr6-deploy/assets6/shown/FX14-2_m2_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX14-2_m3_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX14-2_m1_c_t1.jpg` |
| 417,672 | 208,836 | 3 | rr6-deploy (read-only to me) | `rr6-deploy/assets6/shown/FX13-2_m2_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX13-2_m1_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX13-2_m3_c_t1.jpg` |
| 406,870 | 203,435 | 3 | rr6-deploy (read-only to me) | `rr6-deploy/assets6/shown/FX14-3_m2_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX14-3_m1_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX14-3_m3_c_t1.jpg` |
| 406,754 | 203,377 | 3 | rr6-deploy (read-only to me) | `rr6-deploy/assets6/shown/FX13-6_m1_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX13-6_m2_c_t1.jpg`<br>`rr6-deploy/assets6/shown/FX13-6_m3_c_t1.jpg` |
