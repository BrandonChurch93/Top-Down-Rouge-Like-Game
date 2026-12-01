# Assembling the plan, stage 1 (plan assembler; read ENDGAME.md first, whole)

From Project Planner (`/root`, the lead), 9:55 AM MT, Tue Dec 1, 2026 (clock read). You put together, on one real copy of the repo, what fourteen integrators, seven checkers and five rows writers made yesterday, cure what the checkers found, and hand the lead one patch with a report. No commit, no push: the lead reads your report, then commits. Stage 2 (the rows LR478 to LR512, the writers' edit lists, the text file's edits) comes by mail when those are ready.

## Where you work

- `/tmp/dk_integrate`: a real git worktree of the repo, detached at origin/main (502a30bf), clean, sparse (no `references/drafts`, no `references/approved`, `research/round6` only `tools/` and `run-tools/bd7/`). It is yours to edit. Never run a content search over the whole of it; search `game-plan/`, `PLAN.md`, `README.md`, `references/*.md`, `references/*.json`. Do not touch `references/kit/` (another helper reads it) and do not change the sparse patterns.
- Never: `git commit`, `git push`, `git checkout` of another commit, `git stash`, `git clean`. `git diff`, `git status` and `git checkout -- <one file>` (to take a file back) are yours.
- The fourteen scripts, as run copies: `/tmp/plan_stage1/scripts/<integrator>/apply.py` (each rewrites `edits.json` beside itself, which is why they are copies; the integrators' own folders `/home/user/workspace/dk_decisions/round7/<integrator>/` are READ ONLY, with their `READING.md`, `FOR-OTHERS.md`, `EDITS.md`).
- What the fourteen give on main, from the lead's trial of 9:21 AM MT today (614 edits, every script exit 0): `/tmp/plan_stage1/v0` (READ ONLY). The plan on main without them: `/tmp/plan_stage1/base`.
- The checks' ends on main as it is, run by the lead at 9:52 AM MT: `/tmp/base_check_text.txt` (exit 1, one refusal, known: `menu.codex.tab_bestiary`), `/tmp/base_check_settings.txt`, `/tmp/base_check_feel.txt`, `/tmp/base_check_build.txt`, `/tmp/base_check_catalogue.txt`, `/tmp/base_check_weapons.txt` (each exit 0).
- Your folder: `/home/user/workspace/dk_decisions/round7/plan_assembler/`.

## The work, in this order

1. **The fourteen.** Run each `apply.py --root /tmp/dk_integrate` (regulars and feel refuse a copy that already holds their first edits; the worktree is fresh). Then prove the state: every file that differs between `/tmp/plan_stage1/base` and `/tmp/plan_stage1/v0` (30 files) is byte-equal between v0 and the worktree. If one is not, stop and tell the lead.
2. **The cures.** Read whole: the seven checkers' files `/home/user/workspace/dk_decisions/round7/edit_checker_*/CHECK-*.md`, the lead's answers `integrate2/LEAD-ANSWERS.md`, `integrate2/ASSEMBLY-CHECKS.md`, `lead/FIXES-FILE-NOTES.md`, and lines 391 to 410 of `lead/g2/INBOX-FOR-REVIEW.md` (the checkers' mails as the lead logged them). Every WRONG, MISSED, DOUBT and ORPHAN a checker names, and every line of an integrator's `FOR-OTHERS.md`, gets exactly one fate, written in your report: a cure (an edit of yours, ids `CU01` on), already true (where), not a plan edit (why, and where it is held instead), or for the lead. The lead's index of the ones it knows, which is not the whole list:
   - feel F06: drop ", as a mark's does". Mark settings E07: restore "or the other body's circle"; the LR230 note; E11's label.
   - `SCREENS-menus.md` line 568, third cell (the button is WORLD MAP) and the `menu.title.resume` cell.
   - The stale White Hart phrase: `ENEMIES-lords.md` line 897, `SCREENS-menus.md` lines 544 and 619, and the three MISSED of the lead sweep's check.
   - `ENEMIES-rosters.md` line 408 (the Sun-Cult Archer's Bestiary line).
   - `references/SHEETS-PLAN.md` line 2054 (`PR18-1`) and its Section 12 (17 lines, the lead's by answer A18).
   - `ENEMIES-elites.md` line 439's wording and the Judicator's 1.95 L. The label of systems SY12.
   - The head notes of `references/ROUND6-marks.md` and `ROUND6-plates.md`; `references/ROUND6-ENTRIES.json` line 17253 and the four places the elites' check names.
   - `lead/FIXES-FILE-NOTES.md`: the additions the checkers ask (item 6's words, the notes on AT1-1, AT4-1 and FX6-1, the ten FOR-OTHERS lines). That file is the lead's: write the additions as a list in your report, word for word, and the lead puts them in.
   - `PLAN.md` line 658 (an orphan). Run screens: DOUBT C01, and line 794's `LR26`. Whether `BALANCE.md` must mirror `regular_mark_min_travel_L`.
3. **N1 to N17** (`integrate2/NEW-SMALL-RULINGS.md`). For each: is what it asks of a plan file in the worktree? If not, a cure. N17 (the `{charges}` placeholder, lead sweep LS13) is not yours: the text tools builder has it in its own list for stage 2.
4. **The rows LR333 to LR477.** `game-plan/LEAD-RULINGS.md` gets one new section after LR332: the head (`integrate2/assemble/head.md`; it was made by `assemble/make_head.py` with `assemble/head_rewrites.txt`; read it against the rows once and tell the lead what in it no longer holds), the table's header line as the file's other sections write it, then the 145 rows in LR order from `/home/user/workspace/dk_decisions/round7/{run_rows_writer,menu_rows_writer,board_rows_writer,marks_kit_rows_writer,part8_rows_writer}/rows.md`. Then the notes to old rows: `menu_rows_writer/notes_for_old_rows.md`, `part8_rows_writer/notes_apply.py`, and section (d) of each writer's `READING.md`. Prove: 145 rows, LR333 to LR477 complete and in order, each exactly four cells, no row twice.
5. **The lead sweep**, last: `integrate2/lead_sweep/edits.json` (LS01 to LS09), then your own LS10 on for what the sweep's check found MISSED. Not LS13.
6. **The checks.** From the worktree's root: `python3 game-plan/model/check_text.py`, `check_settings.py`, `check_feel.py`, `check_build.py`, `check_catalogue.py`, `check_weapons.py` (each against its end on main above: nothing new may fail); `python3 research/round5/audit-scripts/style_check.py <every changed file>`; `python3 research/round5/audit-scripts/verify_quotes.py` as its head says to run it. Then tick every line of `integrate2/ASSEMBLY-CHECKS.md` in your report with what you MEASURED (the file itself is the lead's: do not edit it).

## How a cure is made

- An edit list in the form of `ENDGAME.md` (`id`, `ruling`, `file`, `old`, `new`, `note`), applied with `integrate3/check_edits.py <list> --root /tmp/dk_integrate --apply`. Cures in `cures.json`, the sweep's additions in `sweep_more.json`.
- Where a ruling, a checker or an answer of the lead gives the words, use them letter for letter. Where you must word a cure yourself, apply it and list it whole under "Worded by the assembler", so the lead reads every one.
- Where a cure needs a decision (two rulings pull apart, a number no file gives, a doubt about which screen), do not apply it: list it under "For the lead" with the choice, the two readings and your recommendation.
- The integrators' rules hold for you (`integrate2/COMMON.md`, "How an edit is made"): change as little as carries the ruling, keep the file's form, cite the LR number in the file's way.

## What you deliver, in your folder

1. `stage1.patch`: `git -C /tmp/dk_integrate diff` at the end. The worktree stays as it is, with the changes in place and nothing committed.
2. `apply_stage1.sh`: every step above as commands, so that a clean worktree at origin/main gives the same patch (the lead will run it again if main has moved).
3. `cures.json`, `sweep_more.json`.
4. `REPORT.md`: the counts (edits per source, files changed, lines before and after per file); the proof of step 1; every checker finding with its fate; "Worded by the assembler"; "For the lead"; the additions to `FIXES-FILE-NOTES.md`; the checks with their exit codes and what differs from main; the ticked assembly checks; what the rows' head says that no longer holds.

## Report

One message to `/root` when the patch stands, under 250 words, ugly parts first: what is under "For the lead" (count and the two heaviest), what failed, the counts, the real time (`TZ=America/Boise date`). Then wait for stage 2. If step 1's proof fails or a script refuses, message at once.
