# Things the painted screens use that the kit has no piece for

Written Nov 30, 2026, 10:10 PM MT. Author: kit comparer. Every item below was found in an approved reference and cropped; the crops are on `sheets/missing_1.png`, `sheets/missing_2.png` and `sheets/missing_3.png`, numbered as here. All three sheets were opened and each crop shows what its label says (MEASURED). Sizes are in pt on a 393 pt wide phone. "Draw at" is three times the pt size.

The kit's 114 parts were checked by name in `parts.json`. It holds seven icons only: coin, pause, boss skull, gear, quit, restart, resume (the first three compared in COMPARE.md; the last four not compared, UNKNOWN).

## Whole pieces that are missing

| No. | What | Where it is painted | Size (pt) | Draw at (px) | Nearest kit piece, and why it will not do |
|---|---|---|---|---|---|
| 1 | Hanging red banner on a gold spear pole, gold trim, lower edge cut to a centre point, 12-point gold star | Victory, under the word: `UI62-1` at (78, 108) to (316, 174) | 238 x 66 | 714 x 198, fixed | `ribbon.red` is a lying ribbon with swallow tails: a different object |
| 27 | Tall gold panel: gold hammered face, gold bevel rim, corner rivets, a picture well inside | Main menu RESUME card: `UI68-3_m1` at (22, 397) to (372, 636) | 350 x 239 | nine-slice at 3 px per pt, corner 15 pt (45 px) | `button.gold` scaled to 239 pt high would have a 33 pt rim |
| 28, 29 | Tall two-line iron button | Main menu LEVEL SELECT, `UI68-3_m1` at (22, 643) to (372, 717); Settings "Export save code", `UI69-3_m1` at (29, 494) to (191, 571) | 350 x 74; 162 x 77 | nine-slice at 3 px per pt, corner 14 pt (42 px) holding the cut; rivets laid on apart | `button.iron` at 78 pt high: rim 10 pt against 5.5, cut 22 pt against 12, rivet 15 pt against 9 (MEASURED, `sheets/button_small.png`) |
| 30 | Disabled button: darker face, grey letters, steel rim | Import save, IMPORT greyed: `UI69-3_m3` at (201, 541) to (361, 589) | 160 x 48 | 144 high | None. A tint by code may serve: face (26,24,21) against (37,33,28) enabled |
| 31, 32 | Selected-row frame: a gold line with glow, cut corners | Settings, lying phone picture `UI69-4_m6` at (285, 212) to (770, 292); Codex achievements `UI79-3_m1` at (3, 105) to (387, 174) | 485 x 80; 384 x 69 | nine-slice at 3 px per pt, corner 10 pt (30 px) | `plate.row` has no selected state |
| 36 | Foot hint bar: thin gold line, cut corners, a rivet at each end | Level up, `R6UI85-3_m1` at (14, 797) to (380, 823) | 366 x 26 | 78 high | `ribbon.caption`: at 26 pt its band fills the whole height |
| 9 | Material pill with a pale steel face, silver bevel, cut ends | Level-up card, "Steel": `UI58-3_m1` at (142, 329) to (199, 347) | 57 x 18 | 54 high | `badge.iron` is dark-faced; no pale plate exists |
| 13 | NEW tag: gold face, notched ends | Main menu, on STORE: `UI68-3_m1` at (69, 776) to (128, 805) | 59 x 29 | 87 high | `bubble.count` was not compared (UNKNOWN); `badge.gold` has no notches |
| 25 | READY tag above a slot: dark, gold rim | HUD: `UI83-1_m2` at (36, 57) to (56, 66) | 20 x 9 | 27 high | None |
| 24 | Chest button: pointed plate holding a chest | HUD right edge: `UI83-1_m2` at (350, 133) to (393, 163) | 43 x 30 | 90 high | `plate.pointed` could carry it once redrawn; the chest picture is missing |
| 34 | Portrait frame, gold, cut corners | Loadout RIDER: `UI73-3_m1` at (16, 214) to (62, 260) | 46 x 46 | 138 | `well.art` is steel and square |
| 37 | Round medallion: thin double ring, four diamond studs, leaf ornaments at the sides | Store preview: `UI75-3_m1` at (124, 217) to (271, 342) | 147 x 125 | 441 x 375, fixed | `ring.medallion` is the bare ring only, thicker and tilted (COMPARE.md) |
| 38 | Seal seated on a gold collar on the top edge of a card | Evolved card: `UI59-3_m4` at (160, 190) to (232, 236) | 72 x 46 | 216 x 138 | `seal` has no collar |
| 33 | Section heading: gold word on a hairline with a small diamond | Loadout MOUNT: `UI73-3_m1` at (9, 268) to (387, 285) | 378 x 17 | hairline by code; diamond 30 px | `section.strip.gold` is a heavy plate; `divider` is too thick |
| 35 | Upright gold rule inside a row or a plate | Import summary rows: `UI69-3_m2` at (217, 356) to (229, 387); also the Victory stat plates | 2 x 28 | by code, or 6 x 84 | None |
| 10 | Card foot strip: a thin rule across, an upright rule between two halves | Level-up card foot: `UI58-3_m1` at (44, 374) to (352, 402) | 308 x 28 | by code | None |

