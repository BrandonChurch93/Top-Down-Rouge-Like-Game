# READING for the closing set of `menu_rows_writer`: LR489

One row, LR489, the shared answers of G2R-13 Part 2 with the P2C rulings the map gives it, in the two forms P2C-132 asks for. `rulings/LR489.md` in this folder is the row whole, on its own lines, for `game-plan/rulings/LR489.md`: 131,041 characters on 585 lines, the longest line 2,602 characters, with 110 numbered points. `rows.md` is the table row: one line of 2,709 characters and its line end, its Ruling cell a summary of 1,492 characters that names every part in the file's order and ends `Whole in game-plan/rulings/LR489.md.`. `notes.json` holds the 26 notes for old rows of section (d). All three are built or checked from one source: `build_rows.py` writes the file and the row from the four files under `src/`; a cure is made in `src/`, never in a built file. `rows_check.py` checks the file as the row was checked, the summary against the file and the notes against the file and the old rows, and writes `rows_check.txt`, which ends `RESULT: PASS` with 0 misses. The fourth source file, `src/04_late.txt`, is part D of the row: the rulings laid after the row closed (`research/round7/lead/integrate3/ROWS-LATE-TASK.md`). It holds two, P2C-193 and P2C-194, whose first row is LR511; P2C-194 is the last ruling by the lead's word of 9:40 AM MT, Dec 2. A later ruling was one more step of the same kind: one entry in `LATE` of `build_rows.py`, one `#R` and one `#W` in `src/04_late.txt`, a note at each point above that it touches with its line in `LATE_NOTES` of `rows_check.py`, and any sentence it changes put in `REFUSED` there.

Plan line numbers here are those of the plan as it stood before the edits (v0), as ENDGAME.md asks.

## (a) The row, its ruling files and lines, its points

LR489 has 109 numbered points: 24 from the shared answers, 63 from Part 2 (How Part 2 is read, P2-1 to P2-60, section H, section I), 21 from the two lists of corrections and 2 ruled after the row closed (P2C-193, nine of its 64 points in one sentence each; P2C-194, its point (b), seventeen sentences for the 22 rules of that point). Each point keeps its short name and is a paragraph of its own in the file, so `P2-44` is found by a search for `P2-44.`.

| Point | Short name | File | Lines |
|---|---|---|---|
| (1) | S1 | `research/round7/lead/g2/part2/SHARED.md` | line 11 |
| (2) | S2 | `research/round7/lead/g2/part2/SHARED.md` | line 13 |
| (3) | S3 | `research/round7/lead/g2/part2/SHARED.md` | line 15 |
| (4) | S4 | `research/round7/lead/g2/part2/SHARED.md` | line 17 |
| (5) | S5 | `research/round7/lead/g2/part2/SHARED.md` | line 19 |
| (6) | S6 | `research/round7/lead/g2/part2/SHARED.md` | line 21 |
| (7) | S7 | `research/round7/lead/g2/part2/SHARED.md` | lines 23 to 28 |
| (8) | S8 | `research/round7/lead/g2/part2/SHARED.md` | lines 30 to 34 |
| (9) | S9 | `research/round7/lead/g2/part2/SHARED.md` | line 36 |
| (10) | S10 | `research/round7/lead/g2/part2/SHARED.md` | line 38 |
| (11) | S11 | `research/round7/lead/g2/part2/SHARED.md` | line 40 |
| (12) | N1 | `research/round7/lead/g2/part2/SHARED.md` | lines 44 to 47 |
| (13) | N2 | `research/round7/lead/g2/part2/SHARED.md` | lines 49 to 52 |
| (14) | N3 | `research/round7/lead/g2/part2/SHARED.md` | line 54 |
| (15) | N4 | `research/round7/lead/g2/part2/SHARED.md` | line 56 |
| (16) | N5 | `research/round7/lead/g2/part2/SHARED.md` | lines 58 to 62 |
| (17) | N6 | `research/round7/lead/g2/part2/SHARED.md` | lines 64 to 68 |
| (18) | N7 | `research/round7/lead/g2/part2/SHARED.md` | line 70 |
| (19) | N8 | `research/round7/lead/g2/part2/SHARED.md` | line 72 |
| (20) | N9 | `research/round7/lead/g2/part2/SHARED.md` | lines 74 to 78 |
| (21) | N10 | `research/round7/lead/g2/part2/SHARED.md` | line 80 |
| (22) | N11 | `research/round7/lead/g2/part2/SHARED.md` | lines 82 to 86 |
| (23) | L1 | `research/round7/lead/g2/part2/SHARED.md` | line 90 |
| (24) | L2 | `research/round7/lead/g2/part2/SHARED.md` | lines 92 to 97 |
| (25) | How Part 2 is read | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 6 to 13 |
| (26) | P2-1 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 17 to 21 |
| (27) | P2-2 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 23 |
| (28) | P2-3 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 25 to 30 |
| (29) | P2-4 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 32 to 35 |
| (30) | P2-5 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 37 to 42 |
| (31) | P2-6 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 44 |
| (32) | P2-7 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 46 |
| (33) | P2-8 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 48 to 52 |
| (34) | P2-9 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 54 |
| (35) | P2-10 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 56 |
| (36) | P2-11 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 58 |
| (37) | P2-12 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 60 |
| (38) | P2-13 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 62 |
| (39) | P2-14 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 66 |
| (40) | P2-15 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 68 to 71 |
| (41) | P2-16 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 73 |
| (42) | P2-17 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 75 |
| (43) | P2-18 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 77 |
| (44) | P2-19 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 79 |
| (45) | P2-20 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 81 |
| (46) | P2-21 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 83 to 85 |
| (47) | P2-22 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 87 |
| (48) | P2-23 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 89 |
| (49) | P2-24 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 91 |
| (50) | P2-25 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 93 |
| (51) | P2-26 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 95 to 99 |
| (52) | P2-27 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 101 |
| (53) | P2-28 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 103 |
| (54) | P2-29 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 105 |
| (55) | P2-30 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 109 |
| (56) | P2-31 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 111 |
| (57) | P2-32 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 113 |
| (58) | P2-33 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 115 |
| (59) | P2-34 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 117 |
| (60) | P2-35 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 119 |
| (61) | P2-36 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 121 |
| (62) | P2-37 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 123 |
| (63) | P2-38 (section D: one sentence a point; LR493 is its row) | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 127 to 134 |
| (64) | P2-39 (section D: one sentence a point; LR493 is its row) | `research/round7/lead/g2/part2/PART2-RULING.md` | line 136 |
| (65) | P2-40 (section D: one sentence a point; LR493 is its row) | `research/round7/lead/g2/part2/PART2-RULING.md` | line 138 |
| (66) | P2-41 (section D: one sentence a point; LR493 is its row) | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 140 to 145 |
| (67) | P2-42 (section D: one sentence a point; LR493 is its row) | `research/round7/lead/g2/part2/PART2-RULING.md` | line 147 |
| (68) | P2-43 (section D: one sentence a point; LR493 is its row) | `research/round7/lead/g2/part2/PART2-RULING.md` | line 149 |
| (69) | P2-44 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 153 to 171 |
| (70) | P2-45 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 175 |
| (71) | P2-46 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 177 to 183 |
| (72) | P2-47 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 185 to 189 |
| (73) | P2-48 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 191 to 197 |
| (74) | P2-49 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 199 to 205 |
| (75) | P2-50 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 207 |
| (76) | P2-51 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 209 |
| (77) | P2-52 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 211 |
| (78) | P2-53 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 213 |
| (79) | P2-54 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 217 to 224 |
| (80) | P2-55 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 226 to 232 |
| (81) | P2-56 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 234 |
| (82) | P2-57 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 236 |
| (83) | P2-58 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 238 |
| (84) | P2-59 | `research/round7/lead/g2/part2/PART2-RULING.md` | line 240 |
| (85) | P2-60 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 242 to 247 |
| (86) | Section H of Part 2 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 249 to 255 |
| (87) | Section I of Part 2 | `research/round7/lead/g2/part2/PART2-RULING.md` | lines 257 to 275 |
| (88) | P2C-1 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 11 |
| (89) | P2C-4 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | lines 24 to 28 |
| (90) | P2C-8 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 36 |
| (91) | P2C-9 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 38 |
| (92) | P2C-10 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 40 |
| (93) | P2C-11 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 42 |
| (94) | P2C-14 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 51 |
| (95) | P2C-15 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 53 |
| (96) | P2C-18 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | lines 59 to 65 |
| (97) | P2C-19 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 67 |
| (98) | P2C-25 (one sentence: the map gives it to LR506 first) | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | lines 97 to 101 |
| (99) | P2C-27 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 105 |
| (100) | P2C-32 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 124 |
| (101) | P2C-33 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` | line 126 |
| (102) | P2C-36 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` | line 14 |
| (103) | P2C-57 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` | lines 195 to 198 |
| (104) | P2C-71 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` | lines 329 to 333 |
| (105) | P2C-75 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` | lines 359 to 360 |
| (106) | P2C-109 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` | lines 617 to 625 |
| (107) | P2C-120 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` | lines 706 to 713 |
| (108) | P2C-136 | `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` | lines 840 to 845 |
| (109) | P2C-193, its points (e), (z), (aa), (ab), (ac), (ad), (ae), (ai), (bl) | `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` (the same words stand in `research/round7/lead/integrate3/rulings_out/P2C-193.md`, lines 6, 27 to 32, 36 and 65, which the check reads) | head line 1386; lines 1391, 1412 to 1417, 1421 and 1450 |
| (110) | P2C-194, its point (b), rules (1), (2), (4) to (9), (11) to (14) and (16) to (20), with (21) and (22) in the sentence of (17) and, for (18), the sentence rule and the balance rule of its point (e) (28) | `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` (the same words stand in `research/round7/lead/integrate3/rulings_out/P2C-194.md`, lines 3 and 6, which the check reads) | head line 1452; line 1454; for (e) (28), line 1457 |

The head of each file is in the row too: the first paragraph under `## Ruling` carries lines 3 to 5 of `SHARED.md` (who wrote it, how a group's answer is used, the old numbers before 10:40 PM MT); the point `How Part 2 is read` carries the order of the lists, with the order that line 3 of `PART2-CORRECTIONS-1.md` gives; `## Why` carries the dates and what each list rests on.

