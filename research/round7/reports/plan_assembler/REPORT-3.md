# Stage 2 of the plan assembly, the final run: the report of the plan assembler

Written 12:01 PM MT, Wed Dec 2, 2026. This is the final run. The script ran from 11:58 AM MT to 11:58 AM MT on a new copy of the inputs and once more on the same copy, to 11:59 AM MT. Nothing is committed and nothing is pushed. The worktree stands at 6f9caf6e with stage 1 and stage 2 laid. Accepted by the script, by your answer of 8:19 AM MT, Dec 2 (point 2): HEAD is 6f9caf6e1112793e6d4023deee9e6136d8287dd5; the plan's paths (game-plan/, PLAN.md, README.md, references/*.md, references/*.json, research/round5/audit-scripts/verify_quotes.py) are equal to 502a30bf.

The script is `research/round7/reports/plan_assembler/apply_stage2.sh`. The two diffs have one hash: `git diff` against HEAD with the new files added, kept as `research/round7/reports/plan_assembler/stage2.patch`, is 4650360 bytes with sha256 `13682e97546c069d60a186dac37e9282f61b10f37b8b1d0f63c2d13d0aab3975` after each of the two runs (the inputs of both have the hash `9413a281f949a4e7d0668c53b36a9db2136371596600e8359dded3d7b2db4814`). The report of the first run of stage 2 stays as `research/round7/reports/plan_assembler/REPORT-2.md`, with its records in `research/round7/reports/plan_assembler/run2/`; its patch (sha256 `208ff5e3a58fe0a0c478234a0b9c9d9c78c57e9d17457b6ec0c01d46ef58f16e`) is kept as `research/round7/reports/plan_assembler/run2/stage2.run2.patch`. The trial of the quote pass that you read stays in `research/round7/reports/plan_assembler/run3/trial1/`.

## 1. What went wrong first

Ugly first. All of it is from Dec 2, 2026, and all of it is cured in the run this report is about.

