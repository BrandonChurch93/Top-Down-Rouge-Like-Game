# Changes to the kit order, version 1 to version 2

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
