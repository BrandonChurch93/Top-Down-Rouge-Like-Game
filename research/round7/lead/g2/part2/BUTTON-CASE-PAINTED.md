# The case painted on every button and tab word

Kit against references comparer, 6:01 AM MT, Tue Dec 1. A look-up for the lead's ruling on capitals or mixed case. Nothing here is a ruling.

How to read it. MEASURED: I opened the painting named and read the word on the plate. STATED: a file says it (named in the row). UNKNOWN: neither. The keys, their words, plates and screens come from running `dk/tests/button_case.py` in memory (STATED by the layouts); the kind of plate is the layouts' own (`button.gold` is main, `button.iron` second, `button.warn` and `button.danger` warn, `button.small` small, the tool and dock kinds, the two hero kinds, `tab`). No layout tags a `second2`. Paintings are Round 6 clean unless the row says Round 5. Crops: `button_case_crops_1.jpg` to `_4.jpg` beside this file.

**The short answer.** Every key that is painted is painted in the case the text file gives it: 31 of the 36 mixed-case keys are painted Mixed, 45 of the 50 capital keys are painted in CAPITALS, and 10 keys are not painted at all. No key is painted in both cases. Four words are painted in both cases under different keys: CANCEL, CONTINUE, RESTART, DELETE SAVE. The paintings split by place: Mixed on the panels laid over a run (level up, banish, chest, evolution, the evolve or fuse choice, fallen, the leave, end and restart prompts) and on Settings' own tabs, buttons and save notices; CAPITALS on the menus, Pause, the results, the Title, Store, Outfitter, Codex, Loadout and the prompts laid over menus and over Settings.

## The table: 86 keys

Rows 1 to 28 are the mixed-case button keys, 29 to 36 the mixed-case tab keys, 37 to 75 the capital button keys, 76 to 86 the capital tab keys.

