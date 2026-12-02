# Screens drafter: report details

Nov 30, 2026, about 1:42 AM MT (MEASURED by me, `TZ=America/Boise date`). Longer form of the short mail to `/root`. Every line is labelled. Nothing here is decided by me; each open point is the lead's call.

## Counts

- Rows: 23, `LR-U1` to `LR-U24` with `LR-U11` left empty. MEASURED by me, `python3 build_rows.py` and a count of `rows.md`.
- Plan edits: 85. MEASURED by me in `test.log`: run 1 `85 applied, 0 already applied`, run 2 `0 applied, 85 already applied`, exit 0 both. Run on a scratch copy only. `tdr_r6` is untouched: `git status` is empty at HEAD 8f1c7ee (MEASURED by me).
- Files edited, all under `game-plan/`: SCREENS-menus.md 30, SCREENS-run.md 21, LEAD-RULINGS.md 13 (pointers only), GAME-PLAN-text.md 6, GAME-PLAN-settings.md 5, BALANCE-feel.md 3, GAME-PLAN-exact-rules.md 2, GAME-PLAN-systems.md 2, ENEMIES-behaviours.md 1, ENEMIES-bosses.md 1, SPINE.md 1. MEASURED by me in `test.log`. `references/SHEETS-PLAN.md` is not edited.
- Pointers in `LEAD-RULINGS.md`: LR83, LR109, LR122, LR124, LR125, LR126, LR127, LR128, LR140, LR141, LR143, LR144, LR147. MEASURED by me in `test.log`.
- Entry changes: 148, of which 79 are reworded tests with `"proof": "owed"`. MEASURED by me, count of `entry_changes.json`.
- Verdict changes: 35 (fault to fault 16, fault to pass 5, fault to re-test 3, pass to fault 8, pass to re-test 3). MEASURED by me, count of `verdict_changes.json`. None comes from a kit ruling or a gap ruling.

## Rows changed

- For the kit rulings (LR-K1 to LR-K9): U5, U6, U7, U10, U12 (d), U14, U15, U16, U17 (4), U18, U21, U22. U11 dropped.
- For the kit gap rulings (G1 to G20): U4 (the `button.warn` sentence), U7 (the Bestiary chip row may scroll sideways, G19), U12 (b) and (c), U22 (LEVEL SELECT keeps its second line; new last sentence), new U24.
- `prompt_notes.md` was corrected to agree. No new note was written for a kit ruling.

## Plan lines that `KIT-RULINGS.md` contradicted, now corrected by `apply.py`

All STATED in the plan at these lines of `tdr_r6` (MEASURED by me, read at HEAD 8f1c7ee):

- `game-plan/SCREENS-menus.md` lines 479, 480, 496, 497, 501 (`Use 12 pt tabs` against LR-K7 (2), 15 pt), 515, 525, 540, 541, 542, 545, 549, 554, 558, 559, 562, 565, 590.
- `game-plan/SCREENS-run.md` lines 295, 317, 331, 415, 622, 1273, 1275.
- `game-plan/GAME-PLAN-text.md` line 329.
- `game-plan/GAME-PLAN-settings.md` lines 18, 228.
- `game-plan/BALANCE-feel.md` section 5.

## Contradictions not corrected (the lead's call)

1. `game-plan/GAME-PLAN-text.md` fit columns give tab labels 12 pt (lines 224 to 225, 466 to 471) and 14 pt (lines 523 to 525). LR-K7 (2) says at least 15 pt. It is a table a tool reads, so I did not edit it.
2. LR-K6 (3) says the Land view and the World Map have no detail area. `game-plan/SCREENS-menus.md` lines 480 and 559 give a level panel and line 497 a tip for the selected land. I followed LR-K6: a tooltip for locked things.
3. `game-plan/SCREENS-menus.md` line 487, the kit swatch, says `Show a focused, disabled and locked control each`. LR-K2 makes those states by code.
4. `game-plan/SCREENS-run.md` lines 1003 and 1058 list `Back arrow` among the inputs on a prompt. LR-K5 (3) draws none on a prompt.
5. The sideways HUD table, `game-plan/SCREENS-run.md` lines 321, 332, 333 (experience bar, moved pills), collides with the new sideways Pause at 2235 to 2379 by 36 to 180 px. The upright `zero-collision` table, lines 249 to 262, collides with the upright Pause. MEASURED by me by arithmetic on the stated boxes, not on a picture. A re-lay is owed to a HUD layout file.
6. The LR147 cell, `game-plan/LEAD-RULINGS.md` line 204, still gives the sideways Pause at 2261 to 2405 px. I may add only a pointer there, so the old numbers stay in the cell.

