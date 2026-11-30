# DISK-PLAN-3 (Job 20)

painter_ab, Mon Nov 30 2026; clock read 10:00:13 MT (TZ=America/Boise date). A plan only: nothing was deleted, moved or linked. Labels: MEASURED = read by code from the disk now; STATED = from a named file; UNKNOWN = not known. Scratch: /dev/shm/pab20/ (walk.py, dup.py, tarm.py, ana3.py, write.py).

## Top line

| | bytes |
|---|---:|
| Free on / now (df -B1, read 10:00:06 MT; 1,356,218,368 at 09:59:01 MT) | 1,356,140,544 |
| The plan frees on / (all 1,718 disk rows) | 114,421,760 |
| Of which rows I am sure of | 34,697,216 |
| Of which rows that need your eye | 79,724,544 |
| Free after the whole plan | 1,470,562,304 |
| Needed for landing 18 by 2C | 1,739,329,719 |
| Needed without the proof rows | 1,590,951,994 |

MEASURED: the plan does NOT reach 1,739,329,719 B (short by 268,767,415 B). It does NOT reach 1,590,951,994 B either (short by 120,389,690 B). The sure rows alone leave 1,390,837,760 B.

/dev/shm is a separate tmpfs (MEASURED: df shows it as tmpfs, 4,172,140,544 B, 3,370,414,080 B free at 10:00:13 MT). Deleting there frees memory, not one byte of /. Its 1,737 redundant rows (409,956,352 B) are in the .tsv after the disk rows, with their own running total; they count 0 toward the targets.

## Method (MEASURED)

- I walked /home/user/workspace, /dev/shm and /home/user/.perplexity/attachments without following symlinks: 82,554 regular files. For each I recorded the inode, the link count, the size and the blocks.
- Pruned, not walked: every .git; game/references/approved; any folder named key or keys or starting blind; r6/state/keys; r6/kit/blind; r6/tmp/blind; r6/tmp/c1key; r6/tmp/fkey; /home/user/.cache.
- Way 1, byte-identical files: I grouped files of 4,096 B or more by size and took sha256 of every inode in a size group of two or more (6,497 inodes).
- Way 2, unpacked copies: I read the members of 218 tars in memory (none extracted) and matched each member by sha256 against loose files of the same size. 2,800 loose inodes matched.
- Which copy stays: one that cannot be listed stays first (under game/ or rr6-deploy/, a 2C path, an inbox tar). Then the highest place in the order game/, r6/kit/inbox/, r6/kit/, r6/, rr6-deploy/, r5/, rr5-deploy/, rr-deploy/, other, attachments, /dev/shm. A disk file is never listed against a copy that sits only in /dev/shm.
- Bytes freed: the inode's blocks x 512, and only when every link of that inode is on that row (link count = links found in the walk). Otherwise 0. Rows that would free 0 are not listed (files hard-linked to a copy that stays).
- Never listed: anything under game/, rr6-deploy/ or r6/kit/land2/; every present-path and tar named in STAGE-PLAN-2C.tsv; every r6/kit/inbox tar; anything whose path holds packet, x_kbb, blind, /dev/shm/seat*, r6/inbox/pp_*, r6/verify/pp* or r6/kit/pack/.
- Added as caches: __pycache__ folders outside game/, r5/, blender-test/ and motion-test. Python writes them again from the .py beside them on the next import.
- Rows under r5/, rr-deploy/, rr5-deploy/, blender-test/, motion-test and the deploy folders appear only as exact sha256 duplicates of a file that stays.

Disclosure: the size-group hashing in way 1 also read, by code, same-size files inside packet and seat folders (r6/packets, r6/kit/packets, inbox/x_kbb_packet*, /dev/shm/seatF_*, /dev/shm/seatG). Nothing was opened, printed or kept from them except the sha256 in /dev/shm/pab20/hash.json, and their groups were dropped. Packet tars were not read in way 2.

