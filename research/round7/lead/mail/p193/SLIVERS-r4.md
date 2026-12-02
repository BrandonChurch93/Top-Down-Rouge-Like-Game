# Lines of words cut by the foot of a scrolling window (for P2C-193)

Written by the look DIFF collator at 7:21 AM MT, Wed Dec 2, 2026 (clock read). Asked by Project Planner, his mails of 9:31 PM MT and 9:58 PM MT, Dec 1, 2026, of 3:10 AM MT, of 6:29 AM MT and of 7:18 AM MT (the foot rule), Dec 2, 2026. Nothing was drawn for this page and the count opens no picture; it is made again by `research/round7/reports/look_diff_collator/slivers.py`, and every line with its numbers is in `research/round7/reports/look_diff_collator/slivers_r4.tsv`.

The rule it serves (PROPOSAL of Project Planner, to be laid in P2C-193): at rest a window's foot shows of a line of words none or at least half of its letters' height. The foot is fixed at the list's first place; a place brought to a row and a drag fall where they fall.

The foot rule (PROPOSAL of Project Planner, P2C-194 (b), his mail of 7:18 AM MT, Dec 2, 2026, `research/round7/lead/mail/p196/R4-HELPERS2-B.txt`, his words): `At rest, which is the place a window opens at and every place the game brings it to, the foot of a scrolling window cuts no letter and no figure: it falls between two rows, in a plate's padding, or between two lines of one row.`
It stands, in his words, `in place of the half of P2C-193 (aa)`, to which round 4 was drawn and by which this page still sorts: the 237 lines under `At the first place, half or more: stand` and the 9 under `At the first place, under half: slivers` are lines the foot cuts at a first place, and the table of 237 is the build's list (his words: `Your table of 237 is now the build's list.`). Points (2) to (5) of his rule (what goes with a line, a plate cut at a third, the cure, the place brought to a row) are not tested here.

## The columns

Of the tables of this page:

- `module`, `moment`, `shape`, `size`: the layout: its folder under `layouts/`, the name of the moment without the shape, the shape, the Text size.
- `window`: the name the layout gives the scrolling window whose foot crosses the line.
- `the words`: the whole text the crossed line is of, in code marks.
- `line`: the number of the crossed line in its text, and how many lines the text has.
- `shown of cap`: how much of the capital height of that line stands over the foot, and the whole capital height, in pt (px on the computer). Where the text has no letter and no figure it is tested on its own ink and the cell says so.
- `share`: the first of the two as a share of the second; `tops show` where no capital height shows and tops of tall letters do; in brackets the note of the tool where the text lies under the dim layer or is covered.
- `place of the list` and `reads` (the tables of places scrolled further alone): `between` or `end of the list` with how far the list is scrolled of the most it can be; and how the half would sort the line (`sliver`, `stands`, `none shows`).

Of the table file `research/round7/reports/look_diff_collator/slivers_r4.tsv`, one line per crossed line, in this order:

- `writer`, `module`, `moment`, `shape`, `size`, `window`: as above; the writer is the one the split of the screens gives the module to.
- `text name`, `the words`, `line`, `lines`: the name of the text in the layout, its words, the crossed line and the number of lines.
- `shown`, `of (capital height, or own ink)`, `unit`, `share`: the two figures of `shown of cap` with three places, their unit, and the share with four places.
- `class`: `sliver` (under half and more than none), `stand` (half or more), `none` (the foot stands at or over the top of the tallest sign). `tested on`: `capital height` or `own ink`.
- `tops of tall letters shown`: how much of the tallest sign stands over the foot.
- `place of the list`, `scrolled`, `most`: `first place`, `between` or `end of the list`; how far the window is scrolled; the most it can be.
- `foot rose`: the figure of the note `FOOT ROSE` of the window, where the layout has one.
- `face`, `type size`: the font file and the size of the text.
- `set`: which measures file of the layout was read: `of the round`, `held`, `kept aside`, `written again` or `no mark of the round`. `note of the tool`: `under the dim layer` or `covered by`, where the measures file says so.

## What the measures do not let me count (UNKNOWN)

- Why a list stands where it stands. A layout states how far its window is scrolled and no reason. A window at its first place (scrolled by 0) is counted. A window scrolled further is listed apart and not counted, whether it is a drag, a place brought to a row or the end of the list: the layout does not say which.
- The letters on the picture. The place of a line is worked out, not read from pixels: the lines share the box of the text evenly; in each line the browser takes the rise and the fall of the face in whole units (pt on the phones and the iPad, px on the computer), rounds the upper half of the lead down and rounds the top of the line to a whole unit of the page before it adds the rise, so the foot of the capitals always stands on a whole unit; the capitals stand on it as high as the font file makes them (the faces, their numbers and the check on pictures are under What was read). The top of a text is taken from the measures file, which gives three places: a line whose top reads within a thousandth of a half unit may be rounded the other way, and then stands one unit off.
- Which words stand on the crossed line of a text of several lines. The table gives the whole text and the number of the line; the tallest letter is taken from the whole text.
- Joined letters and marks set over a letter by the shaper are read one sign at a time from the face; the figures are read as the tool sets them (`lnum`, `tnum`).
- A turned text cut at its foot: 0 (none found; its lines could not be read from its box).

## What was read (MEASURED here unless said)

- Layout files of the round: 3913 under `research/round7/lead/farm/r4/layouts` (`t100`, `t125`, `t150`); by module, moment, shape and the Text size the file states: 3913 (a file that states the same size in two folders is counted once). With a measures file at that size: 3913.
- The measures files read: 3913 of the round. `of the round`: beside its picture in `out/`, with the round's mark in `farm_pic`; `held`: the round's `held` folder; `kept aside`: the round's `extra_` folders; `written again`: marked, but the file or its picture is later than the round's last receipt (6:25 AM MT, Dec 2) by more than a minute, so it is a later draw of the writer and is not counted.
- Counted: 3,913 layouts. Guard: every text of the measures file names the same element as the layout file, and every scroll bar the measures file states (1,794 in the sets read) is a window of the layout file with the same height, content height and scrolled place.
- Layouts with a window that scrolls down (it cuts at its foot and its content is higher than itself, the tool's own test for a scroll bar): 1643, with 1827 such windows. Texts read: 89,568.
- A line is counted where the foot of such a window falls inside its box. The foot is the place where the tool cut the text (`vis` against `box` in the measures file), matched to the foot of a window in the layout file within 0.05.
- Where the capitals stand (MEASURED here in the font files the measures files name): `NotoSans-var.ttf`: rise 1.069, fall 0.293, capital height 0.714 of the type size; before the browser's whole px that sets the capitals' top 0.3260 of the size over the line's middle and their foot 0.3880 under it; at 28 with a line of 33.6 that begins on a whole unit of the page the browser sets the top 0.3497 over and the foot 0.3643 under; `Vollkorn-wght.ttf`: rise 0.952, fall 0.441, capital height 0.676 of the type size; before the browser's whole px that sets the capitals' top 0.4205 of the size over the line's middle and their foot 0.2555 under it; at 28 with a line of 33.6 that begins on a whole unit of the page the browser sets the top 0.4189 over and the foot 0.2571 under. STATED by Project Planner from the writers' readings of pictures: top 0.41 of the size over the middle and foot 0.27 under (Settings, `T` at 28 pt); top 0.179 of the size under the line's top (Packs, Saves), which is 0.6 less the first number of `Vollkorn-wght.ttf` where the line is 1.2 of the size.
- The placing (MEASURED by Project Planner in the tool's own browser, his mail of 10:31 PM MT, Dec 1, 2026; scripts and readings in `research/round7/lead/capplace/`): the foot of the capitals of line i stands at round(T + i * LH + floor((LH - A - D) / 2)) + A down from the page's top, in the layout's unit. T: the top of the text's block of lines on the page; LH: the height of a line; A and D: the face's rise and fall times the type size, each rounded to a whole unit; round is half up. Here T is the top of the text's `box` in the measures file and LH its height by its lines, both set back on the browser's 64th of a unit.
- That placing against the pictures (MEASURED by `research/round7/reports/look_diff_collator/slivers_placing_check.py` at 1:55 AM MT, Wed Dec 2, 2026, on the pictures of `out/` as they stood then; it finds the foot of uncut one-line texts on a plain ground, a rough reading): sets looked at: 500 of 3931 under `out/` (drawn by lot, seed 3); texts compared: 1117; faces: `NotoSans-var.ttf`, `Vollkorn-wght.ttf`; type sizes: 76; exact rise and fall about the middle of the line: within half a unit of the foot on the picture 672 of 1117, within one device px 726 of 1117; middle value of picture less placing -0.31 units; whole px rise and fall, upper half lead rounded down: within half a unit of the foot on the picture 1111 of 1117, within one device px 1021 of 1117; middle value of picture less placing +0.00 units; the same with the top of the line rounded to a whole unit of the page: within half a unit of the foot on the picture 1115 of 1117, within one device px 1111 of 1117; middle value of picture less placing +0.00 units; `computer` (1 device px to the unit), 421 texts: within 1 device px, exact 378, whole px 419, with the page round 419; `ipad` (2 device px to the unit), 302 texts: within 1 device px, exact 177, whole px 302, with the page round 302; `sideways_phone` (3 device px to the unit), 190 texts: within 1 device px, exact 77, whole px 143, with the page round 190; `upright_phone` (3 device px to the unit), 204 texts: within 1 device px, exact 94, whole px 157, with the page round 200; the placings stand apart, down the page, less the exact one (under 0: higher): whole px -1.20 to +0.44 units, with the page round -1.54 to +0.84; off the page placing by more than one device px: 6 of 1117, by structure: 4 [layered letters (`.fx`, treatment `cut_in`)]; 2 [a box over it is turned; layered letters (`.fx`, treatment `gold`)]. Each is named in `research/round7/reports/look_diff_collator/slivers_placing_check_off.tsv`. The count takes the placing with the page round. No number of the count is read from a picture.
- The share is the part of the capital height over the foot. None: the foot stands at or over the top of the tallest sign of the text, read from that sign's outline in the face at the text's weight. A line that shows tops of tall letters and no capital height is a sliver with 0 shown, and says how much of the tops shows.
- A line with no letter and no figure (a dash alone) is tested on its own ink: the share is of the height of its outline.
- Units as the tool names them: pt on the two phones and the iPad, px on the computer.
- Texts of several lines cut between two of their lines (no line crossed): 4.

## Totals

- Lines crossed by the foot of a scrolling window: 525; at the first place of their list 422, at a place scrolled further 103.
- At the first place, under half of the capital height shows and more than none (slivers): 9.
- At the first place, half or more shows (stand): 237.
- At the first place, none shows, not a letter's top (stand): 176. Counted here, not listed line by line.
- At a place scrolled further (listed apart, not counted): 103; they would read 2 slivers, 86 that stand, 15 with none.
- Lines tested on their own ink (no letter and no figure): 10.
- Windows whose `note` begins `FOOT ROSE` (the library's mark of a foot that rose): 62, in 62 layouts; the rise is from 0.5 to 53.
- Of the 525 lines, 42 lie under a dim layer (a list under a prompt) and 0 are covered, in the tool's words; each says so in its line.

| writer | slivers at the first place | at 100% | at 125% | at 150% | stand | none shows | apart: slivers | apart: stand | apart: none | windows with `FOOT ROSE` |
|---|---|---|---|---|---|---|---|---|---|---|
| hud | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| level_up | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| chest | 0 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 |
| evolve | 0 | 0 | 0 | 0 | 4 | 1 | 0 | 0 | 0 | 0 |
| boss | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lessons | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pause | 2 | 0 | 0 | 2 | 19 | 21 | 2 | 3 | 0 | 20 |
| results | 0 | 0 | 0 | 0 | 60 | 6 | 0 | 0 | 0 | 9 |
| title | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| world_map | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| land_view | 0 | 0 | 0 | 0 | 32 | 36 | 0 | 0 | 0 | 0 |
| loadout | 0 | 0 | 0 | 0 | 14 | 4 | 0 | 13 | 0 | 6 |
| stable | 0 | 0 | 0 | 0 | 7 | 0 | 0 | 5 | 3 | 0 |
| upgrades | 0 | 0 | 0 | 0 | 14 | 1 | 0 | 11 | 4 | 0 |
| store | 0 | 0 | 0 | 0 | 12 | 6 | 0 | 46 | 6 | 0 |
| codex | 0 | 0 | 0 | 0 | 19 | 65 | 0 | 2 | 1 | 6 |
| settings | 1 | 0 | 1 | 0 | 26 | 0 | 0 | 6 | 1 | 0 |
| saves | 0 | 0 | 0 | 0 | 11 | 0 | 0 | 0 | 0 | 0 |
| ending | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| packs | 6 | 6 | 0 | 0 | 12 | 36 | 0 | 0 | 0 | 21 |
| library | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| all | 9 | 6 | 1 | 2 | 237 | 176 | 2 | 86 | 15 | 62 |

## At the first place, under half: slivers

### pause (2)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| controller_lost | `ctrl_lost_over_overlay` | iPad | 150% | build list | `Damage dealt` | 1 of 2 | 0.0 of 16.2 pt | 0%; tops show 0.2 (under the dim layer) |
| pause | `pause_focus_tab` | iPad | 150% | build list | `Damage dealt` | 1 of 2 | 0.0 of 16.2 pt | 0%; tops show 0.2 |

### settings (1)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| settings | `packs_from_pause` | upright phone | 125% | save rows | `CREDITS` | 1 of 1 | 7.9 of 15.9 pt | 50% |

### packs (6)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| packs | `focus_first_card` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `prices_not_read` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `restore_failed` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `restore_none` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `restore_restored` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |
| packs | `three_packs` | iPad | 100% | packs | `SAMPLE` | 1 of 1 | 2.0 of 27.0 pt | 8% |


## At the first place, half or more: stand

### chest (5)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| chest | `chest_focus_collect` | upright phone | 125% | the cards | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| chest | `chest_summary_no_redraw` | upright phone | 125% | the cards | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| chest | `chest_summary_redraw_0` | upright phone | 125% | the cards | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| chest | `chest_summary_redraw_1` | upright phone | 125% | the cards | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| chest | `chest_summary_redraw_1_dim` | upright phone | 125% | the cards | `Gilded Spurs` | 1 of 1 | 13.5 of 13.5 pt | 100% |

### evolve (4)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| evolution | `evolution_frame_loop` | sideways phone | 150% | resting card words | `Uses Knight's Lance at rank 5. Gilded Spurs stays.` | 1 of 2 | 14.2 of 14.2 pt | 100% |
| evolution | `evolution_m4` | sideways phone | 150% | resting card words | `Uses Knight's Lance at rank 5. Gilded Spurs stays.` | 1 of 2 | 14.2 of 14.2 pt | 100% |
| evolve_fuse_choice | `choice_many_scrolling` | upright phone | 150% | ready changes | `Evolution` | 1 of 1 | 11.7 of 12.2 pt | 96% |
| evolve_fuse_choice | `choice_many_scrolling` | sideways phone | 100% | ready changes | `Shielded while you gallop. Each lance hit sends a shockwave.` | 1 of 1 | 9.8 of 10.8 pt | 91% |