## My readings to confirm

- Sideways Store: tabs at y 68 to 120 and content from y 128. My arithmetic for 52 pt tabs; no file states it.
- Resume panel way out: written as an X if it sits over a dimmed parent, a Back arrow if it fills the screen. The plan is silent. `game-plan/SCREENS-menus.md` line 11 says `Resume, Abandon and Back`.
- A choice among listed values is a stepper.
- G17 is read as the menus half only: Skip, Reroll, Redraw and Retry keep their icons.
- G4: the word `shrines` was also struck at lines not in the lead's list, because the word sat near `arrows` there: `ENEMIES-behaviours.md` 36, `ENEMIES-bosses.md` 127, `GAME-PLAN-exact-rules.md` 47, `GAME-PLAN-settings.md` 133, `SCREENS-run.md` 192, 265, 1238. The scenery prop lines (BALANCE-feel 299 and 512, the lords and rosters lines) are not touched. If any of the seven is wrong, drop its `ed(...)` line from `apply.py`.
- The pointer on LR83 cites `LR-U24`. The final number of the gap row (LR-K10) was not given to me.
- Kit rulings are cited in plan text by their final numbers LR240 to LR246, as the supplement does. My own are cited as `LR-U<n>`.
- LR-K9 needed no plan edit: the plan already says live text, and I found no line that orders a painted title.

## Earlier flags that still stand

- The decisions file says the new upright Pause `replaces LR147's y 26 to 75`. No file has those numbers. UNKNOWN where they come from.
- What the chest summary prints in place of the full `run.teach.first_chest` lesson is open.
- LR110 says SPINE.md stands as written, while L6 corrects its line 70. Line 73, SHEETS-PLAN and the file name `boss-cards/LA8-dawnreach-terrace.md` keep Dawnreach.
- U2 turns three computer pictures that passed at about 1717 by 916 into shape faults (UI84-1_m1, UI84-1_m2, UI86-1_m1_c). The other pass to fault verdicts are LR-U4 (4) and LR-U5 (1). MEASURED by me, count of `verdict_changes.json`.
- U20 pick: the cell grows; the achievement task falls back to the lower area.

## Kit list against my rows

STATED in `/home/user/workspace/dk_decisions/round7/kit_parts_lister/kit_parts.json` (read by me at about 1:41 AM MT; the file may still be changing):

- `ribbon.caption` is drawn 36 to 64 pt high upright and 36 to 52 sideways (labelled PROPOSAL there). U18 says 36 pt high for one line or two.
- `node` is drawn 48 to 56 pt on the phone shapes. U16 says a tapped seal is at least 52 pt.
- `scroll` is 6, 8 and 12 wide. LR-K3 (8) times 1.40 gives 11 on the computer if the base is 8; 12 is the order update's figure.
- `plaque.land` is now 52 pt, which agrees with U16. An earlier copy in `dk_compose/kit/` said 48.

## Owed

- Proofs of all 79 reworded tests (LR229 (1)).
- A second-pass copy of `fog_check` and its proof on Round 5 UI35 and UI12-1.
- A contrast and box tool.
- `check_text.py` run with real Vollkorn and Noto widths.
- Layout files. None exist. This includes the HUD re-lay on the upright and sideways shapes.
- `game-plan/model/check_text_output.txt` regenerated: the edits add one key, `menu.common.close` (keys with text 708 to 709, total 780 to 781; MEASURED by me, `check_text.py` on the pristine copy and on the scratch copy, exit 0 both).
- `check_feel.py` and `check_settings.py` exit 1 before and after alike (MEASURED by me); they want art files and git. Not caused by the edits, and not fixed.
- Tab-label fit numbers in the text file (item 1 above).
- For Brandon's list: whether the game has shrines at all.
