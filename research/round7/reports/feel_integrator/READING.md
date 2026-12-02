# READING of /root/feel_integrator

Nov 30, 2026, Mountain Time. 34 edits in 4 files: `BALANCE-feel.md` 12 (F01 to F12), `model/check_feel.py` 4 (C01 to C04), `BALANCE.md` 16 (B01 to B16), `BALANCE-weapons.md` 2 (W01, W02). Brought up to the lead's answer A15 (6:28 PM MT): its point 1 is the last sentence of B05, its point 2 is B16. Line numbers are base lines unless the line says after.

## (a) Every instruction and what became of it

| Instruction | Outcome |
|---|---|
| LR333 point 1, feel 186 | Applied, F03: a Read with note before the line; the line's own words stand. |
| LR333 points 3 and 4, feel 186 to 189 | Applied, F04 (two bullets after the hurt circle), F12 (row `mark_paint_outset_L`). |
| LR333 point 4, the check line | Applied, C01 and C03. Prints `ClearancePad floor (LR333 point 4): 0.150 L >= 0.125 L -> PASS`. |
| LR333 point 7 | Applied, F06 (first sentence of the block), F12 (row `shot_flight_height_L`). |
| LR333 edit list, feel 107 | Applied, F01. |
| LR333 point 12 (widths keep their values) | Not applied: LR458 and LR471 changed them (later governs). |
| LR458, feel 189 and 308 | Applied in LR471's exact words, F05 and F08. |
| LR471 (10) points 5 to 8, feel 189, 289, 308, 536 | Applied letter for letter, F05, F07, F08, F11. F07 and F08 add only a citation after the ruling's words. |
| LR471 (10) point 9, script line 56 and line 470 | Applied, C02 and C04. |
| LR471 (10) point 10, feel 328 and 367 | Applied, F09 and F10. |
| LR471 (9) point 3 and (12) point 7: feel 361, 370, 355 | Already true, no edit: 361 says `No danger or collider`; 370 gives the 3.00 opening; 355 is not a way out. |
| LR474 (8) points 1 to 8, the block and the rows | Applied, F06 (block before `### Mounted rider edge and contact shadow`, right after the Knight circles) and F12 (13 rows). |
| LR474 (8) point 7, weapons 1210 and 1333 | Applied, W01 and W02. Nothing else there. |
| Section 8 count | 99 before, 113 after, 14 rows added (F12). Exit 0, no FAIL line. |
| LR471 (4), balance 1079 | Applied, B08. |
| LR471 (5), a row for `warlord.muster.gap_offset_L` | Applied, B04; B10 adds the name to line 1089's list of kit values held above. `ev_ring_gap_L` (324, 971) stays, as the ruling says. |
| LR471 (9) point 1, balance 1234 | Applied, B14. |
| LR471 (14) point 4, rows for the new names | Applied: B07 (`way_out_solid_L`, `way_out_clear_L`), B05 (`mark_state`), B08 (the Marksman's two), B04, B06 (`runner.caltrop.spacing_L`), B11 (`owl.feather.bank_step_deg`), B12 (`ferryman.pocket_ring_L`), B13 (`ettin.chunk.dist_L`), B15 (`hierarch.post_offset_L`); B09 the count sentence. |
| `EscapeGap` and `boss_safe_gap_L` to 2.1 L wherever the file states them | `BALANCE.md` stated neither; B07 adds a row for each (LR471 (10): a row for each). Feel: F05, F07, F08. |
| Search: `EscapeGap` beside 1.25, `boss_safe_gap_L` beside 1.5 or 1.50 | Finds nothing in my four files after the edits. |
| LR467 marks, feel 123 | Applied, F02. The table's times, margins and results are untouched. |
| LR467 marks, balance 486, 493, 978 | Applied, B01, B02, B03 (they called a regular's every special attack marked). |
| LR467 marks, sentences that stand | Feel 105 and 127 (off-screen attacks are bosses', lords' and events', all marked), 116 (table row, numbers only), 87, 188 and 383 (a tell is still a tell). Balance 186 to 197 (names only), 1306 (events keep marks). Balance 329 got the lead's sentence, B16 (A15 point 2). `BALANCE-build.md` 94 and 108, `weapon_mark_colour_rule`: marks in general, no edit. |
| P8-E names | None is mine; see FOR-OTHERS.md. |
| Behaviours report, feel rows | Every row is PASS, not a width, or ruled by LR471 (10) and (12); see (c) for F 288 and 290. |

Checks on the work copy: `apply.py` twice (34 applied; second run changes nothing, exit 0). `check_feel.py` exit 0, three lines differ from before (count, the new pad line, 3.12 L). `check_build.py`, `check_catalogue.py`, `check_weapons.py` exit 0, output the same as base. `check_settings.py` exit 1 on base and work alike (it calls git in a copy that has none). `check_text.py` exit 1 on base and work alike, same output (1 error, `menu.codex.tab_bestiary`). `style_check.py` and `verify_quotes.py` on the three Markdown files: exit 0, nothing listed. `changes.diff` also shows two `Only in work` lines: the five pictures fetched as the task file says.

## (b) Every sentence I worded myself, in full

- F01: `The ride out this measures ends at the painted edge of the mark, the card's shape grown by mark_paint_outset_L (0.32 + 0.15 = 0.47 L, Knight circles below), so floor shown clear is floor the game counts as clear (LR333 point 4).`
- F02: `provided the warning appears on frame 1 of the tell: the wind-up's first key and its sound for a regular's close strike or shot, which has no ground mark (LR467 (2)), and the ground danger mark with the always-on entry chevron where LR467 (1) gives a mark; no tell time, margin or result in this table moves (LR467 (3))`
- F03, the frame round the ruling's words: `(Read with LR333 of Nov 30, 2026: one ground plane. ... The words sits tightly inside the horse's chest in this line describe the circle's size, not its place (LR333 point 1, PROPOSAL of Project Planner).)`
- F04, mine inside the ruling's words: `(derived; PROPOSAL of Project Planner, LR333 point 3)`; `as GAME-PLAN-settings.md (Danger marks in colour) says` for the ruling's `line 111`, since line numbers move; `Why that number (LR333 point 4, PROPOSAL of Project Planner):`; `the rider's ground pivot` for `the pivot`; `(the ladder sheet read for LR333)`; `a check line in check_feel.py says so`.
- F06: the heading `### The shot in flight (PROPOSAL of Project Planner, start values; LR333 point 7, LR474 (8))`; each bullet's citation; `(BALANCE-weapons.md)` in point 7; point 8 ends `as the card says` with the card's words unquoted, because `verify_quotes.py` keeps double quotation marks for Brandon's words; the last bullet: `Whether a shot is seen in flight on a phone is UNKNOWN until the first build (LR467 (9) point 3).` The rest is the ruling's.
- F12, the fourth cell of each row: `Derived, rider_hurt_radius_L + ClearancePad: every floor mark that can hurt the rider is painted as the card's shape grown outward by this`; `Height at which a shot in flight is drawn above its ground shadow`; `Width of a shot's ground shadow as a share of its collision disk`; `Height of a shot's ground shadow as a share of its collision disk`; `Strength of a shot's ground shadow, colour #101112`; `Soft edge of a shot's ground shadow`; `Dark rim laid by code round a painted missile, never under 2 px; doubles to 0.062 L with highlight_enemy_attacks on`; `Bright line laid by code just inside the dark rim`; `Length of the tail behind a missile`; `Strength of the tail at the missile, falling to nothing`; `Every point of the lifted collision disk lies within this of a drawn pixel of the shot`; `Longest painted missile`; `Travel within which a shot's height eases to the flight height`; `Round a drawn missile the listed weapons draw at effect_in_mark_alpha`. Unit `ratio` for shares and strengths, `No` in the last cell.
- C03, printed: `ClearancePad floor (LR333 point 4): 0.150 L >= 0.125 L -> PASS`; on failure the script records `ClearancePad 0.150 L < floor 0.125 L (LR333 point 4)`.
- B01: `attacks with a tell 85%, whether a ground mark or a regular's wind-up alone gives the warning (LR467 (2)),`
- B02: `attacks with a tell 85% dodge_tell (marked, or for a regular's close strike or shot warned by the wind-up alone, LR467 (2))`
- B03: `Model only: attacks with a tell per special enemy per second. A regular's close strike or shot has no ground mark and its wind-up is the warning, with the same tell length, so the rate does not move and the model needs no new run (LR467 (2), LR467 (3)).`
- B04: `Bosses file: how far along the Muster Line's row the centre of its gap lies from the rider's ground point at lock; 0 gives the card as it stood (LR471 (5)). Not modelled. Mirror: the owner is ENEMIES-bosses.md, and the value matches it.`
- B05: `Not a number: the painter's name for how a danger mark is drawn. A preview is the later mark's outline alone, at the footprint it will have when live, drawn in separate dashes, with no wash, no solid edge and no front; a mark shown only as a preview does not close floor on an earlier beat (LR471 (2)). Listed so every file has one name (LR471 (14) point 4).` Its last sentence, `Mirror: the owner is GAME-PLAN-settings.md (Danger marks in colour), and the value matches it.`, is the lead's (A15 point 1).
- B16 is the lead's sentence, not mine (A15 point 2): `So does the hit shape of an unmarked authored strike (LR467 (3)).`
- B06: `Bosses file: centre to centre between the five Landing rings of the Runner's Caltrop Spill, which touch rim to rim, a line 6.0 L long (LR471 (7) point 3). Not modelled. Mirror: the owner is ENEMIES-bosses.md, and the value matches it.`
- B07, four rows: `Bosses file: the least width of a way out between two danger marks, measured between the cards' shapes (LR458, LR471 (10)). Not modelled. Mirror: the owner is ENEMIES-bosses.md, and the value matches it.` / `The regulars' file's name for the same width, between two damage shapes (LR458, LR471 (10)). Not modelled. Mirror: the owner is ENEMIES-behaviours.md, and the value matches it.` / `The least width of a way out between a damage shape and a solid (a wall, a pillar, a ring wall, a body that blocks): 1.16 plus one 0.47 L paint outset (LR458, named by LR471 (10)). Not modelled. Mirror: ENEMIES-bosses.md and ENEMIES-behaviours.md state it, and the value matches them.` / `The least width of a way out between two solids, and the floor neither painted nor solid that each of the other widths leaves: wider than the rider's own picture (LR458, LR471 (10)). Not modelled. Mirror: ENEMIES-bosses.md and ENEMIES-behaviours.md state it, and the value matches them.`
- B08: `The one gap is at least 2.1 L clear at the rider's distance and lies two lines over from the rider; the two lines beyond it swing outward no farther than the fit for a rider at 2.5 L (LR471 (4)).`
- B09: `Read with LR471 of Nov 30, 2026: four of the rows are sizes LR471 gave where a card had none (owl.feather.bank_step_deg, LR471 (7) point 1; ferryman.pocket_ring_L, LR471 (8) point 3; ettin.chunk.dist_L, LR471 (8) point 4; hierarch.post_offset_L, LR471 (9) point 4), and boggart.lee_width_L is 2.1 L (LR471 (9) point 1).` Also `190` becomes `194` three times.
- W01 and W02: `Within shot_clear_radius_L (BALANCE-feel.md) of a drawn enemy missile the listed weapons draw at this share too, as they do inside a mark (LR474 (8) point 7).`

Where the rows went and why. Section 11 of `BALANCE.md` mirrors the bosses file's shared settings in one run of rows (1076 to 1080). The three widths stand right after the row that holds the way-out check's reach margin (`boss_reach_margin_s`, 1076), since they are the same check's widths. `EscapeGap` stands with them: Section 11 has no rows for the regulars' file, and LR471 (10) calls it the same width under another name. `mark_state` follows the two rows that mirror names of `GAME-PLAN-settings.md` (1058, 1059), the first of them also `Not a number`. The Warlord's and the Runner's names stand beside their own rows (1030, 1069). The four land signatures are land-card settings, so they stand in the appendix beside their boss's other names.

## (c) What does not fit

- Leftover number, B09: `194`. It is 190 + 4, my sum. MEASURED by count: the appendix held 190 rows and holds 194 after B11, B12, B13 and B15. The sentence also says the cards hold as many pairs; that is true only when the four cards carry the new names (FOR-OTHERS.md). Ruled by A15 point 3: it stands, and the lead checks the cards on the merged copy.
- The appendix rows carry no citation: the table is three bare columns and is said to be regenerated by script from the cards, so a citation in a cell would be lost or would break its form. B11 to B15 are cited once, in the sentence above the table (B09). Ruled by A15 point 4: no citation in the cells.
- The mirror rows of B04, B06, B07 and B08 say `the value matches it`. That holds only once the bosses and regulars integrators' edits land. A15 point 5: the lead checks it on the merged copy.
- `mark_state` (B05): LR471 names no owner. A15 point 1 names `GAME-PLAN-settings.md`; the Mirror sentence is in the row now.
- Balance 329, `All active marks still count in its safe-path check`: true, but since LR467 (3) an unmarked strike's hit shape counts there too. A15 point 2 adds the sentence (B16).
- Feel line 5 says the script reads `25` numeric keys; it still verifies 25 (the output says so). The 14 new rows are parsed and counted, not asserted against typed values: the task says add nothing else to the script. A15 point 8: the 25 stand.
- The behaviours report's note on F 288 and 290 (a Bridge ring more than 0.44 L off centre leaves under 1.16 L on one side) has no ruling in LR471. Nothing changed. A15 point 7: not a way out, no words change.
- `check_feel_output.txt` in the repo is now three lines behind my run (FOR-OTHERS.md).
- Every `1.25 L` and `1.5 L` left (lines after the edits). `BALANCE-feel.md`: no `1.25 L`; every other 1.25 is the zoom cap `boss_camera_max_zoom_out` (74, 78, 85, 95, 136, 142, 145, 149, 155, 164, 176, 448, 564). 1.5 L: `pickup_reach_L` (5, 192, 484), `camera_wall_overscan_L` (175, 460), `mouse_steer_full_L` 1.50 L (282, 534); art sizes (342 the Standing Stone, which stays 1.5 L across by LR471 (9) point 1; 351; 355; 365; 367 the Ettin's blind side, LR471 (8) point 6); tell seconds 1.50 (114, 115); `boss_camera_ease_s` 1.5 s (136, 176, 447). `BALANCE.md`: no `1.25 L`. 1.5 L: `pickup_reach_L` (71, 930, 1302); appendix `fox.headoff_range_L` 1111 and `sentinel.graft.reach_L` 1119 (ranges, bosses_a rows 36 and 46), `colossus.sinkhole.lip_width_L` 1144, `bellcaptain.bank.inset_L` 1166, `smuggler.hop.catch_range_L` 1173, `goldthief.burrow_ring_L` 1194 (LR471 (8) point 6), `hierarch.inside_L` 1287 (a range to the Hierarch, bosses_c line 173). Every other 1.5 or 1.25 there is a multiplier, a share, a count of levels or a time in seconds.

## (d) Every UNKNOWN an edit leans on

- F06 and F12: the shot-in-flight values are start values; the lead confirms or changes them on the stills LR474 (8) orders. Whether a shot is seen in flight on a phone is UNKNOWN until the first build (LR467 (9) point 3).
- F04: 0.47 L is derived; it moves if `rider_hurt_radius_L` or `ClearancePad` moves. The script does not check the sum.
- B04 and B08: `warlord.muster.gap_offset_L` = 2.5 and `marksman.wall.gap_lines_over` = 2 are on the first-build list (LR471 (14) point 7). B13: `ettin.chunk.dist_L` = 3.5 likewise.
- B01 to B03: the 85% dodge share is a model assumption, UNKNOWN until play, and whether a wind-up alone is read as well as a mark is LR467 (9) points 1 and 2.
- B05: whether the dashed preview reads cleanly is UNKNOWN until drawn (LR471 (2)).