## Sure, or your eye

- Sure: the copy that stays is on disk, under game/, r6/kit/inbox/, r6/kit/land2/ or another r6/kit file. The row is a loose copy in r6/kit/look, r6/kit/inbox (an unpacked member of an inbox tar), r6/inbox, r6/sweep, r6/review, r6/tmp, or a __pycache__.
- Your eye: everything under r5/, rr-deploy/, rr5-deploy/, rr-pagea/, rr-src/, blender-test/, motion-test*, mt-deploy/, bt-deploy/, r3/, r4/, round*, r6/deliver* (I write nothing there), r6/preview/site, r6/build15-prep (held by Job 13 rule 1), r6/state/, r6/run-tools/ and r6/code/tools; every code file (.py .js .html .css .sh), which a tool may load by path; every row whose staying copy is a tar outside game/ and r6/kit/inbox (r6/outbox, r6/stage14); every attachment; every order, brief, form or Desk Note.

## By folder (disk rows, MEASURED)

| folder | rows | bytes freed | of which sure |
|---|---:|---:|---:|
| r6/deliver | 93 | 26,398,720 | 0 |
| r6/kit/inbox | 105 | 20,275,200 | 19,566,592 |
| rr-deploy/r5/c | 253 | 12,013,568 | 0 |
| r6/kit/look | 41 | 11,165,696 | 11,153,408 |
| r6/kit/proofs | 2 | 6,549,504 | 0 |
| r6/run-tools/state | 5 | 5,709,824 | 0 |
| r6/state | 4 | 5,701,632 | 0 |
| r6/stage14/final-read | 5 | 4,730,880 | 0 |
| r6/run-tools/authors | 196 | 2,785,280 | 0 |
| r6/code | 134 | 1,748,992 | 0 |
| r3/refs | 2 | 1,560,576 | 0 |
| r6/preview/site | 49 | 1,474,560 | 0 |
| r5/prompts | 146 | 1,220,608 | 0 |
| r6/tmp/edge0148 | 7 | 999,424 | 0 |
| r6/inbox/cutouts_all | 52 | 946,176 | 946,176 |
| r6/run-tools/sweep | 36 | 761,856 | 0 |
| attachments | 47 | 741,376 | 0 |
| r6/prompts | 82 | 688,128 | 688,128 |
| r3/tmp | 2 | 503,808 | 0 |
| r6/spec | 3 | 458,752 | 49,152 |
| r6/build15-prep/fixtures | 5 | 450,560 | 0 |
| r3/prompts | 53 | 434,176 | 0 |
| r6/tools/__pycache__ | 1 | 339,968 | 339,968 |
| r6/code/__pycache__ | 1 | 323,584 | 323,584 |
| r6/build15-prep/stage-live | 21 | 303,104 | 0 |
| r6/sweep/boxes | 32 | 299,008 | 299,008 |
| r6/run-tools | 15 | 245,760 | 0 |
| r6/run-tools/review | 28 | 237,568 | 0 |
| r6/run-tools/follow-up | 13 | 212,992 | 0 |
| r6/inbox/cutouts | 9 | 204,800 | 204,800 |
| 98 smaller folders | 276 | 4,935,680 | 1,126,400 |

## The 40 largest disk rows (all rows: DISK-PLAN-3.tsv)

