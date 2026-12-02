# The composed screens' closing files

One folder a module, 49 of them. A folder holds what the helper who composed the screen wrote, as it stood at the close of the fourth and last drawing of the screens (Dec 2, 2026). The row of the screen in `game-plan/LEAD-RULINGS.md` names it.

- `RULES.md` (all 49 modules): the screen's rules in words. Every one holds these eight heads: `What the screen is`, `Arrangement`, `Rulings that hold`, `Moments and counts`, `Stand-ins`, `Open`, `Plan facts replaced` and, last, `Known items`.
- `DIFF.md` (47 modules): the look, the reference picture against the composed screen, written as the work went. It is the working record behind `RULES.md`.
- `OPEN.md` (20 modules): the questions the writer put while he worked. What stands open at the close is under the head `Open` of `RULES.md`.
- 180 other files (55.5 MB): the sheets, crops and tables of a look folder that one of the three files names by its file name, and the files of a folder that one of them names.

`LOOK.tsv` lists every file laid here with its bytes and two md5s: as the writer left it on the planning machine and as it stands here. 88 files differ: the quote pass changed them (`QUOTE-PASS.tsv` beside this file lists every string it turned; quotation marks hold Brandon's words alone, P2C-174).

The one list of what is still a stand-in is `research/round7/compose/STAND-INS.md`; the one list of known items is `research/round7/compose/KNOWN-ITEMS.md`. Both are collected from the `RULES.md` files here.

## What a path in these files means

The files were written on the planning machine and name its paths. In the repo:

| In a file here | In the repo |
|---|---|
| `out/<module>/look/<file>`, `look/<file>`, or a sheet named by its file name alone | `research/round7/compose/look/<module>/<file>` where `LOOK.tsv` lists it; else the file stayed on the planning machine (the table below counts them) and is no part of the plan |
| `out/<module>/<moment>_<shape>.webp`, or a picture named by its file name alone | `research/round7/compose/gallery/<module>/<moment>_<shape>.webp` |
| a picture whose name ends in `_t125.webp` or `_t150.webp` | `research/round7/compose/known/<module>/` where a known item names it; else it is not in the repo, and its layout is `research/round7/compose/layouts/<module>/<moment>_<shape>_t125.json` (or `_t150.json`) |
| `layouts/<module>/<file>` | `research/round7/compose/layouts/<module>/<file>`; a layout of 125% or 150% has `_t125` or `_t150` before `.json` |
| `screens/<module>.py`, `dk/widgets.py`, `compose.py`, `rules.json`, `list/<file>` | the same path under `research/round7/compose/` |
| `lead/<file>`, or `/home/user/workspace/dk_decisions/round7/lead/<file>` | `research/round7/lead/<file>` |
| `<helper>/<file>` for a helper's folder, or `/home/user/workspace/dk_decisions/round7/<helper>/<file>` | `research/round7/reports/<helper>/<file>` |
| a path that begins `/tmp/` | the writer's scratch on the planning machine; not in the repo |

## The modules

| Screen | Row | Module | `RULES.md` | `DIFF.md` | `OPEN.md` | Other files laid | Stayed on the planning machine |
|---|---|---|---|---|---|---|---|
| HUD | LR492 | [`hud`](hud/RULES.md) | yes | yes | yes | 19 | 30 files, 16.4 MB |
| Level up | LR493 | [`level_up`](level_up/RULES.md) | yes | yes | yes | 6 | 3 files, 1.3 MB |
| Level up | LR493 | [`banish_confirm`](banish_confirm/RULES.md) | yes | yes | no | 0 | none |
| Chest | LR494 | [`chest`](chest/RULES.md) | yes | yes | yes | 9 | 79 files, 21.8 MB |
| Evolve | LR495 | [`evolve_fuse_choice`](evolve_fuse_choice/RULES.md) | yes | yes | yes | 2 | 18 files, 5.3 MB |
| Evolve | LR495 | [`evolution`](evolution/RULES.md) | yes | yes | no | 6 | 27 files, 6.9 MB |
| Evolve | LR495 | [`fusion`](fusion/RULES.md) | yes | yes | no | 4 | 18 files, 3.9 MB |
| Boss | LR496 | [`boss_bar`](boss_bar/RULES.md) | yes | yes | no | 14 | 61 files, 28.3 MB |
| Boss | LR496 | [`boss_warning`](boss_warning/RULES.md) | yes | yes | yes | 4 | 28 files, 16.0 MB |
| Lessons | LR497 | [`found_banner`](found_banner/RULES.md) | yes | yes | no | 2 | 2 files, 0.6 MB |
| Lessons | LR497 | [`teach_captions`](teach_captions/RULES.md) | yes | yes | yes | 4 | 12 files, 3.7 MB |
| Lessons | LR497 | [`land_rules`](land_rules/RULES.md) | yes | yes | no | 1 | 27 files, 10.0 MB |
| Pause | LR498 | [`pause`](pause/RULES.md) | yes | yes | yes | 6 | 6 files, 1.7 MB |
| Pause | LR498 | [`leave_prompt`](leave_prompt/RULES.md) | yes | yes | no | 1 | 3 files, 0.7 MB |
| Pause | LR498 | [`end_run_confirm`](end_run_confirm/RULES.md) | yes | yes | no | 1 | 4 files, 0.9 MB |
| Pause | LR498 | [`restart_confirm`](restart_confirm/RULES.md) | yes | yes | no | 0 | 4 files, 0.9 MB |
| Pause | LR498 | [`controller_lost`](controller_lost/RULES.md) | yes | yes | no | 0 | 4 files, 1.4 MB |
| Results | LR499 | [`victory`](victory/RULES.md) | yes | yes | yes | 4 | 18 files, 7.1 MB |
| Results | LR499 | [`defeat`](defeat/RULES.md) | yes | yes | no | 7 | 10 files, 3.0 MB |
| Results | LR499 | [`revive_prompt`](revive_prompt/RULES.md) | yes | yes | no | 2 | 3 files, 1.0 MB |
| Results | LR499 | [`post_revive`](post_revive/RULES.md) | yes | yes | no | 1 | 3 files, 1.0 MB |
| Title | LR500 | [`title`](title/RULES.md) | yes | yes | yes | 5 | 6 files, 1.8 MB |
| Title | LR500 | [`main_menu`](main_menu/RULES.md) | yes | yes | no | 8 | 28 files, 6.0 MB |
| Title | LR500 | [`resume_panel`](resume_panel/RULES.md) | yes | yes | no | 8 | 3 files, 0.1 MB |
| Title | LR500 | [`abandon_confirm`](abandon_confirm/RULES.md) | yes | yes | no | 1 | none |
| World map | LR501 | [`world_map`](world_map/RULES.md) | yes | yes | yes | 10 | 26 files, 10.1 MB |
| Land view | LR502 | [`land_view`](land_view/RULES.md) | yes | yes | yes | 0 | none |
| Loadout | LR503 | [`loadout`](loadout/RULES.md) | yes | yes | yes | 1 | 12 files, 3.5 MB |
| Loadout | LR503 | [`outfitter`](outfitter/RULES.md) | yes | yes | no | 0 | 5 files, 1.6 MB |
| Stable | LR504 | [`stable`](stable/RULES.md) | yes | yes | yes | 2 | none |
| Stable | LR504 | [`mount_won`](mount_won/RULES.md) | yes | yes | no | 6 | none |
| Upgrades | LR505 | [`upgrades`](upgrades/RULES.md) | yes | yes | yes | 0 | none |
| Upgrades | LR505 | [`refund_confirm`](refund_confirm/RULES.md) | yes | yes | no | 0 | none |
| Store | LR506 | [`store`](store/RULES.md) | yes | yes | yes | 11 | 91 files, 34.0 MB |
| Store | LR506 | [`buy_confirm`](buy_confirm/RULES.md) | yes | yes | no | 8 | 75 files, 25.7 MB |
| Codex | LR507 | [`codex_achievements`](codex_achievements/RULES.md) | yes | yes | no | 1 | 5 files, 1.6 MB |
| Codex | LR507 | [`codex_armoury`](codex_armoury/RULES.md) | yes | yes | yes | 0 | 8 files, 2.5 MB |
| Codex | LR507 | [`codex_bestiary`](codex_bestiary/RULES.md) | yes | yes | no | 1 | 24 files, 8.2 MB |
| Settings | LR508 | [`settings`](settings/RULES.md) | yes | yes | yes | 1 | 26 files, 6.4 MB |
| Saves | LR509 | [`delete_save`](delete_save/RULES.md) | yes | yes | no | 0 | 20 files, 3.9 MB |
| Saves | LR509 | [`import_save`](import_save/RULES.md) | yes | yes | no | 1 | 19 files, 8.0 MB |
| Saves | LR509 | [`save_notices`](save_notices/RULES.md) | yes | yes | no | 0 | 20 files, 10.5 MB |
| Saves | LR509 | [`remap_keys`](remap_keys/RULES.md) | yes | yes | yes | 2 | 6 files, 5.3 MB |
| Ending | LR510 | [`campaign_ending`](campaign_ending/RULES.md) | yes | yes | yes | 7 | none |
| Ending | LR510 | [`credits`](credits/RULES.md) | yes | yes | no | 6 | 16 files, 5.3 MB |
| Ending | LR510 | [`app_icon`](app_icon/RULES.md) | yes | yes | no | 3 | none |
| Ending | LR510 | [`kit_swatch`](kit_swatch/RULES.md) | yes | yes | no | 4 | none |
| Packs | LR517 | [`packs`](packs/RULES.md) | yes | no | no | 0 | 1 files, 0.2 MB |
| Packs | LR517 | [`pack_page`](pack_page/RULES.md) | yes | no | yes | 1 | none |

In all: 296 files laid (116 of the three, 180 others); 751 files (266.2 MB) of working sheets stayed on the planning machine.