## Icons that are missing

Sizes marked "about" were read by eye from the crop.

| No. | What | Where it is painted | Size (pt) | Draw at (px) |
|---|---|---|---|---|
| 2 | Hourglass, gold frame | Victory TIME plate: `UI62-1` at (48, 176) to (78, 214) | 30 x 38 | 90 x 114 |
| 3 | Skull, large | Victory KILLS plate: `UI62-1` at (153, 176) to (186, 214) | 33 x 38 | 99 x 114 (the kit's skull is 42 x 49 px: too small for this) |
| 4 | Level star, four points | Victory LEVEL plate: `UI62-1` at (262, 178) to (296, 212) | 34 x 34 | 102 |
| 5 | Coin stack as a row bullet | Victory gold rows: `UI62-1` at (58, 266) to (88, 336) | about 24 x 14 each | 72 x 42 (the kit's coin is 57 x 49 px: enough only up to 19 pt wide) |
| 6 | Horse head, black | Level-up card foot: `UI58-3_m1` at (52, 378) to (76, 399) | 24 x 21 | 72 x 63 |
| 12 | Horse head, gold | Main menu STABLE: `UI68-3_m1` at (146, 791) to (187, 839) | 41 x 48 | 123 x 144 |
| 7 | Whetstone bar | Level-up card foot: `UI58-3_m1` at (216, 378) to (244, 399) | 28 x 21 | 84 x 63 (item art; it may come from the item pictures) |
| 8 | Horseshoe | Mutation tag: `UI58-3_m1` at (186, 291) to (204, 308) | 18 x 17 | 54 |
| 11 | Open book | Main menu CODEX: `UI68-3_m1` at (268, 794) to (315, 838) | 47 x 44 | 141 x 132 |
| 14 | Padlock | Loadout locked tile: `UI73-3_m1` at (117, 320) to (135, 341) | 18 x 21 | 54 x 63 |
| 16 | Warning triangle | Import save: `UI69-3_m2` at (52, 525) to (85, 556) | 33 x 31 | 99 |
| 17 | Reroll glyph | Level up: `R6UI85-3_m1` at (27, 704) to (50, 730) | 23 x 26 | 78 |
| 18 | Hold glyph (bookmark) | Level up: `R6UI85-3_m1` at (119, 705) to (141, 730) | 22 x 25 | 75 |
| 19 | Banish glyph (crossed circle) | Level up: `R6UI85-3_m1` at (204, 704) to (228, 730) | 24 x 26 | 78 |
| 20 | Skip glyph (two arrow heads) | Level up: `R6UI85-3_m1` at (300, 707) to (325, 729) | 25 x 22 | 75 |
| 21 | Turn arrow | Outfitter: `UI74-3_m1` at (23, 241) to (72, 294), with its box | arrow about 30 | 90 |
| 22 | Back arrow | Store: `UI75-3_m1` at (15.7, 24.9) to (75.2, 88.1), with its box | arrow about 36 x 24 | 108 x 72 |
| 23 | Stepper arrow head, gold, bevelled | Settings, lying phone picture `UI69-4_m6` at (566, 172) to (592, 203) | 20 x 24 | 60 x 72 |
| 26 | Tick on a cleared level | Land view: `UI71-3_m1` at (48, 360) to (74, 388) | 26 x 22 | 78 |
| 15 | Price: coin stack with a number | Loadout: `UI73-3_m1` at (129, 514) to (181, 535) | coin 20 x 14 | uses the coin icon |

## Seen but not cropped (UNKNOWN whether the plan needs them as pieces)

- The settings tab pictures (bell, picture, flag, game pad, book, envelope) appear only in the tablet picture `UI69-2_m6`.
- The element marks in the Stable (fire, storm, steel, frost, holy, blight) and its round dot pips appear only in the lying picture `UI76-1_m1`.
- The slider's gold bar track (COMPARE.md, slider row) and the iron button's plain steel build (COMPARE.md, after the table).
- Castle and crossed-swords marks on the lying Main menu `UI68-1_m2`; the upright Main menu has neither.

## Not kit work

The treasure chest, the rider on his pedestal, the wall banners, the item pictures and the armour portraits are pictures, not kit pieces. They are left out on purpose.