### pause (19)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| controller_lost | `ctrl_lost_over_overlay` | upright phone | 125% | build list | `—` | 1 of 1 | 1.5 of 1.5 pt of its own ink | 100% (under the dim layer) |
| controller_lost | `ctrl_lost_over_overlay` | upright phone | 125% | build list | `Damage dealt` | 1 of 1 | 10.1 of 10.1 pt | 100% (under the dim layer) |
| controller_lost | `ctrl_lost_over_overlay` | sideways phone | 100% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 9.5 of 9.5 pt | 100% (under the dim layer) |
| end_run_confirm | `end_run_confirm` | sideways phone | 125% | build list | `Rank 5` | 1 of 1 | 11.8 of 11.8 pt | 100% (under the dim layer) |
| leave_prompt | `leave_prompt` | sideways phone | 125% | build list | `Rank 5` | 1 of 1 | 11.8 of 11.8 pt | 100% (under the dim layer) |
| leave_prompt | `leave_save_failed` | sideways phone | 125% | build list | `Rank 5` | 1 of 1 | 11.8 of 11.8 pt | 100% (under the dim layer) |
| pause | `pause_build` | sideways phone | 125% | build list | `Rank 5` | 1 of 1 | 11.8 of 11.8 pt | 100% |
| pause | `pause_focus_tab` | upright phone | 125% | build list | `—` | 1 of 1 | 1.5 of 1.5 pt of its own ink | 100% |
| pause | `pause_focus_tab` | upright phone | 125% | build list | `Damage dealt` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| pause | `pause_focus_tab` | sideways phone | 100% | build list | `Evolves with Gilded Spurs` | 1 of 1 | 9.5 of 9.5 pt | 100% |
| pause | `pause_stats` | upright phone | 100% | stats list | `Revives left` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| pause | `pause_stats` | upright phone | 100% | stats list | `0` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| pause | `pause_stats` | iPad | 125% | stats list | `Banishes left` | 1 of 1 | 16.9 of 16.9 pt | 100% |
| pause | `pause_stats` | iPad | 125% | stats list | `1` | 1 of 1 | 18.3 of 18.3 pt | 100% |
| pause | `pause_stats` | iPad | 150% | stats list | `Chest luck bonus` | 2 of 2 | 20.3 of 20.3 pt | 100% |
| pause | `pause_stats` | iPad | 150% | stats list | `0 percentage points` | 2 of 2 | 21.6 of 21.6 pt | 100% |
| pause | `pause_stats` | computer | 125% | stats list | `Rerolls left` | 1 of 1 | 17.4 of 25.4 px | 68% |
| pause | `pause_stats` | computer | 125% | stats list | `1` | 1 of 1 | 19.1 of 28.1 px | 68% |
| restart_confirm | `restart_confirm` | sideways phone | 125% | build list | `Rank 5` | 1 of 1 | 11.8 of 11.8 pt | 100% (under the dim layer) |

