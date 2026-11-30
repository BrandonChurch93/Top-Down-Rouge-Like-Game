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

## Pass of 3:07 AM MT, Nov 30, 2026 (the lead's RULINGS-5.md, Part 6, L15, and the mail of 3:06 AM MT)

- Counts are unchanged: 23 rows, 107 plan edits, 152 entry changes (79 proofs owed), 35 verdict changes. MEASURED by me in `test.log`: on a fresh copy of commit 4d950f2 (taken by `git archive`), run 1 `107 applied`, run 2 `107 already applied`, exit 0 both. `check_text.py`, `check_catalogue.py`, `check_build.py` and `check_weapons.py` exit 0 on the edited copy; `check_feel.py` and `check_settings.py` exit 1 on the pristine copy and the edited copy alike.
- LR-U20: the ruling stands. Its Why now names `Black and white dye, quartered`, 232.6 pt on one line at 16 pt (MEASURED by the text tools builder, `dk_compose/list/text_file_edits.md` line 62; MEASURED again by me with `dk.measure`). In 176 pt it takes two lines of 154.0 and 75.3 pt; in 115 pt, three.
- LR-U14 (the integrator's LR310): the Codex tabs on the upright phone are a grid of two by two with equal cells of 176.5 pt. The row also carries L15 (1), (2) and (4): 16 pt from each plate edge to the label, no rivets on the selected tab, selecting never changes a tab's width. Plan text cites it as `LR244, LR-U14`.
- Plan lines edited to the grid. `game-plan/GAME-PLAN-text.md` lines 523, 524 and 525: the three Codex rooms are `144/15/1` (the cell less 16 pt each side); 79, 89 and 128 are withdrawn. `game-plan/SCREENS-menus.md` line 501: the tab rule sentence now gives the 16 pt, no rivets, no width change, and the Codex grid. No other plan line states a row of three Codex tabs for the upright phone: lines 225 and 287 of that file describe old pictures, and the layout rows at lines 503 to 505 and the flow row at line 564 do not place the tabs (MEASURED by me, word search).
- Not asked, done under L15 (1): the six Store tab rooms in `game-plan/GAME-PLAN-text.md` lines 466 to 471 go from `99/15/2` to `83/15/2`, the 115 pt tab less 16 pt each side. WEAPONS is 77.0 pt (MEASURED by me, `dk.measure`). If 99 should stand, it is one number in `apply.py`. The Pause rooms stay `140/15/1`: no file I read gives the Pause tab's width.
- Could not follow: the mail names four words in the Codex grid, the fourth `STABLE`. The plan has three Codex tabs and three keys, and the Stable is its own door on the Main menu (LR123). On the test picture `STABLE` is a locked button under the tabs (`dk_compose/screens/_example_parts.py` lines 147 and 153, read by me). I added no fourth tab and no key; the row says the fourth cell is empty and leaves it to the lead.

## Pass of 3:16 AM MT, Nov 30, 2026 (L15 item 3 as amended at 3:12 AM MT, and L2a)

This pass replaces the two by two of the 3:07 AM MT pass. The Codex rooms of 144 are withdrawn.

- Counts are unchanged: 23 rows, 107 plan edits, 152 entry changes (79 proofs owed), 35 verdict changes. MEASURED by me in `test.log`: on a fresh copy of commit 4d950f2 (taken by `git archive`), run 1 `107 applied`, run 2 `107 already applied`, exit 0 both. `check_text.py`, `check_catalogue.py`, `check_build.py` and `check_weapons.py` exit 0 on the scratch copy. `check_settings.py` and `check_feel.py` exit 1 on the pristine copy and on the scratch copy alike, with the same output but for the path. MEASURED by me: `git diff --stat 4d950f2 90f4974 -- game-plan references/SHEETS-PLAN.md` is empty, so the targets are the same on main.
- Step (c) holds at 13 pt in the real face. MEASURED by me with `dk.measure` (Vollkorn Bold, letter spacing 0.02 em): ARMOURY 67.9, BESTIARY 64.9, ACHIEVEMENTS 106.2 pt, 239.0 in all; padding (361 - 16 - 239.0) / 6 = 17.7 pt; tabs 103.3, 100.2 and 141.6 pt; real rooms 71, 68 and 109 pt. At 15 pt the padding is 11.5 pt and at 14 pt it is 14.6 pt, so both fail. The lead's figures by proportion (64.8 and 106.3) are 0.1 pt off the measured ones; the tab widths are the same to 0.1 pt.
- (Replaced at 3:20 AM MT; see the next section.) Line 524 first carried a working room of 73 for BESTIARY.
- The Outfitter's five tabs on the upright phone. MEASURED by me at 15 pt: ARMOUR 69.4, DYES 39.0, BANNERS 72.7, CARD FRAMES 110.3, HORSE CLOTH 108.3 pt. Five tabs of 88 pt with four 8 pt gaps need 472 pt against 361, so (a), (b) and (c) fail. By (d) they stand three over two: top cells 115 pt (rooms 83 pt), bottom cells 176.5 pt (rooms 144 pt), each row filling 361 pt. The Outfitter uses the Store's tab keys, whose room of 83 is the tighter one, so the text file needs no further edit. UNKNOWN: no plan line placed the Outfitter's tabs on the upright phone before this; `game-plan/SCREENS-menus.md` line 501 now does.
- The Store stays three by two, rooms `83/15/2`.
- Where the new wording stands: the LR-U14 row (the integrator's LR310), `game-plan/SCREENS-menus.md` line 501, `game-plan/GAME-PLAN-text.md` lines 523 to 525, `prompt_notes.md` (the Tabs note), and the description at the top of `apply.py`.
- L2a. The word `badges` is out of the list of capitals labels that do not grow, and each place now says every badge grows, and its plate with it, whatever case its word is set in. Three places: the edit to `game-plan/GAME-PLAN-text.md` line 30, the edit to the settings file's Text size line, and the T1 note in `prompt_notes.md`. The LR-U14 row says it too. No row of mine said that only mixed-case badges grow.
- The case against in LR-U14 quotes Apple's page on segmented controls for equal widths (read by me). That page gives no label size. The 13 pt of the platform's own control is STATED in the lead's item from search excerpts; I did not open those pages.

## Pass of 3:20 AM MT, Nov 30, 2026 (the lead's mail of 3:18 AM MT)

- `game-plan/GAME-PLAN-text.md` line 524 now carries the true room, `68/13/1`. Its note says in one sentence that the old length model of `game-plan/model/check_text.py` refuses this one row, the real measure passes it, and `dk/tests/check_text_real.py` is the judge. The LR-U14 row's Why and the description at the top of `apply.py` say the same.
- MEASURED by me in `test.log`: fresh copy of 4d950f2, run 1 `107 applied`, run 2 `107 already applied`, exit 0 both.
- MEASURED by me on the scratch copy: the old `check_text.py` now exits 1 with one error and no other, `menu.codex.tab_bestiary: 1 lines at 7 chars a line, room 68/13/1`. On the pristine copy it exits 0. This is the refusal the lead accepts as a known item.
- MEASURED by me: `dk/tests/check_text_real.py`, run from a copy of the compose tool in `/tmp` with `DK_REPO` set to my scratch copy (nothing written in `dk_compose`). Its diff lists one row whose verdict differs between old and new, the BESTIARY row: old `1 at 7 (8)`, new `1, 64.9`, which fits in 68. It exits 1 with five errors on the scratch copy and the same five on the pristine copy. All five are of its added check 4b (a placeholder's widest word in section 2); none is a string that does not fit, and none comes from my edits. Its report on my scratch copy is saved as `check_text_real_on_scratch.txt`.
- `check_catalogue.py`, `check_build.py` and `check_weapons.py` exit 0 on the scratch copy.

## Owed

- Proofs of all 79 reworded tests (LR229 (1)).
- A second-pass copy of `fog_check` and its proof on Round 5 UI35 and UI12-1.
- A contrast and box tool, and a tool for the dE 2 test of the destructive red.
- `check_text.py` run with real Vollkorn and Noto widths; then the Codex tab rooms can be the real ones.
- Layout files. None exist. This includes the HUD re-lay on the upright and sideways shapes.
- `game-plan/model/check_text_output.txt` regenerated: the edits add two keys, `menu.common.close` and `run.teach.first_chest_collect` (keys with text 708 to 710, total 780 to 782; MEASURED by me, `check_text.py` on a pristine copy and on the scratch copy, exit 0 both).
- For Brandon's list: whether the game has shrines at all.
