# Edits to `game-plan/GAME-PLAN-text.md` for G2R-13 Part 2 (P2-54, P2-60; corrections P2C-24, P2C-26, P2C-29, P2C-43, P2C-61, P2C-67, P2C-85, P2C-88, P2C-94, P2C-106, P2C-111, P2C-112, P2C-114, P2C-117), N17, the rooms of RULINGS-7 TX6, and the tab keys' rooms

Written 8:54 AM MT, Dec 1, 2026 by `python3 -B -m dk.tests.text_file_edits_g2` (text tools builder). Read from `strings.pending()` in `dk/strings.py`, which holds each entry until the text file carries it; the text file read is commit ca1b18a0, 1116 lines. The plan is not written by this tool: the text file integrator makes the edits.

STATED: `dk_decisions/round7/lead/g2/RULINGS-G2.md` P2-54 and P2-60, and `lead/g2/part2/PART2-CORRECTIONS-1.md` P2C-24 (a key's own longest values, in the last cell of its row as `Longest:`), P2C-26, P2C-29, and `lead/g2/RULINGS-G2.md` P2C-43 (the keys the writers asked for; the attack names are a draft table for the catalogue, `list/attack_names.md`); `dk_decisions/round7/lead/integrate2/NEW-SMALL-RULINGS.md` N17. All PROPOSAL of the lead; the rooms of the new keys, the blank `{base_weapon}` in `run.evolve.recipe` and the one-key form of `menu.store.achievement_task` are PROPOSAL of the text tools builder (each row says why).

STATED: `lead/g2/part2/PART2-CORRECTIONS-2.md` P2C-61: (e) rules the rooms of the 28 keys of RULINGS-6 whose row gave none (RULINGS-7 TX6), section C here; (f) rules the no-break spaces of `menu.store.achievement_task`. Those 28 rows were Part B of `list/text_file_edits_r6.md`, with the two edits of its Part C; they stand here now and nowhere else.

STATED: `lead/g2/RULINGS-G2.md` P2C-88: (c) 17 keys of the text file change to the same words in capitals (the other 4 of its 21 are new by a ruling: `menu.save.play_unsaved` in Part A of `list/text_file_edits_r6.md`, `menu.remap.reset`, `menu.remap.tab_keyboard` and `menu.remap.tab_controller` in section C here); `menu.main.view_victory` is among them, which amends Part 2 `title 9` (P2-26: "mixed case as its key has it"); (d) two new keys, `run.card.tool_cancel` and `menu.save.export_code`, their rooms PROPOSAL of the text tools builder, accepted in P2C-94 (b) and read again before the integration; (f) line 30 is reworded. PROPOSAL of the text tools builder: where a row's status says MEASURED on a painting and P2C-88 changes its words, the status becomes PROPOSAL and names what the painting shows (2 rows; accepted in P2C-94 (c)). STATED `lead/g2/RULINGS-G2.md` P2C-85 (e): `menu.remap.turn_plinth_left` and `_right` read `Turn Knight Left` and `Turn Knight Right` (section C).

STATED `lead/g2/RULINGS-G2.md` P2C-94 (d): a tab key's room in the text file is the word's own room (the plate less its side rooms) on the upright phone, or on the iPad where the upright phone has no such tab, in the use with the least to spare. As read here: the shape is the one the text file's line 12 names; the hardest box is the one that leaves the word the least width to spare at the box's own size. The layouts move as the writers work: the 11 rooms are MEASURED at this run and are run again before the integration (section A2).

STATED `lead/g2/RULINGS-G2.md` P2C-94 (a): a string's fit is judged by the real measure, `dk/tests/check_text_real.py`; the old length model of `game-plan/model/check_text.py` is an estimate. Where the old model refuses a row of this list that the real measure passes, the row's last cell says so with the real widths, as the text file's line 528 does (9 rows here: `menu.store.achievement_task`, `menu.stable.equip`, `run.evolve.recipe`, `menu.save.incompatible_title`, `menu.settings.shake_reduced`, `menu.remap.title`, `menu.remap.reset`, `menu.store.tab_card_frames`, `menu.store.tab_horse_cloth`), and the proof of section E stands on the gate, with the old model's refusals on a line of their own.

STATED `lead/g2/RULINGS-G2.md` P2C-106: (a) the clock has one form on every screen, two digits of minutes, a colon, two digits of seconds (`03:30`, `07:42`, `15:00`), so the words of the row of `{clock}` change (section A; its longest value `15:00` stands); (b) `menu.land.event_found` (`A weapon to find`) is drawn nowhere and leaves the text file with no key in its place (section C2): the FEATURED EVENT row names the event of Systems section 9, and a found weapon keeps its own row, `menu.land.found_hint`, then `menu.land.found_named` once revealed. The lint (`python3 -B -m dk.measure --fit-layout`) fails a fill of `{clock}` that has digits and not that form; `strings.get` refuses the key that left.

STATED `lead/g2/RULINGS-G2.md` P2C-111 (d): `menu.resume.clock` carries a no-break space between `Saved` and `time`, so that where the line breaks the label stays whole and the clock stands under it (on the iPad's Resume panel the last-two-words glue gave `Saved` over `time 04:30`). STATED P2C-112 (c): `run.result.survival_bonus` carries a no-break space between the number and `quarter` or `quarters`, in both plural forms, so that it breaks after the comma (it broke after the `3` at some widths). How the file writes a no-break space (P2C-61 (f)): the character U+00A0 itself stands in the words, which the eye cannot tell from a space, so the last cell of each such row says where it stands and says to copy the row and not to retype it (3 rows here: `run.result.survival_bonus`, `menu.resume.clock`, `menu.store.achievement_task`).

STATED `lead/g2/RULINGS-G2.md` P2C-114 (a) and P2C-117 (a): where a paragraph's last word already holds a no-break space, the glue of the last two words (G2R-13 point 41) leaves the paragraph alone; the count after a separator dot is such a word. P2C-114 (b): the plan's text rules take one row for it (section B, after the last of the rules every string follows): two words joined by a no-break space count as two words for the last line.

The line numbers are those of the commit named above. Where the file has moved since (the 15 rows of Part A of `list/text_file_edits_r6.md` are not in the copy read), go by the key each edit names.

Counts, MEASURED by this script: 52 lines to change, 48 lines to add, 3 lines to delete.

## A. Lines to change (51)

Line 30 (RULINGS-G2 P2C-88 (f)):

```
- At Text size 125% and 150% (settings) reading text scales, which is every word set in mixed case; a label set in capitals on a control or a bar (buttons, tabs, header titles), the title lettering and the HUD's numerals and name plate keep their size; every badge grows, and its plate with it, whatever case its word is set in (LR321). A screen answers in this order: a row or card grows in height, a pair of controls side by side stacks, a line wraps to a second line; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 by 48 pt, as `SCREENS-menus.md` says (wrap or stack, not shrink). The compose tool runs every layout at 1.25 and 1.5 on all four shapes, and a miss is a layout fault.
```

becomes

```
- At Text size 125% and 150% (settings) reading text scales: sentences, names, descriptions, values, row labels, tooltips, lock lines, prompt bodies, captions, teach lines, card text and the words on chips; the word on a button or a tab, in whatever case it is set, a header title, the title lettering and the HUD's numerals and name plate keep their size; every badge grows, and its plate with it, whatever case its word is set in (LR321). A screen answers in this order: a row or card grows in height, a pair of controls side by side stacks, a line wraps to a second line; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 by 48 pt, as `SCREENS-menus.md` says (wrap or stack, not shrink). The compose tool runs every layout at 1.25 and 1.5 on all four shapes, and a miss is a layout fault.
```

Line 41 (RULINGS-G2 P2C-106 (a)):

```
| `{clock}` | `15:00` | Wave clock, minutes and seconds (`BALANCE.md`, level length) |
```

becomes

```
| `{clock}` | `15:00` | Wave clock, two digits of minutes and two of seconds |
```

Line 52 (N17 (3)):

```
| `{xp}` | `99,999` | Experience points |
```

becomes

```
| `{xp}` | `9,999` | Skip's experience: `skip_xp_share` of the level's cost, 2,551 at run level 199; four digits hold to about run level 400. |
```

Line 97 (RULINGS-G2 P2C-23 (a), P2C-24):

```
| `run.hud.level` | `Level {run_level}` | MEASURED UI18-2 (`Level 12`) | 79/12/1 | Run level |
```

becomes

```
| `run.hud.level` | `Level {run_level}` | MEASURED UI18-2 (`Level 12`) | 79/12/1 | Run level. Longest: `{run_level}` `99`. No rule caps the run level. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is 48. Two digits are laid for; past them the numeral steps down to `fine` Bold (RULINGS-G2 P2C-23 (a)). (P2C-23 (a), P2C-24) |
```

Line 98 (RULINGS-G2 P2C-23 (a), P2C-24):

```
| `run.hud.health` | `{hp} / {max_hp}` | MEASURED UI18-2 (`120 / 150`) | 120/11/1 | Health now and most health |
```

becomes

```
| `run.hud.health` | `{hp} / {max_hp}` | MEASURED UI18-2 (`120 / 150`) | 120/11/1 | Health now and most health. Longest: `{hp}` `200`, `{max_hp}` `200`. STATED `BALANCE-build.md` line 40: `max_health_mult_cap` = 2.00, times `knight_health` = 100 (`BALANCE.md` line 69). (P2C-23 (a), P2C-24) |
```

Line 100 (RULINGS-G2 P2C-23 (a), P2C-24):

```
| `run.hud.gold` | `{gold}` | MEASURED UI18-2 (`1,284`) | 70/12/1 | Gold collected this run |
```

becomes

```
| `run.hud.gold` | `{gold}` | MEASURED UI18-2 (`1,284`) | 70/12/1 | Gold collected this run. Longest: `{gold}` `99,999`. No rule caps gold in a run. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is 6,190. Five digits are laid for; past them the numeral steps down to `fine` Bold (RULINGS-G2 P2C-23 (a)). (P2C-23 (a), P2C-24) |
```

Line 101 (RULINGS-G2 P2C-23 (a), P2C-24):

```
| `run.hud.kills` | `{kills}` | PROPOSAL (LR35, kill count under gold) | 61/12/1 | True kills this run |
```

becomes

```
| `run.hud.kills` | `{kills}` | PROPOSAL (LR35, kill count under gold) | 61/12/1 | True kills this run. Longest: `{kills}` `99,999`. No rule caps kills in a run. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is 11,578. Five digits are laid for; past them the numeral steps down to `fine` Bold (RULINGS-G2 P2C-23 (a)). (P2C-23 (a), P2C-24) |
```

Line 102 (RULINGS-G2 P2C-23 (a), P2C-24):

```
| `run.hud.levelups_waiting` | `+{n}` | PROPOSAL (Systems section 5, count waiting) | 40/11/1 | Level-ups queued |
```

becomes

```
| `run.hud.levelups_waiting` | `+{n}` | PROPOSAL (Systems section 5, count waiting) | 40/11/1 | Level-ups queued. Longest: `{n}` `9`. No rule caps the count. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is +2, from one boss. One digit is laid for. (P2C-23 (a), P2C-24) |
```

Line 138 (RULINGS-G2 P2-60):

```
| `run.card.partner_evolves_one` | `Evolves {weapon}` | PROPOSAL | 250/11/1 | Relic card with one weapon |
```

becomes

```
| `run.card.partner_evolves_one` | `Evolves {base_weapon}` | PROPOSAL | 250/11/1 | Relic card with one weapon |
```

Line 139 (RULINGS-G2 P2-60):

```
| `run.card.partner_evolves_two` | `Evolves {weapon_a} or {weapon_b}` | PROPOSAL | 250/11/2 | Relic card with two weapons |
```

becomes

```
| `run.card.partner_evolves_two` | `Evolves {base_weapon_a} or {base_weapon_b}` | PROPOSAL | 250/11/2 | Relic card with two weapons |
```

Line 147 (N17 (2)):

```
| `run.card.tool_reroll` | `Reroll {n}` | MEASURED UI3-1 (`Reroll 2`) | 86/12/1 | Reroll charges left |
```

becomes

```
| `run.card.tool_reroll` | `Reroll {charges}` | MEASURED UI3-1 (`Reroll 2`) | 86/12/1 | Reroll charges left |
```

Line 148 (N17 (2)):

```
| `run.card.tool_banish` | `Banish {n}` | MEASURED UI3-1 (`Banish 1`) | 86/12/1 | Banish charges left |
```

becomes

```
| `run.card.tool_banish` | `Banish {charges}` | MEASURED UI3-1 (`Banish 1`) | 86/12/1 | Banish charges left |
```

Line 149 (N17 (2)):

```
| `run.card.tool_hold` | `Hold {n}` | PROPOSAL (not on UI3-1; same shape as the drawn tools) | 86/12/1 | Hold charges left |
```

becomes

```
| `run.card.tool_hold` | `Hold {charges}` | PROPOSAL (not on UI3-1; same shape as the drawn tools) | 86/12/1 | Hold charges left |
```

Line 163 (RULINGS-G2 P2C-88 (c)):

```
| `run.card.banish_confirm` | `Banish` | PROPOSAL | 132/13/1 | |
```

becomes

```
| `run.card.banish_confirm` | `BANISH` | PROPOSAL | 132/13/1 | |
```

Line 164 (RULINGS-G2 P2C-88 (c)):

```
| `run.card.cancel` | `Cancel` | PROPOSAL | 132/13/1 | Shared Cancel on run prompts |
```

becomes

```
| `run.card.cancel` | `CANCEL` | PROPOSAL | 132/13/1 | Shared Cancel on run prompts |
```

Line 191 (RULINGS-G2 P2C-88 (c); the status no longer says MEASURED, since the painting it names shows `Collect`: PROPOSAL of the text tools builder):

```
| `run.chest.collect` | `Collect` | MEASURED UI13-1 | 180/14/1 | |
```

becomes

```
| `run.chest.collect` | `COLLECT` | PROPOSAL (RULINGS-G2 P2C-88 (c); UI13-1 paints `Collect`) | 180/14/1 | |
```

Line 193 (RULINGS-G2 P2C-24):

```
| `run.chest.redraw` | `Redraw ({n})` | PROPOSAL (Systems section 6, `Redraw (1)`) | 140/14/1 | `chest_redraw_charges` left |
```

becomes

```
| `run.chest.redraw` | `Redraw ({n})` | PROPOSAL (Systems section 6, `Redraw (1)`) | 140/14/1 | `chest_redraw_charges` left. Longest: `{n}` `9`. STATED `BALANCE.md` line 1046: `chest_redraw_charges` = 1. One digit is the bound: a setting of ten or more is a layout change. (P2C-24) |
```

Line 209 (RULINGS-G2 P2C-88 (c)):

```
| `run.chest.not_now` | `Not now` | PROPOSAL (exact rules D3) | 180/14/1 | |
```

becomes

```
| `run.chest.not_now` | `NOT NOW` | PROPOSAL (exact rules D3) | 180/14/1 | |
```

Line 213 (RULINGS-G2 P2C-88 (c); the status no longer says MEASURED, since the painting it names shows `Continue`: PROPOSAL of the text tools builder):

```
| `run.evolve.continue` | `Continue` | MEASURED UI14-1 | 180/14/1 | |
```

becomes

```
| `run.evolve.continue` | `CONTINUE` | PROPOSAL (RULINGS-G2 P2C-88 (c); UI14-1 paints `Continue`) | 180/14/1 | |
```

Line 227 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `run.pause.tab_build` | `BUILD` | PROPOSAL (SCREENS-run Screen 12) | 140/15/1 | Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026) |
```

becomes

```
| `run.pause.tab_build` | `BUILD` | PROPOSAL (SCREENS-run Screen 12) | 94.5/18/1 | Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 140/15/1. |
```

Line 228 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `run.pause.tab_stats` | `STATS` | PROPOSAL (SCREENS-run Screen 12) | 140/15/1 | Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026) |
```

becomes

```
| `run.pause.tab_stats` | `STATS` | PROPOSAL (SCREENS-run Screen 12) | 94.5/18/1 | Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 140/15/1. |
```

Line 251 (RULINGS-G2 P2C-88 (c)):

```
| `run.pause.leave_save_btn` | `Save and leave` | PROPOSAL (LR59) | 293/13/1 | |
```

becomes

```
| `run.pause.leave_save_btn` | `SAVE AND LEAVE` | PROPOSAL (LR59) | 293/13/1 | |
```

Line 253 (RULINGS-G2 P2C-88 (c)):

```
| `run.pause.leave_end_btn` | `End the run` | PROPOSAL (LR59) | 293/13/1 | |
```

becomes

```
| `run.pause.leave_end_btn` | `END THE RUN` | PROPOSAL (LR59) | 293/13/1 | |
```

Line 255 (RULINGS-G2 P2C-88 (c)):

```
| `run.pause.leave_cancel` | `Cancel` | PROPOSAL (LR59) | 293/13/1 | |
```

becomes

```
| `run.pause.leave_cancel` | `CANCEL` | PROPOSAL (LR59) | 293/13/1 | |
```

Line 258 (RULINGS-G2 P2C-88 (c)):

```
| `run.pause.restart_btn` | `Restart` | PROPOSAL | 132/13/1 | |
```

becomes

```
| `run.pause.restart_btn` | `RESTART` | PROPOSAL | 132/13/1 | |
```

Line 262 (RULINGS-G2 P2C-24 (asked by the Results writer, Dec 1, 2026, for P2C-100 (a))):

```
| `run.revive.subline` | `Rise with {pct}% health. Revives left this run: {n}` | PROPOSAL | 313/11/2 | `revive_health`, `revive_charges` left |
```

becomes

```
| `run.revive.subline` | `Rise with {pct}% health. Revives left this run: {n}` | PROPOSAL | 313/11/2 | `revive_health`, `revive_charges` left. Longest: `{pct}` `50`, `{n}` `1`. STATED `BALANCE.md` line 117: one revive in every run, back on the field at 50% health; line 1019: `revive_health` 0.50; line 1047: `revive_charges` 1; `SCREENS-run.md` line 1086 gives the same line. The prompt is shown only while a revive is left. Two digits and one digit are laid for: 100% or ten revives is a layout change. (P2C-24 (asked by the Results writer, Dec 1, 2026, for P2C-100 (a))) |
```

Line 263 (RULINGS-G2 P2C-88 (c)):

```
| `run.revive.rise` | `Rise again` | PROPOSAL (exact rules G1) | 293/13/1 | |
```

becomes

```
| `run.revive.rise` | `RISE AGAIN` | PROPOSAL (exact rules G1) | 293/13/1 | |
```

Line 264 (RULINGS-G2 P2C-88 (c)):

```
| `run.revive.fall` | `Fall` | PROPOSAL (exact rules G1) | 293/13/1 | |
```

becomes

```
| `run.revive.fall` | `FALL` | PROPOSAL (exact rules G1) | 293/13/1 | |
```

Line 280 (RULINGS-G2 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026)):

