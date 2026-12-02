# Lines of words cut by the foot of a scrolling window (for P2C-193)

Written by the look DIFF collator at 10:36 PM MT, Tue Dec 1, 2026 (clock read). Asked by Project Planner, his mails of 9:31 PM MT and 9:58 PM MT, Dec 1, 2026. Nothing was drawn for this page and the count opens no picture; it is made again by `research/round7/reports/look_diff_collator/slivers.py`, and every line with its numbers is in `research/round7/reports/look_diff_collator/slivers_r2_mended.tsv`.

The rule it serves (PROPOSAL of Project Planner, to be laid in P2C-193): at rest a window's foot shows of a line of words none or at least half of its letters' height. The foot is fixed at the list's first place; a place brought to a row and a drag fall where they fall.

## What the measures do not let me count (UNKNOWN)

- Why a list stands where it stands. A layout states how far its window is scrolled and no reason. A window at its first place (scrolled by 0) is counted. A window scrolled further is listed apart and not counted, whether it is a drag, a place brought to a row or the end of the list: the layout does not say which.
- The letters on the picture. The place of a line is worked out, not read from pixels: the lines share the box of the text evenly; in each line the browser takes the rise and the fall of the face in whole units (pt on the phones and the iPad, px on the computer), rounds the upper half of the lead down and rounds the top of the line to a whole unit of the page before it adds the rise, so the foot of the capitals always stands on a whole unit; the capitals stand on it as high as the font file makes them (the faces, their numbers and the check on pictures are under What was read). The top of a text is taken from the measures file, which gives three places: a line whose top reads within a thousandth of a half unit may be rounded the other way, and then stands one unit off.
- Which words stand on the crossed line of a text of several lines. The table gives the whole text and the number of the line; the tallest letter is taken from the whole text.
- Joined letters and marks set over a letter by the shaper are read one sign at a time from the face; the figures are read as the tool sets them (`lnum`, `tnum`).
- A layout file with no measures file at its size: 10. Named at the end of this page.
- A set written again in `out/` after the last receipt of the round: 53. Named at the end of this page.
- A turned text cut at its foot: 0 (none found; its lines could not be read from its box).

## What was read (MEASURED here unless said)

