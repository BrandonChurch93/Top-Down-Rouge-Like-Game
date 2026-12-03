# DISK-PLAN-8 (painter_ab, PAB85 job 1)

Measured plan only. Nothing was removed, linked, packed or moved. Root runs each step. Free on / was 1,388,498,944 B at 02:01:57 PM MT Dec 02 (df -B1). The stage floor is 1,520,435,200 B, and the target is 1,620,000,000 B.

## Run order and free after each

| step | class | rows with a step | B freed (blocks, MEASURED) | free on / after (from 1,388,498,944 B) |
|---|---|---:|---:|---:|
| 1 | A | 244 | 15,192,064 | 1,403,691,008 |
| 2 | E | 2 | 5,353,472 | 1,409,044,480 |
| 3 | C | 31 | 14,659,584 | 1,423,704,064 |
| 4 | B | 21 | 1,261,568 | 1,424,965,632 |
| 5 | D | 1 | 1,548,288 | 1,426,513,920 |

The plan does not reach 1,620,000,000 B. It does not reach the stage floor of 1,520,435,200 B either. After all five classes, free would be about 1,426,513,920 B. That is 93,921,280 B short of the stage floor and 193,486,080 B short of 1.62e9, and free on / falls while the painters work.

Largest things on the disk that are neither takes nor records, counted as single-link blocks (MEASURED). No step is proposed for any of them; root rules:

| thing | bytes | who reads it / note |
|---|---:|---|
| /home/user/node_modules/ (react-icons 87,388,160; @img 28,377,088; openai 16,556,032; playwright-core 14,270,464) | 206,385,152 | read by blender-test/ and motion-test/ tools (rg, by name) |
| r6/deliver/check/*.tar (4 tars) plus r6/deliver-build13/check12/*.tar (3 tars) | 169,762,816 | old check bundles; members are found nowhere loose outside game/ (class E), so they are held only there unless main or game/ holds them (UNKNOWN to me) |
| /home/user/.local/ (python packages: skimage, lazy_loader, ...) | 48,107,520 | imported by the painters' and my runners: not removable |
| blender-test/ | 55,869,440 | 6 readers by name, for example blender-test/tools/to_repo.sh |
| motion-test/ + motion-test-raw/ | 48,660,480 | motion-test: 11 readers; motion-test-raw: no reader found by name outside game/ |
| /home/user/.cache/ms-playwright | 5,304,320 | playwright browsers; network needed to fetch them again |

These are larger, but they look like takes, lays or previews, so they are not offered. r6/out/ holds 384,991,232 B, of which r6/out/m5c is 376,270,848 B, almost all .webp lays. r6/tk/ holds 194,306,048 B (AT185-1, AT184-1, root_look, AT183-1). r6/gen/ holds 163,487,744 B. r6/preview/ holds 108,867,584 B (cut 58,068,992 B). The 2,476 files in .perplexity/attachments/ hold 131,059,712 B.

## What went wrong in this run (stated plainly)

- My first reader test (plan85.py, 1:33 to 1:37 PM) gave rg the whole workspace with the glob !game/** placed before the type globs. In rg the later globs win, so rg read tool files under game/. That breaks the PAB85 rule that nothing in game/ is read. The second try (plan85b.py) made the same mistake. Both runs and their outputs are renamed *_NOT-PROVED-rg-globs-*. The plan in force (plan85f.py) gives rg only the top-level entries of the workspace other than game/. Every reader file is asserted to lie outside game/.
- To test main's tools for readers, I fetched their 1,460 blobs one by one through the REST API, 12 at a time (plan85c.py). That hit GitHub's secondary rate limit. GraphQL blob text is blocked here by the network filter (plan85d.py). A paced REST try (plan85e.py) kept backing off, and I stopped it. Main's tools, pages, stage plans and orders were therefore NOT read for readers. Every "no reader" below means none outside game/ in the workspace. Whether a file on main reads it is UNKNOWN.
- My own earlier truncated scratch file .maintree85.xz was removed by me (my file, from this job). Its replacement is .maintree85b.xz.

## Class A: hard links of byte-equal twins (pictures and archives, 4 kB or more, outside game/)

Count: 244 rows, 244 with a step. Freed: 15,192,064 B (blocks; 0 where the inode stays linked or no step is proposed).

- Proof that nothing is lost: sha256 of both paths read in full and equal (MEASURED). The kept path is the inbox or workspace copy. Only link-count-1 twins outside /tmp, r5/, build15-prep and references/approved/ are turned into links.
- Risk: none for the bytes. Both paths now share one inode, so a later write through either path shows in both.
- Tool plan: A-LINKS.tsv (bytes, path that becomes the link, path kept). Step: ln -f KEPT LINK.

Root's 23 from /tmp/dups_1320.tsv: I found all 23 again, in the same direction (keep = your keep, link = your twin). I correct none of them. My other 221 links are attachment copies of files in r6/marks/inbox and r6/kit inbox folders. The full list is in DISK-PLAN-8.tsv, class A.

## Class E: archives of 1 MB or more, link count 1

Count: 76 rows, 2 with a step. Freed: 5,353,472 B (blocks; 0 where the inode stays linked or no step is proposed).

- Proof that nothing is lost: sha256 of every member compared with the loose files outside game/ (MEASURED, arch85.py).
- Risk: the archive itself (member order, times, modes) is not kept; only the members.
- Tool plan: the manifest alone (rm of the two listed zips).

| archive | members | bytes | members byte-equal to a loose file | step |
|---|---:|---:|---|---|
| /home/user/.perplexity/attachments/d9f8505a83b142fd877ab131104899a2/UI68-1_patch_inputs.tar | 12 | 18,083,840 | ok; 1 of 12 members loose, 0 only on main, 11 found nowhere outside game/ | none: a member is held only inside |
| /home/user/.perplexity/attachments/4ac6684870484f778ff1bf45e738336e/BUILD14-eye-painter_ab.tar | 17 | 10,067,968 | ok; 0 of 17 members loose, 0 only on main, 17 found nowhere outside game/ | none: a member is held only inside |
| /home/user/.perplexity/attachments/31cc1255329d4c62b91f297390148546/kbb-r6-strips3-inputs.tar | 5 | 3,194,880 | ok; 3 of 5 members loose, 0 only on main, 2 found nowhere outside game/ | none: a member is held only inside |
| /home/user/.perplexity/attachments/a307142a58bd44f896fd4988e93a03bc/AT170-1_bounding_native_join_proof.tar | 4 | 9,277,440 | ok; 0 of 4 members loose, 0 only on main, 4 found nowhere outside game/ | none: a member is held only inside |
| /home/user/.perplexity/attachments/747bd4bc3d5d497689e31202a92927d8/UI45_UI48_UI49_sweep_knight_builder_a.tar | 20 | 1,773,568 | ok; 10 of 20 members loose, 0 only on main, 10 found nowhere outside game/ | none: a member is held only inside |
| /home/user/.perplexity/attachments/a64bb61c0dca45cda12d0f98a465ffe8/BUILD14-eye-painter_ef.tar | 17 | 12,939,264 | ok; 0 of 17 members loose, 0 only on main, 17 found nowhere outside game/ | none: a member is held only inside |
| r6/outbox/preview-no-pictures.tar | 24 | 5,775,360 | ok; 12 of 24 members loose, 1 only on main, 11 found nowhere outside game/ | none: a member is held only inside |
| r6/deliver-build13/check12/b12_check_horse_builder_a.tar | 39 | 23,953,408 | ok; 0 of 39 members loose, 0 only on main, 39 found nowhere outside game/ | none: a member is held only inside |
| r6/deliver-build13/check12/b12_check_horse_builder_b.tar | 38 | 22,732,800 | ok; 0 of 38 members loose, 0 only on main, 38 found nowhere outside game/ | none: a member is held only inside |
| r6/deliver-build13/check12/b12_check_look_developer_b.tar | 38 | 32,665,600 | ok; 0 of 38 members loose, 0 only on main, 38 found nowhere outside game/ | none: a member is held only inside |
| r6/pp/out/pp_direction_bundle.tar | 162 | 4,620,288 | ok; 6 of 162 members loose, 153 only on main, 3 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/packets/kba_D/Rouge lite Game - Round 7 Packet D - Is a Join Seen.tar | 27 | 16,490,496 | ok; 4 of 27 members loose, 0 only on main, 23 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/out/root_edge/kba_redraw_63_send/KBA-REDRAW-63_kit_listed_part2_of_2.zip | 6 | 2,252,800 | every member (6) byte-equal (sha256) to a loose file, e.g. r6/kit/out/root_scan3/kit_on_main/redraw/button.disabled.plate.png | rm "/home/user/workspace/r6/kit/out/root_edge/kba_redraw_63_send/KBA-REDRAW-63_kit_listed_part2_of_2.zip" |
| r6/kit/out/root_edge/kba_redraw_63_send/KBA-REDRAW-63_kit_listed_part1_of_2.zip | 14 | 3,100,672 | every member (14) byte-equal (sha256) to a loose file, e.g. r6/kit/out/root_scan1/kit_on_main/parts/badge.iron.webp | rm "/home/user/workspace/r6/kit/out/root_edge/kba_redraw_63_send/KBA-REDRAW-63_kit_listed_part1_of_2.zip" |
| r6/kit/inbox/kbb-R7-kit-icon-clean.tar | 69 | 12,312,576 | ok; 1 of 69 members loose, 0 only on main, 68 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K09A_t3_read/Rouge lite Game - Round 7 Kit K09A Take 3 - Stat Plate Desk Read.tar | 100 | 8,585,216 | ok; 92 of 100 members loose, 0 only on main, 8 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K06_t1_read/Rouge lite Game - Round 7 Kit K06 Take 1 - Two Iron Borders Desk Read.tar | 106 | 4,722,688 | ok; 69 of 106 members loose, 0 only on main, 37 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K18A_t1_read/Rouge lite Game - Round 7 Kit K18A Take 1 - Desk Read.tar | 136 | 7,008,256 | ok; 128 of 136 members loose, 0 only on main, 8 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K17A_t2_read/Rouge lite Game - Round 7 Kit K17A Take 2 - Dread Edit Desk Read.tar | 132 | 5,054,464 | ok; 104 of 132 members loose, 0 only on main, 28 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K19A_t1_read/Rouge lite Game - Round 7 Kit K19A Take 1 - Desk Read.tar | 69 | 5,935,104 | ok; 62 of 69 members loose, 0 only on main, 7 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K09_t2_read/Rouge lite Game - Round 7 Kit K09 Take 2 - Scoped Read.tar | 50 | 6,553,600 | ok; 20 of 50 members loose, 0 only on main, 30 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K17A_t1_read/Rouge lite Game - Round 7 Kit K17A Take 1 - Desk Read.tar | 128 | 5,054,464 | ok; 98 of 128 members loose, 0 only on main, 30 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K14_t1_read/Rouge lite Game - Round 7 Kit K14 Take 1 - Three Pieces Desk Read.tar | 163 | 6,094,848 | ok; 135 of 163 members loose, 0 only on main, 28 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_r5_replay/Rouge lite Game - Round 7 Kit - r5 Contour Replay and Proofs.tar | 307 | 18,722,816 | ok; 228 of 307 members loose, 0 only on main, 79 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K02A_t1_read/Rouge lite Game - Round 7 Kit K02A Take 1 - Header Plate Desk Read.tar | 99 | 9,232,384 | ok; 92 of 99 members loose, 0 only on main, 7 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K18B_t1_read/Rouge lite Game - Round 7 Kit K18B Take 1 - Desk Read.tar | 85 | 2,879,488 | ok; 77 of 85 members loose, 0 only on main, 8 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K29_t1_read/Rouge lite Game - Round 7 Kit K29 Take 1 - Four Plates and Tracks Desk Read.tar | 83 | 7,827,456 | ok; 28 of 83 members loose, 0 only on main, 55 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K17B_t1_read/Rouge lite Game - Round 7 Kit K17B Take 1 - Desk Read.tar | 90 | 2,662,400 | ok; 81 of 90 members loose, 0 only on main, 9 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K26_t1/Rouge lite Game - Round 7 K26 Take 1 - Whole Piece Readings.tar | 25 | 3,317,760 | ok; 9 of 25 members loose, 0 only on main, 16 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K07_t2_read/Rouge lite Game - Round 7 Kit K07 Take 2 - Gold Border and Iron Comparison Desk Read.tar | 98 | 3,911,680 | ok; 76 of 98 members loose, 0 only on main, 22 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K23_t1_read/Rouge lite Game - Round 7 Kit K23 Take 1 - Two Hollow Borders Desk Read.tar | 84 | 4,907,008 | ok; 56 of 84 members loose, 0 only on main, 28 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K21_t1_read/Rouge lite Game - Round 7 Kit K21 Take 1 - Two Hollow Borders Desk Read.tar | 96 | 5,111,808 | ok; 75 of 96 members loose, 0 only on main, 21 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K01_t3_cuts/Rouge lite Game - Round 7 K01 Take 3 - Both Cuts.tar | 45 | 4,567,040 | ok; 11 of 45 members loose, 0 only on main, 34 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K29_t2_read/Rouge lite Game - Round 7 Kit K29 Take 2 - Plaque and Groove Desk Read.tar | 52 | 3,473,408 | ok; 26 of 52 members loose, 0 only on main, 26 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K23_t2_read/Rouge lite Game - Round 7 Kit K23 Take 2 - Two Hollow Borders Desk Read.tar | 78 | 4,550,656 | ok; 73 of 78 members loose, 0 only on main, 5 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K06_t2_read/Rouge lite Game - Round 7 Kit K06 Take 2 - Thin Border and Heavy Comparison Desk Read.tar | 108 | 4,005,888 | ok; 70 of 108 members loose, 0 only on main, 38 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K08_t2_read/Rouge lite Game - Round 7 Kit K08 Take 2 - Four Edits Desk Read.tar | 100 | 4,251,648 | ok; 80 of 100 members loose, 0 only on main, 20 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kbb_remedy_R1R2/kbb-R7-remedy-R1R2-proofs-and-record.tar | 74 | 15,527,936 | ok; 3 of 74 members loose, 0 only on main, 71 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K07_t1_read/Rouge lite Game - Round 7 Kit K07 Take 1 - Two Mitered Borders Desk Read.tar | 112 | 4,751,360 | ok; 75 of 112 members loose, 0 only on main, 37 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K14_t2_read/Rouge lite Game - Round 7 Kit K14 Take 2 - Three Pieces Desk Read.tar | 187 | 7,118,848 | ok; 160 of 187 members loose, 0 only on main, 27 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K09A_t4_read/Rouge lite Game - Round 7 Kit K09A Take 4 - Desk Read.tar | 102 | 7,888,896 | ok; 92 of 102 members loose, 0 only on main, 10 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K03A_t1_read/Rouge lite Game - Round 7 Kit K03A Take 1 - Dark Iron Strip Desk Read.tar | 47 | 3,555,328 | ok; 39 of 47 members loose, 0 only on main, 8 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kbb_two_proofs/kbb-R7-two-proofs-rev4-proofs-and-record.tar | 60 | 14,622,720 | ok; 3 of 60 members loose, 0 only on main, 57 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K03C_t1_read/Rouge lite Game - Round 7 Kit K03C Take 1 - Gold Strip Desk Read.tar | 48 | 3,293,184 | ok; 40 of 48 members loose, 0 only on main, 8 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kbb_R3_packetE/kbb-R7-R3-packetE-proofs-and-record.tar | 102 | 26,648,576 | ok; 9 of 102 members loose, 0 only on main, 93 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K22_t2_read/Rouge lite Game - Round 7 Kit K22 Take 2 - Two Hollow Borders Desk Read.tar | 96 | 4,845,568 | ok; 76 of 96 members loose, 0 only on main, 20 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K21_t2_read/Rouge lite Game - Round 7 Kit K21 Take 2 - Oak Edit and Iron Recheck Desk Read.tar | 80 | 4,239,360 | ok; 75 of 80 members loose, 0 only on main, 5 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K30B_t2_alpha/Rouge lite Game - Round 7 Kit K30B Take 2 - Alpha Diagnostic.tar | 14 | 1,290,240 | ok; 8 of 14 members loose, 0 only on main, 6 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K20_t1_read/Rouge lite Game - Round 7 Kit K20 Take 1 - Desk Read.tar | 56 | 3,125,248 | ok; 44 of 56 members loose, 0 only on main, 12 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K31_t1_read/Rouge lite Game - Round 7 Kit K31 Take 1 - Ring and Header Desk Read.tar | 28 | 2,244,608 | ok; 25 of 28 members loose, 0 only on main, 3 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K22_t1_read/Rouge lite Game - Round 7 Kit K22 Take 1 - Two Hollow Borders Desk Read.tar | 78 | 5,173,248 | ok; 57 of 78 members loose, 0 only on main, 21 found nowhere outside game/ | none: a member is held only inside |
| r6/kit/inbox/x_kba_K13b_t3_cuts/Rouge lite Game - Round 7 K13b Take 3 - Frozen and Edge Readings.tar | 54 | 8,740,864 | ok; 43 of 54 members loose, 0 only on main, 11 found nowhere outside game/ | none: a member is held only inside |
| r6/deliver/check/g4_check_look_developer_b.tar | 31 | 22,200,320 | ok; 0 of 31 members loose, 0 only on main, 31 found nowhere outside game/ | none: a member is held only inside |
| r6/deliver/check/g3_check_horse_builder_b.tar | 30 | 29,122,560 | ok; 0 of 30 members loose, 0 only on main, 30 found nowhere outside game/ | none: a member is held only inside |
| r6/deliver/check/g3_check_knight_builder_a.tar | 30 | 19,939,328 | ok; 0 of 30 members loose, 0 only on main, 30 found nowhere outside game/ | none: a member is held only inside |
| r6/deliver/check/g3_check_look_developer_b.tar | 30 | 19,148,800 | ok; 0 of 30 members loose, 0 only on main, 30 found nowhere outside game/ | none: a member is held only inside |
| r6/inbox/R6_Outline_Readings_D0038_knight_builder_a.tar | 6 | 1,003,520 | ok; 0 of 6 members loose, 0 only on main, 6 found nowhere outside game/ | none: a member is held only inside |
| r6/inbox/c1_t3/C1-KNIGHT-MARKS-TAKE3.tar | 11 | 13,664,256 | ok; 4 of 11 members loose, 0 only on main, 7 found nowhere outside game/ | none: a member is held only inside |
| r6/inbox/companion/R6_Neutral_Companion_D0038_knight_builder_a.tar | 10 | 1,978,368 | ok; 4 of 10 members loose, 0 only on main, 6 found nowhere outside game/ | none: a member is held only inside |
| r6/stage14/final-read/reassigned-9/BUILD14-final-look_developer_b.tar | 4 | 1,536,000 | ok; 2 of 4 members loose, 0 only on main, 2 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_m5c_exact/g035_kept/m5c_hbb_AT181-6_plate1_t1_g035.tar | 6 | 3,117,056 | ok; 3 of 6 members loose, 0 only on main, 3 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_BD7_native/hbb_bd7_native_02.tar | 15 | 5,529,600 | ok; 0 of 15 members loose, 3 only on main, 12 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_BD7_native/hbb_bd7_native_01.tar | 16 | 9,256,960 | ok; 0 of 16 members loose, 3 only on main, 13 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_BD7_native/hbb_bd7_native_03.tar | 3 | 1,003,520 | ok; 0 of 3 members loose, 0 only on main, 3 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_overlap_preflight/m5c_hbb_overlap_preflight_01.tar | 71 | 1,015,808 | ok; 4 of 71 members loose, 0 only on main, 67 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_stack_fringe_t2/hbb_stack_fringe_t2.tar | 6 | 4,771,840 | ok; 0 of 6 members loose, 0 only on main, 6 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_BD7b_t2/hbb_bd7b_t2_and_controls.tar | 19 | 5,214,208 | ok; 0 of 19 members loose, 0 only on main, 19 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_MW2_shell_inputs/hbb_mw2_shell_inputs_01.tar | 5 | 4,538,368 | ok; 0 of 5 members loose, 0 only on main, 5 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_MW2_shell_inputs/hbb_mw2_shell_inputs_02.tar | 3 | 4,444,160 | ok; 0 of 3 members loose, 0 only on main, 3 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_stacked/m5c_hbb_stacked_04.tar | 38 | 13,697,024 | ok; 4 of 38 members loose, 0 only on main, 34 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_stacked/m5c_hbb_stacked_03.tar | 32 | 18,108,416 | ok; 4 of 32 members loose, 0 only on main, 28 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_stacked/m5c_hbb_stacked_02.tar | 20 | 15,704,064 | ok; 4 of 20 members loose, 0 only on main, 16 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_stacked/m5c_hbb_stacked_05.tar | 32 | 10,878,976 | ok; 4 of 32 members loose, 0 only on main, 28 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_stacked/m5c_hbb_stacked_01.tar | 56 | 17,219,584 | ok; 4 of 56 members loose, 0 only on main, 52 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_ldb_PB1_step1_first3/LDB-PB1_step1_first3.tar | 16 | 6,676,480 | ok; 2 of 16 members loose, 0 only on main, 14 found nowhere outside game/ | none: a member is held only inside |
| r6/marks/inbox/x_hbb_checker_masks/m5c_hbb_checker_masks_02.tar | 165 | 1,220,608 | ok; 0 of 165 members loose, 0 only on main, 165 found nowhere outside game/ | none: a member is held only inside |

Only the two KBA-REDRAW-63 zips have every member loose; for 74 archives a member is held only inside, so no step is proposed for them.

## Class C: scratch that no record names

Count: 46 rows, 31 with a step. Freed: 14,659,584 B (blocks; 0 where the inode stays linked or no step is proposed).

- Proof that nothing is lost: rg of each /tmp name (with /tmp/ and as a bare name of 5 or more characters) over the workspace outside game/ found no record, mail, tool or order naming it (MEASURED). Entries changed in the last hour, entries with root in their name, /tmp/asi_exec-*, /tmp/pulse-* and dot-names are skipped. __pycache__ and ~/.cache are remade on use (STATED).
- Risk: scratch is not rebuilt. /tmp/main_5cf695e2 (1,736,704 B) may be someone's API copy of main at 5cf695e2: root, check it is not yours before you run that line.
- Tool plan: the manifest alone; C-PYCACHE-LIST.txt for the 7 __pycache__ folders.

| path | files | bytes on disk | freed | step |
|---|---:|---:|---:|---|
| /tmp/p77m | 6 | 3,497,984 | 0 | none: named in r6/kit/redraw/inbox/x_mail_dec2/MAIL-0919AM-painter_ab-PAB78-job2-handin.txt; r6/kit/redraw/inbox/x_mail_dec2/MAIL-0918AM-painter_ab-PAB78-job1-handin.txt |
| /tmp/sg_crops | 3 | 2,002,944 | 2,002,944 | rm -r "/tmp/sg_crops" |
| /tmp/main_5cf695e2 | 5 | 1,736,704 | 1,736,704 | rm -r "/tmp/main_5cf695e2" |
| /tmp/p67 | 4 | 1,404,928 | 1,404,928 | rm -r "/tmp/p67" |
| /tmp/p24e_zips | 2 | 1,032,192 | 0 | none: named in r6/marks/briefs/dec01_p24/p24e_HBA-P24-4.py; r6/state/disk/SHM-ATTACH-P24E-HBA-P24-4-dec2_0228MT.tsv |
| /tmp/far_end_look.png | 1 | 876,544 | 876,544 | rm -r "/tmp/far_end_look.png" |
| /tmp/status_dec2a_unused | 2 | 737,280 | 737,280 | rm -r "/tmp/status_dec2a_unused" |
| /tmp/rootview | 4 | 688,128 | 0 | none: root's by its name |
| /tmp/p24e_preview | 72 | 667,648 | 0 | none: changed in the last hour |
| /tmp/c_c672ecd2beece7fd2edb0c391d01dc02f809797a.json | 1 | 540,672 | 540,672 | rm -r "/tmp/c_c672ecd2beece7fd2edb0c391d01dc02f809797a.json" |
| /tmp/round7_tree_c48d.json | 1 | 512,000 | 512,000 | rm -r "/tmp/round7_tree_c48d.json" |
| /tmp/c_cd42249ac064e5ebfae475a32db2662ae1201a0f.json | 1 | 397,312 | 397,312 | rm -r "/tmp/c_cd42249ac064e5ebfae475a32db2662ae1201a0f.json" |
| /tmp/look_at5_2_t2_three.jpg | 1 | 389,120 | 389,120 | rm -r "/tmp/look_at5_2_t2_three.jpg" |
| /tmp/root_look19 | 2 | 385,024 | 0 | none: root's by its name |
| /tmp/ui86_m6_look.jpg | 1 | 327,680 | 327,680 | rm -r "/tmp/ui86_m6_look.jpg" |
| /tmp/parts_status_at_c672ecd2.tsv | 1 | 315,392 | 315,392 | rm -r "/tmp/parts_status_at_c672ecd2.tsv" |
| /tmp/parts_status_at_648b68ff.tsv | 1 | 315,392 | 315,392 | rm -r "/tmp/parts_status_at_648b68ff.tsv" |
| /tmp/kmeas_c48d | 4 | 315,392 | 315,392 | rm -r "/tmp/kmeas_c48d" |
| /tmp/rows33_34_r3_check.jpg | 1 | 258,048 | 0 | none: named in r6/STATE.md |
| /tmp/row32_sac_check.jpg | 1 | 192,512 | 0 | none: named in r6/STATE.md |
| /tmp/compose_tree_c48d.json | 1 | 184,320 | 184,320 | rm -r "/tmp/compose_tree_c48d.json" |
| /tmp/kmeasure_tree_6f9caf6e.json | 1 | 180,224 | 180,224 | rm -r "/tmp/kmeasure_tree_6f9caf6e.json" |
| /tmp/ui86_m6_t2_look.jpg | 1 | 180,224 | 180,224 | rm -r "/tmp/ui86_m6_t2_look.jpg" |
| /tmp/p76a.png | 1 | 147,456 | 0 | none: named in r6/kit/redraw/inbox/x_mail_dec2/MAIL-0918AM-painter_ab-PAB78-job1-handin.txt; r6/kit/out/pab84/land_r27/src/mail/MAIL-0918AM-painter_ab-PAB78-job1-handin.txt |
| /tmp/row32_r3_check.jpg | 1 | 147,456 | 147,456 | rm -r "/tmp/row32_r3_check.jpg" |
| /tmp/kmeasure2_tree.json | 1 | 143,360 | 143,360 | rm -r "/tmp/kmeasure2_tree.json" |
| /tmp/row33_takes2_edge.jpg | 1 | 135,168 | 135,168 | rm -r "/tmp/row33_takes2_edge.jpg" |
| /tmp/c_d82c422af8f4ccaeae3025e36fedefcea50b448a.json | 1 | 131,072 | 131,072 | rm -r "/tmp/c_d82c422af8f4ccaeae3025e36fedefcea50b448a.json" |
| /tmp/p76b.png | 1 | 106,496 | 0 | none: named in r6/kit/redraw/inbox/x_mail_dec2/MAIL-0918AM-painter_ab-PAB78-job1-handin.txt; r6/kit/out/pab84/land_r27/src/mail/MAIL-0918AM-painter_ab-PAB78-job1-handin.txt |
| /tmp/view_row38_nt.jpg | 1 | 94,208 | 94,208 | rm -r "/tmp/view_row38_nt.jpg" |
| /tmp/p24c_preview | 9 | 94,208 | 0 | none: named in r6/marks/briefs/dec01_p24/assemble_p24c.py; r6/marks/briefs/dec01_p24/assemble_p24c.py |
| /tmp/names_c672.txt | 1 | 86,016 | 86,016 | rm -r "/tmp/names_c672.txt" |
| /tmp/status_m_board1_dry.png | 1 | 86,016 | 0 | none: named in r6/tools/status_board_edge_mend1.py; r6/tools/status_board_edge_mend1.py |
| /tmp/view_row39_nt.jpg | 1 | 86,016 | 86,016 | rm -r "/tmp/view_row39_nt.jpg" |
| /tmp/main_records_names_now.txt | 1 | 69,632 | 0 | none: named in r6/kit/out/root_l22b/check_plan22b.py; r6/kit/out/root_l22b/check_plan22b.py |
| /tmp/r6-hb-overlays-replay.json | 1 | 65,536 | 0 | none: named in r6/state/disk/dec1_0550/excl_survey.json; r6/state/disk/DISK-PLAN-7.tsv |
| /tmp/pillcheck | 4 | 65,536 | 65,536 | rm -r "/tmp/pillcheck" |
| __pycache__ folders (7) outside game/ | 26 | 307,200 | 307,200 | rm -r each listed folder (C-PYCACHE-LIST.txt) |
| /home/user/.cache/ms-playwright | 0 | 5,304,320 | 0 | none: browsers for playwright |
| /home/user/.cache/google-chrome-for-testing-headless | 0 | 1,564,672 | 1,564,672 | rm -r "/home/user/.cache/google-chrome-for-testing-headless" |
| /home/user/.cache/fontconfig | 0 | 1,429,504 | 1,429,504 | rm -r "/home/user/.cache/fontconfig" |
| /home/user/.cache/Microsoft | 0 | 36,864 | 36,864 | rm -r "/home/user/.cache/Microsoft" |
| /home/user/.cache/thumbnails | 0 | 8,192 | 8,192 | rm -r "/home/user/.cache/thumbnails" |
| /home/user/.cache/pip | 0 | 4,096 | 4,096 | rm -r "/home/user/.cache/pip" |
| /home/user/.cache/dconf | 0 | 4,096 | 4,096 | rm -r "/home/user/.cache/dconf" |
| /home/user/.cache/motd.legal-displayed | 0 | 0 | 0 | rm -r "/home/user/.cache/motd.legal-displayed" |

## Class B: files outside game/ whose git blob id equals a blob of main 5cf695e2 (main read through the API, by folder where the answer was truncated)

Count: 117 rows, 21 with a step. Freed: 1,261,568 B (blocks; 0 where the inode stays linked or no step is proposed).

- Proof that nothing is lost: git hash-object id of each file equals the blob id at a path of main's tree (MEASURED, classes85.py); the bytes come back from main.
- Risk: a reader on main or in game/ is not tested (see above); bytes come back only from main.
- Tool plan: B-REMOVE-LIST.txt (path, blob id).

How I tested for a reader, folder by folder: I ran rg with fixed strings for the folder's workspace path and its last name (when 8 or more characters). It went over .py, .sh, .mjs, .js, .cjs, .html, STAGE-PLAN*.md and *_sent.txt files in the workspace outside game/ and node_modules/ (MEASURED). No step is proposed for folders under r6/marks, r6/state, r5, r6/run-tools, r6/tools, r6/code, r6/kit/tools, r6/kit/out, r6/kit/inbox, r6/kit/redraw, r6/inbox, .perplexity, build15-prep or deploy folders. None is proposed for /tmp, which is class C. None is proposed for a folder whose path names a tool, src, order, mail, look, brief, prompt, guide or root, or for blender-test/ or motion-test/. Bytes kept on those grounds: r6/kit 4,481,024, r6/run-tools 4,071,424, r6/state 3,964,928, r6/code 1,814,528, r6/marks 1,445,888, r5/prompts 1,220,608, r6/inbox 778,240, /home 679,936, r6/tools 126,976, r6/build15-prep 114,688.

| folder | files | freed | readers found | step |
|---|---:|---:|---|---|
| r6/pp/in/main_6f9caf6e_lays4/ | 22 | 0 | r6/kit/redraw/sent/PAB84_sent.txt; r6/kit/out/pab84/land_r27/src/pab84/add84.py; r6/kit/ou | none: a reader names it |
| /tmp/main_5cf695e2/ | 3 | 0 | none found by name (folder path and folder name searched) | none: in class C already |
| r6/pp/in/repo_074556fa/research/round7/lead/kit-redraw/order_crops/ | 70 | 0 | r6/kit/redraw/sent/PAB-REDRAW-2_sent.txt; r6/kit/redraw/sent/LDB-REDRAW-24_sent.txt; r6/ki | none: a reader names it |
| r6/prompts/ | 81 | 0 | r6/tk/cu1/cu1_roar_gust.py; r6/code/hb_tougher_retakes.py; r6/code/pack_all_five.py | none: a reader names it |
| r6/kit/ | 10 | 0 | rr5-deploy.FLOWS.md; r6/kit/STAGE-PLAN-7.rev4.md; r6/kit/briefs/SEND_K17C_t1_sent.txt | none: a reader names it |
| r3/prompts/ | 53 | 0 | r3/tools/prompts.py | none: a reader names it |
| r6/sweep/boxes/ | 32 | 299,008 | none found by name (folder path and folder name searched) | rm the 32 listed files (list B-REMOVE-LIST.txt) |
| r6/pp/in/repo_ca1b18a0/research/round7/lead/kit-redraw/order_crops/ | 12 | 0 | r6/kit/redraw/sent/PAB-REDRAW-2_sent.txt; r6/kit/redraw/sent/LDB-REDRAW-24_sent.txt; r6/ki | none: a reader names it |
| r6/review/ | 23 | 0 | r6/tmp/m5b_inventory.py; r6/marks/m5b_shown_report.py | none: a reader names it |
| r6/pp/in/repo_e5c9412/ | 6 | 192,512 | none found by name (folder path and folder name searched) | rm the 6 listed files (list B-REMOVE-LIST.txt) |
| r6/pp/in/repo_074556fa/references/kit/ | 2 | 167,936 | none found by name (folder path and folder name searched) | rm the 2 listed files (list B-REMOVE-LIST.txt) |
| r6/pp/in/repo_ca1b18a0/research/round7/lead/kit-redraw/ | 4 | 0 | r6/kit/redraw/sent/PAB-REDRAW-2_sent.txt; r6/kit/redraw/sent/PCD-REDRAW-3_sent.txt; r6/kit | none: a reader names it |
| r6/tk/recolour/ | 5 | 0 | r3/tools/mkdesign.py; rr-deploy/data5.js; rr-deploy/data.js | none: a reader names it |
| r4/prompts/ | 11 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/tests/ | 9 | 0 | r6/build15-prep/reviewed-a2a91688f998/site/data6.js; r6/build15-prep/reviewed-42369b567b6e | none: a reader names it |
| r6/pp/in/repo_074556fa/research/round7/compose/list/ | 3 | 81,920 | none found by name (folder path and folder name searched) | rm the 3 listed files (list B-REMOVE-LIST.txt) |
| r6/kit/guides/ | 6 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| blender-test/site/src/ | 3 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/pp/in/repo_86ce8230/g23/ | 6 | 69,632 | none found by name (folder path and folder name searched) | rm the 6 listed files (list B-REMOVE-LIST.txt) |
| motion-test/src/ | 3 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/tmp/helper_run_root/honest_paint_2/ | 4 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/tmp/helper_run_root/honest_paint_3/ | 4 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/pp/in/repo_38d9242/tree/research/round7/reports/g23_ladder_sheet_builder/honest_paint_2/ | 4 | 65,536 | none found by name (folder path and folder name searched) | rm the 4 listed files (list B-REMOVE-LIST.txt) |
| r6/pp/in/repo_38d9242/tree/research/round7/reports/g23_ladder_sheet_builder/honest_paint_3/ | 4 | 65,536 | none found by name (folder path and folder name searched) | rm the 4 listed files (list B-REMOVE-LIST.txt) |
| r6/kit/status/tools/ | 4 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| /tmp/pillcheck/ | 2 | 0 | none found by name (folder path and folder name searched) | none: in class C already |
| r6/pp/in/repo_074556fa/research/round7/compose/dk/ | 4 | 57,344 | none found by name (folder path and folder name searched) | rm the 4 listed files (list B-REMOVE-LIST.txt) |
| blender-test/stage/knight_a16/bt/ | 1 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| blender-test/stage/horse_b9/bt/ | 1 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/pp/in/ | 6 | 0 | r6/kit/STAGE-PLAN-3A.md; r6/kit/redraw/sent/PCD-REDRAW-33_sent.txt; r6/kit/redraw/sent/PAB | none: a reader names it |
| r6/pp/in/repo_21397e6/ | 3 | 0 | r6/kit/out/root_l20/land_l20/Rouge lite Game - Round 7 Kit - Report Addendum As Of Landing | none: a reader names it |
| r6/pp/tools/ | 4 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| blender-test/site/tools/ | 4 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| motion-test/art/PLACEHOLDER/ | 6 | 0 | bt-deploy/src/assets.js; blender-test/site/src/assets.js; blender-test/site/tools/make_pla | none: a reader names it |
| r6/tmp/helper_run_root/src/tools/ | 2 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/pp/in/repo_3fe6741/tree/research/round7/lead/g23/ | 4 | 49,152 | none found by name (folder path and folder name searched) | rm the 4 listed files (list B-REMOVE-LIST.txt) |
| r6/pp/in/repo_588d83e6/ | 5 | 0 | r6/marks/out/pcd22/check_build18.py | none: a reader names it |
| blender-test/tripo/ | 4 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/pp/in/repo_3fe6741/tree/research/round7/reports/g23_ladder_sheet_builder/honest_paint_4/ | 3 | 40,960 | none found by name (folder path and folder name searched) | rm the 3 listed files (list B-REMOVE-LIST.txt) |
| r6/pp/in/repo_074556fa/research/round7/lead/kit-redraw/ | 1 | 0 | r6/kit/redraw/sent/PAB-REDRAW-2_sent.txt; r6/kit/redraw/sent/PCD-REDRAW-3_sent.txt; r6/kit | none: a reader names it |
| r6/pp/in/repo_f87f4b53/ | 4 | 0 | r6/kit/redraw/sent/PCD-REDRAW-32_sent.txt; r6/kit/redraw/sent/PAB-REDRAW-31_sent.txt | none: a reader names it |
| r6/kit/outbox/orders/ | 3 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| round2/prompts/ | 4 | 0 | round2/make_prompts.py | none: a reader names it |
| blender-test/stage/look_a5/bt/tex/ | 1 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| blender-test/stage/look_a6/bt/ | 1 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| blender-test/stage/look_a6/bt/tex/ | 1 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/log/ | 3 | 0 | r6/tools/unpack6.py; r6/tools/sendpack6.py; r6/run-tools/sendpack6.py | none: a reader names it |
| r6/tmp/helper_run_root/honest_paint/ | 2 | 0 | r6/pp/in/repo_3fe6741/tree/research/round7/reports/g23_ladder_sheet_builder/honest_paint_4 | none: a reader names it |
| r6/notes/ | 4 | 0 | r6/build15-prep/reviewed-a2a91688f998/site/data6.js; r6/build15-prep/reviewed-42369b567b6e | none: a reader names it |
| r6/pp/in/repo_38d9242/tree/research/round7/reports/g23_ladder_sheet_builder/honest_paint/ | 2 | 0 | r6/pp/in/repo_3fe6741/tree/research/round7/reports/g23_ladder_sheet_builder/honest_paint_4 | none: a reader names it |
| r6/tmp/helper_run_root/src/ | 3 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/pp/in/repo_38d9242/tree/research/round7/reports/g23_ladder_sheet_builder/src/ | 3 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/pp/in/main_6f9caf6e_lays4/layouts/t100/remap_keys/ | 1 | 0 | r6/kit/out/pab72/land_r22b/src/state/mail_pp_mail33_part2_sent.txt; r6/pp/in/repo_074556fa | none: a reader names it |
| r6/pp/in/repo_074556fa/research/round7/lead/integrate2/ | 1 | 0 | r6/pp/in/repo_074556fa/research/round7/compose/dk/measure.py | none: a reader names it |
| r6/pp/in/repo_074556fa/research/round7/compose/dk/tests/ | 2 | 28,672 | none found by name (folder path and folder name searched) | rm the 2 listed files (list B-REMOVE-LIST.txt) |
| motion-test/tools/ | 2 | 0 | none found by name (folder path and folder name searched) | none: a tool, source, order, mail, look, brief, prompt, guide, root's folder or a project  |
| r6/pp/in/repo_38d9242/tree/research/round7/lead/g23/ | 2 | 24,576 | none found by name (folder path and folder name searched) | rm the 2 listed files (list B-REMOVE-LIST.txt) |
| r6/pp/in/main_6f9caf6e_lays4/layouts/t150/loadout/ | 1 | 24,576 | none found by name (folder path and folder name searched) | rm the 1 listed files (list B-REMOVE-LIST.txt) |
| r6/pp/in/main_6f9caf6e_lays4/layouts/t150/remap_keys/ | 1 | 0 | r6/kit/out/pab72/land_r22b/src/state/mail_pp_mail33_part2_sent.txt; r6/pp/in/repo_074556fa | none: a reader names it |
| r6/keep/rerun/ | 3 | 0 | r6/keep/rerun/remake_all.sh | none: a reader names it |

(117 B rows in all; the rest are in DISK-PLAN-8.tsv.)

## Class D: cold text for xz

Count: 1 rows, 1 with a step. Freed: 1,548,288 B (blocks; 0 where the inode stays linked or no step is proposed).

- Proof that nothing is lost: xz at preset 6 measured in memory per file; files of 16 kB or more, link count 1, unchanged for 8 hours, outside every excluded name and folder of the order, and outside r5/, build15-prep and references/approved/.
- Risk: a reader that opens the plain name fails until the file is unpacked.
- Tool plan: D-XZ-LIST.txt (workspace-relative paths). Step: xz -k, then xz -t and a byte compare of xz -dc against the file, then remove the plain file.

## Class F: the rest, with who reads each (no step)

| folder | files | single-link bytes | readers (outside game/) |
|---|---:|---:|---|
| /home/user/node_modules/ | 7136 | 206,385,152 | 73 readers, e.g. blender-test/site/tools/lib.mjs; motion-test/tools/lib.mjs; r3/tools/hosted_test.mjs |
| /home/user/.local/ | 1317 | 48,107,520 | no reader found by name |
| /home/user/.perplexity/attachments/ | 2476 | 131,059,712 | 65 readers, e.g. r3/tools/collect_drafts.py; r6/code/UI74_outfitter_refs.py; r6/kit/out/pab36/disk_items_5_6.p |
| r6/out/ | 326 | 384,991,232 | 105 readers, e.g. r6/code/b8/kbb_b8_table.py; r6/inbox/pp_b/B5/r6/code/hb_b5_join.py; r6/kit/STAGE-PLAN-7.md |
| r6/deliver/ | 239 | 181,080,064 | 21 readers, e.g. r6/build15-prep/fixtures/version-check-VaV98j/site/data6.js; r6/build15-prep/reviewed-0238821 |
| r6/tk/ | 307 | 194,306,048 | 63 readers, e.g. r6/build15-prep/at184_replay_w1.py; r6/build15-prep/at185_replay_r3.py; r6/build15-prep/fixtu |
| r6/gen/ | 105 | 163,487,744 | 194 readers, e.g. r6/build15-prep/fixtures/version-check-VaV98j/site/data6.js; r6/build15-prep/reviewed-023882 |
| r6/preview/ | 811 | 108,867,584 | 29 readers, e.g. r6/ground/layout.py; r6/keep/rerun/layout.py; r6/kit/out/pab47/archive_copies.py |
| r6/deliver-build13/ | 3 | 79,351,808 | 1 readers, e.g. r6/state/verify_final14.py |
| blender-test/ | 310 | 55,869,440 | 4 readers, e.g. blender-test/probe/probe.py; blender-test/tools/to_repo.sh; r6/marks/briefs/dec01_p24/PAB85_se |
| motion-test/ | 164 | 29,331,456 | 9 readers, e.g. motion-test-raw/A/trim_ogre_halo.py; r3/tmp/pipeline.before_band.py; r3/tmp/pipeline_before_bo |
| motion-test-raw/ | 35 | 19,329,024 | no reader found by name |
| r6/tests/ | 1289 | 25,993,216 | 75 readers, e.g. r6/build15-prep/fixtures/version-check-VaV98j/site/data6.js; r6/build15-prep/reviewed-0238821 |
| r6/stage14/ | 140 | 19,279,872 | 9 readers, e.g. r6/build15-prep/fixtures/version-check-VaV98j/site/data6.js; r6/build15-prep/reviewed-02388214 |
| rr6-deploy/ | 3127 | 9,437,184 | 78 readers, e.g. r6/build15-prep/fixtures/version-check-VaV98j/site/data6.js; r6/build15-prep/reviewed-0238821 |
| rr-deploy/ | 6170 | 6,086,656 | 27 readers, e.g. r3/tmp/pipeline.before_band.py; r3/tmp/pipeline_before_bodies.py; r3/tools/mkscref.py |
| rr5-deploy/ | 4824 | 3,416,064 | 44 readers, e.g. r5/tools/split5.py; r6/kit/out/pab42/build_pab42.py; r6/kit/out/pab42b/build_pab42b.py |
| bt-deploy/ | 29 | 188,416 | 1 readers, e.g. blender-test/site/tools/make_deploy.sh |
| mt-deploy/ | 17 | 114,688 | no reader found by name |
| rr-pagea/ | 1484 | 102,400 | 8 readers, e.g. r5/tools/split5.py; r5/tools/swap5.sh; r6/kit/out/pab49/disk7_survey.py |
| r6/tmp/prev-deploy/ | 3120 | 0 | 3 readers, e.g. r6/marks/briefs/dec01_p24/PAB85_sent.txt; r6/marks/briefs/dec01_p24/p24e_PAB85.py; r6/marks/ou |

## Never listed for removal

No take, record, mail, file under r6/tmp/build15-prep or named build15-prep, file under references/approved/, or file with a hard link that is staged or landed carries a remove step. Class A links only link-count-1 copies, and the kept path keeps its inode. Classes B and C skip records, mail and orders by folder. The landing-27 src/ links (r6/kit/out/pab84/land_r27/src) have link count 2 and are not touched.

## Files

DISK-PLAN-8.tsv, A-LINKS.tsv, B-REMOVE-LIST.txt, C-PYCACHE-LIST.txt and D-XZ-LIST.txt are in force. The runners are survey85.py, tree85.py, classes85.py, arch85.py, plan85f.py, mkmd85b.py and mkmd85c.py. Files named *_NOT-PROVED-* are kept as runs that failed, and are not in force.
