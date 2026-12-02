# Like pictures in one row whose drawn gaps are uneven: research/round7/lead/farm/r4

Made by `research/round7/reports/look_diff_collator/uneven_gaps.py` (look DIFF collator) at 6:31 AM MT, Wed Dec 2, 2026 (clock read), asked for by Project Planner (his mail of 3:10 AM MT, Dec 2, 2026, point 5). The find is the HUD writer's (`research/round7/compose/look/hud/RULES.md`, point 67). It reads layout files alone: no picture, no measures file, no render. It judges nothing.

## What is UNKNOWN

- Nothing here is read from a picture. That a browser draws each edge at the nearest whole unit of the page, a half going up, is STATED by the tool builder in his `lay.py` (`each edge to the nearest whole point of the page (a CSS px; a half goes up)`, with his own two measures on pictures of round 3) and by the HUD writer (MEASURED by him on four shapes, as Project Planner writes it). The gaps drawn below are worked out by that rule from the boxes of the layout.
- UNKNOWN: whether a row is seen. A row is counted as laid, whether or not a window cuts it or another piece lies over it.
- UNKNOWN: columns of like pictures (one above the other) are not counted; the order names rows.
- UNKNOWN: pictures that are turned (`rotate`) are left out, and a picture that is not a child of the same element as its neighbours is not of their row.

## How a row is read

- A picture is an element with a `part` or a `picture`. Like pictures are children of one element (or top-level elements) with the same `part` (any `state`), or all with a `picture`, of one laid size, at one laid y. Three or more make a row, taken from left to right.
- The gap laid is the left edge of the right picture less the right edge of the left one, in the unit of the page (pt; px on the computer). The gap drawn is the same between the edges as drawn.
- `not on whole points`: an edge of a box of the row does not lie on a whole unit, and the gaps drawn are not one value. This is the find. `on whole points, uneven as laid`: every edge lies on a whole unit and the gaps are laid uneven; it is drawn as it is laid, and is counted apart.

## The count

- Layout files read: 3913 of 49 modules; 3913 layouts at a Text size. Rows of three or more like pictures: 18049.
- Rows not on whole points whose gaps drawn are uneven: 3366, in 1036 layouts at a Text size of 32 modules. Of these rows, 693 have a gap laid under 4, 1912 are laid with one gap throughout, and in 693 the pictures overlap as laid (a gap laid is under 0). Two gaps laid alike are drawn unlike (the find in its narrow sense; a row whose gaps are laid unlike and drawn as laid is not of it) in 2305 rows of 14 modules, of them 2305 where no pictures overlap. Rows with a gap laid from 0 up to 4 and none under 0, the case of the rule `Like pictures in a row with gaps under 4 pt stand on whole points with whole gaps` (`research/round7/lead/mail/p193/NOTES.md`): 0. The rows that overlap as laid stand in: `the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field)` (693).
- Counted apart: 299 rows on whole points whose gaps are uneven as laid, in 12 modules; 4164 rows not on whole points whose gaps drawn are one value all the same.
- Every row with its layout file: `research/round7/reports/look_diff_collator/uneven_gaps_r4.tsv` (3665 lines, the find first).

## By module

| Module | Writer | Layouts read | Layouts with such a row | Rows not on whole points, gaps drawn uneven | of them with two gaps laid alike and drawn unlike | of those, with no overlap | of them with a gap laid under 4 | of them overlapping as laid | Apart: rows on whole points, uneven as laid | Apart: rows not on whole points, gaps drawn even |
|---|---|---|---|---|---|---|---|---|---|---|
| `abandon_confirm` | title | 36 | 7 | 11 | 11 | 11 | 0 | 0 | 22 | 186 |
| `app_icon` | ending | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `banish_confirm` | level_up | 24 | 18 | 28 | 2 | 2 | 12 | 12 | 10 | 60 |
| `boss_bar` | boss | 168 | 84 | 84 | 0 | 0 | 84 | 84 | 0 | 33 |
| `boss_warning` | boss | 72 | 36 | 36 | 0 | 0 | 36 | 36 | 0 | 0 |
| `buy_confirm` | store | 84 | 14 | 22 | 22 | 22 | 0 | 0 | 0 | 113 |
| `campaign_ending` | ending | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `chest` | chest | 180 | 91 | 99 | 5 | 5 | 90 | 90 | 0 | 30 |
| `codex_achievements` | codex | 42 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `codex_armoury` | codex | 66 | 51 | 480 | 375 | 375 | 0 | 0 | 48 | 30 |
| `codex_bestiary` | codex | 108 | 33 | 1698 | 1698 | 1698 | 0 | 0 | 3 | 1190 |
| `controller_lost` | pause | 24 | 12 | 12 | 0 | 0 | 12 | 12 | 0 | 16 |
| `credits` | ending | 48 | 6 | 6 | 0 | 0 | 6 | 6 | 0 | 0 |
| `defeat` | results | 69 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 24 |
| `delete_save` | saves | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `end_run_confirm` | pause | 12 | 6 | 6 | 0 | 0 | 6 | 6 | 0 | 16 |
| `evolution` | evolve | 60 | 30 | 30 | 0 | 0 | 30 | 30 | 0 | 0 |
| `evolve_fuse_choice` | evolve | 60 | 30 | 30 | 0 | 0 | 30 | 30 | 0 | 1 |
| `found_banner` | lessons | 12 | 6 | 6 | 0 | 0 | 6 | 6 | 0 | 0 |
| `fusion` | evolve | 48 | 27 | 31 | 3 | 3 | 24 | 24 | 5 | 0 |
| `hud` | hud | 174 | 78 | 78 | 0 | 0 | 78 | 78 | 12 | 18 |
| `import_save` | saves | 72 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `kit_swatch` | library | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `land_rules` | lessons | 84 | 12 | 60 | 27 | 27 | 0 | 0 | 0 | 66 |
| `land_view` | land_view | 142 | 40 | 70 | 0 | 0 | 0 | 0 | 50 | 0 |
| `leave_prompt` | pause | 24 | 12 | 12 | 0 | 0 | 12 | 12 | 0 | 32 |
| `level_up` | level_up | 228 | 170 | 214 | 20 | 20 | 114 | 114 | 98 | 714 |
| `loadout` | loadout | 57 | 31 | 50 | 50 | 50 | 0 | 0 | 0 | 0 |
| `main_menu` | title | 219 | 27 | 27 | 0 | 0 | 0 | 0 | 0 | 291 |
| `mount_won` | stable | 48 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `outfitter` | loadout | 99 | 5 | 14 | 8 | 8 | 0 | 0 | 4 | 24 |
| `pack_page` | packs | 168 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `packs` | packs | 84 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `pause` | pause | 53 | 24 | 24 | 0 | 0 | 24 | 24 | 0 | 56 |
| `post_revive` | results | 12 | 6 | 6 | 0 | 0 | 6 | 6 | 0 | 0 |
| `refund_confirm` | upgrades | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 100 |
| `remap_keys` | saves | 54 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `restart_confirm` | pause | 24 | 12 | 12 | 0 | 0 | 12 | 12 | 0 | 16 |
| `resume_panel` | title | 66 | 0 | 0 | 0 | 0 | 0 | 0 | 33 | 339 |
| `revive_prompt` | results | 12 | 6 | 6 | 0 | 0 | 6 | 6 | 0 | 0 |
| `save_notices` | saves | 84 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 12 |
| `settings` | settings | 302 | 12 | 12 | 0 | 0 | 12 | 12 | 0 | 0 |
| `stable` | stable | 108 | 45 | 78 | 62 | 62 | 0 | 0 | 12 | 108 |
| `store` | store | 182 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 45 |
| `teach_captions` | lessons | 96 | 52 | 57 | 4 | 4 | 51 | 51 | 2 | 57 |
| `title` | title | 84 | 6 | 6 | 0 | 0 | 6 | 6 | 0 | 78 |
| `upgrades` | upgrades | 108 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 468 |
| `victory` | results | 72 | 47 | 61 | 18 | 18 | 36 | 36 | 0 | 9 |
| `world_map` | world_map | 78 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 32 |