### results (60)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| defeat | `defeat_boss_ring` | sideways phone | 125% | results list | `–` | 1 of 1 | 1.5 of 1.5 pt of its own ink | 100% |
| defeat | `defeat_boss_ring` | sideways phone | 125% | results list | `–` | 1 of 1 | 1.5 of 1.5 pt of its own ink | 100% |
| defeat | `defeat_boss_ring` | sideways phone | 150% | results list | `–` | 1 of 1 | 1.8 of 1.8 pt of its own ink | 100% |
| defeat | `defeat_boss_ring` | sideways phone | 150% | results list | `–` | 1 of 1 | 1.8 of 1.8 pt of its own ink | 100% |
| defeat | `defeat_focus_retry` | iPad | 150% | damage rows list | `4,483` | 1 of 1 | 12.6 of 21.6 pt | 58% |
| defeat | `defeat_focus_retry` | iPad | 150% | damage rows list | `17 DPS` | 1 of 1 | 10.2 of 16.2 pt | 63% |
| defeat | `defeat_later` | upright phone | 100% | results list | `9,004` | 1 of 1 | 8.8 of 10.8 pt | 82% |
| defeat | `defeat_later` | upright phone | 100% | results list | `Knight's Lance` | 1 of 1 | 8.8 of 10.8 pt | 82% |
| defeat | `defeat_later` | upright phone | 100% | results list | `24 DPS` | 1 of 1 | 6.1 of 8.1 pt | 75% |
| defeat | `defeat_later` | iPad | 150% | damage rows list | `4,483` | 1 of 1 | 12.6 of 21.6 pt | 58% |
| defeat | `defeat_later` | iPad | 150% | damage rows list | `17 DPS` | 1 of 1 | 10.2 of 16.2 pt | 63% |
| defeat | `defeat_lord_ring` | sideways phone | 100% | results list | `71,354` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 100% | results list | `Spiked Flail` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 125% | results list | `71,354` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 125% | results list | `Spiked Flail` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 125% | results list | `76 DPS` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| defeat | `defeat_lord_ring` | sideways phone | 150% | results list | `Greatsword` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| defeat | `defeat_lord_ring` | iPad | 150% | damage rows list | `65,693` | 1 of 1 | 14.6 of 21.6 pt | 68% |
| defeat | `defeat_lord_ring` | iPad | 150% | damage rows list | `72 DPS` | 1 of 1 | 12.2 of 16.2 pt | 75% |
| defeat | `defeat_standard` | sideways phone | 100% | results list | `4,483` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_standard` | sideways phone | 100% | results list | `Frost Horn` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_standard` | sideways phone | 100% | results list | `17 DPS` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| defeat | `defeat_standard` | computer | 150% | damage rows list | `2,609` | 1 of 1 | 33.1 of 33.1 px | 100% |
| defeat | `defeat_standard` | computer | 150% | damage rows list | `Censer` | 1 of 1 | 38.5 of 38.5 px | 100% |
| defeat | `defeat_standard` | computer | 150% | damage rows list | `8 DPS` | 1 of 1 | 26.4 of 26.4 px | 100% |
| defeat | `defeat_weapon_revealed` | sideways phone | 100% | results list | `9,004` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| defeat | `defeat_weapon_revealed` | sideways phone | 100% | results list | `Knight's Lance` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| victory | `victory_first_clear` | upright phone | 150% | results list | `+1,250` | 1 of 1 | 18.9 of 18.9 pt | 100% |
| victory | `victory_first_clear` | sideways phone | 125% | damage rows list | `13,277` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_first_clear` | sideways phone | 125% | damage rows list | `Blight Curse` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_first_clear` | sideways phone | 125% | damage rows list | `31 DPS` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| victory | `victory_focus_next_level` | sideways phone | 125% | damage rows list | `13,277` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_focus_next_level` | sideways phone | 125% | damage rows list | `Blight Curse` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_focus_next_level` | sideways phone | 125% | damage rows list | `31 DPS` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| victory | `victory_lord_unlocks` | sideways phone | 100% | results list | `91,590` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| victory | `victory_lord_unlocks` | sideways phone | 100% | results list | `Fireball` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| victory | `victory_lord_unlocks` | sideways phone | 100% | results list | `93 DPS` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| victory | `victory_lord_unlocks` | sideways phone | 150% | results list | `100,025` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| victory | `victory_lord_unlocks` | sideways phone | 150% | results list | `Greatsword` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| victory | `victory_unopened_chests` | upright phone | 100% | damage rows list | `18,059` | 1 of 1 | 5.8 of 10.8 pt | 54% |
| victory | `victory_unopened_chests` | upright phone | 100% | damage rows list | `Fireball` | 1 of 1 | 5.8 of 10.8 pt | 54% |
| victory | `victory_unopened_chests` | upright phone | 100% | damage rows list | `31 DPS` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| victory | `victory_unopened_chests` | upright phone | 125% | results list | `+1,310` | 1 of 1 | 16.9 of 18.9 pt | 89% |
| victory | `victory_unopened_chests` | sideways phone | 125% | damage rows list | `13,277` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_unopened_chests` | sideways phone | 125% | damage rows list | `Blight Curse` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_unopened_chests` | sideways phone | 125% | damage rows list | `31 DPS` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| victory | `victory_weapon_revealed` | upright phone | 100% | results list | `38,077` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_weapon_revealed` | upright phone | 100% | results list | `Longbow` | 1 of 1 | 6.8 of 10.8 pt | 63% |
| victory | `victory_weapon_revealed` | upright phone | 100% | results list | `65 DPS` | 1 of 1 | 4.1 of 8.1 pt | 51% |
| victory | `victory_weapon_revealed` | sideways phone | 100% | results list | `22,095` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| victory | `victory_weapon_revealed` | sideways phone | 100% | results list | `Greatsword` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| victory | `victory_weapon_revealed` | sideways phone | 125% | results list | `22,095` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_weapon_revealed` | sideways phone | 125% | results list | `Greatsword` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| victory | `victory_weapon_revealed` | sideways phone | 125% | results list | `37 DPS` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| victory | `victory_weapon_revealed` | computer | 125% | damage rows list | `4,066` | 1 of 1 | 22.1 of 28.1 px | 79% |
| victory | `victory_weapon_revealed` | computer | 125% | damage rows list | `Censer` | 1 of 1 | 25.5 of 33.5 px | 76% |
| victory | `victory_weapon_revealed` | computer | 125% | damage rows list | `14 DPS` | 1 of 1 | 18.0 of 22.0 px | 82% |
| victory | `victory_weapon_revealed` | computer | 150% | damage rows list | `11,007` | 1 of 1 | 26.1 of 33.1 px | 79% |
| victory | `victory_weapon_revealed` | computer | 150% | damage rows list | `Frost Horn` | 1 of 1 | 29.5 of 38.5 px | 77% |
| victory | `victory_weapon_revealed` | computer | 150% | damage rows list | `20 DPS` | 1 of 1 | 21.4 of 26.4 px | 81% |

