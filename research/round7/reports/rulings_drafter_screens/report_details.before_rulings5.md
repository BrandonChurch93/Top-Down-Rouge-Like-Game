# Screens drafter: report details

Nov 30, 2026, about 2:20 AM MT (MEASURED by me, `TZ=America/Boise date`). Final pass, after the lead's `RULINGS-3.md` of 2:00 AM MT. Longer form of the short mail to `/root`. Every line is labelled. Nothing here is decided by me; each open point is the lead's call. The 1:42 AM MT version is kept as `report_details.before_rulings3.md`.

## Counts

- Rows: 23, `LR-U1` to `LR-U24` with `LR-U11` left empty. MEASURED by me, `python3 build_rows.py` and a count of `rows.md`.
- Plan edits: 107 (85 before this pass). MEASURED by me in `test.log`: run 1 `107 applied, 0 already applied`, run 2 `0 applied, 107 already applied`, exit 0 both. Run on a scratch copy only. `tdr_r6` is untouched: `git status` is empty at HEAD e420dff, and `game-plan/` and `references/SHEETS-PLAN.md` there do not differ from 8f1c7ee or from origin/main 0163011 (MEASURED by me, `git diff --stat`).
- Files edited: under `game-plan/`, SCREENS-menus.md 33, SCREENS-run.md 25, GAME-PLAN-text.md 18, LEAD-RULINGS.md 13 (pointers only), GAME-PLAN-settings.md 6, BALANCE-feel.md 3, SPINE.md 2, GAME-PLAN-systems.md 2, GAME-PLAN-exact-rules.md 2, ENEMIES-behaviours.md 1, ENEMIES-bosses.md 1; and `references/SHEETS-PLAN.md` 1 (one note line, new in this pass). MEASURED by me in `test.log`.
- Pointers in `LEAD-RULINGS.md`: LR83, LR109, LR122, LR124, LR125, LR126, LR127, LR128, LR140, LR141, LR143, LR144, LR147. MEASURED by me in `test.log`. The pointer on LR83 now cites LR247.
- Entry changes: 152, of which 79 are reworded tests with `"proof": "owed"`. MEASURED by me, count of `entry_changes.json`. The four new ones strike `BACK at 144 px tall` on the Resume entries (UI82-1 and UI82-2, two entries each).
- Verdict changes: 35 (fault to fault 16, fault to pass 5, fault to re-test 3, pass to fault 8, pass to re-test 3). MEASURED by me, count of `verdict_changes.json`. No verdict changed in this pass; the why of the four DELETE SAVE verdicts now names the one test.
- Checks on the scratch copy after the edits (MEASURED by me): `check_text.py`, `check_catalogue.py`, `check_build.py`, `check_weapons.py` exit 0. `check_feel.py` and `check_settings.py` exit 1 before and after alike, with the same output; they want art files and git.

## What this pass changed