| # | path | bytes freed | running total | how proved | sure or eye |
|---|---|---:|---:|---|---|
| d1 | `r6/run-tools/state/landed.json` | 5,672,960 | 5,672,960 | byte-identical by sha256 869469317e3a7cb5d0e4ed1186ff289e770c5d7b5090855815cf69d6dff9579c to game/research/round6/run-tools/state/landed.json, which stays | eye |
| d2 | `r6/state/landed-build13-reader-baseline.json` | 5,672,960 | 11,345,920 | byte-identical by sha256 869469317e3a7cb5d0e4ed1186ff289e770c5d7b5090855815cf69d6dff9579c to game/research/round6/run-tools/state/landed.json, which stays | eye |
| d3 | `r6/kit/proofs/floor-b/kitcut_ii/floor.iron.webp` | 3,686,400 | 15,032,320 | unpacked copy: sha256 d5a0ec73ffe529c3458bcabb8ff5c6cadcc9050c5d3998782ba131d154a35c4b equal to member "kitcut_ii/floor.iron.webp" of r6/outbox/r7/R7_Floor_b_Parts_i_and_ii.tar, which stays | eye |
| d4 | `r6/kit/proofs/floor-b/kitcut_i/floor.iron.webp` | 2,863,104 | 17,895,424 | unpacked copy: sha256 fed233d5279e87d8e2f0da55ece98ada8035264792ea2342a6496fb457e1745e equal to member "kitcut_i/floor.iron.webp" of r6/outbox/r7/R7_Floor_b_Parts_i_and_ii.tar, which stays | eye |
| d5 | `r6/kit/look/K30_t1/K30_t1/Rouge lite Game - Round 7 Kit K30 Take 1 Raw - 1536x1024.png`; `r6/kit/look/K30_t1/cuts/Handover/K30_t1/Rouge lite Game - Round 7 Kit K30 Take 1 Raw - 1536x1024.png` | 2,547,712 | 20,443,136 | byte-identical by sha256 40b085f9dbc4ba896b034718b14ac53a1adcd6f89146efb96ec8f91da1374487 to r6/kit/land2/raw/Rouge lite Game - Round 7 Kit K30 Take 1 Raw - 1536x1024.png, which stays | sure |
| d6 | `r6/kit/look/K08_t1/cuts/Handover/Rouge lite Game - Round 7 Kit K08 Take 1 Raw - 1671x941.png`; `r6/kit/look/K08_t1/raw/Rouge lite Game - Round 7 Kit K08 Take 1 Raw - 1671x941.png` | 1,974,272 | 22,417,408 | byte-identical by sha256 e166facc67b31e8a08ec3731e11c4c21dfa5ad626ed408aa57a6942b6b506d7d to r6/kit/land2/raw/Rouge lite Game - Round 7 Kit K08 Take 1 Raw - 1671x941.png, which stays | sure |
| d7 | `r6/kit/look/K09_t1/Handover/Rouge lite Game - Round 7 Kit K09 Take 1 Raw - 1672x941.png`; `r6/kit/look/K09_t1/Rouge lite Game - Round 7 Kit K09 Take 1 Raw - 1672x941.png` | 1,933,312 | 24,350,720 | byte-identical by sha256 4ee92cb879c43e9bad80451a0cbdaa7652f5120df559258363397c871ea0dbc6 to r6/kit/land2/raw/Rouge lite Game - Round 7 Kit K09 Take 1 Raw - 1672x941.png, which stays | sure |
| d8 | `r6/stage14/final-read/reassigned-11/painter_ef/Rouge lite Game - Round 6 AT93 Sheet - 1500x3912.jpg` | 1,511,424 | 25,862,144 | unpacked copy: sha256 f1857c7d48ebaa0d8e2b320c2df155619aa0924c2980b3d84a3d0a9d8e5821d8 equal to member "Rouge lite Game - Round 6 AT93 Sheet - 1500x3912.jpg" of r6/stage14/final-read/reassigned-13/BUILD14-final-look_developer_a.tar, which stays | eye |
| d9 | `r6/kit/inbox/rev4/proofs/dull_purple_blight_body/control.raw.png` | 1,372,160 | 27,234,304 | unpacked copy: sha256 255255d23c9caf96e358164755db50a43b769bbf9f8bb18490420e7220949d8c equal to member "regression/dull_purple_blight_body/control.raw.png" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d10 | `r6/kit/inbox/rev4/proofs/noisy_key_250-4-250/control.raw.png` | 1,372,160 | 28,606,464 | unpacked copy: sha256 1d55677200d993ea22b108f1c06a1ccc45720e90772580f515ec8541724b6849 equal to member "regression/noisy_key_250-4-250/control.raw.png" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d11 | `r6/kit/inbox/rev4/inputs/diagnostic_cuts/K13_t1/button.gold.webp` | 1,327,104 | 29,933,568 | unpacked copy: sha256 d6e4ab7f043fd85ee7c2ea09a8a3083a679b6a41ae1950a90b429253743525d7 equal to member "inputs/controls/diagnostic_cuts/K13_t1/button.gold.webp" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d12 | `r6/deliver/Rouge lite Game - Round 6 AT175 Sheet - 1500x3022.jpg`; `r6/stage14/final-read/reassigned-1/painter_ef/Rouge lite Game - Round 6 AT175 Sheet - 1500x3022.jpg` | 1,228,800 | 31,162,368 | unpacked copy: sha256 d517d873b8de6c749f35e103134bd5c4539fa0e4f5fce8025a275a9770d04d64 equal to member "Rouge lite Game - Round 6 AT175 Sheet - 1500x3022.jpg" of r6/stage14/final-read/reassigned-2/BUILD14-final-horse_builder_a.tar, which stays | eye |
| d13 | `r6/kit/inbox/rev4/inputs/diagnostic_cuts/K13_t1/button.iron.webp` | 1,228,800 | 32,391,168 | unpacked copy: sha256 5f0f1dba60443dad0aa3f2b4c3cf6499ea6f11c4f5c5260d041d8e9b5ee4ef46 equal to member "inputs/controls/diagnostic_cuts/K13_t1/button.iron.webp" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d14 | `r6/kit/inbox/rev4/proofs/even_grain_floor/control.raw.png` | 1,163,264 | 33,554,432 | unpacked copy: sha256 76584d7a71577afc1981c87d5befeaa0d01f576ad9a8a692a2c043b48f221d4b equal to member "regression/even_grain_floor/control.raw.png" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d15 | `r6/kit/inbox/rev4/proofs/floor_with_dark_corner/control.raw.png` | 1,163,264 | 34,717,696 | unpacked copy: sha256 1e8ebe6f1f9ae69033922da531f859306b6688cb019d43345fa9c0b984e92d7a equal to member "regression/floor_with_dark_corner/control.raw.png" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d16 | `r6/stage14/final-read/reassigned-8/painter_ef/Rouge lite Game - Round 6 AT169 Sheet - 1500x2802.jpg` | 1,093,632 | 35,811,328 | unpacked copy: sha256 3757e6046f0b526155e4d2a9ed8123e448d236218627d51a66056698dbd004c9 equal to member "Rouge lite Game - Round 6 AT169 Sheet - 1500x2802.jpg" of r6/stage14/final-read/reassigned-9/BUILD14-final-look_developer_b.tar, which stays | eye |
| d17 | `r6/deliver/Rouge lite Game - Round 6 FX11 Sheet - 1500x4354.jpg` | 958,464 | 36,769,792 | unpacked copy: sha256 a54a6579946d3b543483d41ea09657d53381f904c272aaed5e1d669bb5ee231f equal to member "g1/Rouge lite Game - Round 6 FX11 Sheet - 1500x4354.jpg" of r6/deliver-build13/check/g1_check_horse_builder_a.tar, which stays | eye |
| d18 | `r6/kit/inbox/rev4/pilot/K13b_t1/unassigned.01.webp` | 942,080 | 37,711,872 | unpacked copy: sha256 fb794054330b54f4e6fbd68fc3820bf8d1bec5b4ae5ee85ed97fdb56992b92a2 equal to member "inputs/pilot/K13b_t1/unassigned.01.webp" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d19 | `r6/deliver/Rouge lite Game - Round 6 AT138 Sheet - 1500x2292.jpg`; `r6/stage14/final-read/painter_ef/Rouge lite Game - Round 6 AT138 Sheet - 1500x2292.jpg` | 856,064 | 38,567,936 | unpacked copy: sha256 8702a48668787a7c3ed33054915453b2e659879e93be284c3820181bfd16cf25 equal to member "Rouge lite Game - Round 6 AT138 Sheet - 1500x2292.jpg" of r6/stage14/final-read/reassigned-2/BUILD14-final-knight_builder_b.tar, which stays | eye |
| d20 | `r6/deliver/Rouge lite Game - Round 6 UI80 Sheet - 1500x2707.jpg`; `r6/stage14/final-read/painter_ef/Rouge lite Game - Round 6 UI80 Sheet - 1500x2707.jpg` | 835,584 | 39,403,520 | unpacked copy: sha256 ef0c96acdbc3ba56051448368487af9c543ca13d23117545b26b66c72c42f37f equal to member "Rouge lite Game - Round 6 UI80 Sheet - 1500x2707.jpg" of r6/stage14/final-read/reassigned-2/BUILD14-final-knight_builder_a.tar, which stays | eye |
| d21 | `r6/stage14/final-read/reassigned-3/painter_ef/Rouge lite Game - Round 6 AT167 Sheet - 1500x1989.jpg` | 811,008 | 40,214,528 | unpacked copy: sha256 58ec5ee982011281c1144a1e88424c0518b20c9f2830078a6b88c8ef35cd22f8 equal to member "Rouge lite Game - Round 6 AT167 Sheet - 1500x1989.jpg" of r6/stage14/final-read/reassigned-7/BUILD14-final-knight_builder_a.tar, which stays | eye |
| d22 | `r3/refs/LA2_pick.jpg` | 794,624 | 41,009,152 | unpacked copy: sha256 0aeaf1627f4fdabf05b4bad8918eee0356f5ca322097d9f04b384737c819a79b equal to member "handover/LA2_pick.jpg" of /home/user/.perplexity/attachments/869fe633515f450587b1b893364af865/HANDOVER-to-hbb.tar, which stays | eye |
| d23 | `r3/refs/LA1_pick.jpg` | 765,952 | 41,775,104 | unpacked copy: sha256 cbd5fa5d8c4b28ba92e70c644da1114b8edbce427f3c0380ba90372fdb94bf2f equal to member "handover/LA1_pick.jpg" of /home/user/.perplexity/attachments/869fe633515f450587b1b893364af865/HANDOVER-to-hbb.tar, which stays | eye |
| d24 | `r6/tmp/edge0148/edge_patches.csv` | 765,952 | 42,541,056 | unpacked copy: sha256 3b8d2f190130257bab63ae6d3dcc09c20854c62b9285440f6120c8aed79e327f equal to member "edge_patches.csv" of r6/inbox/R6_Conditional_Enemy_Edge_D0038_knight_builder_a.tar, which stays | eye |
| d25 | `r6/stage14/final-read/painter_ef/Rouge lite Game - Round 6 AT163 Sheet - 1500x2013.jpg` | 741,376 | 43,282,432 | unpacked copy: sha256 0262f11b645222c481f8fdcaaef64bac48b871cff1caa5aa15284fe1355d8ef4 equal to member "Rouge lite Game - Round 6 AT163 Sheet - 1500x2013.jpg" of r6/stage14/final-read/reassigned-2/BUILD14-final-knight_builder_b.tar, which stays | eye |
| d26 | `r6/kit/inbox/rev4/pilot/K13a_t2/button.gold.webp` | 700,416 | 43,982,848 | unpacked copy: sha256 f6c4636b7c186266a7432000db03c2d262ba429222e81a71010ab92a99373461 equal to member "inputs/pilot/K13a_t2/button.gold.webp" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d27 | `r6/deliver/Rouge lite Game - Round 6 FX12 Sheet - 1500x2944.jpg` | 667,648 | 44,650,496 | unpacked copy: sha256 5c6834221ca93ad73764ac2abeb59feee53993cada26b42d2c81c3dbe09ef42d equal to member "g1/Rouge lite Game - Round 6 FX12 Sheet - 1500x2944.jpg" of r6/deliver-build13/check/g1_check_horse_builder_a.tar, which stays | eye |
| d28 | `r6/deliver/Rouge lite Game - Round 6 AT119 Sheet - 1500x1652.jpg` | 663,552 | 45,314,048 | unpacked copy: sha256 4c0e155f847ce90b22598f881d888698af694aed60a33ce98ad26c96ecfdbde2 equal to member "Rouge lite Game - Round 6 AT119 Sheet - 1500x1652.jpg" of r6/stage14/final-read/reassigned-3/BUILD14-final-knight_builder_b.tar, which stays | eye |
| d29 | `r6/kit/inbox/rev4/proofs/even_grain_floor/floor.iron.webp` | 634,880 | 45,948,928 | unpacked copy: sha256 71240411678b4e755706a480b4033fdde42d7eba948dfff24bc6159b57ed2af8 equal to member "regression/even_grain_floor/floor.iron.webp" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d30 | `r6/deliver/Rouge lite Game - Round 6 EN122 Sheet - 1500x1896.jpg` | 581,632 | 46,530,560 | unpacked copy: sha256 f61a760986d9a9977c631c701df04591d42a307a51a2475ce73b335936ddc07f equal to member "g2/Rouge lite Game - Round 6 EN122 Sheet - 1500x1896.jpg" of r6/deliver-build13/check/g2a_check_horse_builder_b.tar, which stays | eye |
| d31 | `r6/deliver/Rouge lite Game - Round 6 EN125 Sheet - 1500x1934.jpg` | 577,536 | 47,108,096 | unpacked copy: sha256 91938c9e3c3152ed7590bd3d6cf25a74dc106bba3f801ce1baf0ddefd53bc9fb equal to member "g2/Rouge lite Game - Round 6 EN125 Sheet - 1500x1934.jpg" of r6/deliver-build13/check/g2b_check_knight_builder_a.tar, which stays | eye |
| d32 | `r6/stage14/final-read/reassigned-3/painter_ab/Rouge lite Game - Round 6 AT120 Sheet - 1500x1513.jpg` | 573,440 | 47,681,536 | unpacked copy: sha256 8ef8915552b8d48d3b07860a659a885657d2178ce2d4388e669fdd7e7be30d9f equal to member "Rouge lite Game - Round 6 AT120 Sheet - 1500x1513.jpg" of r6/stage14/final-read/reassigned-6/BUILD14-final-horse_builder_a.tar, which stays | eye |
| d33 | `r6/deliver/Rouge lite Game - Round 6 EN145 Sheet - 1500x2655.jpg` | 540,672 | 48,222,208 | unpacked copy: sha256 ae75910d550a33ba74db21420ca7f3e37a45e0ae0af230731c523b1d843bd48a equal to member "g2/Rouge lite Game - Round 6 EN145 Sheet - 1500x2655.jpg" of r6/deliver-build13/check/g2a_check_horse_builder_b.tar, which stays | eye |
| d34 | `r6/kit/inbox/rev3/R7_Rev3_K13a_t1/K13a_t1/button.gold.webp`; `r6/kit/inbox/rev4/inputs/diagnostic_cuts/K13a_t1/button.gold.webp` | 528,384 | 48,750,592 | unpacked copy: sha256 7e5029e47d7003c83af455d39a4242b4af4bd781189a6cfef0d78ace0bcb5947 equal to member "inputs/controls/diagnostic_cuts/K13a_t1/button.gold.webp" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d35 | `r6/kit/inbox/rev4/pilot/K13a_t1/button.gold.webp` | 524,288 | 49,274,880 | unpacked copy: sha256 59cd040efd5d5965a0dd2ba08cdf3938397295dd339f59df29fb92e9448f4d3f equal to member "inputs/pilot/K13a_t1/button.gold.webp" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d36 | `r6/deliver/Rouge lite Game - Round 6 FX13 Sheet - 1500x2621.jpg` | 520,192 | 49,795,072 | unpacked copy: sha256 b571b2dcc264a90bf52f40050f8293a39e6f1089f25b690c3bf77eceac878f1f equal to member "g1/Rouge lite Game - Round 6 FX13 Sheet - 1500x2621.jpg" of r6/deliver-build13/check/g1_check_horse_builder_a.tar, which stays | eye |
| d37 | `r6/deliver/Rouge lite Game - Round 6 EN128 Sheet - 1500x1715.jpg` | 503,808 | 50,298,880 | unpacked copy: sha256 149695469acb26420e14e8de7201570cdfc250a1b3b1749aacbd4490b747481f equal to member "g2/Rouge lite Game - Round 6 EN128 Sheet - 1500x1715.jpg" of r6/deliver-build13/check/g2b_check_knight_builder_a.tar, which stays | eye |
| d38 | `r6/kit/inbox/rev4/proofs/floor_with_dark_corner/floor.iron.webp` | 471,040 | 50,769,920 | unpacked copy: sha256 a9f48df394afe995cd3d6dc7b0652bdd4e6eb6d09f6e84ee1579a6a8433d2fda equal to member "regression/floor_with_dark_corner/floor.iron.webp" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d39 | `r6/kit/inbox/rev4/pilot/K13b_t2/button.iron.webp` | 454,656 | 51,224,576 | unpacked copy: sha256 83a45a04fa2040b0e2c0b336a168c4dca8ade1aab761320cc24e296fd471fbdb equal to member "inputs/pilot/K13b_t2/button.iron.webp" of r6/kit/inbox/rev5/Rouge_lite_Game_Kit_Cutter_Rev5.tar.gz, which stays | sure |
| d40 | `r6/kit/look/K30_t1/cuts/Frozen Cut/badge.gold.webp`; `r6/kit/look/K30_t1/cuts/Paired With Painted Identity NOT ART/badge.gold.webp` | 430,080 | 51,654,656 | unpacked copy: sha256 50dd9243a40bc7544b22ce66db672f4dbcf7bf611495e674e931217a96c14924 equal to member "./Frozen Cut/badge.gold.webp" of r6/kit/inbox/x_kba_K30_t1_cuts/Rouge lite Game - Round 7 K30 Take 1 - Frozen Cut.tar, which stays | sure |