```
| `run.result.damage_dps` | `{dps} DPS` | PROPOSAL (SCREENS-run Screens 13 and 14) | 105/11/1 | Optional value in the existing results row when known; does not open another view |
```

becomes

```
| `run.result.damage_dps` | `{dps} DPS` | PROPOSAL (SCREENS-run Screens 13 and 14) | 105/11/1 | Optional value in the existing results row when known; does not open another view. Longest: `{dps}` `9,999`. No rule caps it. MEASURED in the plan, `BALANCE.md` line 162, the model's arithmetic: the whole build's ceiling, all six weapons evolved with all upgrades, is 3,960 crowd DPS, and one weapon is a share of it; the largest in the sample runs of lines 705 to 722 is 103. Four digits are laid for. (P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026)) |
```

Line 283 (RULINGS-G2 P2C-112 (c); RULINGS-G2 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026)):

```
| `run.result.survival_bonus` | `{n, plural, one {Survival bonus, 1 quarter} other {Survival bonus, # quarters}}` | PROPOSAL | 180/12/1 | Quarters survived x `quarter_bonus` |
```

becomes

```
| `run.result.survival_bonus` | `{n, plural, one {Survival bonus, 1 quarter} other {Survival bonus, # quarters}}` | PROPOSAL | 180/12/1 | Quarters survived x `quarter_bonus`. Longest: `{n}` `3`. STATED `BALANCE.md` line 1007: `quarter_bonus_marks` are three, a quarter, a half and three quarters of the level's length; a clear pays the three it has passed. (P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026)). A no-break space (U+00A0) stands between the number and quarter or quarters in both forms, so the number never ends a line and the label breaks after the comma (P2C-112 (c)): copy this row, do not retype it. |
```

Line 320 (RULINGS-G2 P2C-88 (c) (amends Part 2 `title 9`, P2-26)):

```
| `menu.main.view_victory` | `View victory` | PROPOSAL (exact rules F6) | 290/16/1 | |
```

becomes

```
| `menu.main.view_victory` | `VIEW VICTORY` | PROPOSAL (exact rules F6) | 290/16/1 | |
```

Line 328 (RULINGS-G2 P2C-111 (d)):

```
| `menu.resume.clock` | `Saved time {clock}` | PROPOSAL (SCREENS-menus) | 150/16/2 | |
```

becomes

```
| `menu.resume.clock` | `Saved time {clock}` | PROPOSAL (SCREENS-menus) | 150/16/2 | A no-break space (U+00A0) stands between Saved and time, so the line breaks only before the clock (P2C-111 (d)): copy this row, do not retype it. |
```

Line 438 (RULINGS-G2 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)):

```
| `menu.upgrades.value_pct` | `+{pct}%` | PROPOSAL | 70/16/1 | Total for percent kinds: rank x `up_*` |
```

becomes

```
| `menu.upgrades.value_pct` | `+{pct}%` | PROPOSAL | 70/16/1 | Total for percent kinds: rank x `up_*`. Longest: one case of the plan's own, by id. STATED `BALANCE.md` lines 97 to 110 (Permanent upgrades) and line 1014 (the row "Worth of each permanent rank"): five ranks, rank times the kind's worth; no percent kind passes +50% (Health, Pickup range). (P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)) |
```

Line 439 (RULINGS-G2 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)):

```
| `menu.upgrades.value_armour` | `+{s}` | PROPOSAL | 70/16/1 | Armour total: rank x `up_armour`, one decimal |
```

becomes

```
| `menu.upgrades.value_armour` | `+{s}` | PROPOSAL | 70/16/1 | Armour total: rank x `up_armour`, one decimal. Longest: one case of the plan's own, by id. STATED `BALANCE.md` line 103 and line 1014: Armour is 0.6 a rank, 3.0 at rank 5. (P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)) |
```

Line 440 (RULINGS-G2 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)):

```
| `menu.upgrades.value_healing` | `+{s} a second` | PROPOSAL | 150/16/1 | Healing total: rank x `up_healing` |
```

becomes

```
| `menu.upgrades.value_healing` | `+{s} a second` | PROPOSAL | 150/16/1 | Healing total: rank x `up_healing`. Longest: one case of the plan's own, by id. STATED `BALANCE.md` line 104 and line 1014: Healing is +0.1 a second a rank, +0.5 at rank 5. (P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)) |
```

Line 470 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `menu.store.tab_weapons` | `WEAPONS` | MEASURED UI16-2 | 83/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026) |
```

becomes

```
| `menu.store.tab_weapons` | `WEAPONS` | MEASURED UI16-2 | 77.5/15/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. |
```

Line 471 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `menu.store.tab_armour` | `ARMOUR` | MEASURED UI8-2 | 83/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026) |
```

becomes

```
| `menu.store.tab_armour` | `ARMOUR` | MEASURED UI8-2 | 99/18/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. |
```

Line 472 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `menu.store.tab_dyes` | `DYES` | MEASURED UI8-2 | 83/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026) |
```

