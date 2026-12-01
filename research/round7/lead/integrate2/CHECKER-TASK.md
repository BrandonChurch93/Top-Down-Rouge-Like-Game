# Task for an edit checker: check one or more integrators' edits against the rulings they carry

From Project Planner (`/root`, the lead), 9:51 PM MT, Mon Nov 30, 2026 (clock read). You did not write these edits; that is why you check them. You change nothing: you report.

## What this is

Fourteen integrators each wrote a script (`apply.py`) that edits the plan of the game Dusk Knight to bring it in line with the lead's rulings made since row LR332. Before the lead runs the scripts together and pushes, each script's edits are checked by someone fresh. Your message names the integrators you check.

## Read first (whole)

1. `/home/user/workspace/dk_decisions/round7/lead/integrate2/COMMON.md`: the rules every integrator worked by, and the map from row numbers (LR333 to LR477) to ruling files. Rulings are under `/home/user/workspace/dk_decisions/round7/lead/` (READ ONLY).
2. For each of your integrators `<X>`: its task `/home/user/workspace/dk_decisions/round7/lead/integrate2/TASK-<X>.md` (its files, its rulings, the cases where a later ruling governs), then its folder `/home/user/workspace/dk_decisions/round7/<X>/`: `READING.md`, `EDITS.md`, `edits.json`, `FOR-OTHERS.md`, `numbers_check.txt`.
3. `/home/user/workspace/dk_decisions/round7/lead/integrate2/LEAD-ANSWERS.md`: answers the lead gave integrators while they worked. An edit that follows an answer there is right even where the ruling's first wording differs; cite the answer.

## Your copies

Make two clean copies of the plan (5 MB each) with the command in COMMON.md, with `N=<your task name>`. `base` is never edited. Read the plan only in your copies; never search the whole repo; never write under `/home/user/workspace/tdr_r6`, in an integrator's folder or in the lead's. Write only in `/home/user/workspace/dk_decisions/round7/<your task name>/` and `/tmp/<your task name>/`. No pictures. The disk has about 1 GB free: remove `/tmp/<your task name>/` when you have reported.

## The checks, per integrator

1. Script. On a fresh `work` copy: `python3 apply.py --root <work> --check-only` (exit code), then without `--check-only` (exit code, the lines it prints), then a second run (it must change nothing and exit 0). Give the three exit codes. If the integrator's READING.md says its script needs another's to run first, say so and do as it says.
2. Every edit, one by one. Open the ruling the edit cites (by the map; the point's own text, not a summary) and the place in `base`. The verdict is one of:
   - OK: `new` says what the ruling says at that place, no more and no less; numbers, names, setting names in backticks, sources and links are the ruling's; the citation is the right LR number and point; the old sentence is gone and not left beside the new one; the file's own form is kept.
   - WRONG: say in one or two lines what the ruling says (file and line) and what the edit writes. A number, name or source that is in neither `old` nor the ruling is WRONG unless READING.md explains it and the sum is right (check the sum).
   - DOUBT: you cannot tell; say what would settle it.
3. READING.md (a). Every line that says `already true in the plan (where)`: open the place in `base`; true or not. Every `not applied (why)`: is the reason sound against the ruling's words. Every instruction of the integrator's rulings that has neither an edit nor a line there: list it as MISSED (read the rulings' points for the integrator's files; the task file names them).
4. READING.md (b): each sentence the integrator worded itself, read against the ruling's sense: OK or not, with the reason.
5. Later governs. Where two rulings touch one line, the later governs (the task file and LEAD-ANSWERS.md name known cases). Check the edit carries the later.
6. Style, in every `new`: no em dash; never the words scrape or crawl; times in Mountain Time; labels MEASURED, STATED, UNKNOWN, PROPOSAL kept as the ruling has them; a decision of the lead's reads `PROPOSAL of Project Planner`; Brandon's own words are quoted letter for letter with their date (compare with `/home/user/workspace/dk_decisions/round7/lead/integrate2/his_words_nov30.json` and the ruling). List each break.
7. FOR-OTHERS.md: for each line, search the other integrators' `edits.json` (all fourteen folders named in COMMON.md's list of task files, plus `/home/user/workspace/dk_decisions/round7/lead/integrate2/lead_sweep/edits.json`) for an edit at that place. Say who took it up (edit id) or ORPHAN.

Do not judge whether a ruling is wise; judge only whether the edit carries it. Do no research. Label what you ran MEASURED and what you read STATED.

## What you write

`CHECK-<X>.md` in your folder for each integrator: the three exit codes; a table of every edit id with its verdict (OK rows may be one line holding the ids); the WRONG and DOUBT ones in full; MISSED; READING (a) and (b) findings; style breaks; FOR-OTHERS lines with who took them or ORPHAN.

## Report

Message `/root` once per integrator as each is done, under 180 words: counts OK, WRONG, DOUBT, MISSED, ORPHAN; each WRONG and MISSED in one line with the edit id; the file's path. Read the clock with `TZ=America/Boise date` and give that time. Then stop; the lead may send follow-ups.
