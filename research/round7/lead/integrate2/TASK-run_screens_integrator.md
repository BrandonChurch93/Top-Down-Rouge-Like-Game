# Task: the run screens file

For `/root/run_screens_integrator`, from Project Planner (`/root`). Read `/home/user/workspace/dk_decisions/round7/lead/integrate2/COMMON.md` first, whole; it holds the rules, the copies, the deliverables and the LR numbers to cite. Your folder: `/home/user/workspace/dk_decisions/round7/run_screens_integrator/`.

## Your files

`game-plan/SCREENS-run.md` (1360 lines), whole. No other file. New text keys and the exact-rules file belong to `/root/text_file_integrator`; the settings file to two others; `game-plan/GAME-PLAN-systems.md` and `game-plan/GAME-PLAN-catalogue.md` to `/root/systems_integrator`.

## Read whole, in this order (all under `/home/user/workspace/dk_decisions/round7/lead/`)

1. `RULINGS-6.md` Part 2 (lines 23 to 99): the two rules PN and DR at its head, the 44 rulings R1 to R44 (R<n> is LR<333+n>), and "Owed from Part 2".
2. `/home/user/workspace/dk_compose/list/answers_run_draft.md`, whole. Where a ruling says "As drafted", its words are the draft row's answer. Its list "Where two plan lines disagree" (line 56 on) names the stale lines by short file letters (`R` is your file, `T` the text file, `X` exact rules, `S` settings); the ruling of the same number says which side holds.
3. `g23/RULING.md` (LR333): points 3, 5, 6, 8, 10 and 11.
4. `g23/RULING-MARKS-WHO.md` (LR467), whole: which attacks get a ground mark at all.
5. `g23/RULING-PART8.md`: P8-A6 (LR473) and P8-B1 to P8-B8 (LR474), and its list "For the integrator".
6. `g2/RULINGS-G2.md` (LR472 (1), (2)). Apply one only where a line of your file says otherwise.

## What is asked, in four kinds

A. Lines the rulings make untrue. Change each to what the ruling says, with its LR number. The ones I know:
- The draft's disagreeing rows 1, 6, 7, 16, 17, 19, 25, 27, 33 and 36. The stale side in your file, by the draft's line numbers: the Screen 3 px tables (row 1; your file already carries "Read with" lines at 250 and 320, see what R1 adds), `R:1330` (row 6: the view size is picked; quote his words of about 12:24 PM MT, Nov 29 exactly as `PLAN.md` line 513 on has them), `R:862` (row 7), `R:1001` (row 17), `R:855` (row 19), `R:1036` and `R:1038` (row 27), `R:1060` (row 33), `R:1075` (row 36). The draft's numbers are those of commit 90f4974, before the first integration's edits: in your copy the same lines stand a few lines lower (MEASURED by me: the zoom line of `R:1330` is line 1335 now, and the two scroll lines of row 27 are 1041 and 1043). Find each by the words the draft quotes. Rows 16 and 25 name lines of the exact-rules and settings files: FOR-OTHERS.md.
- Screen 21 (line 1019 on) takes R27 in its layout lines. Screen 13 (Victory, line 750 on, and Redraw brief F) takes R38, R39 and R41. Screen 23 takes R36.
- Screen 19, LA7 (near line 976): P8-B1 gives the old and the new words letter for letter (`g23/RULING-PART8.md` line 45). The step, the timing and the caption do not change.
- Then go through all 44 rulings once more, one by one, and search your file for each one's subject. Say in READING.md (a) what you searched for under each.

B. The two rules PN (a passing notice) and DR (a dimmed control says why) go into "Shared visual kit and cross-screen findings" (line 73 on), each once, in the ruling's own words, naming the rows that use it.

C. A table of pointers, so that a builder who opens one screen's section finds every ruling on it. New section directly before "## Decision records":

```
## Rulings of Nov 30, 2026 on these screens (LR334 to LR377)

<two sentences: these 44 rows answer the questions the plan left open when every screen and state was listed; each is a PROPOSAL of Project Planner made under Brandon's words of about 12:30 AM MT, Nov 30, 2026, he has not seen them, and the row in `LEAD-RULINGS.md` holds the ruling and its reasons.>

| Screen | Row | What it settles |
|---|---|---|
```

One row per ruling, in the order R1 to R44. `Screen` is the screen's heading as this file writes it (`Screen 13: Victory (UI11-2)`); a ruling on several screens names each. `What it settles` is the question, taken from the draft's Question column, not the answer: the answer has one owner, the row in `LEAD-RULINGS.md`. Build the table by script from the draft so that no question is retyped.

D. Marks and the honest paint.
- LR467: a regular's Hook, Cut-in, Shield Shove, Shell Snap, Back Kick, Single Bolt, Acid Glob (the shot) and the LA8 Cantor's bolt have no ground mark; the wind-up is the warning. Elites, giants, bosses and lords keep theirs, and so do the regular's attacks of LR467 (1) point 2. Find every line that shows, asks a painter for, or tests a ground mark under one of those eight moves by a regular (MEASURED by me: 23 lines of your file speak of a danger mark, a ground mark, a lane or a Bolt line; most are a boss's and stand). Change the fewest words that make each true and show every changed sentence under READING.md (b). A lesson that teaches a mark on a regular's close strike or shot is the case to look hardest for (LR467 (7), LR473).
- LR333 point 10, where your file gives the rule for a picture of a hit or a dodge: a hit moment shows the pivot at least 0.15 L inside the painted footprint; a dodge moment shows it at least 0.40 L outside. One line in "Shared visual kit and cross-screen findings", not one per screen.
- LR333 point 8, where your file tests that a mark is whole on screen or clear of the HUD: the test is run on the painted footprint (the card's shape grown by `mark_paint_outset_L`, 0.47 L). Name the lines and change only those that give a size for the mark.

## Checks particular to you

- `python3 game-plan/model/check_build.py` before and after if it reads your file; say what it printed.
- The layout writers cite `SCREENS-run.md:<line>`. Prefer an edit inside a line to a new line. In READING.md give a list `old line -> new line` for every line of the base that moved, made by script from the diff.