becomes

```
| `menu.store.tab_dyes` | `DYES` | MEASURED UI8-2 | 99/18/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. |
```

Line 473 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `menu.store.tab_banners` | `BANNERS` | MEASURED UI8-2 | 83/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026) |
```

becomes

```
| `menu.store.tab_banners` | `BANNERS` | MEASURED UI8-2 | 77.5/15/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. |
```

Line 474 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `menu.store.tab_card_frames` | `CARD FRAMES` | MEASURED UI8-2 | 83/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026) |
```

becomes

```
| `menu.store.tab_card_frames` | `CARD FRAMES` | MEASURED UI8-2 | 111/15/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 10 characters at 15 pt; it makes 2 lines of these words, the longest of 6 characters, for a room of 1 line), the real measure passes it (1 line, the widest 110.3 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
```

Line 475 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `menu.store.tab_horse_cloth` | `HORSE CLOTH` | PROPOSAL (SCREENS-menus) | 83/15/2 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026) |
```

becomes

```
| `menu.store.tab_horse_cloth` | `HORSE CLOTH` | PROPOSAL (SCREENS-menus) | 108.5/15/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 10 characters at 15 pt; it makes 2 lines of these words, the longest of 5 characters, for a room of 1 line), the real measure passes it (1 line, the widest 108.3 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
```

Line 481 (RULINGS-G2 P2-54 (SHARED S11), P2C-61 (f); RULINGS-G2 P2C-24):

```
| `menu.store.achievement_task` | `{achievement}: {done} of {count}` | PROPOSAL (Systems D43) | 312/14/2 | |
```

becomes

```
| `menu.store.achievement_task` | `{goal} • {done} of {count}` | PROPOSAL (Systems D43) | 312/14/2 | Longest: one case of the plan's own, by id. The goal and the count are one achievement's: the rows `achievement.<id>.task` and their counts (section 15); `{done}` ends at `{count}`. (P2C-24). No-break spaces (U+00A0) stand after the dot and on each side of the word of, so the count never splits (P2C-61 (f)): copy this row, do not retype it. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 40 characters at 14 pt; it makes 3 lines of these words, the longest of 40 characters, for a room of 2 lines), the real measure passes it (2 lines, the widest 291.1 pt in Vollkorn 700), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
```

Line 527 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `menu.codex.tab_armoury` | `ARMOURY` | MEASURED UI15-1 | 71/13/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 103.3 pt tab less 16 pt each side. On the other shapes the label is 15 pt (LR244, LR310; 100/14/1 until Nov 30, 2026) |
```

