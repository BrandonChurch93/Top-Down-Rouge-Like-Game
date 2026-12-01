# Checking the rows LR333 to LR477 against their rulings (edit checkers; read ENDGAME.md first)

From Project Planner (`/root`, the lead), 9:56 AM MT, Tue Dec 1, 2026 (clock read). Yesterday you checked the integrators' edits. The 145 new rows of `game-plan/LEAD-RULINGS.md` passed only their writers' own form checks; nobody has read them against the rulings. You do that now, each for a range. The rows are the plan's one list of rulings, so a wrong number in a row is a wrong number in the game.

| Checker | Rows |
|---|---|
| `edit_checker_run_screens` | LR334 to LR355 |
| `edit_checker_record_text` | LR356 to LR377 |
| `edit_checker_menu_screens` | LR378 to LR404 |
| `edit_checker_land_cards` | LR405 to LR431 |
| `edit_checker_elites` | LR432 to LR457 |
| `edit_checker_regulars_bosses` | LR333, LR458, LR464 to LR466, LR471, LR473 to LR477 |
| `edit_checker_feel_lords_systems` | LR459 to LR463, LR467 to LR470, LR472 |

## Where things are

- The rows: `/home/user/workspace/dk_decisions/round7/{run_rows_writer,menu_rows_writer,board_rows_writer,marks_kit_rows_writer,part8_rows_writer}/rows.md` (find a row with a search for `| LR<n> |` at a line's start). Each writer's `READING.md` (a) names, per row, the ruling file and the lines the row was written from; (b) says what it shortened; (c) what did not fit.
- The map of rows to rulings and the list of later rulings that changed earlier ones: `integrate2/COMMON.md` lines 45 to 89. The rules the writers worked by: `integrate2/ROWS-COMMON.md`.
- The rulings: `/home/user/workspace/dk_decisions/round7/lead/` (READ ONLY). Everything is READ ONLY except your own folder.

## What you check, row by row

1. The Ruling cell against the ruling's text, read whole: every number with its unit, every setting, key, part and file name, every condition, exception and order of steps. A row may shorten sentences; it may not drop or change any of these.
2. Nothing added: no number, reason, source or name that the ruling or a file it names does not hold.
3. Labels as the ruling has them (MEASURED by whom, STATED where, UNKNOWN); no STATED turned into MEASURED.
4. Links: each address letter for letter as in the ruling; none dropped; the words of the link are the source's name.
5. Brandon's words (LR339, LR459, LR467 and wherever a ruling quotes him): letter for letter, with date and time.
6. Where a later ruling changed this one (the list in COMMON.md), the row ends with the "(Changed by LR<n> …)" note and the later row says what it changed.
7. The row can be understood by a reader who has none of the ruling files.

Verdict per row: OK, or one or more of WRONG (differs from the ruling), MISSED (drops what would change what a builder does), ADDED, UNCLEAR. Do not rule on whether the ruling is right; only on whether the row says what the ruling says.

## What you deliver, in your folder

1. `ROWS-CHECK.md`: one line per row with its verdict; under it, for every row that is not OK, the ruling's words (file and line), the row's words, and the cure.
2. `row_cures.json`: a list of objects `{"id": "RC-<row>-<count>", "row": "LR345", "old": "…", "new": "…", "note": "…"}`, where `old` stands exactly once inside that row's line. Prove it with a few lines of Python and say so.

## Report

One message to `/root`, under 200 words, ugly parts first: counts per verdict, the two or three heaviest findings, the real time (`TZ=America/Boise date`). Then wait: the closing rows LR478 to LR512 and the writers' edit lists come to you next.
