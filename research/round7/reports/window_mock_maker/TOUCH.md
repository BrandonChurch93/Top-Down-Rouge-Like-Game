# How small the touch things really get (draft ruling P2C-141, piece 2)

By window_mock_maker for Project Planner. Made by `touch_p2c141.py` in this folder; every number is MEASURED by that script on the layout files of `/home/user/workspace/dk_compose/layouts/<screen>/*.json` as they stood when it ran (read only; nothing was run or written there).

## 1. What the layouts carry, and what I did with it

- The layouts carry NO touch rectangles as data. They carry, per element, a box in pt, a role, lists that scroll (clip, content_h, scroll) and dim layers. The compose tool works the touch rectangle out from role and box. I did the same by the tool's own rule (the block "touch rectangles" of `compose.py` in the release copy): the box for primary, secondary, tab, row, pause, iconbox, field and seal; small, chip and icon grown to 48 by 48; a slider's groove length by 48; a stepper's two arrows 48 by 48; a toggle none.
- Check of my reader against the tool (MEASURED): for 850 layouts the tool's own measures file is in `dk_compose/out`. My rectangles are the same as the file's, name by name to 0.1 pt, on 849 of them; 1 differ; 15 have no file. The ones that differ (the first few), followed up: teach_captions/teach_second_hand_upright_phone: mine 7 rectangles, the file 7; 3 of mine not in the file, 3 of the file's not in mine. The layout was written 10:14:16 AM MT, December 1; the measures file 7:22:20 AM MT, December 1. Control boxes that differ: card Longbow: box 35, 233.5, 323, 111.5 in the file, 35, 231.5, 323, 115.5 in the layout now; card Greatsword: box 35, 359, 323, 111.5 in the file, 35, 359, 323, 115.5 in the layout now; card Whetstone: box 35, 484.5, 323, 128.5 in the file, 35, 486.5, 323, 128.5 in the layout now. The file is stale: its own record of the layout boxes is not what the layout says now, and the layout was written after it. My reader is right for the layout as it stands; the file was right for the layout it read. Composing that layout again mends it.
- DRAWN rectangle of a touch thing: its layout box. For a stepper: each arrow's cell (plate height by plate height at the two ends). For a slider: its box, which is as high as the knob. The tool measures the drawn plate on the render; I made no render, so a plate that is drawn smaller than its box is not seen here.
- HIT rectangle at a scale s: the drawn rectangle times s, grown evenly on each axis up to 48 real pt; each side stops at the midline to the nearest other touch thing on that side, and at the block's edge (the design box). "Smallest hit side" is the smaller of the two sides. This is the main column and the one the counts under 44 and under 40 are made on.
- Other readings, each in its own column and none of them in the main numbers: (1) "free side takes the rest": a side that is stopped is made good by the other side, as far as that one is free. (2) "list window": a thing in a list also stops at the edge of the list's window (a tap outside the window is not on its row). (3) "P into the margin", see below.
- "Evenly" is read strictly in the main column: each side takes half of what is missing, and a side that is stopped is not made good by the other side.
- Pinned HUD pieces (marked P): on a layout whose Pause button is live, a touch thing that touches the design box's edge. In the main column it stops at that edge like every other thing (at the reference the block's edge is the safe box's edge, so "may grow to the safe box edge" gives it nothing there). The column "P pieces" gives the smallest hit side among the P pieces alone, first so stopped, then if a P piece may grow outwards by the family's own margin times s (the room to the window's edge where the system inset is no larger than that).
- Scales: 0.6875, 0.70, 0.727, 0.75, 0.783, 0.80, 0.821, 0.836, 0.871, 0.916, 1.00.

## 2. What is in and what is out

- Layouts read: 865 for the three touch shapes (upright_phone 293, sideways_phone 285, ipad 287), from 45 screen folders. Of these 15 are layouts at a larger Text size (1.25 or 1.5); they are counted with the rest and their names say so.
- Left out: 307 computer (not a touch shape); 60 an example folder (_example_*), not a screen. The loose files in `layouts/` itself (not in a screen folder) were not read.
- Layouts with no live touch thing at all: 0 (). They are not in the counts below.

Touch things that have no place in the numbers (what I could not model):

- upright_phone: 1401 more than half cut off by its list (out of view); 424 under a dim layer (not live); 59 cut in part by its list (scrolled half out of view); 39 toggle (no rectangle of its own; its row is tapped).
- sideways_phone: 1418 more than half cut off by its list (out of view); 398 under a dim layer (not live); 40 cut in part by its list (scrolled half out of view); 39 toggle (no rectangle of its own; its row is tapped).
- ipad: 1873 more than half cut off by its list (out of view); 442 under a dim layer (not live); 57 cut in part by its list (scrolled half out of view); 39 toggle (no rectangle of its own; its row is tapped).
- Overlays over a page: only what the layout itself holds. A prompt drawn over a page with a dim layer makes the page's controls dead (left out, as the tool does). An overlay that is its own layout (a tooltip, a toast, a banner over the HUD) is not laid over the page it would cover, so a clash between the two is not seen.
- Lists that scroll: a row or tile that is cut by its list in the picture's scroll position is left out (its seen part is an accident of the position). Rows wholly in view are in. Layouts with at least one list that scrolls: 354.
- Things with no rectangle: toggles (the row is tapped; the row is in). The touch stick and anything that is not an element with a role (a drag on the map, a swipe) has no rectangle in a layout and is not here.
- The live HUD in a real window is pinned to the safe box, not centred as a block; only the P column tries to speak for that.

## 3.1 upright_phone: 293 layouts with touch things, 1850 touch things

Smallest drawn side at the reference: 40 pt (chip All lands, role chip, 103 x 40, on codex_bestiary/focus_cell_upright_phone).

Smallest drawn side at the reference by role (pt, and how many things have that role): primary 56 (133), secondary 52 (270), small 40 (16), tab 52 (364), row 52 (504), chip 40 (33), pause 48 (50), iconbox 48 (216), icon 40 (5), slider 48 (22), stepper 40 (48), field 93 (4), seal 52 (185).

| s | smallest drawn side (real pt) | smallest hit side | layouts under 44 | layouts under 40 | P pieces: stopped at the edge, then into the margin | free side takes the rest: smallest, under 44, under 40 | list window: smallest, under 44, under 40 | the worst five things by the main column (hit side: the thing, where, in how many layouts, what stops it) |
|---|---|---|---|---|---|---|---|---|
| 0.6875 | 27.5 | 39.0 | 170 of 293 | 17 of 293 | 40.5, then 48.0 (50 pieces) | 39.0, 89, 17 | 39.0, 170, 17 | 39.0: seal 5 (seal, drawn 52 x 52), on land_view/featured_event_others_ambush_upright_phone and 16 more layouts, stopped top by "seal 8" 8 pt away, bottom by "seal 2" 1.5 pt away<br>40.5: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>40.5: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>40.5: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>41.2: UPGRADES (secondary, drawn 323 x 52), on defeat/defeat_boss_ring_upright_phone and 3 more layouts, stopped top by "RETRY" 8 pt away, bottom by "MAIN MENU" 8 pt away |
| 0.70 | 28.0 | 39.7 | 167 of 293 | 17 of 293 | 40.8, then 48.0 (50 pieces) | 39.7, 85, 17 | 39.7, 167, 17 | 39.7: seal 5 (seal, drawn 52 x 52), on land_view/featured_event_others_ambush_upright_phone and 16 more layouts, stopped top by "seal 8" 8 pt away, bottom by "seal 2" 1.5 pt away<br>40.8: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>40.8: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>40.8: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>42.0: UPGRADES (secondary, drawn 323 x 52), on defeat/defeat_boss_ring_upright_phone and 3 more layouts, stopped top by "RETRY" 8 pt away, bottom by "MAIN MENU" 8 pt away |
| 0.727 | 29.1 | 41.3 | 159 of 293 | 0 of 293 | 41.4, then 48.0 (50 pieces) | 41.3, 69, 0 | 41.3, 159, 0 | 41.3: seal 5 (seal, drawn 52 x 52), on land_view/featured_event_others_ambush_upright_phone and 16 more layouts, stopped top by "seal 8" 8 pt away, bottom by "seal 2" 1.5 pt away<br>41.4: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>41.4: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>41.4: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>42.9: chip All lands (chip, drawn 103 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab ARMOURY" 12 pt away |
| 0.75 | 30.0 | 42.0 | 112 of 293 | 0 of 293 | 42.0, then 48.0 (50 pieces) | 42.6, 17, 0 | 42.0, 113, 0 | 42.0: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>42.0: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>42.0: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>42.6: seal 5 (seal, drawn 52 x 52), on land_view/featured_event_others_ambush_upright_phone and 16 more layouts, stopped top by "seal 8" 8 pt away, bottom by "seal 2" 1.5 pt away<br>43.5: chip All lands (chip, drawn 103 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab ARMOURY" 12 pt away |
| 0.783 | 31.3 | 42.8 | 90 of 293 | 0 of 293 | 42.8, then 48.0 (50 pieces) | 47.0, 0, 0 | 42.8, 90, 0 | 42.8: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>42.8: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>42.8: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>44.4: chip All lands (chip, drawn 103 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab ARMOURY" 12 pt away<br>44.4: chip Borderland Keep (chip, drawn 174 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab BESTIARY" 12 pt away |
| 0.80 | 32.0 | 43.2 | 90 of 293 | 0 of 293 | 43.2, then 48.0 (50 pieces) | 48.0, 0, 0 | 43.2, 90, 0 | 43.2: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>43.2: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>43.2: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>44.8: chip All lands (chip, drawn 103 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab ARMOURY" 12 pt away<br>44.8: chip Borderland Keep (chip, drawn 174 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab BESTIARY" 12 pt away |
| 0.821 | 32.8 | 43.7 | 90 of 293 | 0 of 293 | 43.7, then 48.0 (50 pieces) | 48.0, 0, 0 | 43.7, 90, 0 | 43.7: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>43.7: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>43.7: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>45.3: chip All lands (chip, drawn 103 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab ARMOURY" 12 pt away<br>45.3: chip Borderland Keep (chip, drawn 174 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab BESTIARY" 12 pt away |
| 0.836 | 33.4 | 44.1 | 0 of 293 | 0 of 293 | 44.1, then 48.0 (50 pieces) | 48.0, 0, 0 | 44.1, 0, 0 | 44.1: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>44.1: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>44.1: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>45.7: chip All lands (chip, drawn 103 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab ARMOURY" 12 pt away<br>45.7: chip Borderland Keep (chip, drawn 174 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab BESTIARY" 12 pt away |
| 0.871 | 34.8 | 44.9 | 0 of 293 | 0 of 293 | 44.9, then 48.0 (50 pieces) | 48.0, 0, 0 | 44.9, 0, 0 | 44.9: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>44.9: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>44.9: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>46.6: chip All lands (chip, drawn 103 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab ARMOURY" 12 pt away<br>46.6: chip Borderland Keep (chip, drawn 174 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab BESTIARY" 12 pt away |
| 0.916 | 36.6 | 46.0 | 0 of 293 | 0 of 293 | 46.0, then 48.0 (50 pieces) | 48.0, 0, 0 | 46.0, 0, 0 | 46.0: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, stopped right by the block's edge<br>46.0: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_upright_phone and 21 more layouts of 3 screens, stopped left by the block's edge<br>46.0: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_upright_phone and 17 more layouts of 3 screens, stopped right by the block's edge<br>47.8: chip All lands (chip, drawn 103 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab ARMOURY" 12 pt away<br>47.8: chip Borderland Keep (chip, drawn 174 x 40), on codex_bestiary/focus_cell_upright_phone and 3 more layouts, stopped top by "tab BESTIARY" 12 pt away |
| 1.00 | 40.0 | 48.0 | 0 of 293 | 0 of 293 | 48.0, then 48.0 (50 pieces) | 48.0, 0, 0 | 48.0, 0, 0 | 48.0: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_upright_phone and 49 more layouts of 11 screens, nothing stops it<br>48.0: Back (iconbox, drawn 48 x 48), on codex_achievements/list_save_a_upright_phone and 121 more layouts of 13 screens, nothing stops it<br>48.0: chip Weapons (chip, drawn 85 x 44), on codex_armoury/early_upright_phone and 5 more layouts, nothing stops it<br>48.0: chip Evolved Forms (chip, drawn 77 x 44), on codex_armoury/early_upright_phone and 5 more layouts, nothing stops it<br>48.0: chip Relics (chip, drawn 62 x 44), on codex_armoury/early_upright_phone and 5 more layouts, nothing stops it |

By screen (smallest hit side over the screen's layouts, and how many of its layouts fall under 44):

| screen | layouts | touch things | smallest drawn at s = 1 | hit at 1.0 | hit at 0.916 | hit at 0.836 | hit at 0.75 | hit at 0.6875 | under 44 at 0.916 | under 44 at 0.836 | under 44 at 0.75 | under 44 at 0.6875 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| abandon_confirm | 3 | 6 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| banish_confirm | 2 | 4 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| boss_bar | 12 | 12 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 12 | 12 |
| boss_warning | 6 | 6 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 6 | 6 |
| buy_confirm | 7 | 14 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| campaign_ending | 1 | 1 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| chest | 14 | 17 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| codex_achievements | 4 | 16 | 48 | 48.0 | 48.0 | 48.0 | 48.0 | 47.4 | 0 | 0 | 0 | 0 |
| codex_armoury | 6 | 120 | 44 | 48.0 | 48.0 | 47.0 | 44.6 | 41.6 | 0 | 0 | 0 | 6 |
| codex_bestiary | 9 | 91 | 40 | 48.0 | 47.8 | 45.7 | 43.5 | 41.9 | 0 | 0 | 5 | 5 |
| controller_lost | 2 | 3 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| credits | 4 | 5 | 48 | 48.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| defeat | 5 | 15 | 52 | 52.0 | 48.0 | 48.0 | 45.0 | 41.2 | 0 | 0 | 0 | 4 |
| delete_save | 2 | 4 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| end_run_confirm | 1 | 2 | 52 | 52.0 | 48.0 | 48.0 | 46.5 | 44.6 | 0 | 0 | 0 | 0 |
| evolution | 5 | 5 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| evolve_fuse_choice | 5 | 12 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 46.9 | 0 | 0 | 0 | 0 |
| found_banner | 1 | 1 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| fusion | 4 | 4 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| hud | 16 | 16 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 16 | 16 |
| import_save | 6 | 16 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| land_rules | 7 | 7 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 7 | 7 |
| land_view | 17 | 203 | 48 | 48.0 | 47.8 | 45.7 | 42.6 | 39.0 | 0 | 0 | 17 | 17 |
| leave_prompt | 2 | 8 | 40 | 48.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| level_up | 16 | 111 | 52 | 52.0 | 48.0 | 48.0 | 45.2 | 41.4 | 0 | 0 | 0 | 9 |
| loadout | 6 | 100 | 40 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 6 | 6 |
| main_menu | 10 | 66 | 40 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 10 | 10 |
| mount_won | 4 | 4 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| outfitter | 9 | 141 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 9 | 9 |
| pause | 5 | 30 | 52 | 52.0 | 48.0 | 48.0 | 46.5 | 44.6 | 0 | 0 | 0 | 0 |
| post_revive | 1 | 1 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| refund_confirm | 2 | 4 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| restart_confirm | 2 | 3 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| resume_panel | 6 | 17 | 40 | 48.0 | 48.0 | 48.0 | 46.5 | 44.6 | 0 | 0 | 0 | 0 |
| revive_prompt | 1 | 3 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| save_notices | 6 | 52 | 40 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 2 | 6 |
| settings | 22 | 265 | 40 | 48.0 | 48.0 | 47.4 | 45.0 | 41.2 | 0 | 0 | 0 | 22 |
| stable | 9 | 95 | 40 | 48.0 | 48.0 | 48.0 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| store | 17 | 199 | 48 | 48.0 | 48.0 | 48.0 | 46.5 | 43.7 | 0 | 0 | 0 | 1 |
| teach_captions | 7 | 19 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 3 | 3 |
| title | 7 | 17 | 40 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 7 | 7 |
| upgrades | 9 | 66 | 48 | 48.0 | 48.0 | 48.0 | 45.0 | 41.2 | 0 | 0 | 0 | 6 |
| victory | 6 | 24 | 52 | 52.0 | 48.0 | 48.0 | 45.0 | 41.2 | 0 | 0 | 0 | 6 |
| world_map | 7 | 45 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 7 | 7 |

## 3.2 sideways_phone: 285 layouts with touch things, 1700 touch things

Smallest drawn side at the reference: 40 pt (chip All lands, role chip, 99 x 40, on codex_bestiary/focus_cell_sideways_phone).

Smallest drawn side at the reference by role (pt, and how many things have that role): primary 52 (123), secondary 52 (268), small 40 (16), tab 52 (348), row 48 (490), chip 40 (40), pause 48 (51), iconbox 48 (195), icon 40 (5), slider 48 (14), stepper 40 (32), field 93 (4), seal 52 (114).

| s | smallest drawn side (real pt) | smallest hit side | layouts under 44 | layouts under 40 | P pieces: stopped at the edge, then into the margin | free side takes the rest: smallest, under 44, under 40 | list window: smallest, under 44, under 40 | the worst five things by the main column (hit side: the thing, where, in how many layouts, what stops it) |
|---|---|---|---|---|---|---|---|---|
| 0.6875 | 27.5 | 37.1 | 220 of 285 | 57 of 285 | 40.5, then 48.0 (51 pieces) | 37.1, 93, 57 | 37.1, 220, 68 | 37.1: Touch stick size stepper, left arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>37.1: Touch stick size stepper, right arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, right arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>37.8: Back (iconbox, drawn 48 x 48), on store/focus_tab_stock_buy_sideways_phone and 13 more layouts, stopped top by the block's edge, bottom by "tab WEAPONS" 10 pt away<br>38.5: tool skip (secondary, drawn 158 x 52), on level_up/hand_fallback_only_sideways_phone and 17 more layouts of 2 screens, stopped top by "tool banish" 8 pt away, bottom by the block's edge<br>38.5: tile mount Giant Boar (row, drawn 48 x 52), on loadout/focus_ride_out_sideways_phone and 3 more layouts, stopped left by "tile mount Destrier" 8 pt away, right by "tile mount War Wolf" 8 pt away |
| 0.70 | 28.0 | 37.8 | 220 of 285 | 57 of 285 | 40.8, then 48.0 (51 pieces) | 37.8, 84, 57 | 37.8, 220, 66 | 37.8: Touch stick size stepper, left arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>37.8: Touch stick size stepper, right arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, right arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>38.5: Back (iconbox, drawn 48 x 48), on store/focus_tab_stock_buy_sideways_phone and 13 more layouts, stopped top by the block's edge, bottom by "tab WEAPONS" 10 pt away<br>39.2: tile mount Giant Boar (row, drawn 48 x 52), on loadout/focus_ride_out_sideways_phone and 3 more layouts, stopped left by "tile mount Destrier" 8 pt away, right by "tile mount War Wolf" 8 pt away<br>39.2: tile mount War Wolf (row, drawn 48 x 52), on loadout/focus_ride_out_sideways_phone and 3 more layouts, stopped left by "tile mount Giant Boar" 8 pt away, right by "tile mount Aurochs" 8 pt away |
| 0.727 | 29.1 | 39.3 | 206 of 285 | 16 of 285 | 41.4, then 48.0 (51 pieces) | 39.3, 79, 16 | 39.3, 211, 17 | 39.3: Touch stick size stepper, left arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>39.3: Touch stick size stepper, right arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, right arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>40.0: Back (iconbox, drawn 48 x 48), on store/focus_tab_stock_buy_sideways_phone and 13 more layouts, stopped top by the block's edge, bottom by "tab WEAPONS" 10 pt away<br>40.7: Danger mark colour stepper, left arrow (stepper, drawn 40 x 40), on settings/group_danger_sideways_phone, stopped top by "tab Controls" 20 pt away, bottom by "row Highlight enemy attacks" 12 pt away<br>40.7: Danger mark colour stepper, right arrow (stepper, drawn 40 x 40), on settings/group_danger_sideways_phone, stopped top by "tab Save" 20 pt away, bottom by "row Highlight enemy attacks" 12 pt away |
| 0.75 | 30.0 | 40.5 | 204 of 285 | 0 of 285 | 42.0, then 48.0 (51 pieces) | 40.5, 57, 0 | 40.5, 211, 0 | 40.5: Touch stick size stepper, left arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>41.2: Back (iconbox, drawn 48 x 48), on store/focus_tab_stock_buy_sideways_phone and 13 more layouts, stopped top by the block's edge, bottom by "tab WEAPONS" 10 pt away<br>42.0: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_sideways_phone and 50 more layouts of 11 screens, stopped right by the block's edge<br>42.0: tool skip (secondary, drawn 158 x 52), on level_up/hand_fallback_only_sideways_phone and 17 more layouts of 2 screens, stopped top by "tool banish" 8 pt away, bottom by the block's edge<br>42.0: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_sideways_phone and 19 more layouts of 3 screens, stopped left by the block's edge |
| 0.783 | 31.3 | 42.3 | 130 of 285 | 0 of 285 | 42.8, then 48.0 (51 pieces) | 42.3, 44, 0 | 42.3, 139, 0 | 42.3: Touch stick size stepper, left arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>42.8: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_sideways_phone and 50 more layouts of 11 screens, stopped right by the block's edge<br>42.8: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_sideways_phone and 19 more layouts of 3 screens, stopped left by the block's edge<br>42.8: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_sideways_phone and 19 more layouts of 3 screens, stopped right by the block's edge<br>43.1: Back (iconbox, drawn 48 x 48), on store/focus_tab_stock_buy_sideways_phone and 13 more layouts, stopped top by the block's edge, bottom by "tab WEAPONS" 10 pt away |
| 0.80 | 32.0 | 43.2 | 93 of 285 | 0 of 285 | 43.2, then 48.0 (51 pieces) | 43.2, 2, 0 | 43.2, 94, 0 | 43.2: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_sideways_phone and 50 more layouts of 11 screens, stopped right by the block's edge<br>43.2: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_sideways_phone and 19 more layouts of 3 screens, stopped left by the block's edge<br>43.2: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_sideways_phone and 19 more layouts of 3 screens, stopped right by the block's edge<br>43.2: Touch stick size stepper, left arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>44.0: Back (iconbox, drawn 48 x 48), on store/focus_tab_stock_buy_sideways_phone and 13 more layouts, stopped top by the block's edge, bottom by "tab WEAPONS" 10 pt away |
| 0.821 | 32.8 | 43.7 | 91 of 285 | 0 of 285 | 43.7, then 48.0 (51 pieces) | 44.3, 0, 0 | 43.7, 91, 0 | 43.7: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_sideways_phone and 50 more layouts of 11 screens, stopped right by the block's edge<br>43.7: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_sideways_phone and 19 more layouts of 3 screens, stopped left by the block's edge<br>43.7: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_sideways_phone and 19 more layouts of 3 screens, stopped right by the block's edge<br>44.3: Touch stick size stepper, left arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>45.2: Back (iconbox, drawn 48 x 48), on store/focus_tab_stock_buy_sideways_phone and 13 more layouts, stopped top by the block's edge, bottom by "tab WEAPONS" 10 pt away |
| 0.836 | 33.4 | 44.1 | 0 of 285 | 0 of 285 | 44.1, then 48.0 (51 pieces) | 45.1, 0, 0 | 44.1, 0, 0 | 44.1: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_sideways_phone and 50 more layouts of 11 screens, stopped right by the block's edge<br>44.1: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_sideways_phone and 19 more layouts of 3 screens, stopped left by the block's edge<br>44.1: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_sideways_phone and 19 more layouts of 3 screens, stopped right by the block's edge<br>45.1: Touch stick size stepper, left arrow (stepper, drawn 40 x 40), on settings/controls_touch_only_sideways_phone and 1 more layouts, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away<br>45.7: Back (iconbox, drawn 48 x 48), on codex_achievements/list_save_a_sideways_phone and 60 more layouts of 7 screens, stopped top by the block's edge |
| 0.871 | 34.8 | 44.9 | 0 of 285 | 0 of 285 | 44.9, then 48.0 (51 pieces) | 47.0, 0, 0 | 44.9, 0, 0 | 44.9: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_sideways_phone and 50 more layouts of 11 screens, stopped right by the block's edge<br>44.9: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_sideways_phone and 19 more layouts of 3 screens, stopped left by the block's edge<br>44.9: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_sideways_phone and 19 more layouts of 3 screens, stopped right by the block's edge<br>46.6: Skip (secondary, drawn 125 x 52), on chest/chest_burst_sideways_phone and 13 more layouts of 4 screens, stopped bottom by the block's edge<br>46.6: COLLECT (primary, drawn 272 x 52), on chest/chest_focus_collect_sideways_phone and 3 more layouts of 2 screens, stopped bottom by the block's edge |
| 0.916 | 36.6 | 46.0 | 0 of 285 | 0 of 285 | 46.0, then 48.0 (51 pieces) | 48.0, 0, 0 | 46.0, 0, 0 | 46.0: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_sideways_phone and 50 more layouts of 11 screens, stopped right by the block's edge<br>46.0: Back (iconbox, drawn 48 x 48), on loadout/focus_ride_out_sideways_phone and 19 more layouts of 3 screens, stopped left by the block's edge<br>46.0: Settings (iconbox, drawn 48 x 48), on main_menu/after_abandon_sideways_phone and 19 more layouts of 3 screens, stopped right by the block's edge<br>47.8: Skip (secondary, drawn 125 x 52), on chest/chest_burst_sideways_phone and 13 more layouts of 4 screens, stopped bottom by the block's edge<br>47.8: COLLECT (primary, drawn 272 x 52), on chest/chest_focus_collect_sideways_phone and 3 more layouts of 2 screens, stopped bottom by the block's edge |
| 1.00 | 40.0 | 48.0 | 0 of 285 | 0 of 285 | 48.0, then 48.0 (51 pieces) | 48.0, 0, 0 | 48.0, 0, 0 | 48.0: Pause (pause, drawn 48 x 48, P), on boss_bar/bar_dread_sideways_phone and 50 more layouts of 11 screens, nothing stops it<br>48.0: Back (iconbox, drawn 48 x 48), on codex_achievements/list_save_a_sideways_phone and 110 more layouts of 13 screens, nothing stops it<br>48.0: chip Weapons (chip, drawn 85 x 44), on codex_armoury/early_sideways_phone and 4 more layouts, nothing stops it<br>48.0: chip Evolved Forms (chip, drawn 77 x 44), on codex_armoury/early_sideways_phone and 4 more layouts, nothing stops it<br>48.0: chip Relics (chip, drawn 62 x 44), on codex_armoury/early_sideways_phone and 4 more layouts, nothing stops it |

By screen (smallest hit side over the screen's layouts, and how many of its layouts fall under 44):

| screen | layouts | touch things | smallest drawn at s = 1 | hit at 1.0 | hit at 0.916 | hit at 0.836 | hit at 0.75 | hit at 0.6875 | under 44 at 0.916 | under 44 at 0.836 | under 44 at 0.75 | under 44 at 0.6875 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| abandon_confirm | 3 | 6 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| banish_confirm | 2 | 4 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| boss_bar | 12 | 12 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 12 | 12 |
| boss_warning | 6 | 6 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 6 | 6 |
| buy_confirm | 7 | 14 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| campaign_ending | 1 | 1 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| chest | 14 | 17 | 52 | 52.0 | 47.8 | 45.7 | 43.5 | 41.9 | 0 | 0 | 14 | 14 |
| codex_achievements | 4 | 31 | 48 | 48.0 | 47.8 | 45.7 | 43.5 | 41.9 | 0 | 0 | 4 | 4 |
| codex_armoury | 5 | 119 | 44 | 48.0 | 47.8 | 45.7 | 43.5 | 41.4 | 0 | 0 | 5 | 5 |
| codex_bestiary | 9 | 96 | 40 | 48.0 | 47.8 | 45.7 | 42.8 | 39.2 | 0 | 0 | 9 | 9 |
| controller_lost | 2 | 3 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| credits | 4 | 5 | 48 | 48.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| defeat | 6 | 18 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| delete_save | 2 | 4 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| end_run_confirm | 1 | 2 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| evolution | 5 | 5 | 52 | 52.0 | 47.8 | 45.7 | 43.5 | 41.9 | 0 | 0 | 5 | 5 |
| evolve_fuse_choice | 5 | 12 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| found_banner | 1 | 1 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| fusion | 4 | 4 | 52 | 52.0 | 47.8 | 45.7 | 43.5 | 41.9 | 0 | 0 | 4 | 4 |
| hud | 16 | 16 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 16 | 16 |
| import_save | 6 | 16 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| land_rules | 7 | 7 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 7 | 7 |
| land_view | 10 | 119 | 48 | 48.0 | 47.8 | 45.7 | 43.5 | 41.9 | 0 | 0 | 10 | 10 |
| leave_prompt | 2 | 8 | 40 | 48.0 | 48.0 | 48.0 | 46.9 | 45.0 | 0 | 0 | 0 | 0 |
| level_up | 16 | 111 | 52 | 52.0 | 47.8 | 45.7 | 42.0 | 38.5 | 0 | 0 | 16 | 16 |
| loadout | 5 | 62 | 40 | 48.0 | 46.0 | 44.1 | 42.0 | 38.5 | 0 | 0 | 5 | 5 |
| main_menu | 12 | 79 | 40 | 48.0 | 46.0 | 44.1 | 42.0 | 38.5 | 0 | 0 | 12 | 12 |
| mount_won | 4 | 4 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| outfitter | 8 | 133 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 39.2 | 0 | 0 | 8 | 8 |
| pause | 4 | 24 | 52 | 52.0 | 48.0 | 48.0 | 45.8 | 41.9 | 0 | 0 | 0 | 2 |
| post_revive | 1 | 1 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| refund_confirm | 2 | 4 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| restart_confirm | 2 | 3 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| resume_panel | 6 | 57 | 40 | 48.0 | 48.0 | 48.0 | 47.6 | 45.4 | 0 | 0 | 0 | 0 |
| revive_prompt | 1 | 3 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 1 | 1 |
| save_notices | 6 | 41 | 40 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 2 | 4 |
| settings | 23 | 240 | 40 | 48.0 | 47.8 | 45.1 | 40.5 | 37.1 | 0 | 0 | 9 | 21 |
| stable | 9 | 89 | 40 | 48.0 | 47.8 | 45.7 | 43.5 | 41.9 | 0 | 0 | 9 | 9 |
| store | 15 | 163 | 48 | 48.0 | 47.8 | 45.7 | 41.2 | 37.8 | 0 | 0 | 15 | 15 |
| teach_captions | 8 | 20 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 38.5 | 0 | 0 | 8 | 8 |
| title | 7 | 17 | 40 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 7 | 7 |
| upgrades | 9 | 60 | 48 | 48.0 | 47.8 | 45.7 | 43.5 | 41.2 | 0 | 0 | 9 | 9 |
| victory | 6 | 24 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| world_map | 7 | 39 | 48 | 48.0 | 46.0 | 44.1 | 42.0 | 40.5 | 0 | 0 | 7 | 7 |

## 3.3 ipad: 287 layouts with touch things, 2100 touch things

Smallest drawn side at the reference: 40 pt (Close, role icon, 40 x 40, on resume_panel/boss_note_ipad).

Smallest drawn side at the reference by role (pt, and how many things have that role): primary 80 (120), secondary 64 (287), small 48 (74), tab 64 (351), row 52 (682), chip 52 (56), pause 64 (48), iconbox 56 (201), icon 40 (4), slider 48 (27), stepper 44 (98), field 112 (4), seal 52 (148).

| s | smallest drawn side (real pt) | smallest hit side | layouts under 44 | layouts under 40 | P pieces: stopped at the edge, then into the margin | free side takes the rest: smallest, under 44, under 40 | list window: smallest, under 44, under 40 | the worst five things by the main column (hit side: the thing, where, in how many layouts, what stops it) |
|---|---|---|---|---|---|---|---|---|
| 0.6875 | 27.5 | 40.6 | 27 of 287 | 0 of 287 | 46.0, then 48.0 (48 pieces) | 40.6, 24, 0 | 40.2, 30, 0 | 40.6: Controller dead zone slider (slider, drawn 240 x 48), on settings/group_controls_touch_ipad, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away<br>40.9: Damage numbers stepper, left arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped top by "Reduce motion stepper, left arrow" 18 pt away, bottom by "row Guide arrows" 13 pt away<br>40.9: Damage numbers stepper, right arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped top by "Reduce motion stepper, right arrow" 18 pt away, bottom by "row Guide arrows" 13 pt away<br>41.6: Effect brightness slider (slider, drawn 240 x 48), on save_notices/cannot_save_banner_ipad and 5 more layouts of 2 screens, stopped top by "row Blood" 11 pt away, bottom by "Screen shake slider" 14 pt away<br>41.6: Touch stick sensitivity slider (slider, drawn 240 x 48), on settings/group_controls_touch_ipad, stopped top by "Touch stick dead zone slider" 14 pt away, bottom by "row Right-stick facing" 11 pt away |
| 0.70 | 28.0 | 41.3 | 18 of 287 | 0 of 287 | 46.4, then 48.0 (48 pieces) | 41.3, 15, 0 | 40.8, 21, 0 | 41.3: Controller dead zone slider (slider, drawn 240 x 48), on settings/group_controls_touch_ipad, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away<br>41.6: Damage numbers stepper, left arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped top by "Reduce motion stepper, left arrow" 18 pt away, bottom by "row Guide arrows" 13 pt away<br>41.6: Damage numbers stepper, right arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped top by "Reduce motion stepper, right arrow" 18 pt away, bottom by "row Guide arrows" 13 pt away<br>42.3: Effect brightness slider (slider, drawn 240 x 48), on save_notices/cannot_save_banner_ipad and 5 more layouts of 2 screens, stopped top by "row Blood" 11 pt away, bottom by "Screen shake slider" 14 pt away<br>42.3: Touch stick sensitivity slider (slider, drawn 240 x 48), on settings/group_controls_touch_ipad, stopped top by "Touch stick dead zone slider" 14 pt away, bottom by "row Right-stick facing" 11 pt away |
| 0.727 | 29.1 | 42.9 | 13 of 287 | 0 of 287 | 47.3, then 48.0 (48 pieces) | 42.9, 13, 0 | 41.4, 17, 0 | 42.9: Controller dead zone slider (slider, drawn 240 x 48), on settings/group_controls_touch_ipad, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away<br>43.3: Damage numbers stepper, left arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped top by "Reduce motion stepper, left arrow" 18 pt away, bottom by "row Guide arrows" 13 pt away<br>43.3: Damage numbers stepper, right arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped top by "Reduce motion stepper, right arrow" 18 pt away, bottom by "row Guide arrows" 13 pt away<br>44.0: Effect brightness slider (slider, drawn 240 x 48), on save_notices/cannot_save_banner_ipad and 5 more layouts of 2 screens, stopped top by "row Blood" 11 pt away, bottom by "Screen shake slider" 14 pt away<br>44.0: Touch stick sensitivity slider (slider, drawn 240 x 48), on settings/group_controls_touch_ipad, stopped top by "Touch stick dead zone slider" 14 pt away, bottom by "row Right-stick facing" 11 pt away |
| 0.75 | 30.0 | 44.2 | 0 of 287 | 0 of 287 | 48.0, then 48.0 (48 pieces) | 44.2, 0, 0 | 42.0, 3, 0 | 44.2: Controller dead zone slider (slider, drawn 240 x 48), on settings/group_controls_touch_ipad, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away<br>44.6: Damage numbers stepper, left arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped top by "Reduce motion stepper, left arrow" 18 pt away, bottom by "row Guide arrows" 13 pt away<br>44.6: Damage numbers stepper, right arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped top by "Reduce motion stepper, right arrow" 18 pt away, bottom by "row Guide arrows" 13 pt away<br>45.4: Effect brightness slider (slider, drawn 240 x 48), on save_notices/cannot_save_banner_ipad and 5 more layouts of 2 screens, stopped top by "row Blood" 11 pt away, bottom by "Screen shake slider" 14 pt away<br>45.4: Touch stick sensitivity slider (slider, drawn 240 x 48), on settings/group_controls_touch_ipad, stopped top by "Touch stick dead zone slider" 14 pt away, bottom by "row Right-stick facing" 11 pt away |
| 0.783 | 31.3 | 46.2 | 0 of 287 | 0 of 287 | 50.1, then 50.1 (48 pieces) | 46.2, 0, 0 | 42.8, 3, 0 | 46.2: Controller dead zone slider (slider, drawn 240 x 48), on settings/group_controls_touch_ipad, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away<br>46.3: Damage numbers stepper, left arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped bottom by "row Guide arrows" 13 pt away<br>46.3: Damage numbers stepper, right arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped bottom by "row Guide arrows" 13 pt away<br>46.3: Button prompts stepper, left arrow (stepper, drawn 44 x 44), on settings/group_controls_touch_ipad, stopped top by "row Controller vibration" 13 pt away<br>46.3: Button prompts stepper, right arrow (stepper, drawn 44 x 44), on settings/group_controls_touch_ipad, stopped top by "row Controller vibration" 13 pt away |
| 0.80 | 32.0 | 46.8 | 0 of 287 | 0 of 287 | 51.2, then 51.2 (48 pieces) | 47.2, 0, 0 | 43.2, 3, 0 | 46.8: Damage numbers stepper, left arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped bottom by "row Guide arrows" 13 pt away<br>46.8: Damage numbers stepper, right arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped bottom by "row Guide arrows" 13 pt away<br>46.8: Button prompts stepper, left arrow (stepper, drawn 44 x 44), on settings/group_controls_touch_ipad, stopped top by "row Controller vibration" 13 pt away<br>46.8: Button prompts stepper, right arrow (stepper, drawn 44 x 44), on settings/group_controls_touch_ipad, stopped top by "row Controller vibration" 13 pt away<br>46.8: Danger mark colour stepper, left arrow (stepper, drawn 44 x 44), on settings/group_danger_ipad, stopped bottom by "row Highlight enemy attacks" 13 pt away |
| 0.821 | 32.8 | 47.4 | 0 of 287 | 0 of 287 | 52.5, then 52.5 (48 pieces) | 48.0, 0, 0 | 43.7, 3, 0 | 47.4: Damage numbers stepper, left arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped bottom by "row Guide arrows" 13 pt away<br>47.4: Damage numbers stepper, right arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped bottom by "row Guide arrows" 13 pt away<br>47.4: Button prompts stepper, left arrow (stepper, drawn 44 x 44), on settings/group_controls_touch_ipad, stopped top by "row Controller vibration" 13 pt away<br>47.4: Button prompts stepper, right arrow (stepper, drawn 44 x 44), on settings/group_controls_touch_ipad, stopped top by "row Controller vibration" 13 pt away<br>47.4: Danger mark colour stepper, left arrow (stepper, drawn 44 x 44), on settings/group_danger_ipad, stopped bottom by "row Highlight enemy attacks" 13 pt away |
| 0.836 | 33.4 | 47.8 | 0 of 287 | 0 of 287 | 53.5, then 53.5 (48 pieces) | 48.0, 0, 0 | 44.1, 0, 0 | 47.8: Damage numbers stepper, left arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped bottom by "row Guide arrows" 13 pt away<br>47.8: Damage numbers stepper, right arrow (stepper, drawn 44 x 44), on save_notices/controller_lost_menu_ipad and 6 more layouts of 2 screens, stopped bottom by "row Guide arrows" 13 pt away<br>47.8: Button prompts stepper, left arrow (stepper, drawn 44 x 44), on settings/group_controls_touch_ipad, stopped top by "row Controller vibration" 13 pt away<br>47.8: Button prompts stepper, right arrow (stepper, drawn 44 x 44), on settings/group_controls_touch_ipad, stopped top by "row Controller vibration" 13 pt away<br>47.8: Danger mark colour stepper, left arrow (stepper, drawn 44 x 44), on settings/group_danger_ipad, stopped bottom by "row Highlight enemy attacks" 13 pt away |
| 0.871 | 34.8 | 48.0 | 0 of 287 | 0 of 287 | 55.7, then 55.7 (48 pieces) | 48.0, 0, 0 | 44.9, 0, 0 | 48.0: chip All lands (chip, drawn 142 x 52), on codex_bestiary/elite_entry_ipad and 8 more layouts, nothing stops it<br>48.0: chip Borderland Keep (chip, drawn 244 x 52), on codex_bestiary/elite_entry_ipad and 8 more layouts, nothing stops it<br>48.0: chip Blackwood Weald (chip, drawn 250 x 52), on codex_bestiary/elite_entry_ipad and 8 more layouts, nothing stops it<br>48.0: chip Blighted Mire (chip, drawn 206 x 52), on codex_bestiary/elite_entry_ipad and 8 more layouts, nothing stops it<br>48.0: Retry save (small, drawn 149 x 48), on leave_prompt/leave_save_failed_ipad and 4 more layouts of 4 screens, nothing stops it |
| 0.916 | 36.6 | 48.0 | 0 of 287 | 0 of 287 | 58.6, then 58.6 (48 pieces) | 48.0, 0, 0 | 46.0, 0, 0 | 48.0: chip All lands (chip, drawn 142 x 52), on codex_bestiary/elite_entry_ipad and 8 more layouts, nothing stops it<br>48.0: chip Borderland Keep (chip, drawn 244 x 52), on codex_bestiary/elite_entry_ipad and 8 more layouts, nothing stops it<br>48.0: chip Blackwood Weald (chip, drawn 250 x 52), on codex_bestiary/elite_entry_ipad and 8 more layouts, nothing stops it<br>48.0: chip Blighted Mire (chip, drawn 206 x 52), on codex_bestiary/elite_entry_ipad and 8 more layouts, nothing stops it<br>48.0: Retry save (small, drawn 149 x 48), on leave_prompt/leave_save_failed_ipad and 4 more layouts of 4 screens, nothing stops it |
| 1.00 | 40.0 | 48.0 | 0 of 287 | 0 of 287 | 64.0, then 64.0 (48 pieces) | 48.0, 0, 0 | 48.0, 0, 0 | 48.0: Retry save (small, drawn 149 x 48), on leave_prompt/leave_save_failed_ipad and 4 more layouts of 4 screens, nothing stops it<br>48.0: Export code (small, drawn 168 x 48), on leave_prompt/leave_save_failed_ipad and 4 more layouts of 4 screens, nothing stops it<br>48.0: BUY Pyre Nova (small, drawn 78 x 48), on loadout/save_b_found_ipad, nothing stops it<br>48.0: BUY Rune Stones (small, drawn 78 x 48), on loadout/save_b_found_ipad, nothing stops it<br>48.0: Take over (small, drawn 141 x 48), on main_menu/second_tab_ipad and 3 more layouts of 3 screens, nothing stops it |

By screen (smallest hit side over the screen's layouts, and how many of its layouts fall under 44):

| screen | layouts | touch things | smallest drawn at s = 1 | hit at 1.0 | hit at 0.916 | hit at 0.836 | hit at 0.75 | hit at 0.6875 | under 44 at 0.916 | under 44 at 0.836 | under 44 at 0.75 | under 44 at 0.6875 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| abandon_confirm | 3 | 6 | 80 | 80.0 | 73.3 | 66.9 | 60.0 | 55.0 | 0 | 0 | 0 | 0 |
| banish_confirm | 2 | 4 | 68 | 68.0 | 62.3 | 56.8 | 51.0 | 48.0 | 0 | 0 | 0 | 0 |
| boss_bar | 12 | 12 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| boss_warning | 6 | 6 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| buy_confirm | 7 | 14 | 80 | 80.0 | 73.3 | 66.9 | 60.0 | 55.0 | 0 | 0 | 0 | 0 |
| campaign_ending | 1 | 1 | 88 | 88.0 | 80.6 | 73.6 | 66.0 | 60.5 | 0 | 0 | 0 | 0 |
| chest | 14 | 17 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| codex_achievements | 3 | 12 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| codex_armoury | 5 | 164 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| codex_bestiary | 9 | 105 | 52 | 52.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| controller_lost | 2 | 3 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| credits | 4 | 5 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| defeat | 6 | 18 | 68 | 68.0 | 62.3 | 56.8 | 51.0 | 48.0 | 0 | 0 | 0 | 0 |
| delete_save | 2 | 4 | 68 | 68.0 | 62.3 | 56.8 | 51.0 | 48.0 | 0 | 0 | 0 | 0 |
| end_run_confirm | 1 | 2 | 80 | 80.0 | 73.3 | 66.9 | 60.0 | 55.0 | 0 | 0 | 0 | 0 |
| evolution | 5 | 5 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| evolve_fuse_choice | 5 | 13 | 68 | 68.0 | 62.3 | 56.8 | 51.0 | 48.0 | 0 | 0 | 0 | 0 |
| found_banner | 1 | 1 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| fusion | 4 | 4 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| hud | 14 | 14 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| import_save | 6 | 16 | 80 | 80.0 | 73.3 | 66.9 | 60.0 | 55.0 | 0 | 0 | 0 | 0 |
| land_rules | 7 | 7 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| land_view | 10 | 119 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| leave_prompt | 2 | 8 | 48 | 48.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| level_up | 16 | 112 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| loadout | 4 | 70 | 48 | 48.0 | 48.0 | 48.0 | 46.5 | 44.6 | 0 | 0 | 0 | 0 |
| main_menu | 12 | 79 | 48 | 48.0 | 48.0 | 48.0 | 48.0 | 46.9 | 0 | 0 | 0 | 0 |
| mount_won | 4 | 4 | 80 | 80.0 | 73.3 | 66.9 | 60.0 | 55.0 | 0 | 0 | 0 | 0 |
| outfitter | 8 | 152 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| pause | 4 | 24 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| post_revive | 1 | 1 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| refund_confirm | 2 | 4 | 80 | 80.0 | 73.3 | 66.9 | 60.0 | 55.0 | 0 | 0 | 0 | 0 |
| remap_keys | 9 | 80 | 48 | 48.0 | 48.0 | 48.0 | 46.5 | 44.3 | 0 | 0 | 0 | 0 |
| restart_confirm | 2 | 3 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| resume_panel | 5 | 14 | 40 | 48.0 | 48.0 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| revive_prompt | 1 | 3 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| save_notices | 6 | 63 | 44 | 48.0 | 48.0 | 47.8 | 44.6 | 40.9 | 0 | 0 | 0 | 2 |
| settings | 23 | 323 | 44 | 48.0 | 48.0 | 47.8 | 44.2 | 40.6 | 0 | 0 | 0 | 16 |
| stable | 9 | 163 | 44 | 48.0 | 48.0 | 48.0 | 47.2 | 43.3 | 0 | 0 | 0 | 9 |
| store | 15 | 195 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| teach_captions | 7 | 19 | 64 | 64.0 | 58.6 | 53.5 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| title | 7 | 17 | 48 | 48.0 | 48.0 | 48.0 | 48.0 | 46.0 | 0 | 0 | 0 | 0 |
| upgrades | 9 | 84 | 56 | 56.0 | 51.3 | 48.0 | 48.0 | 48.0 | 0 | 0 | 0 | 0 |
| victory | 6 | 24 | 68 | 68.0 | 62.3 | 56.8 | 51.0 | 48.0 | 0 | 0 | 0 | 0 |
| world_map | 6 | 106 | 52 | 52.0 | 48.0 | 48.0 | 46.5 | 44.6 | 0 | 0 | 0 | 0 |

## 4. The files

- `TOUCH_rects.tsv`: every touch thing of every layout: its drawn rectangle at the reference, the tool's touch rectangle, its marks, and its hit side at each s.
- `TOUCH_layouts.tsv`: one line per layout: how many touch things, the smallest drawn side and the smallest hit side at each s, and which thing it is.
- `TOUCH_min.json`: the smallest drawn side per family, read by `bestfit_p2c141.py` for part 7 of `TABLE.md`.

## 5. The hit rule as ruling P2C-141 (f) lays it (asked by the lead at 12:36 PM MT, December 1, 2026)

Every number here is MEASURED by `touch_p2c141.py` on the same layouts as above.

The rule as built: the drawn box times s, grown to 48 real pt on each axis where it is less, evenly to both sides; a side stops at the midline to the nearest other touch thing on that side and at the window's edge less the system's inset (so it may enter the family's own margin and the room beside a block); what a stopped side cannot give, the other side gives as far as its own stop lets it. A control inside a control does not stop it. Left out as in part 2: things under a dim layer, things cut by a list, toggles.

Three windows:

- REFERENCE-SHAPED: the family's reference window times s, its system insets times s, the block at its design place (centred in the safe box). By (c) that window gets s. upright_phone: 393 x 852, insets top/bottom/left/right 59/34/0/0, so a thing may grow to x 0 to 393, y 59 to 818 (design pt). sideways_phone: 852 x 393, insets top/bottom/left/right 0/20/59/59, so a thing may grow to x 59 to 793, y 0 to 373 (design pt). ipad: 1024 x 768, insets top/bottom/left/right 32/20/0/0, so a thing may grow to x 0 to 1024, y 32 to 748 (design pt). The iPad reference has no stated insets in the researcher's list; I took top 32 and bottom 20, as the list gives every other iPad. The 1 pt of (c) is not taken off here: (f) says the system's inset.
- TIGHTEST: a side stops at the design box's edge. That is a window whose system insets are as large as the family's own margins on every side. No window gives a thing inside the design box less room, so this is the floor over all windows. It is what `--check` tests.
- REAL LINES: every touch line of `TABLE.md` (part 7: 87 lines of part 1 and the 5 added), each with its own insets, its family by ruling (d) (best fit, iPad on offer from 0.75), its own s by (c) with the 1 pt, the block centred in the safe box.

### 5.1 upright_phone (293 layouts with touch things)

| s | reference-shaped: smallest hit side | under 48 | under 44 | the smallest thing | tightest: smallest hit side | under 48 | under 44 | the smallest thing |
|---|---|---|---|---|---|---|---|---|
| 1.00 | 48.0 | 0 of 293 | 0 of 293 | Pause (pause, drawn 48 x 48) on boss_bar/bar_dread_upright_phone, hit 48.0 x 48.0 | 48.0 | 0 of 293 | 0 of 293 | Pause (pause, drawn 48 x 48) on boss_bar/bar_dread_upright_phone, hit 48.0 x 48.0 |
| 0.916 | 48.0 | 0 of 293 | 0 of 293 | Pause (pause, drawn 48 x 48) on boss_bar/bar_dread_upright_phone, hit 48.0 x 48.0 | 48.0 | 0 of 293 | 0 of 293 | Pause (pause, drawn 48 x 48) on boss_bar/bar_dread_upright_phone, hit 48.0 x 48.0, stopped right by the design box's edge |
| 0.871 | 48.0 | 0 of 293 | 0 of 293 | Pause (pause, drawn 48 x 48) on boss_bar/bar_dread_upright_phone, hit 48.0 x 48.0 | 48.0 | 0 of 293 | 0 of 293 | Pause (pause, drawn 48 x 48) on boss_bar/bar_dread_upright_phone, hit 48.0 x 48.0, stopped right by the design box's edge |
| 0.836 | 48.0 | 0 of 293 | 0 of 293 | CANCEL (primary, drawn 157.5 x 56) on abandon_confirm/abandon_and_ride_upright_phone, hit 131.7 x 48.0 | 48.0 | 0 of 293 | 0 of 293 | CANCEL (primary, drawn 157.5 x 56) on abandon_confirm/abandon_and_ride_upright_phone, hit 131.7 x 48.0 |

Real lines that get this family (58), the worst first:

| window | size | inset line | insets | s | smallest hit side | under 48 | under 44 | the smallest thing |
|---|---|---|---|---|---|---|---|---|
| Phone 412x915 in 50/50 split, upright | 412 x 457 | none stated, taken as 0 | none | 0.578 | 32.8 | 136 of 293 | 133 of 293 | seal 5 (seal, drawn 52 x 52) on land_view/featured_event_others_ambush_upright_phone, hit 36.7 x 32.8, stopped top by "seal 8" 8 pt away, bottom by "seal 2" 1.5 pt away |
| iPhone 16, Larger Text zoom, upright | 320 x 694 | none stated, taken as 0 | none | 0.814 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone Duo cover upright | 466 x 678 | as listed | 0/34/0/84 | 0.832 | 48.0 | 0 of 293 | 0 of 293 |  |
| Browser iPhone 15, Playwright viewport | 393 x 659 | none stated, taken as 0 | none | 0.834 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone SE 3 / iPhone 8 upright | 375 x 667 | as listed | 20/0/0/0 | 0.835 | 48.0 | 0 of 293 | 0 of 293 |  |
| Safari iPhone 16, bars shown | 393 x 699 | none stated, taken as 0 | none | 0.885 | 48.0 | 0 of 293 | 0 of 293 |  |
| Safari iPhone 16 Pro, toolbar shown | 402 x 718 | none stated, taken as 0 | none | 0.909 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 360x800 upright | 360 x 800 | none stated, taken as 0 | none | 0.916 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 360x800 upright | 360 x 800 | immersive | 30/0/0/0 | 0.916 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 360x780 upright | 360 x 780 | bars as listed | 45.33/24/0/0 | 0.916 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 360x780 upright | 360 x 780 | immersive | 45.33/0/0/0 | 0.916 | 48.0 | 0 of 293 | 0 of 293 |  |
| Galaxy Z Fold8 cover upright | 475 x 751 | immersive | 30/0/0/0 | 0.930 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone 8 Plus upright | 414 x 736 | none stated, taken as 0 | none | 0.932 | 48.0 | 0 of 293 | 0 of 293 |  |
| Galaxy Z Fold8 cover upright | 475 x 751 | none stated, taken as 0 | none | 0.951 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone 13 mini upright | 375 x 812 | none stated, taken as 0 | none | 0.954 | 48.0 | 0 of 293 | 0 of 293 |  |
| Pixel Fold cover upright | 411.43 x 796.95 | bars as listed | 41.9/24/0/0 | 0.963 | 48.0 | 0 of 293 | 0 of 293 |  |
| Pixel Fold cover upright | 411.43 x 796.95 | immersive | 41.9/0/0/0 | 0.974 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 384x832 upright | 384 x 832 | none stated, taken as 0 | none | 0.977 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 384x832 upright | 384 x 832 | immersive | 30/0/0/0 | 0.977 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 384x854 upright | 384 x 854 | none stated, taken as 0 | none | 0.977 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 384x854 upright | 384 x 854 | immersive | 30/0/0/0 | 0.977 | 48.0 | 0 of 293 | 0 of 293 |  |
| Pixel Tablet 50/50 split (sideways device) | 640 x 800 | bars as listed | 24/32/0/0 | 0.980 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone 16e / 17e upright | 390 x 844 | as listed | 47/34/0/0 | 0.992 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone 16 upright (reference) | 393 x 852 | as listed | 59/34/0/0 | 1.000 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 393x873 upright | 393 x 873 | none stated, taken as 0 | none | 1.000 | 48.0 | 0 of 293 | 0 of 293 |  |
| Android 393x873 upright | 393 x 873 | immersive | 30/0/0/0 | 1.000 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPad Air 11 half window (sideways device) | 590 x 820 | as listed | 32/20/0/0 | 1.012 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPad window 500 wide (Apple example least) | 500 x 820 | as listed | 32/20/0/0 | 1.012 | 48.0 | 0 of 293 | 0 of 293 |  |
| 1:1 fold in 50/50 split | 401 x 802 | none stated, taken as 0 | none | 1.015 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone 17 / 18 Pro upright | 402 x 874 | as listed | 62/34/0/0 | 1.023 | 48.0 | 0 of 293 | 0 of 293 |  |
| Pixel Fold inner turned (tall) | 700.95 x 841.14 | bars as listed | 28.19/32/0/0 | 1.029 | 48.0 | 0 of 293 | 0 of 293 |  |
| Galaxy Z Fold7 inner (tall) | 749.71 x 832 | immersive | 30/0/0/0 | 1.035 | 48.0 | 0 of 293 | 0 of 293 |  |
| Pixel 8 (412x915) upright | 411.43 x 914.29 | bars as listed | 50.29/24/0/0 | 1.047 | 48.0 | 0 of 293 | 0 of 293 |  |
| Pixel 8 (412x915) upright | 411.43 x 914.29 | immersive | 50.29/0/0/0 | 1.047 | 48.0 | 0 of 293 | 0 of 293 |  |
| Galaxy Z Fold7 cover upright | 411.43 x 960 | none stated, taken as 0 | none | 1.047 | 48.0 | 0 of 293 | 0 of 293 |  |
| Galaxy Z Fold7 cover upright | 411.43 x 960 | immersive | 30/0/0/0 | 1.047 | 48.0 | 0 of 293 | 0 of 293 |  |
| Pixel Fold inner turned (tall) | 700.95 x 841.14 | immersive | 28.19/0/0/0 | 1.049 | 48.0 | 0 of 293 | 0 of 293 |  |
| Galaxy Z Fold7 inner (tall) | 749.71 x 832 | none stated, taken as 0 | none | 1.053 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone 11 / XR upright | 414 x 896 | none stated, taken as 0 | none | 1.053 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone Air upright | 420 x 912 | as listed | 68/34/0/0 | 1.067 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone 16 Plus upright | 430 x 932 | as listed | 59/34/0/0 | 1.094 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone Duo inner upright | 669 x 951 | as listed | 82/34/0/0 | 1.100 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPhone 17 / 18 Pro Max upright | 440 x 956 | as listed | 62/34/0/0 | 1.120 | 48.0 | 0 of 293 | 0 of 293 |  |
| Pixel 9 Pro Fold cover upright | 443.08 x 994.46 | bars as listed | 62.36/24.21/0/0 | 1.127 | 48.0 | 0 of 293 | 0 of 293 |  |
| Pixel 9 Pro Fold cover upright | 443.08 x 994.46 | immersive | 62.36/0/0/0 | 1.127 | 48.0 | 0 of 293 | 0 of 293 |  |
| Galaxy Z Fold8 inner turned | 704 x 932 | immersive | 30/0/0/0 | 1.164 | 48.0 | 0 of 293 | 0 of 293 |  |
| iPad Pro 13 third window | 459 x 1032 | as listed | 32/20/0/0 | 1.168 | 48.0 | 0 of 293 | 0 of 293 |  |
| Galaxy Z Fold8 inner turned | 704 x 932 | none stated, taken as 0 | none | 1.180 | 48.0 | 0 of 293 | 0 of 293 |  |
| ADDED 7 inch Android tablet upright | 600 x 960 | bars, as Pixel Tablet | 24/32/0/0 | 1.191 | 48.0 | 0 of 293 | 0 of 293 |  |
| ADDED 7 inch Android tablet upright | 600 x 960 | immersive | 24/0/0/0 | 1.208 | 48.3 | 0 of 293 | 0 of 293 |  |
| iPad Pro 13 half window (sideways device) | 688 x 1032 | as listed | 32/20/0/0 | 1.291 | 51.6 | 0 of 293 | 0 of 293 |  |
| iPad 9.7 upright | 768 x 1024 | none stated, taken as 0 | none | 1.296 | 51.8 | 0 of 293 | 0 of 293 |  |
| iPad mini (A17 Pro) upright | 744 x 1133 | as listed | 32/20/0/0 | 1.421 | 56.8 | 0 of 293 | 0 of 293 |  |
| iPad (A16) / Air 11 upright | 820 x 1180 | as listed | 32/20/0/0 | 1.482 | 59.3 | 0 of 293 | 0 of 293 |  |
| ADDED iPad 11 inch upright | 834 x 1194 | as the list gives iPads | 32/20/0/0 | 1.500 | 60.0 | 0 of 293 | 0 of 293 |  |
| Pixel Tablet / Galaxy Tab S9 upright | 800 x 1280 | bars as listed | 24/32/0/0 | 1.612 | 64.5 | 0 of 293 | 0 of 293 |  |
| Pixel Tablet / Galaxy Tab S9 upright | 800 x 1280 | immersive | 24/0/0/0 | 1.620 | 64.8 | 0 of 293 | 0 of 293 |  |
| iPad Pro 13 (M5) upright | 1032 x 1376 | as listed | 32/20/0/0 | 1.735 | 69.4 | 0 of 293 | 0 of 293 |  |

The worst real line: Phone 412x915 in 50/50 split, upright 412 x 457, none stated, taken as 0, insets none, s 0.578: smallest hit side 32.8, 136 layouts under 48, 133 under 44.
The worst real line inside the promise of (g) (s 0.916 or more, 51 lines): Android 360x800 upright 360 x 800, none stated, taken as 0, insets none, s 0.916: smallest hit side 48.0, 0 layouts under 48, 0 under 44. Real lines inside the promise with any layout under 44: 0; with any under 48: 0.

### 5.2 sideways_phone (285 layouts with touch things)

| s | reference-shaped: smallest hit side | under 48 | under 44 | the smallest thing | tightest: smallest hit side | under 48 | under 44 | the smallest thing |
|---|---|---|---|---|---|---|---|---|
| 1.00 | 48.0 | 0 of 285 | 0 of 285 | Pause (pause, drawn 48 x 48) on boss_bar/bar_dread_sideways_phone, hit 48.0 x 48.0 | 48.0 | 0 of 285 | 0 of 285 | Pause (pause, drawn 48 x 48) on boss_bar/bar_dread_sideways_phone, hit 48.0 x 48.0 |
| 0.916 | 48.0 | 0 of 285 | 0 of 285 | CANCEL (primary, drawn 191 x 52) on abandon_confirm/abandon_and_ride_sideways_phone, hit 175.0 x 48.0 | 48.0 | 0 of 285 | 0 of 285 | CANCEL (primary, drawn 191 x 52) on abandon_confirm/abandon_and_ride_sideways_phone, hit 175.0 x 48.0 |
| 0.871 | 47.0 | 2 of 285 | 0 of 285 | Touch stick size stepper, left arrow (stepper, drawn 40 x 40) on settings/controls_touch_only_sideways_phone, hit 48.0 x 47.0, stopped bottom by "Touch stick dead zone slider" 12 pt away | 47.0 | 16 of 285 | 0 of 285 | Touch stick size stepper, left arrow (stepper, drawn 40 x 40) on settings/controls_touch_only_sideways_phone, hit 48.0 x 47.0, stopped bottom by "Touch stick dead zone slider" 12 pt away |
| 0.836 | 45.1 | 11 of 285 | 0 of 285 | Touch stick size stepper, left arrow (stepper, drawn 40 x 40) on settings/controls_touch_only_sideways_phone, hit 48.0 x 45.1, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away | 45.1 | 57 of 285 | 0 of 285 | Touch stick size stepper, left arrow (stepper, drawn 40 x 40) on settings/controls_touch_only_sideways_phone, hit 48.0 x 45.1, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away |

Real lines that get this family (13), the worst first:

| window | size | inset line | insets | s | smallest hit side | under 48 | under 44 | the smallest thing |
|---|---|---|---|---|---|---|---|---|
| iPhone Duo cover sideways | 678 x 466 | as listed | 0/34/84/0 | 0.792 | 42.8 | 41 of 285 | 2 of 285 | Touch stick size stepper, left arrow (stepper, drawn 40 x 40) on settings/controls_touch_only_sideways_phone, hit 48.0 x 42.8, stopped top by "Touch stick placement stepper, left arrow" 16 pt away, bottom by "Touch stick dead zone slider" 12 pt away |
| iPhone SE 3 / iPhone 8 sideways | 667 x 375 | as listed | none | 0.871 | 47.0 | 2 of 285 | 0 of 285 | Touch stick size stepper, left arrow (stepper, drawn 40 x 40) on settings/controls_touch_only_sideways_phone, hit 48.0 x 47.0, stopped bottom by "Touch stick dead zone slider" 12 pt away |
| Android 360x780 sideways | 780 x 360 | bars as listed | 24/24/45.33/0 | 0.874 | 47.2 | 2 of 285 | 0 of 285 | Touch stick size stepper, left arrow (stepper, drawn 40 x 40) on settings/controls_touch_only_sideways_phone, hit 48.0 x 47.2, stopped bottom by "Touch stick dead zone slider" 12 pt away |
| Android 360x800 sideways | 800 x 360 | none stated, taken as 0 | none | 0.916 | 48.0 | 0 of 285 | 0 of 285 |  |
| Android 360x780 sideways | 780 x 360 | immersive | 0/0/45.33/0 | 0.916 | 48.0 | 0 of 285 | 0 of 285 |  |
| Galaxy Z Fold8 cover sideways | 751 x 475 | none stated, taken as 0 | none | 0.980 | 48.0 | 0 of 285 | 0 of 285 |  |
| iPhone 16e / 17e sideways | 844 x 390 | as listed | 0/20/47/47 | 0.992 | 48.0 | 0 of 285 | 0 of 285 |  |
| iPhone 16 sideways (reference) | 852 x 393 | as listed | 0/20/59/59 | 1.000 | 48.0 | 0 of 285 | 0 of 285 |  |
| iPhone 17 / 18 Pro sideways | 874 x 402 | as listed | 20/20/62/62 | 1.003 | 48.0 | 0 of 285 | 0 of 285 |  |
| Pixel 8 (412x915) sideways | 914.29 x 411.43 | bars as listed | 28.19/24/50.29/0 | 1.006 | 48.0 | 0 of 285 | 0 of 285 |  |
| Pixel 8 (412x915) sideways | 914.29 x 411.43 | immersive | 0/0/50.29/0 | 1.047 | 48.0 | 0 of 285 | 0 of 285 |  |
| iPhone Air sideways | 912 x 420 | as listed | 0/20/68/68 | 1.057 | 48.0 | 0 of 285 | 0 of 285 |  |
| iPhone 17 / 18 Pro Max sideways | 956 x 440 | as listed | 0/20/62/62 | 1.120 | 48.0 | 0 of 285 | 0 of 285 |  |

The worst real line: iPhone Duo cover sideways 678 x 466, as listed, insets 0/34/84/0, s 0.792: smallest hit side 42.8, 41 layouts under 48, 2 under 44.
The worst real line inside the promise of (g) (s 0.916 or more, 10 lines): Android 360x800 sideways 800 x 360, none stated, taken as 0, insets none, s 0.916: smallest hit side 48.0, 0 layouts under 48, 0 under 44. Real lines inside the promise with any layout under 44: 0; with any under 48: 0.

### 5.3 ipad (287 layouts with touch things)

| s | reference-shaped: smallest hit side | under 48 | under 44 | the smallest thing | tightest: smallest hit side | under 48 | under 44 | the smallest thing |
|---|---|---|---|---|---|---|---|---|
| 1.00 | 48.0 | 0 of 287 | 0 of 287 | Retry save (small, drawn 149 x 48) on leave_prompt/leave_save_failed_ipad, hit 149.0 x 48.0 | 48.0 | 0 of 287 | 0 of 287 | Retry save (small, drawn 149 x 48) on leave_prompt/leave_save_failed_ipad, hit 149.0 x 48.0 |
| 0.90 | 48.0 | 0 of 287 | 0 of 287 | chip All lands (chip, drawn 142 x 52) on codex_bestiary/elite_entry_ipad, hit 127.8 x 48.0 | 48.0 | 0 of 287 | 0 of 287 | chip All lands (chip, drawn 142 x 52) on codex_bestiary/elite_entry_ipad, hit 127.8 x 48.0 |
| 0.80 | 47.2 | 8 of 287 | 0 of 287 | Controller dead zone slider (slider, drawn 240 x 48) on settings/group_controls_touch_ipad, hit 192.0 x 47.2, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away | 47.2 | 8 of 287 | 0 of 287 | Controller dead zone slider (slider, drawn 240 x 48) on settings/group_controls_touch_ipad, hit 192.0 x 47.2, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away |
| 0.75 | 44.2 | 24 of 287 | 0 of 287 | Controller dead zone slider (slider, drawn 240 x 48) on settings/group_controls_touch_ipad, hit 180.0 x 44.2, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away | 44.2 | 24 of 287 | 0 of 287 | Controller dead zone slider (slider, drawn 240 x 48) on settings/group_controls_touch_ipad, hit 180.0 x 44.2, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away |

Real lines that get this family (21), the worst first:

| window | size | inset line | insets | s | smallest hit side | under 48 | under 44 | the smallest thing |
|---|---|---|---|---|---|---|---|---|
| ADDED 7 inch Android tablet sideways | 960 x 600 | bars, as Pixel Tablet | 24/32/0/0 | 0.764 | 45.1 | 15 of 287 | 0 of 287 | Controller dead zone slider (slider, drawn 240 x 48) on settings/group_controls_touch_ipad, hit 183.5 x 45.1, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away |
| Safari iPhone Duo inner | 951 x 589 | none stated, taken as 0 | none | 0.767 | 45.2 | 15 of 287 | 0 of 287 | Controller dead zone slider (slider, drawn 240 x 48) on settings/group_controls_touch_ipad, hit 184.1 x 45.2, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away |
| ADDED 7 inch Android tablet sideways | 960 x 600 | immersive | 24/0/0/0 | 0.781 | 46.1 | 15 of 287 | 0 of 287 | Controller dead zone slider (slider, drawn 240 x 48) on settings/group_controls_touch_ipad, hit 187.5 x 46.1, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away |
| Android test fold 1:1 inner | 802 x 802 | none stated, taken as 0 | none | 0.783 | 46.2 | 15 of 287 | 0 of 287 | Controller dead zone slider (slider, drawn 240 x 48) on settings/group_controls_touch_ipad, hit 188.0 x 46.2, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away |
| Galaxy Z Fold7 inner turned | 832 x 749.71 | none stated, taken as 0 | none | 0.812 | 47.9 | 1 of 287 | 0 of 287 | Controller dead zone slider (slider, drawn 240 x 48) on settings/group_controls_touch_ipad, hit 195.0 x 47.9, stopped top by "row Right-stick facing" 11 pt away, bottom by "row Controller vibration" 11 pt away |
| Pixel Fold inner (wide) | 841.14 x 700.95 | bars as listed | 28.19/32/0/0 | 0.821 | 48.0 | 0 of 287 | 0 of 287 |  |
| Pixel Fold inner (wide) | 841.14 x 700.95 | immersive | 28.19/0/0/0 | 0.821 | 48.0 | 0 of 287 | 0 of 287 |  |
| Pixel 9 Pro Fold inner (tall by 31) | 851.69 x 882.87 | bars as listed | 55.79/32/0/0 | 0.832 | 48.0 | 0 of 287 | 0 of 287 |  |
| Pixel 9 Pro Fold inner (tall by 31) | 851.69 x 882.87 | immersive | 55.79/0/0/0 | 0.832 | 48.0 | 0 of 287 | 0 of 287 |  |
| iPhone Duo inner sideways | 951 x 669 | as listed | 0/34/0/84 | 0.855 | 48.0 | 0 of 287 | 0 of 287 |  |
| Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | bars as listed | 55.79/32/0/0 | 0.862 | 48.0 | 0 of 287 | 0 of 287 |  |
| Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | immersive | 55.79/0/0/0 | 0.862 | 48.0 | 0 of 287 | 0 of 287 |  |
| iPad Pro 13 two thirds window | 917 x 1032 | as listed | 32/20/0/0 | 0.896 | 48.0 | 0 of 287 | 0 of 287 |  |
| Galaxy Z Fold8 inner (wide) | 932 x 704 | none stated, taken as 0 | none | 0.910 | 48.0 | 0 of 287 | 0 of 287 |  |
| iPad mini (A17 Pro) sideways | 1133 x 744 | as listed | 32/20/0/0 | 0.967 | 48.0 | 0 of 287 | 0 of 287 |  |
| iPad 9.7 sideways (reference) | 1024 x 768 | none stated, taken as 0 | none | 1.000 | 48.0 | 0 of 287 | 0 of 287 |  |
| Pixel Tablet sideways | 1280 x 800 | bars as listed | 24/32/0/0 | 1.034 | 48.0 | 0 of 287 | 0 of 287 |  |
| Pixel Tablet sideways | 1280 x 800 | immersive | 24/0/0/0 | 1.042 | 48.0 | 0 of 287 | 0 of 287 |  |
| iPad (A16) / Air 11 sideways | 1180 x 820 | as listed | 32/20/0/0 | 1.068 | 48.0 | 0 of 287 | 0 of 287 |  |
| iPad Pro 11 (M5) sideways | 1210 x 834 | as listed | 32/20/0/0 | 1.086 | 48.0 | 0 of 287 | 0 of 287 |  |
| iPad Pro 13 (M5) sideways | 1376 x 1032 | as listed | 32/20/0/0 | 1.344 | 53.8 | 0 of 287 | 0 of 287 |  |

The worst real line: ADDED 7 inch Android tablet sideways 960 x 600, bars, as Pixel Tablet, insets 24/32/0/0, s 0.764: smallest hit side 45.1, 15 layouts under 48, 0 under 44.
The worst real line inside the promise of (g) (s 0.75 or more, 21 lines): ADDED 7 inch Android tablet sideways 960 x 600, bars, as Pixel Tablet, insets 24/32/0/0, s 0.764: smallest hit side 45.1, 15 layouts under 48, 0 under 44. Real lines inside the promise with any layout under 44: 0; with any under 48: 5.

### 5.4 Do the hit rectangles overlap

Pairs of hit rectangles that overlap, over every layout, window and s of this part (a control inside a control and its outer one not counted): 0.

### 5.5 The gate

`python3 touch_p2c141.py --check` writes nothing, lists the layouts and exits 1 if any hit side is under 44 pt at s 0.916 on the two phone families or at 0.75 on the iPad family, on the tightest window; exits 0 if none is, 2 if the layouts could not be read. `--window reference` tests the reference-shaped window instead. `--compose DIR` reads another compose folder than the live one. It needs only this one file and the compose folder's `rules.json` and `layouts/`.