becomes

```
| `menu.codex.tab_armoury` | `ARMOURY` | MEASURED UI15-1 | 85.5/15/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 103.3 pt tab less 16 pt each side. On the other shapes the label is 15 pt (LR244, LR310; 100/14/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 71/13/1. |
```

Line 528 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `menu.codex.tab_bestiary` | `BESTIARY` | MEASURED UI15-1 | 68/13/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 100.2 pt tab less 16 pt each side. The old length model of `game-plan/model/check_text.py` refuses this one row (it asks 72.3 pt of room for eight capitals at 13 pt), the real measure passes it (the word is 64.9 pt wide in Vollkorn Bold), and the fit is judged by `dk/tests/check_text_real.py`, which replaces the old tool. On the other shapes the label is 15 pt (LR244, LR310; 100/14/1 until Nov 30, 2026) |
```

becomes

```
| `menu.codex.tab_bestiary` | `BESTIARY` | MEASURED UI15-1 | 82/15/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 100.2 pt tab less 16 pt each side. The old length model of `game-plan/model/check_text.py` refuses this one row (it asks 72.3 pt of room for eight capitals at 13 pt), the real measure passes it (the word is 64.9 pt wide in Vollkorn Bold), and the fit is judged by `dk/tests/check_text_real.py`, which replaces the old tool. On the other shapes the label is 15 pt (LR244, LR310; 100/14/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 68/13/1. |
```

Line 529 (the lead's mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key's room in the text file is the hardest room any layout gives it (RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)):

```
| `menu.codex.tab_achievements` | `ACHIEVEMENTS` | MEASURED UI15-1 (drawn `DEEDS` on UI7-1 is MEASURED, retired) | 109/13/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 141.6 pt tab less 16 pt each side. On the other shapes the label is 15 pt (LR244, LR310; 120/14/1 until Nov 30, 2026) |
```

becomes

```
| `menu.codex.tab_achievements` | `ACHIEVEMENTS` | MEASURED UI15-1 (drawn `DEEDS` on UI7-1 is MEASURED, retired) | 129.5/15/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 141.6 pt tab less 16 pt each side. On the other shapes the label is 15 pt (LR244, LR310; 120/14/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 109/13/1. |
```

Line 562 (RULINGS-G2 P2C-24):

```
| `menu.achievements.reward` | `Reward: {look}` | PROPOSAL | 312/14/2 | Reward ID's shown name in the catalogue |
```

becomes

```
| `menu.achievements.reward` | `Reward: {look}` | PROPOSAL | 312/14/2 | Reward ID's shown name in the catalogue. Longest: one case of the plan's own, by id. STATED `GAME-PLAN-catalogue.md` lines 160 to 168, column Reward ID: the nine rewards an achievement gives. (P2C-24) |
```

Line 605 (RULINGS-G2 P2C-88 (c)):

```
| `menu.settings.key_bindings.label` | `Remap keys` | PROPOSAL (settings writer) | 200/16/1 | |
```

becomes

```
| `menu.settings.key_bindings.label` | `REMAP KEYS` | PROPOSAL (settings writer) | 200/16/1 | |
```

Line 613 (RULINGS-G2 P2C-88 (c)):

```
| `menu.settings.export` | `Export save code` | PROPOSAL (settings writer) | 200/16/1 | |
```

becomes

```
| `menu.settings.export` | `EXPORT SAVE CODE` | PROPOSAL (settings writer) | 200/16/1 | |
```

Line 614 (RULINGS-G2 P2C-88 (c)):

```
| `menu.settings.import` | `Import save code` | PROPOSAL (settings writer) | 200/16/1 | |
```

becomes

```
| `menu.settings.import` | `IMPORT SAVE CODE` | PROPOSAL (settings writer) | 200/16/1 | |
```

Line 615 (RULINGS-G2 P2C-88 (c)):

```
| `menu.settings.delete` | `Delete save` | PROPOSAL (settings writer) | 200/16/1 | |
```

becomes

```
| `menu.settings.delete` | `DELETE SAVE` | PROPOSAL (settings writer) | 200/16/1 | |
```

Line 616 (RULINGS-G2 P2C-88 (c)):

```
| `menu.settings.credits` | `Credits` | PROPOSAL (settings writer) | 200/16/1 | |
```

becomes

```
| `menu.settings.credits` | `CREDITS` | PROPOSAL (settings writer) | 200/16/1 | |
```

## A2. The tab keys' rooms in section A (11), MEASURED by `dk.measure.tab_uses()` at this run

| line | key | words | room in the file | room now | layout | word pt | to spare pt |
|---|---|---|---|---|---|---|---|
| 227 | `run.pause.tab_build` | `BUILD` | 140/15/1 | 94.5/18/1 | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | 57.2 | 37.3 |
| 228 | `run.pause.tab_stats` | `STATS` | 140/15/1 | 94.5/18/1 | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | 54.9 | 39.6 |
| 470 | `menu.store.tab_weapons` | `WEAPONS` | 83/15/2 | 77.5/15/1 | `layouts/buy_confirm/focus_trap_upright_phone.json` | 77.0 | 0.5 |
| 471 | `menu.store.tab_armour` | `ARMOUR` | 83/15/2 | 99/18/1 | `layouts/outfitter/focus_tab_grid_upright_phone.json` | 83.2 | 15.8 |
| 472 | `menu.store.tab_dyes` | `DYES` | 83/15/2 | 99/18/1 | `layouts/outfitter/focus_tab_grid_upright_phone.json` | 46.8 | 52.2 |
| 473 | `menu.store.tab_banners` | `BANNERS` | 83/15/2 | 77.5/15/1 | `layouts/buy_confirm/focus_trap_upright_phone.json` | 72.7 | 4.8 |
| 474 | `menu.store.tab_card_frames` | `CARD FRAMES` | 83/15/2 | 111/15/1 | `layouts/buy_confirm/focus_trap_upright_phone.json` | 110.3 | 0.7 |
| 475 | `menu.store.tab_horse_cloth` | `HORSE CLOTH` | 83/15/2 | 108.5/15/1 | `layouts/buy_confirm/focus_trap_upright_phone.json` | 108.3 | 0.2 |
| 527 | `menu.codex.tab_armoury` | `ARMOURY` | 71/13/1 | 85.5/15/1 | `layouts/codex_achievements/list_save_a_upright_phone.json` | 78.4 | 7.1 |
| 528 | `menu.codex.tab_bestiary` | `BESTIARY` | 68/13/1 | 82/15/1 | `layouts/codex_achievements/list_save_a_upright_phone.json` | 74.8 | 7.2 |
| 529 | `menu.codex.tab_achievements` | `ACHIEVEMENTS` | 109/13/1 | 129.5/15/1 | `layouts/codex_achievements/list_save_a_upright_phone.json` | 122.6 | 6.9 |

The two tab keys new by a ruling, `menu.remap.tab_keyboard` and `menu.remap.tab_controller`, carry their layout's room in their rows of section C (442/26/1: the plate of 458 pt less 8 at each side).

## B. Lines to add (20)

After line 21 (the last of the rules every string follows; RULINGS-G2 P2C-114 (a) and (b), P2C-117 (a): two words joined by a no-break space count as two words for the last line):

```
- No last word stands alone on the last line of a centred paragraph: the build brings the word before it down too (G2R-13 point 41). Two words joined by a no-break space (U+00A0) count as two words for the last line, so no word is brought down to them (P2C-114, P2C-117).
```

After line 46 (the placeholder table; N17 (1)):

```
| `{charges}` | `9` | Charges left of a card tool: Reroll, Banish, Hold (`starting_rerolls` and `extra_reroll_charges`, `starting_banishes`, `starting_holds`; 2 at most today). One digit is the bound: a setting that lets a tool hold ten charges is a layout change, and the level up layouts are linted again. |
```

After line 55 (the placeholder table; RULINGS-G2 P2-60):

```
| `{base_weapon}`, `{base_weapon_a}`, `{base_weapon_b}` | `Cinder Hatchets` | A base weapon a relic evolves |
```

After line 66 (the placeholder table; RULINGS-G2 P2C-43 (a)):

```
| `{state}` | `Beat The Winter Sovereign` | A mount's state in the Loadout's focus line: `menu.loadout.owned`, `menu.loadout.equipped`, or the lock sentence `menu.loadout.mount_lock` with its lord |
```

After line 73 (the placeholder table; RULINGS-G2 P2-54 (SHARED S11)):

```
| `{goal}` | `Beat a lord riding each of the 9 mounts, your first horse too.` | An achievement's goal sentence: its line `achievement.<id>.task` with the count filled (`strings.goal(id)`) |
```

After line 74 (the placeholder table; RULINGS-G2 P2C-43 (d); the spelling `Judgement` is P2C-61 (b), and the cards of `ENEMIES-elites.md` still write `Judgment` until that row of the plan is made):

```
| `{attack}` | `Judgement Halberd-Cross` | An attack's shown name, as `ENEMIES-elites.md` and `ENEMIES-lords.md` write it in the head of its card (`GAME-PLAN-catalogue.md` holds them by ID once the table lands) |
```

After line 150 (the row of `run.card.tool_skip`; RULINGS-G2 P2C-88 (d)):

```
| `run.card.tool_cancel` | `Cancel` | PROPOSAL (RULINGS-G2 P2C-88 (d)) | 86/12/1 | The tool plate's word while a card is being picked (the level-up and the banish prompt), in mixed case as the tools are; `run.card.cancel` (`CANCEL`) stays for command plates. Room PROPOSAL of the text tools builder: the room of the other tool words (`run.card.tool_skip`, line 150) |
```

After line 213 (the row of `run.evolve.continue`; RULINGS-G2 P2-54 (`evolution O7`, LR76)):

```
| `run.evolve.recipe` | `{base_weapon} + {relic}` | PROPOSAL (RULINGS-G2 P2-54 (`evolution O7`, LR76)) | 250/14/1 | Moment 3: the recipe line on its parchment strip, in `small`. The blank is `{base_weapon}`, not the ruling's `{weapon}` (PROPOSAL of the text tools builder, by P2-60: a relic evolves a base weapon). Room PROPOSAL: the card's 250 pt of `run.fuse.slot_freed`; MEASURED widest fill 228.8 pt at 14, widest real pair 204.7. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 32 characters at 14 pt; it makes 2 lines of these words, the longest of 27 characters, for a room of 1 line), the real measure passes it (1 line, the widest 228.8 pt in Vollkorn 700), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
```

After line 214 (the row of `run.fuse.slot_freed`; RULINGS-G2 P2-54 (`evolution O7`, LR76)):

```
| `run.fuse.recipe` | `{weapon_a} + {weapon_b}` | PROPOSAL (RULINGS-G2 P2-54 (`evolution O7`, LR76)) | 250/14/2 | Moment 3 of a fusion: the recipe line. An evolved weapon can be a parent (`GAME-PLAN-systems.md` line 218), so the blanks stay `{weapon_a}`, `{weapon_b}`. Room PROPOSAL of the text tools builder: 250 pt, two lines; MEASURED widest fill 336.1 pt at 14, widest real pair 264.0 |
```

After line 338 (the row of `menu.abandon.title_ride`; RULINGS-G2 P2C-26):

```
| `menu.abandon.action` | `ABANDON` | PROPOSAL (RULINGS-G2 P2C-26) | 132/16/1 | The action of the Abandon prompt on both of its titles, in place of `menu.common.confirm` (`CONFIRM`): a button that names its act is read without its title. Room as `menu.resume.abandon` (line 331) |
```

After line 361 (the row of `menu.save.export_btn`; RULINGS-G2 P2C-88 (d)):

```
| `menu.save.export_code` | `EXPORT CODE` | PROPOSAL (RULINGS-G2 P2C-88 (d)) | 323/23/1 | The gold plate of the prompt for a save that cannot be read (`save_notices/incompatible`), over `PLAY WITHOUT SAVING` and `DELETE SAVE`; `menu.save.export_btn` (`Export code`) stays for the small plates in notices. Room PROPOSAL of the text tools builder, by the rule of P2C-61 (e) (the upright phone's box in the layout that draws it): MEASURED on `layouts/save_notices/incompatible_upright_phone.json`, 6:35 AM MT, Dec 1, 2026: 323 pt wide at 23, one line (the word is 164.4 pt) |
```

After line 363 (the row of `menu.save.take_over`; RULINGS-G2 P2-54 (`remap_keys 10`)):

```
| `menu.save.incompatible_title` | `SAVE NOT LOADED` | PROPOSAL (RULINGS-G2 P2-54 (`remap_keys 10`)) | 312/32/1 | Title of the panel for a save this build cannot read, in `display2` under its seal; stands before `menu.save.incompatible`. Room PROPOSAL of the text tools builder: the prompt's 312 pt; MEASURED 294.6 pt at 32. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 14 characters at 32 pt; it makes 2 lines of these words, the longest of 8 characters, for a room of 1 line), the real measure passes it (1 line, the widest 299.4 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
```

After line 443 (the row of `menu.upgrades.rank`; RULINGS-G2 P2-54 (`upgrades UQ7`)):

```
| `menu.upgrades.rank_count` | `{rank}/5` | PROPOSAL (RULINGS-G2 P2-54 (`upgrades UQ7`)) | 55/18/1 | A maxed row shows it where the price was, in `number`. Room PROPOSAL of the text tools builder: the price's place, as wide as the longest price `99,999` at 18 (MEASURED 54.7 pt); `5/5` is 26.7 |
```

After line 495 (the row of `menu.loadout.mount_lock`; RULINGS-G2 P2C-43 (a) (P2C-16); RULINGS-G2 P2C-43 (a), P2C-24):

```
| `menu.loadout.mount_line` | `{mount} • {state}` | PROPOSAL (RULINGS-G2 P2C-43 (a) (P2C-16)) | 478/20/1 | The Loadout's focus line where it holds on one line (iPad, computer): the mount's name, the bullet, then `menu.loadout.owned`, `menu.loadout.equipped` or `menu.loadout.mount_lock`. On the two phones the name stands over the state, two lines, no mark, and this key is not drawn. Room: no phone draws it, so it is the iPad's box, not the upright phone's (PROPOSAL of the text tools builder): MEASURED by the Loadout writer on its layout, 3:03 AM MT, Dec 1, 2026: 478 pt wide at 20, one line, at Text size 100% (the computer: 922 px at 30). MEASURED (dk.measure, `item_name` at 20) the widest real line, `Wingless Drake • Beat The Ashen Monarch`, is 396.9 pt. Longest: one case of the plan's own, by id. STATED `GAME-PLAN-catalogue.md`, the Stable table, column Opened by: a locked mount names its own lord; an owned one reads `menu.loadout.owned` or `menu.loadout.equipped`. (P2C-43 (a), P2C-24) |
```

After line 503 (the row of `menu.stable.equipped`; RULINGS-G2 P2-54, P2C-29 (N7, `stable 6`; first RULINGS-6 M64, LR441)):

```
| `menu.stable.equip` | `EQUIP` | PROPOSAL (RULINGS-G2 P2-54, P2C-29 (N7, `stable 6`; first RULINGS-6 M64, LR441)) | 102/32/1 | Action of an owned mount that is not equipped: gold `main`. P2C-29: the plate is as wide as the word at `main` and the plate's ends ask (`equip_w`, about 148 on the upright phone); P2-22's 139 falls. The room is the word's own: MEASURED `EQUIP` is 101.7 pt at 32, 102 in whole numbers. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 4 characters at 32 pt; it makes 1 line of these words, the longest of 5 characters, for a room of 1 line), the real measure passes it (1 line, the widest 101.7 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
```

After line 526 (the row of `menu.codex.title`; RULINGS-G2 P2C-43 (c); RULINGS-G2 P2C-43 (c), P2C-24):

```
| `menu.codex.entry_name` | `{item_caps}` | PROPOSAL (RULINGS-G2 P2C-43 (c)) | 312/22/2 | A Codex entry's name in capitals: an Armoury thing or a Bestiary body. Room PROPOSAL of the text tools builder: as `menu.upgrades.buy_title`, the other capitals name line. Longest: one case of the plan's own, by id. STATED `GAME-PLAN-catalogue.md`: a Codex entry is a row of `Armoury and build IDs`, `Relics` or the Bestiary's eight land tables; a look is not an entry. (P2C-43 (c), P2C-24) |
```

After line 550 (the row of `menu.codex.phases`; RULINGS-G2 P2C-43 (d)):

```
| `menu.codex.attacks` | `ATTACKS` | PROPOSAL (RULINGS-G2 P2C-43 (d)) | 312/22/1 | The head over an entry's attack plates. Room PROPOSAL of the text tools builder: as `menu.codex.rule_heading`, the page's other head |
```

After line 550 (the row of `menu.codex.phases`; RULINGS-G2 P2C-43 (d)):

```
| `menu.codex.attack_name` | `{attack}` | PROPOSAL (RULINGS-G2 P2C-43 (d)) | 312/16/2 | An attack's shown name on its plate, as the `ENEMIES-*.md` files write it. Room PROPOSAL of the text tools builder: the lore block's 312 pt at the size of the rule names, two lines |
```

After line 558 (the row of `menu.codex.rule_la8`; RULINGS-G2 P2C-43 (e)):

```
| `menu.codex.lesson_la1` | `This land has no rule of its own. Learn how each foe attacks.` | PROPOSAL (RULINGS-G2 P2C-43 (e)) | 312/16/2 | The Keep's land page: it stands where the other lands' rule words stand; the page draws no `LAND RULE` head and no rule name (`SCREENS-menus.md` line 240) |
```

After line 562 (the row of `menu.achievements.reward`; RULINGS-G2 P2C-43 (b)):

```
| `menu.achievements.reward_label` | `Reward:` | PROPOSAL (RULINGS-G2 P2C-43 (b)) | 312/14/1 | The label of an achievement's reward where the prize's name stands beside or under it; the name is the catalogue's shown name of the Reward ID. `menu.achievements.reward` stays where a layout draws one line. Room PROPOSAL of the text tools builder: the width of `menu.achievements.reward`, one line |
```

## C. The keys of RULINGS-6 that had no room: 28 lines to add, 2 to delete, 1 to change (RULINGS-7 TX6, ruled in P2C-61 (e))

STATED P2C-61 (e): each key takes the room of the layout that draws it (the key's home layout; the upright phone where it draws the key, else the iPad, since no phone draws the Remap view); every `menu.remap.` action name takes the list row's room, 572/26/2; `menu.remap.capture_pad` takes the room of `menu.remap.capture`. The boxes were MEASURED by `dk/tests/tx6_rooms.py` on the layouts at 100%% at 2:56 AM MT, Dec 1, 2026 (`list/tx6_rooms.md`). STATED `lead/g2/RULINGS-G2.md` P2C-67 (e): M26a stays, so the rows of `menu.remap.tab_keyboard`, `menu.remap.tab_controller` and `menu.remap.capture_pad` stand; the coverage row gains `menu.remap.`.

Section `11e. Settings (`GAME-PLAN-settings.md`, labels from the settings writer)`. After line 584, the row of `menu.settings.screen_shake_pct.label`, in this order (1):

```
| `menu.settings.shake_reduced` | `0 (Reduce Motion)` | PROPOSAL (RULINGS-6 M19, LR396) | 138/16/1 | Value of Screen shake while Reduce Motion is active. Room: RULINGS-7 TX6, P2C-61 (e). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 15 characters at 16 pt; it makes 2 lines of these words, the longest of 9 characters, for a room of 1 line), the real measure passes it (1 line, the widest 135.1 pt in Vollkorn 700), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
```

Section `11e. Settings (`GAME-PLAN-settings.md`, labels from the settings writer)`. After line 618, the row of `menu.settings.save_ok`, in this order (2):

```
| `menu.settings.save_browser` | `Saved in this browser` | PROPOSAL (RULINGS-7 TX1 (words: RULINGS-6 M19, LR396)) | 185/16/2 | Save status value, beside `menu.settings.save_ok`. M19 named `menu.settings.save_status`, which is the row's label `Save status` and stays (TX1). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.settings.save_version` | `Save version {version}` | PROPOSAL (RULINGS-6 M19, LR396) | 311/14/1 | In the Save group; the words of `menu.save.import_version`. Room: RULINGS-7 TX6, P2C-61 (e). |
```

Section `11e. Settings (`GAME-PLAN-settings.md`, labels from the settings writer)`. After line 649, the row of `menu.settings.choice.delay_s`, in this order (25):

```
| `menu.remap.title` | `REMAP KEYS` | PROPOSAL (RULINGS-6 M24, LR401) | 390/60/1 | Title of the Remap keys view. Room: RULINGS-7 TX6, P2C-61 (e). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 9 characters at 60 pt; it makes 2 lines of these words, the longest of 5 characters, for a room of 1 line), the real measure passes it (1 line, the widest 387.8 pt in Vollkorn 700, letter spacing 0.01 em), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
| `menu.remap.primary` | `Primary` | PROPOSAL (RULINGS-7 TX2 (key: RULINGS-6 M24, LR401; word: M23, LR400)) | 134/26/1 | Head of the first key slot. Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.secondary` | `Secondary` | PROPOSAL (RULINGS-7 TX2 (key: RULINGS-6 M24, LR401; word: M23, LR400)) | 134/26/1 | Head of the second key slot. Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.reset` | `RESET TO DEFAULTS` | PROPOSAL (RULINGS-7 TX4 (RULINGS-6 M24, LR401); capitals RULINGS-G2 P2C-88 (c)) | 211/18/1 | Fixed outside the scroll Takes the place of `menu.settings.key_bindings.reset`, retired by TX4. Room: RULINGS-7 TX6, P2C-61 (e). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 16 characters at 18 pt; it makes 2 lines of these words, the longest of 8 characters, for a room of 1 line), the real measure passes it (1 line, the widest 183.9 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)). |
| `menu.remap.capture` | `Press any key, or Esc to cancel` | PROPOSAL (RULINGS-7 TX4 (RULINGS-6 M24, LR401)) | 321/20/4 | The small prompt over the view while a slot waits for a key Takes the place of `menu.settings.key_bindings.prompt`, retired by TX4. Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.move_up` | `Move Up` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 1 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.move_down` | `Move Down` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 2 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.move_left` | `Move Left` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 3 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.move_right` | `Move Right` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 4 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.pause` | `Pause` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 5 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.reroll` | `Reroll` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 6 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.banish` | `Banish` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 7 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.hold` | `Hold` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 8 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.skip` | `Skip` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 9 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.quick_pick_1` | `Quick-pick 1` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 10 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.quick_pick_2` | `Quick-pick 2` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 11 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.quick_pick_3` | `Quick-pick 3` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 12 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.previous_tab` | `Previous Tab` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 13 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.next_tab` | `Next Tab` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 14 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.turn_plinth_left` | `Turn Knight Left` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401); words RULINGS-G2 P2C-85 (e)) | 572/26/2 | Action name, row 15 of 17 (`GAME-PLAN-settings.md` line 234). Words by RULINGS-G2 P2C-85 (e): line 234 writes `Turn Plinth Left` and changes with this key; the key's name stays. Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.turn_plinth_right` | `Turn Knight Right` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401); words RULINGS-G2 P2C-85 (e)) | 572/26/2 | Action name, row 16 of 17 (`GAME-PLAN-settings.md` line 234). Words by RULINGS-G2 P2C-85 (e): line 234 writes `Turn Plinth Right` and changes with this key; the key's name stays. Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.open_settings` | `Open Settings` | PROPOSAL (RULINGS-7 TX3 (RULINGS-6 M24, LR401)) | 572/26/2 | Action name, row 17 of 17 (`GAME-PLAN-settings.md` line 234). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.tab_keyboard` | `KEYBOARD` | PROPOSAL (RULINGS-6 M26a, in LR403) | 442/26/1 | Tab of the keyboard list (M26a stays: RULINGS-G2 P2C-67 (e)). The room is the word's own inside the tab (the plate less its side rooms), the hardest a layout gives it. Capitals RULINGS-G2 P2C-88 (c). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.tab_controller` | `CONTROLLER` | PROPOSAL (RULINGS-6 M26a, in LR403) | 442/26/1 | Tab of the controller list (M26a stays: RULINGS-G2 P2C-67 (e)). The room is the word's own inside the tab (the plate less its side rooms), the hardest a layout gives it. Capitals RULINGS-G2 P2C-88 (c). Room: RULINGS-7 TX6, P2C-61 (e). |
| `menu.remap.capture_pad` | `Press a button, or B to cancel` | PROPOSAL (RULINGS-6 M26a, in LR403) | 321/20/4 | The capture line of the controller list (M26a stays: RULINGS-G2 P2C-67 (e)). Room: RULINGS-7 TX6, P2C-61 (e). |
```

