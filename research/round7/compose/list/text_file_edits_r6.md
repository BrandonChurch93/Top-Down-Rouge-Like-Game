# Lines to add to `game-plan/GAME-PLAN-text.md` for the keys RULINGS-6 created, as ruled in RULINGS-7 (TX1 to TX6)

Written 8:55 AM MT, Dec 1, 2026 by `python3 -B -m dk.tests.text_file_edits_r6 --prove` (text tools builder). The keys, words, rooms and ruling rows are read from `strings.ruled_new()` in `dk/strings.py`, which holds them letter for letter from `dk_decisions/round7/lead/RULINGS-6.md` and `RULINGS-7.md`. Line numbers are those of the plan clone at commit `ca1b18a0` (1116 lines). Nothing here is applied: the clone is read only for me.

Counts, MEASURED by this script: 43 new keys (4 `run.`, 39 `menu.`); 15 have a room in their ruling row (Part A); 28 had none and got one by RULINGS-G2 P2C-61 (e): those rows are in `list/text_file_edits_g2.md`, section C, and not here (Part B); 3 of those are the rows of M26a, which stays (RULINGS-G2 P2C-67 (e)).

How to apply: for each block, paste its lines, in order, directly after the named line. Work from the bottom of the file up, or by the key named, so the line numbers hold. Each line is a full table row in the file's form: key, text, status, room, fills. Every status is `PROPOSAL (RULINGS-6 row, LR number)` or `PROPOSAL (RULINGS-7 TXn ...)`, the mark that the key is new by that ruling. Part A may go in now. Part B and the two edits of Part C wait for their rooms (RULINGS-7 TX6).

## Part A. Rows whose ruling gives a room (15): ready to apply

Section `7. Chest, evolution and fusion (Screens 5 to 11, 21)`. After line 190, the row of `run.chest.gold`:

```
| `run.chest.war_gold` | `War chest: +{amount}` | PROPOSAL (RULINGS-6 R23, LR356) | 300/12/1 | One line under the chest summary's gold number, only for a war chest; room 300 pt, `fine`, 1 line |
```

Section `7. Chest, evolution and fusion (Screens 5 to 11, 21)`. After line 193, the row of `run.chest.redraw`:

```
| `run.chest.redraw_dim_used` | `Used this run` | PROPOSAL (RULINGS-6 R22, LR355) | 300/12/2 | Reason line under a dimmed Redraw with no charge left; room 300 pt, `fine`, 2 lines |
| `run.chest.redraw_dim_none` | `Nothing to redraw in this chest` | PROPOSAL (RULINGS-6 R22, LR355) | 300/12/2 | Reason line under a dimmed Redraw with a charge left and no other way to give the ranks |
```

Section `9. Victory and Defeat (Screens 13 and 14)`. After line 297, the row of `run.victory.next`:

```
| `run.victory.continue` | `CONTINUE` | PROPOSAL (RULINGS-6 R41, LR374) | 150/13/1 | The main button on every lord's level, in the place and room of `run.victory.next` |
```

Section `10. Title, Main menu, Resume and save prompts`. After line 331, the row of `menu.resume.abandon`:

```
| `menu.resume.incompatible` | `This run is from an older version of the game and cannot be resumed.` | PROPOSAL (RULINGS-6 M13, LR390) | 312/16/3 | Reason line under the dimmed `RESUME` for a saved run this build cannot read |
| `menu.resume.discard` | `DISCARD RUN` | PROPOSAL (RULINGS-6 M13, LR390) | 132/16/1 | Stands in the place of `ABANDON` for such a run |
| `menu.resume.discard_title` | `DISCARD THIS RUN?` | PROPOSAL (RULINGS-6 M13, LR390) | 312/22/1 | Title of the discard prompt |
| `menu.resume.discard_body` | `It cannot be resumed. Your gold and unlocks stay as they are.` | PROPOSAL (RULINGS-6 M13, LR390) | 312/16/3 | Body of the discard prompt |
| `menu.resume.discard_btn` | `DISCARD` | PROPOSAL (RULINGS-6 M13, LR390) | 132/16/1 | Confirm button of the discard prompt |
```

Section `10. Title, Main menu, Resume and save prompts`. After line 364, the row of `menu.save.incompatible`:

```
| `menu.save.play_unsaved` | `PLAY WITHOUT SAVING` | PROPOSAL (RULINGS-6 M32, LR409) | 132/16/2 | Second button on the view for a save this build cannot read. Capitals RULINGS-G2 P2C-88 (c). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 11 characters at 16 pt; it makes 3 lines of these words, the longest of 7 characters, for a room of 2 lines), the real measure passes it (2 lines, the widest 123.9 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
```

