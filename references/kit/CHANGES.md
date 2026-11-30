# Changes to the kit order

Kit parts lister, 3:18 AM Mountain Time, Mon Nov 30, 2026. Newest first: 3.1 to 3.2, then version 3 to 3.1, version 2 to version 3, and version 1 to version 2. One line per change, with the ruling it follows. L2, L15 and L16 are in `lead/RULINGS-5.md` Part 6; F12, I2, I3, I11, G21 and G22 in `lead/RULINGS-3.md`. The lines are written by `build_kit.py`. In the three older sections only the labels changed: they are the final ruling numbers now.

Key to the working labels, which stand in this one line only: LR-K1 to LR-K10 were LR238 to LR247 (LR-Kn is LR(237+n)); LR-U4 was LR301, LR-U12 was LR308, LR-U16 was LR312, LR-U18 was LR314 (map: `second_pass_integrator/number_map.md`).

## Version 3.1 to 3.2

Labels, words and tests only. No picture, K number, key colour, canvas, piece name, paint size, way, run, spare, state, count or icon differs from 3.1: checked by script against `kit_parts_v31.json`, its labels swapped first. Counts, as in version 3 and 3.1: parts 64; states 164 (painted 79, by code 85); painted pieces 86; kit pictures 25; icon pictures 10; generator pictures 35.

| # | change | ruling |
|---|---|---|
| 1 | Labels: every working label in every line the script writes is now its final ruling number (LR238 to LR246, LR301, LR308, LR312, LR314). Swaps, MEASURED: 262 in the script's own lines (counted once, when they were swapped); in the 3.1 files as sent, counted by the script, 92 in `kit_parts.json`, 117 in `KIT-PARTS.md`, 72 in `CHANGES.md`. Lines still holding a working label after this build: `build_kit.py` 1 (the key line), `KIT-PARTS.md` 1 (the key line), `CHANGES.md` 1 (the key line), `kit_parts.json` 0. The script counts them at every build and stops if a count is off. G, F, I and L item numbers are as they were. | the lead's 3:06 AM mail, item 1; `second_pass_integrator/number_map.md` |
| 2 | `tab`, selected plate: painted with no rivet or stud; its ends are the same cut corners as the unselected plate (one look for one control; the main button keeps its rivets). Paint size, run and picture are as they were: 1440 x 294 px, run 1369 px, K15. | L15 (2) |
| 3 | `tab`, both states: the label stands 16 pt or more from the plate's left and right edges; selecting never changes a tab's width or moves its label; a row that cannot give that becomes a grid of fewer columns with equal cells. Said in the part's size line and in the Settings group picker's line in section 1b. | L15 (1), (3), (4) |
| 4 | `badge`: its word grows with Text size (12, 15, 18 pt) and the plate with it: 20, 25, 30 pt high on the phones at 100, 125, 150%; 24, 30, 36 pt on the iPad; the computer in proportion. Paint size unchanged (1340 x 180 px, run 1196 px, K30). At 150% the badge is 30 pt high on the phones (90 px at 3x), 36 pt on the iPad (72 px at 2x) and 51 px on the computer. The piece is painted 180 px high: 2.0 times its largest use on a screen, so it is never scaled up. The plate grows whole with its word, so its shape stays the same or gets shorter for its height; the widest use stays 6.0 heights long and the painted run is 1196 px, 6.64 heights: run over widest use 1.107, the 10% spare kept. One figure falls: px per pt of the largest drawn size goes from 7.4 at 100% to 4.9 at 150%, under the `about 6` of LR238 (4). The script's own rule, run on the 150% size, would ask 1576 x 212 px (5.8 px per pt, the most one picture holds): a paint size change, so it is not made here (the lead's 2:05 AM mail) and is put to the lead in section 7. | L2 |
| 5 | Section 6, the painter: the line for a pair gains the words for the tab pair (no rivet, stud or gem on either plate; the same plain cut corners; the gold plate differs only in its face and its line). | L15 (2) |
| 6 | Section 6, the cutter, new check 11 (the two last checks are now 13 and 14): where a cap meets the plain run there is no edge the eye finds at phone size, for every piece with a run. The measure is a PROPOSAL: one column against the next, in three bands of rows, within 2 pt of the join, CIE76 dE 2 or less. The lead's measure (4 px columns each side, one mean) was run first: on the cut part `tab.selected` it reads 5.29 at the left join and 1.93 at the right; as laid in the Store picture before 3:11 AM, 10.98 and 1.35; on the picture rendered again at 3:11 AM, 2.53 and 0.45. It passed a join where the eye found a hard edge and failed one where the eye found none, so check 11 uses the other measure. The readings and their limits are in section 6. | L16 (b); the lead's 3:06 AM mail, item 4 |
| 7 | Section 6, the cutter, new check 12: the selected tab plate has no rivet or stud (PROPOSAL for the test: inside the face, more than 68 px from any edge of the 1440 x 294 px piece, 12 pt at 52 pt high, the plate is plain run only). K15's look is UNKNOWN to me, so both cases are written: K15 stands if its selected plate passes; if not, the selected plate is painted again at the same size on the same picture. | L15 (2); the lead's 3:06 AM mail, item 2 |
| 8 | Section 7: one new settled line (tabs, badge, join). Three new open lines at the end: K15's selected plate; the badge's px per pt at Text size 150%; the join measure is tried on one pair only. | L2, L15, L16 (b) |
| 9 | The top of `KIT-PARTS.md` and of this file: the version, the rulings followed, and the key line. `What I read` names `lead/RULINGS-5.md` Part 6, the number map and the compose tool's files opened for the join. The `Files` line names the three 3.1 files kept beside the script for the check. | the lead's 3:06 AM mail |
| 10 | The version 1 to version 2 text, kept inside the script: its labels are swapped; its sentence that named the working numbers now reads `LR238 to LR246 are in ...`; its heading no longer says `not rewritten`. | the lead's 3:06 AM mail, item 1 |

