# Look ruling (G2R-13): what it touches in the library

Owner: `/root/layout_library_builder`. Written Mon Nov 30, 2026, 9:25 PM MT (my clock; about 6 minutes behind the lead's).
For `/root`, on its mail of 9:12 PM MT. Nothing here is live: no stamp, no render.
Labels: MEASURED (by me, on what is named), STATED (file and line), UNKNOWN, PROPOSAL (mine).

## 1. Named sizes and type roles a look ruling would touch, and what moves with each

Where the numbers live. STATED `dk/shapes.py` lines 30 to 46: the sizes of controls are read from the tool's
`rules.json` (owner: the compose tool builder). Lines 52 to 85: the other sizes (`_SIZES`), mine. Lines 89 to 113:
the type scale (`_TYPE`), mine. Line 120: the roles that do not grow with the Text size (`FIXED`).

The tool tests a control's size as "this size or more"; another size is a NOTE, not a MISS (STATED `SCHEMA.md`
lines 157 to 158). So a button drawn higher than its standard passes today, with a note per button. To make a
higher size the standard, or to add a `hero` kind as a role of its own, `rules.json` changes (the tool builder's
file) in the same stamp.

Counts under "who names it": how many of the 49 screen modules name the value themselves (MEASURED by me with a
search of `screens/*.py`, 9:15 PM). Those modules follow a new value by name; their own sums (heights of rooms)
must still be run again.

### 1a. Sizes

| name | today (upright, sideways, iPad, computer) | read from | what moves with it | who names it |
|---|---|---|---|---|
| `main_h`, `main_min_w` | 56, 52, 56, 78; 120 (168) | `rules.json` `primary` | `w.button('main')`, `chrome.dock` and its stack step, `chrome.prompt`, `chrome.skip`; the rivets and the word's room (they scale with the height: 6. below) | 17 |
| `main_max_w` | 361, 272, 320, 448 | mine | the widest a lone main button is drawn (`chrome.dock(lone=True)`) | 4 |
| `second_h` | 52, 52, 52, 73 | `rules.json` `secondary` | second, danger and warn buttons, `chrome.dock`, `chrome.prompt`, `chrome.skip` (2.4 times as wide as high), the level up tools | 15 |
| `small_h`, `small_min_w` | 40, 40, 40, 56; 64 (90) | `rules.json` `small` | small buttons; the row a small button stands in (`row_h`, `row_plate_h`: at least the button and twice `row_in`) | 3 |
| `tab_h`, `tab_min_w`, `tab_pad` | 52, 52, 52, 73; 88; 16 | `rules.json` `tab`; mine | `w.tabs`, `w.tab_row_h`; the body under a tab row | 0 (library only) |
| `row_h` | 52 (73) | `rules.json` `row` | setting rows, `w.row_plate`, result rows, list cells | 11 |
| `iconbox`, `header_h` | 48 (67) | `rules.json`; mine | Back, gear, Pause; the header's row and so `.body` of every menu screen | 6 |
| `chip_h`, `pill_h`, `badge_h` | 32/32/36/45; 28/28/32/40; 20/20/24/28 | `rules.json`; mine | chips rows; the wallet pill, counters; badges (a badge grows with the Text size) | 1, 6, 3 |
| `strip_h` | 32, 28, 36, 40 | mine | `w.section_strip`, `w.strip_h` (grows with the Text size) | 0 |
| `title_plate_w`, `title_plate_h` | 329/360/480/560; 56/48/72/88 | mine | `chrome.title_banner`, `title_banner_h`: the room left under it on Level up, Chest, Evolve, results | 0 |
| `crest_w`, `crest_h` | 255/200/300/420; 67/53/80/110 | mine | `chrome.title_banner`, `w.panel(crest=True)`, `chrome.side_panel(crest=True)`, the title lettering block (`w.title_block`); the room each gives back | 3, 5 |
| `slot_s` | 36, 32, 40, 50 | mine | `w.build_strip` (cells, columns, height), the damage rows of Victory and Defeat | 1 |
| `pip`, `pip_l` | 8/8/10/12; 14/14/16/20 | mine | `w.pips`, `w.pips_w`; a card's and a row's width where pips stand beside a price | 4, 1 |
| `stat_h` | 56, 48, 60, 84 | mine | `w.stat_plate`, `w.stat_h` | 0 |
| `art_min` | 48 (67) | mine | the least picture of a card (`w.choice_fit` gives room up down to it), the prompt's art slot | 8 |
| `divider_h` | 18, 18, 20, 24 | mine | `w.divider`, the title block | 5 |
| `seal`, `node_max`, `node_badge` | 52 (73); 56/56/64/90; 20/20/24/28 | `rules.json`; mine | `w.node`, the world map and land view paths | 3, 1 |
| `pad`, `pad_s`, `gap` | 12/10/14/20; 8 (11); 8 (11) | mine; `rules.json` `gap_min` | nearly every sum in the library and in 31 to 35 modules; the frame rule (`frame_in` = band + a quarter of `pad_s`), the rivets' air (`pad_s`), the ring's room | 35, 32, 31 |
| `panel_in`, `card_floor` | 19/19/20/28; 8/8/10/14 | mine (G2R-7, G2R-9) | panels' and cards' insets; both are floors that G2R-6, 7, 9 fixed | 13, 0 |

