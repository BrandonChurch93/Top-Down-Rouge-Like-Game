# Changes to the kit order

Kit parts lister, 2:08 AM Mountain Time, Mon Nov 30, 2026. Newest first: version 3 to 3.1, then version 2 to version 3, then version 1 to version 2 as it was sent. One line per change, with the ruling it follows. F12, I2, I3, I11, G21 and G22 are in `lead/RULINGS-3.md`. The lines are written by `build_kit.py`.

## Version 3 to 3.1

Labels and words only. No picture, K number, paint size or piece name changed (checked by script against `kit_parts_v3.json`). Counts are those of version 3.

| # | change | ruling |
|---|---|---|
| 1 | `node`: drawn 52 to 56 pt on the phones (was 48 to 56). The iPad and computer figures are as they were. Paint size unchanged: the largest use is still 56 pt at 3x, 168 px, against 340 px painted. | F12 (LR-U16) |
| 2 | `ribbon.caption`: at least 36 pt high; it grows to keep 8 pt above and below its words (was 36 to 64 and the like, by eye). Paint size unchanged: it is a hollow border, its side edge is repeated (way 4), and the tallest case worked out (two lines at 150%, 59.2 pt) is inside the 72 pt the run figure already used. | F12 |
| 3 | `scroll`: widths now carry their units and cite I11 (6 pt phones, 8 pt iPad, 12 px computer; 12 is on purpose, not 1.40 times). The numbers were already these; paint size unchanged. | I11 |
| 4 | `button.danger` (by code): the test is now the mean of the face within CIE76 dE 2 of `#CC2C16` (was dE 5). | I3 (amends G8) |
| 5 | Icons on buttons: a worded button in a menu carries no icon; in a run the six repeated choice tools (Skip, Reroll, Hold, Banish, Redraw, Retry) carry their icon before the word, the same drawing as the stat's icon on Pause. All six icons were already in the Button icons list, so no icon is added and no count changes. | I2 (amends G17) |
| 6 | The spare of a run is now one figure, worked out once by the script and written to one decimal in every place (`spare_percent` in `kit_parts.json`); `run over widest use` is written to three decimals. Before, section 1 cut the figure down to a whole number and section 8 rounded it, so a piece could show two figures. Each piece with under 10% spare, the two figures version 3 showed, and the figure now: `header.plate` plate 2% and 3%, now 2.6%; `button.iron` normal 6% and 7%, now 6.5%; `chip` unselected 8% and 9%, now 8.5%; `chip` selected 8% and 9%, now 8.5%; `plate.stat` plate 8% and 8%, now 8.1%. No run, paint size or way changed. | the lead's 2:05 AM mail, item (e); found by the reference chat |

## Version 2 to version 3

Counts, version 2 then version 3 (version 3 read from `kit_parts.json`): parts 67, 64; states 171, 164 (painted 82, 79; by code 89, 85); painted pieces 89, 86; kit pictures 30, 25; icon pictures 9, 10; generator pictures 39, 35. Pieces left `not met`: 34, 0.

Pictures in the order: K01, K02, K03, K04, K05, K06, K07, K08, K09, K13, K14, K15, K17, K18, K19, K20, K21, K22, K23, K24, K26, K28, K29, K30, K31. Numbers left empty: K10, K11, K12, K16, K25, K27. First pilot, unchanged: K01, K04, K05, K13, K15.

