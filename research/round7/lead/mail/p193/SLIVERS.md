# Lines of words cut by the foot of a scrolling window (for P2C-193)

Written by the look DIFF collator at 9:38 PM MT, Tue Dec 1, 2026 (clock read). Asked by Project Planner, his mail of 9:31 PM MT, Dec 1, 2026. Nothing was drawn for this page; it is made again by `research/round7/reports/look_diff_collator/slivers.py`, and every line with its numbers is in `research/round7/reports/look_diff_collator/slivers.tsv`.

The rule it serves (PROPOSAL of Project Planner, to be laid in P2C-193): at rest a window's foot shows of a line of words none or at least half of its letters' height.

## What the measures do not let me count (UNKNOWN)

- Whether a layout is at rest. A layout states where its window is scrolled to, not whether that place is a stop. Every layout is counted as it is drawn.
- Where the capitals stand inside a line. A measures file gives the box of the whole text, the count of its lines and the cap height, and no baseline. The share is worked out as `compose.py` itself reads a line (its `wbox`): the lines share the box evenly and the capitals stand in the middle of their line. It is not read from the letters; no picture was opened.
- Which words stand on the crossed line of a text of several lines. The table gives the whole text and the number of the line.
- Letters that reach above the capitals or below the line (accents, tails): not counted. A line with no cap height showing may still show the top of an accent.
- A layout file with no measures file at its size: 10. Named at the end of this page.
- A set written again in `out/` after the last receipt of the round: 28. Named at the end of this page.
- A turned text cut at its foot: 0 (none found; its lines could not be read from its box).

## What was read (MEASURED here unless said)

