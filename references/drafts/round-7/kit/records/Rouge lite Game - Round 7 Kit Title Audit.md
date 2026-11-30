# Round 5, Round 6 and Round 7 Title Audit (Text Records Only)

STATED: Game title is Dusk Knight (r6/kit/ROOT-PICKS-R7.md pick 52; r6/pp/in/PP_mail_1018AM_Nov30.md).
STATED: Pictures painted before the name (Rounds 1 to 4) may read ROUGELITE; from Round 5 on, ROUGELITE, ROGUELITE, DUSK NIGHT or any title other than DUSK KNIGHT on a picture is a fault.
MEASURED: No picture was opened, changed, or diffed in game/; no blind key, card, form, or score was opened; text records only were scanned.

## Part (b): Bad-Title Hits in Round 5, Round 6 and Round 7 Records

MEASURED: Zero bad-title hits (ROUGELITE, ROGUELITE, DUSK NIGHT, or any wrong title) were found across all scanned Round 5, Round 6, and Round 7 text records.
MEASURED: Round 5 text records scanned: 2,773 files in r5/review/ (AT 1,843; EN 253; FX 52; LB 25; MO 7; PR 93; SC 2; UI 498), 526 files in r5/out/checks/, game/references/drafts/round-5/README.md, r5/out/Rouge lite Game - Round 5 Working Picks and Plan Gaps.md, r5/STATE.md, rr-deploy/data5.js, rr5-deploy/data5.js, and game/research/round5/; zero bad-title hits.
MEASURED: Round 6 text records scanned: 2,037 files in r6/review/ (AT 972; EN 304; FX 85; LB 11; MO 5; PL-EN 6; PL-LB 24; PL-PR 48; SC 2; UI 580), 993 files in r6/tests/ and r6/tests/boxes/, game/references/drafts/round-6/README.md, game/references/drafts/round-6/LANDED.json, rr6-deploy/data6.js, and game/research/round6/; zero bad-title hits.
MEASURED: All 12 wrong-word faults across r5/review/ and r6/review/ are non-title text faults (UI53-1 to UI53-4 m1_t1 Reroll 2 vs Reroll 1; UI61-4_m1a_t1 1.08x vs 1.00x; UI72-2_m2_t1 missing time.; UI73-3_m1_t1 Save A echo; UI77-2_m2_t2 extra heading; UI78-2_m1_t1 repeated count; UI86-3 m1_t1 and m7_t1 15:00 vs 07:42; UI86-4_m2_t1 duplicated ribbon text).
MEASURED: One Round 6 title-layout fault exists in r6/review/UI67-3_m3_c_t2.json and game/references/drafts/round-6/README.md line 508: Top-right Settings Gear overlaps the T of DUSK KNIGHT (spelling is DUSK KNIGHT, not a wrong title; shown with fault on the review page).
MEASURED: Round 6 screen tool word lists in r6/run-tools/authors/run_tools_look_developer_a/specs_a.py lines 8 and 110 (STALE_T and STALE_M) list ROUGELITE and DUSK NIGHT as prompt-time forbidden strings; r6/tools/boxes6.py measures shape, touch targets, and cap height only and runs no OCR.
MEASURED: Round 7 text records scanned: 268 text documents across 74 folders in r6/kit/inbox/x_kba_* (Check 6 readings and Desk Notes) and 70 text documents across 38 folders in r6/kit/inbox/x_ld* (take raw OCR lines); zero bad-title hits and zero real-letter hits.
MEASURED: Non-zero raw OCR or Check 6 flags in Round 7 are all border-outline, leaf-vein, or rivet false positives (K03A_t1 dashes/=; K07_t1 "am" and K07_t2 "ae" whole-outline boxes; K09A_t3 two half-plate outline boxes; K17A_t1 "[Ee" and K17A_t2 "GE"/"co" bottom-piece outline boxes; K21_t1 and K21_t2 "ae" whole-outline box; K22_t1 "na" whole-outline box; K24_t2 "3"/"A" and K24_t4 "g"/"j"/"Z" gold-leaf folds; K13a_t3 12 single-box rivet flags on laid proofs).

## OCR Coverage and UNKNOWN Groups

UNKNOWN: Round 5 has NO saved OCR output files anywhere under r5/ for any group (AT, EN, FX, LB, MO, PR, SC, UI); r5/tools/wordcheck5.py runs pytesseract to stdout only and saves no result files, so machine OCR coverage for all Round 5 groups is UNKNOWN.
UNKNOWN: Round 6 has NO OCR tool and NO saved OCR output files anywhere under r6/ for any group (AT, EN, FX, LB, MO, PL-EN, PL-LB, PL-PR, SC, UI), so machine OCR coverage for all Round 6 groups is UNKNOWN.
MEASURED: Round 7 kit takes have saved raw OCR lines (tesseract --psm 11 in x_ld* take .txt records) and cutter Check 6 OCR readings (in x_kba_* Desk Notes and cut reports) across the 38 x_ld* and 74 x_kba_* inbox folders.

## Part (c): Pre-Name Pictures (Rounds 1 to 4) Handed to Painters or Readers in Round 7

MEASURED: Files scanned for painters: 27 r6/kit/briefs/SEND_*.txt, 43 r6/kit/briefs/LD*_*.txt, 20 r6/kit/orders/*/ORDER.md, and 70 take .txt records across 38 r6/kit/inbox/x_ld* folders.
MEASURED: Files scanned for readers: 19 seat briefs (r6/kit/briefs/READ_*.txt and r6/kit/briefs/HB*_*.txt); no key, card, form, or score was opened.
MEASURED: Besides Round 4 UI17-1 (used across all 20 orders K02 to K31 and 29 take records), exactly ONE other Round 1 to 4 picture is handed to painters in Round 7:
- MEASURED: Rouge lite Game - Round 3 CO7 - Clean - 1672x941.png (Round 3): used by orders K21, K22, and K23 (r6/kit/orders/K21/ORDER.md, K22/ORDER.md, K23/ORDER.md; briefs SEND_K21_t1.txt, SEND_K21_t1_rev3.txt, SEND_K22_t1.txt, SEND_K23_t1.txt, LDA_K21_t1.txt, LDA_K22_t1.txt, LDA_K22_t2.txt, LDB_K23_t1.txt, LDB_K23_t2.txt; take records x_lda_K21_t1, x_lda_K22_t1, x_lda_K22_t2, x_ldb_K23_t1, x_ldb_K23_t2).
MEASURED: Zero Round 1, Round 2, or other Round 3 or Round 4 pictures are named in any SEND_*.txt, LD*_*.txt, ORDER.md, or x_ld* take record.
MEASURED: Zero Round 1 to 4 pictures are named in any reader seat brief (r6/kit/briefs/READ_*.txt, HB*_*.txt); seat briefs reference only Round 7 blind packet tars/folders (Packets C, E, F, G, H, I) and never name a Round 1 to 4 picture.
UNKNOWN: Whether any blind packet card itself contains a cropped Round 1 to 4 reference is UNKNOWN from seat briefs alone because no blind card, key, form, or score was opened.

---

# Revision 2 (Mon Nov 30 10:45 MST 2026)

## Audit Fault in Revision 1

MEASURED: Revision 1 had a scope fault in its Round 7 scan: it read only r6/kit/inbox/x_kba_* (74 folders) and r6/kit/inbox/x_ld* (38 folders), and did not scan the earlier unprefixed painter folders (x_K*, K04_t1), the diagnostic cut folder (x_diag_r3), the frozen pilot cut folder (rev4/pilot), rev3, r6/kit/orders/, or r6/kit/FIRST-PARTS-DIGEST.md.
MEASURED: Because of that scope fault, Revision 1 missed two early Round 7 kit takes that copied words directly from Round 4 UI17-1: K13 take 2 (r6/kit/inbox/x_K13_t2/K13_t2.txt) and K13b take 1 (r6/kit/inbox/x_K13b_t1/K13b_t1.txt). Both were shown on the sheet sent to Brandon on Monday morning, and both had already failed their own reading checks.
MEASURED: For Revision 2, every text record across all 186 entries under r6/kit/inbox/ (including x_K*, K04_t1, x_ld*, x_kba_*, x_diag_r3, rev4/pilot, rev3), all files under r6/kit/orders/, and r6/kit/FIRST-PARTS-DIGEST.md was scanned (skipping blind keys, answer forms, and scores) for ROUGELITE, ROGUELITE, DUSK, KNIGHT, NIGHT, Blackwood, Weald, Greatsword, Begin Run, Armoury, Level 12, Ride into, and every non-empty OCR line.

## Round 7 Takes That Carry Copied Words (All Scanned Records)

MEASURED: Across all scanned Round 7 kit text records, exactly two takes carry real words copied from Round 4 UI17-1. Zero other takes in x_K*, K04_t1, x_ld*, x_kba_*, x_diag_r3, rev4/pilot, r6/kit/orders/, or FIRST-PARTS-DIGEST.md carry any copied word (all other non-empty OCR entries in pilot or cutter JSONs are short noise or border/leaf-vein/rivet false-positive fragments already logged in Revision 1).

| Take | Words found | Record and line | Check that failed it | Stands or replaced |
| --- | --- | --- | --- | --- |
| K13 take 2 | "Blackwood Weald / Ride into darkness.", "Greatsword / Damage +15%" (plus OCR tokens Blackwood, Weald, Greatsword, Damage, +15%, Ride, 1284) | r6/kit/inbox/x_K13_t2/K13_t2.txt lines 16 and 19; r6/kit/inbox/x_diag_r3/diagnostic_cuts/K13_t2/parts.json lines 575, 587, 599, 755, 791, 803, 827; r6/kit/inbox/x_diag_r3/diagnostic_cuts/K13_t2/readings.txt | Check 2 Piece count FAIL (line 16), Check 3 Fringe FAIL (line 17), Check 5 Reading check FAIL (line 19); diagnostic cutter Check 6 Reading OCR FAIL (readings 3, 21, 1) | Replaced: K13 was split into single-piece sheets K13a (gold) and K13b (iron); stands today at K13a take 3 and K13b take 3 (0 OCR hits) |
| K13b take 1 | "ROUGELITE", "Level 12", "Blackwood Weald", "Greatsword" (plus OCR tokens ROUGELITE, ROUGELITE., Blackwood, Weald, Greatsword, Damage, +15%, Ride, 1,284,) | r6/kit/inbox/x_K13b_t1/K13b_t1.txt line 16; r6/kit/inbox/rev4/pilot/K13b_t1/parts.json lines 594, 690, 1991, 2003, 2015; r6/kit/inbox/rev4/pilot/K13b_t1/readings.txt; r6/kit/inbox/x_diag_r3/diagnostic_cuts/K13b_t1/parts.json lines 528, 624, 1312, 1324, 1336 | Check 1 Four corners FAIL (line 15), Check 2 Piece count and reading FAIL (line 16), Check 3 Fringe FAIL (line 17); frozen pilot cutter Check 6 Reading OCR FAIL (9 confirmed hits in rev4/pilot/K13b_t1/readings.txt; 2 hits in x_diag_r3/diagnostic_cuts/K13b_t1/readings.txt) | Replaced: replaced by K13b take 2 and then standing K13b take 3 (0 OCR hits) |

## Round 5 and Round 6 Eye Reading by painter_ab

MEASURED (by painter_ab, quoted from r6/kit/inbox/x_pab_job24_step2/pab_job24_step2_mail.txt, not measured by this desk): painter_ab opened 130 clean pictures by eye across Round 5 (74 pictures) and Round 6 (56 pictures) covering every title-capable group (SC7, SC8, UI19, UI26, UI27, UI28, UI32, UI33, UI46, UI47 in Round 5; SC9, UI55, UI67, UI68 in Round 6).
MEASURED (by painter_ab, pab_job24_step2_mail.txt): 87 of the 130 clean pictures show a game title (Round 5: UI32 16/16, UI33 16/16, UI46 4/4, UI47 1/1; Round 6: UI67 12/15, UI68 38/38). Every one of the 87 reads D-U-S-K space K-N-I-G-H-T (DUSK KNIGHT). 0 wrong, 0 doubtful. The remaining 43 pictures show no title (Round 5: SC7-1, SC8-1, UI19-1..4, UI26 x13, UI27 x5, UI28 x13; Round 6: SC9-1_c, UI55-1, UI55-1_c, UI67-1_m4, UI67-2_m4, UI67-4_m4).
STATED (Project Planner ruling, relayed by root in Job 15): painter_ab's OCR sweep over the other Round 5 and Round 6 pictures was stopped because the existing records are enough and no new sweep is wanted.
UNKNOWN: The other 4,422 Round 5 and Round 6 clean pictures (outside the 130 opened by painter_ab) have no saved OCR output and were not opened by eye, so their picture-level title status remains UNKNOWN.

## Every Reference Picture Handed to a Painter in Round 7

MEASURED: Across all Round 7 sent orders (r6/kit/orders/*/ORDER.md, r6/kit/briefs/SEND_*.txt, LD*_*.txt) and all take .txt records under r6/kit/inbox/ (x_K*, K04_t1, x_ld*), painters were handed 24 distinct reference pictures from Rounds 1 to 6 (1 from Round 3, 1 from Round 4, and 22 from Round 6), plus 49 internal Round 7 kit files (layout guides, earlier raw takes, and middle-strip crops for edits). Zero pictures from Round 1, Round 2, or Round 5 were handed to a painter in Round 7.

