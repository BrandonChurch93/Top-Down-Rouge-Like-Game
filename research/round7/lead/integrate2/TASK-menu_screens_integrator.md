# Task: the menu screens file and the settings file (all but the danger marks)

For `/root/menu_screens_integrator`, from Project Planner (`/root`). Read `/home/user/workspace/dk_decisions/round7/lead/integrate2/COMMON.md` first, whole; it holds the rules, the copies, the deliverables and the LR numbers to cite. Your folder: `/home/user/workspace/dk_decisions/round7/menu_screens_integrator/`.

## Your files

- `game-plan/SCREENS-menus.md` (626 lines), whole.
- `game-plan/GAME-PLAN-settings.md` (305 lines), EXCEPT what belongs to `/root/mark_settings_integrator`: Section 3 "Danger marks in colour" (lines 106 to 170), the rows of the master table whose group is `Danger marks`, the `vfx_brightness_pct` row where it speaks of marks, and the lines of Section 2 (Reduce Motion) and Section 7 (How to verify) that speak of danger marks. Both scripts run on the same file, so no `old` string of yours may reach into those parts, and none of your `new` strings may repeat words that stand there. If you need one of those lines changed, write it in FOR-OTHERS.md.

No other file. New text keys go into `GAME-PLAN-text.md` by `/root/text_file_integrator`; where a line of yours names a key, use the key names as corrected by RULINGS-7 Part A.

## Read whole, in this order (all under `/home/user/workspace/dk_decisions/round7/lead/`)

1. `RULINGS-6.md` Part 3 (lines 101 to 221): the three rules WL, BN and FX at its head, the 80 rulings M1 to M80 (M<n> is LR<377+n>; M26a is LR403 (a)), and "Owed from Part 3".
2. `/home/user/workspace/dk_compose/list/answers_menus_draft.md`, whole. Where a ruling says "As drafted", its words are the draft row's answer. Its table "Rows where two plan lines disagree" (line 109 on) names the stale lines; the ruling of the same number says which side holds.
3. `RULINGS-7.md` Part A (TX1 to TX6 = LR460 (1) to (6)): they correct key names of Part 3 (M19's key is `menu.settings.save_browser`; `menu.remap.reset` and `menu.remap.capture` replace the two `menu.settings.key_bindings` keys; the land tip's action is `menu.map.enter`).
4. `g2/RULINGS-G2.md` (G2R-1 and G2R-2 = LR472 (1), (2)): layout rules from the composing. Apply one only where a line of your files says otherwise.
5. `RULINGS-6.md` Part 0 (TW1 to TW7 = LR459), to know what is ruled on the old title word. `SCREENS-menus.md` already says to replace it; change nothing for it unless a line contradicts TW1 to TW4.

## What is asked, in three kinds

A. Lines the rulings make untrue. Change each to what the ruling says, with its LR number. The ones I know:
- `SCREENS-menus.md` line 486 (the wallet; rule WL and the draft's row 50), line 568 and the Credits rows (M79, M80: Credits opens from Settings; `Settings or Main` becomes `Settings`), the Loadout rows (M45, M46), the Stable rows (M64, M65), the Codex rows (M67, M71, M73), the save rows (M13, M28, M32).
- The draft's disagreeing rows 6, 10, 16, 26, 49, 50, 51, 52, 67, 73, 80: for each, find the stale side in your files (lines 484, 486, 496, 501, 519, 525, 542, 568 of `SCREENS-menus.md`; lines 55, 69, 240 of the settings file) and make it agree with the later ruling. The draft read the plan at commit 90f4974, before the first integration's edits, so a line may stand a few lines lower in your copy: find each by the words the draft quotes. Row 67 names `game-plan/README.md` section 7, which is not yours: FOR-OTHERS.md, for `/root/plan_record_integrator`.
- `GAME-PLAN-settings.md`: lines 55 and 240 (M26: a tapped row that opens its view, not a sub-panel or dialog), line 69 (M80), the Save rows (M19, with TX1's key), `Hold click to steer` (M22), and the controller list if M26a stands. M26a is one of the looks kept for Brandon (see C): write it as the working pick it is, not as his.
- Then go through all 80 rulings once more, one by one, and search your two files for each one's subject. A ruling that settles what the plan left open contradicts nothing, but look anyway: the lead found the list above by reading, not by search. Say in READING.md (a) what you searched for under each ruling.

B. The three rules. WL (the wallet) and BN (a standing banner) go into `SCREENS-menus.md` under "Layouts by device" (line 489 on), each once, in the ruling's own words shortened only where it names its sources; FX (a fixture no sample holds) goes under "Which save each proof uses" (line 450 on). Each names the rows that use it.

C. A table of pointers, so that a builder who opens one view's section finds every ruling on it. New section in `SCREENS-menus.md`, directly before "## Decision records":

```
## Rulings of Nov 30, 2026 on these views (LR378 to LR457)

<two sentences: these 80 rows answer the questions the plan left open when every view and state was listed; each is a PROPOSAL of Project Planner made under Brandon's words of about 12:30 AM MT, Nov 30, 2026, he has not seen them, and the row in `LEAD-RULINGS.md` holds the ruling and its reasons.>

| View | Row | What it settles |
|---|---|---|
```

One row per ruling, in the order M1 to M80. `View` is the view's name as this file writes it (and its picture code where the file gives one). `What it settles` is the question, taken from the draft's Question column, not the answer: the answer has one owner, the row in `LEAD-RULINGS.md`. Build the table by script from the draft so that no question is retyped. After the table, one line naming the six looks kept for Brandon's eye (M5, M36, M66, M76, M78 and M26a, with their LR numbers): each is a working pick of Project Planner's that he is shown.

## Checks particular to you

- `python3 game-plan/model/check_settings.py` before and after, and what it printed.
- After your script: `grep -n "Settings or Main" game-plan/SCREENS-menus.md game-plan/GAME-PLAN-settings.md` must find nothing; list what a search for `Sub-panel`, `remap dialog`, `BACK` in the Resume copy line, `12 pt tabs` and `two by two` still finds in your files, each with its reason.
- The layout writers cite `SCREENS-menus.md:<line>` and `GAME-PLAN-settings.md:<line>`. Prefer an edit inside a line to a new line. In READING.md give a list `old line -> new line` for every line of the base that moved, made by script from the diff.