The notes in brackets at the end of a point were written from these lines of the later rulings, each named in its note with its row from the map (`research/round7/lead/integrate3/P2C-MAP.tsv`): in `PART2-CORRECTIONS-1.md` the rulings P2C-2, 5, 6, 7, 12, 13, 16, 17, 20 to 23, 28 to 31 and 34 and the answer to the Results writer at line 158; in `PART2-CORRECTIONS-2.md` the rulings P2C-35, 37, 38, 39, 41, 42, 45, 46, 50, 51, 52, 56, 60, 62 to 67, 69, 72, 79, 80, 81, 88 (lines 443 to 455), 91, 100, 111, 116 (lines 674 to 681), 122 (lines 730 to 737), 124 (lines 744 to 749) and 128 (lines 770 to 775). That is 49 other rulings named in the notes. P2C-132 (lines 808 to 812) is named once more, in P2C-136 (a), with a bracket that says what it rules.

The seven notes that name P2C-193 (in P2-5, P2-13, P2-30, P2-50, P2-52, P2C-27 and P2C-120) were written from the nine lines of P2C-193 named in the table and, for the Credits in P2-50, from its point (g) (line 8 of the ruling's own file; LR510 by the ruling's head).

The seven notes that name P2C-194 (in P2-5, P2-13, P2-52, P2C-27, P2C-71, P2C-109 and P2C-120) were written from the rules of its point (b) that each names: (18) with (e) (28), (11), (17), (17), (6), (19) and (12).

## (b) Shortenings and readings a reader might question

Shortenings:

1. The reasons moved. Where a ruling gives its reason inside the point, the reason and the measure behind it stand in the Why cell, grouped by file, and the Ruling cell keeps what a builder does. A count that decides what is built (a width, a height, a step) stays in the Ruling cell.
2. Section D of Part 2 (P2-38 to P2-43, the Level up) is one sentence a point. It names one screen and LR493 is its row. The six short names are kept so that the references of other points land.
3. P2C-25 is one sentence (the padlock alone on a locked tile; the lock pair in the pane or the foot bar). The map gives it to LR506 first and to LR489 as its second row.
4. Paths on the lead's machine are left out or turned to repo paths: the sheets under `/tmp/lead_view/` and `dk_compose/out/` are named by their file names only, and the Round 5 drafts are written `references/drafts/round-5/`.
5. The lead's `I`, `me` and `my` are written `the lead`. A time that the file gives bare inside a list dated Dec 1 is written with `MT` and, where the day would be in doubt, `Dec 1`.
6. For the eight rulings that the map gives a second row, one sentence of the form `For <screen> (LR<n>) this means ...` was added where the ruling's own words speak of that screen: P2C-4 (LR497), P2C-14 (LR503, LR504, LR506), P2C-33 (LR493), P2C-36 (LR506), P2C-57 (LR491), P2C-71 (LR501), P2C-109 (LR498), P2C-120 (LR507). The sentence repeats the ruling; it adds no number.
7. The capitals rule of LR512 (P2C-88) is stated once in the opening and not at each button.