## The rows of the find, by module

One line per distinct row (the same pictures, shape, gaps laid and gaps drawn), with the number of layouts at a Text size that hold it and one of them. At most 10 per module are shown, those in the most layouts first; the table file has every one.

### `abandon_confirm` (title)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| upright phone | pickers | tile mount Giant Boar | tile mount Sabre Cat | part `well.art.locked` | 4 | 58 by 55.5 | 8.5, 8.5, 9 | 9, 8, 9 | pt | 2 | `research/round7/lead/farm/r4/layouts/t100/abandon_confirm/abandon_and_ride_upright_phone.json` |
| upright phone | pickers | tile mount War Bear | tile mount Gryphon | part `well.art.locked` | 4 | 58 by 55.5 | 9, 8.5, 8.5 | 9, 9, 8 | pt | 2 | `research/round7/lead/farm/r4/layouts/t100/abandon_confirm/abandon_and_ride_upright_phone.json` |
| iPad | pickers | tile mount Giant Boar | tile mount Sabre Cat | part `well.art.locked` | 4 | 91 by 87 | 8.5, 8.5, 9 | 9, 8, 9 | pt | 2 | `research/round7/lead/farm/r4/layouts/t125/abandon_confirm/abandon_and_ride_ipad.json` |
| iPad | pickers | tile mount War Bear | tile mount Gryphon | part `well.art.locked` | 4 | 91 by 87 | 9, 8.5, 8.5 | 9, 9, 8 | pt | 2 | `research/round7/lead/farm/r4/layouts/t125/abandon_confirm/abandon_and_ride_ipad.json` |
| computer | pickers | tile mount Giant Boar | tile mount Gryphon | part `well.art.locked` | 8 | 96.5 by 92.5 | 11.5, 11.5, 12, 11.5, 11.5, 11.5, 11.5 | 12, 12, 12, 11, 11, 11, 11 | px | 2 | `research/round7/lead/farm/r4/layouts/t100/abandon_confirm/abandon_and_ride_computer.json` |
| computer | pickers | tile mount Giant Boar | tile mount Gryphon | part `well.art.locked` | 8 | 94 by 90 | 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5 | 11, 12, 11, 12, 11, 12, 11 | px | 1 | `research/round7/lead/farm/r4/layouts/t150/abandon_confirm/abandon_and_ride_computer.json` |