Every field of `kit_parts.json` that differs from 3.1, found by the script (labels swapped first): 13.

| # | field | 3.1 | 3.2 |
|---|---|---|---|
| 1 | `note` | Kit parts order, version 3.1 (labels and words only since version 3): in line with the lead's rulings LR238 to LR246 (LR238 to LR246), G1 to G20, G21, G22, and F12, I2, I3, I11. Drawn sizes in pt (computer in px at 1 px per pt, 1.40 times the pt sizes). Paint sizes in px. KIT-PARTS.md is written from this file. | Kit parts order, version 3.2 (since 3.1: final ruling numbers as labels; L2, L15, L16 (b) of RULINGS-5.md Part 6; no picture, K number, paint size or piece name changed): in line with the lead's rulings LR238 to LR246, G1 to G20, G21, G22, and F12, I2, I3, I11. Drawn sizes in pt (computer in px at 1 px per pt, 1.40 times the pt sizes). Paint sizes in px. KIT-PARTS.md is written from this file. |
| 2 | `parts.tab.what` | the same without its end | added at the end: Neither plate carries a rivet or stud; both end in the same cut corners. |
| 3 | `parts.tab.size_label` | the same without its end | added at the end: The label stands 16 pt or more from the plate's left and right edges in both states; selecting a tab never changes its width or moves its label; a row that cannot give that becomes a grid of fewer columns with equal cells (STATED L15). |
| 4 | `parts.tab.pieces.selected.cutter_delivers` | the same without its end | added at the end: ; no rivet or stud on it: inside the face, more than 68 px from any edge of the 1440 x 294 px piece (12 pt at 52 pt high), the plate is plain run only (PROPOSAL for the test, L15); its two ends are the cut corners of the unselected plate |
| 5 | `parts.tab.look` | the same without its end | added at the end: ; the selected plate without its rivets, its ends the cut corners of the unselected plate (L15) |
| 6 | `parts.badge.what` | the same without its end | added at the end: Its word grows with Text size, and the plate with it. |
| 7 | `parts.badge.size_label` | MEASURED by eye on UI58, plus or minus 20% | Heights at the three Text sizes STATED L2 and the lead's 3:06 AM mail (20, 25, 30 pt on the phones; the iPad and the computer in proportion). Widths MEASURED by eye on UI58, plus or minus 20%. The computer figures shown are the version 1 by-eye ones; the run check uses the larger 1.40 times the iPad's: 34, 43, 51 px. MEASURED by script: At 150% the badge is 30 pt high on the phones (90 px at 3x), 36 pt on the iPad (72 px at 2x) and 51 px on the computer. The piece is painted 180 px high: 2.0 times its largest use on a screen, so it is never scaled up. The plate grows whole with its word, so its shape stays the same or gets shorter for its height; the widest use stays 6.0 heights long and the painted run is 1196 px, 6.64 heights: run over widest use 1.107, the 10% spare kept. One figure falls: px per pt of the largest drawn size goes from 7.4 at 100% to 4.9 at 150%, under the `about 6` of LR238 (4). The script's own rule, run on the 150% size, would ask 1576 x 212 px (5.8 px per pt, the most one picture holds): a paint size change, so it is not made here (the lead's 2:05 AM mail) and is put to the lead in section 7. |
| 8 | `parts.badge.drawn_pt.upright_phone` | the same without its end | added at the end: at Text size 100%, 25 high at 125%, 30 high at 150% (the width grows in step, to 180 at most) |
| 9 | `parts.badge.drawn_pt.sideways_phone` | the same without its end | added at the end: at Text size 100%, 25 high at 125%, 30 high at 150% (the width grows in step, to 180 at most) |
| 10 | `parts.badge.drawn_pt.ipad` | the same without its end | added at the end: at 100%, 30 high at 125%, 36 high at 150% (width to 210 at most) |
| 11 | `parts.badge.drawn_pt.computer_px` | the same without its end | added at the end: at 100%, 35 high at 125%, 42 high at 150% (width to 240 at most) |
| 12 | `parts.badge.text_size` | not there | {"grows_with_text_size": true, "text_pt": [12, 15, 18], "percent": [100, 125, 150], "height_pt": {"upright_phone": [20, 25, 30], "sideways_phone": [20, 25, 30], "ipad": [24, 30, 36], "computer_px_used_for_the_check": [34, 43, 51]}, "largest_use_on_a_screen_px": 90, "painted_height_px": 180, "painted_over_largest_use": 2.0, "run_over_widest_use_at_150": 1.107, "px_per_pt_of_largest_drawn_size_at_100": 7.4, "px_per_pt_of_largest_drawn_size_at_150": 4.9, "paint_size_6_px_per_pt_at_150_would_ask": [1576, 212]} |
| 13 | `built_from_parts.Settings group picker.note` | the same without its end | added at the end: The selected plate has no rivets; the label stands 16 pt or more from the plate's left and right edges in both states; selecting never changes a tab's width or moves its label; a row that cannot give that becomes a grid of fewer columns with equal cells (L15). |