Delete (STATED RULINGS-7 TX4: `menu.remap.reset` and `menu.remap.capture` take the place of these two keys; `menu.settings.key_bindings.label` stays):

```
line 606: | `menu.settings.key_bindings.prompt` | `Press any key, or Esc to cancel` | PROPOSAL (settings writer) | 312/16/2 | |
line 607: | `menu.settings.key_bindings.reset` | `Reset to defaults` | PROPOSAL (settings writer) | 200/16/1 | |
```

Line 1083 (RULINGS-G2 P2C-67 (e): the coverage row names the prefix `menu.remap.`, so the Remap keys view is counted as covered):

```
| SCREENS-menus Copy: Settings | `menu.settings.`, `menu.glyph.` |
```

becomes

```
| SCREENS-menus Copy: Settings | `menu.settings.`, `menu.remap.`, `menu.glyph.` |
```

## C2. Keys that leave with no key in their place: 1 line to delete

Delete line 405 (RULINGS-G2 P2C-106 (b): the key leaves the text file and no key takes its place; it is drawn nowhere: the FEATURED EVENT row names the event of Systems section 9, and a found weapon is told by its own row, `menu.land.found_hint`, then `menu.land.found_named` once revealed):

```
| `menu.land.event_found` | `A weapon to find` | PROPOSAL | 312/16/1 | Found-weapon levels |
```