### `banish_confirm` (level_up)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| sideways phone | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 36 by 36 | 8, 8, 8, 8, 8, 17, 8, 8, 8, 8, 8 | 8, 8, 8, 8, 8, 17, 8, 8, 8, 8, 8 | pt | 6 | `research/round7/lead/farm/r4/layouts/t100/banish_confirm/banish_carried_sideways_phone.json` |
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 6 | `research/round7/lead/farm/r4/layouts/t100/banish_confirm/banish_carried_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 6 | `research/round7/lead/farm/r4/layouts/t100/banish_confirm/banish_carried_computer.json` |
| iPad | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 50 by 50 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | pt | 2 | `research/round7/lead/farm/r4/layouts/t100/banish_confirm/banish_carried_ipad.json` |
| computer | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 72 by 72 | 5.5, 5.5, 5.5, 5.5, 5.5, 17.5, 5.5, 5.5, 5.5, 5.5, 5.5 | 6, 5, 6, 5, 6, 17, 6, 5, 6, 5, 6 | px | 2 | `research/round7/lead/farm/r4/layouts/t100/banish_confirm/banish_carried_computer.json` |
| computer | the page | tool reroll | tool skip | part `button.disabled` | 3 | 344.5 by 76 | 11, 366.5 | 11, 366 | px | 2 | `research/round7/lead/farm/r4/layouts/t100/banish_confirm/banish_carried_computer.json` |
| computer | the page | tool reroll | tool skip | part `button.disabled` | 3 | 432.5 by 76 | 11.5, 455 | 11, 455 | px | 2 | `research/round7/lead/farm/r4/layouts/t125/banish_confirm/banish_carried_computer.json` |
| computer | the page | tool reroll | tool skip | part `button.disabled` | 3 | 447.5 by 76 | 11.5, 470 | 11, 470 | px | 2 | `research/round7/lead/farm/r4/layouts/t150/banish_confirm/banish_carried_computer.json` |

### `boss_bar` (boss)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| sideways phone | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 315.5 by 214.5 | -0.5, -1.5 | 0, -1 | pt | 33 | `research/round7/lead/farm/r4/layouts/t100/boss_bar/bar_got_away_longest_sideways_phone.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 783.5 by 532 | -0.5, -1.5 | 0, -1 | px | 33 | `research/round7/lead/farm/r4/layouts/t100/boss_bar/bar_got_away_longest_computer.json` |
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 9 | `research/round7/lead/farm/r4/layouts/t100/boss_bar/bar_dread_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 908.5 by 617 | -1.5, -0.5 | -1, 0 | px | 9 | `research/round7/lead/farm/r4/layouts/t100/boss_bar/bar_dread_computer.json` |

### `boss_warning` (boss)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 18 | `research/round7/lead/farm/r4/layouts/t100/boss_warning/warning_boss_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 18 | `research/round7/lead/farm/r4/layouts/t100/boss_warning/warning_boss_computer.json` |

### `buy_confirm` (store)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| upright phone | pickers | tile mount Giant Boar | tile mount Sabre Cat | part `well.art.locked` | 4 | 58 by 55.5 | 8.5, 8.5, 9 | 9, 8, 9 | pt | 4 | `research/round7/lead/farm/r4/layouts/t100/buy_confirm/found_weapon_over_loadout_upright_phone.json` |
| upright phone | pickers | tile mount War Bear | tile mount Gryphon | part `well.art.locked` | 4 | 58 by 55.5 | 9, 8.5, 8.5 | 9, 9, 8 | pt | 4 | `research/round7/lead/farm/r4/layouts/t100/buy_confirm/found_weapon_over_loadout_upright_phone.json` |
| iPad | pickers | tile mount Giant Boar | tile mount Sabre Cat | part `well.art.locked` | 4 | 91 by 87 | 8.5, 8.5, 9 | 9, 8, 9 | pt | 4 | `research/round7/lead/farm/r4/layouts/t125/buy_confirm/found_weapon_over_loadout_ipad.json` |
| iPad | pickers | tile mount War Bear | tile mount Gryphon | part `well.art.locked` | 4 | 91 by 87 | 9, 8.5, 8.5 | 9, 9, 8 | pt | 4 | `research/round7/lead/farm/r4/layouts/t125/buy_confirm/found_weapon_over_loadout_ipad.json` |
| computer | pickers | tile mount Giant Boar | tile mount Gryphon | part `well.art.locked` | 8 | 96.5 by 92.5 | 11.5, 11.5, 12, 11.5, 11.5, 11.5, 11.5 | 12, 12, 12, 11, 11, 11, 11 | px | 4 | `research/round7/lead/farm/r4/layouts/t100/buy_confirm/found_weapon_over_loadout_computer.json` |
| computer | pickers | tile mount Giant Boar | tile mount Gryphon | part `well.art.locked` | 8 | 94 by 90 | 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5 | 11, 12, 11, 12, 11, 12, 11 | px | 2 | `research/round7/lead/farm/r4/layouts/t150/buy_confirm/found_weapon_over_loadout_computer.json` |

### `chest` (chest)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 45 | `research/round7/lead/farm/r4/layouts/t100/chest/chest_burst_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 45 | `research/round7/lead/farm/r4/layouts/t100/chest/chest_burst_computer.json` |
| iPad | the page | Knight's Lance card | Gilded Spurs card | part `card.frame.dark` | 3 | 313 by 395 | 18.5, 18.5 | 19, 18 | pt | 5 | `research/round7/lead/farm/r4/layouts/t150/chest/chest_focus_collect_ipad.json` |
| sideways phone | the page | Knight's Lance card | Gilded Spurs card | part `card.frame.dark` | 3 | 202.5 by 132 | 8.5, 7.5 | 8, 7 | pt | 1 | `research/round7/lead/farm/r4/layouts/t125/chest/chest_peak_three_sideways_phone.json` |
| iPad | the cards | Longbow card | Greatsword card | part `card.frame.dark` | 3 | 298.5 by 390.5 | 32.5, 31.5 | 32, 31 | pt | 1 | `research/round7/lead/farm/r4/layouts/t150/chest/chest_war_chest_ipad.json` |
| iPad | the page | Longbow card | Whetstone card | part `card.frame.dark` | 5 | 169.5 by 390 | 32.5, 31.5, 32.5, 31.5 | 32, 31, 32, 31 | pt | 1 | `research/round7/lead/farm/r4/layouts/t100/chest/chest_war_chest_ipad.json` |
| iPad | the page | Longbow card | Whetstone card | part `card.frame.dark` | 5 | 188.5 by 396 | 7.5, 8.5, 7.5, 8.5 | 7, 8, 7, 8 | pt | 1 | `research/round7/lead/farm/r4/layouts/t125/chest/chest_war_chest_ipad.json` |