| # | change | ruling |
|---|---|---|
| 1 | Removed the painted parts `bar.fill.red`, `bar.fill.cyan` and `bar.fill.gold`. The three fills are made by code: a ramp from top to bottom and a gloss line in the top third, colours read from UI17-1 (section 1b). | G22 (5) |
| 2 | Every painted piece now says how its centre is made and what the cutter must deliver (section 8, a table; `way`, `made` and `cutter_delivers` in `kit_parts.json`). Own run, fixed or cropped floor: 55 pieces. Way 1 (mirrored once at the centre): 5. Way 2 (face cropped from the field): 2. Way 3 (laid from the cross-section): 8. Way 4 (hollow borders): 16. No piece is left `not met` (version 2 had 34). | G22 |
| 3 | `banner.danger:banner`: paint size 1576 x 192 to 1576 x 255 px (way 1; 3.4 px per pt; plain run 1305 px). | G22 (1) |
| 4 | `bar.boss.dread:band`: paint size 1576 x 180 to 630 x 210 px (way 3; 6.1 px per pt; plain run 420 px). | G22 (3) |
| 5 | `bar.boss.track:track`: paint size 1576 x 180 to 600 x 180 px (way 3; 9.0 px per pt; plain run 366 px). | G22 (3) |
| 6 | `bar.escape.track:track`: paint size 1576 x 180 to 600 x 180 px (way 3; 18.0 px per pt; plain run 366 px). | G22 (3) |
| 7 | `bar.groove.track:track`: paint size 1576 x 180 to 540 x 180 px (way 3; 22.5 px per pt; plain run 360 px). | G22 (3) |
| 8 | `bar.health.track:track`: paint size 1576 x 180 to 1090 x 180 px (way 1; 6.9 px per pt; plain run 874 px). | G22 (1) |
| 9 | `bar.xp.track:track`: paint size 1576 x 180 to 650 x 180 px (way 3; 11.5 px per pt; plain run 362 px). | G22 (3) |
| 10 | `divider:divider`: paint size 1576 x 180 to 1080 x 180 px (way 3; 9.0 px per pt; plain run 360 px). | G22 (3) |
| 11 | `header.bar:bar`: paint size 1576 x 180 to 680 x 390 px (way 2; 6.1 px per pt; plain run 407 px). | G22 (2) |
| 12 | `plate.pointed:plate`: paint size 1576 x 180 to 600 x 180 px (way 2; 6.0 px per pt; plain run 402 px). | G22 (2) |
| 13 | `ribbon.red:ribbon`: paint size 1576 x 180 to 1576 x 202 px (way 1; 3.9 px per pt; plain run 1301 px). | G22 (1) |
| 14 | `scroll:thumb`: paint size 180 x 1440 to 180 x 540 px (way 3; 21.0 px per pt; plain run 360 px). | G22 (3) |
| 15 | `scroll:track`: paint size 180 x 1440 to 180 x 540 px (way 3; 21.0 px per pt; plain run 360 px). | G22 (3) |
| 16 | `section.strip:gold`: paint size 1576 x 180 to 1576 x 182 px (way 1; 5.1 px per pt; plain run 1430 px). | G22 (1) |
| 17 | `section.strip:iron`: paint size 1576 x 180 to 1576 x 182 px (way 1; 5.1 px per pt; plain run 1430 px). | G22 (1) |
| 18 | Moved from K11 to K02: `tooltip:plate`, `tooltip:pointer`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 19 | Moved from K27 to K08: `scroll:track`, `scroll:thumb`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 20 | Moved from K16 to K08: `bar.xp.track:track`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 21 | Moved from K12 to K09: `bubble.count:bubble`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 22 | Moved from K12 to K17: `key.wide:cap`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 23 | Moved from K11 to K18: `path.dash:travelled`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 24 | Moved from K10 to K20: `seal:seal`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 25 | Moved from K10 to K24: `panel.crest:crest`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 26 | Moved from K12 to K26: `frame.ready:frame`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 27 | Moved from K16 to K29: `bar.health.track:track`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 28 | Moved from K12 to K29: `plate.pointed:plate`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 29 | Moved from K11 to K30: `pill.dark:pill`, `pips:diamond_filled`, `pips:diamond_empty`, `pips:star_filled`, `pips:star_empty`, `pips:dot_filled`, `pips:dot_empty`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 30 | Moved from K02 to K31: `header.bar:bar`. | RULINGS-3, task 2 (pack again where it saves pictures) |
| 31 | Numbers freed and left empty: K10, K11, K12, K16, K25, K27. No number was given a new meaning. K01, K04, K05, K13 and K15 are as version 2 sent them (checked by script: same pieces, same paint sizes). | RULINGS-3, task 2 |
| 32 | The Roast Haunch leaves the small icons and gets its own picture: one drawing, cell at least 512 px, warm brown meat on a bone, no red; it is the pickup's reference and the Heal card's picture. Small icons 84 to 83; icon pictures 9 to 10 (7 of twelve, 2 of medals, 1 for the haunch). The PA4 vial is withdrawn. | G21 |
| 33 | Section 1b: the three fills and `centres too long for one picture` are new by-code lines; the Slider and the Best-lord bar name the fill by code; the Supplies cards line names the one haunch drawing. | G22 (5), G21 |
| 34 | Section 6: the painter's line for fills is gone; lines for short-run pieces and for the Roast Haunch are new. The cutter's checks gain what to deliver per way, a join check for way 1, a row check for way 3, and the first pilot's two proofs by code (`button.iron` rebuilt from `floor.iron` beside its own run; the K01 panel at its largest use on the iPad and the computer). | G22, RULINGS-3 task 5 |
| 35 | Section 7: the Heal card question is closed (G21). New open lines: whether way 3 looks machined; the computer size shown for 14 plates; where the haunch's picture sits. | G21, G22 |
| 36 | Section 8 is now a table of every painted piece: way, run, what the cutter delivers, how code makes the centre. The `three ways out` text is gone; the lead ruled it. | G22 |
| 37 | Kept as they were: the locked map node painted; the five pieces with under 10% spare. | G22, last lines |

