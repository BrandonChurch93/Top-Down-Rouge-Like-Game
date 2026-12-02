# Settings: composed against the references

settings_layout_writer, Mon Nov 30, 2026, written 9:25 PM MT.
Labels: MEASURED (seen on a sheet I opened, or read on a ruler), STATED (written in a named file), UNKNOWN, PROPOSAL (mine).
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference.

## Sheets (22, in this folder)

Made with `g2/look/sbs.py`; the list is in `out/settings/look/mk_sheets.sh`. Composed side: the 100% pictures of the run that ended at 10:10 PM MT (tabs 4 pt lower on the phones than in the 8:22 PM run the differences were first read from; no difference below hangs on those 4 pt).

| Moment | Upright phone | Sideways phone | iPad | Computer |
| --- | --- | --- | --- | --- |
| `group_save` | R6 UI69-3_m1_c take 2 | R6 UI69-4_m1 take 2 | R6 UI69-2_m8 (carried: Round 6 has no m1 on the iPad) | R5 UI34-1 m1 |
| `save_from_pause` | R6 UI69-3_m8_c take 2 | R6 UI69-4_m8 take 2 | R6 UI69-2_m8 | R6 UI69-1_m8 |
| `group_display`, `scrolled_list` | R6 UI69-3_m6_c take 2 | R6 UI69-4_m6 take 2 | R6 UI69-2_m6 take 2 | R5 UI34-1 m6 (`group_display` only) |
| `save_cannot_save` (the banner) | the same m6 | the same m6 | the same m6 | R5 UI34-1 m6 |
| `save_read_only` | R6 UI69-3_m7_c take 2 | R6 UI69-4_m7 take 2 | none | R5 UI34-1 m7 |

Round 5 pictures of the computer come from `dk_decisions/round6/review2/late_changes_checker/clean/UI34-1/` (the only single-moment copies I found). MEASURED: 22 of the 22 sheets opened, 9:18 to 9:27 PM MT.

Sizes of the reference: upright phone by `ruler.py` (plus or minus 1.5 pt); the other shapes read on the sheet (plus or minus 2 pt, computer plus or minus 4 px). Composed sizes are STATED in `layouts/settings/*.json`.

## Arrangement

