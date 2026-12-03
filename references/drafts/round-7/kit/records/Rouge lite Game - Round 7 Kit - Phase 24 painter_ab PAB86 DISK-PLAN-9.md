# DISK-PLAN-9 (painter_ab, PAB86 job 2)

Measured plan only. Nothing was removed, moved, linked or packed by me; packing was done in memory to count. Root runs every step, each with DRYRUN=1 first. game/ was never entered or read; r6/build15-prep/ is left out (xz_cold10.py refuses it); paths holding seat, score, root_only, root_view, ROOT-ONLY or QUAL- were never opened. Full lines: DISK-PLAN-9.tsv. Root's working picks; not Brandon's rule, not an approval.

Clock: survey Wed Dec  2 16:47:01 MST 2026 to Wed Dec  2 16:49:00 MST 2026; plan written Wed Dec  2 16:54:13 MST 2026. Free on / at my start 1,363,312,640 B (4:41:42 PM, JOB 1 start) and 1,362,665,472 B at the survey; 1,356,980,224 B when the plan was made (MEASURED, statvfs). Free on /dev/shm: 159,801,344 B at start, 159,801,344 B when the plan was made.

## Does it reach 1,500,000,000 B

| step | tool | files | B freed (blocks, MEASURED) | free on / after |
|---|---|---:|---:|---:|
| now | - | - | - | 1,356,980,224 |
| 1 attachment twins | att_twin_link1.py | 195 | 13,942,784 | 1,370,923,008 |
| 2 cold files packed | xz_cold10.py | 106 | 114,622,464 | 1,485,545,472 |
| landing 27 (R27B) | stage7 copy and git | 643 | -4,386,816 (loose objects at zlib level 1, my estimate) | 1,481,158,656 |

- MEASURED: the offered steps alone end at about 1,481,158,656 B, which is 18,841,344 B short of 1,500,000,000 B. They do not get / back over the line.
- MEASURED: four held files would close the gap with 930,048 B to spare. They are rr6-deploy/data6.js 8,691,712, rr5-deploy/data5.js 2,961,408, rr-deploy/data5.js 2,953,216 and r6/state/landed.json 5,165,056 (all B freed). Each is held because a tool or page names it, or because it lies in root's live state folder. Root rules; I do not offer them.
- MEASURED: DISK-PLAN-8 classes C, B and E are still open: 32 + 21 + 2 lines, about 14.7 + 1.3 + 5.4 MB. They are removals, so neither tool named here does them. They stay open for root.
- STATED by root: free on / falls while the painters work (1,363,312,640 at 4:41 PM; 1,356,980,224 at Wed Dec  2 16:54:13 MST 2026).
- UNKNOWN: the landing's real cost on / (index, trees, any pack made by git). My figure counts loose blobs only.

## Commands (DRYRUN=1 first; run from /home/user/workspace)

- Step 1: `PLAN=r6/marks/out/pab86/ATT-TWIN-PLAN-9.tsv DRYRUN=1 python3 -B r6/tools/att_twin_link1.py`, then the same without DRYRUN=1. The plan has 195 rows (bytes, attachment, filed copy), one attachment per copy and one copy per attachment.
- Step 2: `xargs -d '\n' -a r6/marks/out/pab86/XZ-OFFER-9.txt env DRYRUN=1 python3 -B r6/tools/xz_cold10.py`, then the same without `DRYRUN=1`. The list has 106 paths, largest first. The tool checks every path before it packs any, so one bad path stops the call. The per-file command is in the tsv, column command_DRYRUN_first.
- /dev/shm: no line. shm_twin_link1.py is not needed for /.

## What could go wrong

- att_twin_link1.py: no byte is lost. The copy and the attachment share one inode, so a later write through either path shows in both, and the copy takes the attachment's file time. 55 of the 195 rows are DISK-PLAN-8 class A rows.
- xz_cold10.py: a reader that opens the original name fails until `xz -dk <name>.xz` is run. The .xz is written before the original goes, so the largest file needs its packed size free first (largest packed: 25,969,764 B).
- Offered xz files are named, outside my own folders, only in records (plans, lists, mails) or nowhere. That was found with rg by name, game/ not entered. Old stage plans (STAGE-PLAN-2*.md and others) name many of the kit inbox tars as sources. Re-running such a plan would fail until the tar is unpacked again.
- 13 tars over 16 MB were packed in full in memory (full86.py), so all figures are MEASURED. Tars of pictures pack poorly (about 0.85 to 0.99).