Section `11a. World map and land view (UI12-1, UI12-2)`. After line 382, the row of `menu.map.lock_place`:

```
| `menu.map.enter` | `ENTER` | PROPOSAL (RULINGS-7 TX5) | 132/16/1 | The land's action in the World Map's land tip (RULINGS-6 M37); opens the Land view; room as `menu.land.start` |
```

Section `11a. World map and land view (UI12-1, UI12-2)`. After line 395, the row of `menu.land.found_hint`:

```
| `menu.land.found_named` | `Found here: {weapon}` | PROPOSAL (RULINGS-6 M41, LR418) | 312/16/2 | Takes the place of `menu.land.found_hint` once the level's weapon is revealed |
```

Section `11e. Settings (`GAME-PLAN-settings.md`, labels from the settings writer)`. After line 600, the row of `menu.settings.mouse_steer_hold_required.label`:

```
| `menu.settings.needs_steer` | `Needs Mouse control set to Steer` | PROPOSAL (RULINGS-6 M22, LR399) | 312/14/1 | Reason line under the dimmed `Hold click to steer` |
```

Section `11e. Settings (`GAME-PLAN-settings.md`, labels from the settings writer)`. After line 618, the row of `menu.settings.save_ok`:

```
| `menu.settings.save_scope` | `This save stays on this device. Importing a code replaces it.` | PROPOSAL (RULINGS-6 M19, LR396) | 312/14/2 | In the Save group |
| `menu.settings.not_in_run` | `Not during a run. Open Settings from the main menu.` | PROPOSAL (RULINGS-6 M19, LR396) | 312/14/2 | Reason line under Import and Delete when Settings is opened from Pause |
```

MEASURED fit of these 15 in their rooms (lines used at Text size 100 / 125 / 150%; `dk.measure`, the real typefaces; judged by the rule of `list/text_fit.md`, the same as `--fit-all`):

| Key | Room | Style | Lines at 100 / 125 / 150% | Lines of the room | Grows | Judged |
|---|---|---|---|---|---|---|
| `run.chest.war_gold` | 300/12/1 | `item_name` | 1/1/1 | 1 | yes | fits |
| `run.chest.redraw_dim_used` | 300/12/2 | `item_name` | 1/1/1 | 2 | yes | fits |
| `run.chest.redraw_dim_none` | 300/12/2 | `item_name` | 1/1/1 | 2 | yes | fits |
| `run.victory.continue` | 150/13/1 | `button_on_gold` | 1/1/1 | 1 | no | fits |
| `menu.resume.incompatible` | 312/16/3 | `small` | 2/3/3 | 3 | yes | fits |
| `menu.resume.discard` | 132/16/1 | `button_on_gold` | 1/1/1 | 1 | no | fits |
| `menu.resume.discard_title` | 312/22/1 | `button_on_gold` | 1/1/1 | 1 | no | fits |
| `menu.resume.discard_body` | 312/16/3 | `small` | 2/2/3 | 3 | yes | fits |
| `menu.resume.discard_btn` | 132/16/1 | `button_on_gold` | 1/1/1 | 1 | no | fits |
| `menu.save.play_unsaved` | 132/16/2 | `button_on_gold` | 2/2/2 | 2 | no | fits |
| `menu.map.enter` | 132/16/1 | `button_on_gold` | 1/1/1 | 1 | no | fits |
| `menu.land.found_named` | 312/16/2 | `item_name` | 1/2/2 | 2 | yes | fits |
| `menu.settings.needs_steer` | 312/14/1 | `item_name` | 1/1/2 | 1 | yes | one line more at 150% (allowed, T1 (2); the layout must give the height) |
| `menu.settings.save_scope` | 312/14/2 | `small` | 2/2/2 | 2 | yes | fits |
| `menu.settings.not_in_run` | 312/14/2 | `small` | 2/2/2 | 2 | yes | fits |

## Part B. Rows whose ruling gave no room (28): moved to `list/text_file_edits_g2.md`