| Round | Reference picture | sha256 | Takes / orders handed this picture |
| --- | --- | --- | --- |
| Round 3 | Rouge lite Game - Round 3 CO7 - Clean - 1672x941.png | 2ff10f0eda414dac364772315d5544c743052f2bca63fa91aa6adc628a8643b3 | K21_t1, K22_t1, K22_t2, K23_t1, K23_t2 (orders K21, K22, K23) |
| Round 4 | Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png | d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af | 56 takes across all 20 orders: K01_t1, K01_t2, K02A_t1, K02B_t1, K03A_t1, K03B_t1, K03D_t1, K04_t1, K04W_t1, K04W_t2, K04W_t3, K05_t1, K06_t1, K07_t1, K08_t1, K09_t1, K09_t2, K09A_t3, K09A_t4, K13_t1, K13_t2, K13a_t1, K13a_t2, K13b_t1, K13b_t2, K14_t1, K14_t2, K14_gold_edit_t1, K15_t1, K15_t2, K17A_t1, K17B_t1, K17C_t1, K17C_edit_draft, K18A_t1, K18B_t1, K18B_t2, K19A_t1, K19B_t1, K20_t1, K21_t1, K22_t1, K22_t2, K23_t1, K23_t2, K24_t1, K24_t2, K24_t3, K26_t1, K28_t1, K28_t2, K29_t1, K30_t1, K30A_t2, K30B_t2, K31_t1 |
| Round 6 | Rouge lite Game - Round 6 UI56-1 take 2 - Clean - 852x1846.webp | 7f767df87f0093fa0f0a542d8c080c7f601fdbda7b020fba471b94b672491fa2 | K08_t1, K26_t1, K29_t1 |
| Round 6 | Rouge lite Game - Round 6 UI57-1_m3 - Clean - 1672x941.webp | 2831ff139e18415b28ebab4033396f7e012410f5fdfc8db896c811900e95f29b | K17A_t1 |
| Round 6 | Rouge lite Game - Round 6 UI57-1_m4 - Clean - 1672x941.webp | 01b7172f18c0e5ba1767a6ca1327904871324cb3dad30bce27d3169dd8acc9c2 | K17A_t1 |
| Round 6 | Rouge lite Game - Round 6 UI57-1_m6 - Clean - 1671x941.webp | 1b08819ac2ffe9276f7ddfac1f95d437afc52902244519001fc48282c5a9187c | K19B_t1 |
| Round 6 | Rouge lite Game - Round 6 UI58-1_m1 - Clean - 1672x941.webp | 160a7d819917026f7da1190c29d0268a7bc940c79e0c52bf1fc233b7b4969166 | K30_t1, K30A_t2, K30B_t2 |
| Round 6 | Rouge lite Game - Round 6 UI58-3_m1 take 2 - Clean - 852x1846.webp | ebb12c616771f982b339b38e231bf3ecd819bf7f5144110257a9ead1d7e9f661 | K09_t1 |
| Round 6 | Rouge lite Game - Round 6 UI59-1_m4 - Clean - 1672x941.webp | 867408b6764b2563356522ee11e5900514d7f437590a2e4708f39873ad52a5cc | K20_t1 |
| Round 6 | Rouge lite Game - Round 6 UI59-3_m1 - Clean - 851x1847.webp | 79d954d0f42e2f3df3e6f4f4a5ed57580963f45ccbe67d11843c9ee7c0004c58 | K02A_t1, K02B_t1 |
| Round 6 | Rouge lite Game - Round 6 UI62-1 - Clean - 852x1846.webp | 7301fa2073fccf9c83863490f387e0047773c0c2345f206b283baeb9c3e21008 | K03A_t1, K19A_t1 |
| Round 6 | Rouge lite Game - Round 6 UI68-3_m1_c take 4 - Clean - 794x1722.webp | 0fe62bde1914cfa1d860feb5bca13317283c506c0396ecfb87e92e8529640029 | K07_t1, K14_t1, K14_t2 |
| Round 6 | Rouge lite Game - Round 6 UI69-2_m6 take 2 - Clean - 1448x1086.webp | f34822ff5933b467edc8dc6be62178b8bd37185e14064c22ac20b151624a9179 | K08_t1, K18A_t1, K18B_t1, K18B_t2 |
| Round 6 | Rouge lite Game - Round 6 UI69-3_m7_c take 2 - Clean - 794x1741.webp | 2d248f6639b0dc39dcb0053bb04f2c56b3204bc5214815197708a90831a3c9e0 | K14_t1, K14_t2 |
| Round 6 | Rouge lite Game - Round 6 UI70-1 - Clean - 1672x941.webp | a7e6ad4ce393951a01e7f357ea3d634c4a08b759b868410b2b9f942de6e725e7 | K29_t1 |
| Round 6 | Rouge lite Game - Round 6 UI70-2 - Clean - 1448x1086.webp | 22c7c4c0f6414fa466eb5f227c2837aaf719130c4581e4caaf64bb7ec02537ab | K02B_t1 |
| Round 6 | Rouge lite Game - Round 6 UI71-1_m2 - Clean - 1672x941.webp | b6cda2deef06146d72c94683b073e54c640b4b83eb817175d487423da58734f6 | K03B_t1, K18B_t1, K18B_t2 |
| Round 6 | Rouge lite Game - Round 6 UI72-1_m1 - Clean - 1672x941.webp | 637a18295f203d024eb515b079288ebb00bbb5c8ced4941bead8e26280efb54a | K06_t1 |
| Round 6 | Rouge lite Game - Round 6 UI75-1_m1 - Clean - 1672x941.webp | c22170b989d9ff8a6afb924a177af6797647cfe902e723e303bd66be803cf535 | K07_t1, K31_t1 |
| Round 6 | Rouge lite Game - Round 6 UI76-1_m1 - Clean - 1671x941.webp | 8196dcb1f10232ff1704c5e90af6886d7ea29bd3574767e2a9c261dc16517997 | K30_t1, K30B_t2 |
| Round 6 | Rouge lite Game - Round 6 UI77-1_m1 take 2 - Clean - 852x1846.webp | c0129ba1aebd1fa743140e643e800fa2553bc825eaf097c17bae5c1bcffdc789 | K06_t1 |
| Round 6 | Rouge lite Game - Round 6 UI78-1_m1 - Clean - 1672x941.webp | 1416d6d78d34c212dbe0b07be7136d5eb6be22510ae446cd5f3d3acc76d55a47 | K09_t1, K09_t2 |
| Round 6 | Rouge lite Game - Round 6 UI79-1_m1 - Clean - 1671x941.webp | 6a4faac0b0e8532c40af9b56951e44ba006300ec71f6f5aa8d6829e7ddda1b82 | K31_t1 |
| Round 6 | Rouge lite Game - Round 6 UI86-3_m2 take 2 - Clean - 852x1846.webp | 7e1504a0be058ac924870292a8dfa429d75c0f3ca454c75ceaed222aceeee318 | K18B_t1 |