## Offered xz files, largest 25 (B freed; bytes; packed)

- r6/kit/packets/kba_D/Rouge lite Game - Round 7 Packet D - Is a Join Seen.tar: 15,036,416; 16,486,400; 1,452,520. no file outside game/ names it
- r6/outbox/preview-no-pictures.tar: 5,554,176; 5,775,360; 218,060. named only in records: r6/kit/DISK-PLAN-3.tsv
- r6/kit/inbox/kbb-R7-kit-icon-clean.tar: 5,332,992; 12,308,480; 6,979,288. named only in records: r6/kit/STAGE-PLAN-2C.md; r6/kit/STAGE-PLAN-3A.md (+1)
- r6/deliver-build13/check12/b12_check_look_developer_b.tar: 4,677,632; 32,665,600; 27,985,064. named only in records: r6/kit/DISK-FREED.md; r6/kit/DISK-PLAN-4.md (+3)
- r6/deliver/check/g4_check_look_developer_b.tar: 4,333,568; 22,200,320; 17,864,772. named only in records: r6/kit/DISK-FREED.md; r6/state/tar_dedupe3_outbound_dry.tsv
- r6/kit/inbox/x_kba_K29_t1_read/Rouge lite Game - Round 7 Kit K29 Take 1 - Four Plates and Tracks Desk Read.tar: 4,083,712; 7,823,360; 3,740,376. named only in records: r6/kit/DISK-PLAN-3.tsv; r6/kit/STAGE-PLAN-2D.md (+23)
- r6/deliver-build13/check12/b12_check_horse_builder_a.tar: 3,956,736; 23,951,360; 19,995,672. named only in records: r6/kit/DISK-FREED.md; r6/kit/DISK-PLAN-4.md (+3)
- r6/deliver/check/g3_check_horse_builder_b.tar: 3,764,224; 29,122,560; 25,354,892. named only in records: r6/kit/DISK-FREED.md; r6/state/tar_dedupe3_outbound_dry.tsv
- r6/pp/out/pp_direction_bundle.tar: 3,743,744; 4,618,240; 875,796. named only in records: r6/kit/DISK-PLAN-3.tsv; r6/run-tools/authors/A_run_tools_knight_builder_a_D0038/r6/tmp/D0038_knight_a/A_README.md
- r6/deliver-build13/check12/b12_check_horse_builder_b.tar: 3,538,944; 22,732,800; 19,191,988. named only in records: r6/kit/DISK-FREED.md; r6/kit/DISK-PLAN-4.md (+3)
- r6/deliver/check/g3_check_knight_builder_a.tar: 3,248,128; 19,937,280; 16,687,360. named only in records: r6/kit/DISK-FREED.md; r6/state/tar_dedupe3_outbound_dry.tsv
- r6/deliver/check/g3_check_look_developer_b.tar: 3,076,096; 19,148,800; 16,069,088. named only in records: r6/kit/DISK-FREED.md; r6/state/tar_dedupe3_outbound_dry.tsv
- r6/kit/inbox/x_kba_r5_replay/Rouge lite Game - Round 7 Kit - r5 Contour Replay and Proofs.tar: 2,916,352; 18,718,720; 15,802,448. named only in records: r6/kit/DISK-PLAN-3.tsv; r6/kit/RETAKE-TABLE.md (+24)
- r6/kit/inbox/x_kba_K14_t2_read/Rouge lite Game - Round 7 Kit K14 Take 2 - Three Pieces Desk Read.tar: 2,125,824; 7,116,800; 4,989,136. named only in records: r6/kit/STAGE-PLAN-2A.md; r6/kit/STAGE-PLAN-2A.tsv (+26)
- r6/kit/inbox/x_kba_K18A_t1_read/Rouge lite Game - Round 7 Kit K18A Take 1 - Desk Read.tar: 2,068,480; 7,004,160; 4,937,816. named only in records: r6/kit/STAGE-PLAN-2.md; r6/kit/STAGE-PLAN-2.tsv (+28)
- r6/inbox/companion/R6_Neutral_Companion_D0038_knight_builder_a.tar: 1,712,128; 1,976,320; 264,584. named only in records: r6/kit/DISK-PLAN-3.tsv
- r6/outbox/blind/C1-T3-BLIND-SHEET.tar: 1,507,328; 19,128,320; 17,619,840. named only in records: r6/marks/inbox/x_hba_B8_read/horse_builder_a.md; r6/marks/inbox/x_hba_c1t4_plan/PLAN-take4.md (+1)
- r6/kit/inbox/x_kba_K13b_t3_cuts/Rouge lite Game - Round 7 K13b Take 3 - Frozen and Edge Readings.tar: 1,441,792; 8,734,720; 7,299,064. named only in records: r6/kit/STAGE-PLAN-2.md; r6/kit/STAGE-PLAN-2.tsv (+11)
- r6/marks/inbox/x_hbb_stacked/m5c_hbb_stacked_05.tar: 1,417,216; 10,874,880; 9,458,112. named only in records: r6/marks/inbox/x_hbb_stacked/m5c_hbb_stacked_and_holds.tsv; r6/state/attach_tar_dedupe2_dry.tsv (+1)
- r6/kit/inbox/x_kba_K14_t1_read/Rouge lite Game - Round 7 Kit K14 Take 1 - Three Pieces Desk Read.tar: 1,294,336; 6,092,800; 4,797,896. named only in records: r6/kit/DISK-PLAN-3.tsv; r6/kit/STAGE-PLAN-2.md (+11)
- r6/kit/inbox/x_kbb_two_proofs/kbb-R7-two-proofs-rev4-proofs-and-record.tar: 1,294,336; 14,622,720; 13,324,512. named only in records: r6/kit/FIRST-PARTS-DIGEST.md
- r6/kit/inbox/x_kba_K21_t1_read/Rouge lite Game - Round 7 Kit K21 Take 1 - Two Hollow Borders Desk Read.tar: 1,196,032; 5,109,760; 3,914,532. named only in records: r6/kit/STAGE-PLAN-2A.md; r6/kit/STAGE-PLAN-2A.tsv (+26)
- r6/kit/inbox/x_kba_K23_t2_read/Rouge lite Game - Round 7 Kit K23 Take 2 - Two Hollow Borders Desk Read.tar: 1,159,168; 4,546,560; 3,391,148. named only in records: r6/kit/DISK-PLAN-3.tsv; r6/kit/STAGE-PLAN-2.md (+29)
- r6/kit/inbox/x_kba_K26_t1/Rouge lite Game - Round 7 K26 Take 1 - Whole Piece Readings.tar: 1,142,784; 3,317,760; 2,173,588. named only in records: r6/kit/DISK-PLAN-3.tsv; r6/kit/STAGE-PLAN-2.md (+12)
- r6/kit/inbox/x_kba_K21_t2_read/Rouge lite Game - Round 7 Kit K21 Take 2 - Oak Edit and Iron Recheck Desk Read.tar: 1,138,688; 4,239,360; 3,097,616. named only in records: r6/kit/STAGE-PLAN-2C.md; r6/kit/STAGE-PLAN-2C.tsv (+22)
- The other 81 are in the tsv.