STATED `dk_decisions/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` P2C-61 (e): the lead ruled the rooms that RULINGS-7 TX6 left open. The 28 rows, each with its room, and the two edits that go in with them (the two retired rows of RULINGS-7 TX4 come out; the coverage row gains `menu.remap.`) are in section C of `list/text_file_edits_g2.md`, the one list the text file integrator takes. They are not listed here a second time. The keys: `menu.settings.shake_reduced`, `menu.settings.save_browser`, `menu.settings.save_version`, `menu.remap.title`, `menu.remap.primary`, `menu.remap.secondary`, `menu.remap.reset`, `menu.remap.capture`, `menu.remap.move_up`, `menu.remap.move_down`, `menu.remap.move_left`, `menu.remap.move_right`, `menu.remap.pause`, `menu.remap.reroll`, `menu.remap.banish`, `menu.remap.hold`, `menu.remap.skip`, `menu.remap.quick_pick_1`, `menu.remap.quick_pick_2`, `menu.remap.quick_pick_3`, `menu.remap.previous_tab`, `menu.remap.next_tab`, `menu.remap.turn_plinth_left`, `menu.remap.turn_plinth_right`, `menu.remap.open_settings`, `menu.remap.tab_keyboard`, `menu.remap.tab_controller`, `menu.remap.capture_pad`.

What the lead ruled (STATED `dk_decisions/round7/lead/RULINGS-7.md`, Part A):

- TX1. M19 named the wrong key. `menu.settings.save_status` stays the row's label `Save status` (line 612); `Saved in this browser` takes `menu.settings.save_browser`, beside `menu.settings.save_ok` (line 618).
- TX2. `menu.remap.primary` `Primary` and `menu.remap.secondary` `Secondary` are confirmed.
- TX3. The 17 action keys stand as named, `menu.remap.move_up` to `menu.remap.open_settings`; words STATED `game-plan/GAME-PLAN-settings.md` line 234, but for two: `menu.remap.turn_plinth_left` reads `Turn Knight Left` and `menu.remap.turn_plinth_right` reads `Turn Knight Right` (STATED `RULINGS-G2.md` P2C-85 (e); the key names stay, and line 234 changes with them).
- TX4. `menu.remap.reset` and `menu.remap.capture` are the Remap view's keys; `menu.settings.key_bindings.reset` and `menu.settings.key_bindings.prompt` are retired in the same edit.
- TX5. `menu.map.enter` `ENTER`, room 132/16/1 as `menu.land.start`: the land's action in the World Map's land tip (RULINGS-6 M37). It is in Part A. MEASURED: `ENTER` is 54.5 pt wide at 16 pt in `button_on_gold`.
- TX6. The 28 rooms come from the Settings and Remap keys layouts; ruled in RULINGS-G2 P2C-61 (e).

## Part D. Proof on a copy (MEASURED 8:55 AM MT, Dec 1, 2026, by this script)

The copy is a temporary folder that links every plan file and holds its own `GAME-PLAN-text.md` with the lines added. It was deleted after the run.

Copy 1: the 15 rows of Part A added.

- The gate, `python3 -B -m dk.tests.check_text_real` (the plan's check, widths in the real typefaces; a string's fit is judged by it, RULINGS-G2 P2C-94 (a)): exit 0, `ERRORS: none`, `Keys with text: 725; rank card keys: 72; total keys: 797`.
- The old length model's refusals (an estimate, the first gate and not the last: text file line 27; not the gate), MEASURED in the same run of the gate, which carries the model over unchanged: it refuses 2 strings that the real measure passes: `menu.save.play_unsaved` in 132/16/2 (`PLAY WITHOUT SAVING`): the old model makes 3 lines at 11 characters a line, the longest of 7; the real measure 2 lines, the widest 123.9 pt in `button_on_gold`; `menu.codex.tab_bestiary` in 68/13/1 (`BESTIARY`): the old model makes 1 line at 7 characters a line, the longest of 8; the real measure 1 line, the widest 64.9 pt in `tab_selected`. 2 of the 2 rows say so in their last cell.
- `python3 game-plan/model/check_text.py` itself (the plan's old check, unchanged; a record, not the gate): exit 1, `ERRORS: 2`, `Keys with text: 725; rank card keys: 72; total keys: 797`. Its errors on the file as it stands, with no line added: `menu.codex.tab_bestiary: 1 lines at 7 chars a line, room 68/13/1: `BESTIARY``. New on the copy: 1 refusal of its length model (the line above), and errors of any other kind: none.
- `dk/strings.py` reading the copy: 836 keys; 15 of the 15 added rows are read from the file, 15 with the ruling's words (and its room, where it gives one); rows it could not parse: 0.

Result: PASS on the gate (`check_text_real`, the real measure; RULINGS-G2 P2C-94 (a)). The old check adds no error but the refusals of its length model, each on the line above with the real widths and noted in its row, and `dk/strings.py` reads every added row with the ruling's words and room. The proof with the 28 rows of Part B is in `list/text_file_edits_g2.md`, section E.
