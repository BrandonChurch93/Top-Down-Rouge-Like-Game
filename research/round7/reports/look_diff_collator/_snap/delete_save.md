# delete_save: reference against composed

Layout writer for the save prompts, Mon Nov 30, 2026, written by about 9:37 PM MT, composed numbers checked 9:42 PM MT. Sheets in this folder, eight, all opened. Sheets made again at 9:53 PM MT on the Text size 100% pictures of the render that ended 9:53 PM MT (exit 0); one opened again, nothing in the lines below moved (noted 9:54 PM MT).
Labels: MEASURED (read off the sheet by eye, about), STATED (a named file), UNKNOWN, PROPOSAL.
How measured: painted numbers read by eye on the sheets and on two ruler crops (iPad and upright step 2), give or take 4 pt (8 px on the computer). Composed numbers MEASURED from `out/<screen>/<moment>_<shape>_measures.json` (Text size 100%) and the layout built in memory at 100% (no render). Computer numbers are px of 1920.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

References (eight of eight pictures have one):
- step1: upright R6 UI69-3 m4 take 2; sideways R6 UI69-4 m4 take 2; computer R5 UI34-1 m4; iPad R5 UI34-2 m4 (cut from the sheet, low detail).
- step2: upright R6 UI69-3 m5 take 2; sideways R6 UI69-4 m5 take 2; computer R6 UI69-1 m5 take 2; iPad R6 UI69-2 m5.

## Arrangement

1. B. Width of the prompt on the wide shapes. MEASURED: painted 530 pt on the sideways phone (62% of the width), 770 pt on the iPad (75%), 1,016 pt on the computer (53%); composed 361 pt on all three (506 on the computer). Upright phone: about 368 painted, 361 composed, match.
2. B. The title stands on one line on the three wide shapes in both steps; composed step 2 breaks `DELETE THIS SAVE FOR GOOD?` in two. Follows from 1.
3. B. The body stands on one line on the three wide shapes; composed has two. Follows from 1. Upright phone: two lines in both, match.
4. R. Buttons of step 2: painted CANCEL and DELETE SAVE are near equal; composed CANCEL is the narrower on the upright phone (G2R-5 (4a): each button the width its content needs before words lose their icons). With item 1 done the wide shapes can hold equal halves: B there.
5. B. The crest stands across the top edge of the prompt, half above it; composed has no room above the title for it.
6. MATCH. Cancel left, the action right, no X, the prompt in the middle of the screen, the parent under the dim layer.

## Size and weight

7. B. Title. MEASURED capitals: painted about 25 pt (upright), 28 (sideways), 36 (iPad), 39 (computer); composed 14.9 (21.0 on the computer; type 22 pt and 31 px). A little over half.
8. B. Body. Painted about 1.2 times the composed size on the upright phone and larger on the wide shapes; painted in the serif face, composed in the sans face (`styles.json`, body). UNKNOWN to me which ruling chose sans for a prompt body; if none, B.
9. B. Button height. MEASURED: painted 48 pt upright (composed 52, close), 58 sideways (52), about 95 to 104 iPad (52), 97 computer (73).
10. B. Button words. MEASURED capitals: painted about 15 pt upright, 20 sideways, 28 to 31 iPad, 31 computer; composed 11.5 (16.2 on the computer; type 17 pt and 24 px).
11. B. Weight of the whole: the painted prompt fills a third of the iPad and the computer; composed is a small box in a dark field.

## Trim