## Held, not offered (134 files, 45,170,688 B)

- A tool or page names it: 90 files.
- In root's live state folder r6/state/: 20 files.
- Frees under 64 KiB: 24 files.
- Every one is in the tsv with its reason.

## DISK-PLAN-8: what the disk shows (MEASURED by name, inode and existence)

- Carried out: none.
- Still open: class A, 244 of 244 (the two paths still have two inodes); class C, 32 of 32 (the pycache line counts its 7 folders); class B, 21 of 21; class E, 2 of 2; class D, 1 of 1.
- No COLD-TEXT-XZ or ATT-TWIN-LINK manifest in r6/state/disk/ is later than 10:34 AM MT. ROOT-PICKS-376-ON.md picks 469 and 475 name other relief: a helper's own links, and /dev/shm twins (164,610,048 B on /dev/shm at 3:35 PM).
- Of class A, 55 rows are in this plan's step 1. The other 189 fail a test of att_twin_link1.py:
- copy not under the four folders: 97
- copy already linked: 89 (overlapping with the line above)
- names differ: 31
- not a picture or archive the tool takes: 6
- 71 fail no test I made. Why they are not in my twin list is UNKNOWN; most likely another copy took the same attachment first.

## Twenty largest files under r6/ that no plan of mine covers (B of blocks)

