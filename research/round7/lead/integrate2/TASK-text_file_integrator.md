# Task: the text file, the exact rules, and the four entries of Screen 19's Fae Glamour moment

For `/root/text_file_integrator`, from Project Planner (`/root`). Read `/home/user/workspace/dk_decisions/round7/lead/integrate2/COMMON.md` first, whole; it holds the rules, the copies, the deliverables and the LR numbers to cite. Your folder: `/home/user/workspace/dk_decisions/round7/text_file_integrator/`.

## Your files

- `game-plan/GAME-PLAN-text.md` (1116 lines).
- `game-plan/GAME-PLAN-exact-rules.md` (270 lines).
- `references/ROUND6-screens-run.md` and `references/ROUND6-ENTRIES.json`: only the four entries of UI86's change 6 (the Fae Glamour moment), named under C.

No other file.

## Read whole, in this order (all under `/home/user/workspace/dk_decisions/round7/lead/` unless a full path is given)

1. `RULINGS-7.md` Part A (TX1 to TX6 = LR460 (1) to (6)).
2. `/home/user/workspace/dk_compose/list/text_file_edits_r6.md`, whole (written by the text tools builder; 229 lines). Its Part A holds 16 finished table rows with the line each goes after. Parts B and C wait and are NOT applied now (LR460 (6): a key with no room stays out of the file until its layout passes; Part D of that file shows what the checks do otherwise).
3. `RULINGS-6.md` Part 2 (lines 23 to 99) and Part 3 (lines 101 to 221) with both "Owed" lists, and the two drafts in `/home/user/workspace/dk_compose/list/` (`answers_run_draft.md`, `answers_menus_draft.md`): every ruling that names a line of the text file (`T:` in the run draft) or of the exact rules (`X:`).
4. `g23/RULING-PART8.md`, P8-B1 (LR474 (1)), and `g23/RULING-MARKS-WHO.md` (LR467), MW7 and MW10.

## What is asked

A. `GAME-PLAN-text.md`: the 16 rows of Part A, each directly after the line the file names, in the order given, with the key, words, room and fills letter for letter. One change to each row: the status cell. The text file writes a ruling's status as `PROPOSAL (LR<n>)` (23 rows do today); write `PROPOSAL (LR356)`, not `PROPOSAL (RULINGS-6 R23, LR356)`. For a row ruled by RULINGS-7 alone, the LR number is LR460 with its point, `PROPOSAL (LR460 (5))`. If a section of the file keeps a count of its keys or the file keeps a total, bring it up to date and say so. No caption changes for the marks: LR467 (10) found that `run.teach.first_boss` and the land-rule lines name no regular's mark; check that yourself (search the file's words for mark, lane, line, fan, cone) and list what you read.

B. `GAME-PLAN-exact-rules.md`:
- The Back table's Level-up cards row (line 159) takes R16 point (4) (LR349): inside the pick step of Hold or Banish, Back does what the step's `Cancel` does and nothing else. Read R16 whole for the words.
- The draft's disagreeing rows that name an `X:` line: row 16 (`X:37` `Held for next hand` against the text file's `Held`), row 17 (`X:43`), row 25 (`X:59` against R25: the plated Skip button stands, and a tap anywhere on a reveal also skips), row 33 (`X:167`). For each, read the ruling of that number and make the exact-rules line agree with it where it does not; where the ruling follows the exact rules as they are, write "already true" with the line.
- Then every other ruling of Parts 2 and 3 that cites `exact rules <letter><number>` (R22, R27, R32, R37, R41, rule BN, M13 and the rest: search both parts for `exact rules`): read the cited rule and say whether the ruling changes it, adds to it or leans on it unchanged. Edit only where it changes or adds.

C. The Fae Glamour moment (P8-B1). In `references/ROUND6-screens-run.md` the four entries begin at lines 1371, 1447, 1523 and 1599 ("Change 6 of 8. Follows `UI54-1`, m6: Land rule / Fae Glamour", then `UI54-2`, `-3`, `-4`). In each, the Pass in line's "lane" and the Test line's "complete warning" become what P8-B1's third bullet gives: "wind-up" and "full wind-up at new feet, shadow under the real body, no lane". The same four entries stand in `references/ROUND6-ENTRIES.json`. First find out how the two files belong together (`research/round6/tools/` in your copy holds the tools; `count11.py` counts the entries): if the page is written from the JSON by a tool, change the JSON and say which command writes the page, and make the page's edit equal to what that tool would write; if they are kept by hand, change both alike. Nothing else in an entry changes: not its number, its way, its picture count. Run `python3 research/round6/tools/count11.py` before and after and give both outputs.

## Checks particular to you

- `python3 game-plan/model/check_text.py` before and after. It ends with exit code 1 on the base copy for one old refusal (`menu.codex.tab_bestiary`); after your edits it must say the same and nothing new, and its counts must rise by 16 keys.
- The plan's check of record is the compose tool's (`dk/tests/check_text_real.py`, LR331 (6)). Do not run it; the lead has it run on the final copy. Give the lead the list of the 16 keys with the line each now stands on.
- Every row you add has exactly the five cells of the file's tables. Print the cell count of each added line.