1. Run 1 stopped at step 1 (11:48 AM MT). Three rows of layout writers were over 12,000 characters and had no file: LR496 (14,944 characters), LR504 (18,922) and LR508 (12,993). A fourth, LR500 (27,716), had both forms in its writer's folder, and the script did not take them: it read only `close/row.md` of a layout writer. Your answer of 11:53 AM MT, point 1: the three writers build both forms as the Title writer did. They mailed me the paths and the md5 at 11:54 and 11:55 AM MT; the files match. The script now takes `close/row_summary.md` and `close/rulings/LR<n>.md` wherever a layout writer has both, and proves the file against `close/row.md` (section 3).
2. Two edits fill one cell: TX-175 of the text tools builder and ST-019 of the store plan writer, the note cell of `run.ctrl.lost_body` in `game-plan/GAME-PLAN-text.md`. The shared check names the overlap and lays neither. Your answer of 11:53 AM MT, point 2: both notes, TX-175's first. TX-175 is laid whole; ST-019's note stands after it in the cell. The join, a full stop and a blank, is mine (section 6, point 19).
3. Two strings were named his by the words near them and are not found in `PLAN.md`: in LR498, `made for Brandon and his to turn`, the words of P2C-179 (a); in LR508, `a foot that cuts letters is seen as a fault at once; a row that shows a little less than a third is still read as a row`, the words of P2C-193 (ab). I read both as not his; your answer of 11:53 AM MT, point 4, says the same. They are in `research/round7/reports/plan_assembler/quote_decisions.json`.
4. The worktree no longer stands at 502a30bf. By your answer of 8:19 AM MT, point 2, the script accepts a later commit where the plan's paths are equal to 502a30bf, and untracked files under `research/round7/`. What it accepted in this run stands in the first paragraph of this report. A tracked file changed outside the plan's paths, or an untracked file anywhere else, still stops it.
5. I ran the script three times past step 1 before run 1 held: twice as a preview with the word `DK_PREVIEW` (not a run; the long rows let through so that the later steps could be read; its patch went to `run3/preview.patch`), and once as run 1 again at 11:55 AM MT, with the marker of the count of edits still in the plan record's list. The count of run 1, 396, is the count of this run.
6. The edits laid, in all: 396 (the 22 lists 330, the stores 27, the plan record's second list 39). Three of the 396 were laid by hand: LR497-11 and LR506-09 over a cure of step 2, as in the first run of stage 2, and ST-019 after TX-175. The files `game-plan/STORES.md` and `game-plan/PACKS.md` are not in the count.
7. Three rows of `research/round7/lead/integrate3/NOT-HIS.tsv` were not met at their line, since LR513 was built again; they were taken by file, string and sentence: `should` (line 231, now 239), `new on` (335, now 353) and `once` (345, now 363) in `game-plan/rulings/LR513.md`. No row of the list met nothing.
8. No check names `game-plan/SOUND.md` as missing, though eleven edits of the plan record's list name it. You expected a miss; there is none to report, and the file is not in this run.

## 2. The counts

| Step of P2C-144 (p) | What | Fates |
|---|---|---|
| 1 | the two heads and the sentence in the opening note | laid 3 |
| 1 | the rows LR478 to LR517 | laid 40 |
| 2 | the taken cures Q01 to Q27 and X01 to X06 | already true 1, laid 32 |
| 2 | the seven checkers' row cures and Changed by notes | dropped 12, laid 39 |
| 2 | the cures of P2C-144 and of the sheet, on plan lines and on two rows | already true 1, laid 33 |
| 2 | the two cures of P2C-174: line 312 and the title | laid 2 |
| 2 | item 89, the barred sound word | laid 59 |
| 3 | the closing notes of the five rows writers, and P2C-144's own | laid 102, left out 1 |
| 3 | what P2C-144 changes in a writer's note | laid 5 |
| 3 | what a new row must hold or say | already true 5 |
| 4 | the layout writers' lists (20) and the text tools builder's | laid 330 |
| 4 | the plan record integrator's list | already true 39 |
| 5 | `game-plan/STORES.md`, `game-plan/PACKS.md` and the store plan writer's edits | laid 29 |
| 6 | the pointers of P2C-144 (o), and item 71 | laid 4 |
| 7 | the plan record integrator's second list, last of all the lists | laid 39 |

The quote pass stands after step 7 and has its own list (section 5).

In all 776 fates: already true 46, dropped 12, laid 717, left out 1.

Against HEAD (6f9caf6e) the worktree now has 41 files changed, 2375 insertions(+), 878 deletions(-), and 17 new files: `game-plan/PACKS.md`, `game-plan/STORES.md`, `game-plan/rulings/LR487.md`, `game-plan/rulings/LR489.md`, `game-plan/rulings/LR490.md`, `game-plan/rulings/LR491.md`, `game-plan/rulings/LR496.md`, `game-plan/rulings/LR500.md`, `game-plan/rulings/LR504.md`, `game-plan/rulings/LR508.md`, `game-plan/rulings/LR511.md`, `game-plan/rulings/LR512.md`, `game-plan/rulings/LR513.md`, `game-plan/rulings/LR514.md`, `game-plan/rulings/LR515.md`, `game-plan/rulings/LR516.md`, `references/ROUND6-ENTRIES.NOTE.md`.
Stage 1 changed 34 files; stage 2 changes 7 more: `game-plan/BALANCE-build.md`, `game-plan/SPINE.md`, `game-plan/model/check_feel_output.txt`, `game-plan/model/check_text.py`, `game-plan/model/check_text_output.txt`, `references/REFERENCE-PLAN.md`, `research/round5/audit-scripts/verify_quotes.py`.

## 3. The start and step 1

- The start. The script takes the changed files back to HEAD, removes `game-plan/rulings/`, `game-plan/STORES.md`, `game-plan/PACKS.md` and `references/ROUND6-ENTRIES.NOTE.md`, lays `research/round7/reports/plan_assembler/stage1.patch` and stops unless `git diff` has the hash of that patch, `9a3b22b0fea3d77492ad968043ae6971834a7d59e95899a04835e1d68a35b392`. It held on every run (34 files).
- The inputs. 98 files of the other helpers and the lead are copied to `research/round7/reports/plan_assembler/run3/inputs/` at the start and stage 2 reads only the copy; `research/round7/reports/plan_assembler/run3/inputs.txt` has the hash of each. A run with the word `same` after the worktree uses the copy again.
- HEAD-1: laid, `game-plan/LEAD-RULINGS.md:421`. The first head (lines 421 to 453 of the stage 1 state, 33 lines) replaced by head.md as mended (35 lines).
- HEAD-2-TABLE: laid, `game-plan/LEAD-RULINGS.md`. head2.md ends without the table's two header lines; they are added after one empty line, as the other sections have them.
- NOTE-LONG: laid, `game-plan/LEAD-RULINGS.md:3`. The opening note gains the sentence of head2.md on the long rows, letter for letter.
- The rows. 40 rows, LR478 to LR517, stand at lines 636 to 675 of `game-plan/LEAD-RULINGS.md`, each from its writer's file, each with four cells, in order, none twice. The longest line of the section is LR502 with 11,994 characters (the limit of P2C-132 is 12,000).
- The long rows. 14 rows stand whole as files in `game-plan/rulings/` (characters: LR487 79,865, LR489 131,041, LR490 31,436, LR491 264,435, LR496 15,153, LR500 27,932, LR504 19,136, LR508 13,213, LR511 606,054, LR512 44,996, LR513 87,947, LR514 12,667, LR515 40,474, LR516 34,634). For each the script proved: the file opens with its number and the row's Point, the Ruling cell and the Why cell end with the pointer, the Ruling cell is at most 1,500 characters.
- The long rows of the layout writers (P2C-132 (a) to (c); your answer of 11:53 AM MT, Dec 2, 2026, point 1): LR496, LR500, LR504, LR508. Each writer built both forms in his `close/` folder; the table takes `close/row_summary.md`, the file is `close/rulings/LR<n>.md`, and the script proved the file against `close/row.md` cell by cell, no letter changed (white space apart).
- LR514: the file 12667 characters, 33 paragraphs; the row 2211 characters, its Ruling cell 1210 (limit 1,500); the 3 points of P2C-132 and the 16 of P2C-144 proved letter for letter against the ruling files. The row and the file are made by `research/round7/reports/plan_assembler/build_lr514.py` from `research/round7/lead/integrate3/rulings_out/P2C-132.md` and `P2C-144.md`.
- `{V0-COMMIT}` stands as it is at line 628 of `game-plan/LEAD-RULINGS.md`, the head (yours to fill at the push), and in `game-plan/rulings/LR514.md` point (2)(h), where it is the ruling's own word and stays (P2C-174).

## 4. Every cure, note and edit, with its fate

The whole list, one line for each of the 776, is `research/round7/reports/plan_assembler/run3/ledger2.json` (step, id, fate, where, why, source). A line number is the line at the moment the thing was laid; a later step can move it.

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
| C19-2 | `game-plan/SCREENS-run.md:859` | laid | sheet item 19; then overtaken by the edit LR497-11, laid by hand over it (section 4.6) |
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
| C86-2 | `game-plan/SCREENS-menus.md:532` | laid | P2C-144 (k) 86; then the edit LR506-09 is laid whole over it (section 4.6) |
| C87 | `game-plan/GAME-PLAN-exact-rules.md:59` | laid | worded by the assembler (section 5) |
| C88-1 | `README.md:30` | laid | P2C-144 (m) 88; LR517 by P2C-186 (i) |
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

After the run: the barred sound word in 48 files: 0 outside code marks, 8 inside code marks; the second barred word: 8 (files: `game-plan/*.md`, `game-plan/boss-cards/*.md`, `game-plan/rulings/*.md`, `PLAN.md`, `README.md`). The 8 inside code marks are names of sound files; they stay (P2C-174).

### 4.5 The notes on older rows

- `research/round7/reports/run_rows_writer/close/notes.json`, 27 notes, laid 27: 01 LR321, 02 LR314, 03 LR240, 04 LR351, 05 LR473, 06 LR477, 07 LR354, 08 LR407, 09 LR341, 10 LR394, 11 LR403, 12 LR409, 13 LR408, 14 LR390, 15 LR465, 16 LR474, 17 LR464, 18 LR333, 19 LR458, 20 LR471, 21 LR302, 22 LR311, 23 LR432, 24 LR381, 25 LR410, 26 LR125, 27 LR241.
- `research/round7/reports/board_rows_writer/close/notes.json`, 11 notes, laid 10, left out 1: 01 LR125, 02 LR223, 03 LR232, 04 LR239, 05 LR240, 06 LR241, 07 LR243, 08 LR313, 09 LR332, 10 LR444, 11 LR472 (left out: P2C-144 (e) 66: RC-LR472-1 carries it in fuller words).
- `research/round7/reports/menu_rows_writer/close/notes.json`, 26 notes, laid 26: 01 LR142, 02 LR153, 03 LR240, 04 LR243, 05 LR246, 06 LR318, 07 LR321, 08 LR345, 09 LR346, 10 LR367, 11 LR350, 12 LR356, 13 LR379, 14 LR398, 15 LR400, 16 LR407, 17 LR414, 18 LR422, 19 LR423, 20 LR426, 21 LR435, 22 LR439, 23 LR441, 24 LR442, 25 LR451, 26 LR455.
- `research/round7/reports/marks_kit_rows_writer/close/notes.json`, 6 notes, laid 6: 01 LR238, 02 LR247, 03 LR310, 04 LR332, 05 LR468, 06 LR470.
- `research/round7/reports/part8_rows_writer/close/notes.json`, 27 notes, laid 27: 01 LR127, 02 LR128, 03 LR247, 04 LR247, 05 LR301, 06 LR304, 07 LR305, 08 LR310, 09 LR316, 10 LR321, 11 LR331, 12 LR349, 13 LR354, 14 LR360, 15 LR361, 16 LR365, 17 LR366, 18 LR394, 19 LR395, 20 LR398, 21 LR400, 22 LR401, 23 LR403, 24 LR409, 25 LR460, 26 LR468, 27 LR430.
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

- G-LR499: already true, `game-plan/LEAD-RULINGS.md line 657`. The writer's row holds the words (P2C-144 (n) 94).
- G-LR487: already true, `game-plan/rulings/LR487.md`. The writer's file holds the words (P2C-144 (e) 66).
- S-LR492: already true, `LR492`. The row names LR335 (sheet).
- S-LR504: already true, `LR504`. The row names LR442 (sheet).
- S-LR495: already true, `LR495`. The row names LR360 (sheet).

### 4.6 The edit lists

The shared check (`research/round7/lead/integrate3/check_edits.py`) ran over all 357 edits of the 22 lists at once, on the worktree as steps 1 to 3 left it. It named 3 lines of misses, among them the overlap of TX-175 and ST-019 in `game-plan/GAME-PLAN-text.md` (both laid, by your answer of 11:53 AM MT, Dec 2, 2026, point 2). The edits that passed were laid by the check itself.

| List | Edits | Fates | Ids |
|---|---|---|---|
| `research/round7/reports/hud_layout_writer/close/edits.json` | 7 | laid 7 | LR492-01 to LR492-07 |
| `research/round7/reports/level_up_layout_writer/close/edits.json` | 6 | laid 6 | LR493-01 to LR493-06 |
| `research/round7/reports/chest_layout_writer/close/edits.json` | 7 | laid 7 | LR494-01 to LR494-07 |
| `research/round7/reports/evolve_layout_writer/close/edits.json` | 10 | laid 10 | LR495-01 to LR495-10 |
| `research/round7/reports/boss_layout_writer/close/edits.json` | 11 | laid 11 | LR496-01 to LR496-11 |
| `research/round7/reports/lessons_layout_writer/close/edits.json` | 12 | laid 12 | LR497-01 to LR497-10, LR497-12, LR497-11 |
| `research/round7/reports/pause_layout_writer/close/edits.json` | 30 | laid 30 | LR498-01 to LR498-30 |
| `research/round7/reports/results_layout_writer/close/edits.json` | 12 | laid 12 | LR499-01 to LR499-12 |
| `research/round7/reports/title_layout_writer/close/edits.json` | 7 | laid 7 | LR500-01 to LR500-07 |
| `research/round7/reports/world_map_layout_writer/close/edits.json` | 4 | laid 4 | LR501-01 to LR501-04 |
| `research/round7/reports/land_view_layout_writer/close/edits.json` | 7 | laid 7 | LR502-01 to LR502-07 |
| `research/round7/reports/loadout_layout_writer/close/edits.json` | 8 | laid 8 | LR503-01 to LR503-08 |
| `research/round7/reports/stable_layout_writer/close/edits.json` | 7 | laid 7 | LR504-01 to LR504-07 |
| `research/round7/reports/upgrades_layout_writer/close/edits.json` | 1 | laid 1 | LR505-01 |
| `research/round7/reports/store_layout_writer/close/edits.json` | 9 | laid 9 | LR506-01, LR506-02, LR506-04 to LR506-08, LR506-10, LR506-09 |
| `research/round7/reports/codex_layout_writer/close/edits.json` | 3 | laid 3 | LR507-01 to LR507-03 |
| `research/round7/reports/settings_layout_writer/close/edits.json` | 3 | laid 3 | LR508-01 to LR508-03 |
| `research/round7/reports/saves_layout_writer/close/edits.json` | 1 | laid 1 | LR509-01 |
| `research/round7/reports/ending_layout_writer/close/edits.json` | 3 | laid 3 | LR510-01 to LR510-03 |
| `research/round7/reports/text_tools_builder/close/edits.json` | 182 | laid 182 | TX-001 to TX-174, TX-176 to TX-182, TX-175 |
| `research/round7/reports/store_plan_writer/edits.json`, `STORES.md` and `PACKS.md` | 29 | laid 29 | STORES.md, PACKS.md, ST-001 to ST-027 |
| `research/round7/reports/plan_record_integrator/edits.json` | 39 | already true 39 | P01 to P12, S01 to S10, G01 to G12, R01 to R05 |
| `research/round7/reports/plan_record_integrator/close/edits.json` (step 7) | 39 | laid 39 | P13 to P23, S11 to S18, G13 to G19, R06 to R09, P24 to P27, S19 to S21, G20, G21 |

The clashes and what was not plainly laid:

- LR497-11 (`research/round7/reports/lessons_layout_writer/close/edits.json`): laid, `game-plan/SCREENS-run.md:889`. Laid by hand over the cure C19-2 (sheet item 19), which had put `LR341; the mouse's part is LR490 (6)` where the edit looks for the PROPOSAL of Nov 30, 2026. The edit replaces the whole passage and its rows (LR491, LR497) own the ruling, and LR490 (6) is itself changed by LR491, so the edit stands whole and the pointer to LR490 (6) leaves this line.
- LR506-09 (`research/round7/reports/store_layout_writer/close/edits.json`): laid, `game-plan/SCREENS-menus.md:552`. Laid by hand over the cure C86-2 (P2C-144 (k) 86), which had struck `keeping the exact name case`. The edit replaces the title itself and is laid whole; the struck words stand again only inside its bracket, as what stood until Nov 30, 2026.
- TX-175 (`research/round7/reports/text_tools_builder/close/edits.json`): laid, `game-plan/GAME-PLAN-text.md:289`. Laid whole as its list has it, by the lead's answer of 11:53 AM MT, Dec 2, 2026 (point 2): both notes stand in the note cell of `run.ctrl.lost_body`, TX-175's first; the shared check had named it for its overlap with ST-019.
- PACKS.md (`research/round7/reports/store_plan_writer/PACKS.md`): laid, `game-plan/PACKS.md`. A new file, 449 lines, 79657 characters.
- ST-019 (`research/round7/reports/store_plan_writer/edits.json`): laid, `game-plan/GAME-PLAN-text.md:289`. Laid by hand after TX-175, by the lead's answer of 11:53 AM MT, Dec 2, 2026 (point 2): its note stands in the same cell after TX-175's note, a full stop and a blank between them (the join is the assembler's).
- P02 (`research/round7/reports/plan_record_integrator/edits.json`): already true, `PLAN.md`. It is one of the 614 edits of stage 1; its marker for the heading was filled by the cure CU10 of stage 1.
- `game-plan/STORES.md`: laid, a new file, 946 lines, 215137 characters, a copy of `research/round7/reports/store_plan_writer/STORES.md`.
- The plan record's 39 edits are part of stage 1; step 0 of the script proves that the new words of each stand in the stage 1 state.

- The plan record's second list is built on the assembled copy; it is checked and laid by the same shared check on the worktree as steps 1 to 6 left it, before the quote pass reads `PLAN.md`.

### 4.7 The pointers of P2C-144 (o), and item 71

- O-1: laid, `game-plan/SCREENS-run.md:1136`. After the words of LR499-10 (P2C-146 (g) by P2C-144 (o)).
- O-2: laid, `game-plan/GAME-PLAN-text.md:393`. After the words of TX-049 (P2C-146 (g) by P2C-144 (o)).
- O-3: laid, `game-plan/BALANCE.md:301`. One paragraph under the caps table (P2C-144 (o)).
- C71: laid, `game-plan/GAME-PLAN-settings.md:303`. The line of the remappable actions (line 234 at the commit of the rows) wrote `Turn Plinth Left, Turn Plinth Right`; LR504 rules that it changes with the two keys, and no edit list holds the change (P2C-144 71; LR504 (P2C-85 (e))).

### 4.8 The cures of P2C-174

- C174-312: laid, `game-plan/LEAD-RULINGS.md:312`. The marks close after `the highest quality.` and open again before `Keep working until this project is finished!`, with the word `and` between (P2C-174 (f)).
- C174-title: laid, `game-plan/LEAD-RULINGS.md:1` (P2C-174 (i)).
- The first head is laid from `research/round7/lead/integrate2/assemble/head.md` as you laid it again with the two passages (HEAD-1, section 3).

## 5. The quote pass

The rule (P2C-174 (a) and (c); P2C-176 (b), (c) and (d)): quotation marks are Brandon's alone in every plan file, and any other string given word for word stands in code marks. The pass is `research/round7/reports/plan_assembler/quote_pass.py`, one step of the script, after step 7 and before the checks.

- The files: every Markdown file of the plan (`game-plan/*.md`, `game-plan/boss-cards/*.md`, `game-plan/rulings/*.md`, `README.md`, `references/*.md`), 59 files; `PLAN.md` is read for his words and is not changed (your mail of 3:50 PM MT, Dec 1, 2026, point 1). The pass changed 14 of them.
- His words: the 256 quoted passages of `PLAN.md` as it stands after step 7, read as the check reads them, a quote on one line. The final run reads no other file for them. Your seven files of his words under `research/round7/lead/integrate3/` are read only to name a string that stands there and not in `PLAN.md`; the pass would then change no file and the script would stop (your point 5). It did not stop: no string needed them.
- Code spans: a run of backticks closed by a run of the same length; fenced blocks are not read (P2C-176 (c)). The check reads them the same way.
- 584 strings in quotation marks were read. Each is a line of `research/round7/reports/plan_assembler/run3/quote_pass.tsv` (file, line, the string whole, what was done, the 60 characters before it). The short ones that were found are in `run3/quote_short_found.tsv` with their sentences.
- The proof. The script runs the pass a second time on its own result in every run, and it changes nothing. Each turned string is read again on its line and stands as one code span. After the pass `verify_quotes.py` ends 0 on 60 files (315 quoted strings outside `PLAN.md`, 0 not found).

The counts and the lists, as `research/round7/reports/plan_assembler/run3/quote_counts.md` has them:


59 files read (every file the quote check reads but `PLAN.md`), 14 changed. 256 quoted passages of his were read.

### By kind

| What was done | Strings |
|---|---|
| code marks | 242 |
| code marks, two | 7 |
| his | 308 |
| not his (read by the assembler), code marks | 11 |
| not his (read by the assembler), code marks, two | 1 |
| not his (the lead's list), code marks | 6 |
| odd, cured by hand | 2 |
| short, found | 7 |
| all | 584 |

### By file

| File | code marks | code marks, two | his | not his (read by the assembler), code marks | not his (read by the assembler), code marks, two | not his (the lead's list), code marks | odd, cured by hand | short, found |
|---|---|---|---|---|---|---|---|---|
| `game-plan/BALANCE.md` | 0 | 0 | 14 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/BOSS-CARD-FORMAT.md` | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/ENEMIES-behaviours.md` | 0 | 0 | 14 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/ENEMIES-bosses.md` | 0 | 0 | 9 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/ENEMIES-elites.md` | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/ENEMIES-lords.md` | 0 | 0 | 7 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/ENEMIES-rosters.md` | 0 | 0 | 7 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/GAME-PLAN-exact-rules.md` | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/GAME-PLAN-systems.md` | 0 | 0 | 23 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/GAME-PLAN-text.md` | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/LEAD-RULINGS.md` | 69 | 1 | 49 | 2 | 0 | 2 | 2 | 1 |
| `game-plan/PACKS.md` | 0 | 0 | 13 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/README.md` | 0 | 0 | 8 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/SCREENS-menus.md` | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 1 |
| `game-plan/SCREENS-run.md` | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/SPINE.md` | 0 | 0 | 9 | 0 | 0 | 0 | 0 | 1 |
| `game-plan/STORES.md` | 0 | 0 | 13 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/boss-cards/LA7-gloaming-glade.md` | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/boss-cards/LA8-dawnreach-terrace.md` | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR487.md` | 44 | 0 | 2 | 2 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR489.md` | 10 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR490.md` | 12 | 2 | 0 | 1 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR491.md` | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR496.md` | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR500.md` | 11 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR504.md` | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR508.md` | 4 | 1 | 2 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR511.md` | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR512.md` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR513.md` | 69 | 2 | 17 | 6 | 1 | 3 | 0 | 0 |
| `game-plan/rulings/LR515.md` | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `game-plan/rulings/LR516.md` | 0 | 0 | 7 | 0 | 0 | 0 | 0 | 0 |
| `references/REFERENCE-PLAN.md` | 2 | 0 | 9 | 0 | 0 | 0 | 0 | 0 |
| `references/SHEETS-PLAN.md` | 2 | 0 | 81 | 0 | 0 | 1 | 0 | 4 |

### Named his, not found: 0


### Odd: 2

| File | Line | Row | Writer | What was done | The string |
|---|---|---|---|---|---|
| `game-plan/LEAD-RULINGS.md` | 653 | LR495 | evolve_layout_writer | odd, cured by hand: becomes `their animation can be skipped by pressing ESC, right mouse button, or "B"/cancel on a gamepad` (a page's words that hold quotation marks of their own, written with a backslash before each; in code marks the page's own marks stand as they are and are not read) | "their animation can be skipped by pressing ESC, right mouse button, or \"B\"/cancel on a gamepad" |
| `game-plan/LEAD-RULINGS.md` | 653 | LR495 | evolve_layout_writer | odd, cured by hand: becomes `The "done" button now rotates in instead of appearing.` (a page's words that hold quotation marks of their own, written with a backslash before each; in code marks the page's own marks stand as they are and are not read) | "The \"done\" button now rotates in instead of appearing." |

### Not his (read by the assembler): 12

| File | Line | Row | Writer | What was done | The string |
|---|---|---|---|---|---|
| `game-plan/LEAD-RULINGS.md` | 656 | LR498 | pause_layout_writer | not his (read by the assembler), code marks | It goes on the list of decisions shown to him. |
| `game-plan/LEAD-RULINGS.md` | 656 | LR498 | pause_layout_writer | not his (read by the assembler), code marks | made for Brandon and his to turn |
| `game-plan/rulings/LR487.md` | 347 | LR487 | board_rows_writer | not his (read by the assembler), code marks | beside its painted reference at phone size a composed screen does not read poorer; if it does, the parts are painted again, not the screen |
| `game-plan/rulings/LR487.md` | 419 | LR487 | board_rows_writer | not his (read by the assembler), code marks | No painted pill has round ends |
| `game-plan/rulings/LR490.md` | 81 | LR490 | run_rows_writer | not his (read by the assembler), code marks | when one is attached |
| `game-plan/rulings/LR513.md` | 133 | LR513 | run_rows_writer | not his (read by the assembler), code marks | The first store release adds the optional ad |
| `game-plan/rulings/LR513.md` | 141 | LR513 | run_rows_writer | not his (read by the assembler), code marks | The first store release adds the optional ad |
| `game-plan/rulings/LR513.md` | 239 | LR513 | run_rows_writer | not his (read by the assembler), code marks | Which direction is the game's primary one is not ruled |
| `game-plan/rulings/LR513.md` | 259 | LR513 | run_rows_writer | not his (read by the assembler), code marks | For the pack brainstorm |
| `game-plan/rulings/LR513.md` | 261 | LR513 | run_rows_writer | not his (read by the assembler), code marks, two | Showcase wording; not shown in the store build ('game-plan/STORES.md' section 16). |
| `game-plan/rulings/LR513.md` | 333 | LR513 | run_rows_writer | not his (read by the assembler), code marks | Whether the store release belongs to this project or to a later one is open. |
| `game-plan/rulings/LR513.md` | 365 | LR513 | run_rows_writer | not his (read by the assembler), code marks | Survivor.io shows ad and paid choices together |

### Not his (the lead's list): 6

| File | Line | Row | Writer | What was done | The string |
|---|---|---|---|---|---|
| `game-plan/LEAD-RULINGS.md` | 28 | LR2 | not known from the inputs | not his (the lead's list), code marks | The |
| `game-plan/LEAD-RULINGS.md` | 28 | LR2 | not known from the inputs | not his (the lead's list), code marks | The |
| `game-plan/rulings/LR513.md` | 239 | LR513 | run_rows_writer | not his (the lead's list), code marks | should |
| `game-plan/rulings/LR513.md` | 353 | LR513 | run_rows_writer | not his (the lead's list), code marks | new on |
| `game-plan/rulings/LR513.md` | 363 | LR513 | run_rows_writer | not his (the lead's list), code marks | once |
| `references/SHEETS-PLAN.md` | 516 |  | as on main (502a30bf) | not his (the lead's list), code marks | New |

### Short, found, left as his: 7

| File | Line | The string | The sentence it stands in |
|---|---|---|---|
| `game-plan/LEAD-RULINGS.md` | 325 | the weapons | STATED: Brandon, Nov 27, 2026: reference photos before approval for 'the weapons', hence (7). |
| `game-plan/SCREENS-menus.md` | 48 | Dusk Knight | STATED: Brandon picked 'Dusk Knight' about 4:05 to 4:08 PM MT, Nov 28, 2026 (PLAN.md, Name). |
| `game-plan/SPINE.md` | 168 | look great | Effects FX4 to FX7 and mutation pictures MU5 to MU10 'look great' to him. |
| `references/SHEETS-PLAN.md` | 313 | MO1 | 'MO1' with no number is read as `MO1-1`; to be confirmed |
| `references/SHEETS-PLAN.md` | 425 | some | He said 'some'. |
| `references/SHEETS-PLAN.md` | 452 | animated arrow | Way A: arrowheads that travel along the lane in the direction of the attack (his 'animated arrow'). |
| `references/SHEETS-PLAN.md` | 591 | UI17-1, m014-2 | 'UI17-1, m014-2' [m014-2 = `MO14-2`] |

### Rows of the lead's list taken by file and string, the line having moved: 3

- `game-plan/rulings/LR513.md`: the list says line 231, the string stands at line 239: should
- `game-plan/rulings/LR513.md`: the list says line 335, the string stands at line 353: new on
- `game-plan/rulings/LR513.md`: the list says line 345, the string stands at line 363: once


### The cure of the quote check, whole

`research/round5/audit-scripts/verify_quotes.py`, as `research/round7/reports/plan_assembler/verify_quotes.diff` (the two sentences of the head are yours, the code is mine):

```diff
diff --git a/research/round5/audit-scripts/verify_quotes.py b/research/round5/audit-scripts/verify_quotes.py
index d4ecd099..8e457553 100644
--- a/research/round5/audit-scripts/verify_quotes.py
+++ b/research/round5/audit-scripts/verify_quotes.py
@@ -2,8 +2,10 @@
 """List every string in quotation marks that is not Brandon's.
 
 In this repo quotation marks are kept for Brandon's own words, and PLAN.md holds
-his words whole. A quoted string passes when it is found inside a quoted passage
-of PLAN.md. Anything else is listed.
+his words whole. Any other string given word for word stands in code marks.
+Quotation marks inside code marks are code and are not read. A quoted string
+passes when it is found inside a quoted passage of PLAN.md. Anything else is
+listed.
 
 Usage, from anywhere in the repo:
     python3 research/round5/audit-scripts/verify_quotes.py <files>
@@ -21,11 +23,53 @@ def norm(t):
     return re.sub(r'\s+', ' ', t)
 
 
+def uncode(line):
+    """The line without the quotation marks that stand inside its code spans."""
+    n, mask, i = len(line), [False] * len(line), 0
+    while i < n:
+        if line[i] == '\\' and i + 1 < n:
+            i += 2
+            continue
+        if line[i] != '`':
+            i += 1
+            continue
+        j = i
+        while j < n and line[j] == '`':
+            j += 1
+        k, p, close = j - i, j, -1
+        while p < n:
+            if line[p] != '`':
+                p += 1
+                continue
+            q = p
+            while q < n and line[q] == '`':
+                q += 1
+            if q - p == k:
+                close = p
+                break
+            p = q
+        if close < 0:
+            i = j
+            continue
+        for x in range(i, close + k):
+            mask[x] = True
+        i = close + k
+    return ''.join(c for x, c in enumerate(line) if not (mask[x] and c in '"\u201c\u201d'))
+
+
 def quoted(t):
-    """Quoted passages of a text, line by line (a quote never runs over a line)."""
-    out = []
+    """Quoted passages of a text, line by line (a quote never runs over a line).
+
+    Quotation marks inside a code span or a fenced block are not read.
+    """
+    out, fence = [], False
     for line in t.split('\n'):
-        out += re.findall(r'"([^"]+)"', norm(line))
+        if line.lstrip().startswith(('```', '~~~')):
+            fence = not fence
+            continue
+        if fence:
+            continue
+        out += re.findall(r'"([^"]+)"', norm(uncode(line)))
     return [q.strip() for q in out if q.strip()]
 
 
```

## 6. Worded by the assembler

Everything below is laid. Where a ruling gave the words they are used letter for letter and are not listed here.

1. LR514, the row and the file (`game-plan/rulings/LR514.md`). The points (a) to (c) of P2C-132 and (a) to (p) of P2C-144 are the rulings' own letters. Mine are these.
   - The Point cell and the file's first line: Long rows of `game-plan/LEAD-RULINGS.md` are written whole as files (P2C-132); the assembler's sheet, all 94 items: what is taken, the lead's own answers, the two heads, and stage 2 (P2C-144) (with LR499 changes LR371 in where the things won strip stands on the two-column shapes; gives LR487 a note on point 30; gives notes to LR29, LR341, LR353, LR371, LR403 and LR410)
   - The file's second paragraph: This is row LR514 of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded.
   - The paragraph that opens the Ruling in the file: The row keeps the two rulings' own letters, P2C-132 (a) to (c) and P2C-144 (a) to (p), so that a reader with the list of corrections in hand finds the place. In these points `reports/` stands for `research/round7/reports/`, `integrate3/` for `research/round7/lead/integrate3/`, and `me` and `mine` are Project Planner's.
   - The two headings: `(1) P2C-132. Long rows of `game-plan/LEAD-RULINGS.md` are written whole as files.` and `(2) P2C-144. The assembler's sheet, all 94 items: what is taken, the lead's own answers, the two heads, and stage 2. The item numbers are the sheet's.`
   - The Ruling cell of the row, a summary: A summary; it rules nothing by itself. (1) P2C-132: (a) a row whose line is over 12,000 characters is written whole as `game-plan/rulings/LR<n>.md`, nothing reworded; (b) the table keeps a summary of at most 1,500 characters that ends with the pointer, and where the two differ the file governs; (c) the writers build both forms from one source and the assembler places them. (2) P2C-144, on the 94 items of the assembler's sheet: (a) items 1 to 57 are taken as the clerk recommends, with the lead's words on 2, 20, 49, 50, 51, 52 and 57; (b) one applier and one form for the notes, and the closing note wins; (c) which row a note names; (d) the helper lines today; (e) the war chest and the overflow, the scroll of ready changes, the glow and the ring on a locked tile; (f) LR403 (a) is still Brandon's to give; (g) a note on LR353; (h) the two heads; (i) the place LR409 names and the bare names of LR468; (j) one pass by the seven checkers; (k) the cures on plan lines; (l) the sheets plan's section 12 and the records of Round 6; (m) the plan record; (n) where the things won strip stands; (o) the pointers from the stores and the window rule; (p) the order of stage 2. Whole in game-plan/rulings/LR514.md.
   - The Why cell of the row: STATED by Project Planner on Dec 1, 2026, in P2C-132 (10:55 AM MT) and P2C-144 (12:48 PM MT; both in `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md`), the first on what the five rows writers asked, the second on the 94 items of `research/round7/reports/assembler_asks_clerk/SHEET.md`. The reasons and the line on Vampire Survivors and Survivor.io are in the file. PROPOSAL of Project Planner. (Then your note of P2C-186 (i), then the pointer.)
   - The note of P2C-186 (i) is yours letter for letter, and the file ends with it. Its place in the row is mine: the end of the Why cell, after `PROPOSAL of Project Planner.` and before the pointer, as in the file.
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
18. C71, `game-plan/GAME-PLAN-settings.md` (`game-plan/GAME-PLAN-settings.md:303`): the names are LR504's; that I laid them is mine, and P2C-174 keeps it.
19. The edits laid by hand (section 4.6). LR497-11 and LR506-09: no word of mine; the edits' own words stand, and P2C-174 accepts both. ST-019 after TX-175 (your answer of 11:53 AM MT, Dec 2, 2026, point 2: both notes, TX-175's first): the two notes are the writers'; mine is the join, a full stop and a blank between them. The note cell of `run.ctrl.lost_body` in `game-plan/GAME-PLAN-text.md` now reads: `A no-break space (U+00A0) stands between carry and on, so the verb and its word stay on one line (LR512 P2C-194 (e); the lead's mail of 1:52 AM MT, Dec 2, 2026, point 4): copy this row, do not retype it. Showcase wording. The wording for touch and for an app is kept in `STORES.md` section 16 (LR513 S6)`.
20. The cure of `research/round5/audit-scripts/verify_quotes.py` (section 5 has the diff whole). The two new sentences of its head are yours (`research/round7/lead/integrate3/ASSEMBLER-TASK-3.md` section 1 (b)). Mine: the function `uncode`, the skip of fenced blocks in `quoted`, and the two lines of comment on them.
21. The two cures by hand on LR495 (section 5, Odd). Each string is a page's own sentence with quotation marks of its own, written with a backslash before each. I put each whole in code marks and took the backslashes away, so the page's marks stand as the page has them: `"their animation can be skipped by pressing ESC, right mouse button, or \"B\"/cancel on a gamepad"` becomes the same words in code marks with plain marks around B, and `"The \"done\" button now rotates in instead of appearing."` likewise around done. They are laid only where the row still holds the old form exactly once.
22. The strings named his by the words near them and read by me as not his (section 5 lists each with its row; `research/round7/reports/plan_assembler/quote_decisions.json` has my reason for each). The reading is mine; the turning is the rule's.
23. In the quote pass, where your task or a ruling left the how to me:
   - The words that name him: your nine, and the seven of them that can open a sentence with a capital letter (`His words`, `His message`, `His answer`, `His sentence`, `He said`, `He says`, `He wrote`). The capital forms changed nothing in the trial.
   - A space just inside the quotation marks is moved outside the code marks, not struck.
   - A turned string is read again on its line; if it would not stand as one code span, the whole line is left and listed as `odd`.
   - A row of `research/round7/lead/integrate3/NOT-HIS.tsv` is taken at its line by string and sentence, else by file, string and sentence; a row that meets nothing is listed.
   - A line with an empty pair of quotation marks, or with a backslash before a quotation mark, is `odd` like a line with an odd number of marks.
   - The pass and the check also read any Markdown file outside the plan's folders that the assembly changed. There is none in this run.

Not mine, though my working list said so until this run: the sentence in RC-LR360-1, `One or two ready changes never scroll; three or more keep the scroll of this ruling.`, is the sheet's (item 65, its carry-out).

## 7. For the lead

Nothing was refused and nothing waits on a decision. What is left for you:

1. The commits and the push; the token `{V0-COMMIT}` at the push.
2. `game-plan/SOUND.md` is not in this tree; eleven edits of the plan record's list name it (your mail of 11:47 AM MT, Dec 2, point 3).
3. Seven strings were left in quotation marks as his because they are short and stand inside a passage of his in `PLAN.md` (section 5 lists them). None is on your list of strings that are not his. If one of them is not his, name it and the pass turns it.
4. The four strings that the trial named his and did not find do not stand in that form any more (the head and the three rows were built again). Nothing is named his and not found in this run.

## 8. The checks, against stage 1

| Check | Stage 1 | Now |
|---|---|---|
| `game-plan/model/check_text.py` | exit 1, one refusal (`menu.codex.tab_bestiary`) | exit 0. Its stored output `game-plan/model/check_text_output.txt` is written again by the run (sheet item 52) |
| `game-plan/model/check_feel.py` | exit 0 | exit 0; its output is stored again as `game-plan/model/check_feel_output.txt` (sheet item 52) |
| `check_settings.py`, `check_build.py`, `check_catalogue.py`, `check_weapons.py` | exit 0, each | exit 0, 0, 0, 0 |
| `research/round5/audit-scripts/style_check.py` | exit 1: four lines of `game-plan/LEAD-RULINGS.md` (exclamation marks in LR338, LR344, LR350, LR358) | exit 0 on 52 Markdown files, the changed ones and the new ones |
| `research/round5/audit-scripts/verify_quotes.py`, with its cure (section 5) | exit 1: `game-plan/LEAD-RULINGS.md` 29 not found, `references/SHEETS-PLAN.md` 2 | exit 0 on 60 Markdown files, every Markdown file of the plan: 315 quoted strings outside `PLAN.md`, 0 not found; it reads `PLAN.md` alone for his words |
| The quote pass run a second time | | it changes nothing |
| The shared check of the edit lists | 272 edits, no clash (before stage 2) | 357 edits; what it named is in section 4.6 |
| The barred words (sheet item 89) | | the barred sound word in 48 files: 0 outside code marks, 8 inside code marks; the second barred word: 8 |

The outputs of the checks are in `research/round7/reports/plan_assembler/run3/` (`check_text.txt`, `check_settings.txt`, `check_feel.txt`, `check_build.txt`, `check_catalogue.txt`, `check_weapons.txt`, `style.txt`, `quotes.txt`, `count89.txt`). I did not tick `integrate2/ASSEMBLY-CHECKS.md` again: its lines are on the rulings LR333 to LR477 and stage 1 ticked them.

## 9. The files of this stage, and how to run it again

All under `research/round7/reports/plan_assembler/`:

- `apply_stage2.sh`: the whole of stage 2. `bash apply_stage2.sh <worktree>` takes a new copy of the inputs; `bash apply_stage2.sh <worktree> same` uses the copy of the run before. It uses of git only `git checkout -- <paths>`, `git apply`, `git diff`, `git status`, `git ls-files` and `git rev-parse`; it removes only the three things stage 2 adds; it never touches `references/kit/`. It stops unless the store plan is the copy the store plan's checker names.
- `stage2.py` (the steps 0 to 7), `make_cures2.py` (finds the cures of P2C-144 and of the sheet on the stage 1 state; writes `cures2.json`), `build_lr514.py` (writes `lr514/LR514.md` and `lr514/row.md`).
- `quote_pass.py` (the quote pass), `quote_decisions.json` (the strings I read as not his, with reasons), `quote_hand.json` (the two cures by hand), `quote_report.py` (the counts), `verify_quotes.diff` (the cure of the check).
- `stage2.patch`: stage 1 and stage 2 together against the HEAD of the worktree, the new files in it. The plan's paths there are equal to 502a30bf (the script proves it before it starts). `stage1.patch` is as it was. The patch of the first run of stage 2 is kept as `run2/stage2.run2.patch`.
- `run3/`: `ledger2.json` (every fate), `inputs/` and `inputs.txt` (the copy of the inputs and its hashes), `hashes.txt` (one line a run), `run_first.txt` and `last_run.txt` (what the script printed), `quote_pass.tsv`, `quote_short_found.tsv`, `quote_counts.md`, the outputs of the checks. `run3/trial1/` keeps the trial you read.
- `make_report3.py`, with the `report3_*.md` files: this report. `REPORT-2.md` and `run2/` are the record of the first run of stage 2.

To lay it on the newest main: `git apply` of `stage2.patch` on a commit where the plan's paths are equal to 502a30bf, or the script on a worktree at such a commit. Nothing is committed and nothing is pushed by me.