- r6/marks/inbox/x_lda_B8_4/lda_b8_4_keycheck_proofs.tgz: 48,672,768 B
- r6/marks/inbox/x_lda_BD7_preview/bd7_changed_and_proofs.tgz: 33,251,328 B
- r6/inbox/pp_b/B5/B5_review_game_and_200.png: 25,219,072 B
- r6/marks/inbox/x_ldb_PB2_queueB/LDB-PB2_batch2_11_20.tar: 22,851,584 B
- r6/marks/inbox/x_ldb_PB2_queueB/LDB-PB2_batch1_01_10.tar: 22,798,336 B
- r6/marks/blind/PB1/LDB-PB1_step1_blind_reader_ONLY.tar: 18,079,744 B
- r6/clean/PL-PR20_t2.webp: 15,040,512 B
- r6/inbox/pp_c/C1/c1/Rouge lite Game - Round 6 Plate Knight on the Marks - 2086x8860.png: 14,073,856 B
- r6/marks/inbox/x_ldb_PB2_queueB/LDB-PB2_batch3_21_25.tar: 11,317,248 B
- r6/clean/PL-PR17_t2.webp: 9,043,968 B
- r6/clean/PL-PR17_t1.webp: 8,830,976 B
- r6/marks/inbox/x_ldb_AT23_4_v2/LDB-PB3_item3_AT23_4_mattes_v2.tar.xz: 7,929,856 B
- r6/state/disk/recovered_members/2a08b0cf872f466c9293015271d8baf9/m5c_hbb_exact_12.tar/r6/gen/AT167-2_plate1_t1.png: 7,073,792 B
- r6/state/disk/recovered_members/2a08b0cf872f466c9293015271d8baf9/m5c_hbb_exact_09.tar/r6/gen/AT161-2_plate1_t1.png: 7,012,352 B
- r6/clean/PL-PR21_t1.webp: 6,778,880 B
- r6/clean/PL-PR21_t2.webp: 6,774,784 B
- r6/state/disk/recovered_members/2a08b0cf872f466c9293015271d8baf9/m5c_hbb_exact_11.tar/r6/gen/AT165-2_plate1_t1.png: 6,709,248 B
- r6/state/disk/recovered_members/2a08b0cf872f466c9293015271d8baf9/m5c_hbb_exact_10.tar/r6/gen/AT163-2_plate1_t1.png: 6,672,384 B
- r6/marks/inbox/x_lda_B8_1/phone_tk_AT1-3_T5c.png: 6,598,656 B
- r6/state/disk/recovered_members/d57a8d98a1944a1385ed49b8e6fa95fe/m5c_hbb_exact_03.tar/r6/gen/AT144-1_plate1_t1.png: 6,356,992 B

## Ten largest folders under r6/ (two levels) by files no plan of mine covers

- r6/marks/inbox/: 750,931,968 B in 1875 files
- r6/state/disk/: 214,278,144 B in 821 files
- r6/marks/out/: 99,065,856 B in 1373 files
- r6/packets/t5-order/: 58,195,968 B in 191 files
- r6/packets/t5-ties/: 54,796,288 B in 38 files
- r6/inbox/pp_c/: 53,956,608 B in 40 files
- r6/inbox/pp_b/: 45,871,104 B in 49 files
- r6/packets/at93-1-m7/: 25,604,096 B in 11 files
- r6/marks/blind/: 18,079,744 B in 1 files
- r6/refs/UI85/: 17,858,560 B in 18 files

Notes: the two .tgz files at the top (48.7 and 33.3 MB) are compressed already; xz frees nothing on them. Many large inbox tars have link count 2 (linked to their attachment), so xz_cold10.py refuses them. r6/state/disk/ (214 MB) is root's.

## Files

- DISK-PLAN-9.md, DISK-PLAN-9.tsv, XZ-OFFER-9.txt, ATT-TWIN-PLAN-9.tsv, SHA256SUMS; runners survey86.py, status86.py, full86.py, mk9.py, mkmd9.py, and .full86.json. My scratch data (.s86.json 4.5 MB, .readers86.txt, .names86.txt, .status86.json, .mk9.json) was removed after use to keep under 900,000 B; the runners make it again (rg line in the mail).