- Layout files of the round: 3870 under `research/round7/lead/farm/r2/layouts` (`t100`, `t125`, `t150`); by module, moment, shape and the Text size the file states: 3834 (a file that states the same size in two folders is counted once). With a measures file at that size: 3824.
- The measures files read: 3788 of the round; 28 written again; 8 held. `of the round`: beside its picture in `out/`, with the round's mark in `farm_pic`; `held`: the round's `held` folder; `kept aside`: the round's `extra_` folders; `written again`: marked, but the file or its picture is later than the round's last receipt (8:44 PM MT, Dec 1) by more than a minute, so it is a later draw of the writer and is not counted.
- Counted: 3,796 layouts. Guard: every text of the measures file names the same element as the layout file, and every scroll bar the measures file states (1,777 in the sets read) is a window of the layout file with the same height, content height and scrolled place.
- Layouts with a window that scrolls down (it cuts at its foot and its content is higher than itself, the tool's own test for a scroll bar): 1626, with 1810 such windows. Texts read: 85,513.
- A line is counted where the foot of such a window falls inside its box. The foot is the place where the tool cut the text (`vis` against `box` in the measures file), matched to the foot of a window in the layout file within 0.05.
- Units as the tool names them: pt on the two phones and the iPad, px on the computer.
- Texts of several lines cut between two of their lines (no line crossed): 10.

## Totals

- Lines crossed by the foot of a scrolling window: 724.
- Under half of the cap height shows, and more than none (slivers, to cure): 172.
- Half or more shows (stand): 384.
- None of the cap height shows (the foot falls in the air above the capitals; stands by the rule's first word): 168. Counted here, not listed line by line.
- Of the 724 lines, 77 lie under a dim layer (a list under a prompt) and 0 are covered, in the tool's words; each says so in its line.

| writer | slivers | at 100% | at 125% | at 150% | stand | none shows |
|---|---|---|---|---|---|---|
| hud | 0 | 0 | 0 | 0 | 0 | 0 |
| level_up | 0 | 0 | 0 | 0 | 0 | 0 |
| chest | 0 | 0 | 0 | 0 | 2 | 0 |
| evolve | 0 | 0 | 0 | 0 | 6 | 1 |
| boss | 0 | 0 | 0 | 0 | 0 | 0 |
| lessons | 0 | 0 | 0 | 0 | 0 | 0 |
| pause | 19 | 0 | 12 | 7 | 34 | 11 |
| results | 62 | 31 | 16 | 15 | 54 | 4 |
| title | 0 | 0 | 0 | 0 | 1 | 0 |
| world_map | 0 | 0 | 0 | 0 | 1 | 0 |
| land_view | 0 | 0 | 0 | 0 | 3 | 38 |
| loadout | 16 | 5 | 4 | 7 | 37 | 8 |
| stable | 4 | 1 | 2 | 1 | 11 | 0 |
| upgrades | 0 | 0 | 0 | 0 | 67 | 1 |
| store | 13 | 0 | 9 | 4 | 54 | 3 |
| codex | 8 | 5 | 0 | 3 | 31 | 78 |
| settings | 18 | 3 | 9 | 6 | 33 | 5 |
| saves | 7 | 0 | 3 | 4 | 35 | 4 |
| ending | 0 | 0 | 0 | 0 | 0 | 0 |
| packs | 25 | 0 | 25 | 0 | 15 | 15 |
| library | 0 | 0 | 0 | 0 | 0 | 0 |
| all | 172 | 45 | 80 | 47 | 384 | 168 |

## Under half: slivers, to cure

### pause (19)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| controller_lost | `ctrl_lost_over_overlay` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 10.3 of 26.4 px | 39% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 5.4 of 11.8 pt | 46% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 0.1 of 15.2 pt | 1% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 10.3 of 26.4 px | 39% (under the dim layer) |
| leave_prompt | `leave_prompt` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 5.4 of 11.8 pt | 46% (under the dim layer) |
| leave_prompt | `leave_prompt` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 0.1 of 15.2 pt | 1% (under the dim layer) |
| leave_prompt | `leave_prompt` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 10.3 of 26.4 px | 39% (under the dim layer) |
| leave_prompt | `leave_save_failed` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 5.4 of 11.8 pt | 46% (under the dim layer) |
| leave_prompt | `leave_save_failed` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 0.1 of 15.2 pt | 1% (under the dim layer) |
| leave_prompt | `leave_save_failed` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 10.3 of 26.4 px | 39% (under the dim layer) |
| pause | `pause_build` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 5.4 of 11.8 pt | 46% |
| pause | `pause_build` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 0.1 of 15.2 pt | 1% |
| pause | `pause_build` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 10.3 of 26.4 px | 39% |
| pause | `pause_focus_tab` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 10.3 of 26.4 px | 39% |
| pause | `pause_key_caps` | computer | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 3.0 of 22.0 px | 14% |
| pause | `pause_upright_scrolled` | upright phone | 125% | build list | `Evolves with Quiver` | 1 of 1 | 0.4 of 11.8 pt | 4% |
| restart_confirm | `restart_confirm` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 5.4 of 11.8 pt | 46% (under the dim layer) |
| restart_confirm | `restart_confirm` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 0.1 of 15.2 pt | 1% (under the dim layer) |
| restart_confirm | `restart_confirm` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 10.3 of 26.4 px | 39% (under the dim layer) |

### results (62)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| defeat | `defeat_boss_ring` | sideways phone | 100% | results list | `–` | 1 of 1 | 3.4 of 10.8 pt | 32% |
| defeat | `defeat_boss_ring` | sideways phone | 100% | results list | `–` | 1 of 1 | 3.4 of 10.8 pt | 32% |
| defeat | `defeat_boss_ring` | sideways phone | 125% | results list | `–` | 1 of 1 | 2.3 of 13.5 pt | 17% |
| defeat | `defeat_boss_ring` | sideways phone | 125% | results list | `–` | 1 of 1 | 2.3 of 13.5 pt | 17% |
| defeat | `defeat_boss_ring` | iPad | 150% | damage rows list | `–` | 1 of 1 | 7.1 of 21.6 pt | 33% |
| defeat | `defeat_boss_ring` | iPad | 150% | damage rows list | `–` | 1 of 1 | 7.1 of 21.6 pt | 33% |
| defeat | `defeat_boss_ring` | computer | 125% | damage rows list | `–` | 1 of 1 | 10.2 of 33.5 px | 31% |
| defeat | `defeat_boss_ring` | computer | 125% | damage rows list | `–` | 1 of 1 | 7.5 of 28.1 px | 27% |
| defeat | `defeat_focus_retry` | sideways phone | 100% | damage rows list | `3,306` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| defeat | `defeat_focus_retry` | sideways phone | 100% | damage rows list | `Iron Bulwark` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| defeat | `defeat_focus_retry` | sideways phone | 100% | damage rows list | `19 DPS` | 1 of 1 | 3.1 of 8.1 pt | 38% |
| defeat | `defeat_later` | upright phone | 125% | results list | `+461` | 1 of 1 | 5.5 of 18.9 pt | 29% |
| defeat | `defeat_later` | sideways phone | 100% | damage rows list | `3,306` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| defeat | `defeat_later` | sideways phone | 100% | damage rows list | `Iron Bulwark` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| defeat | `defeat_later` | sideways phone | 100% | damage rows list | `19 DPS` | 1 of 1 | 3.1 of 8.1 pt | 38% |
| defeat | `defeat_lord_ring` | sideways phone | 100% | results list | `65,693` | 1 of 1 | 3.4 of 10.8 pt | 32% |
| defeat | `defeat_lord_ring` | sideways phone | 100% | results list | `Frost Horn` | 1 of 1 | 3.4 of 10.8 pt | 32% |
| defeat | `defeat_lord_ring` | sideways phone | 100% | results list | `72 DPS` | 1 of 1 | 2.1 of 8.1 pt | 25% |
| defeat | `defeat_lord_ring` | computer | 125% | damage rows list | `33,048` | 1 of 1 | 7.5 of 28.1 px | 27% |
| defeat | `defeat_lord_ring` | computer | 125% | damage rows list | `Iron Bulwark` | 1 of 1 | 10.2 of 33.5 px | 31% |
| defeat | `defeat_lord_ring` | computer | 125% | damage rows list | `45 DPS` | 1 of 1 | 4.5 of 22.0 px | 20% |
| defeat | `defeat_standard` | sideways phone | 125% | results list | `9,004` | 1 of 1 | 0.8 of 13.5 pt | 6% |
| defeat | `defeat_weapon_revealed` | sideways phone | 125% | results list | `9,004` | 1 of 1 | 0.8 of 13.5 pt | 6% |
| defeat | `defeat_weapon_revealed` | iPad | 150% | damage rows list | `8,404` | 1 of 1 | 7.1 of 21.6 pt | 33% |
| defeat | `defeat_weapon_revealed` | iPad | 150% | damage rows list | `22 DPS` | 1 of 1 | 4.4 of 16.2 pt | 27% |
| defeat | `defeat_weapon_revealed` | computer | 125% | damage rows list | `2,609` | 1 of 1 | 3.5 of 28.1 px | 13% |
| defeat | `defeat_weapon_revealed` | computer | 125% | damage rows list | `Censer` | 1 of 1 | 6.2 of 33.5 px | 19% |
| defeat | `defeat_weapon_revealed` | computer | 125% | damage rows list | `8 DPS` | 1 of 1 | 0.5 of 22.0 px | 2% |
| defeat | `defeat_weapon_revealed` | computer | 150% | damage rows list | `3,306` | 1 of 1 | 9.6 of 33.1 px | 29% |
| defeat | `defeat_weapon_revealed` | computer | 150% | damage rows list | `Iron Bulwark` | 1 of 1 | 12.3 of 38.5 px | 32% |
| defeat | `defeat_weapon_revealed` | computer | 150% | damage rows list | `19 DPS` | 1 of 1 | 6.2 of 26.4 px | 23% |
| victory | `victory_achievement_lines` | computer | 150% | damage rows list | `4,066` | 1 of 1 | 4.6 of 33.1 px | 14% |
| victory | `victory_achievement_lines` | computer | 150% | damage rows list | `Censer` | 1 of 1 | 7.3 of 38.5 px | 19% |
| victory | `victory_achievement_lines` | computer | 150% | damage rows list | `14 DPS` | 1 of 1 | 1.2 of 26.4 px | 5% |
| victory | `victory_first_clear` | upright phone | 100% | damage rows list | `13,277` | 1 of 1 | 0.9 of 10.8 pt | 8% |
| victory | `victory_first_clear` | upright phone | 100% | damage rows list | `Blight Curse` | 1 of 1 | 0.9 of 10.8 pt | 8% |
| victory | `victory_first_clear` | sideways phone | 100% | damage rows list | `11,007` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| victory | `victory_first_clear` | sideways phone | 100% | damage rows list | `Frost Horn` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| victory | `victory_first_clear` | sideways phone | 100% | damage rows list | `20 DPS` | 1 of 1 | 3.1 of 8.1 pt | 38% |
| victory | `victory_focus_next_level` | sideways phone | 100% | damage rows list | `11,007` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| victory | `victory_focus_next_level` | sideways phone | 100% | damage rows list | `Frost Horn` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| victory | `victory_focus_next_level` | sideways phone | 100% | damage rows list | `20 DPS` | 1 of 1 | 3.1 of 8.1 pt | 38% |
| victory | `victory_lord_unlocks` | sideways phone | 100% | results list | `84,510` | 1 of 1 | 3.4 of 10.8 pt | 32% |
| victory | `victory_lord_unlocks` | sideways phone | 100% | results list | `Blight Curse` | 1 of 1 | 3.4 of 10.8 pt | 32% |
| victory | `victory_lord_unlocks` | sideways phone | 100% | results list | `90 DPS` | 1 of 1 | 2.1 of 8.1 pt | 25% |
| victory | `victory_lord_unlocks` | computer | 125% | damage rows list | `35,001` | 1 of 1 | 5.5 of 28.1 px | 20% |
| victory | `victory_lord_unlocks` | computer | 125% | damage rows list | `Spiked Flail` | 1 of 1 | 8.2 of 33.5 px | 25% |
| victory | `victory_lord_unlocks` | computer | 125% | damage rows list | `43 DPS` | 1 of 1 | 2.5 of 22.0 px | 11% |
| victory | `victory_lord_unlocks` | computer | 150% | damage rows list | `50,796` | 1 of 1 | 10.6 of 33.1 px | 32% |
| victory | `victory_lord_unlocks` | computer | 150% | damage rows list | `Thunder Bell` | 1 of 1 | 13.3 of 38.5 px | 34% |
| victory | `victory_lord_unlocks` | computer | 150% | damage rows list | `51 DPS` | 1 of 1 | 7.2 of 26.4 px | 27% |
| victory | `victory_unopened_chests` | upright phone | 100% | damage rows list | `18,059` | 1 of 1 | 4.9 of 10.8 pt | 45% |
| victory | `victory_unopened_chests` | upright phone | 100% | damage rows list | `Fireball` | 1 of 1 | 4.9 of 10.8 pt | 45% |
| victory | `victory_unopened_chests` | upright phone | 100% | damage rows list | `31 DPS` | 1 of 1 | 3.6 of 8.1 pt | 44% |
| victory | `victory_unopened_chests` | sideways phone | 100% | damage rows list | `11,007` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| victory | `victory_unopened_chests` | sideways phone | 100% | damage rows list | `Frost Horn` | 1 of 1 | 4.4 of 10.8 pt | 41% |
| victory | `victory_unopened_chests` | sideways phone | 100% | damage rows list | `20 DPS` | 1 of 1 | 3.1 of 8.1 pt | 38% |
| victory | `victory_unopened_chests` | sideways phone | 150% | results list | `18,059` | 1 of 1 | 0.6 of 16.2 pt | 4% |
| victory | `victory_unopened_chests` | sideways phone | 150% | results list | `Fireball` | 1 of 1 | 0.6 of 16.2 pt | 4% |
| victory | `victory_weapon_revealed` | sideways phone | 100% | results list | `18,059` | 1 of 1 | 3.4 of 10.8 pt | 32% |
| victory | `victory_weapon_revealed` | sideways phone | 100% | results list | `Fireball` | 1 of 1 | 3.4 of 10.8 pt | 32% |
| victory | `victory_weapon_revealed` | sideways phone | 100% | results list | `31 DPS` | 1 of 1 | 2.1 of 8.1 pt | 25% |

### loadout (16)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| loadout | `focus_ride_out` | upright phone | 100% | pickers | `Equipped` | 1 of 1 | 2.8 of 8.1 pt | 35% |
| loadout | `focus_ride_out` | upright phone | 100% | pickers | `200` | 1 of 1 | 2.8 of 8.1 pt | 35% |
| loadout | `focus_ride_out` | upright phone | 100% | pickers | `200` | 1 of 1 | 2.8 of 8.1 pt | 35% |
| loadout | `focus_ride_out` | upright phone | 100% | pickers | `200` | 1 of 1 | 2.8 of 8.1 pt | 35% |
| outfitter | `focus_tab_grid` | computer | 125% | looks | `ACHIEVEMENT` | 1 of 1 | 2.0 of 22.0 px | 9% |
| outfitter | `focus_tab_grid` | computer | 150% | looks | `Lion Knight` | 1 of 1 | 4.2 of 26.4 px | 16% |
| outfitter | `focus_tab_grid` | computer | 150% | looks | `Raven Knight` | 1 of 1 | 4.2 of 26.4 px | 16% |
| outfitter | `owned_equip` | computer | 125% | looks | `ACHIEVEMENT` | 1 of 1 | 2.0 of 22.0 px | 9% |
| outfitter | `owned_equip` | computer | 150% | looks | `Lion Knight` | 1 of 1 | 4.2 of 26.4 px | 16% |
| outfitter | `owned_equip` | computer | 150% | looks | `Raven Knight` | 1 of 1 | 4.2 of 26.4 px | 16% |
| outfitter | `tab_banners` | iPad | 125% | looks | `Gold Key` | 1 of 1 | 0.6 of 15.2 pt | 4% |
| outfitter | `tab_banners` | iPad | 125% | looks | `Smith's Anvil` | 1 of 1 | 0.6 of 15.2 pt | 4% |
| outfitter | `tab_banners` | computer | 150% | looks | `Broad Oak` | 1 of 1 | 4.2 of 26.4 px | 16% |
| outfitter | `tab_banners` | computer | 150% | looks | `White Horseshoe` | 1 of 1 | 4.2 of 26.4 px | 16% |
| outfitter | `tab_dyes` | upright phone | 150% | looks | `Forest green and silver` | 1 of 1 | 1.9 of 14.2 pt | 13% |
| outfitter | `tab_dyes` | computer | 100% | looks | `Weathered stone` | 1 of 1 | 8.0 of 17.6 px | 46% |

### stable (4)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| stable | `focus_tile_row_b` | upright phone | 125% | mounts and mutation preview | `Frost` | 1 of 1 | 4.3 of 13.5 pt | 32% |
| stable | `mutation_preview` | upright phone | 125% | mounts and mutation preview | `Steel` | 1 of 1 | 4.3 of 13.5 pt | 32% |
| stable | `mutation_preview` | upright phone | 150% | mounts and mutation preview | `Steel` | 1 of 1 | 5.6 of 16.2 pt | 35% |
| stable | `mutation_preview` | sideways phone | 100% | mounts and mutation preview | `Forged Plate` | 1 of 1 | 2.2 of 10.8 pt | 20% |

### store (13)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| buy_confirm | `look` | sideways phone | 125% | stock | `800` | 1 of 1 | 1.7 of 14.9 pt | 11% (under the dim layer) |
| buy_confirm | `starter_weapon` | upright phone | 125% | pickers | `200` | 1 of 1 | 1.1 of 10.1 pt | 11% (under the dim layer) |
| buy_confirm | `starter_weapon` | upright phone | 125% | pickers | `200` | 1 of 1 | 1.1 of 10.1 pt | 11% (under the dim layer) |
| store | `focus_tab_stock_buy` | sideways phone | 150% | stock | `1,500` | 1 of 1 | 2.0 of 17.6 pt | 12% |
| store | `item_lord_locked` | iPad | 150% | stock | `Frostpeak Pass` | 1 of 1 | 2.6 of 21.6 pt | 12% |
| store | `item_owned` | sideways phone | 125% | stock | `800` | 1 of 1 | 1.7 of 14.9 pt | 11% |
| store | `item_short_gold` | sideways phone | 125% | stock | `800` | 1 of 1 | 1.7 of 14.9 pt | 11% |
| store | `preview_turned` | sideways phone | 150% | stock | `1,500` | 1 of 1 | 2.0 of 17.6 pt | 12% |
| store | `tab_armour` | sideways phone | 125% | stock | `800` | 1 of 1 | 1.7 of 14.9 pt | 11% |
| store | `tab_banners` | sideways phone | 125% | stock | `200` | 1 of 1 | 1.7 of 14.9 pt | 11% |
| store | `tab_card_frames` | sideways phone | 125% | stock | `400` | 1 of 1 | 1.7 of 14.9 pt | 11% |
| store | `tab_dyes` | iPad | 150% | stock | `250` | 1 of 1 | 2.0 of 23.0 pt | 9% |
| store | `tab_horse_cloth` | sideways phone | 125% | stock | `300` | 1 of 1 | 1.7 of 14.9 pt | 11% |

### codex (8)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| codex_achievements | `list_save_a` | upright phone | 150% | tasks | `Reward:` | 1 of 1 | 6.9 of 14.2 pt | 48% |
| codex_achievements | `list_save_b` | upright phone | 150% | tasks | `Reward:` | 1 of 1 | 6.9 of 14.2 pt | 48% |
| codex_achievements | `one_done` | upright phone | 100% | tasks | `Defeat each of the 176 enemies in the Bestiary.` | 1 of 3 | 3.6 of 9.5 pt | 38% |
| codex_armoury | `later_reveal` | computer | 100% | detail | `Fusions` | 1 of 1 | 3.8 of 21.6 px | 18% |
| codex_armoury | `sections_scrolled` | upright phone | 150% | detail | `Fusions` | 1 of 1 | 5.6 of 16.2 pt | 35% |
| codex_bestiary | `entry` | upright phone | 100% | entry | `HEALTH LIGHT` | 2 of 2 | 3.3 of 9.5 pt | 35% |
| codex_bestiary | `entry` | upright phone | 100% | entry | `DAMAGE HIT` | 2 of 2 | 3.3 of 9.5 pt | 35% |
| codex_bestiary | `lord_entry` | iPad | 100% | entry | `SPEED WALK` | 1 of 1 | 4.1 of 12.2 pt | 34% |

### settings (18)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| settings | `controls_touch_only` | upright phone | 150% | controls rows | `Touch stick sensitivity` | 2 of 2 | 8.4 of 18.9 pt | 44% |
| settings | `focus_rail_and_row` | sideways phone | 125% | display rows | `Flashing` | 1 of 1 | 1.1 of 16.2 pt | 7% |
| settings | `focus_rail_and_row` | sideways phone | 150% | display rows | `Flashing` | 1 of 1 | 0.5 of 18.9 pt | 2% |
| settings | `group_controls_touch` | upright phone | 100% | controls rows | `Right-stick facing` | 2 of 2 | 4.3 of 13.5 pt | 32% |
| settings | `group_controls_touch` | upright phone | 150% | controls rows | `Touch stick sensitivity` | 2 of 2 | 8.4 of 18.9 pt | 44% |
| settings | `group_display` | upright phone | 100% | display rows | `Reduce motion` | 2 of 2 | 2.3 of 13.5 pt | 17% |
| settings | `packs_from_pause_reason` | sideways phone | 125% | save rows | `CREDITS` | 1 of 1 | 1.9 of 15.9 pt | 12% |
| settings | `packs_restore_answer` | sideways phone | 125% | save rows | `CREDITS` | 1 of 1 | 1.9 of 15.9 pt | 12% |
| settings | `packs_restore_answer` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 0.2 of 30.4 px | 1% |
| settings | `packs_restore_running` | sideways phone | 125% | save rows | `CREDITS` | 1 of 1 | 1.9 of 15.9 pt | 12% |
| settings | `packs_restore_running` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 0.2 of 30.4 px | 1% |
| settings | `packs_save` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 0.2 of 30.4 px | 1% |
| settings | `save_no_run` | sideways phone | 125% | save rows | `CREDITS` | 1 of 1 | 1.9 of 15.9 pt | 12% |
| settings | `save_no_run` | sideways phone | 125% | save rows | `DELETE SAVE` | 1 of 1 | 1.9 of 15.9 pt | 12% |
| settings | `slider_forced_zero` | upright phone | 100% | display rows | `Reduce motion` | 2 of 2 | 2.3 of 13.5 pt | 17% |
| settings | `slider_forced_zero` | upright phone | 125% | display rows | `On` | 1 of 1 | 3.3 of 13.5 pt | 24% |
| settings | `text_size_125` | sideways phone | 125% | display rows | `Graphics quality` | 1 of 1 | 3.1 of 16.2 pt | 19% |
| settings | `text_size_125` | sideways phone | 125% | display rows | `High` | 1 of 1 | 1.8 of 13.5 pt | 13% |

### saves (7)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| save_notices | `cannot_save_banner` | computer | 125% | display rows | `Guide arrows` | 1 of 1 | 9.6 of 26.7 px | 36% |
| save_notices | `cannot_save_banner` | computer | 125% | display rows | `On` | 1 of 1 | 9.4 of 26.7 px | 35% |
| save_notices | `cannot_save_banner` | computer | 150% | display rows | `Guide arrows` | 1 of 1 | 3.6 of 31.8 px | 11% |
| save_notices | `cannot_save_banner` | computer | 150% | display rows | `On` | 1 of 1 | 3.9 of 31.8 px | 12% |
| save_notices | `controller_lost_menu` | sideways phone | 125% | display rows | `Flashing` | 1 of 1 | 0.1 of 16.2 pt | 1% |
| save_notices | `controller_lost_menu` | sideways phone | 150% | display rows | `Flashing` | 1 of 1 | 1.5 of 18.9 pt | 8% |
| save_notices | `controller_lost_menu` | sideways phone | 150% | display rows | `On` | 1 of 1 | 0.1 of 16.2 pt | 1% |

### packs (25)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| pack_page | `long_pack` | sideways phone | 125% | contents | `Silver Crescent` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `opened_with_controller` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `opened_with_controller` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s01_price_not_read` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s01_price_not_read` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s02_store_not_reached` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s02_store_not_reached` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s03_purchases_off` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s03_purchases_off` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s04_pressed` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% (under the dim layer) |
| pack_page | `s04_pressed` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% (under the dim layer) |
| pack_page | `s05_bought` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s05_bought` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s06_cancelled` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s06_cancelled` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s07_failed` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s07_failed` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s08_waiting_approval` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s08_waiting_approval` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s10_refunded` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `s10_refunded` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `thing_in_focus` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `thing_in_focus` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `thing_tapped` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 3.8 of 13.5 pt | 28% |
| pack_page | `thing_tapped` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 3.8 of 13.5 pt | 28% |


## Half or more: stand

### chest (2)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| chest | `chest_focus_collect` | upright phone | 125% | the cards | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| chest | `chest_summary_no_redraw` | upright phone | 125% | the cards | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |

### evolve (6)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| evolution | `evolution_frame_loop` | sideways phone | 150% | resting card words | `Uses Knight's Lance at rank 5. Gilded Spurs stays.` | 1 of 2 | 13.9 of 14.2 pt | 98% |
| evolution | `evolution_m4` | sideways phone | 150% | resting card words | `Uses Knight's Lance at rank 5. Gilded Spurs stays.` | 1 of 2 | 13.9 of 14.2 pt | 98% |
| evolve_fuse_choice | `choice_many_scrolling` | upright phone | 150% | ready changes | `Evolution` | 1 of 1 | 10.1 of 12.2 pt | 83% |
| evolve_fuse_choice | `choice_many_scrolling` | sideways phone | 100% | ready changes | `Shielded while you gallop. Each lance hit sends a shockwave.` | 1 of 1 | 8.2 of 10.8 pt | 75% |
| fusion | `fusion_m4` | sideways phone | 100% | resting card words | `One weapon slot freed` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| fusion | `fusion_m4` | sideways phone | 125% | resting card words | `One weapon slot freed` | 1 of 1 | 6.6 of 10.1 pt | 65% |

### pause (34)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| controller_lost | `ctrl_lost_over_overlay` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| controller_lost | `ctrl_lost_over_overlay` | iPad | 150% | build list | `Damage dealt` | 1 of 2 | 8.5 of 16.2 pt | 52% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| leave_prompt | `leave_prompt` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% (under the dim layer) |
| leave_prompt | `leave_prompt` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| leave_prompt | `leave_prompt` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| leave_prompt | `leave_save_failed` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% (under the dim layer) |
| leave_prompt | `leave_save_failed` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| leave_prompt | `leave_save_failed` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| pause | `pause_build` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% |
| pause | `pause_build` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| pause | `pause_build` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| pause | `pause_focus_tab` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| pause | `pause_focus_tab` | iPad | 150% | build list | `Damage dealt` | 1 of 2 | 8.5 of 16.2 pt | 52% |
| pause | `pause_key_caps` | upright phone | 125% | build list | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pause | `pause_key_caps` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| pause | `pause_stats` | upright phone | 125% | stats list | `Pickup range` | 1 of 1 | 8.3 of 13.5 pt | 61% |
| pause | `pause_stats` | upright phone | 125% | stats list | `1.50 L` | 1 of 1 | 8.3 of 13.5 pt | 61% |
| pause | `pause_stats` | upright phone | 150% | stats list | `Attack rate` | 1 of 1 | 10.9 of 16.2 pt | 67% |
| pause | `pause_stats` | upright phone | 150% | stats list | `1.00×` | 1 of 1 | 10.9 of 16.2 pt | 67% |
| pause | `pause_stats` | sideways phone | 125% | stats list | `Critical chance` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pause | `pause_stats` | sideways phone | 125% | stats list | `5%` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pause | `pause_stats` | sideways phone | 150% | stats list | `Area multiplier` | 2 of 2 | 9.4 of 16.2 pt | 58% |
| pause | `pause_stats` | iPad | 125% | stats list | `Banishes left` | 1 of 1 | 16.9 of 16.9 pt | 100% |
| pause | `pause_stats` | iPad | 125% | stats list | `1` | 1 of 1 | 18.2 of 18.2 pt | 100% |
| pause | `pause_stats` | computer | 125% | stats list | `Rerolls left` | 1 of 1 | 19.2 of 25.4 px | 76% |
| pause | `pause_stats` | computer | 125% | stats list | `1` | 1 of 1 | 20.5 of 28.1 px | 73% |
| pause | `pause_upright_scrolled` | upright phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 8.7 of 10.8 pt | 80% |
| pause | `pause_upright_scrolled` | upright phone | 150% | build list | `Evolves with Fletching` | 1 of 2 | 12.0 of 14.2 pt | 85% |
| restart_confirm | `restart_confirm` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% (under the dim layer) |
| restart_confirm | `restart_confirm` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| restart_confirm | `restart_confirm` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% (under the dim layer) |

### results (54)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| defeat | `defeat_boss_ring` | sideways phone | 150% | results list | `–` | 1 of 1 | 13.1 of 16.2 pt | 81% |
| defeat | `defeat_boss_ring` | sideways phone | 150% | results list | `–` | 1 of 1 | 13.1 of 16.2 pt | 81% |
| defeat | `defeat_boss_ring` | computer | 150% | damage rows list | `–` | 1 of 1 | 23.3 of 38.5 px | 60% |
| defeat | `defeat_boss_ring` | computer | 150% | damage rows list | `–` | 1 of 1 | 20.6 of 33.1 px | 62% |
| defeat | `defeat_focus_retry` | iPad | 150% | damage rows list | `4,483` | 1 of 1 | 17.1 of 21.6 pt | 79% |
| defeat | `defeat_focus_retry` | iPad | 150% | damage rows list | `17 DPS` | 1 of 1 | 14.4 of 16.2 pt | 89% |
| defeat | `defeat_later` | upright phone | 100% | results list | `9,004` | 1 of 1 | 10.4 of 10.8 pt | 96% |
| defeat | `defeat_later` | upright phone | 100% | results list | `Knight's Lance` | 1 of 1 | 10.4 of 10.8 pt | 96% |
| defeat | `defeat_later` | upright phone | 100% | results list | `24 DPS` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| defeat | `defeat_later` | iPad | 150% | damage rows list | `4,483` | 1 of 1 | 17.1 of 21.6 pt | 79% |
| defeat | `defeat_later` | iPad | 150% | damage rows list | `17 DPS` | 1 of 1 | 14.4 of 16.2 pt | 89% |
| defeat | `defeat_lord_ring` | sideways phone | 125% | results list | `71,354` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 125% | results list | `Spiked Flail` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 125% | results list | `76 DPS` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 150% | results list | `Greatsword` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| defeat | `defeat_lord_ring` | iPad | 150% | damage rows list | `65,693` | 1 of 1 | 19.1 of 21.6 pt | 88% |
| defeat | `defeat_lord_ring` | iPad | 150% | damage rows list | `72 DPS` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| defeat | `defeat_lord_ring` | computer | 150% | damage rows list | `33,175` | 1 of 1 | 20.6 of 33.1 px | 62% |
| defeat | `defeat_lord_ring` | computer | 150% | damage rows list | `Longbow` | 1 of 1 | 23.3 of 38.5 px | 60% |
| defeat | `defeat_lord_ring` | computer | 150% | damage rows list | `43 DPS` | 1 of 1 | 17.2 of 26.4 px | 65% |
| defeat | `defeat_standard` | sideways phone | 125% | results list | `Knight's Lance` | 1 of 2 | 12.8 of 13.5 pt | 94% |
| defeat | `defeat_standard` | computer | 150% | damage rows list | `2,609` | 1 of 1 | 33.1 of 33.1 px | 100% |
| defeat | `defeat_standard` | computer | 150% | damage rows list | `Censer` | 1 of 1 | 38.5 of 38.5 px | 100% |
| defeat | `defeat_weapon_revealed` | sideways phone | 100% | results list | `9,004` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_weapon_revealed` | sideways phone | 100% | results list | `Knight's Lance` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_weapon_revealed` | sideways phone | 125% | results list | `Knight's Lance` | 1 of 2 | 12.8 of 13.5 pt | 94% |
| defeat | `defeat_weapon_revealed` | sideways phone | 150% | results list | `Greatsword` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| defeat | `defeat_weapon_revealed` | iPad | 125% | damage rows list | `Iron Bulwark` | 2 of 2 | 11.4 of 18.2 pt | 63% |
| victory | `victory_achievement_lines` | upright phone | 125% | results list | `Longbow` | 1 of 1 | 13.3 of 13.5 pt | 98% |
| victory | `victory_achievement_lines` | upright phone | 150% | results list | `38,077` | 1 of 1 | 15.6 of 16.2 pt | 96% |
| victory | `victory_achievement_lines` | upright phone | 150% | results list | `65 DPS` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| victory | `victory_first_clear` | upright phone | 150% | results list | `+1,250` | 1 of 1 | 18.9 of 18.9 pt | 100% |
| victory | `victory_first_clear` | sideways phone | 125% | damage rows list | `13,277` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_first_clear` | sideways phone | 125% | damage rows list | `Blight Curse` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_focus_next_level` | sideways phone | 125% | damage rows list | `13,277` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_focus_next_level` | sideways phone | 125% | damage rows list | `Blight Curse` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_unopened_chests` | upright phone | 125% | results list | `+1,310` | 1 of 1 | 18.9 of 18.9 pt | 100% |
| victory | `victory_unopened_chests` | sideways phone | 125% | damage rows list | `13,277` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_unopened_chests` | sideways phone | 125% | damage rows list | `Blight Curse` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_weapon_revealed` | upright phone | 100% | results list | `38,077` | 1 of 1 | 7.4 of 10.8 pt | 68% |
| victory | `victory_weapon_revealed` | upright phone | 100% | results list | `Longbow` | 1 of 1 | 7.4 of 10.8 pt | 68% |
| victory | `victory_weapon_revealed` | upright phone | 100% | results list | `65 DPS` | 1 of 1 | 6.1 of 8.1 pt | 75% |
| victory | `victory_weapon_revealed` | sideways phone | 125% | results list | `22,095` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_weapon_revealed` | sideways phone | 125% | results list | `Greatsword` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_weapon_revealed` | sideways phone | 125% | results list | `37 DPS` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| victory | `victory_weapon_revealed` | iPad | 150% | damage rows list | `4,066` | 1 of 1 | 12.1 of 21.6 pt | 56% |
| victory | `victory_weapon_revealed` | iPad | 150% | damage rows list | `Censer` | 1 of 1 | 12.1 of 21.6 pt | 56% |
| victory | `victory_weapon_revealed` | iPad | 150% | damage rows list | `14 DPS` | 1 of 1 | 9.4 of 16.2 pt | 58% |
| victory | `victory_weapon_revealed` | computer | 125% | damage rows list | `4,066` | 1 of 1 | 26.5 of 28.1 px | 95% |
| victory | `victory_weapon_revealed` | computer | 125% | damage rows list | `Censer` | 1 of 1 | 29.2 of 33.5 px | 87% |
| victory | `victory_weapon_revealed` | computer | 125% | damage rows list | `14 DPS` | 1 of 1 | 22.0 of 22.0 px | 100% |
| victory | `victory_weapon_revealed` | computer | 150% | damage rows list | `11,007` | 1 of 1 | 31.6 of 33.1 px | 95% |
| victory | `victory_weapon_revealed` | computer | 150% | damage rows list | `Frost Horn` | 1 of 1 | 34.3 of 38.5 px | 89% |
| victory | `victory_weapon_revealed` | computer | 150% | damage rows list | `20 DPS` | 1 of 1 | 26.4 of 26.4 px | 100% |

### title (1)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| abandon_confirm | `abandon_and_ride` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 5.1 of 10.1 pt | 50% (under the dim layer) |

### world_map (1)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| world_map | `focus_land` | upright phone | 150% | realm lands (the controls on the map) | `0/10` | 1 of 1 | 10.6 of 16.2 pt | 65% |

### land_view (3)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| land_view | `featured_event_others` | iPad | 150% | level panel rows | `05:00` | 1 of 1 | 22.2 of 23.0 pt | 97% |
| land_view | `level_cleared` | sideways phone | 150% | level panel rows | `07:00` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `lord_level_no_bar` | iPad | 100% | level panel rows | `+400` | 1 of 1 | 25.7 of 25.7 pt | 100% |

### loadout (37)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| loadout | `locked_mount_focus` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 5.1 of 10.1 pt | 50% |
| loadout | `picker_scrolled` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 5.1 of 10.1 pt | 50% |
| loadout | `save_a` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 5.1 of 10.1 pt | 50% |
| outfitter | `focus_tab_grid` | upright phone | 100% | looks | `Lion Knight` | 1 of 1 | 9.5 of 9.5 pt | 100% |
| outfitter | `focus_tab_grid` | upright phone | 100% | looks | `Raven Knight` | 1 of 1 | 9.5 of 9.5 pt | 100% |
| outfitter | `focus_tab_grid` | computer | 125% | looks | `Old Legion` | 1 of 1 | 21.5 of 22.0 px | 98% |
| outfitter | `locked_look` | upright phone | 150% | looks | `Winged Helm` | 1 of 1 | 9.4 of 14.2 pt | 66% |
| outfitter | `locked_look` | iPad | 100% | looks | `Crown of Swords` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| outfitter | `locked_look` | iPad | 100% | looks | `Crowned Marshal` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| outfitter | `locked_look` | iPad | 125% | looks | `Crown of Swords` | 2 of 2 | 15.1 of 15.2 pt | 99% |
| outfitter | `locked_look` | iPad | 125% | looks | `Crowned Marshal` | 2 of 2 | 15.1 of 15.2 pt | 99% |
| outfitter | `locked_look` | computer | 150% | looks | `Crown of Swords` | 1 of 1 | 16.2 of 26.4 px | 61% |
| outfitter | `locked_look` | computer | 150% | looks | `Crowned Marshal` | 1 of 1 | 16.2 of 26.4 px | 61% |
| outfitter | `owned_equip` | iPad | 100% | looks | `Old Legion` | 1 of 1 | 6.1 of 12.2 pt | 50% |
| outfitter | `owned_equip` | iPad | 100% | looks | `Winged Helm` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| outfitter | `owned_equip` | iPad | 125% | looks | `Lion Knight` | 1 of 1 | 15.2 of 15.2 pt | 100% |
| outfitter | `owned_equip` | iPad | 125% | looks | `Raven Knight` | 1 of 1 | 15.2 of 15.2 pt | 100% |
| outfitter | `owned_equip` | computer | 125% | looks | `Old Legion` | 1 of 1 | 21.5 of 22.0 px | 98% |
| outfitter | `tab_banners` | upright phone | 125% | looks | `Black Raven` | 1 of 2 | 6.4 of 11.8 pt | 54% |
| outfitter | `tab_banners` | upright phone | 125% | looks | `Golden Stag` | 1 of 2 | 6.4 of 11.8 pt | 54% |
| outfitter | `tab_banners` | iPad | 150% | looks | `Black Raven` | 1 of 2 | 11.8 of 18.2 pt | 65% |
| outfitter | `tab_banners` | iPad | 150% | looks | `Golden Stag` | 1 of 2 | 11.8 of 18.2 pt | 65% |
| outfitter | `tab_card_frames` | upright phone | 125% | looks | `Castle Stone` | 1 of 2 | 6.4 of 11.8 pt | 54% |
| outfitter | `tab_card_frames` | upright phone | 125% | looks | `Stitched Leather` | 1 of 2 | 6.4 of 11.8 pt | 54% |
| outfitter | `tab_card_frames` | iPad | 150% | looks | `Castle Stone` | 1 of 2 | 11.8 of 18.2 pt | 65% |
| outfitter | `tab_card_frames` | iPad | 150% | looks | `Stitched Leather` | 1 of 2 | 11.8 of 18.2 pt | 65% |
| outfitter | `tab_dyes` | iPad | 100% | looks | `Blackened finish` | 1 of 1 | 6.3 of 12.2 pt | 52% |
| outfitter | `tab_dyes` | iPad | 100% | looks | `Gilded finish` | 1 of 1 | 6.3 of 12.2 pt | 52% |
| outfitter | `tab_dyes` | computer | 100% | looks | `Hammered bronze` | 1 of 2 | 17.6 of 17.6 px | 100% |
| outfitter | `tab_dyes` | computer | 100% | looks | `Patterned Damascus steel` | 1 of 2 | 17.6 of 17.6 px | 100% |
| outfitter | `tab_dyes` | computer | 125% | looks | `Forest green and silver` | 1 of 1 | 19.0 of 22.0 px | 86% |
| outfitter | `tab_dyes` | computer | 125% | looks | `Sand and turquoise` | 1 of 1 | 19.0 of 22.0 px | 86% |
| outfitter | `tab_dyes` | computer | 150% | looks | `Forest green and silver` | 1 of 2 | 16.1 of 26.4 px | 61% |
| outfitter | `tab_dyes` | computer | 150% | looks | `Sand and turquoise` | 1 of 2 | 16.1 of 26.4 px | 61% |
| outfitter | `tab_horse_cloth` | upright phone | 125% | looks | `Copper Lozenges` | 1 of 2 | 6.4 of 11.8 pt | 54% |
| outfitter | `tab_horse_cloth` | upright phone | 125% | looks | `Ivory Loops` | 1 of 2 | 6.4 of 11.8 pt | 54% |
| outfitter | `tab_horse_cloth` | iPad | 150% | looks | `Copper Lozenges` | 1 of 2 | 11.8 of 18.2 pt | 65% |

### stable (11)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| stable | `earned_mount` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 13.1 of 21.6 pt | 60% |
| stable | `focus_tile_row_b` | upright phone | 100% | mounts and mutation preview | `Frost` | 1 of 1 | 6.2 of 10.8 pt | 57% |
| stable | `focus_tile_row_b` | sideways phone | 125% | mounts and mutation preview | `Frost` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| stable | `focus_tile_row_b` | sideways phone | 150% | mounts and mutation preview | `Frost` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| stable | `horse_cloth` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 13.1 of 21.6 pt | 60% |
| stable | `horse_cloth_stepper` | upright phone | 100% | mounts and mutation preview | `Fire` | 1 of 1 | 8.7 of 10.8 pt | 80% |
| stable | `horse_cloth_stepper` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 13.1 of 21.6 pt | 60% |
| stable | `locked_mount` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 13.1 of 21.6 pt | 60% |
| stable | `mutation_preview` | sideways phone | 125% | mounts and mutation preview | `Steel` | 1 of 1 | 8.3 of 13.5 pt | 61% |
| stable | `mutation_preview` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 13.1 of 21.6 pt | 60% |
| stable | `stall_save_a` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 13.1 of 21.6 pt | 60% |

### upgrades (67)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| refund_confirm | `refund` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 100% | upgrades list | `2,400` | 1 of 1 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.2 of 18.2 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 125% | upgrades list | `2,400` | 1 of 1 | 19.6 of 19.6 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 150% | upgrades list | `2,400` | 1 of 1 | 22.5 of 23.0 pt | 98% (under the dim layer) |
| refund_confirm | `refund` | computer | 125% | upgrades list | `ATTACK SPEED` | 2 of 2 | 18.7 of 26.7 px | 70% (under the dim layer) |
| refund_confirm | `refund` | computer | 125% | upgrades list | `2,800` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) |
| refund_confirm | `refund` | computer | 150% | upgrades list | `2,200` | 1 of 1 | 27.4 of 35.8 px | 77% (under the dim layer) |
| refund_confirm | `refund_with_saved_run` | iPad | 100% | upgrades list | `EXPERIENCE` | 1 of 1 | 14.9 of 14.9 pt | 100% (under the dim layer) |
| refund_confirm | `refund_with_saved_run` | iPad | 100% | upgrades list | `2,000` | 1 of 1 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| refund_confirm | `refund_with_saved_run` | iPad | 125% | upgrades list | `EXPERIENCE` | 1 of 1 | 18.2 of 18.2 pt | 100% (under the dim layer) |
| refund_confirm | `refund_with_saved_run` | iPad | 125% | upgrades list | `2,000` | 1 of 1 | 19.6 of 19.6 pt | 100% (under the dim layer) |
| refund_confirm | `refund_with_saved_run` | iPad | 150% | upgrades list | `EXPERIENCE` | 1 of 1 | 21.6 of 21.6 pt | 100% (under the dim layer) |
| refund_confirm | `refund_with_saved_run` | iPad | 150% | upgrades list | `2,000` | 1 of 1 | 22.5 of 23.0 pt | 98% (under the dim layer) |
| refund_confirm | `refund_with_saved_run` | computer | 125% | upgrades list | `2,000` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) |
| refund_confirm | `refund_with_saved_run` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 27.4 of 35.8 px | 77% (under the dim layer) |
| upgrades | `first_defeat_buy` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 100% | upgrades list | `160` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.2 of 18.2 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 125% | upgrades list | `160` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 150% | upgrades list | `160` | 1 of 1 | 22.5 of 23.0 pt | 98% |
| upgrades | `first_defeat_buy` | computer | 125% | upgrades list | `280` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `first_defeat_buy` | computer | 150% | upgrades list | `220` | 1 of 1 | 27.4 of 35.8 px | 77% |
| upgrades | `focus_row_buy` | iPad | 100% | upgrades list | `EXPERIENCE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `focus_row_buy` | iPad | 100% | upgrades list | `2,000` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `focus_row_buy` | iPad | 125% | upgrades list | `EXPERIENCE` | 1 of 1 | 18.2 of 18.2 pt | 100% |
| upgrades | `focus_row_buy` | iPad | 125% | upgrades list | `2,000` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `focus_row_buy` | iPad | 150% | upgrades list | `EXPERIENCE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `focus_row_buy` | iPad | 150% | upgrades list | `2,000` | 1 of 1 | 22.5 of 23.0 pt | 98% |
| upgrades | `focus_row_buy` | computer | 125% | upgrades list | `2,000` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `focus_row_buy` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 27.4 of 35.8 px | 77% |
| upgrades | `forge_save_a` | iPad | 100% | upgrades list | `EXPERIENCE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `forge_save_a` | iPad | 100% | upgrades list | `2,000` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `forge_save_a` | iPad | 125% | upgrades list | `EXPERIENCE` | 1 of 1 | 18.2 of 18.2 pt | 100% |
| upgrades | `forge_save_a` | iPad | 125% | upgrades list | `2,000` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `forge_save_a` | iPad | 150% | upgrades list | `EXPERIENCE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `forge_save_a` | iPad | 150% | upgrades list | `2,000` | 1 of 1 | 22.5 of 23.0 pt | 98% |
| upgrades | `forge_save_a` | computer | 125% | upgrades list | `2,000` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `forge_save_a` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 27.4 of 35.8 px | 77% |
| upgrades | `longest_value` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `longest_value` | iPad | 100% | upgrades list | `1,600` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `longest_value` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.2 of 18.2 pt | 100% |
| upgrades | `longest_value` | iPad | 125% | upgrades list | `1,600` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `longest_value` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `longest_value` | iPad | 150% | upgrades list | `1,600` | 1 of 1 | 22.5 of 23.0 pt | 98% |
| upgrades | `longest_value` | computer | 125% | upgrades list | `ATTACK SPEED` | 2 of 2 | 18.7 of 26.7 px | 70% |
| upgrades | `longest_value` | computer | 125% | upgrades list | `2,800` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `longest_value` | computer | 150% | upgrades list | `2,200` | 1 of 1 | 27.4 of 35.8 px | 77% |
| upgrades | `refund_none` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `refund_none` | iPad | 100% | upgrades list | `160` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `refund_none` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.2 of 18.2 pt | 100% |
| upgrades | `refund_none` | iPad | 125% | upgrades list | `160` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `refund_none` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `refund_none` | iPad | 150% | upgrades list | `160` | 1 of 1 | 22.5 of 23.0 pt | 98% |
| upgrades | `refund_none` | computer | 125% | upgrades list | `280` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `refund_none` | computer | 150% | upgrades list | `220` | 1 of 1 | 27.4 of 35.8 px | 77% |
| upgrades | `short_gold` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `short_gold` | iPad | 100% | upgrades list | `1,600` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `short_gold` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.2 of 18.2 pt | 100% |
| upgrades | `short_gold` | iPad | 125% | upgrades list | `1,600` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `short_gold` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `short_gold` | iPad | 150% | upgrades list | `1,600` | 1 of 1 | 22.5 of 23.0 pt | 98% |
| upgrades | `short_gold` | computer | 125% | upgrades list | `ATTACK SPEED` | 2 of 2 | 18.7 of 26.7 px | 70% |
| upgrades | `short_gold` | computer | 125% | upgrades list | `2,800` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `short_gold` | computer | 150% | upgrades list | `2,200` | 1 of 1 | 27.4 of 35.8 px | 77% |

### store (54)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| buy_confirm | `look` | upright phone | 125% | stock | `800` | 1 of 1 | 8.7 of 14.9 pt | 58% (under the dim layer) |
| buy_confirm | `look` | iPad | 150% | stock | `Crown of Swords` | 1 of 1 | 17.1 of 21.6 pt | 79% (under the dim layer) |
| buy_confirm | `look` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) |
| buy_confirm | `look` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) |
| buy_confirm | `look` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% (under the dim layer) |
| buy_confirm | `upgrade_rank` | iPad | 100% | upgrades list | `EXPERIENCE` | 1 of 1 | 14.9 of 14.9 pt | 100% (under the dim layer) |
| buy_confirm | `upgrade_rank` | iPad | 100% | upgrades list | `2,000` | 1 of 1 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| buy_confirm | `upgrade_rank` | iPad | 125% | upgrades list | `EXPERIENCE` | 1 of 1 | 18.2 of 18.2 pt | 100% (under the dim layer) |
| buy_confirm | `upgrade_rank` | iPad | 125% | upgrades list | `2,000` | 1 of 1 | 19.6 of 19.6 pt | 100% (under the dim layer) |
| buy_confirm | `upgrade_rank` | iPad | 150% | upgrades list | `EXPERIENCE` | 1 of 1 | 21.6 of 21.6 pt | 100% (under the dim layer) |
| buy_confirm | `upgrade_rank` | iPad | 150% | upgrades list | `2,000` | 1 of 1 | 22.5 of 23.0 pt | 98% (under the dim layer) |
| buy_confirm | `upgrade_rank` | computer | 125% | upgrades list | `2,000` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) |
| buy_confirm | `upgrade_rank` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 27.4 of 35.8 px | 77% (under the dim layer) |
| store | `focus_tab_stock_buy` | iPad | 125% | stock | `ACHIEVEMENT` | 1 of 1 | 12.3 of 13.5 pt | 91% |
| store | `focus_tab_stock_buy` | iPad | 150% | stock | `Winged Helm` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| store | `focus_tab_stock_buy` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `focus_tab_stock_buy` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `focus_tab_stock_buy` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% |
| store | `item_lord_locked` | sideways phone | 125% | stock | `Blighted Mire` | 1 of 1 | 12.8 of 13.5 pt | 94% |
| store | `item_lord_locked` | computer | 125% | stock | `Blackwood Weald` | 1 of 1 | 33.5 of 33.5 px | 100% |
| store | `item_lord_locked` | computer | 125% | stock | `Blighted Mire` | 1 of 1 | 33.5 of 33.5 px | 100% |
| store | `item_lord_locked` | computer | 150% | stock | `Scorched Wastes` | 1 of 1 | 23.0 of 38.5 px | 60% |
| store | `item_owned` | upright phone | 125% | stock | `800` | 1 of 1 | 8.7 of 14.9 pt | 58% |
| store | `item_owned` | iPad | 150% | stock | `Crown of Swords` | 1 of 1 | 17.1 of 21.6 pt | 79% |
| store | `item_owned` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `item_owned` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `item_owned` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% |
| store | `item_short_gold` | upright phone | 125% | stock | `800` | 1 of 1 | 8.7 of 14.9 pt | 58% |
| store | `item_short_gold` | iPad | 150% | stock | `Crown of Swords` | 1 of 1 | 17.1 of 21.6 pt | 79% |
| store | `item_short_gold` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `item_short_gold` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `item_short_gold` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% |
| store | `preview_turned` | iPad | 125% | stock | `ACHIEVEMENT` | 1 of 1 | 12.3 of 13.5 pt | 91% |
| store | `preview_turned` | iPad | 150% | stock | `Winged Helm` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| store | `preview_turned` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `preview_turned` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `preview_turned` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% |
| store | `tab_armour` | upright phone | 125% | stock | `800` | 1 of 1 | 8.7 of 14.9 pt | 58% |
| store | `tab_armour` | iPad | 150% | stock | `Crown of Swords` | 1 of 1 | 17.1 of 21.6 pt | 79% |
| store | `tab_armour` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `tab_armour` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `tab_armour` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% |
| store | `tab_banners` | upright phone | 125% | stock | `200` | 1 of 1 | 8.7 of 14.9 pt | 58% |
| store | `tab_banners` | iPad | 150% | stock | `Golden Stag` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| store | `tab_card_frames` | upright phone | 125% | stock | `400` | 1 of 1 | 8.7 of 14.9 pt | 58% |
| store | `tab_card_frames` | iPad | 150% | stock | `Stitched Leather` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| store | `tab_dyes` | upright phone | 150% | stock | `250` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| store | `tab_dyes` | computer | 125% | stock | `250` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `tab_dyes` | computer | 125% | stock | `250` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `tab_horse_cloth` | upright phone | 125% | stock | `300` | 1 of 1 | 8.7 of 14.9 pt | 58% |
| store | `tab_horse_cloth` | iPad | 150% | stock | `Copper Lozenges` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| store | `tab_horse_cloth` | computer | 125% | stock | `300` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `tab_horse_cloth` | computer | 125% | stock | `300` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `text_size_125` | upright phone | 125% | stock | `800` | 1 of 1 | 8.7 of 14.9 pt | 58% |

### codex (31)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| codex_achievements | `list_save_a` | sideways phone | 150% | tasks | `Unbroken Oath` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| codex_achievements | `list_save_a` | iPad | 100% | tasks | `Beat each of the 8 lords without a revive.` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| codex_achievements | `list_save_a` | iPad | 150% | tasks | `Reward:` | 1 of 1 | 9.9 of 18.2 pt | 54% |
| codex_achievements | `list_save_a` | iPad | 150% | tasks | `0 of 9` | 1 of 1 | 21.1 of 21.6 pt | 97% |
| codex_achievements | `list_save_a` | computer | 125% | tasks | `Reward:` | 1 of 1 | 14.5 of 22.0 px | 66% |
| codex_achievements | `list_save_a` | computer | 125% | tasks | `Beat each of the 8 lords without a revive.` | 2 of 2 | 22.0 of 22.0 px | 100% |
| codex_achievements | `list_save_b` | sideways phone | 150% | tasks | `Unbroken Oath` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| codex_achievements | `list_save_b` | iPad | 100% | tasks | `Beat each of the 8 lords without a revive.` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| codex_achievements | `list_save_b` | iPad | 150% | tasks | `Reward:` | 1 of 1 | 9.9 of 18.2 pt | 54% |
| codex_achievements | `list_save_b` | iPad | 150% | tasks | `0 of 9` | 1 of 1 | 21.1 of 21.6 pt | 97% |
| codex_achievements | `list_save_b` | computer | 125% | tasks | `Reward:` | 1 of 1 | 14.5 of 22.0 px | 66% |
| codex_achievements | `list_save_b` | computer | 125% | tasks | `Beat each of the 8 lords without a revive.` | 2 of 2 | 22.0 of 22.0 px | 100% |
| codex_achievements | `one_done` | upright phone | 125% | tasks | `Reward:` | 1 of 1 | 11.8 of 11.8 pt | 100% |
| codex_achievements | `one_done` | sideways phone | 150% | tasks | `Slayer of Hosts` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| codex_achievements | `one_done` | iPad | 100% | tasks | `Beat each of the 8 lords without a revive.` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| codex_achievements | `one_done` | iPad | 150% | tasks | `Reward:` | 1 of 1 | 9.9 of 18.2 pt | 54% |
| codex_achievements | `one_done` | iPad | 150% | tasks | `0 of 9` | 1 of 1 | 21.1 of 21.6 pt | 97% |
| codex_achievements | `one_done` | computer | 125% | tasks | `Reward:` | 1 of 1 | 14.5 of 22.0 px | 66% |
| codex_achievements | `one_done` | computer | 125% | tasks | `Beat each of the 8 lords without a revive.` | 2 of 2 | 22.0 of 22.0 px | 100% |
| codex_armoury | `early` | upright phone | 125% | detail | `Evolved Forms` | 1 of 1 | 10.3 of 13.5 pt | 76% |
| codex_armoury | `focus_entry` | upright phone | 125% | detail | `Evolved Forms` | 1 of 1 | 10.3 of 13.5 pt | 76% |
| codex_armoury | `focus_tab` | upright phone | 125% | detail | `Evolved Forms` | 1 of 1 | 10.3 of 13.5 pt | 76% |
| codex_armoury | `later_reveal` | sideways phone | 150% | detail | `Revealed. Buy it in the Store or Loadout.` | 1 of 2 | 11.0 of 16.2 pt | 68% |
| codex_armoury | `later_reveal` | iPad | 100% | detail | `Evolved Forms` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| codex_armoury | `later_reveal_recipe` | upright phone | 125% | detail | `Evolved Forms` | 1 of 1 | 10.3 of 13.5 pt | 76% |
| codex_armoury | `sections_scrolled` | upright phone | 125% | detail | `Fusions` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| codex_bestiary | `entry` | upright phone | 100% | entry | `SPEED RUN` | 1 of 1 | 9.5 of 9.5 pt | 100% |
| codex_bestiary | `entry` | sideways phone | 100% | entry words | `DAMAGE HIT` | 1 of 1 | 5.2 of 9.5 pt | 55% |
| codex_bestiary | `entry` | sideways phone | 100% | entry words | `SPEED RUN` | 1 of 1 | 5.2 of 9.5 pt | 55% |
| codex_bestiary | `land_rule_entry` | sideways phone | 100% | entry words | `Briar Snags` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| codex_bestiary | `lord_entry` | upright phone | 100% | entry | `Phase 1 of 3` | 1 of 1 | 9.5 of 9.5 pt | 100% |

### settings (33)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| settings | `focus_group_tab` | upright phone | 150% | display rows | `Screen shake` | 1 of 1 | 18.9 of 18.9 pt | 100% |
| settings | `focus_group_tab` | upright phone | 150% | display rows | `100%` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| settings | `focus_group_tab` | iPad | 100% | display rows | `Guide arrows` | 1 of 1 | 16.0 of 17.6 pt | 91% |
| settings | `focus_group_tab` | iPad | 100% | display rows | `On` | 1 of 1 | 15.8 of 17.6 pt | 90% |
| settings | `focus_group_tab` | iPad | 125% | display rows | `Guide arrows` | 1 of 1 | 17.7 of 21.0 pt | 85% |
| settings | `focus_group_tab` | iPad | 125% | display rows | `On` | 1 of 1 | 17.5 of 21.0 pt | 83% |
| settings | `focus_rail_and_row` | iPad | 100% | display rows | `Guide arrows` | 1 of 1 | 16.0 of 17.6 pt | 91% |
| settings | `focus_rail_and_row` | iPad | 100% | display rows | `On` | 1 of 1 | 15.8 of 17.6 pt | 90% |
| settings | `focus_rail_and_row` | iPad | 125% | display rows | `Guide arrows` | 1 of 1 | 17.7 of 21.0 pt | 85% |
| settings | `focus_rail_and_row` | iPad | 125% | display rows | `On` | 1 of 1 | 17.5 of 21.0 pt | 83% |
| settings | `group_controls_touch` | upright phone | 100% | controls rows | `Off` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| settings | `group_display` | upright phone | 100% | display rows | `Auto` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| settings | `group_display` | iPad | 150% | display rows | `Guide arrows` | 1 of 1 | 24.3 of 24.3 pt | 100% |
| settings | `group_display` | iPad | 150% | display rows | `On` | 1 of 1 | 24.3 of 24.3 pt | 100% |
| settings | `packs_from_pause` | upright phone | 125% | save rows | `CREDITS` | 1 of 1 | 11.4 of 15.9 pt | 72% |
| settings | `packs_from_pause` | computer | 125% | save rows | `CREDITS` | 1 of 1 | 30.4 of 30.4 px | 100% |
| settings | `packs_from_pause_reason` | sideways phone | 150% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `packs_restore_answer` | sideways phone | 150% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `packs_restore_answer` | iPad | 150% | save rows | `CREDITS` | 1 of 1 | 20.3 of 20.3 pt | 100% |
| settings | `packs_restore_running` | sideways phone | 150% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `packs_restore_running` | iPad | 150% | save rows | `CREDITS` | 1 of 1 | 20.3 of 20.3 pt | 100% |
| settings | `packs_save` | iPad | 150% | save rows | `CREDITS` | 1 of 1 | 20.3 of 20.3 pt | 100% |
| settings | `save_cannot_save` | iPad | 150% | save rows | `CREDITS` | 1 of 1 | 20.3 of 20.3 pt | 100% |
| settings | `save_no_run` | sideways phone | 100% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_no_run` | sideways phone | 100% | save rows | `DELETE SAVE` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_no_run` | sideways phone | 150% | save rows | `EXPORT SAVE CODE` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_no_run` | sideways phone | 150% | save rows | `IMPORT SAVE CODE` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_no_run` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 30.4 of 30.4 px | 100% |
| settings | `save_read_only` | computer | 150% | save rows | `DELETE SAVE` | 1 of 1 | 30.4 of 30.4 px | 100% |
| settings | `slider_forced_zero` | upright phone | 100% | display rows | `On` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| settings | `slider_forced_zero` | upright phone | 125% | display rows | `Reduce motion` | 1 of 2 | 16.2 of 16.2 pt | 100% |
| settings | `text_size_125` | computer | 125% | display rows | `Graphics quality` | 1 of 1 | 17.1 of 26.7 px | 64% |
| settings | `text_size_125` | computer | 125% | display rows | `High` | 1 of 1 | 17.5 of 28.1 px | 63% |

### saves (35)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| import_save | `focus_cancel` | sideways phone | 150% | save rows | `EXPORT SAVE CODE` | 1 of 1 | 14.9 of 15.9 pt | 94% (under the dim layer) |
| import_save | `focus_cancel` | sideways phone | 150% | save rows | `IMPORT SAVE CODE` | 1 of 1 | 14.9 of 15.9 pt | 94% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 100% | action list | `Skip` | 1 of 1 | 10.8 of 17.6 pt | 61% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 100% | action list | `RB` | 1 of 1 | 8.1 of 12.2 pt | 66% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 125% | action list | `Skip` | 1 of 1 | 12.5 of 21.0 pt | 60% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 125% | action list | `RB` | 1 of 1 | 9.6 of 15.2 pt | 63% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 150% | action list | `Skip` | 1 of 1 | 14.2 of 24.3 pt | 58% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 150% | action list | `RB` | 1 of 1 | 10.9 of 18.2 pt | 60% (under the dim layer) |
| remap_keys | `controller_caps` | iPad | 100% | action list | `Skip` | 1 of 1 | 10.8 of 17.6 pt | 61% |
| remap_keys | `controller_caps` | iPad | 100% | action list | `RB` | 1 of 1 | 8.1 of 12.2 pt | 66% |
| remap_keys | `controller_caps` | iPad | 125% | action list | `Skip` | 1 of 1 | 12.5 of 21.0 pt | 60% |
| remap_keys | `controller_caps` | iPad | 125% | action list | `RB` | 1 of 1 | 9.6 of 15.2 pt | 63% |
| remap_keys | `controller_caps` | iPad | 150% | action list | `Skip` | 1 of 1 | 14.2 of 24.3 pt | 58% |
| remap_keys | `controller_caps` | iPad | 150% | action list | `RB` | 1 of 1 | 10.9 of 18.2 pt | 60% |
| remap_keys | `controller_caps_nintendo` | iPad | 100% | action list | `Skip` | 1 of 1 | 10.8 of 17.6 pt | 61% |
| remap_keys | `controller_caps_nintendo` | iPad | 100% | action list | `R` | 1 of 1 | 8.1 of 12.2 pt | 66% |
| remap_keys | `controller_caps_nintendo` | iPad | 125% | action list | `Skip` | 1 of 1 | 12.5 of 21.0 pt | 60% |
| remap_keys | `controller_caps_nintendo` | iPad | 125% | action list | `R` | 1 of 1 | 9.6 of 15.2 pt | 63% |
| remap_keys | `controller_caps_nintendo` | iPad | 150% | action list | `Skip` | 1 of 1 | 14.2 of 24.3 pt | 58% |
| remap_keys | `controller_caps_nintendo` | iPad | 150% | action list | `R` | 1 of 1 | 10.9 of 18.2 pt | 60% |
| remap_keys | `controller_caps_playstation` | iPad | 100% | action list | `Skip` | 1 of 1 | 10.8 of 17.6 pt | 61% |
| remap_keys | `controller_caps_playstation` | iPad | 100% | action list | `R1` | 1 of 1 | 8.1 of 12.2 pt | 66% |
| remap_keys | `controller_caps_playstation` | iPad | 125% | action list | `Skip` | 1 of 1 | 12.5 of 21.0 pt | 60% |
| remap_keys | `controller_caps_playstation` | iPad | 125% | action list | `R1` | 1 of 1 | 9.6 of 15.2 pt | 63% |
| remap_keys | `controller_caps_playstation` | iPad | 150% | action list | `Skip` | 1 of 1 | 14.2 of 24.3 pt | 58% |
| remap_keys | `controller_caps_playstation` | iPad | 150% | action list | `R1` | 1 of 1 | 10.9 of 18.2 pt | 60% |
| save_notices | `cannot_save_banner` | iPad | 150% | display rows | `Damage numbers` | 1 of 1 | 18.4 of 24.3 pt | 76% |
| save_notices | `cannot_save_banner` | iPad | 150% | display rows | `Big hits` | 1 of 1 | 16.8 of 21.6 pt | 78% |
| save_notices | `cannot_save_banner` | computer | 100% | display rows | `Guide arrows` | 1 of 1 | 14.1 of 21.6 px | 65% |
| save_notices | `cannot_save_banner` | computer | 100% | display rows | `On` | 1 of 1 | 14.3 of 21.6 px | 66% |
| save_notices | `controller_lost_menu` | upright phone | 100% | display rows | `Auto` | 1 of 1 | 5.9 of 10.8 pt | 55% |
| save_notices | `controller_lost_menu` | upright phone | 125% | display rows | `On` | 1 of 1 | 11.8 of 13.5 pt | 87% |
| save_notices | `controller_lost_menu` | iPad | 150% | display rows | `Guide arrows` | 1 of 1 | 21.4 of 24.3 pt | 88% |
| save_notices | `controller_lost_menu` | iPad | 150% | display rows | `On` | 1 of 1 | 21.2 of 24.3 pt | 87% |
| save_notices | `other_tab` | computer | 150% | save rows | `DELETE SAVE` | 1 of 1 | 30.4 of 30.4 px | 100% |

### packs (15)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| pack_page | `long_pack` | upright phone | 100% | contents | `BANNER` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| pack_page | `long_pack` | upright phone | 100% | contents | `CARD FRAME` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| pack_page | `long_pack` | sideways phone | 125% | contents | `Storm dye` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pack_page | `opened_with_controller` | upright phone | 125% | contents | `Charging Boar` | 1 of 1 | 11.8 of 13.5 pt | 87% |
| pack_page | `opened_with_controller` | upright phone | 150% | contents | `DYE` | 1 of 1 | 8.1 of 12.2 pt | 66% |
| pack_page | `thing_in_focus` | upright phone | 125% | contents | `Charging Boar` | 1 of 1 | 11.8 of 13.5 pt | 87% |
| pack_page | `thing_in_focus` | upright phone | 150% | contents | `DYE` | 1 of 1 | 8.1 of 12.2 pt | 66% |
| packs | `store_not_reached` | upright phone | 100% | packs | `Owned` | 1 of 1 | 11.6 of 12.2 pt | 95% |
| packs | `store_not_reached` | sideways phone | 100% | packs | `Owned` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| packs | `store_not_reached` | sideways phone | 100% | packs | `SAMPLE` | 1 of 1 | 15.1 of 16.2 pt | 93% |
| packs | `store_not_reached` | sideways phone | 125% | packs | `Owned` | 1 of 1 | 14.4 of 14.9 pt | 97% |
| packs | `store_not_reached` | sideways phone | 125% | packs | `SAMPLE` | 1 of 1 | 15.1 of 16.2 pt | 93% |
| packs | `store_not_reached` | sideways phone | 150% | packs | `Sample only. Not a real pack.` | 1 of 1 | 10.5 of 14.2 pt | 74% |
| packs | `store_not_reached` | sideways phone | 150% | packs | `Owned` | 1 of 1 | 15.8 of 17.6 pt | 90% |
| packs | `store_not_reached` | sideways phone | 150% | packs | `SAMPLE` | 1 of 1 | 15.1 of 16.2 pt | 93% |


## Not counted, named

| module | layout | size | why |
|---|---|---|---|
| boss_bar | `bar_lord_guarded_upright_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| boss_bar | `bar_runner_paused_upright_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| boss_bar | `bar_twin_upright_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| boss_warning | `warning_longest_name_computer` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| buy_confirm | `focus_trap_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| buy_confirm | `found_weapon_over_loadout_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| buy_confirm | `found_weapon_over_store_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| buy_confirm | `single_purchase_sideways_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| buy_confirm | `single_purchase_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| buy_confirm | `upgrade_rank_sideways_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| buy_confirm | `upgrade_rank_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| hud | `hud_ready_mark_computer` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| hud | `hud_ready_mark_upright_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| land_view | `level_after_abandon_upright_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| land_view | `level_open_upright_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| land_view | `panel_scrolled_upright_phone` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| leave_prompt | `leave_save_failed_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| level_up | `hand_fallback_only_computer` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| level_up | `hand_text_125_computer` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| level_up | `hand_text_125_ipad` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| level_up | `hand_text_125_sideways_phone` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| level_up | `hand_text_125_upright_phone` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| loadout | `upright_second_picker_upright_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| outfitter | `grid_scrolled_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| pause | `pause_key_caps_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| pause | `pause_stats_ipad` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| resume_panel | `boss_note_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| resume_panel | `panel_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| settings | `scrolled_list_upright_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| settings | `text_size_125_computer` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| settings | `text_size_125_ipad` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| settings | `text_size_125_sideways_phone` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| settings | `text_size_125_upright_phone` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| store | `new_badge_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| store | `new_badge_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| store | `tab_weapons_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| store | `text_size_125_upright_phone` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| upgrades | `single_selected_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
