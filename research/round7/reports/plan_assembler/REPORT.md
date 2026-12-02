# Stage 1 of the plan assembly: report of the plan assembler

By `plan_assembler` for Project Planner. Written 10:38 AM MT, Tue Dec 1, 2026 (clock read). The work stands in the lead's worktree at commit 502a30bf, uncommitted and not pushed. Files of the helpers are named by their place in the repo (`research/round7/reports/<helper>/<file>`); the lead's by `research/round7/lead/<file>`. MEASURED means I ran it or counted it today on the worktree.

## 1. What went wrong or is not clean (read this first)

1. `verify_quotes.py` lists 27 new strings in `game-plan/LEAD-RULINGS.md` (2 not found on main, 29 now). One is in the head (line 447, rule BN: "keep a persistent `Progress cannot be saved` banner", a quote of exact rule H7). 26 are in the new rows, which quote plan lines and sources inside quotation marks: LR338 (3), LR339, LR343, LR352, LR354, LR355, LR357, LR365, LR368, LR369 (2), LR371, LR374 (2), LR458, LR464 (6), LR466, LR472 (2). `ROWS-COMMON.md` keeps quotation marks for Brandon's words. Not cured by me: it is "For the lead" 1.
2. `style_check.py` exits 1 on the changed files (0 on main). Four lines of `game-plan/LEAD-RULINGS.md` hold exclamation marks, all inside code-marked names of App Store pages in rows of the run rows writer: line 459 (LR338, the name that begins `Clear the map with one-hand controls`), 465 (LR344, `Challenge Now` and `Defeat Mighty Bosses`, the second with two marks), 471 (LR350, `Unlimited Skill Combos`), 479 (LR358, `Amazing Slot`). I write the names here without their marks. "For the lead" 2.
3. Seven files of row cures (`research/round7/reports/edit_checker_*/row_cures.json`, with `ROWS-CHECK.md`, and `edit_checker_run_screens/changed_by_notes.json`) appeared between 10:16 and 10:20 AM MT (file times) under `research/round7/lead/integrate3/ROWS-CHECK-TASK.md`. My task file does not name them. They are NOT applied: the 145 rows stand as the five writers' `rows.md` have them. "For the lead" 3.
4. `apply_stage1.sh` was run whole only on the worktree that already holds stage 1 (every step found its work in place; the diff's hash was the same before and after). I had no clean second worktree (no clone, no `git worktree`), so the run from a clean copy is the sum of the runs I made by hand in the same order, not one run of the script. Its step 1 is passed over on a copy that already holds LR333, because the regulars' and feel scripts refuse such a copy.
5. Two of my cures add a line to files whose head says they are made by code (`references/ROUND6-marks.md`, `references/ROUND6-plates.md`; CU12, CU13). If either is made again, the line is lost unless it goes into the maker.
6. `check_text.py` exits 1, as on main, with the same one refusal (`menu.codex.tab_bestiary`, the refusal LR331 (6) takes). The stored outputs `game-plan/model/check_text_output.txt` and `check_feel_output.txt` are stale on main and stay stale: the lead makes them again (answers A15 point 8 and A17 point 15).
7. Seven of the fifteen notes taken from the menu rows writer carry no `old` words: the words that writer lists have the code marks dropped and are not in the old row letter for letter, so only the note itself was added at the head of the row.
8. Five worded values of the `BALANCE.md` appendix do not match their card letter for letter by my simple test. They are the same five as on main. I did not run the counting script (R3) of the feel integrator.

## 2. The counts (MEASURED)

| Source | Edits | Files |
|---|---|---|
| The fourteen integrators' scripts (step 1) | 614: boss_kit 24, elites 123, feel 34, land_cards_a 37, land_cards_b 39, lords 30, mark_settings 19, menu_screens 58, plan_record 39, regulars 67, run_screens 73, sheets_plan 11, systems 17, text_file 43 | 30 |
| Cures CU01 to CU13 (`cures.json`) | 13 | 12 |
| Section 12 of `references/SHEETS-PLAN.md` (`append_section12.py`, `section12.md`) | 1 block of 22 lines: heading, lead-in, the 17 items | 1 |
| Rows LR333 to LR477 with their head (`add_rows.py`) | 1 block of 179 lines: 1 empty, 33 of head, 145 rows (run 46, menu 80, board 9, marks and kit 5, part 8 5) | 1 |
| Notes on old rows (`old_row_notes.json`) | 38 notes on 36 rows | 1 |
| The lead's sweep LS01 to LS09 | 9 | 4 |
| The assembler's sweep LS10 to LS12 (`sweep_more.json`) | 3 | 2 |

Files changed: 34 (the 30 of step 1, and `game-plan/LEAD-RULINGS.md`, `game-plan/GAME-PLAN-catalogue.md`, `references/ROUND6-marks.md`, `references/ROUND6-plates.md`). `git diff --stat`: 1216 lines added, 535 removed. `git status` shows nothing but modified files; nothing is committed. `stage1.patch` is `git diff` of the worktree (4723 lines, 2,055,545 bytes) and passes `git apply --check` against 502a30bf.

Lines per file, before (502a30bf) and after:

| File | Before | After |
|---|---|---|
| `PLAN.md` | 726 | 829 |
| `README.md` | 39 | 41 |
| `game-plan/BALANCE-feel.md` | 540 | 570 |
| `game-plan/BALANCE-weapons.md` | 1633 | 1633 |
| `game-plan/BALANCE.md` | 1333 | 1344 |
| `game-plan/ENEMIES-animation.md` | 115 | 117 |
| `game-plan/ENEMIES-behaviours.md` | 821 | 841 |
| `game-plan/ENEMIES-bosses.md` | 1277 | 1277 |
| `game-plan/ENEMIES-elites.md` | 640 | 641 |
| `game-plan/ENEMIES-lords.md` | 998 | 998 |
| `game-plan/ENEMIES-rosters.md` | 989 | 989 |
| `game-plan/GAME-PLAN-catalogue.md` | 470 | 470 |
| `game-plan/GAME-PLAN-exact-rules.md` | 270 | 274 |
| `game-plan/GAME-PLAN-settings.md` | 305 | 373 |
| `game-plan/GAME-PLAN-systems.md` | 737 | 765 |
| `game-plan/GAME-PLAN-text.md` | 1116 | 1133 |
| `game-plan/LEAD-RULINGS.md` | 419 | 598 |
| `game-plan/README.md` | 174 | 197 |
| `game-plan/SCREENS-menus.md` | 626 | 715 |
| `game-plan/SCREENS-run.md` | 1360 | 1416 |
| `game-plan/boss-cards/LA1-borderland-keep.md` | 245 | 245 |
| `game-plan/boss-cards/LA2-blackwood-weald.md` | 238 | 238 |
| `game-plan/boss-cards/LA3-blighted-mire.md` | 239 | 239 |
| `game-plan/boss-cards/LA4-scorched-wastes.md` | 299 | 299 |
| `game-plan/boss-cards/LA5-frostpeak-pass.md` | 244 | 244 |
| `game-plan/boss-cards/LA6-ashen-citadel.md` | 243 | 243 |
| `game-plan/boss-cards/LA7-gloaming-glade.md` | 271 | 271 |
| `game-plan/boss-cards/LA8-dawnreach-terrace.md` | 278 | 278 |
| `game-plan/model/check_feel.py` | 530 | 534 |
| `references/ROUND6-ENTRIES.json` | 20112 | 20112 |
| `references/ROUND6-marks.md` | 307 | 308 |
| `references/ROUND6-plates.md` | 270 | 271 |
| `references/ROUND6-screens-run.md` | 1624 | 1624 |
| `references/SHEETS-PLAN.md` | 3091 | 3133 |

## 3. The proof of step 1

The fourteen scripts were run in alphabetical order (boss_kit, elites, feel, land_cards_a, land_cards_b, lords, mark_settings, menu_screens, plan_record, regulars, run_screens, sheets_plan, systems, text_file) on the fresh worktree; each exited 0. MEASURED at 10:12:24 AM MT: 30 files differ between the lead's `base` and `v0` copies, and each of the 30 is byte for byte `v0`'s in the worktree (0 unequal); `git status` showed those 30 and no other; HEAD 502a30bf. The same test is in `apply_stage1.sh` and stops the script if a file is unequal or the count is not 30.

Second runs (10:30:40 AM MT): `check_edits.py --apply` on `cures.json`, the converted sweep and `sweep_more.json` each said every edit is already in place (0 applied); `append_section12.py` and `add_rows.py` said their block stands letter for letter; `notes_apply.py` said all 38 notes already stand. The hash of `git diff` was the same before and after.

## 4. The cures (`cures.json`), and the other things added

| Id | File | What | Whose words |
|---|---|---|---|
| CU01 | `game-plan/BALANCE-feel.md` | F06: ", as a mark's does" dropped after "the dark rim doubles to `0.062 L`" | the lead's (A19 point 2) |
| CU02 | `game-plan/GAME-PLAN-settings.md` | E07: "against the card's shape or the other body's circle, as written (LR333 point 2)" | the checker's |
| CU03 | `game-plan/GAME-PLAN-settings.md` | E11: `PROPOSAL.` becomes `PROPOSAL of Project Planner.` | mine |
| CU04 | `game-plan/SCREENS-menus.md` | Back table, Credits row, third cell: "The first viewing's `WORLD MAP` button opens the fully open World Map (LR456)." | mine, in the form of A5 point 6 |
| CU05 | `game-plan/GAME-PLAN-text.md` | `menu.title.resume`, last cell: ", or as the heading of the dark card of a run this build cannot read (LR390)" (N15) | mine |
| CU06 | `references/SHEETS-PLAN.md` | `PR18-1`: ", the strip laid 2.1 L wide (LR471 (9) point 1)" | land cards integrator b's |
| CU07 | `game-plan/ENEMIES-elites.md` | line 439: "before his first authored attack (LR467 (8))" | the ruling's word |
| CU08 | `game-plan/GAME-PLAN-systems.md` | SY12 (N2): "(PROPOSAL of Project Planner, Nov 30, 2026)" added | mine |
| CU09 | `game-plan/SCREENS-run.md` | line 797: `LR26` becomes `LR151` for the four Victory buttons | the lead's reason (A17 points 8 and 9); see "For the lead" 14 |
| CU10 | `PLAN.md` | P02's marker becomes the heading of the new section of `game-plan/LEAD-RULINGS.md`, as `head.md` has it | the lead's (A12 (10)) |
| CU11 | `game-plan/LEAD-RULINGS.md` | LR238: the note "Read with LR468 ..." at the head of the Ruling cell | the lead's (A10 point 7) |
| CU12 | `references/ROUND6-marks.md` | a sixth bullet under `How to read it` | the sheets plan integrator's, code marks added on the names |
| CU13 | `references/ROUND6-plates.md` | a sixth bullet under `How to read it` | the sheets plan integrator's, code marks added on the names |

Section 12 of `references/SHEETS-PLAN.md` (3111 to 3133 lines): the 17 items are lines 7 to 23 of `research/round7/reports/sheets_plan_integrator/FOR-OTHERS.md`, letter for letter (the script refuses if they differ); the heading and the lead-in are mine.

Rows: PROVED by `add_rows.py` on the file as it stands: 145 rows, LR333 to LR477 complete and in order, each of four cells, none twice, after LR332. The first row (LR333) is line 454.

Notes on old rows (38): part 8's eleven (LR153, LR144, LR127, LR105, LR95, LR280, LR226, LR322 twice, LR314, LR324), with LR153's note in the words of A8 point 7; LR321 by LR360 (A8); the board rows writer's LR329, LR330, LR212; the marks and kit rows writer's LR96, LR214, LR270, LR263, LR268, LR276 and a second on LR329; the menu rows writer's fifteen (LR23, LR103, LR122, LR124, LR126, LR128, LR135, LR242, LR243, LR247, LR301, LR305, LR308, LR315, LR317); LR230 by LR333 (the mark settings integrator's words).