### `codex_armoury` (codex)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| upright phone | list | tile Grimoire | tile Lodestone | part `well.art` | 5 | 55 by 52.5 | 8.5, 8.5, 8.5, 8.5 | 9, 8, 9, 8 | pt | 18 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_upright_phone.json` |
| upright phone | list | tile Whetstone | tile Hourglass | part `well.art` | 5 | 55 by 52.5 | 8.5, 8.5, 8.5, 8.5 | 9, 8, 9, 8 | pt | 18 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_upright_phone.json` |
| upright phone | list | tile not met evolved_eye_of_dawn | tile not met evolved_drowned_fen | part `well.art.locked` | 3 | 55 by 52.5 | 8.5, 8.5 | 9, 8 | pt | 18 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_upright_phone.json` |
| upright phone | list | tile not met evolved_maw_of_the_pit | tile not met evolved_thurible_of_judgement | part `well.art.locked` | 5 | 55 by 52.5 | 8.5, 8.5, 8.5, 8.5 | 9, 8, 9, 8 | pt | 18 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_upright_phone.json` |
| upright phone | list | tile not met evolved_wildfire_volley | tile not met evolved_aegis_of_the_last_keep | part `well.art.locked` | 5 | 55 by 52.5 | 8.5, 8.5, 8.5, 8.5 | 9, 8, 9, 8 | pt | 18 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_upright_phone.json` |
| computer | list | tile Grimoire | tile Lodestone | part `well.art` | 5 | 156 by 149.5 | 12, 12, 11.5, 11.5 | 12, 12, 12, 11 | px | 18 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_computer.json` |
| computer | list | tile Whetstone | tile Hourglass | part `well.art` | 5 | 156 by 149.5 | 12, 12, 11.5, 11.5 | 12, 12, 12, 11 | px | 18 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_computer.json` |
| computer | list | tile not met evolved_maw_of_the_pit | tile not met evolved_thurible_of_judgement | part `well.art.locked` | 5 | 156 by 149.5 | 12, 12, 11.5, 11.5 | 12, 12, 12, 11 | px | 18 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_computer.json` |
| computer | list | tile not met evolved_wildfire_volley | tile not met evolved_aegis_of_the_last_keep | part `well.art.locked` | 5 | 156 by 149.5 | 12, 12, 11.5, 11.5 | 12, 12, 12, 11 | px | 18 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_computer.json` |
| upright phone | list | tile not met evolved_crimson_oath | tile not met evolved_hellfire_barrage | part `well.art.locked` | 5 | 55 by 52.5 | 8.5, 8.5, 8.5, 8.5 | 9, 8, 9, 8 | pt | 15 | `research/round7/lead/farm/r4/layouts/t100/codex_armoury/early_upright_phone.json` |

36 more distinct rows of this module stand in the table file.

### `codex_bestiary` (codex)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | bodies | tile unmet enemy_la1_battering_rammer | tile unmet enemy_la1_carrion_crow_swarm | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 22 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |
| iPad | bodies | tile unmet enemy_la1_battlement_gargoyle | tile unmet enemy_la1_fox_plunder_rider | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 22 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |
| iPad | bodies | tile unmet enemy_la1_giant_boar_raider | tile unmet enemy_la1_giant_battering_rammer | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 22 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |
| iPad | bodies | tile unmet enemy_la1_siege_breaker_ogre | tile unmet enemy_la1_powder_badger | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 22 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |
| iPad | bodies | tile unmet enemy_la2_elder_briar_witch | tile unmet enemy_la2_giant_dire_wolf | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 21 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |
| iPad | bodies | tile unmet enemy_la2_giant_barkskin_treant | tile unmet enemy_la2_briar_huntmistress | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 21 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |
| iPad | bodies | tile unmet enemy_la2_reliquary_hart | tile unmet enemy_la3_bog_drowned | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 21 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |
| iPad | bodies | tile unmet enemy_la2_root_creeper | tile unmet enemy_la2_alpha_dire_wolf | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 21 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |
| iPad | bodies | tile unmet enemy_la2_rotcap_sporemother | tile unmet enemy_la2_wolfmother_thane | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 21 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |
| iPad | bodies | tile unmet enemy_la3_bile_belly_troll | tile unmet enemy_la3_giant_bog_drowned | part `well.art.locked` | 3 | 179 by 171.5 | 8.5, 8.5 | 9, 8 | pt | 21 | `research/round7/lead/farm/r4/layouts/t100/codex_bestiary/elite_entry_ipad.json` |

109 more distinct rows of this module stand in the table file.

### `controller_lost` (pause)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 6 | `research/round7/lead/farm/r4/layouts/t100/controller_lost/ctrl_lost_live_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 6 | `research/round7/lead/farm/r4/layouts/t100/controller_lost/ctrl_lost_live_computer.json` |

### `credits` (ending)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/credits/from_settings_paused_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 3 | `research/round7/lead/farm/r4/layouts/t100/credits/from_settings_paused_computer.json` |

### `end_run_confirm` (pause)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/end_run_confirm/end_run_confirm_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 3 | `research/round7/lead/farm/r4/layouts/t100/end_run_confirm/end_run_confirm_computer.json` |

### `evolution` (evolve)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 15 | `research/round7/lead/farm/r4/layouts/t100/evolution/evolution_frame_loop_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 15 | `research/round7/lead/farm/r4/layouts/t100/evolution/evolution_frame_loop_computer.json` |

### `evolve_fuse_choice` (evolve)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 15 | `research/round7/lead/farm/r4/layouts/t100/evolve_fuse_choice/choice_closes_lines_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 15 | `research/round7/lead/farm/r4/layouts/t100/evolve_fuse_choice/choice_closes_lines_computer.json` |

### `found_banner` (lessons)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/found_banner/found_banner_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 3 | `research/round7/lead/farm/r4/layouts/t100/found_banner/found_banner_computer.json` |