PROPOSAL: do not rule `pad`, `pad_s`, `gap`, `panel_in`, `card_floor` in the look ruling unless a measurer shows a
clear miss. They carry G2R-5 to G2R-11; a change moves every screen at once and the floors with them.

### 1b. Type roles

| role | today (upright, sideways, iPad, computer) | grows with Text size | what moves with it | who names it |
|---|---|---|---|---|
| `display` | 48, 32, 40, 56 | no | the banner's word, the title block, PAUSED and the like; the banner picks `display`, `title`, `head` by fit | 7 |
| `title` | 28, 28, 28, 39 | no | the header's title (`title`, then `head`, then `name`, then a row of its own); so `.body` | 11 |
| `head` | 22 (31) | no | panel and prompt titles, section heads, `title_banner(short=True)`; heights of `chrome.prompt` and `w.panel` | 16 |
| `heading` | 22 (31) | yes | mixed case headings inside a view | 3 |
| `name` | 18 (25) | yes | names on cards, tiles, rows: `w.card_h`, `w.card_words_h`, `w.row_plate_h`, `w.grid_cols`, `w.choice_fit` | 27 |
| `number`, `count`, `value` | 18 (25); 16 (22); 15 (21) | yes | stat plates, prices, pills (`pill_h` grows to hold `count`), the stepper's value | 5, 12, 3 |
| `label`, `body`, `small`, `fine` | 16 (22); 16 (22); 14 (20); 12 (18) | yes | setting rows, prompts, card lines, captions and legends: every `_h` call; at 150% each is half as large again | 11, 9, 26, 14 |
| `button`, `button2`, `button_s` | 19 (27); 17 (24); 15 (21) | no | the word of a main, a second and danger, a small button; `w.button_w`, `w.button_holds`, `w.buttons_step` (the cure order of G2R-5), `chrome.dock`'s step | 1, 2, 0 |
| `tab`, `chip`, `badge`, `mark` | 15 (21); 15 (21); 12 (18); 16 (22) | tab and mark no; chip and badge yes | `w.tabs` (a row may step to 14 or 13: `rules.json` `tab_label_sizes_pt`, the tool's check), chips, badges, a node's number | 6, 1, 2, 2 |
| `hud`, `hud_clock`, `hud_name`, `hud_tag` | 14/14/18/25; 22/22/28/40; 14/14/16/22; 12 (18) | no | the HUD (`dk/hud.py`, the HUD writer's) | 13 |

What a new size of a role does by itself, with no other change: every part that asks `S.t.<role>`, `S.line_h`,
`width_of` or `fits` follows; the rooms the writers cut with the `_h` calls follow; a module that typed a height
sum of its own with the named values follows; a module that typed a bare number does not (the last
`python3 -m dk.uses` run lists them in `dk/LIBRARY-2-NOTES.md` section 4).

What does not follow by itself: a view whose parts fill its height exactly (the sideways phone: design box 357 pt
high). There the library stops with a `LayoutError` or steps a ladder; each such stop is a writer's arrangement to
change, not a number.

## 2. Kit pieces scaled to their height: the largest height at the piece's own pixels

MEASURED by me, 9:20 PM MT, from `size` in `parts/parts.json` (loaded 9:16 PM by the tool builder): largest height
in pt = the piece's height in px divided by the shape's px per pt (3 on both phones, 2 on the iPad, 1 on the
computer). The tool writes a line `LOOK: picture drawn above its own pixels` over that (STATED `compose.py` lines
603 to 606, RULINGS-5 L14: asked 1.00 or less). It is a note, not a MISS.

Plates (scaled whole to the box's height; the middle is cropped from the run, so the longest plate at a height is
the piece's length at that scale; longer is mirrored and noted):

| piece | px, w by h | named height today (upright, sideways, iPad, computer) | largest height at own pixels: phones, iPad, computer | longest at that height on a phone |
|---|---|---|---|---|
| `button.gold` | 2020 by 202 | `main_h` 56, 52, 56, 78 | 67.3, 101, 202 | 673 pt |
| `button.iron` (danger and warn are copies) | 1983 by 179 | `second_h` 52, 52, 52, 73 | 59.7, 89.5, 179 | 661 |
| `button.small` iron, gold | 1473 by 221 | `small_h` 40, 40, 40, 56 | 73.7, 110.5, 221 | 491 |
| `tab` unselected, selected | 1413 by 192, 191 | `tab_h` 52, 52, 52, 73 | 63.7, 95.5, 191 | 471 |
| `chip` | 1246 by 208, 209 | `chip_h` 32, 32, 36, 45 | 69.3, 104, 208 | 415 |
| `header.plate` | 2078 by 213 | `title_plate_h` 56, 48, 72, 88 | 71, 106.5, 213 | 693 |
| `header.bar` | 734 by 390 | the header's bar | 130, 195, 390 | 245 (mirrored beyond, as today) |
| `pill.dark` | 1342 by 200 | `pill_h` 28, 28, 32, 40 | 66.7, 100, 200 | 447 |
| `badge` iron, gold | 1498 by 180, 179 | `badge_h` 20, 20, 24, 28 | 59.7, 89.5, 179 | 499 |
| `section.strip` iron, gold | 2078 by 214 | `strip_h` 32, 28, 36, 40 | 71.3, 107, 214 | 693 |
| `plate.stat` | 2078 by 229 | `stat_h` 56, 48, 60, 84 | 76.3, 114.5, 229 | 693 |
| `stepper.plate` | 2080 by 236 | `stepper_h` 40, 40, 44, 56 | 78.7, 118, 236 | 693 |
| `ribbon.red` | 2077 by 217 | none | 72.3, 108.5, 217 | 692 |
| `banner.danger` | 1478 by 225 | none | 75, 112.5, 225 | 493 |
| `plaque.land` | 1523 by 210 | none | 70, 105, 210 | 508 |
| `plate.pointed` | 791 by 205 | none | 68.3, 102.5, 205 | 264 |
| `key.wide` | 924 by 211 | `cap_h` 24, 24, 28, 34 | 70.3, 105.5, 211 | 308 |

Pieces (scaled whole into the box):

| piece | px, w by h | named size today | largest at own pixels, w by h in pt: phones; iPad; computer |
|---|---|---|---|
| `panel.crest` | 1628 by 429 | `crest_w` by `crest_h` 255 by 67, 200 by 53, 300 by 80, 420 by 110 | 543 by 143; 814 by 214.5; 1628 by 429 |
| `divider` | 1393 by 211 | `divider_h` 18, 18, 20, 24 | 464 by 70; 696 by 105.5; 1393 by 211 |
| `slot` | 414 by 414 | `slot_s` 36, 32, 40, 50 | 138; 207; 414 |
| `well.art` (the picture tile) | 564 by 540 | `art_min` 48 (67) at least | 188 by 180; 282 by 270; 564 by 540 |
| `button.iconbox` | 287 by 287 | `iconbox` 48 (67) | 95.7; 143.5; 287 |
| `seal`; `node.*` | 324 by 329; 350 by 352 | 52 (73); up to 56, 56, 64, 90 | 108; 162; 324. 117; 175; 350 |
| `ring.medallion` | 829 by 841 | none | 276; 414; 829 |
| `pips.*` | about 240 by 240 | `pip` 8 to 12, `pip_l` 14 to 20 | 80; 120; 240 |
| `knob.round`, `toggle.track` | 197 by 199; 394 by 198 | 28 (39); 60 by 32 | 66; 99; 199. 131 by 66; 197 by 99; 394 by 198 |

Frames (corners kept at the frame's `slice_pt`, edges cropped from the runs: not scaled to a height, so a card or
a panel of any height is drawn at its own pixels). Their limit is the band's thickness: px of the corner per pt
of `slice_pt` is 2.9 for `panel.parchment.frame` (already 1.03 times its pixels on a phone), 3.13 for
`card.frame.default`, 3.4 or more for every other frame.

What this means for the references' sizes on a phone (3 px per pt):

- The hero gold button at 86 pt needs 258 px; `button.gold` has 202: drawn 1.28 times its pixels. At its own
  pixels the gold plate stops at 67.3 pt on a phone. The iPad (101 pt) and the computer (202 px) have room.
- An iron button stops at 59.7 pt on a phone: nearly no room over today's 52.
- The title plate stops at 71 pt on a phone (today 56 and 48).
- Everything else in the table has room for a doubling.
- UNKNOWN: whether a slight enlarging (1.2 to 1.3 times) of a plate is seen at a phone's 3 px per pt. A fair
  test is one render of the hero button at 86 pt beside one at 67 pt, looked at 1:1. PROPOSAL: ask the reference
  chat for `button.gold` at 300 px high or more, and `button.iron` at 240 px, as a kit gap either way.

## 4. What I think is wrong or will break a floor (measures by me, 9:15 to 9:22 PM MT, on the live layouts and `dk.measure`)

1. A plate's rivets grow with its height, so a higher button holds less word than it seems. MEASURED with
   `w.button_room` on the upright phone: a hero plate 331 by 86 pt keeps 243.9 pt between its rivets (each end
   takes 43.5 pt). `RIDE` at capitals 36.6 pt (size 54.1) is 136.5 pt wide: holds. `START` 174.9: holds.
   `RIDE OUT` 264.7: does not hold; its largest size there is 49.9 pt (capitals 0.39 of the plate). So `hero`
   needs the fit ladder too, not only the long words.
2. A word sized from its plate holds on a button that takes the pane's whole width, and does not on two side by
   side. MEASURED, upright phone, plates of today's heights: at the full width (361 pt, 298.7 pt between the
   rivets) every button word of the game holds at capitals 0.41 of the plate or more (`Play without saving` 0.41,
   `LEVEL SELECT` 0.54, `NEXT LEVEL` 0.58, `CONTINUE` 0.68). At half the width (176.5 pt, 114 to 117 pt between
   the rivets: the rivets take 61 of the 176.5) the largest capitals are: `BUY` 0.67, `RETRY` 0.46, `START` 0.43,
   `Collect` 0.41, `CANCEL` 0.37, `DISCARD` and `RESTART` 0.33, `RESUME` 0.32, `CONFIRM` 0.31, `SETTINGS` 0.30,
   `ABANDON` 0.29, `UPGRADES` 0.27, `CONTINUE` 0.26, `MAIN MENU` 0.25 as second and 0.22 as main, `DELETE SAVE`
   0.23, `NEXT LEVEL` 0.22. Today's share is 0.23. So a pair on the upright phone either stays near today's size
   or stacks. The references: UNKNOWN to me whether the painted pairs stand side by side at the large size (the
   measurers will show it). PROPOSAL for the ladder of a group: the plate's share; then steps down to today's
   size, one size for the whole group; the cure order of G2R-5 (icons, words, stack) only after that. A lone
   button, or a stack, gets the full share.
3. The buttons' present widths. MEASURED on all 49 modules at 100% (in memory, 0 stops): of 133 main buttons on
   the upright phone 115 hold their word at capitals 0.36 of the plate at the width they have today, of 150
   second buttons 82, of 90 small buttons 45 (sideways phone: 113 of 122, 56 of 149, 49 of 95). Many of those
   widths were made from the word (`w.button_w`), so they grow with it where the row has the room; where it has
   not, the group steps down.
4. The sideways phone's height. Its design box is 357 pt high. A banner, a header with a crest, or a stack of
   higher buttons each takes height that the bodies there do not have (Pause on that shape is already a column
   beside the field). A size ruled from an upright reference must not be copied to the sideways phone by a
   factor: it needs its own measure, and its fit is the first thing I will count.
5. The Text size setting. Roles that grow (`name`, `number`, `label`, `body`, `small`, `fine`, `count`, `chip`,
   `value`, `heading`, `badge`) are drawn 1.5 times as large at 150%. A reference shows 100% only. If a reading
   role is raised to the painted size, the same view must still hold it at 150% (T1 (3): type is never made
   smaller; the library stops). The count at three sizes tells; expect the stops there, on the phones.
6. A header with a crest and a centred title takes more height than today's 48 pt row on every menu screen; with
   G2R-11's 8 pt it comes off every `.body`. On the sideways phone I will give it a short form (PROPOSAL, as
   `title_banner(short=True)` does) unless a reference shows the full one there.
7. Seen in the pictures at the new sizes only: nothing. Every number above is from layouts and font files, not
   from a render.

## 5. Open asks of writers I hold for the look ruling

- Lessons writer, 9:00 PM MT: a caption that breaks after its first sentence end where each part then fits one
  line (land 6 on the phones). Needs a key in the tool and the same rule in `dk.measure`; not made. PROPOSAL of
  that writer.
- Upgrades writer, 8:42 PM MT: a focus ring on BUY stands 1 pt from REFUND beside it (`S.gap` 8, reach 7). It is
  clear by the same 1 pt G2R-7 and G2R-11 keep; no change made.