## D. The widths (MEASURED by `dk/measure.py`, Text size 100%; the style of a row of section C is the style of the box its room was read from)

| key | words, widest fill | style | size | width (pt) | room | lines |
|---|---|---|---|---|---|---|
| `run.card.tool_reroll` | `Reroll 9` | `item_name` (Vollkorn 700) | 12 | 44.0 | 86/12/1 | 1 |
| `run.card.tool_banish` | `Banish 9` | `item_name` (Vollkorn 700) | 12 | 49.1 | 86/12/1 | 1 |
| `run.card.tool_hold` | `Hold 9` | `item_name` (Vollkorn 700) | 12 | 36.5 | 86/12/1 | 1 |
| `run.card.partner_evolves_one` | `Evolves Cinder Hatchets` | `small` (Vollkorn 700) | 11 | 124.8 | 250/11/1 | 1 |
| `menu.store.achievement_task` | `Beat a lord riding each of the 9 mounts, your first horse too. • 9 of 9` | `item_name` (Vollkorn 700) | 14 | 291.1 + 141.5 | 312/14/2 | 2 |
| `menu.resume.clock` | `Saved time 15:00` | `item_name` (Vollkorn 700) | 16 | 125.0 | 150/16/2 | 1 |
| `run.result.survival_bonus` | `Survival bonus, 3 quarters` | `small` (Vollkorn 700) | 12 | 148.3 | 180/12/1 | 1 |
| `run.card.partner_evolves_two` | `Evolves Cinder Hatchets or Cinder Hatchets` | `small` (Vollkorn 700) | 11 | 223.8 | 250/11/2 | 1 |
| `run.card.banish_confirm` | `BANISH` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 13 | 51.1 | 132/13/1 | 1 |
| `run.card.cancel` | `CANCEL` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 13 | 52.8 | 132/13/1 | 1 |
| `run.chest.collect` | `COLLECT` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 14 | 65.0 | 180/14/1 | 1 |
| `run.chest.not_now` | `NOT NOW` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 14 | 68.3 | 180/14/1 | 1 |
| `run.evolve.continue` | `CONTINUE` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 14 | 74.4 | 180/14/1 | 1 |
| `run.pause.leave_save_btn` | `SAVE AND LEAVE` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 13 | 109.3 | 293/13/1 | 1 |
| `run.pause.leave_end_btn` | `END THE RUN` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 13 | 88.9 | 293/13/1 | 1 |
| `run.pause.leave_cancel` | `CANCEL` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 13 | 52.8 | 293/13/1 | 1 |
| `run.pause.restart_btn` | `RESTART` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 13 | 59.8 | 132/13/1 | 1 |
| `run.revive.rise` | `RISE AGAIN` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 13 | 76.3 | 293/13/1 | 1 |
| `run.revive.fall` | `FALL` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 13 | 32.8 | 293/13/1 | 1 |
| `menu.main.view_victory` | `VIEW VICTORY` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 16 | 119.4 | 290/16/1 | 1 |
| `menu.settings.key_bindings.label` | `REMAP KEYS` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 16 | 105.0 | 200/16/1 | 1 |
| `menu.settings.export` | `EXPORT SAVE CODE` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 16 | 158.3 | 200/16/1 | 1 |
| `menu.settings.import` | `IMPORT SAVE CODE` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 16 | 158.7 | 200/16/1 | 1 |
| `menu.settings.delete` | `DELETE SAVE` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 16 | 106.9 | 200/16/1 | 1 |
| `menu.settings.credits` | `CREDITS` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 16 | 70.4 | 200/16/1 | 1 |
| `menu.stable.equip` | `EQUIP` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 32 | 101.7 | 102/32/1 | 1 |
| `menu.abandon.action` | `ABANDON` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 16 | 82.4 | 132/16/1 | 1 |
| `run.card.tool_cancel` | `Cancel` | `item_name` (Vollkorn 700) | 12 | 37.8 | 86/12/1 | 1 |
| `menu.save.export_code` | `EXPORT CODE` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 23 | 164.4 | 323/23/1 | 1 |
| `menu.loadout.mount_line` | `Wingless Drake • Beat The Ashen Monarch` | `item_name` (Vollkorn 700) | 20 | 396.9 | 478/20/1 | 1 |
| `menu.achievements.reward_label` | `Reward:` | `item_name` (Vollkorn 700) | 14 | 54.2 | 312/14/1 | 1 |
| `menu.codex.entry_name` | `GOLD-THIEF ON A SAND STRIDER` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 22 | 265.0 + 97.8 | 312/22/2 | 2 |
| `menu.codex.attacks` | `ATTACKS` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 22 | 101.8 | 312/22/1 | 1 |
| `menu.codex.attack_name` | `Judgement Halberd-Cross` | `item_name` (Vollkorn 700) | 16 | 195.5 | 312/16/2 | 1 |
| `menu.codex.lesson_la1` | `This land has no rule of its own. Learn how each foe attacks.` | `small` (Vollkorn 700) | 16 | 287.4 + 157.4 | 312/16/2 | 2 |
| `menu.upgrades.rank_count` | `5/5` | `item_name` (Vollkorn 700) | 18 | 26.7 | 55/18/1 | 1 |
| `run.evolve.recipe` | `Cinder Hatchets + Gambler's Bones` | `item_name` (Vollkorn 700) | 14 | 228.8 | 250/14/1 | 1 |
| `run.fuse.recipe` | `Horn of the Long Winter + Horn of the Long Winter` | `item_name` (Vollkorn 700) | 14 | 226.9 + 106.5 | 250/14/2 | 2 |
| `menu.save.incompatible_title` | `SAVE NOT LOADED` | `button_on_gold` (Vollkorn 700, letter spacing 0.02 em) | 32 | 299.4 | 312/32/1 | 1 |
| `run.hud.level` | `Level 99` | `item_name` (Vollkorn 700) | 12 | 45.5 | 79/12/1 | 1 |
| `run.hud.health` | `200 / 200` | `small` (Vollkorn 700) | 11 | 44.9 | 120/11/1 | 1 |
| `run.hud.gold` | `99,999` | `item_name` (Vollkorn 700) | 12 | 36.5 | 70/12/1 | 1 |
| `run.hud.kills` | `99,999` | `item_name` (Vollkorn 700) | 12 | 36.5 | 61/12/1 | 1 |
| `run.hud.levelups_waiting` | `+9` | `small` (Vollkorn 700) | 11 | 12.1 | 40/11/1 | 1 |
| `run.chest.redraw` | `Redraw (9)` | `item_name` (Vollkorn 700) | 14 | 69.4 | 140/14/1 | 1 |
| `menu.upgrades.value_pct` | `+50%` | `item_name` (Vollkorn 700) | 16 | 40.2 | 70/16/1 | 1 |
| `menu.upgrades.value_armour` | `+3.0` | `item_name` (Vollkorn 700) | 16 | 30.9 | 70/16/1 | 1 |
| `menu.upgrades.value_healing` | `+0.5 a second` | `item_name` (Vollkorn 700) | 16 | 98.2 | 150/16/1 | 1 |
| `run.result.damage_dps` | `9,999 DPS` | `small` (Vollkorn 700) | 11 | 50.8 | 105/11/1 | 1 |
| `run.revive.subline` | `Rise with 50% health. Revives left this run: 1` | `small` (Vollkorn 700) | 11 | 228.1 | 313/11/2 | 1 |
| `menu.achievements.reward` | `Reward: Obsidian Ember dye` | `item_name` (Vollkorn 700) | 14 | 190.7 | 312/14/2 | 1 |
| `menu.settings.shake_reduced` | `0 (Reduce Motion)` | `number` (Vollkorn 700) | 16 | 135.1 | 138/16/1 | 1 |
| `menu.settings.save_browser` | `Saved in this browser` | `number` (Vollkorn 700) | 16 | 160.8 | 185/16/2 | 1 |
| `menu.settings.save_version` | `Save version 99` | `small_bold` (Vollkorn 700) | 14 | 100.2 | 311/14/1 | 1 |
| `menu.remap.title` | `REMAP KEYS` | `title` (Vollkorn 700, letter spacing 0.01 em) | 60 | 387.8 | 390/60/1 | 1 |
| `menu.remap.primary` | `Primary` | `item_name` (Vollkorn 700) | 26 | 104.4 | 134/26/1 | 1 |
| `menu.remap.secondary` | `Secondary` | `item_name` (Vollkorn 700) | 26 | 128.3 | 134/26/1 | 1 |
| `menu.remap.reset` | `RESET TO DEFAULTS` | `button_on_iron` (Vollkorn 700, letter spacing 0.02 em) | 18 | 183.9 | 211/18/1 | 1 |
| `menu.remap.capture` | `Press any key, or Esc to cancel` | `small_bold` (Vollkorn 700) | 20 | 276.3 | 321/20/4 | 1 |
| `menu.remap.move_up` | `Move Up` | `label` (Vollkorn 700) | 26 | 106.0 | 572/26/2 | 1 |
| `menu.remap.move_down` | `Move Down` | `label` (Vollkorn 700) | 26 | 142.9 | 572/26/2 | 1 |
| `menu.remap.move_left` | `Move Left` | `label` (Vollkorn 700) | 26 | 120.6 | 572/26/2 | 1 |
| `menu.remap.move_right` | `Move Right` | `label` (Vollkorn 700) | 26 | 139.9 | 572/26/2 | 1 |
| `menu.remap.pause` | `Pause` | `label` (Vollkorn 700) | 26 | 71.8 | 572/26/2 | 1 |
| `menu.remap.reroll` | `Reroll` | `label` (Vollkorn 700) | 26 | 75.8 | 572/26/2 | 1 |
| `menu.remap.banish` | `Banish` | `label` (Vollkorn 700) | 26 | 86.9 | 572/26/2 | 1 |
| `menu.remap.hold` | `Hold` | `label` (Vollkorn 700) | 26 | 59.7 | 572/26/2 | 1 |
| `menu.remap.skip` | `Skip` | `label` (Vollkorn 700) | 26 | 55.8 | 572/26/2 | 1 |
| `menu.remap.quick_pick_1` | `Quick-pick 1` | `label` (Vollkorn 700) | 26 | 153.3 | 572/26/2 | 1 |
| `menu.remap.quick_pick_2` | `Quick-pick 2` | `label` (Vollkorn 700) | 26 | 153.3 | 572/26/2 | 1 |
| `menu.remap.quick_pick_3` | `Quick-pick 3` | `label` (Vollkorn 700) | 26 | 153.3 | 572/26/2 | 1 |
| `menu.remap.previous_tab` | `Previous Tab` | `label` (Vollkorn 700) | 26 | 157.8 | 572/26/2 | 1 |
| `menu.remap.next_tab` | `Next Tab` | `label` (Vollkorn 700) | 26 | 106.5 | 572/26/2 | 1 |
| `menu.remap.turn_plinth_left` | `Turn Knight Left` | `label` (Vollkorn 700) | 26 | 205.6 | 572/26/2 | 1 |
| `menu.remap.turn_plinth_right` | `Turn Knight Right` | `label` (Vollkorn 700) | 26 | 225.0 | 572/26/2 | 1 |
| `menu.remap.open_settings` | `Open Settings` | `label` (Vollkorn 700) | 26 | 171.3 | 572/26/2 | 1 |
| `menu.remap.tab_keyboard` | `KEYBOARD` | `tab_selected` (Vollkorn 700, letter spacing 0.02 em) | 26 | 147.3 | 442/26/1 | 1 |
| `menu.remap.tab_controller` | `CONTROLLER` | `tab_selected` (Vollkorn 700, letter spacing 0.02 em) | 26 | 179.8 | 442/26/1 | 1 |
| `menu.remap.capture_pad` | `Press a button, or B to cancel` | `small_bold` (Vollkorn 700) | 20 | 267.8 | 321/20/4 | 1 |