Sweep: LS01 to LS09 as the lead wrote them (each old string found once; 4 files). Mine: LS10 (`game-plan/ENEMIES-lords.md` line 897) and LS11 (`game-plan/SCREENS-menus.md` line 708) in the lead's form "MO15-1, the working picture, LR233"; LS12 (`game-plan/SCREENS-menus.md` line 544) in my words. LS13 is not mine and is not applied.

N1 to N16 (step 3), read on the worktree: all sixteen stand. N1 `game-plan/GAME-PLAN-exact-rules.md` line 184; N2 `game-plan/GAME-PLAN-systems.md` line 607 (with CU08); N3 `game-plan/GAME-PLAN-text.md` line 374 and `game-plan/SCREENS-menus.md` line 530; N4 asks no plan line; N5 `game-plan/SCREENS-run.md` line 1019; N6 the same file, lines 859 and 875; N7 and N8 `references/SHEETS-PLAN.md` section 11; N9 to N14 the bullets of `game-plan/GAME-PLAN-settings.md` section 3; N15 four places of `game-plan/SCREENS-menus.md` (with CU05 in the text file); N16 two places of `game-plan/GAME-PLAN-settings.md`.

## 5. Worded by the assembler (whole)

1. CU03, `game-plan/GAME-PLAN-settings.md`: `PROPOSAL of Project Planner. A Bolt line's footprint is the path swept` (was `PROPOSAL. A Bolt line's footprint is the path swept`). Older bare `PROPOSAL.` lines of that file were left.
2. CU04, `game-plan/SCREENS-menus.md`: ``The first viewing's `WORLD MAP` button opens the fully open World Map (LR456).`` (was `The first viewing's Continue opens the fully open World Map.`).
3. CU05, `game-plan/GAME-PLAN-text.md`: `| Only with a valid saved run, or as the heading of the dark card of a run this build cannot read (LR390) |` (was `| Only with a valid saved run |`). The checker said the words are the lead's to give; the clause is the one `game-plan/SCREENS-menus.md` line 519 uses.
4. CU08, `game-plan/GAME-PLAN-systems.md`: `so the sound is never heard without its picture (PROPOSAL of Project Planner, Nov 30, 2026).`
5. CU12, `references/ROUND6-marks.md`, the integrator's sentence with code marks added by me: ``- Read with LR333 and LR465 of Nov 30, 2026: the footprint these entries test is the card's shape; the paint is that shape grown outward by `mark_paint_outset_L` = 0.47 L on every side, and the marks of `FX11` and `FX12` are laid again by code under LR465 (5). `FX6` and `FX8` are records for the look of marks (LR466). No entry below is edited by hand.``
6. CU13, `references/ROUND6-plates.md`, the same way: ``- Read with LR333 and LR466 of Nov 30, 2026: a danger mark on a plate is laid by code as the card's shape grown outward by `mark_paint_outset_L` = 0.47 L on every side; harmless cues stay at the card's size (LR333 point 9). No entry below is edited by hand.``
7. LS12, `game-plan/SCREENS-menus.md`: `Its tile is the MO15-1 mount-only crop, the working picture (LR233); the second take, MO16-1, replaces it only if Brandon picks it (LR225 (3)).` (was `Its tile is the MO15-1 mount-only crop until the second take passes (LR111), then the second take's crop.`).
8. Section 12 of `references/SHEETS-PLAN.md`, the heading: ``## 12. What the rulings of Nov 30, 2026 add or lay again (added about 10:24 AM MT, Dec 1, 2026)``. The lead-in: ``Section 11 is the record of Round 6 as it was ordered, and its counts stand. What the rulings of Nov 30, 2026 add to it or lay again is listed here, one line each: new pictures, clips and lays. None of it is counted in section 11. The rulings named are in `game-plan/LEAD-RULINGS.md`; all but LR467 are a PROPOSAL of Project Planner, and LR467 rests on Brandon's words of about 2:15 PM MT, Nov 30, 2026 (`PLAN.md`).``
9. The notes on old rows where I put two writers' words together or chose between them: LR153 takes the lead's words of A8 point 7 in place of part 8's; LR127 takes part 8's note and the menu rows writer's is passed over; LR144, LR324, LR95 and LR280 take part 8's `notes.json`. No note holds a word of mine.