### `fusion` (evolve)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 12 | `research/round7/lead/farm/r4/layouts/t100/fusion/fusion_m1_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 12 | `research/round7/lead/farm/r4/layouts/t100/fusion/fusion_m1_computer.json` |
| upright phone | card resting card | slot 1 | slot 6 | part `slot.hud` | 5 | 24 by 24 | 4, 32, 4, 4 | 4, 32, 4, 4 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/fusion/fusion_m4_upright_phone.json` |
| computer | card resting card | slot 1 | slot 6 | part `slot.hud` | 5 | 72 by 72 | 5.5, 83, 5.5, 5.5 | 6, 83, 5, 6 | px | 2 | `research/round7/lead/farm/r4/layouts/t100/fusion/fusion_m4_computer.json` |
| iPad | card resting card | slot 1 | slot 6 | part `slot.hud` | 5 | 44 by 44 | 4, 52, 4, 4 | 4, 52, 4, 4 | pt | 1 | `research/round7/lead/farm/r4/layouts/t100/fusion/fusion_m4_ipad.json` |
| computer | card resting card | slot 1 | slot 6 | part `slot.hud` | 5 | 72 by 72 | 5.5, 83, 5.5, 5.5 | 5, 83, 6, 5 | px | 1 | `research/round7/lead/farm/r4/layouts/t125/fusion/fusion_m4_computer.json` |

### `hud` (hud)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 24 | `research/round7/lead/farm/r4/layouts/t100/hud/hud_damage_numbers_all_ipad.json` |
| sideways phone | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 315.5 by 214.5 | -0.5, -1.5 | 0, -1 | pt | 18 | `research/round7/lead/farm/r4/layouts/t100/hud/hud_boss_deepest_sideways_phone.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 783.5 by 532 | -0.5, -1.5 | 0, -1 | px | 18 | `research/round7/lead/farm/r4/layouts/t100/hud/hud_boss_deepest_computer.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 18 | `research/round7/lead/farm/r4/layouts/t100/hud/hud_damage_numbers_all_computer.json` |

### `land_rules` (lessons)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| upright phone | the page | crowd: Choir Cantor | crowd: Choir Cantor | a picture | 4 | 10 by 22.5 | 15.5, 16, 15.5 | 15, 16, 16 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_upright_phone.json` |
| upright phone | the page | crowd: Marble Acolyte | crowd: Marble Acolyte | a picture | 3 | 10 by 22.5 | 15.5, 15.5 | 16, 15 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_upright_phone.json` |
| upright phone | the page | crowd: Marble Acolyte | crowd: Marble Acolyte | a picture | 3 | 10 by 22.5 | 15.5, 16 | 15, 16 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_upright_phone.json` |
| upright phone | the page | crowd: Marble Acolyte | crowd: Marble Acolyte | a picture | 3 | 10 by 22.5 | 15.5, 67 | 16, 67 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_upright_phone.json` |
| upright phone | the page | crowd: Marble Acolyte | crowd: Marble Acolyte | a picture | 3 | 10 by 22.5 | 16, 15.5 | 16, 15 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_upright_phone.json` |
| upright phone | the page | crowd: Marble Acolyte | crowd: Marble Acolyte | a picture | 4 | 10 by 22.5 | 15.5, 16, 15.5 | 16, 16, 15 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_upright_phone.json` |
| upright phone | the page | crowd: Marble Acolyte | crowd: Marble Acolyte | a picture | 5 | 10 by 22.5 | 15.5, 15.5, 16, 15.5 | 15, 16, 16, 15 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_upright_phone.json` |
| sideways phone | the page | crowd: Brazen Eye-Wheel | crowd: Brazen Eye-Wheel | a picture | 3 | 18 by 22.5 | 7.5, 33.5 | 7, 34 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_sideways_phone.json` |
| sideways phone | the page | crowd: Brazen Eye-Wheel | crowd: Brazen Eye-Wheel | a picture | 3 | 18 by 22.5 | 7.5, 7.5 | 7, 8 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_sideways_phone.json` |
| sideways phone | the page | crowd: Marble Acolyte | crowd: Marble Acolyte | a picture | 3 | 10 by 22.5 | 15.5, 15.5 | 16, 15 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/land_rules/land_rule_la8_sideways_phone.json` |

9 more distinct rows of this module stand in the table file.

### `land_view` (land_view)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | route dashes | way 1 to 2 | way 2 to 3 | part `path.dash` | 4 | 15.5 by 7 | 7.5, 114.5, 7 | 7, 114, 7 | pt | 30 | `research/round7/lead/farm/r4/layouts/t100/land_view/featured_event_others_ipad.json` |
| iPad | route dashes | way 9 to 10 (ahead) | way 9 to 10 (ahead) | part `path.dash` | 5 | 15.5 by 7 | 9, 9, 9.5, 9 | 9, 9, 10, 9 | pt | 18 | `research/round7/lead/farm/r4/layouts/t100/land_view/focus_seal_ipad.json` |
| iPad | route dashes | way 9 to 10 | way 9 to 10 | part `path.dash` | 5 | 15.5 by 7 | 9, 9, 9.5, 9 | 9, 9, 10, 9 | pt | 12 | `research/round7/lead/farm/r4/layouts/t100/land_view/featured_event_others_ipad.json` |
| sideways phone | route dashes | way 1 to 2 | way 3 to 4 | part `path.dash` | 6 | 9 by 4 | 4.5, 65, 4, 64.5, 6 | 5, 65, 4, 64, 6 | pt | 10 | `research/round7/lead/farm/r4/layouts/t150/land_view/featured_event_others_sideways_phone.json` |

### `leave_prompt` (pause)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 6 | `research/round7/lead/farm/r4/layouts/t100/leave_prompt/leave_prompt_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 6 | `research/round7/lead/farm/r4/layouts/t100/leave_prompt/leave_prompt_computer.json` |