| # | Reference | Composed | Letter |
| --- | --- | --- | --- |
| A1 | Settings is one framed panel standing on the scene, the scene seen around it (upright: 6 pt at the sides, about 92 pt over, 76 under; sideways: about 75 pt at each side; iPad: about 30 pt around; computer: panel about 1450 by 950 px, centred) | No panel: an iron floor edge to edge with a header bar across the top | B |
| A2 | Title centred (on the panel on wide shapes; in the room right of BACK on the upright phone), crest over it, star divider under it | Title at the left after the Back box, no crest, no divider | B |
| A3 | Back is a worded plate, arrow and `BACK` (upright 101 by 36 pt, sideways 135 by 37) | A 48 by 48 arrow box, no word | B, at 48 high (F: LANDED.json faults the painted 33 to 40 pt) |
| A4 | Upright phone: six groups, three by two | The same | MATCH (LR-K7.3) |
| A5 | Sideways phone: groups in a rail at the left that scrolls (three or four of six in view), content at the right | One row of six tabs over the content | R (LR-K7.3, M16: one row of six, no tab row scrolls; six 52 pt tabs do not fit a 393 pt height as a rail) |
| A6 | iPad: six square picture tiles, two by three (about 173 by 155 pt), content at the right | A rail of six word tabs, 200 by 52 pt | R for the kind (LR-K7.3: tiles retired); B for the size: the rail ends at 55% of the height and the lower 40% of the screen is empty in every short group |
| A7 | Computer: rail and content fill the centred panel | Rail and rows pinned to the left 720 px; the right 1000 px empty | B |
| A8 | Save group, phones: Save status, then four large buttons two by two (upright 160 by 74 pt, sideways 234 by 57); all in view | Four tapped rows, full width, 52 pt, words at the left; on the sideways phone the list scrolls and Delete and Credits are out of view | B (my PROPOSAL 1, rows not buttons, falls) |
| A9 | Save group, iPad and computer: four wide buttons in a column, words centred (iPad about 460 by 62 pt), thin dividers between; on the iPad Credits is set apart by a star divider | Thin rows, words at the left | B |
| A10 | Save status: gold label, an upright divider, the value (phones and iPad: a plate; sideways and computer: a head line with a gold rule under) | A plate with the label in white, a check mark and the value at the right, then `Save version 1` and the two-line scope note | B for the look; C for the two extra lines (M19, LR396: `save_version`, `save_scope`) |
| A11 | From Pause: Import and Delete dimmed, no reason | The line `Not during a run. Open Settings from the main menu.` under Delete | C (M19, LR396; rule DR) |
| A12 | From Pause: a solid panel over the dimmed run | Tabs and rows stand loose on the dimmed run | B (A1 cures it; M21 asks only that it lies over the frozen run) |
| A13 | Other tab: the words and `Take over` stand in the Save status plate (upright: under the words, a gold button about 300 by 52 pt; wide shapes: at the right of the status line) | A banner under the header with `Take over`; the Save status repeats the words | R for the place (rule BN: one banner at the top of every menu) |
| A14 | `Take over` is gold, the screen's main action | A small iron button | B (PROPOSAL: the banner's one action is gold) |
| A15 | Cannot-save banner, upright: icon and words centred on one line, two buttons side by side filling the width | Words at the left, two small buttons at the right under them | B (buttons at 48 high, F: painted 38) |
| A16 | Cannot-save banner, wide shapes: icon and words at the left, two buttons at the right, one line | The same | MATCH in place (sizes: S9) |
| A17 | Upright phone rows: one plate a row, all one height (about 57 pt) | Plates of 52, 60, 62 and 84 pt in one list | B (one height; the help line leaves the plate, A19) |
| A18 | Wide shapes: rows are lines in one content panel, a thin gold divider between (sideways: no divider, wider gaps) | A framed plate for each row | B |
| A19 | Help line of Guide arrows: under the row, the full width of the list, outside the plate | Inside the plate, under the label, in the label's column (three lines on the upright phone) | B |
| A20 | Computer: all eleven Display rows in view, nothing scrolls (row step about 50 px) | Nine rows in view and a scroll bar (step 60 to 70 px) | B |
| A21 | Toggle: the word On inside the pill | The word beside the pill, at its left | R (LR-K2.5: "sets the word On or Off beside the pill") |
| A22 | Scroll bar inside the content panel at its right edge | Beside the rows, outside them | B |
| A23 | A focused row glows on every shape, touch too | A ring only where keys or a controller were used last | R (STATED `dk/README.md:45`, `S.shows_focus`; the ruling's number is UNKNOWN to me) |
| A24 | No key legend | Computer: `Q Previous Tab`, `E Next Tab`, `Esc BACK` at the foot | R (M25, LR402) |
| A25 | Upright phone, the label `Effect brightness` (not in the painted scroll position) | Breaks to two lines beside the slider | B (with larger words: label and value on one line, slider under; no reference shows it, PROPOSAL) |

## Size and weight

| # | What | Reference | Composed | Letter |
| --- | --- | --- | --- | --- |
| S1 | Title capitals | upright 32 pt high (the word 208 pt wide); sideways about 27; iPad about 40; computer about 60 px | 28 pt type, capitals about 19, on every shape | B |
| S2 | Tab word | upright about 21 pt (capitals 15); sideways rail about 24; computer rail about 38 px | 15 | B |
| S3 | `Danger Marks` on a tab | one line (the painter squeezed the letters) | two lines | F (at 21 pt the words are wider than a 115 pt tab; to be measured) |
| S4 | Tab plate | upright 107 by 45 pt | 115 by 52 | R (LR-K7.1; the painted height fails the floor) |
| S5 | Row label | upright 22 to 25 pt (capitals 16 to 18); sideways about 24; iPad about 27; computer about 25 px | 16 on every shape | B |
| S6 | Value in a stepper, percent of a slider | upright about 21 pt | 15 and 16 | B |
| S7 | Help line | upright about 16 pt, white | 12, dim | B |
| S8 | Words on the Save buttons | upright about 22 pt; sideways 24; iPad 28 | 16 | B |
| S9 | Banner words and icon | about 21 pt with a 28 pt triangle | 16 with a 14 pt triangle | B (the library's banner) |
| S10 | Stepper plate | upright 151 by 38 pt | 166 by 40 | R (LR-K3.3; painted fails the floor) |
| S11 | Toggle pill | upright 103 by 36 pt | 64 by 32 | R (LR-K3.1) |
| S12 | Slider | groove about 8 pt, round knob 28, the number at the end (iPad) | the same | MATCH |
| S13 | iPad and computer as a whole | words and rows grow with the screen | the phone's sizes on a larger screen: it reads half size | B |

## Trim

| # | Reference | Composed | Letter |
| --- | --- | --- | --- |
| T1 | Red seal and laurel crest on the panel's top edge | none | B (`panel.crest` is in the kit; its leaves and the seal's star are the kit's, KG7) |
| T2 | Gold divider with a star under the title | none | B (`divider` is in the kit) |
| T3 | Rusted iron frame, gold inner line, a rivet in each corner | none | B (`panel.frame`) |
| T4 | An inner well around the rows or the buttons (gold line; notched top on the upright phone) | none | B |
| T5 | Save buttons: iron plates with a rivet at each end, a warm rim when live, a grey rim and grey rivets when dimmed | rows without rivets; dimmed rows go near black | B (`button.iron`); the dimmed look is R (LR-K2.2, made by code) |
| T6 | The scene behind the panel (sunset and ruin from Title or Main) | iron floor | K (UNKNOWN to me whether the kit holds the menu scene; no such file in `parts/`) |
| T7 | Stepper arrows: filled gold arrowheads about 14 pt | small white marks, grey at the end of the range | K (the kit's stepper) |
| T8 | Warning sign: a filled gold triangle with a dark mark | a thin outline | K (the kit's `warning` icon) |
| T9 | iPad tiles carry a picture each (bell, painting, flag, controller, book, letter) | words only | K (no such icons; LR-K7.2 lets an icon stand where word and icon both fit) |
| T10 | Selected group: gold face with rivets and a glow | gold face and a glow | MATCH, but for the rivets (K) |
| T11 | Help line and notes in the serif face | `small_dim` in the sans face | R (the library's type scale, LR332 (3) L1) until G2R-13 says otherwise |
| T12 | Focus: a soft gold glow | gold line 3 pt with a dark line outside | R (LR-K2.3) |

## Counts

MEASURED by counting the last cell of the 50 lines above, a mixed line by its first letter: B 29, R 11, K 4, C 1, F 1, MATCH 4. F and C also stand second in A3, A15 (F) and A10 (C); K second in T10.

## How I would rebuild each B (one line each; nothing is rebuilt until the ruling's sizes come)

1. A1, A12, T1 to T4. The screen is `panel` with `crest=True` on the scene (or the dimmed run), sized per shape from the reference; inside it the title line, the banner, the groups and one content well. Needs: the panel sizes per shape, a well plate, the scene.
2. A2, A3, S1. Title centred with crest and divider; Back as a worded plate at 48 high. Needs: the library's new header or title banner for a panel (G2R-13), a `back` button kind with arrow and word.
3. A6, A7, S13. iPad and computer: rail and well fill the panel; the rail's six tabs share the panel's height (iPad about 80 pt each; an icon when the kit has one). Needs: a rail tab that may be taller than 52, sizes per shape.
4. A8, A9, T5. Save group: status, then `button.iron` two by two on the phones and in a column on the iPad and the computer, words centred, all in view with no scroll; the reason line stays under the dimmed pair. Needs: the button size for this role per shape.
5. A10. Save status: gold label, divider, value; version and scope lines under it inside the same plate, small. Needs: a gold label role.
6. A13, A14, A15, S9. Banner: larger words and icon; on the upright phone two buttons fill the width at 48 high; `Take over` gold. Needs: the library's banner part changed (shared with the saves writer and every menu).
7. A17, A18, A19, A20. Rows: upright phone one plate a row, one height; wide shapes lines with dividers in the well; the help line under the row at full width; computer row step small enough for eleven rows. Needs: `w.setting_row` with a `lined` kind, a help line outside the plate, row height per shape.
8. A22. Scroll bar inside the well's right edge. Needs: the well's inner room to leave a bar's width.
9. A25. Slider rows on the upright phone: label and number on one line, the slider under. Needs: a two-line slider row in `w.setting_row`.
10. S2, S5 to S8. Sizes by role from G2R-13: tab, row label, value, help, button word. Needs: the roles in `S`.

## Moments with no reference: whose design is carried

- `group_sound`, `group_danger`, `group_controls_touch`, `group_controls_computer`, `controls_touch_only`, `group_gameplay`, `toggle_off`, `slider_part_full`, `slider_forced_zero`, `stepper_choice`, `focus_rail_and_row`, `focus_group_tab`, `text_size_125`, `text_size_150`: the Display design of the shape (UI69-3_m6, UI69-4_m6, UI69-2_m6, UI34-1 m6) without the banner.
- `save_no_run`, `save_export_done`, `save_browser_scope`: the Save design of the shape (UI69-3_m1, UI69-4_m1, UI69-2_m8, UI34-1 m1).
- `group_save` on the iPad: UI69-2_m8 with Import and Delete live.
- `save_read_only` on the iPad: UI69-2_m8 with the banner of UI34-1 m7.
- `save_cannot_save`: the banner of the shape's m6 over the Save design.
- Sideways phone, every moment: the reference's panel, title and content well; the groups as one row of six (LR-K7.3) in place of the painted rail.

## What the reference fails that the composed screen keeps (F, for the rebuild)

STATED in `r6_drafts/references/drafts/round-6/LANDED.json`: Back 33 to 40 pt high; tabs 39 to 46.6; steppers 38 to 40; toggles 28 to 39; banner buttons 32 to 38; `Take over` 46.6 on the sideways phone. The rebuild holds 48 pt for each (52 for a tab) and takes the room from the list, which scrolls.

## After G2R-13 Part 1 (added 10:23 PM MT by my clock, Mon Nov 30, 2026)

Read: `RULINGS-G2.md` from "## G2R-13, Part 1", whole. Nothing is rebuilt until the library's stamp. A size below is the table's value for the four shapes in the order upright phone, sideways phone, iPad, computer; the module names the role and types no number. Widths of words are MEASURED by me with `fonts/Vollkorn-wght.ttf` at weight 700.

### Each B line: the part and the size it will be built with

| # | Built with | Size | Point |
| --- | --- | --- | --- |
| A1, A12, T3 | `w.panel(..., crest=True, title=..., divider_under=True)` on the floor, or on the dim over the frozen run | frame slice about 29 pt; the panel's own size per shape is not in Part 1 (OPEN 1) | 20, 27, 43 |
| A2, S1 | the panel's head, first form: seal on the top edge, the word in gold capitals under it, rule with a diamond | word `display` by fit 46, 34, 64, 77 (steps 1.0, 0.87, 0.74, 0.65). `SETTINGS` is 221.8 pt wide at 46 and 192.9 at 40 | 7, 8, 20 |
| A3 | the Back box, arrow alone, at the head's left | 48, 48, 64, 72. My letter changes from B to R: the painted word `BACK` falls to LR-K5 (OPEN 2) | 13, 23 |
| A6, A7, S13 | rail of `tab` buttons; rail and rows fill the panel; my 720 pt cap and 200 pt rail go | tab 60 / 26 on the iPad, 72 / 35 on the computer; how the rail fills the height is OPEN 4 | 12, 13 |
| A8, A9, T5, S8 | `second` iron buttons with rivets, words centred, one line | 52 / 28, 52 / 28 (corrections 1), 68 / 30, 96 / 45; ladder 1.0, 0.85, 0.72, 0.61. Sideways two by two; iPad and computer a column. Upright: `Import save code` is 136.6 pt wide at the last step (17.1) and a half-width plate holds about 110 pt between its rivets (working: G2R-5's rivet measure on a panel as wide as the painted one), so the four stand one under the other at full width (G2R-5 point 4 c), lettered F; the painted two-line words fall | 13 to 17 |
| A10 | Save status as label, gold line, value (the collator's `w.fact_row`, if the stamp has it; else `el` parts) with the version and scope lines under it | label `label` 20, 20, 26, 32 (corrections 2) in gold; value `value` 16, 16, 22, 34; the two lines `small` 14, 14, 18, 26 | 6, 7 |
| A14, A15, S9 | `chrome.banner` (the library's): words and icon larger, buttons `small` | `small` 40 / 18, 40 / 18, 56 / 26, 80 / 36; my "48 high" for the banner's buttons falls (LR240 (4), drawn 40). Words: `label`. Gold `Take over` is OPEN 7 | 13, 19 |
| A17, S5 | `w.setting_row` on `plate.row`, one height in a list (the tallest control plus `row_in(S)` over and under) | label `label` 20, 20, 26, 32; sides `max(S.pad, row_in(S))` | 7, 39 |
| A18, T4 | wide shapes: rows as lines in one well with a hairline between | not among forms (a) to (f): OPEN 5 | 45 |
| A19, S7, T11 | help line under its row at the list's width, Vollkorn Bold, cream | `small` 14, 14, 18, 26. T11 changes from R to B: every word is Vollkorn | 6, 7 |
| A20 | computer rows from the table; no scroll where the count shows eleven rows fit, else it scrolls (F) | label 32 px, value 34 px | 7, 11 |
| A22 | the scroll bar inside the well at its right edge | the library's `w.Scroll` | none (OPEN 5) |
| A25 | slider rows on the upright phone | `Effect brightness` is 159.9 pt wide at `label` 20: OPEN 8 | 5, 7 |
| S2 | the tab's word, set by the library from the plate; my module passes no size | `tab` 52 / 18, 52 / 18, 60 / 26, 72 / 35; the ladder 18, then 15 on the phones (corrections 5) | 13, 14 |
| S3 | changes from F to B: one line, never wraps. `Danger Marks` is 121.1 pt wide at 18 and 101.0 at 15; an upright tab of a third of the width holds about 91 (working, same panel), so that tab is wider than its neighbours (G2R-5 point 4 a) | down to 15 pt on the phones. The lead (10:24 PM MT) answers one line or two in Part 2 under Settings; until then the tab row is built so either holds: a wider `Danger Marks` tab, or its label on two lines at 15 inside the 52 | 14, 17 |
| S4 | unchanged after all: the tab is 52 high on both phones (Part 1 corrections, point 1, 10:27 PM MT: LR223 and LR-K7 stand); iPad and computer from the table | 52, 52, 60, 72 | 13, corrections 1 |
| S6 | value in a stepper, a slider's number | `value` 16, 16, 22, 34 (the painted 21 falls to the table) | 3, 7 |
| T1, T2 | the seal with its sprigs lapping the top edge by 0.35 of its height; the crest one kit piece whose width follows the seal (about 235 pt at seal 57; a short word under it is noted K, corrections 3); the rule with a diamond | seal 57, 43, 80, 97 | 20, 21 |

Unchanged letters: A5 (R, LR-K7.3), A13 (R, rule BN), A21 (R, LR-K2.5), A23, A24, S10, S11, T12 (R); T6 to T10 (K, the nearest piece stands in and the layout says `STAND-IN`, point 1); A11 (C).

### My PROPOSALS under point 2

- Fall: 1 (Export, Import, Delete, Credits as tapped rows); 2 in its look (the status plate with a check mark; the place of `Save code copied.` is OPEN 6); 3 (rows at most 720 pt, rail 200 pt, bar beside the rows); 11 (an arrow mark on tapped rows); 13 (the groups a ring's reach under the header bar: there is no bar on a panel).
- Stand, as they match the painting or no painting shows them: 5 (the steppers of a group equally wide, painted so); 6 (the dimmed rows of the other-tab state carry no reason, painted so); 7 (Screen shake dimmed while Reduce Motion holds it at 0); 9 (the key `menu.settings.save_browser`); 10 (Controls without section heads; the text size moments scrolled to their row).
- Stand under a letter: 4 and 12 (a ring's room at a focused row, only when keys or a controller were used last: F, a ring is not cut); 8 (the legend and where focus starts: R, M25 and LR402).

### Questions

Struck, answered by Part 1: which typeface the help line takes (point 6); the sizes per role (7, 13); whether the iPad and the computer keep the phone's sizes (12); whether a tab's word may wrap (17); whether the banner's buttons are 48 or 40 high (19); the head's form (20, 27); two-line words on the Save buttons (17, with G2R-5 point 4 c).
What remains is in `out/settings/look/OPEN.md`.
