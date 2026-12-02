# Title word sweep: Round 5, Round 6 and Round 7 pictures

Written by title_word_sweeper for Project Planner. Every line that makes a claim starts with MEASURED (I measured it or looked at it), STATED (someone else's file says it) or UNKNOWN.

## Times

- MEASURED: started 10:19 AM MST, Nov 30, 2026. Finished 11:39 AM MST, Nov 30, 2026.

## Short answer

- MEASURED: no Round 5 UI picture (517 read) shows a wrong title word.
- MEASURED: no Round 6 UI picture (527 read) shows a wrong title word.
- MEASURED: one of the 18 Round 7 kit raw pictures shows the old word. `Kit K13b Take 1 Raw` reads ROUGELITE in large gold capitals, top left.
- MEASURED: five Round 7 kit proof pictures made from that take also read ROUGELITE. These sit outside the three sets I was given. I read them as an extra set (set E).
- MEASURED: three shown, passed Round 6 title-screen pictures carry no title letters at all (UI67-1_m4, UI67-2_m4, UI67-4_m4). That is not a wrong word. It is listed under "Odd things".

## What was read

- MEASURED: set A = 517 webp in `references/drafts/round-5/clean/` whose name holds "Round 5 UI".
- MEASURED: set B = 527 webp in `references/drafts/round-6/clean/` whose name holds "Round 6 UI".
- MEASURED: set C = the 18 png in `references/drafts/round-7/kit/raw/` at commit 1a721c2.
- MEASURED: origin/main moved while I worked, from 1a721c2 to beaeda0c (commit time 10:48 AM MST). I did not fetch. The worktree HEAD is still 1a721c2 and I changed nothing in it.
- MEASURED: at beaeda0c the raw folder holds 69 png. The 51 new ones are extra set D.
- MEASURED: the tree hashes of `round-5/clean`, `round-6/clean` and `round-6/LANDED.json` are the same in both commits. Sets A and B are not touched by the move.
- MEASURED: extra set E = 1,941 pictures in `references/drafts/round-7/kit/proofs/` plus the 1 picture in `references/drafts/round-7/kit/records/` (1,942), at beaeda0c. I added it at 11:21 AM MST after I saw ROUGELITE on proofs cut from K13b Take 1.
- MEASURED: every picture was read from the git object store with `git show`. Nothing was checked out. Nothing was written in the repo.

## The method that worked

- MEASURED: tesseract 5.5 through pytesseract, one thread per call (`OMP_THREAD_LIMIT=1`), four pictures at a time, 30 second limit per call. About one to two pictures a second.
- MEASURED: each picture is first brought to 1000 px wide (landscape) or 1300 px tall (portrait). Reading at full size did not work: `--psm 11` took minutes per picture on the iron texture.
- MEASURED: nine preparations are read and their words are joined: grey (psm 11); inverted grey (psm 11); inverted at twice the size (psm 11); gold-colour mask, HSV hue 8 to 38, saturation 60 up, value 110 up (psm 11 and psm 6); gold mask at half size (psm 11); bright-value threshold, V over 150 (psm 11); inverted at half size (psm 11); inverted red channel (psm 6).
- MEASURED: the program flags a picture when any word is within edit distance 2 of ROUGELITE, ROGUELITE, ROUGELIKE or ROGUELIKE; holds ROUGE, ROGUE, GELIT or UELIT; is the word LITE; is a near miss of KNIGHT (edit distance 1, NIGHT, KNIGH, KNIGT and the like); is a near miss of DUSK; or when the joined letters hold ROUGELITE, ROGUELITE or DUSKNIGHT.
- MEASURED: the program also records, for each picture, whether DUSK and KNIGHT were both found.
- MEASURED: after the program, I opened pictures with my own eyes as enlarged crops (see "Looking by eye").
- MEASURED: the scripts are `sweep.py` (reading, flags, contact sheets), `eyes.py`, `lite_check.py` and `eye_e.py` (crop sheets for looking), and `make_results.py` (builds results.csv).

## Control results

- MEASURED: Round 4 UI17-1: the program found ROUGELITE (8 of 9 preparations).
- MEASURED: Round 4 UI10-1, UI10-2, UI10-3, UI10-4: the program found ROUGELITE on all four (7 to 9 of 9 preparations).
- MEASURED: Round 5 UI47-1: the program found DUSK and KNIGHT (8 of 9 preparations) and raised no flag.
- MEASURED: Round 5 UI32 (16 pictures) and Round 6 UI67 (15 of 18 pictures): the program found DUSK and KNIGHT. My eyes agree. The other 3 UI67 pictures carry no title (see "Odd things").
- MEASURED: the full control output is in `log_controls.txt` and `ocr_controls.jsonl`.

## Counts

| Set | Pictures read | DUSK KNIGHT confirmed by eye | Flagged by the program | Confirmed wrong by eye | False alarms | Unreadable |
|---|---|---|---|---|---|---|
| A, Round 5 UI | 517 | 41 (37 large titles, 4 small text lines) | 41 | 0 | 41 | 0 |
| B, Round 6 UI | 527 | 59 (53 large titles, 6 small text lines) | 53 | 0 | 53 | 0 |
| C, Round 7 kit raw, first 18 | 18 | 0 | 1 | 1 | 0 | 0 |
| D, extra: Round 7 kit raw, 51 later | 51 | 0 | 0 | 0 | 0 | 0 |
| E, extra: Round 7 kit proofs | 1,942 | 0 | 20 | 5 | 15 | 1 |

- MEASURED: every number in the table.
- MEASURED: the program found DUSK and KNIGHT together on 41 pictures of set A and 59 of set B. I opened each of those 100 and each reads DUSK KNIGHT (or "Dusk Knight" in a sentence).
- MEASURED: the program found KNIGHT without DUSK on 100 pictures of set A and 100 of set B. It found DUSK without KNIGHT on none.
- MEASURED: the program found no ROUGELITE or ROGUELITE kind of word on any picture of set A, B or D.
- MEASURED: zero read errors and zero time-outs in sets A, B, C and D.
- MEASURED: the one unreadable picture is in set E: `Kit K28 Take 2 Job 5 Edge Recovery ... Changed Pixels Only 8x - 6864x8.png`. It is 8 pixels high. I did not open it.
- MEASURED: Round 6 UI55-1_c is 7064 x 1374. At 1000 px wide the program reads it weakly (36 word pieces, no flag). By eye on the contact sheet it shows knight portrait icons and no title.

## Pictures confirmed to show a wrong title

| Set | Repo path | What it reads | Take | Shown? Verdict (LANDED.json) | Where on the picture | Crop in `crops/` |
|---|---|---|---|---|---|---|
| C | `references/drafts/round-7/kit/raw/Rouge lite Game - Round 7 Kit K13b Take 1 Raw - 2752x1536.png` | R-O-U-G-E-L-I-T-E, large gold serif capitals on an iron plate with a red seal and laurel. Also "Level 12", faint "120 / 150", "Blackwood Weald", "Ride into darkness.", "Greatsword", "Damage +15%", "1,284", "36". | Take 1 | Not a Round 6 picture. No LANDED entry. | Top left, about 2 to 45 percent across and 2 to 25 percent down. | `Round 7 Kit K13b Take 1 - title plate reads ROUGELITE.jpg` |
| E | `references/drafts/round-7/kit/proofs/Rouge lite Game - Round 7 Kit K13b Take 1 Diagnostic Rev3 Finder unassigned 01 4 accepted run - 2632x425.png` | R-O-U-G-E-L-I-T-E on the same plate. Also "Level 12", faint "120 / 150". | Take 1 | No LANDED entry. | Left third of the strip. | `Round 7 Kit K13b Take 1 Diagnostic Rev3 Finder unassigned 01 4 accepted run - reads ROUGELITE.jpg` |
| E | `references/drafts/round-7/kit/proofs/Rouge lite Game - Round 7 Kit K13b Take 1 Diagnostic Rev3 Finder unassigned 01 5 flipped cap overlay - 3996x446.png` | R-O-U-G-E-L-I-T-E, and again mirrored and ghosted. | Take 1 | No LANDED entry. | Left panel; mirrored copy in the right panel. | `... 5 flipped cap overlay - reads ROUGELITE.jpg` |
| E | `references/drafts/round-7/kit/proofs/Rouge lite Game - Round 7 Kit K13b Take 1 Diagnostic Rev3 Finder unassigned 01 6 reader token crops - 448x1004.png` | R-O-U-G-E-L-I-T-E in two word crops, plus letter pieces "ROI", "GELI", "ITE". | Take 1 | No LANDED entry. | Second crop from the top and the last crop. | `... 6 reader token crops - reads ROUGELITE.jpg` |
| E | `references/drafts/round-7/kit/proofs/Rouge lite Game - Round 7 Kit K13b Take 1 Diagnostic Rev3 Proposal unassigned 01 - 820x119.png` | R-O-U-G-E-L-I-T-E on the same plate. Also "Level 12". | Take 1 | No LANDED entry. | Left third. | `Round 7 Kit K13b Take 1 Diagnostic Rev3 Proposal unassigned 01 - reads ROUGELITE.jpg` |
| E | `references/drafts/round-7/kit/proofs/Rouge lite Game - Round 7 Kit Pilot Diagnostic Rev3 Proposal montage - 830x582.png` | R-O-U-G-E-L-I-T-E on the same plate. Also "1,284" and "Level 12". | No take in the name | No LANDED entry. | Second row of four, left. | `Round 7 Kit Pilot Diagnostic Rev3 Proposal montage - reads ROUGELITE.jpg` |

- MEASURED: every row of the table. I opened each picture and read the letters one by one.
- MEASURED: none of the six is a Round 5 or Round 6 picture. None is listed in `round-6/LANDED.json`.
- STATED: `references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Kit K13b Take 1 Record.txt` says the take was made Nov 30 at 2:07 AM MST, that Round 4 UI17-1 was the reference handed in, and that the generator "treated the call as an in-place edit of UI17-1 and copied back the top (\"ROUGELITE\", health bar, \"Level 12\") and bottom" of UI17-1. It marks the reading check FAIL and says Take 2 switched generator.
- STATED: `references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Kit K13b Take 1 Diagnostic Rev3 Cut look record.json` gives the cut piece `unassigned.01` the verdict "fail" and gate false.
- STATED: `references/drafts/round-7/kit/README.md` says of the kit folder "Nothing here is approved" and that proofs "are not art".
- UNKNOWN: whether the K13b Take 1 raw picture or any of the five proofs was shown to Brandon or handed to a painter.

## Title, ending and swatch pictures: what each reads

- MEASURED: I opened each picture below as an enlarged crop and read the title letter by letter.
- STATED: for Round 6, the words in square brackets are the verdict and "shown" value from `round-6/LANDED.json`.

**Round 5 UI32, title screen** (16 pictures)

- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals. Pictures (9): UI32-1_m1, UI32-1_m2, UI32-1_m3 take 2, UI32-2_m1, UI32-2_m2, UI32-2_m3, UI32-3_m1, UI32-3_m2, UI32-3_m3.
- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals (dimmed state). Pictures (3): UI32-1_m4, UI32-2_m4 take 2, UI32-3_m4.
- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals, inside an iron plate. Pictures (3): UI32-4_m1, UI32-4_m2, UI32-4_m3.
- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals (dimmed state), inside an iron plate. Pictures (1): UI32-4_m4.

**Round 5 UI33** (16 pictures)

- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals. Pictures (12): UI33-1_m1, UI33-1_m2, UI33-1_m3, UI33-1_m4, UI33-2_m1, UI33-2_m2, UI33-2_m3, UI33-2_m4, UI33-3_m1, UI33-3_m2, UI33-3_m3, UI33-3_m4.
- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals, beside the BACK button; seal and laurel sit lower on the panel. Pictures (4): UI33-4_m1, UI33-4_m2, UI33-4_m3, UI33-4_m4.

**Round 5 UI34, the m7 pictures only** (4 pictures)

- MEASURED (eye): reads no large title; small white text reads "Dusk Knight is open in another tab". Pictures (4): UI34-1_m7, UI34-2_m7, UI34-3_m7, UI34-4_m7.

**Round 5 UI46, the ending** (24 pictures)

- MEASURED (eye): reads no game title; reads MOUNT WON / GIANT BOAR / CONTINUE. Pictures (4): UI46-1_m1, UI46-2_m1, UI46-3_m1, UI46-4_m1.
- MEASURED (eye): reads no game title; reads WORLD MAP. Pictures (8): UI46-1_m2, UI46-1_m6, UI46-2_m2, UI46-2_m6, UI46-3_m2, UI46-3_m6, UI46-4_m2, UI46-4_m6.
- MEASURED (eye): reads no game title; reads MOUNT WON / GRYPHON / CONTINUE. Pictures (4): UI46-1_m3, UI46-2_m3, UI46-3_m3, UI46-4_m3.
- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals, with CONTINUE. Pictures (4): UI46-1_m4, UI46-2_m4, UI46-3_m4, UI46-4_m4.
- MEASURED (eye): reads no game title; reads CREDITS (BACK, WORLD MAP). Pictures (4): UI46-1_m5, UI46-2_m5, UI46-3_m5, UI46-4_m5.

**Round 5 UI47, kit swatch** (1 pictures)

- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals, inside an iron plate; also RIDE, UPGRADES, Borderland Keep Level 4. Pictures (1): UI47-1.

**Round 6 UI67, title screen** (18 pictures)

- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals. Pictures (12): UI67-1_m3 [pass, shown], UI67-2_m3 [pass, shown], UI67-3_m1 [pass, shown], UI67-3_m1_c [pass, shown], UI67-3_m2 [pass, shown], UI67-3_m2_c [pass, shown], UI67-3_m3 [pass, shown], UI67-3_m3_c [fault, not shown], UI67-3_m3_c take 2 [fault, shown], UI67-4_m1 [pass, shown], UI67-4_m2 [pass, shown], UI67-4_m3 [pass, shown].
- MEASURED (eye): reads NO TITLE LETTERS AT ALL: gameplay view with HUD (Level 1, 100 / 100, 00:00, 0, 0) and a faded ghost of the knight painting. Pictures (3): UI67-1_m4 [pass, shown], UI67-2_m4 [pass, shown], UI67-4_m4 [pass, shown].
- MEASURED (eye): reads DUSK KNIGHT, faded, over the gameplay view. Pictures (3): UI67-3_m4 [fault, not shown], UI67-3_m4 take 2 [unreviewed, not shown], UI67-3_m4_c take 2 [pass, shown].

**Round 6 UI68** (38 pictures)

- MEASURED (eye): reads DUSK KNIGHT (D-U-S-K K-N-I-G-H-T), large gold capitals. Pictures (38): UI68-1_m1 [fault, not shown], UI68-1_m1 take 2 [pass, shown], UI68-1_m2 [fault, not shown], UI68-1_m2 take 2 [pass, shown], UI68-1_m3 [fault, not shown], UI68-1_m3 take 2 [pass, shown], UI68-1_m4 [fault, not shown], UI68-1_m4 take 2 [pass, shown], UI68-2_m1 [pass, shown], UI68-2_m2 [pass, shown], UI68-2_m3 [fault, not shown], UI68-2_m3 take 2 [pass, shown], UI68-2_m4 [pass, shown], UI68-3_m1 [fault, not shown], UI68-3_m1 take 2 [unreviewed, not shown], UI68-3_m1_c [fault, not shown], UI68-3_m1_c take 2 [fault, not shown], UI68-3_m1_c take 3 [fault, not shown], UI68-3_m1_c take 4 [pass, shown], UI68-3_m2 [unreviewed, not shown], UI68-3_m2 take 2 [unreviewed, not shown], UI68-3_m2_c [fault, not shown], UI68-3_m2_c take 2 [pass, shown], UI68-3_m3 [unreviewed, not shown], UI68-3_m3 take 2 [unreviewed, not shown], UI68-3_m3_c [fault, not shown], UI68-3_m3_c take 2 [fault, shown], UI68-3_m4 [unreviewed, not shown], UI68-3_m4 take 2 [unreviewed, not shown], UI68-3_m4_c [fault, not shown], UI68-3_m4_c take 2 [pass, shown], UI68-4_m1 [fault, not shown], UI68-4_m1 take 2 [fault, shown], UI68-4_m2 [fault, not shown], UI68-4_m2 take 2 [pass, shown], UI68-4_m3 [fault, not shown], UI68-4_m3 take 2 [pass, shown], UI68-4_m4 [pass, shown].

**Round 6 UI69, the m7 pictures only** (6 pictures)

- MEASURED (eye): reads no large title; small white text reads "Dusk Knight is open in another tab". Pictures (6): UI69-3_m7 [unreviewed, not shown], UI69-3_m7 take 2 [unreviewed, not shown], UI69-3_m7_c [fault, not shown], UI69-3_m7_c take 2 [fault, shown], UI69-4_m7 [fault, not shown], UI69-4_m7 take 2 [fault, shown].

## Looking by eye

- MEASURED: I opened 163 pictures of set A and 166 of set B as enlarged crops. These are: every flagged picture; every UI32, UI33, UI46, UI47, UI67 and UI68 picture; the ten UI34 and UI69 pictures with the "open in another tab" line; all 200 pictures where the program found KNIGHT without DUSK; and the eight pictures where it found the word LITE.
- MEASURED: on all 200 KNIGHT-without-DUSK pictures the word sits inside item or label text ("Knight's Lance", "Knight's Plate", "Lion Knight", "Raven Knight", "Knight + Destrier", "(Ogre-Knight)", "Evolves Knight's Lance" and the like). None carries a title.
- MEASURED: I opened all 18 pictures of set C and all 51 of set D as reduced previews, and the two with words at larger size.
- MEASURED: in set E I opened 32 pictures: the 20 flagged ones and all 16 proofs made from K13b Take 1 and K13 Take 2 (4 are in both groups). The other 1,910 were read by the program only.
- MEASURED: the crop sheets I looked at are kept in `eye/` (5.1 MB).

## Contact sheets

- MEASURED: I made 22 sheets for set A and 22 for set B (24 pictures a sheet, 400 px cells, JPEG quality 70) and looked through all 44.
- MEASURED: at that size the large gold words are readable and small text is not.
- MEASURED: every large gold word I saw is DUSK KNIGHT or a screen header: LEVEL UP, BANISH?, TREASURE, EVOLUTION, FUSION, PAUSED, LEAVE THE RUN?, VICTORY, DEFEAT, FALLEN, CONTROLLER LOST, SETTINGS, IMPORT SAVE, DELETE ... SAVE?, WORLD MAP, BORDERLAND KEEP, BLACKWOOD WEALD, UPGRADES, LOADOUT, OUTFITTER, STORE, STABLE, CODEX, RESUME RUN, EVOLUTION READY, CHOOSE ONE CHANGE, MOUNT WON, GIANT BOAR, GRYPHON, CREDITS, REFUND UPGRADES?, ABANDON THIS RUN?, and enemy or boss names (GARGOYLE HOUND, BRIAR THRALL, CASTELLAN VANE, IRONCLAD CAPTAIN).
- MEASURED: I saw no ROUGELITE on any sheet.
- MEASURED: the sheets total 19 MB. That is under 80 MB, so I kept them in `sheets/`, with `index_A.json` and `index_B.json` naming the pictures on each sheet.

## Set C and set D: any letters or words on a kit raw picture

- MEASURED: `Kit K13b Take 1 Raw` carries words. They are listed in the table above.
- MEASURED: `references/drafts/round-7/kit/raw/Rouge lite Game - Round 7 Kit K13 Take 2 Raw - 2752x1536.png` carries words and no title: "Blackwood Weald", "Ride into darkness.", "Greatsword", "Damage +15%", "1,284", "36", along the bottom. A crop is in `crops/`.
- STATED: the K13 Take 2 record says the same: "text from UI17-1 bled into the lower half", reading check FAIL.
- MEASURED: the other 16 pictures of set C carry no letters or words.
- MEASURED: all 51 pictures of set D carry no letters or words. They show blank frames, plates, bars, ribbons, seals, laurels, pips and plain gold or iron fields on magenta, green or black.
- MEASURED: the program's words on those 67 blank pictures are texture noise. None is a flag.

## False alarms (a program flag my eyes do not confirm)

- MEASURED: set A, 41 false alarms. Four are the word LITE: UI21-1_m4 (LEVEL UP header and texture), UI25-1_m3 (fire texture), UI32-3_m4 (the laurel above DUSK KNIGHT), UI49-2 (small text "Elite (Ironclad ..."). Two are the title read with one K dropped: UI33-2_m2, UI46-3_m4. The other 35 are misreads of KNIGHT (KNIGH, NIGHT, NIGHTS, KOIGHT, KNIEHT and the like) in a correct DUSK KNIGHT title or in item text.
- MEASURED: set A false alarms by name: UI21-1_m4, UI21-2_m2, UI21-4_m5, UI22-3_m5, UI22-3_m6, UI23-3_m2, UI24-1_m2, UI24-2_m1, UI24-3_m1 take 2, UI24-4_m1, UI25-1_m3, UI26-3_m1, UI28-3_m1, UI29-3_m4 take 2, UI31-2_m5, UI32-1_m1, UI32-1_m2, UI32-1_m4, UI32-3_m4, UI32-4_m1, UI32-4_m2, UI32-4_m4, UI33-1_m1, UI33-1_m2, UI33-1_m3, UI33-1_m4, UI33-2_m2, UI33-3_m4, UI33-4_m3, UI34-3_m7, UI40-4_m1, UI42-1_m2, UI46-1_m4, UI46-3_m4, UI46-4_m4, UI49-2, UI49-3, UI52-3_m1 take 2, UI52-3_m2, UI52-4_m2, UI53-4_m2.
- MEASURED: set B, 53 false alarms. Four are the word LITE: UI69-3_m8 (frame edge texture), UI69-4_m6 take 2 (small text "... shrines and elites. Danger warn ..."), UI75-3_m2 (tab label CARD FRAMES), UI75-3_m4 (the laurel over STORE). Ten are the title read with one K dropped: UI67-4_m1, UI68-1_m3, UI68-1_m3 take 2, UI68-2_m3, UI68-2_m3 take 2, UI68-2_m4, UI68-3_m1_c take 3, UI68-3_m3_c take 2, UI68-4_m1, UI69-4_m7 take 2. The other 39 are misreads of KNIGHT in a correct title or in item text ("Midnight Chevrons" among them).
- MEASURED: set B false alarms by name: UI58-2_m2, UI58-3_m2, UI58-4_m1 take 2, UI59-3_m1, UI59-3_m1_c, UI59-3_m4 take 2, UI59-4_m2 take 2, UI61-3_m1_c, UI66-2_m5_c, UI67-1_m3, UI67-3_m1, UI67-3_m2, UI67-3_m4 take 2, UI67-3_m4_c take 2, UI67-4_m1, UI67-4_m2, UI67-4_m3, UI68-1_m1 take 2, UI68-1_m2, UI68-1_m2 take 2, UI68-1_m3, UI68-1_m3 take 2, UI68-1_m4, UI68-1_m4 take 2, UI68-2_m3, UI68-2_m3 take 2, UI68-2_m4, UI68-3_m1_c take 3, UI68-3_m2, UI68-3_m2_c, UI68-3_m2_c take 2, UI68-3_m3, UI68-3_m3_c take 2, UI68-3_m4 take 2, UI68-3_m4_c take 2, UI68-4_m1, UI68-4_m2, UI68-4_m3 take 2, UI68-4_m4, UI69-3_m8, UI69-4_m6 take 2, UI69-4_m7 take 2, UI73-3_m1 take 2, UI73-3_m2 take 2, UI73-4_m1, UI73-4_m1 take 2, UI74-1_m1, UI74-4_m1 take 2, UI75-1_m6, UI75-3_m2, UI75-3_m4, UI84-2_m1, UI84-4_m2 take 2.
- STATED: of the 53 flagged set B pictures, LANDED.json lists 28 as pass and shown, 9 as fault and shown, 11 as fault and not shown, 5 as unreviewed and not shown. Each row is in results.csv.
- MEASURED: set E, 15 false alarms. Each is a "Joins 4x" proof whose small maker caption "right join / 4x" was read as NIGHT or KNIGHT. None carries a title.

## Odd things about the title

- MEASURED: Round 6 UI67-1_m4, UI67-2_m4 and UI67-4_m4 show no title letters at all. Each shows the gameplay view with the HUD ("Level 1", "100 / 100", "00:00", "0", "0") and a faded ghost of the knight painting. The program also found no title on them.
- STATED: LANDED.json lists all three as pass and shown.
- MEASURED: Round 6 UI67-3_m4, UI67-3_m4 take 2 and UI67-3_m4_c take 2 show DUSK KNIGHT faded over the gameplay view. The spelling is right.
- STATED: LANDED.json lists UI67-3_m3_c take 2 as fault and shown, with the fault "Top-right Settings Gear overlaps the 'T' of 'DUSK KNIGHT'". This is the only LANDED fault that holds the words DUSK KNIGHT. I read D-U-S-K K-N-I-G-H-T on that picture.
- STATED: two more LANDED faults use the word "title": UI68-1_m1 take 1 and UI68-1_m4 take 1 (fault, not shown) say the picture's size "shifts the protected layout" of the Round 5 painting and title. Both read DUSK KNIGHT to my eyes, and both were replaced by a take 2 that is pass and shown.
- MEASURED: no LANDED fault holds the word ROUGELITE, ROUGE or ROGUE.
- MEASURED: on Round 5 UI33-4_m1 to m4 the title sits beside the BACK button and the seal and laurel sit lower on the panel. The spelling is right.
- MEASURED: on Round 5 UI32-4_* and UI47-1 the title sits inside an iron plate. The spelling is right.
- MEASURED: ten pictures (all I found) carry the name in a sentence, in title case and small white text: "Dusk Knight is open in another tab" (Round 5 UI34-1_m7 to UI34-4_m7; Round 6 UI69-3_m7, its take 2, UI69-3_m7_c, its take 2, UI69-4_m7, its take 2).
- MEASURED: I saw no picture in set A or B with two titles, a misspelt title, a lower-case title, or a title with a letter cut off.
- MEASURED: Round 6 UI86 plates carry small maker captions ("Old / donor patch / new registration", "Original", "Patch diagnostic", "Standalone exact mark"). They are not titles.
- MEASURED: 9 set B pictures have no LANDED.json entry: UI61-1_m1a, UI61-1_m1b, UI61-2_m1a, UI61-2_m1b, UI61-3_m1a, UI61-3_m1a take 2, UI61-4_m1a, UI61-4_m1a take 2, UI64-1_m2. None is flagged.
- MEASURED: every file name in all sets starts "Rouge lite Game". That is the file name, not a word inside a picture.
- STATED: `references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Root Picks.md`, pick 52, says file names keep the project's name until Brandon renames the chat.

## What stayed UNKNOWN

- UNKNOWN: which pictures Brandon was looking at about 10:10 AM MT. No Round 5 or Round 6 UI clean picture carries the old word, so those do not explain it.
- UNKNOWN: a small wrong word on one of the 715 set A and B pictures I did not open as a crop. The program reads those at 1000 px wide and I saw them only at contact-sheet size. The controls prove the program on large titles. It did also read the small "Dusk Knight is open in another tab" line on ten pictures, which shows it can read small text, but not that it always does.
- UNKNOWN: a wrong word on the 1,910 set E proofs I did not open. The program reads very wide or very tall strips poorly at the size it uses.
- UNKNOWN: pictures outside the named folders. I did not read the stamped copies, sheets and contact sheets in `references/drafts/round-5/`, the 2,275 non-UI files in `round-5/clean/`, the 1,068 non-UI files in `round-6/clean/`, the 300 files in `round-6/extra/`, or anything that landed after commit beaeda0c.
- UNKNOWN: whether the six ROUGELITE pictures in the kit folder have been shown to Brandon or handed to a painter.

## Files in this folder

- MEASURED: `REPORT.md` (this file); `results.csv` (3,055 rows: A 517, B 527, C 18, D 51, E 1,942); `sweep.py`, `eyes.py`, `lite_check.py`, `eye_e.py`, `make_results.py`; `ocr_controls.jsonl`, `ocr_A.jsonl` to `ocr_E.jsonl` (every word the program read) and their logs; `crops/` (6 crops of the confirmed wrong pictures and 1 crop of the K13 Take 2 stray words); `sheets/` (44 contact sheets, 19 MB); `eye/` (crop sheets I looked at, 5.1 MB).
- MEASURED: results.csv has the seven columns asked for, then five more: code_name, take, eye_result_for_flag, landed_verdict_round6, landed_shown_round6.
- MEASURED: my temp folder `/tmp/tws/` is empty at the end. I also removed 21 leftover tesseract temp files of my own from `/tmp` (4.2 MB, left by two runs I stopped). I pushed nothing and wrote nothing outside this folder.
