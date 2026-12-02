# Stage 2 of the plan assembly: the report of the plan assembler

Written 1:54 PM MT, Tue Dec 1, 2026. This is the first run, on the inputs as they stood (they are not final). The script ran from 1:51 PM MT to 1:52 PM MT and once more on the same copy of the inputs, to 1:53 PM MT. Nothing is committed and nothing is pushed. The worktree stands at 502a30bf with stage 1 and stage 2 laid.

The script is `research/round7/reports/plan_assembler/apply_stage2.sh`. The two diffs have one hash: `git diff` against HEAD with the new files added, kept as `research/round7/reports/plan_assembler/stage2.patch`, is 3395952 bytes with sha256 `208ff5e3a58fe0a0c478234a0b9c9d9c78c57e9d17457b6ec0c01d46ef58f16e` after each of the two runs (the inputs of both have the hash `69a76654e93750283dc8c305370dbd858fe0d958c3534342b1a467c1943db5fa`).

## 1. What went wrong first

1. The inputs moved under the runs. Between 1:26 PM and 1:47 PM MT the script ran ten times while I mended it, and the lists it read changed between runs: 275 edits, then 279, 281 and at the last 280 (in 21 lists, the stores' among them); two rows that lacked their words in the run of 1:29 PM MT held them in the run of 1:41 PM MT (LR499's sentence on the things won strip, LR504's bracket on LR442). So two runs side by side could not have one hash. Cure, in the script: at its start it copies the 76 input files to `research/round7/reports/plan_assembler/run2/inputs/` and reads only that copy; with the word `same` it uses the copy again. Two runs on one copy have one hash. This report is of the copy taken at the start of the first of the two runs named above.

2. Two edits clash with cures of step 2. The shared check named both (`old stands 0 times`), and no other miss. Both are laid by hand, whole, because each edit replaces the passage the cure had touched and its meaning is plain.
   - LR497-11 (lessons layout writer) against C19-2 (sheet item 19). The cure had put `LR341; the mouse's part is LR490 (6)` where the edit looks for `LR341; the mouse's part is a PROPOSAL of Project Planner, Nov 30, 2026`. The edit rewrites the whole sentence for the painted mouse (LR491, LR497), and LR490 (6) is itself changed by LR491 (the file `game-plan/rulings/LR490.md` says so). Laid at `game-plan/SCREENS-run.md:889` as the writer wrote it; the pointer to LR490 (6) leaves that line. C19-2 is therefore laid and then overtaken; C19-1 (LR490 (5), the stacked order) stands.
   - LR506-09 (store layout writer) against C86-2 (P2C-144 (k) 86). The cure had struck `keeping the exact name case`. The edit changes the title itself to `BUY {item_caps}?` and is laid whole at `game-plan/SCREENS-menus.md:552`. Its bracket reads `(LR327, LR331, LR506; `BUY {item}?`, keeping the exact name case, until Nov 30, 2026)`, so the struck words stand again, as history only (For the lead 7).

3. The quote check ends 1, and wider than in stage 1. It lists every string in quotation marks that is not inside a quoted passage of `PLAN.md`. In `game-plan/LEAD-RULINGS.md` it lists 88 strings: 87 in the new rows (LR478 5, LR479 3, LR480 1, LR484 2, LR485 4, LR486 1, LR488 3, LR492 1, LR493 4, LR494 1, LR495 9, LR496 2, LR497 3, LR498 10, LR499 2, LR500 6, LR501 3, LR502 3, LR504 7, LR505 1, LR506 5, LR507 7, LR508 3, LR510 1) and the rest at line 312 (1), LR310 (1), line 425 (1), line 606 (1). In the long rows' files: `game-plan/rulings/LR487.md` 43, `game-plan/rulings/LR489.md` 16, `game-plan/rulings/LR490.md` 15, `game-plan/rulings/LR513.md` 80, `game-plan/rulings/LR515.md` 3. In `game-plan/STORES.md`: 97. In `game-plan/GAME-PLAN-text.md`: 2, both from the text tools builder's edits (0 on main). The rows LR333 to LR477 are clean now (Q01 to Q27). The new rows and files quote sources and the lead's own sentences inside quotation marks; the store plan does so by its task (`research/round7/lead/integrate3/STORES-TASK.md` point 3). I cured none of it: the rows are their writers' and not final (For the lead 1).

4. Words of Brandon's that the plan record does not hold. The new head (`head2.md`; line 606 of `game-plan/LEAD-RULINGS.md`) quotes his words of about 8:35 PM MT, Nov 30, 2026. `PLAN.md` does not hold them, and the quote check lists them. The first head (line 425) and line 312 (as on main) put two quoted passages of his inside one pair of quotation marks; `PLAN.md` lines 624 and 625 hold them as two (For the lead 2).

5. Two new rows do not say what they change. LR492 does not name LR335, while LR335 now carries `(Changed by LR492 (P2C-23 (b)): ...` (the checker's CB-LR335-1, taken by P2C-144 (c) 61). LR495 does not say that three or more ready changes keep the scroll of LR360 (P2C-144 (e) 65; the sheet's item 65 gives the lead a sentence for it). `ROWS-COMMON.md` says: the later row says what it changed. Nothing is laid; the rows are their writers' (For the lead 3 and 4).

6. Item 71. P2C-144 has me look at the two action names in `game-plan/GAME-PLAN-settings.md` (line 234 at the commit of the rows). The line wrote `Turn Plinth Left, Turn Plinth Right`. LR504 (P2C-85 (e)) rules that the two actions read `Turn Knight Left` and `Turn Knight Right` and that this line changes with them, and no edit list held the change. I laid it, after the lists, as cure C71 at `game-plan/GAME-PLAN-settings.md:303` (For the lead 8, if you do not want it).

7. Item 89. 59 places are changed. The count after the run: the barred sound word in 42 files: 0 outside code marks, 8 inside code marks; the second barred word: 8. The 8 inside code marks are names of sound files on three boss cards; a name is not prose, and a new name is a decision (For the lead 5). The records under `references/` are not touched: `references/ROUND6-strips-AT1-AT29.md` holds the word on 2 lines and `references/ROUND6-ENTRIES.json` on 2 lines. The second barred word stands on 8 lines of the plan files (rosters 4, elites 2, the Frostpeak Pass boss card 1, row LR176 1), all as on main; nothing was ordered on it and nothing is changed.

8. `check_text.py` ends 0 now, where it ended 1 in stage 1. The reason is not only the cured line: the text tools builder's edits TX-103 to TX-110 change the check itself, and it now lists 11 lines as notes that its length model refuses, naming `research/round7/compose/dk/tests/check_text_real.py` as the gate for fit. I laid the edits as the list gives them and did not judge the change.

9. The title of `game-plan/LEAD-RULINGS.md` still reads `Lead rulings (Project Planner), Nov 28 to 30, 2026`, and the rows now run to Dec 1, 2026 (For the lead 6).

10. A mistake of mine, mended before this report: the first run called the plan record's edit P02 missing. It is in stage 1; its marker for the heading was filled there by the cure CU10, so its new words stand in a filled form. The script now knows that.

11. `game-plan/STORES.md` and the store edits are laid in this run as they stand. P2C-144 (p) lays them last, when the store plan's checker has said that the mend holds. I do not know whether it has (For the lead 10).

## 2. The counts

| Step of P2C-144 (p) | What | Fates |
|---|---|---|
| 1 | the two heads and the sentence in the opening note | laid 3 |
| 1 | the rows LR478 to LR515 | laid 38 |
| 2 | the taken cures Q01 to Q27 and X01 to X06 | already true 1, laid 32 |
| 2 | the seven checkers' row cures and Changed by notes | dropped 12, laid 39 |
| 2 | the cures of P2C-144 and of the sheet, on plan lines and on two rows | already true 1, laid 33 |
| 2 | item 89, the barred sound word | laid 59 |
| 3 | the closing notes of the five rows writers, and P2C-144's own | laid 97, left out 1 |
| 3 | what P2C-144 changes in a writer's note | laid 5 |
| 3 | what a new row must hold or say | already true 2, for the lead 2, laid 1 |
| 4 | the nineteen layout writers' lists and the text tools builder's | laid 255 |
| 4 | the plan record integrator's list | already true 39 |
| 5 | `game-plan/STORES.md` and the store plan writer's edits | laid 26 |
| 6 | the pointers of P2C-144 (o), and item 71 | laid 4 |

In all 650 fates: already true 43, dropped 12, for the lead 2, laid 592, left out 1.

Against HEAD (502a30bf) the worktree now has 39 files changed, 1785 insertions(+), 777 deletions(-), and 11 new files: `game-plan/STORES.md`, `game-plan/rulings/LR487.md`, `game-plan/rulings/LR489.md`, `game-plan/rulings/LR490.md`, `game-plan/rulings/LR491.md`, `game-plan/rulings/LR511.md`, `game-plan/rulings/LR512.md`, `game-plan/rulings/LR513.md`, `game-plan/rulings/LR514.md`, `game-plan/rulings/LR515.md`, `references/ROUND6-ENTRIES.NOTE.md`.
Stage 1 changed 34 files; stage 2 changes 5 more: `game-plan/BALANCE-build.md`, `game-plan/SPINE.md`, `game-plan/model/check_feel_output.txt`, `game-plan/model/check_text.py`, `game-plan/model/check_text_output.txt`.

## 3. The start and step 1

- The start. The script takes the changed files back to HEAD, removes `game-plan/rulings/`, `game-plan/STORES.md` and `references/ROUND6-ENTRIES.NOTE.md`, lays `research/round7/reports/plan_assembler/stage1.patch` and stops unless `git diff` has the hash of that patch, `9a3b22b0fea3d77492ad968043ae6971834a7d59e95899a04835e1d68a35b392`. It held on every run (34 files).
- The inputs. 76 files of the other helpers and the lead are copied to `research/round7/reports/plan_assembler/run2/inputs/` at the start and stage 2 reads only the copy; `research/round7/reports/plan_assembler/run2/inputs.txt` has the hash of each. A run with the word `same` after the worktree uses the copy again.
- HEAD-1: laid, `game-plan/LEAD-RULINGS.md:421`. The first head (lines 421 to 453 of the stage 1 state, 33 lines) replaced by head.md as mended (35 lines).
- HEAD-2-TABLE: laid, `game-plan/LEAD-RULINGS.md`. head2.md ends without the table's two header lines; they are added after one empty line, as the other sections have them.
- NOTE-LONG: laid, `game-plan/LEAD-RULINGS.md:3`. The opening note gains the sentence of head2.md on the long rows, letter for letter.
- The rows. 38 rows, LR478 to LR515, stand at lines 635 to 672 of `game-plan/LEAD-RULINGS.md`, each from its writer's file, each with four cells, in order, none twice. The longest line of the section is LR485 with 11,292 characters (the limit of P2C-132 is 12,000).
- The long rows. 9 rows stand whole as files in `game-plan/rulings/` (characters: LR487 77,277, LR489 101,216, LR490 31,432, LR491 71,482, LR511 30,936, LR512 25,244, LR513 74,598, LR514 12,490, LR515 22,613). For each the script proved: the file opens with its number and the row's Point, the Ruling cell and the Why cell end with the pointer, the Ruling cell is at most 1,500 characters.
- LR514: the file 12490 characters, 32 paragraphs; the row 2035 characters, its Ruling cell 1210 (limit 1,500); the 3 points of P2C-132 and the 16 of P2C-144 proved letter for letter against the ruling files. The row and the file are made by `research/round7/reports/plan_assembler/build_lr514.py` from `research/round7/lead/integrate3/rulings_out/P2C-132.md` and `P2C-144.md`.
- `{V0-COMMIT}` stands as it is at line 627 of `game-plan/LEAD-RULINGS.md` (yours to fill at the push).

## 4. Every cure, note and edit, with its fate

The whole list, one line for each of the 650, is `research/round7/reports/plan_assembler/run2/ledger2.json` (step, id, fate, where, why, source). A line number is the line at the moment the thing was laid; a later step can move it.

### 4.1 The taken cures (`research/round7/reports/assembler_asks_clerk/taken_cures.json`)

- Laid, 32: Q02 to Q04, X01 in LR338; Q05 in LR339; Q06 in LR343; Q07 in LR352; Q08 in LR354; Q09 in LR355; Q10 in LR357; Q11 in LR365; Q12 in LR368; Q13, Q14 in LR369; Q15 in LR371; Q16, Q17 in LR374; Q18 in LR458; Q19 to Q24 in LR464; Q25 in LR466; Q26, Q27 in LR472; X02, X03 in LR344; X04, X05 in LR350; X06 in LR358.
- Already true, 1: Q01 in game-plan/LEAD-RULINGS.md (the first head). The mended head carries the sentence of H7 without quotation marks (P2C-144 (h)).

### 4.2 The checkers' row cures (47) and Changed by notes (4)

| Cure | Row | Fate | Why |
|---|---|---|---|
| RC-LR435-1 | LR435 | dropped | sheet item 62: the menu rows writer's note stands, with LR506 added to its opening |
| RC-LR439-1 | LR439 | dropped | sheet item 17: the menu rows writer's note |
| RC-LR441-1 | LR441 | dropped | sheet item 9: the menu rows writer's note |
| RC-LR442-1 | LR442 | dropped | sheet item 8: the menu rows writer's note (P2C-136 (b)) |
| RC-LR444-1 | LR444 | dropped | sheet item 16: the board rows writer's note |
| RC-LR449-1 | LR449 | laid | as the checker wrote it |
| RC-LR460-1 | LR460 | laid | as the checker wrote it |
| RC-LR462-1 | LR462 | laid | as the checker wrote it |
| RC-LR468-1 | LR468 | laid | as the checker wrote it |
| RC-LR468-2 | LR468 | laid | as the checker wrote it |
| RC-LR468-3 | LR468 | laid | as the checker wrote it |
| RC-LR469-1 | LR469 | laid | as the checker wrote it |
| RC-LR470-1 | LR470 | laid | as the checker wrote it |
| RC-LR472-1 | LR472 | laid, changed | P2C-144 (e) 66: the cure with that sentence at its end; the board rows writer's note on LR472 is left out, since the cure says the same in fuller words |
| RC-LR408-1 | LR408 | laid | as the checker wrote it |
| RC-LR409-1 | LR409 | laid, changed | P2C-144 (a) 20: one form for a point of the small rulings, LR490 (3) |
| RC-LR414-1 | LR414 | laid, changed | P2C-144 (c) 70: Read with LR460 (5) |
| RC-LR415-1 | LR415 | laid | as the checker wrote it |
| RC-LR417-1 | LR417 | laid | as the checker wrote it |
| RC-LR428-1 | LR428 | laid | as the checker wrote it |
| RC-LR429-1 | LR429 | laid | as the checker wrote it |
| RC-LR379-1 | LR379 | laid | as the checker wrote it |
| RC-LR385-1 | LR385 | laid | as the checker wrote it |
| RC-LR385-2 | LR385 | laid | as the checker wrote it |
| RC-LR386-1 | LR386 | laid | as the checker wrote it |
| RC-LR396-1 | LR396 | laid | as the checker wrote it |
| RC-LR396-2 | LR396 | laid | as the checker wrote it |
| RC-LR400-1 | LR400 | laid | as the checker wrote it |
| RC-LR393-1 | LR393 | laid | as the checker wrote it |
| RC-LR379-2 | LR379 | dropped | sheet item 63 and P2C-144 (c): the menu rows writer's note with the cure's sentence on the panel |
| RC-LR400-2 | LR400 | dropped | sheet item 15: part 8's note |
| RC-LR401-1 | LR401 | laid, changed | P2C-144 (c) 71: the first half; the second half is part 8's note |
| RC-LR403-1 | LR403 | dropped | P2C-144 (f) 72: the note in the ruling's words is laid in its place |
| RC-LR356-1 | LR356 | laid, changed | P2C-144 (e) 64: the second half of the cure for the overflow; the war chest is the menu rows writer's note |
| RC-LR360-1 | LR360 | laid, changed | P2C-144 (e) 65: the cure's last sentence reworded, in the words of the sheet's item 65 (its carry-out) |
| RC-LR361-1 | LR361 | dropped | sheet item 14: part 8's note |
| RC-LR362-1 | LR362 | laid | as the checker wrote it |
| RC-LR365-1 | LR365 | laid | as the checker wrote it |
| RC-LR371-1 | LR371 | laid | as the checker wrote it |
| RC-LR465-1 | LR465 | laid | as the checker wrote it |
| RC-LR466-1 | LR466 | laid | as the checker wrote it |
| RC-LR471-1 | LR471 | laid | as the checker wrote it |
| RC-LR474-1 | LR474 | laid | as the checker wrote it |
| RC-LR474-2 | LR474 | laid | as the checker wrote it |
| RC-LR355-1 | LR355 | laid | as the checker wrote it |
| RC-LR350-1 | LR350 | laid | as the checker wrote it |
| RC-LR345-1 | LR345 | laid | as the checker wrote it |
| CB-LR335-1 | LR335 | laid | as the checker wrote it |
| CB-LR345-1 | LR345 | dropped | sheet item 59: the menu rows writer's note with LR489 |
| CB-LR346-1 | LR346 | dropped | sheet item 18: the menu rows writer's note |
| CB-LR350-1 | LR350 | dropped | sheet item 60 and P2C-144 (d): the menu rows writer's note with the state of today |

### 4.3 The cures of P2C-144 and of the sheet

| Cure | Where | Fate | By |
|---|---|---|---|
| C75 | `game-plan/LEAD-RULINGS.md line 532 (LR409)` | laid | P2C-144 (i) 75 |
| C77-1 | `game-plan/LEAD-RULINGS.md line 591 (LR468)` | laid | P2C-144 (i) 77 |
| C77-2 | `game-plan/LEAD-RULINGS.md line 591 (LR468)` | laid | P2C-144 (i) 77 |
| C77-3 | `game-plan/LEAD-RULINGS.md line 591 (LR468)` | laid | worded by the assembler (section 5) |
| C19-1 | `game-plan/SCREENS-run.md:1019` | laid | sheet item 19 |
| C19-2 | `game-plan/SCREENS-run.md:859` | laid | sheet item 19; then overtaken by the edit LR497-11, laid by hand over it (section 1, item 2) |
| C49 | `game-plan/ENEMIES-lords.md:253` | laid | P2C-144 (a) 49 |
| C50 | `PLAN.md:656` | laid | P2C-144 (a) 50 |
| C51 | `PLAN.md:755` | laid | worded by the assembler (section 5) |
| C57-1 | `game-plan/BALANCE-feel.md:123` | laid | sheet item 57 (F02) |
| C57-2 | `game-plan/BALANCE-build.md:39` | laid | P2C-144 (a) 57 |
| C79 | `game-plan/ENEMIES-elites.md:501 and 605` | laid | P2C-144 (k) 79 |
| C84 | `game-plan/GAME-PLAN-systems.md:397` | laid | sheet item 84 (SY04) |
| C85-1 | `game-plan/GAME-PLAN-settings.md:173` | laid | sheet item 85 |
| C85-2 | `game-plan/GAME-PLAN-settings.md:154` | laid | sheet item 85 |
| C86-1 | `game-plan/SCREENS-menus.md:524` | laid | worded by the assembler (section 5) |
| C86-2 | `game-plan/SCREENS-menus.md:532` | laid | P2C-144 (k) 86; then the edit LR506-09 is laid whole over it (section 1, item 2) |
| C87 | `game-plan/GAME-PLAN-exact-rules.md:59` | laid | worded by the assembler (section 5) |
| C88-1 | `README.md:30` | laid | P2C-144 (m) 88 |
| C88-2 | `PLAN.md:784` | laid | P2C-144 (m) 88 |
| C88-3 | `game-plan/GAME-PLAN-systems.md` | already true | P2C-144 (m) 88; the words looked for do not stand in the file (S04: the half sentence is looked for and not found) |
| C90 | `game-plan/SCREENS-run.md:977` | laid | worded by the assembler (section 5) |
| C92-1 | `game-plan/SCREENS-run.md:1009` | laid | P2C-144 (k) 92, the sentence is LR350's |
| C92-2 | `game-plan/SCREENS-run.md:1166` | laid | P2C-144 (k) 92 |
| C92-3 | `game-plan/SCREENS-run.md:987` | laid | worded by the assembler (section 5) |
| C93-1 | `references/SHEETS-PLAN.md:2822` | laid | sheet item 93 |
| C93-2 | `references/SHEETS-PLAN.md:3060` | laid | sheet item 93 |
| C82-1 | `references/SHEETS-PLAN.md:3121` | laid | P2C-144 (l) 82 |
| C82-2 | `references/SHEETS-PLAN.md:3128` | laid | P2C-144 (l) 82 |
| C83-1 | `references/ROUND6-marks.md:3` | laid | worded by the assembler (section 5) |
| C83-2 | `references/ROUND6-plates.md:3` | laid | worded by the assembler (section 5) |
| C94-1 | `game-plan/SCREENS-run.md:796` | laid | P2C-144 (n), the clause; where it stands is mine |
| C94-2 | `game-plan/SCREENS-run.md:1305` | laid | P2C-144 (n), the clause; where it stands is mine |
| C91 | `references/ROUND6-ENTRIES.NOTE.md` | laid | worded by the assembler (section 5) |

### 4.4 Item 89, the barred sound word

59 places, laid 59: 32 where a sound is meant (the forms of `rasp`) and 27 where a visible mark is meant (the forms of `scuff`). Lines as laid:

- `game-plan/ENEMIES-behaviours.md`: sound at 81, 93, 104, 168, 180, 191, 206, 217, 228, 606; mark at 170.
- `game-plan/ENEMIES-bosses.md`: sound at 84, 260, 510, 649, 1251; mark at 261, 1204.
- `game-plan/ENEMIES-elites.md`: sound at 54, 109, 218, 318, 373.
- `game-plan/ENEMIES-lords.md`: sound at 64, 75, 509, 642.
- `game-plan/ENEMIES-rosters.md`: mark at 53, 93, 536, 722.
- `game-plan/boss-cards/LA1-borderland-keep.md`: mark at 31, 31, 220.
- `game-plan/boss-cards/LA2-blackwood-weald.md`: sound at 145; mark at 136.
- `game-plan/boss-cards/LA3-blighted-mire.md`: sound at 37, 146, 192; mark at 82.
- `game-plan/boss-cards/LA4-scorched-wastes.md`: sound at 186.
- `game-plan/boss-cards/LA5-frostpeak-pass.md`: mark at 22, 95, 129, 206, 208.
- `game-plan/boss-cards/LA6-ashen-citadel.md`: sound at 59, 195; mark at 14, 22, 25, 25, 75, 154, 191, 193, 207.
- `game-plan/boss-cards/LA8-dawnreach-terrace.md`: sound at 246; mark at 245.

After the run: the barred sound word in 42 files: 0 outside code marks, 8 inside code marks; the second barred word: 8 (files: `game-plan/*.md`, `game-plan/boss-cards/*.md`, `game-plan/rulings/*.md`, `PLAN.md`, `README.md`). The 8 inside code marks are names of sound files (For the lead 5).

### 4.5 The notes on older rows

- `research/round7/reports/run_rows_writer/close/notes.json`, 24 notes, laid 24: 01 LR321, 02 LR314, 03 LR240, 04 LR351, 05 LR473, 06 LR477, 07 LR354, 08 LR407, 09 LR341, 10 LR394, 11 LR403, 12 LR409, 13 LR408, 14 LR390, 15 LR465, 16 LR474, 17 LR464, 18 LR333, 19 LR458, 20 LR471, 21 LR302, 22 LR311, 23 LR125, 24 LR241.
- `research/round7/reports/board_rows_writer/close/notes.json`, 11 notes, laid 10, left out 1: 01 LR125, 02 LR223, 03 LR232, 04 LR239, 05 LR240, 06 LR241, 07 LR243, 08 LR313, 09 LR332, 10 LR444, 11 LR472 (left out: P2C-144 (e) 66: RC-LR472-1 carries it in fuller words).
- `research/round7/reports/menu_rows_writer/close/notes.json`, 26 notes, laid 26: 01 LR142, 02 LR153, 03 LR240, 04 LR243, 05 LR246, 06 LR318, 07 LR321, 08 LR345, 09 LR346, 10 LR367, 11 LR350, 12 LR356, 13 LR379, 14 LR398, 15 LR400, 16 LR407, 17 LR414, 18 LR422, 19 LR423, 20 LR426, 21 LR435, 22 LR439, 23 LR441, 24 LR442, 25 LR451, 26 LR455.
- `research/round7/reports/marks_kit_rows_writer/close/notes.json`, 5 notes, laid 5: 01 LR238, 02 LR247, 03 LR310, 04 LR332, 05 LR468.
- `research/round7/reports/part8_rows_writer/close/notes.json`, 26 notes, laid 26: 01 LR127, 02 LR128, 03 LR247, 04 LR247, 05 LR301, 06 LR304, 07 LR305, 08 LR310, 09 LR316, 10 LR321, 11 LR331, 12 LR349, 13 LR354, 14 LR360, 15 LR361, 16 LR365, 17 LR366, 18 LR394, 19 LR395, 20 LR398, 21 LR400, 22 LR401, 23 LR403, 24 LR409, 25 LR460, 26 LR468.
- P2C-144's own notes, 6: N-own-01 LR410, laid (P2C-144 (c) 76); N-own-02 LR29, laid (P2C-144 (c) 81); N-own-03 LR353, laid (P2C-144 (g) 73); N-own-04 LR403, laid (P2C-144 (f) 72); N-own-05 LR371, laid (P2C-144 (n) 94); N-own-06 LR341, laid (P2C-144 (g) 73).
- Words a note answers that no longer stand in its row as the writer quotes them: none.
- Every note went through one applier and opens `(Changed by`, `(Read with` or `(Changed on`; a note at the head of a cell stands after the notes already there.

What P2C-144 changes in a writer's note:

- N-board-07 opener, LR243: laid, the note opens (Changed by LR487 in place of (Read with LR487 (P2C-144 (b): Changed by where the later row re-rules).
- N-board-10 opener, LR444: laid, the note opens (Changed by LR487 in place of (Read with LR487 (P2C-144 (b): Changed by where the later row re-rules).
- N-menu-11 words, LR350: laid, the note gains: wherever helper lines are not drawn. As it stands on Dec 1, 2026: the tool captions are drawn on the iPad at 100% and on the computer at 100% and 125%, and nowhere else; on the two phones they are never drawn.) (P2C-144 (d) 60; the five words before the colon are mine).
- N-menu-13 words, LR379: laid, the note gains: LR500 (P2C-81 (d)) changes the panel: on the sideways phone only, the Resume panel draws no name under a tile; a tap on a tile, or the focus on it, shows its name in the `tooltip` part.) (P2C-144 (c) 63: the cure's sentence on the panel (RC-LR379-2)).
- N-menu-21 words, LR435: laid, the note gains: (P2-44 (b), P2-11) and LR506: (P2C-144 (c) 62: LR489 (P2-44) and LR506).

What a new row must hold or say:

- G-LR499: already true, `game-plan/LEAD-RULINGS.md line 656`. The writer's row holds the words (P2C-144 (n) 94).
- G-LR487: laid, `game-plan/rulings/LR487.md:333, the last paragraph of the Ruling`. The writer's file does not hold the words (P2C-144 (e) 66).
- S-LR492: for the lead, `LR492`. The row does not say that it changes LR335 (the count on the seal, CB-LR335-1); nothing is laid (sheet).
- S-LR504: already true, `LR504`. The row names LR442 (sheet).
- S-LR495: for the lead, `LR495`. The row does not say that three or more ready changes keep the scroll of LR360 (P2C-144 (e) 65); nothing is laid (sheet).

### 4.6 The edit lists

The shared check (`research/round7/lead/integrate3/check_edits.py`) ran over all 280 edits of the 21 lists at once, on the worktree as steps 1 to 3 left it. It named 2 clashes and no overlap between two lists. The edits that passed were laid by the check itself.

| List | Edits | Fates | Ids |
|---|---|---|---|
| `research/round7/reports/hud_layout_writer/close/edits.json` | 7 | laid 7 | LR492-01 to LR492-07 |
| `research/round7/reports/level_up_layout_writer/close/edits.json` | 6 | laid 6 | LR493-01 to LR493-06 |
| `research/round7/reports/chest_layout_writer/close/edits.json` | 7 | laid 7 | LR494-01 to LR494-07 |
| `research/round7/reports/evolve_layout_writer/close/edits.json` | 8 | laid 8 | LR495-01 to LR495-08 |
| `research/round7/reports/boss_layout_writer/close/edits.json` | 10 | laid 10 | LR496-01 to LR496-10 |
| `research/round7/reports/lessons_layout_writer/close/edits.json` | 12 | laid 12 | LR497-01 to LR497-10, LR497-12, LR497-11 |
| `research/round7/reports/pause_layout_writer/close/edits.json` | 30 | laid 30 | LR498-01 to LR498-30 |
| `research/round7/reports/results_layout_writer/close/edits.json` | 12 | laid 12 | LR499-01 to LR499-12 |
| `research/round7/reports/title_layout_writer/close/edits.json` | 6 | laid 6 | LR500-01 to LR500-06 |
| `research/round7/reports/world_map_layout_writer/close/edits.json` | 4 | laid 4 | LR501-01 to LR501-04 |
| `research/round7/reports/land_view_layout_writer/close/edits.json` | 6 | laid 6 | LR502-01 to LR502-06 |
| `research/round7/reports/loadout_layout_writer/close/edits.json` | 8 | laid 8 | LR503-01 to LR503-08 |
| `research/round7/reports/stable_layout_writer/close/edits.json` | 7 | laid 7 | LR504-01 to LR504-07 |
| `research/round7/reports/upgrades_layout_writer/close/edits.json` | 1 | laid 1 | LR505-01 |
| `research/round7/reports/store_layout_writer/close/edits.json` | 8 | laid 8 | LR506-01, LR506-02, LR506-04 to LR506-09 |
| `research/round7/reports/codex_layout_writer/close/edits.json` | 2 | laid 2 | LR507-01, LR507-02 |
| `research/round7/reports/settings_layout_writer/close/edits.json` | 3 | laid 3 | LR508-01 to LR508-03 |
| `research/round7/reports/saves_layout_writer/close/edits.json` | 1 | laid 1 | LR509-01 |
| `research/round7/reports/ending_layout_writer/close/edits.json` | 3 | laid 3 | LR510-01 to LR510-03 |
| `research/round7/reports/text_tools_builder/close/edits.json` | 114 | laid 114 | TX-001 to TX-114 |
| `research/round7/reports/store_plan_writer/edits.json` and `STORES.md` | 26 | laid 26 | STORES.md, ST-001 to ST-025 |
| `research/round7/reports/plan_record_integrator/edits.json` | 39 | already true 39 | P01 to P12, S01 to S10, G01 to G12, R01 to R05 |

The clashes and what was not plainly laid:

- LR497-11 (`research/round7/reports/lessons_layout_writer/close/edits.json`): laid, `game-plan/SCREENS-run.md:889`. Laid by hand over the cure C19-2 (sheet item 19), which had put `LR341; the mouse's part is LR490 (6)` where the edit looks for the PROPOSAL of Nov 30, 2026. The edit replaces the whole passage and its rows (LR491, LR497) own the ruling, and LR490 (6) is itself changed by LR491, so the edit stands whole and the pointer to LR490 (6) leaves this line.
- LR506-09 (`research/round7/reports/store_layout_writer/close/edits.json`): laid, `game-plan/SCREENS-menus.md:552`. Laid by hand over the cure C86-2 (P2C-144 (k) 86), which had struck `keeping the exact name case`. The edit replaces the title itself and is laid whole; the struck words stand again only inside its bracket, as what stood until Nov 30, 2026.
- P02 (`research/round7/reports/plan_record_integrator/edits.json`): already true, `PLAN.md`. It is one of the 614 edits of stage 1; its marker for the heading was filled by the cure CU10 of stage 1.
- `game-plan/STORES.md`: laid, a new file, 855 lines, 183297 characters, a copy of `research/round7/reports/store_plan_writer/STORES.md`.
- The plan record's 39 edits are part of stage 1; step 0 of the script proves that the new words of each stand in the stage 1 state.

### 4.7 The pointers of P2C-144 (o), and item 71

- O-1: laid, `game-plan/SCREENS-run.md:1136`. After the words of LR499-10 (P2C-146 (g) by P2C-144 (o)).
- O-2: laid, `game-plan/GAME-PLAN-text.md:384`. After the words of TX-049 (P2C-146 (g) by P2C-144 (o)).
- O-3: laid, `game-plan/BALANCE.md:301`. One paragraph under the caps table (P2C-144 (o)).
- C71: laid, `game-plan/GAME-PLAN-settings.md:303`. The line of the remappable actions (line 234 at the commit of the rows) wrote `Turn Plinth Left, Turn Plinth Right`; LR504 rules that it changes with the two keys, and no edit list holds the change (P2C-144 71; LR504 (P2C-85 (e))).

## 5. Worded by the assembler

Everything below is laid. Where a ruling gave the words they are used letter for letter and are not listed here.

1. LR514, the row and the file (`game-plan/rulings/LR514.md`). The points (a) to (c) of P2C-132 and (a) to (p) of P2C-144 are the rulings' own letters. Mine are these.
   - The Point cell and the file's first line: Long rows of `game-plan/LEAD-RULINGS.md` are written whole as files (P2C-132); the assembler's sheet, all 94 items: what is taken, the lead's own answers, the two heads, and stage 2 (P2C-144) (with LR499 changes LR371 in where the things won strip stands on the two-column shapes; gives LR487 a note on point 30; gives notes to LR29, LR341, LR353, LR371, LR403 and LR410)
   - The file's second paragraph: This is row LR514 of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded.
   - The paragraph that opens the Ruling in the file: The row keeps the two rulings' own letters, P2C-132 (a) to (c) and P2C-144 (a) to (p), so that a reader with the list of corrections in hand finds the place. In these points `reports/` stands for `research/round7/reports/`, `integrate3/` for `research/round7/lead/integrate3/`, and `me` and `mine` are Project Planner's.
   - The two headings: `(1) P2C-132. Long rows of `game-plan/LEAD-RULINGS.md` are written whole as files.` and `(2) P2C-144. The assembler's sheet, all 94 items: what is taken, the lead's own answers, the two heads, and stage 2. The item numbers are the sheet's.`
   - The Ruling cell of the row, a summary: A summary; it rules nothing by itself. (1) P2C-132: (a) a row whose line is over 12,000 characters is written whole as `game-plan/rulings/LR<n>.md`, nothing reworded; (b) the table keeps a summary of at most 1,500 characters that ends with the pointer, and where the two differ the file governs; (c) the writers build both forms from one source and the assembler places them. (2) P2C-144, on the 94 items of the assembler's sheet: (a) items 1 to 57 are taken as the clerk recommends, with the lead's words on 2, 20, 49, 50, 51, 52 and 57; (b) one applier and one form for the notes, and the closing note wins; (c) which row a note names; (d) the helper lines today; (e) the war chest and the overflow, the scroll of ready changes, the glow and the ring on a locked tile; (f) LR403 (a) is still Brandon's to give; (g) a note on LR353; (h) the two heads; (i) the place LR409 names and the bare names of LR468; (j) one pass by the seven checkers; (k) the cures on plan lines; (l) the sheets plan's section 12 and the records of Round 6; (m) the plan record; (n) where the things won strip stands; (o) the pointers from the stores and the window rule; (p) the order of stage 2. Whole in game-plan/rulings/LR514.md.
   - The Why cell of the row: STATED by Project Planner on Dec 1, 2026, in P2C-132 (10:55 AM MT) and P2C-144 (12:48 PM MT; both in `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md`), the first on what the five rows writers asked, the second on the 94 items of `research/round7/reports/assembler_asks_clerk/SHEET.md`. The reasons and the line on Vampire Survivors and Survivor.io are in the file. PROPOSAL of Project Planner. Whole in game-plan/rulings/LR514.md.
   - In the file's Why: the first paragraph (`STATED by Project Planner on Dec 1, 2026, in P2C-132 (10:55 AM MT) and P2C-144 (12:48 PM MT; both in `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md`), the first on what the five rows writers asked, the second on the 94 items of `research/round7/reports/assembler_asks_clerk/SHEET.md`.`), the opening words `What P2C-132 rests on, in its words:` and `What P2C-144 rests on, in its words:` before the rulings' own lines, the heading words `P2C-132 (d) Why:` before that ruling's reason, and the line `Vampire Survivors and Survivor.io: UNKNOWN, not looked for.`
2. C51, a new paragraph in `PLAN.md` (P2C-144 (a) 51 says what it must name): How the rulings LR333 to LR477 were written into the plan: fourteen integrators wrote them in, each checked by a second helper, and the edits were assembled on one copy. Four Bestiary entries of `game-plan/ENEMIES-rosters.md` stand as edited and carry no citation, since they are game text and the check measures the whole line: line 520 (`off their sightline`), line 632 (`off their aim line`), line 746 (`as the aim locks`) and line 860 (`their chime-line`). The ruling behind the four is LR467 (1) point 4.
3. C86-1, `game-plan/SCREENS-menus.md` (P2C-144 (k) 86 orders a pointer to LR490 (15)): `not a disabled Resume on Title or Main.` becomes `not a disabled Resume on Title or Main (an unreadable run shows the dark card of LR490 (15)).`.
4. C87, `game-plan/GAME-PLAN-exact-rules.md` (P2C-144 (k) 87 orders a pointer to LR356): `overflow count and gold and a total.` becomes `overflow count and gold and a total (how they are laid: LR356).`.
5. C90, `game-plan/SCREENS-run.md` (P2C-144 (k) 90: `narrow` is struck and LR333 (6) is cited): ``0.75 s` three narrow Bolt warning lines (center plus 35 degrees each side)` becomes ``0.75 s` three Bolt warning lines (width by LR333 (6); center plus 35 degrees each side)`.
6. C92-3, `game-plan/SCREENS-run.md` (P2C-144 (k) 92 orders one sentence): the line gains `The pictures carry the Borderland Keep sample's values, with the label (LR102, LR343).`
7. C83-1 and C83-2, at the heads of `references/ROUND6-marks.md` and `references/ROUND6-plates.md` (P2C-144 (l) 83), a paragraph of its own: The makers of Round 6 are closed. From Dec 1, 2026 this file is edited by hand (LR514).
8. C91, the new file `references/ROUND6-ENTRIES.NOTE.md` (P2C-144 (l) 91 names the file and what it records), whole:

   > # Dusk Knight - Round 6 entries as data: the record note
   >
   > `references/ROUND6-ENTRIES.json` is the record of what Round 6 ordered. It is not edited (the lead's answers A2 point 6 and A16 point 8, `research/round7/lead/integrate2/LEAD-ANSWERS.md`).
   >
   > One exception stands: the Change 6 lines of `UI86`, which the text file integrator's eight edits C09 to C16 changed by the lead's answer A18 in the same file. They stay (LR514, P2C-144 (l)).
   >
   > This note stands beside the file because a file of data carries no line of words at its head.

9. C77-3, LR468, the Why cell gains before its last sentence (P2C-144 (i) 77 names the source): `The bare names R1, R3 and R4 are those of the reference chat's mail of 7:19 AM MT, Nov 30, 2026 (`research/round7/lead/mail/REF-CHAT-0719.md`, lines 60 to 63).`
10. C94-1 and C94-2, `game-plan/SCREENS-run.md` (P2C-144 (n) gives the clause `across the whole panel, directly under the stat plates, over both boxes`; where it stands and the bracket `(LR499 changes LR371)` are mine): `above the gold lines on the upright phone, at the head of the left column on the two-column shapes.` becomes `above the gold lines on the upright phone, across the whole panel, directly under the stat plates, over both boxes on the two-column shapes (LR499 changes LR371).`; and `plus, in one strip at the head of this column, directly under the title and the header's values (LR371),` becomes `plus, in one strip across the whole panel, directly under the stat plates, over both boxes (LR499 changes LR371),`.
11. The note on LR341 (P2C-144 (g) 73 orders that LR341 names LR497, P2C-3), laid only if the row does not hold it: `(Read with LR497 (P2C-3).)`
12. In the menu rows writer's note on LR350 (P2C-144 (d) 60 gives the state): the five words `As it stands on Dec 1, 2026:` before the ruling's sentence.
13. G-LR487, a paragraph before `## Why` in `game-plan/rulings/LR487.md` (P2C-144 (e) 66 gives the sentence, the opening is mine): `(Read with LR514 (P2C-144 (e)): for point 30, the focus glow and the ring are drawn on a locked tile as on any tile.)`
14. G-LR499, laid only if the row does not hold the words (in this run it holds them, so nothing of mine stands): `By LR514 (P2C-144 (n)), as built: on the two-column shapes the things won strip stands across the whole panel, directly under the stat plates, over both boxes; P2C-80 (d)'s bracket is read for the achievement lines. This changes LR371 for the strip's place.`
15. Item 89, the reading of each place. P2C-144 (k) 89 gives the two words. Which of the two a place takes is mine, place by place: `research/round7/reports/plan_assembler/cures2.json`, list `w89`, has the old and the new words of each of the 59. Three places could be read either way and I read them as a sound: `game-plan/ENEMIES-lords.md` lines 64 and 75 and `game-plan/ENEMIES-behaviours.md` line 104. Three lines of key poses I read as a mark: `game-plan/boss-cards/LA5-frostpeak-pass.md` line 206 and `game-plan/boss-cards/LA6-ashen-citadel.md` lines 14 and 191 (lines of the stage 1 state).
16. HEAD-2-TABLE: `head2.md` ends without the two header lines of the table; the script adds `| No. | Point | Ruling | Why |` and `|---|---|---|---|` after one empty line, as the other sections have them.
17. NOTE-LONG, the opening note of `game-plan/LEAD-RULINGS.md` (your mail on LR514 orders one sentence): the words are your own, the sentence of `head2.md`, `A long row stands whole as a file, `game-plan/rulings/LR<n>.md`, and the table keeps a summary that ends with the pointer (LR514).`; the place, the end of the opening paragraph, is mine.
18. C71, `game-plan/GAME-PLAN-settings.md`: the names are LR504's; that I laid them is mine (section 1, item 6).
19. The two edits laid by hand (section 1, item 2): no word of mine; the edits' own words stand.

Not mine, though my working list said so until this run: the sentence in RC-LR360-1, `One or two ready changes never scroll; three or more keep the scroll of this ruling.`, is the sheet's (item 65, its carry-out).

## 6. For the lead

1. Quotation marks in the new rows, the long rows' files and the text file (section 1, item 3). Choice: (a) a source's own words stay in quotation marks beside the source's name, as your store task orders for `game-plan/STORES.md`, the head of the new section says so in one sentence, and `verify_quotes.py` ends 1 by design from now on; (b) as in stage 1 (Q01 to Q27): each string is laid again without quotation marks, code marks for a plan line and plain words for a source. Reading (a): these are honest quotes of pages and files, and the store plan already quotes so by order. Reading (b): the head of `verify_quotes.py` says that in this repo quotation marks are kept for Brandon's own words, you chose (b) for the 27 of stage 1, and the check must end clean. I recommend (b) for the rows, their files and the two lines of the text file, done by their writers before the final run (the rows are not final and the words are theirs; 244 strings in 24 rows and 5 files), and (a) for `game-plan/STORES.md` alone, said in its own head. I did not sort the strings into sources and own sentences.
2. Brandon's words of about 8:35 PM MT, Nov 30, 2026 (section 1, item 4). Choice: (a) `PLAN.md` gains them, quoted whole with date and time, by you or the plan record's writer, as an edit in a list I lay at the final run; (b) they stay only in the head. I recommend (a): the plan record is where his words stand whole. I have no source for them but `head2.md` and add nothing myself. Beside it, in `research/round7/lead/integrate2/assemble/head.md`: the quote of about 12:30 AM MT, Nov 30 runs over two quoted passages of `PLAN.md` (lines 624 and 625). If you close the quotation marks after `the highest quality.` and open them again before `Keep working until this project is finished!`, the check finds both (the same holds at line 312 of the file, which is on main).
3. LR492 and LR335 (section 1, item 5). Choice: (a) the HUD layout writer adds to LR492's Point a bracket that it changes LR335 for where the count after the level word is drawn; (b) it is left for the checkers' pass of P2C-144 (j) 78. I recommend (a), before the final run.
4. LR495 and LR360 (section 1, item 5). The sheet's item 65 words the sentence for you: `Three or more keep R27's scroll (LR360).`, after (b). Choice: (a) the Evolve layout writer adds it to its row; (b) I lay it at the final run, if you tell me after which words. I recommend (a).
5. Eight names of sound files hold the barred sound word inside code marks: `game-plan/boss-cards/LA1-borderland-keep.md` lines 44, 154 and 222 (`ogre_boot_...`, `warchief_blade_...`, `ram_iron_...`), `game-plan/boss-cards/LA4-scorched-wastes.md` lines 47, 163 and 260 (`la4_scorpion_charge_...`, `la4_sandkhan_khopesh_...`, `la4_ggolem_shove_...`) and `game-plan/boss-cards/LA8-dawnreach-terrace.md` lines 62 and 249 (`capital_...`, `lance_couch_...`). Choice: (a) the names stay, since a name in code marks is not prose; (b) each takes the ending `_rasp`. Reading (b) needs a look at whether a sound list elsewhere holds the names; I ran no such search. I recommend (a).
6. The title of `game-plan/LEAD-RULINGS.md`, `# Lead rulings (Project Planner), Nov 28 to 30, 2026`. Choice: (a) it becomes `# Lead rulings (Project Planner), Nov 28 to Dec 1, 2026`; (b) it stays. I recommend (a) and lay it at the final run on your word.
7. LR506-09's bracket (section 1, item 2). Choice: (a) it stays whole, with the struck words as history; (b) `, keeping the exact name case,` is struck from the bracket too. I recommend (a): `game-plan/GAME-PLAN-text.md` names the old title the same way (`BUY {item}?` until Nov 30, 2026).
8. C71 (section 1, item 6). If you want the settings line left as it was, say so and I take the cure out of the script.
9. `{V0-COMMIT}` stands twice: at the head of the new section, yours to fill, and in `game-plan/rulings/LR514.md` point (2)(h), where it is the ruling's own word and should stay when you fill the first.
10. The stores (section 1, item 11): say at the final mail whether the store plan's checker has said that the mend holds. If it has not, tell me and I leave step 5 out of the final run; the two pointers O-1 and O-2 name `game-plan/STORES.md` and would wait with it.
11. Not final at this run, by your mails: LR513 (P2C-152, P2C-157) and the store plan's corrections 6; LR492 to LR510 and the nineteen lists (Part B, the kit switch); the Level up row and its one text edit (P2C-156); the text tools builder's edits from TX-111; the notes and points of P2C-147, P2C-153 and P2C-154.

## 7. The checks, against stage 1

| Check | Stage 1 | Now |
|---|---|---|
| `game-plan/model/check_text.py` | exit 1, one refusal (`menu.codex.tab_bestiary`) | exit 0, `ERRORS: none`; 11 lines listed as notes (section 1, item 8). Its stored output `game-plan/model/check_text_output.txt` is written again by the run (sheet item 52) |
| `game-plan/model/check_feel.py` | exit 0 | exit 0; its output is stored again as `game-plan/model/check_feel_output.txt` (sheet item 52) |
| `check_settings.py`, `check_build.py`, `check_catalogue.py`, `check_weapons.py` | exit 0, each | exit 0, each |
| `research/round5/audit-scripts/style_check.py` | exit 1: four lines of `game-plan/LEAD-RULINGS.md` (exclamation marks in LR338, LR344, LR350, LR358) | exit 0 on 45 Markdown files, the changed ones and the new ones (the nine files of `game-plan/rulings/`, `game-plan/STORES.md`, `references/ROUND6-ENTRIES.NOTE.md`); X01 to X06 cured the four lines |
| `research/round5/audit-scripts/verify_quotes.py` | exit 1: `game-plan/LEAD-RULINGS.md` 29 not found, `references/SHEETS-PLAN.md` 2 | exit 1: `game-plan/GAME-PLAN-text.md` 2, `game-plan/LEAD-RULINGS.md` 88, `game-plan/STORES.md` 97, `game-plan/rulings/LR487.md` 43, `game-plan/rulings/LR489.md` 16, `game-plan/rulings/LR490.md` 15, `game-plan/rulings/LR513.md` 80, `game-plan/rulings/LR515.md` 3; `references/SHEETS-PLAN.md` 2, the same two as on main; every other file 0 (section 1, items 3 and 4) |
| The shared check of the edit lists | 272 edits, no clash (before stage 2) | 280 edits, 2 clashes, both laid by hand (section 1, item 2) |
| The four Bestiary lines that C51 names | | `game-plan/ENEMIES-rosters.md` lines 520, 632, 746 and 860 hold the four phrases after the run (MEASURED) |

The outputs of the checks are in `research/round7/reports/plan_assembler/run2/` (`check_text.txt`, `check_settings.txt`, `check_feel.txt`, `check_build.txt`, `check_catalogue.txt`, `check_weapons.txt`, `style.txt`, `quotes.txt`, `count89.txt`). I did not tick `integrate2/ASSEMBLY-CHECKS.md` again: its lines are on the rulings LR333 to LR477 and stage 1 ticked them.

## 8. The files of this stage, and how to run it again

All under `research/round7/reports/plan_assembler/`:

- `apply_stage2.sh`: the whole of stage 2. `bash apply_stage2.sh <worktree>` takes a new copy of the inputs; `bash apply_stage2.sh <worktree> same` uses the copy of the run before. It uses of git only `git checkout -- <paths>`, `git apply`, `git diff`, `git status`, `git ls-files` and `git rev-parse`; it removes only the three things stage 2 adds; it never touches `references/kit/`.
- `stage2.py` (the steps 0 to 6), `make_cures2.py` (finds the cures of P2C-144 and of the sheet on the stage 1 state; writes `cures2.json`), `build_lr514.py` (writes `lr514/LR514.md` and `lr514/row.md`).
- `stage2.patch`: stage 1 and stage 2 together against 502a30bf, the eleven new files in it. `stage1.patch` is as it was.
- `run2/`: `ledger2.json` (every fate), `inputs/` and `inputs.txt` (the copy of the inputs and its hashes), `hashes.txt` (one line a run), `run_first.txt` and `last_run.txt` (what the script printed), the outputs of the checks.
- `make_report2.py`, with `report2_section1.md` and `report2_tail.md`: this report.

On your mail for the final run I run the script on a new copy of the inputs, then once more with `same`, and report again.