Every line of `KIT-PARTS.md` that differs from 3.1, found by the script (labels swapped first): 11 changed, 21 new, 0 gone. Each is shown by the heading it stands under and its first words.

| # | under | kind | the line begins |
|---|---|---|---|
| 1 | Kit parts: the order for the blank parts (version 3.2) | changed | # Kit parts: the order for the blank parts (version 3.2) |
| 2 | Kit parts: the order for the blank parts (version 3.2) | changed | Written by the kit parts lister for Project Planner. This version: 3:1 ... |
| 3 | Kit parts: the order for the blank parts (version 3.2) | new | Key to the working labels (the key line itself) |
| 4 | Buttons, tabs, chips (7 parts) | changed | / tab / Tab plate. Unselected is dark iron; selected is gold-faced.  ... |
| 5 | Pills, badges, plates, tooltip (7 parts) | changed | / badge / Small label tab on a card. Two looks: dark iron (Weapon, R ... |
| 6 | 1b. Built from the parts, made by code, or retired | changed | / Settings group picker / tab (unselected, selected) / Three by two  ... |
| 7 | 6. Words for the generator, then the cutter's checks | changed | 9. For a pair: "the same piece twice, same size and outline, side by s ... |
| 8 | 6. Words for the generator, then the cutter's checks | changed | 11. Join of cap and run, for every piece with a run (L16 (b)): where a ... |
| 9 | 6. Words for the generator, then the cutter's checks | changed | 12. tab, selected plate (L15): no rivet or stud, and its ends are th ... |
| 10 | 6. Words for the generator, then the cutter's checks | new | 13. Two tries the same way at most (LR229). Then the method changes: t ... |
| 11 | 6. Words for the generator, then the cutter's checks | new | 14. Icons cut from passed sheets: the same fringe test; only a failed  ... |
| 12 | 6. Words for the generator, then the cutter's checks | new | The lead's join measure and the measure of check 11, tried on the firs ... |
| 13 | 6. Words for the generator, then the cutter's checks | new | / what is read / left join / right join / passes / by eye (me, at thre ... |
| 14 | 6. Words for the generator, then the cutter's checks | new | /---/---/---/---/---/ |
| 15 | 6. Words for the generator, then the cutter's checks | new | / The lead's measure (4 px columns each side of the join, one mean ove ... |
| 16 | 6. Words for the generator, then the cutter's checks | new | / The lead's measure: selected, as laid, before / 10.98 / 1.35 / left  ... |
| 17 | 6. Words for the generator, then the cutter's checks | new | / The same, the top rows alone / 14.86 / 7.80 / no /  / |
| 18 | 6. Words for the generator, then the cutter's checks | new | / The same, the bottom rows alone / 8.43 / 4.27 / no /  / |
| 19 | 6. Words for the generator, then the cutter's checks | new | / The lead's measure: selected, as laid, after / 2.53 / 0.45 / left no ... |
| 20 | 6. Words for the generator, then the cutter's checks | new | / The lead's measure: unselected, the cut part / 0.27 / 1.17 / yes / n ... |
| 21 | 6. Words for the generator, then the cutter's checks | new | / Check 11 (one column against the next, by bands, within 2 pt of the  ... |
| 22 | 6. Words for the generator, then the cutter's checks | new | / Check 11: selected, as laid, after / 1.52 / 1.13 / yes / no upright  ... |
| 23 | 6. Words for the generator, then the cutter's checks | new | / Check 11: unselected, laid by code with no label / 0.26 / 1.62 / yes ... |
| 24 | 6. Words for the generator, then the cutter's checks | new | What the readings say. The lead's measure does not follow the eye in t ... |
| 25 | 6. Words for the generator, then the cutter's checks | new | Limits, said plainly. The before picture is gone from the disk; chec ... |
| 26 | 7. Gaps | new | - Tabs: the selected plate has no rivets; the label keeps 16 pt at eac ... |
| 27 | 7. Gaps | new | 10. Whether the selected tab plate on K15 has rivets: UNKNOWN to me (I ... |
| 28 | 7. Gaps | new | 11. The badge at Text size 150% is painted at 4.9 px per pt of its lar ... |
| 29 | 7. Gaps | new | 12. The join measure of check 11 is tried on one pair only, the pilot' ... |
| 30 | 8. Long runs: how each piece's centre is made, and what the cutter delivers | changed | / tab / selected / K15 / 1440 x 294 / own run / 1369 / 1.101 / two e ... |
| 31 | What I read and what I did not | changed | Read whole for this version: lead/KIT-ORDER-UPDATE.md, lead/KIT-RUL ... |
| 32 | What I read and what I did not | changed | Files, all in dk_compose/kit/: KIT-PARTS.md (this file), kit_part ... |

Every line of the three older sections below that differs from 3.1's `CHANGES.md`, found by the script (labels swapped first): 2. Changed, under `Version 1 to version 2 (as sent; only its labels are now the final ruling numbers)`: `## Version 1 to version 2 (as sent; only its labels are now the final  ...`. Changed, under `Version 1 to version 2 (as sent; only its labels are now the final ruling numbers)`: `Kit parts lister, 1:41 AM Mountain Time, Mon Nov 30, 2026. One line pe ...`.

## Version 3 to 3.1

Labels and words only. No picture, K number, paint size or piece name changed (checked by script against `kit_parts_v3.json`). Counts are those of version 3.

| # | change | ruling |
|---|---|---|
| 1 | `node`: drawn 52 to 56 pt on the phones (was 48 to 56). The iPad and computer figures are as they were. Paint size unchanged: the largest use is still 56 pt at 3x, 168 px, against 340 px painted. | F12 (LR312) |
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

## Version 1 to version 2 (as sent; only its labels are now the final ruling numbers)

Kit parts lister, 1:41 AM Mountain Time, Mon Nov 30, 2026. One line per change, with the ruling it follows. LR238 to LR246 are in `lead/KIT-RULINGS.md`; G numbers are in `lead/KIT-GAP-RULINGS.md`. The lines are written by `build_kit.py`.

Counts, version 1 then version 2 (version 2 read from `kit_parts.json`): parts 68, 67; states 174, 171 (painted 89, 82; by code 85, 89); painted pieces 90, 89; kit pictures 27, 30; icon pictures 14, 9; generator pictures 41, 39.

Pictures in the order: K01, K02, K03, K04, K05, K06, K07, K08, K09, K10, K11, K12, K13, K14, K15, K16, K17, K18, K19, K20, K21, K22, K23, K24, K26, K27, K28, K29, K30, K31. First pilot: K01, K04, K05, K13, K15.

| # | change | ruling |
|---|---|---|
| 1 | Removed parts `stick.ring` and `stick.knob` and picture K25. The touch ring and knob are drawn by code (values in section 1b). | LR238 (8), LR245 |
| 2 | Split `button.small` into two parts, `button.small.iron` and `button.small.gold`, one painted piece each. They are two controls, not two states; this keeps painted pairs to the ruled list. | LR239 (1) |
| 3 | `path.dash`: the painted `ahead` piece is dropped; the road ahead is made by code from the travelled dash. | LR239 (1), (2) |
| 4 | Added part `fill.goldleaf` and picture K28: a plain gold-leaf field painted edge to edge, 1536 x 1024. | LR238 (8), LR246 (2) |
| 5 | `panel.frame`: sizes set from the design boxes; the centred lock panel is no longer a use; a panel that asks no question closes with the X icon box at its top right. | LR241 (2), (3); LR242 (2); LR243 (4) |
| 6 | `button.gold`: computer size set to 78 px high and 168 px or more wide. | LR241 (1) |
| 7 | `button.iron`: now also the level-up tools and the chest's Redraw and Skip (52 high, two by two on the upright phone); the worded Back use is removed; computer 73 px high. | LR240 (9), LR241 (1), LR242 (1) |
| 8 | Removed the painted part `button.danger` (it was in K10). The destroying red is set by code: the `button.iron` piece with its face recoloured inside its mask to `#CC2C16` and a white label (section 1b). The face keeps its painted light and shade; its mean is within CIE76 dE 5 of `#CC2C16`. | G8; LR301 |
| 9 | `button.small.iron`: drawn 40 high (was 36 to 40), touch 48 high, 64 or more wide; computer 56 px high. The level-up tools and chest buttons moved to `button.iron`. | LR240 (4), LR241 (1) |
| 10 | `button.small.gold`: drawn 40 high (was 36 to 40), touch 48 high, 64 or more wide; computer 56 px high. The level-up tools and chest buttons moved to `button.iron`. | LR240 (4), LR241 (1) |
| 11 | `button.iconbox`: carries the left arrow (Back) and the X (Close); Pause, gear and Back drawn 48 x 48, Close and info 40 x 40; computer 67 and 56 px. Now a fixed piece scaled whole, so nothing in it stretches. | LR240 (5), LR241 (1), LR242 |
| 12 | `tab`: 52 high on every touch shape, the Store's too (115 x 52); also the Settings group picker on every shape; computer 73 px high. | LR244, LR241 (1) |
| 13 | `chip`: drawn 32 high (iPad 36), touch 48 high, 56 or more wide; computer 45 px high. | LR240 (6), LR241 (1) |
| 14 | `knob.round`: drawn 28 on every touch shape, 39 px on the computer. | LR240 (1), (2), LR241 (1) |
| 15 | `toggle.track`: drawn 60 x 32 (iPad 64 x 34), computer 84 x 45; the whole row is the touch rectangle; the word On or Off sits beside the pill. | LR240 (1), LR239 (5), LR241 (1) |
| 16 | `bar.groove.track`: groove drawn 8 high (was 10 to 12), 11 px on the computer. | LR240 (2), LR241 (1) |
| 17 | `stepper.plate`: plate drawn 40 high (iPad 44) and 150 to 220 wide; computer 56 px high. | LR240 (3), LR241 (1) |
| 18 | `scroll`: one look, no arrow caps, on every list that scrolls, run screens too; 6 wide on phones, 8 on the iPad, 12 on the computer. | LR240 (8) |
| 19 | `field.text`: 52 or more high; now a hollow border with the floor cropped in behind and darkened by code, so no centre stretches. | LR240 (7), LR238 (2) |
| 20 | `tooltip`: now also the one lock tip on screens with no detail area; the plate is a hollow border with the floor behind. | LR243 (3), (4), LR238 (2) |
| 21 | `plate.row`: computer 73 px or more high; now a hollow border with the floor behind, because its height varies. | LR223, LR241 (1), LR238 (2) |
| 22 | `ribbon.caption`: now a hollow border with the floor behind, because it is drawn one and two lines high. | LR238 (2) |
| 23 | `plaque.land`: height set to 52 (was 48); computer 73 px. | LR223 (tapped row), LR241 (1) |
| 24 | `header.plate`: the words on it (LEVEL UP, TREASURE, EVOLUTION and the rest) are set in the typeface by code. | LR246 (1) |
| 25 | `header.bar`: holds the left-arrow icon box at its left end, then the name, then the coin pill. | LR242 (1) |
| 26 | `slot`, `well.art`, `frame.ready`: now fixed square pieces scaled whole (were nine-slice), so nothing in them stretches. | LR238 (3) |
| 27 | `ribbon.caption`: the storage banner is no longer a use (two lines at 16 pt and two buttons need about 104 to 112 pt, more than the ribbon's 64). It is built from `plate.row`, the warning icon and two `button.small.iron` (section 1b). | G9 (SCREENS-menus lines 14, 530) |
| 28 | `plate.row`: also the storage banner and the extra-tab notice (section 1b). | G9 |
| 29 | `bubble.count`: `Main menu` struck from its users: no menus line puts a count there. | G16 (SCREENS-menus line 72) |
| 30 | `ribbon.red`: `Title` and `Credits` struck from its users: no menus line asks for them. | G16 |
| 31 | `pips`: the dot pip also counts Chill stacks beside the snowflake. | G1 (GAME-PLAN-systems line 174) |
| 32 | `node.badge`: also the rim of the dye swatch on an Achievements row. | G13 (SCREENS-menus line 505, LR136) |
| 33 | `card.frame.dark`: also the frame round a large Codex picture. | G13 (SCREENS-menus lines 226, 254) |
| 34 | `pips`: two pieces added, a filled square and an empty square, for the ranks on the ten Upgrades rows. They sit in K15 with the tab pair. | G10 (SCREENS-menus lines 139 to 141, 478) |
| 35 | `slot`: an empty slot on the Resume card is this part at low opacity, the same as the Pause tray. | G14 (LR308 (c)) |
| 36 | `badge`: the gold badge is the NEW badge. | G20 (LR308 (b)) |
| 37 | `button.gold`: the two-line plate stays for the Main menu's LEVEL SELECT with its land line. | G18 |
| 38 | `key.square`, `key.wide`: a by-code state `empty` added (an empty key slot in Remap keys: the cap dimmed, with a dash). | G13 (GAME-PLAN-settings line 234) |
| 39 | Checked by script: more than one painted state only on tab, chip, toggle track, the four map nodes, pips, section strips and badges; no painted pressed, disabled, locked or focused state anywhere, but for the locked map node, which is one of the four map nodes the ruling names as painted. | LR239 (1), (2), (6) |
| 40 | Every plate, bar and strip now carries the plain run asked for in px, worked out by script from its widest use on any shape (6 px per pt, plus 10%); every hollow border carries the run of each straight edge. Where the run cannot fit one generator picture the part says so (section 8). | LR238 (3), (4) |
| 41 | Every piece is now at least 180 px on its short side (divider, fills, thin tracks, notch, pointer, dash and scroll bar were under it). | LR238 (4) |
| 42 | Computer sizes are 1.40 times the pt sizes at 1 px per pt; the script checks that no piece is asked smaller than its largest use on any shape. | LR241 (1) |
| 43 | Picture K25 is dropped and K28 added; K01 to K24, K26 and K27 keep their numbers. | the lead's order update, item 4 |
| 44 | Moved from K16 to picture K03, because the longer plain runs no longer fit the old picture: `bar.boss.notch:notch`. | LR238 (3) |
| 45 | Moved from K15 to picture K03, because the longer plain runs no longer fit the old picture: `timer.flourish:flourish`. | LR238 (3) |
| 46 | Moved from K16 to picture K08, because the longer plain runs no longer fit the old picture: `bar.boss.track:track`. | LR238 (3) |
| 47 | Moved from K14 to picture K09, because the longer plain runs no longer fit the old picture: `chip:unselected`, `chip:selected`. | LR238 (3) |
| 48 | Moved from K15 to picture K11, because the longer plain runs no longer fit the old picture: `pips:diamond_filled`, `pips:diamond_empty`, `pips:star_filled`, `pips:star_empty`, `pips:dot_filled`, `pips:dot_empty`. | LR238 (3) |
| 49 | Moved from K03 to picture K11, because the longer plain runs no longer fit the old picture: `path.dash:travelled`. | LR238 (3) |
| 50 | Moved from K27 to picture K12, because the longer plain runs no longer fit the old picture: `key.wide:cap`. | LR238 (3) |
| 51 | Moved from K18 to picture K14, because the longer plain runs no longer fit the old picture: `field.text:field`. | LR238 (3) |
| 52 | Moved from K08 to picture K17, because the longer plain runs no longer fit the old picture: `plate.row:row`. | LR238 (3) |
| 53 | Moved from K03 to picture K18, because the longer plain runs no longer fit the old picture: `ribbon.caption:ribbon`. | LR238 (3) |
| 54 | Moved from K10 to picture K19, because the longer plain runs no longer fit the old picture: `bar.fill.red:fill`. | LR238 (3) |
| 55 | Moved from K17 to picture K29, because the longer plain runs no longer fit the old picture: `bar.fill.gold:fill`. | LR238 (3) |
| 56 | Moved from K15 to picture K29, because the longer plain runs no longer fit the old picture: `bar.groove.track:track`. | LR238 (3) |
| 57 | Moved from K11 to picture K29, because the longer plain runs no longer fit the old picture: `plaque.land:plaque`. | LR238 (3) |
| 58 | Moved from K11 to picture K30, because the longer plain runs no longer fit the old picture: `badge:iron`, `badge:gold`. | LR238 (3) |
| 59 | Moved from K09 to picture K31, because the longer plain runs no longer fit the old picture: `ring.medallion:ring`. | LR238 (3) |
| 60 | Icons: base weapons (18) and relics (12) are cut from the passed Round 3 sheets first; only a failed cut is painted again, as an edit with the passed sheet handed in. Icon pictures fall from 14 to 9 (84 small icons, twelve to a picture, and 9 medals, six to a picture). | LR238 (7) |
| 61 | Eleven small icons added: Bleed, Burn, Chill, Shock, Rot, controller lost, chest mark, hits taken, Critical chance, Chest luck, and the Roast Haunch (PA4 holds a vial, not a haunch, so it is drawn). | G1, G3, G5, G6 |
| 62 | Seven small icons dropped: export, import, delete, reset, credits, abandon, question. `retry` stays. | G16, G17 |
| 63 | Extra Reroll and Chest redraw are no longer separate drawings: each is the one drawing of the `reroll` and `redraw` button icons. | G5 |
| 64 | Menu icons: the `Loadout` door icon is swapped for an `Outfitter` icon (an armour stand). Menu icons stay at 12. | G11 |
| 65 | Small icons now number 84 (were 82), on 7 pictures of twelve (were 7). Not added: an expand icon (G12), a shrine mark (G4), a Smite or Freeze icon (G2). | G1 to G17, counted by script |
| 66 | Small icons: checked by script that the list holds a left arrow, an X, a padlock, a gear, a pause mark and an info mark. All six were there; `back arrow` and `close` are renamed `left arrow (Back)` and `X (Close)`. None had to be added. | LR242; the lead's order update, item 7 |

Not followed as written: LR238 (3) for 34 pieces whose plain run cannot fit one generator picture, and 5 more with under 10% spare. See `KIT-PARTS.md` section 8.

Version 1 is kept beside these files as `KIT-PARTS_v1.md`, `kit_parts_v1.json` and `build_kit_v1.py`.