### title (2)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| abandon_confirm | `abandon_and_ride` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 10.1 of 10.1 pt | 100% (under the dim layer) |
| abandon_confirm | `abandon_and_ride` | upright phone | 125% | pickers | `Knight's Lance` | 2 of 2 | 5.1 of 10.1 pt | 51% (under the dim layer) |

### land_view (32)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| land_view | `featured_event_others` | upright phone | 150% | level panel rows | `10:00` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `featured_event_others` | iPad | 150% | level panel rows | `05:00` | 1 of 1 | 23.0 of 23.0 pt | 100% |
| land_view | `featured_event_others_ambush` | upright phone | 125% | level panel rows | `Dread Fox Plunder-Rider` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| land_view | `featured_event_others_ambush` | upright phone | 125% | level panel rows | `07:00` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| land_view | `featured_event_others_ambush` | upright phone | 150% | level panel rows | `Dread Battlement Gargoyle` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| land_view | `featured_event_others_new_foes` | upright phone | 150% | level panel rows | `10:00` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `focus_seal` | upright phone | 125% | level panel rows | `LENGTH 10:00` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| land_view | `focus_seal` | upright phone | 150% | level panel rows | `Giant Battering Rammer` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| land_view | `focus_seal` | sideways phone | 150% | level panel rows | `03:30` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `focus_seal_start` | upright phone | 125% | level panel rows | `LENGTH 10:00` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| land_view | `focus_seal_start` | upright phone | 150% | level panel rows | `Giant Battering Rammer` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| land_view | `level_after_abandon` | upright phone | 125% | level panel rows | `LENGTH 10:00` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| land_view | `level_after_abandon` | upright phone | 150% | level panel rows | `Giant Battering Rammer` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| land_view | `level_after_abandon` | sideways phone | 150% | level panel rows | `03:30` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `level_after_abandon` | iPad | 125% | level panel rows | `LENGTH 10:00` | 1 of 1 | 16.9 of 16.9 pt | 100% |
| land_view | `level_after_abandon` | computer | 150% | level panel rows | `LENGTH 10:00` | 1 of 1 | 30.4 of 30.4 px | 100% |
| land_view | `level_cleared` | sideways phone | 125% | level panel rows | `10:00` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| land_view | `level_cleared` | sideways phone | 150% | level panel rows | `07:00` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `level_open` | upright phone | 125% | level panel rows | `LENGTH 10:00` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| land_view | `level_open` | upright phone | 150% | level panel rows | `Giant Battering Rammer` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| land_view | `level_open` | sideways phone | 150% | level panel rows | `03:30` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `lord_level_best_bar` | upright phone | 125% | level panel rows | `LENGTH 15:00` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| land_view | `lord_level_best_bar` | upright phone | 150% | level panel rows | `Dread Hollow Sentinel` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| land_view | `lord_level_best_bar` | sideways phone | 100% | level panel rows | `LENGTH 15:00` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| land_view | `lord_level_best_bar` | sideways phone | 125% | level panel rows | `Dread Hollow Sentinel` | 2 of 2 | 13.5 of 13.5 pt | 100% |
| land_view | `lord_level_best_bar` | sideways phone | 150% | level panel rows | `05:00` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `lord_level_best_bar` | iPad | 150% | level panel rows | `Dread Hollow Sentinel` | 2 of 2 | 20.3 of 20.3 pt | 100% |
| land_view | `lord_level_no_bar` | upright phone | 150% | level panel rows | `Dread Siege-Breaker Ogre` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| land_view | `lord_level_no_bar` | sideways phone | 150% | level panel rows | `05:00` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| land_view | `route_fog` | upright phone | 125% | level panel rows | `LENGTH 10:00` | 1 of 1 | 13.5 of 13.5 pt | 100% |
| land_view | `route_fog` | upright phone | 150% | level panel rows | `Giant Battering Rammer` | 2 of 2 | 16.2 of 16.2 pt | 100% |
| land_view | `route_fog` | sideways phone | 150% | level panel rows | `03:30` | 1 of 1 | 17.6 of 17.6 pt | 100% |