## Eye Check of the Two Round 1 to 4 Reference Pictures

MEASURED (opened by eye, game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png, sha256 d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af): Shows ROUGELITE in large gold letters at top left under the red wax seal. Also shows these other words and numbers: Choose your fate, Begin Run, Armoury, Blackwood Weald, Ride into darkness., 120 / 150, Level 12, Greatsword, Damage +15%, Whetstone, Crit +8%, 1,284, and 36.
MEASURED (opened by eye, game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO7 - Clean - 1672x941.png, sha256 2ff10f0eda414dac364772315d5544c743052f2bca63fa91aa6adc628a8643b3): Shows six blank decorative card frames (iron, oak wood, ornate gold, mossy stone, leather, bone/antler) on a plain white ground with blank dark interiors. Shows NO ROUGELITE and NO words, letters, or numbers of any kind (0 words).

## Round 1 to 4 Pictures Shown to Blind Readers in Kit Packets

MEASURED (from seat tars under r6/kit/inbox/ without opening any key, answer form, or card image: kbb-R7-PacketG-seat.tar.xz, kbb-R7-PacketI-part1-seat-a.tar.xz, kbb-R7-PacketI-part1-seat-b.tar.xz, kbb-R7-PacketI-part2-seat.tar.xz, kbb-R7-PacketIT-seat.tar.xz, kbb-R7-PacketJ-seat.tar.xz, and their READ-ME-FIRST.md / READ-ME.md files, plus non-key reports kbb-R7-two-proofs-rev4-READING.md, kbb-R7-R3-READING.md, kbb-R7-PacketI-part1-REPORT.md, kbb-R7-PacketI-part2-REPORT.md, kbb-R7-PacketJ-BUILD-REPORT.md): No Round 1 to 4 picture is named in any seat tar or seat README. Every kit packet contains cut Round 7 kit pieces (plates, hollow borders, panels, or 4x crops of kit pieces) laid on plain dark or mid-grey grounds with rulers.
UNKNOWN: Because no blind packet key or card PNG was opened, it is UNKNOWN from the seat tars alone whether any card image itself contains a pixel crop from a Round 1 to 4 picture.