| # | key | words in the text file | kind of plate | screen (layouts) | painting id(s) opened | case painted | label |
|---|---|---|---|---|---|---|---|
| 1 | `menu.main.view_victory` | `View victory` | main | main_menu | R6 UI68-3_m4_c take 2, UI68-1_m4 take 2. Note: the same two paintings draw LEVEL SELECT, UPGRADES, STORE, STABLE, CODEX in capitals | Mixed | MEASURED |
| 2 | `menu.remap.reset` | `Reset to defaults` | second | remap_keys | none: remap_keys DIFF says no picture of Remap keys exists | none painted | STATED |
| 3 | `menu.save.export_btn` | `Export code` | main, small | leave_prompt, save_notices, settings, title | R6 UI69-3_m6_c take 2, UI69-4_m6 take 2. Note: painted on the small plate of the cannot-save banner; its `main` use (the `incompatible` view) was never painted (STATED, save_notices DIFF) | Mixed | MEASURED |
| 4 | `menu.save.play_unsaved` | `Play without saving` | second | save_notices | none: save_notices DIFF says `incompatible` was never drawn | none painted | STATED |
| 5 | `menu.save.retry` | `Retry save` | small | leave_prompt, save_notices, settings, title | R6 UI69-3_m6_c take 2, UI69-4_m6 take 2 | Mixed | MEASURED |
| 6 | `menu.save.take_over` | `Take over` | small | main_menu, save_notices, settings | R6 UI69-3_m7_c take 2, UI69-4_m7 take 2 | Mixed | MEASURED |
| 7 | `menu.settings.credits` | `Credits` | second | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2, UI69-4_m1 take 2, UI69-3_m8_c take 2, UI69-1_m8, UI69-2_m8 | Mixed | MEASURED |
| 8 | `menu.settings.delete` | `Delete save` | second | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2, UI69-4_m1 take 2, UI69-3_m8_c take 2, UI69-1_m8, UI69-2_m8 | Mixed | MEASURED |
| 9 | `menu.settings.export` | `Export save code` | second | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2, UI69-4_m1 take 2, UI69-3_m8_c take 2, UI69-1_m8, UI69-2_m8 | Mixed | MEASURED |
| 10 | `menu.settings.import` | `Import save code` | second | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2, UI69-4_m1 take 2, UI69-3_m8_c take 2, UI69-1_m8, UI69-2_m8 | Mixed | MEASURED |
| 11 | `menu.settings.key_bindings.label` | `Remap keys` | second | settings | none in Round 6: UI69-3 m1 to m8 show the Save group, the Display group and prompts, never the Controls group | none painted | MEASURED for Round 6; earlier rounds UNKNOWN (Round 5 UI34 not on this machine) |
| 12 | `run.card.banish_confirm` | `Banish` | main | banish_confirm | R6 UI58-3_m5 take 2, UI58-1_m5 | Mixed | MEASURED |
| 13 | `run.card.cancel` | `Cancel` | second, tool | banish_confirm, level_up | R6 UI58-3_m5 take 2, UI58-1_m5. Note: painted on the prompt's iron plate; its tool-row use was not seen painted | Mixed | MEASURED |
| 14 | `run.card.tool_banish` | `Banish {charges}` | tool | level_up, teach_captions | R6 UI58-3_m1 take 2, UI58-1_m1, UI66-1_m1_c, UI66-3_m1_c, UI85-3_m1_c take 2. Note: `Banish 1` | Mixed | MEASURED |
| 15 | `run.card.tool_hold` | `Hold {charges}` | tool | banish_confirm, level_up, teach_captions | R6 UI58-3_m1 take 2, UI58-1_m1, UI66-1_m1_c, UI66-3_m1_c, UI85-3_m1_c take 2. Note: `Hold 1` | Mixed | MEASURED |
| 16 | `run.card.tool_reroll` | `Reroll {charges}` | tool | banish_confirm, level_up, teach_captions | R6 UI58-3_m1 take 2, UI58-1_m1, UI66-1_m1_c, UI66-3_m1_c, UI85-3_m1_c take 2. Note: `Reroll 2`, `Reroll 1` | Mixed | MEASURED |
| 17 | `run.card.tool_skip` | `Skip` | tool | banish_confirm, level_up, teach_captions | R6 UI58-3_m1 take 2, UI58-1_m1, UI66-1_m1_c, UI66-3_m1_c, UI85-3_m1_c take 2. Note: `Skip`, with `+18 XP` under it on some | Mixed | MEASURED |
| 18 | `run.chest.collect` | `Collect` | main | chest, teach_captions | R6 UI66-3_m2_c, UI66-1_m2_c, UI85-3_m2_c take 3; Round 5 UI22-3_m7 | Mixed | MEASURED |
| 19 | `run.chest.not_now` | `Not now` | second | evolve_fuse_choice | R6 UI84-3_m1, UI84-3_m2, UI84-1_m1 | Mixed | MEASURED |
| 20 | `run.chest.redraw` | `Redraw ({n})` | tool | chest | R6 UI66-3_m2_c, UI66-1_m2_c (`Redraw (1)`); Round 5 UI22-3_m7 (`Redraw (0)`) | Mixed | MEASURED |
| 21 | `run.chest.skip` | `Skip` | tool | chest, evolution, fusion, teach_captions | R6 UI59-3_m1, m2, m3 take 2, UI59-1_m1, UI59-4_m4 take 2; Round 5 UI23-3_m3 take 2 | Mixed | MEASURED |
| 22 | `run.evolve.continue` | `Continue` | main | evolution, fusion | R6 UI59-3_m4 take 2, UI59-1_m4, UI59-4_m4 take 2 | Mixed | MEASURED |
| 23 | `run.pause.leave_cancel` | `Cancel` | main, second | end_run_confirm, leave_prompt, restart_confirm | no Round 6 painting. Round 5 UI26-1 m2, UI26-3 m2 (leave), UI26-1 m3 (end the run), UI29-1 m4 (restart) (seen on the painted half of the look sheet; the Round 5 file itself was not found on this machine) | Mixed | MEASURED |
| 24 | `run.pause.leave_end_btn` | `End the run` | warn | end_run_confirm, leave_prompt | no Round 6 painting. Round 5 UI26-1 m2, UI26-3 m2, UI26-1 m3 (seen on the painted half of the look sheet; the Round 5 file itself was not found on this machine) | Mixed | MEASURED |
| 25 | `run.pause.leave_save_btn` | `Save and leave` | main | leave_prompt | no Round 6 painting. Round 5 UI26-1 m2, UI26-3 m2 (seen on the painted half of the look sheet; the Round 5 file itself was not found on this machine) | Mixed | MEASURED |
| 26 | `run.pause.restart_btn` | `Restart` | warn | restart_confirm | no Round 6 painting. Round 5 UI29-1 m4 (seen on the painted half of the look sheet; the Round 5 file itself was not found on this machine) | Mixed | MEASURED |
| 27 | `run.revive.fall` | `Fall` | second | revive_prompt | R6 UI65-3_m1, UI65-1_m1, UI65-4_m1 take 2 | Mixed | MEASURED |
| 28 | `run.revive.rise` | `Rise again` | main | revive_prompt | R6 UI65-3_m1, UI65-1_m1, UI65-4_m1 take 2 | Mixed | MEASURED |
| 29 | `menu.remap.tab_controller` | `Controller` | tab | remap_keys | none: remap_keys DIFF says no picture of Remap keys exists | none painted | STATED |
| 30 | `menu.remap.tab_keyboard` | `Keyboard` | tab | remap_keys | none: remap_keys DIFF says no picture of Remap keys exists | none painted | STATED |
| 31 | `menu.settings.group_controls` | `Controls` | tab | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2 (all six), UI69-3_m6_c take 2, UI69-4_m1 take 2, UI69-1_m8, UI69-2_m8 (picture tiles) | Mixed | MEASURED |
| 32 | `menu.settings.group_danger` | `Danger Marks` | tab | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2 (all six), UI69-3_m6_c take 2, UI69-4_m1 take 2, UI69-1_m8, UI69-2_m8 (picture tiles) | Mixed | MEASURED |
| 33 | `menu.settings.group_display` | `Display` | tab | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2 (all six), UI69-3_m6_c take 2, UI69-4_m1 take 2, UI69-1_m8, UI69-2_m8 (picture tiles) | Mixed | MEASURED |
| 34 | `menu.settings.group_gameplay` | `Gameplay` | tab | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2 (all six), UI69-3_m6_c take 2, UI69-4_m1 take 2, UI69-1_m8, UI69-2_m8 (picture tiles) | Mixed | MEASURED |
| 35 | `menu.settings.group_save` | `Save` | tab | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2 (all six), UI69-3_m6_c take 2, UI69-4_m1 take 2, UI69-1_m8, UI69-2_m8 (picture tiles) | Mixed | MEASURED |
| 36 | `menu.settings.group_sound` | `Sound` | tab | delete_save, import_save, save_notices, settings | R6 UI69-3_m1_c take 2 (all six), UI69-3_m6_c take 2, UI69-4_m1 take 2, UI69-1_m8, UI69-2_m8 (picture tiles) | Mixed | MEASURED |
| 37 | `menu.abandon.action` | `ABANDON` | warn | abandon_confirm | R6 UI80-3_m1. Note: the red plate reads `CONFIRM`, not `ABANDON`: the word differs, the case does not | CAPITALS | MEASURED |
| 38 | `menu.common.cancel` | `CANCEL` | main, second | abandon_confirm, buy_confirm, delete_save, import_save, refund_confirm, remap_keys, resume_panel | R6 UI80-3_m1, UI80-3_m2 take 2, UI80-3_m3 take 2, UI80-1_m2, UI80-4_m2, UI69-3_m2_c, m4_c, m5_c take 2, UI73-3_m2 take 2 | CAPITALS | MEASURED |
| 39 | `menu.common.confirm` | `CONFIRM` | second | kit_swatch | R6 UI80-3_m1. Note: the word is painted on the abandon prompt's red plate; the key itself is laid only on the kit swatch | CAPITALS | MEASURED |
| 40 | `menu.common.continue` | `CONTINUE` | hero, main, warn | campaign_ending, delete_save, import_save | R6 UI69-3_m4_c take 2 (delete prompt); Round 5 UI46-3 m4 (campaign ending, painted half of the look sheet). Note: no Round 6 painting of the campaign ending; the import prompt paints CANCEL and IMPORT, no CONTINUE | CAPITALS | MEASURED |
| 41 | `menu.credits.to_map` | `WORLD MAP` | main | credits | no Round 6 painting. Round 5 UI46-4 m5 (seen on the painted half of the look sheet; the Round 5 file itself was not found on this machine) | CAPITALS | MEASURED |
| 42 | `menu.land.start` | `START` | hero | land_view | R6 UI71-3_m1_c, m2, m4, UI71-1_m1 (copies in /tmp/land_view_ref; UI71 is not in the clean folder) | CAPITALS | MEASURED |
| 43 | `menu.loadout.outfitter` | `OUTFITTER` | second | abandon_confirm, buy_confirm, loadout | R6 UI73-3_m1 take 2 | CAPITALS | MEASURED |
| 44 | `menu.loadout.ride_out` | `RIDE OUT` | main | abandon_confirm, buy_confirm, loadout | R6 UI73-3_m1 take 2, UI73-3_m2 take 2 | CAPITALS | MEASURED |
| 45 | `menu.main.codex` | `CODEX` | second, dock | abandon_confirm, kit_swatch, main_menu, resume_panel, save_notices | R6 UI68-3_m1_c take 4, UI68-3_m2_c take 2, UI68-1_m1 take 2, UI68-1_m2 take 2, UI68-1_m4 take 2 | CAPITALS | MEASURED |
| 46 | `menu.main.level_select` | `LEVEL SELECT` | main, second | abandon_confirm, kit_swatch, main_menu, resume_panel, save_notices | R6 UI68-3_m1_c take 4, UI68-3_m2_c take 2, UI68-1_m1 take 2, UI68-1_m2 take 2, UI68-1_m4 take 2 | CAPITALS | MEASURED |
| 47 | `menu.main.stable` | `STABLE` | dock | abandon_confirm, main_menu, resume_panel, save_notices | R6 UI68-3_m1_c take 4, UI68-3_m2_c take 2, UI68-1_m1 take 2, UI68-1_m2 take 2, UI68-1_m4 take 2 | CAPITALS | MEASURED |
| 48 | `menu.main.store` | `STORE` | dock | abandon_confirm, main_menu, resume_panel, save_notices | R6 UI68-3_m1_c take 4, UI68-3_m2_c take 2, UI68-1_m1 take 2, UI68-1_m2 take 2, UI68-1_m4 take 2 | CAPITALS | MEASURED |
| 49 | `menu.main.upgrades` | `UPGRADES` | second | abandon_confirm, kit_swatch, main_menu, resume_panel, save_notices | R6 UI68-3_m1_c take 4, UI68-3_m2_c take 2, UI68-1_m1 take 2, UI68-1_m2 take 2, UI68-1_m4 take 2 | CAPITALS | MEASURED |
| 50 | `menu.map.enter` | `ENTER` | main | world_map | none: R6 UI81-3_m2_c (the locked land's tip) shows no ENTER; world_map DIFF points 14 and 15: "Painted: the two lines alone". Note: new by RULINGS-7 TX5 (STATED) | none painted | MEASURED (UI81-3_m2_c) and STATED (DIFF) |
| 51 | `menu.mount_won.continue` | `CONTINUE` | main | mount_won | R6 UI81-3_m1_c, UI81-3_m3 | CAPITALS | MEASURED |
| 52 | `menu.outfitter.equip` | `EQUIP` | main | outfitter | R6 UI74-3_m1 take 2, UI74-3_m2 take 2 | CAPITALS | MEASURED |
| 53 | `menu.resume.abandon` | `ABANDON` | second | abandon_confirm, resume_panel | R6 UI82-1_m1_c take 2, UI82-1_m2_c take 2 (`ABANDON RUN`); UI82-2_m1, UI82-2_m2 take 2 (`ABANDON`). Note: the upright paintings add RUN | CAPITALS | MEASURED |
| 54 | `menu.resume.discard` | `DISCARD RUN` | second | resume_panel | none: R6 UI82-1 m1, m2 and UI82-2 m1, m2 show no DISCARD. Note: new by RULINGS-6 M13 (STATED) | none painted | MEASURED |
| 55 | `menu.resume.discard_btn` | `DISCARD` | warn | resume_panel | none: R6 UI82-1 m1, m2 and UI82-2 m1, m2 show no DISCARD. Note: new by RULINGS-6 M13 (STATED) | none painted | MEASURED |
| 56 | `menu.resume.resume` | `RESUME` | main | abandon_confirm, resume_panel | R6 UI82-1_m1_c take 2, UI82-1_m2_c take 2, UI82-2_m1, UI82-2_m2 take 2 | CAPITALS | MEASURED |
| 57 | `menu.save.delete_btn` | `DELETE SAVE` | warn | delete_save, save_notices | R6 UI69-3_m5_c take 2, UI69-2_m5 | CAPITALS | MEASURED |
| 58 | `menu.save.import_btn` | `IMPORT` | main | import_save | R6 UI69-3_m2_c take 2, UI69-3_m3_c take 2 | CAPITALS | MEASURED |
| 59 | `menu.stable.equip` | `EQUIP` | main | stable | none: stable DIFF: "No painting shows `EQUIP`"; the UI76 paintings opened show the lock plate in its place | none painted | STATED (DIFF), MEASURED on the UI76 paintings opened |
| 60 | `menu.store.buy` | `BUY` | main, small | buy_confirm, loadout, store | R6 UI75-3_m1 to m6 (m3 take 2), UI75-1_m1 (`BUY [coin] 400`); UI80-3_m2 take 2, UI80-1_m2, UI80-4_m2 (`BUY`); UI73-3_m2 take 2 (small `BUY`) | CAPITALS | MEASURED |
| 61 | `menu.store.price` | `{price}` | main | buy_confirm, refund_confirm, store, upgrades | R6 UI75-3_m1 to m6 (m3 take 2), UI75-1_m1. Note: a number with no letters of its own (`400` after a coin); the BUY beside it is in capitals | CAPITALS | MEASURED |
| 62 | `menu.title.main_menu` | `MAIN MENU` | hero, second | resume_panel, title | R6 UI67-3_m2_c (hero); UI67-3_m3_c take 2, UI67-1_m3 (iron) | CAPITALS | MEASURED |
| 63 | `menu.title.ride` | `RIDE` | hero | kit_swatch, save_notices, title | R6 UI67-3_m1_c, UI67-4_m1 | CAPITALS | MEASURED |
| 64 | `menu.upgrades.buy` | `BUY` | main | buy_confirm, refund_confirm, upgrades | R6 UI72-2_m1 (copy /tmp/upg_ref/ip_m1.webp; the id is the upgrades DIFF's), UI72-3_m1 take 2 (painted half of the look sheet). Note: the plate is dim (short of gold) | CAPITALS | MEASURED (the word); the ids are STATED |
| 65 | `menu.upgrades.refund` | `REFUND` | main, second | buy_confirm, refund_confirm, upgrades | R6 UI72-2_m1 (same copy), UI72-3_m1 take 2 (look sheet), UI80-3_m3 take 2 (prompt) | CAPITALS | MEASURED (the word); UI72 ids are STATED |
| 66 | `run.ctrl.lost_resume` | `RESUME` | main | controller_lost | R6 UI65-3_m3, UI65-1_m3 | CAPITALS | MEASURED |
| 67 | `run.pause.leave` | `LEAVE` | second | controller_lost, end_run_confirm, leave_prompt, pause, restart_confirm | R6 UI61-1_m1a, UI61-2_m1a, UI61-3_m1a, UI66-3_m3_c | CAPITALS | MEASURED |
| 68 | `run.pause.restart` | `RESTART` | second | controller_lost, end_run_confirm, leave_prompt, pause, restart_confirm | R6 UI61-1_m1a, UI61-2_m1a, UI61-3_m1a, UI66-3_m3_c | CAPITALS | MEASURED |
| 69 | `run.pause.resume` | `RESUME` | main | controller_lost, end_run_confirm, leave_prompt, pause, restart_confirm | R6 UI61-1_m1a, UI61-2_m1a, UI61-3_m1a, UI66-3_m3_c | CAPITALS | MEASURED |
| 70 | `run.pause.settings` | `SETTINGS` | second | controller_lost, end_run_confirm, leave_prompt, pause, restart_confirm | R6 UI61-1_m1a, UI61-2_m1a, UI61-3_m1a, UI66-3_m3_c | CAPITALS | MEASURED |
| 71 | `run.result.main_menu` | `MAIN MENU` | second | defeat, victory | R6 UI62-1, UI66-3_m4_c (Victory); UI63-1_m3_c, UI66-3_m5_c (Defeat) | CAPITALS | MEASURED |
| 72 | `run.result.retry` | `RETRY` | main, second | defeat, victory | R6 UI62-1, UI66-3_m4_c (Victory); UI63-1_m3_c, UI66-3_m5_c (Defeat) | CAPITALS | MEASURED |
| 73 | `run.result.upgrades` | `UPGRADES` | second | defeat, victory | R6 UI62-1, UI66-3_m4_c (Victory); UI63-1_m3_c, UI66-3_m5_c (Defeat) | CAPITALS | MEASURED |
| 74 | `run.victory.continue` | `CONTINUE` | main | victory | none: R6 UI62-1 and UI66-3_m4_c, and Round 5 UI27-1, -2, -4 (look sheets), all paint NEXT LEVEL in this place. Note: the text file says an earlier painting drew CONTINUE here (STATED); which one is UNKNOWN | none painted | MEASURED |
| 75 | `run.victory.next` | `NEXT LEVEL` | main | victory | R6 UI62-1, UI66-3_m4_c | CAPITALS | MEASURED |
| 76 | `menu.codex.tab_achievements` | `ACHIEVEMENTS` | tab | codex_achievements, codex_armoury, codex_bestiary | R6 UI77-1_m1 take 2, UI77-2_m1 take 2, UI78-1_m1, UI78-3_m1 take 2, UI79-1_m1, UI79-3_m1 take 2 | CAPITALS | MEASURED |
| 77 | `menu.codex.tab_armoury` | `ARMOURY` | tab | codex_achievements, codex_armoury, codex_bestiary | R6 UI77-1_m1 take 2, UI77-2_m1 take 2, UI78-1_m1, UI78-3_m1 take 2, UI79-1_m1, UI79-3_m1 take 2 | CAPITALS | MEASURED |
| 78 | `menu.codex.tab_bestiary` | `BESTIARY` | tab | codex_achievements, codex_armoury, codex_bestiary | R6 UI77-1_m1 take 2, UI77-2_m1 take 2, UI78-1_m1, UI78-3_m1 take 2, UI79-1_m1, UI79-3_m1 take 2 | CAPITALS | MEASURED |
| 79 | `menu.store.tab_armour` | `ARMOUR` | tab | buy_confirm, outfitter, store | R6 UI75-3_m1 to m6 (m3 take 2), UI75-1_m1; Outfitter R6 UI74-3_m1 take 2, UI74-3_m2 take 2 | CAPITALS | MEASURED |
| 80 | `menu.store.tab_banners` | `BANNERS` | tab | buy_confirm, outfitter, store | R6 UI75-3_m1 to m6 (m3 take 2), UI75-1_m1; Outfitter R6 UI74-3_m1 take 2, UI74-3_m2 take 2 | CAPITALS | MEASURED |
| 81 | `menu.store.tab_card_frames` | `CARD FRAMES` | tab | buy_confirm, outfitter, store | R6 UI75-3_m1 to m6 (m3 take 2), UI75-1_m1; Outfitter R6 UI74-3_m1 take 2, UI74-3_m2 take 2 | CAPITALS | MEASURED |
| 82 | `menu.store.tab_dyes` | `DYES` | tab | buy_confirm, outfitter, store | R6 UI75-3_m1 to m6 (m3 take 2), UI75-1_m1; Outfitter R6 UI74-3_m1 take 2, UI74-3_m2 take 2 | CAPITALS | MEASURED |
| 83 | `menu.store.tab_horse_cloth` | `HORSE CLOTH` | tab | buy_confirm, outfitter, store | R6 UI75-3_m1 to m6 (m3 take 2), UI75-1_m1; Outfitter R6 UI74-3_m1 take 2, UI74-3_m2 take 2 | CAPITALS | MEASURED |
| 84 | `menu.store.tab_weapons` | `WEAPONS` | tab | buy_confirm, store | R6 UI75-3_m1 to m6 (m3 take 2), UI75-1_m1 | CAPITALS | MEASURED |
| 85 | `run.pause.tab_build` | `BUILD` | tab | controller_lost, end_run_confirm, leave_prompt, pause, restart_confirm | R6 UI61-1_m1a, UI61-2_m1a, UI61-3_m1a | CAPITALS | MEASURED |
| 86 | `run.pause.tab_stats` | `STATS` | tab | controller_lost, end_run_confirm, leave_prompt, pause, restart_confirm | R6 UI61-1_m1a, UI61-2_m1a, UI61-3_m1a | CAPITALS | MEASURED |

## 1. Counts by kind of plate and case

By key (each key once):

| group | Mixed | CAPITALS | both | none painted | keys |
|---|---|---|---|---|---|
| mixed-case button keys | 25 | 0 | 0 | 3 | 28 |
| mixed-case tab keys | 6 | 0 | 0 | 2 | 8 |
| capital button keys | 0 | 34 | 0 | 5 | 39 |
| capital tab keys | 0 | 11 | 0 | 0 | 11 |
| all | 31 | 45 | 0 | 10 | 86 |

By kind of plate (a key laid on two kinds of plate counts once under each, so this table adds to 98, not 86; the case is the key's):

| kind of plate | Mixed | CAPITALS | both | none painted | key-and-plate pairs |
|---|---|---|---|---|---|
| hero | 0 | 4 | 0 | 0 | 4 |
| main | 8 | 17 | 0 | 3 | 28 |
| second | 8 | 15 | 0 | 4 | 27 |
| second2 | 0 | 0 | 0 | 0 | 0 |
| dock | 0 | 3 | 0 | 0 | 3 |
| warn | 2 | 3 | 0 | 1 | 6 |
| small | 3 | 1 | 0 | 0 | 4 |
| tool | 7 | 0 | 0 | 0 | 7 |
| tab | 6 | 11 | 0 | 2 | 19 |

The 10 keys with no painting: `menu.remap.reset` (Reset to defaults), `menu.save.play_unsaved` (Play without saving), `menu.settings.key_bindings.label` (Remap keys), `menu.remap.tab_controller` (Controller), `menu.remap.tab_keyboard` (Keyboard), `menu.map.enter` (ENTER), `menu.resume.discard` (DISCARD RUN), `menu.resume.discard_btn` (DISCARD), `menu.stable.equip` (EQUIP), `run.victory.continue` (CONTINUE).

Five more keys have no Round 6 painting and are read from Round 5: `run.pause.leave_cancel`, `run.pause.leave_end_btn`, `run.pause.leave_save_btn`, `run.pause.restart_btn` (Mixed; Round 5 UI26 and UI29) and `menu.credits.to_map` (CAPITALS; Round 5 UI46). The campaign ending's CONTINUE is also Round 5 only (UI46-3 m4).

A caution on the plate table: where a key sits on two kinds of plate, I did not always see both painted. Seen on one kind only: `menu.save.export_btn` (small, not main), `run.card.cancel` (second, not tool), `menu.common.continue` (warn place on the delete prompt and hero on the Round 5 ending, not the import prompt's main).

## 2. Keys where the text file's case differs from the painting's

None. MEASURED on the 76 painted keys: each is painted in the case the text file holds today.

Two keys differ in the word, not the case (MEASURED):

- `menu.abandon.action`: the text file says `ABANDON`; the red plate on Round 6 UI80-3_m1 reads `CONFIRM`.
- `menu.resume.abandon`: the text file says `ABANDON`; the upright Round 6 UI82-1_m1_c take 2 and m2_c take 2 read `ABANDON RUN`; the sideways UI82-2_m1 and UI82-2_m2 take 2 read `ABANDON`.

## 3. Words painted in both cases

Four words, the same four the text tools builder's file lists as seven key pairs (MEASURED):

| word | painted Mixed on | painted in CAPITALS on |
|---|---|---|
| Cancel | Round 6 UI58-3_m5 take 2, UI58-1_m5 (banish prompt); Round 5 UI26-1 m2, UI26-3 m2, UI26-1 m3, UI29-1 m4 (leave, end, restart prompts) | Round 6 UI80-3_m1, UI80-3_m2 take 2, UI80-3_m3 take 2, UI80-1_m2, UI80-4_m2 (abandon, buy, refund prompts); UI69-3_m2_c, m4_c, m5_c take 2 (import and delete prompts); UI73-3_m2 take 2 |
| Continue | Round 6 UI59-3_m4 take 2, UI59-1_m4, UI59-4_m4 take 2 (evolution) | Round 6 UI81-3_m1_c, UI81-3_m3 (mount won); UI69-3_m4_c take 2 (delete prompt); Round 5 UI46-3 m4 (campaign ending) |
| Restart | Round 5 UI29-1 m4 (the restart prompt's own button) | Round 6 UI61-1_m1a, UI61-2_m1a, UI61-3_m1a, UI66-3_m3_c (Pause) |
| Delete save | Round 6 UI69-3_m1_c take 2, UI69-4_m1 take 2, UI69-3_m8_c take 2, UI69-1_m8, UI69-2_m8 (the Settings button) | Round 6 UI69-3_m5_c take 2, UI69-2_m5 (the delete prompt's red button) |

Near pairs that are not the same word: `Import save code` (Mixed, Settings) and `IMPORT` (CAPITALS, the import prompt); `Export save code` and `Export code` are both Mixed. `Skip`, `Banish` and `Resume` are each in one case wherever painted (Skip and Banish Mixed, RESUME capitals).

## 4. Per screen: are all its button and tab words in one case on its painting

- abandon_confirm: yes, CAPITALS (UI80-3_m1: CANCEL, CONFIRM, over a capital menu).
- banish_confirm: yes, Mixed (UI58-3_m5 take 2, UI58-1_m5: Banish, Cancel, and the tools behind).
- buy_confirm: yes, CAPITALS (UI80-3_m2 take 2, UI80-1_m2, UI80-4_m2, UI73-3_m2 take 2).
- campaign_ending: yes, CAPITALS (Round 5 UI46-3 m4: CONTINUE; no Round 6 painting).
- chest: yes, Mixed (UI66-3_m2_c, UI66-1_m2_c, Round 5 UI22-3_m7: Collect, Redraw, Skip).
- codex_armoury, codex_bestiary, codex_achievements: yes for the tabs, CAPITALS (UI77, UI78, UI79). The small section chips inside the page (Weapons, Evolved Forms, Relics, Fusions; All lands) are Mixed, but they are chips, not among the 86 keys.
- controller_lost: yes, CAPITALS (UI65-3_m3, UI65-1_m3: RESUME).
- credits: yes, CAPITALS (Round 5 UI46-4 m5: BACK, WORLD MAP; no Round 6 painting).
- defeat: yes, CAPITALS (UI63-1_m3_c, UI66-3_m5_c).
- delete_save: no: the prompt's CANCEL, CONTINUE, DELETE SAVE are CAPITALS and the Settings page under it has Mixed tabs and buttons (UI69-3_m4_c take 2, UI69-3_m5_c take 2). The prompt alone is in one case.
- end_run_confirm: no: the prompt's End the run and Cancel are Mixed over Pause's capital buttons and tabs (Round 5 UI26-1 m3; no Round 6 painting). The prompt alone is in one case.
- evolution, fusion: yes, Mixed (UI59-3_m1 to m4 take 2, UI59-1_m4, UI59-4_m4 take 2: Skip, Continue).
- evolve_fuse_choice: yes, Mixed (UI84-3_m1, UI84-3_m2, UI84-1_m1: Not now).
- import_save: no: the prompt's CANCEL and IMPORT are CAPITALS over Settings' Mixed tabs and buttons (UI69-3_m2_c take 2, UI69-3_m3_c take 2). The prompt alone is in one case.
- land_view: yes, CAPITALS (UI71-3_m1_c, UI71-1_m1: START, BACK).
- leave_prompt: no: the prompt's Save and leave, End the run, Cancel are Mixed over Pause's capitals (Round 5 UI26-1 m2, UI26-3 m2; no Round 6 painting). The prompt alone is in one case.
- level_up: yes, Mixed (UI58-3_m1 take 2, UI58-1_m1, UI66-1_m1_c: the four tools).
- loadout: yes, CAPITALS (UI73-3_m1 take 2: OUTFITTER, RIDE OUT, small BUY).
- main_menu: yes, CAPITALS, on UI68-3_m1_c take 4, UI68-3_m2_c take 2, UI68-1_m1 take 2, UI68-1_m2 take 2. No on UI68-3_m4_c take 2 and UI68-1_m4 take 2, where `View victory` is Mixed above the capital buttons.
- mount_won: yes, CAPITALS (UI81-3_m1_c, UI81-3_m3: CONTINUE).
- outfitter: yes, CAPITALS (UI74-3_m1 take 2, m2 take 2: five tabs, EQUIP).
- pause: yes, CAPITALS (UI61-1_m1a, UI61-2_m1a, UI61-3_m1a, UI66-3_m3_c: two tabs, four buttons).
- refund_confirm: yes, CAPITALS (UI80-3_m3 take 2: CANCEL, REFUND).
- remap_keys: no painting (STATED, remap_keys DIFF).
- restart_confirm: no: the prompt's Restart and Cancel are Mixed over Pause's capitals (Round 5 UI29-1 m4; no Round 6 painting). The prompt alone is in one case.
- resume_panel: yes, CAPITALS (UI82-1_m1_c take 2, m2_c take 2, UI82-2_m1, UI82-2_m2 take 2: RESUME, ABANDON RUN or ABANDON). DISCARD RUN and DISCARD are not painted.
- revive_prompt: yes, Mixed (UI65-3_m1, UI65-1_m1, UI65-4_m1 take 2: Rise again, Fall).
- save_notices: yes, Mixed, where painted: Retry save and Export code (UI69-3_m6_c take 2), Take over (UI69-3_m7_c take 2), both on Settings. The `incompatible` view (Export code, Play without saving, DELETE SAVE) was never painted (STATED), and as composed it would mix the cases.
- settings: yes, Mixed, for its six tabs and its buttons (UI69-3_m1_c take 2, m6, m7, m8 take 2, UI69-4_m1 take 2, UI69-1_m8, UI69-2_m8). Its back plate reads `BACK` in capitals on the same paintings; the back plate is not among the 86 keys.
- stable: no button word painted (STATED: "No painting shows `EQUIP`").
- store: yes, CAPITALS (UI75-3_m1 to m6, UI75-1_m1: six tabs, BUY with the price).
- teach_captions: yes, Mixed (UI85-3_m1_c take 2: the four tools; UI85-3_m2_c take 3: Collect).
- title: yes, CAPITALS (UI67-3_m1_c, UI67-4_m1: RIDE; UI67-3_m2_c, UI67-3_m3_c take 2, UI67-1_m3: MAIN MENU, and RESUME on the gold card).
- upgrades: yes, CAPITALS (UI72-2_m1, UI72-3_m1 take 2: REFUND, BUY).
- victory: yes, CAPITALS (UI62-1, UI66-3_m4_c: NEXT LEVEL, UPGRADES, RETRY, MAIN MENU).
- world_map: no button word painted (ENTER is not on UI81-3_m2_c).

All lines MEASURED on the paintings named, except where a line says STATED. `kit_swatch` is a parts sheet, not a screen with a painting.

## The crops

- `button_case_crops_1.jpg`: the 28 mixed-case button keys, one cell each; three cells say none painted.
- `button_case_crops_2.jpg`: the 8 mixed-case tab keys (two say none painted), then the capital tabs of Codex, Store, Outfitter and Pause.
- `button_case_crops_3.jpg`, `button_case_crops_4.jpg`: all 39 capital button keys in key order, one crop each; five cells say none painted.

Each sheet is 1,200 by 920 (1.10 million pixels). Every crop is from a painting, or from the painted half of a writer's look sheet where the Round 5 file is not on this machine; the label strip sits above the crop. I opened each saved sheet and no label covers a word (MEASURED).

## What I did not do

- I did not open every painting of every key: one or two a key and shape, more where a word might disagree. A painting I did not open could differ; none of those opened did.
- The Round 5 files for UI26, UI27, UI29 (m4), UI34 and UI46 were not found on this machine, so those words are read from the painted half of the look sheets, at the look sheets' size.
- The Round 4 and 5 ids in the text file's status column (UI3-1, UI13-1, UI14-1) were not opened: each of those words has a Round 6 painting.