### loadout (14)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| loadout | `locked_mount_focus` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| loadout | `locked_mount_focus` | upright phone | 125% | pickers | `Knight's Lance` | 2 of 2 | 5.1 of 10.1 pt | 51% |
| loadout | `picker_scrolled` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| loadout | `picker_scrolled` | upright phone | 125% | pickers | `Knight's Lance` | 2 of 2 | 5.1 of 10.1 pt | 51% |
| loadout | `save_a` | upright phone | 125% | pickers | `Greatsword` | 1 of 1 | 10.1 of 10.1 pt | 100% |
| loadout | `save_a` | upright phone | 125% | pickers | `Knight's Lance` | 2 of 2 | 5.1 of 10.1 pt | 51% |
| outfitter | `focus_tab_grid` | computer | 125% | looks | `Old Legion` | 1 of 1 | 18.0 of 22.0 px | 82% |
| outfitter | `owned_equip` | iPad | 100% | looks | `Old Legion` | 1 of 1 | 8.2 of 12.2 pt | 67% |
| outfitter | `owned_equip` | iPad | 100% | looks | `Winged Helm` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| outfitter | `owned_equip` | computer | 125% | looks | `Old Legion` | 1 of 1 | 18.0 of 22.0 px | 82% |
| outfitter | `tab_dyes` | iPad | 100% | looks | `Blackened finish` | 1 of 1 | 8.2 of 12.2 pt | 67% |
| outfitter | `tab_dyes` | iPad | 100% | looks | `Gilded finish` | 1 of 1 | 8.2 of 12.2 pt | 67% |
| outfitter | `tab_dyes` | computer | 125% | looks | `Forest green and silver` | 1 of 1 | 21.0 of 22.0 px | 95% |
| outfitter | `tab_dyes` | computer | 125% | looks | `Sand and turquoise` | 1 of 1 | 21.0 of 22.0 px | 95% |

### stable (7)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| stable | `earned_mount` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 16.6 of 21.6 pt | 77% |
| stable | `horse_cloth` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 16.6 of 21.6 pt | 77% |
| stable | `horse_cloth_stepper` | upright phone | 100% | mounts and mutation preview | `Fire` | 1 of 1 | 9.8 of 10.8 pt | 91% |
| stable | `horse_cloth_stepper` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 16.6 of 21.6 pt | 77% |
| stable | `locked_mount` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 16.6 of 21.6 pt | 77% |
| stable | `mutation_preview` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 16.6 of 21.6 pt | 77% |
| stable | `stall_save_a` | iPad | 150% | mutation rows | `Frost Breath` | 1 of 1 | 16.6 of 21.6 pt | 77% |

### upgrades (14)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| refund_confirm | `refund` | computer | 125% | upgrades list | `ATTACK SPEED` | 2 of 2 | 14.2 of 26.7 px | 53% (under the dim layer) |
| refund_confirm | `refund` | computer | 125% | upgrades list | `2,800` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) |
| refund_confirm | `refund` | computer | 150% | upgrades list | `2,200` | 1 of 1 | 22.3 of 35.8 px | 62% (under the dim layer) |
| upgrades | `first_defeat_buy` | computer | 125% | upgrades list | `ATTACK SPEED` | 1 of 1 | 26.7 of 26.7 px | 100% |
| upgrades | `first_defeat_buy` | computer | 125% | upgrades list | `280` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `first_defeat_buy` | computer | 150% | upgrades list | `220` | 1 of 1 | 22.3 of 35.8 px | 62% |
| upgrades | `longest_value` | computer | 125% | upgrades list | `ATTACK SPEED` | 2 of 2 | 14.2 of 26.7 px | 53% |
| upgrades | `longest_value` | computer | 125% | upgrades list | `2,800` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `refund_none` | computer | 125% | upgrades list | `ATTACK SPEED` | 1 of 1 | 26.7 of 26.7 px | 100% |
| upgrades | `refund_none` | computer | 125% | upgrades list | `280` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `refund_none` | computer | 150% | upgrades list | `220` | 1 of 1 | 22.3 of 35.8 px | 62% |
| upgrades | `short_gold` | computer | 125% | upgrades list | `ATTACK SPEED` | 2 of 2 | 14.2 of 26.7 px | 53% |
| upgrades | `short_gold` | computer | 125% | upgrades list | `2,800` | 1 of 1 | 30.8 of 30.8 px | 100% |
| upgrades | `short_gold` | computer | 150% | upgrades list | `2,200` | 1 of 1 | 22.3 of 35.8 px | 62% |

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

### codex (19)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| codex_achievements | `list_save_a` | sideways phone | 150% | tasks | `Unbroken Oath` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| codex_achievements | `list_save_a` | iPad | 150% | tasks | `Reward:` | 1 of 1 | 12.3 of 18.3 pt | 67% |
| codex_achievements | `list_save_a` | iPad | 150% | tasks | `0 of 9` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| codex_achievements | `list_save_a` | computer | 100% | tasks | `– of 176` | 1 of 1 | 23.0 of 23.0 px | 100% |
| codex_achievements | `list_save_a` | computer | 125% | tasks | `Obsidian Ember dye` | 2 of 2 | 22.0 of 22.0 px | 100% |
| codex_achievements | `list_save_b` | sideways phone | 150% | tasks | `Unbroken Oath` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| codex_achievements | `list_save_b` | iPad | 150% | tasks | `Reward:` | 1 of 1 | 12.3 of 18.3 pt | 67% |
| codex_achievements | `list_save_b` | iPad | 150% | tasks | `0 of 9` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| codex_achievements | `list_save_b` | computer | 100% | tasks | `– of 176` | 1 of 1 | 23.0 of 23.0 px | 100% |
| codex_achievements | `list_save_b` | computer | 125% | tasks | `Obsidian Ember dye` | 2 of 2 | 22.0 of 22.0 px | 100% |
| codex_achievements | `one_done` | iPad | 150% | tasks | `Reward:` | 1 of 1 | 12.3 of 18.3 pt | 67% |
| codex_achievements | `one_done` | iPad | 150% | tasks | `0 of 9` | 1 of 1 | 21.6 of 21.6 pt | 100% |
| codex_achievements | `one_done` | computer | 100% | tasks | `– of 176` | 1 of 1 | 23.0 of 23.0 px | 100% |
| codex_achievements | `one_done` | computer | 125% | tasks | `Obsidian Ember dye` | 2 of 2 | 22.0 of 22.0 px | 100% |
| codex_armoury | `later_reveal` | sideways phone | 150% | detail | `Revealed. Buy it in the Store or Loadout.` | 1 of 2 | 13.2 of 16.2 pt | 82% |
| codex_bestiary | `land_page` | iPad | 125% | bodies | `Briar Thrall` | 1 of 1 | 18.3 of 18.3 pt | 100% |
| codex_bestiary | `land_rule_entry` | sideways phone | 100% | entry words | `LAND RULE` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| codex_bestiary | `land_rule_entry` | sideways phone | 100% | entry words | `Briar Snags` | 1 of 1 | 10.8 of 10.8 pt | 100% |
| codex_bestiary | `lord_entry` | upright phone | 100% | entry | `Phase 1 of 3` | 1 of 1 | 9.5 of 9.5 pt | 100% |