Readings of mine; each item says how the row writes it. P2C-136 (e) accepts 8 to 16 as written, with one word on 14; their numbers are kept because the ruling cites them:

8. P2-13 puts `Equipped` on the worn tile; P2C-28 moves it. P2C-28's head names neither P2-13 nor the tile's word, so the note is my reading of its text. Written as changed.
9. P2-48 (a) puts `Equipped` on the ridden mount's tile; P2C-65 (a) says the word is no longer on a tile. Written as changed by LR504, which its head supports.
10. P2C-8 (the badge over the name) against P2-13's `above the name`: written `Read with`.
11. S7 gives Pause 1,180 by 820 px on the computer; P2C-30 speaks of the same panel. Written `Read with`.
12. P2-35 gives the ring 98 pt on the upright painting; P2C-9 gives 3 L as 96.3 pt. Written as changed by P2C-9, since P2C-9 names P2-35.
13. P2C-1 names earlier points bare. The brackets say which list each is, by my reading of where the number is found: P2-47 and P2-56 `point 25` is the fourth list's; `remap_keys 10`'s `Point 20` is Part 1's; P2-43's `20 (g)` and P2-23's `Point 18` are the third list's; P2-25's is G2R-13a. P2C-15's `Line 374` is read as line 374 of `research/round7/lead/g2/RULINGS-G2.md`, in the third list.
14. P2C-10's note says there is one gold block on a results screen `at the place Q5 gives`. The words are from the first list's answer to the Results writer (line 158), not from a numbered ruling, and the file writes `Q5` alone; the row says so and names `victory Q5` as the reading of this row's writer (P2C-136 (e): it stays marked so).
15. S11's `both screens alike` is glossed as the Loadout writer's and the Store writer's screens.
16. P2C-57's line on other games is kept with its own label: the lead's recollection, UNKNOWN as evidence.
17. How the file is laid on lines (P2C-132 (a)). Each numbered point is a paragraph of its own. Inside a point, each lettered or numbered sub-point starts a line of its own, and so does the bracket note that closes a point; in `## Why` each ruling's reasons start a line of their own. The line ends are plain (no list marks), so a Markdown viewer shows a point as one flowing paragraph while the file itself has the lines. No word was added, dropped or changed for the file form: the check turns the line ends back to spaces and compares the result with the row as `build_rows.py` builds it.
18. P2C-136 is written whole as point (108), with two brackets of mine so that no second file is needed: in (a), what P2C-132 rules for a long row, in one sentence; after (e), the nine readings it accepts, one clause each, in this file's order. In (c) the ruling's `a slip of mine` is written `a slip of the lead's` (item 5).
19. What P2C-136 changed in points written before it: P2-48 gained a `Read with` note for (b) (`M65 holds` is read for the pinned name line only); P2C-120's note names LR511 for P2C-124 (b) and LR511 with LR491 and LR507 for P2C-128 (a) to (c), where it said `later than the map`; P2C-10's note marks `victory Q5` as the writer's reading. No other point was touched.
20. The summary in the table row rules nothing (P2C-132 (b)). It names the four parts, the short names in the file's order by their ranges, and one clause on what each group is about; the clauses in brackets after S1 to S11 and N1 to N11 are topics, not rulings. The Why cell names the four files and their times and says that the reasons, the measures, Brandon's words and the links stand in the file.
21. P2C-193 is not written whole here, and this is the largest shortening of the row. The map gives it to LR511 first and to LR489 among 24 rows after it, and the lead's word for a ruling under `also` is one sentence on what it means for the row, naming the first row. Point (109) is nine sentences, one for each point of P2C-193 whose head names LR489, each under the point's own letter and opening with the point's own name. A sentence keeps what the point rules for a part or a rule that several screens share: the formula of (z) with the two faces' figures, the four steps of (ab), every case of (ac), the figures of (ad), when a thing stops being NEW and where the tag stands (ae), the seven rules of sight (ai), and of (bl) the hold, the count behind stamp 23 and the builder's proposals that were taken. Left to LR511, which has the ruling whole: the pages and the browser the lead measured on, the md5 sums, the scripts' names, who builds what for round 3, the per-module counts of `FOOT ROSE`, the Codex's and the Remap's own lines in (e), the Store's own cure in (ab), the words that fell (the track's length of 9:41 PM MT, the shares measured on pictures, the ring's reach on every row), and in (bl) the four things that do not hold other than the hand rules, the breaker's count, `OPENER CUT`, the text tools' line and the order of the move. A reader who needs one of those needs LR511.
22. The seven notes at the points above are my reading of where P2C-193 touches the row; its heads name LR489 and no point of it. P2-5 (the passing notice's plate against `w.notice_h`), P2-13 (the tile's tag at the upper right corner of the picture's room), P2-30 (READY over no slot; (bl) itself names P2-30), P2-50 (the legend over a painting; the Credits by (g)), P2-52 (the window that scrolls: the foot, the end, the brought place, the glow), P2C-27 (a prompt's well) and P2C-120 (the glow of a thing out of view). All are `Read with`, none `Changed by`: see (c) 9. The note at P2C-27 says that a prompt's well is a window that scrolls; P2C-193 does not say so of the well by name, and the reading rests on (aa)'s `every window that scrolls` and on (bl)'s list of modules on which `FOOT ROSE` stands, which names `leave_prompt`, `refund_confirm`, `buy_confirm`, `end_run_confirm` and `restart_confirm`.
23. In (z) the words `wherever a rule of this row asks where letters stand, the sliver rule of (aa) first` are mine, to say what the placing means for this row; the formula and the figures are the ruling's. In (bl) `the placing of (z)` and `the sliver rule of (aa)` are my names for what stamp 23 carries, from (z) (`In stamp 23 ... take this placing`) and (aa) (`stamp 23's w.Scroll carries it`). The lead's `me` and `my` are written `the lead`; `MEASURED by him` of the collator is written `MEASURED by the collator`.
24. The summary was shortened to hold part D inside 1,500 characters: `numbered` left the first sentence, section A lost the word `section`, E reads `the lead's picks`, G `the orders`, H `still UNKNOWN`, I `the points by screen`, D of Part 2 `a sentence each, whole in LR493`, and the last sentence reads `ends with a note of what holds now`. No name left it. With P2C-194 part D reads `a sentence each: P2C-193 (9 points) and P2C-194 (17 rules of its point (b)), whole in LR511.`, and the summary has 8 characters to spare.
25. P2C-194 is not written whole here. The map gives it to LR511 first, where it stands whole as that row's point (18), and to LR489 under `also`. Of its 29 points one names LR489 in its head, (b), What holds on every screen, with 22 numbered rules. Point (110) is seventeen sentences, one for each rule the lead's mail of 9:40 AM MT lists, each under the label `(b) (n)` with the rule's own number. Three rules have no line of their own: (21), the lead's note on the foot rule, and (22), its reach, are given inside the sentence of (17), as the lead's mail groups them; (3), the floor is not the aim, has no sentence, since (17) says that it replaces (3). Two rules are left to LR511: (10), the HUD's slot gaps, and (15), a count that is void. The head of point (110) says all of this, and `LEFT` in `rows_check.py` holds it, so that the check counts 22.
26. What a sentence of point (110) leaves to LR511: the cross-references into (c), (h), (o), (q), (r) and the writers' own points; in (4) the list of the writers' points that the ruling of 4:10 AM MT takes and the reversal of the Results' point 2; in (16) the list `B-FALLS-28.tsv` and the count without the examples; in (19) the count of heads that shrink; in (22) the World map writer's 32 places and the shared list's line. The reasons the ruling gives inside a rule stand in the Why under the rule's label, for (4), (7), (8), (11), (16), (17), (18), (19) and (20).
27. In the labels `(b) (1)` and `(b) (2)` the ruling's own names `S1` and `S3` are the lead's items of the mail of 12:51 AM MT, not this row's points S1 and S3. The sentences say so in a bracket and do not open with those names, so that no reader takes them for points of this row.
28. The sentence of (18) gives the sentence rule and the balance rule in a bracket each. The words are from P2C-194 (e) (28), which (b) (18) points to and whose head names LR511 only; they are given so that the reader of this row knows what the two rules are without a second file. The examples of a text of two or three sentences, the long sentence that breaks inside by the line rule, lore of more than three sentences, `NO-BREAK.md` and the quoted sentences of the three pages are left to LR511. The Why of (18) names the three pages with their links, letter for letter as (e) (28) has them, and does not quote them.
29. In the Why of (16) the time `4:40 AM` is bare in the ruling and is written `4:40 AM MT`, as item 5 says. The path of the lead's looks on this machine is left out, as item 4 says.
30. The seven notes that name P2C-194 are my reading of where its rules touch the row. P2-5 (the notice: the sentence rule and the plate that takes one line more), P2-13 (the tick and the NEW tag), P2-52 (the window that scrolls: the foot rule for the build), P2C-27 (a prompt's well: the foot rule for the build), P2C-71 (own words; (6) names P2C-71), P2C-109 (nothing drawn smaller at a larger Text size) and P2C-120 (the chips; (12) names P2C-120). Six are `Read with`; the note at P2-5 is `Changed by`, by the lead's word of 9:56 AM MT, Dec 2 ((c) 10).

## (c) What does not fit, the files the row cites, and the counts

What did not fit, and how it was answered:

1. The size. Answered by P2C-132 and P2C-136 (a): the row is written whole as a file and the table keeps a summary. Nothing was cut. The row whole, with its line ends as spaces, is about 100,600 characters in its two cells (Ruling 85,138, Why 15,441).
2. The scope of Part 2. Answered by P2C-136 (a): section F (P2-45 to P2-53) stays whole in LR489.
3. Rulings later than the map. Answered by P2C-136 (d) and by the map itself, which now has P2C-124 (LR511) and P2C-128 (LR511, also LR491 and LR507). P2C-120's note takes those numbers. The map was read again as it stood with 139 lines, to P2C-138 (11:03 AM MT, LR491, the stat icons); the lines from P2C-124 on give this row P2C-136 only.
4. P2-48 against M65 (LR442). Answered by P2C-136 (b): P2-48's second point governs. The note for LR442 is the lead's, letter for letter, in `notes.json`. The Stable writer's edit LR504-03 (`research/round7/reports/stable_layout_writer/close/edits.json`) changes the screen's row in `game-plan/SCREENS-menus.md` (line 502), not row LR442 of `game-plan/LEAD-RULINGS.md`, and that writer's folder has no file of notes: so the note on LR442 is written once, here. `LR504's Point gains ...` is for the writer of LR504.
5. The slip in P2C-62 (b). Answered by P2C-136 (c): `P2-8` there is a slip for S2; the note stands under S2 and P2-29 only.
6. The map. No line of the map was found wrong against a ruling's head.
7. The run answers' short names. Part 2 names the first set's rows by their short names (R12, R13, R22, R23; M2 to M78). The row adds the row number after each (R-number plus 333, M-number plus 377) where the file gives the short name alone. For rule PN, which Part 2 names bare, the row adds where it stands (`game-plan/SCREENS-run.md` line 89) and the two rows that use it (LR346, LR367); both were read in the plan, not in a ruling.
8. New, for the lead. Two rulings later than this row's first writing speak of things LR489 rules, and their heads name no point of it, so no note was written (`Change nothing a ruling did not ask for`). P2C-131 (LR491 by P2C-137 (d)): (a) 5 makes the lord's name plate a part of its own, `plate.boss_name`, on all four shapes, where S5 rules the plate's form; (b) gives the strips drawn by code the landed `strip.parchment`, where P2-5 (e) has the recipe line on a strip drawn by code as STAND-IN; (d) says `P2-30 stands`. P2C-137 (a) (LR511): on the two phones P2C-116 (b) and P2C-120 govern for chips at a larger Text size, on the iPad and the computer P2C-103 (c) stands; P2C-120 is in this row whole (point 107) and names P2C-116 (b) with its row, LR507. Recommendation: S5 and P2-5 take `Read with LR491 (P2C-131)` if the lead wants the row to say it; I did not add it.
9. New with P2C-193, for the lead. Read this item first.
   - No sentence of LR489 was replaced, and `REFUSED` in `rows_check.py` is empty for P2C-193. The lead's mail names four places where a sentence might be changed where it stands: the foot bar's height, a row of chips, the padlock or a tag on a tile, a notice plate. Read against the nine points: none of them speaks of the foot bar (P2C-11 stands as written), of chips (P2C-120 stands), or of the padlock (P2C-8 and P2-13 stand; the padlock is not the NEW tag). Before this ruling the row carried no sentence on the NEW tag, on a legend's ground over a painting, on the capitals' top, or on a sliver or a third at a window's foot. Its one sentence on a notice plate's height, P2-5 (a)'s `6 pt over and under the words`, agrees with (ai)'s plate `as high as the lines it draws` and stands. So each of the seven places took a `Read with` note and nothing else. If the lead holds that one of them is a change, the old sentence goes into `REFUSED` and the note becomes `Changed by`: one edit in `src/` and one line in the check.
   - Two marks at one corner, and no head says which governs. P2-13's note from P2C-28 (LR503) puts the gold tick badge at the worn mount's tile's upper right. P2C-193 (ae) and (bl) put the NEW tag at the upper right corner of the picture's room, and (ae) keeps the tag in its place until the tab is left or the screen is closed. A mount that is revealed and put on in one visit would then carry both at the same corner. Not chosen in the row: both notes stand side by side in P2-13. Recommendation: the tick takes the corner and the NEW tag leaves at the tap that puts the thing on, since (ae) counts a tap as seen and on a tile no row changes its height when the tag leaves. Answered by P2C-194 (b) (11): the tick takes the corner; see item 10.
   - P2C-120 (b)'s row of chips that moves sideways: (ad) speaks of a window's top and foot and of a row that rises or comes down. No head says whether the room of 7 pt holds to the left and the right of a chip brought into view. Not written. Recommendation: P2C-120 (b) stands as it is, and (ad) is read for lists and grids that move up and down. Answered by P2C-194 (b) (12): P2C-120 stands for the sideways phone's chips.
   - P2C-27's note calls a prompt's well a window that scrolls ((b) 22). If a well laid with `clip=` and no `w.Scroll` is meant to stay outside the sliver rule, the note is wrong and comes out.
   - The note for LR430 (M53), which (ae) amends, is not in this folder's `notes.json`, although LR430 is a row of this writer's first set. P2C-193's first row is LR511, the note would open `Changed by LR511`, and the LR511 writer's file `research/round7/reports/part8_rows_writer/close/late/NOTES-2.md` (line 6) says `LR430 takes a note (P2C-193 (ae), M53)`. It is left there so that it is written once. `notes.json` is unchanged: 26 notes.
   - The title of the row gained a clause (`and, ruled after the row closed, P2C-193, in one sentence for each of its points that name this row (LR511 has it whole)`), so the Point cell of the table row and the file's first line differ from the form accepted by P2C-139 (h).
   - The Why of P2C-193 gives its reasons under the points' letters, with the labels as the ruling has them (`MEASURED by the lead`, `MEASURED by the collator`, `STATED by the writers`, `MEASURED by the library builder`). The time `11:41 PM MT` of stamp 23 is STATED by the library builder, and the hold since `11:33 PM MT` is MEASURED by the lead; neither label was changed.
10. New with P2C-194, for the lead. Read this item first.
   - Sentences changed where they stood, all in point (109), the row's own digest of P2C-193, and one note. (e): its last clause now says that the tail's bound is amended by (ac) and then, for the build, by P2C-194 (b) (17). (aa): it opens `as it was ruled and as round 4 was drawn` with a bracket that for the build the foot rule of (b) (17) governs and replaces the half; and its clause on a foot after a move to a row has a bracket that (b) (5) holds instead. (ac): the tail's bound is given `as ruled here`, with (b) (17)'s tail as high as the stub for the build, and the picture or icon at a top has a bracket for (b) (17)'s third. (ad): the foot at a brought place takes the foot's test by (b) (5); the old words are named in code marks as the words (5) replaces. (ae): it ends with (b) (11) for a tile that wears the tick. The note at P2C-27 now says that round 4's layouts fix the well's foot by the sliver rule, and a second note gives the foot rule for the build. (ab): see below. The seven old wordings are in `REFUSED` of `rows_check.py`, and the check fails if one comes back.
   - A reading of mine in (aa). The mail names (aa)'s half, (ac)'s tail and (ad)'s `falls where it falls`. (aa) also said, of a foot after the list moved to a row, that it cuts where it falls; that is the same rule as (ad)'s words, so it took a bracket for (b) (5). After a drag (aa) stands as it was: (b) (17) speaks of rest, which it gives as the place a window opens at and every place the game brings it to. If the lead reads a drag's end as rest too, the bracket grows by a word.
   - A reading of mine in (ad). The old sentence gave three things as being for the first place: the third of P2C-147 (j), the head rule and the sliver test. (b) (5) gives the foot of a brought place P2C-193 (aa) and the label rule, so the sliver test left that list and the other two stay.
   - A reading of mine in (ab). (b) (17) names (aa) and (ac) as amended and does not name (ab), whose step (4) lets a line be cut at half its capitals or more and a cut row show under a third. (17) says `For the build this part governs, at a foot and at a top`, and that is taken to reach (ab) too: (ab) stands as written and now ends that round 4's layouts were so drawn and that for the build the foot rule governs. Its order of four steps is not written as replaced: (b) (22) gives the foot rule's fourth part as the order of cures for a screen that has no order of its own. If the lead holds that (ab)'s order is gone for the build, the clause grows.
   - P2-5 gives the notice plate its count of lines; (e) (28) gives a plate with a ruled count of lines up to one line more. First written `Read with`, since (b) names no point of this row and (e)'s head names LR511 only. Answered by the lead at 9:56 AM MT, Dec 2: the note is `Changed by`, since the sentence rule raises the ruled count of lines of that plate to three at 100% and four at 125% and at 150%, over the two of P2-5 (b) and the one line more of P2C-31 and P2C-42. The note's other words stayed, and `LATE_NOTES` in `rows_check.py` wants `Changed by` there.
   - Point (c) of P2C-194 is not written in LR489. Its head names LR511 only, and (c) (1) to (6) replace item B of P2C-193 (x), the head under a crest. LR489 carried no sentence from item B and none on a panel head under a crest: its one mention of (x) is the tick's corner (A3) in the sentence of (b) (11), and the `crest` of S2 and P2-45 is the DUSK KNIGHT lettering's. So nothing of (c) was laid in, and the lead's hold of 12:51 AM MT ends with nothing owed here.
   - The ruling's file was laid again at 9:55 AM MT, Dec 2, with one mend, in its point (a) (17) and its head line (the lead's word of 9:56 AM MT; md5 dc67ef8cf8c66bbe265429b53ff6d66e). Point (b) is untouched and the head keeps its time, so the row's `9:36 AM MT` stands; the check was run again on the new file.
   - The ruling's two quoted strings of Brandon's stand in its points (a) and (f). Neither is in (b), and the row gives neither.
   - `notes.json` is unchanged: 26 notes. P2C-194 (b) amends P2C-193, which is no row from LR95 to LR477, and (11) completes (ae), whose note for LR430 is LR511's writer's, as item 9 says.
   - The title of the row now reads `P2C-193 and P2C-194, in one sentence for each of their points or rules that name this row (LR511 has them whole)`.

The files the row cites, each by its repo path:

- `research/round7/lead/g2/part2/SHARED.md`
- `research/round7/lead/g2/part2/PART2-RULING.md`
- `research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md`
- `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md`
- `research/round7/lead/g2/part2/CROSS-CHECK.md`
- `research/round7/lead/g2/part2/CROSS-CHECK-2.md`
- `research/round7/lead/g2/RULINGS-G2.md`
- `research/round7/lead/mail/p193/NOTES.md` (named by the heads of P2C-193 and P2C-194: the mails word for word)
- `research/round7/lead/integrate2/NEW-SMALL-RULINGS.md`
- `research/round7/reports/menu_rows_writer/close/READING.md` (this file, named by P2C-136)
- `game-plan/rulings/LR<n>.md` (the form P2C-132 gives a long row)
- `research/round7/lead/kit-redraw/order_crops/plate.notice.r6.lesson.webp`
- `research/round7/compose/STAND-INS.md`
- `research/round7/compose/dk/LIBRARY-2-NOTES.md`
- `research/round7/compose/look/boss_bar/DIFF.md`
- `research/round7/compose/look/boss_warning/DIFF.md`
- `research/round7/compose/look/main_menu/DIFF.md`
- `game-plan/SCREENS-run.md` (lines 89, 999, 1053 and 1224)
- `game-plan/GAME-PLAN-systems.md`
- `references/drafts/round-5/`

The fourteen links, each letter for letter as its ruling has it: Apple's guidelines on alerts, Material 3's guidelines on dialogs, the Vampire Survivors wiki's pages Results, Level up, Character and its picture of the stage selection, the winisland notes on the Dynamic Island's geometry, the Slay the Spire wiki's page Boss, Game Developer's article on Archero's progression, Chrome's guidance on scroll hints, Material 2's page on tabs, and, with P2C-194, the BBC's Subtitle Guidelines, the Netflix Timed Text Style Guide and Apple's Human Interface Guidelines on type.

Counts worked out by this writer: the 110 points (24 and 63 and 21 and 2), the `nine` of P2C-193's points that name LR489 (counted from its heads; the check counts them too), the seventeen sentences of point (110) against the 22 rules of P2C-194 (b) (the check counts the rules in the ruling's file and wants each to have a line or a place in `LEFT`), the 49 other rulings named in the notes, and the row numbers behind the short names of item 7. No other number in the row is a sum or a count of mine; the check lets none through as worked out.

## (d) Rows from LR95 to LR477 that LR489 changes, corrects or overtakes

The notes are in `notes.json`, one a row, in the form the assembler's notes take (`row`, `by`, `note`, `where`, `old`, `from`); this section is written from that file. Where the row stands: LR95 to LR332 are in `game-plan/LEAD-RULINGS.md` (the line is given); LR333 to LR377 are in `research/round7/reports/run_rows_writer/rows.md`; LR378 to LR457 are in `research/round7/reports/menu_rows_writer/rows.md`. The words under `Words` stand letter for letter in the old row, once each (checked by script against each row's line). The note is for the head of that row's Ruling cell. `Changed by` is used where the ruling says it amends the row or its words no longer hold; `Read with` where the row holds and LR489 adds to it. 26 notes on 26 rows. LR240 had three notes in the first writing; they are one note now, in three points, so that each row has one note of this writer. Other writers' files of notes also name LR240, LR243, LR321, LR398, LR400 and LR407, in other words on other points; the assembler places them together.

### LR142 (`game-plan/LEAD-RULINGS.md` line 199; changed)

Words: `` the word `READY` stays on computer and iPad ``

Note: (Changed by LR489 of Dec 1, 2026 (P2-30): the phones' form holds on every shape, the slot's gold double frame and its corner star with no word; the key `run.hud.ready` stays and is read out for a screen reader.)

### LR153 (`game-plan/LEAD-RULINGS.md` line 210; only added to)

Words: `side placement on wide screens`

Note: (Read with LR489 of Dec 1, 2026 (P2-16, P2-35, P2C-9) and with LR499: the side panel is one part with two named widths, Controller lost 269, 348 pt and 668 px, FALLEN 309, 400 pt and 718 px, its inner edge 1 L clear of the rider's ring; the ring is drawn on every shape, 3 L across; LR499 changes FALLEN on the iPad and the sideways phone.)

### LR240 (`game-plan/LEAD-RULINGS.md` line 327; changed in two points, added to in a third)

Words: `Pause, gear and Back are drawn 48 by 48`

Words: `` `ribbon.caption` is at least 36 pt high and grows to keep 8 pt above and below its words ``

Words: `iron plates 52 high`

Note: (Changed by LR489 of Dec 1, 2026, in two points, and added to in a third. Point (5), by P2-44 (q) and P2C-18, on the iPad and the computer: the Pause box is drawn 48, 48, 64 pt and 76 px; Back is 48, 48, 56 pt and 76 px (S9); the phones keep 48. Point (10), by P2-5 and P2C-4: a passing notice and a lesson no longer stand in `ribbon.caption` but on the notice plate, 6 pt over and under the words, in two skins, `plate.lesson` and `plate.notice`. Point (9), read with S6 and P2-37: the chest's Redraw and Skip and the Skip of the evolution and the fusion are `tool` plates, iron, drawn 52, 52, 64 pt and 76 px high; S6 says in passing that the Level up's tools are gold, which is not ruled in LR489 (Part 1, LR487).)

### LR243 (`game-plan/LEAD-RULINGS.md` line 330; only added to)

Words: `the lock line of LR122 (target, reason, place) is shown there`

Note: (Read with LR489 of Dec 1, 2026 (P2-3, P2-42): the lock lines are a pair in the role `lock`, 16, 16, 20 pt and 30 px, Bold, the deed over the place; a dead tool of the Level up that still holds a charge shows its reason in the `tooltip` part of point (3) wherever helper lines are not drawn.)

### LR246 (`game-plan/LEAD-RULINGS.md` line 333; only added to)

Words: `The game's own title lettering stays painted art`

Note: (Read with LR489 of Dec 1, 2026 (S2, P2-45) and LR510: the lettering is laid by its width, a named value per view and shape; on the sideways Main with a Resume card it is the word alone, one step down.)

### LR318 (`game-plan/LEAD-RULINGS.md` line 405; changed)

Words: `on its own line beside the UPGRADES button, outside the button's plate, at 11 pt or larger in its 313 pt room on up to two lines. The hint is under 12 pt, so it is set in Noto Sans (LR241 (5)).`

Note: (Changed by LR489 of Dec 1, 2026 (S10): the hint stands under the plate, outside it, centred on the plate, in `small`, on every shape; the button is `second`, and the two together take the room of a `second2` in the group. That it stands outside the plate holds.)

### LR321 (`game-plan/LEAD-RULINGS.md` line 408; changed in two cases)

Words: `If it still misses, the writer reports it; type is not shrunk.`

Note: (Changed by LR489 of Dec 1, 2026 for point (3) in two cases. P2-39: on the sideways Level up in its one-open form the closed rows take `name` in place of `name_l` for a hand that is still over; the whole order is LR493's. P2C-27: in a prompt or panel too tall for its shape the head and the buttons stay in view and, at 125% and 150%, what lies between them stands in one well that scrolls, two whole rows in view at the least.)

### LR345 (`research/round7/reports/run_rows_writer/rows.md`; changed)

Words: `the kind word on its own row above the name`

Note: (Changed by LR489 of Dec 1, 2026 (P2-33): the painted order, the name first, in `call`, gold, and then the kind word in `section`, cream, between two short rules. The rest holds.)

### LR346 (`research/round7/reports/run_rows_writer/rows.md`; changed)

Words: `` in `ribbon.caption` ``

Note: (Changed by LR489 of Dec 1, 2026 (P2-5, P2C-4): the line stands on the notice plate in its flat skin, `plate.notice`, in the name plate's place above the bar; rule PN changes in its piece only.)

### LR367 (`research/round7/reports/run_rows_writer/rows.md`; only added to)

Words: `is a passing notice (rule PN, quoted at the head of this section)`

Note: (Read with LR489 of Dec 1, 2026 (P2-5, P2C-4): rule PN's piece is the notice plate, not `ribbon.caption`; the sentence is `body` Bold on up to two lines.)

### LR350 (`research/round7/reports/run_rows_writer/rows.md`; changed; LR493 is the row that rules it)

Words: `The four tool helper lines are always visible, on every device`

Note: (Changed by LR493 and LR489 of Dec 1, 2026 (P2-40 to P2-42): on the two phones the four tool captions are not drawn on the first hand, and at 150% a pick step draws no caption; exact rule C6 is kept on the phones by the five things P2-41 lists; a dead tool that still holds a charge shows its reason in the `tooltip` part wherever helper lines are not drawn.)

### LR356 (`research/round7/reports/run_rows_writer/rows.md`; changed)

Words: `` by one line under the number, `War chest: +{amount}` (new key `run.chest.war_gold`, 300 pt, `fine`, 1 line ``

Note: (Changed by LR489 of Dec 1, 2026 (P2-55, P2C-10): the war chest line is `small` Bold and stands on a dark pill centred just over the gold block, not under the number; the block is 48, 45, 69 pt and 88 px high, and 69, 66, 95 and 125 with the pill.)

### LR379 (`research/round7/reports/menu_rows_writer/rows.md`; changed)

Words: `two rows of three for each kind (weapons, relics), each slot at least 110 pt wide, the name under the icon on up to two lines. If the upright Title has not the height for weapons and relics both, the card drops the names first: icons with rank pips, one row of six for each kind.`

Note: (Changed by LR489 of Dec 1, 2026 (P2-8): on all four shapes the Resume card carries two rows of six with pips and no names; the names are in the Resume panel, one tap away. LR500 changes the panel on the sideways phone.)

### LR398 (`research/round7/reports/menu_rows_writer/rows.md`; only added to)

Words: `under Pause's dim (LR308 (e))`

Note: (Read with LR489 of Dec 1, 2026 (N1) and LR510: Settings opened from Pause takes Pause's place and stands alone over the field under black 75%; Pause is not drawn under it.)

### LR400 (`research/round7/reports/menu_rows_writer/rows.md`; read otherwise)

Words: `opens a full view with the header bar and its Back arrow`

Note: (Read with LR489 of Dec 1, 2026 (N8, S9): the header bar and its Back arrow are read as a fixed head with Back: one tall panel with a head of Settings' form, the Back box inside the head at its left.)

### LR407 (`research/round7/reports/menu_rows_writer/rows.md`; only added to)

Words: `` both open with `CANCEL` in focus ``

Note: (Read with LR489 of Dec 1, 2026 (N3, S8): Cancel in both Delete steps wears the focus ring at rest on every shape, on touch too; in step two Cancel is iron and the action is `danger`.)

### LR414 (`research/round7/reports/menu_rows_writer/rows.md`; changed)

Words: `attached on the iPad`

Note: (Changed by LR489 of Dec 1, 2026 (P2-46): on the iPad the tip is one plate across the map's foot. LR501 changes the computer's side panel the same way.)

### LR422 (`research/round7/reports/menu_rows_writer/rows.md`; changed)

Words: `On the upright phone the weapon picker is open first; a tap on a closed row opens it and closes the other`

Note: (Changed by LR489 of Dec 1, 2026 (P2-47): all pickers stand open in one column in the painted order; the head, the preview and RIDE OUT do not scroll; where the column does not hold with the preview at 120 pt the column scrolls under the preview and the preview stands at 150, the height `m2` paints.)

### LR423 (`research/round7/reports/menu_rows_writer/rows.md`; changed)

Words: `The Loadout's detail area is one strip between the pickers and the dock`

Note: (Changed by LR489 of Dec 1, 2026 (P2-3) and LR503: the focus line is one line for the mount in focus, inside the mount panel under the tiles, its room always held.)

### LR426 (`research/round7/reports/menu_rows_writer/rows.md`; only added to)

Words: `three over two on the upright phone, unless one row holds them`

Note: (Read with LR489 of Dec 1, 2026 (P2-23): two rows on the upright phone; one row of five on the sideways phone, the iPad and the computer.)

### LR435 (`research/round7/reports/menu_rows_writer/rows.md`; changed)

Words: `The Buy prompt is one layout`

Note: (Changed by LR489 of Dec 1, 2026 (P2-44 (b), P2-11): one order of reading in every moment (title, price, lines, CANCEL at the left, BUY at the right), not one arrangement on every shape: the title stands at the tile's right on the sideways phone, the iPad and the computer; the price stands in its own pill and the prompt's BUY is bare.)

### LR439 (`research/round7/reports/menu_rows_writer/rows.md`; changed)

Words: `` the detail area shows `Need {amount} more gold.` in BUY's place ``

Note: (Changed by LR489 of Dec 1, 2026 (N11, P2-20): the BUY plate keeps its place and its price and is dead when gold is short; `Need {amount} more gold.` stands straight over it in `small`; a stat with every rank bought keeps the dead plate, which reads `BUY` alone, with `All ranks bought` in the line's room.)

### LR441 (`research/round7/reports/menu_rows_writer/rows.md`; changed for the upright phone)

Words: `` shows `EQUIP` in the detail area's action place (new key `menu.stable.equip`, 132/16/1); the equipped one shows `Equipped` ``

Note: (Changed by LR489 of Dec 1, 2026 (N7, P2-48) and LR504: `EQUIP` is gold, `main`; on the upright phone it stands at the trailing end of a foot bar pinned at the screen's foot, where the ridden mount shows the `Equipped` pill and a locked one its two lock lines.)

### LR442 (`research/round7/reports/menu_rows_writer/rows.md`; changed; the note is the lead's, P2C-136 (b))

Words: `The Stable's detail area on the upright phone is the pinned name line. A locked mount's lock line stands there on two lines`

Note: (Changed by LR489 (P2-48) and LR504 for the upright phone: the lock lines stand in the foot bar; the pinned plate keeps the mount's name.)

### LR451 (`research/round7/reports/menu_rows_writer/rows.md`; only added to)

Words: `Mount won draws no arrow`

Note: (Read with LR489 of Dec 1, 2026 (P2-34, P2-51): `CONTINUE` is `main`; the Ending draws no Back arrow either.)

### LR455 (`research/round7/reports/menu_rows_writer/rows.md`; only added to)

Words: `Back is the arrow box, not the word.`

Note: (Read with LR489 of Dec 1, 2026 (S9, P2-50): the box is 48, 48, 56 pt and 76 px and stands inside the panel's head at its left on the title's line; the Ending's painting stands under the Credits only once the ending has been seen.)

Rows read against LR489 and left as they are (no note needed): LR355 (R22's reason line is used as it is by S6 and P2-37); LR412 (P2-44 (l) says M35 is met); LR366 (N1 (a) speaks of a panel opened from a panel, which that row does not rule); LR380 and LR392 (S3 and S8 (b) say the same in the library's terms); LR415 and LR448 (N9 adds the header's form); LR427 (P2C-25 keeps the padlock on the tile). LR353 (R20) is the Level up's and is LR493's to note.

Named by the rulings and outside LR95 to LR477, so not listed: LR75 and LR76; the rules LR-K3 (5) and LR-K5 by their short names (LR-K3 (5) is LR240 (5), noted above); rule PN (`game-plan/SCREENS-run.md` line 89, which names `ribbon.caption` and takes the same change as LR346); exact rules C1 and C6; and the points of Part 1 and G2R-13a (LR487, LR488), which P2C-1, P2C-11 and others amend in the closing set itself.

## Self-read

The row was read whole against the four ruling files when it was first written, and cures were made in `src/`. For this second writing the new point (P2C-136), the three notes it changed and the summary were read against `PART2-CORRECTIONS-2.md` and the map; the other points were not reworded, and the check finds the file equal to the source.

The check was tried against 29 faults put one at a time into copies of the file, the table row and the notes (a changed number, row number, short name, part name, time, pointer; a point joined to the one before it; a changed opening sentence; a space at a line's end; a short name dropped from the summary or put out of order; a summary over 1,500 characters; a note with changed words, a changed number, a row outside LR95 to LR477, two notes on one row). 27 were caught and the check left with exit 1. Two passed, and they show what the check cannot do. It tests that a number or a row number stands in the ruling files (for the summary and the notes: in the file), not where it stands: `LR493 has it whole` changed to LR494 passes, since the file names LR494 too, as 400 changed to 410 passed in the first writing. And it does not test a number of one digit: `three parts` changed to `7 parts` passes. Only the reading against the files covers those.

For the late step (P2C-193) the nine points were read whole in `research/round7/lead/integrate3/rulings_out/P2C-193.md` and each sentence of point (109), each line of its Why and each of the seven notes was read against its own point after it was written; three clauses were added on that reading (P2C-186 (b) at the end stop in (e), the row that comes in as a change of content in (aa), the 0 by touch in (ad)). Points (1) to (108) and the Why before P2C-193 were compared with the file as it was accepted: they differ by the seven notes, by `parts C and D` in the Why's opening and by nothing else.

The check's late part was tried against 23 faults put one at a time into copies of the source and the table row. 19 were caught: 17 by the check, which left with exit 1 (a changed decimal, a changed number of points or range in the summary, a letter dropped from `LATE` with its sentence, a sentence cut in two, a note with a changed time, a note removed, a word in code marks one letter short, a number that the point does not hold, a label the point does not hold, a refused sentence left standing, a changed first row, a changed number or time in the Why, a point above that names P2C-193 without a line in `LATE_NOTES`, a word changed in the built file), and 2 by the builder, which stops (two letters out of order, a letter's sentence dropped). Four passed, and they are the same limit as before: a number is tested for standing in the ruling's point, not for where it stands there (7 pt changed to 10 pt in (ad); the two faces' capital heights swapped in (z)); a label is tested for standing in the point, not for whose it is (`MEASURED by the lead` changed to `STATED by the lead` in (bl), which has both labels); and a number written as a word is not tested (`two turns` changed to `three turns` in (ab)). Only the reading against the ruling covers those.

For the last step (P2C-194) point (b) was read whole in `research/round7/lead/integrate3/rulings_out/P2C-194.md`, with (c) (1) to (6) and (e) (17), (28) and (32). Each sentence of point (110) and each line of its Why was then read beside its own rule, the 22 rules one under the other. Four cures came of that reading: the sentence of (1) gained its close (round 4 as drawn, (17) for the build), (12) was put in the ruling's own order of words, (17) gained the three points of (c) that it names, and the Why of (18) gained the three links. Points (1) to (108) were compared with the file as it stood at 12:04 AM MT: they differ by the seven new notes, by the rewritten note at P2C-27 and by nothing else; point (109) differs in (e), (aa), (ab), (ac), (ad) and (ae) as (c) 10 says.

The check's late part was tried against 18 faults put one at a time into copies of the file and the table row, and left with exit 1 on each. Its own tests named 17: a changed number in a sentence and in the Why, a line removed, two lines out of order, a refused wording put back (two of the seven), a note removed, a note with a changed time, a word in code marks changed, a sentence cut in two, a changed count and a changed range in the summary, a label the rule does not hold, a reason for a rule that has no line, a changed time in a sentence, a changed link, a changed time in the point's head. One, `four fifths` changed to `three fifths`, was caught only because the file no longer equalled what `build_rows.py` builds from `src/`: a number written as a word is not tested against the ruling, as before. The same holds for the foot rule's `a third`. And as before a number is tested for standing in its rule, not for where it stands there.

After the lead's word of 9:56 AM MT the one note at P2-5 was changed from `Read with` to `Changed by` and nothing else; the check wants that form there and left with exit 1 on a copy that had the old form.
