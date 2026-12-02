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

STATED: `g2/RULINGS-G2.md`, `G2R-13, Part 1`. Sizes are upright phone, sideways phone, iPad (pt), computer (px), from its tables; built with the named values (some marked w).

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

## After Part 2 and P2C-27: rendered (2:58 AM MT, Dec 1)
MEASURED by the render of 2:35 to 2:51 AM MT through the slot wrapper (`make.py <module> --text-scale 1`), by `make.py <module> --text-scale all --no-render` and by `dk.measure --fit-layout --longest`. The pictures and sheets of this folder are of this build, made after the library's second stamp (2:29 AM MT). Every sheet was opened by the writer. Where a line above this section speaks of the old pictures and this section says otherwise, this section stands.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

Count: 24 pictures at Text size 100% (six moments, four shapes), all PASS, and 2 more: `preview_valid` on the sideways phone at 125% and 150% (the cure of P2C-27), both PASS. 8 sheets (`preview_valid`, `invalid`). Layouts at 100%, 125%, 150%: 24 each, lint PASS; longest text 0 misses.

P2C-27 on the sideways phone (the preview):
- 100%. F. Stacked with the padding at 8 pt the preview asks 439.5 pt of 357, so it stands two by two (`remap_keys 5`). Two by two with no rule under the head it asks 361; with the head one step down (28 pt) 358.5; two steps down (24 pt) 355.5, which holds. So the head stands at 24 pt, with no rule.
- 125%. The head and the buttons do not move. `Save version 1` and the four rows stand in one well 123.5 pt high; the warning stays fixed over the buttons. At rest the well shows the version line, one whole row and most of the next; two whole fact rows (98 pt) hold in the window once the hand scrolls.
- 150%. The well is 193.5 pt high and holds 372 pt: the version line, the four rows and, last, the warning. Two whole rows are in view (the first 79 pt, its label on two lines). The warning is out of view at rest: with the warning fixed, two whole rows would not hold. PROPOSAL to the lead: keep the warning fixed and let one whole row show, since the warning is what IMPORT asks the player to read.

Differences that stand, each with its letter:
1. F. Sideways phone at 100%: two by two, the value under its label at the cell's right end; painted four stacked rows, each on one line. The painting's words are about 13 pt; ours are 16 pt Bold.
2. R. Rows: painted on the computer are lines parted by thin rules; composed each row is the library's fact row (`w.fact_rows`: cells on the upright phone, riveted plate elsewhere).
3. R. The warning: the library's note (`w.note`: icon, hair line, words `body` Bold, a dark plate with a thin gold rim). It takes two lines on the sideways phone and the computer and three on the upright phone; painted one or two lines in a smaller face.
4. C. Entry view buttons: painted CANCEL and a dimmed IMPORT; composed CANCEL and CONTINUE, dimmed only while the box is empty (M28: two steps).
5. R. The paste box is four lines high with the code at its top left; painted one line with the code centred and large.
6. K. Head rule and seal as on Delete (short rule, no star).
7. B (Settings and the dim). On the iPad and the sideways phone the prompt's seal stands on or just under the parent's seal; on the computer the panel covers half of SETTINGS.
8. R. Upright phone: the refusal keeps room for its longest wording (four lines), so the buttons do not move between refusals; `invalid` shows a gap under its two lines.

STAND-INs left (both the library builder's, to be lifted at the end read; his mail of 2:32 AM MT):
- class `Pair`: a fact value of two words (`Borderland Keep` and `9/10`), the count kept whole.
- class `Cell`: the two-by-two cell, where a label and its value do not hold side by side in 242 pt.

## After P2C-64 (a) to (d) and the library's fifth stamp: rendered (5:14 AM MT, Dec 1; first written 4:50 AM MT, Dec 1)
MEASURED by the render of 4:54 to 5:11 AM MT through the slot wrapper, on the library's fifth stamp (4:49 AM), by `make.py import_save --text-scale all --no-render` and by `dk.measure --fit-layout --longest`. The pictures and sheets of this folder are of this build (the library's fifth stamp is in it). Every sheet was opened by the writer. The sheets were made again from the new pictures; the painted half of each sheet is carried over from the sheet of 4:48 AM as it stood (the same reference, the same scale). Where a line above this section says otherwise, this section stands.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

Count: 24 pictures at Text size 100%, all PASS, and 3 more on the sideways phone: `preview_valid` at 125% and 150%, `rejected_newer` at 150%, all PASS. 8 sheets. Layouts at 100%, 125%, 150%: 24 each, lint PASS; longest text 0 misses.

P2C-64 on the sideways phone:
- (a) 100%. The painted form holds. Four rows one under the other, one line each, label left, value at the right end: the library's bare fact rows (`w.fact_rows(form=None)`), 19.5 pt each, as high as their words. The warning is the note part on one line. The head is at its full 32 pt with its rule; the padding is the full 10 pt. The panel asks 323 pt of 357. It is 640 pt wide, which is what the one-line warning asks (at 530 the warning takes two lines and the panel asks 333.5). The two by two is gone, and with it class `Cell`.
- (a) Why bare rows. On the kit's row plate a one-line row is 40.5 pt (the plate's band, 10.5 pt, over and under the words); four of them with the warning ask more than the design box. PROPOSAL: no hair line between the bare rows; lines cost 15 pt and would make 125% scroll.
- (b) The warning never scrolls. It stands fixed over the buttons on every shape and at every Text size. 125%: nothing scrolls (530 wide, no rule under the head, padding 8 pt, 353 of 357). 150%: the version line and the facts stand in a well 111.5 pt high that holds 153 pt; at rest the version line and two whole rows are in view and the third is cut at the well's foot.
- (c) Width before scroll. The panel takes the least width of the prompt's ladder (530, 560, 640, 734) at which each step stands at its best, and both steps take the wider: 640 at 100% (the one-line warning), 530 at 125%, 734 at 150% (there the entry view shows four lines of the paste box and not three; no fact takes two lines from 640 on).
- (d) A line of two sentences breaks at the sentence end where each part holds a line: the warning at 125%, 150% and on the computer; the refusals (`invalid` on the upright phone; `rejected_newer` and `rejected_unknown` where they take two lines). The library's note carries the key now. A refusal's triangle and words stand centred as one group as wide as its lines (fifth stamp), as painted. On the upright phone the warning takes three lines, so the breaker's lines stand.

Differences that stand, each with its letter:
1. R (P2C-64 (a)). Sideways phone: the rows are bare lines; painted each row is on a thin riveted plate about 25 pt high.
2. R. iPad and computer rows are the library's riveted fact row; painted on the computer they are lines parted by thin rules.
3. R. The warning: the library's note (icon, hair line, words `body` Bold, dark plate with a thin gold rim), one line on the sideways phone and the iPad at 100%.
4. C. Entry view buttons: CANCEL and CONTINUE, dimmed only while the box is empty (M28: two steps); painted CANCEL and a dimmed IMPORT.
5. R. The paste box is four lines high with the code at its top left; painted one line with the code centred and large.
6. K. Head rule and seal as on Delete (short rule, no star).
7. B (Settings and the dim). The prompt's seal stands on or just under the parent's seal on the sideways phone and the iPad.
8. R. The refusal keeps room for its longest wording, so the buttons do not move between refusals.