### settings (26)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| settings | `focus_group_tab` | iPad | 100% | display rows | `Guide arrows` | 1 of 1 | 14.6 of 17.6 pt | 83% |
| settings | `focus_group_tab` | iPad | 100% | display rows | `On` | 1 of 1 | 14.6 of 17.6 pt | 83% |
| settings | `focus_group_tab` | iPad | 125% | display rows | `Guide arrows` | 1 of 1 | 15.0 of 21.0 pt | 71% |
| settings | `focus_group_tab` | iPad | 125% | display rows | `On` | 1 of 1 | 15.0 of 21.0 pt | 71% |
| settings | `focus_rail_and_row` | iPad | 100% | display rows | `Guide arrows` | 1 of 1 | 14.6 of 17.6 pt | 83% |
| settings | `focus_rail_and_row` | iPad | 100% | display rows | `On` | 1 of 1 | 14.6 of 17.6 pt | 83% |
| settings | `focus_rail_and_row` | iPad | 125% | display rows | `Guide arrows` | 1 of 1 | 15.0 of 21.0 pt | 71% |
| settings | `focus_rail_and_row` | iPad | 125% | display rows | `On` | 1 of 1 | 15.0 of 21.0 pt | 71% |
| settings | `group_controls_computer` | computer | 150% | controls rows | `REMAP KEYS` | 1 of 1 | 30.4 of 30.4 px | 100% |
| settings | `group_display` | iPad | 150% | display rows | `Guide arrows` | 1 of 1 | 24.3 of 24.3 pt | 100% |
| settings | `group_display` | iPad | 150% | display rows | `On` | 1 of 1 | 24.3 of 24.3 pt | 100% |
| settings | `packs_from_pause` | computer | 125% | save rows | `CREDITS` | 1 of 1 | 30.4 of 30.4 px | 100% |
| settings | `packs_restore_answer` | computer | 125% | save rows | `CREDITS` | 1 of 1 | 30.4 of 30.4 px | 100% |
| settings | `packs_restore_running` | iPad | 150% | save rows | `CREDITS` | 1 of 1 | 18.3 of 20.3 pt | 90% |
| settings | `packs_save` | iPad | 150% | save rows | `CREDITS` | 1 of 1 | 18.3 of 20.3 pt | 90% |
| settings | `save_cannot_save` | iPad | 150% | save rows | `CREDITS` | 1 of 1 | 20.3 of 20.3 pt | 100% |
| settings | `save_from_pause` | iPad | 150% | save rows | `CREDITS` | 1 of 1 | 20.3 of 20.3 pt | 100% |
| settings | `save_from_pause` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 30.4 of 30.4 px | 100% |
| settings | `save_no_run` | sideways phone | 100% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_no_run` | sideways phone | 100% | save rows | `DELETE SAVE` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_no_run` | sideways phone | 150% | save rows | `EXPORT SAVE CODE` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_no_run` | sideways phone | 150% | save rows | `IMPORT SAVE CODE` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_no_run` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 30.4 of 30.4 px | 100% |
| settings | `save_read_only` | upright phone | 100% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_read_only` | upright phone | 125% | save rows | `DELETE SAVE` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| settings | `save_read_only` | computer | 150% | save rows | `DELETE SAVE` | 1 of 1 | 30.4 of 30.4 px | 100% |

### saves (11)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| import_save | `focus_cancel` | upright phone | 150% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% (under the dim layer) |
| save_notices | `cannot_save_banner` | iPad | 150% | display rows | `Damage numbers` | 1 of 1 | 15.3 of 24.3 pt | 63% |
| save_notices | `cannot_save_banner` | iPad | 150% | display rows | `Big hits` | 1 of 1 | 12.6 of 21.6 pt | 58% |
| save_notices | `cannot_save_banner` | computer | 100% | display rows | `Guide arrows` | 1 of 1 | 11.6 of 21.6 px | 54% |
| save_notices | `cannot_save_banner` | computer | 100% | display rows | `On` | 1 of 1 | 11.6 of 21.6 px | 54% |
| save_notices | `controller_lost_menu` | upright phone | 125% | display rows | `On` | 1 of 1 | 7.5 of 13.5 pt | 56% |
| save_notices | `controller_lost_menu` | iPad | 150% | display rows | `Guide arrows` | 1 of 1 | 18.3 of 24.3 pt | 75% |
| save_notices | `controller_lost_menu` | iPad | 150% | display rows | `On` | 1 of 1 | 18.3 of 24.3 pt | 75% |
| save_notices | `other_tab` | upright phone | 100% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| save_notices | `other_tab` | upright phone | 125% | save rows | `DELETE SAVE` | 1 of 1 | 15.9 of 15.9 pt | 100% |
| save_notices | `other_tab` | computer | 150% | save rows | `DELETE SAVE` | 1 of 1 | 30.4 of 30.4 px | 100% |

### packs (12)

| module | moment | shape | size | window | the words | line | shown of cap | share |
|---|---|---|---|---|---|---|---|---|
| pack_page | `long_pack` | upright phone | 100% | contents | `BANNER` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| pack_page | `long_pack` | upright phone | 100% | contents | `CARD FRAME` | 1 of 1 | 8.1 of 8.1 pt | 100% |
| pack_page | `opened_with_controller` | upright phone | 150% | contents | `DYE` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| pack_page | `thing_in_focus` | upright phone | 150% | contents | `DYE` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| packs | `store_not_reached` | upright phone | 100% | packs | `Owned` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| packs | `store_not_reached` | sideways phone | 100% | packs | `Owned` | 1 of 1 | 12.2 of 12.2 pt | 100% |
| packs | `store_not_reached` | sideways phone | 100% | packs | `SAMPLE` | 1 of 1 | 14.2 of 16.2 pt | 88% |
| packs | `store_not_reached` | sideways phone | 125% | packs | `Owned` | 1 of 1 | 14.9 of 14.9 pt | 100% |
| packs | `store_not_reached` | sideways phone | 125% | packs | `SAMPLE` | 1 of 1 | 16.2 of 16.2 pt | 100% |
| packs | `store_not_reached` | sideways phone | 150% | packs | `Sample only. Not a real pack.` | 1 of 1 | 12.2 of 14.2 pt | 86% |
| packs | `store_not_reached` | sideways phone | 150% | packs | `Owned` | 1 of 1 | 17.6 of 17.6 pt | 100% |
| packs | `store_not_reached` | sideways phone | 150% | packs | `SAMPLE` | 1 of 1 | 16.2 of 16.2 pt | 100% |


## At a place scrolled further: listed apart, not counted

### pause (5)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| pause | `pause_final_scrolled` | upright phone | 150% | build list | `Rank 2` | 1 of 1 | 0.0 of 14.2 pt | 0%; tops show 0.1 | between, 192 of 445.5 | sliver |
| pause | `pause_final_scrolled` | sideways phone | 150% | build list | `Rank 2` | 1 of 1 | 14.2 of 14.2 pt | 100% | between, 201 of 440 | stands |
| pause | `pause_upright_scrolled` | upright phone | 100% | build list | `Gilded Spurs` | 1 of 1 | 6.8 of 10.8 pt | 63% | between, 200 of 706 | stands |
| pause | `pause_upright_scrolled` | upright phone | 125% | build list | `Evolves with Quiver` | 1 of 1 | 1.3 of 11.8 pt | 11% | between, 367.5 of 1263 | sliver |
| pause | `pause_upright_scrolled` | upright phone | 150% | build list | `Evolves with Fletching` | 1 of 2 | 14.2 of 14.2 pt | 100% | between, 565 of 2285.5 | stands |

### loadout (13)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| outfitter | `focus_tab_grid` | upright phone | 100% | looks | `Lion Knight` | 1 of 1 | 9.5 of 9.5 pt | 100% | between, 118 of 419 | stands |
| outfitter | `focus_tab_grid` | upright phone | 100% | looks | `Raven Knight` | 1 of 1 | 9.5 of 9.5 pt | 100% | between, 118 of 419 | stands |
| outfitter | `locked_look` | upright phone | 150% | looks | `Winged Helm` | 1 of 1 | 10.2 of 14.2 pt | 72% | between, 685 of 1046 | stands |
| outfitter | `locked_look` | iPad | 100% | looks | `Crown of Swords` | 1 of 1 | 12.2 of 12.2 pt | 100% | between, 74 of 280 | stands |
| outfitter | `locked_look` | iPad | 100% | looks | `Crowned Marshal` | 1 of 1 | 12.2 of 12.2 pt | 100% | between, 74 of 280 | stands |
| outfitter | `locked_look` | iPad | 150% | looks | `Winged Helm` | 1 of 1 | 18.3 of 18.3 pt | 100% | between, 853 of 1346 | stands |
| outfitter | `locked_look` | computer | 125% | looks | `Crown of Swords` | 1 of 1 | 19.0 of 22.0 px | 86% | between, 73 of 360.5 | stands |
| outfitter | `locked_look` | computer | 125% | looks | `Crowned Marshal` | 1 of 1 | 19.0 of 22.0 px | 86% | between, 73 of 360.5 | stands |
| outfitter | `owned_equip` | iPad | 150% | looks | `Lion Knight` | 1 of 1 | 9.3 of 18.3 pt | 51% | between, 610 of 1346 | stands |
| outfitter | `tab_dyes` | iPad | 125% | looks | `Forest green and silver` | 1 of 1 | 8.2 of 15.2 pt | 54% | between, 264 of 1490 | stands |
| outfitter | `tab_dyes` | iPad | 150% | looks | `Forest green and silver` | 1 of 1 | 9.3 of 18.3 pt | 51% | between, 446 of 1756 | stands |
| outfitter | `tab_dyes` | computer | 150% | looks | `Forest green and silver` | 2 of 2 | 13.4 of 26.4 px | 51% | between, 137 of 1344.5 | stands |
| outfitter | `tab_dyes` | computer | 150% | looks | `Sand and turquoise` | 2 of 2 | 13.4 of 26.4 px | 51% | between, 137 of 1344.5 | stands |

### stable (5)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| stable | `focus_tile_row_b` | upright phone | 100% | mounts and mutation preview | `Frost` | 1 of 1 | 5.8 of 10.8 pt | 54% | between, 205 of 488 | stands |
| stable | `focus_tile_row_b` | sideways phone | 125% | mounts and mutation preview | `Frost` | 1 of 1 | 11.5 of 13.5 pt | 85% | between, 294 of 660 | stands |
| stable | `mutation_preview` | upright phone | 100% | mounts and mutation preview | `Steel` | 1 of 1 | 5.8 of 10.8 pt | 54% | between, 94 of 440 | stands |
| stable | `mutation_preview` | sideways phone | 100% | mounts and mutation preview | `Forged Plate` | 1 of 1 | 5.8 of 10.8 pt | 54% | between, 169.5 of 509.5 | stands |
| stable | `mutation_preview` | sideways phone | 125% | mounts and mutation preview | `Steel` | 1 of 1 | 7.5 of 13.5 pt | 56% | between, 199 of 647 | stands |

### upgrades (11)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| refund_confirm | `refund_with_saved_run` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 18.3 of 35.8 px | 51% (under the dim layer) | between, 790.5 of 1935.5 | stands |
| upgrades | `focus_row_buy` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 18.3 of 35.8 px | 51% | between, 790.5 of 1935.5 | stands |
| upgrades | `forge_save_a` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 18.3 of 35.8 px | 51% | between, 790.5 of 1935.5 | stands |
| upgrades | `longest_value` | computer | 150% | upgrades list | `2,800` | 1 of 1 | 18.3 of 35.8 px | 51% | between, 154.5 of 1935.5 | stands |
| upgrades | `maxed_and_owned` | sideways phone | 100% | upgrades list | `REVIVE` | 1 of 1 | 10.8 of 10.8 pt | 100% | between, 441 of 667 | stands |
| upgrades | `maxed_and_owned` | sideways phone | 100% | upgrades list | `15,000` | 1 of 1 | 12.2 of 12.2 pt | 100% | between, 441 of 667 | stands |
| upgrades | `maxed_and_owned` | iPad | 100% | upgrades list | `CHEST REDRAW` | 1 of 1 | 14.9 of 14.9 pt | 100% | between, 532 of 599 | stands |
| upgrades | `maxed_and_owned` | iPad | 100% | upgrades list | `Owned` | 1 of 1 | 16.2 of 16.2 pt | 100% | between, 532 of 599 | stands |
| upgrades | `maxed_and_owned` | iPad | 125% | upgrades list | `CHEST REDRAW` | 1 of 1 | 9.3 of 18.3 pt | 51% | between, 532.5 of 621.5 | stands |
| upgrades | `maxed_and_owned` | iPad | 125% | upgrades list | `Owned` | 1 of 1 | 10.6 of 19.6 pt | 54% | between, 532.5 of 621.5 | stands |
| upgrades | `single_selected` | computer | 150% | upgrades list | `6,000` | 1 of 1 | 32.3 of 35.8 px | 90% | between, 1612 of 1935.5 | stands |

### store (46)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| buy_confirm | `focus_trap` | iPad | 150% | stock | `400` | 1 of 1 | 19.0 of 23.0 pt | 83% (under the dim layer) | between, 240.5 of 275.5 | stands |
| buy_confirm | `found_weapon_over_store` | sideways phone | 150% | stock | `400` | 1 of 1 | 9.6 of 17.6 pt | 54% (under the dim layer) | between, 287.5 of 313.5 | stands |
| buy_confirm | `found_weapon_over_store` | iPad | 150% | stock | `400` | 1 of 1 | 23.0 of 23.0 pt | 100% (under the dim layer) | between, 100 of 111.5 | stands |
| buy_confirm | `look` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% (under the dim layer) | between, 544.5 of 927.5 | stands |
| buy_confirm | `look` | sideways phone | 125% | stock | `800` | 1 of 1 | 7.9 of 14.9 pt | 53% (under the dim layer) | between, 548 of 934.5 | stands |
| buy_confirm | `look` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) | between, 1402 of 2831 | stands |
| buy_confirm | `look` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% (under the dim layer) | between, 1402 of 2831 | stands |
| buy_confirm | `look` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% (under the dim layer) | between, 1327.5 of 2136.5 | stands |
| buy_confirm | `upgrade_rank` | computer | 150% | upgrades list | `2,000` | 1 of 1 | 18.3 of 35.8 px | 51% (under the dim layer) | between, 790.5 of 1935.5 | stands |
| store | `focus_tab_stock_buy` | sideways phone | 150% | stock | `1,500` | 1 of 1 | 9.6 of 17.6 pt | 54% | between, 639.5 of 1158.5 | stands |
| store | `focus_tab_stock_buy` | iPad | 125% | stock | `ACHIEVEMENT` | 1 of 1 | 13.5 of 13.5 pt | 100% | between, 697.5 of 1027.5 | stands |
| store | `focus_tab_stock_buy` | iPad | 150% | stock | `Winged Helm` | 1 of 1 | 21.6 of 21.6 pt | 100% | between, 805.5 of 1297.5 | stands |
| store | `focus_tab_stock_buy` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `focus_tab_stock_buy` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `focus_tab_stock_buy` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `item_owned` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% | between, 544.5 of 927.5 | stands |
| store | `item_owned` | sideways phone | 125% | stock | `800` | 1 of 1 | 7.9 of 14.9 pt | 53% | between, 548 of 934.5 | stands |
| store | `item_owned` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `item_owned` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `item_owned` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `item_short_gold` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% | between, 544.5 of 927.5 | stands |
| store | `item_short_gold` | sideways phone | 125% | stock | `800` | 1 of 1 | 7.9 of 14.9 pt | 53% | between, 548 of 934.5 | stands |
| store | `item_short_gold` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `item_short_gold` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `item_short_gold` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `new_badge` | upright phone | 150% | stock | `400` | 1 of 1 | 17.6 of 17.6 pt | 100% | between, 282 of 298.5 | stands |
| store | `new_badge` | sideways phone | 125% | stock | `400` | 1 of 1 | 8.9 of 14.9 pt | 60% | between, 205 of 229 | stands |
| store | `new_badge` | sideways phone | 150% | stock | `Rune Stones` | 1 of 1 | 16.2 of 16.2 pt | 100% | between, 285 of 333.5 | stands |
| store | `new_badge` | sideways phone | 150% | stock | `NEW` | 1 of 1 | 10.2 of 12.2 pt | 84% | between, 285 of 333.5 | stands |
| store | `preview_turned` | sideways phone | 150% | stock | `1,500` | 1 of 1 | 9.6 of 17.6 pt | 54% | between, 639.5 of 1158.5 | stands |
| store | `preview_turned` | iPad | 125% | stock | `ACHIEVEMENT` | 1 of 1 | 13.5 of 13.5 pt | 100% | between, 697.5 of 1027.5 | stands |
| store | `preview_turned` | iPad | 150% | stock | `Winged Helm` | 1 of 1 | 21.6 of 21.6 pt | 100% | between, 805.5 of 1297.5 | stands |
| store | `preview_turned` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `preview_turned` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `preview_turned` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `tab_armour` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% | between, 544.5 of 927.5 | stands |
| store | `tab_armour` | sideways phone | 125% | stock | `800` | 1 of 1 | 7.9 of 14.9 pt | 53% | between, 548 of 934.5 | stands |
| store | `tab_armour` | computer | 125% | stock | `1,300` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `tab_armour` | computer | 125% | stock | `1,500` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1402 of 2831 | stands |
| store | `tab_armour` | computer | 150% | stock | `Winged Helm` | 1 of 1 | 38.5 of 38.5 px | 100% | between, 1327.5 of 2136.5 | stands |
| store | `tab_dyes` | upright phone | 150% | stock | `250` | 1 of 1 | 17.6 of 17.6 pt | 100% | between, 703.5 of 2223.5 | stands |
| store | `tab_dyes` | computer | 125% | stock | `250` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1051.5 of 3532 | stands |
| store | `tab_dyes` | computer | 125% | stock | `250` | 1 of 1 | 30.8 of 30.8 px | 100% | between, 1051.5 of 3532 | stands |
| store | `tab_weapons` | sideways phone | 150% | stock | `400` | 1 of 1 | 9.6 of 17.6 pt | 54% | between, 287.5 of 313.5 | stands |
| store | `tab_weapons` | iPad | 150% | stock | `400` | 1 of 1 | 23.0 of 23.0 pt | 100% | between, 100 of 111.5 | stands |
| store | `text_size_125` | upright phone | 125% | stock | `800` | 1 of 1 | 10.9 of 14.9 pt | 73% | between, 544.5 of 927.5 | stands |

### codex (2)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| codex_achievements | `list_scrolled` | sideways phone | 125% | tasks | `– of 6` | 1 of 1 | 13.5 of 13.5 pt | 100% | between, 404.5 of 516.5 | stands |
| codex_achievements | `one_done` | sideways phone | 150% | tasks | `All Six Ablaze` | 1 of 1 | 8.2 of 16.2 pt | 51% | between, 396.5 of 710.5 | stands |

### settings (6)

| module | moment | shape | size | window | the words | line | shown of cap | share | place of the list | reads |
|---|---|---|---|---|---|---|---|---|---|---|
| settings | `packs_restore_answer` | computer | 150% | save rows | `CREDITS` | 1 of 1 | 17.9 of 30.4 px | 59% | between, 77 of 140 | stands |
| settings | `packs_restore_running` | sideways phone | 150% | save rows | `CREDITS` | 1 of 1 | 15.9 of 15.9 pt | 100% | between, 99.5 of 112 | stands |
| settings | `slider_forced_zero` | upright phone | 125% | display rows | `Reduce motion` | 2 of 2 | 8.2 of 16.2 pt | 51% | between, 87 of 655.5 | stands |
| settings | `text_size_125` | upright phone | 125% | display rows | `Graphics quality` | 1 of 1 | 16.2 of 16.2 pt | 100% | between, 439.5 of 627.5 | stands |
| settings | `text_size_125` | sideways phone | 125% | display rows | `Graphics quality` | 1 of 1 | 9.2 of 16.2 pt | 57% | between, 399 of 486 | stands |
| settings | `text_size_125` | sideways phone | 125% | display rows | `High` | 1 of 1 | 7.5 of 13.5 pt | 56% | between, 399 of 486 | stands |