Version 2 is kept in my folder as `KIT-PARTS_v2.md`, `kit_parts_v2.json`, `build_kit_v2.py` and `CHANGES_v2.md`.

## Version 1 to version 2 (as sent, not rewritten)

Kit parts lister, 1:41 AM Mountain Time, Mon Nov 30, 2026. One line per change, with the ruling it follows. LR-K numbers are in `lead/KIT-RULINGS.md` (final LR238 to LR246); G numbers are in `lead/KIT-GAP-RULINGS.md`. The lines are written by `build_kit.py`.

Counts, version 1 then version 2 (version 2 read from `kit_parts.json`): parts 68, 67; states 174, 171 (painted 89, 82; by code 85, 89); painted pieces 90, 89; kit pictures 27, 30; icon pictures 14, 9; generator pictures 41, 39.

Pictures in the order: K01, K02, K03, K04, K05, K06, K07, K08, K09, K10, K11, K12, K13, K14, K15, K16, K17, K18, K19, K20, K21, K22, K23, K24, K26, K27, K28, K29, K30, K31. First pilot: K01, K04, K05, K13, K15.

| # | change | ruling |
|---|---|---|
| 1 | Removed parts `stick.ring` and `stick.knob` and picture K25. The touch ring and knob are drawn by code (values in section 1b). | LR-K1 (8), LR-K8 |
| 2 | Split `button.small` into two parts, `button.small.iron` and `button.small.gold`, one painted piece each. They are two controls, not two states; this keeps painted pairs to the ruled list. | LR-K2 (1) |
| 3 | `path.dash`: the painted `ahead` piece is dropped; the road ahead is made by code from the travelled dash. | LR-K2 (1), (2) |
| 4 | Added part `fill.goldleaf` and picture K28: a plain gold-leaf field painted edge to edge, 1536 x 1024. | LR-K1 (8), LR-K9 (2) |
| 5 | `panel.frame`: sizes set from the design boxes; the centred lock panel is no longer a use; a panel that asks no question closes with the X icon box at its top right. | LR-K4 (2), (3); LR-K5 (2); LR-K6 (4) |
| 6 | `button.gold`: computer size set to 78 px high and 168 px or more wide. | LR-K4 (1) |
| 7 | `button.iron`: now also the level-up tools and the chest's Redraw and Skip (52 high, two by two on the upright phone); the worded Back use is removed; computer 73 px high. | LR-K3 (9), LR-K4 (1), LR-K5 (1) |
| 8 | Removed the painted part `button.danger` (it was in K10). The destroying red is set by code: the `button.iron` piece with its face recoloured inside its mask to `#CC2C16` and a white label (section 1b). The face keeps its painted light and shade; its mean is within CIE76 dE 5 of `#CC2C16`. | G8; LR-U4 |
| 9 | `button.small.iron`: drawn 40 high (was 36 to 40), touch 48 high, 64 or more wide; computer 56 px high. The level-up tools and chest buttons moved to `button.iron`. | LR-K3 (4), LR-K4 (1) |
| 10 | `button.small.gold`: drawn 40 high (was 36 to 40), touch 48 high, 64 or more wide; computer 56 px high. The level-up tools and chest buttons moved to `button.iron`. | LR-K3 (4), LR-K4 (1) |
| 11 | `button.iconbox`: carries the left arrow (Back) and the X (Close); Pause, gear and Back drawn 48 x 48, Close and info 40 x 40; computer 67 and 56 px. Now a fixed piece scaled whole, so nothing in it stretches. | LR-K3 (5), LR-K4 (1), LR-K5 |
| 12 | `tab`: 52 high on every touch shape, the Store's too (115 x 52); also the Settings group picker on every shape; computer 73 px high. | LR-K7, LR-K4 (1) |
| 13 | `chip`: drawn 32 high (iPad 36), touch 48 high, 56 or more wide; computer 45 px high. | LR-K3 (6), LR-K4 (1) |
| 14 | `knob.round`: drawn 28 on every touch shape, 39 px on the computer. | LR-K3 (1), (2), LR-K4 (1) |
| 15 | `toggle.track`: drawn 60 x 32 (iPad 64 x 34), computer 84 x 45; the whole row is the touch rectangle; the word On or Off sits beside the pill. | LR-K3 (1), LR-K2 (5), LR-K4 (1) |
| 16 | `bar.groove.track`: groove drawn 8 high (was 10 to 12), 11 px on the computer. | LR-K3 (2), LR-K4 (1) |
| 17 | `stepper.plate`: plate drawn 40 high (iPad 44) and 150 to 220 wide; computer 56 px high. | LR-K3 (3), LR-K4 (1) |
| 18 | `scroll`: one look, no arrow caps, on every list that scrolls, run screens too; 6 wide on phones, 8 on the iPad, 12 on the computer. | LR-K3 (8) |
| 19 | `field.text`: 52 or more high; now a hollow border with the floor cropped in behind and darkened by code, so no centre stretches. | LR-K3 (7), LR-K1 (2) |
| 20 | `tooltip`: now also the one lock tip on screens with no detail area; the plate is a hollow border with the floor behind. | LR-K6 (3), (4), LR-K1 (2) |
| 21 | `plate.row`: computer 73 px or more high; now a hollow border with the floor behind, because its height varies. | LR223, LR-K4 (1), LR-K1 (2) |
| 22 | `ribbon.caption`: now a hollow border with the floor behind, because it is drawn one and two lines high. | LR-K1 (2) |
| 23 | `plaque.land`: height set to 52 (was 48); computer 73 px. | LR223 (tapped row), LR-K4 (1) |
| 24 | `header.plate`: the words on it (LEVEL UP, TREASURE, EVOLUTION and the rest) are set in the typeface by code. | LR-K9 (1) |
| 25 | `header.bar`: holds the left-arrow icon box at its left end, then the name, then the coin pill. | LR-K5 (1) |
| 26 | `slot`, `well.art`, `frame.ready`: now fixed square pieces scaled whole (were nine-slice), so nothing in them stretches. | LR-K1 (3) |
| 27 | `ribbon.caption`: the storage banner is no longer a use (two lines at 16 pt and two buttons need about 104 to 112 pt, more than the ribbon's 64). It is built from `plate.row`, the warning icon and two `button.small.iron` (section 1b). | G9 (SCREENS-menus lines 14, 530) |
| 28 | `plate.row`: also the storage banner and the extra-tab notice (section 1b). | G9 |
| 29 | `bubble.count`: `Main menu` struck from its users: no menus line puts a count there. | G16 (SCREENS-menus line 72) |
| 30 | `ribbon.red`: `Title` and `Credits` struck from its users: no menus line asks for them. | G16 |
| 31 | `pips`: the dot pip also counts Chill stacks beside the snowflake. | G1 (GAME-PLAN-systems line 174) |
| 32 | `node.badge`: also the rim of the dye swatch on an Achievements row. | G13 (SCREENS-menus line 505, LR136) |
| 33 | `card.frame.dark`: also the frame round a large Codex picture. | G13 (SCREENS-menus lines 226, 254) |
| 34 | `pips`: two pieces added, a filled square and an empty square, for the ranks on the ten Upgrades rows. They sit in K15 with the tab pair. | G10 (SCREENS-menus lines 139 to 141, 478) |
| 35 | `slot`: an empty slot on the Resume card is this part at low opacity, the same as the Pause tray. | G14 (LR-U12 (c)) |
| 36 | `badge`: the gold badge is the NEW badge. | G20 (LR-U12 (b)) |
| 37 | `button.gold`: the two-line plate stays for the Main menu's LEVEL SELECT with its land line. | G18 |
| 38 | `key.square`, `key.wide`: a by-code state `empty` added (an empty key slot in Remap keys: the cap dimmed, with a dash). | G13 (GAME-PLAN-settings line 234) |
| 39 | Checked by script: more than one painted state only on tab, chip, toggle track, the four map nodes, pips, section strips and badges; no painted pressed, disabled, locked or focused state anywhere, but for the locked map node, which is one of the four map nodes the ruling names as painted. | LR-K2 (1), (2), (6) |
| 40 | Every plate, bar and strip now carries the plain run asked for in px, worked out by script from its widest use on any shape (6 px per pt, plus 10%); every hollow border carries the run of each straight edge. Where the run cannot fit one generator picture the part says so (section 8). | LR-K1 (3), (4) |
| 41 | Every piece is now at least 180 px on its short side (divider, fills, thin tracks, notch, pointer, dash and scroll bar were under it). | LR-K1 (4) |
| 42 | Computer sizes are 1.40 times the pt sizes at 1 px per pt; the script checks that no piece is asked smaller than its largest use on any shape. | LR-K4 (1) |
| 43 | Picture K25 is dropped and K28 added; K01 to K24, K26 and K27 keep their numbers. | the lead's order update, item 4 |
| 44 | Moved from K16 to picture K03, because the longer plain runs no longer fit the old picture: `bar.boss.notch:notch`. | LR-K1 (3) |
| 45 | Moved from K15 to picture K03, because the longer plain runs no longer fit the old picture: `timer.flourish:flourish`. | LR-K1 (3) |
| 46 | Moved from K16 to picture K08, because the longer plain runs no longer fit the old picture: `bar.boss.track:track`. | LR-K1 (3) |
| 47 | Moved from K14 to picture K09, because the longer plain runs no longer fit the old picture: `chip:unselected`, `chip:selected`. | LR-K1 (3) |
| 48 | Moved from K15 to picture K11, because the longer plain runs no longer fit the old picture: `pips:diamond_filled`, `pips:diamond_empty`, `pips:star_filled`, `pips:star_empty`, `pips:dot_filled`, `pips:dot_empty`. | LR-K1 (3) |
| 49 | Moved from K03 to picture K11, because the longer plain runs no longer fit the old picture: `path.dash:travelled`. | LR-K1 (3) |
| 50 | Moved from K27 to picture K12, because the longer plain runs no longer fit the old picture: `key.wide:cap`. | LR-K1 (3) |
| 51 | Moved from K18 to picture K14, because the longer plain runs no longer fit the old picture: `field.text:field`. | LR-K1 (3) |
| 52 | Moved from K08 to picture K17, because the longer plain runs no longer fit the old picture: `plate.row:row`. | LR-K1 (3) |
| 53 | Moved from K03 to picture K18, because the longer plain runs no longer fit the old picture: `ribbon.caption:ribbon`. | LR-K1 (3) |
| 54 | Moved from K10 to picture K19, because the longer plain runs no longer fit the old picture: `bar.fill.red:fill`. | LR-K1 (3) |
| 55 | Moved from K17 to picture K29, because the longer plain runs no longer fit the old picture: `bar.fill.gold:fill`. | LR-K1 (3) |
| 56 | Moved from K15 to picture K29, because the longer plain runs no longer fit the old picture: `bar.groove.track:track`. | LR-K1 (3) |
| 57 | Moved from K11 to picture K29, because the longer plain runs no longer fit the old picture: `plaque.land:plaque`. | LR-K1 (3) |
| 58 | Moved from K11 to picture K30, because the longer plain runs no longer fit the old picture: `badge:iron`, `badge:gold`. | LR-K1 (3) |
| 59 | Moved from K09 to picture K31, because the longer plain runs no longer fit the old picture: `ring.medallion:ring`. | LR-K1 (3) |
| 60 | Icons: base weapons (18) and relics (12) are cut from the passed Round 3 sheets first; only a failed cut is painted again, as an edit with the passed sheet handed in. Icon pictures fall from 14 to 9 (84 small icons, twelve to a picture, and 9 medals, six to a picture). | LR-K1 (7) |
| 61 | Eleven small icons added: Bleed, Burn, Chill, Shock, Rot, controller lost, chest mark, hits taken, Critical chance, Chest luck, and the Roast Haunch (PA4 holds a vial, not a haunch, so it is drawn). | G1, G3, G5, G6 |
| 62 | Seven small icons dropped: export, import, delete, reset, credits, abandon, question. `retry` stays. | G16, G17 |
| 63 | Extra Reroll and Chest redraw are no longer separate drawings: each is the one drawing of the `reroll` and `redraw` button icons. | G5 |
| 64 | Menu icons: the `Loadout` door icon is swapped for an `Outfitter` icon (an armour stand). Menu icons stay at 12. | G11 |
| 65 | Small icons now number 84 (were 82), on 7 pictures of twelve (were 7). Not added: an expand icon (G12), a shrine mark (G4), a Smite or Freeze icon (G2). | G1 to G17, counted by script |
| 66 | Small icons: checked by script that the list holds a left arrow, an X, a padlock, a gear, a pause mark and an info mark. All six were there; `back arrow` and `close` are renamed `left arrow (Back)` and `X (Close)`. None had to be added. | LR-K5; the lead's order update, item 7 |

Not followed as written: LR-K1 (3) for 34 pieces whose plain run cannot fit one generator picture, and 5 more with under 10% spare. See `KIT-PARTS.md` section 8.

Version 1 is kept beside these files as `KIT-PARTS_v1.md`, `kit_parts_v1.json` and `build_kit_v1.py`.