### `level_up` (level_up)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 57 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_fallback_only_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 57 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_fallback_only_computer.json` |
| sideways phone | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 36 by 36 | 8, 8, 8, 8, 8, 17, 8, 8, 8, 8, 8 | 8, 8, 8, 8, 8, 17, 8, 8, 8, 8, 8 | pt | 44 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_focus_first_card_sideways_phone.json` |
| iPad | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 50 by 50 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | pt | 15 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_focus_first_card_ipad.json` |
| computer | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 72 by 72 | 5.5, 5.5, 5.5, 5.5, 5.5, 17.5, 5.5, 5.5, 5.5, 5.5, 5.5 | 6, 5, 6, 5, 6, 17, 6, 5, 6, 5, 6 | px | 14 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_focus_first_card_computer.json` |
| sideways phone | build strip | build strip slot 1, Greatsword | build strip slot 12, Lodestone | part `slot` | 12 | 36 by 36 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | pt | 9 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_fallback_only_sideways_phone.json` |
| sideways phone | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 36 by 36 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_short_two_items_heal_sideways_phone.json` |
| iPad | build strip | build strip slot 1, Greatsword | build strip slot 12, Lodestone | part `slot` | 12 | 50 by 50 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_fallback_only_ipad.json` |
| computer | build strip | build strip slot 1, Greatsword | build strip slot 12, Lodestone | part `slot` | 12 | 72 by 72 | 5.5, 5.5, 5.5, 5.5, 5.5, 17.5, 5.5, 5.5, 5.5, 5.5, 5.5 | 5, 6, 5, 6, 5, 18, 5, 6, 5, 6, 5 | px | 3 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_fallback_only_computer.json` |
| computer | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 72 by 72 | 5.5, 5.5, 5.5, 5.5, 5.5, 17.5, 5.5, 5.5, 5.5, 5.5, 5.5 | 5, 6, 5, 6, 5, 18, 5, 6, 5, 6, 5 | px | 1 | `research/round7/lead/farm/r4/layouts/t100/level_up/hand_short_two_items_heal_computer.json` |

8 more distinct rows of this module stand in the table file.

### `loadout` (loadout)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| upright phone | pickers | tile mount Giant Boar | tile mount Sabre Cat | part `well.art.locked` | 4 | 58 by 55.5 | 8.5, 8.5, 9 | 9, 8, 9 | pt | 12 | `research/round7/lead/farm/r4/layouts/t100/loadout/focus_ride_out_upright_phone.json` |
| upright phone | pickers | tile mount War Bear | tile mount Gryphon | part `well.art.locked` | 4 | 58 by 55.5 | 9, 8.5, 8.5 | 9, 9, 8 | pt | 12 | `research/round7/lead/farm/r4/layouts/t100/loadout/focus_ride_out_upright_phone.json` |
| computer | pickers | tile mount Giant Boar | tile mount Gryphon | part `well.art.locked` | 8 | 96.5 by 92.5 | 11.5, 11.5, 12, 11.5, 11.5, 11.5, 11.5 | 12, 12, 12, 11, 11, 11, 11 | px | 8 | `research/round7/lead/farm/r4/layouts/t100/loadout/focus_ride_out_computer.json` |
| iPad | pickers | tile mount Giant Boar | tile mount Sabre Cat | part `well.art.locked` | 4 | 91 by 87 | 8.5, 8.5, 9 | 9, 8, 9 | pt | 7 | `research/round7/lead/farm/r4/layouts/t125/loadout/focus_ride_out_ipad.json` |
| iPad | pickers | tile mount War Bear | tile mount Gryphon | part `well.art.locked` | 4 | 91 by 87 | 9, 8.5, 8.5 | 9, 9, 8 | pt | 7 | `research/round7/lead/farm/r4/layouts/t125/loadout/focus_ride_out_ipad.json` |
| computer | pickers | tile mount Giant Boar | tile mount Gryphon | part `well.art.locked` | 8 | 94 by 90 | 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5 | 11, 12, 11, 12, 11, 12, 11 | px | 4 | `research/round7/lead/farm/r4/layouts/t150/loadout/focus_ride_out_computer.json` |

### `main_menu` (title)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the page | door STABLE | door PACKS | part `button.dock` | 3 | 146.5 by 80 | 8.5, 8 | 9, 8 | pt | 9 | `research/round7/lead/farm/r4/layouts/t100/main_menu/packs_focus_wide_door_ipad.json` |
| iPad | the page | door STORE | door CODEX | part `button.dock` | 3 | 146.5 by 80 | 8, 8.5 | 8, 9 | pt | 9 | `research/round7/lead/farm/r4/layouts/t100/main_menu/early_locked_ipad.json` |
| iPad | the page | door STORE | door PACKS | part `button.dock` | 4 | 146.5 by 80 | 8, 8.5, 8 | 8, 9, 8 | pt | 9 | `research/round7/lead/farm/r4/layouts/t100/main_menu/packs_early_locked_ipad.json` |

### `outfitter` (loadout)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| sideways phone | looks | tile look Winged Lancer | tile look Raven Knight | part `well.art.locked` | 3 | 80.5 by 77 | 96.5, 8 | 96, 8 | pt | 2 | `research/round7/lead/farm/r4/layouts/t150/outfitter/locked_look_sideways_phone.json` |
| sideways phone | looks | tile look Borderland Keep | tile look Scorched Wastes | part `well.art.locked` | 4 | 67.5 by 64.5 | 8.5, 8.5, 9.5 | 8, 8, 9 | pt | 1 | `research/round7/lead/farm/r4/layouts/t125/outfitter/focus_tab_grid_sideways_phone.json` |
| sideways phone | looks | tile look Borderland Keep | tile look Scorched Wastes | part `well.art.locked` | 4 | 68 by 65 | 8.5, 8.5, 8.5 | 8, 9, 8 | pt | 1 | `research/round7/lead/farm/r4/layouts/t100/outfitter/focus_tab_grid_sideways_phone.json` |
| sideways phone | looks | tile look Borderland Keep | tile look Scorched Wastes | part `well.art.locked` | 4 | 71 by 68 | 8.5, 8.5, 8.5 | 8, 9, 8 | pt | 1 | `research/round7/lead/farm/r4/layouts/t150/outfitter/focus_tab_grid_sideways_phone.json` |
| sideways phone | looks | tile look Crowned Marshal | tile look Gravewarden | part `well.art.locked` | 4 | 67.5 by 64.5 | 9.5, 8.5, 8.5 | 9, 8, 8 | pt | 1 | `research/round7/lead/farm/r4/layouts/t125/outfitter/focus_tab_grid_sideways_phone.json` |
| sideways phone | looks | tile look Crowned Marshal | tile look Gravewarden | part `well.art.locked` | 4 | 68 by 65 | 8.5, 8.5, 8.5 | 9, 8, 9 | pt | 1 | `research/round7/lead/farm/r4/layouts/t100/outfitter/focus_tab_grid_sideways_phone.json` |
| sideways phone | looks | tile look Crowned Marshal | tile look Gravewarden | part `well.art.locked` | 4 | 71 by 68 | 8.5, 8.5, 8.5 | 9, 8, 9 | pt | 1 | `research/round7/lead/farm/r4/layouts/t150/outfitter/focus_tab_grid_sideways_phone.json` |
| sideways phone | looks | tile look Frostpeak Pass | tile look Winged Lancer | part `well.art.locked` | 4 | 67.5 by 64.5 | 9.5, 8.5, 8.5 | 9, 8, 8 | pt | 1 | `research/round7/lead/farm/r4/layouts/t125/outfitter/focus_tab_grid_sideways_phone.json` |
| sideways phone | looks | tile look Frostpeak Pass | tile look Winged Lancer | part `well.art.locked` | 4 | 68 by 65 | 8.5, 8.5, 8.5 | 9, 8, 9 | pt | 1 | `research/round7/lead/farm/r4/layouts/t100/outfitter/focus_tab_grid_sideways_phone.json` |
| sideways phone | looks | tile look Frostpeak Pass | tile look Winged Lancer | part `well.art.locked` | 4 | 71 by 68 | 8.5, 8.5, 8.5 | 9, 8, 9 | pt | 1 | `research/round7/lead/farm/r4/layouts/t150/outfitter/focus_tab_grid_sideways_phone.json` |

3 more distinct rows of this module stand in the table file.

### `pause` (pause)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 12 | `research/round7/lead/farm/r4/layouts/t100/pause/pause_build_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 12 | `research/round7/lead/farm/r4/layouts/t100/pause/pause_build_computer.json` |