12. B. Crest (wax seal and two laurel sprays) on the prompt: painted on all eight; composed none (LR332 (6) L4, which the lead withdrew in LOOK.md).
13. B. Divider with a star under the title: painted on all eight; composed none.
14. B. Title colour: painted gold lettering; composed bone.
15. B, with a question. Focus ring: painted CANCEL has the gold ring and glow on every shape; composed shows it on the computer only. M30 (LR407): `both open with CANCEL in focus`. UNKNOWN to me which ruling hides the ring when touch was last used; the library does it (`S.using(device=)`).
16. R. DELETE SAVE: painted orange with dark ink (orange-red on the iPad); composed red #CC2C16 with bone ink (LR-U4, `rows.md` line 4; M30).
17. R. Step 1 CONTINUE: painted as an iron button like CANCEL; composed `button.warn`, dull red (M30, LR407).
18. K. Frame: painted iron frame is thicker, with a gold inner line and large corner rivets, and notched at the top on the iPad; `panel.frame` is thinner with small corners.
19. K. Button face: painted plates have a heavier rim and a hammered face; the kit's `button.iron` and `button.warn` are flatter.
20. B (library). Dim layer: the painted parent is dim and blurred but readable as Settings, with the painted sky around it; composed is close to black.
21. Not mine: the parent under the layer (Settings as a framed panel on a painting, crest, tiles) is in the Settings writer's DIFF.

## How I would rebuild (each B)

- 1, 2, 3, 11: prompt width per shape from the reference (62%, 75%, 53% of the design box; upright as now), so title and body stand on one line. Need: `chrome.prompt(..., width=)` or a width rule per shape in the library.
- 4: equal halves on the wide shapes once the width is there; `w.buttons_step` already answers.
- 5, 12, 13, 14: the library's prompt head: crest on the top edge, gold title, star divider. Need: `chrome.prompt` to draw them (the same head as the title banner of G2R-13).
- 7, 8, 9, 10: the sizes of G2R-13 for roles `prompt title`, `prompt body`, `button` and the button height per shape. Nothing in my module holds a size.
- 15: show the ring on the focused button of a prompt on every shape if the lead rules so; one argument in my two calls.
- 20: a lighter dim layer in the library, the parent blurred.

Counts: B 14 (two of them the library's alone: 15, 20), R 3, K 2, F 0, C 0, MATCH 1.

## After G2R-13 Part 1 (10:21 PM MT; nothing built, no render)

STATED: `g2/RULINGS-G2.md`, "G2R-13, Part 1". Sizes are upright phone, sideways phone, iPad (pt), computer (px), from its tables; I build with the named values, not typed numbers (some are marked w and may move in G2R-13a).

Each B line, the part and the size it is built with:
- 1, 2, 3, 11 (width, one line each, weight). Not in Part 1: OPEN 1. The title breaks by point 8: `display2` steps 1.0, 0.87, 0.75, then two lines at the largest step that holds (point 8 names this very title).
- 4 (equal buttons). Point 16: equal widths first where that costs one step or less, else each as wide as its word; both plates one height. The library decides; my module names the two kinds.
- 5, 12, 13 (crest, divider). Point 20, first form: the seal with its sprigs on the prompt's top edge, lapping by 0.35 of its height; a rule with a diamond under the word. Point 21: seal 57, 36 (a prompt on the sideways phone is the small head), 80, 97. Part: the library's one head part inside `chrome.prompt`.
- 7, 14 (title). `display2` 32, 26, 44, 56, gold capitals straight on the panel (points 7, 20).
- 8 (body). `label` 20, 18, 26, 32, Vollkorn Bold (point 6: "a prompt's lines"; point 7). The question on sans is struck: point 6.
- 9, 10 (buttons). `second`, `danger`, `warn`: plate and word 52 / 28, 48 / 24, 68 / 30, 96 / 45 (point 13); the word steps 1.0, 0.85, 0.72, 0.61 to fit (point 14); its room is rivet to rivet less half of `S.pad_s` each side (point 15).
- 15 (focus ring on touch). Not in Part 1: OPEN 2.
- 20 (dim layer). Now R, point 34: black 60% behind a prompt over a menu, no blur. The painted blur is not built. Struck as a question.

Letters that move: 20 from B to R. Lines 18 and 19 (K) stand: the frame's slice goes to about 29 pt (point 43) and the plates are on the list to be painted again (point 44); the kit's pieces stand in.
My PROPOSALS: none of this screen's departs from the painting. CANCEL at the left and in focus is M30 and point 40.
Counts now: B 13, R 4, K 2, MATCH 1. Open questions: `out/remap_keys/look/OPEN.md`, lines 1 and 2.