## E. Proof on a copy

The copy is a temporary folder that links every plan file and holds its own `GAME-PLAN-text.md` with every edit of sections A, B, C and C2 made, and with the 15 rows of Part A of `list/text_file_edits_r6.md` added too (the text file integrator took those from that list; the copy read does not hold them). It was deleted after the run.

- The gate, `python3 -B -m dk.tests.check_text_real` on the copy (the plan's check, widths in the real typefaces; a string's fit is judged by it, RULINGS-G2 P2C-94 (a)): exit 0, `ERRORS: none`.
- The old length model's refusals (`game-plan/model/check_text.py`: an estimate, the first gate and not the last, text file line 27; not the gate), MEASURED in the same run of the gate, which carries the model over unchanged: it refuses 11 strings that the real measure passes: `run.evolve.recipe` in 250/14/1 (`Cinder Hatchets + Gambler's Bones`): the old model makes 2 lines at 32 characters a line, the longest of 27; the real measure 1 line, the widest 228.8 pt in `item_name`; `menu.save.incompatible_title` in 312/32/1 (`SAVE NOT LOADED`): the old model makes 2 lines at 14 characters a line, the longest of 8; the real measure 1 line, the widest 299.4 pt in `button_on_gold`; `menu.save.play_unsaved` in 132/16/2 (`PLAY WITHOUT SAVING`): the old model makes 3 lines at 11 characters a line, the longest of 7; the real measure 2 lines, the widest 123.9 pt in `button_on_gold`; `menu.store.tab_card_frames` in 111/15/1 (`CARD FRAMES`): the old model makes 2 lines at 10 characters a line, the longest of 6; the real measure 1 line, the widest 110.3 pt in `tab_selected`; `menu.store.tab_horse_cloth` in 108.5/15/1 (`HORSE CLOTH`): the old model makes 2 lines at 10 characters a line, the longest of 5; the real measure 1 line, the widest 108.3 pt in `tab_selected`; `menu.store.achievement_task` in 312/14/2 (`Beat a lord riding each of the 9 mounts, your first horse too. • 250,000 of 250,000`): the old model makes 3 lines at 40 characters a line, the longest of 40; the real measure 2 lines, the widest 291.1 pt in `item_name`; `menu.stable.equip` in 102/32/1 (`EQUIP`): the old model makes 1 line at 4 characters a line, the longest of 5; the real measure 1 line, the widest 101.7 pt in `button_on_gold`; `menu.codex.tab_bestiary` in 82/15/1 (`BESTIARY`): the old model makes 1 line at 7 characters a line, the longest of 8; the real measure 1 line, the widest 74.8 pt in `tab_selected`; `menu.settings.shake_reduced` in 138/16/1 (`0 (Reduce Motion)`): the old model makes 2 lines at 15 characters a line, the longest of 9; the real measure 1 line, the widest 135.1 pt in `number`; `menu.remap.title` in 390/60/1 (`REMAP KEYS`): the old model makes 2 lines at 9 characters a line, the longest of 5; the real measure 1 line, the widest 387.8 pt in `title`; `menu.remap.reset` in 211/18/1 (`RESET TO DEFAULTS`): the old model makes 2 lines at 16 characters a line, the longest of 8; the real measure 1 line, the widest 183.9 pt in `button_on_iron`. 11 of the 11 rows say so in their last cell.
- `dk/strings.py` reading the copy: 836 keys; 64 of 64 pending entries are read from the file (not landed: none); 39 of 39 keys give the ruled words from the file's own row, with the room; 9 of 9 placeholder rows give the ruled value; 16 of 16 keys with a bound of their own give the same longest words; rows it could not parse: 0; old blank names that still fill (`n=`, `weapon=`, `achievement=`): none, each raises `Unfilled`.
- The keys of RULINGS-6 and RULINGS-7 on the copy: 28 of the 28 rows of section C are read from the file with the ruling's words and the room of P2C-61 (e); 57 of all 57 keys new by a ruling are read from the file with their words and rooms; 3 of 3 retired keys have no row left; the coverage row names `menu.remap.` in 1 line.
- P2C-88 and the tab keys on the copy: 11 of 11 tab keys give the layout's room from the file's own row; the reworded sentence of line 30 stands in 1 line (1 edit of it in this list). P2C-114 (b): the rule of the last line and the no-break space stands in 1 line of the copy.
- P2C-106 on the copy: the row of `{clock}` reads `Wave clock, two digits of minutes and two of seconds` (the ruled words: yes) and its longest value is in the form of two digits, a colon and two digits (yes); 1 of 1 keys that leave with no key in their place have no row left (`menu.land.event_found`), and `strings.get` refuses 1 of them with the ruling and the reason.

Result: PASS.