### `post_revive` (results)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/post_revive/post_revive_safety_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 3 | `research/round7/lead/farm/r4/layouts/t100/post_revive/post_revive_safety_computer.json` |

### `restart_confirm` (pause)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 6 | `research/round7/lead/farm/r4/layouts/t100/restart_confirm/restart_confirm_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 6 | `research/round7/lead/farm/r4/layouts/t100/restart_confirm/restart_confirm_computer.json` |

### `revive_prompt` (results)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/revive_prompt/revive_prompt_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 3 | `research/round7/lead/farm/r4/layouts/t100/revive_prompt/revive_prompt_computer.json` |

### `settings` (settings)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 6 | `research/round7/lead/farm/r4/layouts/t100/settings/packs_from_pause_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 6 | `research/round7/lead/farm/r4/layouts/t100/settings/packs_from_pause_computer.json` |

### `stable` (stable)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| sideways phone | mounts and mutation preview | tile tile War Bear | tile tile Gryphon | part `well.art.locked` | 4 | 55 by 52.5 | 9, 8.5, 8.5 | 9, 9, 8 | pt | 18 | `research/round7/lead/farm/r4/layouts/t100/stable/earned_mount_sideways_phone.json` |
| sideways phone | mounts and mutation preview | tile tile Giant Boar | tile tile Sabre Cat | part `well.art.locked` | 4 | 55 by 52.5 | 8.5, 8.5, 9 | 9, 8, 9 | pt | 12 | `research/round7/lead/farm/r4/layouts/t100/stable/focus_tile_row_b_sideways_phone.json` |
| sideways phone | mounts and mutation preview | tile tile War Bear | tile tile Gryphon | part `well.art.locked` | 4 | 55 by 52.5 | 8.5, 8.5, 8.5 | 9, 8, 9 | pt | 9 | `research/round7/lead/farm/r4/layouts/t150/stable/earned_mount_sideways_phone.json` |
| iPad | under the stall | tile tile War Bear | tile tile Gryphon | part `well.art.locked` | 4 | 84 by 80.5 | 9, 8.5, 8.5 | 9, 9, 8 | pt | 9 | `research/round7/lead/farm/r4/layouts/t150/stable/earned_mount_ipad.json` |
| sideways phone | mounts and mutation preview | tile tile Giant Boar | tile tile Sabre Cat | part `well.art.locked` | 4 | 55 by 52.5 | 8.5, 8.5, 8.5 | 8, 9, 8 | pt | 6 | `research/round7/lead/farm/r4/layouts/t150/stable/focus_tile_row_b_sideways_phone.json` |
| iPad | under the stall | tile tile Giant Boar | tile tile Sabre Cat | part `well.art.locked` | 4 | 84 by 80.5 | 8.5, 8.5, 9 | 9, 8, 9 | pt | 6 | `research/round7/lead/farm/r4/layouts/t150/stable/focus_tile_row_b_ipad.json` |
| computer | under the stall | tile tile Giant Boar | tile tile Gryphon | part `well.art.locked` | 8 | 100.5 by 96 | 12, 11.5, 11.5, 12, 12, 11.5, 11.5 | 12, 11, 11, 12, 12, 11, 11 | px | 5 | `research/round7/lead/farm/r4/layouts/t125/stable/focus_tile_row_b_computer.json` |
| sideways phone | mounts and mutation preview | tile tile War Wolf | tile tile Sabre Cat | part `well.art.locked` | 3 | 55 by 52.5 | 8.5, 9 | 8, 9 | pt | 4 | `research/round7/lead/farm/r4/layouts/t100/stable/earned_mount_sideways_phone.json` |
| sideways phone | mounts and mutation preview | tile tile War Wolf | tile tile Sabre Cat | part `well.art.locked` | 3 | 55 by 52.5 | 8.5, 8.5 | 9, 8 | pt | 2 | `research/round7/lead/farm/r4/layouts/t150/stable/earned_mount_sideways_phone.json` |
| iPad | under the stall | tile tile War Wolf | tile tile Sabre Cat | part `well.art.locked` | 3 | 84 by 80.5 | 8.5, 9 | 8, 9 | pt | 2 | `research/round7/lead/farm/r4/layouts/t150/stable/earned_mount_ipad.json` |

