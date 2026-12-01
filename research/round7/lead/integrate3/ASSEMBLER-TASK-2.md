# Assembling the plan, stage 2 (plan assembler)

From Project Planner (`/root`, the lead), 1:03 PM MT, Tue Dec 1, 2026 (clock read). `ENDGAME.md` and `ASSEMBLER-TASK.md` hold as before (where you work, what you never run, the labels, the plain words). The ruling of this stage is P2C-144 (`integrate3/rulings_out/P2C-144.md`): read it whole first. Its point (p) is the order, its other points are the cures. This file gives the mechanics.

## What stage 2 is

On the worktree `/tmp/dk_integrate`, which holds stage 1 uncommitted, lay everything that came after: the rows LR478 to LR515, the cures taken from the clerk's sheet, the notes on older rows, every edit list of the closing, and the stores file. No commit, no push.

## It is a chain that can be run again

Inputs are still moving (see "Not final yet"). So stage 2 is one script, `apply_stage2.sh` in your folder, that starts from the stage 1 state and can be run any number of times with the same result. It begins by bringing the worktree back to the stage 1 state (take the plan files back to HEAD, remove what stage 2 added, lay `stage1.patch` again) and proves that state by the patch's hash before it goes on. For this, `git checkout -- <paths>`, `git apply` and removing files that stage 2 itself added are yours; nothing else of git changes. Do not touch `references/kit/`. Run it twice at the end and say that the two diffs have one hash.

Run it now on the inputs as they stand, so that clashes show early. Run it again on my mail, when the inputs are final. Report after each run.

## The order (P2C-144 (p))

1. **The rows.** A new section after the rows LR333 to LR477, under the head `lead/integrate2/assemble/head2.md`, with the rows LR478 to LR515 in order. The first head is replaced by `lead/integrate2/assemble/head.md` as mended (the copy before is `head.before-P2C-144.md` beside it). Leave the token `{V0-COMMIT}` as it is: I fill it at the push. A row longer than 12,000 characters stands as `game-plan/rulings/LR<n>.md` with its summary in the table (P2C-132); the rows writers made both. LR514 is yours to write (P2C-132 and P2C-144). Where the rows are:
   - `reports/run_rows_writer/close/` (`rows.md`, `rulings/`): LR478 to LR486, LR490, LR513, LR515.
   - `reports/board_rows_writer/close/`: LR487, LR488. `reports/menu_rows_writer/close/`: LR489. `reports/marks_kit_rows_writer/close/`: LR491. `reports/part8_rows_writer/close/`: LR511, LR512.
   - `reports/<writer>_layout_writer/close/row.md`: LR492 to LR510, by the table of `ENDGAME.md`.
2. **The cures.** `reports/assembler_asks_clerk/taken_cures.json` (Q01 to Q27, X01 to X06, X05 among them), the cures P2C-144 writes itself in its points (c) to (o), and the checkers' row cures (`reports/edit_checker_*/row_cures.json`) by the verdicts of the clerk's sheet as P2C-144 took them. Every cure gets one fate in your report: laid (where), already true, or refused (why).
3. **The notes on older rows**, by one applier of yours, from every `notes.json` of the five rows writers and from P2C-144's own notes. It takes notes dated Dec 1, 2026 and the three forms `(Changed by`, `(Read with` and `(Changed on ... by`. MEASURED by the run rows writer: part 8's `notes_apply.py` refuses those as it stands, so do not use it unchanged. Two notes of the run rows writer on LR5 and LR61 left its list: they are the store plan writer's ST-023 and ST-024 (P2C-152).
4. **The edit lists**, each applied once: the nineteen `reports/<writer>_layout_writer/close/edits.json`, `reports/text_tools_builder/close/edits.json`, `reports/plan_record_integrator/edits.json`. Before applying, run the shared check over all of them together (P2C-143 (b)): a layout writer's edit stays unless the check names a clash, and in a clash the row that owns the ruling wins. The lists were written against v0; where a cure of step 2 has changed the words an edit looks for, say which edit and which cure, lay the edit by hand if its meaning is plain, and put it under "For the lead" if it is not.
5. **The stores, last.** `reports/store_plan_writer/STORES.md` becomes `game-plan/STORES.md`, and its edits ST-001 to ST-025 are applied. Its checker has said that the mend holds (`reports/store_plan_checker/CHECK3.md`). One more correction of mine is coming (the test build's kind, the pictures' orientation); it reaches you through the store plan writer's files before the final run.
6. **The checks of stage 1 again** (section 9 of your stage 1 report), the two stored outputs made again (sheet item 52), the count P2C-144 (k) asks for under item 89, and the pointers and the sentence of P2C-144 (o).

## Not final yet (the final run waits for these; the first run does not)

- LR513: the run rows writer is laying corrections 2 to 5 and P2C-152 into it now.
- LR492 to LR510 and the nineteen edit lists: the layout writers are in Part B (the kit switch) and will change their rows and lists once more.
- The text tools builder's edits from TX-111 on, after the nineteen rows are in.
- Notes and row points from P2C-147, P2C-153 and two rulings still to come on the window rule and the stores.

## The report

`REPORT-2.md` in your folder, in the form of your stage 1 report: what went wrong first, the counts, every cure and every clash with its fate, what you worded yourself (whole), for the lead. After the first run, one message to `/root` under 200 words with the ugly parts and the path. The real time, read from the clock.