Who made each row: UNKNOWN for nearly all of them. The files carry no maker record, and every file is owned by the one sandbox user. The .tsv names painter_ab only where the path is mine (/dev/shm/pab*, /dev/shm/t6), and Python for the caches.

## What this cannot reach, and what would (not rows; for your ruling)

MEASURED largest holdings outside game/ that are not provably redundant by the rules above (blocks, counting each inode once): r5/clean 1,519,341,568; rr6-deploy/assets6 864,522,240; rr5-deploy/r5 604,299,264; rr-pagea/r4 201,293,824; r6/tk 198,238,208; r6/gen 186,548,224; r6/q7/eye 145,317,888; round2/out 101,740,544; r6/preview 101,433,344; r6/deliver-build13 101,380,096. None has a byte-identical copy that stays, or a kept script that remakes it. For r6/q7/eye, DISK-PROOF-3.md section 4 found no script. r5/ and the deploy folders are Round 5 or deploy files. STATED (DISK-PLAN.md line 101): motion-test/.git holds about 76 MiB; I did not list it (.git).

PROPOSAL, not a row: the 2C proof rows are the swing. Without them the shortfall is the smaller one above. The other ways to close the gap are root's: game/.git, which you are handling; a ruling on one of the folders above; or landing 2C in two passes (records, readings and raw first; proofs after room is made).