4 more distinct rows of this module stand in the table file.

### `teach_captions` (lessons)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 30 | `research/round7/lead/farm/r4/layouts/t100/teach_captions/teach_first_boss_alt_computer.json` |
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 21 | `research/round7/lead/farm/r4/layouts/t100/teach_captions/teach_first_boss_alt_ipad.json` |
| sideways phone | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 36 by 36 | 8, 8, 8, 8, 8, 17, 8, 8, 8, 8, 8 | 8, 8, 8, 8, 8, 17, 8, 8, 8, 8, 8 | pt | 1 | `research/round7/lead/farm/r4/layouts/t125/teach_captions/teach_second_hand_sideways_phone.json` |
| iPad | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 50 by 50 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | 4, 4, 4, 4, 4, 13, 4, 4, 4, 4, 4 | pt | 1 | `research/round7/lead/farm/r4/layouts/t100/teach_captions/teach_second_hand_ipad.json` |
| iPad | the page | Greatsword card | Fireball card | part `card.frame.dark` | 3 | 313 by 323.5 | 18.5, 18.5 | 19, 18 | pt | 1 | `research/round7/lead/farm/r4/layouts/t150/teach_captions/teach_first_chest_summary_ipad.json` |
| computer | build strip | build strip slot 1, Greatsword | build strip slot 12, empty | part `slot` | 12 | 72 by 72 | 5.5, 5.5, 5.5, 5.5, 5.5, 17.5, 5.5, 5.5, 5.5, 5.5, 5.5 | 6, 5, 6, 5, 6, 17, 6, 5, 6, 5, 6 | px | 1 | `research/round7/lead/farm/r4/layouts/t100/teach_captions/teach_second_hand_computer.json` |
| computer | lesson run.teach.ride | key cap W | key cap D | part `key.square` | 4 | 43 by 43 | 5.5, 5.5, 5.5 | 6, 5, 6 | px | 1 | `research/round7/lead/farm/r4/layouts/t125/teach_captions/teach_ride_computer.json` |
| computer | lesson run.teach.ride | key cap W | key cap D | part `key.square` | 4 | 51 by 51 | 5.5, 5.5, 5.5 | 6, 5, 6 | px | 1 | `research/round7/lead/farm/r4/layouts/t150/teach_captions/teach_ride_computer.json` |

### `title` (title)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/title/first_ride_starting_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 3 | `research/round7/lead/farm/r4/layouts/t100/title/first_ride_starting_computer.json` |

### `victory` (results)

| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |
|---|---|---|---|---|---|---|---|---|---|---|---|
| iPad | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 603.5 by 409.5 | -0.5, -1.5 | 0, -1 | pt | 15 | `research/round7/lead/farm/r4/layouts/t100/victory/victory_achievement_lines_ipad.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 979.5 by 665 | -0.5, -1.5 | 0, -1 | px | 15 | `research/round7/lead/farm/r4/layouts/t100/victory/victory_achievement_lines_computer.json` |
| sideways phone | the page | stat plate TIME | stat plate LEVEL | part `plate.stat` | 3 | 229 by 34.5 | 4.5, 4.5 | 5, 4 | pt | 6 | `research/round7/lead/farm/r4/layouts/t125/victory/victory_achievement_lines_sideways_phone.json` |
| iPad | the page | stat plate TIME | stat plate LEVEL | part `plate.stat` | 3 | 296 by 56 | 6.5, 6.5 | 6, 7 | pt | 6 | `research/round7/lead/farm/r4/layouts/t100/victory/victory_achievement_lines_ipad.json` |
| computer | the page | UPGRADES | MAIN MENU | part `button.iron` | 3 | 433.5 by 90 | 11, 11.5 | 11, 12 | px | 6 | `research/round7/lead/farm/r4/layouts/t150/victory/victory_achievement_lines_computer.json` |
| sideways phone | the page | stat plate TIME | stat plate LEVEL | part `plate.stat` | 3 | 229 by 39.5 | 4.5, 4.5 | 5, 4 | pt | 4 | `research/round7/lead/farm/r4/layouts/t150/victory/victory_achievement_lines_sideways_phone.json` |
| sideways phone | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 315.5 by 214.5 | -0.5, -1.5 | 0, -1 | pt | 3 | `research/round7/lead/farm/r4/layouts/t100/victory/victory_lord_unlocks_sideways_phone.json` |
| computer | the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field) | field tile -1 0 | field tile 1 0 | a picture | 3 | 783.5 by 532 | -0.5, -1.5 | 0, -1 | px | 3 | `research/round7/lead/farm/r4/layouts/t100/victory/victory_lord_unlocks_computer.json` |
| sideways phone | results list | stat plate TIME | stat plate LEVEL | part `plate.stat` | 3 | 225 by 41.5 | 4.5, 4.5 | 5, 4 | pt | 1 | `research/round7/lead/farm/r4/layouts/t150/victory/victory_lord_unlocks_sideways_phone.json` |
| sideways phone | results list | stat plate TIME | stat plate LEVEL | part `plate.stat` | 3 | 225 by 42 | 4.5, 4.5 | 5, 4 | pt | 1 | `research/round7/lead/farm/r4/layouts/t150/victory/victory_weapon_revealed_sideways_phone.json` |

1 more distinct rows of this module stand in the table file.