- Layout files of the round: 3870 under `research/round7/lead/farm/r2/layouts` (`t100`, `t125`, `t150`); by module, moment, shape and the Text size the file states: 3834 (a file that states the same size in two folders is counted once). With a measures file at that size: 3824.
- The measures files read: 3763 of the round; 53 written again; 8 held. `of the round`: beside its picture in `out/`, with the round's mark in `farm_pic`; `held`: the round's `held` folder; `kept aside`: the round's `extra_` folders; `written again`: marked, but the file or its picture is later than the round's last receipt (8:44 PM MT, Dec 1) by more than a minute, so it is a later draw of the writer and is not counted.
- Counted: 3,771 layouts. Guard: every text of the measures file names the same element as the layout file, and every scroll bar the measures file states (1,769 in the sets read) is a window of the layout file with the same height, content height and scrolled place.
- Layouts with a window that scrolls down (it cuts at its foot and its content is higher than itself, the tool's own test for a scroll bar): 1618, with 1802 such windows. Texts read: 84,966.
- A line is counted where the foot of such a window falls inside its box. The foot is the place where the tool cut the text (`vis` against `box` in the measures file), matched to the foot of a window in the layout file within 0.05.
- Where the capitals stand (MEASURED here in the font files the measures files name): `NotoSans-var.ttf`: rise 1.069, fall 0.293, capital height 0.714 of the type size; before the browser's whole px that sets the capitals' top 0.3260 of the size over the line's middle and their foot 0.3880 under it; at 28 with a line of 33.6 that begins on a whole unit of the page the browser sets the top 0.3497 over and the foot 0.3643 under; `Vollkorn-wght.ttf`: rise 0.952, fall 0.441, capital height 0.676 of the type size; before the browser's whole px that sets the capitals' top 0.4205 of the size over the line's middle and their foot 0.2555 under it; at 28 with a line of 33.6 that begins on a whole unit of the page the browser sets the top 0.4189 over and the foot 0.2571 under. STATED by Project Planner from the writers' readings of pictures: top 0.41 of the size over the middle and foot 0.27 under (Settings, `T` at 28 pt); top 0.179 of the size under the line's top (Packs, Saves), which is 0.6 less the first number of `Vollkorn-wght.ttf` where the line is 1.2 of the size.
- The placing (MEASURED by Project Planner in the tool's own browser, his mail of 10:31 PM MT, Dec 1, 2026; scripts and readings in `research/round7/lead/capplace/`): the foot of the capitals of line i stands at round(T + i * LH + floor((LH - A - D) / 2)) + A down from the page's top, in the layout's unit. T: the top of the text's block of lines on the page; LH: the height of a line; A and D: the face's rise and fall times the type size, each rounded to a whole unit; round is half up. Here T is the top of the text's `box` in the measures file and LH its height by its lines, both set back on the browser's 64th of a unit.
- That placing against the pictures (MEASURED by `research/round7/reports/look_diff_collator/slivers_placing_check.py` at 10:35 PM MT, Tue Dec 1, 2026, on the pictures of `out/` as they stood then; it finds the foot of uncut one-line texts on a plain ground, a rough reading): sets looked at: 500 of 3915 under `out/` (drawn by lot, seed 3); texts compared: 1164; faces: `NotoSans-var.ttf`, `Vollkorn-wght.ttf`; type sizes: 82; exact rise and fall about the middle of the line: within half a unit of the foot on the picture 684 of 1164, within one device px 765 of 1164; middle value of picture less placing -0.29 units; whole px rise and fall, upper half lead rounded down: within half a unit of the foot on the picture 1149 of 1164, within one device px 1036 of 1164; middle value of picture less placing +0.00 units; the same with the top of the line rounded to a whole unit of the page: within half a unit of the foot on the picture 1154 of 1164, within one device px 1148 of 1164; middle value of picture less placing +0.00 units; `computer` (1 device px to the unit), 419 texts: within 1 device px, exact 383, whole px 414, with the page round 414; `ipad` (2 device px to the unit), 321 texts: within 1 device px, exact 181, whole px 318, with the page round 318; `sideways_phone` (3 device px to the unit), 166 texts: within 1 device px, exact 70, whole px 127, with the page round 164; `upright_phone` (3 device px to the unit), 258 texts: within 1 device px, exact 131, whole px 177, with the page round 252; the placings stand apart, down the page, less the exact one (under 0: higher): whole px -1.23 to +0.38 units, with the page round -1.32 to +0.84; off the page placing by more than one device px: 16 of 1164, by structure: 6 [layered letters (`.fx`, treatment `gold`); the layout file is not read]; 5 [layered letters (`.fx`, treatment `cut_in`)]; 2 [a box over it is turned; layered letters (`.fx`, treatment `gold`)]; 2 [layered letters (`.fx`, treatment `cut_in`); the layout file is not read]; 1 [a box over it is turned]. Each is named in `research/round7/reports/look_diff_collator/slivers_placing_check_off.tsv`. The count takes the placing with the page round. No number of the count is read from a picture.
- The share is the part of the capital height over the foot. None: the foot stands at or over the top of the tallest sign of the text, read from that sign's outline in the face at the text's weight. A line that shows tops of tall letters and no capital height is a sliver with 0 shown, and says how much of the tops shows.
- A line with no letter and no figure (a dash alone) is tested on its own ink: the share is of the height of its outline.
- Units as the tool names them: pt on the two phones and the iPad, px on the computer.
- Texts of several lines cut between two of their lines (no line crossed): 9.

## Totals

- Lines crossed by the foot of a scrolling window: 720; at the first place of their list 584, at a place scrolled further 136.
- At the first place, under half of the capital height shows and more than none (slivers): 117.
- At the first place, half or more shows (stand): 334.
- At the first place, none shows, not a letter's top (stand): 133. Counted here, not listed line by line.
- At a place scrolled further (listed apart, not counted): 136; they would read 37 slivers, 98 that stand, 1 with none.
- Lines tested on their own ink (no letter and no figure): 14.
- Windows whose `note` begins `FOOT ROSE` (the library's mark of a foot that rose): 0.
- Of the 720 lines, 77 lie under a dim layer (a list under a prompt) and 0 are covered, in the tool's words; each says so in its line.

| writer | slivers at the first place | at 100% | at 125% | at 150% | stand | none shows | apart: slivers | apart: stand | apart: none | windows with `FOOT ROSE` |
|---|---|---|---|---|---|---|---|---|---|---|
| hud | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| level_up | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| chest | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| evolve | 0 | 0 | 0 | 0 | 6 | 1 | 0 | 0 | 0 | 0 |
| boss | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lessons | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pause | 6 | 0 | 6 | 0 | 44 | 11 | 1 | 2 | 0 | 0 |
| results | 34 | 6 | 14 | 14 | 75 | 8 | 0 | 3 | 0 | 0 |
| title | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| world_map | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| land_view | 1 | 0 | 1 | 0 | 3 | 37 | 0 | 0 | 0 | 0 |
| loadout | 11 | 0 | 5 | 6 | 28 | 1 | 7 | 13 | 0 | 0 |
| stable | 0 | 0 | 0 | 0 | 7 | 0 | 2 | 4 | 0 | 0 |
| upgrades | 0 | 0 | 0 | 0 | 43 | 1 | 0 | 24 | 0 | 0 |
| store | 4 | 0 | 3 | 1 | 12 | 3 | 9 | 42 | 0 | 0 |
| codex | 10 | 4 | 6 | 0 | 35 | 69 | 0 | 3 | 0 | 0 |
| settings | 8 | 3 | 2 | 3 | 28 | 0 | 13 | 6 | 0 | 0 |
| saves | 4 | 0 | 2 | 2 | 35 | 1 | 5 | 0 | 1 | 0 |
| ending | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| packs | 39 | 7 | 26 | 6 | 15 | 1 | 0 | 0 | 0 | 0 |
| library | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| all | 117 | 20 | 65 | 32 | 334 | 133 | 37 | 98 | 1 | 0 |

## At the first place, under half: slivers

### pause (6)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| end_run_confirm | `end_run_confirm` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 2.2 of 15.2 pt | 15% (under the dim layer) |
| leave_prompt | `leave_prompt` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 2.2 of 15.2 pt | 15% (under the dim layer) |
| leave_prompt | `leave_save_failed` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 2.2 of 15.2 pt | 15% (under the dim layer) |
| pause | `pause_build` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 2.2 of 15.2 pt | 15% |
| pause | `pause_key_caps` | computer | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 5.0 of 22.0 px | 23% |
| restart_confirm | `restart_confirm` | iPad | 125% | build list | `Evolves Knight's Lance` | 1 of 1 | 2.2 of 15.2 pt | 15% (under the dim layer) |

### results (34)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| defeat | `defeat_later` | upright phone | 125% | results list | `+461` | 1 of 1 | 7.9 of 18.9 pt | 42% |
| defeat | `defeat_lord_ring` | sideways phone | 100% | results list | `72 DPS` | 1 of 1 | 3.1 of 8.1 pt | 38% |
| defeat | `defeat_lord_ring` | computer | 125% | damage rows list | `33,048` | 1 of 1 | 11.1 of 28.1 px | 39% |
| defeat | `defeat_lord_ring` | computer | 125% | damage rows list | `Iron Bulwark` | 1 of 1 | 14.5 of 33.5 px | 43% |
| defeat | `defeat_lord_ring` | computer | 125% | damage rows list | `45 DPS` | 1 of 1 | 7.0 of 22.0 px | 32% |
| defeat | `defeat_standard` | sideways phone | 125% | results list | `9,004` | 1 of 1 | 2.5 of 13.5 pt | 19% |
| defeat | `defeat_standard` | sideways phone | 125% | results list | `24 DPS` | 1 of 1 | 1.1 of 10.1 pt | 11% |
| defeat | `defeat_weapon_revealed` | sideways phone | 125% | results list | `9,004` | 1 of 1 | 2.5 of 13.5 pt | 19% |
| defeat | `defeat_weapon_revealed` | sideways phone | 125% | results list | `24 DPS` | 1 of 1 | 1.1 of 10.1 pt | 11% |
| defeat | `defeat_weapon_revealed` | iPad | 150% | damage rows list | `8,404` | 1 of 1 | 9.6 of 21.6 pt | 45% |
| defeat | `defeat_weapon_revealed` | iPad | 150% | damage rows list | `22 DPS` | 1 of 1 | 7.2 of 16.2 pt | 45% |
| defeat | `defeat_weapon_revealed` | computer | 125% | damage rows list | `2,609` | 1 of 1 | 7.1 of 28.1 px | 25% |
| defeat | `defeat_weapon_revealed` | computer | 125% | damage rows list | `Censer` | 1 of 1 | 10.5 of 33.5 px | 31% |
| defeat | `defeat_weapon_revealed` | computer | 125% | damage rows list | `8 DPS` | 1 of 1 | 3.0 of 22.0 px | 14% |
| defeat | `defeat_weapon_revealed` | computer | 150% | damage rows list | `3,306` | 1 of 1 | 14.1 of 33.1 px | 43% |
| defeat | `defeat_weapon_revealed` | computer | 150% | damage rows list | `Iron Bulwark` | 1 of 1 | 17.5 of 38.5 px | 45% |
| defeat | `defeat_weapon_revealed` | computer | 150% | damage rows list | `19 DPS` | 1 of 1 | 9.4 of 26.4 px | 36% |
| victory | `victory_achievement_lines` | computer | 150% | damage rows list | `4,066` | 1 of 1 | 9.1 of 33.1 px | 28% |
| victory | `victory_achievement_lines` | computer | 150% | damage rows list | `Censer` | 1 of 1 | 12.5 of 38.5 px | 33% |
| victory | `victory_achievement_lines` | computer | 150% | damage rows list | `14 DPS` | 1 of 1 | 4.4 of 26.4 px | 17% |
| victory | `victory_first_clear` | upright phone | 100% | damage rows list | `13,277` | 1 of 1 | 2.8 of 10.8 pt | 26% |
| victory | `victory_first_clear` | upright phone | 100% | damage rows list | `Blight Curse` | 1 of 1 | 2.8 of 10.8 pt | 26% |
| victory | `victory_first_clear` | upright phone | 100% | damage rows list | `31 DPS` | 1 of 1 | 1.1 of 8.1 pt | 14% |
| victory | `victory_lord_unlocks` | sideways phone | 100% | results list | `90 DPS` | 1 of 1 | 3.1 of 8.1 pt | 38% |
| victory | `victory_lord_unlocks` | computer | 125% | damage rows list | `35,001` | 1 of 1 | 9.1 of 28.1 px | 32% |
| victory | `victory_lord_unlocks` | computer | 125% | damage rows list | `Spiked Flail` | 1 of 1 | 12.5 of 33.5 px | 37% |
| victory | `victory_lord_unlocks` | computer | 125% | damage rows list | `43 DPS` | 1 of 1 | 5.0 of 22.0 px | 23% |
| victory | `victory_lord_unlocks` | computer | 150% | damage rows list | `50,796` | 1 of 1 | 15.1 of 33.1 px | 46% |
| victory | `victory_lord_unlocks` | computer | 150% | damage rows list | `Thunder Bell` | 1 of 1 | 18.5 of 38.5 px | 48% |
| victory | `victory_lord_unlocks` | computer | 150% | damage rows list | `51 DPS` | 1 of 1 | 10.4 of 26.4 px | 39% |
| victory | `victory_unopened_chests` | sideways phone | 150% | results list | `18,059` | 1 of 1 | 3.2 of 16.2 pt | 20% |
| victory | `victory_unopened_chests` | sideways phone | 150% | results list | `Fireball` | 1 of 1 | 3.2 of 16.2 pt | 20% |
| victory | `victory_unopened_chests` | sideways phone | 150% | results list | `31 DPS` | 1 of 1 | 0.2 of 12.2 pt | 1% |
| victory | `victory_weapon_revealed` | sideways phone | 100% | results list | `31 DPS` | 1 of 1 | 3.1 of 8.1 pt | 38% |

### land_view (1)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| land_view | `lord_level_no_bar` | sideways phone | 125% | level panel rows | `15:00` | 1 of 1 | 0.0 of 14.9 pt | 0%; tops show 0.1 |

### loadout (11)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| outfitter | `focus_tab_grid` | computer | 125% | looks | `ACHIEVEMENT` | 1 of 1 | 4.0 of 22.0 px | 18% |
| outfitter | `focus_tab_grid` | computer | 150% | looks | `Lion Knight` | 1 of 1 | 7.4 of 26.4 px | 28% |
| outfitter | `focus_tab_grid` | computer | 150% | looks | `Raven Knight` | 1 of 1 | 7.4 of 26.4 px | 28% |
| outfitter | `owned_equip` | computer | 125% | looks | `ACHIEVEMENT` | 1 of 1 | 4.0 of 22.0 px | 18% |
| outfitter | `owned_equip` | computer | 150% | looks | `Lion Knight` | 1 of 1 | 7.4 of 26.4 px | 28% |
| outfitter | `owned_equip` | computer | 150% | looks | `Raven Knight` | 1 of 1 | 7.4 of 26.4 px | 28% |
| outfitter | `tab_banners` | iPad | 125% | looks | `Gold Key` | 1 of 1 | 2.2 of 15.2 pt | 15% |
| outfitter | `tab_banners` | iPad | 125% | looks | `Smith's Anvil` | 1 of 1 | 2.2 of 15.2 pt | 15% |
| outfitter | `tab_banners` | computer | 125% | looks | `Coiled Serpent` | 2 of 2 | 2.0 of 22.0 px | 9% |
| outfitter | `tab_banners` | computer | 150% | looks | `Broad Oak` | 1 of 1 | 7.4 of 26.4 px | 28% |
| outfitter | `tab_banners` | computer | 150% | looks | `White Horseshoe` | 1 of 1 | 7.4 of 26.4 px | 28% |

### store (4)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| store | `item_lord_locked` | iPad | 150% | stock | `Frostpeak Pass` | 1 of 1 | 5.6 of 21.6 pt | 26% |
| store | `tab_banners` | sideways phone | 125% | stock | `200` | 1 of 1 | 3.9 of 14.9 pt | 26% |
| store | `tab_card_frames` | sideways phone | 125% | stock | `400` | 1 of 1 | 3.9 of 14.9 pt | 26% |
| store | `tab_horse_cloth` | sideways phone | 125% | stock | `300` | 1 of 1 | 3.9 of 14.9 pt | 26% |

### codex (10)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| codex_achievements | `list_save_a` | computer | 100% | tasks | `– of 176` | 1 of 1 | 1.0 of 23.0 px | 4% |
| codex_achievements | `list_save_a` | computer | 125% | tasks | `– of 250,000` | 1 of 1 | 1.1 of 28.1 px | 4% |
| codex_achievements | `list_save_a` | computer | 125% | tasks | `Reward:` | 1 of 1 | 0.0 of 22.0 px | 0%; tops show 0.3 |
| codex_achievements | `list_save_b` | computer | 100% | tasks | `– of 176` | 1 of 1 | 1.0 of 23.0 px | 4% |
| codex_achievements | `list_save_b` | computer | 125% | tasks | `– of 250,000` | 1 of 1 | 1.1 of 28.1 px | 4% |
| codex_achievements | `list_save_b` | computer | 125% | tasks | `Reward:` | 1 of 1 | 0.0 of 22.0 px | 0%; tops show 0.3 |
| codex_achievements | `one_done` | computer | 100% | tasks | `– of 176` | 1 of 1 | 1.0 of 23.0 px | 4% |
| codex_achievements | `one_done` | computer | 125% | tasks | `– of 250,000` | 1 of 1 | 1.1 of 28.1 px | 4% |
| codex_achievements | `one_done` | computer | 125% | tasks | `Reward:` | 1 of 1 | 0.0 of 22.0 px | 0%; tops show 0.3 |
| codex_armoury | `later_reveal` | computer | 100% | detail | `Fusions` | 1 of 1 | 6.6 of 21.6 px | 31% |

### settings (8)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| settings | `group_controls_touch` | upright phone | 100% | controls rows | `Right-stick facing` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| settings | `group_display` | upright phone | 100% | display rows | `Reduce motion` | 2 of 2 | 3.5 of 13.5 pt | 26% |
| settings | `packs_restore_answer` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 3.9 of 30.4 px | 13% |
| settings | `packs_restore_running` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 3.9 of 30.4 px | 13% |
| settings | `packs_save` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 3.9 of 30.4 px | 13% |
| settings | `save_no_run` | sideways phone | 125% | save rows | `CREDITS` | 1 of 1 | 3.9 of 15.9 pt | 24% |
| settings | `save_no_run` | sideways phone | 125% | save rows | `DELETE SAVE` | 1 of 1 | 3.9 of 15.9 pt | 24% |
| settings | `slider_forced_zero` | upright phone | 100% | display rows | `Reduce motion` | 2 of 2 | 3.5 of 13.5 pt | 26% |

### saves (4)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| save_notices | `cannot_save_banner` | computer | 125% | display rows | `Guide arrows` | 1 of 1 | 12.2 of 26.7 px | 46% |
| save_notices | `cannot_save_banner` | computer | 125% | display rows | `On` | 1 of 1 | 12.2 of 26.7 px | 46% |
| save_notices | `cannot_save_banner` | computer | 150% | display rows | `Guide arrows` | 1 of 1 | 7.3 of 31.8 px | 23% |
| save_notices | `cannot_save_banner` | computer | 150% | display rows | `On` | 1 of 1 | 8.3 of 31.8 px | 26% |

### packs (39)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| pack_page | `long_pack` | sideways phone | 125% | contents | `Silver Crescent` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `opened_with_controller` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `opened_with_controller` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s01_price_not_read` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s01_price_not_read` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s02_store_not_reached` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s02_store_not_reached` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s03_purchases_off` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s03_purchases_off` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s04_pressed` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% (under the dim layer) |
| pack_page | `s04_pressed` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% (under the dim layer) |
| pack_page | `s05_bought` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s05_bought` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s06_cancelled` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s06_cancelled` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s07_failed` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s07_failed` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s08_waiting_approval` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s08_waiting_approval` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s10_refunded` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `s10_refunded` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `thing_in_focus` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `thing_in_focus` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `thing_tapped` | sideways phone | 125% | contents | `Midnight Chevrons` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| pack_page | `thing_tapped` | sideways phone | 125% | contents | `Riveted Iron` | 2 of 2 | 5.5 of 13.5 pt | 41% |
| packs | `focus_first_card` | upright phone | 150% | packs | `Sample Pack B` | 1 of 1 | 0.0 of 16.2 pt | 0%; tops show 0.7 |
| packs | `focus_first_card` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `prices_not_read` | upright phone | 150% | packs | `Sample only. Not a real pack.` | 1 of 1 | 0.7 of 14.2 pt | 5% |
| packs | `prices_not_read` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `restore_failed` | upright phone | 150% | packs | `Sample only. Not a real pack.` | 1 of 1 | 0.7 of 14.2 pt | 5% |
| packs | `restore_failed` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `restore_none` | upright phone | 150% | packs | `Sample only. Not a real pack.` | 1 of 1 | 0.7 of 14.2 pt | 5% |
| packs | `restore_none` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `restore_restored` | upright phone | 150% | packs | `Sample only. Not a real pack.` | 1 of 1 | 0.7 of 14.2 pt | 5% |
| packs | `restore_restored` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `store_not_reached` | sideways phone | 100% | packs | `Sample only. Not a real pack.` | 1 of 1 | 1.5 of 9.5 pt | 15% |
| packs | `store_not_reached` | sideways phone | 125% | packs | `Sample only. Not a real pack.` | 1 of 1 | 0.0 of 11.8 pt | 0%; tops show 0.5 |
| packs | `three_packs` | upright phone | 150% | packs | `Sample only. Not a real pack.` | 1 of 1 | 0.7 of 14.2 pt | 5% |
| packs | `three_packs` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |


## At the first place, half or more: stand

### chest (2)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| chest | `chest_focus_collect` | upright phone | 125% | the cards | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| chest | `chest_summary_no_redraw` | upright phone | 125% | the cards | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |

### evolve (6)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| evolution | `evolution_frame_loop` | sideways phone | 150% | resting card words | `Uses Knight's Lance at rank 5. Gilded Spurs stays.` | 1 of 2 | 14.2 of 14.2 pt | 100% |
| evolution | `evolution_m4` | sideways phone | 150% | resting card words | `Uses Knight's Lance at rank 5. Gilded Spurs stays.` | 1 of 2 | 14.2 of 14.2 pt | 100% |
| evolve_fuse_choice | `choice_many_scrolling` | upright phone | 150% | ready changes | `Evolution` | 1 of 1 | 11.7 of 12.2 pt | 96% |
| evolve_fuse_choice | `choice_many_scrolling` | sideways phone | 100% | ready changes | `Shielded while you gallop. Each lance hit sends a shockwave.` | 1 of 1 | 9.8 of 10.8 pt | 91% |
| fusion | `fusion_m4` | sideways phone | 100% | resting card words | `One weapon slot freed` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| fusion | `fusion_m4` | sideways phone | 125% | resting card words | `One weapon slot freed` | 1 of 1 | 8.1 of 10.1 pt | 80% |

### pause (44)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| controller_lost | `ctrl_lost_over_overlay` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| controller_lost | `ctrl_lost_over_overlay` | iPad | 150% | build list | `Damage dealt` | 1 of 2 | 11.2 of 16.2 pt | 69% (under the dim layer) |
| controller_lost | `ctrl_lost_over_overlay` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 13.4 of 26.4 px | 51% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 6.8 of 11.8 pt | 58% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 13.4 of 26.4 px | 51% (under the dim layer) |
| leave_prompt | `leave_prompt` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% (under the dim layer) |
| leave_prompt | `leave_prompt` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| leave_prompt | `leave_prompt` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 6.8 of 11.8 pt | 58% (under the dim layer) |
| leave_prompt | `leave_prompt` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| leave_prompt | `leave_prompt` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 13.4 of 26.4 px | 51% (under the dim layer) |
| leave_prompt | `leave_save_failed` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% (under the dim layer) |
| leave_prompt | `leave_save_failed` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| leave_prompt | `leave_save_failed` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 6.8 of 11.8 pt | 58% (under the dim layer) |
| leave_prompt | `leave_save_failed` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| leave_prompt | `leave_save_failed` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 13.4 of 26.4 px | 51% (under the dim layer) |
| pause | `pause_build` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% |
| pause | `pause_build` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| pause | `pause_build` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 6.8 of 11.8 pt | 58% |
| pause | `pause_build` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| pause | `pause_build` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 13.4 of 26.4 px | 51% |
| pause | `pause_focus_tab` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| pause | `pause_focus_tab` | iPad | 150% | build list | `Damage dealt` | 1 of 2 | 11.2 of 16.2 pt | 69% |
| pause | `pause_focus_tab` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 13.4 of 26.4 px | 51% |
| pause | `pause_key_caps` | upright phone | 125% | build list | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pause | `pause_key_caps` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| pause | `pause_stats` | upright phone | 125% | stats list | `Pickup range` | 1 of 1 | 9.5 of 13.5 pt | 70% |
| pause | `pause_stats` | upright phone | 125% | stats list | `1.50 L` | 1 of 1 | 9.5 of 13.5 pt | 70% |
| pause | `pause_stats` | upright phone | 150% | stats list | `Attack rate` | 1 of 1 | 13.2 of 16.2 pt | 82% |
| pause | `pause_stats` | upright phone | 150% | stats list | `1.00×` | 1 of 1 | 13.2 of 16.2 pt | 82% |
| pause | `pause_stats` | sideways phone | 125% | stats list | `Critical chance` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pause | `pause_stats` | sideways phone | 125% | stats list | `5%` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pause | `pause_stats` | sideways phone | 150% | stats list | `Area multiplier` | 2 of 2 | 11.2 of 16.2 pt | 69% |
| pause | `pause_stats` | iPad | 125% | stats list | `Banishes left` | 1 of 1 | 16.9 of 16.9 pt | 100% |
| pause | `pause_stats` | iPad | 125% | stats list | `1` | 1 of 1 | 18.3 of 18.3 pt | 100% |
| pause | `pause_stats` | computer | 125% | stats list | `Rerolls left` | 1 of 1 | 22.4 of 25.4 px | 88% |
| pause | `pause_stats` | computer | 125% | stats list | `1` | 1 of 1 | 24.1 of 28.1 px | 86% |
| restart_confirm | `restart_confirm` | upright phone | 100% | build list | `Evolves Greatsword or Spiked Flail` | 1 of 2 | 9.5 of 9.5 pt | 100% (under the dim layer) |
| restart_confirm | `restart_confirm` | sideways phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% (under the dim layer) |
| restart_confirm | `restart_confirm` | sideways phone | 125% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 6.8 of 11.8 pt | 58% (under the dim layer) |
| restart_confirm | `restart_confirm` | iPad | 150% | build list | `Damage dealt` | 2 of 2 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| restart_confirm | `restart_confirm` | computer | 150% | build list | `Evolves with Gilded Spurs` | 1 of 2 | 13.4 of 26.4 px | 51% (under the dim layer) |

### results (75)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| defeat | `defeat_boss_ring` | sideways phone | 150% | results list | `–` | 1 of 1 | 1.8 of 1.8 pt of its own ink | 100% |
| defeat | `defeat_boss_ring` | sideways phone | 150% | results list | `–` | 1 of 1 | 1.8 of 1.8 pt of its own ink | 100% |
| defeat | `defeat_boss_ring` | computer | 150% | damage rows list | `–` | 1 of 1 | 4.3 of 4.3 px of its own ink | 100% |
| defeat | `defeat_boss_ring` | computer | 150% | damage rows list | `–` | 1 of 1 | 3.7 of 3.7 px of its own ink | 100% |
| defeat | `defeat_focus_retry` | sideways phone | 100% | damage rows list | `3,306` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| defeat | `defeat_focus_retry` | sideways phone | 100% | damage rows list | `Iron Bulwark` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| defeat | `defeat_focus_retry` | sideways phone | 100% | damage rows list | `19 DPS` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| defeat | `defeat_focus_retry` | iPad | 150% | damage rows list | `4,483` | 1 of 1 | 19.6 of 21.6 pt | 91% |
| defeat | `defeat_focus_retry` | iPad | 150% | damage rows list | `17 DPS` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| defeat | `defeat_later` | upright phone | 100% | results list | `9,004` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_later` | upright phone | 100% | results list | `Knight's Lance` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_later` | upright phone | 100% | results list | `24 DPS` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| defeat | `defeat_later` | sideways phone | 100% | damage rows list | `3,306` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| defeat | `defeat_later` | sideways phone | 100% | damage rows list | `Iron Bulwark` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| defeat | `defeat_later` | sideways phone | 100% | damage rows list | `19 DPS` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| defeat | `defeat_later` | iPad | 150% | damage rows list | `4,483` | 1 of 1 | 19.6 of 21.6 pt | 91% |
| defeat | `defeat_later` | iPad | 150% | damage rows list | `17 DPS` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 100% | results list | `65,693` | 1 of 1 | 5.8 of 10.8 pt | 54% |
| defeat | `defeat_lord_ring` | sideways phone | 100% | results list | `Frost Horn` | 1 of 1 | 5.8 of 10.8 pt | 54% |
| defeat | `defeat_lord_ring` | sideways phone | 125% | results list | `71,354` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 125% | results list | `Spiked Flail` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 125% | results list | `76 DPS` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 150% | results list | `Greatsword` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| defeat | `defeat_lord_ring` | iPad | 150% | damage rows list | `65,693` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| defeat | `defeat_lord_ring` | iPad | 150% | damage rows list | `72 DPS` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| defeat | `defeat_lord_ring` | computer | 150% | damage rows list | `33,175` | 1 of 1 | 25.1 of 33.1 px | 76% |
| defeat | `defeat_lord_ring` | computer | 150% | damage rows list | `Longbow` | 1 of 1 | 28.5 of 38.5 px | 74% |
| defeat | `defeat_lord_ring` | computer | 150% | damage rows list | `43 DPS` | 1 of 1 | 20.4 of 26.4 px | 77% |
| defeat | `defeat_standard` | sideways phone | 125% | results list | `Knight's Lance` | 1 of 2 | 13.5 of 13.5 pt | 100% |
| defeat | `defeat_standard` | computer | 150% | damage rows list | `2,609` | 1 of 1 | 33.1 of 33.1 px | 100% |
| defeat | `defeat_standard` | computer | 150% | damage rows list | `Censer` | 1 of 1 | 38.5 of 38.5 px | 100% |
| defeat | `defeat_weapon_revealed` | sideways phone | 100% | results list | `9,004` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_weapon_revealed` | sideways phone | 100% | results list | `Knight's Lance` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_weapon_revealed` | sideways phone | 125% | results list | `Knight's Lance` | 1 of 2 | 13.5 of 13.5 pt | 100% |
| defeat | `defeat_weapon_revealed` | sideways phone | 150% | results list | `Greatsword` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| defeat | `defeat_weapon_revealed` | iPad | 125% | damage rows list | `Iron Bulwark` | 2 of 2 | 13.3 of 18.3 pt | 73% |
| victory | `victory_first_clear` | upright phone | 150% | results list | `+1,250` | 1 of 1 | 18.9 of 18.9 pt | 100% |
| victory | `victory_first_clear` | sideways phone | 100% | damage rows list | `11,007` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_first_clear` | sideways phone | 100% | damage rows list | `Frost Horn` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_first_clear` | sideways phone | 100% | damage rows list | `20 DPS` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| victory | `victory_first_clear` | sideways phone | 125% | damage rows list | `13,277` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_first_clear` | sideways phone | 125% | damage rows list | `Blight Curse` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_focus_next_level` | sideways phone | 100% | damage rows list | `11,007` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_focus_next_level` | sideways phone | 100% | damage rows list | `Frost Horn` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_focus_next_level` | sideways phone | 100% | damage rows list | `20 DPS` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| victory | `victory_focus_next_level` | sideways phone | 125% | damage rows list | `13,277` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_focus_next_level` | sideways phone | 125% | damage rows list | `Blight Curse` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_lord_unlocks` | sideways phone | 100% | results list | `84,510` | 1 of 1 | 5.8 of 10.8 pt | 54% |
| victory | `victory_lord_unlocks` | sideways phone | 100% | results list | `Blight Curse` | 1 of 1 | 5.8 of 10.8 pt | 54% |
| victory | `victory_unopened_chests` | upright phone | 100% | damage rows list | `18,059` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_unopened_chests` | upright phone | 100% | damage rows list | `Fireball` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_unopened_chests` | upright phone | 100% | damage rows list | `31 DPS` | 1 of 1 | 5.1 of 8.1 pt | 63% |
| victory | `victory_unopened_chests` | upright phone | 125% | results list | `+1,310` | 1 of 1 | 18.9 of 18.9 pt | 100% |
| victory | `victory_unopened_chests` | sideways phone | 100% | damage rows list | `11,007` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_unopened_chests` | sideways phone | 100% | damage rows list | `Frost Horn` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_unopened_chests` | sideways phone | 100% | damage rows list | `20 DPS` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| victory | `victory_unopened_chests` | sideways phone | 125% | damage rows list | `13,277` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_unopened_chests` | sideways phone | 125% | damage rows list | `Blight Curse` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_weapon_revealed` | upright phone | 100% | results list | `38,077` | 1 of 1 | 9.8 of 10.8 pt | 91% |
| victory | `victory_weapon_revealed` | upright phone | 100% | results list | `Longbow` | 1 of 1 | 9.8 of 10.8 pt | 91% |
| victory | `victory_weapon_revealed` | upright phone | 100% | results list | `65 DPS` | 1 of 1 | 7.1 of 8.1 pt | 88% |
| victory | `victory_weapon_revealed` | sideways phone | 100% | results list | `18,059` | 1 of 1 | 5.8 of 10.8 pt | 54% |
| victory | `victory_weapon_revealed` | sideways phone | 100% | results list | `Fireball` | 1 of 1 | 5.8 of 10.8 pt | 54% |
| victory | `victory_weapon_revealed` | sideways phone | 125% | results list | `22,095` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_weapon_revealed` | sideways phone | 125% | results list | `Greatsword` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_weapon_revealed` | sideways phone | 125% | results list | `37 DPS` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| victory | `victory_weapon_revealed` | iPad | 150% | damage rows list | `4,066` | 1 of 1 | 14.6 of 21.6 pt | 68% |
| victory | `victory_weapon_revealed` | iPad | 150% | damage rows list | `Censer` | 1 of 1 | 14.6 of 21.6 pt | 68% |
| victory | `victory_weapon_revealed` | iPad | 150% | damage rows list | `14 DPS` | 1 of 1 | 12.2 of 16.2 pt | 75% |
| victory | `victory_weapon_revealed` | computer | 125% | damage rows list | `4,066` | 1 of 1 | 28.1 of 28.1 px | 100% |
| victory | `victory_weapon_revealed` | computer | 125% | damage rows list | `Censer` | 1 of 1 | 33.5 of 33.5 px | 100% |
| victory | `victory_weapon_revealed` | computer | 125% | damage rows list | `14 DPS` | 1 of 1 | 22.0 of 22.0 px | 100% |
| victory | `victory_weapon_revealed` | computer | 150% | damage rows list | `11,007` | 1 of 1 | 33.1 of 33.1 px | 100% |
| victory | `victory_weapon_revealed` | computer | 150% | damage rows list | `Frost Horn` | 1 of 1 | 38.5 of 38.5 px | 100% |
| victory | `victory_weapon_revealed` | computer | 150% | damage rows list | `20 DPS` | 1 of 1 | 26.4 of 26.4 px | 100% |

### title (1)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| abandon_confirm | `abandon_and_ride` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 7.1 of 10.1 pt | 70% (under the dim layer) |

### land_view (3)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| land_view | `featured_event_others` | iPad | 150% | level panel rows | `05:00` | 1 of 1 | 23.0 of 23.0 pt | 100% |
| land_view | `level_cleared` | sideways phone | 150% | level panel rows | `07:00` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `lord_level_no_bar` | iPad | 100% | level panel rows | `+400` | 1 of 1 | 25.7 of 25.7 pt | 100% |

### loadout (28)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| loadout | `focus_ride_out` | upright phone | 100% | pickers | `Equipped` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| loadout | `focus_ride_out` | upright phone | 100% | pickers | `200` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| loadout | `focus_ride_out` | upright phone | 100% | pickers | `200` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| loadout | `focus_ride_out` | upright phone | 100% | pickers | `200` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| loadout | `locked_mount_focus` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 7.1 of 10.1 pt | 70% |
| loadout | `picker_scrolled` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 7.1 of 10.1 pt | 70% |
| outfitter | `focus_tab_grid` | computer | 125% | looks | `Old Legion` | 1 of 1 | 22.0 of 22.0 px | 100% |
| outfitter | `owned_equip` | iPad | 100% | looks | `Old Legion` | 1 of 1 | 8.2 of 12.2 pt | 67% |
| outfitter | `owned_equip` | iPad | 100% | looks | `Winged Helm` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| outfitter | `owned_equip` | computer | 125% | looks | `Old Legion` | 1 of 1 | 22.0 of 22.0 px | 100% |
| outfitter | `tab_banners` | upright phone | 125% | looks | `Black Raven` | 1 of 2 | 7.8 of 11.8 pt | 66% |
| outfitter | `tab_banners` | upright phone | 125% | looks | `Golden Stag` | 1 of 2 | 7.8 of 11.8 pt | 66% |
| outfitter | `tab_banners` | iPad | 150% | looks | `Black Raven` | 1 of 2 | 14.3 of 18.3 pt | 78% |
| outfitter | `tab_banners` | iPad | 150% | looks | `Golden Stag` | 1 of 2 | 14.3 of 18.3 pt | 78% |
| outfitter | `tab_card_frames` | upright phone | 125% | looks | `Castle Stone` | 1 of 2 | 7.8 of 11.8 pt | 66% |
| outfitter | `tab_card_frames` | upright phone | 125% | looks | `Stitched Leather` | 1 of 2 | 7.8 of 11.8 pt | 66% |
| outfitter | `tab_card_frames` | iPad | 150% | looks | `Castle Stone` | 1 of 2 | 14.3 of 18.3 pt | 78% |
| outfitter | `tab_card_frames` | iPad | 150% | looks | `Stitched Leather` | 1 of 2 | 14.3 of 18.3 pt | 78% |
| outfitter | `tab_dyes` | iPad | 100% | looks | `Blackened finish` | 1 of 1 | 8.2 of 12.2 pt | 67% |
| outfitter | `tab_dyes` | iPad | 100% | looks | `Gilded finish` | 1 of 1 | 8.2 of 12.2 pt | 67% |
| outfitter | `tab_dyes` | computer | 100% | looks | `Hammered bronze` | 1 of 2 | 17.6 of 17.6 px | 100% |
| outfitter | `tab_dyes` | computer | 100% | looks | `Patterned Damascus steel` | 1 of 2 | 17.6 of 17.6 px | 100% |
| outfitter | `tab_dyes` | computer | 100% | looks | `Weathered stone` | 1 of 1 | 10.1 of 17.6 px | 57% |
| outfitter | `tab_dyes` | computer | 125% | looks | `Forest green and silver` | 1 of 1 | 21.0 of 22.0 px | 95% |
| outfitter | `tab_dyes` | computer | 125% | looks | `Sand and turquoise` | 1 of 1 | 21.0 of 22.0 px | 95% |
| outfitter | `tab_horse_cloth` | upright phone | 125% | looks | `Copper Lozenges` | 1 of 2 | 7.8 of 11.8 pt | 66% |
| outfitter | `tab_horse_cloth` | upright phone | 125% | looks | `Ivory Loops` | 1 of 2 | 7.8 of 11.8 pt | 66% |
| outfitter | `tab_horse_cloth` | iPad | 150% | looks | `Copper Lozenges` | 1 of 2 | 14.3 of 18.3 pt | 78% |

### stable (7)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| stable | `earned_mount` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 15.6 of 21.6 pt | 72% |
| stable | `horse_cloth` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 15.6 of 21.6 pt | 72% |
| stable | `horse_cloth_stepper` | upright phone | 100% | mounts and mutation preview | `Fire` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| stable | `horse_cloth_stepper` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 15.6 of 21.6 pt | 72% |
| stable | `locked_mount` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 15.6 of 21.6 pt | 72% |
| stable | `mutation_preview` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 15.6 of 21.6 pt | 72% |
| stable | `stall_save_a` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 15.6 of 21.6 pt | 72% |

### upgrades (43)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| refund_confirm | `refund` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 100% | upgrades list | `2,400` | 1 of 1 | 16.2 of 16.2 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.3 of 18.3 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 125% | upgrades list | `2,400` | 1 of 1 | 19.6 of 19.6 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | iPad | 150% | upgrades list | `2,400` | 1 of 1 | 23.0 of 23.0 pt | 100% (under the dim layer) |
| refund_confirm | `refund` | computer | 125% | upgrades list | `ATTACK SPEED` | 2 of 2 | 21.2 of 26.7 px | 79% (under the dim layer) |
| refund_confirm | `refund` | computer | 125% | upgrades list | `2,800` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) |
| refund_confirm | `refund` | computer | 150% | upgrades list | `2,200` | 1 of 1 | 32.3 of 35.8 px | 90% (under the dim layer) |
| upgrades | `first_defeat_buy` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 100% | upgrades list | `160` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.3 of 18.3 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 125% | upgrades list | `160` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `first_defeat_buy` | iPad | 150% | upgrades list | `160` | 1 of 1 | 23.0 of 23.0 pt | 100% |
| upgrades | `first_defeat_buy` | computer | 125% | upgrades list | `280` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `first_defeat_buy` | computer | 150% | upgrades list | `220` | 1 of 1 | 32.3 of 35.8 px | 90% |
| upgrades | `longest_value` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `longest_value` | iPad | 100% | upgrades list | `1,600` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `longest_value` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.3 of 18.3 pt | 100% |
| upgrades | `longest_value` | iPad | 125% | upgrades list | `1,600` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `longest_value` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `longest_value` | iPad | 150% | upgrades list | `1,600` | 1 of 1 | 23.0 of 23.0 pt | 100% |
| upgrades | `longest_value` | computer | 125% | upgrades list | `ATTACK SPEED` | 2 of 2 | 21.2 of 26.7 px | 79% |
| upgrades | `longest_value` | computer | 125% | upgrades list | `2,800` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `longest_value` | computer | 150% | upgrades list | `2,200` | 1 of 1 | 32.3 of 35.8 px | 90% |
| upgrades | `refund_none` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `refund_none` | iPad | 100% | upgrades list | `160` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `refund_none` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.3 of 18.3 pt | 100% |
| upgrades | `refund_none` | iPad | 125% | upgrades list | `160` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `refund_none` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `refund_none` | iPad | 150% | upgrades list | `160` | 1 of 1 | 23.0 of 23.0 pt | 100% |
| upgrades | `refund_none` | computer | 125% | upgrades list | `280` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `refund_none` | computer | 150% | upgrades list | `220` | 1 of 1 | 32.3 of 35.8 px | 90% |
| upgrades | `short_gold` | iPad | 100% | upgrades list | `PICKUP RANGE` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| upgrades | `short_gold` | iPad | 100% | upgrades list | `1,600` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| upgrades | `short_gold` | iPad | 125% | upgrades list | `PICKUP RANGE` | 1 of 1 | 18.3 of 18.3 pt | 100% |
| upgrades | `short_gold` | iPad | 125% | upgrades list | `1,600` | 1 of 1 | 19.6 of 19.6 pt | 100% |
| upgrades | `short_gold` | iPad | 150% | upgrades list | `PICKUP RANGE` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| upgrades | `short_gold` | iPad | 150% | upgrades list | `1,600` | 1 of 1 | 23.0 of 23.0 pt | 100% |
| upgrades | `short_gold` | computer | 125% | upgrades list | `ATTACK SPEED` | 2 of 2 | 21.2 of 26.7 px | 79% |
| upgrades | `short_gold` | computer | 125% | upgrades list | `2,800` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `short_gold` | computer | 150% | upgrades list | `2,200` | 1 of 1 | 32.3 of 35.8 px | 90% |

### store (12)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| store | `item_lord_locked` | sideways phone | 125% | stock | `Blighted Mire` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| store | `item_lord_locked` | computer | 125% | stock | `Blackwood Weald` | 1 of 1 | 33.5 of 33.5 px | 100% |
| store | `item_lord_locked` | computer | 125% | stock | `Blighted Mire` | 1 of 1 | 33.5 of 33.5 px | 100% |
| store | `item_lord_locked` | computer | 150% | stock | `Scorched Wastes` | 1 of 1 | 28.5 of 38.5 px | 74% |
| store | `tab_banners` | upright phone | 125% | stock | `200` | 1 of 1 | 10.9 of 14.9 pt | 73% |
| store | `tab_banners` | iPad | 150% | stock | `Golden Stag` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| store | `tab_card_frames` | upright phone | 125% | stock | `400` | 1 of 1 | 10.9 of 14.9 pt | 73% |
| store | `tab_card_frames` | iPad | 150% | stock | `Stitched Leather` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| store | `tab_horse_cloth` | upright phone | 125% | stock | `300` | 1 of 1 | 10.9 of 14.9 pt | 73% |
| store | `tab_horse_cloth` | iPad | 150% | stock | `Copper Lozenges` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| store | `tab_horse_cloth` | computer | 125% | stock | `300` | 1 of 1 | 30.8 of 30.8 px | 100% |
| store | `tab_horse_cloth` | computer | 125% | stock | `300` | 1 of 1 | 30.8 of 30.8 px | 100% |

### codex (35)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| codex_achievements | `list_save_a` | upright phone | 150% | tasks | `Reward:` | 1 of 1 | 8.2 of 14.2 pt | 58% |
| codex_achievements | `list_save_a` | sideways phone | 150% | tasks | `Unbroken Oath` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| codex_achievements | `list_save_a` | iPad | 100% | tasks | `Beat each of the 8 lords without a revive.` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| codex_achievements | `list_save_a` | iPad | 150% | tasks | `Reward:` | 1 of 1 | 12.3 of 18.3 pt | 67% |
| codex_achievements | `list_save_a` | iPad | 150% | tasks | `0 of 9` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| codex_achievements | `list_save_a` | computer | 125% | tasks | `Reward:` | 1 of 1 | 17.0 of 22.0 px | 77% |
| codex_achievements | `list_save_a` | computer | 125% | tasks | `Beat each of the 8 lords without a revive.` | 2 of 2 | 22.0 of 22.0 px | 100% |
| codex_achievements | `list_save_b` | upright phone | 150% | tasks | `Reward:` | 1 of 1 | 8.2 of 14.2 pt | 58% |
| codex_achievements | `list_save_b` | sideways phone | 150% | tasks | `Unbroken Oath` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| codex_achievements | `list_save_b` | iPad | 100% | tasks | `Beat each of the 8 lords without a revive.` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| codex_achievements | `list_save_b` | iPad | 150% | tasks | `Reward:` | 1 of 1 | 12.3 of 18.3 pt | 67% |
| codex_achievements | `list_save_b` | iPad | 150% | tasks | `0 of 9` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| codex_achievements | `list_save_b` | computer | 125% | tasks | `Reward:` | 1 of 1 | 17.0 of 22.0 px | 77% |
| codex_achievements | `list_save_b` | computer | 125% | tasks | `Beat each of the 8 lords without a revive.` | 2 of 2 | 22.0 of 22.0 px | 100% |
| codex_achievements | `one_done` | iPad | 100% | tasks | `Beat each of the 8 lords without a revive.` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| codex_achievements | `one_done` | iPad | 150% | tasks | `Reward:` | 1 of 1 | 12.3 of 18.3 pt | 67% |
| codex_achievements | `one_done` | iPad | 150% | tasks | `0 of 9` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| codex_achievements | `one_done` | computer | 125% | tasks | `Reward:` | 1 of 1 | 17.0 of 22.0 px | 77% |
| codex_achievements | `one_done` | computer | 125% | tasks | `Beat each of the 8 lords without a revive.` | 2 of 2 | 22.0 of 22.0 px | 100% |
| codex_armoury | `early` | upright phone | 125% | detail | `Evolved Forms` | 1 of 1 | 11.5 of 13.5 pt | 85% |
| codex_armoury | `focus_entry` | upright phone | 125% | detail | `Evolved Forms` | 1 of 1 | 11.5 of 13.5 pt | 85% |
| codex_armoury | `focus_tab` | upright phone | 125% | detail | `Evolved Forms` | 1 of 1 | 11.5 of 13.5 pt | 85% |
| codex_armoury | `later_reveal` | sideways phone | 150% | detail | `Revealed. Buy it in the Store or Loadout.` | 1 of 2 | 13.2 of 16.2 pt | 82% |
| codex_armoury | `later_reveal` | iPad | 100% | detail | `Evolved Forms` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| codex_armoury | `later_reveal_recipe` | upright phone | 125% | detail | `Evolved Forms` | 1 of 1 | 11.5 of 13.5 pt | 85% |
| codex_armoury | `sections_scrolled` | upright phone | 125% | detail | `Fusions` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| codex_armoury | `sections_scrolled` | upright phone | 150% | detail | `Fusions` | 1 of 1 | 8.2 of 16.2 pt | 51% |
| codex_bestiary | `entry` | upright phone | 100% | entry | `HEALTH LIGHT` | 2 of 2 | 5.5 of 9.5 pt | 58% |
| codex_bestiary | `entry` | upright phone | 100% | entry | `DAMAGE HIT` | 2 of 2 | 5.5 of 9.5 pt | 58% |
| codex_bestiary | `entry` | upright phone | 100% | entry | `SPEED RUN` | 1 of 1 | 9.5 of 9.5 pt | 100% |
| codex_bestiary | `entry` | sideways phone | 100% | entry words | `DAMAGE HIT` | 1 of 1 | 7.5 of 9.5 pt | 79% |
| codex_bestiary | `entry` | sideways phone | 100% | entry words | `SPEED RUN` | 1 of 1 | 7.5 of 9.5 pt | 79% |
| codex_bestiary | `land_rule_entry` | sideways phone | 100% | entry words | `Briar Snags` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| codex_bestiary | `lord_entry` | upright phone | 100% | entry | `Phase 1 of 3` | 1 of 1 | 9.5 of 9.5 pt | 100% |
| codex_bestiary | `lord_entry` | iPad | 100% | entry | `SPEED WALK` | 1 of 1 | 6.2 of 12.2 pt | 51% |

### settings (28)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| settings | `controls_touch_only` | upright phone | 150% | controls rows | `Touch stick sensitivity` | 2 of 2 | 10.9 of 18.9 pt | 58% |
| settings | `focus_group_tab` | upright phone | 150% | display rows | `Screen shake` | 1 of 1 | 18.9 of 18.9 pt | 100% |
| settings | `focus_group_tab` | upright phone | 150% | display rows | `100%` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| settings | `focus_group_tab` | iPad | 100% | display rows | `Guide arrows` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| settings | `focus_group_tab` | iPad | 100% | display rows | `On` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| settings | `focus_group_tab` | iPad | 125% | display rows | `Guide arrows` | 1 of 1 | 21.0 of 21.0 pt | 100% |
| settings | `focus_group_tab` | iPad | 125% | display rows | `On` | 1 of 1 | 21.0 of 21.0 pt | 100% |
| settings | `focus_rail_and_row` | iPad | 100% | display rows | `Guide arrows` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| settings | `focus_rail_and_row` | iPad | 100% | display rows | `On` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| settings | `focus_rail_and_row` | iPad | 125% | display rows | `Guide arrows` | 1 of 1 | 21.0 of 21.0 pt | 100% |
| settings | `focus_rail_and_row` | iPad | 125% | display rows | `On` | 1 of 1 | 21.0 of 21.0 pt | 100% |
| settings | `group_controls_touch` | upright phone | 100% | controls rows | `Off` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| settings | `group_display` | upright phone | 100% | display rows | `Auto` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| settings | `group_display` | iPad | 150% | display rows | `Guide arrows` | 1 of 1 | 24.3 of 24.3 pt | 100% |
| settings | `group_display` | iPad | 150% | display rows | `On` | 1 of 1 | 24.3 of 24.3 pt | 100% |
| settings | `packs_from_pause` | upright phone | 125% | save rows | `CREDITS` | 1 of 1 | 13.9 of 15.9 pt | 87% |
| settings | `packs_from_pause` | computer | 125% | save rows | `CREDITS` | 1 of 1 | 30.4 of 30.4 px | 100% |
| settings | `packs_restore_answer` | iPad | 150% | save rows | `CREDITS` | 1 of 1 | 20.3 of 20.3 pt | 100% |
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

### saves (35)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| import_save | `focus_cancel` | sideways phone | 150% | save rows | `EXPORT SAVE CODE` | 1 of 1 | 15.9 of 15.9 pt | 100% (under the dim layer) |
| import_save | `focus_cancel` | sideways phone | 150% | save rows | `IMPORT SAVE CODE` | 1 of 1 | 15.9 of 15.9 pt | 100% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 100% | action list | `Skip` | 1 of 1 | 13.6 of 17.6 pt | 77% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 100% | action list | `RB` | 1 of 1 | 10.2 of 12.2 pt | 84% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 125% | action list | `Skip` | 1 of 1 | 16.0 of 21.0 pt | 76% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 125% | action list | `RB` | 1 of 1 | 11.2 of 15.2 pt | 74% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 150% | action list | `Skip` | 1 of 1 | 18.3 of 24.3 pt | 75% (under the dim layer) |
| remap_keys | `capture_pad` | iPad | 150% | action list | `RB` | 1 of 1 | 13.3 of 18.3 pt | 73% (under the dim layer) |
| remap_keys | `controller_caps` | iPad | 100% | action list | `Skip` | 1 of 1 | 13.6 of 17.6 pt | 77% |
| remap_keys | `controller_caps` | iPad | 100% | action list | `RB` | 1 of 1 | 10.2 of 12.2 pt | 84% |
| remap_keys | `controller_caps` | iPad | 125% | action list | `Skip` | 1 of 1 | 16.0 of 21.0 pt | 76% |
| remap_keys | `controller_caps` | iPad | 125% | action list | `RB` | 1 of 1 | 11.2 of 15.2 pt | 74% |
| remap_keys | `controller_caps` | iPad | 150% | action list | `Skip` | 1 of 1 | 18.3 of 24.3 pt | 75% |
| remap_keys | `controller_caps` | iPad | 150% | action list | `RB` | 1 of 1 | 13.3 of 18.3 pt | 73% |
| remap_keys | `controller_caps_nintendo` | iPad | 100% | action list | `Skip` | 1 of 1 | 13.6 of 17.6 pt | 77% |
| remap_keys | `controller_caps_nintendo` | iPad | 100% | action list | `R` | 1 of 1 | 10.2 of 12.2 pt | 84% |
| remap_keys | `controller_caps_nintendo` | iPad | 125% | action list | `Skip` | 1 of 1 | 16.0 of 21.0 pt | 76% |
| remap_keys | `controller_caps_nintendo` | iPad | 125% | action list | `R` | 1 of 1 | 11.2 of 15.2 pt | 74% |
| remap_keys | `controller_caps_nintendo` | iPad | 150% | action list | `Skip` | 1 of 1 | 18.3 of 24.3 pt | 75% |
| remap_keys | `controller_caps_nintendo` | iPad | 150% | action list | `R` | 1 of 1 | 13.3 of 18.3 pt | 73% |
| remap_keys | `controller_caps_playstation` | iPad | 100% | action list | `Skip` | 1 of 1 | 13.6 of 17.6 pt | 77% |
| remap_keys | `controller_caps_playstation` | iPad | 100% | action list | `R1` | 1 of 1 | 10.2 of 12.2 pt | 84% |
| remap_keys | `controller_caps_playstation` | iPad | 125% | action list | `Skip` | 1 of 1 | 16.0 of 21.0 pt | 76% |
| remap_keys | `controller_caps_playstation` | iPad | 125% | action list | `R1` | 1 of 1 | 11.2 of 15.2 pt | 74% |
| remap_keys | `controller_caps_playstation` | iPad | 150% | action list | `Skip` | 1 of 1 | 18.3 of 24.3 pt | 75% |
| remap_keys | `controller_caps_playstation` | iPad | 150% | action list | `R1` | 1 of 1 | 13.3 of 18.3 pt | 73% |
| save_notices | `cannot_save_banner` | iPad | 150% | display rows | `Damage numbers` | 1 of 1 | 22.3 of 24.3 pt | 92% |
| save_notices | `cannot_save_banner` | iPad | 150% | display rows | `Big hits` | 1 of 1 | 19.6 of 21.6 pt | 91% |
| save_notices | `cannot_save_banner` | computer | 100% | display rows | `Guide arrows` | 1 of 1 | 16.6 of 21.6 px | 77% |
| save_notices | `cannot_save_banner` | computer | 100% | display rows | `On` | 1 of 1 | 17.6 of 21.6 px | 82% |
| save_notices | `controller_lost_menu` | upright phone | 100% | display rows | `Auto` | 1 of 1 | 7.8 of 10.8 pt | 72% |
| save_notices | `controller_lost_menu` | upright phone | 125% | display rows | `On` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| save_notices | `controller_lost_menu` | iPad | 150% | display rows | `Guide arrows` | 1 of 1 | 24.3 of 24.3 pt | 100% |
| save_notices | `controller_lost_menu` | iPad | 150% | display rows | `On` | 1 of 1 | 24.3 of 24.3 pt | 100% |
| save_notices | `other_tab` | computer | 150% | save rows | `DELETE SAVE` | 1 of 1 | 30.4 of 30.4 px | 100% |

### packs (15)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| pack_page | `long_pack` | upright phone | 100% | contents | `BANNER` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| pack_page | `long_pack` | upright phone | 100% | contents | `CARD FRAME` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| pack_page | `long_pack` | sideways phone | 125% | contents | `Storm dye` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pack_page | `opened_with_controller` | upright phone | 125% | contents | `Charging Boar` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pack_page | `opened_with_controller` | upright phone | 150% | contents | `DYE` | 1 of 1 | 9.7 of 12.2 pt | 79% |
| pack_page | `thing_in_focus` | upright phone | 125% | contents | `Charging Boar` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| pack_page | `thing_in_focus` | upright phone | 150% | contents | `DYE` | 1 of 1 | 9.7 of 12.2 pt | 79% |
| packs | `store_not_reached` | upright phone | 100% | packs | `Owned` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| packs | `store_not_reached` | sideways phone | 100% | packs | `Owned` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| packs | `store_not_reached` | sideways phone | 100% | packs | `SAMPLE` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| packs | `store_not_reached` | sideways phone | 125% | packs | `Owned` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| packs | `store_not_reached` | sideways phone | 125% | packs | `SAMPLE` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| packs | `store_not_reached` | sideways phone | 150% | packs | `Sample only. Not a real pack.` | 1 of 1 | 12.2 of 14.2 pt | 86% |
| packs | `store_not_reached` | sideways phone | 150% | packs | `Owned` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| packs | `store_not_reached` | sideways phone | 150% | packs | `SAMPLE` | 1 of 1 | 16.2 of 16.2 pt | 100% |


## At a place scrolled further: listed apart, not counted

### pause (3)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| pause | `pause_upright_scrolled` | upright phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 10.8 of 10.8 pt | 100% | between, 200 of 702 | stands |
| pause | `pause_upright_scrolled` | upright phone | 125% | build list | `Evolves with Quiver` | 1 of 1 | 1.8 of 11.8 pt | 15% | between, 379 of 1308 | sliver |
| pause | `pause_upright_scrolled` | upright phone | 150% | build list | `Evolves with Fletching` | 1 of 2 | 13.2 of 14.2 pt | 93% | between, 586 of 2379 | stands |

### results (3)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| victory | `victory_achievement_lines` | upright phone | 125% | results list | `Longbow` | 1 of 1 | 13.5 of 13.5 pt | 100% | between, 239 of 562.5 | stands |
| victory | `victory_achievement_lines` | upright phone | 150% | results list | `38,077` | 1 of 1 | 16.2 of 16.2 pt | 100% | between, 324.5 of 675.5 | stands |
| victory | `victory_achievement_lines` | upright phone | 150% | results list | `65 DPS` | 1 of 1 | 12.2 of 12.2 pt | 100% | between, 324.5 of 675.5 | stands |

### world_map (1)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| world_map | `focus_land` | upright phone | 150% | realm lands (the controls on the map) | `0/10` | 1 of 1 | 12.7 of 16.2 pt | 78% | between, 859.5 of 1478.5 | stands |

### loadout (20)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| outfitter | `focus_tab_grid` | upright phone | 100% | looks | `Lion Knight` | 1 of 1 | 9.5 of 9.5 pt | 100% | between, 119 of 417.5 | stands |
| outfitter | `focus_tab_grid` | upright phone | 100% | looks | `Raven Knight` | 1 of 1 | 9.5 of 9.5 pt | 100% | between, 119 of 417.5 | stands |
| outfitter | `locked_look` | upright phone | 150% | looks | `Winged Helm` | 1 of 1 | 11.2 of 14.2 pt | 79% | between, 686 of 1043.5 | stands |
| outfitter | `locked_look` | iPad | 100% | looks | `Crown of Swords` | 1 of 1 | 12.2 of 12.2 pt | 100% | between, 75 of 280 | stands |
| outfitter | `locked_look` | iPad | 100% | looks | `Crowned Marshal` | 1 of 1 | 12.2 of 12.2 pt | 100% | between, 75 of 280 | stands |
| outfitter | `locked_look` | iPad | 125% | looks | `Crown of Swords` | 2 of 2 | 15.2 of 15.2 pt | 100% | between, 280 of 531 | stands |
| outfitter | `locked_look` | iPad | 125% | looks | `Crowned Marshal` | 2 of 2 | 15.2 of 15.2 pt | 100% | between, 280 of 531 | stands |
| outfitter | `locked_look` | computer | 125% | looks | `ACHIEVEMENT` | 1 of 1 | 1.0 of 22.0 px | 4% | between, 87.5 of 340 | sliver |
| outfitter | `locked_look` | computer | 125% | looks | `ACHIEVEMENT` | 1 of 1 | 1.0 of 22.0 px | 4% | between, 87.5 of 340 | sliver |
| outfitter | `locked_look` | computer | 150% | looks | `Crown of Swords` | 1 of 1 | 19.4 of 26.4 px | 73% | between, 204.5 of 503.5 | stands |
| outfitter | `locked_look` | computer | 150% | looks | `Crowned Marshal` | 1 of 1 | 19.4 of 26.4 px | 73% | between, 204.5 of 503.5 | stands |
| outfitter | `locked_look_lord` | upright phone | 150% | looks | `Blighted Mire` | 1 of 1 | 0.2 of 14.2 pt | 1% | between, 86 of 1043.5 | sliver |
| outfitter | `owned_equip` | upright phone | 150% | looks | `Lion Knight` | 1 of 1 | 0.2 of 14.2 pt | 1% | between, 506 of 1043.5 | sliver |
| outfitter | `owned_equip` | iPad | 125% | looks | `Lion Knight` | 1 of 1 | 15.2 of 15.2 pt | 100% | between, 104 of 531 | stands |
| outfitter | `owned_equip` | iPad | 125% | looks | `Raven Knight` | 1 of 1 | 15.2 of 15.2 pt | 100% | between, 104 of 531 | stands |
| outfitter | `tab_banners` | upright phone | 150% | looks | `Silver Crescent` | 1 of 1 | 0.2 of 14.2 pt | 1% | between, 86 of 672.5 | sliver |
| outfitter | `tab_card_frames` | upright phone | 150% | looks | `Gold Filigree` | 1 of 1 | 0.2 of 14.2 pt | 1% | between, 86 of 312.5 | sliver |
| outfitter | `tab_dyes` | upright phone | 150% | looks | `Forest green and silver` | 1 of 1 | 3.2 of 14.2 pt | 23% | between, 581 of 1878 | sliver |
| outfitter | `tab_dyes` | computer | 150% | looks | `Forest green and silver` | 1 of 2 | 19.4 of 26.4 px | 73% | between, 96.5 of 1319 | stands |
| outfitter | `tab_dyes` | computer | 150% | looks | `Sand and turquoise` | 1 of 2 | 19.4 of 26.4 px | 73% | between, 96.5 of 1319 | stands |

### stable (6)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| stable | `focus_tile_row_b` | upright phone | 100% | mounts and mutation preview | `Frost` | 1 of 1 | 7.8 of 10.8 pt | 72% | between, 207.5 of 490 | stands |
| stable | `focus_tile_row_b` | sideways phone | 125% | mounts and mutation preview | `Frost` | 1 of 1 | 13.5 of 13.5 pt | 100% | between, 302 of 662 | stands |
| stable | `focus_tile_row_b` | sideways phone | 150% | mounts and mutation preview | `Frost` | 1 of 1 | 16.2 of 16.2 pt | 100% | between, 446.5 of 929 | stands |
| stable | `mutation_preview` | upright phone | 125% | mounts and mutation preview | `Steel` | 1 of 1 | 5.5 of 13.5 pt | 41% | between, 221.5 of 745 | sliver |
| stable | `mutation_preview` | upright phone | 150% | mounts and mutation preview | `Steel` | 1 of 1 | 8.2 of 16.2 pt | 51% | between, 264.5 of 900.5 | stands |
| stable | `mutation_preview` | sideways phone | 100% | mounts and mutation preview | `Forged Plate` | 1 of 1 | 3.8 of 10.8 pt | 35% | between, 168 of 534 | sliver |

### upgrades (24)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| refund_confirm | `refund_with_saved_run` | iPad | 100% | upgrades list | `EXPERIENCE` | 1 of 1 | 14.9 of 14.9 pt | 100% (under the dim layer) | between, 70 of 510.5 | stands |
| refund_confirm | `refund_with_saved_run` | iPad | 100% | upgrades list | `2,000` | 1 of 1 | 16.2 of 16.2 pt | 100% (under the dim layer) | between, 70 of 510.5 | stands |
| refund_confirm | `refund_with_saved_run` | iPad | 125% | upgrades list | `EXPERIENCE` | 1 of 1 | 18.3 of 18.3 pt | 100% (under the dim layer) | between, 70 of 561.5 | stands |
| refund_confirm | `refund_with_saved_run` | iPad | 125% | upgrades list | `2,000` | 1 of 1 | 19.6 of 19.6 pt | 100% (under the dim layer) | between, 70 of 561.5 | stands |
| refund_confirm | `refund_with_saved_run` | iPad | 150% | upgrades list | `EXPERIENCE` | 1 of 1 | 21.6 of 21.6 pt | 100% (under the dim layer) | between, 70 of 621.5 | stands |
| refund_confirm | `refund_with_saved_run` | iPad | 150% | upgrades list | `2,000` | 1 of 1 | 23.0 of 23.0 pt | 100% (under the dim layer) | between, 70 of 621.5 | stands |
| refund_confirm | `refund_with_saved_run` | computer | 125% | upgrades list | `2,000` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) | between, 512 of 1140.5 | stands |
| refund_confirm | `refund_with_saved_run` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 32.3 of 35.8 px | 90% (under the dim layer) | between, 795 of 1791 | stands |
| upgrades | `focus_row_buy` | iPad | 100% | upgrades list | `EXPERIENCE` | 1 of 1 | 14.9 of 14.9 pt | 100% | between, 70 of 510.5 | stands |
| upgrades | `focus_row_buy` | iPad | 100% | upgrades list | `2,000` | 1 of 1 | 16.2 of 16.2 pt | 100% | between, 70 of 510.5 | stands |
| upgrades | `focus_row_buy` | iPad | 125% | upgrades list | `EXPERIENCE` | 1 of 1 | 18.3 of 18.3 pt | 100% | between, 70 of 561.5 | stands |
| upgrades | `focus_row_buy` | iPad | 125% | upgrades list | `2,000` | 1 of 1 | 19.6 of 19.6 pt | 100% | between, 70 of 561.5 | stands |
| upgrades | `focus_row_buy` | iPad | 150% | upgrades list | `EXPERIENCE` | 1 of 1 | 21.6 of 21.6 pt | 100% | between, 70 of 621.5 | stands |
| upgrades | `focus_row_buy` | iPad | 150% | upgrades list | `2,000` | 1 of 1 | 23.0 of 23.0 pt | 100% | between, 70 of 621.5 | stands |
| upgrades | `focus_row_buy` | computer | 125% | upgrades list | `2,000` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 512 of 1140.5 | stands |
| upgrades | `focus_row_buy` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 32.3 of 35.8 px | 90% | between, 795 of 1791 | stands |
| upgrades | `forge_save_a` | iPad | 100% | upgrades list | `EXPERIENCE` | 1 of 1 | 14.9 of 14.9 pt | 100% | between, 70 of 510.5 | stands |
| upgrades | `forge_save_a` | iPad | 100% | upgrades list | `2,000` | 1 of 1 | 16.2 of 16.2 pt | 100% | between, 70 of 510.5 | stands |
| upgrades | `forge_save_a` | iPad | 125% | upgrades list | `EXPERIENCE` | 1 of 1 | 18.3 of 18.3 pt | 100% | between, 70 of 561.5 | stands |
| upgrades | `forge_save_a` | iPad | 125% | upgrades list | `2,000` | 1 of 1 | 19.6 of 19.6 pt | 100% | between, 70 of 561.5 | stands |
| upgrades | `forge_save_a` | iPad | 150% | upgrades list | `EXPERIENCE` | 1 of 1 | 21.6 of 21.6 pt | 100% | between, 70 of 621.5 | stands |
| upgrades | `forge_save_a` | iPad | 150% | upgrades list | `2,000` | 1 of 1 | 23.0 of 23.0 pt | 100% | between, 70 of 621.5 | stands |
| upgrades | `forge_save_a` | computer | 125% | upgrades list | `2,000` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 512 of 1140.5 | stands |
| upgrades | `forge_save_a` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 32.3 of 35.8 px | 90% | between, 795 of 1791 | stands |

### store (51)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| buy_confirm | `look` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% (under the dim layer) | between, 544.5 of 927.5 | stands |
| buy_confirm | `look` | sideways phone | 125% | stock | `800` | 1 of 1 | 3.9 of 14.9 pt | 26% (under the dim layer) | between, 544.5 of 934.5 | sliver |
| buy_confirm | `look` | iPad | 150% | stock | `Crown of Swords` | 1 of 1 | 19.6 of 21.6 pt | 91% (under the dim layer) | between, 805.5 of 1219.5 | stands |
| buy_confirm | `look` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) | between, 1402 of 2831 | stands |
| buy_confirm | `look` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) | between, 1402 of 2831 | stands |
| buy_confirm | `look` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% (under the dim layer) | between, 1327.5 of 2136.5 | stands |
| buy_confirm | `starter_weapon` | upright phone | 125% | pickers | `200` | 1 of 1 | 3.1 of 10.1 pt | 31% (under the dim layer) | between, 78 of 207 | sliver |
| buy_confirm | `starter_weapon` | upright phone | 125% | pickers | `200` | 1 of 1 | 3.1 of 10.1 pt | 31% (under the dim layer) | between, 78 of 207 | sliver |
| buy_confirm | `upgrade_rank` | iPad | 100% | upgrades list | `EXPERIENCE` | 1 of 1 | 14.9 of 14.9 pt | 100% (under the dim layer) | between, 70 of 510.5 | stands |
| buy_confirm | `upgrade_rank` | iPad | 100% | upgrades list | `2,000` | 1 of 1 | 16.2 of 16.2 pt | 100% (under the dim layer) | between, 70 of 510.5 | stands |
| buy_confirm | `upgrade_rank` | iPad | 125% | upgrades list | `EXPERIENCE` | 1 of 1 | 18.3 of 18.3 pt | 100% (under the dim layer) | between, 70 of 561.5 | stands |
| buy_confirm | `upgrade_rank` | iPad | 125% | upgrades list | `2,000` | 1 of 1 | 19.6 of 19.6 pt | 100% (under the dim layer) | between, 70 of 561.5 | stands |
| buy_confirm | `upgrade_rank` | iPad | 150% | upgrades list | `EXPERIENCE` | 1 of 1 | 21.6 of 21.6 pt | 100% (under the dim layer) | between, 70 of 621.5 | stands |
| buy_confirm | `upgrade_rank` | iPad | 150% | upgrades list | `2,000` | 1 of 1 | 23.0 of 23.0 pt | 100% (under the dim layer) | between, 70 of 621.5 | stands |
| buy_confirm | `upgrade_rank` | computer | 125% | upgrades list | `2,000` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) | between, 512 of 1140.5 | stands |
| buy_confirm | `upgrade_rank` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 32.3 of 35.8 px | 90% (under the dim layer) | between, 795 of 1791 | stands |
| store | `focus_tab_stock_buy` | sideways phone | 150% | stock | `1,500` | 1 of 1 | 4.6 of 17.6 pt | 26% | between, 634.5 of 1158.5 | sliver |
| store | `focus_tab_stock_buy` | iPad | 125% | stock | `ACHIEVEMENT` | 1 of 1 | 13.5 of 13.5 pt | 100% | between, 697.5 of 1027.5 | stands |
| store | `focus_tab_stock_buy` | iPad | 150% | stock | `Winged Helm` | 1 of 1 | 21.6 of 21.6 pt | 100% | between, 805.5 of 1297.5 | stands |
| store | `focus_tab_stock_buy` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `focus_tab_stock_buy` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `focus_tab_stock_buy` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `item_owned` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% | between, 544.5 of 927.5 | stands |
| store | `item_owned` | sideways phone | 125% | stock | `800` | 1 of 1 | 3.9 of 14.9 pt | 26% | between, 544.5 of 934.5 | sliver |
| store | `item_owned` | iPad | 150% | stock | `Crown of Swords` | 1 of 1 | 19.6 of 21.6 pt | 91% | between, 805.5 of 1219.5 | stands |
| store | `item_owned` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `item_owned` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `item_owned` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `item_short_gold` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% | between, 544.5 of 927.5 | stands |
| store | `item_short_gold` | sideways phone | 125% | stock | `800` | 1 of 1 | 3.9 of 14.9 pt | 26% | between, 544.5 of 934.5 | sliver |
| store | `item_short_gold` | iPad | 150% | stock | `Crown of Swords` | 1 of 1 | 19.6 of 21.6 pt | 91% | between, 805.5 of 1219.5 | stands |
| store | `item_short_gold` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `item_short_gold` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `item_short_gold` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `preview_turned` | sideways phone | 150% | stock | `1,500` | 1 of 1 | 4.6 of 17.6 pt | 26% | between, 634.5 of 1158.5 | sliver |
| store | `preview_turned` | iPad | 125% | stock | `ACHIEVEMENT` | 1 of 1 | 13.5 of 13.5 pt | 100% | between, 697.5 of 1027.5 | stands |
| store | `preview_turned` | iPad | 150% | stock | `Winged Helm` | 1 of 1 | 21.6 of 21.6 pt | 100% | between, 805.5 of 1297.5 | stands |
| store | `preview_turned` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `preview_turned` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `preview_turned` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `tab_armour` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% | between, 544.5 of 927.5 | stands |
| store | `tab_armour` | sideways phone | 125% | stock | `800` | 1 of 1 | 3.9 of 14.9 pt | 26% | between, 544.5 of 934.5 | sliver |
| store | `tab_armour` | iPad | 150% | stock | `Crown of Swords` | 1 of 1 | 19.6 of 21.6 pt | 91% | between, 805.5 of 1219.5 | stands |
| store | `tab_armour` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `tab_armour` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `tab_armour` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `tab_dyes` | upright phone | 150% | stock | `250` | 1 of 1 | 17.6 of 17.6 pt | 100% | between, 703.5 of 2223.5 | stands |
| store | `tab_dyes` | iPad | 150% | stock | `250` | 1 of 1 | 6.0 of 23.0 pt | 26% | between, 910 of 2639 | sliver |
| store | `tab_dyes` | computer | 125% | stock | `250` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1051.5 of 3532 | stands |
| store | `tab_dyes` | computer | 125% | stock | `250` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1051.5 of 3532 | stands |
| store | `text_size_125` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% | between, 544.5 of 927.5 | stands |

### codex (3)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| codex_achievements | `one_done` | upright phone | 100% | tasks | `Defeat each of the 176 enemies in the Bestiary.` | 1 of 3 | 5.5 of 9.5 pt | 58% | between, 800 of 933.5 | stands |
| codex_achievements | `one_done` | upright phone | 125% | tasks | `Reward:` | 1 of 1 | 11.8 of 11.8 pt | 100% | between, 901.5 of 1150.5 | stands |
| codex_achievements | `one_done` | sideways phone | 150% | tasks | `Slayer of Hosts` | 1 of 1 | 16.2 of 16.2 pt | 100% | between, 510 of 710.5 | stands |

### settings (19)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| settings | `focus_rail_and_row` | sideways phone | 100% | display rows | `Flashing` | 1 of 1 | 1.5 of 13.5 pt | 11% | between, 153 of 614 | sliver |
| settings | `focus_rail_and_row` | sideways phone | 100% | display rows | `On` | 1 of 1 | 0.8 of 10.8 pt | 8% | between, 153 of 614 | sliver |
| settings | `focus_rail_and_row` | sideways phone | 125% | display rows | `Flashing` | 1 of 1 | 3.2 of 16.2 pt | 20% | between, 153 of 618 | sliver |
| settings | `focus_rail_and_row` | sideways phone | 125% | display rows | `On` | 1 of 1 | 1.5 of 13.5 pt | 11% | between, 153 of 618 | sliver |
| settings | `focus_rail_and_row` | sideways phone | 150% | display rows | `Flashing` | 1 of 1 | 2.9 of 18.9 pt | 15% | between, 151 of 648 | sliver |
| settings | `focus_rail_and_row` | sideways phone | 150% | display rows | `On` | 1 of 1 | 1.2 of 16.2 pt | 8% | between, 151 of 648 | sliver |
| settings | `packs_from_pause_reason` | sideways phone | 125% | save rows | `CREDITS` | 1 of 1 | 3.9 of 15.9 pt | 24% | between, 32 of 65 | sliver |
| settings | `packs_from_pause_reason` | sideways phone | 150% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% | between, 100 of 112 | stands |
| settings | `packs_restore_answer` | sideways phone | 125% | save rows | `CREDITS` | 1 of 1 | 3.9 of 15.9 pt | 24% | between, 32 of 65 | sliver |
| settings | `packs_restore_answer` | sideways phone | 150% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% | between, 100 of 112 | stands |
| settings | `packs_restore_running` | sideways phone | 125% | save rows | `CREDITS` | 1 of 1 | 3.9 of 15.9 pt | 24% | between, 32 of 65 | sliver |
| settings | `packs_restore_running` | sideways phone | 150% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% | between, 100 of 112 | stands |
| settings | `slider_forced_zero` | upright phone | 125% | display rows | `Reduce motion` | 1 of 2 | 16.2 of 16.2 pt | 100% | between, 66 of 610.5 | stands |
| settings | `slider_forced_zero` | upright phone | 125% | display rows | `On` | 1 of 1 | 4.5 of 13.5 pt | 33% | between, 66 of 610.5 | sliver |
| settings | `text_size_125` | sideways phone | 125% | display rows | `Graphics quality` | 1 of 1 | 5.2 of 16.2 pt | 32% | between, 394 of 488 | sliver |
| settings | `text_size_125` | sideways phone | 125% | display rows | `High` | 1 of 1 | 3.5 of 13.5 pt | 26% | between, 394 of 488 | sliver |
| settings | `text_size_125` | computer | 125% | display rows | `Graphics quality` | 1 of 1 | 19.7 of 26.7 px | 74% | between, 208 of 336 | stands |
| settings | `text_size_125` | computer | 125% | display rows | `High` | 1 of 1 | 21.1 of 28.1 px | 75% | between, 208 of 336 | stands |
| settings | `text_size_150` | upright phone | 150% | display rows | `High` | 1 of 1 | 2.2 of 16.2 pt | 14% | between, 658 of 863.5 | sliver |

### saves (5)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| save_notices | `controller_lost_menu` | sideways phone | 100% | display rows | `Flashing` | 1 of 1 | 0.5 of 13.5 pt | 4% | between, 81 of 491 | sliver |
| save_notices | `controller_lost_menu` | sideways phone | 125% | display rows | `Flashing` | 1 of 1 | 2.2 of 16.2 pt | 14% | between, 81 of 495 | sliver |
| save_notices | `controller_lost_menu` | sideways phone | 125% | display rows | `On` | 1 of 1 | 0.5 of 13.5 pt | 4% | between, 81 of 495 | sliver |
| save_notices | `controller_lost_menu` | sideways phone | 150% | display rows | `Flashing` | 1 of 1 | 3.9 of 18.9 pt | 21% | between, 81 of 525 | sliver |
| save_notices | `controller_lost_menu` | sideways phone | 150% | display rows | `On` | 1 of 1 | 2.2 of 16.2 pt | 14% | between, 81 of 525 | sliver |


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
| chest | `chest_peak_five_computer` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_peak_one_computer` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_peak_three_computer` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_peak_three_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_no_redraw_computer` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_no_redraw_ipad` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_no_redraw_ipad` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_no_redraw_sideways_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_no_redraw_upright_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_redraw_1_computer` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_redraw_1_dim_upright_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_redraw_1_ipad` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_redraw_1_sideways_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| chest | `chest_summary_redraw_1_upright_phone` | 100% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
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
| loadout | `save_a_upright_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| loadout | `upright_second_picker_upright_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| loadout | `upright_second_picker_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| main_menu | `saved_ipad` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| outfitter | `grid_scrolled_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| pause | `pause_key_caps_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| pause | `pause_stats_ipad` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| resume_panel | `boss_note_sideways_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| resume_panel | `boss_note_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| resume_panel | `panel_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| settings | `group_controls_touch_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| settings | `scrolled_list_upright_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| settings | `text_size_125_computer` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| settings | `text_size_125_ipad` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| settings | `text_size_125_sideways_phone` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| settings | `text_size_125_upright_phone` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| stable | `focus_tile_row_b_upright_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| stable | `mutation_preview_sideways_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| stable | `mutation_preview_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| store | `new_badge_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| store | `new_badge_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| store | `tab_weapons_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| store | `text_size_125_upright_phone` | 150% | no measures file at 150%; the layout file lies in `t150` and states 150%; a measures file of this moment is there at 125% |
| teach_captions | `teach_first_chest_summary_sideways_phone` | 125% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| teach_captions | `teach_first_chest_summary_sideways_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| upgrades | `maxed_and_owned_computer` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
| upgrades | `single_selected_upright_phone` | 150% | the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw |
