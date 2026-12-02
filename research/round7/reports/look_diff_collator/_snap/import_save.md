# import_save: reference against composed

Layout writer for the save prompts, Mon Nov 30, 2026, written by about 9:37 PM MT, composed numbers checked 9:42 PM MT. Sheets in this folder, eight, all opened. Sheets made again at 9:53 PM MT on the Text size 100% pictures of the render that ended 9:53 PM MT (exit 0); one opened again, nothing in the lines below moved (noted 9:54 PM MT).
Labels: MEASURED (read off the sheet by eye, about), STATED (a named file), UNKNOWN, PROPOSAL.
How measured: painted numbers read by eye on the sheets and on two ruler crops (iPad and upright step 2), give or take 4 pt (8 px on the computer). Composed numbers MEASURED from `out/<screen>/<moment>_<shape>_measures.json` (Text size 100%) and the layout built in memory at 100% (no render). Computer numbers are px of 1920.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

References (8 of 24 pictures have one):
- preview_valid: upright R6 UI69-3 m2 take 2; sideways R6 UI69-4 m2 take 2; computer R5 UI34-1 m2; iPad R5 UI34-2 m2 (cut from the sheet, low detail).
- invalid: upright R6 UI69-3 m3 take 2; sideways R6 UI69-4 m3 take 2; computer R5 UI34-1 m3 take 2; iPad R5 UI34-2 m3 (cut from the sheet).
- No reference: paste_empty, rejected_newer, rejected_unknown carry the entry view of m3 on each shape; focus_cancel carries m2.

## Arrangement

1. B. Width of the prompt. MEASURED: painted 356 pt upright (composed 361, match); sideways 490 pt, 58% (composed 640, 75%); iPad 632, 62% (composed 520, 51%); computer 986, 51% (composed 728, 38%).
2. B, or F after the ruling. Preview on the sideways phone: painted four rows stacked, one line each, about 31 pt high, the whole prompt 330 pt of 393. Composed: two columns of two plates (my PROPOSAL of the first report, so the preview stands without scroll at 100% on rows of 40 pt, 60 for a row of two lines). Rebuild to four stacked rows if the sizes of G2R-13 leave them in 393 pt; if not, F with the measure.
3. B. Preview rows: painted a label cell and a value cell parted by a gold line, the value in the middle of its cell (upright; iPad one framed table of four rows; computer four lines parted by thin gold rules). Composed: label left, value at the right end, no line, four separate plates on every shape. PROPOSAL: the Round 6 design (plates with a cell line) on all four shapes, since the iPad and computer pictures are Round 5.
4. B. Entry view, the error line: painted in the middle under the box (two centred lines on the upright phone); composed starts at the box's left edge.
5. B. Sideways buttons: painted two buttons of about 185 pt in the middle; composed two halves of the full width, 297 pt each.
6. R. Upright buttons: painted equal halves; composed CANCEL narrower, the same in both steps (G2R-5 (4a); my logged PROPOSAL).
7. C. Entry view: painted has no line `Paste your save code here.`; composed has it over the box (M28, LR405).
8. C. Entry view buttons: painted CANCEL and a dimmed IMPORT; composed CANCEL and CONTINUE, dimmed while the box is empty (M28: two steps).
9. R. The box: painted one line, about 51 pt high; composed four lines, 93 pt (M27, LR404: `holds a long code on up to four lines and scrolls inside itself`).
10. B. The code in the box: painted in the middle; composed at the top left. With four lines the code starts at the top left: keep, unless the box shows one line while the code is short.
11. B. Crest across the top edge of the prompt; composed has no room for it.
12. MATCH. Title, version line, four facts in the plan's order, warning, CANCEL left and IMPORT right; the prompt in the middle; the parent under the dim layer.

## Size and weight

13. B. Title. MEASURED on the upright phone: painted `IMPORT SAVE` 269 pt wide, composed 148 pt (1.8 times). Same order on the other shapes.
14. B. `Save version 1`: painted bone, serif, bold, as large as the row words; composed small, grey, sans.
15. B. Row words: painted about 1.15 times the composed on the upright phone, about 1.6 times on the iPad.
16. B. Row height on the sideways phone: painted 31 pt; composed 40 pt (and 60 for the two-line plate). Rows are not pressed, so no touch floor holds them: down to what the row words of G2R-13 need.
17. F, part. Button height on the sideways phone: painted about 39 pt; composed 52. The touch rectangle is 48 by 48 pt whatever the plate (`rules.json` `touch_min`), so the rectangle stands; the plate itself may go to the G2R-13 size. iPad: painted 66, composed 52 (IMPORT 56): B. Computer: painted 78, composed 73 (IMPORT 78): close. Upright: painted 50, composed 52 (IMPORT 56), match.
18. B. Button words: painted about 1.3 times composed on the upright phone, more on the iPad.
19. B. The code: painted about 22 pt, composed 16 pt.
20. B. Warning and error words: painted serif, bone; composed sans (and the error line salmon red). UNKNOWN to me which ruling set sans and red for these lines; if none, B.

## Trim

21. B. Crest on the prompt: painted on all eight; composed none.
22. B. Divider with a star under the title: painted; composed none.
23. B. Title colour: painted gold; composed bone.
24. B. Warning icon: painted a filled amber triangle about 28 pt, in its own cell with a line on the upright phone; composed an outline triangle of 14 pt. Same on the error line.
25. B. Warning plate: painted with a gold rim, brighter than the fact rows; composed the same plate as the rows.
26. R. The box in error: composed draws the red line and glow of the kit's error state (`styles.json`, states made by code, LR-K2 (2)); painted shows no error look on the box.
27. K. Row plates: painted one silver line with cut corners (rivets at the ends on the sideways phone); `plate.row` has a band and an inner gold line, heavier.
28. K. IMPORT: painted hammered amber face, dark rim, glow; `button.gold` is a flat yellow.
29. K. Dimmed button: painted dark iron with a grey word; the kit's dimmed gold is a grey-olive plate (seen on paste_empty).
30. K. Frame: as delete_save item 18.
31. B, with a question. Focus ring on CANCEL: painted on the entry view on every shape; composed on the computer and with a keyboard only. As delete_save item 15.
32. B (library). Dim layer: as delete_save item 20.
33. Not mine: the parent under the layer is in the Settings writer's DIFF.

## How I would rebuild (each B)

- 1, 5: prompt width per shape from the reference; buttons at the width their words need, in the middle, on the sideways phone. Need: a width argument or rule in `chrome.prompt`; `w.buttons_widths` as now.
- 2, 16: four stacked one-line rows on the sideways phone, tried at the G2R-13 sizes at 100%; the two columns stay for Text size 125% and 150% if four rows then need a scroll.
- 3, 14, 15: a fact row part: label cell, gold line, value cell. Shared with Settings `Save status` (the same look on UI69-2 m8): ask the library for `w.fact_row(label, value)`.
- 4, 24, 25: a warning line part: filled warning icon in its cell, words beside it, gold-rimmed plate; centred when it stands alone under the box. Need: the filled `warning` icon at 28 pt in the kit, a gold-rim state of `plate.row`.
- 10, 19: code size from G2R-13 (role `field`).
- 11, 21, 22, 23, 13, 18: the library's prompt head and the G2R-13 sizes, as delete_save.
- 20: face and colour of the two lines by the ruling.

Counts: B 21 (two the library's alone: 31, 32), R 3, C 2, F 1, K 4, MATCH 1.

## After G2R-13 Part 1 (10:21 PM MT; nothing built, no render)

STATED: `g2/RULINGS-G2.md`, "G2R-13, Part 1". Sizes are upright phone, sideways phone, iPad (pt), computer (px), from its tables; built with the named values (some marked w).

Each B line, the part and the size it is built with:
- 1 (width). Not in Part 1: OPEN 1.
- 2, 16 (four stacked rows on the sideways phone). Built stacked if the 357 pt box holds them at 100%; OPEN 5.
- 3, 14, 15 (fact rows, version line). Label in `label` 20, 18, 26, 32; value in `value` 16, 16, 22, 34; `Save version 1` in `body` 16, 16, 20, 28, bone, Vollkorn Bold (points 6, 7). The row's form: OPEN 4. Sides and room over and under by point 39.
- 4, 20, 24, 25 (refusal line centred, face, icon, plate). Face: Vollkorn Bold (point 6); the question on sans is struck. Colour, icon size and plate: OPEN 6.
- 5 (sideways buttons). Point 16: equal first where it costs one step or less; widths are the library's. With the ruled prompt width (OPEN 1) the pair is narrower than now.
- 10, 19 (the code in the box). No role named for a field's words in the table; I take `body` (16, 16, 20, 28) until the library names one. Top left stays (four lines, M27).
- 11, 21, 22 (crest, divider). Point 20 first form, point 21: seal 57, 36, 80, 97 on the prompt's top edge, lapping 0.35; rule with a diamond under the word. The library's head part in `chrome.prompt`.
- 13, 23 (title). `display2` 32, 26, 44, 56, gold capitals (points 7, 8, 20).
- 17, 18 (buttons). CANCEL `second` 52 / 28, 48 / 24, 68 / 30, 96 / 45; IMPORT and CONTINUE `main` 56 / 32, 52 / 28, 80 / 38, 102 / 56; in the pair both plates take the taller height (points 13, 16). So line 17's F on the sideways phone stands at 52 pt: R, point 13.
- 31 (focus ring). Not in Part 1: OPEN 2 and OPEN 3.
- 32 (dim layer). Now R, point 34: black 60%, no blur. Struck as a question.

My PROPOSALS (`scr.propose` in the module):
- Falls, point 2: `Paste your save code here.` as a label over the box (the painting has the box alone): OPEN 7.
- Falls unless named: focus in the box after a refusal (painted: ring on CANCEL): OPEN 3.
- Falls unless F: the four facts two by two on the sideways phone: OPEN 5.
- Falls into point 16: CANCEL narrower than the main button on the upright phone (line 6 goes from R to the library's rule; painted equal halves, and equal comes first).
- Stand, no painting departs: two panels over the dimmed Save group (painted so); the room of the longest refusal line kept; facts as rows as high as their words (painted 31 pt); CANCEL in focus on the preview. Stand as cures at 125% and 150% only (G2R-5; point 11): fewer lines in the paste box, the facts' scroll, the stacked buttons.

Letters that move: 16 from F to B (done above), 17 to R (point 13), 32 from B to R, 6 from R (G2R-5 (4a)) to R (point 16).
Counts now: B 20, R 5, C 2, F 0, K 4, MATCH 1. Open questions: `out/remap_keys/look/OPEN.md`, lines 1 to 7.