## 6. For the lead (nothing here is applied unless it says so)

The two heaviest are 1 and 2.

1. The 27 new quoted strings of `game-plan/LEAD-RULINGS.md` (section 1, item 1). Choice: (a) the rows keep their quotation marks and `verify_quotes.py` lists them from now on; (b) each is laid again without quotation marks (code marks for a plan line, plain words for a source), by row cures. Reading (a): the check is for Brandon's words and these are honest quotes of files. Reading (b): `ROWS-COMMON.md` bars quotation marks except his, and the check must end clean. I recommend (b); the head's one string (line 447) is yours to change in `research/round7/lead/integrate2/assemble/head.md`.
2. The exclamation marks in four run rows (section 1, item 2). Choice: leave them as the stores' own names and let `style_check.py` exit 1; drop the marks from the names; or teach the script to pass over code marks. I recommend dropping the marks (the names stay findable), since the script's exit is what a later check reads.
3. The row checkers' cure files (section 1, item 3). Choice: apply them in stage 2 with `check_edits.py`, or leave the rows as the writers wrote them. I recommend applying them after you have read `ROWS-CHECK.md` of each; one thing they may change is the closing form of a row (LR396 now closes "(Key names as corrected by LR460 (1): ...)" and not in the "(Changed by" form).
4. Judicator, `game-plan/ENEMIES-elites.md` lines 501 and 605 (the lesson) and 513 (the rider's answer): none says 1.95 L (the elites checker). Two readings: the card's number is enough; or the lesson lines carry it. I recommend adding it to 501 and 605.
5. `PLAN.md` line 656: the sentence that the check of text fit stands in the working folder only until the compose tool's next release lands. MEASURED: `research/round7/compose/dk/tests/check_text_real.py` is on HEAD. The sentence is yours to lay again (A12 (3)).
6. `game-plan/BALANCE.md`: no mirror of `regular_mark_min_travel_L` or `ground_mark_for_regular` (the regulars checker). LR467 names no owner file; `game-plan/ENEMIES-behaviours.md` lines 36 and 40 hold both and `game-plan/GAME-PLAN-settings.md` lines 109 and 111 point there. I recommend no mirror.
7. Run screens, DOUBT C01: the Screen column of two run rows (LR371 also touches Defeat, LR356 also Screen 8). Two readings: the column follows the draft's screen; or it names every screen an edit touches. I recommend the first, with nothing changed.
8. A16 (4): `PLAN.md` has no paragraph on how LR333 to LR477 were applied, so the four Bestiary entries that lost the words for a painted line (`game-plan/ENEMIES-rosters.md` lines 520, 632, 746, 860; LR467 (1) point 4) are named nowhere in it. Yours to write. The entries now read "off their sightline", "off their aim line", "as the aim locks", "their chime-line" (MEASURED), not the words the text file integrator offered.
9. Old-row notes with two accepted wordings (section 5, item 9).
10. LR29, the words "in reach" (the marks and kit rows writer's READING).
11. The stored outputs under `game-plan/model/` (section 1, item 6).
12. Section 12 of `references/SHEETS-PLAN.md`: items 5 and 12 say "the lead's answer A18", "N7" and "N8", which are not names the plan knows; item 3 says Ogre-Knight EN11-1 and item 4 says EN1-3, left as the integrator gave them. The lead-in is mine (section 5, item 8).
13. CU12 and CU13 stand in files made by code (section 1, item 5).
14. CU09 was applied on your reason in A17 points 8 and 9 (lines 28 and 784 cite LR151), not on words of yours for line 797. If you do not want it, leave CU09 out of `cures.json`: the edit is one token.
15. `game-plan/ENEMIES-lords.md` line 253 (LD30) carries no citation; the string of A3 point 4 has none. The checker offers `(LR471 (1) point 4)`.
16. `game-plan/GAME-PLAN-systems.md`, SY04 cites LR441 only; A5 point 3 says with LR243. SY14 carries no LR number (your string has none; the sentence ends "(LR77)"). SY08 names only the first defeat on a lord's level; the replay that goes straight to the World Map is in exact rules F6, which the cell points to.
17. Mark settings E13: "the game draws the true width" leaves the preview out; "judged before the build" reads as done; the list in its READING (b) is not whole.
18. `game-plan/SCREENS-menus.md` line 524 (read with N15) and line 532 (`Buy` in title case): the menu checker's two notes.
19. `game-plan/GAME-PLAN-exact-rules.md` line 59, D7 (the text checker's remark on gold).
20. Plan record: where R05 stands in the root `README.md`; the old half sentence in P08 and S04; 20 other rows of `The files` in `game-plan/README.md` were not read by the checker.
21. The barred sound word in the cards HK1 ("metal ...") and SS1 ("plate ...") of `game-plan/ENEMIES-behaviours.md`: the card's own words, on main too. By the letter two style breaks; `style_check.py` does not list them.
22. `game-plan/SCREENS-run.md` lines 1019 and 859 cite LR354 and LR341 with `PROPOSAL of Project Planner, Nov 30, 2026` until N5 and N6 have numbers.
23. `game-plan/BALANCE-feel.md` F02 cites LR467 (2); F06's heading writes PROPOSAL without the code marks F03 and F04 use; `game-plan/BALANCE-build.md` line 39 says "marked reach attack" (the feel checker's glance).
24. `game-plan/SCREENS-run.md` line 974, "narrow"; and the MISSED line for LR333 (5), (6), (11) in the integrator's READING (no edit owed, says the checker).
25. Records that still speak of the second take passing, left as records: `game-plan/LEAD-RULINGS.md` rows LR111 (line 168), LR121 (line 178) and LR134 (line 191); `game-plan/GAME-PLAN-systems.md` lines 348 and 350 (the retake gate); `references/ROUND6-screens-menus.md`; `prompts/08`, line 93. LR225's row already carries "Read with LR233".
26. The text checker's "For the lead" 3: C09 to C16 of the text file integrator edit `references/ROUND6-ENTRIES.json` (the UI86 entries, Change 6), while A2 point 6 and A16 point 8 say that file is not edited. They are in `v0` and so in the patch (8 lines); A18 names both files. Yours to confirm.
27. Run screens, small notes of the checker: A13 speaks of the upright phone only (you took it, A17 point 12); A10 leaves out LR358's sentence on the press that skips; A32 leaves out LR350's sentence on a miss of fit; A45's clause "the sheet stands as the record of what he chose from" is the integrator's own; the row LR343 is HALF (the words "Borderland Keep sample" are not on line 984).
28. Sheets plan, the checker's three notes: S10-UI54-glamour says "the real hound" (your words, A18 point 9); S11-glance-records says "of the shot in flight" for the ruling's "of the family"; S11-preview-who leaves out "and the two tell-key clips".
29. Running a helper's `apply.py` writes `edits.json` again in that helper's folder (the text checker's "For the lead" 1). MEASURED: my step 1 ran the lead's copies of the scripts and wrote in those copies; the file in the text file integrator's own folder keeps its time of before today.

## 7. Every finding and every FOR-OTHERS line, with its fate

Fates: CURE (id), TRUE (already true, where; lines are the worktree's), NOT PLAN (not a plan edit, why and where held), LEAD (section 6, item). FO = the integrator's `FOR-OTHERS.md`, by its line.

### Checkers

| Checker file | Finding | Fate |
|---|---|---|
| elites | 5 ORPHAN: `references/ROUND6-ENTRIES.json` lines 13210, 19280, 13342, 19390 and the Huntsman's 1.80 L | NOT PLAN: the entries are the record of Round 6 (A16 point 8); held as items 1 to 5 of `research/round7/lead/FIXES-FILE-NOTES.md` |
| elites | line 439 "first marked attack" against the behaviours card's "first authored attack" | CURE CU07 |
| elites | Judicator 501, 605, 513 without 1.95 L | LEAD 4 |
| elites | slip in READING, E14 | NOT PLAN: a slip in the integrator's own READING; the plan line is right |
| feel | WRONG F06 ", as a mark's does" | CURE CU01 |
| feel | F02 cites LR467 (2); F06 heading; `BALANCE-build.md` line 39 | LEAD 23 |
| feel | `check_feel_output.txt` | NOT PLAN: a stored output, the lead's (A15 point 8); LEAD 11 |
| lords | LD30, line 253, no citation | LEAD 15 |
| lords | is `gap_recheck_lords/REPORT.md` on main | TRUE: `research/round7/reports/gap_recheck_lords/REPORT.md` is on HEAD |
| lords | rows of `game-plan/LEAD-RULINGS.md` | TRUE: rows LR333, LR458, LR467, LR471, LR473 stand (lines 454 on) |
| systems | SY04, SY14, SY08 | LEAD 16 |
| systems | SY12 without the PROPOSAL label (N2) | CURE CU08 |
| land cards a | ORPHAN: fixes item 6 lacks "1 L inside the wall of a 6 L ring" | NOT PLAN: section 8, addition A |
| land cards a | ORPHAN: the note on LR105 | TRUE: note 4 of `old_row_notes.json`, `game-plan/LEAD-RULINGS.md` line 162 |
| land cards b | ORPHAN: `PR18-1` | CURE CU06 |
| land cards b | ORPHAN by the letter: section 4.7 | NOT PLAN: nothing owed, says the checker; the kit's sentence did not change |
| land cards b | elites 439 again | CURE CU07 |
| mark settings | WRONG E07 | CURE CU02 |
| mark settings | ORPHAN: the note on LR230 | TRUE: note 38 of `old_row_notes.json`, line 308 |
| mark settings | E11 bare `PROPOSAL.` | CURE CU03 |
| mark settings | notes on E13 and READING (b) | LEAD 17 |
| menu screens | MISSED: Back table, Credits row, third cell | CURE CU04 |
| menu screens | ORPHAN: `menu.title.resume`, last cell | CURE CU05 |
| menu screens | the note on LR127 held by a row writer | TRUE: note 3 of `old_row_notes.json`, line 184 (part 8's words) |
| menu screens | notes on lines 524 and 532 | LEAD 18 |
| menu screens | text keys that wait on the Settings and Remap layouts | NOT PLAN: not due until the layouts pass (LR460 (6)) |
| lead sweep | 3 MISSED: lords 897, menus 544, menus 619 | CURE LS10, LS12, LS11 (menus 619 is line 708 now) |
| lead sweep | seen and left: `prompts/08` line 93, the Round 6 entries, LR121's row | LEAD 25 |
| lead sweep | LS13 not in the file | NOT PLAN for me: N17 is the lead's |
| lead sweep | the head notes of A18 not in the sweep | CURE CU12, CU13 |
| plan record | ORPHAN: `PLAN.md` line 658 (656 now) | LEAD 5 |
| plan record | ORPHAN: `check_text_output.txt` stale | NOT PLAN: stored output; LEAD 11 |
| plan record | P02's marker | CURE CU10 |
| plan record | notes: R05's place, P08 and S04, 20 rows unread | LEAD 20 |
| text file | ORPHAN: rosters 408, Sun-Cult Archer | TRUE: line 408 stands as it was, by A16 point 5 |
| text file | ORPHAN: `check_text_output.txt` | NOT PLAN: stored output; LEAD 11 |
| text file | remark on D7, exact rules line 59 | LEAD 19 |
| text file | For the lead 1 to 4 | LEAD 29 (1); TRUE (2: the Change 6 lines are in by C01 to C16, the sweep holds none there); LEAD 26 (3); NOT PLAN for me (4: LS13) |
| text file | A05: words of a mail STATED | NOT PLAN: the row's key, sentence and room are N3's letter for letter (the checker MEASURED); the rest is the lead's own mail |
| boss kit | 10 ORPHAN lines of FO section 1 (27 places, 15 entries) | NOT PLAN: section 8, addition B |
| boss kit | left out: `references/ROUND6-ENTRIES.json` line 17253 | NOT PLAN: section 8, addition B, last line |
| boss kit | slip: B 315 not in the list of pointers | NOT PLAN: a pointer, no edit owed |
| regulars | ORPHAN: mirror in `BALANCE.md` | LEAD 6 |
| regulars | ORPHAN: text line 109; the rows; the reference chat | TRUE (line 109 `run.teach.first_boss` unchanged, nothing owed); TRUE (rows stand); NOT PLAN (pictures are the reference chat's, LR467 (7), LR473) |
| regulars | the barred sound word in HK1 and SS1 | LEAD 21 |
| regulars | `ENEMIES-animation.md` line 93, looked at and not counted | NOT PLAN: the sentence is not made false |
| run screens | DOUBT C01 | LEAD 7 |
| run screens | MISSED LR333 (5), (6), (11); line 974 | LEAD 24 |
| run screens | line 794 `LR26` (797 now) | CURE CU09 |
| run screens | ORPHAN: pointers in `research/round7/lead/RULINGS-6.md` | NOT PLAN: the lead's line map (A17 points 1 and 16) |
| run screens | ORPHAN: `check_text_output.txt` | NOT PLAN: stored output; LEAD 11 |
| run screens | notes A13, A10, A32, A45; LR343 HALF | LEAD 27 |
| sheets plan | Part 1, the 17 lines | CURE: section 12 (section 4) |
| sheets plan | ORPHAN: head notes of the marks and plates files | CURE CU12, CU13 |
| sheets plan | ORPHAN: the drafts' index and read-mes; `research/round6/PREVIEW-SPEC.md` | NOT PLAN: the reference chat's, ordered in the mails on LR466 and LR473 (A18) |
| sheets plan | ORPHAN: the fixes notes AT1-1, AT4-1, FX6-1 | NOT PLAN: section 8, addition C |
| sheets plan | notes 1 to 3 | LEAD 28 |

### The integrators' FOR-OTHERS lines

| File | Line | Fate |
|---|---|---|
| boss_kit | 7 to 23 (section 1) | NOT PLAN: section 8, addition B |
| boss_kit | 27 (section 2) | TRUE: `game-plan/BALANCE.md` lines 1080 to 1083, 1086, 1031, 1072 hold the values of `game-plan/ENEMIES-bosses.md` lines 144, 349, 522, 557 |
| boss_kit | 31 (section 3) | TRUE: `game-plan/ENEMIES-bosses.md` is 1277 lines before and after |
| elites | 7 to 11 | NOT PLAN: fixes items 1 to 5 |
| elites | 13 | TRUE: `PLAN.md` line 712 holds his words of about 2:15 PM MT; `verify_quotes.py` finds 0 missing in rosters and behaviours |
| elites | 17 | TRUE: `game-plan/ENEMIES-behaviours.md` line 39 |
| elites | 18 | TRUE: behaviours line 561 (Sand Ridges) names `way_out_solid_L` and `way_out_clear_L` with 1.63 L and 1.16 L (LR471 (12) point 2); elites lines 243 and 254 |
| elites | 19 | TRUE: behaviours line 605 (the new sentence), line 674 stands |
| elites | 20 | TRUE: behaviours line 39 (slow patch), line 594 "first authored attack" |
| elites | 22 | TRUE: `EscapeGap = 1.25 L` is gone from `game-plan/BALANCE-feel.md` |
| elites | 24 | NOT PLAN: the rows need no words, as the line says |
| feel | 7 | NOT PLAN: stored output; LEAD 11. My run shows the same three lines |
| feel | 8 to 11 | TRUE: bosses lines 144, 349, 522, 557 |
| feel | 12 | TRUE: behaviours line 39 |
| feel | 13 to 17 | TRUE: LA2 line 113 (23), LA3 line 85 (2.9 L), LA5 line 28 (3.5 L), LA7 lines 53 and 265 (2.1 L), LA8 line 170 (0.75 L) |
| feel | 18 | TRUE: 194 rows in the appendix; section 9, check A15 (3) |
| feel | 19 | TRUE: `game-plan/GAME-PLAN-settings.md` line 111; `mark_paint_outset_L` in `game-plan/BALANCE-feel.md` line 470 |
| feel | 20 | TRUE: settings lines 111, 175, 177, 180; `game-plan/BALANCE.md` line 1061 |
| feel | 21 | TRUE: settings lines 34 and 41 (`graphics_quality`); the shot settings in feel lines 471 and 476 |
| feel | 22 | TRUE: settings lines 111, 154, 157; no row made (A15 point 6) |
| feel | 23 | TRUE: the shot cards of behaviours point to the feel file (regulars FO 2) |
| feel | 24 | TRUE: `game-plan/ENEMIES-lords.md` line 30 |
| land_cards_a | 11, 12 | TRUE: bosses lines 693, 831 |
| land_cards_a | 13 | TRUE: bosses line 320 |
| land_cards_a | 14, 15 | TRUE: bosses lines 349, 353; 1205, 733, 1228 |
| land_cards_a | 16 | TRUE: bosses line 522 |
| land_cards_a | 17 | TRUE: bosses lines 397, 401 |
| land_cards_a | 18 | TRUE: bosses line 557 |
| land_cards_a | 19 | TRUE: bosses lines 568, 572 |
| land_cards_a | 25 to 29 | TRUE: `game-plan/BALANCE.md` appendix (194 rows) and lines 1080 to 1083, 1086, 1031 |
| land_cards_a | 33 | NOT PLAN: section 8, addition A |
| land_cards_a | 34 | TRUE: note 4, `game-plan/LEAD-RULINGS.md` line 162 |
| land_cards_a | 35 | TRUE: lands 5 to 8 use the same words (the land cards checker) |
| land_cards_b | 7 to 9 | TRUE: `game-plan/BALANCE.md` line 1244 (2.1 L) and the two new appendix rows |
| land_cards_b | 15 to 18 | TRUE: bosses lines 349, 353, 522, 397, 401, 659 |
| land_cards_b | 19 | NOT PLAN: section 4.7 owes nothing (the checker); LA7 line 5 still quotes it truly |
| land_cards_b | 23 | TRUE: behaviours line 605; LA8 line 246 |
| land_cards_b | 27 | TRUE: `game-plan/BALANCE-feel.md` line 383 |
| land_cards_b | 31 | CURE CU06; the telling of the reference chat is NOT PLAN (LR471 (14) point 6, the lead's order) |
| lords | 7 | TRUE: settings lines 111, 175, 177, 180 |
| lords | 8 | TRUE: `game-plan/BALANCE-feel.md` line 470 |
| lords | 9 | TRUE: `game-plan/BALANCE.md` lines 1082, 1083, 1061 |
| lords | 10 | TRUE: bosses line 144 says "the same widths" |
| lords | 11 | TRUE: the Cut-in card of behaviours says "No ground mark for a regular" (line 130, under the card's heading at line 127) |
| lords | 12, 15 | TRUE: the rows stand; whether each cited point has its words in the row is the row checkers' (LEAD 3) |
| lords | 13 | NOT PLAN: the reference chat's (LR471 (14) point 6) |
| mark_settings | 7 | TRUE: settings line 41 |
| mark_settings | 8 | TRUE: `game-plan/BALANCE.md` line 1061 |
| mark_settings | 9 | TRUE: feel lines 201, 470, 471, 476 |
| mark_settings | 10 | TRUE: behaviours lines 36 and 40 (`Show the area first` is a bullet of How to read the cards, not a heading) |
| mark_settings | 11 | TRUE: note 38, line 308 |
| mark_settings | 12 | TRUE: `PLAN.md` line 712 |
| mark_settings | 13 | NOT PLAN: the lead's line map (A17 points 1 and 16) |
| menu_screens | 7 | TRUE: `game-plan/GAME-PLAN-text.md` all twelve keys of the line have their row (MEASURED; lines 336 to 340, 634, 635, 615, 375 among them) |
| menu_screens | 8 | NOT PLAN: not due until the layouts pass (LR460 (6)) |
| menu_screens | 9 | NOT PLAN: nothing to write, as the line says |
| menu_screens | 10 | TRUE: note 3, line 184 (part 8's words, not this line's) |
| menu_screens | 11, 12 | TRUE: nothing asked; text line 374 |
| menu_screens | 13 | CURE CU05 |
| plan_record | 5 | LEAD 5 |
| plan_record | 6 | TRUE: answered, A12 (1) |
| plan_record | 7 | NOT PLAN: stored output; LEAD 11 |
| plan_record | 8 | NOT PLAN: a note for whoever runs the checks on a copy without pictures; on the worktree `check_feel.py` and `check_settings.py` exit 0 |
| plan_record | 9 | TRUE: the two scripts ran one after the other and the file equals `v0` |
| plan_record | 10 | TRUE: `game-plan/GAME-PLAN-systems.md` lines 630, 652, 688 say the working picture is `MO15-1` (LR233); lines 348 and 350 are LEAD 25 |
| plan_record | 11 | TRUE: root `README.md` line 30 (R05) |
| plan_record | 12 | CURE CU10; the script is not run after it (A12 (10)) |
| regulars | 1 | TRUE: `PLAN.md` line 712 (the file is the root `PLAN.md`) |
| regulars | 2 | TRUE: feel lines 470, 471, 476 |
| regulars | 3 | LEAD 6; settings lines 109 and 111 point to the bullet |
| regulars | 4 | TRUE: `game-plan/SCREENS-run.md` line 979 (A30, A31) |
| regulars | 5 | TRUE: LA8 line 246 |
| regulars | 6 | TRUE: elites lines 111, 143, 243, 254 |
| regulars | 7 | TRUE: bosses line 144 |
| regulars | 8 | TRUE: text line 109 unchanged; "Sapper, then Charger or Splitter" stands in no plan file but the record row LR467 (line 588) |
| regulars | 9 | NOT PLAN: the rows keep the line numbers of the plan before the edits (A17 point 16); section 10 says the head does not tell the reader so |
| regulars | 10 | NOT PLAN: the reference chat's |
| run_screens | 11 to 15 (section 1) | NOT PLAN: the lead's line map (A17 points 1 and 16) |
| run_screens | 19 to 21 (section 2) | TRUE: text lines 301, 195, 196, 191, 156, 157; exact rules line 159 |
| run_screens | 25 (section 3) | TRUE: D02 stands without a quote (A17 point 14); `verify_quotes.py` finds 0 missing in `game-plan/SCREENS-run.md` |
| run_screens | 29 (section 4) | NOT PLAN: stored output; LEAD 11 |
| run_screens | 33 (section 5) | TRUE: line 979 |
| run_screens | 37 | TRUE: settings line 49 holds `mouse_control_mode` |
| run_screens | 38 | TRUE: lines 28 and 784; line 797 by CU09 |
| run_screens | 39 | LEAD 22 |
| sheets_plan | 7 to 23 (part 1) | CURE: section 12 |
| sheets_plan | 29, 30 | CURE CU12, CU13 |
| sheets_plan | 31, 32 | NOT PLAN: the reference chat's (A18) |
| sheets_plan | 33 | TRUE: `references/ROUND6-screens-run.md` and `references/ROUND6-ENTRIES.json`, 8 lines each, by the text file integrator's C01 to C16 |
| sheets_plan | 34 | NOT PLAN: section 8, addition C |
| systems | 7 | TRUE: `game-plan/GAME-PLAN-exact-rules.md` line 189 |
| systems | 8 | TRUE: exact rules line 189 (third cell) and settings line 69, in the lead's words (A5 point 6); the menus' own row by CU04 |
| systems | 9 | NOT PLAN: nothing asked |
| systems | 11, 13 | TRUE: exact rules line 159 (LR349 (4)); text line 301 |
| text_file | 11 | TRUE: rosters line 408 stands (A16 point 5) |
| text_file | 12 to 15 | TRUE in another wording: the elites integrator took the painted line out of the four entries (rosters 520, 632, 746, 860); naming them in `PLAN.md` is LEAD 8 |
| text_file | 17 | TRUE: "projects a crimson Bolt line" stands in no line of rosters |
| text_file | 21 (section 2) | NOT PLAN: stored output; LEAD 11 |
| text_file | 25 (section 3) | TRUE: `game-plan/SCREENS-run.md` line 979 |
| text_file | 29 (section 4) | NOT PLAN: the review site is built again by its own script; no ruling asks |
| text_file | 33 (section 5) | TRUE: done by its own edits; settings line 69 by the menu screens integrator |

## 8. Additions to `research/round7/lead/FIXES-FILE-NOTES.md` (not written there; word for word)

Addition A, to the end of item 6:

> The place and the ring are the card's, 1 L inside the wall of a 6 L ring (LR471 (7) point 1).

Addition B, a new part after item 5 (lines are those of `references/ROUND6-ENTRIES.json` at 502a30bf, MEASURED today; the new words are the boss kit integrator's, from the cards):

> ## From LR471 (4) and (5), the kit's M4 and W4 (found by the boss kit integrator; lines are `references/ROUND6-ENTRIES.json` at 502a30bf). For each: the picture shows the old card; read it for the look only.
>
> 7. W4 Muster Line, `change`, lines 12194, 16824, 17123, 17352, 17557, 17824, 18176, 18458 (sheets AT108, AT161, AT163, AT165, AT167, AT169, AT171, AT173): "one clear aisle 2 L wide on the knight's line". The card now: one clear aisle 2.1 L wide, its centre 2.5 L along the row from the knight's ground point (LR471 (5)).
> 8. W4 Muster Line, `test`, lines 12196, 16826, 17125, 17354, 17559, 17826, 18178, 18460: "the aisle 2 L wide (193 px)". The card now: the aisle 2.1 L wide (LR471 (5)). The integrator's sum, not the ruling's: 2.1 x 96.4 px per L = 202.4 px.
> 9. M4 Bolt Wall, line 12032 (AT108, `change`): "12 slots with two empty" and "both gaps marked". The card now: 12 slots with two neighbouring slots empty as the one gap; the gap marked (LR471 (4)).
> 10. M4 Bolt Wall, line 16977 (AT162, `test`): "two empty over 120 degrees" and "at least 1.6 L clear gaps at rider distance". The card now: two neighbouring slots empty over 120 degrees; the one gap at least 2.1 L clear at rider distance (LR471 (4)).
> 11. M4 Bolt Wall, line 17003 (AT162, `test`): "The same two empty slots stay clear for both volleys." Stands if "two" is read as the two neighbouring slots.
> 12. M4 Bolt Wall, line 17251 (AT164, `change`): "preserve the two legal empty slots". The card now: the one gap of two neighbouring empty slots (LR471 (4)).
> 13. M4 Bolt Wall, lines 17665 and 17961 (AT168, AT170, `test`): "2 empty slots with 0 #CD2449 pixels (>= 1.6 L gap at rider range)"; line 17961 has no width. The card now: one gap of 2 neighbouring empty slots, at least 2.1 L at rider range (LR471 (4)).
> 14. M4 Bolt Wall, line 16677 (AT160, `test`): "both escape gaps at least 1.6 L at rider distance". The card now: the one gap of two neighbouring empty slots at least 2.1 L clear at rider distance (LR471 (4)).
> 15. M4 Bolt Wall, line 17458 (AT166, `test`): "both playable gaps at least 1.6 L". The card now: the one playable gap of two neighbouring empty slots at least 2.1 L clear (LR471 (4)).
> 16. M4 Bolt Wall, lines 12034, 17964 and 18354 (`test`, `evidence`, `keep`): 10 lines and 2 empty slots stays true as a count; the two slots are now neighbours (LR471 (4)).
> 17. M4 Bolt Wall, line 17253 (AT164, `test`; found by the checker of the boss kit): "each gap >=1.6 L at rider distance". The card now: the one gap of two neighbouring empty slots at least 2.1 L clear at rider distance (LR471 (4)).

Addition C, a new part at the end:

> ## Notes the rulings promised for the fixes file for the build
>
> 18. AT1-1: the cleaver rises through W1, W2 and W3 and comes down across the front in one frame at S1 (card: `S1 snaps`), with no in-between drawn. No picture of AT1-1 changes. (LR461.)
> 19. AT4-1: W1 and W2 differ little, so the Bolt's moving tip on the floor carries the count, not the body. No picture of AT4-1 changes. (LR461.)
> 20. FX6-1's painted rim order is superseded by LR474 (8).

The words of 18 and 19 are those of `research/round7/lead/RULINGS-7.md` line 28; 20 is the sheets plan integrator's sentence. Item numbers 7 to 20 follow your six; change them if the file has grown.

## 9. The checks (step 6, MEASURED) and what differs from main

| Check | Exit | Against the same check on main (502a30bf) |
|---|---|---|
| `game-plan/model/check_text.py` | 1 | 1 on main too, the same one refusal (`menu.codex.tab_bestiary`, line 528 there, 542 now). Keys with text 710 to 727, all keys 782 to 799. It writes `game-plan/model/check_text_output.txt` on every run; I took the file back each time |
| `game-plan/model/check_settings.py` | 0 | output equal |
| `game-plan/model/check_feel.py` | 0 | three lines differ: `113 Section 8 settings` (99); the new line `ClearancePad floor (LR333 point 4): 0.150 L >= 0.125 L -> PASS`; the corridor line `3.12 L (2.10 safe gap + 2x0.51)` |
| `game-plan/model/check_build.py` | 0 | output equal |
| `game-plan/model/check_catalogue.py` | 0 | output equal |
| `game-plan/model/check_weapons.py` | 0 | output equal |
| `research/round5/audit-scripts/style_check.py` on the 32 changed Markdown files | 1 | 0 on main. Four lines of `game-plan/LEAD-RULINGS.md` (459, 465, 471, 479): exclamation marks in rows LR338, LR344, LR350, LR358. No other file listed |
| `research/round5/audit-scripts/verify_quotes.py` on the same files | 1 | 1 on main. `game-plan/LEAD-RULINGS.md`: 30 quoted strings and 2 not found on main; 72 and 29 now. `references/SHEETS-PLAN.md`: 88 and 2, the same two as on main. Every other changed file: 0 not found (`PLAN.md` 205 quoted, rosters 7, behaviours 14) |

The second run of all eight, by `apply_stage1.sh` between 10:31 and 10:34 AM MT (clock reads), gave the same exit codes, and the six model outputs were byte for byte those of the first run.

## 10. The assembly checks (`research/round7/lead/integrate2/ASSEMBLY-CHECKS.md`; I did not edit the file)

- [x] Feel A15 (3). MEASURED: the appendix of `game-plan/BALANCE.md` has 194 rows (190 on main). The four settings stand in the cards: `owl.feather.bank_step_deg` = 23 (LA2 line 113), `ferryman.pocket_ring_L` = 2.9 L (LA3 line 85), `ettin.chunk.dist_L` = 3.5 L (LA5 line 28), `hierarch.post_offset_L` = 0.75 L (LA8 line 170). By hand, with my own simple test and not the counting script: 189 pairs match letter for letter; 5 worded values do not, the same 5 as on main.
- [x] Feel A15 (5). MEASURED, each mirror equals its owner: `game-plan/BALANCE.md` line 1080 `boss_safe_gap_L` 2.1, 1081 `EscapeGap` 2.1, 1082 `way_out_solid_L` 1.63, 1083 `way_out_clear_L` 1.16 (bosses line 144; behaviours line 39); 1086 the Marksman's wall 2.1, 2, 2.5 (bosses line 349); 1031 `warlord.muster.gap_offset_L` 2.5 (bosses line 522); 1072 `runner.caltrop.spacing_L` 1.2 (bosses line 557); 1244 `boggart.lee_width_L` 2.1 L (LA7 lines 53, 265); 1061 `mark_state` `live` or `preview` (settings line 175).
- [x] Lead sweep. MEASURED: LS01 to LS09 applied after every helper script and after the cures, rows and notes; each old string found once (9 edits, 4 files).
- [ ] Elites A16 (4). NOT true: `PLAN.md` has no record of how LR333 to LR477 were applied. "For the lead" 8.
- [x] Elites A16 (7). MEASURED: `verify_quotes.py` finds 0 missing in `game-plan/ENEMIES-rosters.md` (7 quoted) and `game-plan/ENEMIES-behaviours.md` (14 quoted); his words of about 2:15 PM MT stand at `PLAN.md` line 712.
- [x] Regulars and feel. MEASURED: both scripts ran on the fresh worktree in step 1 and exited 0 (regulars 67 edits, feel 34).
- N17 (LS13) and G2R-10 point 7: not mine, not done.

## 11. What the head of the new rows says that no longer holds

The head is `research/round7/lead/integrate2/assemble/head.md`, laid letter for letter (lines 421 to 453 of `game-plan/LEAD-RULINGS.md`, after one empty line).

1. It says the reply sent just before 2:19 PM MT had not been answered by him when the section was written. True of then; a reader of the finished plan will take it as true of now.
2. It says his two messages of the morning were answered at the time; `PLAN.md` words this as A12 (5) gave it. The two should say the same.
3. It does not say that the rows' line numbers are those of the plan before the edits (commit f2bb0971; A17 point 16). MEASURED: the rows hold pointers of the form "line N" in all five writers' files.
4. Its own pointers are of before the edits: `SCREENS-run.md` line 892 (now 895); the text file's lines 156 and 157 and the menus' line 477 still hold; "line 159 of this file" still holds (LR102).
5. Rule BN quotes exact rule H7 inside quotation marks (section 1, item 1).
6. It does not name N1 to N16 or any row after LR477, and its span reads "10:12 AM to 4:57 PM MT"; the plan lines of N1 to N16 cite older rulings with `PROPOSAL of Project Planner, Nov 30, 2026` until they have numbers.

## 12. Files of this stage (`research/round7/reports/plan_assembler/`)

`stage1.patch`, `apply_stage1.sh`, `cures.json`, `sweep_more.json`, `REPORT.md`; and what the script reads: `old_row_notes.json`, `section12.md`, `append_section12.py`, `add_rows.py`, `convert_sweep.py`. `LEDGER-working.md` is my working notes.