- I1: `LR-U24` is now the list of plan lines edited for the kit gap rulings and states none of them. Rows cite the gap rulings as `LR-K10 (n)`. Plan text and the LR83 pointer cite LR247.
- I2: Skip, and the four tools of a hand, carry the icon before the word (U6, U17 (4)). `game-plan/SCREENS-run.md` line 1260 said Reroll, Banish and Hold are gold; it now says four dark iron plates 52 pt high with icons (LR240, LR247). This line was not in my earlier list of contradictions.
- I3: U4 has one test, the face mean within CIE76 dE 2 of `#CC2C16`. The hue line and the danger-colour line are gone from the row, the plan line, the LR128 pointer, four entry changes and four verdict lines. MEASURED by me by arithmetic (CIE76): the four shown orange fills read 19.2, 26.1, 27.4 and 30.4 from `#CC2C16`, the Round 5 fills 34.0 to 38.8, the seal sample 35.1, `#CD2449` 28.3, `#E63962` 34.2; white on `#CC2C16` is 5.33 to 1. The last three agree with the lead's figures.
- I8, I11, I12: in U17, U7 and U23.
- T1: cited as `LR-T1`. Four plan edits: `GAME-PLAN-settings.md` line 40, `GAME-PLAN-text.md` line 30, `SCREENS-menus.md` line 515, and one new bullet in `SCREENS-run.md` above the `Leave prompt, Back rules` bullet. Rows U7, U8, U14, U18 name it. A section in `prompt_notes.md`.
- F1, F2: the eleven tab rows of the text file are 15 pt. Pause `140/15/1`, Store `99/15/2`, Codex see the first flag below. The tab-width rule is in `SCREENS-menus.md` line 501.
- F3: lock lines on the World Map and the Land view are in the land tip and the level panel (U16; `SCREENS-menus.md` lines 479, 480, 497, 558, 559 and the focus rule). The tooltip stays for a locked row of the Main menu.
- F4, F5: `SCREENS-menus.md` line 487; `SCREENS-run.md` lines 1003 and 1058.
- F6: my hand edits of the upright and sideways HUD table rows are taken back. One note stands above each table. The line 1247 brief keeps its old numbers and gains the same note.
- F7: U8, `SCREENS-menus.md` lines 11 and 525, four entry changes.
- F8: the settings line names `Remap keys` and Language; the sideways Store line says its tab and content rows are working numbers.
- F10: two keys. `run.teach.first_chest` is reworded and `run.teach.first_chest_collect` is new in the text file; `SCREENS-run.md` lines 856, 862 and 1307 agree; U17 and its entry changes agree.
- F11: `SPINE.md` lines 70 and 73; one note in `references/SHEETS-PLAN.md`.
- F12: U18 and `SCREENS-run.md` line 979: the ribbon is at least 36 pt and grows to keep 8 pt above and below its words.

## What I could not follow as written

1. Codex tab rooms (F1, F2). With the lead's real widths the rule gives rooms of about 85, 81 and 129 pt. `check_text.py` does not measure a real face: it counts a capital as 0.66 of the size and uses 95% of the room, so `BESTIARY` at 15 pt needs 84 pt and fails in 81 (MEASURED by me with the tool's own sum). To keep the tool passing I worked the same rule with the tool's letter widths: `79/15/1`, `89/15/1`, `128/15/1`, each marked in the file as a working room with the layout file as the record. The lead may prefer other numbers.
2. The SHEETS-PLAN note (F11). The land 8 rows sit inside a table, and a line above them would break it. The note stands under the heading `### Group 2 in detail: Gloaming Glade and Dawnreach Terrace` and points to `### Names that changed`.
3. `LR-T1` is a new placeholder. T1 has no number yet. The integrator's pattern is `LR-[KBSU]\d+`, so it must be added to the map. It stands in four plan edits, four rows and `prompt_notes.md`.
4. T1 (4) and (5), the board of 150% pictures and the trial with scaled button labels, have no plan line from me. The compose check at 1.25 and 1.5 is in the text file's line 30. The rest stays in the lead's ruling.
5. I11: no plan line gives a scroll bar width, so 6 pt, 8 pt and 12 px stand in U7 and the prompt notes only.
6. `lead/KIT-RULINGS.md` K6 (3), as I read it at about 2:17 AM MT, still names the World Map and the Land view among screens with no detail area. My row and edits follow F3.
7. The computer's Pause row (`SCREENS-run.md` line 295, 67 by 67 px) is still edited by number, as the supplement asked. It is outside the two tables F6 names.
8. I did not open the gap readers' two files; U24 cites their paths as I14 gives them.

## Owed

- Proofs of all 79 reworded tests (LR229 (1)).
- A second-pass copy of `fog_check` and its proof on Round 5 UI35 and UI12-1.
- A contrast and box tool, and a tool for the dE 2 test of the destructive red.
- `check_text.py` run with real Vollkorn and Noto widths; then the Codex tab rooms can be the real ones.
- Layout files. None exist. This includes the HUD re-lay on the upright and sideways shapes.
- `game-plan/model/check_text_output.txt` regenerated: the edits add two keys, `menu.common.close` and `run.teach.first_chest_collect` (keys with text 708 to 710, total 780 to 782; MEASURED by me, `check_text.py` on a pristine copy and on the scratch copy, exit 0 both).
- For Brandon's list: whether the game has shrines at all.
