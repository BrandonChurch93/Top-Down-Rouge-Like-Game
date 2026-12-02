# Settings: composed against the references

settings_layout_writer. Written again Tue Dec 1, 2026, 4:14 AM MT, after the render of the Part 2 build; brought up to P2C-82 at 5:58 AM MT (29 pictures of the Save group rendered again, PASS). Brought up to P2C-88 at 6:55 AM MT: the five buttons in capitals, 31 pictures rendered again (the Save group's 29 at 6:30 AM, `group_controls_computer` on the iPad and the computer at 6:50 AM), PASS; the 24 sheets made again, six opened (`save_from_pause_upright_phone`, `group_save_sideways_phone` at full size; `group_save_ipad`, `save_from_pause_reason_sideways_phone` and the two `group_controls_computer` pictures in one montage).
Labels: MEASURED (seen on a sheet or picture I opened, or read in a layout file), STATED (written in a named file), UNKNOWN, PROPOSAL (mine).
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit or the art library lacks the piece; B to be rebuilt to the reference. A line may carry `library`: the part is the library's and my module only places it.

## What was rendered (MEASURED)

- Text size 100%, four shapes, every moment: 88 pictures in `out/settings/` (upright phone 22, sideways phone 23, iPad 23, computer 20; the new one is `save_from_pause_reason`, sideways phone only). The two moments pinned at 125% and 150% (`text_size_125`, `text_size_150`) are among them at their own sizes (corrections 1, section C).
- Module: Part 2, corrections 1, and the library's three stamps (tall panel, panel head with Back, lined well, lined row heights, banner S3, fact rows in cells).
- Result: PASS on all 88 (the Save group's 29 pictures again by 5:56 AM MT after P2C-82; the others at 4:13 AM). The first pass of the three wide shapes (3:41 AM) gave MISS on `save_from_pause` alone, 8 contrast misses (level, health, gold, kills, clock), every one on a HUD readout the panel cuts; cured in the layout by PROPOSAL 1 below and rendered again: PASS on the four shapes. No file in `out/settings/` holds a MISS.
- Sheets: 24 in this folder (two more for the tooltips on the sideways phone: `save_from_pause_reason`, `save_export_done`; the Save group's sheets made again and opened 5:56 to 5:58 AM), made by `mk_sheets.sh` with `g2/look/sbs.py`; all 22 opened by me, 3:50 to 4:15 AM MT (six at full size, the rest three or four to a montage).

| Moment | Upright phone | Sideways phone | iPad | Computer |
| --- | --- | --- | --- | --- |
| `group_save` | R6 UI69-3_m1_c take 2 | R6 UI69-4_m1 take 2 | R6 UI69-2_m8 (carried: Round 6 has no m1 on the iPad) | R5 UI34-1 m1 |
| `save_from_pause` | R6 UI69-3_m8_c take 2 | R6 UI69-4_m8 take 2 | R6 UI69-2_m8 | R6 UI69-1_m8 |
| `group_display`, `scrolled_list` | R6 UI69-3_m6_c take 2 | R6 UI69-4_m6 take 2 | R6 UI69-2_m6 take 2 | R5 UI34-1 m6 (`group_display` only) |
| `save_cannot_save` | the same m6 | the same m6 | the same m6 | R5 UI34-1 m6 |
| `save_read_only` | R6 UI69-3_m7_c take 2 | R6 UI69-4_m7 take 2 | none | R5 UI34-1 m7 |

## Differences that stand, each with its letter

Composed sizes are MEASURED in `layouts/settings/*.json` at 100%, in the order upright phone, sideways phone, iPad, computer (computer in px). Painted sizes are those of the first reading (history below), by `ruler.py` on the upright phone and by eye on the sheet elsewhere.

| # | Reference | Composed | Letter |
| --- | --- | --- | --- |
| D1 | The menu landscape (sunset and ruin) round the panel | The library's marked placeholder under black 60%: a dark violet field | K, STAND-IN, ART OWED (`settings 1` (c)) |
| D2 | Upright panel from x 6 to 387 | x 16 to 377, y 92 to 775 | F (`settings 1` (a): the page's sides) |
| D3 | Sideways panel leaves about 50 pt of scene at each side | The design box's width, 59 to 793, y 29 to 369 | R (`settings 1` (b)) |
| D4 | Back is a worded plate, arrow and `BACK` | The arrow box in the head at the left, 48, 48, 56, 76 | R (`settings 2`, SHARED S9) |
| D5 | Upright head word about 46 pt | 40 | F: the word steps down to hold beside Back in the head's room (MEASURED in the count; told to the lead at 1:32 AM) |
| D6 | Head on the sideways phone: full head with a star rule | Small head, word 32, no rule | R (`settings 3`, N5) |
| D7 | Upright tabs: three by two, words about 21 pt | Three by two, words 15 | F: `Danger Marks` holds on one line in a third of 323 pt only at the tab steps' third step (MEASURED in the count). Sheet question 1 |
| D8 | Sideways: a rail at the left that scrolls | One row of six tabs, words 18 | R (`settings 3`, M16) |
| D9 | iPad: six picture tiles, two by three | A rail of six word plates, 214 wide, plate 64, words 26 | R (`settings 4`, P2C-13: accepted as built) |
| D10 | Computer: rail of riveted plates | Rail 311 px, plate 75, words 38; the plates carry no rivet and unselected words are greyer | R for the sizes (P2C-13); K for the rivets and the tone (`tab`, library) |
| D11 | Upright rows: a plate a row, about 57 to 62 pt | A plate a row, 70 (98 where a slider or a second line stands under the label) | F: one height for the list, set by the labels that take two lines at `label` 20 beside their control (four of eleven in Display: `Health bar under mount`, `Reduce motion`, `Damage numbers`, `Graphics quality`; the painter squeezed them onto one). Sheet question 2 |
| D12 | Wide shapes: rows as lines in one well, a gold line between | The library's lined well; rows 60, 62, 84 | MATCH in kind (`settings 5`); the well's colours are STAND-IN (P2C-42, `WELL_INK`, library) |
| D13 | Sideways: no line between rows, wider gaps | A line between rows as on the other wide shapes | R (`settings 5`: `the thin line between rows on all three`) |
| D14 | Sideways Display: three rows in view | Three rows in view (window 178 pt) | MATCH |
| D15 | Computer Display: all eleven rows in view | The list scrolls: content 902 px in a window of 695.5 | F: the library's lined row for a switch is 84 px (third stamp, 3:23 AM: the control and its least gap over and under); the reference here is Round 5's |
| D16 | Help line of Guide arrows inside the focused row's glow, three things named | Under its row at the row's sides, `small` Bold; two things named | R for the place (`settings 5`); C for the words (the key's string) |
| D17 | Save status: gold label, upright line, value (a head line with a gold rule on the sideways phone and the computer) | The library's fact row in cells: label cell, line, value centred in cream, in a plate, on every shape | R (P2-4, the fact row; painted in cells on UI69-3_m1_c and UI69-2_m8); `w.fact_rows(form='cells')`, library. One form on all four shapes is my choice: PROPOSAL |
| D18 | Nothing under Save status | `Save version 1` and the scope notice in `small` Bold, sharing a line where they hold | C (M19, LR396); sharing the line is my PROPOSAL |
| D18a | Upright Save: four large buttons two by two | Four `second` buttons in a stack, the page's width | R (`settings 6` (c): `The upright phone takes the stack of four on one line each, not the two-line two by two`; `UI69-3_m1_c` itself stacks them, the sheet shows take 2) |
| D19 | No word after the code is copied | `Save code copied.` in the library's tooltip over `EXPORT SAVE CODE`; no room kept, the four buttons at one pitch. While it shows it lies over the version and scope line | R (P2C-82 (a)) |
| D19a | The five buttons in mixed case (`Export save code`, `Import save code`, `Delete save`, `Credits`; `Remap keys`), words large on the plates | Capitals: `EXPORT SAVE CODE`, `IMPORT SAVE CODE`, `DELETE SAVE`, `CREDITS`, `REMAP KEYS`. MEASURED in the layouts: the word is at the ladder's step 23.5 on both phones (28 before; plates 323.5 and 311 pt wide), 30 on the iPad, 45 on the computer, the same at 100%, 125% and 150%; the four Save buttons at one step in all 31 layouts that draw them. The six group plates stay in mixed case | R (P2C-88 (a), (b), (f)); the step is the library's (G2R-13 points 13, 16) |
| D20 | Sideways Save: the four buttons whole in view | The same at 100%: the group is 178 pt in a window of 178, from a menu and from Pause. The air between the status block and the first pair is 4 pt, not 8 | MATCH; the 4 pt is my PROPOSAL (with 8 the group is 182 and scrolls 4) |
| D21 | iPad Save: Credits set apart by a star divider | Credits follows Delete at the common gap | B (small; not asked in `settings 6`, UNKNOWN whether wanted) |
| D22 | From Pause: Import and Delete dimmed, no reason | Upright phone, iPad, computer: the reason line once under Delete. Sideways phone: no line; a tap on a dead button shows it in the tooltip over it (moment `save_from_pause_reason`), where it lies over Export | C (`settings 6` (b)); R (P2C-82 (b), P2-42) |
| D23 | From Pause: one darkened field round the panel, no HUD readout over it | The HUD whole under black 75%; on the sideways phone no HUD | R (P2C-62 (e)); the sideways phone is my PROPOSAL (as Pause, P2C-52 (b)) |
| D24 | Other tab: the words and `Take over` in the Save status plate | One banner at the head of the panel's room, `Take over` gold; the status repeats the words | R (rule BN, `settings 7`, SHARED S3) |
| D25 | Cannot-save banner, upright: icon and words centred, two buttons filling the width | Words at the left, the two `small` buttons on a second row as equal halves | R (`settings 7`) |
| D26 | Warning sign: a filled gold triangle | A thin outline | K (the kit's `warning` icon, library) |
| D27 | Stepper: filled gold arrowheads about 14 pt on a riveted plate | Small pale marks on a plain plate | K (the kit's stepper, library) |
| D28 | Toggle: the word On inside the pill | The word beside the pill at its left | R (LR-K2.5) |
| D29 | A focused row glows on touch too | A ring only where keys or a controller were used last | R (`S.shows_focus`, `dk/README.md`) |
| D30 | No key legend | Computer: `Q Previous Tab`, `E Next Tab`, `Esc BACK` at the foot of the panel's room | R (M25) for the legend; its place inside the panel is my PROPOSAL |
| D31 | Buttons of a list on the wide shapes run the well's width | They stand inside the row's sides | PROPOSAL |

MATCH on the sheets (MEASURED by eye): the seal and leaves on the panel's top edge, the frame with corner rivets, the gold selected tab, the slider, the scroll bar inside the well at its right, the banner's place and one-line form on the wide shapes, the Save buttons two by two on the sideways phone and in a stack elsewhere.

## STAND-IN (what still stands in)

1. The menu landscape behind Settings opened from a menu: the library's marked placeholder (ART OWED). D1.
2. The lined well's colours, `WELL_INK` (P2C-42): the library's, until the kit's pieces land. D12.

Nothing else stands in: the panel, its head with Back, the well, the banner and the fact row are the library's own parts since its stamps of 2:32 and 3:23 AM.

## PROPOSALS in the module (`scr.propose`; P2C-82 (d): they stand)

1. From Pause on the sideways phone no HUD is drawn (as Pause, P2C-52 (b)); the other shapes lay the whole HUD under the dim, ruled as P2C-62 (e). MEASURED on the first render (3:41 AM): 8 contrast misses, every one on a cut HUD readout.
1a. On the sideways phone the air between the Save status block and the first pair of buttons is 4 pt (`S.pad_s / 2`), not 8: the group then holds whole in its window at 100% (P2C-82 (a)).
1b. Closed (P2C-107; the library's eleventh stamp, 7:19 AM): from Pause the reason line parts Credits from the other three buttons by more than twice the gap; the four now carry `group='save'` in `w.button`, and the library holds them at one step (23.5 on the phones). The module writes no size. MEASURED at 8:05 AM MT: count PASS at the three Text sizes, 0 of 88 layouts moved against the rendered ones, so no picture was made again.
2. The key legend inside the panel, at the foot of its room.
3. Buttons of a list inside the row's sides on the wide shapes.
4. Version and scope share a line where they hold.
5. At 125% and 150% each row is as high as its own words need.
6. No reason line in the read-only second tab (the banner says it).
7. Screen shake dimmed while Reduce Motion holds it at 0.
8. The legend's words: Previous Tab, Next Tab, BACK.
9. Ring room round the rows only when keys or a controller were used last.

## Not rendered

125% and 150% beyond the two pinned moments: the count holds at both sizes (MEASURED, `--no-render`, 87 layouts each, 0 WARN). The arrangement changes there in two places: each row takes its own height, and on the upright phone a slider's number takes its own line at 150% for `Screen shake`. Not rendered yet (corrections 1, section F point 2 asks them only where a cure changed the arrangement; these wait for the lead's word on the 100% sheets).

---

# History (superseded by the section above)

The text below is the first reading of Nov 30 and the notes of 10:23 PM and 1:29 AM. Its B lines are built or ruled now; its STAND-IN list of 1:29 AM is out of date.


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
| A21 | Toggle: the word On inside the pill | The word beside the pill, at its left | R (LR-K2.5: `sets the word On or Off beside the pill`) |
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

Read: `RULINGS-G2.md` from `## G2R-13, Part 1`, whole. Nothing is rebuilt until the library's stamp. A size below is the table's value for the four shapes in the order upright phone, sideways phone, iPad, computer; the module names the role and types no number. Widths of words are MEASURED by me with `fonts/Vollkorn-wght.ttf` at weight 700.

### Each B line: the part and the size it will be built with

| # | Built with | Size | Point |
| --- | --- | --- | --- |
| A1, A12, T3 | `w.panel(..., crest=True, title=..., divider_under=True)` on the floor, or on the dim over the frozen run | frame slice about 29 pt; the panel's own size per shape is not in Part 1 (OPEN 1) | 20, 27, 43 |
| A2, S1 | the panel's head, first form: seal on the top edge, the word in gold capitals under it, rule with a diamond | word `display` by fit 46, 34, 64, 77 (steps 1.0, 0.87, 0.74, 0.65). `SETTINGS` is 221.8 pt wide at 46 and 192.9 at 40 | 7, 8, 20 |
| A3 | the Back box, arrow alone, at the head's left | 48, 48, 64, 72. My letter changes from B to R: the painted word `BACK` falls to LR-K5 (OPEN 2) | 13, 23 |
| A6, A7, S13 | rail of `tab` buttons; rail and rows fill the panel; my 720 pt cap and 200 pt rail go | tab 60 / 26 on the iPad, 72 / 35 on the computer; how the rail fills the height is OPEN 4 | 12, 13 |
| A8, A9, T5, S8 | `second` iron buttons with rivets, words centred, one line | 52 / 28, 52 / 28 (corrections 1), 68 / 30, 96 / 45; ladder 1.0, 0.85, 0.72, 0.61. Sideways two by two; iPad and computer a column. Upright: `Import save code` is 136.6 pt wide at the last step (17.1) and a half-width plate holds about 110 pt between its rivets (working: G2R-5's rivet measure on a panel as wide as the painted one), so the four stand one under the other at full width (G2R-5 point 4 c), lettered F; the painted two-line words fall | 13 to 17 |
| A10 | Save status as label, gold line, value (the collator's `w.fact_row`, if the stamp has it; else `el` parts) with the version and scope lines under it | label `label` 20, 20, 26, 32 (corrections 2) in gold; value `value` 16, 16, 22, 34; the two lines `small` 14, 14, 18, 26 | 6, 7 |
| A14, A15, S9 | `chrome.banner` (the library's): words and icon larger, buttons `small` | `small` 40 / 18, 40 / 18, 56 / 26, 80 / 36; my `48 high` for the banner's buttons falls (LR240 (4), drawn 40). Words: `label`. Gold `Take over` is OPEN 7 | 13, 19 |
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

## After Part 2: the module rewritten, counted with no render (Tue Dec 1, 2026, 1:29 AM MT)

No picture was made: the sheets in this folder still show the old build. They are made again at the menus' release.
The module is `screens/settings.py`, rewritten to Part 1, its four lists, G2R-13a, Part 2 and `settings 1` to `settings 10`.

### Count (MEASURED, `make.py settings --text-scale all --no-render`, then `dk.measure --fit-layout --longest`)

- Text size 100%, 125%, 150%: 87 layouts each, lint PASS, no MISS, no warning.
- With the longest values: 86 of 87 files with 0 misses at 100%. The 2 misses are in one file, `save_from_pause` on the upright phone and are the HUD's own boxes under my panel (`health` `9,999 / 9,999` over by 23.2 pt, `gold` `9,999,999` over by 19.0 pt), laid by `chrome.hud`, not by this module.

### What stands now (STATED in the layouts)

| Thing | Upright phone | Sideways phone | iPad | Computer |
| --- | --- | --- | --- | --- |
| Panel box | x 16 to 377, y 92 to 775 | x 59 to 793, y 29 to 369 | x 30 to 994, y 66 to 725 | 1440 by 940 px centred |
| Head word | 40 (step 0.87) | 32 (`display2`, small head) | 60 | 82 |
| Back box | 48, on the word's line | 48, on the word's line | 56 | 76 |
| Groups | two rows of three, word 15 | one row of six, word 18 | rail 214 wide, tab 64 / 26 | rail 311 wide, tab 75 / 38 |
| List window, no banner | 454 high | 184 high | 523 high | 706.5 high |
| Row height at 100% | 70 (slider rows 98) | 62 | 66 | 80 |

### STAND-IN (search the module for the word)

| Place | What stands | Waits on |
| --- | --- | --- |
| `PANEL_Y`, `PANEL_X`, `PANEL_PX` | the panel's box as numbers of `settings 1`, held in the module | a name in the library (asked of the library builder by mail) |
| the ground from a menu | the library's marked placeholder, no words, under black 60% | ART OWED: the kept menu landscape |
| `status_plan`, `status_plate` | Save status as label in `body` Bold and value in `value` on a `plate.row`, built from the library's lines | the library's fact row (P2-4, early release) |
| the banner | `chrome.banner` as stamped: words in `body`, buttons at their own widths at the right | the library's banner to S3 (words `label`, `Take over` gold, the pair as equal halves on a second row) |
| the rows on the sideways phone, the iPad, the computer | a `plate.row` per row | the well with lined rows (P2-55, second stamp) |

### Named values read off the paintings

| Value | Number | Sheet |
| --- | --- | --- |
| panel, upright phone | sides the page's, y 92 to 775 | `UI69-3_m1_c` (the lead's reading in `settings 1`) |
| panel, sideways phone | the design box's width; top 29 = the box's top and the seal's lap (17); no number of its own | `UI69-4_m1`, `take 2` |
| panel, iPad | x 30 to 994, y 66 to 725 | `UI69-2_m8` |
| panel, computer | 1440 by 940 px centred | `UI69-1_m8` |

### Where a number of Part 2 does not hold in the count

- `settings 2`, S9, point 8 (upright phone): the head's word stands at 40 (step 0.87), not 46. At 46 the word is 221.8 pt and the panel's inner width is 323, so it would stand 2.5 pt from Back's 48 pt box; the head's room is the inner width less Back's box and 8 pt of air at each side (211 pt).
- P2-23, correction 13 (upright phone): the tabs come out at step (c), word 15, widths as the words ask (88, 94, 125). Inside the panel the tab row is 323 wide, not 361; `Danger Marks` at 18 is 121.1 pt.
- `settings 3` (sideways phone): the list keeps 184 pt, not about 200. Back's 48 pt box centred on the word's line reaches 16 pt under the small head's foot, so the tabs start at y 102, not 86. At 100% these groups are higher than the window: Sound 232, Save 206 (228 from Pause), Gameplay 202 (with the stand-in plates at 62; lined rows of 52 would hold it). Under a banner the window is 115.
- `settings 6` (sideways phone): with the room kept for `Save code copied.` the Save group is 206 pt, 22 over the window, so it scrolls and Credits and Delete show cut.
- `settings 7`, S3: the banner is the stamped one (see STAND-IN).

### PROPOSALS (in the module, `scr.propose`)

1. The key legend stands inside the panel, at the foot of its room at the left (Part 2 names no place; the panel leaves no room under it on three shapes).
2. The head's room is the panel's inner width less Back's box and its air at each side.
3. On the wide shapes a button of the list stands inside its row's sides (painted narrower than the lines on `UI69-1_m8`).
4. Where the save's version and its scope notice hold on one line they share it.
5. At Text size 125% and 150% each row is as high as its own words need; at 100% the rows of a list share one height.
6. The older ones that stand: no reason line in the read-only tab; Screen shake dimmed at 0; the legend's words; a ring's room only when keys or a controller were used last.

### Not built, seen on the paintings

- The upright line between the rail and the rows, and the inner frame round both, on `UI69-1_m8` and `UI69-2_m8`: they come with the lined well.
- The star rule over Credits on `UI69-2_m8`.

## Closed (added 10:21 AM MT, Tue Dec 1, 2026, my clock, for the closing of the plan)

- What still stands in is listed, with what ends each, in `RULES.md`, section `Stand-ins`: the K rows still open here are D1 (its line 1), D10 (line 4), D26 (line 13) and D27 (line 14); the two STAND-IN lines above are its lines 1 and 3.
- D21 (the star divider over Credits on the iPad) and the two lines of `Not built, seen on the paintings` (the upright line between the rail and the rows with the inner frame; the star rule over Credits) are closed: the sheets were accepted as seen (P2C-82 (d), P2C-107 (c)) and no ruling asks for them.
- D12's `rows 60, 62, 84` were the rows' pitches of an earlier stamp. MEASURED at 10:14 AM MT on the fifteenth stamp: sideways phone row 48 pt at 56 (52 at 60 with a switch), iPad 54 pt at 62, computer 63 px at 74 (73 at 84 with a switch).
- The section `Not rendered` says 87 layouts; there are 88 now, with `save_from_pause_reason` on the sideways phone (MEASURED at 10:14 AM MT).

## Closed in the second half of Part B (written for the close of round 2, Tue Dec 1, 2026; laid in this file Wed Dec 2, 2026, 6:47 AM MT, clock read)

- Struck from the first line of `Closed` above, ended by the kit's pieces since the switch (P2C-147 (p); `RULES.md`, section `Stand-ins`, `Ended by the kit switch`), and seen so in the farm's pictures of rounds 2 and 3: D10 (the rail's plates are the kit's `tab.selected` and `tab.unselected`, with their rivets; the rail is 322 px wide where D10 says 311, see `RULES.md`, Open 1), D26 (the warning sign is `icon.warning`) and D27 (the stepper's arrow heads are `icon.step_left`, mirrored by the tool for the right).
- D1 stands: the menu landscape is art owed. D12's well colours (`WELL_INK`) stand. With them three more stand in, none written by the module: the stopped run's field under Pause, the scroll bar by code, and the HUD's `icon.boss_skull` under the dim. Five in all, each with what ends it, in `RULES.md`, section `Stand-ins`. Kit load 2 (live Dec 1, 5:30 PM MT) ended two that stood until then: the off switch is the painted `toggle.track.off`, and the HUD's slot under the dim is `slot.hud` (MEASURED in `parts.json` and in the measures files of the pictures of pass 2).
- D12's rows, as built now (MEASURED, Dec 2, 6:03 AM MT): a setting row's kind is unchanged (sideways phone 48 pt, 52 with a switch; iPad 54 pt; computer 63 px, 73 with a switch); where a list longer than its window would show under a third of the thing at its foot, its rows are 2 pt or 2 px higher by steps (P2C-161 (d); `RULES.md`, `A list at rest`).
- New since the pictures P2C-107 (c) accepted, by P2C-186 (b): a help line or the reason line that the window's foot would cut at rest is out of view (the rows or gaps over it grow); a scrolled list's top cuts no letters, and where a list is drawn at its end bare points may stand under its last thing (`RULES.md`, `A list at rest` and Open 6).

## The form with packs (written for the close of round 2, Tue Dec 1, 2026; laid in this file Wed Dec 2, 2026, 6:47 AM MT, clock read)

- New since the pictures P2C-107 (c) accepted, and only in a build with packs (P2C-184 (b), (g), (l), P2C-187 (a), P2C-189 (b)): a fifth iron button in Save, `RESTORE PURCHASES`, after `DELETE SAVE` and before `CREDITS`; dimmed while the restore runs; its answer on a row of its own directly over it (the lead's mail of Dec 1, 7:53 PM MT); from Pause dimmed with Import and Delete, the reason line under it. Five moments, `packs_save`, `packs_restore_running`, `packs_restore_answer`, `packs_from_pause` and `packs_from_pause_reason` (sideways phone only), seventeen layouts at each Text size, drawn on the farm in rounds 2 to 4. No painting shows it.
- The layouts without packs, 88 then, did not change by it (MEASURED, Dec 1, 5:33 PM MT, before the cures of P2C-186 (b)).

## Rounds 2 and 3 (written for the close of round 2, Tue Dec 1, 2026; laid in this file Wed Dec 2, 2026, 6:47 AM MT, clock read)

- New since the pictures P2C-107 (c) accepted, by the lead's mails of Dec 1, 7:53 PM and 7:55 PM MT (PROPOSALS of Project Planner; `research/round7/settings_layout_writer/close/LEAD-MAILS-DEC1-0743-0755PM.md`): a tip never lies on a control other than the one it speaks of. On the sideways phone, opened from Pause, the reason of the dimmed `DELETE SAVE` no longer stands in a tooltip over `EXPORT SAVE CODE` (the accepted picture `save_from_pause_reason_sideways_phone.webp`): it stands on a row of its own over the second pair, over `DELETE SAVE` (moment `save_from_pause_reason_delete`). The reason of `IMPORT SAVE CODE` stays a tooltip, on the status lines (moment `save_from_pause_reason`, now a tap on Import). `Save code copied.` stays a tooltip over `EXPORT SAVE CODE`.
- With packs the restore's answer is a row of its own directly over `RESTORE PURCHASES`, not a tooltip.
- A scrolled list's top: a block of two lines or more is cut nowhere, and a switch, a slider and a stepper are whole at the top; a list's end may carry a tail of bare ground, less than its last row's height (`RULES.md`, `A list at rest`).

## Rounds 3 and 4 (added Wed Dec 2, 2026, 6:47 AM MT, clock read)

What changed against the paragraphs above, which keep their own dates. The numbers that hold now are in `RULES.md`, Arrangement (MEASURED Dec 2, 6:03 AM MT, module f195b813fe0524bef7d0051c866b3381, stamp 24b).
- The head. Since stamp 23B the word, the Back box, the rule and all under them stand lower: the tabs or the rail start at y 234.5 px (computer), 186 pt (iPad), 105.5 pt (sideways phone) and 180.5 pt (upright phone) at 100%, where the paragraphs above say 229, 182, 104 and 176.5. The lists' windows are 690 px, 511 pt, 176.5 pt and 451.5 pt high in their rooms, where they say 695.5, 515, 178 and 455.5.
- A list's foot. The window fixes its own foot (the library's `settle()`, P2C-193 (aa)); the module's hand rule for the foot is gone. By the library's own measure no line of words shows a sliver at a resting foot, and no label is parted between its lines (stamp 24); what round 4's pictures still show cut at a foot is in `RULES.md` under `Known items`. On the upright phone seven layouts would have shown a bare band by the label rule; their rows share the room instead (`LABEL ROSE` in the layout's note).
- A place brought to a row is the library's `place()`; this screen's own top (no top through a switch, a slider or a stepper) stays only where the library's place stands at it unmoved.
- A list's end. The tail's bound is the height of the row the top would cut (P2C-193 (ac)), not the last row's as the paragraph above has it; the most is 136.5 pt, on the upright phone's Display at 150%, 0.30 of its window.
- Moments: `save_from_pause_reason_delete` is new since the lead's mail of Dec 1, 7:55 PM MT; `text_size_125` and `text_size_150` are laid once each, in their own size. 30 moments; 98, 102 and 102 layouts.
- The paintings were not measured again for this: whether the head's word, 1.5 to 5.5 points lower at 100%, stands nearer to them or farther is UNKNOWN. The differences named above stand as written.
