# Digest of the writers' look reviews (DIFF.md files), for ruling G2R-13

Kept by the look DIFF collator (`/root/look_diff_collator`), Mon Nov 30, 2026. This copy written 10:39 PM MT.

How to read this file:

- A source is written `<screen> <id>`. It means the file `/home/user/workspace/dk_compose/out/<screen>/look/DIFF.md` and the line of that file with that id or number (for example `chest 41`, `hud A6`, `upgrades U-A8`). Where a file has no line ids the heading is named.
- Everything in the tables and lists is copied from the writers: their words and their numbers. It is STATED by the file named unless a line says otherwise. `about` is the writer's word.
- My own statements are marked MEASURED (I read it in the file named, or counted it there), STATED (the file says so) or UNKNOWN.
- Letters, as the files use them: R a ruling says so; F a floor; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference. PROPOSAL is a writer's own idea.
- Units: pt on phones and iPad; px of 1920 by 1080 on the computer, unless the row says otherwise.
- I judged nothing and changed nothing outside `/home/user/workspace/dk_decisions/round7/look_diff_collator/`.

How it was made (MEASURED):

- Sections 2 and 3 are merged by hand from my reading of every file. Every line id in them was checked by a script to exist in the file named.
- The Codex shell (lines S1 to S12) stands word for word in the three Codex files (MEASURED by comparing the three texts; STATED by its heading: "the same lines stand in all three DIFF.md files; counted once"). Sections 4 to 10 print it once, under `codex_achievements`; it speaks for `codex_armoury` and `codex_bestiary` as well.
- Sections 1 and 4 to 10 are copied out of the files by a script (`_tools/` in my folder), so the words and numbers are the writers'. Where a script picked lines by a word search, the section's first lines say which words.
- After G2R-13 Part 1 (10:16 PM MT) writers began adding sections to their files that say what each line is built with (first seen: `land_view`, "After G2R-13 Part 1 (10:20 PM MT)"). Sections 2 and 3 are my merge of the lines as written before that ruling.
- Where such a section changes a letter ("was R, now B"), sections 5, 6 and 8 still list the line under its first letter (MEASURED: the script reads the letter on the line itself). The questions left open after Part 1 are collected in `OPEN-QUESTIONS.md` beside this file.
- The files were still changing while I read. `_snap/` in my folder holds the text of each file as it stood when this copy was made; the table in section 1 gives each file's clock time.

## 1. Files read

| Screen | Path | Lines | Writer's own counts by letter | Time in its header (MT) | File's clock time (MT) |
| --- | --- | --- | --- | --- | --- |
| abandon_confirm | `/home/user/workspace/dk_compose/out/abandon_confirm/look/DIFF.md` | 60 | R 2, F 0, C 0, K 0, B 7 | 9:31 PM | 10:23 PM |
| app_icon | `/home/user/workspace/dk_compose/out/app_icon/look/DIFF.md` | 52 | B 4, C 2, R 1, F 1, K 0, MATCH 1 | 9:26 PM | 10:23 PM |
| banish_confirm | `/home/user/workspace/dk_compose/out/banish_confirm/look/DIFF.md` | 64 | B 8, R 2, K 1, C 1, F 0. Total 12. | 9:34 PM | 10:23 PM |
| boss_bar | `/home/user/workspace/dk_compose/out/boss_bar/look/DIFF.md` | 108 | none written. My count by first letter (MEASURED): B 14, K 6, R 1, F 1, MATCH 2, not lettered 1 (line 24) | 9:40 PM | 10:25 PM |
| boss_warning | `/home/user/workspace/dk_compose/out/boss_warning/look/DIFF.md` | 94 | none written. My count (MEASURED): B 6, R 5, F 1, MATCH 1 | 9:40 PM | 10:25 PM |
| buy_confirm | `/home/user/workspace/dk_compose/out/buy_confirm/look/DIFF.md` | 113 | B 15, R 3, C 2, K 1, F 0. Total 21 (counted from the lines above). | 9:41 to 9:43 PM | 10:37 PM |
| campaign_ending | `/home/user/workspace/dk_compose/out/campaign_ending/look/DIFF.md` | 78 | B 9, K 4, R 2, F 0, C 0, MATCH 1 | 9:25 PM | 10:23 PM |
| chest | `/home/user/workspace/dk_compose/out/chest/look/DIFF.md` | 218 | MEASURED by counting the list above: 53 lines. B 34 (item 2 is the shared underlay, not my part; item 34 is "B, else F"). R 5 (3, 12, 22, 44, 45; item 12 also has a B for the word). F 2 (8, 41). C 4 ( | 9:27 to 9:32 PM | 10:25 PM |
| codex_achievements | `/home/user/workspace/dk_compose/out/codex_achievements/look/DIFF.md` | 75 | This screen: R 1, F 2, C 0, K 2, B 13 (total 18). Shell (shared, counted once for the three): R 1, F 1, C 0, K 1, B 9 (total 12). | 10:26 PM | 10:26 PM |
| codex_armoury | `/home/user/workspace/dk_compose/out/codex_armoury/look/DIFF.md` | 81 | This screen: R 0, F 0, C 2, K 1, B 18 (total 21). Shell (shared, counted once for the three): R 1, F 1, C 0, K 1, B 9 (total 12). | 10:26 PM | 10:26 PM |
| codex_bestiary | `/home/user/workspace/dk_compose/out/codex_bestiary/look/DIFF.md` | 109 | This screen: R 4, F 0, C 4, K 2, B 23 (total 33). Shell (shared, counted once for the three): R 1, F 1, C 0, K 1, B 9 (total 12). | 10:26 PM | 10:26 PM |
| controller_lost | `/home/user/workspace/dk_compose/out/controller_lost/look/DIFF.md` | 50 | none written. My count (MEASURED): B 8, K 3, R 2, C 1 | 9:30 PM | 10:23 PM |
| credits | `/home/user/workspace/dk_compose/out/credits/look/DIFF.md` | 87 | B 13, K 3, R 2, C 1, F 0 | 9:25 PM | 10:23 PM |
| defeat | `/home/user/workspace/dk_compose/out/defeat/look/DIFF.md` | 126 | R 0, F 2, C 2, K 5, B 27. | 9:45 PM | 10:23 PM |
| delete_save | `/home/user/workspace/dk_compose/out/delete_save/look/DIFF.md` | 69 | B 14 (two the library's alone: 15, 20), R 3, K 2, F 0, C 0, MATCH 1 | 9:37 PM | 10:23 PM |
| end_run_confirm | `/home/user/workspace/dk_compose/out/end_run_confirm/look/DIFF.md` | 43 | none written. My count (MEASURED): B 9, R 2, K 1 | 9:30 PM | 10:23 PM |
| evolution | `/home/user/workspace/dk_compose/out/evolution/look/DIFF.md` | 170 | Lines 56. A line that carries two letters is counted under each. | 9:27 PM | 10:24 PM |
| evolve_fuse_choice | `/home/user/workspace/dk_compose/out/evolve_fuse_choice/look/DIFF.md` | 99 | Lines 32. A line that carries two letters is counted under each. | 9:28 PM | 10:24 PM |
| found_banner | `/home/user/workspace/dk_compose/out/found_banner/look/DIFF.md` | 68 | B 12, K 1, R 0, F 0, C 0. One line (5) is another writer's. | 9:42 PM | 10:24 PM |
| fusion | `/home/user/workspace/dk_compose/out/fusion/look/DIFF.md` | 68 | Lines 16. | 9:28 PM | 10:24 PM |
| hud | `/home/user/workspace/dk_compose/out/hud/look/DIFF.md` | 233 | MEASURED by counting the rows above: 54 differences. By the first letter of each row: B 30, K 13, R 6, C 3, | 9:33 PM | 10:23 PM |
| import_save | `/home/user/workspace/dk_compose/out/import_save/look/DIFF.md` | 92 | B 20 (two the library's alone: 31, 32), R 3, C 2, F 2, K 4, MATCH 1 | 9:37 PM | 10:23 PM |
| kit_swatch | `/home/user/workspace/dk_compose/out/kit_swatch/look/DIFF.md` | 81 | B 15, K 2, R 1, F 0, C 0 | 9:26 PM | 10:23 PM |
| land_rules | `/home/user/workspace/dk_compose/out/land_rules/look/DIFF.md` | 84 | B 16 (line 14 counted as B), K 3, C 1, R 0, F 0. MATCH: 1. PROPOSAL without a letter: 1. One line (8) is another writer's. | 9:43 PM | 10:24 PM |
| land_view | `/home/user/workspace/dk_compose/out/land_view/look/DIFF.md` | 205 | R 3, F 4, C 0, K 10, B 25 | 9:25 PM | 10:23 PM |
| leave_prompt | `/home/user/workspace/dk_compose/out/leave_prompt/look/DIFF.md` | 43 | none written. My count (MEASURED): B 8, K 2, R 1 | 9:30 PM | 10:23 PM |
| level_up | `/home/user/workspace/dk_compose/out/level_up/look/DIFF.md` | 156 | B 31, K 5, R 4, C 2, F 3. Total 45. | 9:33 PM | 10:23 PM |
| loadout | `/home/user/workspace/dk_compose/out/loadout/look/DIFF.md` | 115 | 34 lines. B 24 (1, 2, 3, 5, 7, 8, 9, 11 to 23, 25, 26, 32, 34), R 5 (1 today, 4, 6, 13, 30), F 4 (4, 7, 13, 24), C 1 (31), K 4 (27, 28, 29, 33), MATCH 1 (10). Lines 1, 4, 7 and 13 carry more than one  | 9:27 PM | 10:24 PM |
| main_menu | `/home/user/workspace/dk_compose/out/main_menu/look/DIFF.md` | 118 | R 4, F 2, C 1, K 3, B 22 | 9:31 PM | 10:23 PM |
| mount_won | `/home/user/workspace/dk_compose/out/mount_won/look/DIFF.md` | 91 | B 12, R 2, K 4, MATCH 1. | 9:38 PM | 10:23 PM |
| outfitter | `/home/user/workspace/dk_compose/out/outfitter/look/DIFF.md` | 113 | 33 lines. B 22 (1, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 19 to 24, 26, 31), R 5 (1 today, 2, 6, 9, 29), F 1 (12), C 4 (10, 13, 17, 30), K 3 (27, 28, 32), MATCH 3 (18, 25, 33). Lines 1, 6, 12,  | 9:30 PM | 10:24 PM |
| pause | `/home/user/workspace/dk_compose/out/pause/look/DIFF.md` | 87 | none written. My count (MEASURED): B 15, K 6, R 3, F 3, C 3 | 9:30 PM | 10:23 PM |
| post_revive | `/home/user/workspace/dk_compose/out/post_revive/look/DIFF.md` | 50 | R 2, F 0, C 0, K 1, B 3. One MATCH. | 9:45 PM | 10:23 PM |
| refund_confirm | `/home/user/workspace/dk_compose/out/refund_confirm/look/DIFF.md` | 118 | B 9, R 3, K 2, C 0, F 0. Fourteen differences. | 9:30 to 9:33 PM | 10:25 PM |
| remap_keys | `/home/user/workspace/dk_compose/out/remap_keys/look/DIFF.md` | 60 | B 9, R 1, K 1, F 0, C 0, PROPOSAL kept 1 | 9:37 PM | 10:23 PM |
| restart_confirm | `/home/user/workspace/dk_compose/out/restart_confirm/look/DIFF.md` | 44 | none written. My count (MEASURED): B 10, R 1, K 1 | 9:30 PM | 10:23 PM |
| resume_panel | `/home/user/workspace/dk_compose/out/resume_panel/look/DIFF.md` | 95 | R 3, F 2, C 2, K 0, B 15 | 9:31 PM | 10:23 PM |
| revive_prompt | `/home/user/workspace/dk_compose/out/revive_prompt/look/DIFF.md` | 73 | R 3, F 0, C 0, K 3, B 10. | 9:45 PM | 10:23 PM |
| save_notices | `/home/user/workspace/dk_compose/out/save_notices/look/DIFF.md` | 66 | B 6, R 1, F 2, K 2, C 0, MATCH 2 | 9:37 PM | 10:23 PM |
| settings | `/home/user/workspace/dk_compose/out/settings/look/DIFF.md` | 156 | MEASURED by counting the last cell of the 50 lines above, a mixed line by its first letter: B 29, R 11, K 4, C 1, F 1, MATCH 4. F and C also stand second in A3, A15 (F) and A10 (C); K second in T10. | 9:25 PM | 10:24 PM |
| stable | `/home/user/workspace/dk_compose/out/stable/look/DIFF.md` | 130 | B 20, R 4, C 5, F 1, K 5, MATCH 2. | 9:37 PM | 10:23 PM |
| store | `/home/user/workspace/dk_compose/out/store/look/DIFF.md` | 189 | B 29, K 5, C 4, R 3, F 2. Total 43 (counted from the lines above). | 9:30 to 9:41 PM | 10:37 PM |
| teach_captions | `/home/user/workspace/dk_compose/out/teach_captions/look/DIFF.md` | 138 | B 21 (line 14a added by 10:00 PM), R 4 (one more if line 27 is granted), C 1, K 5 (studs counted once per moment), F 0. MATCH in place: 2 lines. One line (29) is another writer's. | 9:43 PM | 10:24 PM |
| title | `/home/user/workspace/dk_compose/out/title/look/DIFF.md` | 105 | R 3, F 1, C 1, K 3, B 17 | 9:31 PM | 10:23 PM |
| upgrades | `/home/user/workspace/dk_compose/out/upgrades/look/DIFF.md` | 171 | B 26, R 6, K 4, C 4, F 0. Forty differences. Two of the R (U-A1, U-T1) turn B if G2R-13 replaces L4. | 9:19 to 9:33 PM | 10:27 PM |
| victory | `/home/user/workspace/dk_compose/out/victory/look/DIFF.md` | 119 | R 0, F 2, C 1, K 4, B 25. | 9:45 PM | 10:23 PM |
| world_map | `/home/user/workspace/dk_compose/out/world_map/look/DIFF.md` | 164 | B 23 (lines 1, 2, 3, 4, 5, 7, 8, 10, 12, 17, 22 to 29, 32, 33, 34, 37, 38; of them 28, 29, 32, 33, 34 are also K). R 5 (6, 13, 14, 15, 16). F 2 (18, 19). C 2 (20, 21). K alone 3 (30, 31, 35). Match or | 9:26 PM | 10:24 PM |

- MEASURED: 47 of 47 screen folders under `/home/user/workspace/dk_compose/out` hold a `look/DIFF.md` at 10:39 PM MT. Not counted as screens: `_example_parts`, `_example_pause`, `_example_store`, `examples`, `proof`.
- MEASURED: 0 screens have no `DIFF.md` yet: .

## 2. Library parts asked for

One row per part, most screens first. A part with many wishes runs over several rows marked `(more)`. The count of screens is MEASURED by me from the ids listed. Rows 1a, 1b and 1c are one family (the writers say so: `delete_save` rebuild "the same head as the title banner of G2R-13";
`leave_prompt 1` "the same banner as a panel, one size down"): together 41 of 47 screens read (MEASURED: all but app_icon, boss_bar, hud, land_rules, post_revive, teach_captions).

| # | Part | What it must do (each distinct wish) | Who asks (screens) | DIFF line ids |
| --- | --- | --- | --- | --- |
| 1a | Title banner as one part (`chrome.title_banner`; crest, title, divider) | Crest on every shape, phones too (seal 52 lapping the plate by 23 on the upright phone); | 20: banish_confirm, | chest 1, 5, 6, 13, 15, 34; evolution E5 to E8, E11, E12, E14; evolve_fuse_choice C11, C23, C24, C25; fusion U5, U10, U11; level_up S1, T1, T3, T4; pause 1, 16, 22; banish_confirm A5 |
| 1a (more) | the same | the kit's `divider` under the word, laid by the banner; height by shape, near the painted 80 pt upright; crest size by argument | boss_warning, campaign_ending, chest, codex_bestiary, controller_lost, defeat, evolution, evolve_fuse_choice, found_banner, fusion, kit_swatch, level_up, main_menu, mount_won, pause, resume_panel, revive_prompt, title, victory | (as above) |
| 1a (more) | the same | A plate wide enough for the family's widest title at one size (three titles of one screen share a size); stands where the painting has it (in the HUD's band on iPad and computer); divider "if ruled in" | evolve_fuse_choice, chest | evolve_fuse_choice C13; chest 15 and its rebuild line |
| 1a (more) | the same | Without the plate (plain title: crest, words, rule with a diamond), or as a panel's crest head; on a panel's top edge with the strip panel hung under it; at prompt size; its height on the sideways phone; the divider's width as a share of the panel | mount_won, level_up, controller_lost | mount_won A5, S4; level_up A1, A2; controller_lost 1, 13 |
| 1a (more) | the same (`w.lettering`, Title and Ending lettering) | Take the title size per shape; scale divider (about 0.7 of the title's width) and crest (about 0.9) from the title, | campaign_ending, title, main_menu, resume_panel, boss_warning | campaign_ending E6, E7, E10, E11, E17; title T2, T16, T19; main_menu M21; resume_panel P8, P15; boss_warning 8 |
| 1a (more) | the same | not from fixed kit sizes; lettering width per shape; the crest's true drawn box; rule as long as the word with a four-point star glyph; a title style with the bevel; the gold title ink as a named style | (as above) | (as above) |
| 1a (more) | the same | a short kind with the red pennant (`title_banner(short=True)`, `ribbon.red`; K if that piece is not the pennant); the kit's `panel.crest` at a notice plate's top edge "if the lead rules a crest on passing notices" | victory, found_banner | victory A11, T1; found_banner 13 |
| 1a (more) | the same | `title_banner` with the divider; the kit's `divider` at the title's width on every shape | defeat, revive_prompt | defeat T1; revive_prompt T1 |
| 1a (more) | the same | `chrome.title_banner`'s crest over an entry's name | codex_bestiary | codex_bestiary E11 |
| 1b | Menu header (`chrome.header`) in the painted form | Centred title, crest, | 13: codex_achievements, codex_armoury, codex_bestiary, credits, land_view, loadout, outfitter, remap_keys, settings, stable, store, upgrades, world_map | credits C1 to C4, C7, C11, C14, C18, C19; land_view 1, 2, 14, 16, 27, 28; loadout 1, 21, 26, 32; outfitter 1, 20, 31; remap_keys 1, 8, 11; |
| 1b (more) | the same | divider or rules at both sides; a sub line (the land line); holds Back, the centred name and the wallet pill; a Back that is a plate of its own; `chrome.header(within=)` with the new plate; a kind without the bar (two plates over art); | (as above) | settings A2, S1; stable A1; store A1, S10, T1; upgrades U-A1, U-T1; world_map 17 |
| 1b (more) | the same | usable inside a panel with a hairline under and a foot band part; takes a Back box at its left without pushing the title off centre; sizes the crest from the title | (as above) | (as above) |
| 1b (more) | the same | the library's menu header "as G2R-13 rules it"; the header takes a row of tabs between the title and the wallet; | codex_achievements, codex_armoury, codex_bestiary | codex_achievements S1, S2 (shell lines, the same words in codex_armoury and codex_bestiary) |
| 1b (more) | the same | "a word from the lead, because draft D8 centres the title under the crest and the painted Codex has crest and title at the left with the tabs beside them" | (as above) | (as above) |
| 1c | Prompt head inside `chrome.prompt` | Crest on the prompt's top edge (as an option); gold display title; long rule or divider with diamond or star under it; "the banner part at prompt size" | 10: abandon_confirm, banish_confirm, buy_confirm, delete_save, end_run_confirm, import_save, leave_prompt, refund_confirm, restart_confirm, save_notices | abandon_confirm A3, A6, A7; |
| 1c (more) | the same | (as above) | (as above) | banish_confirm T1; delete_save 5, 12, 13, 14; end_run_confirm 4; import_save 11, 21, 22, 23; leave_prompt 1; refund_confirm R-T1, R-T2; restart_confirm 5; save_notices rebuild line `incompatible` |
| 1c (more) | the same | `chrome.prompt(crest=True)`; the ruled prompt title size and colour | buy_confirm | buy_confirm S1, T1, T2 |
| 2 | Button kinds with height and word size per shape (main gold, a "hero" main, second iron `button2`, small, second action) | Painted plate height per | 32: abandon_confirm, | abandon_confirm A5; banish_confirm S3; campaign_ending E8, E9; chest 7, 9, 12; controller_lost 7; credits C12, C13; delete_save 9, 10; end_run_confirm 7; evolution E10, E48; evolve_fuse_choice C20; fusion U9 |
| 2 (more) | (as above) | shape; word with capitals near 0.4 to 0.5 of the plate; `w.button_w` for them; gold and iron pieces at the new heights (86 and 75 pt) with rivets; tool height by shape (painted 69 on iPad, LR240 says 52) | banish_confirm, buy_confirm, campaign_ending, chest, controller_lost, credits, defeat, delete_save, end_run_confirm, evolution, | (as above) |
| 2 (more) | the same | (as above) | evolve_fuse_choice, fusion, import_save, kit_swatch, land_view, leave_prompt, level_up, loadout, main_menu, mount_won, outfitter, pause, refund_confirm, restart_confirm, resume_panel, revive_prompt, settings, store, title, upgrades, victory | (as above) |
| 2 (more) | the same | (ids continued) | (as above) | import_save 17, 18; kit_swatch S8, S9; land_view 24; leave_prompt 5, 6, 7; level_up S5, A15; loadout 20, 22; main_menu M16, M17; mount_won S3; outfitter 22; pause 11, 15; refund_confirm R-S4; restart_confirm 7; resume_panel P12, P13; settings S8, rebuild 4; store S1; title T10, T11, T12; upgrades U-S4, U-A8 |
| 2 (more) | the same | a taller main button beside three lower ones on one line | buy_confirm, victory | buy_confirm S4; victory A14, S3 |
| 2 (more) | the same | a taller main button; two equal buttons, on the sideways phone the tall kind (75); equal shares in `side_panel` (or `buttons_widths(..., equal=True)`) | defeat, revive_prompt | defeat A15; revive_prompt A3, S3 |
| 3 | Rules and dividers by argument | A long hairline rule; | 15: banish_confirm, boss_warning, campaign_ending, codex_achievements, codex_armoury, codex_bestiary, defeat, land_view, mount_won, pause, stable, store, teach_captions, title, victory | banish_confirm A4; boss_warning 10; campaign_ending E10; land_view 31, 42; mount_won A6; pause 26; stable A15, T6; store T2; title T19 |
| 3 (more) | the same | a centred line between rules; a vertical (upright) rule piece, the divider turned; `w.rule(S, box, taper=True)` or a half of `divider`; `w.divider` in cards and panes, diamond form; divider's length from the word | (as above) | (as above) |
| 3 (more) | the same | the divider part with a centre star over a total row | victory | victory A10, T3 |
| 3 (more) | the same | a gold rule each side of the words (the kit's `divider` halves) | defeat, teach_captions | defeat A11, T3; teach_captions 12, 13, 21 |
| 3 (more) | the same | `w.divider` upright; rule with a diamond under a name | codex_achievements, codex_armoury, codex_bestiary | codex_achievements A17, A18; codex_armoury W18; codex_bestiary E11 |
| 4 | Dim layer under a prompt, panel or overlay | No blur (dimmed and sharp); | 12: banish_confirm, chest, delete_save, end_run_confirm, import_save, leave_prompt, level_up, pause, refund_confirm, restart_confirm, resume_panel, victory | banish_confirm A2; chest 2; delete_save 20; end_run_confirm 12; import_save 32; leave_prompt 11; level_up A12; pause 14; |
| 4 (more) | the same | lighter, so the parent or the painting shows; strength set against UI37-1 m3; leaves the wallet (computer: BACK too) clear; the shared run underlay sharp and dimmed; a ruling: HUD and hand above or under the layer | (as above) | refund_confirm R-A3, R-A5; restart_confirm 12; resume_panel P22 |
| 4 (more) | the same | the field with no HUD under the panel (`chrome.parent` or `chrome.hud` with the HUD off; "one word from the lead") | victory | victory A4 |
| 5 | Section head (heading on a rule, pill on a top edge, panel with a heading) | Pill on a rule or on a frame's | 12: codex_achievements, codex_armoury, codex_bestiary, defeat, land_view, loadout, remap_keys, resume_panel, stable, store, upgrades, victory | land_view 31; loadout 14, 19, 25, 32; remap_keys 10; resume_panel P17; stable A13, S7; store A10; upgrades U-A17, U-T7, U-T8 |
| 5 (more) | the same | top edge; centred, pill on a rule and the wide bar (`w.section_head`); centred gold capitals with rules and diamonds at both sides; a panel part with a heading and divider ornament inside; a group box with a head pill on its top rule (`w.group`); a section heading between rules; heads in the section-head style | (as above) | (as above) |
| 5 (more) | the same | a block frame with a heading seat; `w.section_strip(gold=True)`; `pill.dark` seated on the frame's edge | victory | victory A6, T4, T5, S6 |
| 5 (more) | the same | framed blocks with a heading seat; `w.section_strip(gold=True)` seated on the frame's top edge | defeat | defeat A7, T4, T5 |
| 5 (more) | the same | a panel that takes a pill on its top edge (the count; PROPOSAL); a group box with a pill on its top edge | codex_achievements, codex_armoury, codex_bestiary | codex_achievements S5 (shell lines, the same words in codex_armoury and codex_bestiary); codex_armoury W5 |
| 6 | Shared card part (item card, choice card, look card) | `chest_card(S, art, name, lines, foot='parchment' or 'dark', | 10: chest, evolution, kit_swatch, level_up, loadout, outfitter, pause, stable, store, upgrades | chest 28 to 31, 33, 35 to 39, 47 to 50; level_up A6, A7, A10, T7; kit_swatch S6, S11, S12, S14; pause 3, 5; store A6, A9, T6 |
| 6 (more) | the same | seal=False)`: gold rim with corner rivets, dark picture tile the art fills, name on an iron ribbon, diamond divider, foot, inner room by `w.card_in`; head row face (tile, name block), divider, stats, divider, foot; row face in three columns; takes a size step; pill on the top edge, large name, rule, bold lines | (as above) | (as above) |
| 6 (more) | the same | Picture-tile form (picture to the frame, name in the foot); locked state that keeps the colour and centres a large padlock; | stable, upgrades, loadout, outfitter, evolution, store, chest | stable S5, S6; upgrades U-A12, U-A13, U-A18, U-S5, U-T4; loadout 5, 17, 34; outfitter 6, 13, 17, 26; evolution E23; chest 35 |
| 6 (more) | the same | centred card with a name rule and a foot divider; an inset thinner than 12 pt or a tile with a 4 pt rim that takes selected, locked and focus; a parchment card with a thin rim (which kit piece, or K); a seal on the top edge as an option; at a set height | (as above) | (as above) |
| 7 | Panels and wells | A hand panel (iron face, rim, rivets) that takes the banner on its top edge; panel sizes per shape with `crest=True`; | 10: codex_achievements, codex_armoury, codex_bestiary, controller_lost, level_up, mount_won, revive_prompt, settings, stable, store | controller_lost 3; level_up A1; mount_won A1; settings A1, T3, T4; stable A13, A14, T9; store T6 |
| 7 (more) | the same | a well (inset) plate; `w.panel` with a section head; a tall reveal panel with a crest head and a picture room; `panel.frame` round each pane; the shared side panel's width per shape | (as above) | (as above) |
| 7 (more) | the same | `side_panel(within=, side=)` already takes the side; the rider's ring box from the HUD module; equal button shares in `side_panel` | revive_prompt | revive_prompt A1, A3 |
| 7 (more) | the same | a library panel as high as its rows (grid, list, detail and entry text each in a panel) | codex_achievements, codex_armoury, codex_bestiary | codex_achievements S10 (shell lines, the same words in codex_armoury and codex_bestiary) |
| 8 | Picture tile (`w.picture_tile`) | Framed, cut corners, about 111 by 91 on phones; gold rim and corner studs behind every picture; the picture fills the tile; gold-rim tile for `lock_in`; tile size per shape | 8: chest, codex_achievements, codex_armoury, codex_bestiary, level_up, main_menu, resume_panel, title | chest 24, 26, 27; level_up T5, S7; main_menu M15; resume_panel P4; title T14 |
| 8 (more) | the same | a picture tile with a thin rim; a cell with a thin rim (picture fills the cell); a parchment picture tile; the cell's warm field; "the library's word on how a dark shape is drawn so it reads on the dark cell" | codex_achievements, codex_armoury, codex_bestiary | codex_achievements A13; codex_armoury W12, W13, W16; codex_bestiary G7, G9, G10 |
| 9 | Rows (`w.setting_row`, `w.row`) | A `lined` kind (lines with dividers in a well); help line outside the plate; row height per shape; a two-line slider row; a rail tab taller than 52; ruled rows; | 8: codex_achievements, codex_bestiary, defeat, pause, remap_keys, settings, upgrades, victory | pause 26; remap_keys 2, 3, 6, 7, 13; settings A17 to A20, A25, A6; upgrades U-T3 |
| 9 (more) | the same | focused-row glow (`w.row(..., glow=True)`); a selected row with a gold face; an upright rule in the row part | (as above) | (as above) |
| 9 (more) | the same | the results row with a plate and `lit=`, and `icon=`; the total row at a `total` size | victory | victory A7, A8, A10 |
| 9 (more) | the same | a dim state for the coin on the results row | defeat | defeat A8, A9, A11 |
| 9 (more) | the same | a row card with a thin rim; a plate row with a pill at its left | codex_achievements, codex_bestiary | codex_achievements A2, A17; codex_bestiary E6 |
| 10 | Prompt width (`chrome.prompt(..., width=)`) | Width per shape from the reference (delete: 62%, 75%, | 7: banish_confirm, buy_confirm, delete_save, end_run_confirm, import_save, refund_confirm, restart_confirm | banish_confirm A1; delete_save 1, 2, 3, 11; end_run_confirm 3; import_save 1, 5; refund_confirm R-S1; restart_confirm 4 |
| 10 (more) | the same | 53% of the design box) so title and body stand on one line; the prompt as wide as its body on one line; as wide as the hand's cards block; "the rule for it from G2R-13" | (as above) | (as above) |
| 10 (more) | the same | `chrome.prompt` width per shape | buy_confirm | buy_confirm A3 |
| 11 | Back as a worded plate, or the Back box in the header | A `back` button kind with arrow and word at 48 high; a Back plate of its own beside the title plate; the header's Back plate "for the lead's kit list" | 7: codex_achievements, codex_armoury, codex_bestiary, credits, land_view, settings, stable | credits C7, C17; land_view 14; settings A3; stable T8 |
| 11 (more) | the same | the library's Back with the bold gold arrow (draft D8, LR-K5) | codex_achievements, codex_armoury, codex_bestiary | codex_achievements S9 (shell lines, the same words in codex_armoury and codex_bestiary) |
| 12 | Gold block and stat plate | Coin stack, upright divider, number; redrawn once for Chest, Victory and Defeat; least width and height; `plate.stat` with icon, rule, number; coin stack picture about 47 by 35 pt; `icon.coin` at the role's size | 7: buy_confirm, chest, defeat, kit_swatch, land_view, store, victory | chest 10, 18; kit_swatch S7; land_view 12, 23; store T11 |
| 12 (more) | the same | a shared stat plate (icon, rule, label, value; two arrangements); `chrome.prompt(facts=)` drawn as plates (kit `plate.stat`) | victory, buy_confirm | victory A5, S5; buy_confirm A5 |
| 12 (more) | the same | three `plate.stat` pieces, stacked or in a row as painted | defeat | defeat A5 |
| 13 | Scroll (`w.Scroll`) | No inner band above the first row; draws `scroll.track` and `scroll.thumb` with caps; the well's inner room leaves a bar's width | 7: codex_achievements, codex_armoury, codex_bestiary, defeat, settings, store, victory | settings A22; store A6, T12 |
| 13 (more) | the same | a fade on the scroll frame's cut edge and a stop on a whole row (MEASURED by that writer: no `fade` in `dk/` today) | victory | victory A3 |
| 13 (more) | the same | a fade on the scroll frame's edge for the case that still scrolls | defeat | defeat A12 |
| 13 (more) | the same | "confirm the Scroll can draw its bar inside a panel's rim" | codex_achievements, codex_armoury, codex_bestiary | codex_achievements S12 (shell lines, the same words in codex_armoury and codex_bestiary) |
| 14 | Tile strip or build strip (one shared strip part) | Touching tiles; slot size as an argument; two rows of six; rank marks (pips) inside the slot's foot (`pips.star.filled` is in the kit); pip size by argument; | 6: kit_swatch, level_up, main_menu, pause, resume_panel, title | kit_swatch S4, S13; level_up A2, A4, S4, T17; main_menu M3; resume_panel P10, P18; title T15, T22 |
| 14 (more) | the same | strip panel under the banner | (as above) | (as above) |
| 15 | Tabs | Tab label size (`tab_label_sizes_pt`); ruled tab size per shape; a tab face (K if the kit list takes it) | 6: codex_achievements, codex_armoury, codex_bestiary, pause, settings, store | pause 17; settings S2; store S9, T7 |
| 15 (more) | the same | tab words and tab height by G2R-13 (upright: a larger size if it "still fits ACHIEVEMENTS in a third of the row"); the chip row at sub-tab size; land chip size | codex_achievements, codex_armoury, codex_bestiary | codex_achievements S7, S8 (shell lines, the same words in codex_armoury and codex_bestiary); codex_armoury W1; codex_bestiary G8 |
| 16 | Gold card face `card.gold` and gold plate | Hammered gold face, rivets, cut corners, dark ink styles (the kit has `fill.goldleaf` and `card.frame.gold` to build it from); a lower gold plate for the land block | 5: codex_achievements, codex_bestiary, main_menu, resume_panel, title | main_menu M15, M22; resume_panel P9, P16; title T20 |
| 16 (more) | the same | a gold plate that is not a button; an iron plate that is not a button (attack plates about 40 pt high) | codex_achievements, codex_bestiary | codex_achievements A6; codex_bestiary E7 |
| 17 | Warning line and note plate | Filled `warning` icon at 28 to 30 pt in its cell, words beside it, gold-rimmed plate (a gold-rim state of `plate.row`); | 5: import_save, refund_confirm, resume_panel, save_notices, settings | import_save 4, 24, 25; refund_confirm R-A4; resume_panel P7, P21; save_notices 11; settings S9, T8 |
| 17 (more) | the same | `plate.note` (gold edge, filled warning sign, one or two lines); a `note` paragraph in a prompt's body (rule or rimmed plate between paragraphs) | (as above) | (as above) |
| 18 | Warn button and Cancel in a prompt | Warn as iron with a thin red rim (K if the kit has no such piece); Cancel gold where the act cannot be undone (after a ruling); a gold-word state on the iron button | 5: abandon_confirm, end_run_confirm, leave_prompt, main_menu, restart_confirm | abandon_confirm A9; end_run_confirm 9, 10; leave_prompt 8; main_menu M23; restart_confirm 9, 10 |
| 19 | Wallet plate (`chrome.wallet`) | A riveted plate at the painted sizes (about 133 by 42 on phones); a framed box as high as BACK; comes with the shared header | 4: loadout, main_menu, store, upgrades | loadout 26; main_menu M13, M31; store S10; upgrades U-S8 |
| 20 | Prompt forms | Stacked form by choice (it stacks only when the pair is too wide); `prompt(confirm_icon=)`; focus ring on the focused button of a prompt on every shape, if ruled | 4: delete_save, end_run_confirm, import_save, restart_confirm | delete_save 15; end_run_confirm 2; import_save 31; restart_confirm 2, 3 |
| 21 | Pills, tabs on an edge, tags | `w.pill` on a picture; counter pill (and the chain link, or K); element pill with the element's tint; tab pill part and leave to draw over the card's rim; badge size from G2R-13; the NEW tag at the painted size | 4: evolve_fuse_choice, level_up, main_menu, stable | evolve_fuse_choice C27; level_up A3, A9, T6; main_menu M32; stable A3, S10 |
| 22 | Light effects | A back light for a picture (UNKNOWN whether one exists); whether the focus glow is one shared look | 4: defeat, evolve_fuse_choice, level_up, victory | evolve_fuse_choice C30; level_up T13 |
| 22 (more) | the same | the focus style of G2R-13 (a bright double gold rim on the plate itself) | victory | victory T8 |
| 22 (more) | the same | the focus style of G2R-13 (a thick bright double gold rim) | defeat | defeat T8 |
| 23 | Fact row (`w.fact_row(label, value)`) | Label cell, gold line, value cell; shared with Settings `Save status`; a gold label role | 3: import_save, save_notices, settings | import_save 3, 14, 15; save_notices 12; settings A10 |
| 24 | Name plate and name line | `w.name_line(S, box, name)` laying word and flourishes; a nameplate part at the ruled size; a name plate part that sits on a picture | 3: evolution, outfitter, stable | evolution E9; outfitter 4, 23; stable A3 |
| 25 | Foot bar, dock bar, bottom pane | A dock bar that holds either EQUIP at its right or the lock line centred; a framed bottom pane; a foot band (foot plate) inside a panel | 3: credits, outfitter, store | credits C1 to C4; outfitter 7, 8, 14; store A5 |
| 26 | Button with a price | Word, coin and number on one button (`w.button(..., price=)`); coin and price on or over BUY | 3: buy_confirm, store, upgrades | store A5; upgrades U-A19 |
| 26 (more) | the same | `chrome.prompt(art=, price=)` laying the tile beside a price pill; the price pill part | buy_confirm | buy_confirm A1, A2, S2 |
| 27 | `button.iconbox` at the ruled sizes; `S.pause_box` | Gear at the sizes of G2R-13; `S.pause_box` at the ruled size on sideways phone, iPad and computer | 3: hud, main_menu, title | hud rebuild 1 (S8, S13, S19); main_menu M14; title T17 |
| 28 | Bar fills and tracks | `w.fill(..., gloss=True, hatch='light')`; `bar.fill.steel` or a tint of `bar.fill.gold`, and an end marker; a crossed hatch; a track whose left end is flat | 3: boss_bar, codex_achievements, hud | boss_bar 11, 16, 21, 23; hud rebuild 6, 10 (A11, T14) |
| 28 (more) | the same | a bar that takes its count inside; "the library's word on the bar's fill colour and a taller bar (count inside on wide shapes)" | codex_achievements | codex_achievements A6, A12 |
| 29 | Pips (`w.pips`) | Pips at the painted size; round gem pips, lit and unlit; pip size by argument | 3: level_up, stable, upgrades | level_up S4; stable T4; upgrades U-A9, U-S7 |
| 30 | Notice ribbon or caption plate (`w.caption`, `ribbon.notice`) | The caption ribbon drawn on `plate.pointed` (thin gold rim, pointed ends, solid face) or a plain plate with cut corners, | 3: found_banner, land_rules, teach_captions | found_banner 8, 9, 10, 11, 14; land_rules 11, 12, 16; teach_captions 8, 18, 25, 32 |
| 30 (more) | the same | inset about 6 pt over and under the words in place of the 13 pt band; `w.caption` and the writer's `notice()` on that piece, or a new part `ribbon.notice`; the icon as high as the plate's inside (about 23 pt on phones) | (as above) | (as above) |
| 30 (more) | the same | "the lead's word on which end: pointed (Round 5) or cut corners (Round 6)"; a sentence-end break on `text()` ("asked 9:00 PM, declined for tonight"), or leave to set the break in the module; | found_banner, land_rules, teach_captions | found_banner 6, 7; land_rules 5, 6, 9, 10; teach_captions 5, 16, 24, 30 (each file's rebuild list) |
| 30 (more) | the same | the caption role's size per shape, a serif (bold serif) caption style, "whether a short lesson may take a larger step than a sentence" | (as above) | (as above) |
| 31 | Banner part `chrome.banner` | Larger words and icon; on the upright phone two buttons as equal halves of the width under the words, at 48 high; `chrome.banner(..., main=True)` or a kind per button so `Take over` (and `Retry save`) can be gold; a gold line parting words from buttons | 2: save_notices, settings | save_notices 2, 5, 7, 8, 11, 12; settings A13, A14, A15, S9 |
| 32 | Spent or used-up button face, and icon-and-divider iron button | An icon-and-divider form of the iron button; a `spent` state (dashed sunk rim, struck icon); a used-up plate face (dashed rim), or K | 2: chest, level_up | chest 51, 52; level_up T12 |
| 33 | Where the run HUD ends (`chrome.hud_foot(S)` or a like name) | The y where the run HUD ends on each shape, so the banner stands under it | 2: evolution, evolve_fuse_choice | evolution E1; evolve_fuse_choice C1; fusion U1 |
| 34 | Turned boxes | `rotate` passing the layout checks by the outer bounds (UNKNOWN whether they do) | 2: chest, evolution | chest rebuild 28 to 36; evolution E19 |
| 35 | Codex's own asks | Gold plus and arrow marks at tile size; `dk.art` to give the land painting behind a body ("UNKNOWN whether a painting of every land is in the index (K where it is not)"); a decision asked on the four Armoury sub-tabs as a jump row over the one list (PROPOSAL) | 2: codex_armoury, codex_bestiary | codex_armoury W1, W19; codex_bestiary E1 |
| 36 | Ribbon and parchment strip | `w.ribbon` taking a card's width; a parchment strip piece for a line of dark ink (`plate.row` is iron; if none, K) | 1: evolution | evolution E25, E32, E37, E44 |
| 37 | Doors and LEVEL SELECT on Main | A door button with small rivets and a tight pad so three fit 361 pt with icons; a locked state that keeps its icon dimmed under the padlock; `plate.level_select` (word size, thin rule, gold-word iron state); the seal as a button icon | 1: main_menu | main_menu M9, M16, M18, M23, M26, M27 |
| 38 | Stable's own asks | A strip plate that takes `w.stepper_row`'s arrows; a detail (lock) plate part: panel frame, large padlock, `chrome.lock_line` at the painted sizes | 1: stable | stable A4, A12 |
| 39 | World Map's own asks | `plaque.land` in a tall kind; a gold-rimmed plaque and a count plate (kit); a scrolling or panning backdrop the tool accepts under chrome; a rule that a tapped picture may be taller than wide | 1: world_map | world_map 1, 2, 5, 28, 29 |
| 40 | Land view's own asks | `w.node` sizes; the kit's `path.dash.ahead` in cream; a gold tick and padlock | 1: land_view | land_view 17, 25, 9 |
| 41 | HUD's own asks | The three HUD roles (`hud`, `hud_clock`, `hud_name`) at the ruled sizes per shape; a numeral style with a dark outline and soft shadow, and a contrast check that reads numerals against their outline; a heavier `timer.flourish` | 1: hud | hud rebuild 1, 8, 9 |
| 42 | Boss plate | `header.plate` laid at 22 to 34 pt high without its rivets crowding the name ("is its 9-slice free at that height") | 1: boss_bar | boss_bar rebuild 2, 3, 8 |
| 43 | Other single asks | Turn arrows drawn free (`w.turn_arrows(plain=True)`); the screen ground (`scr.ground('dark')`); the run's `teach_ride` layout as a layer; art keys in `dk.art` for the icon exports; a choice card's width on iPad and computer | store, store, title, app_icon, evolve_fuse_choice | store A11; store T14; title T6; app_icon I1; evolve_fuse_choice C14 |

### Text roles and styles asked for (not parts)

| Role or style | The wish | Who asks | DIFF line ids |
| --- | --- | --- | --- |
| Sizes by role per shape from G2R-13 (all roles) | "Nothing in my module holds a size"; iPad and computer must not run at the phone's sizes | every screen with a B on size | for example delete_save rebuild 7 to 10; evolution need 1; land_view 29, 30; main_menu M19, M20; settings S13 |
| Serif body for prompts, notes and help lines | Painted serif, composed sans; which ruling chose sans, "if none, B" | abandon_confirm, codex_achievements, codex_bestiary, defeat, delete_save, import_save, revive_prompt, settings, store, victory | abandon_confirm A4; codex_achievements A10; codex_bestiary E9; defeat S8; delete_save 8; import_save 14, 20; revive_prompt S2; |
| Serif body for prompts, notes and help lines (more) | (as above) | (as above) | settings T11; store S12; victory S7 |
| Bold serif line style | For land, level and time on cards; stat lines bold (Vollkorn Bold or Noto Sans Bold: "the ruling's pick") | level_up, main_menu, resume_panel, title | level_up S3; main_menu M15; resume_panel P9; title T13 |
| Card-body roles | Card title large; card body lines (uses, description, mount, closing) at the reference's sizes and weights | evolution, evolve_fuse_choice | evolution E34, E47; evolve_fuse_choice C15 to C19 |
| `name_large`; `name` per shape | Selected item's name; item names | level_up, pause, store | level_up S2; pause 18; store S2 |
| Lock-line role; `land name` role | Lock lines cream, bold, centred (`small_dim` is wrong for them); a bold gold land name | world_map | world_map 12, 22, 23, 24 |
| Label and value roles; gold label | Stats labels serif heavy, values serif gold; a gold label role | pause, settings | pause 19; settings A10 |
| A line on the painting | Pale serif with shadow that holds its contrast on the painting (or a soft shade behind) | main_menu | main_menu M7 |
| Regular-weight caption role | Guarded, Phase, Level clear in regular weight | boss_bar | boss_bar 12 |
| `field`; `banner`; prompt title; prompt body | Code size; banner words; prompt roles | delete_save, import_save, save_notices | delete_save rebuild 7 to 10; import_save 19; save_notices 7 |
| A named dim style for an amount | `Gold lost`: label and amount both dim ("the library builder listed this for the lead at 7:20 PM MT") | defeat | defeat S7 |
| Caption role | The caption role at the reference's size per shape, in the display serif (bold for the found banner; the name one step larger) | found_banner, land_rules, teach_captions | found_banner 6, 7; land_rules 5, 9, 10; teach_captions 5, 16, 24, 30 |

## 3. Kit pieces missing or wrong (K)

One row per piece, merged by me from the lines the writers lettered K (MEASURED by my reading of the letters; the count of K lines is in the line under the tables). Words in the middle columns are the writers' (STATED by the lines named). Most asked first; owed paintings last.

| Piece | What the painting shows | What the kit has | Screens | DIFF line ids |
| --- | --- | --- | --- | --- |
| Crest: the seal's star and the sprigs (`seal`, `panel.crest`; kit gap KG7) | Thin dark-gold sprigs with air between the leaves, single leaves; | Fat pale leaves ("thick bright laurels"); | 18 (named in the next row) | campaign_ending E13, E14; chest 14; controller_lost 10; credits C17; evolution E13; hud T1; kit_swatch S16; land_view 33; level_up T2; main_menu M30 |
| Crest: the seal's star and the sprigs (more) | an eight-point star on the seal | a blank seal (`icon.emblem` is not in `parts/parts.json`) | campaign_ending, chest, controller_lost, credits, evolution, hud, kit_swatch, land_view, level_up, main_menu, mount_won, pause, refund_confirm, revive_prompt, settings, title, victory, defeat | (as above) |
| Crest (more) | level_up T2 adds: composed crest on iPad and computer is about one and a half times the painted one (seal about 78 pt against 54 on iPad). | (as above) | (as above) | mount_won T2; pause 21; refund_confirm R-T5; revive_prompt T2; settings T1 (lettered B, names KG7); title T18; victory T2; defeat T2 |
| Crest (more) | victory T2 adds: on the wide shapes mine is small beside the painted one (computer 412 against 612 wide), "that part is B" | (as above) | (as above) | (as above) |
| Gold button face (`button.gold`; `plate.pointed` gold) | Hammered amber, darker at the edge, a thick bevelled rim, dark rivets | Flat bright yellow, thin rim, a glow ("thinner rim, flatter face", LOOK.md) | 20 (named in the next row) | buy_confirm T5; campaign_ending E15; chest 17; controller_lost 12; credits C17; end_run_confirm 11; evolution E56; import_save 28; kit_swatch S16 |
| Gold button face (more) | (as above) | (as above) | buy_confirm, campaign_ending, chest, controller_lost, credits, end_run_confirm, evolution, import_save, kit_swatch, land_view, leave_prompt, loadout, mount_won, outfitter, pause, restart_confirm, revive_prompt, store, victory, defeat | (as above) |
| Gold button face (more) | (as above) | (as above) | (as above) | land_view 39; leave_prompt 10; loadout 33; mount_won T1; outfitter 32; pause 25; restart_confirm 11; revive_prompt T5; store T8; victory T10; defeat T10 |
| Iron and warn button faces (`button.iron`, `button.warn`) | Heavier rim and a hammered face; CANCEL dark iron with a pale rim and gold word (UI80-1, -2) | Flatter, thinner rim | 6: buy_confirm, delete_save, end_run_confirm, leave_prompt, pause, restart_confirm | buy_confirm T5; delete_save 19; end_run_confirm 11; |
| Iron and warn button faces (`button.iron`, `button.warn`) (more) | the same | (as above) | (as above) | leave_prompt 8 (after Part 1: "iron with a red rim goes on the kit's list (point 44). K, not B"); pause 25; restart_confirm 11 |
| Panel frame, prompt rim (`panel.frame`) | Thicker iron frame, a gold inner line, large corner rivets, notched at the top on the iPad; double rim with corner studs | Thinner, small corners; "a plainer rim" | 6: banish_confirm, defeat, delete_save, import_save, revive_prompt, victory | banish_confirm T3; defeat T9; delete_save 18; import_save 30; revive_prompt T5; victory T9 |
| Row plate (`plate.row`) | One thin line: silver with cut corners (rivets at the ends on the sideways phone); one thin gold line; flat dark rows with a gold line; | A band and an inner gold line, "a heavy double frame, which also costs the row about 8 pt of height" | 4 (named in the next row) | import_save 27; pause 24; save_notices 13; upgrades U-T2 |
| Row plate (more) | the banner a long iron plate with a gold rim and a rivet at each end | (as above) | import_save, pause, save_notices, upgrades | (as above) |
| Boss and HUD name plate (`plate.pointed`) | Thick gold rim, cut corners, a round rivet (stud) at each end; Guarded and Phase tags gold-rimmed | Thin iron rim, pointed ends, no rivets. `header.plate` is nearer in shape but its rim is iron too | 5: boss_bar, found_banner, hud, land_rules, teach_captions | boss_bar 14; found_banner 12; hud T12, T15; land_rules 13; teach_captions 9, 19 |
| Stat icons (`icon.stat.*`, `icon.hits_taken`, hourglass, star) | A painted icon for each kind (sword, heart, shield, horseshoe, winged heart, chest); hourglass, skull, four-point star, each about 35 high | Placeholders, lettered discs; the skull only (`icon.boss_skull`) | 4: defeat, pause, upgrades, victory | defeat T6; pause 27; upgrades U-A11; victory T6 |
| Selected tab, sub-tab and chip faces | A hammered gold plate with | A gold pill inside an iron frame (pause); flat yellow, flat amber (Codex: "Kit gap: face of the gold plate (KIT-GAPS.md)") | 4: codex_achievements, codex_armoury, codex_bestiary, pause | pause 23; codex_achievements S11; codex_armoury S11, W21; |
| Selected tab, sub-tab and chip faces (more) | rivets and a large dark word (pause); Codex: chosen tab "hammered amber face with a darker edge and rivets"; chosen sub-tab hammered amber; chosen chip amber or gold-rimmed | (as above) | (as above) | codex_bestiary S11, G11 (S11 is one shell line, the same words in the three Codex files) |
| Plinth (`plinth`) | Round stone plinth with a gold rim under every look and banner | None; the PLINTH placeholder shows | 3: loadout, outfitter, store | loadout 28; outfitter 28; store T3 |
| Bar tracks and fills (`bar.boss.track`, `bar.health.track`, `bar.xp.track`, fills) | Gold rim, pointed ends with a stud or rivet, arrow tips on the experience bar, | Iron rim, cut corners, flat fill; the kit marks `bar.boss.track` `fault`; | 3 (named in the next row) | boss_bar 15; hud T3, T4, |
| Bar tracks and fills (more) | glossy bright fill | the tool's note: joins fail | boss_bar, hud, kit_swatch | T13; kit_swatch S17 (UNKNOWN to that writer whether the track is a kit piece or drawn by the library) |
| Skip's icon (fast-forward) | Two filled gold (orange-gold) triangles or arrow heads | Two pale chevrons; no fast-forward icon in the kit | 2: chest, evolution | chest 19; evolution E16 |
| Thin gold rim look of UI72 (frame and plates) | A thin bright gold rim with corner flourishes or small corner ornaments, flat plates without rivets | The iron frame with corner rivets and riveted plates (G2R-5). "No rebuild proposed"; "The Round 6 brief itself says keep the UI17-1 iron frame" | 2: refund_confirm, upgrades | refund_confirm R-T4; upgrades U-T2 |
| Back arrow on a plate | A thick gold arrow on a plate; a gold arrow in a long notched plate | A pale arrow in a square box | 2: credits, stable | credits C17; stable T8 |
| Padlock, tick, coin, crown, back icons | Gold padlock (about 0.6 of the plaque's height), gold tick, coin stack | Stand-ins; `icon.padlock` a placeholder, small and white | 2: land_view, world_map | land_view 41; world_map 30 |
| Card frames | Evolved: red and gold frame with pointed corners that reach past the card, carved gold inner rim, centre points top and bottom. | `card.frame.evolved`, a flat red band. `card.frame.gold`, a wide bright yellow band about 8 pt with an outer glow. | 3 (named in the next row) | evolution E38, E53; evolve_fuse_choice C26; level_up T8 |
| Card frames (more) | Choice: a thin amber double line, about 5 pt, studs at the corners. Level up: thin gold rim, about 4 to 5.5 pt with its air | The kit frame a grey 12 pt band, 14 pt inset ("Costs 28 pt of height a card against the painted 11") | evolution, evolve_fuse_choice, level_up | (as above) |
| Rank marks | Gold stars, earned ones only (hud); "four-point stars, only the ranks held are drawn" (pause) | `pips.diamond` filled and empty (KIT-RULINGS point 1); "UNKNOWN which row chose diamonds over stars" (hud); "the kit's diamonds, filled and empty (`pips.diamond.*`), which also tell the top rank" (pause) | 2: hud, pause | hud T9; pause 29 |
| Chosen cell ring | A bright gold ring with a glow around the chosen cell | A thin ring | 2: codex_armoury, codex_bestiary | codex_armoury W21; codex_bestiary G11 |
| Tab pill and badge faces | Dark pill with gold rim (kind), gold pill with an icon (Mutation horseshoe), cream ribbon (New) | Flat badges | 1: level_up | level_up T9 |
| Tool icons (`icon.reroll`, `icon.hold`, `icon.banish`, `icon.skip`) | Bold line icons (two arrows, bookmark, crossed ring, double arrow) | Stand-ins | 1: level_up | level_up T11 |
| Foot icons on cards | Mount head for the mutation line, the partner's own picture for evolve lines | A small stand-in for the mutation | 1: level_up | level_up T14 |
| Menu icons | Castle on LEVEL SELECT, crossed swords on UPGRADES, coins on STORE, horse head on STABLE, open book on CODEX | The coin alone | 1: main_menu | main_menu M25 |
| Settings tile pictures | iPad tiles carry a picture each (bell, painting, flag, controller, book, letter) | Words only; no such icons | 1: settings | settings T9 |
| Warning sign (`warning`) | A filled gold triangle with a dark mark | A thin outline | 1: settings | settings T8 |
| Stepper arrows | Filled gold arrowheads about 14 pt | Small white marks, grey at the end of the range | 1: settings | settings T7 |
| Turn arrows (`icon.turn_left`, `icon.turn_right`) | Curved gold arrows | None in gold; the small pale arrow on `button.iconbox` stands | 1: store | store T4 |
| Medallion (`ring.medallion`) | Ring with four star points, a laurel and a parchment disc | A plain gold ring on black | 1: store | store T5 |
| Element medallions (`icon.element.*`) | A gold-rimmed disc with a painted icon | Not in the kit; lettered discs, Storm and Steel both read ST | 1: stable | stable T3 |
| Controller-lost icon (`icon.controller_lost`) | A gold controller struck by a bolt | Placeholder (a ring with CO) | 1: controller_lost | controller_lost 11 |
| Gate icon (`icon.gate`) and escaping chevrons | A stone arch with an iron portcullis in a square gold-rimmed tile; chevrons | `icon.gate` is not in the kit; no chevron mark | 1: boss_bar | boss_bar 19, 22 |
| Twin divider (`bar.boss.twin`) | A gold diamond on the top rim and one on the bottom rim, joined by an iron pin | One large diamond in the middle of the bar | 1: boss_bar | boss_bar 17 |
| Dread band (`bar.boss.dread`) | A heavy outer frame with rivets along both rails and large corner brackets, around the whole panel on the upright phone | A thin band with studs at each end, around the bar only (kit `fault`) | 1: boss_bar | boss_bar 18 |
| Wing icon | On the mount line | No wing icon in the kit ("it may be dropped: I ask") | 1: evolve_fuse_choice | evolve_fuse_choice C31 |
| HUD level plate | Angled iron with a gold rim | None; a rounded `pill.dark` stands, `plate.pointed` is the nearest | 1: hud | hud T2 |
| HUD gold and kills plates | Angled gold-rimmed plates | Rounded `pill.dark` | 1: hud | hud T7 |
| HUD slots (`slot`) | A bevelled bronze rim and rounded corners | Flat thin iron squares | 1: hud | hud T8 |
| Pause box (`button.iconbox`, `icon.pause`) | A heavy gold rim and large cream bars | Iron rim, smaller bars; `icon.pause` is a placeholder | 1: hud | hud T11 |
| Chest marker | A gold-rimmed pointed plate | No marker plate; a dark rounded square | 1: hud | hud T16 |
| Dimmed button | Dark iron with a grey word | The dimmed gold is a grey-olive plate | 1: import_save | import_save 29 |
| Small banner buttons (`button.small`) | Small iron buttons with rivets and a bright rim | No rivets | 1: save_notices | save_notices 14 |
| Cancel as a plain outline | Upright phone and computer: a plain iron outline, thin | The iron button with rivets (G2R-5 point 1 keeps rivets on every button) | 1: leave_prompt | leave_prompt 9 |
| Full-screen frame | An iron frame with gold corner rivets round the whole screen on all four shapes | `panel.frame` for panels; no full-screen frame piece | 1: campaign_ending | campaign_ending E12 |
| Scrollwork flourish rules; sun emblem | Flourish rules at the top and foot of the well; a faint sun emblem in the empty well | No kit piece (`timer.flourish` is the nearest; `divider` is a plain diamond rule) | 1: credits | credits C15, C16 |
| Long hairline rule | A long hairline rule | One short divider piece, laid whole | 1: land_view | land_view 42 |
| Land view pieces | Current seal: red wax with a fiery glow and no tick. Lord's flag on seal 10. Knight's round base. Best-lord bar with pointed iron ends and diamond markers at the thirds | `node.current` is a gold coin; no flag piece (a crown badge stands); the `knight` picture has no base; no bar piece | 1: land_view | land_view 34, 35, 38, 40 |
| World Map plaque and count plate (`plaque.land`) | Plaque with a gold rim, cut corners and a dark leather face; the count a small gold-rimmed plate with cut ends, joined to the plaque's lower rim | A plain dark plate with a thin pale edge (kit status `not judged`); `pill.dark` hanging under the plaque | 1: world_map | world_map 28, 29 |
| Card ornaments | Corner flourishes on the parchment and a pale sketch in its spare room | Neither is in the kit | 1: upgrades | upgrades U-T5 |
| Lesson icons and marks | Input icons (ring and knob, key caps, stick); an arrow flourish; a diamond alone | Drawn by code, none painted yet; the flourish and the lone diamond are not kit pieces (the kit's `divider` has a diamond in a rule) | 1: teach_captions | teach_captions 10 |
| Key caps and controller caps | "no painted cap to match" | The kit's caps stand | 1: remap_keys | remap_keys 12 |
| Picture tile's thin rim (the kit's well) | A thin upright rule between the tile and the words; one thin rim | "K until the kit's well has the thin rim" (written after Part 1; the line itself is lettered B) | 1: pause | pause 26 |
| Achievement emblems | Nine round medallions about 56 pt (banner, horse, crown, anvil, crossed swords, heart, flames, skulls, book) in a gold ring | A 44 pt square ART placeholder; "The nine emblems are not drawn" | 1: codex_achievements | codex_achievements A15 |
| Dye swatch on the prize tile | A bright swatch chip at the tile's corner (three dye prizes) | A chip cut from the dye picture (placeholder); "Three swatches owed" | 1: codex_achievements | codex_achievements A16 |
| Laurel with a padlock; sprig marks (named "K if the kit has none", in lines lettered B) | A laurel with a padlock under the prize (sideways pane); sprigs beside the rule's name | None in the composed screens | 2: codex_achievements, codex_bestiary | codex_achievements A6; codex_bestiary L5 |

### Art owed (lettered K by the writers: paintings and layers, not kit pieces)

| Art | What the painting shows | What stands now | Screens | DIFF line ids |
| --- | --- | --- | --- | --- |
| Chest art | The chest from the front with the sun lock, a ring of light, dust, rays, flying coins; a warm glow round cards, tiles, Collect and the chest | The kit's three-quarter closed chest; placeholders; no glow | chest | chest 20, 21 |
| Vortex, rays, cracks and shards | A gold (Fusion: orange fire) swirl joining the cards, sparks; rays behind the card; the weapon card cracked, shards flying | Placeholder boxes; the frame's glow only | evolution, fusion | evolution E26, E28, E40, E55; fusion U14 |
| Portraits (helmet busts, mount heads) | Mount tiles as head portraits; looks as helmet busts; rider portrait tile | `portrait_rule`: "no picture was drawn as a portrait"; the body cut-out stands in | loadout, outfitter | loadout 27, 29; outfitter 27 |
| Backdrops | The hall behind the preview (arches, banners, torches); the courtyard; the painted stable (beams, lantern, straw); the forge; | Plain panel; placeholder field; a flat stand-in colour; `ART OWED: Title painting`; iron floor | loadout, outfitter, stable, upgrades, title, main_menu, | loadout 28; outfitter 28; stable T1; upgrades U-A3; title T9; main_menu M12; settings T6 |
| Backdrops (more) | the keep at sunset (Title); the scene behind Settings | (as above) | settings | (as above) |
| Greatsword rider | Painted Greatsword | The lance placeholder | title, main_menu | title T8; main_menu M12 |
| Mount reveal paintings and the mount's picture | The mount in its lord's land, lit by a low sun; the mount crisp | The land's map painting, darkened by 0.35; the cache picture is 522 px wide, soft on the upright phone | mount_won | mount_won A3 ("K as well: the eight reveal paintings are owed (T3)"), S5, T3 |
| Stable layers and swatches | Flame at the hooves, lightning at mane and tail; a cloth swatch picture | A stage painting laid on the Destrier (the 18 stage layers owed, M63); none | stable | stable T2, T7 |
| Store banner and card frame art | `Crimson Standard` and `Standard Frame`; the frame's preview with a sword on parchment | ART placeholder; empty | store | store T13 |
| Land view ground and fog | Storm cloud that hides the ground; ground painted for the route | A pale mist laid by code; the land's general painting | land_view | land_view 36, 37 |
| Realm painting, fog, road, lord flags | The realm; cloud banks between and over the locked lands; a sand-coloured road about 14 pt wide; fog lifting with sun rays | Round 3 ground paintings as tiles, with seams; a flat grey wash at 0.86; a pale line 3 pt wide; stand-in flags | world_map | world_map 31, 32, 33, 34, 35 |
| The field in the HUD pictures | Ring of palisade and banners, ruins, a brook | A stand-in field ("not part of the HUD") | hud | hud T17 |
| Defeat scene | Fallen knight, horse, banner, ruin (left on wide shapes, top on the upright phone) | A marked box; "one clean plate per shape" owed | defeat | defeat A3 |
| Revive: fallen rider and aura | The knight and horse lying down (computer); the painted aura (rays, sparks, the ring's soft edge) | The rider standing; a ring by code | revive_prompt, post_revive | revive_prompt T3; post_revive T1 |
| Land rule marks | Land 2: curled roots lying on the floor. Land 3: bubbling yellow-green pools with a pink double ring | A tan dashed ring; flat green discs with a dark red rim | land_rules | land_rules 17, 18 |
| Lord phase scenes | Three phase cards, each a scene with the lord's pose and a ribbon at its foot | "STATED in the art index: no phase scene is painted; the poses are cut-outs. Until then the pose stands on the land's painting (as E1)" | codex_bestiary | codex_bestiary V4 |
| Tapered rules beside the kind word | "Two thin gold rules, tapering to a point, stand each side of the kind word" | None; "The painted taper is trim the kit lacks: K, small"; the library's `w.section_head(S, box, words, form='rules')` named for the word between two hairlines | 1: boss_warning | boss_warning 10 |

MEASURED: 164 lines lettered K in 47 files (the Codex shell's K line S11 stands in three files and is counted once).
K lines not yet merged into the tables above (MEASURED by an id search; read them in the file): none.

## 4. Painted sizes the writers read

One row per painted size a writer wrote down, with the composed size where the same line gives it. The painted and composed cells are the writer's own clauses, copied (STATED by the file named); numbers are not rounded or averaged. `about` is the writer's word. A cell marked `[cut]` is cut at about 150 characters.
The first column is my grouping, made by matching words in the writer's name for the thing (MEASURED by word match, not a judgement): `title, display`, `button`, `name`, `body` (lines, words, numerals, labels), `tab`, banner and crest, card and tile, icon and pill, panel and plate, other. A row may sit in the wrong group; the writer's word is in column two.
Unit: as written on the line. Where a line gives none, the files' rule is pt on phones and iPad and px of 1920 on the computer. Many writers read a letter size as the height of the capitals; the line says which.
The split between painted and composed is made at the writer's word `composed` or `mine`; where a row reads oddly, read the line named.
Rows were picked by a search for a painted or reference clause that holds a number (MEASURED: 683 rows). Size lines with no number in them are not here.


### Group: title, display

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| Title | not said | painted `ABANDON THIS RUN?` in gold display capitals, about 20 pt high | Mine pale, 22 pt (capitals 14.9) | pt | abandon_confirm | A3 |
| Title | upright | Painted about 33 pt, gold (upright phone, MEASURED) | composed about 20 pt, cream | pt | buy_confirm | S1 |
| Title on the iPad and the computer | iPad, computer | Painted capitals 64 pt and 106 px, the word 556 pt and 914 px wide | Composed capitals 27 pt and 37.9 px: less than half | pt, px | campaign_ending | E6 |
| Title on the phones | upright, sideways | Painted capitals 38 (upright) and 43 (sideways) | Composed 32.5 and 21.6 | not written on the line | campaign_ending | E7 |
| Divider under the title | upright, sideways | Painted: about 0.7 of the title's width (about 230 of 336 pt upright, 275 of 381 sideways | Composed: the kit piece at 119 pt, a third of the title | pt | campaign_ending | E10 |
| Title | iPad, computer | Reference about 1.5 times on the computer and the iPad | not given on the line | not written on the line | controller_lost | 8 |
| Title | not said | Painted capitals 30, 32, 50 pt and 75 px | Composed 18.9 pt and 26.4 px: about 0.6 of the painted on the upright phone, a third on the iPad and the computer | pt, px | credits | C11 |
| the title in `display` by fit, 46, 34, 64, 77 (points 7, 8) | upright | painted upright capitals of 30 pt are a size of 44: the table's 46 at its first or second step | not given on the line | pt | credits | C11 |
| Title | iPad, computer | Painted word width: computer 417, iPad 361 (320 with a ring block) | Composed: computer 215, iPad 155 | not written on the line | defeat | S1 |
| Title | upright, sideways, iPad, computer | painted about 25 pt (upright), 28 (sideways), 36 (iPad), 39 (computer) | composed 14.9 (21.0 on the computer | pt | delete_save | 7 |
| Title | iPad, computer | Reference about twice on the computer and the iPad (capitals 24 px against 12 on the sheet) | not given on the line | px | end_run_confirm | 6 |
| Title | upright | painted `IMPORT SAVE` 269 pt wide | composed 148 pt (1.8 times) | pt | import_save | 13 |
| RIDE as the Title's own `hero` 162 / 80 and UPGRADES as `second` 96 / [cut] | not said | painted sheet's 487 by 106 and 463 by 83 are not a screen's sizes | not given on the line | not written on the line | kit_swatch | S8 |
| Panel title `LEVEL 4` | phones | painted capitals about 25 pt high on the phones (a face of about 36 pt) | composed 13 pt capitals (`head`, 22) | pt | land_view | 20 |
| Section headings | not said | painted capitals about 13 pt high (a face of about 19 pt) | composed about 10 pt | pt | land_view | 21 |
| Header title | not said | painted gold capitals about 17 pt high | composed cream mixed case of about 19 pt on the phones (gold on the iPad and computer) | pt | land_view | 28 |
| Title | upright, iPad, computer | Reference about 1.8 times on the computer and the iPad (capitals about 22 px against 12 on the sheet), 1.5 times on the upright phone | not given on the line | px | leave_prompt | 5 |
| Title | upright | painted about 153 pt wide inside the panel | not given on the line | pt | level_up | S1 |
| Title | sideways | painted about 129 pt wide on a banner | mine 102 on one line with no plate | pt | level_up | S1 |
| Lettering on the sideways phone | sideways | painted about 256 pt wide | mine 223 | pt | main_menu | M21 |
| Lettering on the sideways phone | upright | painted, 334.5 | mine) | not written on the line | main_menu | M21 |
| `MOUNT WON` capitals | all | `MOUNT WON` capitals about 24 pt high upright, 31 sideways, 36 iPad, 78 px computer | Type 28, 32, 40 pt and 56 px: capitals about 19, 21, 27 pt and 38 px | pt, px | mount_won | S1 |
| The name as large as the title | all | The name as large as the title (upright capitals about 23 pt) | The same type as the title: smaller than painted by the same share | pt | mount_won | S2 |
| Title | not said | Reference 1.2 to 1.6 times the | composed size, by shape | not written on the line | pause | 16 |
| Title | iPad | Painted capitals: iPad about 20 pt | Composed: 15 pt | pt | refund_confirm | R-S2 |
| Title | not said | painted centred and about 2.4 times as wide | not given on the line | not written on the line | remap_keys | 8 |
| Title | iPad, computer | Reference about 1.8 times on the computer and the iPad | not given on the line | not written on the line | restart_confirm | 6 |
| Panel title | not said | painted `RESUME RUN` in gold display capitals, about 30 pt high, with the long rule and star under it | Mine pale, 22 pt (capitals 14.9), no rule | pt | resume_panel | P8 |
| Title | upright, sideways, computer | Painted word width: computer 363, sideways 154, upright 203 | Composed: computer 212, sideways 120, upright 184 | not written on the line | revive_prompt | S1 |
| The line under the title | computer | Painted: white serif, about 30 on the computer and 16 on the phones | Composed: grey-white sans, about 17 on the computer and 15 on the phones | not written on the line | revive_prompt | S2 |
| Title capitals | upright, sideways, iPad, computer | upright 32 pt high (the word 208 pt wide); sideways about 27; iPad about 40; computer about 60 px | 28 pt type, capitals about 19, on every shape | pt, px | settings | S1 |
| `STABLE` capitals | all | `STABLE` capitals about 25 pt high on the iPad | 28 pt type, capitals about 19 pt | pt | stable | S2 |
| `MUTATION PREVIEW` gold capitals | all | `MUTATION PREVIEW` gold capitals about 20 pt, centred, rules with diamonds at both sides | 16 pt at the left on an iron strip | pt | stable | S7 |
| Lettering width | upright | painted, 334.5 | mine) | not written on the line | title | T16 |
| Title | sideways, iPad, computer | Painted capitals: sideways about 26 pt, iPad 36 pt, computer 58 px | Composed: 19 pt, 19 pt, 26 px | pt, px | upgrades | U-S1 |
| Sideways phone, title | sideways | Painted: crest, centred title and banner at the top (117 of 355 pt) | not given on the line | pt | victory | A11 |
| Title | upright, iPad, computer | Painted capitals: computer 68 (word 510 wide), iPad 48 (377), upright 32 (240) | Composed: computer 36 (247), iPad 25 (173), upright 35 (212) | not written on the line | victory | S1 |
| Headings | not said | Painted: `GOLD` in dark capitals about 24 on a gold strip | not given on the line | not written on the line | victory | S6 |
| Title `WORLD MAP` | computer | 60 | 26.4 | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Title `WORLD MAP` | iPad | 36 | 18.9 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Title `WORLD MAP` | upright | 17.7, 21 | 18.9 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Title `WORLD MAP` | sideways | 22 | 18.9 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Title plate height | computer | 101 | bar 120.5 | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Title plate height | iPad | 64 | bar 98 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Title plate height | upright | 47, 57 | bar 112 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Title plate height | sideways | 51 | bar 64 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |

### Group: button

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| Buttons | not said | painted word sizes the two words may no longer fit side by side in 323 pt | not given on the line | pt | abandon_confirm | A1 |
| Buttons | not said | painted about 291 by 53 (CANCEL, capitals about 16) and 296 by 58 (CONFIRM, capitals about 19) | Mine 157.5 by 52 each, words 17 pt (capitals 11.5) | pt | abandon_confirm | A5 |
| Button words | upright, iPad | painted about 28 pt on plates about 141 by 47 pt upright (iPad 179 by 50) | Composed 17 pt on plates of near the same size | pt | banish_confirm | S3 |
| Buttons | not said | Painted about 145 by 61 pt each with words about 30 pt | composed about 152 by 50 with 17 pt words | pt | buy_confirm | S4 |
| Back arrow | all shapes | Painted: a gold arrow on an iron plate at the top left on all four shapes (60 by 45, 66 by 45, 80 by 64 pt | not given on the line | pt | campaign_ending | E1 |
| CONTINUE plate | not said | Painted 353 by 63, 318 by 65, 457 by 93 pt, 713 by 123 px | Composed 361 by 56, 272 by 52, 320 by 56 pt, 448 by 78 px | pt, px | campaign_ending | E8 |
| CONTINUE word | not said | Painted capitals 32, 31, 42 pt and 67 px: about half the plate's height | Composed 12.8 pt and 18.2 px: under a quarter | pt, px | campaign_ending | E9 |
| The word on Collect | upright, iPad, computer | Painted capitals about 21 pt upright (a word of about 30 pt), about 44 pt word on iPad, about 78 px on computer | composed 19, 19, 27 | pt, px | chest | 7 |
| Collect's and Redraw's height on phones | upright, sideways | Painted 43 and 39 pt upright, 37 and 35 pt sideways | Composed 56 and 52 upright, 52 and 52 sideways | pt | chest | 8 |
| Collect's and Redraw's height on phones | upright, sideways | painted proportion of word to plate (item 7) is what is rebuilt | not given on the line | not written on the line | chest | 8 |
| Collect and Redraw on iPad and computer | iPad, computer | Painted Collect about 301 x 66 pt and 573 x 100 px, Redraw about 237 x 66 and 441 x 97 | composed Collect 300 x 56 and 420 x 78, Redraw 192 x 52 and 269 x 73, Redraw's word 17 pt and 24 px against about 26 pt and 50 px painted | pt, px | chest | 9 |
| Back | not said | Painted: a gold-rimmed plate with a thick gold arrow about 28 pt long | not given on the line | pt | codex_achievements | S9 |
| Back arrow place | upright | Painted (upright): inside the header plate at its left, 57 by 44 pt | Composed: in the full-width bar, 48 by 48 pt and 67 px | pt | credits | C7 |
| Buttons | computer | Painted: RETRY taller and wider than the other two (computer 356 by 113 against 320 by 64 | not given on the line | not written on the line | defeat | A15 |
| Button words | computer | Painted: computer RETRY about 55 on 113 and the others about 32 on 64 | Composed: computer 22 on 82 | not written on the line | defeat | S3 |
| Button height | upright, sideways, iPad, computer | painted 48 pt upright ( | composed 52, close), 58 sideways (52), about 95 to 104 iPad (52), 97 computer (73) | pt | delete_save | 9 |
| Button words | upright, sideways, iPad, computer | painted about 15 pt upright, 20 sideways, 28 to 31 iPad, 31 computer | composed 11.5 (16.2 on the computer | pt | delete_save | 10 |
| Skip's word | upright, sideways, iPad, computer | Reference: about 22 pt on the upright phone (plate 108 by 50), sideways plate 102 by 44, iPad 165 by 60 with a 28 pt word, computer 262 by 95 with a [cut] | Composed: 17 pt on 132 by 52 (computer 24 on 185 by 73) | pt, px | evolution | E10 |
| Upright, card and button | upright | Reference: card 311 by 404 (about 250 to 654 pt), Continue 261 by 51 at about 693 to 743 | Composed: card 341 by 503 (216 to 719), Continue 341 by 56 at 746 to 802 | pt | evolution | E41 |
| Upright, card and button | upright | painted picture is about 155 pt high and the words take the room | not given on the line | pt | evolution | E41 |
| Continue | upright | Reference: upright 261 by 51 with a word about 30 pt | Composed: 341 by 56 with 19 | pt | evolution | E48 |
| Sideways buttons | sideways | painted two buttons of about 185 pt in the middle | composed two halves of the full width, 297 pt each | pt | import_save | 5 |
| Button words | upright, iPad | painted about 1.3 times | composed on the upright phone, more on the iPad | not written on the line | import_save | 18 |
| Buttons | not said | Painted RIDE 487 by 106 and UPGRADES 463 by 83, words with capitals about 0.41 of the plate | Composed: plates about two thirds as wide and under 0.6 as high against the sheet's size (MEASURED off the sheet), words 0.24 of the plate | not written on the line | kit_swatch | S8 |
| Back on the upright phone | upright | painted about 94 by 34 pt | Composed 44 pt high | pt | land_view | 6 |
| START | upright | painted about 308 by 64 pt on the upright phone with a word of about 44 pt (capitals 30) | composed 320 by 56 with a 19 pt word | pt | land_view | 24 |
| START | sideways | painted about 235 by 55 pt, word capitals about 28 pt | not given on the line | pt | land_view | 24 |
| Button words | upright, iPad, computer | Reference about twice on the computer and the iPad (`Save and leave` capitals 22 px against 11), 1.5 times on the upright phone | not given on the line | px | leave_prompt | 6 |
| Button words | upright | reference on the upright phone (about 48 pt against 56) | not given on the line | pt | leave_prompt | 6 |
| Cancel | upright, sideways, iPad, computer | Reference: narrow (about 40% of the prompt) on the computer, iPad and sideways phone, full width on the upright phone | not given on the line | % | leave_prompt | 7 |
| Tools, iPad and computer | iPad, computer | painted as a row as wide as the three cards, plates about 227 by 69 pt on iPad | Composed: 206 by 52 pt on iPad | pt | level_up | A15 |
| Tools, iPad and computer | computer | painted 268 by 74 (close) | not given on the line | px | level_up | A15 |
| Tool words and icons | upright, sideways, iPad, computer | painted word about 24 pt upright, 27 sideways, 32 iPad, 34 px computer, icon about 31 pt upright | Composed 17, 17, 17, 24, icon about 12 pt | pt, px | level_up | S5 |
| Sideways, three wide rows with the tools in a row under (the painting) | sideways | Painted rows are 58.6, 57.7 and 50.7 pt high with stat lines at a 12.3 pt pitch (about 9.3 pt type | kit frame (28) set the row's least height (76) | pt | level_up | F3 |
| Sideways, three wide rows with the tools in a row under (the painting) | sideways | painting's tools are about 125 pt wide with no cap's room | not given on the line | pt | level_up | F3 |
| `CONTINUE` inside the panel's foot | upright | `CONTINUE` inside the panel's foot, about 284 pt wide | Alone at the page's foot, 361 pt wide (my proposal 9) | pt | mount_won | A4 |
| `CONTINUE` | all | `CONTINUE`: upright 56 pt high, 284 wide, word capitals about 22 pt; sideways about 62 by 273; iPad about 87 by 551; computer about 113 by 670 px | Upright 56 by 361, word 19 pt (capitals about 13); sideways 52 by 313; iPad 56 by 320; computer 78 by 448 px, word 27 px | pt, px | mount_won | S3 |
| Buttons | sideways | Painted height and capitals: sideways 62 pt and 14.5 | Composed: about 50 pt and 11.5 | pt | refund_confirm | R-S4 |
| Buttons | computer | Painted: two of equal width side by side (computer 317 and 291 by 84 | Composed: `Fall` half the width of `Rise again` (computer 157 against 307 | not written on the line | revive_prompt | A3 |
| Button words | computer | Painted: mixed case, about 38 to 40 on the computer, 30 on the phones | Composed: 22 on the computer, 19 and 17 on the phones | not written on the line | revive_prompt | S3 |
| Banner buttons on the upright phone | upright | painted 155 pt wide each | composed 100 and 112 pt | pt | save_notices | 8 |
| Back | upright, sideways | Back is a worded plate, arrow and `BACK` (upright 101 by 36 pt, sideways 135 by 37) | A 48 by 48 arrow box, no word | pt | settings | A3 |
| Words on the Save buttons | upright, sideways, iPad | upright about 22 pt; sideways 24; iPad 28 | 16 | pt | settings | S8 |
| Name and BUY, all shapes | upright | Painted: the selected item's name is centred and large (about 27 pt on the upright phone, MEASURED) on a plate or between ornaments, and BUY carries [cut] | Composed: name at the left in 16 pt, the price as a loose line under it, BUY with no price (my PROPOSAL 2, now withdrawn) | pt | store | A5 |
| BUY's word | not said | Painted about 32 pt, dark ink, with a 31 pt coin and the price at about 28 pt | Composed 19 pt on 361 by 56 | pt | store | S1 |
| BUY's word | computer | painted plate about 695 by 116 pt with a word near 80 pt | composed 796 by 72 with 24 pt | pt | store | S1 |
| Wallet and Back | not said | Painted wallet plate about 99 by 33 pt with a 20 pt coin stack | composed a 84 by 26 pt oval | pt | store | S10 |
| Wallet and Back | not said | Painted Back box about 52 by 50 with a heavy gold arrow | composed 48 by 48 with a thin pale arrow | not written on the line | store | S10 |
| MAIN MENU as the gold button (`returning_main`) | upright | painted about 328 by 88, capitals about 28 pt on the upright phone | Mine 361 by 56 and 368 by 52, word 19 pt | pt | title | T11 |
| MAIN MENU as the iron button under the card | not said | painted about 75 pt high, capitals about 22 | Mine 52 high, word 17 pt (capitals 11.5) | pt | title | T12 |
| BACK, all shapes | upright | Painted: arrow and the word BACK on a plate (upright 73 by 50 pt) | Composed: arrow in a 48 pt box, no word | pt | upgrades | U-A2 |
| Phones and iPad, REFUND and BUY | upright, sideways, iPad | Painted: two equal buttons side by side inside the parchment card's frame, at its foot (upright 151 by 69 pt each, sideways 152 by 62, iPad 170 by 54) | Composed: under the card on the iron panel, REFUND a small plate (84 by 37 pt) and BUY wide | pt | upgrades | U-A8 |
| Buttons | upright | Painted height and capitals: upright 69 pt and 15 | Composed BUY: 56 pt and 13 on the upright phone and iPad, 52 and 13 sideways, 78 px and 18 on the computer (LR223, LR241 | pt | upgrades | U-S4 |
| Buttons on wide shapes | computer | Painted: NEXT LEVEL wider and taller than the other three (computer 322 by 93 against 64 high | not given on the line | not written on the line | victory | A14 |
| Button words | upright | Painted: upright 31 to 33 on plates 47 high | Composed: upright 19 and 17 on 54 | not written on the line | victory | S3 |

### Group: name

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| Name, size | upright | about 14 to 15 | 14 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Name, size | sideways | about 16.5 | 14 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Name, size | iPad | about 24 | 16 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Name, size | computer | about 35 | 22 | px (of 1920) (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Name plate, wide by high (composed: Fox Plunder-Rider's) | upright | one panel 220 by 34 with the bar inside | plate 153 by 24 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Name plate, wide by high (composed: Fox Plunder-Rider's) | sideways | 197 by 22 | 153 by 24 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Name plate, wide by high (composed: Fox Plunder-Rider's) | iPad | about 340 to 355 by 34 | 176 by 30 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Name plate, wide by high (composed: Fox Plunder-Rider's) | computer | 515 by 52 | 238 by 36 | px (of 1920) (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Whole block, name top to under-row foot | upright | 62 | 82 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Whole block, name top to under-row foot | sideways | 58 | 81 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Upright name room | upright | painted panel is 220 pt wide, rim and all | not given on the line | pt | boss_bar | 13 |
| Name, size | upright | about 17.5 | 16 | pt (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Name, size | sideways | about 20 | 16 | pt (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Name, size | iPad | about 33 | 22 | pt (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Name, size | computer | about 53 | 31 | px (of 1920) (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| The name | sideways, iPad, computer | painted about 20 pt sideways ( | composed 16), 33 iPad (22), 53 px computer (31) | pt, px | boss_warning | 5 |
| Name | not said | Painted: gold capitals about 26 pt, the largest word on the screen | not given on the line | pt | codex_armoury | W14 |
| Name | not said | Painted: gold capitals about 28 pt | not given on the line | pt | codex_bestiary | E8 |
| Name | not said | painted 28 pt is over the table | not given on the line | pt | codex_bestiary | E8 |
| The new weapon's name under the banner | upright | Reference: upright moment 2, a gold word about 30 pt between two flourish rules | Composed: a dark pill 119 by 28 with a 16 pt word (computer 171 by 40, 22) | pt | evolution | E9 |
| Name on a part card | not said | Reference: one line, about 17 pt (`Knight's Lance` whole) | Composed: 18 pt, broken in two lines, because the iron frame leaves 116 pt | pt | evolution | E22 |
| Name | upright, iPad, computer | Reference: about 37 to 40 pt upright (218 pt wide), about 43 iPad, about 68 computer | Composed: 28, 28, 39 | pt | evolution | E34 |
| Name | upright, iPad, computer | Reference: about 33 pt upright, 37 iPad, 57 computer | Composed: 28, 28, 39 | pt | evolution | E46 |
| Name | upright, iPad, computer | Reference: about 30 to 32 pt upright, about 40 iPad, about 56 computer, gold | Composed: `item_name` 18, 18, 25 | pt | evolve_fuse_choice | C15 |
| Name on a part card | not said | Reference: about 17 pt | Composed: 18 | pt | fusion | U7 |
| Boss name | upright | 14 | 14 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Boss name | sideways | 17 | 14 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Boss name | iPad | 25 | 16 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Boss name | computer | 33 | 22 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| name plate | upright | name plate, bar and tags touch: 57 pt high together | 24 + 6 + 16 + 8 + 28 = 82 pt | pt | hud | A7 |
| boss name | sideways | 17 | 14 | pt (file's rule; not on the line) | hud | S9 |
| boss name | iPad | 25, 16; plate 32 high, 30; bar 24 high | 20 | pt (file's rule; not on the line) | hud | S14 |
| boss name | computer | 33, 22; bar 36 high | 26 | px (file's rule; not on the line) | hud | S20 |
| Rows (event name, boss names and times, LENGTH, lock line) | not said | painted a face of about 18 to 19 pt, cream, heavy | composed 14 to 15 pt | pt | land_view | 22 |
| Item name | upright, sideways, iPad, computer | painted bold, about 19.5 pt upright, 21.5 sideways, 27 iPad, 41 px computer | Composed 18, 18, 18, 25 | pt, px | level_up | S2 |
| Nameplate | not said | painted word about 22 pt in a plate 39 pt high | Composed 16 pt | pt | outfitter | 23 |
| Item names | iPad, computer | Reference about 1.5 times on the computer and the iPad | not given on the line | not written on the line | pause | 18 |
| Names under the tiles | not said | painted in a narrow serif with capitals about 7 pt, so six fit a row | Mine 12 pt (capitals 8.6) | pt | resume_panel | P11 |
| Selected item's name | upright | Painted about 27 pt, gold, centred (upright) | composed 16 pt | pt | store | S2 |
| Selected item's name | computer | painted about 60 pt | composed about 22 | pt | store | S2 |
| Card name | upright, iPad, computer | Painted about 16 pt on the upright phone (same as | composed) but about 44 pt on the computer and 24 pt on the iPad | pt | store | S4 |
| Card name and rank line | iPad | Painted: iPad name capitals 24 pt | Composed: name capitals 12 pt on the iPad | pt | upgrades | U-S5 |
| Land name on the plaque | computer | 25 | 14.9 | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Land name on the plaque | iPad | 16 | 10.8 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Land name on the plaque | upright | 12, 14.6 | 10.8 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Land name on the plaque | sideways | 12 | 10.8 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Tip land name | computer | none | 16.9 | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Tip land name | iPad | none | 12.2 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Tip land name | upright | none | 12.2 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Tip land name | sideways | 11.7 | 12.2 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |

### Group: body

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| Body line | not said | painted serif, capitals about 12 pt, two centred lines | Mine sans 16 pt (capitals 11.4), two centred lines | pt | abandon_confirm | A4 |
| Captions | not said | The board's captions are about 6 px high on the 7064 px board (unreadable at any screen size) | Composed: 18 px, the computer's text floor (`rules.json`, computer `text_min` 18) | px | app_icon | I6 |
| Words | upright | painted white bold, about 17 pt, four lines upright | Composed: regular 16, three lines, grey-white | pt | banish_confirm | S2 |
| Painted iPad sheet shows `Attack speed +6%` and four pips on [cut] | iPad | Painted iPad sheet shows `Attack speed +6%` and four pips on Whetstone under the prompt | not given on the line | % | banish_confirm | T4 |
| Kind word, size | upright | about 16 | 12 | pt (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Kind word, size | sideways | about 14 | 12 | pt (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Kind word, size | iPad | about 23 | 12 | pt (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Kind word, size | computer | about 35 | 18 | px (of 1920) (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| The kind word | iPad, computer | painted about 14 to 16 pt on phones ( | composed 12), 23 iPad (12), 35 px computer (18) | pt, px | boss_warning | 6 |
| The item's picture and the price | all shapes | Painted (UI80, all shapes): a parchment picture tile about 94 pt across at the left with the price in a riveted pill at its right | Composed: the price as a loose centred line under the title, and a 46 pt dark tile at the left of the body lines, which pushes the lines off centre | pt | buy_confirm | A1 |
| Price | not said | Painted digits about 33 pt with a coin about 40 pt, in a pill about 164 by 51 pt | composed 16 pt with a 14 pt coin | pt | buy_confirm | S2 |
| Body lines | not said | Painted about 22 pt, heavy, white | composed 15 pt regular | pt | buy_confirm | S3 |
| The word TREASURE | sideways, iPad, computer | painted about 27 pt (sideways), 42 pt (iPad), 64 px (computer) | composed word 32, 40, 56 (capitals about 21, 27, 37) | pt, px | chest | 6 |
| The word TREASURE | upright | painted capitals about 29 pt | composed word 48, capitals about 32) | pt | chest | 6 |
| for the plate, B for the word | upright | Painted about 98 x 39 pt (UI22 upright), 82 x 27 (UI23 upright) | composed 132 x 52 (plan line 1278: "52 pt high | pt | chest | 12 |
| for the plate, B for the word | upright | painted about 20 pt | composed 17 | pt | chest | 12 |
| (plan line 1191 and 1279: `peak_one` carries the rank change and [cut] | not said | painted one line (`Damage +14%`) | composed two (`Damage +14%`, `Attack speed +17%`) | % | chest | 32 |
| Peak cards' words on iPad and computer | computer | Painted name about 36 px and rank about 32 px on computer | composed 25 and 20 | px | chest | 33 |
| Peak cards' words on iPad and computer | upright, sideways | painted name about 15 pt | composed 18) | pt | chest | 33 |
| Card words on iPad and computer | iPad, computer | Painted name about 21 pt and lines about 21 pt (iPad), about 36 and 34 px (computer) | Composed 18, 14, 12 pt and 25, 20, 18 px | pt, px | chest | 48 |
| Tab words, upright phone | upright | Painted about 16 pt in a narrow bold serif | not given on the line | pt | codex_achievements | S7 |
| Tab words and tab height, wide shapes | wide shapes (sideways, iPad, computer) | Painted words about 20 pt on plates about 40 pt high | not given on the line | pt | codex_achievements | S8 |
| The count | sideways, iPad, computer | Painted: large white numerals (about 16 pt) under the bar, in a pill on the sideways phone, inside the bar on iPad and computer | not given on the line | pt | codex_achievements | A11 |
| WORLD MAP word | not said | Painted capitals 19, 20, 36 pt and 49 px (0.41 to 0.49 of the plate) | Composed 12.8 pt and 18.2 px (0.23) | pt, px | credits | C13 |
| Row words | computer | Painted: computer about 24 to 30 (gold pitch 39, damage pitch 70) | Composed: computer 17 at 32 | not written on the line | defeat | S2 |
| Body | upright | Painted about 1.2 times the | composed size on the upright phone and larger on the wide shapes | not written on the line | delete_save | 8 |
| Body | iPad, computer | Reference about 1.3 times on the computer and the iPad | composed body is the larger (about 16 pt against 11) | pt | end_run_confirm | 8 |
| The used line | not said | Reference: on a parchment plaque, dark ink, about 13 pt, two lines | Composed: 12 pt dim on the dark face under a rule | pt | evolution | E44 |
| Description | upright, iPad, computer | Reference: white, about 17 pt upright, 19 iPad, 27 computer, heavier | Composed: `small` 14 (computer 20), regular | pt | evolution | E47 |
| The mount line, two changes, upright | upright | Reference: mount pictures about 100 by 75 under the weapon's picture, wing icon, gold words about 17 pt | Composed: cut-outs 48 by 37 (44 by 34.5 where two stand) | pt | evolve_fuse_choice | C10 |
| The uses line | not said | Reference: white, heavy, about 14.5 pt | Composed: `small_dim` 12, grey | pt | evolve_fuse_choice | C16 |
| The description | not said | Reference: white, heavy, about 15.5 pt | Composed: `small` 14, regular | pt | evolve_fuse_choice | C17 |
| The mount words | not said | Reference: gold, heavy, about 17 pt | Composed: `small_gold` 12 | pt | evolve_fuse_choice | C18 |
| The closing line (`can still be fused`, `can evolve this run`) | not said | Reference: white, heavy, 16 to 19 pt, centred under a rule | Composed: `small_bold` 14, centred under a rule | pt | evolve_fuse_choice | C19 |
| Helper line | not said | Reference: white, about 11.5 pt | Composed: `small_dim` 12 | pt | evolve_fuse_choice | C21 |
| Level word and health numerals | upright | 14 | 14 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Level word and health numerals | sideways | 15.5 and 17 | 14 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Level word and health numerals | iPad | 21 and 24 | 18 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Level word and health numerals | computer | 31 and 34 | 25 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| Clock numerals | upright | 22 | 22 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Clock numerals | sideways | 28 | 22 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Clock numerals | iPad | 37 | 28 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Clock numerals | computer | 60 | 40 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| Gold and kills numerals | upright | 14.5 | 14 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Gold and kills numerals | sideways | 16 | 14 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Gold and kills numerals | iPad | 21 | 18 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Gold and kills numerals | computer | 36 | 25 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| level word | sideways | 15.5 and health numerals 17 | both 14 | pt (file's rule; not on the line) | hud | S6 |
| gold and kills: numerals | sideways | 16, 14; icons 22, 14; plates 26 high | 24 | pt (file's rule; not on the line) | hud | S7 |
| level word | iPad | 21 and health numerals 24, both 18; health bar 32 high | 26 | pt (file's rule; not on the line) | hud | S11 |
| gold and kills: numerals | iPad | 21, 18; icons 29, 18; plates 37 high | 30 | pt (file's rule; not on the line) | hud | S12 |
| level word | computer | 31 and health numerals 34, both 25; health bar 50 high | 34 | px (file's rule; not on the line) | hud | S17 |
| gold and kills: numerals | computer | 36, 25; icons 47, 25; plates 59 high | 40 | px (file's rule; not on the line) | hud | S18 |
| S7, S12, S18 (numerals, plates) | Open | 1 | not given on the line | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| Row words | upright, iPad | painted about 1.15 times the | composed on the upright phone, about 1.6 times on the iPad | not written on the line | import_save | 15 |
| Type | iPad, computer | painted about 13 to 14 pt on the phones (16 pt on the stamped panels of lands 4 to 6), about 15 pt on the iPad, about 21 px (land 2, Round 6) to 26 [cut] | Composed: 12 pt, computer 18 px | pt, px | land_rules | 9 |
| Type | iPad, computer | painted on the phones, 0.75 to 0.82 on the iPad, 0.6 to 0.83 on the computer | not given on the line | not written on the line | land_rules | 9 |
| Reward number | not said | painted a face of about 30 pt beside a coin stack of about 47 by 35 pt | composed about 15 pt beside a 17 pt coin | pt | land_view | 23 |
| Seal numbers and marks | not said | painted digits about 21 pt high, filling the seal's upper two thirds, with a gold padlock or a gold tick of about 14 pt under them | composed digits 11 pt, marks 9 pt, cream | pt | land_view | 25 |
| Stat lines | iPad, computer | painted bold serif, dark ink, about 13 pt on phones, 18 iPad, 26 px computer | Composed Noto Sans regular 14, 14, 14, 20: the same size on phones but light, small on iPad and computer | pt, px | level_up | S3 |
| Rank words (`Rank 2 to 3`) and pips | upright, sideways, iPad | painted bold, name's weight, pips about 16 pt upright, 17 sideways, 21 iPad | Composed: a small grey line, pips 8 pt | pt | level_up | S4 |
| Helper lines | upright, sideways, iPad, computer | painted white bold, about 11.5 pt upright, 14 sideways, 18 iPad, 21 px computer | Composed grey regular 12, 12, 12, 18 | pt, px | level_up | S6 |
| Foot lines | not said | painted bold with a 20 to 24 pt icon | Composed regular `fine` with a 16 pt icon | pt | level_up | S8 |
| Counter words | not said | painted bold serif about 15 pt in the pill | Composed plain 12 to 14 | pt | level_up | S9 |
| Upright foot lines | upright | painted on one line, two foot lines side by side at about 10 pt | not given on the line | pt | level_up | F2 |
| Section words `MOUNT`, `STARTER` | not said | painted gold capitals about 19 pt | not given on the line | pt | loadout | 25 |
| Tab words | upright | Reference about 1.8 times (upright BUILD capitals 22 px against 12 on the sheet), dark on the selected plate | not given on the line | px | pause | 17 |
| Body | iPad | Painted: iPad lines about 26 pt apart | Composed: about 18.5 pt | pt | refund_confirm | R-S3 |
| Row words | iPad, computer | painted about 1.45 times | composed on the computer, 1.7 times on the iPad (MEASURED on `Effect brightness` in the Settings sheets) | not written on the line | remap_keys | 6 |
| Body | iPad, computer | Reference about 1.3 times on the computer and the iPad | not given on the line | not written on the line | restart_confirm | 8 |
| Boss note text | upright | painted on one line with capitals about 6 pt on the upright phone, under the 7.5 pt floor (`cap_min`, LR125) | Mine 14 pt (capitals 10.0) on two lines, 274.6 wide | pt | resume_panel | P14 |
| Banner words | upright, sideways, iPad, computer | painted 1.2 times | composed on the upright phone, 1.4 sideways, 1.7 iPad, 1.75 computer | not written on the line | save_notices | 7 |
| (banner words) | not said | painting is `label` 20, 18, 26, 32: OPEN 8 | not given on the line | not written on the line | save_notices | 7 |
| Tab word | upright, sideways, computer | upright about 21 pt (capitals 15); sideways rail about 24; computer rail about 38 px | 15 | pt, px | settings | S2 |
| Row label | upright, sideways, iPad, computer | upright 22 to 25 pt (capitals 16 to 18); sideways about 24; iPad about 27; computer about 25 px | 16 on every shape | pt, px | settings | S5 |
| Value in a stepper, percent of a slider | upright | upright about 21 pt | 15 and 16 | pt | settings | S6 |
| Help line | upright | upright about 16 pt, white | 12, dim | pt | settings | S7 |
| Banner words and icon | not said | about 21 pt with a 28 pt triangle | 16 with a 14 pt triangle | pt | settings | S9 |
| Row words bold white serif | all | Row words bold white serif, about 22 pt on the iPad | 14 pt, regular, dim when the line is off | pt | stable | S3 |
| Card price and OWNED | not said | Painted price digits about 22 pt with a coin about 20 pt | Composed price 14 pt, coin 12, OWNED 13 | pt | store | S3 |
| Tab labels | upright | Painted one line each, about 17 pt, condensed for CARD FRAMES and HORSE CLOTH on the upright phone | Composed 15 pt, those two on two lines | pt | store | S8 |
| Description lines in the weapon preview | not said | Painted about 13 pt serif, centred, two lines | composed 14 pt sans at the right of the medallion, three lines | pt | store | S12 |
| Words | upright, sideways, iPad, computer | painted bold serif, about 109 pt wide on the upright phone (about 20 pt type), 130 pt sideways, 190 pt iPad, 334 px computer | Composed: Noto Sans regular 12 pt, 67 pt wide (0.6, 0.5, 0.35 and 0.31 of the painted width) | pt, px | teach_captions | 5 |
| Words | upright, iPad, computer | painted about 14 pt on the upright phone (line 1 about 232 pt wide against 193 pt | composed, 0.83), about 17 pt on the iPad and about 30 px on the computer (composed 0.6 of each) | pt, px | teach_captions | 30 |
| Resume card words | not said | painted RESUME capitals about 23 pt, lines in bold serif, capitals about 13 | Mine RESUME 22 pt (capitals 14.9), land 18 pt serif, level and time 14 pt sans (capitals 10.0) | pt | title | T13 |
| Row words, iPad and computer | iPad | Painted: iPad name capitals 14 pt, price 17 pt | Composed: 12 and about 11 pt | pt | upgrades | U-S2 |
| Row words | computer | Painted: computer about 30 at a 56 pitch | Composed: computer 17 to 18 at 32 | not written on the line | victory | S2 |
| Total gold is the largest line of its block in the painting (upright [cut] | upright | painting (upright label 22, number 24 | Composed: 19, the same as a row | not written on the line | victory | S4 |
| Count digits | computer | 25 | 14.9 | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Count digits | iPad | 18 | 10.8 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Count digits | upright | 8.5, 10 | 10.8 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Count digits | sideways | 11 | 10.8 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Lock line 1 | computer | 22 (the retired chained plate) | 14.3 | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Lock line 1 | iPad | UNKNOWN | 10 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Lock line 1 | upright | 16.6, 20 | 10 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Lock line 1 | sideways | 13.3 | 10 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Lock line 2 | computer | 20 | 14.3 | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Lock line 2 | iPad | UNKNOWN | 10 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Lock line 2 | upright | 11.6, 14 | 10 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Lock line 2 | sideways | 13 | 10 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Lock lines | upright | painted cream, bold, centred, line 1 the larger (16.6 to 20 pt capitals on the upright phone) | Composed: `small_dim`, 10 pt capitals, at the left | pt | world_map | 24 |

### Group: tab

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| Tabs, upright | upright | painted about 130 by 58 pt, word about 24 pt | Composed 109 by 48 pt, word 15 pt | pt | outfitter | 21 |
| Other tab | upright | Other tab: the words and `Take over` stand in the Save status plate (upright: under the words, a gold button about 300 by 52 pt; wide shapes: at the [cut] | A banner under the header with `Take over`; the Save status repeats the words | pt | settings | A13 |
| Tab plate | upright | upright 107 by 45 pt | 115 by 52 | pt | settings | S4 |
| Tabs on the computer | computer | Painted label about 36 pt on a plate about 310 by 74 pt | composed 19 pt on about 291 by 56 | pt | store | S9 |

### Group: banner, crest, divider

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| Banner, wide by high | upright | 209 by 53 | 250 by 52 | pt (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Banner, wide by high | sideways | 259 by 46 | 254 by 52 | pt (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Banner, wide by high | iPad | 409 by 77 | 322 by 59 | pt (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Banner, wide by high | computer | 700 by 108 | 496 by 84 | px (of 1920) (by the table's heading) | boss_warning | table "The sizes read (MEASURED; pt, computer" |
| Upright width, 250 against the painted 209: the swallow-tail ends of [cut] | upright | painted 209: the swallow-tail ends of `banner.danger` take about 38 pt each (0.73 of the plate's height, read from the piece) | not given on the line | pt | boss_warning | 4 |
| The banner | iPad, computer | painted 409 by 77 on the iPad and 700 by 108 px on the computer | composed 322 by 59 and 496 by 84 | px | boss_warning | 7 |
| Crest | upright | Painted: about 0.9 of the title's width (about 304 pt upright), low and thin | Composed: one fixed size (about 251 pt upright), heavier | pt | campaign_ending | E11 |
| Where the banner stands on iPad and computer | iPad, computer | Painted: crest top about 78 pt (iPad) and 120 px (computer), the plate in the HUD's band between its left and right groups | Composed: crest top 99 pt and 148 px, plate top 167 pt and 241 px, so everything under it starts 41 pt and 53 px lower | pt, px | chest | 1 |
| The banner plate | upright | painted about 300 x 78 pt | composed 329 x 56 | pt | chest | 5 |
| The banner plate | sideways | painted about 289 x 62 | composed 360 x 48 | not written on the line | chest | 5 |
| The banner plate | iPad | painted about 460 x 105 | composed 480 x 72 | not written on the line | chest | 5 |
| The banner plate | computer | painted about 698 x 175 px | composed 560 x 88 | px | chest | 5 |
| The crest on phones | upright | Painted on every shape (upright: seal about 35 pt, sprigs about 186 pt wide, standing about 28 pt above the plate) | Composed: none on phones (my PROPOSAL 1) | pt | chest | 13 |
| (KG7, the seal's star; crest style, `LOOK.md` kit row) | iPad, computer | painted about 272 pt and 427 px wide | composed 300 and 420) | pt, px | chest | 14 |
| Crest | upright, iPad | Painted: 1.05 to 1.26 of the title's width (about 197 pt on the upright phone, 398 on the iPad | Composed: about 251 pt and 293 pt whatever the title's width, with heavy leaves: too big on the upright phone, too small on the iPad, and two to [cut] | pt | credits | C14 |
| Upright, banner place | upright | Reference: plate top at about 147 to 160 pt, under the HUD's slot rows, seal lapping up from it | Composed: plate top at 120 pt, over the HUD's slot rows | pt | evolution | E1 |
| Sideways, banner place | sideways | Reference: plate 69 to 131 pt from the top, under the clock, between the HUD's two blocks | Composed: 12 to 60 pt, over the clock row | pt | evolution | E2 |
| Upright banner | upright | Reference: plate 312 wide (STATED), about 80 high, capitals 25 (STATED), the word about 234 pt wide | Composed: plate 329 by 56, title 28 (capitals about 19), the word 160 pt wide | pt | evolution | E5 |
| Sideways banner | sideways | Reference: plate 305 by 62, word 221 wide (about 38 pt) | Composed: 360 by 48, word 186 (32 pt) | pt | evolution | E6 |
| iPad banner | iPad | Reference: plate 401 by 102, word 293 wide (about 50 pt) | Composed: 480 by 72, word 233 (40 pt) | pt | evolution | E7 |
| Computer banner | computer | Reference: plate 742 by 171, word 538 wide (about 92) | Composed: 560 by 88, word 326 (56) | not written on the line | evolution | E8 |
| Crest size and seat, iPad and computer | iPad | Reference: seal about 62 pt (iPad), sprigs about 210 pt across, lapping the plate | Composed: `panel.crest` 300 by 80 (computer 420 by 110) standing wholly above the plate | pt | evolution | E12 |
| Seal on the card | not said | Reference: about 46 pt with a star, lapping the top edge | Composed: 26 pt, plain | pt | evolution | E35 |
| Banner plate | upright | reference 340 by 78 | composed 329 by 56 | not written on the line | evolve_fuse_choice | C11 |
| The ribbon's height | upright | painted about 36 pt for two lines on the upright phone | Composed: 55 pt, because the words stand inside the iron band of `ribbon.caption` (13 pt in on each side) | pt | found_banner | 9 |
| Banner place | not said | Reference: plate about 155 to 235 pt, under the HUD's slot rows | Composed: 120 to 176, over them | pt | fusion | U1 |
| Banner | not said | Reference: plate 291 by 80, the word 162 pt wide (about 44 pt) | Composed: plate 329 by 56, the word 176 wide (48 pt), tight in a 56 pt plate | pt | fusion | U5 |
| Seal across | upright | 25 | 30 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Seal across | sideways | 31 | 30 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Seal across | iPad | 45 | 40 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Seal across | computer | 71 | 56 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| seal | iPad | 45, 40; experience bar 17 with its rim | 14 | pt (file's rule; not on the line) | hud | S15 |
| seal | computer | 71, 56; slots 69, 62; Pause box 73, 67; experience bar 27 with its rim | 16 | px (file's rule; not on the line) | hud | S19 |
| Seals on the upright phone | upright | painted about 47 pt across (locked) and 51 pt (current) | Composed 52 pt | pt | land_view | 7 |
| Panel crest | not said | painted about 117 pt wide with a seal of about 33 pt | composed about 250 pt wide with a 66 pt seal | pt | land_view | 27 |
| Crest piece | iPad, computer | painted one (seal about 78 pt against 54 on iPad), leaves fatter and paler, seal has no star (KG7) | not given on the line | pt | level_up | T2 |
| Crest size | iPad | painted width (about 203 pt on iPad) | not given on the line | pt | level_up | T3 |
| Crest | upright | Crest about 221 pt wide | 255 pt wide | pt | mount_won | S4 |
| Ribbon | upright, sideways, iPad, computer | painted about 240 by 39 pt upright, 290 by 42 sideways, 470 by 67 iPad, 704 by 107 px computer | Composed: 132 by 55, 132 by 55, 134 by 55, 305.5 by 62 | pt, px | teach_captions | 6 |
| Ribbon | upright, sideways, iPad, computer | painted about 300 by 45 pt upright, 470 by 30 sideways, 664 by 45 iPad, 1030 by 60 px computer | Composed: 221 by 55, 221 by 55, 391 by 40.5, 583 by 50 | pt, px | teach_captions | 31 |
| Seal across | computer | 120 | none | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Seal across | iPad | 76 | none | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Seal across | upright | 39, 47 | none | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Seal across | sideways | 47 | none | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |

### Group: card, tile, picture

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| Item picture | upright | painted large (about 67 pt upright), free on the panel, a thin gold rule between it and the words | Composed: a 47 pt tile, no rule | pt | banish_confirm | A4 |
| Picture tile | not said | Painted about 94 pt | composed 46 pt | pt | buy_confirm | S6 |
| (shared part | upright | Painted: coin stack about 26 pt and a number about 22 pt on upright (block about 111 x 39) | Composed: one small coin and the number at 18 pt (computer 25 px) in a block 125 x 43 upright, 121 x 43 sideways, 129 x 43 iPad, 179.5 x 53 computer | pt | chest | 10 |
| `lock_in` tiles | upright, sideways, iPad | Painted about 89 pt upright, 80 sideways, 131 iPad | composed 94, 118, 118 (computer 162.5 px) | pt | chest | 26 |
| where the cards allow, else F | sideways | Painted UI22: crest and a plate 62 pt high under the clock (39 to 129 pt of the 357) | not given on the line | pt | chest | 34 |
| where the cards allow, else F | sideways | Painted UI23: plate in the HUD's row with a small crest (6 to 70 pt) | not given on the line | pt | chest | 34 |
| The picture | upright | Painted: the art fills a dark tile (upright tile about 131 x 92 pt, art about 90 across | Composed: art 72 pt at the row's left on upright | pt | chest | 47 |
| The prize tile | not said | Painted: about 75 by 62 pt with the knight filling it, the padlock at its corner | not given on the line | pt | codex_achievements | A13 |
| Detail picture | not said | Painted: a parchment tile about 95 pt with a gold frame | not given on the line | pt | codex_armoury | W13 |
| Recipe tiles | not said | Painted about 62 pt | not given on the line | pt | codex_armoury | W15 |
| Recipe tiles | computer | painted bold about 15 pt | not given on the line | pt | codex_armoury | W15 |
| Picture | upright | Painted: a large framed painting of the land with the body in it (about 45% of the upright phone, the left half on wide shapes) | not given on the line | % | codex_bestiary | E1 |
| Part card size | upright | reference 148 by 186 | composed 144 by 191.5, MATCH | not written on the line | evolution | E21 |
| Picture | upright, iPad | Reference: about 250 by 155 upright, about 215 by 140 iPad | Composed: 284 by 284, 284 by 174 | not written on the line | evolution | E49 |
| iPad and computer card | iPad, computer | Reference: 329 by 431, 525 by 593 | Composed: 341 by 393, 458.5 by 566.5 | not written on the line | evolution | E50 |
| Card frame | not said | painted about 5 pt, amber, studded) | not given on the line | pt | evolve_fuse_choice | C26 |
| Part card | not said | Reference: about 148 by 172 | Composed: 144 by 170 | not written on the line | fusion | U6 |
| part | sideways | painted about 39 pt | composed 52 | pt | import_save | 17 |
| part | iPad | painted 66 | composed 52 (IMPORT 56): B | not written on the line | import_save | 17 |
| part | computer | painted 78 | composed 73 (IMPORT 78): close | not written on the line | import_save | 17 |
| part | upright | painted 50 | composed 52 (IMPORT 56), match | not written on the line | import_save | 17 |
| Parchment card | not said | Painted 342 by 398: the name large in gold-brown with a diamond rule under it, three bold dark lines | not given on the line | not written on the line | kit_swatch | S11 |
| Row card | not said | Painted 459 by 186: the name gold, bold and clearly larger than its line | not given on the line | not written on the line | kit_swatch | S12 |
| Card, iPad and computer | computer | painted 466 by 476 px) | not given on the line | px | level_up | A6 |
| Picture | upright, iPad, computer | painted in a tile about 63 pt upright, 108 iPad, 165 px computer | Composed: free picture 56, about 95, about 195 | pt, px | level_up | S7 |
| Card frame | not said | painted thin gold rim, about 4 to 5.5 pt with its air | Kit frame: a grey 12 pt band, 14 pt inset | pt | level_up | T8 |
| The open mount picker (`locked_mount_focus`, `upright_second_picker`) | upright | painted five over four portrait tiles about 78 by 62 pt with the name and `Equipped` on the equipped tile | Composed: three by three tiles 110 by 60.5 pt whose picture is a 36.5 pt square at the tile's left | pt | loadout | 5 |
| The figure | upright | painted about 180 pt high with its plinth on the upright phone, and the full height of the left side on the others | Composed about 85 pt upright and about 100 pt sideways | pt | loadout | 23 |
| in part | not said | painted about 13 pt bold serif, white | Composed 16 pt gold | pt | loadout | 24 |
| Resume card, upright | upright | painted about 338 by 234 pt | Mine 361 by 218.5 | pt | main_menu | M15 |
| The mount | all | The mount about 280 pt wide upright, about 0.55 of the page's width on wide shapes, crisp | 361 pt upright, 411 sideways, 506 iPad, 701 px computer; soft on the upright phone | pt, px | mount_won | S5 |
| The picture on a card | not said | painted bust about 50 pt high filling the card's left half | composed a whole rider about 35 pt high in the card's top | pt | outfitter | 26 |
| Tiles | upright, sideways | painted framed tiles about 48 pt (upright) and 58 pt (sideways), the icon filling the tile | Mine 35 pt icons in thin frames, alone in slots 106 pt wide: most of each slot is empty | pt | resume_panel | P10 |
| part | phones | painted about 35 pt on both phones | composed plate 40 pt (`rules.json` sizes, `small`) inside a touch rectangle of 48 pt (`touch_min`, MEASURED 100 by 48 and 112 by 48) | pt | save_notices | 9 |
| part | sideways | painted 46 pt | composed 61 (the 48 pt touch rectangle and the plate's room each side, `w.row_in`) | pt | save_notices | 10 |
| part | upright | painted 101 | composed 85: B, taller with item 2 | not written on the line | save_notices | 10 |
| The mount fills the stall | all | The mount fills the stall: about 0.55 to 0.6 of its width, head near the top, flame over the frame's foot | 0.54 iPad, 0.48 sideways, 0.41 computer, 0.24 upright (88 pt wide in a 361 pt stall) | pt | stable | S1 |
| Tile | all | Tile (iPad about 110 by 133 pt): the picture fills the top two thirds edge to edge, name bold white about 16 pt in the foot | Tile 128 by 169 pt with a 104 by 58 pt picture and empty room | pt | stable | S5 |
| Card picture | upright | Painted fills the card's width (upright: about 150 pt wide in a 180 pt card) | composed about 70 pt in the same card | pt | store | S5 |
| Preview figure | upright | Painted figure with plinth about 250 pt wide on the upright phone | composed about 150 pt | pt | store | S6 |
| Weapon medallion | upright | painted about 125 pt across, centred | composed about 140 pt at the left | pt | store | S7 |
| Weapon medallion | computer | painted about 420 pt with the name and lines under it | composed about 520 pt filling the pane | pt | store | S7 |
| Locked cards | not said | Painted: full colour, a padlock about 24 pt at the left of the lock line, white words | not given on the line | pt | store | T9 |
| Resume card picture | not said | painted about 111 by 91 pt in a cut-corner frame with a rule beside it | Mine 62 square, plain | pt | title | T14 |
| Resume card strip, upright | upright | painted two rows of six tiles, about 47 to 52 pt, touching | Mine 35 pt slots set apart | pt | title | T15 |
| Card, phones and iPad | sideways, iPad | Painted: centred: name over a hairline, the description, one bold line `Rank 1 of 5 · Now +8% · Next +16%`, on the sideways phone and iPad a line [cut] | Composed: set left: name with large pips and `Rank 1 of 5` at the top right, description, `Now` and `Next` in two columns, price with a coin at the [cut] | % | upgrades | U-A12 |
| Maxed card | computer | Painted: `+50% · All ranks bought` on one centred bold line (computer: `+50%` large, `All ranks bought` in a dark pill) | Composed: `Now` over `+50%` at the left, `All ranks bought` at the foot right | % | upgrades | U-A18 |

### Group: icon, pip, pill

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| The small icon on two grounds | not said | The board shows 60 and 32 px on dark `#0E0E10` and on light `#F2F2F7` | not given on the line | px | app_icon | I1b |
| Icon | upright | Reference: about 47 pt high on the upright phone and about 95 pt wide | Composed: about 26 pt across | pt | controller_lost | 9 |
| Tag pill | not said | Reference: amber riveted pill 108 by 22, word about 15 pt | Composed: badge 75 by 20, word 12 | pt | evolve_fuse_choice | C27 |
| The weapon's icon | upright, computer | painted about 23 pt on the upright phone, about 60 px on the computer | not given on the line | pt, px | found_banner | 8 |
| Coin and skull icons | upright | 17 | 14 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Coin and skull icons | sideways | 22 | 14 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Coin and skull icons | iPad | 29 | 18 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Coin and skull icons | computer | 47 | 25 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| coin and skull icons | upright | 17 | 14: the painted icons fill their plates | pt (file's rule; not on the line) | hud | S2 |
| Guarded and Phase tags | upright | 18.6 high in regular weight | 28 high in bold | pt (file's rule; not on the line) | hud | S3 |
| Warning icon | upright | painted a filled amber triangle about 28 pt, in its own cell with a line on the upright phone | composed an outline triangle of 14 pt | pt | import_save | 24 |
| Found-weapon badge | not said | painted about 25 pt across | composed 20 (`S.node_badge`), its picture about 14 pt | pt | land_view | 26 |
| Wallet pill | upright, sideways, iPad, computer | painted about 133 by 42 pt (upright), 140 by 47 (sideways), 167 by 62 (iPad), 297 by 91 (computer), number capitals about 12.5 pt on phones | Mine about 70 by 24 on phones, number 16 pt (capitals 10.8) | pt | main_menu | M13 |
| Gear | upright, sideways, iPad, computer | painted about 64 (upright), 70 (sideways), 75 (iPad), 120 (computer) | Mine 48, 48, 48, 67 | not written on the line | main_menu | M14 |
| Turn arrows | not said | painted boxes about 57 pt with gold arrows | Composed 48 pt, cream arrows | pt | outfitter | 24 |
| Warning icon | not said | painted a filled amber triangle about 30 pt | composed an outline of 14 pt | pt | save_notices | 11 |
| Toggle pill | upright | upright 103 by 36 pt | 64 by 32 | pt | settings | S11 |
| Stepper arrows | not said | Stepper arrows: filled gold arrowheads about 14 pt | small white marks, grey at the end of the range | pt | settings | T7 |
| Stage selector | all | Stage selector: three round gems at the row's end (iPad about 18 pt across, 27 pt apart), lit gold up to the stage | Three chips lettered 1 2 3, 56 by 36 pt (my proposal 4) | pt | stable | T4 |
| Icon | upright, computer | painted about 34 pt on the upright phone and 75 px on the computer | Composed: 28 pt | pt, px | teach_captions | 7 |
| Gear box | upright, sideways, iPad, computer | painted about 53 (upright), 70 (sideways), 75 (iPad), 120 (computer) | Mine 48, 48, 48, 67 | not written on the line | title | T17 |
| Pip size on a row | computer | Painted: about 8 pt across in line with the price (17 px on the computer) | Composed: about 7 pt, over the price | pt, px | upgrades | U-S7 |

### Group: panel, prompt, plate

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| The prompt's size | not said | painted about 346 by 374 pt, a tall plate at the view's centre | Mine 361 by about 183, a low band | pt | abandon_confirm | A2 |
| Place and size | computer | painted about 630 by 370 px | composed about 500 by 310 | px | banish_confirm | A1 |
| Place and size | sideways | painted about 265 by 156 pt | composed larger, about 357 by 217, and it covers the hand | pt | banish_confirm | A1 |
| Health bar, wide by high | upright | 198 by 9 in the panel (lord: 227 by 16) | 345 by 16 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Health bar, wide by high | sideways | 223 by 14 | 300 by 16 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Health bar, wide by high | iPad | about 400 by 24 | 420 by 20 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Health bar, wide by high | computer | 625 by 39 | 760 by 26 | px (of 1920) (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Gate clock row, high | upright | 24 | 28 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Gate clock row, high | sideways | 19 | 28 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Gate clock row, high | iPad | about 20 | 24 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Gate clock row, high | computer | not read | 32 | px (of 1920) (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| The bar's length | sideways, computer | painted 223 pt sideways and 625 px on the computer | composed 300 and 760 | pt, px | boss_bar | 4 |
| Panel width on the wide shapes | sideways, iPad, computer | Painted: about 1060 pt wide on the computer, 635 pt on the iPad, 470 pt on the sideways phone | composed about 500, 360 and 356 pt | pt | buy_confirm | A3 |
| Panel | upright | Painted about 339 by 421 pt on the upright phone, filling the middle of the screen | composed 356 by 286 | pt | buy_confirm | S5 |
| Upright phone, rows in view | upright | Painted: all nine rows in view, about 75 pt each (sheet: 864 px for nine rows at 1.282 px per pt), with the task lines near 10 pt | not given on the line | pt, px | codex_achievements | A1 |
| Sideways phone, the pane | sideways | Painted: the prize large (about 150 pt), a laurel with a padlock under it, the name, the task, a wide bar with `3 of 80` inside, a gold `Reward:` [cut] | not given on the line | pt | codex_achievements | A6 |
| The bar | upright | Painted: about 150 pt long on the upright phone with a blue fill and a pale rim | not given on the line | pt | codex_achievements | A12 |
| Sideways phone, panel | sideways | Reference: about 269 by 242 pt | Composed: 294 by 277 pt | pt | controller_lost | 2 |
| Computer, panel | computer | Reference: about 35% of the width (668 px), the body on two lines | Composed: 26% (500 px), three lines | px, % | controller_lost | 3 |
| Panel size on the wide shapes | sideways, iPad, computer | Painted: about 562 pt wide on the sideways phone, 736 on the iPad, 1094 px on the computer, wider than tall | Composed: a narrow column, 361 pt and 480 pt (my PROPOSAL: one readable column) | pt, px | credits | C8 |
| WORLD MAP plate | not said | Painted 195 by 46, 245 by 41, 389 by 75 pt, 566 by 99 px | Composed: the dock's lone button, 361 by 56 on the upright phone (wider than painted, word smaller), smaller than painted on the iPad and the computer | pt, px | credits | C12 |
| Panel height on wide shapes | computer | Painted, at the right: computer 1137 by 948 (59% by 88%) | Composed: computer 1125 by 815 | % | defeat | A1 |
| Sideways phone width | sideways | Painted 512 by 358 (60%) | composed 599 | % | defeat | A2 |
| Sideways phone width | sideways | Painted buttons are 41 pt high (touch floor 48, `dk/shapes.py` line 51) and row words about 11 pt (floor 12, line 99) | not given on the line | pt | defeat | A2 |
| Width of the prompt on the wide shapes | sideways, iPad, computer | painted 530 pt on the sideways phone (62% of the width), 770 pt on the iPad (75%), 1,016 pt on the computer (53%) | composed 361 pt on all three (506 on the computer) | pt, % | delete_save | 1 |
| Panel size | iPad, computer | Reference: about 41% of the computer's width and 53% of the iPad's, the body on one line | Composed: 26% and 35%, the body on two lines | % | end_run_confirm | 3 |
| Gold and kills plate height | upright | 21 | 24 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Gold and kills plate height | sideways | 26 | 24 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Gold and kills plate height | iPad | 37 | 30 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Gold and kills plate height | computer | 59 | 40 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| Health bar, wide by high | upright | 92 by 19 | 171 by 20 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Health bar, wide by high | sideways | 108 by 20 | 130 by 20 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Health bar, wide by high | iPad | 170 by 32 | 200 by 26 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Health bar, wide by high | computer | 260 by 50 | 300 by 34 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| Experience bar height with its rim | upright | 12 | 12 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Experience bar height with its rim | sideways | 9.5 | 12 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Experience bar height with its rim | iPad | 17 | 14 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Experience bar height with its rim | computer | 27 | 16 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| Pause box | upright | 55 | 48 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Pause box | sideways | 55 | 48 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Pause box | iPad | 80 | 48 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Pause box | computer | 73 | 67 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| Boss bar height | upright | 16.5 | 16 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Boss bar height | sideways | 14 | 16 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Boss bar height | iPad | 24 | 20 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Boss bar height | computer | 36 | 26 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| health bar 92 pt | upright | health bar 92 pt, ends well before the clock | health bar 171 pt, runs to the Pause box | pt | hud | A4 |
| gold and kills plates side by side | wide shapes | gold and kills plates side by side, about 8 pt apart, against the Pause box | each plate right aligned in a room for its longest value: 35 pt apart sideways, 43 iPad, 59 computer | pt | hud | A10 |
| second slot row flattened | iPad, computer | second slot row flattened (iPad 21 pt high) or cut off (computer) | two full rows of six | pt | hud | A14 |
| Pause box | upright | 55 | 48 | pt (file's rule; not on the line) | hud | S1 |
| Pause box | sideways | 55 | 48 | pt (file's rule; not on the line) | hud | S8 |
| Pause box | iPad | 80 | 48 | pt (file's rule; not on the line) | hud | S13 |
| Width of the prompt | upright | painted 356 pt upright ( | composed 361, match) | pt | import_save | 1 |
| The box | not said | painted one line, about 51 pt high | composed four lines, 93 pt (M27, LR404: `holds a long code on up to four lines and scrolls inside itself`) | pt | import_save | 9 |
| Row height on the sideways phone | sideways | painted 31 pt | composed 40 pt (and 60 for the two-line plate) | pt | import_save | 16 |
| Land plate | not said | Painted: the land's name large in gold (about the size of a button word), `Level 4` between two rules | not given on the line | not written on the line | kit_swatch | S10 |
| Height | upright, sideways | painted about 30 pt for one line and 37 to 40 pt for two on the upright phone, 22 pt for one line sideways | Composed: 40.5 and 55 pt (the 13 pt band of `ribbon.caption`) | pt | land_rules | 11 |
| Upright panel | upright | painted, the rows run from the top one under the other and the panel is as high as its rows (about 375 pt for a cleared level, 433 open, 464 for the [cut] | Composed: one fixed height for the fullest level with the reward held over START, so an open level shows a void of about 60 pt between LENGTH and [cut] | pt | land_view | 8 |
| Sideways panel | upright, sideways | painted about 277 pt wide, full height, crest on, rows as on the upright phone (BOSSES centred, LENGTH on its own row) | Composed: 363 pt wide, no crest, `BOSSES` and `LENGTH` on one row | pt | land_view | 13 |
| Build strip | upright, iPad, computer | painted two rows of six slots, weapons over relics, in an iron panel (slot about 43 pt upright, 66 iPad, 97 px computer | Composed: one row of twelve at 24 pt (49 px computer), dim, no panel (my PROPOSALS 5 and 11) | pt, px | level_up | A4 |
| (sizes with G2R-13) | not said | painted about 66 pt high on | my sheet (the lead read about 75), word about 40 pt | pt | loadout | 20 |
| Wallet | not said | painted an iron plate about 86 by 42 pt | Composed a pill about 70 by 25 pt | pt | loadout | 26 |
| One framed dark panel with corner rivets | upright | One framed dark panel with corner rivets, about 324 pt wide, holds title, painting, name and button; a dim dusk land behind it | No panel: the pieces stand loose on the land's painting | pt | mount_won | A1 |
| (sizes with G2R-13) | upright | painted capitals about 27 pt high on the upright phone | composed about 20 | pt | outfitter | 20 |
| Build rows in view, upright phone, iPad, computer | upright | Reference: four rows in view, none cut, rows about 62 pt on the upright phone | Composed: rows 79.5 pt (weapons) and 103 pt (relics, upright) | pt | pause | 5 |
| Build rows, sideways phone | sideways | Reference rows are about 47 pt high with the partner line at about 9 pt | Composed rows 79.5 and 86.5 pt, three in view (356 pt in a 259 pt window | pt | pause | 6 |
| Panel, sideways phone | sideways | Reference panel is smaller than the screen (about 535 by 325 pt) with the HUD seen around it | Composed takes the design box whole (734 by 357 pt): the rows and buttons of lines 6 and 9 do not stand in less | pt | pause | 10 |
| Panel, computer and iPad | iPad, computer | Reference: about 1180 by 820 px on the computer and about 77% of the iPad's width, filled to its foot | Composed: about 1000 by 760 px, and narrower on the iPad, with empty room between the numbers plate and RESUME | px, % | pause | 11 |
| Stats rows | sideways | Reference: label at the left, value at the right, no icons, about 13 pt pitch on the sideways phone | not given on the line | pt | pause | 13 |
| Panel, iPad and computer | iPad | Painted: iPad about 467 by 335 pt | Composed: 359 by 275 pt | pt | refund_confirm | R-S1 |
| Row height | iPad, computer | painted about 52 pt on the computer and 58 on the iPad | composed 79 and 61 (my PROPOSAL 7 of the first report, for the plate's room) | pt | remap_keys | 7 |
| Panel size | iPad, computer | Reference: about 44% of the computer's width and 55% of the iPad's, body on one line | Composed: 26% and 35%, body on two lines | % | restart_confirm | 4 |
| Panel size | computer | Painted: computer 718 by 383 | Composed: computer 526 by 340 | not written on the line | revive_prompt | A2 |
| Upright phone rows | upright | Upright phone rows: one plate a row, all one height (about 57 pt) | Plates of 52, 60, 62 and 84 pt in one list | pt | settings | A17 |
| Stepper plate | upright | upright 151 by 38 pt | 166 by 40 | pt | settings | S10 |
| Header a thin bar | all | Header a thin bar (iPad about 47 pt): title centred, crest at its left, sprigs and gold rules at both sides | Title at the left beside Back, no crest, no rules | pt | stable | A1 |
| The lock in a framed plate with rivets | iPad, computer, sideways | The lock in a framed plate with rivets: large padlock, a rule, name, two lines (iPad at the foot, about 650 by 105 pt; computer right of the tiles, [cut] | Name at the left and a small lock line at the right, no plate, no large padlock | pt | stable | A12 |
| Row height | all | Row height about 33 pt iPad, 41 sideways, 17 upright; about 83 px computer | 52 pt and up on touch shapes; 73 px computer | pt, px | stable | S4 |
| Lock plate | iPad | Lock plate: padlock about 50 pt, name about 24 pt bold, two lines about 18 pt | Name 18 pt, lines 14 pt, a padlock the size of a letter | pt | stable | S8 |
| Header and foot, upright phone | upright | Painted header plate stands at y 17 to 94 pt and the bottom pane ends at y 828 pt (MEASURED, sheet at 1.282 px per pt) | Composed: header from y 60, BUY ends at 802 | pt, px | store | A2 |
| Header and foot, upright phone | upright | painting has 53 pt more height than the floor allows | not given on the line | pt | store | A2 |
| Strip height | upright, computer | painted about 21 pt on the upright phone, 40 and 58 px on the computer | Composed: 40.5 pt, 50 px | pt, px | teach_captions | 17 |
| iPad, panel | iPad | Painted: the frame fills the screen (933 by 732 pt of 1024 by 768) | Composed: 970 by 511 pt, with about 63 pt bare above it and 98 pt bare below | pt | upgrades | U-A5 |
| Upright, purchase pane height | upright | Painted: card with its buttons about 190 pt (200 at its outer frame) | Composed: card 187 pt and buttons 67 pt, 254 pt in all | pt | upgrades | U-A15 |
| Computer rows | computer | Painted: 680 by 64 px at a pitch of 69 | Composed: 654 by 70 at a pitch of 84, with smaller words: more plate, less word | px | upgrades | U-S3 |
| Wallet | upright | Painted: a framed box 83 by 50 pt with the number in capitals of 11 pt (upright) | Composed: a thin pill 85 by 26 pt | pt | upgrades | U-S8 |
| Panel size | upright | Painted: upright 360 by 815 (the whole screen) | Composed: upright 323 by about 640, under the HUD | not written on the line | victory | A1 |
| Sideways phone, painted sizes (UI27-4 and UI66-3 m4) | sideways | painted (728 against 547 pt) and lies over the Pause box | not given on the line | pt | victory | A12 |
| Stat plates | upright | Painted: icon 35 high, value about 18 bold (upright) | Composed: disc 12, value 17 | not written on the line | victory | S5 |
| Plaque height | upright, sideways, computer | reference 59 px on the computer (floor 73), 40 pt on the sideways phone and 29 or 35 pt on the upright phone (floor 52) | not given on the line | pt, px | world_map | 19 |
| The knight on the computer is about half the painted height (61.5 [cut] | computer | painted height (61.5 against about 116) | not given on the line | not written on the line | world_map | 25 |

### Group: other

| Thing (writer's word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |
| --- | --- | --- | --- | --- | --- | --- |
| `BANISH?` | upright, iPad | painted gold display, about 36 pt upright and 46 on iPad (word about 157 and 215 pt wide) | Composed: cream `head` 22 (word 96 pt wide) | pt | banish_confirm | S1 |
| Gate clock fill, high | upright | about 12 | 5.5 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Gate clock fill, high | sideways | about 11 | 5.5 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Gate clock fill, high | iPad | not read | 6 | pt (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Gate clock fill, high | computer | not read | 8 | px (of 1920) (by the table's heading) | boss_bar | table "The sizes read (MEASURED; pt, computer" |
| Runner gate clock | not said | painted the fill's left end moves about 20 pt when the clock pauses) | not given on the line | pt | boss_bar | 5 |
| The gate clock's fill | phones | painted about 11 to 12 pt high on phones, bright gold with a lit end marker | Composed: 5.5 pt, flat amber, no marker | pt | boss_bar | 11 |
| Guarded, Phase n of 3, Level clear, One health for both | sideways, iPad | painted in regular weight (One health for both in a slanted face on sideways and iPad) on plates 20 to 22 pt high | Composed: bold on plates 28 pt high | pt | boss_bar | 12 |
| Computer and iPad | computer | Painted: the lettering hangs from the top edge, the seal breaking the frame (crest top about 15 px down on the computer, MEASURED off the sheet) | Composed: the crest starts about 68 px down | px | campaign_ending | E3 |
| The chest | upright, sideways, iPad, computer | Painted body about 172 pt wide upright (255 with ring and dust), 172 sideways, 257 iPad, 418 px computer | Composed: upright 143 x 117.5 | pt, px | chest | 11 |
| `burst` | upright | Painted: a fan rising from the chest, lance low left, sword high in the middle, spur right, about 250 pt across and 230 high on upright, each on its [cut] | not given on the line | pt | chest | 23 |
| `lock_in` on sideways, iPad and computer | sideways, iPad | Painted: three tiles close together (gaps about 30 pt sideways, 40 iPad), their feet on the chest's lid | Composed: spread wide (gaps 90 pt, 90 pt, 128.5 px) and clear of the chest | pt | chest | 24 |
| `burst` | upright | Painted sword about 150 pt long upright | composed items 54 pt | pt | chest | 25 |
| `peak_three` and `peak_five` upright | upright | Painted: cards two and one (about 120 x 139 pt), and two, two and one (about 100 x 106) | Composed: three and five rows 361 pt wide (five: 71 to 80 high) | pt | chest | 28 |
| `peak_three` on sideways and computer | computer | Painted: three cards about 115 x 134 pt in a close row (computer: the outer two turned a little), chest large under them | Composed sideways: three tiles 200 x 219, chest 63 x 52 | pt | chest | 30 |
| the largest | upright | Painted: three tall cards two and one, about 131 x 168 pt, 26 pt apart | Composed: three rows 361 pt wide (119, 94, 94 high) | pt | chest | 37 |
| Sideways | sideways | Painted: three cards about 120 x 128 pt, 21 pt apart, a row about 402 pt wide in the middle, chest under them | Composed: three tiles 200 x 219, 8 pt apart, a row 616 pt wide, and a chest stub 63 x 52 | pt | chest | 38 |
| iPad and computer | iPad, computer | Painted about 199 x 257 pt with gaps about 27 (iPad), about 315 x 383 px with gaps about 45 (computer) | Composed 200 x 219 with gaps 8, and 280 x 310 with gaps 11 | pt, px | chest | 39 |
| with a nearer answer to be ruled | upright | Painted: Redraw, Collect and gold in one row (about 119 + 128 + 103 pt and two gaps: about 370 pt, from x 12 to 381, outside the page's 16 to 377) | Composed: Redraw 192 x 52 in its own row over Collect 228 x 56 and gold 125 x 43 (my PROPOSAL 4) | pt | chest | 41 |
| CODEX | upright | Painted capitals about 21 pt high on the upright phone | not given on the line | pt | codex_achievements | S6 |
| Sideways phone, nine in view | sideways | Painted task lines are about 8 pt (floor 11) | not given on the line | pt | codex_achievements | A5 |
| iPad | iPad | Painted: two columns, all nine in view, rows about 126 pt | not given on the line | pt | codex_achievements | A7 |
| `- of 18`, `- of 6`, `- of 1`, `- of 250,000`, `- of 176` | not said | Painted `0 of 18` and so on | not given on the line | not written on the line | codex_achievements | A14 |
| Emblems | not said | Painted: nine round medallions about 56 pt (banner, horse, crown, anvil, crossed swords, heart, flames, skulls, book) in a gold ring | not given on the line | pt | codex_achievements | A15 |
| Cells | upright | Painted: about 70 pt on the upright phone with the picture filling about 85% of the cell | not given on the line | pt, % | codex_armoury | W12 |
| Locked cells | not said | Painted: a padlock about 28 pt at the centre (UI77-1) or a clear dark shape with a padlock (UI77-2, UI42) | not given on the line | pt | codex_armoury | W16 |
| Cells | upright | Painted: about 112 by 115 pt on the upright phone, the body filling the cell | not given on the line | pt | codex_bestiary | G7 |
| Land chips | not said | Painted: about 40 pt high, words about 17 pt | not given on the line | pt | codex_bestiary | G8 |
| `elite_entry` | not said | Painted: two riveted attack plates side by side across the panel, about 40 pt high, words about 17 pt | not given on the line | pt | codex_bestiary | E7 |
| Lore | not said | Painted: about 17 pt serif, centred, white | not given on the line | pt | codex_bestiary | E9 |
| Upright phone, room for the scene | upright | Painted 187 pt (22% of the height) | Composed 121 | pt, % | defeat | A4 |
| Upright phone, painted UPGRADES 39 and MAIN MENU 30 pt high | upright | painted UPGRADES 39 and MAIN MENU 30 pt high: under the touch floor of 48 | Composed 54 each | pt | defeat | A16 |
| Ring block (`defeat_lord_ring`, `defeat_boss_ring`) | iPad | Painted: the name large under the title's divider, the bar across the panel's whole inner width (iPad 518 of 634) and about 22 pt high, with pointed [cut] | Composed: the name at 16, the bar 419 wide and 14 high | pt | defeat | A17 |
| iPad and computer, place of the whole group | iPad, computer | Reference: seal top at 86 pt (iPad), 120 px (computer) | Composed: crest top 99 pt (148 px), plate top 167 pt (241 px), the parts small in the middle, the lower third empty on moments 1 to 3 | pt, px | evolution | E3 |
| Spread, iPad and computer | iPad, computer | Reference: card centres 449 pt apart (iPad), about 770 px (computer) | Composed: 294 pt, 402 px | pt, px | evolution | E20 |
| Where it came from | not said | Reference: one line `Knight's Lance + Gilded Spurs` on a parchment strip, dark ink, about 14 pt | Composed: two lines on the dark face, each with a 17 pt cut-out, 14 pt dim | pt | evolution | E32 |
| Sideways | upright | Reference: an upright card 187 by 211, words about 10 pt, Continue 184 by 30 | Composed: a wide card 561 by 215, picture at the left, words at the right, Continue 561 by 52 | pt | evolution | E42 |
| Sideways | upright | painted button is under the 48 pt touch floor | not given on the line | pt | evolution | E42 |
| Upright, one change | upright | Reference: plate top at about 200 pt, card 375 to 603, Not now 666 to 705, helper under: one group in the middle of the screen | Composed: plate top 120, card 344.5 to 551, Not now 731.5 to 783.5 at the dock | pt | evolve_fuse_choice | C1 |
| Upright, two changes | upright | Reference card 363 by 250 each | composed 361 by 260.5 and 256 | not written on the line | evolve_fuse_choice | C2 |
| Sideways, one change | upright | Reference: an upright card 266 by 228, picture on top (about 250 by 90), pill, name between two rules, lines centred, words about 10.5 pt | Composed: a wide card 520 by 195, picture 128 at the left, words at the right | pt | evolve_fuse_choice | C4 |
| Sideways, one change | upright | painted 90 pt high, and less at larger sizes | not given on the line | pt | evolve_fuse_choice | C4 |
| Sideways, two changes | upright | Reference: two upright cards 246 by 232, picture on top about 60 pt high, words centred, about 9 to 10 pt | Composed: two wide cards 363 by 224, picture 48 pt at the left, words at the right | pt | evolve_fuse_choice | C5 |
| Sideways, two changes | sideways | Reference: centred, 308 by 52 (painted 34 high), word about 36 pt, helper under | Composed: 128 by 52 at the left of the helper, on one line | pt | evolve_fuse_choice | C6 |
| iPad, one change | iPad | Reference: card 12 pt under the plate, Not now 25 pt under the card, helper under: one group in the upper two thirds | Composed: plate top 167, card 293 to 591, Not now at the foot (658.5), 67 pt under the card | pt | evolve_fuse_choice | C7 |
| Not now | upright | reference 155 by 39 (one change), 182 by 48 (two), word 22 to 27 pt | composed 200 by 52, word 17 | pt | evolve_fuse_choice | C20 |
| Not now | upright | painted 39) | not given on the line | pt | evolve_fuse_choice | C20 |
| Upright | upright | painted ribbon runs nearly the whole width (about 350 of 393 pt), directly under the slot rows | Composed: 272 pt, centred, as wide as its words | pt | found_banner | 1 |
| Sideways | sideways | painted in ONE line, name and all, on a ribbon about 385 pt wide under the clock | Composed: two lines, 272 pt | pt | found_banner | 2 |
| iPad | iPad | painted in one line on a ribbon about 500 pt wide, right of the slot grid, level with slot row 1 | Composed: two lines in a 274 pt box under the clock, one row lower | pt | found_banner | 3 |
| Computer | computer | painted in one line on a ribbon about 870 px wide and 85 px high, right of the slots, level with slot row 1 | Composed: two lines in a 406 by 71.5 px box under the clock | px | found_banner | 4 |
| Slot | upright | 24 | 24 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Slot | sideways | 30 | 24 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Slot | iPad | 44 | 42 | pt (by the table's heading) | hud | table "Sizes read from the references" |
| Slot | computer | 69 | 62 | px (of 1920) (by the table's heading) | hud | table "Sizes read from the references" |
| slots | sideways | 30 | 24 | pt (file's rule; not on the line) | hud | S4 |
| clock | sideways | 28 | 22 | pt (file's rule; not on the line) | hud | S5 |
| clock | iPad | 37 | 28 | pt (file's rule; not on the line) | hud | S10 |
| clock | computer | 60 | 40 | px (file's rule; not on the line) | hud | S16 |
| A4, S22 | Built with | health bar as wide as its longest value asks in its role (101 pt upright in `small`) | as high as its numerals' line and pad | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| A4, S22 | Open | 1 | not given on the line | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| A7, S3 | Built with | upright boss block: name plate on the bar, tags right under it, 20 pt high | `small` Bold; 57 pt together | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| A7, S3 | Open | 5 | not given on the line | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S4, S15, S19 (slots) | Built with | a named HUD slot: 24, 28, 44 | 68. Point 32's sizes are the Level up strip's | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S4, S15, S19 (slots) | Open | 6 | not given on the line | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S5, S10, S16 | Built with | clock in `head`: 24, 24, 40 | 55 | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S5, S10, S16 | Open | 2 | not given on the line | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S6, S11, S17 | Built with | level word `small` (14, 14, 18, 26); health numerals `value` (16, 22, 34 on the wide shapes) | `small` upright | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S6, S11, S17 | Open | 1 | not given on the line | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S9, S14, S20 | Built with | boss name `value` (16, 22, 34) on the wide shapes | `small` upright; the bar's height follows the plate | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S9, S14, S20 | Open | 1 | not given on the line | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S13, S19 (Pause) | Built with | `S.pause_box` as the library sets it; asked: point 13's Back box row | 64 and 72 | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| S13, S19 (Pause) | Open | 7 | not given on the line | pt (by the table's heading) | hud | table "Each B line, the part and the size" |
| after the ruling | sideways | painted four rows stacked, one line each, about 31 pt high, the whole prompt 330 pt of 393 | Composed: two columns of two plates (my PROPOSAL of the first report, so the preview stands without scroll at 100% on rows of 40 pt, 60 for a row of [cut] | pt | import_save | 2 |
| The code | not said | painted about 22 pt | composed 16 pt | pt | import_save | 19 |
| Small controls | not said | Painted 245 by 74, 203 by 74, 218 by 74 (each as wide as its word needs) | not given on the line | not written on the line | kit_swatch | S9 |
| (R) stands | not said | reference chat's list (point 44) | not given on the line | not written on the line | kit_swatch | S15 |
| Upright | upright | painted plate runs nearly the whole width (about 327 to 350 pt) directly under the slot rows, one width for all seven lands | Composed: as wide as the words (234 to 315 pt), centred | pt | land_rules | 1 |
| Sideways | sideways | painted plate stands right of the slots under the clock, level with slot row 1, about 378 pt wide on five of the seven | Composed: as wide as the words (234 to 401 pt), half a slot row lower | pt | land_rules | 2 |
| iPad | iPad | painted plate starts at the slot grid's right edge, level with slot row 1, about 380 to 500 pt wide | Composed: centred under the clock, 283 to 444 pt, a row lower | pt | land_rules | 3 |
| Not this screen's | upright | painted, so the plate stands about 74 pt lower than painted (it hangs from the HUD's rooms) | not given on the line | pt | land_rules | 8 |
| Face | not said | painted serif (regular in Round 6, bold in Round 5) | not given on the line | not written on the line | land_rules | 10 |
| Top of the upright phone | upright | painted plate begins about 33 pt from the top and its crest about 17 pt | composed bar fills the top and its row stands under 60 pt | pt | land_view | 4 |
| Sideways phone | sideways | painted Back plate begins about 8 pt from the left edge and the panel ends about 6 pt from the right edge | composed panel ends at 793 | pt | land_view | 5 |
| iPad | iPad | painted, the panel stands at the right from under the header to the foot (about 360 by 577 pt) and the route fills the left with seals of about 95 pt | Composed: a panel of 376 by 455 pt centred beside a wide route of 64 pt seals (my PROPOSAL) | pt | land_view | 15 |
| Computer | computer | painted, the panel takes the right third from top to foot (about 633 by 1,006 pt of 1,920 by 1,080) and the header plate stands over the route only | Composed: a full-width bar and a panel of 528 by 611 pt centred at the right, 90 pt seals far apart | pt | land_view | 16 |
| Knight marker | phones | painted about 75 by 68 pt on the phones, at the right of the current seal, over the land | Composed: 30 pt high (my PROPOSAL, to keep him off rings and the way) | pt | land_view | 18 |
| iPad | iPad | painted size is about 1.35 times the phone's in pt (title capitals about 36 pt, START about 311 by 84 pt, seals about 95 pt) | not given on the line | pt | land_view | 29 |
| Computer | computer | painted size is about 2.2 times the phone's in pt on the 1,920 pt screen (title capitals about 62 pt, START about 530 by 135 pt, seals 125 to 145 pt) | Composed: 90 pt seals and words a third of the painted size | pt | land_view | 30 |
| Rules | not said | painted, hairline rules nearly as wide as the panel's inside (about 290 pt) with a small diamond, one between every two blocks, and short rules at [cut] | Composed: the kit's divider, about 117 pt wide with a large diamond, fewer of them | pt | land_view | 31 |
| Sideways phone | sideways | Reference: the three choices one under the other in a panel about 310 pt wide, each choice's line on one line | Composed: Save and leave beside End the run, lines on two rows, Cancel under, in a 640 pt panel (my proposal) | pt | leave_prompt | 2 |
| Upright | upright | painting holds title, strip, the three cards and the four tools in one iron panel with a riveted rim, standing under the HUD's rows (panel top about [cut] | my PROPOSAL 1) | pt | level_up | A1 |
| Upright, painted arrangement at the floors | upright | painted design adds a panel rim (about 24), a two-row strip (plus 28 at 24 pt slots, plus 68 at the painted 43) and gives back about 7 at the title [cut] | not given on the line | pt | level_up | F1 |
| Upright, painted arrangement at the floors | upright | painted row is about 111 pt | mine 146 | pt | level_up | F1 |
| Upright, painted arrangement at the floors | upright | painted upright fits at 100% only with the thin card frame | not given on the line | % | level_up | F1 |
| Preview | not said | painted hall, about 190 pt high, no frame, no turn arrows drawn | Composed: a framed panel 160 pt high, figure about 85 pt, turn arrows inside | pt | loadout | 2 |
| OUTFITTER | not said | painted word about 18 pt on a 53 pt plate | Composed 15 pt on 40 | pt | loadout | 22 |
| 1, 21, 26 | Built with | Head over the painting: Back box, title | wallet plate. Part 2 gives the form (point 27); question in OPEN.md | pt (by the table's heading) | loadout | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 1, 21, 26 | Size (point) | Back box 48, 48, 64, 72 (13); `title` 28, 28, 48, 72 (7); wallet plate 34, 34, 46 | 64 with `number` (23) | pt (by the table's heading) | loadout | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 2, 11, 15, 23 | Size (point) | no named size; `STAND-IN` for plinth and hall (1 | K) | pt (by the table's heading) | loadout | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 3, 12, 16, 22 | Size (point) | tile by point 29; `section` 16, 16, 26, 39 (33); `name` 18, 18, 26, 42; `fine` 12, 12, 16, 22; `second` 52/28, 52/28, 68/30, 96/45 (13, correction 1) | word by the ladder (14) | pt (by the table's heading) | loadout | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 5, 17, 34 | Size (point) | point 29; five over four on upright (cell 62.6 pt in the 345 pt room) | not given on the line | pt (by the table's heading) | loadout | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 30 (was R) | Size (point) | point 30 re-rules LR243 (1) | not given on the line | pt (by the table's heading) | loadout | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 14, 19, 25, 32 | Size (point) | `section` 16, 16, 26 | 39 (33) | pt (by the table's heading) | loadout | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 8, 9, 18 | Size (point) | pill 24, 22, 40, 47 (33); `small` 40/18, 40/18, 56/26, 80/36 (13, 19); price in `number` 18, 18, 24 | 38 | pt (by the table's heading) | loadout | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 10, 20 | Size (point) | 56/32, 52/30, 80/38, 102/56 (13, 18 | correction 1) | pt (by the table's heading) | loadout | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| Upright | upright | painted wallet and gear stand at about y 17 pt | mine at y 60 | pt | main_menu | M1 |
| Sideways, every moment | sideways | painted lettering top left over the stack, the stack in the left 40%, the rider filling the right, wallet and gear top right | not given on the line | % | main_menu | M2 |
| Sideways `saved` | sideways | painted stack (lettering about 66 pt, card about 160, LEVEL SELECT about 42, UPGRADES about 39, doors about 43) fills all 393 pt with buttons under [cut] | not given on the line | pt | main_menu | M4 |
| iPad | iPad | painted lettering spans the top centre, about 466 pt | mine 279 | pt | main_menu | M5 |
| `view_victory` | upright | painted as a button-shaped pill, about 290 by 60 pt on the upright phone, centred, with the wax seal at its left and the words centred | not given on the line | pt | main_menu | M9 |
| LEVEL SELECT, upright | upright | painted about 338 by 68, word capitals about 19 pt, second line serif, capitals about 11 | Mine 361 by 81, word 19 pt (capitals 12.8), line 14 pt sans | pt | main_menu | M16 |
| UPGRADES, upright | upright | painted about 338 by 47, capitals about 19 pt | Mine 361 by 52, word 17 pt (capitals 11.5) | pt | main_menu | M17 |
| UPGRADES, upright | upright | painted plate is under the 52 pt floor: the word grows, the plate keeps 52 (F for the height alone) | not given on the line | pt | main_menu | M17 |
| Doors, upright | upright | painted about 125 by 53 each, icon about 34 pt, capitals about 13 | Mine 133, 106, 106 by 40 (48 to the touch), word 15 pt (capitals 10.1) | pt | main_menu | M18 |
| Computer | computer | painted card about 695 by 452 pt, RESUME capitals about 37 | Mine: card 588 by 312.5, RESUME 31 pt (capitals 21.0) | pt | main_menu | M19 |
| iPad | iPad | painted card about 466 by 323, RESUME capitals about 30 | Mine: card 440 by 234.5, RESUME capitals 14.9 | not written on the line | main_menu | M20 |
| Doors | upright | painted doors hold icon and word at about 125 by 53 because their rivets are small and their pad is tight | not given on the line | not written on the line | main_menu | M26 |
| A1, A7 | Size and point | Point 20, first form: no plate, the seal on the panel's top edge lapping it by 0.35 of its height, the word in gold under it. Seal 57, 43, 80 | 97 (point 21). Frame slice 29 (point 43) | pt (by the table's heading) | mount_won | table "After G2R-13 Part 1 (added 10:20 PM MT" |
| A8, A9 | Part | See OPEN.md line 8 | not given on the line | pt (by the table's heading) | mount_won | table "After G2R-13 Part 1 (added 10:20 PM MT" |
| EQUIP | not said | painted word about 32 pt on 59 pt | Composed 19 pt on 56 | pt | outfitter | 22 |
| EQUIP | iPad, computer | painted about 295 by 66 pt, computer about 500 by 100 px | not given on the line | pt, px | outfitter | 22 |
| 1, 20, 31 | Built with | Head over the painting: Back box, title | wallet plate (M48 stands). Part 2 gives the form (point 27) | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 1, 20, 31 | Size (point) | Back box 48, 48, 64, 72 (13); `title` 28, 28, 48, 72 (7); wallet plate 34, 34, 46 | 64 (23) | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 4, 16, 19, 23 | Size (point) | `head` 24, 24, 40 | 55 (7) | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 5, 11 | Built with | Figure takes the height the rest leaves; no fixed 110 | not given on the line | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 5, 11 | Size (point) | `STAND-IN` for plinth and courtyard (1 | K) | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 6, 13, 17, 26 | Size (point) | point 29; 18 where the cell holds the longest word | else 16 Bold for the whole grid on up to two lines (correction 10); upright two columns: 16 | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 29 (was R) | Size (point) | point 30 | not given on the line | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 7, 14, 22 | Size (point) | 56/32, 52/30, 80/38, 102/56 (13 | correction 1) | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 12, 15, 21 | Built with | Tabs as `tab`; a word on one line (17). Upright three over two: the lower two are halves | since `CARD FRAMES` is 132.4 pt at 18 and a third of the row is 109.7 | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| 12, 15, 21 | Size (point) | 52/18, 52/18, 60/26, 72/35 (13, corrections 1 and 5: 18 | then 15) | pt (by the table's heading) | outfitter | table "After G2R-13 Part 1 (added 10:22 PM MT" |
| Actions, sideways phone | sideways | Reference: four stacked with icons, each about 35 pt high | not given on the line | pt | pause | 9 |
| R-T1, R-T2 | Part | the library's head on the panel, in `chrome.prompt`: the seal with its sprigs on the panel's top edge | lapping it by 0.35 of its height; the title under it in gold capitals; a diamond rule under the title | pt (by the table's heading) | refund_confirm | table "Each B line: the part and the size it " |
| R-T1, R-T2 | Size and point | seal 57, 43, 80, 97; on the sideways prompt the small head, 36 (points 20 | 21) | pt (by the table's heading) | refund_confirm | table "Each B line: the part and the size it " |
| Key slots | computer | painted thing is the choice plate, about 310 by 43 pt on the computer | composed slots 156 by 56 px on the computer (107 by 40 pt on the iPad) with cap letters of 18 px (12 pt) | pt | remap_keys | 9 |
| Upright | upright | painted panel is about 370 by 718 pt and fills the view | Mine is 361 wide and about 640 high, hung lower, with the Main menu dim around it | pt | resume_panel | P2 |
| Sideways | sideways | painted land block as a column at the left (picture about 100 pt over the land, level and time, centred, with rules between), the two kinds at its [cut] | Mine: the kinds across the whole width, the land block squeezed into the foot at the left beside the buttons, picture about 53 pt | pt | resume_panel | P4 |
| Sideways foot | sideways | painted pair is centred, about 209 and 195 pt wide, with air around | Mine 228 each, pushed to the right edge | pt | resume_panel | P6 |
| Land block, upright | upright | painted plate about 334 by 101 pt, picture about 111 by 84, land in serif capitals-height about 16, level and time serif about 14 | Mine a dark plate about 78 high, picture 62 square, land 18 pt (capitals 12.2), lines 14 pt sans (capitals 10.0) | pt | resume_panel | P9 |
| RESUME | upright | painted about 328 by 68 gold, capitals about 28 pt (upright) | Mine 323 by 56, word 19 pt (capitals 12.8) | pt | resume_panel | P12 |
| ABANDON | upright | painted about 328 by 68 iron, capitals about 28 (upright) | Mine 323 by 52, word 17 pt (capitals 11.5) | pt | resume_panel | P13 |
| Place on wide shapes | sideways, computer | Painted: the panel at the right of the rider, level with him, its edge about 1 L from his ring (computer 78 pt, sideways phone 52 pt) | Composed: at the far left of the field, low, 373 pt from the rider on the computer | pt | revive_prompt | A1 |
| Settings | upright, sideways, iPad, computer | Settings is one framed panel standing on the scene, the scene seen around it (upright: 6 pt at the sides, about 92 pt over, 76 under; sideways: about [cut] | No panel: an iron floor edge to edge with a header bar across the top | pt, px | settings | A1 |
| iPad | iPad | iPad: six square picture tiles, two by three (about 173 by 155 pt), content at the right | A rail of six word tabs, 200 by 52 pt | pt | settings | A6 |
| Save group | upright, sideways | Save group, phones: Save status, then four large buttons two by two (upright 160 by 74 pt, sideways 234 by 57); all in view | Four tapped rows, full width, 52 pt, words at the left; on the sideways phone the list scrolls and Delete and Credits are out of view | pt | settings | A8 |
| Save group | iPad, computer | Save group, iPad and computer: four wide buttons in a column, words centred (iPad about 460 by 62 pt), thin dividers between; on the iPad Credits is [cut] | Thin rows, words at the left | pt | settings | A9 |
| Computer | computer | Computer: all eleven Display rows in view, nothing scrolls (row step about 50 px) | Nine rows in view and a scroll bar (step 60 to 70 px) | px | settings | A20 |
| A1, A12, T3 | Size | frame slice about 29 pt; the panel's own size per shape is not in Part 1 (OPEN 1) | not given on the line | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A1, A12, T3 | Point | 20, 27 | 43 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A2, S1 | Size | word `display` by fit 46, 34, 64, 77 (steps 1.0, 0.87, 0.74 | 0.65). `SETTINGS` is 221.8 pt wide at 46 and 192.9 at 40 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A2, S1 | Point | 7, 8 | 20 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A6, A7, S13 | Built with | rail of `tab` buttons; rail and rows fill the panel; my 720 pt cap and 200 pt rail go | not given on the line | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A6, A7, S13 | Size | tab 60 / 26 on the iPad, 72 | 35 on the computer; how the rail fills the height is OPEN 4 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A6, A7, S13 | Point | 12 | 13 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A8, A9, T5, S8 | Size | 52 / 28, 52 / 28 (corrections 1), 68 / 30, 96 | 45; ladder 1.0, 0.85, 0.72, 0.61. Sideways two by two; iPad and computer a column. Upright: `Import save code` is 136.6 pt wide at the last step [cut] | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A8, A9, T5, S8 | Point | 13 to 17 | not given on the line | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A14, A15, S9 | Size | `small` 40 / 18, 40 / 18, 56 / 26, 80 | 36; my "48 high" for the banner's buttons falls (LR240 (4), drawn 40). Words: `label`. Gold `Take over` is OPEN 7 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A14, A15, S9 | Point | 13 | 19 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A17, S5 | Size | label `label` 20, 20, 26, 32; sides `max(S.pad | row_in(S))` | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A17, S5 | Point | 7 | 39 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A18, T4 | Size | not among forms (a) to (f): OPEN 5 | not given on the line | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A18, T4 | Point | 45 | not given on the line | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A19, S7, T11 | Size | `small` 14, 14, 18 | 26. T11 changes from R to B: every word is Vollkorn | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| A19, S7, T11 | Point | 6 | 7 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| T1, T2 | Built with | the seal with its sprigs lapping the top edge by 0.35 of its height; the crest one kit piece whose width follows the seal (about 235 pt at seal 57; a [cut] | corrections 3); the rule with a diamond | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| T1, T2 | Size | seal 57, 43, 80 | 97 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| T1, T2 | Point | 20 | 21 | pt (by the table's heading) | settings | table "Each B line: the part and the size it " |
| Legend | all | Legend about 15 pt, white serif | 14 pt, dim | pt | stable | S9 |
| A7, A8 | Size and point | Point 1: each shape as its own painting | not given on the line | pt (by the table's heading) | stable | table "After G2R-13 Part 1 (added 10:20 PM MT" |
| Sides, sideways phone | sideways | Painted content spans x 27 to 823 pt (MEASURED) | not given on the line | pt | store | A3 |
| Sides, sideways phone | sideways | painted panes are 64 pt wider in all than a real phone allows | not given on the line | pt | store | A3 |
| Stock, upright phone | upright | Painted: two whole rows of two cards under the preview (cards about 120 pt high, MEASURED), nothing cut | not given on the line | pt | store | A6 |
| Stock columns | sideways, iPad, computer | Painted: two columns of large cards on every shape (computer cards about 495 by 388 pt, iPad about 245 by 250 pt, sideways about 222 by 111 pt, [cut] | Composed: four columns on the computer, three on the iPad and sideways phone, small cards (computer 229 by 175 pt), up to sixteen in view | pt | store | A8 |
| Locked item selected (item_lord_locked, item_achievement_locked) | not said | painted pane's form: name centred and large, lock line centred in BUY's place with the padlock at the painted size (about 24 pt), no blank gap | not given on the line | pt | store | A13 |
| Upright | upright | painted ribbon stands a quarter down the screen (about 211 to 248 pt), in clear field about 80 pt under the slot rows | not given on the line | pt | teach_captions | 1 |
| `Choose a weapon or relic` | upright, iPad, computer | painted as a low strip as wide as the cards (about 344 pt upright, 1147 px computer, 724 pt iPad), tight between the build strip and the first card | Composed: a box as wide as its words (170 pt, 255 px, 172 pt) | pt, px | teach_captions | 12 |
| (G2R-10) | sideways | painted with row cards and the tools in a bottom row, both lessons as strips about 500 and 544 pt wide | not given on the line | pt | teach_captions | 14 |
| Upright | upright | painted as one strip as wide as the card block (about 310 pt), between the chest and Collect | Composed: a box 156 pt wide over Collect | pt | teach_captions | 21 |
| Computer | computer | painted about 28 px type in a plate about 486 by 87 px | Composed: 18 px type in a 233 by 50 px box (0.64 of the painted type) | px | teach_captions | 24 |
| Computer | upright | painted about 13 pt serif | composed 12 pt sans | pt | teach_captions | 24 |
| Upright | upright | painted at the foot too (about 750 to 795 pt of 852, two lines) | not given on the line | pt | teach_captions | 27 |
| Upright `first_ride`, `returning_main` | upright | painted button is about 330 wide, inset about 30 pt each side, its foot about 70 pt over the bottom edge | Mine is 361 wide, its foot 50 pt over the edge (box `[16, 746, 361, 56]`) | pt | title | T3 |
| Sideways, every moment | sideways | painted lettering top left, the button (or the card and MAIN MENU) under it in the left 40%, the rider filling the right 60%, gear top right | not given on the line | % | title | T4 |
| RIDE, upright | upright | painted plate 331 by 86 pt, capitals 36.6 pt (lead's measure) | Mine 361 by 56, word 19 pt (capitals 12.8) | pt | title | T10 |
| Forge painting | upright, computer | Painted: the forge fills the screen behind the panel and shows at its sides (16 pt each side on the upright phone, about 270 px each side on the [cut] | not given on the line | pt, px | upgrades | U-A3 |
| iPad, list | iPad | Painted: one column of rows 465 pt wide that scrolls (7 of 13 in view), beside a card pane 401 pt wide and as high as the frame (626 pt) | Composed: kinds two abreast in rows 300 pt wide, singles under, nothing scrolls, card 305 by 179 pt | pt | upgrades | U-A6 |
| Computer, right column and REFUND | computer | Painted: the card at the top right, the SINGLE PURCHASES bank under it with its note inside the bank, REFUND under the ten ranks (408 by 62 px) | not given on the line | px | upgrades | U-A7 |
| U-A1, U-T1, U-S8 | Size and point | plate 72, 52, 96 w, 128 w high; seal 30, 30, 40 w, 56 w; wallet plate 34, 34, 46 w, 64 w with its figure in `number` (18, 18, 24, 38); Back box 48, [cut] | 52 pt (point 24) | pt (by the table's heading) | upgrades | table "Each B line: the part and the size it " |
| U-A4, U-A5 | Size and point | panel frame slice about 29 pt (point 43); inset by G2R-7 | not given on the line | pt (by the table's heading) | upgrades | table "Each B line: the part and the size it " |
| U-A7, U-T8 | Size and point | REFUND `second` 96 | 45 (point 13; kind asked as UQ1) | pt (by the table's heading) | upgrades | table "Each B line: the part and the size it " |
| U-A8, U-A15, U-S4 | Size and point | `main` 56 / 32, 52 / 28, 80 / 38, 102 / 56 and `second` 52 / 28, 48 / 24, 68 / 30, 96 | 45; both plates at `main`'s height, equal widths, one step for the group (points 13, 14, 16); the word's room from rivet to rivet (point 15) | pt (by the table's heading) | upgrades | table "Each B line: the part and the size it " |
| U-A9, U-S7 | Size and point | name `name` 18, 18, 26, 42; price `number` 18, 18, 24, 38 (point 7); pips: point 31's 14, 14, 21, 26 at a pitch of 19, 19, 28, 36 is the only named [cut] | the longest upright row then holds by about 2 pt at 100% and misses at 125% (the painting's pips are about 8 pt; UQ2) | pt (by the table's heading) | upgrades | table "Each B line: the part and the size it " |
| U-S2, U-S3 | Size and point | as U-A9; the row's height is the kit's `plate.row` at the library's row height; the computer's pitch comes down toward the painted 69 px with the [cut] | not given on the line | pt (by the table's heading) | upgrades | table "Each B line: the part and the size it " |
| U-A10, U-A20 | Size and point | none; UQ3 asks one rule for the four shapes | not given on the line | pt (by the table's heading) | upgrades | table "Each B line: the part and the size it " |
| U-A12, U-S5, U-T4 | Size and point | name `head` 24, 24, 40, 55; description `body` 16, 16, 20, 28 in Vollkorn Medium, judged at 600 on parchment (point 6); the rank line is "a line of [cut] | is another thing and is not used here | pt (by the table's heading) | upgrades | table "Each B line: the part and the size it " |
| U-A13, U-T7 | Size and point | pill 47 px high with its word in `section` 39 (point 33); Now and Next in `label` 32 with their figures in `number` 38; BUY `main` 102 | 56 | pt (by the table's heading) | upgrades | table "Each B line: the part and the size it " |
| Near match | sideways | reference 216 by 307 pt | composed 260.5 by 301 | pt | world_map | 9 |
| Plaque, wide by high | computer | 398 by 59 | 288 by 73 | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Plaque, wide by high | iPad | 226 by 97 | 210.5 by 52 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Plaque, wide by high | upright | 255 by 29, 306 by 35 | 210.5 by 52 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Plaque, wide by high | sideways | 192 by 40 | 210.5 by 52 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Flag: cloth, and with its pole | computer | 69 by 83, 129 high | 73 box | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Flag: cloth, and with its pole | iPad | UNKNOWN | 52 box | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Flag: cloth, and with its pole | upright | 30 by 33, 66 high | 52 box | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Flag: cloth, and with its pole | sideways | 30 by 58, 70 high or more | 52 box | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Knight, wide by high | computer | about 103 by 116 (read on the sheet, plus or minus 10) | 89.5 by 61.5 | px (of 1920) (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Knight, wide by high | iPad | UNKNOWN | 64 by 44 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Knight, wide by high | upright | 69 by 53 | 64 by 44 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| Knight, wide by high | sideways | about 55 by 78 (sheet) | 64 by 44 | pt (by the table's heading) | world_map | table "Size and weight (capital heights in pt" |
| The road | not said | painted sand-coloured, about 14 pt wide, winding through each land | Composed: a pale line 3 pt wide drawn by code | pt | world_map | 33 |
| 1, 37 | Point | 27 (Part 2 gives the head); 1 | not given on the line | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 2, 26 | Built with | Site: plaque, count on its rim, then the land's ground; the flag on its pole at the landmark. Cloth 52 pt across on the phones and the iPad, 73 px on [cut] | the pole about twice that | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 2, 26 | Point | 1 (F) | not given on the line | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 3, 25 | Built with | Knight on the road beside the flag at the painted size (69 by 53 upright, about 55 by 78 sideways | about 103 by 116 computer; iPad UNKNOWN). In `OPEN.md` | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 3, 25 | Point | none in Part 1 | not given on the line | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 4, 10, 38 | Built with | Panel as high as its content: land name in `head` (24, 24, 40, 55), gold, centred; the library's rule under it; lock lines centred; count in [cut] | 102/56). No picture tile | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 4, 10, 38 | Point | 7, 13 | 18 | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 12, 24 | Built with | Lock lines cream, Bold, centred; role in `OPEN.md` (I would take `label` 20, 18, 26 | 32 for both lines) | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 12, 24 | Point | 6 | 7 | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 28, 29 | Point | 1 | 44 | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 32, 33, 34 | Built with | K: painter's layers. Until then stand-ins by code: cloud shapes that let the landmark read, a sand road about 14 pt wide | rays and curling cloud on the opened land | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |
| 32, 33, 34 | Point | 1 | not given on the line | pt (by the table's heading) | world_map | table "Each B line: the part and the size it " |

## 5. Floors (F)

Every line a writer lettered F, whole, in the writer's words (STATED by the file named). A long line is folded into `(continued)` lines. A tag such as `[B+F]` means the writer gave the line both letters.

### app_icon (1)

- `app_icon I6`: [F] Captions. The board's captions are about 6 px high on the 7064 px board (unreadable at any screen size). Composed: 18 px, the computer's text floor (`rules.json`, computer `text_min` 18).

### boss_bar (1)

- `boss_bar 13`: F. Upright name room: the longest name, `Dread Gold-Thief on a Sand Strider`, is 231 pt wide at 14 pt (`dk.measure.width`, style `item_name`); the painted panel is 220 pt wide, rim and all. The panel must be wider than painted, or the name takes two lines. No smaller size (R12's rule for names).

### boss_warning (1)

- `boss_warning 4b`: F. The longest name, `DREAD GOLD-THIEF ON A SAND STRIDER`, is 323 pt wide at 16 pt (`dk.measure.width`, style `heading`) and the upright design box is 361 pt: it takes two lines of 165 pt and the banner grows to 361 by 71 (STATED `layouts/boss_warning/warning_longest_name_upright_phone.json`). R12: the room grows, then the name wraps;
- `boss_warning 4b` (continued): never a smaller size.

### chest (3)

- `chest 8`: F. Collect's and Redraw's height on phones. Painted 43 and 39 pt upright, 37 and 35 pt sideways; the touch floor is 44 pt and LR240 gives 56 and 52. Composed 56 and 52 upright, 52 and 52 sideways. They stay; the painted proportion of word to plate (item 7) is what is rebuilt.
- `chest 34` [B+F]: B where the cards allow, else F. The banner on the sideways phone. Painted UI22: crest and a plate 62 pt high under the clock (39 to 129 pt of the 357). Painted UI23: plate in the HUD's row with a small crest (6 to 70 pt). Composed: plate alone in the HUD's row. F measure for the summary: page 357 pt high less the foot row 56 and gap leaves 293;
- `chest 34` [B+F] (continued): a 90 pt banner leaves 195 for cards that need a picture, a ribbon, the rank and up to four lines. To be tried at the ruling's sizes.
- `chest 41`: F, with a nearer answer to be ruled. Upright foot row with Redraw. Painted: Redraw, Collect and gold in one row (about 119 + 128 + 103 pt and two gaps: about 370 pt, from x 12 to 381, outside the page's 16 to 377). Composed: Redraw 192 x 52 in its own row over Collect 228 x 56 and gold 125 x 43 (my PROPOSAL 4).
- `chest 41` (continued): Measure: the library's least Redraw is 192 pt (G2R-5, `w.button_w`); 192 + 8 + 125 + 8 leaves 28 pt for Collect in 361. PROPOSAL: Redraw and Collect as a pair in one row (the pair of the other three shapes), the gold block above at the right, over the chest's dust.

### codex_achievements (3)

- `codex_achievements S3`: [F] Tabs on the upright phone, Armoury only. Painted (UI77-1): CODEX and the three tabs share the header row. Ours: tabs in their own row (as painted on UI78-3 and UI79-3).
- `codex_achievements S3` (continued): With the wallet (WL) the row has 390 - 32 margins - 48 Back - about 95 CODEX - about 105 wallet = about 110 pt for three tabs whose floor is 88 pt each (rules.json `tab.min_w`).
- `codex_achievements A1`: [F] Upright phone, rows in view. Painted: all nine rows in view, about 75 pt each (sheet: 864 px for nine rows at 1.282 px per pt), with the task lines near 10 pt. Ours scrolls (M73: nine tasks scroll in a fixed frame).
- `codex_achievements A1` (continued): At the floors a row needs a name line (18), two task lines at the 11 pt floor (2 x 14), bar and count (16) and 16 of padding: 78 pt; nine rows and eight 8 pt gaps are 766 pt against about 600 pt of body. Nine in view cannot be held; six or seven can.
- `codex_achievements A5`: [F] Sideways phone, nine in view. Painted task lines are about 8 pt (floor 11). With the tabs in the header row the body is about 300 pt: four rows of 64 pt per column, eight of nine in view at best.

### defeat (2)

- `defeat A2`: [F] Sideways phone width. Painted 512 by 358 (60%); composed 599. Painted buttons are 41 pt high (touch floor 48, `dk/shapes.py` line 51) and row words about 11 pt (floor 12, line 99). Three buttons and two columns at the floors need the wider panel; the scene keeps a strip of 121 pt.
- `defeat A16`: [F] Upright phone, painted UPGRADES 39 and MAIN MENU 30 pt high: under the touch floor of 48. Composed 54 each. The order and the weight stand; the heights do not.

### evolution (2)

- `evolution E2` [B+F]: Sideways, banner place. Reference: plate 69 to 131 pt from the top, under the clock, between the HUD's two blocks. Composed: 12 to 60 pt, over the clock row. B on moments 1 to 3 (same cure as E1). F on moment 4: with the plate ending at 131 pt and Continue 52 pt high above the 21 pt safe edge, 173 pt is left for the card;
- `evolution E2` [B+F] (continued): the card's words at the floors need about 207 pt (name 34, description 34, used 29, cue 37, gaps 24, frame 49). On moment 4 the plate stays high.
- `evolution E42`: Sideways. Reference: an upright card 187 by 211, words about 10 pt, Continue 184 by 30. Composed: a wide card 561 by 215, picture at the left, words at the right, Continue 561 by 52.
- `evolution E42` (continued): F: inside 187 pt (138 pt between the frame's bands) the words at the floors take about 215 pt (name 34, description 5 lines 85, used 3 lines 44, cue 52) and the stage is 245 pt; the painted button is under the 48 pt touch floor.

### evolve_fuse_choice (4)

- `evolve_fuse_choice C4`: Sideways, one change. Reference: an upright card 266 by 228, picture on top (about 250 by 90), pill, name between two rules, lines centred, words about 10.5 pt. Composed: a wide card 520 by 195, picture 128 at the left, words at the right.
- `evolve_fuse_choice C4` (continued): F: inside 266 pt (242 between the bands) the words at the floors take 158 pt (pill 20, name 22, uses 14.5, description 34, cue 37, gaps 30); of the card's 204 pt inside, 46 pt is left for a picture painted 90 pt high, and less at larger sizes. The wide card carries the upright phone's painted design (`UI84-3_m1`: picture left, words right).
- `evolve_fuse_choice C5` [F+B]: Sideways, two changes: the cards. Reference: two upright cards 246 by 232, picture on top about 60 pt high, words centred, about 9 to 10 pt. Composed: two wide cards 363 by 224, picture 48 pt at the left, words at the right.
- `evolve_fuse_choice C5` [F+B] (continued): F for picture on top: the six lines at the floors (pill 20, name 22, uses 29, description 34, cue 25, closing line 34, gaps and rule 36) fill the 200 pt inside the card. B for the 48 pt picture: -> a picture column about 88 pt wide holding the picture over the mount cut-outs, as painted on the upright phone;
- `evolve_fuse_choice C5` [F+B] (continued): if the description then breaks to a third line and misses, it stays F and I show the measure.
- `evolve_fuse_choice C6` [F+B]: Sideways, two changes: Not now. Reference: centred, 308 by 52 (painted 34 high), word about 36 pt, helper under. Composed: 128 by 52 at the left of the helper, on one line. F for the helper beside: the cards need 224 pt; 393 less 21 safe, 60 banner, two gaps of 16 and 224 leaves 56 pt, which holds the 52 pt button and no line under it.
- `evolve_fuse_choice C6` [F+B] (continued): B for the plate's width and its place: -> Not now about 300 wide and centred, the helper on the same line only if it still fits, else over it between cards and button.
- `evolve_fuse_choice C21` [F+B]: Helper line. Reference: white, about 11.5 pt. Composed: `small_dim` 12. F for the size (12 pt floor); B for the tone: -> the plain `small` tone at 12.

### hud (2)

- `hud A5`: Shape: upright. Reference: gold over kills beside the Pause box, on the level row and the next. Composed: gold over kills right of the slot rows, under the Pause box. Letter: F: the level row with its longest values (Level 199 +9, 9,999 / 9,999, 15:00, 9,999,999) would end at x 418 (plate to 146, then 4 + 101 + 6 + 55 + 6 + 100); the row ends at x 321.
- `hud A5` (continued): Kills under gold, right aligned, is LR35.
- `hud A6`: Shape: upright. Reference: boss name and bar right of the slots; the HUD's lowest edge is the Phase tag at y 140 (195 inside the box). Composed: name, bar and under-row across the width under the slots; lowest edge y 250. Letter: F: the longest name is 230.9 pt and needs 251 with its plate; the room right of the slots is 199 (x 178 to 377).
- `hud A6` (continued): LR11 asks for the painted place; my PROPOSAL of 2:18 PM is not ruled yet.

### import_save (2)

- `import_save 2` [B+F]: B, or F after the ruling. Preview on the sideways phone: painted four rows stacked, one line each, about 31 pt high, the whole prompt 330 pt of 393. Composed: two columns of two plates (my PROPOSAL of the first report, so the preview stands without scroll at 100% on rows of 40 pt, 60 for a row of two lines).
- `import_save 2` [B+F] (continued): Rebuild to four stacked rows if the sizes of G2R-13 leave them in 393 pt; if not, F with the measure.
- `import_save 17`: F, part. Button height on the sideways phone: painted about 39 pt; composed 52. The touch rectangle is 48 by 48 pt whatever the plate (`rules.json` `touch_min`), so the rectangle stands; the plate itself may go to the G2R-13 size. iPad: painted 66, composed 52 (IMPORT 56): B. Computer: painted 78, composed 73 (IMPORT 78): close.
- `import_save 17` (continued): Upright: painted 50, composed 52 (IMPORT 56), match.

### land_view (4)

- `land_view 4`: F. Top of the upright phone: the painted plate begins about 33 pt from the top and its crest about 17 pt; the design box begins at 60 pt (`S.page.y`, LR-K4). The composed bar fills the top and its row stands under 60 pt.
- `land_view 5`: F. Sideways phone: the painted Back plate begins about 8 pt from the left edge and the panel ends about 6 pt from the right edge; the design box runs from 59 to 793 pt across. The composed panel ends at 793.
- `land_view 6`: F. Back on the upright phone: painted about 94 by 34 pt; the touch floor is 44 pt. Composed 44 pt high.
- `land_view 7`: F. Seals on the upright phone: painted about 47 pt across (locked) and 51 pt (current); the floor is 52 pt, 8 pt apart (LR312, `SCREENS-menus.md:480`). Composed 52 pt; the route is spread a little wider for it.

### level_up (3)

- `level_up F1`: [F] Upright, painted arrangement at the floors. Now: plate 77, strip 24, three cards 146, tools with helper lines 178, gaps: 758 of 758, with about 24 pt of spare in the cards.
- `level_up F1` (continued): The painted design adds a panel rim (about 24), a two-row strip (plus 28 at 24 pt slots, plus 68 at the painted 43) and gives back about 7 at the title (smaller word, crest over the rim). That is 21 to 61 pt more than the spare. It fits only if the card rows are lower: the painted row is about 111 pt, mine 146.
- `level_up F1` (continued): Mine is higher because stat lines are 14 pt (painted about 13) and the kit frame takes 28 pt (T8). With a thin frame the row comes to about 129 and the design fits with slots near 32 pt. So: the painted upright fits at 100% only with the thin card frame; with the kit frame the strip stays one row (F).
- `level_up F2`: [F] Upright foot lines: painted on one line, two foot lines side by side at about 10 pt. The floor is 11 pt (capitals 7.5, LR241). At `fine` 12 each line wraps to two; kept as two lines.
- `level_up F3`: [F] Sideways, three wide rows with the tools in a row under (the painting). Room 734 by 357 pt. Painted rows are 58.6, 57.7 and 50.7 pt high with stat lines at a 12.3 pt pitch (about 9.3 pt type; the floor's line is 14.5), tools 46 pt high (floor 52), and the painting spans y 23 to 383 (the design box ends at 369).
- `level_up F3` (continued): - At the floors, painted columns, standard hand: cards 92.5, 92.5, 76.5; with band, tools and helper lines 417 pt: 60 short. Without helper lines (R17 broken): 27 short. With the painted banner and two-row strip: 128.5 short. - Stat lines two by two: cards 90, 76, 76.5; with helper lines 41 short; without, 8 short.
- `level_up F3` (continued): Found-loan and short hands: 27 short with helper lines, fit by 6 without. Two by two saves only 16 to 19 pt, because the picture (48) and the kit frame (28) set the row's least height (76). The widest pair needs 278.8 pt (`Couched hits now Smite` 135.4, `Couched damage +13%` 132.6).
- `level_up F3` (continued): - Which words lose: the four helper lines (33 pt), or the fourth stat line. - Helper lines beside the tools (as UI58-4 m3, m5 take 2 and UI66-3 paint them): a cell is 177.5 pt and a tool needs 164 to 173 pt with its longest words and the widest cap (G2R-10, N17). That leaves 4.5 to 13.5 pt for a helper line: no.
- `level_up F3` (continued): The painting's tools are about 125 pt wide with no cap's room.

### loadout (4)

- `loadout 4` [R+F]: R, and F for both open at once. Mounts: one panel, open, nine tiles five over four. Composed: a closed row; a tap opens it and closes the weapons. STATED: M45 (LR422) and `SCREENS-menus.md:500` ("Preview above one picker at a time").
- `loadout 4` [R+F] (continued): My sum from today's named sizes, not a build, on the 758 pt page: header 56, preview 160, rider 61, mounts 150, starters two by two 240, found 60, strip 52, RIDE OUT 56 and eight 8 pt gaps is 899 pt.
- `loadout 7` [F+B]: F for four in a row, B for the tile. Starters: four tall tiles in one row. Composed: row cards in one column that scroll, 2.4 of 4 seen. MEASURED: four across the 345 pt room is an 80 pt cell, 56 pt inside the 12 pt card inset; `Greatsword` is 99 pt at 16 pt and 79 pt at 14 pt. Two by two tall tiles fit (144 pt for words).
- `loadout 13` [R+F+B]: R for the scroll, F for all at once, B for the panels. Painted: rider, mounts (nine in a row), starters (four in a row) and found weapons all seen, RIDE OUT at the bottom right. Composed: one picker open, the other a closed row; RIDE OUT at the foot of the left pane. STATED: `SCREENS-menus.md:500`, "Short right-hand picker and left preview;
- `loadout 13` [R+F+B] (continued): Ride Out or Equip outside its scroll". My sum from today's named sizes, not a build: nine tiles across the 417 pt pane are 39 pt each (touch floor 48); the right column needs rider 61, mounts five over four 104, starters two by two 152 and three gaps: 341 pt, and it has about 289.
- `loadout 24`: F in part. Names on tiles: painted about 13 pt bold serif, white. Composed 16 pt gold. STATED floors: `text_min` 11, `display_face_min` 12 (`rules.json`). The size per role is G2R-13's.

### main_menu (2)

- `main_menu M1`: [F] Upright: the painted wallet and gear stand at about y 17 pt; mine at y 60. The upright phone's design box starts at y 60 (MEASURED: `design_box [16, 60, 377, 818]`), the safe area. The lettering and the rider follow 45 pt lower.
- `main_menu M4`: [F] Sideways `saved`: the painted stack (lettering about 66 pt, card about 160, LEVEL SELECT about 42, UPGRADES about 39, doors about 43) fills all 393 pt with buttons under the floors.
- `main_menu M4` (continued): At the floors (52, 52, doors 48 to the touch) a card with the strip takes 150 + 52 + 52 + 48 + three gaps of 8 = 326 of the 369 pt design box, which leaves 43 pt where the painted lettering needs about 66. So on this one view the lettering cannot stand over the stack; it stays at the right, over the rider.

### outfitter (1)

- `outfitter 12` [F+B]: F for the size, B for the place. Tabs: one row over the looks, in the right column only, each about 101 by 28 pt. Composed: one row across the whole page, 48 pt high. STATED `SCREENS-menus.md:486`: "each tab control meeting the touch floor". The right-column place is B;
- `outfitter 12` [F+B] (continued): it costs width: five tabs in today's 456 pt column are 85 pt each, under the tab's least width of 88 pt (`rules.json`), so the left pane would narrow from 269 to about 246 pt; `CARD FRAMES` and `HORSE CLOTH` take two lines either way (as composed does now).

### pause (3)

- `pause 6`: F. Build rows, sideways phone. Reference rows are about 47 pt high with the partner line at about 9 pt; `text_min` is 11 pt and the `fine` role is larger. Composed rows 79.5 and 86.5 pt, three in view (356 pt in a 259 pt window; R30 lets it scroll).
- `pause 9`: F. Actions, sideways phone. Reference: four stacked with icons, each about 35 pt high; `touch_min` is 48 pt and the button heights are 52 pt. Four at 52 with three gaps of 8 are 232 pt; with the numbers plate (52), the title and the panel's inset that is over the 357 pt design box. Composed: RESUME, SETTINGS, then RESTART beside LEAVE, all with icons.
- `pause 10`: F. Panel, sideways phone. Reference panel is smaller than the screen (about 535 by 325 pt) with the HUD seen around it. Composed takes the design box whole (734 by 357 pt): the rows and buttons of lines 6 and 9 do not stand in less.

### resume_panel (2)

- `resume_panel P11`: [F] Names under the tiles: painted in a narrow serif with capitals about 7 pt, so six fit a row. The text floor is capitals 7.5 pt (`rules.json` `cap_min`, LR125). Mine 12 pt (capitals 8.6); the three-a-row rule (P3) gives each name 106 pt, so no name is cut.
- `resume_panel P14`: [F] Boss note text: painted on one line with capitals about 6 pt on the upright phone, under the 7.5 pt floor (`cap_min`, LR125). Mine 14 pt (capitals 10.0) on two lines, 274.6 wide; at 14 pt the sentence does not fit one line of 323 pt.

### save_notices (2)

- `save_notices 9`: F, part. Banner button height: painted about 35 pt on both phones; composed plate 40 pt (`rules.json` sizes, `small`) inside a touch rectangle of 48 pt (`touch_min`, MEASURED 100 by 48 and 112 by 48). The 48 pt rectangle stands; the plate may go to the G2R-13 size.
- `save_notices 10`: F, part. Banner height on the sideways phone: painted 46 pt; composed 61 (the 48 pt touch rectangle and the plate's room each side, `w.row_in`). Upright: painted 101, composed 85: B, taller with item 2.

### settings (1)

- `settings S3`: What: `Danger Marks` on a tab. Reference: one line (the painter squeezed the letters). Composed: two lines. Letter: F (at 21 pt the words are wider than a 115 pt tab; to be measured).

### stable (3)

- `stable A9` [C+F]: Shape: sideways. Reference: Three columns in view at once: stall with cloth strip; 3 by 3 tiles, no-stats line, lock plate; preview with six rows. No tabs. Composed: Stall, and one list at a time under two tabs (my proposal 1). Letter: C. Reason, or how I rebuild and what I need: STATED line 502: `Stall beside one active list at a time`.
- `stable A9` [C+F] (continued): F as well: the painted rows are about 41 pt high; six at the 48 pt touch floor are 288 pt, with the heading about 328, and the body is 301 pt. PROPOSAL: three columns as painted, tiles 3 by 3 always in view, the six rows scrolling inside the preview's frame (LR304, about 4 in view), no tabs.
- `stable A9` [C+F] (continued): It needs line 502's `one active list at a time` ruled away.
- `stable A10` [C+F]: Shape: upright. Reference: Under the stall and the cloth strip: tiles 3 by 3, the no-stats line, the preview with six rows and its legend, all in view. Composed: Tiles in a strip that scrolls sideways; cloth row, heading and rows in a frame that scrolls (my proposal 2). Letter: C.
- `stable A10` [C+F] (continued): Reason, or how I rebuild and what I need: STATED line 502: `Stack stall, mount strip and mutation details`; the rows scroll inside a fixed frame (LR304). F as well: the painted rows are about 17 pt high and the legend about 9 pt; the floors are 48 pt touch and 11 pt type. PROPOSAL: the 3 by 3 grid as painted (all nine in view, no sideways scroll;
- `stable A10` [C+F] (continued): by my sum about 232 pt high, to be proved in the build), then the no-stats line, then the preview frame with about 3 rows in view. It needs `mount strip` read as the grid.
- `stable S4`: Shape: all. Reference: Row height about 33 pt iPad, 41 sideways, 17 upright; about 83 px computer. Composed: 52 pt and up on touch shapes; 73 px computer. Letter: F. Reason, or how I rebuild and what I need: STATED LR317: a tapped row is at least 52 pt high, touch space 48. The computer is B: painted rows are higher than mine.

### store (4)

- `store A2`: [F] Header and foot, upright phone. Painted header plate stands at y 17 to 94 pt and the bottom pane ends at y 828 pt (MEASURED, sheet at 1.282 px per pt). The safe box is y 60 to 818 (STATED LR302, plan line 541). Composed: header from y 60, BUY ends at 802. The painting has 53 pt more height than the floor allows;
- `store A2` (continued): the design is kept, the room is found in A6 and A7.
- `store A3`: [F] Sides, sideways phone. Painted content spans x 27 to 823 pt (MEASURED); the safe box is x 59 to 793 (STATED LR302, M52). Composed stands inside. The painted panes are 64 pt wider in all than a real phone allows.
- `store A2`: Letter: F. Part and size: Stays F. How the 34 pt the header takes is found: OPEN 1 and 2. Point: 23, G2R-11.
- `store A3`: Letter: F. Part and size: Stays F: panes scaled to the safe box, x 59 to 793. Point: 1.

### title (1)

- `title T1`: [F] Upright, every moment: the gear stands at about y 12 pt in the painting; mine at y 60. The upright phone's design box starts at y 60 (MEASURED: `design_box [16, 60, 377, 818]`), the safe area under the clock and camera. Everything at the top is about 45 pt lower for the same cause.

### victory (2)

- `victory A12`: [F] Sideways phone, painted sizes (UI27-4 and UI66-3 m4). Buttons 32 to 37 pt high (touch floor 48, `dk/shapes.py` line 51); row words 10 to 11 pt (floor 12, line 99). Composed holds the floors, so the panel is wider than painted (728 against 547 pt) and lies over the Pause box.
- `victory A13`: [F] Sideways phone, Round 5 UI27-4 shows the rider through a gap between the two blocks. At floor sizes the blocks need that width. Not carried.

### world_map (2)

- `world_map 18`: F. Phones, UI81-3 and UI81-4 (`fog_lifting`, `fully_open`): all eight lands stand in one view, with plaques about 20 to 22 pt high. Floor: a tapped plaque is 52 pt high and a tapped flag 52 pt across with 8 pt gaps (`SCREENS-menus.md:479`, LR312). Eight sites of 52 + 8 + 52 need 896 pt before any gap between lands; the upright phone has 852.
- `world_map 18` (continued): So the map scrolls and pans there, as UI70-3 and UI70-4 do and as line 497 says.
- `world_map 19`: F. Plaque height: reference 59 px on the computer (floor 73), 40 pt on the sideways phone and 29 or 35 pt on the upright phone (floor 52). The plaques stay at the floor; the painted proportion (long and low) cannot be held. The iPad's 97 pt holds.

Screens whose file has no line lettered F (MEASURED by my reading of the letters):

- abandon_confirm, banish_confirm, buy_confirm, campaign_ending, controller_lost, credits, delete_save, end_run_confirm, found_banner, fusion, kit_swatch, land_rules, leave_prompt, mount_won, post_revive, refund_confirm, remap_keys, restart_confirm, revive_prompt, teach_captions, upgrades

## 6. Rulings named (R)

Every line a writer lettered R, whole: the ruling named and what the painting shows instead, in the writer's words (STATED by the file named).
Under a line, `doubt or ask, quoted` repeats the sentences of that line in which the writer doubts the ruling, asks to change it, or says what happens if G2R-13 changes it. I picked those sentences by a word search (MEASURED: doubt, if the lead, unless, ask, G2R-13, turns B, R today, PROPOSAL, should, a question mark, until, open, and like words);
a sentence picked this way may be only a mention. Where no such line follows, I found none of those words.

### abandon_confirm (2)

- `abandon_confirm A1`: [R] Buttons: painted CANCEL over CONFIRM, each the prompt's width. Mine side by side, 157.5 pt each: RULINGS-5 L5 (side by side when the words fit, else stacked). At the painted word sizes the two words may no longer fit side by side in 323 pt; then L5 itself stacks them and this line falls away.
- `abandon_confirm A1` (continued): In a stack RULINGS-5 L6 puts CONFIRM on top and CANCEL at the foot; the painting has CANCEL on top. L6 stands (R).
- `abandon_confirm A8`: [R] CONFIRM's face: painted bright destructive red with a white word. Mine the `button.warn` plate: M15 (LR392). The bright red is kept for `DELETE SAVE` alone (LR301, `SCREENS-menus.md:476`).

### app_icon (1)

- `app_icon I4`: [R] Safe-zone rings on the cuts (Google Play 30%, maskable radius 40%, Android 66 of 108). The board: none. They are the plan's own numbers (`SCREENS-menus.md` lines 408 to 421); drawing them was my PROPOSAL, kept because it is the only way a reader sees that the helmet clears each cut.
- `app_icon I4` doubt or ask, quoted: "They are the plan's own numbers (`SCREENS-menus.md` lines 408 to 421); drawing them was my PROPOSAL, kept because it is the only way a reader sees that the helmet clears each cut."

### banish_confirm (2)

- `banish_confirm A3`: [R] Button order: painted Banish left, Cancel right. Composed Cancel left and in focus, Banish right (R21, LR354).
- `banish_confirm T2`: [R] Banish button face: painted gold (the main action). Composed: `button.warn` red, my PROPOSAL 13, read from R21's reason (it spends a charge and removes an item for the run; it matches End the run and Restart). If the lead wants the painted gold, it is one word in my module.
- `banish_confirm T2` doubt or ask, quoted: "Composed: `button.warn` red, my PROPOSAL 13, read from R21's reason (it spends a charge and removes an item for the run; it matches End the run and Restart). If the lead wants the painted gold, it is one word in my module."

### boss_bar (1)

- `boss_bar 1`: R. Upright: the painted block stands right of the slots under the Gold and Kill boxes (x 158 to 385, y 80 to 142). Composed: under the slots, across the width (x 24 to 369, y 168 to 250). RULINGS-6 R1 (LR334) and LR-U5 put Pause, Gold and Kills down the right edge and the clock right of the slots, so that room is taken;
- `boss_bar 1` (continued): my bar stands in the HUD's `boss` room. It turns to B if the HUD's upright top row is rebuilt to its reference.

### boss_warning (5)

- `boss_warning 1`: R. The two lines: painted, the name above and the kind word under it. Composed: the kind word above the name. RULINGS-6 R12 (LR345): `the kind word on its own row above the name`. The ruling was made without this picture beside it: the lead may wish to see it again.
- `boss_warning 2`: R. Upright: the painted banner stands right of the slots under the Gold box (x 170 to 379, y 77 to 130). Composed: centred under the slots (x 71 to 321, y 168 to 220), in the HUD's `warning` room. R1 (LR334) and LR-U5 fill the room right of the slots with the clock, Gold and Kills.
- `boss_warning 2` (continued): It turns to B if the HUD's upright top row is rebuilt to its reference.
- `boss_warning 4`: R. Upright width, 250 against the painted 209: the swallow-tail ends of `banner.danger` take about 38 pt each (0.73 of the plate's height, read from the piece); the painted plate's cut corners take about 15. It follows difference 9.
- `boss_warning 9`: R. The plate: painted, a framed plate with cut corners, a thick gold rim, rivets at the ends and corners, a dark crimson patterned face. Composed: `banner.danger`, a flat red swallow-tail ribbon with a thin gold line. R12 names `banner.danger`. In the kit `button.danger` and `header.plate` have the painted shape (cut corners, rivets);
- `boss_warning 9` (continued): a red one with a gold rim is a kit gap (K).
- `boss_warning 12`: R. Level, health, gold and kills: painted `Level 21`, `79 / 100`, `624`, `2,504`. Composed: a dash each. R9 (LR342, LR102).

### buy_confirm (5)

- `buy_confirm A4`: [R] Place on the screen. Painted: upper middle on the iPad and computer. Composed: centred. STATED M58: one layout; the library centres every prompt. Not rebuilt unless G2R-13 moves prompts.
- `buy_confirm A4` doubt or ask, quoted: "Not rebuilt unless G2R-13 moves prompts."
- `buy_confirm A8`: [R] The parent behind the prompt. Painted Loadout proofs (UI73-3, UI38) show the parent sharp and barely dimmed; UI80 shows it dimmed. Composed: black at 60% with a 3 pt blur (STATED KIT-RULINGS line 32, LR235).
- `buy_confirm A9`: [R] Focus. Painted: BUY glows on every prompt. Composed: CANCEL holds the focus ring for a weapon or look, BUY for an upgrade (STATED M56).
- `buy_confirm A4`: Letter: R. Part and size: Stays R (M58, the library centres a prompt) unless Part 2 moves it: OPEN 8. Point: none.
- `buy_confirm A4` doubt or ask, quoted: "R | Stays R (M58, the library centres a prompt) unless Part 2 moves it: OPEN 8. | none"
- `buy_confirm A9`: Letter: R. Part and size: Stays R (M56). Point: none.

### campaign_ending (2)

- `campaign_ending E1`: [R] Back arrow. Painted: a gold arrow on an iron plate at the top left on all four shapes (60 by 45, 66 by 45, 80 by 64 pt; 142 by 87 px). Composed: none. Ruled by the lead at 9:31 PM MT, Mon Nov 30, 2026: "the Ending draws no arrow, as Mount won (M74, LR451)";
- `campaign_ending E1` (continued): Escape, controller `B` and the device's Back go back to Victory with the ending still pending. To stand as a numbered point of G2R-13; PROPOSAL of Project Planner until then.
- `campaign_ending E1` doubt or ask, quoted: "To stand as a numbered point of G2R-13; PROPOSAL of Project Planner until then."
- `campaign_ending E4`: [R] Computer legend (`Enter` CONTINUE, `Esc` BACK) at the foot left. Painted: none. M25 (LR402): key caps show when a keyboard is the device last used.

### chest (5)

- `chest 3`: R (plan `SCREENS-run.md` line 1278, LR144: "at the bottom left inside the safe box"). Skip on the three peaks. Painted (UI23): beside the chest, nearer the middle, level with the chest. Composed: lower left corner, as painted on UI22. The two painted sets disagree; the plan names the corner.
- `chest 3` doubt or ask, quoted: "The two painted sets disagree; the plan names the corner."
- `chest 12` [R+B]: R for the plate, B for the word. Skip. Painted about 98 x 39 pt (UI22 upright), 82 x 27 (UI23 upright); composed 132 x 52 (plan line 1278: "52 pt high ... about 125 x 52 pt, LR303"; G2R-5 for the width). Word painted about 20 pt, composed 17; computer about 40 px against 24.
- `chest 22`: R (R25, LR359: Skip "holds focus"; my PROPOSAL 7, ring by device). The ring on Skip on the computer's reveal and peaks. Painted: none.
- `chest 22` doubt or ask, quoted: "R (R25, LR359: Skip "holds focus"; my PROPOSAL 7, ring by device)."
- `chest 44`: R (R22, LR355). The reason line under a dimmed Redraw (`Used this run`). Painted: none.
- `chest 45`: R (R23, LR356). `War chest: +300` under the number; the overflow line in the place of the rank line. Painted: none.

### codex_achievements (2)

- `codex_achievements S4`: [R] Wallet pill at the header's right end. Not painted; ours has it. WL (RULINGS-6 Part 3 head).
- `codex_achievements A14`: [R] `- of 18`, `- of 6`, `- of 1`, `- of 250,000`, `- of 176`. Painted `0 of 18` and so on. FX and M72: a dash where no checked save holds the value.

### codex_bestiary (4)

- `codex_bestiary G2`: [R] iPad and computer. Painted: the grid alone across the whole width, five by three. Ours: the grid (four columns on iPad, five on the computer) beside the entry. M69: an entry stands beside the grid on iPad and computer.
- `codex_bestiary G6`: [R] Chosen cell at rest, upright and sideways phone. Painted: the second cell ringed. Ours: none; on a phone an entry is a full view (M69), so no cell is chosen in the grid.
- `codex_bestiary E4`: [R] iPad and computer. Painted: the entry as a full two-panel view. Ours: the entry beside the grid (M69).
- `codex_bestiary L3`: [R] `- of 176 met` on this view. FX: the save names no count for this moment.

### controller_lost (2)

- `controller_lost 4`: R. Local dim. Composed: a dark halo round the panel (LR153; R37: `over live play the dim stays local`). Reference: none.
- `controller_lost 5`: R. Focus. Composed: RESUME wears the focus ring, since the controller was the device last used (the library's `S.shows_focus`: a ring is drawn when the device last used is not touch; that it applies here is my reading and my proposal). Reference: none.
- `controller_lost 5` doubt or ask, quoted: "Composed: RESUME wears the focus ring, since the controller was the device last used (the library's `S.shows_focus`: a ring is drawn when the device last used is not touch; that it applies here is my reading and my proposal)."

### credits (2)

- `credits C5`: [R] The painted BACK word button is gone; Back is the arrow box. M78 (LR455): "Back is the arrow box." The foot plate so holds WORLD MAP alone.
- `credits C6`: [R] Back arrow on the iPad and the sideways phone. Painted: none on those two (a BACK button instead). Composed: the arrow box. M78, as C5.

### delete_save (3)

- `delete_save 4`: R. Buttons of step 2: painted CANCEL and DELETE SAVE are near equal; composed CANCEL is the narrower on the upright phone (G2R-5 (4a): each button the width its content needs before words lose their icons). With item 1 done the wide shapes can hold equal halves: B there.
- `delete_save 16`: R. DELETE SAVE: painted orange with dark ink (orange-red on the iPad); composed red #CC2C16 with bone ink (LR-U4, `rows.md` line 4; M30).
- `delete_save 17`: R. Step 1 CONTINUE: painted as an iron button like CANCEL; composed `button.warn`, dull red (M30, LR407).

### end_run_confirm (2)

- `end_run_confirm 1`: R. Button order. Reference: End the run at the left, Cancel at the right. Composed: Cancel left, End the run right (RULINGS-5 L6; the library's `prompt`).
- `end_run_confirm 5`: R. Under the prompt. Reference: Pause in full. Composed: the confirm takes the Leave prompt's place over the dimmed Pause (R33); same picture, since Leave is gone in both.

### evolution (4)

- `evolution E4`: New weapon's name under the banner on upright moment 1. Reference `UI59-3_m1_c`: none. Composed: shown. R (LR144: `Every UI24 moment names Sunderlance`).
- `evolution E15`: Skip's plate. Reference: gold rim, dark face, no rivets. Composed: `button.iron` with rivets, 132 wide. R (G2R-5; G2R-9 point 3).
- `evolution E17`: A second Skip. Reference: a plain word or a pill at the top right or bottom right beside the plated Skip on 7 of 16 pictures (upright moments 2, 3; sideways 1, 2, 3; iPad 3; computer 2); on upright moment 1 the only Skip is a plain word at the top right. Composed: one plated Skip, bottom left. R (LR144: one Skip cue, bottom left).
- `evolution E18`: Dim. Reference: field and HUD sharp, lightly darkened. Composed: black 60% and a blur. R (LR-K2 (4), `w.dim`).

### evolve_fuse_choice (2)

- `evolve_fuse_choice C29`: Not now's plate. Reference: thin gold rim, no rivets. Composed: `button.iron` with rivets. R (G2R-5).
- `evolve_fuse_choice C32`: Dim. Reference: field and HUD sharp. Composed: black 60% and a blur. R (LR-K2 (4)).

### fusion (3)

- `fusion U4`: The new weapon's name under the banner. Reference: none. Composed: `Comet Flail` in a pill. R (LR144 names the new weapon on every Evolution moment; read across to Fusion, which shares the code: PROPOSAL of that reading).
- `fusion U4` doubt or ask, quoted: "R (LR144 names the new weapon on every Evolution moment; read across to Fusion, which shares the code: PROPOSAL of that reading)."
- `fusion U15`: Skip. Reference: a plain slanted word at the top right. Composed: the plated Skip, bottom left. R (LR144; R25).
- `fusion U16`: Dim. R (LR-K2 (4)).

### hud (10)

- `hud A1`: Shape: touch shapes. Reference: HUD runs to the screen's edge (upright from y 5; sideways x 27 to 825). Composed: inside the design box (upright from y 60; sideways x 59 to 793; iPad from y 32). Letter: R: LR-U5 (1) and (3).
- `hud A2`: Shape: touch shapes. Reference: experience bar across the full width, Pause box under it. Composed: Pause box in the box's top right corner, the bar ends 8 pt before it. Letter: R: LR-U5 (4) on the upright phone, `S.pause_box` on the other two. The computer matches the reference.
- `hud A8`: Shape: upright. Reference: Guarded and Phase side by side at the bar's right end. Composed: Guarded at the bar's left end, Phase at its right end. Letter: R: `SCREENS-run.md` line 942 and LR140.
- `hud A13`: Shape: wide shapes. Reference: name plate holds the name only (a Giant has no phases). Composed: the lord's plate holds name and `Phase 1 of 3`. Letter: R: LR140 (phase words in the plate on the wide shapes).
- `hud S1`: Shape: upright. Difference (reference, then composed): Pause box 55, 48. Letter: R: LR-U5 (4), x 329 to 377.
- `hud T10`: Shape: phones. Difference (reference, then composed): the word READY on a tag, letters about 5 pt; a gold frame and a corner star, no word. Letter: R: LR142.
- `hud S8`: Was: B. Now: R. Why: Sideways Pause box 48: LR-U5 with LR-K4 (x 745 to 793, y 12 to 60). I named only `S.pause_box` before.
- `hud S21`: Was: B. Now: R. Why: The level word stays bold: point 6, every word Vollkorn Bold.
- `hud S3` [B+R]: Was: B. Now: B and R. Why: The tags' height is rebuilt (20, not 28). Their bold weight stands: point 6.
- `hud S5` [B+R]: Was: B. Now: B and R. Why: Sideways clock: built in the phones' one size, not the painted 31: point 9.

### import_save (3)

- `import_save 6`: R. Upright buttons: painted equal halves; composed CANCEL narrower, the same in both steps (G2R-5 (4a); my logged PROPOSAL).
- `import_save 6` doubt or ask, quoted: "Upright buttons: painted equal halves; composed CANCEL narrower, the same in both steps (G2R-5 (4a); my logged PROPOSAL)."
- `import_save 9`: R. The box: painted one line, about 51 pt high; composed four lines, 93 pt (M27, LR404: `holds a long code on up to four lines and scrolls inside itself`).
- `import_save 26`: R. The box in error: composed draws the red line and glow of the kit's error state (`styles.json`, states made by code, LR-K2 (2)); painted shows no error look on the box.

### kit_swatch (1)

- `kit_swatch S15`: [R] Focus and disabled looks. Painted: a glowing gold rim (focused), a grey plate (disabled). Composed: the code's focus ring and dimming. KIT-RULINGS LR-K2 (lines 30 to 31): the states are made by code, not painted.

### land_rules (1)

- `land_rules 14` [B+R]: B or R, asked. A crest on the top edge: on the Round 5 tiles of computer lands 3, 6, 8 and iPad land 7 only; laurel sprigs or a jewel inside the ends on iPad lands 4, 7 and computer land 7. No Round 6 painting has either. Composed: none. See "Asked".

### land_view (3)

- `land_view 1`: R. Header: painted, a plate that floats inside the screen's edge with a crest, the land's name centred in gold capitals, a small diamond rule under it. Composed: a flush bar, name at the left in mixed case, no crest (LR332 (6) L4). The lead has said G2R-13 changes this: then B, by the library's header.
- `land_view 1` doubt or ask, quoted: "The lead has said G2R-13 changes this: then B, by the library's header."
- `land_view 2`: R. Wallet pill at the right end of the header: composed has it, the painting has none (rule WL). It stays. Need: the new header must hold Back, the centred name and the pill. UNKNOWN whether the longest land name fits between them on the upright phone at the painted size: to be measured when the sizes are ruled.
- `land_view 3`: R. Lock line `Win the level before`: painted under the title; composed in START's place (M40, LR417; plan `SCREENS-menus.md:480`, LR243). The padlock beside the title is in both.

### leave_prompt (1)

- `leave_prompt 4`: R. Save failed: the banner stands at the top of the design box outside the prompt (R32). No painting.

### level_up (4)

- `level_up A11`: [R] Tools on the fallback hand: painted no Skip number, helper line only under Reroll. Composed: Skip number and all helper lines or reasons (R17, LR234).
- `level_up A13`: [R] Key caps on the tools and number caps on the cards (computer, iPad with keys; controller caps on phones): the painting of UI58 has none; UI66 shows focus only. Composed: caps (R18; R16 (3) for the free corner).
- `level_up A14`: [R] Pick step, pressed tool reads Cancel, prompt in the title's place: never painted. Composed as R16.
- `level_up T10`: [R] Tool plates: painted gold for Reroll, Hold, Banish and iron for Skip. Composed all iron (LR143 read with LR240, LR144: second actions, iron plates). The gold reads better as `this costs a charge`; the lead may want this in G2R-13's button kinds.
- `level_up T10` doubt or ask, quoted: "The gold reads better as `this costs a charge`; the lead may want this in G2R-13's button kinds."

### loadout (5)

- `loadout 1` [B+R]: B (R today). Title centred in the header with the land line `Borderland Keep • Level 4` under it; BACK is a worded plate. Composed: arrow box, title at the left, land line inside the preview. STATED: LR332 (6) L4, "the title left after Back". The lead has said this goes to G2R-13; rebuilt when it rules.
- `loadout 1` doubt or ask, quoted: "B (R today). The lead has said this goes to G2R-13; rebuilt when it rules."
- `loadout 4` [R+F]: R, and F for both open at once. Mounts: one panel, open, nine tiles five over four. Composed: a closed row; a tap opens it and closes the weapons. STATED: M45 (LR422) and `SCREENS-menus.md:500` ("Preview above one picker at a time").
- `loadout 4` [R+F] (continued): My sum from today's named sizes, not a build, on the 758 pt page: header 56, preview 160, rider 61, mounts 150, starters two by two 240, found 60, strip 52, RIDE OUT 56 and eight 8 pt gaps is 899 pt.
- `loadout 4` doubt or ask, quoted: "R, and F for both open at once. Mounts: one panel, open, nine tiles five over four. Composed: a closed row; a tap opens it and closes the weapons."
- `loadout 6`: R. The lock lines of the focused mount stand inside the mount panel. Composed: one strip between the pickers and the dock. STATED: M46 (LR423).
- `loadout 13` [R+F+B]: R for the scroll, F for all at once, B for the panels. Painted: rider, mounts (nine in a row), starters (four in a row) and found weapons all seen, RIDE OUT at the bottom right. Composed: one picker open, the other a closed row; RIDE OUT at the foot of the left pane. STATED: `SCREENS-menus.md:500`, "Short right-hand picker and left preview;
- `loadout 13` [R+F+B] (continued): Ride Out or Equip outside its scroll". My sum from today's named sizes, not a build: nine tiles across the 417 pt pane are 39 pt each (touch floor 48); the right column needs rider 61, mounts five over four 104, starters two by two 152 and three gaps: 341 pt, and it has about 289.
- `loadout 13` doubt or ask, quoted: "Composed: one picker open, the other a closed row; RIDE OUT at the foot of the left pane."
- `loadout 30`: R. Locked tiles: painted in full colour with a small padlock at the foot. Composed: darkened, padlock at the top right. STATED: LR243 (1), "drawn darkened with the padlock". The padlock's place is the library's.

### main_menu (4)

- `main_menu M6`: [R] Computer: painted worded `BACK` pill, top left. Mine an icon box: M6 (LR383).
- `main_menu M8`: [R] `early_locked`: the painting shows both lock lines at once (a plate under the doors on phones, a line under each door on the computer). Mine shows none until a locked door is chosen, then the `tooltip` part: LR243, `SCREENS-menus.md:554`.
- `main_menu M8` doubt or ask, quoted: "Mine shows none until a locked door is chosen, then the `tooltip` part: LR243, `SCREENS-menus.md:554`."
- `main_menu M24`: [R] LEVEL SELECT when it leads (`after_abandon`, `early_locked`): the painting shows a dark plate with a gold glow on three shapes and a gold face on the sideways phone. Mine the two-line gold plate on all four: M4 (LR381).
- `main_menu M29`: [R] Card strip on computer and iPad: painted two rows of six icons with no names. Mine named slots, two rows of three per kind: M2 (LR379), LR305.

### mount_won (2)

- `mount_won A2`: Shape: all. Reference: Back arrow at the top left. Composed: None. Letter: R. Reason, or how I rebuild and what I need: RULINGS-6 M74: Mount won draws no arrow.
- `mount_won A10`: Shape: computer. Reference: No key legend. Composed: Caps legend at the foot, left (Continue, Back). Letter: R. Reason, or how I rebuild and what I need: RULINGS-6 M25; M74 keeps Back on Escape and B.

### outfitter (5)

- `outfitter 1` [B+R]: B (R today). Header: a worded BACK plate and the title centred in its own plate. Composed: arrow box, title at the left. STATED: LR332 (6) L4; goes to G2R-13.
- `outfitter 1` doubt or ask, quoted: "B (R today). STATED: LR332 (6) L4; goes to G2R-13."
- `outfitter 2`: R. No wallet is painted. Composed: the wallet at the header's right. STATED: M48 (LR425), rule WL.
- `outfitter 6` [R+B]: R for the columns, B for the card. Looks: three columns of row cards (bust at the left, name at the right on two lines), 125 by 56 pt, twelve seen. Composed: two columns of tall cards 156 by 101 pt, about five seen.
- `outfitter 6` [R+B] (continued): STATED `SCREENS-menus.md:486` (LR316): name at 16 pt on up to two lines, "the cell is as wide as the longest name of its tab needs and the number of columns follows". My sum from the named sizes: three columns in the 345 pt room give a cell of about 108 pt; with the 12 pt inset and a 48 pt picture at the left about 28 pt is left for words.
- `outfitter 6` [R+B] (continued): MEASURED with the library: the longest words are `Dragonslayer` 115 pt and `Gravewarden` 114 pt at 16 pt. Two columns of row cards leave about 88 pt: still short for those two.
- `outfitter 9`: R for the cell, and a fault of mine in the picture. Painted: the achievement card holds its name, `ACHIEVEMENT` and `Rider of Every Beast: 0 of 9` (four lines). Composed: the card reads the name and `ACHIEVEMENT`; the task stands in the lower area only while that look is in focus.
- `outfitter 9` (continued): STATED LR316: where the task does not fit the cell on two lines it goes to the lower area. MEASURED (layouts built in memory at 7:51 PM;
- `outfitter 9` (continued): the upright and computer pictures opened): at 100% the task fits no cell on any of the four shapes, and `locked_look` focuses a Store look, so the words `Rider of Every Beast: 0 of 9` are on none of the four 100% pictures of that moment. The list's entry names them. UNKNOWN whether they showed before the 12 pt card inset.
- `outfitter 9` doubt or ask, quoted: "MEASURED (layouts built in memory at 7:51 PM; the upright and computer pictures opened): at 100% the task fits no cell on any of the four shapes, and `locked_look` focuses a Store look, so the words `Rider of Every Beast: 0 of 9` are on none of the four 100% pictures of that moment."
- `outfitter 29`: R. Locked looks: Round 6 paints them in full colour with no padlock; Round 5 with a padlock at the foot. Composed: darkened, padlock at the top right. STATED LR243 (1): "drawn darkened with the padlock". On the sheet the darkened cards read as nearly black and all alike: to show the lead.

### pause (3)

- `pause 7`: R. Actions, upright phone. Reference (Round 5): two rows of two with icons. Composed: two rows of two, words only (G2R-5 point 4 (b); its measure: with icons 117.4, 117.6, 112.2, 80.5 pt against a 96.2 pt run). I would take the icons back if G2R-13 changes the button kinds or the icon's step.
- `pause 7` doubt or ask, quoted: "I would take the icons back if G2R-13 changes the button kinds or the icon's step."
- `pause 12`: R. Caps and legend. Composed shows the tab caps (Q and E, LB and RB) and a legend at the foot when keys or a controller were used last (RULINGS-6 M25). Reference shows none.
- `pause 28`: R. Scroll bar on the upright and sideways phones (R30). Reference has none since nothing scrolls there; it goes on the upright phone if line 5 holds four rows.

### post_revive (2)

- `post_revive A2`: [R] HUD numbers. Painted: Level 21, 624, 2,504, 07:42. Composed: dashes and 05:00; Health 75 / 150 as painted (R35, LR368).
- `post_revive T2`: [R] The HUD plates and the Pause box are the HUD module's; their look against the painting is the HUD writer's sheet (R35 for the values).

### refund_confirm (3)

- `refund_confirm R-A1`: [R] Place over the parent. Painted in UI72 (phones, iPad): the prompt lies over the list, and the card with its REFUND and BUY stays clear and sharp beside or under it. Composed: centred over the whole screen, the parent dimmed. Ruling: LIBRARY-2 Group 1 item 4 (the parent under the dim layer); UI80-3 and UI37-1 m3 paint it so.
- `refund_confirm R-A2`: [R] Buttons stacked. Painted in UI80-3: CANCEL over REFUND, each the panel's width. Composed: side by side, CANCEL left. Ruling: N5 of `integrate2/NEW-SMALL-RULINGS.md` (stacked only where the words do not stand side by side, and then the confirm on top); UI72 and UI37-1 paint them side by side.
- `refund_confirm R-T3`: [R] REFUND in red. Painted in UI80-3 only. Composed: gold. STATED `KIT-PARTS.md` (`button.danger`: Delete save, step two only).

### remap_keys (1)

- `remap_keys 5`: R. Key legend at the foot left on the computer: painted Settings has none (M25, LR402).

### restart_confirm (1)

- `restart_confirm 1`: R. Button order. Reference: Restart left, Cancel right. Composed: Cancel left, Restart right (RULINGS-5 L6).

### resume_panel (3)

- `resume_panel P1`: [R] Painted `BACK` pill at the panel's top left, and on the upright `boss_note` a third `BACK` button at the foot. Mine an X icon box at the top right and no BACK: M10 (LR387), LR242, LR124.
- `resume_panel P3`: [R] Upright strip: painted one row of six tiles per kind, names under. Mine two rows of three per kind: M2 (LR379), as LR305.
- `resume_panel P5`: [R] Sideways foot: painted RESUME at the left, ABANDON at the right. Mine ABANDON then RESUME, the main action at the right end: RULINGS-5 L6 (cancel on the left, confirm on the right, on every shape).

### revive_prompt (3)

- `revive_prompt A5`: [R] The field's edges. Painted: no tint. Composed: a dark red vignette at the screen's edges (R36, LR369: "the field freezes under a crimson-dark vignette at the screen's edges only").
- `revive_prompt A6`: [R] HUD numbers. Painted: Level 21, 624, 2,504, 07:42. Composed: dashes and 05:00, with 0 / 150 as painted (R35, LR368).
- `revive_prompt T6`: [R] The Pause box and the HUD plates are drawn by the HUD module in its frozen state (R35 for the values). Their look against the painting is the HUD writer's sheet, not mine.

### save_notices (1)

- `save_notices 4`: R. other_tab: painted has no banner. The notice stands in the `Save status` row of the Save group, with `Take over` in that row (upright: a gold button as wide as the card under the line; wide shapes: a gold button at the row's right end).
- `save_notices 4` (continued): Composed: the banner of rule BN at the top with `Take over`, and the line again in `Save status` with no button (BN; M31, LR408: one banner, the same on every menu).

### settings (11)

- `settings A5`: Reference: Sideways phone: groups in a rail at the left that scrolls (three or four of six in view), content at the right. Composed: One row of six tabs over the content. Letter: R (LR-K7.3, M16: one row of six, no tab row scrolls; six 52 pt tabs do not fit a 393 pt height as a rail).
- `settings A6`: Reference: iPad: six square picture tiles, two by three (about 173 by 155 pt), content at the right. Composed: A rail of six word tabs, 200 by 52 pt. Letter: R for the kind (LR-K7.3: tiles retired); B for the size: the rail ends at 55% of the height and the lower 40% of the screen is empty in every short group.
- `settings A13`: Reference: Other tab: the words and `Take over` stand in the Save status plate (upright: under the words, a gold button about 300 by 52 pt; wide shapes: at the right of the status line). Composed: A banner under the header with `Take over`; the Save status repeats the words. Letter: R for the place (rule BN: one banner at the top of every menu).
- `settings A21`: Reference: Toggle: the word On inside the pill. Composed: The word beside the pill, at its left. Letter: R (LR-K2.5: "sets the word On or Off beside the pill").
- `settings A23`: Reference: A focused row glows on every shape, touch too. Composed: A ring only where keys or a controller were used last. Letter: R (STATED `dk/README.md:45`, `S.shows_focus`; the ruling's number is UNKNOWN to me).
- `settings A24`: Reference: No key legend. Composed: Computer: `Q Previous Tab`, `E Next Tab`, `Esc BACK` at the foot. Letter: R (M25, LR402).
- `settings S4`: What: Tab plate. Reference: upright 107 by 45 pt. Composed: 115 by 52. Letter: R (LR-K7.1; the painted height fails the floor).
- `settings S10`: What: Stepper plate. Reference: upright 151 by 38 pt. Composed: 166 by 40. Letter: R (LR-K3.3; painted fails the floor).
- `settings S11`: What: Toggle pill. Reference: upright 103 by 36 pt. Composed: 64 by 32. Letter: R (LR-K3.1).
- `settings T11`: Reference: Help line and notes in the serif face. Composed: `small_dim` in the sans face. Letter: R (the library's type scale, LR332 (3) L1) until G2R-13 says otherwise.
- `settings T11` doubt or ask, quoted: "Help line and notes in the serif face | `small_dim` in the sans face | R (the library's type scale, LR332 (3) L1) until G2R-13 says otherwise"
- `settings T12`: Reference: Focus: a soft gold glow. Composed: gold line 3 pt with a dark line outside. Letter: R (LR-K2.3).

### stable (4)

- `stable A2`: Shape: all. Reference: No gold counter. Composed: Wallet pill at the right. Letter: R. Reason, or how I rebuild and what I need: RULINGS-6 rule WL.
- `stable A11`: Shape: upright. Reference: The lock as a prompt over the screen with `BACK`. Composed: The two-line lock line on the pinned name line. Letter: R. Reason, or how I rebuild and what I need: RULINGS-6 M65; line 545 `Nothing pops up and no word BACK is drawn`. With A3 the pinned line becomes the name plate on the stall.
- `stable A16`: Shape: computer. Reference: No key legend. Composed: Caps legend at the foot, left. Letter: R. Reason, or how I rebuild and what I need: RULINGS-6 M25.
- `stable S3`: Shape: all. Reference: Row words bold white serif, about 22 pt on the iPad. Composed: 14 pt, regular, dim when the line is off. Letter: R. Reason, or how I rebuild and what I need: STATED LR317: the stage line `stays at 14 pt`. B if G2R-13 lifts it; weight and tone are B now.
- `stable S3` doubt or ask, quoted: "B if G2R-13 lifts it; weight and tone are B now"

### store (5)

- `store A12`: [R] Legend row and key caps on the computer (`Q Previous Tab`, `E Next Tab`, `Esc BACK`, `[` and `]`). Painted: none. STATED RULINGS-6 M25 (LR402): caps show when a keyboard or controller was last used. The row stays; it should not push BUY up.
- `store A12` doubt or ask, quoted: "The row stays; it should not push BUY up."
- `store S8`: [R] Tab labels. Painted one line each, about 17 pt, condensed for CARD FRAMES and HORSE CLOTH on the upright phone. Composed 15 pt, those two on two lines. STATED plan line 501 and LR244: 15 pt, one or two lines, 16 pt from the plate's edges, tabs 115 by 52. If G2R-13 gives tabs a larger size I take it.
- `store S8` doubt or ask, quoted: "If G2R-13 gives tabs a larger size I take it."
- `store T9`: [R] Locked cards. Painted: full colour, a padlock about 24 pt at the left of the lock line, white words. Composed: card greyed, small corner padlock, dim words. STATED G2R-2 point 5 (locked look on cards). The reference disagrees with the ruling; if the lead lets the painted form stand for the Store I rebuild it (padlock in the status row, full colour).
- `store T9` doubt or ask, quoted: "The reference disagrees with the ruling; if the lead lets the painted form stand for the Store I rebuild it (padlock in the status row, full colour)."
- `store A12`: Letter: R. Part and size: Stays R (M25). Point: none.
- `store S8` [R+B]: Letter: R and B. Part and size: Answered 10:36 PM MT (correction 13). `tab` 52 / 18, 52 / 18, 60 / 26, 72 / 35, one size for the whole set. Upright phone: two rows of three, the columns lined up and as wide as their widest word asks, all six at 15 on one line (MEASURED: 77.0 + 110.3 + 108.3 of words, 48 of side room, 16 of gaps: 359.6 of 361 pt).
- `store S8` [R+B] (continued): Sideways phone: six in one row at 18 (708 of 734). iPad: six in one row at 26 (950 of 976). The painted two-line labels on the iPad and sideways phone differ under R; the composed two-line labels on the upright phone are B. Point: 13, 17, corrections 5 and 13.
- `store S8` doubt or ask, quoted: "Upright phone: two rows of three, the columns lined up and as wide as their widest word asks, all six at 15 on one line (MEASURED: 77.0 + 110.3 + 108.3 of words, 48 of side room, 16 of gaps: 359.6 of 361 pt)."

### teach_captions (5)

- `teach_captions 3`: R (R8, LR341). Touch: painted a tapping hand with gold rings. Composed: the ring and knob. Computer: painted a mouse and a gold diamond between icon and words. Composed: the `W` `A` `S` `D` caps.
- `teach_captions 14`: R (G2R-10). Sideways: painted with row cards and the tools in a bottom row, both lessons as strips about 500 and 544 pt wide. Composed: tall cards and a tool rail; the Choose lesson over the cards, the tools lesson at the head of the rail in two lines. Question 22 of the lead's list is open; the strips follow whichever is ruled.
- `teach_captions 14` doubt or ask, quoted: "Question 22 of the lead's list is open; the strips follow whichever is ruled."
- `teach_captions 20`: R (R7, LR340; RULINGS-3 F10). Painted: both sentences on the summary. Composed: `Press Collect to take it.` alone; the Skip sentence stands on the reveal.
- `teach_captions 28`: R (R9, LR342). The composed HUD shows a dash for level, health, gold and kills; painted Level 21, 79 / 100, 624, 2,504.
- `teach_captions 14`: R, now also by point 37 (three wide rows, a rail, one band); where the lessons stand: OPEN 6.
- `teach_captions 14` doubt or ask, quoted: "R, now also by point 37 (three wide rows, a rail, one band); where the lessons stand: OPEN 6."

### title (3)

- `title T23`: [R] Card strip on computer and iPad: painted two rows of six icons, no names. Mine four rows of three named slots: M2 (LR379), as LR305 (names, two rows of three per kind, slots 110 pt or more).
- `title T24`: [R] The lettering's face: painted bevelled letters with a dark edge. Mine the display face in gold: M1 (LR378), the lettering is a stand-in set by code.
- `title T25`: [R] The words `ART OWED: Title painting` on the picture: the placeholder rule of `g2/COMMON.md`.

### upgrades (6)

- `upgrades U-A1`: [R] Header, all shapes. Painted: the header is the top row inside the panel's frame, title centred, wallet in a framed box as high as BACK (computer: title in the panel's raised head, BACK and wallet at the screen's top corners). Composed: a bar across the screen above the panel, title at the left after Back. Ruling: RULINGS-5 L4 (LR332 (6)).
- `upgrades U-A1` (continued): LOOK.md names it as a cause; if G2R-13 replaces it, this turns B.
- `upgrades U-A1` doubt or ask, quoted: "LOOK.md names it as a cause; if G2R-13 replaces it, this turns B."
- `upgrades U-A2`: [R] BACK, all shapes. Painted: arrow and the word BACK on a plate (upright 73 by 50 pt). Composed: arrow in a 48 pt box, no word. Ruling: LR242 (1), "No word".
- `upgrades U-A14`: [R] Short of gold. Painted: a disabled BUY stays and `Need 803 more gold.` is added (upright: inside the button under the word; computer: under BUY). Composed: the line stands in BUY's place. Ruling: M62 (LR439).
- `upgrades U-S6`: [R] Pip shape. Painted: diamonds. Composed: squares. Ruling: G10 of `KIT-GAP-RULINGS.md` (squares stay), M60.
- `upgrades U-T1`: [R] Crest and flourishes on the title, and the diamond rule under it (computer: crimson seal and leaves). Composed: none. Ruling: LR332 (6) L4, as LOOK.md reads it (no crest). Turns B with the title banner of G2R-13.
- `upgrades U-T1` doubt or ask, quoted: "Turns B with the title banner of G2R-13."
- `upgrades U-T6`: [R] Button plates, phones and iPad. Painted (Round 6): flat plates with a gold rim, no rivets. Composed: the kit's riveted plates. Ruling: G2R-5 (1).

### world_map (5)

- `world_map 6`: R. iPad and computer: the chained plate hanging from the selected land is not built (KIT-RULINGS point 4; M37: no plaque hangs from a land). The tip is a detail area.
- `world_map 13`: R. The tip names the land and holds ENTER for an open land (RULINGS-7 TX5 `menu.map.enter`; M37: the lock line stands in place of the land's action). No reference shows ENTER or an open land's tip.
- `world_map 13` doubt or ask, quoted: "The tip names the land and holds ENTER for an open land (RULINGS-7 TX5 `menu.map.enter`; M37: the lock line stands in place of the land's action). No reference shows ENTER or an open land's tip."
- `world_map 14`: R. The wallet pill in the header (rule WL, M38). No reference has it.
- `world_map 15`: R. Key legend at the foot on the computer (M25, LR402). No reference has it.
- `world_map 16`: R. Back is an arrow without the word (RULINGS-3 line 70, as the lead cites it in M10). UI70 paints `BACK`; UI81 paints the arrow alone.

Screens whose file has no line lettered R (MEASURED by my reading of the letters):

- defeat, found_banner, victory

## 7. Questions to the lead

Per screen: every sentence in which a writer asks a question, says something needs a ruling, writes UNKNOWN, or marks a PROPOSAL, quoted (STATED by the file named).
I picked the sentences by a word search over every line of each file (MEASURED: a question mark, PROPOSAL, proposal, needs a ruling, to be ruled, if ruled, the lead with a verb, for the lead, UNKNOWN, unless told, which ruling, say so if); a sentence picked this way may be only a mention, and a question worded without those words is not here.
A source `under "..."` names the heading of a line that has no id. A quote over about 300 characters is cut with `[cut]`.

### abandon_confirm (2)

- `abandon_confirm` under "My proposals after point 2": "Stand: `ABANDON AND RIDE?` drawn over the Loadout (M14; no painting)."
- `abandon_confirm` under "My proposals after point 2": "None falls."

### app_icon (2)

- `app_icon I4`: "They are the plan's own numbers (`SCREENS-menus.md` lines 408 to 421); drawing them was my PROPOSAL, kept because it is the only way a reader sees that the helmet clears each cut."
- `app_icon` under "My PROPOSALS in the module (point 2)": "My PROPOSALS in the module (point 2):"

### banish_confirm (3)

- `banish_confirm A2`: "Needs a ruling with level up's A12: the dim layer's strength under a prompt over the hand."
- `banish_confirm T2`: "Composed: `button.warn` red, my PROPOSAL 13, read from R21's reason (it spends a charge and removes an item for the run; it matches End the run and Restart)."
- `banish_confirm T2`: "If the lead wants the painted gold, it is one word in my module."

### boss_bar (5)

- `boss_bar` under "boss_bar: the look against the references": "width against the same name composed at a known size), STATED (a named file), UNKNOWN."
- `boss_bar 5`: "Composed: a round gate tile with a gap, a thin shorter track, the pause tile at the far right (my PROPOSAL 4, to be dropped; as painted the fill's left end moves about 20 pt when the clock pauses)."
- `boss_bar 6`: "Composed: a red swallow-tail ribbon beside a round tile (my PROPOSAL 5, to be dropped)."
- `boss_bar 24`: "The lead to rule one."
- `boss_bar` under "My PROPOSALS under point 2": "My PROPOSALS under point 2:"

### boss_warning (4)

- `boss_warning` under "boss_warning: the look against the references": "width against the same name composed at a known size), STATED (a named file), UNKNOWN."
- `boss_warning 1`: "The ruling was made without this picture beside it: the lead may wish to see it again."
- `boss_warning` under "How I would rebuild each B, and what I need": "9, if the lead rules the painted plate over R12's ribbon: a red cut-corner plate."
- `boss_warning` under "My PROPOSALS under point 2": "My PROPOSALS under point 2:"

### buy_confirm (2)

- `buy_confirm` under "My PROPOSALS after Part 1 (point 2)": "Fall: the lines set left beside a small tile; the price as a plain line; the phone-width panel on the wide shapes (once OPEN 8 is answered)."
- `buy_confirm` under "My PROPOSALS after Part 1 (point 2)": "Kept, no departure from the painting: the item's picture on every moment; the effect sentence on the upgrade prompt (C, plan line 532); focus by M56."

### campaign_ending (2)

- `campaign_ending E1`: "To stand as a numbered point of G2R-13; PROPOSAL of Project Planner until then."
- `campaign_ending` under "My PROPOSALS in the module (point 2)": "My PROPOSALS in the module (point 2):"

### chest (37)

- `chest 11`: "At larger Text sizes it shrinks further (upright with Redraw at 150%: 78 x 64): my PROPOSAL 2, "the chest gives way first", made it the first thing to go on the screen it is named for."
- `chest 13`: "Composed: none on phones (my PROPOSAL 1)."
- `chest 15`: "B, to be ruled with the banner."
- `chest 15`: "Plan line 1276 says "crimson seal + gold fern leaves, no extra inner flourishes"; I read the divider as trim and not a flourish, the lead may read it the other way."
- `chest 22`: "R (R25, LR359: Skip "holds focus"; my PROPOSAL 7, ring by device)."
- `chest 31`: "Composed: every stat line (my PROPOSAL 2, "tiles the same on peak and summary")."
- `chest 36`: "The look that stands, PROPOSAL: the summary's card (item 41) with the seal of item 35 and a foot of name and rank."
- `chest 41`: "F, with a nearer answer to be ruled."
- `chest 41`: "Composed: Redraw 192 x 52 in its own row over Collect 228 x 56 and gold 125 x 43 (my PROPOSAL 4)."
- `chest 41`: "PROPOSAL: Redraw and Collect as a pair in one row (the pair of the other three shapes), the gold block above at the right, over the chest's dust."
- `chest 42`: "Composed: Redraw at the far left (x 59), a chest stub in the middle, Collect right of the middle (x 484), gold at the right (my PROPOSAL 5)."
- `chest` under "Sizes wait for G2R-13. By item": "Need: `chrome.title_banner` with the crest at phone size, the divider if ruled in, and its height by shape."
- `chest` under "Sizes wait for G2R-13. By item": "PROPOSAL: until the art exists, the chest cut from the Round 5 clean picture stands in the placeholder's box, marked as a stand-in; the lead to say yes or no."
- `chest` under "Sizes wait for G2R-13. By item": "Foot rows as painted: the pair in the middle on sideways; on upright what the lead rules on item 41."
- `chest` under "My proposals that this list withdraws or leaves op": "Withdrawn: PROPOSAL 1 (no crest on phones) for upright; PROPOSAL 2 (every stat line on peak tiles; the chest gives way first); PROPOSAL 5 (sideways one band)."
- `chest` under "My proposals that this list withdraws or leaves op": "Open, with the look ruling: PROPOSAL 4 (item 41), PROPOSAL 10 and 11, and the war chest sideways at Text size 150% (19.5 pt short)."
- `chest` under "My proposals that this list withdraws or leaves op": "The card changes, so the measure will change."
- `chest` under "My proposals that this list withdraws or leaves op": "Stand: PROPOSAL 3 (Skip lower left, gold lower right, Collect in Skip's place), 6 (fixtures), 7 (ring by device), 9 (overflow on one line)."
- `chest 10`: "OPEN 9 (figure in `number_l` 28, 28, 38, 56 if the lead agrees)."
- `chest 31`: "My PROPOSAL 2 falls (point 2)."
- `chest 52`: "Whether the kit has that piece is UNKNOWN until the stamp; if not, the dimmed iron plate stands in, marked `STAND-IN`."
- `chest` under "My PROPOSALS that depart from the painting and fal": "The head's place on iPad and computer (under the HUD's top row) and on the sideways phone (the plate alone in the HUD's row)."
- `chest` under "My PROPOSALS that depart from the painting and fal": "The upright place is the painted one and stands."
- `chest` under "My PROPOSALS that depart from the painting and fal": "PROPOSAL 1, no crest on the phones: falls on both phones (it was withdrawn for upright only)."
- `chest` under "My PROPOSALS that depart from the painting and fal": "PROPOSAL 2, every stat line on the peaks of three and five, and the chest gives way first: falls (withdrawn at 9:32 PM)."
- `chest` under "My PROPOSALS that depart from the painting and fal": "PROPOSAL 3 where it departs: Collect in Skip's place on the sideways summary with Redraw."
- `chest` under "My PROPOSALS that depart from the painting and fal": "The rest of it is not a departure: Skip at the lower left is R (plan line 1278), and Collect left with the gold right is the painted upright row."
- `chest` under "My PROPOSALS that depart from the painting and fal": "PROPOSAL 4, Redraw in a row of its own on the upright phone: falls."
- `chest` under "My PROPOSALS that depart from the painting and fal": "What replaces it: OPEN 7."
- `chest` under "My PROPOSALS that depart from the painting and fal": "The upright items as rows the width of the screen: falls (line 37)."
- `chest` under "My PROPOSALS that depart from the painting and fal": "PROPOSAL 5, the sideways phone's one band at the foot: falls (withdrawn at 9:32 PM)."
- `chest` under "My PROPOSALS that depart from the painting and fal": "The chest picture leaving the peak and the summary at 100%: falls."
- `chest` under "My PROPOSALS that depart from the painting and fal": "At 125% and 150%: OPEN 10."
- `chest` under "My PROPOSALS that depart from the painting and fal": "PROPOSALS 10 and 11 (fewer stat lines; the head leaves where the cards miss): fall."
- `chest` under "My PROPOSALS that depart from the painting and fal": "Point 11's first text gave a scroll, against RULINGS-3 T1 point 3; I mailed the lead at 10:24 PM MT and correction 11 (10:27 PM MT) settles it: the chest never scrolls, G2R-5's cures, then T1's order, then a miss is reported."
- `chest` under "My PROPOSALS that depart from the painting and fal": "What gives way after the picture: OPEN 10."
- `chest` under "My PROPOSALS that depart from the painting and fal": "Not departures from a painting, so not struck by point 2: every stat line on the summary cards and on `peak_one` (C, lines 32 and 46; the lead's mail of 9:13 PM MT: "they stay"); PROPOSAL 6, the three fixtures (no painting and no plan fixture exists); PROPOSAL 7, the ring by device (R25); PROPOSAL [cut]"

### codex_achievements (6)

- `codex_achievements S1`: "Ours: a plain bar, Back, CODEX at the left, no crest (STATED LR332 (6) L4, which the lead says G2R-13 changes)."
- `codex_achievements S2`: "Need: the header part takes a row of tabs between the title and the wallet; and a word from the lead, because draft D8 centres the title under the crest and the painted Codex has crest and title at the left with the tabs beside them."
- `codex_achievements S5`: "PROPOSAL."
- `codex_achievements A9`: "UNKNOWN whether the painted ring is a choice or focus; nothing opens from a row on the other shapes."
- `codex_achievements A9`: "PROPOSAL: ring only where a row is chosen (sideways) or holds the controller's focus; the lead to rule."
- `codex_achievements` under "After G2R-13 Part 1 (read 10:19 PM MT)": "Proposals of mine that depart from the painting and fall (point 2):"

### codex_armoury (7)

- `codex_armoury W1`: "Rebuild, PROPOSAL: the four sub-tabs as a jump row over the one list (as the Bestiary's land row), so the painted row stands and `sections_scrolled` still holds."
- `codex_armoury W1`: "The lead to rule."
- `codex_armoury W6`: "UNKNOWN what the dark card under Greatsword's detail means to the player; PROPOSAL: it is the next weapon to find."
- `codex_armoury W6`: "The lead to rule."
- `codex_armoury W11`: "Ours: lit with a coin at the corner (my PROPOSAL, so a revealed thing differs from an owned one)."
- `codex_armoury W16`: "Built with (G2R-13 Part 1): Point 30: a found weapon not yet found is its silhouette with the padlock at its foot (the plan keeps it unknown: `menu.codex.unmet`); a light dim of the ground, not near-black."
- `codex_armoury` under "After G2R-13 Part 1 (read 10:19 PM MT)": "Proposals of mine that depart from the painting and fall (point 2):"

### codex_bestiary (2)

- `codex_bestiary E1`: "Need: `dk.art` to give the land painting behind a body; UNKNOWN whether a painting of every land is in the index (K where it is not)."
- `codex_bestiary` under "After G2R-13 Part 1 (read 10:19 PM MT)": "Proposals of mine that depart from the painting and fall (point 2):"

### controller_lost (4)

- `controller_lost 1`: "Composed: no crest (my proposal: no room under the Pause box)."
- `controller_lost 5`: "Composed: RESUME wears the focus ring, since the controller was the device last used (the library's `S.shows_focus`: a ring is drawn when the device last used is not touch; that it applies here is my reading and my proposal)."
- `controller_lost 6`: "PROPOSAL arithmetic for the sideways phone: about 295 of the 301 pt under the Pause box at 100%."
- `controller_lost` under "After G2R-13 Part 1 (added 10:23 PM MT)": "My proposals (5): 2 (no crest on the sideways phone) falls (point 2). 3 (the focus ring on RESUME) departs from the painting: OPEN 11. 5 (what the panel gives up at larger Text sizes) is OPEN 10. 1 (the side panel's place, LR153) and 4 (same place over Pause, R37) stand as R."

### credits (3)

- `credits C8`: "Composed: a narrow column, 361 pt and 480 pt (my PROPOSAL: one readable column)."
- `credits C9`: "Composed: the painting darkened (my PROPOSAL 4); the placeholder floor today."
- `credits` under "My PROPOSALS in the module (point 2)": "My PROPOSALS in the module (point 2):"

### defeat (4)

- `defeat A10`: "The painting's look stands: PROPOSAL, DPS in `small` on the same line after the amount where the row holds it at the longest values, else under the amount inside the same plate."
- `defeat A17`: "PROPOSAL: the plain name of Round 6 UI63, not the riveted name plate of Round 5 UI28-1 m2 (the newer picture governs)."
- `defeat S7`: "Composed: dim label, bright amount. -> Library: a named dim style for the amount (the library builder listed this for the lead at 7:20 PM MT)."
- `defeat` under "After G2R-13 Part 1 (added 10:23 PM MT)": "My proposals that fall (point 2): the first-buy hint as a gold line over UPGRADES (under it, cream; Q4); DPS on a second line (Q7)."

### delete_save (4)

- `delete_save 8`: "UNKNOWN to me which ruling chose sans for a prompt body; if none, B."
- `delete_save 15`: "UNKNOWN to me which ruling hides the ring when touch was last used; the library does it (`S.using(device=)`)."
- `delete_save 15` (in the rebuild or needs list): "show the ring on the focused button of a prompt on every shape if the lead rules so; one argument in my two calls."
- `delete_save` under "Each B line, the part and the size it is built wit": "My PROPOSALS: none of this screen's departs from the painting."

### end_run_confirm (2)

- `end_run_confirm 9`: "Asked of the lead at 4:40 PM; no ruling yet."
- `end_run_confirm` under "After G2R-13 Part 1 (added 10:23 PM MT)": "No proposals of mine in this module."

### evolution (14)

- `evolution` under "Evolution: reference against composed (look review": "`->` is how I would rebuild; `Need:` is what I ask of the library."
- `evolution E11`: "Composed: plate alone on phones (my PROPOSAL 15, agreed with the chest writer)."
- `evolution E19`: "Need: the layout checks to take a turned box by its outer bounds (UNKNOWN whether they do)."
- `evolution E39`: "B. -> I would follow each picture; PROPOSAL instead: keep the dark face on moment 3 on every shape, so the card does not change its face as it comes to rest."
- `evolution E39`: "I ask for a word."
- `evolution E43`: "Composed: none (my PROPOSAL 9; R25 says `drawn on every reveal`)."
- `evolution E43`: "B unless PROPOSAL 9 is ruled."
- `evolution E45`: "The cut-out in place of the wing: C if Screen 21's line holds here (`Put two distinct cut-outs next to the named stages`, SCREENS-run Screen 21); UNKNOWN for Screen 9, so I ask."
- `evolution` under "Part 1 (G2R-13): what each B is built with": "E39 and E43 lose my PROPOSALS by point 2."
- `evolution` under "Head": "My PROPOSAL 15 (plate alone on the phones) falls by point 2."
- `evolution E39`: "Face: my PROPOSAL (dark on moment 3) falls by point 2; by point 3 the cluster is parchment (3 of 4 paintings)."
- `evolution E43`: "My PROPOSAL 9 (no Skip at rest) falls by point 2: Skip is drawn as `second`, bottom left, unless Part 2 names the proposal."
- `evolution E45`: "My PROPOSAL 2 (48 pt cut-outs) falls where the painting shows another size."
- `evolution` under "Moment 4": "PROPOSALS of mine that stand (they do not depart from the painting): rows level across the two part cards; the picture shrinks last at 125% and 150%; Skip on the dock's line; the extra ember air; the two additions at 150%."

### evolve_fuse_choice (9)

- `evolve_fuse_choice` under "Evolve or fuse choice: reference against composed ": "`->` is how I would rebuild; `Need:` is what I ask of the library."
- `evolve_fuse_choice C10`: "B (my PROPOSAL 2 of 48 pt falls). -> cut-outs about 96 pt wide under the picture; the picture column as wide as two of them need."
- `evolve_fuse_choice C26`: "Composed: `card.frame.gold`, a wide bright yellow band with an outer glow (my PROPOSAL 1)."
- `evolve_fuse_choice C26`: "The nearest piece stands; PROPOSAL: try `card.frame.dark` with a gold focus ring on the first card and send both pictures."
- `evolve_fuse_choice C30`: "Need: an `effect` for a picture's back light (UNKNOWN whether one exists)."
- `evolve_fuse_choice C31`: "K (no wing icon in the kit); with the cut-out there (C9) it may be dropped: I ask."
- `evolve_fuse_choice` under "Part 1 (G2R-13): what each B is built with": "My PROPOSAL 2 (48 pt cut-outs) falls; the cut-out's size comes from the line it stands in."
- `evolve_fuse_choice` under "Part 1 (G2R-13): what each B is built with": "Seal 57, 43, 80, 97 lapping the plate on every shape (point 21); PROPOSAL 15 falls."
- `evolve_fuse_choice` under "Part 1 (G2R-13): what each B is built with": "PROPOSALS of mine that stand: three cards scroll (R27); the compact card for three; the picture shrinks last."

### found_banner (7)

- `found_banner 5`: "The painted crowd is about 14 small foes; the composed crowd is the fixture's stand-in (my PROPOSAL of the first report)."
- `found_banner 13`: "Question for the lead in section "Asked"."
- `found_banner 13` (in the rebuild or needs list): "the kit's `panel.crest` at the plate's top edge, if the lead rules a crest on passing notices."
- `found_banner` under "Asked": "Crest on passing notices (found banner, lessons, land rules): the paintings disagree (some have it, most do not)."
- `found_banner` under "Asked": "PROPOSAL: none on a notice that lies over live play; the crest stays for headers."
- `found_banner` under "Asked": "One rule for all three screens, please."
- `found_banner` under "My PROPOSALS of the first report, under point 2": "My PROPOSALS of the first report, under point 2:"

### fusion (5)

- `fusion U2`: "PROPOSAL instead: one place in both families, the foot, since the same card serves both; I ask for a word."
- `fusion U4`: "R (LR144 names the new weapon on every Evolution moment; read across to Fusion, which shares the code: PROPOSAL of that reading)."
- `fusion` under "No reference: what I carry over": "Not sheeted (the sheet tool takes one picture per side); UNKNOWN whether the lead wants them read."
- `fusion` under "Part 1 (G2R-13): what each B is built with": "U2: my PROPOSAL (one place for the part's name on both screens) falls by point 2; by point 3 the cluster is the name at the foot (all of UI59), which is what is composed, so U2 is R (point 3) and nothing moves."
- `fusion` under "Part 1 (G2R-13): what each B is built with": "PROPOSAL 15 falls."

### hud (6)

- `hud` under "Sheets (reference left or top, composed right or b": "UNKNOWN: Round 6 has no UI56 on the three wide shapes and no reference of a HUD in waves."
- `hud A6`: "LR11 asks for the painted place; my PROPOSAL of 2:18 PM is not ruled yet"
- `hud A15`: "all | no hit number | a sample hit number (164) by the lord | C: the state shows Damage numbers, big hits only, the plan's default; values are samples (my PROPOSAL 7)"
- `hud T9`: "UNKNOWN which row chose diamonds over stars"
- `hud 3` (in the rebuild or needs list): "PROPOSAL, summed from my layout's numbers, not built: plate ends x 146, health 150 to 251, clock 257 to 312, Pause box 329."
- `hud 3` (in the rebuild or needs list): "If the lead wants the clock nearer the middle, health gives way only by dropping the longest value."

### import_save (6)

- `import_save` under "References (8 of 24 pictures have one)": "No reference: paste_empty, rejected_newer, rejected_unknown carry the entry view of m3 on each shape; focus_cancel carries m2."
- `import_save 2`: "Composed: two columns of two plates (my PROPOSAL of the first report, so the preview stands without scroll at 100% on rows of 40 pt, 60 for a row of two lines)."
- `import_save 3`: "PROPOSAL: the Round 6 design (plates with a cell line) on all four shapes, since the iPad and computer pictures are Round 5."
- `import_save 6`: "Upright buttons: painted equal halves; composed CANCEL narrower, the same in both steps (G2R-5 (4a); my logged PROPOSAL)."
- `import_save 20`: "UNKNOWN to me which ruling set sans and red for these lines; if none, B."
- `import_save` under "My PROPOSALS (`scr.propose` in the module)": "My PROPOSALS (`scr.propose` in the module):"

### kit_swatch (4)

- `kit_swatch S5`: "Composed: CODEX five times (normal, pressed, focused, disabled, locked) and the reason in a tooltip plate (my PROPOSAL 10)."
- `kit_swatch S17`: "UNKNOWN whether the track is a kit piece or drawn by the library; if the library draws it, this line is a B for the library."
- `kit_swatch` under "My PROPOSALS in the module (point 2)": "My PROPOSALS in the module (point 2):"
- `kit_swatch` under "My PROPOSALS in the module (point 2)": "Captions on every group (never logged as a proposal; it was one): fall."

### land_rules (8)

- `land_rules 7`: "My PROPOSAL, kept: land 8 upright breaks at the sentence end; the upright painting breaks evenly (`... and shoot / in straight lines."
- `land_rules 7`: "No letter fits; the lead rules."
- `land_rules` under "How I would rebuild each B": "Needs the library part (the same ask as found_banner and teach_captions), and the lead's word on which end: pointed (Round 5) or cut corners (Round 6)."
- `land_rules` under "Asked": "Plate end and crest on passing notices: one rule for found banner, lessons and land rules (PROPOSAL: Round 6's quiet plate, pointed ends, no crest)."
- `land_rules` under "Asked": "Computer: plate at the slot grid's edge (Round 6, land 2) or centred under the clock (Round 5, lands 3 to 8)."
- `land_rules` under "Asked": "Line 7: the land 8 break."
- `land_rules` under "Counts": "PROPOSAL without a letter: 1."
- `land_rules` under "My PROPOSALS under point 2": "My PROPOSALS under point 2:"

### land_view (20)

- `land_view 2`: "UNKNOWN whether the longest land name fits between them on the upright phone at the painted size: to be measured when the sizes are ruled."
- `land_view 8`: "PROPOSAL: the route does not move when another level is picked (painted, it moved about 25 pt between m1 and m2; a seal that moves under the thumb is worse); the land shows between route and panel on a short level."
- `land_view 11`: "Composed: LENGTH and Longest on one line, the label and the bar on one row (my PROPOSAL to save height)."
- `land_view 12`: "Composed: same order but small and no rule; on the sideways phone the heading at the left and the number at the right on one row (my PROPOSAL)."
- `land_view 15`: "Composed: a panel of 376 by 455 pt centred beside a wide route of 64 pt seals (my PROPOSAL)."
- `land_view 18`: "Composed: 30 pt high (my PROPOSAL, to keep him off rings and the way)."
- `land_view 19`: "PROPOSAL: no rail where nothing scrolls (painted m1 and m2 show one with all rows in view)."
- `land_view 25`: "Need: `w.node` sizes (the library's); a gold tick and padlock if they hold 3 to 1 on the wax and iron (UNKNOWN until measured)."
- `land_view` under "My PROPOSALS that fall by point 2": "The upright panel at one fixed height with the reward held over START, and `nothing scrolls at 100%`."
- `land_view` under "My PROPOSALS that fall by point 2": "Sideways: `BOSSES` and `LENGTH` on one row; the reward on one row; no crest; no divider over the reward."
- `land_view` under "My PROPOSALS that fall by point 2": "`LENGTH` and `Longest survived` on one line; the lord's label and bar on one row; the 3 pt air."
- `land_view` under "My PROPOSALS that fall by point 2": "The panel centred beside the route on the iPad and the computer."
- `land_view` under "My PROPOSALS that fall by point 2": "The knight at 30 pt on the phones, with its rules for standing clear of rings and the way."
- `land_view` under "My PROPOSALS that fall by point 2": "The way as straight pieces (the short dash, the bow away from a badge)."
- `land_view` under "My PROPOSALS that fall by point 2": "The cream tick on the cleared seal (the cream number stands: painted so, and G2R-9 point 5)."
- `land_view` under "My PROPOSALS that fall by point 2": "The crown badge on seal 10: asked in OPEN 6."
- `land_view` under "My PROPOSALS that fall by point 2": "They stand: the header over the route only on the sideways phone (point 26); the gold ring for selected and the"
- `land_view` under "My PROPOSALS that fall by point 2": "knight for where the player is (painted so); the padlock beside a locked level's title (painted so); the lock line in"
- `land_view` under "My PROPOSALS that fall by point 2": "START's place (M40, point 30); seals of 52 pt at least, 8 pt apart (F 7); the fog laid by code as `STAND-IN` (K 36);"
- `land_view` under "My PROPOSALS that fall by point 2": "the extra moments (content, not look)."

### leave_prompt (3)

- `leave_prompt 2`: "Composed: Save and leave beside End the run, lines on two rows, Cancel under, in a 640 pt panel (my proposal)."
- `leave_prompt 2`: "PROPOSAL arithmetic: head about 60, Save and leave 52, End the run 48, Cancel 48, two notes at about 15, gaps 32, insets 32: about 300 of 357 pt."
- `leave_prompt` under "After G2R-13 Part 1 (added 10:23 PM MT)": "My proposals (4): 3 (the two choices side by side on the sideways phone) falls at 100% (point 2) and is kept only as the cure where the stack misses; 4 (sized for the room under the banner at all times) is OPEN 8; 1 (focus on Save and leave) and 2 (line under its button, Cancel apart) match the [cut]"

### level_up (11)

- `level_up A1`: "Composed: no panel; the title lies over the HUD's slot rows from y 60 (my PROPOSAL 1). -> One panel under the HUD rows, the banner on its top edge, all parts inside."
- `level_up A4`: "Composed: one row of twelve at 24 pt (49 px computer), dim, no panel (my PROPOSALS 5 and 11). -> Two rows of six in the strip panel at the painted slot size where the height holds; the ladder steps down the slot size before anything else."
- `level_up A5`: "Composed: none (PROPOSAL 11)."
- `level_up A8`: "Composed: one band, three tall cards, tools on a right rail (PROPOSAL 6; LR9 and Screen 4 say three wide rows). -> Rows."
- `level_up A8`: "PROPOSAL: three wide rows, tools on a right rail with their helper lines."
- `level_up A12`: "I found no ruling that names this (UNKNOWN). -> Upright: the panel under the HUD rows keeps level, health, clock, gold and Pause readable (A1)."
- `level_up A12`: "Needs a ruling: is the HUD above or under the dim layer."
- `level_up T10`: "The gold reads better as `this costs a charge`; the lead may want this in G2R-13's button kinds."
- `level_up F4`: "One miss: `hand_held_card` is 11 short, the second state badge widens the name block; with the Held badge as a tab on the edge (A9) I expect it to fit (UNKNOWN until built)."
- `level_up F4`: "A row holds: tile, kind and state tabs, name, element, rank and pips, up to four stat lines in two columns, two foot lines. -> PROPOSAL to rule: sideways phone = three wide rows (LR9) beside a right tool rail, one band over them (title, counter, strip)."
- `level_up` under "My PROPOSALS (numbers of my report list)": "My PROPOSALS (numbers of my report list):"

### loadout (3)

- `loadout 9`: "UNKNOWN whether two fit side by side on the phone at the floors (a 168 pt cell for a 48 pt picture, the name, the longest price `99,999` and BUY): not measured; with BUY under the name it may."
- `loadout 34`: "Gold rim on the equipped tile with the name on it; composed has the glow but no name on the mount tile (my proposal 2)."
- `loadout` under "My proposals against Part 1 point 2": "My proposals against Part 1 point 2:"

### main_menu (14)

- `main_menu M10`: "UNKNOWN which the lead wants; I rebuild to the painting unless told."
- `main_menu M10` (in the rebuild or needs list): "the glow on View victory and LEVEL SELECT iron with a gold word, once the lead says which leads."
- `main_menu` under "My proposals after point 2": "Fall:"
- `main_menu` under "My proposals after point 2": "the doors as the kit's small 40 pt buttons, STABLE and CODEX without icons by choice (M18, M26);"
- `main_menu` under "My proposals after point 2": "LEVEL SELECT at one height in every state (M16);"
- `main_menu` under "My proposals after point 2": "LEVEL SELECT as a gold face where no card stands, unless OPEN 8 keeps it;"
- `main_menu` under "My proposals after point 2": "View victory as a flat row with no gold (M9);"
- `main_menu` under "My proposals after point 2": "the receipt as a row plate with the coin (M7);"
- `main_menu` under "My proposals after point 2": "the sideways card without its strip, unless OPEN 3 keeps it."
- `main_menu` under "My proposals after point 2": "Stand:"
- `main_menu` under "My proposals after point 2": "the lock tooltip over its door (no painting; LR-K6 (3), LR243);"
- `main_menu` under "My proposals after point 2": "the action column that scrolls at the large Text sizes (a cure, point 11);"
- `main_menu` under "My proposals after point 2": "the second tab's dimmed rows and reason line, and the views of N15 (no painting);"
- `main_menu` under "My proposals after point 2": "the computer's column under the lettering with Back as the icon box (painted so; M6)."

### mount_won (10)

- `mount_won` under "Sheets (MEASURED: 8 made; 6 opened, and the three ": "UNKNOWN: whether the lead wants the Round 6 upright design (everything inside one panel) carried to the wide shapes in place of the Round 5 design (the painting to the page's edge)."
- `mount_won A4`: "upright | `CONTINUE` inside the panel's foot, about 284 pt wide | Alone at the page's foot, 361 pt wide (my proposal 9) | B | I take that part of proposal 9 back."
- `mount_won S5`: "UNKNOWN: whether the source holds more pixels."
- `mount_won T3`: "My proposal (art that exists) stands only until they are made"
- `mount_won` under "My proposals against the painting": "The land's painting, darkened, behind the mount's own picture | yes (A3, T3) | K for the art; B for where it stands"
- `mount_won` under "My proposals against the painting": "One name size for all eight mounts on a shape | no (both painted names are one size) | stands"
- `mount_won` under "My proposals against the painting": "`MOUNT WON` on the reveal title plate | yes on three shapes (A5) | B"
- `mount_won` under "My proposals against the painting": "Legend shows Continue and Back | not painted | R (M25, M74)"
- `mount_won` under "My proposals against the painting": "Proposal 9: lone `CONTINUE` at the foot; sideways split | the button yes (A4); the split no (A11) | B; MATCH"
- `mount_won` under "My proposals after point 2": "My proposals after point 2:"

### outfitter (4)

- `outfitter 4`: "Composed: a plate across the top of the preview (my proposal 4, not ruled)."
- `outfitter 9`: "UNKNOWN whether they showed before the 12 pt card inset."
- `outfitter` under "How I would rebuild each B, and what I need": "Achievement task (9): the task on the card where the row card's words column holds it on two lines; else the picture of `locked_look` scrolls so an achievement card is in view and the lead rules whether the lower area may show the task under the focused look's line."
- `outfitter` under "My proposals against Part 1 point 2": "My proposals against Part 1 point 2:"

### pause (4)

- `pause 1`: "Composed: no divider on any shape; on the sideways phone no crest, and the title heads the left column (my proposal of 7:17 PM)."
- `pause 13`: "Need: the lead's word that the icons go (they came from KIT-GAP G5, the family `icon.stat.*`)."
- `pause` under "After G2R-13 Part 1 (added 10:23 PM MT)": "Heights worked out here are PROPOSAL arithmetic from the table, not measures."
- `pause` under "My proposals in `pause.py` (12)": "My proposals in `pause.py` (12):"

### post_revive (3)

- `post_revive A1`: "This is the HUD module's field fixture, which my module shows as it stands (my PROPOSAL: foes stay where the HUD lays them). -> The HUD writer's field at the painted scale."
- `post_revive A1`: "Need: the lead's word to the HUD writer; nothing from the library."
- `post_revive` under "After G2R-13 Part 1 (added 10:23 PM MT)": "My proposals: the aura by code stands only as the STAND-IN for T1."

### refund_confirm (8)

- `refund_confirm` under "The references, and where they are": "UNKNOWN, not opened by me: the earlier prompt tiles the list names (Round 5 UI45-1 m3, UI45-2 m3, UI45-4 m3)."
- `refund_confirm` under "The two upright references disagree (MEASURED)": "PROPOSAL: the prompt family's design is UI80-3 and UI37-1 m3: crest, gold title, rule, centred over a dimmed parent."
- `refund_confirm` under "The two upright references disagree (MEASURED)": "Which stands is the lead's to say."
- `refund_confirm` under "Which reference stands": "Part 1 settles my PROPOSAL of 9:33 PM MT in its favour: every prompt takes the head on the panel (point 20), which is the design of `UI80-3_m3 take 2` and `UI37-1_m3`, not the plain panel of `UI72-3_m3`."
- `refund_confirm` under "My own PROPOSALS": "None of mine departs from the painting here: the prompt is the library's part."
- `refund_confirm` under "My own PROPOSALS": "`focus='cancel'` (the ring starts on CANCEL) is not a matter of look and stays."
- `refund_confirm` under "My own PROPOSALS": "Not done, from my report of 8:43 PM MT, and still so: the moment `refund` uses Save B (9,060 back) by M59; every painting shows Save A."
- `refund_confirm` under "My own PROPOSALS": "The sheet for the painted state is `refund_with_saved_run`."

### remap_keys (7)

- `remap_keys 4`: "PROPOSAL kept."
- `remap_keys 7`: "Row height: painted about 52 pt on the computer and 58 on the iPad; composed 79 and 61 (my PROPOSAL 7 of the first report, for the plate's room)."
- `remap_keys` under "How I would rebuild (each B)": "Counts: B 10, R 1, K 1, F 0, C 0; PROPOSAL kept 1."
- `remap_keys 7`: "My PROPOSAL 7 of the first report (rows of 61 and 79 for the plate's room) falls into point 39."
- `remap_keys 10`: "`section` 26, 39 (points 7, 33); gold capitals, form `rules` or plain, as the Settings rows' head is ruled."
- `remap_keys` under "My PROPOSALS (`scr.propose` in the module)": "My PROPOSALS (`scr.propose` in the module):"
- `remap_keys` under "My PROPOSALS (`scr.propose` in the module)": "Counts unchanged: B 10, R 1, K 1; PROPOSAL kept 1."

### restart_confirm (2)

- `restart_confirm` under "After G2R-13 Part 1 (added 10:23 PM MT)": "My proposal (1): the kept line as a caption ribbon as wide as its words."
- `restart_confirm` under "After G2R-13 Part 1 (added 10:23 PM MT)": "It has no painting and follows R34; it stands until the HUD's notice is ruled in Part 2."

### resume_panel (10)

- `resume_panel` under "My proposals after point 2": "Fall:"
- `resume_panel` under "My proposals after point 2": "the land's plate dark, not gold (P16);"
- `resume_panel` under "My proposals after point 2": "the land in the foot row on the sideways phone (P4), and the 110 pt slots on the wide shapes, unless OPEN 12 keeps them."
- `resume_panel` under "My proposals after point 2": "Stand:"
- `resume_panel` under "My proposals after point 2": "ABANDON at the left, RESUME at the right (point 40; RULINGS-5 L6);"
- `resume_panel` under "My proposals after point 2": "RESUME over ABANDON on the upright phone (painted so);"
- `resume_panel` under "My proposals after point 2": "two rows of three named slots on the upright phone (LR305; P11 is the floor);"
- `resume_panel` under "My proposals after point 2": "`Weapons` and `Relics` from the Codex's keys (words, not look);"
- `resume_panel` under "My proposals after point 2": "the panel of a run that cannot be read, its focus and its reason line (N15; no painting);"
- `resume_panel` under "My proposals after point 2": "the details that scroll at the large Text sizes (a cure)."

### revive_prompt (5)

- `revive_prompt A1`: "My rule `the side away from the nearest foe` put it left; PROPOSAL now: the right side as painted, the left only when the right would cover a boss or a chest."
- `revive_prompt A7`: "Need: the lead's word to the HUD writer."
- `revive_prompt T4`: "UNKNOWN: I found no plan line for it. -> A red ground ring by code under the rider, until it is painted with the fallen pose."
- `revive_prompt T4`: "Need: the lead's word that it stands; then the art order."
- `revive_prompt` under "After G2R-13 Part 1 (added 10:23 PM MT)": "My proposals that fall (point 2): the panel on the side away from the nearest foe (the right, as painted); the one-line rule for the line under the title (Q13)."

### save_notices (2)

- `save_notices 5`: "PROPOSAL: the banner's first action in the gold kind when it is the only way on."
- `save_notices` under "My PROPOSALS": "My PROPOSALS:"

### settings (8)

- `settings A8`: "Save group, phones: Save status, then four large buttons two by two (upright 160 by 74 pt, sideways 234 by 57); all in view | Four tapped rows, full width, 52 pt, words at the left; on the sideways phone the list scrolls and Delete and Credits are out of view | B (my PROPOSAL 1, rows not buttons, [cut]"
- `settings A14`: "`Take over` is gold, the screen's main action | A small iron button | B (PROPOSAL: the banner's one action is gold)"
- `settings A23`: "A focused row glows on every shape, touch too | A ring only where keys or a controller were used last | R (STATED `dk/README.md:45`, `S.shows_focus`; the ruling's number is UNKNOWN to me)"
- `settings A25`: "Upright phone, the label `Effect brightness` (not in the painted scroll position) | Breaks to two lines beside the slider | B (with larger words: label and value on one line, slider under; no reference shows it, PROPOSAL)"
- `settings T6`: "The scene behind the panel (sunset and ruin from Title or Main) | iron floor | K (UNKNOWN to me whether the kit holds the menu scene; no such file in `parts/`)"
- `settings` under "My PROPOSALS under point 2": "Fall: 1 (Export, Import, Delete, Credits as tapped rows); 2 in its look (the status plate with a check mark; the place of `Save code copied.` is OPEN 6); 3 (rows at most 720 pt, rail 200 pt, bar beside the rows); 11 (an arrow mark on tapped rows); 13 (the groups a ring's reach under the header bar: [cut]"
- `settings` under "My PROPOSALS under point 2": "Stand, as they match the painting or no painting shows them: 5 (the steppers of a group equally wide, painted so); 6 (the dimmed rows of the other-tab state carry no reason, painted so); 7 (Screen shake dimmed while Reduce Motion holds it at 0); 9 (the key `menu.settings.save_browser`); 10 [cut]"
- `settings` under "My PROPOSALS under point 2": "Stand under a letter: 4 and 12 (a ring's room at a focused row, only when keys or a controller were used last: F, a ring is not cut); 8 (the legend and where focus starts: R, M25 and LR402)."

### stable (22)

- `stable A1`: "all | Header a thin bar (iPad about 47 pt): title centred, crest at its left, sprigs and gold rules at both sides | Title at the left beside Back, no crest, no rules | B | STATED LOOK.md: LR332 (6) L4 is the lead's to change."
- `stable A7`: "Right column: the preview at full height, legend box under the rows | Nine tiles in one row across the foot; preview a short column; detail line and cloth row under the stall | B | My proposal 3 departs here and I take it back for the computer."
- `stable A9`: "No tabs | Stall, and one list at a time under two tabs (my proposal 1) | C | STATED line 502: `Stall beside one active list at a time`."
- `stable A9`: "PROPOSAL: three columns as painted, tiles 3 by 3 always in view, the six rows scrolling inside the preview's frame (LR304, about 4 in view), no tabs."
- `stable A10`: "upright | Under the stall and the cloth strip: tiles 3 by 3, the no-stats line, the preview with six rows and its legend, all in view | Tiles in a strip that scrolls sideways; cloth row, heading and rows in a frame that scrolls (my proposal 2) | C | STATED line 502: `Stack stall, mount strip and [cut]"
- `stable A10`: "PROPOSAL: the 3 by 3 grid as painted (all nine in view, no sideways scroll; by my sum about 232 pt high, to be proved in the build), then the no-stats line, then the preview frame with about 3 rows in view."
- `stable A17`: "UNKNOWN: I found no line that orders the Stable's rows; the lead rules"
- `stable S10`: "all | `Equipped` in a gold-rimmed pill (stall, cloth strip, Destrier tile) | A gold word on the tile (my proposal 6); a word on the detail line | B | I take proposal 6 back."
- `stable T4`: "all | Stage selector: three round gems at the row's end (iPad about 18 pt across, 27 pt apart), lit gold up to the stage | Three chips lettered 1 2 3, 56 by 36 pt (my proposal 4) | B | Rebuild: three gems with `w.pips`."
- `stable T4`: "PROPOSAL: the row is the one control, a tap steps off, 1, 2, 3, so the gems keep the painted spacing."
- `stable T8`: "all | Back: a gold arrow in a long notched plate | A pale arrow in a square box | K | The header's Back plate, for the lead's kit list"
- `stable` under "My proposals against the painting": "1 sideways tabs | yes (A9) | C, F; replaced by the PROPOSAL in A9 if line 502 is ruled"
- `stable` under "My proposals against the painting": "2 upright: detail line at the foot, cloth row in the scrolling frame, tile strip | yes (A3, A4, A10) | detail line and cloth row B; strip C"
- `stable` under "My proposals against the painting": "3 nine tiles in one row | iPad no; computer yes (A7) | B on the computer"
- `stable` under "My proposals against the painting": "4 stage chips 1 2 3; off line dim | yes (T4, S3) | B"
- `stable` under "My proposals against the painting": "5 mount keeps one size; a tenth of the stall free over it | the size no; the free tenth yes (S1: the painted head is near the top) | B for the head room"
- `stable` under "My proposals against the painting": "6 Equipped as a gold line | yes (S10) | B"
- `stable` under "My proposals against the painting": "7 scrolling rows keep 8 pt from a button or tabs | not seen in the painting | F (8 pt touch gap)"
- `stable` under "My proposals against the painting": "8 selection follows focus | not seen in the painting | stands"
- `stable` under "My proposals against the painting": "9 Mount won | see out/mount_won/look/DIFF.md |"
- `stable` under "My proposals after point 2": "My proposals after point 2:"
- `stable` under "My proposals after point 2": "Not about the look and not named by Part 1, so still a PROPOSAL: 8 (selection follows focus)."

### store (25)

- `store A5`: "Composed: name at the left in 16 pt, the price as a loose line under it, BUY with no price (my PROPOSAL 2, now withdrawn)."
- `store A8`: "PROPOSAL to the lead before I do: Armour has 19 looks and Dyes about 24 (MEASURED in my layouts); at two columns the computer shows 4 of 19."
- `store A8`: "I rebuild to two unless told three."
- `store A10`: "Composed: a strip with the words at the left and the pool note as a line under it (my PROPOSAL 1)."
- `store A15`: "Composed follows the catalogue's rows and names (Knight's Plate owned first, then land sets; my PROPOSAL 4 on order)."
- `store A16`: "Note for the lead: plan line 531 says `exact goal and count`; the key gives the achievement's name, not its goal."
- `store A16`: "One of the two lines should move."
- `store S12`: "Need: none if `body` stays sans by LR241; say so if serif is ruled."
- `store T7`: "Need: kit `tab` face (K if the lead's kit list takes it)."
- `store T9`: "The reference disagrees with the ruling; if the lead lets the painted form stand for the Store I rebuild it (padlock in the status row, full colour)."
- `store S6`: "No size is ruled; I take the frame's height less the name and BUY. | 1"
- `store T14`: "I ask the library for the dark ground the painting shows behind the panes. | 1"
- `store` under "My PROPOSALS after Part 1 (point 2)": "Fall:"
- `store` under "My PROPOSALS after Part 1 (point 2)": "Three columns on the iPad and sideways phone, four on the computer, small cards (PROPOSAL 4 in part, and the three-column proposal of 9:43 PM MT)."
- `store` under "My PROPOSALS after Part 1 (point 2)": "Two columns, as painted."
- `store` under "My PROPOSALS after Part 1 (point 2)": "The locked look of G2R-2 point 5 on cards (greyed, corner padlock, cream name; PROPOSAL 15)."
- `store` under "My PROPOSALS after Part 1 (point 2)": "Point 30 stands in its place."
- `store` under "My PROPOSALS after Part 1 (point 2)": "The medallion at the left with the words at its right, and no name in the preview on the wide shapes."
- `store` under "My PROPOSALS after Part 1 (point 2)": "Centred, as painted."
- `store` under "My PROPOSALS after Part 1 (point 2)": "The tab labels on two lines in equal tabs (by LR244)."
- `store` under "My PROPOSALS after Part 1 (point 2)": "Correction 13: one line, columns by their widest word; two lines stay only as the last cure."
- `store` under "My PROPOSALS after Part 1 (point 2)": "Stay withdrawn: 1 (the found note under the heading), 2 (the price under the name, BUY alone)."
- `store` under "My PROPOSALS after Part 1 (point 2)": "Do not depart from the painting, kept: the key legend (M25); the stock scrolled no further than shows the selected card; the hoof on the plinth; NEW badges; the focus moment; the selection on weapons_found_none."
- `store` under "My PROPOSALS after Part 1 (point 2)": "Wait on an answer: 3 (the short gold line in BUY's place; OPEN 3); a card as high as its words need (OPEN 5)."
- `store` under "My PROPOSALS after Part 1 (point 2)": "Kept only as cures at Text size 125% and 150%, to be counted again after the rebuild (point 11, G2R-5): 5 (one column of row cards at the largest size), 6 (the sideways pane's widths at larger text)."

### teach_captions (8)

- `teach_captions 14`: "Question 22 of the lead's list is open; the strips follow whichever is ruled."
- `teach_captions 26`: "Composed: one gap under the warning banner on iPad and computer (my PROPOSAL of the first report); on the sideways phone two lines under the knight, lying on the lower rim of the ring and on two foes."
- `teach_captions 27`: "I ask to keep it under the banner there: R5 (LR338) sets the fixed stick's centre 103 pt above the bottom edge in the middle of the width, and the floating stick's thumb lands there too, so the painted place lies under the thumb."
- `teach_captions 27`: "Letter R if the lead agrees, else B."
- `teach_captions` under "Asked": "The crest on passing notices: one rule (see found_banner's DIFF)."
- `teach_captions` under "Asked": "Line 27: the first boss lesson on the upright phone, under the banner (mine) or at the foot under the thumb (painted)."
- `teach_captions` under "Asked": "Line 14: waits on question 22."
- `teach_captions` under "My PROPOSALS of the first report, under point 2": "My PROPOSALS of the first report, under point 2:"

### title (10)

- `title T6`: "Mine shows the Title whole with RIDE pressed (my proposal of record)."
- `title T7` (in the rebuild or needs list): "Needs a ruling that the card may cover the rider's ground, since he is his own layer (M5, M7)."
- `title` under "My proposals after point 2": "Fall:"
- `title` under "My proposals after point 2": "the lettering over the rider at the right, and the action at the foot, on the sideways phone (T4);"
- `title` under "My proposals after point 2": "RIDE pressed as the first frame of the fade (T6)."
- `title` under "My proposals after point 2": "Stand:"
- `title` under "My proposals after point 2": "the painting as a marked placeholder with the rider as his own layer (K; M5, M7);"
- `title` under "My proposals after point 2": "MAIN MENU gold alone, iron under a card (painted so);"
- `title` under "My proposals after point 2": "the card's strip as icons with ranks and no names (painted so; M2 is OPEN 6);"
- `title` under "My proposals after point 2": "the dark card of N15 (no painting)."

### upgrades (16)

- `upgrades U-A6`: "My two abreast was a PROPOSAL, never ruled."
- `upgrades U-A8`: "The small REFUND was my PROPOSAL, never ruled."
- `upgrades U-A20`: "One rule for every price in the game would settle it; I ask for it."
- `upgrades U-A10` (in the rebuild or needs list): "drop the discs on the phones and iPad, or keep icons on every shape if the lead rules the computer's icons onto all four."
- `upgrades` under "How I would rebuild each B, and what I need": "At 150% on the sideways phone the card already gives up its price (my PROPOSAL 1 of 8:43 PM MT); with equal buttons inside the card that ladder is measured again after the rebuild."
- `upgrades` under "My own PROPOSALS that depart from the painting and": "The small REFUND beside a wide BUY, under the card on the iron panel."
- `upgrades` under "My own PROPOSALS that depart from the painting and": "The iPad's kinds two abreast with nothing scrolling, and the art window inside the panel."
- `upgrades` under "My own PROPOSALS that depart from the painting and": "The card set left with large pips and `Rank 1 of 5` at its top right, `Now` and `Next` in two columns, the price at its foot; and a card only as tall as its longest content."
- `upgrades` under "My own PROPOSALS that depart from the painting and": "One-line single rows on the phones and iPad, with the description only in the card."
- `upgrades` under "My own PROPOSALS that depart from the painting and": "The computer's REFUND moved into the pane beside BUY, the bank over the card, the note loose under the bank."
- `upgrades` under "My own PROPOSALS that depart from the painting and": "The riveted strip as wide as the list for `SINGLE PURCHASES`."
- `upgrades` under "My own PROPOSALS that depart from the painting and": "The lettered discs on the rows of the phones and iPad, and the coin before every row price there (unless UQ3 is answered the other way)."
- `upgrades` under "My own PROPOSALS that depart from the painting and": "The title at the left after Back (it was L4's, not mine; it goes with point 23)."
- `upgrades` under "PROPOSALS that do not depart from the painting, an": "PROPOSAL 1 of 8:43 PM MT, the sideways card's ladder at Text size 125% and 150%: withdrawn as written, because the card it was measured on is gone."
- `upgrades` under "PROPOSALS that do not depart from the painting, an": "After the rebuild a miss takes G2R-5's cures, then scrolls (point 11); any step is lettered F with its measure."
- `upgrades` under "PROPOSALS that do not depart from the painting, an": "The focus on BUY in `focus_row_buy` and the moment ids and state keys the Store writer's `buy_confirm` uses (`forge_save_a`, `single_selected`; `wallet`, `ranks`, `owned`, `selected`) stay as they are."

### victory (7)

- `victory A4`: "UNKNOWN: I found no plan line that keeps the HUD under Victory. -> The field with no HUD under the panel."
- `victory A4`: "Need: one word from the lead, and `chrome.parent` or `chrome.hud` with the HUD off."
- `victory A7`: "PROPOSAL: before the label, as Round 6 UI62-1 (the newest picture) has it."
- `victory A9`: "The painting's look stands: PROPOSAL, DPS in `small` on the same line after the amount where the row holds it at the longest values, else under the amount inside the same plate."
- `victory A11`: "Composed: the title at the left in one row with the stat plate, no crest, no banner (my PROPOSAL of this afternoon, which I withdraw). -> Centred title with the short banner, the stat plates under it."
- `victory T4`: "Composed: none. -> One design: PROPOSAL the Round 6 strip, seated on the frame's top edge on wide shapes."
- `victory` under "After G2R-13 Part 1 (added 10:23 PM MT)": "My proposals that fall (point 2): the sideways title at the left without a crest (withdrawn); widths by `w.button_w` with a double share for the main button (equal widths first, point 16); Total gold fixed at the foot of the panel (it stands in the gold block, as painted); one column on the [cut]"

### world_map (17)

- `world_map 4`: "Composed: a panel 420 wide and 906 high, 364 by 517 of it a cropped ground picture (my proposal 8)."
- `world_map 8`: "Composed: two rows in a brick (my proposal 5), which leaves no room for a scene; the bar under the map."
- `world_map` under "Size and weight (capital heights in pt; computer i": "Flag: cloth, and with its pole | 69 by 83, 129 high / 73 box | UNKNOWN / 52 box | 30 by 33, 66 high / 52 box | 30 by 58, 70 high or more / 52 box"
- `world_map` under "Size and weight (capital heights in pt; computer i": "Knight, wide by high | about 103 by 116 (read on the sheet, plus or minus 10) / 89.5 by 61.5 | UNKNOWN / 64 by 44 | 69 by 53 / 64 by 44 | about 55 by 78 (sheet) / 64 by 44"
- `world_map` under "Size and weight (capital heights in pt; computer i": "Lock line 1 | 22 (the retired chained plate) / 14.3 | UNKNOWN / 10 | 16.6, 20 / 10 | 13.3 / 10"
- `world_map` under "Size and weight (capital heights in pt; computer i": "Lock line 2 | 20 / 14.3 | UNKNOWN / 10 | 11.6, 14 / 10 | 13 / 10"
- `world_map 23`: "For the lead to rule."
- `world_map 36`: "Selected: a gold glow round the plaque, painted and composed (my proposal 11)."
- `world_map` under "How I would rebuild each B, and what I need": "I withdraw proposal 8."
- `world_map 8` (in the rebuild or needs list): "sideways map back to one row; I withdraw proposal 5."
- `world_map` under "How I would rebuild each B, and what I need": "Need: a `land name` role per shape, and the lead's word on a locked name staying gold."
- `world_map` under "Each B line: the part and the size it will be buil": "3, 25 | Knight on the road beside the flag at the painted size (69 by 53 upright, about 55 by 78 sideways, about 103 by 116 computer; iPad UNKNOWN)."
- `world_map` under "My proposals of 3:53 PM and 8:42 PM against point ": "Fall: 3 (one site arrangement: the flag and the knight leave the plaque), 6 (the pan bar under the map: it goes on the map's foot), 12 (the sideways panel as wide as the longest lock line: it takes the painted 216 pt and the lines wrap as painted)."
- `world_map` under "My proposals of 3:53 PM and 8:42 PM against point ": "Withdrawn, stay withdrawn: 5 (sideways brick), 8 (the panel's picture)."
- `world_map` under "My proposals of 3:53 PM and 8:42 PM against point ": "Stand, no painting shows the case: 7 (a name takes a second line at a larger Text size; point 11), 10 (fully open by rule FX), 13 (a tap on a land in view does not move the map)."
- `world_map` under "My proposals of 3:53 PM and 8:42 PM against point ": "Stands, as painted: 11 (gold glow on the selected plaque)."
- `world_map` under "My proposals of 3:53 PM and 8:42 PM against point ": "In `OPEN.md`: 1 and 9 (a land is always selected; the newly opened land selected), 2 (the iPad's tip across the foot), 4 (the gold count as the current land's second sign)."

## 8. Content corrections (C)

Every line a writer lettered C (the plan corrects the painting's content), in the writer's words (STATED by the file named).

### app_icon (2)

- `app_icon I2`: [C] The first tile of the board is the old picture with rounded grey corners. Composed: left out. `SCREENS-menus.md` lines 408 to 421 (UI9-4, corner edit): the master is a full square with no rounded mask.
- `app_icon I3`: [C] The name under the icon on a home screen (`menu.app.name`). The board: none. The list's entry for this sheet: "the icon and the name under it".

### banish_confirm (1)

- `banish_confirm T4`: [C] Painted iPad sheet shows `Attack speed +6%` and four pips on Whetstone under the prompt; composed takes the numbers from the fixture.

### boss_warning (2)

- `boss_warning 13`: C. The second word is `APPROACHES`. Composed: `LORD`. The plan has no such word (`GAME-PLAN-text.md` `run.boss.kind_*`); Round 5 painted the kind word.
- `boss_warning 14`: Not mine: red danger marks and a boss inside a gold ring during the warning. `SCREENS-run.md` Screen 17: the boss enters at 3.0 s, so its marks cannot show before; C for the field.

### buy_confirm (4)

- `buy_confirm A6`: [C] Upgrade prompt's effect sentence (`Gems and gold come to you from farther away.`). Painted: none. STATED plan line 532: the prompt carries the item's effect. Composed keeps it.
- `buy_confirm A7`: [C] Title's case. Painted `BUY Pyre Nova?`; composed `BUY PYRE NOVA?` by `menu.upgrades.buy_title` (`BUY {item_caps}?`, STATED text file line 461, LR327 and LR331).
- `buy_confirm A6`: Letter: C. Part and size: Stays C (plan line 532). Point: 1.
- `buy_confirm A7`: Letter: C. Part and size: Stays (C by my first letter; the lead names it R) by the key (`BUY {item_caps}?`, LR331 (5) TT5). Point 8's last sentence is struck (correction 12, 10:36 PM MT): capitals stand; the painting differs under R. Point: 8.

### chest (4)

- `chest 16`: C (plan line 1276: "unify ... `TREASURE` banner trim ... no extra inner flourishes"). The peaks' own banner (UI23): a lower plate with sprigs inside it at both sides of the word. Composed: the one banner of every moment. The painting's look that stands is UI22's banner.
- `chest 32`: C (plan line 1191 and 1279: `peak_one` carries the rank change and "exact ... stat tags"). `peak_one`: painted one line (`Damage +14%`), composed two (`Damage +14%`, `Attack speed +17%`).
- `chest 36` [C+B]: C for the faces that differ, B for the look. The peak card. Painted: parchment face on one and three, dark face on five, name on a dark ribbon, rank in a pale pill with a gold rim. Plan line 1276: "item tile frames (one consistent frame style matching `LR8`) across all four sheets". Composed: the plain dark frame.
- `chest 36` [C+B] (continued): The look that stands, PROPOSAL: the summary's card (item 41) with the seal of item 35 and a foot of name and rank.
- `chest 46`: C (plan lines 459 and 1279, DR-10: "exact stat-tag lines on each item tile in Moment 5"). Painted: rank and one stat line. Composed: rank and every line (up to four). They stay, in the painted card's look.

### codex_armoury (2)

- `codex_armoury W8`: [C] `later_reveal`, the fusion group. Painted under Pyre Nova: Knight's Lance + Iron Bulwark to Unbroken Charge, which is not Pyre Nova's fusion. Ours: Pyre Nova's own pair. SM 483 keeps Knight's Lance + Iron Bulwark in the fusion section (ours: `sections_scrolled`). The painted group's look stands.
- `codex_armoury W9`: [C] Sideways `later_reveal` take: a line `Revealed: 12 / 15 Fusions (80%)`. No key holds it; not drawn.

### codex_bestiary (4)

- `codex_bestiary G5`: [C] Land names. Painted: Sunken Marshes, Ashen Waste, Highdawn Terrace on the phones and iPad. Ours: the catalogue's names (Blackwood Weald, Blighted Mire, Scorched Wastes), as the computer painting has them.
- `codex_bestiary E3`: [C] `Found in {land}` and `SLAIN -`. Painted: the land's name alone, no tally. The plan's keys (`menu.codex.lands`, `menu.codex.slain`); the tally is a dash (FX, M72). Rebuild places them as the painted land line: the land in capitals, the tally small beside it.
- `codex_bestiary L2`: [C] Bodies. Painted: three bodies, each named. Ours: every body of the land, unmet ones dark and unnamed (the list: "A land page: the bodies of one land"; SM 484). Rebuild keeps all bodies and gives each met body its name under its tile, as painted.
- `codex_bestiary V2`: [C] Class plate on a lord. Not painted; ours keeps it (the plan's class keys stand on every entry). Rebuild places it inside the name panel.

### controller_lost (1)

- `controller_lost 14`: C. HUD under it. Reference shows Health 120 / 150; composed 79 / 100 (fixture seed 20015 at 07:42). Not mine.

### credits (1)

- `credits C10`: [C] Scrollbar at the right of the well. Painted: a track with a thumb. Composed: none. M78: "the title over an empty panel"; the list gives the scroll to "the credit names, once there are any". A thumb over nothing tells the player there is more to read.

### defeat (2)

- `defeat A10`: [C] `{dps} DPS` is not painted; the plan adds it (`GAME-PLAN-text.md` line 280). The painting's look stands: PROPOSAL, DPS in `small` on the same line after the amount where the row holds it at the longest values, else under the amount inside the same plate.
- `defeat A13`: [C] The first-buy hint on the upright phone. Painted: a second line inside the UPGRADES plate. LR318: "on its own line beside the UPGRADES button, outside the button's plate". The plan stands.

### evolution (1)

- `evolution E45` [B+C]: The mount line. Reference: a gold-rimmed dark pill with a wing icon and gold words, one line. Composed: a 48 by 37 mount cut-out and 12 pt gold words, no pill. B for the pill (-> `pill.dark` holding cut-out and words).
- `evolution E45` [B+C] (continued): The cut-out in place of the wing: C if Screen 21's line holds here (`Put two distinct cut-outs next to the named stages`, SCREENS-run Screen 21); UNKNOWN for Screen 9, so I ask.

### evolve_fuse_choice (1)

- `evolve_fuse_choice C9`: The mount line, one change. Reference: a wing icon and gold words on one line across the card under a rule; no mount picture. Composed: a 48 by 37 mount cut-out under the picture, words at its right. C (SCREENS-run Screen 21: `Put two distinct cut-outs next to the named stages`): the cut-out stands.
- `evolve_fuse_choice C9` (continued): Its place B: -> on one line across the card, cut-out then words, under a rule.

### hud (3)

- `hud A9`: Shape: upright. Reference: a small chest plate under the Phase tag. Composed: chest and arrow in a 32 pt box on the screen's right edge, at the chest's height. Letter: C: the plan's guide arrow stands on the screen's edge toward the chest (LR-K10 (4)).
- `hud A14`: Shape: iPad, computer. Reference: second slot row flattened (iPad 21 pt high) or cut off (computer). Composed: two full rows of six. Letter: C: LR10, two rows of six. The painting is a fault here.
- `hud A15`: Shape: all. Reference: no hit number. Composed: a sample hit number (164) by the lord. Letter: C: the state shows Damage numbers, big hits only, the plan's default; values are samples (my PROPOSAL 7).

### import_save (2)

- `import_save 7`: C. Entry view: painted has no line `Paste your save code here.`; composed has it over the box (M28, LR405).
- `import_save 8`: C. Entry view buttons: painted CANCEL and a dimmed IMPORT; composed CANCEL and CONTINUE, dimmed while the box is empty (M28: two steps).

### land_rules (2)

- `land_rules 15`: C. Upright lands 4 to 6 and sideways lands 4, 5, 6, 8 carry the caption on a plain rectangle in a plain serif: a correction stamped on the painting (the words were changed), not a design. The plate of lands 2, 3 and 7 carries over; the larger type is counted in line 9.
- `land_rules 15` (continued): The Round 5 tiles of land 3 show older words (`A hit can leave a second pool...`); the text file's line stands.
- `land_rules 15`: C stays.

### level_up (2)

- `level_up T15`: [C] Skip on the found-loan hand: painted `+8 XP`. Composed `+1 XP` (R19, LR234).
- `level_up T16`: [C] Painted `Whestone` on the sideways sheet; composed takes the name from the catalogue.

### loadout (1)

- `loadout 31`: C. Painted starters that are not owned carry a padlock. STATED `SCREENS-menus.md:481`: coin and price, no lock; composed so. Round 5 moment 2 paints the starters at 400; the plan says 200.

### main_menu (1)

- `main_menu M28`: [C] Rank marks on the card: painted one to three stars; the plan has five ranks and LR305 asks five pips. The count stays. Where they stand (in the tile's foot, not under it) is B, as Title T22.

### outfitter (4)

- `outfitter 10`: C. The reference focuses Lion Knight; composed focuses Old Legion. STATED: the plan's Store line names Old Legion as an available look; the moment asks only for a locked Store look.
- `outfitter 13` [C+B]: C for names, B for the tile. Looks: six columns by two rows of bust tiles about 84 by 92 pt, no names. Composed: three columns of 135 pt cards with names, 1.5 rows seen. STATED line 486: every card carries its name at 16 pt.
- `outfitter 17` [C+B]: C for names, B for the tile. Looks: four columns of square bust tiles about 138 pt, three rows seen. Composed: three columns of cards 161 by 115 pt with names.
- `outfitter 30`: C. Round 5 paints the nameplate gold on the sideways phone. STATED line 486: "a dark-iron nameplate, never styled like a gold primary button".

### pause (3)

- `pause 2`: C. Numbers plate. Reference: three cells (Time, Gold so far, Kills). Composed: four, with Hits taken (`run.pause.stat_hits`; RULINGS-6 R29). The plate's look still stands.
- `pause 4`: C. Build row, weapons. Composed adds a `Damage dealt` line (`run.pause.stat_damage`; SCREENS-run.md 1294: `live damage dealt this run for weapons`). Reference has none.
- `pause 8`: C. Actions, upright Stats reference (`UI61-3 take 2`): three stacked full-width buttons, the third `ABANDON RUN`, no numbers plate, no HUD. Composed keeps the plan's four actions and the plate (SCREENS-run.md Screen 12; R33).

### resume_panel (2)

- `resume_panel P19`: [C] Rank count: painted one to three stars; the plan has five ranks (LR305 asks five pips). The count stays.
- `resume_panel P20`: [C] The iron button's word: painted `ABANDON RUN` on the upright phone; the key gives `ABANDON` (M10, LR387; the sideways painting agrees).

### settings (1)

- `settings A11`: Reference: From Pause: Import and Delete dimmed, no reason. Composed: The line `Not during a run. Open Settings from the main menu.` under Delete. Letter: C (M19, LR396; rule DR).

### stable (5)

- `stable A5`: Shape: all. Reference: The stall keeps the Destrier while the locked Giant Boar tile is selected. Composed: The stall shows the selected Giant Boar, darkened, with a padlock. Letter: C. Reason, or how I rebuild and what I need: STATED SCREENS-menus.md line 545: the locked mount selected `is drawn darkened with the padlock`.
- `stable A6` [C+B]: Shape: all. Reference: No turn arrows, no plinth: the mount stands on the stall's straw. Composed: Two turn arrows in the stall's lower corners, a plinth mark. Letter: C. Reason, or how I rebuild and what I need: STATED line 509: the plinth turns in the Stable, arrows step 45 degrees. B inside it: the plinth is the stall's floor, not a slab.
- `stable A9` [C+F]: Shape: sideways. Reference: Three columns in view at once: stall with cloth strip; 3 by 3 tiles, no-stats line, lock plate; preview with six rows. No tabs. Composed: Stall, and one list at a time under two tabs (my proposal 1). Letter: C. Reason, or how I rebuild and what I need: STATED line 502: `Stall beside one active list at a time`.
- `stable A9` [C+F] (continued): F as well: the painted rows are about 41 pt high; six at the 48 pt touch floor are 288 pt, with the heading about 328, and the body is 301 pt. PROPOSAL: three columns as painted, tiles 3 by 3 always in view, the six rows scrolling inside the preview's frame (LR304, about 4 in view), no tabs.
- `stable A9` [C+F] (continued): It needs line 502's `one active list at a time` ruled away.
- `stable A10` [C+F]: Shape: upright. Reference: Under the stall and the cloth strip: tiles 3 by 3, the no-stats line, the preview with six rows and its legend, all in view. Composed: Tiles in a strip that scrolls sideways; cloth row, heading and rows in a frame that scrolls (my proposal 2). Letter: C.
- `stable A10` [C+F] (continued): Reason, or how I rebuild and what I need: STATED line 502: `Stack stall, mount strip and mutation details`; the rows scroll inside a fixed frame (LR304). F as well: the painted rows are about 17 pt high and the legend about 9 pt; the floors are 48 pt touch and 11 pt type. PROPOSAL: the 3 by 3 grid as painted (all nine in view, no sideways scroll;
- `stable A10` [C+F] (continued): by my sum about 232 pt high, to be proved in the build), then the no-stats line, then the preview frame with about 3 rows in view. It needs `mount strip` read as the grid.
- `stable A17`: Shape: all. Reference: Rows in the order Fire, Storm, Steel, Frost, Holy, Blight. Composed: Fire, Storm, Steel, Blight, Frost, Holy. Letter: C. Reason, or how I rebuild and what I need: STATED GAME-PLAN-text.md line 71 lists the elements in my order. UNKNOWN: I found no line that orders the Stable's rows; the lead rules.

### store (4)

- `store A14`: [C] Starters in view. Painted Weapons shows two starters (Greatsword, Knight's Lance); the plan has four (STATED `SCREENS-menus.md` line 62: the Greatsword free and three bought with gold). Composed shows four.
- `store A15`: [C] Stock order and names. Painted Armour starts with Tourney Champion, Old Legion, Borderland Keep, Crowned Marshal; painted Dyes shows `Patterned Damascus steel`, `Obsidian Ember dye`. Composed follows the catalogue's rows and names (Knight's Plate owned first, then land sets; my PROPOSAL 4 on order).
- `store A16`: [C] Achievement line. Painted: `ACHIEVEMENT`, then the goal as a sentence and the count (`Win all 80 levels. • 9 of 80`). Composed: `Dawnbringer: 9 of 80` by `menu.store.achievement_task` (`{achievement}: {done} of {count}`, STATED text file line 481). Note for the lead: plan line 531 says `exact goal and count`;
- `store A16` (continued): the key gives the achievement's name, not its goal. One of the two lines should move.
- `store A17`: [C] Computer name plate's second line `Plate armour set • Cosmetic look`. No key in the text file holds it. Composed has none.

### teach_captions (1)

- `teach_captions 15`: C. The iPad and sideways tiles show Level 21, Pyre Nova and older words for the tools lesson; the plan's first hand (level 2, `run.teach.first_card_tools` as it reads now) stands.

### title (1)

- `title T21`: [C] Rank marks: painted one to three small stars. The plan has five ranks; LR305 and M2 (LR379) ask five pips. The count stays; the look moves by T22.

### upgrades (4)

- `upgrades U-C1`: [C] Maxed row. Painted: `5/5` in the price's place (phones, iPad); the computer keeps `1,600` on a maxed row. Composed: five filled pips, no price, no `5/5`. No key holds `5/5` (words by key only); a maxed rank has no price (`SCREENS-menus.md:478`).
- `upgrades U-C2`: [C] Rank 0 prices, computer m4. Painted: `2,800` and the like beside empty pips. Composed: `280` and the like, the first rank's prices (BALANCE; LR58).
- `upgrades U-C3`: [C] Wallet mark. Painted (Round 6): a diamond. Composed: the gold coin (`SCREENS-menus.md:139`, "Gold is correct"; Round 5 computer painted coins).
- `upgrades U-C4`: [C] Selected row in `forge_save_a`. Painted: MIGHT, short of gold. Composed: Pickup range at 1,600 with BUY live (the list's numbers, `SCREENS-menus.md:464`). The painted state is my `short_gold`.

### victory (1)

- `victory A9`: [C] `{dps} DPS` is not painted. The plan adds it (`GAME-PLAN-text.md` line 280: "Optional value in the existing results row when known"). The painting's look stands: PROPOSAL, DPS in `small` on the same line after the amount where the row holds it at the longest values, else under the amount inside the same plate.

### world_map (2)

- `world_map 20`: C. UI81 paints the same red sunburst flag on all eight lands and no knight. The plan: eight lord flags, never the sunburst on all eight (`SCREENS-menus.md:479`, 603; M36), and the knight is drawn (M35).
- `world_map 21`: C. UI81 writes `0/10` under a land that is locked and shows it lit. The plan's content stands (counts and locks from the save); the lit, sun-rayed look of the newly opened Weald is the painting's and is wanted (line 34).

Screens whose file has no line lettered C (MEASURED by my reading of the letters):

- abandon_confirm, boss_bar, campaign_ending, codex_achievements, delete_save, end_run_confirm, found_banner, fusion, kit_swatch, land_view, leave_prompt, mount_won, post_revive, refund_confirm, remap_keys, restart_confirm, revive_prompt, save_notices

## 9. Arrangement, per screen and shape

Each line is one arrangement line of a DIFF.md, in the writer's words (STATED by the file named): what the painting has and what the composed screen has. I kept the part before the writer's `Rebuild` or `Need` and cut any line to about 240 characters; `[cut here]` marks it. Lines the writer marked MATCH are left out.
The shape named in front of a line is the shape the writer's line names (MEASURED: read from the line's first words); `not said` means the line names none, which in most files means every shape.

### abandon_confirm

- not said | `abandon_confirm A1` [R]: Buttons: painted CANCEL over CONFIRM, each the prompt's width. Mine side by side, 157.5 pt each: RULINGS-5 L5 (side by side when the words fit, else stacked). [cut here; the rest is in the line]
- not said | `abandon_confirm A2` [B]: The prompt's size: painted about 346 by 374 pt, a tall plate at the view's centre. Mine 361 by about 183, a low band.

### app_icon

- not said | `app_icon I1` [B]: Exports shown. The board shows 17 tiles (MEASURED: captions read on a crop of the board at full size); composed shows 9. [cut here; the rest is in the line]
- not said | `app_icon I1b` [B]: The small icon on two grounds. The board shows 60 and 32 px on dark `#0E0E10` and on light `#F2F2F7`. Composed: one home-screen icon on the dark floor only; nothing shows how the dark field reads on a light home screen.
- not said | `app_icon I2` [C]: The first tile of the board is the old picture with rounded grey corners. Composed: left out. `SCREENS-menus.md` lines 408 to 421 (UI9-4, corner edit): the master is a full square with no rounded mask.
- not said | `app_icon I3` [C]: The name under the icon on a home screen (`menu.app.name`). The board: none. The list's entry for this sheet: "the icon and the name under it".
- not said | `app_icon I4` [R]: Safe-zone rings on the cuts (Google Play 30%, maskable radius 40%, Android 66 of 108). The board: none. They are the plan's own numbers (`SCREENS-menus.md` lines 408 to 421); [cut here; the rest is in the line]

### banish_confirm

- not said | `banish_confirm A2` [B]: The hand under the prompt: painted at full strength. Composed: strong dim and blur; the hand cannot be read.
- not said | `banish_confirm A3` [R]: Button order: painted Banish left, Cancel right. Composed Cancel left and in focus, Banish right (R21, LR354).
- not said | `banish_confirm A5` [B]: Title: painted centred with a divider under it (rule with a centre star). Composed: centred, no divider.
- upright | `banish_confirm A4` [B]: Item picture: painted large (about 67 pt upright), free on the panel, a thin gold rule between it and the words. Composed: a 47 pt tile, no rule.
- upright, sideways, iPad, computer | `banish_confirm A1` [B]: Place and size: the painted panel lies over the middle of the hand, so the card that is banished and its neighbours stay in view. Upright: as wide as the hand (about 333 by 196 pt). iPad about 407 by 257, composed about 347 by 227. [cut here; the rest is in the line]

### boss_bar

- not said | `boss_bar 5` [B]: Runner gate clock: painted, the gate icon and the pause mark both stand at the left end, joined to the track; the row is as wide as the health bar and touches it. [cut here; the rest is in the line]
- not said | `boss_bar 6` [B]: Escaping: painted, the word stands inside the gate clock's own dark track, between two pairs of chevrons, the gate icon at the left. Composed: a red swallow-tail ribbon beside a round tile (my PROPOSAL 5, to be dropped).
- not said | `boss_bar 8` [B]: The block is tighter in the painting: no gaps between plate, bar and under-row. Composed leaves 6 to 8 pt between each.
- upright | `boss_bar 1` [R]: Upright: the painted block stands right of the slots under the Gold and Kill boxes (x 158 to 385, y 80 to 142). Composed: under the slots, across the width (x 24 to 369, y 168 to 250). [cut here; the rest is in the line]
- upright | `boss_bar 2` [B]: Upright, Giant, Dread, Runner, Twin (m2 to m7): painted, the name and the health bar share one framed panel, the name inside above the bar. Composed: a pointed name plate and a separate bar under it.
- sideways, iPad, computer | `boss_bar 3` [B]: Sideways, iPad, computer: painted, the name plate sits on the bar and touches it, and is about 0.85 of the bar's width whatever the name. Composed: the plate is as wide as its name needs (about half the bar), 6 pt clear of the bar.
- sideways, iPad, computer | `boss_bar 4` [B]: The bar's length: painted 223 pt sideways and 625 px on the computer; composed 300 and 760. The iPad is close (400, 420). The painted bar is shorter and thicker.

### boss_warning

- not said | `boss_warning 1` [R]: The two lines: painted, the name above and the kind word under it. Composed: the kind word above the name. RULINGS-6 R12 (LR345): `the kind word on its own row above the name`. [cut here; the rest is in the line]
- upright | `boss_warning 2` [R]: Upright: the painted banner stands right of the slots under the Gold box (x 170 to 379, y 77 to 130). Composed: centred under the slots (x 71 to 321, y 168 to 220), in the HUD's `warning` room. [cut here; the rest is in the line]
- upright | `boss_warning 4` [R]: Upright width, 250 against the painted 209: the swallow-tail ends of `banner.danger` take about 38 pt each (0.73 of the plate's height, read from the piece); the painted plate's cut corners take about 15. It follows difference 9.
- upright | `boss_warning 4b` [F]: The longest name, `DREAD GOLD-THIEF ON A SAND STRIDER`, is 323 pt wide at 16 pt (`dk.measure.width`, style `heading`) and the upright design box is 361 pt: it takes two lines of 165 pt and the banner grows to 361 by 71 (STATED [cut here; the rest is in the line]

### buy_confirm

- all shapes | `buy_confirm A1` [B]: The item's picture and the price. Painted (UI80, all shapes): a parchment picture tile about 94 pt across at the left with the price in a riveted pill at its right; on the wide shapes the title stands at the tile's right, over the pill. [cut here; the rest is in the line]
- not said | `buy_confirm A6` [C]: Upgrade prompt's effect sentence (`Gems and gold come to you from farther away.`). Painted: none. STATED plan line 532: the prompt carries the item's effect. Composed keeps it.
- not said | `buy_confirm A7` [C]: Title's case. Painted `BUY Pyre Nova?`; composed `BUY PYRE NOVA?` by `menu.upgrades.buy_title` (`BUY {item_caps}?`, STATED text file line 461, LR327 and LR331).
- not said | `buy_confirm A8` [R]: The parent behind the prompt. Painted Loadout proofs (UI73-3, UI38) show the parent sharp and barely dimmed; UI80 shows it dimmed. Composed: black at 60% with a 3 pt blur (STATED KIT-RULINGS line 32, LR235).
- not said | `buy_confirm A9` [R]: Focus. Painted: BUY glows on every prompt. Composed: CANCEL holds the focus ring for a weapon or look, BUY for an upgrade (STATED M56).
- upright | `buy_confirm A2` [B]: Body lines. Painted: centred, each sentence on its own line where it fits, a thin rule between the pool note and the refund line on the upright phone. [cut here; the rest is in the line]
- iPad | `buy_confirm A5` [B]: Upgrade prompt, Now and Next (upgrade_rank). Painted: two framed plates side by side, label over a large value, an arrow between them on the iPad; then the price pill; then the refund line. [cut here; the rest is in the line]
- iPad, computer | `buy_confirm A3` [B]: Panel width on the wide shapes. Painted: about 1060 pt wide on the computer, 635 pt on the iPad, 470 pt on the sideways phone; composed about 500, 360 and 356 pt. The composed panel is a phone panel dropped on a large screen. [cut here; the rest is in the line]
- iPad, computer | `buy_confirm A4` [R]: Place on the screen. Painted: upper middle on the iPad and computer. Composed: centred. STATED M58: one layout; the library centres every prompt. Not rebuilt unless G2R-13 moves prompts.

### campaign_ending

- all shapes | `campaign_ending E1` [R]: Back arrow. Painted: a gold arrow on an iron plate at the top left on all four shapes (60 by 45, 66 by 45, 80 by 64 pt; 142 by 87 px). Composed: none. [cut here; the rest is in the line]
- sideways | `campaign_ending E2` [B]: Sideways phone. Painted: crest, title, divider and CONTINUE are one group in the right half, centred in height, the button directly under the divider. [cut here; the rest is in the line]
- iPad, computer | `campaign_ending E3` [B]: Computer and iPad. Painted: the lettering hangs from the top edge, the seal breaking the frame (crest top about 15 px down on the computer, MEASURED off the sheet). Composed: the crest starts about 68 px down. [cut here; the rest is in the line]
- computer | `campaign_ending E4` [R]: Computer legend (`Enter` CONTINUE, `Esc` BACK) at the foot left. Painted: none. M25 (LR402): key caps show when a keyboard is the device last used.

### chest

- not said | `chest 2` [B]: (not my part: the shared run underlay). The run under the panel. Painted: field and HUD dimmed and sharp, HUD words readable. Composed: blurred.
- not said | `chest 3` [R]: (plan `SCREENS-run.md` line 1278, LR144: "at the bottom left inside the safe box"). Skip on the three peaks. Painted (UI23): beside the chest, nearer the middle, level with the chest. Composed: lower left corner, as painted on UI22. [cut here; the rest is in the line]
- not said | `chest 31` [B]: , and it is my fault. What a peak card says. Painted three and five: name and rank only. Plan line 1279 says the same: "On `UI13-3` (3 items) and `UI13-4` (5 items ...), add compact name and `Rank X to Y` plates". [cut here; the rest is in the line]
- not said | `chest 32` [C]: (plan line 1191 and 1279: `peak_one` carries the rank change and "exact ... stat tags"). `peak_one`: painted one line (`Damage +14%`), composed two (`Damage +14%`, `Attack speed +17%`).
- not said | `chest 44` [R]: (R22, LR355). The reason line under a dimmed Redraw (`Used this run`). Painted: none.
- not said | `chest 45` [R]: (R23, LR356). `War chest: +300` under the number; the overflow line in the place of the rank line. Painted: none.
- not said | `chest 46` [C]: (plan lines 459 and 1279, DR-10: "exact stat-tag lines on each item tile in Moment 5"). Painted: rank and one stat line. Composed: rank and every line (up to four). They stay, in the painted card's look.
- upright | `chest 23` [B]: `burst`: the three items. Painted: a fan rising from the chest, lance low left, sword high in the middle, spur right, about 250 pt across and 230 high on upright, each on its own stream of light. [cut here; the rest is in the line]
- upright | `chest 28` [B]: `peak_three` and `peak_five` upright. Painted: cards two and one (about 120 x 139 pt), and two, two and one (about 100 x 106). Composed: three and five rows 361 pt wide (five: 71 to 80 high).
- upright | `chest 37` [B]: , the largest. Upright: the cards. Painted: three tall cards two and one, about 131 x 168 pt, 26 pt apart. Composed: three rows 361 pt wide (119, 94, 94 high). [cut here; the rest is in the line]
- upright | `chest 41` [F]: , with a nearer answer to be ruled. Upright foot row with Redraw. Painted: Redraw, Collect and gold in one row (about 119 + 128 + 103 pt and two gaps: about 370 pt, from x 12 to 381, outside the page's 16 to 377). [cut here; the rest is in the line]
- sideways | `chest 38` [B]: Sideways: the cards. Painted: three cards about 120 x 128 pt, 21 pt apart, a row about 402 pt wide in the middle, chest under them. Composed: three tiles 200 x 219, 8 pt apart, a row 616 pt wide, and a chest stub 63 x 52.
- sideways | `chest 42` [B]: Sideways foot row. Painted: Redraw and Collect a pair in the middle under the chest, gold at the right and raised. [cut here; the rest is in the line]
- sideways, iPad, computer | `chest 24` [B]: `lock_in` on sideways, iPad and computer: how the tiles stand. Painted: three tiles close together (gaps about 30 pt sideways, 40 iPad), their feet on the chest's lid. [cut here; the rest is in the line]
- sideways, iPad, computer | `chest 29` [B]: `peak_five` on iPad, sideways, computer. Painted: iPad three and two; sideways and computer five in an arc, the outer cards lower and turned a little. Composed: iPad five in a level row (188.5 x 219 each); [cut here; the rest is in the line]
- sideways, computer | `chest 30` [B]: `peak_three` on sideways and computer. Painted: three cards about 115 x 134 pt in a close row (computer: the outer two turned a little), chest large under them. Composed sideways: three tiles 200 x 219, chest 63 x 52.
- sideways, iPad, computer | `chest 40` [B]: The chest and the cards. Painted: the chest stands right under the cards, its lid behind their lower edge on sideways, iPad and computer, its base behind the top of the foot buttons. [cut here; the rest is in the line]
- iPad, computer | `chest 1` [B]: Where the banner stands on iPad and computer. Painted: crest top about 78 pt (iPad) and 120 px (computer), the plate in the HUD's band between its left and right groups. [cut here; the rest is in the line]
- iPad, computer | `chest 39` [B]: iPad and computer: card size and gaps. Painted about 199 x 257 pt with gaps about 27 (iPad), about 315 x 383 px with gaps about 45 (computer). Composed 200 x 219 with gaps 8, and 280 x 310 with gaps 11; [cut here; the rest is in the line]

### codex_achievements

- not said | `codex_achievements S1` [B]: Header. Painted: one riveted iron plate, Back at the left, the crest (wax seal on laurel) and CODEX in gold beside it. Ours: a plain bar, Back, CODEX at the left, no crest (STATED LR332 (6) L4, which the lead says G2R-13 changes).
- not said | `codex_achievements S4` [R]: Wallet pill at the header's right end. Not painted; ours has it. WL (RULINGS-6 Part 3 head).
- all shapes | `codex_achievements A3` [B]: Row order, all shapes. Painted, left to right: round emblem, a vertical divider, a middle column (name, task, bar, count under the bar on the upright phone or inside the bar on iPad and computer), the prize picture tile, then `Reward:` [cut here; the rest is in the line]
- upright | `codex_achievements S3` [F]: Tabs on the upright phone, Armoury only. Painted (UI77-1): CODEX and the three tabs share the header row. Ours: tabs in their own row (as painted on UI78-3 and UI79-3). [cut here; the rest is in the line]
- upright | `codex_achievements S5` [B]: The count (`0 of 9`, `5 of 176 met`). Painted: in the header's right end on the upright phone, at the end of the tab row on wide shapes. Ours: wide shapes as painted; [cut here; the rest is in the line]
- upright | `codex_achievements A1` [F]: Upright phone, rows in view. Painted: all nine rows in view, about 75 pt each (sheet: 864 px for nine rows at 1.282 px per pt), with the task lines near 10 pt. Ours scrolls (M73: nine tasks scroll in a fixed frame). [cut here; the rest is in the line]
- upright | `codex_achievements A2` [B]: Upright phone, row height. Ours: rows of 143 to 169 pt, four in view.
- sideways | `codex_achievements A4` [B]: Sideways phone, the list. Painted: two columns of short rows (five and four) beside the pane. Ours: one column, three rows in view.
- sideways | `codex_achievements A5` [F]: Sideways phone, nine in view. Painted task lines are about 8 pt (floor 11). With the tabs in the header row the body is about 300 pt: four rows of 64 pt per column, eight of nine in view at best.
- sideways | `codex_achievements A6` [B]: Sideways phone, the pane. Painted: the prize large (about 150 pt), a laurel with a padlock under it, the name, the task, a wide bar with `3 of 80` inside, a gold `Reward:` plate at the foot. [cut here; the rest is in the line]
- sideways | `codex_achievements A9` [B]: The first row. Painted: Dawnbringer wears a gold ring on every shape. Ours: a ring on the sideways phone only, where the row fills the pane. UNKNOWN whether the painted ring is a choice or focus; [cut here; the rest is in the line]
- sideways, iPad, computer | `codex_achievements S2` [B]: Tabs on the sideways phone, iPad and computer. Painted: the three tabs stand in the header's row, right of CODEX. Ours: a row of their own under the header (56 pt of the sideways phone's 390).
- iPad | `codex_achievements A7` [B]: iPad. Painted: two columns, all nine in view, rows about 126 pt. Ours: two columns, rows about 172 pt, three and a half in view, scrolls.
- computer | `codex_achievements A8` [B]: Computer. Both: two columns, nine in view. Ours: flat rows with a void between the task and the tile, short bar, small type.

### codex_armoury

- not said | `codex_armoury W1` [B]: Sections. Painted: a row of four sub-tabs (Weapons, Evolved Forms, Relics, Fusions) over one grid that shows the chosen section. [cut here; the rest is in the line]
- all shapes | `codex_armoury W2` [B]: Grid columns. Painted: five columns of large cells on every shape, three rows in view. Ours: five on the upright phone, four on the sideways phone, six on iPad and computer, with section strips between.
- wide shapes (sideways, iPad, computer) | `codex_armoury W3` [B]: Split on wide shapes. Painted: grid panel and detail panel each about half the width and the full body height. Ours: on the computer the detail holds two short groups and a void under them; on the sideways phone the grid is 45%.
- not said | `codex_armoury W4` [B]: Detail head. Painted: picture tile at the left; name, a rule, the material pill under the name, the description. Ours: the material pill above the name, no rule. Rebuild to the painted order. [cut here; the rest is in the line]
- not said | `codex_armoury W5` [B]: Recipe group. Painted: a boxed group with its heading pill on the top edge; three tiles with a gold plus and arrow; a name under each tile; [cut here; the rest is in the line]
- not said | `codex_armoury W6` [B]: `early`, the chosen entry. Painted: Greatsword chosen, its recipe lit (Greatsword + Whetstone to Crimson Oath), and under it a dark card `Not yet found` over `Found on Borderland Keep • Level 5`. [cut here; the rest is in the line]
- not said | `codex_armoury W7` [B]: `later_reveal`, the recipe. Painted: Pyre Nova + Hourglass to Pyre of Kings, all three lit and named. Ours: the relic lit, the result dark with `Not yet found` and the general hint. [cut here; the rest is in the line]
- not said | `codex_armoury W8` [C]: `later_reveal`, the fusion group. Painted under Pyre Nova: Knight's Lance + Iron Bulwark to Unbroken Charge, which is not Pyre Nova's fusion. Ours: Pyre Nova's own pair. [cut here; the rest is in the line]
- not said | `codex_armoury W10` [B]: The revealed weapon's line. Painted: `Revealed. Buy it in the Store or Loadout.` in a pill plate under the description. Ours: a gold line with a coin.
- not said | `codex_armoury W11` [B]: Revealed cells. Painted: Pyre Nova and Rune Stones lit, no mark. Ours: lit with a coin at the corner (my PROPOSAL, so a revealed thing differs from an owned one).
- sideways | `codex_armoury W9` [C]: Sideways `later_reveal` take: a line `Revealed: 12 / 15 Fusions (80%)`. No key holds it; not drawn.

### codex_bestiary

- not said | `codex_bestiary E2` [B]: Text panel. Painted, top to bottom and centred: crest, name, rule with a diamond, the land's name in capitals, the lore, then the class plate straight under the lore. [cut here; the rest is in the line]
- not said | `codex_bestiary E3` [C]: `Found in {land}` and `SLAIN -`. Painted: the land's name alone, no tally. The plan's keys (`menu.codex.lands`, `menu.codex.slain`); the tally is a dash (FX, M72). [cut here; the rest is in the line]
- not said | `codex_bestiary E6` [B]: `land_rule_entry`. Painted: one plate row between the lore and the class plate, an amber `LAND RULE` pill and the rule's name. Ours: a heading strip, the rule's name, the rule's sentence.
- not said | `codex_bestiary E7` [B]: `elite_entry`. Painted: two riveted attack plates side by side across the panel, about 40 pt high, words about 17 pt. Ours: two small pills at about 12 pt.
- upright | `codex_bestiary E1` [B]: Picture. Painted: a large framed painting of the land with the body in it (about 45% of the upright phone, the left half on wide shapes). Ours: the cut-out body on a dark tile (25% of the upright phone, a third of the sideways phone).
- upright, sideways | `codex_bestiary G6` [R]: Chosen cell at rest, upright and sideways phone. Painted: the second cell ringed. Ours: none; on a phone an entry is a full view (M69), so no cell is chosen in the grid.
- sideways | `codex_bestiary G1` [B]: Sideways phone. Painted: five columns by three rows across the whole width, fifteen in view. Ours: eight columns of small cells, two and a half rows.
- iPad | `codex_bestiary G3` [B]: iPad, columns beside the entry. Ours: four columns, cells about 120 pt.
- iPad | `codex_bestiary G5` [C]: Land names. Painted: Sunken Marshes, Ashen Waste, Highdawn Terrace on the phones and iPad. Ours: the catalogue's names (Blackwood Weald, Blighted Mire, Scorched Wastes), as the computer painting has them.
- iPad, computer | `codex_bestiary G2` [R]: iPad and computer. Painted: the grid alone across the whole width, five by three. Ours: the grid (four columns on iPad, five on the computer) beside the entry. M69: an entry stands beside the grid on iPad and computer.
- iPad, computer | `codex_bestiary E4` [R]: iPad and computer. Painted: the entry as a full two-panel view. Ours: the entry beside the grid (M69).
- iPad, computer | `codex_bestiary E5` [B]: iPad and computer, inside the entry. Ours on the computer: a tall narrow picture slot beside the text and a void; on iPad a short picture over small text.
- computer | `codex_bestiary G4` [B]: Computer, land row. Painted: all nine lands in one row across the width. Ours: the row is cut at the fifth land by the entry.

### controller_lost

- not said | `controller_lost 4` [R]: Local dim. Composed: a dark halo round the panel (LR153; R37: `over live play the dim stays local`). Reference: none.
- not said | `controller_lost 5` [R]: Focus. Composed: RESUME wears the focus ring, since the controller was the device last used (the library's `S.shows_focus`: a ring is drawn when the device last used is not touch; that it applies here is my reading and my proposal). [cut here; the rest is in the line]
- sideways | `controller_lost 1` [B]: Sideways phone, crest. Reference: the crest on the panel's top edge. Composed: no crest (my proposal: no room under the Pause box).
- sideways | `controller_lost 2` [B]: Sideways phone, panel. Reference: about 269 by 242 pt. Composed: 294 by 277 pt.
- computer | `controller_lost 3` [B]: Computer, panel. Reference: about 35% of the width (668 px), the body on two lines. Composed: 26% (500 px), three lines.

### credits

- not said | `credits C1` [B]: The whole design. Painted: one framed panel holds everything: a header plate at its top with the crest on the top edge and CREDITS centred, the well for the names, a foot plate with the buttons. [cut here; the rest is in the line]
- not said | `credits C2` [B]: Title place. Painted: centred in the header plate, under the crest. Composed: at the left of a bar, beside the Back box (RULINGS-5 L4, LR332 (6); the lead's LOOK.md names this ruling as the cause and G2R-13 replaces it).
- not said | `credits C3` [B]: Crest place. Painted: on the header plate's top edge, over the title. Composed: on the names panel's top edge, far from the title.
- not said | `credits C5` [R]: The painted BACK word button is gone; Back is the arrow box. M78 (LR455): "Back is the arrow box." The foot plate so holds WORLD MAP alone.
- not said | `credits C9` [B]: Backdrop. Painted: the Ending painting in full light round the panel. Composed: the painting darkened (my PROPOSAL 4); the placeholder floor today.
- not said | `credits C10` [C]: Scrollbar at the right of the well. Painted: a track with a thumb. Composed: none. M78: "the title over an empty panel"; the list gives the scroll to "the credit names, once there are any". [cut here; the rest is in the line]
- upright, computer | `credits C7` [B]: Back arrow place. Painted (upright): inside the header plate at its left, 57 by 44 pt; (computer): top left of the screen, 158 by 79 px. Composed: in the full-width bar, 48 by 48 pt and 67 px.
- sideways | `credits C4` [B]: WORLD MAP place. Painted: inside the panel, in a foot plate. Composed: outside the panel, alone at the foot of the screen (sideways: in a right column).
- sideways, iPad | `credits C6` [R]: Back arrow on the iPad and the sideways phone. Painted: none on those two (a BACK button instead). Composed: the arrow box. M78, as C5.
- sideways, iPad | `credits C8` [B]: Panel size on the wide shapes. Painted: about 562 pt wide on the sideways phone, 736 on the iPad, 1094 px on the computer, wider than tall. Composed: a narrow column, 361 pt and 480 pt (my PROPOSAL: one readable column). [cut here; the rest is in the line]

### defeat

- not said | `defeat A8` [B]: Coins. Painted: a coin stack before every gold line; grey coins on `Gold lost`. Composed: one small coin by the total.
- not said | `defeat A10` [C]: `{dps} DPS` is not painted; the plan adds it (`GAME-PLAN-text.md` line 280). The painting's look stands: PROPOSAL, DPS in `small` on the same line after the amount where the row holds it at the longest values, else under the amount inside [cut here; the rest is in the line]
- not said | `defeat A11` [B]: Total gold. Painted: a divider with a star; `Total gold` large and gold, the number large; `Already in your purse` centred under both. Composed: small, the note at the left.
- upright | `defeat A3` [K]: The scene (fallen knight, horse, banner, ruin) at the left on wide shapes and at the top on the upright phone. Composed: a marked box. Art owed, not a kit piece: one clean plate per shape.
- upright | `defeat A4` [B]: Upright phone, room for the scene. Painted 187 pt (22% of the height). Composed 121.
- upright | `defeat A7` [B]: Block frames on wide shapes, and on the upright phone for the damage rows. Painted: a thin frame round each block, the heading seated on the frame's top edge. Composed: none.
- upright | `defeat A9` [B]: Damage rows. Painted: one line (icon, rule, name, amount); plates on the upright phone, rules on wide shapes; the top row lit with a gold frame. Composed: a square tile, the name, the amount with a second line under it, no plate.
- upright | `defeat A12` [B]: Scrolling on the upright phone (the lead's note). Painted: nothing scrolls, six damage rows in view. Composed: half a damage row in view, cut by the frame's edge with no fade, over the fixed buttons.
- upright | `defeat A13` [C]: The first-buy hint on the upright phone. Painted: a second line inside the UPGRADES plate. LR318: "on its own line beside the UPGRADES button, outside the button's plate". The plan stands.
- upright | `defeat A16` [F]: Upright phone, painted UPGRADES 39 and MAIN MENU 30 pt high: under the touch floor of 48. Composed 54 each. The order and the weight stand; the heights do not.
- upright, computer | `defeat A5` [B]: Stat plates. Painted: three plates, one under the other on the upright phone and the computer; three in a row on the iPad and the sideways phone. Each has a large icon, a rule, the label and the value. [cut here; the rest is in the line]
- upright, computer | `defeat A15` [B]: Buttons. Painted: RETRY taller and wider than the other two (computer 356 by 113 against 320 by 64; upright 48 high against 39 and 30). Composed: equal heights.
- sideways | `defeat A2` [F]: Sideways phone width. Painted 512 by 358 (60%); composed 599. Painted buttons are 41 pt high (touch floor 48, `dk/shapes.py` line 51) and row words about 11 pt (floor 12, line 99). [cut here; the rest is in the line]
- sideways, iPad, computer | `defeat A14` [B]: The hint's place and colour. Painted (computer, iPad, sideways; UI28-1 m1, UI66 m5): a cream line under UPGRADES, inside the height of the taller RETRY. Composed: a gold line over the buttons.
- iPad | `defeat A17` [B]: Ring block (`defeat_lord_ring`, `defeat_boss_ring`). Painted: the name large under the title's divider, the bar across the panel's whole inner width (iPad 518 of 634) and about 22 pt high, with pointed ends. [cut here; the rest is in the line]
- iPad, computer | `defeat A1` [B]: Panel height on wide shapes. Painted, at the right: computer 1137 by 948 (59% by 88%); iPad 634 by 661 (62% by 86%). Composed: computer 1125 by 815; iPad 600 by 606. The width is close; mine is short.
- computer | `defeat A6` [B]: Computer columns. Painted: left column the three stat plates over the gold block; right column the damage block at full height. Composed: the stat plate across the whole width, two bare columns under it.

### delete_save

- wide shapes (sideways, iPad, computer) | `delete_save 2` [B]: The title stands on one line on the three wide shapes in both steps; composed step 2 breaks `DELETE THIS SAVE FOR GOOD?` in two. Follows from 1.
- not said | `delete_save 5` [B]: The crest stands across the top edge of the prompt, half above it; composed has no room above the title for it.
- upright | `delete_save 3` [B]: The body stands on one line on the three wide shapes; composed has two. Follows from 1. Upright phone: two lines in both, match.
- upright | `delete_save 4` [R]: Buttons of step 2: painted CANCEL and DELETE SAVE are near equal; composed CANCEL is the narrower on the upright phone (G2R-5 (4a): each button the width its content needs before words lose their icons). [cut here; the rest is in the line]
- sideways | `delete_save 1` [B]: Width of the prompt on the wide shapes. MEASURED: painted 530 pt on the sideways phone (62% of the width), 770 pt on the iPad (75%), 1,016 pt on the computer (53%); composed 361 pt on all three (506 on the computer). [cut here; the rest is in the line]

### end_run_confirm

- not said | `end_run_confirm 1` [R]: Button order. Reference: End the run at the left, Cancel at the right. Composed: Cancel left, End the run right (RULINGS-5 L6; the library's `prompt`).
- not said | `end_run_confirm 4` [B]: Title banner. Reference: crest, gold title, divider with a diamond. Composed: cream title, no crest, no divider.
- not said | `end_run_confirm 5` [R]: Under the prompt. Reference: Pause in full. Composed: the confirm takes the Leave prompt's place over the dimmed Pause (R33); same picture, since Leave is gone in both.
- upright | `end_run_confirm 2` [B]: Upright phone. Reference: the two buttons one under the other at the prompt's full width, End the run on top, Cancel at the foot (L6 allows it: `in a stack the confirm is on top and cancel at the foot`). Composed: side by side.
- iPad, computer | `end_run_confirm 3` [B]: Panel size. Reference: about 41% of the computer's width and 53% of the iPad's, the body on one line. Composed: 26% and 35%, the body on two lines.

### evolution

- all shapes | `evolution E31` [B]: Tilt. Reference: about 4 to 6 degrees on every shape. Composed: straight. B, as E19.
- not said | `evolution E32` [B]: Where it came from. Reference: one line `Knight's Lance + Gilded Spurs` on a parchment strip, dark ink, about 14 pt. Composed: two lines on the dark face, each with a 17 pt cut-out, 14 pt dim. B.
- all shapes | `evolution E43` [no letter]: Skip on moment 4. Reference: Skip bottom left beside Continue on every shape. Composed: none (my PROPOSAL 9; R25 says `drawn on every reveal`). B unless PROPOSAL 9 is ruled.
- not said | `evolution E44` [B]: The used line. Reference: on a parchment plaque, dark ink, about 13 pt, two lines. Composed: 12 pt dim on the dark face under a rule. B.
- not said | `evolution E45` [B+C]: The mount line. Reference: a gold-rimmed dark pill with a wing icon and gold words, one line. Composed: a 48 by 37 mount cut-out and 12 pt gold words, no pill. B for the pill (-> `pill.dark` holding cut-out and words). [cut here; the rest is in the line]
- upright | `evolution E1` [B]: Upright, banner place. Reference: plate top at about 147 to 160 pt, under the HUD's slot rows, seal lapping up from it. Composed: plate top at 120 pt, over the HUD's slot rows. B.
- upright | `evolution E4` [R]: New weapon's name under the banner on upright moment 1. Reference `UI59-3_m1_c`: none. Composed: shown. R (LR144: `Every UI24 moment names Sunderlance`).
- upright | `evolution E19` [B]: Tilt. Reference: each card turned about 8 degrees away from the other; upright left card high, right card low; other shapes side by side with the vortex between. Composed: same places, cards straight. B.
- upright | `evolution E41` [B]: Upright, card and button. Reference: card 311 by 404 (about 250 to 654 pt), Continue 261 by 51 at about 693 to 743. Composed: card 341 by 503 (216 to 719), Continue 341 by 56 at 746 to 802. [cut here; the rest is in the line]
- upright, sideways | `evolution E42` [F]: Sideways. Reference: an upright card 187 by 211, words about 10 pt, Continue 184 by 30. Composed: a wide card 561 by 215, picture at the left, words at the right, Continue 561 by 52. [cut here; the rest is in the line]
- sideways | `evolution E2` [B+F]: Sideways, banner place. Reference: plate 69 to 131 pt from the top, under the clock, between the HUD's two blocks. Composed: 12 to 60 pt, over the clock row. B on moments 1 to 3 (same cure as E1). [cut here; the rest is in the line]
- iPad, computer | `evolution E3` [B]: iPad and computer, place of the whole group. Reference: seal top at 86 pt (iPad), 120 px (computer); cards start at the plate's foot; the group fills the height down to Skip. [cut here; the rest is in the line]
- iPad, computer | `evolution E20` [B]: Spread, iPad and computer. Reference: card centres 449 pt apart (iPad), about 770 px (computer). Composed: 294 pt, 402 px. B, with E21.

### evolve_fuse_choice

- not said | `evolve_fuse_choice C9` [C]: The mount line, one change. Reference: a wing icon and gold words on one line across the card under a rule; no mount picture. Composed: a 48 by 37 mount cut-out under the picture, words at its right. [cut here; the rest is in the line]
- upright | `evolve_fuse_choice C1` [B]: Upright, one change: the group's place. Reference: plate top at about 200 pt, card 375 to 603, Not now 666 to 705, helper under: one group in the middle of the screen. [cut here; the rest is in the line]
- upright | `evolve_fuse_choice C2` [no letter]: Upright, two changes: banner, two stacked cards 361 wide, Not now, helper. Reference card 363 by 250 each; composed 361 by 260.5 and 256. MATCH.
- upright | `evolve_fuse_choice C3` [B]: Upright, inside a card: the tag pill and the name. Reference: pill centred over the name, name centred in the words' column. Composed: both at the column's left. B.
- upright | `evolve_fuse_choice C10` [B]: The mount line, two changes, upright. Reference: mount pictures about 100 by 75 under the weapon's picture, wing icon, gold words about 17 pt. Composed: cut-outs 48 by 37 (44 by 34.5 where two stand). B (my PROPOSAL 2 of 48 pt falls).
- upright, sideways | `evolve_fuse_choice C4` [F]: Sideways, one change. Reference: an upright card 266 by 228, picture on top (about 250 by 90), pill, name between two rules, lines centred, words about 10.5 pt. Composed: a wide card 520 by 195, picture 128 at the left, words at the right. [cut here; the rest is in the line]
- upright, sideways | `evolve_fuse_choice C5` [F+B]: Sideways, two changes: the cards. Reference: two upright cards 246 by 232, picture on top about 60 pt high, words centred, about 9 to 10 pt. Composed: two wide cards 363 by 224, picture 48 pt at the left, words at the right. [cut here; the rest is in the line]
- sideways | `evolve_fuse_choice C6` [F+B]: Sideways, two changes: Not now. Reference: centred, 308 by 52 (painted 34 high), word about 36 pt, helper under. Composed: 128 by 52 at the left of the helper, on one line. F for the helper beside: the cards need 224 pt; [cut here; the rest is in the line]
- iPad | `evolve_fuse_choice C7` [B]: iPad, one change: the group. Reference: card 12 pt under the plate, Not now 25 pt under the card, helper under: one group in the upper two thirds. Composed: plate top 167, card 293 to 591, Not now at the foot (658.5), 67 pt under the card. [cut here; the rest is in the line]
- iPad, computer | `evolve_fuse_choice C8` [B]: iPad and computer, inside a card. Reference: picture on top, pill centred lapping the picture's foot, name centred, a divider with a diamond under the name. Composed: picture on top, pill in the top left corner, name centred, no divider. B.

### found_banner

- upright | `found_banner 1` [B]: Upright: the painted ribbon runs nearly the whole width (about 350 of 393 pt), directly under the slot rows. Composed: 272 pt, centred, as wide as its words.
- upright | `found_banner 5` [no letter]: Not this screen's: on the upright painting the HUD head is one compact row and the slots stand higher; the ribbon hangs from the HUD's rooms, so it moves when the HUD writer's screen moves. The painted crowd is about 14 small foes; [cut here; the rest is in the line]
- sideways | `found_banner 2` [B]: Sideways: painted in ONE line, name and all, on a ribbon about 385 pt wide under the clock. Composed: two lines, 272 pt.
- iPad | `found_banner 3` [B]: iPad: painted in one line on a ribbon about 500 pt wide, right of the slot grid, level with slot row 1. Composed: two lines in a 274 pt box under the clock, one row lower.
- computer | `found_banner 4` [B]: Computer: painted in one line on a ribbon about 870 px wide and 85 px high, right of the slots, level with slot row 1. Composed: two lines in a 406 by 71.5 px box under the clock.

### fusion

- not said | `fusion U1` [B]: Banner place. Reference: plate about 155 to 235 pt, under the HUD's slot rows. Composed: 120 to 176, over them. B, as evolution E1.
- not said | `fusion U2` [B]: Name's place on a part card. Reference: the name at the card's top with a small divider under it, the picture below. Composed: the picture on top, the name at the foot (as on Evolution, where the painting has it at the foot). B.
- not said | `fusion U3` [B]: Tilt. Reference: each card turned about 8 degrees, left card high, right card low. Composed: same places, straight. B, as evolution E19.
- not said | `fusion U4` [R]: The new weapon's name under the banner. Reference: none. Composed: `Comet Flail` in a pill. R (LR144 names the new weapon on every Evolution moment; read across to Fusion, which shares the code: PROPOSAL of that reading).

### hud

- touch shapes | `hud A2` [R]: (touch shapes) Reference: experience bar across the full width, Pause box under it. Composed: Pause box in the box's top right corner, the bar ends 8 pt before it.
- wide shapes (sideways, iPad, computer) | `hud A10` [B]: (wide shapes) Reference: gold and kills plates side by side, about 8 pt apart, against the Pause box. Composed: each plate right aligned in a room for its longest value: 35 pt apart sideways, 43 iPad, 59 computer.
- wide shapes (sideways, iPad, computer) | `hud A11` [B]: (wide shapes) Reference: seal, level plate and health bar are one joined strip. Composed: level plate, a 4 to 6 pt gap, then the health bar.
- wide shapes (sideways, iPad, computer) | `hud A12` [B]: (wide shapes) Reference: the name plate sits on the boss bar. Composed: 6 to 8 pt between plate and bar.
- wide shapes (sideways, iPad, computer) | `hud A13` [R]: (wide shapes) Reference: name plate holds the name only (a Giant has no phases). Composed: the lord's plate holds name and `Phase 1 of 3`.
- all shapes | `hud A15` [C]: (all) Reference: no hit number. Composed: a sample hit number (164) by the lord.
- upright | `hud A3` [B]: (upright) Reference: clock on the level row, right of health. Composed: clock on the slot rows (y 110 to 138).
- upright | `hud A4` [B]: (upright) Reference: health bar 92 pt, ends well before the clock. Composed: health bar 171 pt, runs to the Pause box.
- upright | `hud A5` [F]: (upright) Reference: gold over kills beside the Pause box, on the level row and the next. Composed: gold over kills right of the slot rows, under the Pause box.
- upright | `hud A6` [F]: (upright) Reference: boss name and bar right of the slots; the HUD's lowest edge is the Phase tag at y 140 (195 inside the box). Composed: name, bar and under-row across the width under the slots; lowest edge y 250.
- upright | `hud A7` [B]: (upright) Reference: name plate, bar and tags touch: 57 pt high together. Composed: 24 + 6 + 16 + 8 + 28 = 82 pt.
- upright | `hud A8` [R]: (upright) Reference: Guarded and Phase side by side at the bar's right end. Composed: Guarded at the bar's left end, Phase at its right end.
- upright | `hud A9` [C]: (upright) Reference: a small chest plate under the Phase tag. Composed: chest and arrow in a 32 pt box on the screen's right edge, at the chest's height.
- upright, sideways | `hud A1` [R]: (touch shapes) Reference: HUD runs to the screen's edge (upright from y 5; sideways x 27 to 825). Composed: inside the design box (upright from y 60; sideways x 59 to 793; iPad from y 32).
- iPad, computer | `hud A14` [C]: (iPad, computer) Reference: second slot row flattened (iPad 21 pt high) or cut off (computer). Composed: two full rows of six.

### import_save

- not said | `import_save 7` [C]: Entry view: painted has no line `Paste your save code here.`; composed has it over the box (M28, LR405).
- not said | `import_save 8` [C]: Entry view buttons: painted CANCEL and a dimmed IMPORT; composed CANCEL and CONTINUE, dimmed while the box is empty (M28: two steps).
- not said | `import_save 9` [R]: The box: painted one line, about 51 pt high; composed four lines, 93 pt (M27, LR404: `holds a long code on up to four lines and scrolls inside itself`).
- not said | `import_save 10` [B]: The code in the box: painted in the middle; composed at the top left. With four lines the code starts at the top left: keep, unless the box shows one line while the code is short.
- not said | `import_save 11` [B]: Crest across the top edge of the prompt; composed has no room for it.
- upright | `import_save 4` [B]: Entry view, the error line: painted in the middle under the box (two centred lines on the upright phone); composed starts at the box's left edge.
- upright | `import_save 6` [R]: Upright buttons: painted equal halves; composed CANCEL narrower, the same in both steps (G2R-5 (4a); my logged PROPOSAL).
- upright, sideways | `import_save 1` [B]: Width of the prompt. MEASURED: painted 356 pt upright (composed 361, match); sideways 490 pt, 58% (composed 640, 75%); iPad 632, 62% (composed 520, 51%); computer 986, 51% (composed 728, 38%).
- upright, iPad, computer | `import_save 3` [B]: Preview rows: painted a label cell and a value cell parted by a gold line, the value in the middle of its cell (upright; iPad one framed table of four rows; computer four lines parted by thin gold rules). [cut here; the rest is in the line]
- sideways | `import_save 2` [B+F]: after the ruling. Preview on the sideways phone: painted four rows stacked, one line each, about 31 pt high, the whole prompt 330 pt of 393. [cut here; the rest is in the line]
- sideways | `import_save 5` [B]: Sideways buttons: painted two buttons of about 185 pt in the middle; composed two halves of the full width, 297 pt each.

### kit_swatch

- not said | `kit_swatch S1` [B]: Captions. Painted: none; the pieces fill the sheet. Composed: a caption plate over every group (ten of them) and five state labels.
- not said | `kit_swatch S2` [B]: Packing. Painted: two blocks that fill the sheet: at the left the title panel, the land plate and three controls; at the right level and health, the experience bar, the slots, then the card, the row card and the coin plate. [cut here; the rest is in the line]
- not said | `kit_swatch S3` [B]: Level and health. Painted: the seal and `Level 14` in one plate, chained to the health bar. Composed: a seal, a pill and a bar, three loose pieces.
- not said | `kit_swatch S4` [B]: Slots. Painted: two rows of six as one block, the rank pips inside each slot at its foot. Composed: two rows apart, each under its own caption, the pips under the slots.
- not said | `kit_swatch S5` [B]: Controls. Painted: three controls with three words: LEVEL SELECT focused, CONFIRM disabled, CODEX locked with its reason as a plain line under it. [cut here; the rest is in the line]
- not said | `kit_swatch S6` [B]: Row card. Painted: the icon, a vertical rule, then the `Relic` pill, the name and one line. Composed: no rule, and a `Rank 1` line the painting does not have.
- not said | `kit_swatch S7` [B]: Coin plate. Painted: a plate with the coin stack, a vertical rule and the number. Composed: a small pill.

### land_rules

- phones | `land_rules 6` [B]: , open at the library. Land 6 on both phones breaks `Some foes burst when they fall. Wait / for the embers, then take the gems.` The upright painting has the same poor break; the sideways painting breaks after `embers,`; [cut here; the rest is in the line]
- upright | `land_rules 1` [B]: Upright: the painted plate runs nearly the whole width (about 327 to 350 pt) directly under the slot rows, one width for all seven lands. Composed: as wide as the words (234 to 315 pt), centred.
- upright | `land_rules 7` [no letter]: My PROPOSAL, kept: land 8 upright breaks at the sentence end; the upright painting breaks evenly (`... and shoot / in straight lines. Look for the gaps.`). The sideways and iPad paintings break as composed. No letter fits; the lead rules.
- upright | `land_rules 8` [no letter]: Not this screen's: the upright HUD head is taller than painted, so the plate stands about 74 pt lower than painted (it hangs from the HUD's rooms).
- upright, iPad, computer | `land_rules 5` [B]: Lines. Painted in two lines where composed has one: upright lands 4 and 5; iPad lands 5, 6, 7, 8; computer lands 7 and 8. This follows the size (line 9): at the painted size the words need two lines.
- sideways | `land_rules 2` [B]: Sideways: the painted plate stands right of the slots under the clock, level with slot row 1, about 378 pt wide on five of the seven. Composed: as wide as the words (234 to 401 pt), half a slot row lower.
- iPad | `land_rules 3` [B]: iPad: the painted plate starts at the slot grid's right edge, level with slot row 1, about 380 to 500 pt wide. Composed: centred under the clock, 283 to 444 pt, a row lower.
- computer | `land_rules 4` [B]: Computer, land 2 (Round 6): the plate starts at the slot grid's right edge, level with slot row 1, about 980 by 97 px. Composed: 601 by 50 px, centred under the clock. [cut here; the rest is in the line]

### land_view

- not said | `land_view 1` [R]: Header: painted, a plate that floats inside the screen's edge with a crest, the land's name centred in gold capitals, a small diamond rule under it. Composed: a flush bar, name at the left in mixed case, no crest (LR332 (6) L4). [cut here; the rest is in the line]
- not said | `land_view 2` [R]: Wallet pill at the right end of the header: composed has it, the painting has none (rule WL). It stays.
- not said | `land_view 3` [R]: Lock line `Win the level before`: painted under the title; composed in START's place (M40, LR417; plan `SCREENS-menus.md:480`, LR243). The padlock beside the title is in both.
- not said | `land_view 9` [B]: Cleared line: painted directly under the title between two rules, large, with a gold tick. Composed: small, at the foot over START.
- not said | `land_view 10` [B]: Found-weapon row: painted between the title and FEATURED EVENT, between rules. Composed: under the featured event's name.
- not said | `land_view 17` [B]: The way: painted, one smooth dashed curve through the seals in order, with a loop at the left between 6 and 7; cream-white dashes ahead, gold behind. Composed: straight pieces from seal to seal; [cut here; the rest is in the line]
- phones | `land_view 18` [B]: Knight marker: painted about 75 by 68 pt on the phones, at the right of the current seal, over the land. Composed: 30 pt high (my PROPOSAL, to keep him off rings and the way).
- upright | `land_view 4` [F]: Top of the upright phone: the painted plate begins about 33 pt from the top and its crest about 17 pt; the design box begins at 60 pt (`S.page.y`, LR-K4). The composed bar fills the top and its row stands under 60 pt.
- upright | `land_view 6` [F]: Back on the upright phone: painted about 94 by 34 pt; the touch floor is 44 pt. Composed 44 pt high.
- upright | `land_view 7` [F]: Seals on the upright phone: painted about 47 pt across (locked) and 51 pt (current); the floor is 52 pt, 8 pt apart (LR312, `SCREENS-menus.md:480`). Composed 52 pt; the route is spread a little wider for it.
- upright | `land_view 8` [B]: Upright panel: painted, the rows run from the top one under the other and the panel is as high as its rows (about 375 pt for a cleared level, 433 open, 464 for the Weald's lord), its foot about 12 pt over the screen's foot. [cut here; the rest is in the line]
- upright | `land_view 12` [B]: Reward: painted, the heading over a row of a large coin stack, a thin upright rule and a large number. Composed: same order but small and no rule; [cut here; the rest is in the line]
- upright, sideways | `land_view 11` [B]: Lord level (upright and sideways): painted four rows: `LENGTH 15:00`; `Longest survived 15:00`; `Best lord fight` centred; the bar across the panel's width. [cut here; the rest is in the line]
- upright, sideways | `land_view 13` [B]: Sideways panel: painted about 277 pt wide, full height, crest on, rows as on the upright phone (BOSSES centred, LENGTH on its own row). Composed: 363 pt wide, no crest, `BOSSES` and `LENGTH` on one row.
- upright, sideways | `land_view 19` [B]: Scroll rail: painted at the right inside the panel on every upright picture and on the sideways locked level. Composed: none at 100% because nothing scrolls. At the painted sizes the fullest levels will scroll, and the rail comes with it. [cut here; the rest is in the line]
- sideways | `land_view 5` [F]: Sideways phone: the painted Back plate begins about 8 pt from the left edge and the panel ends about 6 pt from the right edge; the design box runs from 59 to 793 pt across. The composed panel ends at 793.
- sideways | `land_view 14` [B]: Sideways header: painted, Back on its own plate at the left of a title plate with crest; both over the route only. Composed: one bar over the route. Rebuild with the library's header.
- iPad | `land_view 15` [B]: iPad: painted, the panel stands at the right from under the header to the foot (about 360 by 577 pt) and the route fills the left with seals of about 95 pt. [cut here; the rest is in the line]
- computer | `land_view 16` [B]: Computer: painted, the panel takes the right third from top to foot (about 633 by 1,006 pt of 1,920 by 1,080) and the header plate stands over the route only. [cut here; the rest is in the line]

### leave_prompt

- not said | `leave_prompt 1` [B]: Title banner. Reference: a small crest on the prompt's top edge, the title in gold, a divider with a diamond. Composed: no crest, the title in cream, no divider.
- not said | `leave_prompt 4` [R]: Save failed: the banner stands at the top of the design box outside the prompt (R32). No painting.
- upright, sideways | `leave_prompt 3` [B]: Choice lines. Reference: each on one line on every shape. Composed: two lines on the upright and sideways phones (the body is about 16 pt against about 11 painted).
- sideways | `leave_prompt 2` [B]: Sideways phone. Reference: the three choices one under the other in a panel about 310 pt wide, each choice's line on one line. Composed: Save and leave beside End the run, lines on two rows, Cancel under, in a 640 pt panel (my proposal).

### level_up

- not said | `level_up A11` [R]: Tools on the fallback hand: painted no Skip number, helper line only under Reroll. Composed: Skip number and all helper lines or reasons (R17, LR234).
- not said | `level_up A14` [R]: Pick step, pressed tool reads Cancel, prompt in the title's place: never painted. Composed as R16.
- upright | `level_up A1` [B]: Upright: the painting holds title, strip, the three cards and the four tools in one iron panel with a riveted rim, standing under the HUD's rows (panel top about 117 pt). Composed: no panel; [cut here; the rest is in the line]
- upright | `level_up A3` [B]: Counter `1 of 3`: painted in a gold-rimmed pill at the title's right (upright: inside the panel; other shapes: chained to the banner). Composed: a plain line under the plate.
- upright | `level_up A4` [B]: Build strip: painted two rows of six slots, weapons over relics, in an iron panel (slot about 43 pt upright, 66 iPad, 97 px computer; sideways about 39 by 18). [cut here; the rest is in the line]
- upright | `level_up A7` [B]: Card, upright: painted row in three columns: tile | name, element pill, rank words, pips | stat lines; foot lines on one line under a divider; tabs on the top edge. [cut here; the rest is in the line]
- upright | `level_up A9` [B]: Kind and state badges: painted as tab pills that straddle the card's top edge, kind left and state right (centred pair on upright). Composed: inside the card, taking a line.
- upright, iPad, computer | `level_up A10` [B]: Fallback hand: painted two large cards that fill the hand's room, big tile, `Supplies` tab, name about twice mine. Composed: content-high small cards; upright leaves 88 pt gaps, iPad and computer two small centred cards.
- sideways | `level_up A5` [B]: Sideways strip: painted `Weapons` and `Relics` label pills at the rows' left. Composed: none (PROPOSAL 11). The plan's content allows them (the Round 6 sheet drew them; no ruling strikes them).
- sideways | `level_up A8` [B]: Sideways: painted three wide rows (tile | badges, name, element | rank, pips | stat lines | foot) and the four tools in one row under with helper lines. Composed: one band, three tall cards, tools on a right rail (PROPOSAL 6; [cut here; the rest is in the line]
- sideways, iPad, computer | `level_up A2` [B]: iPad, computer, sideways: the painting has the banner and the strip as one iron piece (strip panel hung under the banner), cards and tools on the dimmed field. Composed: a plate, then loose slots, no strip panel.
- iPad, computer | `level_up A6` [B]: Card, iPad and computer: painted picture tile at the LEFT of the name block (name, element pill, rank words, pips), then a divider, stat lines centred, a divider, foot lines (LR143). [cut here; the rest is in the line]
- iPad, computer | `level_up A12` [B]: HUD under the hand: painted at full strength on the phones and iPad, dim on the computer. Composed: under the library's dim layer and blur on every shape. I found no ruling that names this (UNKNOWN).
- iPad, computer | `level_up A13` [R]: Key caps on the tools and number caps on the cards (computer, iPad with keys; controller caps on phones): the painting of UI58 has none; UI66 shows focus only. Composed: caps (R18; R16 (3) for the free corner).
- iPad, computer | `level_up A15` [B]: Tools, iPad and computer: painted as a row as wide as the three cards, plates about 227 by 69 pt on iPad. Composed: 206 by 52 pt on iPad; on computer 278 by 73 px against painted 268 by 74 (close).

### loadout

- upright | `loadout 1` [B+R]: (R today). Title centred in the header with the land line `Borderland Keep • Level 4` under it; BACK is a worded plate. Composed: arrow box, title at the left, land line inside the preview. [cut here; the rest is in the line]
- upright | `loadout 2` [B]: Preview: the rider on the plinth stands on the page in a painted hall, about 190 pt high, no frame, no turn arrows drawn. Composed: a framed panel 160 pt high, figure about 85 pt, turn arrows inside. [cut here; the rest is in the line]
- upright | `loadout 3` [B]: Rider row: portrait tile at the left, `RIDER`, name, `Equipped`, and OUTFITTER as a large plate (about 146 by 53 pt). Composed: no portrait, no `Equipped`, a 40 pt small button.
- upright | `loadout 4` [R+F]: , and F for both open at once. Mounts: one panel, open, nine tiles five over four. Composed: a closed row; a tap opens it and closes the weapons. STATED: M45 (LR422) and `SCREENS-menus.md:500` ("Preview above one picker at a time"). [cut here; the rest is in the line]
- upright | `loadout 5` [B]: The open mount picker (`locked_mount_focus`, `upright_second_picker`): painted five over four portrait tiles about 78 by 62 pt with the name and `Equipped` on the equipped tile. [cut here; the rest is in the line]
- upright | `loadout 6` [R]: The lock lines of the focused mount stand inside the mount panel. Composed: one strip between the pickers and the dock. STATED: M46 (LR423).
- upright | `loadout 7` [F+B]: for four in a row, B for the tile. Starters: four tall tiles in one row. Composed: row cards in one column that scroll, 2.4 of 4 seen. MEASURED: four across the 345 pt room is an 80 pt cell, 56 pt inside the 12 pt card inset; [cut here; the rest is in the line]
- upright | `loadout 8` [B]: Found weapons: its own panel, always seen, with `No weapons revealed yet.` Composed: under the starters inside the scroll, not seen on `save_a` until scrolled.
- upright | `loadout 9` [B]: `save_b_found`: two found cards side by side, each picture, name, coin 400 and BUY. Composed: one row each. UNKNOWN whether two fit side by side on the phone at the floors (a 168 pt cell for a 48 pt picture, the name, the longest price [cut here; the rest is in the line]
- upright, iPad, computer | `loadout 16` [B]: Rider row first in the right column, with portrait, name plate, `Equipped`, OUTFITTER. Composed: under the preview.
- sideways | `loadout 11` [B]: Preview on the page at the left with no frame, turn arrows at the plinth; land line in a plate under the title with seals. Composed: framed panel, land line inside it.
- sideways | `loadout 12` [B]: Rider row at the top of the right column. Composed: under the preview at the left.
- sideways | `loadout 13` [R+F+B]: for the scroll, F for all at once, B for the panels. Painted: rider, mounts (nine in a row), starters (four in a row) and found weapons all seen, RIDE OUT at the bottom right. Composed: one picker open, the other a closed row; [cut here; the rest is in the line]
- sideways | `loadout 14` [B]: The heading (`RIDER`, `MOUNT`, `STARTER`) stands at the left inside its panel. Composed: a strip of its own above the list, which costs a row of height.
- iPad, computer | `loadout 15` [B]: Preview on the page with no frame, the whole height of the left side. Composed: a framed panel.
- iPad, computer | `loadout 17` [B]: Mounts in one panel: iPad four over five, computer nine in a row, tiles about 125 by 90 pt (iPad); the focused mount's name and lock line inside the panel. Composed: five over four tiles 99 by 63 pt (iPad), picture 49 by 39 pt; [cut here; the rest is in the line]
- iPad, computer | `loadout 18` [B]: Found weapons panel at the bottom left under the preview and RIDE OUT at the bottom right, one row. Composed: found weapons in the right column's scroll; strip and RIDE OUT stacked at the right.
- iPad, computer | `loadout 19` [B]: Starters: four tall tiles in a panel (matches in kind); the composed tiles hang under a heading strip, not inside a panel.

### main_menu

- phones | `main_menu M8` [R]: `early_locked`: the painting shows both lock lines at once (a plate under the doors on phones, a line under each door on the computer). Mine shows none until a locked door is chosen, then the `tooltip` part: LR243, `SCREENS-menus.md:554`.
- not said | `main_menu M12` [K]: The rider's weapon and the painting: as Title T8 and T9 (Greatsword rider and the clean painting are owed art).
- upright | `main_menu M1` [F]: Upright: the painted wallet and gear stand at about y 17 pt; mine at y 60. The upright phone's design box starts at y 60 (MEASURED: `design_box [16, 60, 377, 818]`), the safe area. The lettering and the rider follow 45 pt lower.
- upright | `main_menu M7` [B]: `after_abandon`: the painted receipt is one plain line of pale serif on the painting (under the rider on the upright phone, under the lettering on the others), no plate, no coin. Mine is a framed plate with a coin and gold words. [cut here; the rest is in the line]
- upright | `main_menu M9` [B]: `view_victory`: painted as a button-shaped pill, about 290 by 60 pt on the upright phone, centred, with the wax seal at its left and the words centred. Mine a flat dark strip the full width with the words at its left end and no seal.
- upright, sideways, iPad | `main_menu M10` [B]: `view_victory`, which leads: in the painting the View victory pill wears the gold glow and LEVEL SELECT is dark with gold words (upright, iPad); on the sideways phone the pill has the gold face. [cut here; the rest is in the line]
- upright, sideways, iPad | `main_menu M11` [B]: The rider on `saved`: painted large behind the card's top edge. Mine shrunk to about 168 pt wide on the upright phone, small on iPad and sideways.
- sideways | `main_menu M2` [B]: Sideways, every moment: painted lettering top left over the stack, the stack in the left 40%, the rider filling the right, wallet and gear top right. [cut here; the rest is in the line]
- sideways | `main_menu M3` [B]: Sideways `saved`: the painted Resume card carries the build strip (two rows of six tiles). Mine drops the strip: the card is 106.5 pt high with the picture and four lines only. The plan asks the strip on the card (`SCREENS-menus.md:477`).
- sideways | `main_menu M4` [F]: Sideways `saved`: the painted stack (lettering about 66 pt, card about 160, LEVEL SELECT about 42, UPGRADES about 39, doors about 43) fills all 393 pt with buttons under the floors. [cut here; the rest is in the line]
- iPad | `main_menu M5` [B]: iPad: the painted stack starts close under the wallet row and fills the left side from about y 140 to the foot. Mine starts at y 277 and leaves an empty band over it; the painted lettering spans the top centre, about 466 pt, mine 279.
- computer | `main_menu M6` [R]: Computer: painted worded `BACK` pill, top left. Mine an icon box: M6 (LR383).

### mount_won

- all shapes | `mount_won A2` [R]: (all) Reference: Back arrow at the top left. Composed: None.
- upright | `mount_won A1` [B]: (upright) Reference: One framed dark panel with corner rivets, about 324 pt wide, holds title, painting, name and button; a dim dusk land behind it. Composed: No panel: the pieces stand loose on the land's painting.
- upright | `mount_won A3` [B+K]: (upright) Reference: A painting of the mount in its land fills the panel's middle, edge to edge. Composed: The mount's picture alone, on the land's map painting behind the whole page.
- upright | `mount_won A4` [B]: (upright) Reference: `CONTINUE` inside the panel's foot, about 284 pt wide. Composed: Alone at the page's foot, 361 pt wide (my proposal 9).
- upright, sideways, computer | `mount_won A5` [B]: (upright, sideways, computer) Reference: Title with no plate: crest, the words, a rule with a diamond under them. Composed: Title on an iron plate with the crest over it.
- upright, sideways, computer | `mount_won A6` [B]: (upright, sideways, computer) Reference: A rule with a diamond under the name (sideways: between title and name). Composed: None.
- sideways | `mount_won A7` [B]: (sideways) Reference: The words in a framed panel with rivets at the right; the mount's painting to the page's edge at the left. Composed: Title plate, name and button loose at the right over a dimmed patch.
- sideways, iPad, computer | `mount_won A9` [B]: (computer, iPad, sideways) Reference: A frame with corner rivets at the page's edge. Composed: None.
- iPad | `mount_won A8` [B]: (iPad) Reference: The name on an iron plate with rules at both sides. Composed: The name alone.
- computer | `mount_won A10` [R]: (computer) Reference: No key legend. Composed: Caps legend at the foot, left (Continue, Back).

### outfitter

- upright | `outfitter 1` [B+R]: (R today). Header: a worded BACK plate and the title centred in its own plate. Composed: arrow box, title at the left. STATED: LR332 (6) L4; goes to G2R-13.
- upright | `outfitter 2` [R]: No wallet is painted. Composed: the wallet at the header's right. STATED: M48 (LR425), rule WL.
- upright | `outfitter 3` [B]: Order: preview, then the tabs three over two, then the looks, then the action. Composed: tabs first, then the preview. STATED `SCREENS-menus.md:500`: "Preview above one picker at a time". My order has no ruling behind it.
- upright | `outfitter 4` [B]: The name of the look in focus stands in a plate at the foot of the preview, between the two turn arrows. Composed: a plate across the top of the preview (my proposal 4, not ruled).
- upright | `outfitter 5` [B]: Preview about 215 pt high, figure and plinth about 165 pt. Composed 183 pt high, figure and plinth about 100 pt.
- upright | `outfitter 6` [R+B]: for the columns, B for the card. Looks: three columns of row cards (bust at the left, name at the right on two lines), 125 by 56 pt, twelve seen. Composed: two columns of tall cards 156 by 101 pt, about five seen. [cut here; the rest is in the line]
- upright | `outfitter 7` [B]: Action: an iron bar across the foot with EQUIP as a gold plate on its right half (about 155 by 59 pt). Composed: one gold button across the page, 56 pt.
- upright | `outfitter 8` [B]: `locked_look`: `Buy this look in the Store.` centred in the same iron bar with ornaments, in the bold serif at about 19 pt. Composed: a 14 pt line with a padlock at the left on the bare ground, no bar.
- upright | `outfitter 9` [R]: for the cell, and a fault of mine in the picture. Painted: the achievement card holds its name, `ACHIEVEMENT` and `Rider of Every Beast: 0 of 9` (four lines). Composed: the card reads the name and `ACHIEVEMENT`; [cut here; the rest is in the line]
- upright | `outfitter 10` [C]: The reference focuses Lion Knight; composed focuses Old Legion. STATED: the plan's Store line names Old Legion as an available look; the moment asks only for a locked Store look.
- sideways | `outfitter 11` [B]: Left panel: figure on the plinth about 215 pt high with the nameplate at the panel's foot. Composed: preview about 175 pt high, figure about 62 pt, nameplate at the top.
- sideways | `outfitter 12` [F+B]: for the size, B for the place. Tabs: one row over the looks, in the right column only, each about 101 by 28 pt. Composed: one row across the whole page, 48 pt high. STATED `SCREENS-menus.md:486`: "each tab control meeting the touch floor". [cut here; the rest is in the line]
- sideways | `outfitter 13` [C+B]: for names, B for the tile. Looks: six columns by two rows of bust tiles about 84 by 92 pt, no names. Composed: three columns of 135 pt cards with names, 1.5 rows seen. STATED line 486: every card carries its name at 16 pt.
- sideways | `outfitter 14` [B]: EQUIP at the bottom right under the looks, about 204 by 47 pt. Composed: at the foot of the left pane. STATED line 500: "Ride Out or Equip outside its scroll" (either place holds it). [cut here; the rest is in the line]
- iPad | `outfitter 15` [B]: Tabs in one bar across the page under the header. Composed: over the looks in the right pane, where `CARD FRAMES` and `HORSE CLOTH` take two lines.
- iPad | `outfitter 16` [B]: Left panel holds figure, nameplate and EQUIP inside one frame, nameplate over EQUIP at the foot. Composed: nameplate at the top of the panel; EQUIP under the panel, outside it.
- iPad | `outfitter 17` [C+B]: for names, B for the tile. Looks: four columns of square bust tiles about 138 pt, three rows seen. Composed: three columns of cards 161 by 115 pt with names.
- computer | `outfitter 19` [B]: Nameplate and EQUIP inside the left panel at its foot. Composed: nameplate at the top, EQUIP under the panel across the pane.

### pause

- all shapes | `pause 1` [B]: Title. Reference, all four shapes: the crest straddles the panel's top edge, PAUSED is centred over the whole panel, a divider with a diamond stands under it. Composed: no divider on any shape; [cut here; the rest is in the line]
- not said | `pause 2` [C]: Numbers plate. Reference: three cells (Time, Gold so far, Kills). Composed: four, with Hits taken (`run.pause.stat_hits`; RULINGS-6 R29). The plate's look still stands.
- not said | `pause 4` [C]: Build row, weapons. Composed adds a `Damage dealt` line (`run.pause.stat_damage`; SCREENS-run.md 1294: `live damage dealt this run for weapons`). Reference has none.
- not said | `pause 12` [R]: Caps and legend. Composed shows the tab caps (Q and E, LB and RB) and a legend at the foot when keys or a controller were used last (RULINGS-6 M25). Reference shows none.
- not said | `pause 14` [B]: HUD under the panel. Reference: dimmed and sharp. Composed: dimmed and blurred (`styles.json` `dim_layer.blur` 3).
- upright | `pause 7` [R]: Actions, upright phone. Reference (Round 5): two rows of two with icons. Composed: two rows of two, words only (G2R-5 point 4 (b); its measure: with icons 117.4, 117.6, 112.2, 80.5 pt against a 96.2 pt run). [cut here; the rest is in the line]
- upright | `pause 8` [C]: Actions, upright Stats reference (`UI61-3 take 2`): three stacked full-width buttons, the third `ABANDON RUN`, no numbers plate, no HUD. Composed keeps the plan's four actions and the plate (SCREENS-run.md Screen 12; R33).
- upright, iPad, computer | `pause 5` [B]: Build rows in view, upright phone, iPad, computer. Reference: four rows in view, none cut, rows about 62 pt on the upright phone. Composed: rows 79.5 pt (weapons) and 103 pt (relics, upright); [cut here; the rest is in the line]
- sideways | `pause 6` [F]: Build rows, sideways phone. Reference rows are about 47 pt high with the partner line at about 9 pt; `text_min` is 11 pt and the `fine` role is larger. Composed rows 79.5 and 86.5 pt, three in view (356 pt in a 259 pt window; [cut here; the rest is in the line]
- sideways | `pause 9` [F]: Actions, sideways phone. Reference: four stacked with icons, each about 35 pt high; `touch_min` is 48 pt and the button heights are 52 pt. Four at 52 with three gaps of 8 are 232 pt; [cut here; the rest is in the line]
- sideways | `pause 10` [F]: Panel, sideways phone. Reference panel is smaller than the screen (about 535 by 325 pt) with the HUD seen around it. Composed takes the design box whole (734 by 357 pt): the rows and buttons of lines 6 and 9 do not stand in less.
- sideways | `pause 13` [B]: Stats rows. Reference: label at the left, value at the right, no icons, about 13 pt pitch on the sideways phone. Composed: an icon before each label. On the sideways phone the pitch is F (label_min 15 pt), the rest B.
- iPad | `pause 3` [B]: Build row, rank. Reference: marks and `Rank N` on one line at the left under the name (iPad `UI61-2`: marks under the art inside the tile, `Rank N` under the name). Composed: marks over `Rank N` at the row's right end.
- iPad, computer | `pause 11` [B]: Panel, computer and iPad. Reference: about 1180 by 820 px on the computer and about 77% of the iPad's width, filled to its foot. Composed: about 1000 by 760 px, and narrower on the iPad, with empty room between the numbers plate and RESUME.

### post_revive

- not said | `post_revive A1` [B]: The field. Painted: a dense crowd at play scale round the rider, the nearest foes a rider's length away. Composed: eight foes, each as large as the rider. [cut here; the rest is in the line]
- not said | `post_revive A2` [R]: HUD numbers. Painted: Level 21, 624, 2,504, 07:42. Composed: dashes and 05:00; Health 75 / 150 as painted (R35, LR368).
- computer | `post_revive A3` [no letter]: The aura's place is the same: centred on the mount's ground point, about 250 pt across on the computer in both. MATCH.

### refund_confirm

- not said | `refund_confirm R-A2` [R]: Buttons stacked. Painted in UI80-3: CANCEL over REFUND, each the panel's width. Composed: side by side, CANCEL left. [cut here; the rest is in the line]
- iPad | `refund_confirm R-A1` [R]: Place over the parent. Painted in UI72 (phones, iPad): the prompt lies over the list, and the card with its REFUND and BUY stays clear and sharp beside or under it. Composed: centred over the whole screen, the parent dimmed. [cut here; the rest is in the line]
- computer | `refund_confirm R-A3` [B]: Wallet over the dim. Painted in UI80-3 and UI37-1 m3: the wallet stays sharp and bright (on the computer BACK too). Composed: the header is dimmed and blurred with the rest.
- computer | `refund_confirm R-A4` [B]: Saved-run paragraph. Painted: parted from the first paragraph by a hairline (computer) or set in its own rimmed plate (UI80-3). Composed: a second paragraph with a small gap.
- computer | `refund_confirm R-A5` [B]: Dim strength. Painted on the computer: the parent is blurred and a little darker; the forge at the sides stays bright. Composed: the parent is close to black.

### remap_keys

- not said | `remap_keys 1` [B]: Painted Settings is a framed iron panel on a painted sky, with the crest, a centred title and a worded BACK button at the top left. Composed: a header bar with an arrow box and the title at the left, the list on bare ground. [cut here; the rest is in the line]
- not said | `remap_keys 3` [B]: Rows: painted lines parted by thin gold rules, the control at the right end; composed each row its own `plate.row`.
- not said | `remap_keys 4` [no letter]: PROPOSAL kept. `Reset to defaults` at the foot, right, under the list: no reference.
- iPad, computer | `remap_keys 2` [B]: The list fills 52% of the computer's width and 69% of the iPad's, with empty ground at both sides; the painted list fills its panel.
- computer | `remap_keys 5` [R]: Key legend at the foot left on the computer: painted Settings has none (M25, LR402).

### restart_confirm

- not said | `restart_confirm 1` [R]: Button order. Reference: Restart left, Cancel right. Composed: Cancel left, Restart right (RULINGS-5 L6).
- not said | `restart_confirm 3` [B]: Restart's icon. Reference: the turning arrow before the word, as on Pause's RESTART. Composed: the word alone.
- not said | `restart_confirm 5` [B]: Title banner: crest, gold title and divider in the reference; cream title alone composed.
- upright | `restart_confirm 2` [B]: Upright phone. Reference: stacked at full width, Restart on top, Cancel at the foot. Composed: side by side.
- iPad, computer | `restart_confirm 4` [B]: Panel size. Reference: about 44% of the computer's width and 55% of the iPad's, body on one line. Composed: 26% and 35%, body on two lines.

### resume_panel

- upright | `resume_panel P1` [R]: Painted `BACK` pill at the panel's top left, and on the upright `boss_note` a third `BACK` button at the foot. Mine an X icon box at the top right and no BACK: M10 (LR387), LR242, LR124.
- upright | `resume_panel P2` [B]: Upright: the painted panel is about 370 by 718 pt and fills the view. Mine is 361 wide and about 640 high, hung lower, with the Main menu dim around it.
- upright | `resume_panel P3` [R]: Upright strip: painted one row of six tiles per kind, names under. Mine two rows of three per kind: M2 (LR379), as LR305.
- sideways | `resume_panel P4` [B]: Sideways: painted land block as a column at the left (picture about 100 pt over the land, level and time, centred, with rules between), the two kinds at its right, each one row of six, and RESUME and ABANDON as a centred pair under all. [cut here; the rest is in the line]
- sideways | `resume_panel P5` [R]: Sideways foot: painted RESUME at the left, ABANDON at the right. Mine ABANDON then RESUME, the main action at the right end: RULINGS-5 L6 (cancel on the left, confirm on the right, on every shape).
- sideways | `resume_panel P6` [B]: Sideways foot: the painted pair is centred, about 209 and 195 pt wide, with air around. Mine 228 each, pushed to the right edge.
- sideways | `resume_panel P7` [B]: Boss note, sideways: painted between the strip and the buttons across the panel, in its own plate. Mine a bare line there. Upright the same.

### revive_prompt

- wide shapes (sideways, iPad, computer) | `revive_prompt A1` [B]: Place on wide shapes. Painted: the panel at the right of the rider, level with him, its edge about 1 L from his ring (computer 78 pt, sideways phone 52 pt). [cut here; the rest is in the line]
- not said | `revive_prompt A5` [R]: The field's edges. Painted: no tint. Composed: a dark red vignette at the screen's edges (R36, LR369: "the field freezes under a crimson-dark vignette at the screen's edges only").
- not said | `revive_prompt A6` [R]: HUD numbers. Painted: Level 21, 624, 2,504, 07:42. Composed: dashes and 05:00, with 0 / 150 as painted (R35, LR368).
- not said | `revive_prompt A7` [B]: The field under the prompt. Painted: a dense crowd at play scale (some sixty foes, each about half a rider high). Composed: eight foes, each as large as the rider. This is the HUD module's field fixture, not my module; [cut here; the rest is in the line]
- upright, sideways, computer | `revive_prompt A2` [B]: Panel size. Painted: computer 718 by 383; sideways phone 306 by 213; upright 342 by 264. Composed: computer 526 by 340; sideways 295 by 202; upright 357 by 300.
- sideways | `revive_prompt A4` [B]: The line under the title. Painted: one line on every shape. Composed: two lines on the sideways phone, with `this run: 1` alone on the second (against my own rule).
- sideways, computer | `revive_prompt A3` [B]: Buttons. Painted: two of equal width side by side (computer 317 and 291 by 84; sideways phone 145 each by 75), or stacked at full width on the upright phone (287 by 47). [cut here; the rest is in the line]

### save_notices

- not said | `save_notices 5` [B]: `Take over` is the one gold thing in the painted pictures; composed draws it as an iron `button.small` like `Retry save`. PROPOSAL: the banner's first action in the gold kind when it is the only way on.
- not said | `save_notices 6` [no letter]: Not mine: the Save group under the notice (disabled buttons two by two on the phone, Credits) and the Settings header are in the Settings writer's DIFF.
- upright | `save_notices 2` [B]: Banner on the upright phone: painted one plate of two rows, the icon and the words in the first, two equal buttons across the whole width in the second. Composed: the two buttons small, at the right end of the second row.
- upright | `save_notices 4` [R]: other_tab: painted has no banner. The notice stands in the `Save status` row of the Save group, with `Take over` in that row (upright: a gold button as wide as the card under the line; wide shapes: a gold button at the row's right end). [cut here; the rest is in the line]

### settings

- not said | `settings A11` [C]: Reference: From Pause: Import and Delete dimmed, no reason. Composed: The line `Not during a run. Open Settings from the main menu.` under Delete.
- not said | `settings A12` [B]: Reference: From Pause: a solid panel over the dimmed run. Composed: Tabs and rows stand loose on the dimmed run.
- not said | `settings A14` [B]: Reference: `Take over` is gold, the screen's main action. Composed: A small iron button.
- not said | `settings A21` [R]: Reference: Toggle: the word On inside the pill. Composed: The word beside the pill, at its left.
- not said | `settings A22` [B]: Reference: Scroll bar inside the content panel at its right edge. Composed: Beside the rows, outside them.
- all shapes | `settings A23` [R]: Reference: A focused row glows on every shape, touch too. Composed: A ring only where keys or a controller were used last.
- upright | `settings A1` [B]: Reference: Settings is one framed panel standing on the scene, the scene seen around it (upright: 6 pt at the sides, about 92 pt over, 76 under; sideways: about 75 pt at each side; iPad: about 30 pt around; [cut here; the rest is in the line]
- upright | `settings A2` [B]: Reference: Title centred (on the panel on wide shapes; in the room right of BACK on the upright phone), crest over it, star divider under it. Composed: Title at the left after the Back box, no crest, no divider.
- upright | `settings A13` [R]: Reference: Other tab: the words and `Take over` stand in the Save status plate (upright: under the words, a gold button about 300 by 52 pt; wide shapes: at the right of the status line). [cut here; the rest is in the line]
- upright | `settings A15` [B]: Reference: Cannot-save banner, upright: icon and words centred on one line, two buttons side by side filling the width. Composed: Words at the left, two small buttons at the right under them.
- upright | `settings A17` [B]: Reference: Upright phone rows: one plate a row, all one height (about 57 pt). Composed: Plates of 52, 60, 62 and 84 pt in one list.
- upright | `settings A19` [B]: Reference: Help line of Guide arrows: under the row, the full width of the list, outside the plate. Composed: Inside the plate, under the label, in the label's column (three lines on the upright phone).
- upright | `settings A25` [B]: Reference: Upright phone, the label `Effect brightness` (not in the painted scroll position). Composed: Breaks to two lines beside the slider.
- upright, sideways | `settings A3` [B]: Reference: Back is a worded plate, arrow and `BACK` (upright 101 by 36 pt, sideways 135 by 37). Composed: A 48 by 48 arrow box, no word.
- upright, sideways | `settings A8` [B]: Reference: Save group, phones: Save status, then four large buttons two by two (upright 160 by 74 pt, sideways 234 by 57); all in view. Composed: Four tapped rows, full width, 52 pt, words at the left; [cut here; the rest is in the line]
- upright, sideways, iPad | `settings A10` [B]: Reference: Save status: gold label, an upright divider, the value (phones and iPad: a plate; sideways and computer: a head line with a gold rule under). [cut here; the rest is in the line]
- sideways | `settings A5` [R]: Reference: Sideways phone: groups in a rail at the left that scrolls (three or four of six in view), content at the right. Composed: One row of six tabs over the content.
- sideways | `settings A18` [B]: Reference: Wide shapes: rows are lines in one content panel, a thin gold divider between (sideways: no divider, wider gaps). Composed: A framed plate for each row.
- iPad | `settings A6` [R]: Reference: iPad: six square picture tiles, two by three (about 173 by 155 pt), content at the right. Composed: A rail of six word tabs, 200 by 52 pt.
- iPad, computer | `settings A9` [B]: Reference: Save group, iPad and computer: four wide buttons in a column, words centred (iPad about 460 by 62 pt), thin dividers between; on the iPad Credits is set apart by a star divider. Composed: Thin rows, words at the left.
- computer | `settings A7` [B]: Reference: Computer: rail and content fill the centred panel. Composed: Rail and rows pinned to the left 720 px; the right 1000 px empty.
- computer | `settings A20` [B]: Reference: Computer: all eleven Display rows in view, nothing scrolls (row step about 50 px). Composed: Nine rows in view and a scroll bar (step 60 to 70 px).
- computer | `settings A24` [R]: Reference: No key legend. Composed: Computer: `Q Previous Tab`, `E Next Tab`, `Esc BACK` at the foot.

### stable

- all shapes | `stable A2` [R]: (all) Reference: No gold counter. Composed: Wallet pill at the right.
- all shapes | `stable A4` [B]: (all) Reference: Horse cloth as a strip closing the stall's foot: `HORSE CLOTH`, a rule, swatch, cloth name, `Equipped` pill. Composed: A separate row under the stall (phones: a row in the list).
- all shapes | `stable A5` [C]: (all) Reference: The stall keeps the Destrier while the locked Giant Boar tile is selected. Composed: The stall shows the selected Giant Boar, darkened, with a padlock.
- all shapes | `stable A6` [C+B]: (all) Reference: No turn arrows, no plinth: the mount stands on the stall's straw. Composed: Two turn arrows in the stall's lower corners, a plinth mark.
- all shapes | `stable A13` [B]: (all) Reference: Heading, six rows and legend inside one iron panel with rivets. Composed: A heading strip, loose rows and loose legend lines.
- all shapes | `stable A14` [B]: (all) Reference: Legend in an inset box at the panel's foot. Composed: Three plain lines under the rows.
- all shapes | `stable A17` [C]: (all) Reference: Rows in the order Fire, Storm, Steel, Frost, Holy, Blight. Composed: Fire, Storm, Steel, Blight, Frost, Holy.
- upright | `stable A3` [B]: (all) Reference: The mount's name on a plate at the stall's top left, `Equipped` in a pill beside it (upright: under it). Composed: Name and status on a line under the stall (upright: at the page's foot).
- upright | `stable A10` [C+F]: (upright) Reference: Under the stall and the cloth strip: tiles 3 by 3, the no-stats line, the preview with six rows and its legend, all in view. Composed: Tiles in a strip that scrolls sideways; [cut here; the rest is in the line]
- upright | `stable A11` [R]: (upright) Reference: The lock as a prompt over the screen with `BACK`. Composed: The two-line lock line on the pinned name line.
- upright, iPad | `stable A15` [B]: (iPad, upright) Reference: No-stats line centred between gold rules with diamonds. Composed: A small dim line at the foot.
- sideways | `stable A9` [C+F]: (sideways) Reference: Three columns in view at once: stall with cloth strip; 3 by 3 tiles, no-stats line, lock plate; preview with six rows. No tabs. Composed: Stall, and one list at a time under two tabs (my proposal 1).
- sideways, iPad, computer | `stable A12` [B]: (iPad, computer, sideways) Reference: The lock in a framed plate with rivets: large padlock, a rule, name, two lines (iPad at the foot, about 650 by 105 pt; computer right of the tiles, padlock on top; sideways under the grid). [cut here; the rest is in the line]
- iPad | `stable A1` [B]: (all) Reference: Header a thin bar (iPad about 47 pt): title centred, crest at its left, sprigs and gold rules at both sides. Composed: Title at the left beside Back, no crest, no rules.
- iPad | `stable A8` [B]: (iPad) Reference: Stall and preview; nine tiles in one row; no-stats line; lock plate centred at the foot. Composed: Stall and preview; detail line and cloth row; nine tiles; no-stats line.
- computer | `stable A7` [B]: (computer) Reference: Left column: stall, cloth strip, tiles in two rows (5 and 4) with the lock plate at their right, no-stats line at the foot. Right column: the preview at full height, legend box under the rows. [cut here; the rest is in the line]
- computer | `stable A16` [R]: (computer) Reference: No key legend. Composed: Caps legend at the foot, left.

### store

- all shapes | `store A1` [B]: Header, all shapes. Painted: one riveted plate; Back box at the left; crest (seal and laurels) over STORE in the centre; a divider under STORE on the upright phone, rules at each side on the wide shapes; the wallet plate at the right. [cut here; the rest is in the line]
- all shapes | `store A4` [B]: Weapon preview, all shapes. Painted: medallion in the centre, the name large under it, a divider, the description and the pool note centred under that. [cut here; the rest is in the line]
- not said | `store A9` [B]: Card face. Painted: picture large at the top (about 60 percent of the card), name centred under it, a thin divider with a diamond, then the status line (coin and price, OWNED, or padlock and lock line). [cut here; the rest is in the line]
- not said | `store A13` [B]: Locked item selected (item_lord_locked, item_achievement_locked). Painted Armour sheets show the lock on the card only; the selected item there can be bought. [cut here; the rest is in the line]
- not said | `store A14` [C]: Starters in view. Painted Weapons shows two starters (Greatsword, Knight's Lance); the plan has four (STATED `SCREENS-menus.md` line 62: the Greatsword free and three bought with gold). Composed shows four.
- not said | `store A15` [C]: Stock order and names. Painted Armour starts with Tourney Champion, Old Legion, Borderland Keep, Crowned Marshal; painted Dyes shows `Patterned Damascus steel`, `Obsidian Ember dye`. [cut here; the rest is in the line]
- not said | `store A16` [C]: Achievement line. Painted: `ACHIEVEMENT`, then the goal as a sentence and the count (`Win all 80 levels. • 9 of 80`). [cut here; the rest is in the line]
- upright | `store A2` [F]: Header and foot, upright phone. Painted header plate stands at y 17 to 94 pt and the bottom pane ends at y 828 pt (MEASURED, sheet at 1.282 px per pt). The safe box is y 60 to 818 (STATED LR302, plan line 541). [cut here; the rest is in the line]
- upright | `store A5` [B]: Name and BUY, all shapes. Painted: the selected item's name is centred and large (about 27 pt on the upright phone, MEASURED) on a plate or between ornaments, and BUY carries its coin and price: `BUY (coin) 400`. [cut here; the rest is in the line]
- upright | `store A6` [B]: Stock, upright phone. Painted: two whole rows of two cards under the preview (cards about 120 pt high, MEASURED), nothing cut. Composed: one whole row and a cut row; [cut here; the rest is in the line]
- upright | `store A10` [B]: Found weapons heading. Painted: upright phone, a pill centred on a rule; wide shapes, a bar across the stock with the words centred between two short rules. [cut here; the rest is in the line]
- sideways | `store A3` [F]: Sides, sideways phone. Painted content spans x 27 to 823 pt (MEASURED); the safe box is x 59 to 793 (STATED LR302, M52). Composed stands inside. The painted panes are 64 pt wider in all than a real phone allows.
- sideways | `store A7` [B]: Preview on the sideways phone. Painted: one frame holds the figure on its plinth, the turn arrows at the plinth's sides, the name, and BUY. Composed: a small frame for the figure, the name and price under it, BUY under that; [cut here; the rest is in the line]
- iPad, computer | `store A8` [B]: Stock columns. Painted: two columns of large cards on every shape (computer cards about 495 by 388 pt, iPad about 245 by 250 pt, sideways about 222 by 111 pt, MEASURED), four cards in view. [cut here; the rest is in the line]
- computer | `store A11` [B]: Turn arrows. Painted: two curved gold arrows at the plinth's sides, no box. Composed: two 48 pt square iron buttons in the preview's bottom corners; on the computer a key cap under each.
- computer | `store A12` [R]: Legend row and key caps on the computer (`Q Previous Tab`, `E Next Tab`, `Esc BACK`, `[` and `]`). Painted: none. STATED RULINGS-6 M25 (LR402): caps show when a keyboard or controller was last used. The row stays; it should not push BUY up.
- computer | `store A17` [C]: Computer name plate's second line `Plate armour set • Cosmetic look`. No key in the text file holds it. Composed has none.

### teach_captions

- touch shapes | `teach_captions 4` [B]: Touch shapes: a gold arrow flourish stands right of the words. Composed: none.
- not said | `teach_captions 13` [B]: The tools lesson: painted as a strip at the very foot, UNDER the four tools and their helper lines, as wide as the cards. Composed: a box between the cards and the tools.
- not said | `teach_captions 20` [R]: (R7, LR340; RULINGS-3 F10). Painted: both sentences on the summary. Composed: `Press Collect to take it.` alone; the Skip sentence stands on the reveal.
- not said | `teach_captions 28` [R]: (R9, LR342). The composed HUD shows a dash for level, health, gold and kills; painted Level 21, 79 / 100, 624, 2,504.
- not said | `teach_captions 29` [no letter]: Not this screen's: the painting draws the danger marks (red bars, circle, gold ring); the composed warning draws none yet (the boss writer's, held).
- upright | `teach_captions 1` [B]: Upright: the painted ribbon stands a quarter down the screen (about 211 to 248 pt), in clear field about 80 pt under the slot rows. Composed: directly under the slot rows.
- upright | `teach_captions 12` [B]: `Choose a weapon or relic`: painted as a low strip as wide as the cards (about 344 pt upright, 1147 px computer, 724 pt iPad), tight between the build strip and the first card. Composed: a box as wide as its words (170 pt, 255 px, 172 pt).
- upright | `teach_captions 21` [B]: Upright: painted as one strip as wide as the card block (about 310 pt), between the chest and Collect. Composed: a box 156 pt wide over Collect.
- upright | `teach_captions 27` [no letter]: Upright: painted at the foot too (about 750 to 795 pt of 852, two lines). I ask to keep it under the banner there: R5 (LR338) sets the fixed stick's centre 103 pt above the bottom edge in the middle of the width, and the floating stick's [cut here; the rest is in the line]
- upright, sideways, iPad, computer | `teach_captions 14a` [B]: , found after my first mail (MEASURED 9:55 PM by asking the level up screen for its own MISS lines with and without the lessons; no render). [cut here; the rest is in the line]
- sideways | `teach_captions 14` [R]: (G2R-10). Sideways: painted with row cards and the tools in a bottom row, both lessons as strips about 500 and 544 pt wide. Composed: tall cards and a tool rail; [cut here; the rest is in the line]
- sideways, iPad | `teach_captions 15` [C]: The iPad and sideways tiles show Level 21, Pyre Nova and older words for the tools lesson; the plan's first hand (level 2, `run.teach.first_card_tools` as it reads now) stands.
- sideways, iPad, computer | `teach_captions 26` [B]: on iPad, computer and sideways. Painted: the lesson at the foot of the field, in the middle, on every shape (one line on the three wide shapes). [cut here; the rest is in the line]
- iPad, computer | `teach_captions 22` [B]: Computer and iPad: painted at the bottom left, on Collect's row, left of Collect. Composed: centred over Collect.
- computer | `teach_captions 3` [R]: (R8, LR341). Touch: painted a tapping hand with gold rings. Composed: the ring and knob. Computer: painted a mouse and a gold diamond between icon and words. Composed: the `W` `A` `S` `D` caps.

### title

- all shapes | `title T7` [B]: The rider. In the painting he is large on every shape and the card may cover the ground under him. Mine shrinks him to fit the room left: upright `returning_resume` about 168 pt wide against about 300; sideways about 300 against about 450.
- not said | `title T8` [K]: The rider's weapon: painted Greatsword; mine the lance placeholder. The Greatsword rider is owed art (`SCREENS-menus.md:477`).
- not said | `title T9` [K]: The backdrop: painted keep at sunset; mine the marked placeholder `ART OWED: Title painting`. No clean Title painting exists on any shape.
- upright | `title T1` [F]: Upright, every moment: the gear stands at about y 12 pt in the painting; mine at y 60. The upright phone's design box starts at y 60 (MEASURED: `design_box [16, 60, 377, 818]`), the safe area under the clock and camera. [cut here; the rest is in the line]
- upright | `title T2` [B]: Upright `returning_resume`: the painted lettering rises to the very top with the gear beside its crest, which gives the rider and the card their room. Mine keeps the lettering under the whole gear row, and pays for it with a small rider.
- upright | `title T3` [B]: Upright `first_ride`, `returning_main`: the painted button is about 330 wide, inset about 30 pt each side, its foot about 70 pt over the bottom edge. Mine is 361 wide, its foot 50 pt over the edge (box `[16, 746, 361, 56]`).
- sideways | `title T4` [B]: Sideways, every moment: painted lettering top left, the button (or the card and MAIN MENU) under it in the left 40%, the rider filling the right 60%, gear top right. [cut here; the rest is in the line]
- sideways, iPad, computer | `title T6` [B]: `first_ride_starting` (computer, iPad, sideways): the painting shows the run (Keep Level 1 floor, the HUD at 00:00, the small rider at the centre) with the Title painting as a ghost over it; no lettering, no gear, no RIDE. [cut here; the rest is in the line]
- iPad | `title T5` [B]: iPad `returning_resume`: the painted card and MAIN MENU start close under the lettering and fill the left side to the foot. Mine sits at the foot with an empty band of about 150 pt over it.

### upgrades

- all shapes | `upgrades U-A1` [R]: Header, all shapes. Painted: the header is the top row inside the panel's frame, title centred, wallet in a framed box as high as BACK (computer: title in the panel's raised head, BACK and wallet at the screen's top corners). [cut here; the rest is in the line]
- not said | `upgrades U-C4` [C]: Selected row in `forge_save_a`. Painted: MIGHT, short of gold. Composed: Pickup range at 1,600 with BUY live (the list's numbers, `SCREENS-menus.md:464`). The painted state is my `short_gold`.
- upright | `upgrades U-A2` [R]: BACK, all shapes. Painted: arrow and the word BACK on a plate (upright 73 by 50 pt). Composed: arrow in a 48 pt box, no word. Ruling: LR242 (1), "No word".
- upright | `upgrades U-A14` [R]: Short of gold. Painted: a disabled BUY stays and `Need 803 more gold.` is added (upright: inside the button under the word; computer: under BUY). Composed: the line stands in BUY's place. Ruling: M62 (LR439).
- upright | `upgrades U-A15` [B]: Upright, purchase pane height. Painted: card with its buttons about 190 pt (200 at its outer frame); the list has about 560 pt. Composed: card 187 pt and buttons 67 pt, 254 pt in all; the list has 406 pt.
- upright, computer | `upgrades U-A3` [K]: Forge painting. Painted: the forge fills the screen behind the panel and shows at its sides (16 pt each side on the upright phone, about 270 px each side on the computer). Composed: a flat stand-in colour. [cut here; the rest is in the line]
- upright, computer | `upgrades U-A9` [B]: Rows, all shapes. Painted: name, then pips, then price, on one line (computer: thin upright rules between the three, a coin before the price). Composed: small pips set over the price, two lines at the right.
- iPad | `upgrades U-A4` [B]: iPad, forge art's place. Painted: behind the panel only. Composed: a window of 614 by 427 px inside the panel's right pane, over the card.
- iPad | `upgrades U-A5` [B]: iPad, panel. Painted: the frame fills the screen (933 by 732 pt of 1024 by 768). Composed: 970 by 511 pt, with about 63 pt bare above it and 98 pt bare below.
- iPad | `upgrades U-A6` [B]: iPad, list. Painted: one column of rows 465 pt wide that scrolls (7 of 13 in view), beside a card pane 401 pt wide and as high as the frame (626 pt). [cut here; the rest is in the line]
- iPad | `upgrades U-A8` [B]: Phones and iPad, REFUND and BUY. Painted: two equal buttons side by side inside the parchment card's frame, at its foot (upright 151 by 69 pt each, sideways 152 by 62, iPad 170 by 54). [cut here; the rest is in the line]
- iPad | `upgrades U-A10` [B]: Phones and iPad, row icons. Painted (Round 6): no icon on a row. Composed: a lettered disc on every row.
- iPad | `upgrades U-A12` [B]: Card, phones and iPad. Painted: centred: name over a hairline, the description, one bold line `Rank 1 of 5 · Now +8% · Next +16%`, on the sideways phone and iPad a line `2,800 · Need 803 more gold.`, then buttons. [cut here; the rest is in the line]
- iPad | `upgrades U-A16` [B]: Singles on phones and iPad. Painted: a two-line row: name and price (or `Owned`) over the description. Composed: one-line rows; the description shows only in the card when the single is selected.
- iPad | `upgrades U-A17` [B]: `SINGLE PURCHASES` heading. Painted: plain gold capitals over the singles (phones, iPad); a pill centred on the bank's top edge (computer). Composed: a riveted strip as wide as the list.
- iPad | `upgrades U-A20` [B]: Coin on row prices, phones and iPad. Painted (Round 6): the number alone. Composed: a coin before every price. Painted on the computer (Round 5): coin, as composed. One rule for every price in the game would settle it; I ask for it.
- iPad, computer | `upgrades U-C1` [C]: Maxed row. Painted: `5/5` in the price's place (phones, iPad); the computer keeps `1,600` on a maxed row. Composed: five filled pips, no price, no `5/5`. No key holds `5/5` (words by key only); [cut here; the rest is in the line]
- computer | `upgrades U-A7` [B]: Computer, right column and REFUND. Painted: the card at the top right, the SINGLE PURCHASES bank under it with its note inside the bank, REFUND under the ten ranks (408 by 62 px). [cut here; the rest is in the line]
- computer | `upgrades U-A11` [K]: Computer, row icons. Painted (Round 5): a painted icon for each kind and each single (sword, heart, shield, horseshoe, winged heart, chest). Composed: lettered discs. `icon.stat.*` and the three single icons are not in the kit.
- computer | `upgrades U-A13` [B]: Card, computer. Painted: name on a pill on the card's top edge, description, a diamond rule, `Rank 1 of 5`, Now and Next either side of an upright rule, the price in a dark pill, BUY inside the card. [cut here; the rest is in the line]
- computer | `upgrades U-A18` [B]: Maxed card. Painted: `+50% · All ranks bought` on one centred bold line (computer: `+50%` large, `All ranks bought` in a dark pill). Composed: `Now` over `+50%` at the left, `All ranks bought` at the foot right.
- computer | `upgrades U-A19` [B]: Price and BUY. Painted (computer): the price stands directly over BUY. STATED `GAME-PLAN-text.md:445`: `BUY`, "Coin and `{price}` beside it". Composed: the price is at the card's foot, away from the button on the wide shapes.
- computer | `upgrades U-C2` [C]: Rank 0 prices, computer m4. Painted: `2,800` and the like beside empty pips. Composed: `280` and the like, the first rank's prices (BALANCE; LR58).
- computer | `upgrades U-C3` [C]: Wallet mark. Painted (Round 6): a diamond. Composed: the gold coin (`SCREENS-menus.md:139`, "Gold is correct"; Round 5 computer painted coins).

### victory

- not said | `victory A4` [B]: Under the panel. Painted: the settled field, no HUD. Composed: the HUD dimmed and blurred behind the panel. UNKNOWN: I found no plan line that keeps the HUD under Victory.
- wide shapes (sideways, iPad, computer) | `victory A6` [B]: Block frames on wide shapes. Painted: the gold lines in one thin frame, the damage rows in another, the heading seated on each frame's top edge. Composed: two bare columns, no frames.
- not said | `victory A9` [C]: `{dps} DPS` is not painted. The plan adds it (`GAME-PLAN-text.md` line 280: "Optional value in the existing results row when known"). [cut here; the rest is in the line]
- not said | `victory A10` [B]: Total gold. Painted: a divider with a star; `Total gold` large and gold at the left, the number large at the right; `Already in your purse` centred under both. Composed: small, the note at the left, a coin by the number.
- upright | `victory A2` [B]: Scrolling. Painted: nothing scrolls, six damage rows in view on every shape. Composed: the upright phone shows one and a half damage rows, the sideways phone four and a third.
- upright | `victory A3` [B]: The scroll edge (the lead's note). Composed: the foot row is cut by the frame's edge with no fade (upright `Greatsword`, sideways `20 DPS`), over the fixed buttons.
- upright | `victory A5` [B]: Stat plates. Painted: three plates in a row, each with a large icon, a rule, the label and the value (upright: label over value; wide: `TIME 10:00` on one line). Composed: one plate with three cells and a small disc by the value.
- upright | `victory A8` [B]: Damage rows. Painted: one line (icon, rule, name, amount); in plates on the upright phone, between rules on the wide shapes; the top row lit with a gold frame. [cut here; the rest is in the line]
- upright, iPad, computer | `victory A1` [B]: Panel size. Painted: upright 360 by 815 (the whole screen); computer 1220 by 950 (64% by 88%); iPad 795 by 650 (78% by 85%). Composed: upright 323 by about 640, under the HUD; computer 1175 by 738; iPad 837 by 548.
- upright, computer | `victory A7` [B]: Coins. Painted: a coin stack on every gold line (before the label on the upright phone and the computer; before the amount on the iPad and the sideways phone). Composed: one small coin by the total.
- sideways | `victory A11` [B]: Sideways phone, title. Painted: crest, centred title and banner at the top (117 of 355 pt). Composed: the title at the left in one row with the stat plate, no crest, no banner (my PROPOSAL of this afternoon, which I withdraw).
- sideways | `victory A12` [F]: Sideways phone, painted sizes (UI27-4 and UI66-3 m4). Buttons 32 to 37 pt high (touch floor 48, `dk/shapes.py` line 51); row words 10 to 11 pt (floor 12, line 99). [cut here; the rest is in the line]
- sideways | `victory A13` [F]: Sideways phone, Round 5 UI27-4 shows the rider through a gap between the two blocks. At floor sizes the blocks need that width. Not carried.
- computer | `victory A14` [B]: Buttons on wide shapes. Painted: NEXT LEVEL wider and taller than the other three (computer 322 by 93 against 64 high; iPad 207 by 66 against 55). Composed: wider, the same height.

### world_map

- all shapes | `world_map 1` [B]: The map fills the whole screen edge to edge and runs under the header plates and the plaques (all four shapes, both rounds). Composed: a map window inside page margins on the dark floor, under a full header bar.
- not said | `world_map 2` [B]: Each land is a place: a landmark in the middle (ruin and bridge, great tree, mire, pyramid, peaks, citadel, stones and arch, marble court), its flag standing on the ground beside the landmark, the road running through it. [cut here; the rest is in the line]
- not said | `world_map 3` [B]: The knight stands on the road by the Keep's landmark, well below the plaque. Composed: beside the count, at the plaque's right end.
- not said | `world_map 13` [R]: The tip names the land and holds ENTER for an open land (RULINGS-7 TX5 `menu.map.enter`; M37: the lock line stands in place of the land's action). No reference shows ENTER or an open land's tip.
- not said | `world_map 14` [R]: The wallet pill in the header (rule WL, M38). No reference has it.
- not said | `world_map 16` [R]: Back is an arrow without the word (RULINGS-3 line 70, as the lead cites it in M10). UI70 paints `BACK`; UI81 paints the arrow alone.
- not said | `world_map 17` [B]: , with the library. Header: the reference has two floating plates over the map, Back at the left and a centred title plate with the wax seal and laurels. [cut here; the rest is in the line]
- phones | `world_map 18` [F]: Phones, UI81-3 and UI81-4 (`fog_lifting`, `fully_open`): all eight lands stand in one view, with plaques about 20 to 22 pt high. [cut here; the rest is in the line]
- not said | `world_map 20` [C]: UI81 paints the same red sunburst flag on all eight lands and no knight. The plan: eight lord flags, never the sunburst on all eight (`SCREENS-menus.md:479`, 603; M36), and the knight is drawn (M35).
- not said | `world_map 21` [C]: UI81 writes `0/10` under a land that is locked and shows it lit. The plan's content stands (counts and locks from the save); the lit, sun-rayed look of the newly opened Weald is the painting's and is wanted (line 34).
- upright | `world_map 11` [no letter]: Near match. Upright phone UI70-3: plaques one under the other in the middle, the flag under the plaque at the left, the bar at the right, the tip at the foot. Mine has the same order. [cut here; the rest is in the line]
- upright | `world_map 12` [B]: Upright tip: reference is one plate with the two lock lines centred and large, nothing else. Composed: land name and count on a first row, the lines small and at the left with a small padlock.
- sideways | `world_map 8` [B]: Sideways phone UI70-4: one row of lands, each a tall scene (plaque, count, flag on the ground, landmark, road across the middle), the pan bar lying on the map's foot. [cut here; the rest is in the line]
- sideways | `world_map 9` [no letter]: Near match. Sideways side panel: reference 216 by 307 pt, composed 260.5 by 301.
- sideways | `world_map 10` [B]: Sideways panel content: reference is the land name centred in gold, a gold rule, the two lock lines centred. Composed: name at the left, a ground picture, a count pill, small dim lines at the left.
- sideways, computer | `world_map 19` [F]: Plaque height: reference 59 px on the computer (floor 73), 40 pt on the sideways phone and 29 or 35 pt on the upright phone (floor 52). The plaques stay at the floor; the painted proportion (long and low) cannot be held. [cut here; the rest is in the line]
- iPad | `world_map 5` [B]: iPad UI70-2: plaques in two rows of four, each one plate with the name on two lines, a rule and the count inside. Composed: one-line plaque with the count as a pill under it.
- iPad | `world_map 7` [B]: iPad tip: a strip across the foot with a small ground picture at the left, the lock lines small at the far right. The plan asks `a large attached land tip` (`SCREENS-menus.md:497`); mine is not large and reads as a footer.
- iPad, computer | `world_map 6` [R]: iPad and computer: the chained plate hanging from the selected land is not built (KIT-RULINGS point 4; M37: no plaque hangs from a land). The tip is a detail area.
- computer | `world_map 4` [B]: Computer: no side panel takes width from the map in the reference; the eight lands use the full 1920. Composed: a panel 420 wide and 906 high, 364 by 517 of it a cropped ground picture (my proposal 8). [cut here; the rest is in the line]
- computer | `world_map 15` [R]: Key legend at the foot on the computer (M25, LR402). No reference has it.

## 10. Things said by one writer that touch another's screen

Per screen (the file that says it): each sentence that names another writer, another writer's screen, or a part said to be shared with one, quoted (STATED by the file named). I picked the sentences by a search for the screens' names and for the words `writer`, `not my part`, `not mine`, `shared with` (MEASURED). Screens of the same writer are left out.
A quote over about 300 characters is cut with `[cut]`.

### abandon_confirm (4)

- `abandon_confirm` under "Abandon confirm: reference beside composed" touches another writer (named in the quote): "The other UI80 pictures are the Buy, Refund and lock prompts, not mine."
- `abandon_confirm A8` touches delete_save: "The bright red is kept for `DELETE SAVE` alone (LR301, `SCREENS-menus.md:476`)."
- `abandon_confirm` under "Shapes and moments with no reference" touches loadout: "`abandon_and_ride` (M14): the same prompt with the title `ABANDON AND RIDE?` over the Loadout."
- `abandon_confirm` under "My proposals after point 2" touches loadout: "Stand: `ABANDON AND RIDE?` drawn over the Loadout (M14; no painting)."

### app_icon (1)

- `app_icon I1` touches store: "Missing from mine: the App Store 1024 tile, the Android adaptive background layer (432), the Android single-colour helmet layer (432), the Google Play 512 tile as a file (I show its 30% corner cut only), web manifest `any` 512 and `maskable` 512 and 192 as files (I show one 192 and one ringed cut)."

### banish_confirm (1)

- `banish_confirm T2` touches end_run_confirm, restart_confirm: "Composed: `button.warn` red, my PROPOSAL 13, read from R21's reason (it spends a charge and removes an item for the run; it matches End the run and Restart)."

### boss_bar (4)

- `boss_bar 1` touches pause: "RULINGS-6 R1 (LR334) and LR-U5 put Pause, Gold and Kills down the right edge and the clock right of the slots, so that room is taken; my bar stands in the HUD's `boss` room."
- `boss_bar 20` touches pause: "Pause mark: painted in a square tile joined to the track."
- `boss_bar` under "Trim" touches another writer (named in the quote): "Not mine, seen on the same sheets: the clock without a pill and with star flourishes, the walled ring with gates, the boss at about twice the composed size, the damage number."
- `boss_bar 1` touches hud: "follows the HUD writer's rebuild of the upright top row."

### boss_warning (2)

- `boss_warning` under "Trim" touches another writer (named in the quote): "Not mine, seen on the same sheets: the entry marker (painted: a gold-rimmed tab with a chevron on the screen's edge; composed: the HUD's stand-in tile with `icon.boss_skull`), the clock without a pill, the enemies fading to ash (LR33, STATED `SCREENS-run.md:906`), the red danger marks in the field, [cut]"
- `boss_warning 14` touches another writer (named in the quote): "Not mine: red danger marks and a boss inside a gold ring during the warning."

### buy_confirm (1)

- `buy_confirm A8` touches loadout: "Painted Loadout proofs (UI73-3, UI38) show the parent sharp and barely dimmed; UI80 shows it dimmed."

### campaign_ending (2)

- `campaign_ending E1` touches mount_won, victory: "Ruled by the lead at 9:31 PM MT, Mon Nov 30, 2026: "the Ending draws no arrow, as Mount won (M74, LR451)"; Escape, controller `B` and the device's Back go back to Victory with the ending still pending."
- `campaign_ending` under "After G2R-13 Part 1 (10:20 PM MT): each B, its par" touches title: "`display` by fit, 46, 34, 64, 77 (points 7, 8), unless Part 2 gives the Title's lettering its own size (point 27)."

### chest (5)

- `chest 2` touches another writer (named in the quote): "B (not my part: the shared run underlay)."
- `chest 10` touches victory, defeat: "B (shared part: Victory and Defeat use it too)."
- `chest` under "Counts" touches another writer (named in the quote): "B 34 (item 2 is the shared underlay, not my part; item 34 is "B, else F")."
- `chest 2` touches hud: "Need: the shared run underlay sharp and dimmed (the HUD writer or the library)."
- `chest` under "Sizes wait for G2R-13. By item" touches victory, defeat: "Need: the library's gold block (Group 1, item 5) redrawn once for Chest, Victory and Defeat; its least width and height."

### codex_achievements (1)

- `codex_achievements S6` touches title: "Built with (G2R-13 Part 1): `title`: 28, 28, 48 w, 72 w, steps 1.0, 0.86, 0.72 (points 7, 8)."

### codex_armoury (1)

- `codex_armoury W10` touches loadout, store: "Buy it in the Store or Loadout.` in a pill plate under the description."

### codex_bestiary (1)

- `codex_bestiary` under "After G2R-13 Part 1 (read 10:19 PM MT)" touches another writer (named in the quote): "Standing by a ruling or the list, not mine to drop: the entry beside the grid on iPad and computer (M69;
- (continued) OPEN Q8 asks whether it still stands), the slain tally as a dash (FX, M72), all bodies on a land page (the list), the rule's sentence on a land-rule entry (the list), the class words on a lord [cut]"

### controller_lost (3)

- `controller_lost 14` touches hud: "HUD under it."
- `controller_lost 14` touches another writer (named in the quote): "Not mine."
- `controller_lost` under "After G2R-13 Part 1 (added 10:23 PM MT)" touches another writer (named in the quote): "The panel's width: OPEN 9 (shared with FALLEN)."

### credits (2)

- `credits` under "The moment with no reference" touches settings: "It stands over the caller's floor, not the Ending painting (M80: Credits open from Settings only)."
- `credits` under "My PROPOSALS in the module (point 2)" touches settings: "The menu floor from Settings: OPEN 8."

### defeat (3)

- `defeat A17` touches hud: "Composed: the name at 16, the bar 419 wide and 14 high. -> The bar at the panel's inner width and the HUD bar's own height; the name at `head` size."
- `defeat A17` touches hud: "The ring name in `head` 24, 24, 40, 55 (two lines kept for the longest name); the bar at the panel's inner width and the HUD bar's height | 7"
- `defeat` under "After G2R-13 Part 1 (added 10:23 PM MT)" touches boss_bar: "Standing because the painting has the same: the panel at the right at about 60% of the width; the scene at 22% on the upright phone; one panel size per shape; the ring block as the boss bar with the name over it; the boss-ring bar half full (UI28-1 m2 shows about half)."

### delete_save (3)

- `delete_save 20` touches settings: "Dim layer: the painted parent is dim and blurred but readable as Settings, with the painted sky around it; composed is close to black."
- `delete_save 21` touches settings: "Not mine: the parent under the layer (Settings as a framed panel on a painting, crest, tiles) is in the Settings writer's DIFF."
- `delete_save` under "How I would rebuild (each B)" touches another writer (named in the quote): "Need: `chrome.prompt` to draw them (the same head as the title banner of G2R-13)."

### end_run_confirm (1)

- `end_run_confirm 9` touches another writer (named in the quote): "Rebuild: not mine."

### evolution (2)

- `evolution E11` touches another writer (named in the quote): "Composed: plate alone on phones (my PROPOSAL 15, agreed with the chest writer)."
- `evolution E11` touches another writer (named in the quote): "Need: the crest at 52 lapping 23 in `chrome.title_banner`; I tell the chest writer."

### found_banner (2)

- `found_banner 5` touches hud: "Not this screen's: on the upright painting the HUD head is one compact row and the slots stand higher; the ribbon hangs from the HUD's rooms, so it moves when the HUD writer's screen moves."
- `found_banner` under "Counts" touches another writer (named in the quote): "One line (5) is another writer's."

### hud (6)

- `hud` under "Sizes read from the references" touches boss_bar: "Boss bar height | 16.5, 16 | 14, 16 | 24, 20 | 36, 26"
- `hud A12` touches boss_bar: "wide shapes | the name plate sits on the boss bar | 6 to 8 pt between plate and bar | B"
- `hud T13` touches boss_bar: "all | boss bar has a gold rim, pointed ends, a glossy fill; iron track, flat fill | K: `bar.boss.track` (the tool's note: joins fail)"
- `hud A12` touches boss_bar: "wide shapes: name plate on the boss bar, no gap | none"
- `hud` under "Each B line, the part and the size" touches level_up: "Point 32's sizes are the Level up strip's | 6"
- `hud` under "Each B line, the part and the size" touches pause: "S13, S19 (Pause) | `S.pause_box` as the library sets it; asked: point 13's Back box row, 64 and 72 | 7"

### import_save (2)

- `import_save 33` touches settings: "Not mine: the parent under the layer is in the Settings writer's DIFF."
- `import_save` under "How I would rebuild (each B)" touches settings: "Shared with Settings `Save status` (the same look on UI69-2 m8): ask the library for `w.fact_row(label, value)`."

### kit_swatch (5)

- `kit_swatch S3` touches hud: "Need: G2R-13's strip or HUD part (seal and level in one plate, chained to the bar); if the HUD writer has it, it should be the library's."
- `kit_swatch S10` touches land_view: "Need: the shared land-plate or header part (the Land view writer has the same piece)."
- `kit_swatch S3` touches hud: "Part 1 names no such part (point 35 names the readouts only); I use the HUD writer's if the library takes it, and the loose pieces stand until then."
- `kit_swatch S8` touches title: "RIDE as the Title's own `hero` 162 / 80 and UPGRADES as `second` 96 / 45 (point 13)."
- `kit_swatch` under "After G2R-13 Part 1 (10:20 PM MT): each B, its par" touches level_up: "This is the Level up's card, not the tall card UI47-1 shows; the table's form rules (point 3)."

### land_rules (5)

- `land_rules 8` touches hud: "Not this screen's: the upright HUD head is taller than painted, so the plate stands about 74 pt lower than painted (it hangs from the HUD's rooms)."
- `land_rules 1` touches hud: "Needs from the HUD writer: the notices' room to start level with slot row 1 right of the slots on the three wide shapes (today my room starts under the clock's row)."
- `land_rules` under "Asked" touches found_banner: "Plate end and crest on passing notices: one rule for found banner, lessons and land rules (PROPOSAL: Round 6's quiet plate, pointed ends, no crest)."
- `land_rules` under "Counts" touches another writer (named in the quote): "One line (8) is another writer's."
- `land_rules` under "After G2R-13 Part 1 (written 10:24 PM MT; no rende" touches hud: "Needs the HUD writer's room."

### land_view (2)

- `land_view 18` touches world_map: "Need: agree the size again with the World Map's writer (their map keeps 44 pt)."
- `land_view 1` touches title: "The library's header, points 23 to 26: iron plate 72, 52, 96, 128 high; Back as the arrow box (48, 48, 64, 72; so F 6 is met); the land's name in `title` (28, 28, 48, 72) in gold capitals by the steps of point 8; seal 30, 30, 40, 56 astride the top edge with a rule under the word; sideways the [cut]"

### leave_prompt (1)

- `leave_prompt 8` touches another writer (named in the quote): "Rebuild: not mine."

### level_up (2)

- `level_up A12` touches pause: "I found no ruling that names this (UNKNOWN). -> Upright: the panel under the HUD rows keeps level, health, clock, gold and Pause readable (A1)."
- `level_up A12` touches pause: "Dim layer about 45% with no blur; the HUD's readouts above it; Pause under it | 34, 35; Q1"

### loadout (2)

- `loadout` under "After G2R-13 Part 1 (added 10:22 PM MT): each B li" touches title: "Part 2 gives the form (point 27); question in OPEN.md | Back box 48, 48, 64, 72 (13); `title` 28, 28, 48, 72 (7); wallet plate 34, 34, 46, 64 with `number` (23)"
- `loadout` under "My proposals against Part 1 point 2" touches another writer (named in the quote): "1, the preview shows what rides out: stands, it is M44 (LR421), not mine."

### mount_won (1)

- `mount_won` under "Sheets (MEASURED: 8 made; 6 opened, and the three " touches world_map: "MEASURED: the Round 6 clean folder holds Mount won only on the upright phone (UI81-3_m1_c, UI81-3_m3); its UI81-1, -2 and -4 files are World map moments (m2, m6)."

### outfitter (5)

- `outfitter 8` touches store: "`locked_look`: `Buy this look in the Store.` centred in the same iron bar with ornaments, in the bold serif at about 19 pt."
- `outfitter 9` touches store: "MEASURED (layouts built in memory at 7:51 PM; the upright and computer pictures opened): at 100% the task fits no cell on any of the four shapes, and `locked_look` focuses a Store look, so the words `Rider of Every Beast: 0 of 9` are on none of the four 100% pictures of that moment."
- `outfitter 10` touches store: "STATED: the plan's Store line names Old Legion as an available look; the moment asks only for a locked Store look."
- `outfitter` under "After G2R-13 Part 1 (added 10:22 PM MT): each B li" touches title: "Part 2 gives the form (point 27) | Back box 48, 48, 64, 72 (13); `title` 28, 28, 48, 72 (7); wallet plate 34, 34, 46, 64 (23)"
- `outfitter 8` touches store: "Lock line centred in the same foot bar | `label` 20, 20, 26, 32 (7, correction 2: "a prompt's lines"); `Buy this look in the Store.` is 240.5 pt at 20, fits 345"

### pause (1)

- `pause 14` touches another writer (named in the quote): "Rebuild: not mine."

### post_revive (6)

- `post_revive A1` touches hud: "This is the HUD module's field fixture, which my module shows as it stands (my PROPOSAL: foes stay where the HUD lays them). -> The HUD writer's field at the painted scale."
- `post_revive A1` touches hud: "Need: the lead's word to the HUD writer; nothing from the library."
- `post_revive A2` touches hud: "[R] HUD numbers."
- `post_revive T2` touches hud: "[R] The HUD plates and the Pause box are the HUD module's; their look against the painting is the HUD writer's sheet (R35 for the values)."
- `post_revive A1` touches hud: "Not my module (the HUD's field and its readouts) | 35"
- `post_revive` under "After G2R-13 Part 1 (added 10:23 PM MT)" touches hud: "The foes stay where the HUD lays them: stands (the field is the HUD's)."

### refund_confirm (1)

- `refund_confirm` under "How I would rebuild each B, and what I need" touches abandon_confirm: "So every B here is a change to that part, asked of the library, and the same for Buy, Abandon and the other prompts."

### remap_keys (12)

- `remap_keys` under "remap_keys: no painted reference; the design carri" touches settings: "Design carried over (M26, LR403: a full view like Settings): the Settings rows of R5 UI34-1 m6 on the computer and R6 UI69-2 m6 take 2 on the iPad."
- `remap_keys 1` touches settings: "Painted Settings is a framed iron panel on a painted sky, with the crest, a centred title and a worded BACK button at the top left."
- `remap_keys 1` touches settings: "Follows the header of G2R-13 and the Settings rebuild."
- `remap_keys 5` touches settings: "Key legend at the foot left on the computer: painted Settings has none (M25, LR402)."
- `remap_keys 6` touches settings: "Row words: painted about 1.45 times composed on the computer, 1.7 times on the iPad (MEASURED on `Effect brightness` in the Settings sheets)."
- `remap_keys 11` touches settings: "Crest, star divider under the title, frame, painted ground: as Settings."
- `remap_keys` under "How I would rebuild (each B)" touches settings: "1, 8, 11: the header and panel parts of G2R-13, as Settings uses them."
- `remap_keys` under "How I would rebuild (each B)" touches settings: "2, 3, 6, 7: the list inside the panel at its full width; ruled rows from the library (the same row Settings takes), at the G2R-13 sizes."
- `remap_keys` under "Each B line, the part and the size it is built wit" touches settings: "Point 27: Settings is a tall panel with a head of the first form (point 20), and Part 2 gives it."
- `remap_keys` under "Each B line, the part and the size it is built wit" touches settings: "The Settings row part, as Part 2 gives it; sides and room by point 39."
- `remap_keys 10` touches settings: "`section` 26, 39 (points 7, 33); gold capitals, form `rules` or plain, as the Settings rows' head is ruled."
- `remap_keys` under "My PROPOSALS (`scr.propose` in the module)" touches settings: "Falls, point 2: the list 720 pt wide at most in the middle of the page (painted Settings fills its panel): OPEN 11."

### restart_confirm (2)

- `restart_confirm` under "Restart confirm (UI29, moment 4): reference agains" touches hud, found_banner: "It is the HUD's caption ribbon at the Found banner's place (R34), no painted design to carry; it follows the HUD writer's notice."
- `restart_confirm` under "After G2R-13 Part 1 (added 10:23 PM MT)" touches hud: "It has no painting and follows R34; it stands until the HUD's notice is ruled in Part 2."

### resume_panel (1)

- `resume_panel` under "Stand" touches codex: "`Weapons` and `Relics` from the Codex's keys (words, not look);"

### revive_prompt (9)

- `revive_prompt` under "Revive prompt (FALLEN): reference against composed" touches revive: "Sheets: 4 in this folder, all opened (MEASURED): `revive_prompt` on the computer, the iPad, the upright phone and the sideways phone against Round 6 UI65-1, -2, -3 m1 and UI65-4 m1 take 2."
- `revive_prompt A1` touches hud: "Library: `side_panel(within=, side=)` already takes the side; I need the rider's ring box from the HUD module."
- `revive_prompt A6` touches hud: "[R] HUD numbers."
- `revive_prompt A7` touches hud: "This is the HUD module's field fixture, not my module; I name it here because the prompt reads against it. -> The HUD writer's field at the painted scale."
- `revive_prompt A7` touches hud: "Need: the lead's word to the HUD writer."
- `revive_prompt T6` touches hud: "[R] The Pause box and the HUD plates are drawn by the HUD module in its frozen state (R35 for the values)."
- `revive_prompt T6` touches hud: "Their look against the painting is the HUD writer's sheet, not mine."
- `revive_prompt A7` touches hud: "Not my module (the HUD's field)."
- `revive_prompt A7` touches hud: "No blur under the panel; the HUD's readouts stand at full strength | 34, 35"

### save_notices (3)

- `save_notices` under "References (8 of 24 pictures have one)" touches title, main_menu, settings: "No reference: cannot_save_first_launch carries the m6 banner onto the Title (UI67); other_tab_read_only carries the m7 notice onto Main (UI68); incompatible carries the prompt of UI69 m5 (crest, gold title, divider, worded buttons) as a full view;
- (continued) controller_lost_menu draws nothing new and is [cut]"
- `save_notices 6` touches credits, settings: "Not mine: the Save group under the notice (disabled buttons two by two on the phone, Credits) and the Settings header are in the Settings writer's DIFF."
- `save_notices` under "Each B line, the part and the size it is built wit" touches main_menu, settings: "controller_lost_menu, cannot_save_first_launch, other_tab_read_only (no reference): the parents' own rebuilds (Settings, Title, Main) with the banner as above; the sheet says `no reference`."

### settings (7)

- `settings A8` touches credits: "Save group, phones: Save status, then four large buttons two by two (upright 160 by 74 pt, sideways 234 by 57); all in view | Four tapped rows, full width, 52 pt, words at the left; on the sideways phone the list scrolls and Delete and Credits are out of view | B (my PROPOSAL 1, rows not buttons, [cut]"
- `settings A9` touches credits: "Save group, iPad and computer: four wide buttons in a column, words centred (iPad about 460 by 62 pt), thin dividers between; on the iPad Credits is set apart by a star divider | Thin rows, words at the left | B"
- `settings A11` touches pause: "From Pause: Import and Delete dimmed, no reason | The line `Not during a run."
- `settings A12` touches pause: "From Pause: a solid panel over the dimmed run | Tabs and rows stand loose on the dimmed run | B (A1 cures it; M21 asks only that it lies over the frozen run)"
- `settings T6` touches main_menu: "The scene behind the panel (sunset and ruin from Title or Main) | iron floor | K (UNKNOWN to me whether the kit holds the menu scene; no such file in `parts/`)"
- `settings 6` touches another writer (named in the quote): "Needs: the library's banner part changed (shared with the saves writer and every menu)."
- `settings` under "My PROPOSALS under point 2" touches credits: "Fall: 1 (Export, Import, Delete, Credits as tapped rows); 2 in its look (the status plate with a check mark; the place of `Save code copied.` is OPEN 6); 3 (rows at most 720 pt, rail 200 pt, bar beside the rows); 11 (an arrow mark on tapped rows); 13 (the groups a ring's reach under the header bar: [cut]"

### stable (2)

- `stable A1` touches title: "Title in `title` by its steps (points 7, 8, 25)"
- `stable S2` touches title: "Header title | `title` 28, 28, 48 w, 72 w (point 7)"

### store (1)

- `store A1` touches title: "B | `chrome.header`, crest form: iron plate 72, 52, 96 w, 128 w high; seal 30, 30, 40 w, 56 w astride the top edge; STORE in `title` 28, 28, 48 w, 72 w, gold capitals, centred, steps 1.0, 0.86, 0.72; rule with a diamond under it; Back box 48, 48, 64 w, 72; wallet plate 34, 34, 46 w, 64 w with its [cut]"

### teach_captions (7)

- `teach_captions 28` touches hud: "The composed HUD shows a dash for level, health, gold and kills; painted Level 21, 79 / 100, 624, 2,504."
- `teach_captions 29` touches another writer (named in the quote): "Not this screen's: the painting draws the danger marks (red bars, circle, gold ring); the composed warning draws none yet (the boss writer's, held)."
- `teach_captions 14a` touches another writer (named in the quote): "Needs from the level up writer: the sideways `lesson_rooms` as one row and no room on the rail; and its word on the cards' least height. iPad and computer at 150%: the tools lesson as a strip under the helper lines (line 13) in the foot's free room, to be measured."
- `teach_captions` under "Counts" touches another writer (named in the quote): "One line (29) is another writer's."
- `teach_captions 12` touches another writer (named in the quote): "Needs the level up writer's room."
- `teach_captions 22` touches another writer (named in the quote): "Needs the chest writer's room."
- `teach_captions` under "First boss" touches level_up, hud: "What comes through the hosts, not built by me: the dim without blur and the HUD's readouts over it (points 34, 35), the gold tools (36), the Level up heads (20 to 22), the chest's head."

### title (3)

- `title T6` touches hud: "[B] `first_ride_starting` (computer, iPad, sideways): the painting shows the run (Keep Level 1 floor, the HUD at 00:00, the small rider at the centre) with the Title painting as a ghost over it; no lettering, no gear, no RIDE."
- `title T6` touches pause: "The painting's way also ends my objection (Pause over the gear): the gear is gone by then."
- `title T15` touches pause, loadout: "needs a touching tile strip in the library (one shared strip part; the Pause and Loadout strips want the same)."

### upgrades (5)

- `upgrades m2` touches store, buy_confirm: "of each UI72 tile is the Buy prompt (the Store writer's `buy_confirm`)."
- `upgrades U-A19` touches store: "Needs: the button with a price, as the Store's."
- `upgrades U-S1` touches title: "the header's title | `title` 28, 28, 48 w, 72 w; steps 1.0, 0.86, 0.72, then a row of its own (points 7, 8, 25)"
- `upgrades` under "My own PROPOSALS that depart from the painting and" touches another writer (named in the quote): "The title at the left after Back (it was L4's, not mine; it goes with point 23)."
- `upgrades` under "PROPOSALS that do not depart from the painting, an" touches store, buy_confirm: "The focus on BUY in `focus_row_buy` and the moment ids and state keys the Store writer's `buy_confirm` uses (`forge_save_a`, `single_selected`; `wallet`, `ranks`, `owned`, `selected`) stay as they are."

### victory (7)

- `victory A1` touches hud: "Composed: upright 323 by about 640, under the HUD; computer 1175 by 738; iPad 837 by 548. -> The painted share per shape, never smaller; taller where the longest content needs it."
- `victory A4` touches hud: "Painted: the settled field, no HUD."
- `victory A4` touches hud: "Composed: the HUD dimmed and blurred behind the panel."
- `victory A4` touches hud: "UNKNOWN: I found no plan line that keeps the HUD under Victory. -> The field with no HUD under the panel."
- `victory A4` touches hud: "Need: one word from the lead, and `chrome.parent` or `chrome.hud` with the HUD off."
- `victory A4` touches hud: "HUD readouts over the dim, or none: Q1 | 34, 35"
- `victory` under "After G2R-13 Part 1 (added 10:23 PM MT)" touches hud: "Held until Q1 is answered: the upright panel over the HUD."

### world_map (2)

- `world_map 17` touches title: "Back box 48, 48, 64, 72; title plate over the map with the seal; `title` 28, 28, 48, 72 by its steps."
- `world_map 22` touches title: "Land name `name` 18, 18, 26, 42; count `number` 18, 18, 24, 38; title `title`; all Vollkorn Bold | 6, 7"

### Shared things on which two files give different words or numbers

Found by my reading (MEASURED: each quote read in the line named). I did not compare every pair of files; whether there are more is UNKNOWN. I say only that the files differ, not which is right.

- Rank marks, the kit's piece. `hud T9`: "the kit's rank pips are `pips.diamond` filled and empty (KIT-RULINGS point 1). UNKNOWN which row chose diamonds over stars". `title T22` (rebuild list): "the kit has `pips.star.filled`"; `resume_panel` rebuild list, P10, P18: "the kit has `pips.star.filled`".
- (continued) `pause 29` (added by 10:08 PM MT): "Composed: the kit's diamonds, filled and empty (`pips.diamond.*`)". The files name different kit pieces for the same marks.
- Body in the sans face: which ruling. `delete_save 8`: "UNKNOWN to me which ruling chose sans for a prompt body; if none, B". `import_save 20`: "UNKNOWN to me which ruling set sans and red for these lines; if none, B". `settings T11` letters it R: "the library's type scale, LR332 (3) L1) until G2R-13 says otherwise". `store S12`: "none if `body` stays sans by LR241;
- (continued) say so if serif is ruled". Two rulings are named for it and two files find none.
- The HUD under a panel or prompt (one shared layer). `chest 2`: "Painted: field and HUD dimmed and sharp, HUD words readable." `pause 14`: "Reference: dimmed and sharp." `level_up A12`: "painted at full strength on the phones and iPad, dim on the computer ...
- (continued) Needs a ruling: is the HUD above or under the dim layer." `victory A4`: "Painted: the settled field, no HUD." The paintings of these screens differ; the writers ask for one layer.
- Boss name size (painted; upright, sideways, iPad, computer). `hud` table "Sizes read from the references", row Boss name: 14, 17, 25, 33. `boss_bar` table "The sizes read", row Name, size: about 14 to 15, about 16.5, about 24, about 35.
- Boss bar height (painted; upright, sideways, iPad, computer). `hud` table, row Boss bar height: 16.5, 14, 24, 36. `boss_bar` table, row Health bar, wide by high: 198 by 9 in the panel (lord: 227 by 16), 223 by 14, about 400 by 24, 625 by 39.
- Gear box on the upright phone (same writer, two screens). `title T17`: "painted about 53 (upright), 70 (sideways), 75 (iPad), 120 (computer)". `main_menu M14`: "painted about 64 (upright), 70 (sideways), 75 (iPad), 120 (computer)". The upright numbers differ.
- Bar tracks: kit piece or drawn by the library. `kit_swatch S17`: "UNKNOWN whether the track is a kit piece or drawn by the library". `hud T3, T4, T13` name kit pieces: `bar.health.track`, `bar.xp.track`, `bar.boss.track`; `boss_bar 15` names `bar.boss.track` (the kit marks it `fault`).
- The notice plate's ends. `teach_captions 8`: "painted with pointed ends and a thin gold rim". `land_rules 12`: "Round 6 paints a plain dark plate with a thin gold rim and slightly cut corners; Round 5 paints pointed ends", and its rebuild list asks "the lead's word on which end: pointed (Round 5) or cut corners (Round 6)".
- The menu header: where title and crest stand (one shared header part). `codex_achievements S1` (the Codex shell): "Painted: one riveted iron plate, Back at the left, the crest (wax seal on laurel) and CODEX in gold beside it"; `S2` asks "a word from the lead, because draft D8 centres the title under the crest and the painted Codex has crest and title at the left with the tabs beside them".
- (the menu header, continued) `credits C2`: "Painted: centred in the header plate, under the crest". `store A1`: "crest (seal and laurels) over STORE in the centre". `stable A1`: "title centred, crest at its left, sprigs and gold rules at both sides". `loadout 1`, `outfitter 1`, `land_view 1`, `upgrades U-A1`, `world_map 17` and `settings` rebuild 2 also read a centred title.
- (continued) The paintings differ; the writers ask for one header part.
- Back in the header: a word or an arrow. `loadout 1`: "BACK is a worded plate"; `outfitter 1`: "a worded BACK plate"; `remap_keys 1`: "a worded BACK button at the top left"; `settings` rebuild 2: "Back as a worded plate at 48 high". `codex_achievements S9` (the Codex shell): "Painted: a gold-rimmed plate with a thick gold arrow about 28 pt long";
- (continued) `credits C7`: "Back arrow place. Painted (upright): inside the header plate at its left, 57 by 44 pt". The paintings differ.

### A late line that names a ruling and another writer's screen

- `teach_captions 14a` (lettered B; added to that file by 10:00 PM MT, after my first mail; sections 9 and 10 quote parts of it). STATED there: "The painting keeps the title, the build strip and the four tool helper lines beside both lessons on every shape. Composed, at Text size 100%: on the sideways phone the two lessons cost all three".
- (14a, continued) "on the upright phone they cost the title's plate. At 150% the iPad and the computer lose the helper lines. Without the lessons the same hand gives up nothing at 100%. R17 says the helper lines are never hidden, and the first hand is where they are read first."
- (14a, continued) Its rebuild line asks: "Needs from the level up writer: the sideways `lesson_rooms` as one row and no room on the rail; and its word on the cards' least height." MEASURED: the word `lesson` stands nowhere in `level_up/DIFF.md` as I last read it, so that file does not answer this line.