STAND-INs left (one search finds them): class `Pair` (a fact value of two words, the count kept whole); `_ladder` (reads the library's `chrome._PROMPT_W` until it has a public name). `_sentences` is gone: the library carries the key.

## After P2C-73 (a): rendered (5:29 AM MT, Dec 1)
MEASURED by the render of 5:24 to 5:28 AM MT through the slot wrapper (`preview_valid` and `focus_cancel`, four shapes each, 8 pictures, all PASS; they replace the pictures of the same names) and by the counts at 100%, 125%, 150% (24 layouts each, lint PASS; longest text 0 misses). Where a line above says otherwise, this section stands.

- R (P2C-73 (a)). Sideways phone, Text size 100%: a hair line stands between the four bare rows. The panel asks 338 pt of 357 (640 wide, the head at its full 32 pt with its rule, the padding the full 10 pt, the warning on one line).
- R (P2C-73 (a)). The hair lines are the first thing to give way. 125%: bare rows, nothing scrolls, 353 of 357 (530 wide). 150%: bare rows in the well, as before (734 wide). The pictures of 125% and 150% did not change.
- The PROPOSAL of no hair line is struck. `capture_pad` with no Primary line is taken (P2C-73 (b)).
- Sheet made again: `preview_valid_sideways_phone.jpg` (opened; the painted half carried over as it stood).

STAND-IN left: class `Pair` only. The widths now read the library's public `chrome.PROMPT_W` (sixth stamp, 5:23 AM); the layouts did not move by it (MEASURED: the files are the same before and after).

## After P2C-88: rendered (7:00 AM MT, Dec 1)
MEASURED by the render of 6:31 to 6:53 AM MT through the slot wrapper (strings live 6:11 AM) and by the counts. 24 pictures at Text size 100% and the 3 sideways pictures at 125% and 150% replaced, all PASS; 8 sheets made again (the painted half carried over; `preview_valid_upright_phone` came out the same), each opened by the writer. Layouts at three sizes lint PASS; longest text 0 misses.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- R (P2C-88, P2C-82). Nothing of the prompt moved. The parent under it is the Settings writer's Save group as it now stands: its buttons in capitals, no kept room under Export.
- The library's tenth stamp (6:52 AM) moves one layout, `focus_cancel` on the upright phone at 125% (the legend holds one row; STATED by the library builder). No picture is kept at that size, so none is stale. MEASURED: the controls of every picture on disk agree with the layouts built after the stamp.
- The other differences of the sections above stand as they are.

STAND-IN left: class `Pair`.

## After the kit switch and pass 2: round 2 drawn (snapshot 8:10 PM MT, Dec 1)
MEASURED by me, 8:37 to 8:52 PM MT: 24 pictures a size at 100%, 125% and 150% Text size, drawn on the lead's farm from the snapshot of 8:10:00 PM MT on release 4 of the tool and stamp 22 of the library (STATED, the lead's mail of 8:36 PM MT), each opened and read; every measures file says PASS. The counts and their hours are in `RULES.md`, Moments and counts.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- K ended. The landed pieces: `plate.row` for the facts, `button.gold`, `button.iron`, `button.disabled`, `plate.note`, `field.text`, `icon.warning`, the seal and the crest (`RULES.md`, Stand-ins).
- K. The frame is the first kit's `panel.frame`; the head's rule is drawn by code with the landed diamond.
- R (P2C-161 (d), P2C-186 (b), the lead's ruling of 7:42 PM MT that goes into P2C-193). On the sideways phone at 150% the facts' well ends with a tail of 8 pt, so its end stop's top cuts no letters; at rest two whole facts show and nothing of the third. Seen so in `preview_valid_sideways_phone_t150.webp` and `focus_cancel_sideways_phone_t150.webp`. Nothing moved at 100% and 125%.
- B (library, tool). The parent under the prompt is dim and readable, not blurred. By sight: on the upright phone at 125% and 150% the preview's seal stands half over the parent's seal (`preview_valid_upright_phone_t150.webp`); the parent's legend shows dim beside the prompt on the computer. Written to the lead at 8:52 PM MT.
- Text, for the lead's word (PROPOSAL of mine, 8:52 PM MT): in `rejected_newer` the name is split at a line end, `Dusk` over `Knight`, on the sideways phone at 125% and on the computer, the iPad and the upright phone at 150%. A no-break space in the name in `menu.save.import_newer` would hold it; the text file is not mine.
- B. The class `Pair` still stands in for a name of the library (a fact's value of two words kept whole).
- The other differences of the sections above stand as they are.

STAND-INs left in the module: one, `Pair`.

## After rounds 3 and 4: counted for the last drawing (snapshot 5:48:58 AM MT, Dec 2)
Round 3 was drawn on the lead's farm from the snapshot of 1:09:12 AM MT, Dec 2 (release 5, stamp 23B; STATED, the lead's mail of 1:55 AM MT); MEASURED by me, 1:55 to 2:24 AM MT: every picture of this module at the three Text sizes opened and read; the whole list is `dk_decisions/round7/saves_layout_writer/close/ROUND3-READ.md`. Round 4 is the last drawing (STATED, the lead's mails of 5:00 and 5:53 AM MT); the module is frozen from its snapshot. The counts and their hours are in `RULES.md`, Moments and counts. What a picture of round 4 still shows wrong stands as one line under `## Known items` in `RULES.md`.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- Changed in round 3 (`screens/import_save.py` ee0bd687146460f8aabde021c6a97c20; taken by the lead, 2:57 AM MT): on the sideways phone, where the facts scroll (`preview_valid`, `focus_cancel` at 125% and 150%), the bare facts end 8 pt short of the scroll bar's room (502 of 510 pt and 582 of 590 pt), so a value no longer stands against the bar; the version line is centred on the window's whole width. Four layouts changed; under stamp 24 and 24b none of the 72 moved against that count (MEASURED, no render).
- R (the lead, 2:57 AM MT). The empty band between the paste box and the buttons in `paste_empty` stands.
- R (P2C-193 (ah); the lead's G1). Seen in round 3: Import's seal over the middle of the parent's `SETTINGS` on the computer, the panel's top through `SETTINGS` on the upright phone at 125%. Each stands by the ruling.
- R (the text tools'; the line rule of round 4, STATED by the lead). Seen in round 3: lines that begin with a sentence's last word or two (`rejected_newer` on the upright phone) and lines that end on a little word. Read again in round 4's pictures.
- B. The class `Pair` still stands in for a name of the library (a fact's value of two words kept whole).
- The other differences of the sections above stand as they are.

STAND-INs left in the module: one, `Pair`.

## Round 4 read: what the farm's pictures still show (6:28 to 6:59 AM MT, Dec 2)

Round 4 was drawn on the farm from the snapshot of 5:48:58 AM MT (STATED, the lead's mail of 6:27 AM MT, Dec 2). Every picture of this module was opened and read by me at the three Text sizes; nothing was built and nothing drawn here. Each fault is one line under `## Known items` in `RULES.md`; this section says the same in short and names what stands.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- B (the text tools'; known item, 16 pictures). In the refusal line and the preview's warning a sentence ends one or two words into the next line, mostly at 150%: `rejected_unknown` on the computer at 125% and 150% and on the three other shapes at 150%, `rejected_newer` on the upright phone at 100% and 150% and on the computer and the iPad at 150%, `invalid` on the upright phone at 150%, the warning on the computer, the iPad and the upright phone at 150%. The mark of P2C-194 (e) (20) is the cure and is ruled for one key only.
- B (mine; known item, 4 pictures). On the upright phone at 125% and 150% the first fact's value takes three lines (`Borderland` over `Keep` over `9/10`), and at 150% its label too. PROPOSAL: the label over its value where side by side would give three lines.
- B (library; known item, 15 pictures). The ring of `CANCEL` in `focus_cancel` and in `preview_valid` on the computer stands as Delete's does: the buttons stand at the same distances from the rim and from each other (MEASURED in the farm's layouts: 28 and 11 px on the computer, 20 and 8 pt on the iPad, 19 and 8 pt on the phones).
- R (SHARED N5: the rule where the height holds it). On the sideways phone the entry view has its head rule at 100% and none at 125% and 150% (8 pictures: `paste_empty`, `invalid`, `rejected_newer`, `rejected_unknown`); the panel is as high as the design box there (340 pt, MEASURED in the farm's layouts) and the preview keeps its rule. Not written as a known item; said to the lead.
- R (P2C-193 (ah); the lead's G1, G2). The prompt's foot through `CREDITS` and Settings' legend, the seal over `SETTINGS`: each stands. The band in `paste_empty` stands (the lead, 2:57 AM MT).
- Seen and good: the facts' plates, the warning plate fixed over the buttons, the red rim of the refused box, the wells with their scroll thumb on the sideways phone at 125% and 150%.

STAND-INs left in the module: one, `Pair`.
