# Abandon confirm: reference beside composed

Written by /root/title_layout_writer, Mon Nov 30 2026, 9:31 PM MT.

Sheet (opened): `out/abandon_confirm/look/abandon_upright_phone.jpg` (UI80-3 m1). The other UI80 pictures are the Buy, Refund and lock prompts, not mine.

How the numbers are labelled. Composed numbers are MEASURED (from `out/abandon_confirm/abandon_upright_phone_measures.json`). Reference numbers marked `about` are read off the sheet by eye and its scale (1.282 px per pt): good to about 3 pt. The measurers' sizes replace mine when they come.

Letters: R a ruling says so. F a floor cannot be held otherwise. C the plan corrects the painting's content. K the kit lacks the piece. B to be rebuilt to the reference.

## Arrangement

- A1 [R] Buttons: painted CANCEL over CONFIRM, each the prompt's width. Mine side by side, 157.5 pt each: RULINGS-5 L5 (side by side when the words fit, else stacked). At the painted word sizes the two words may no longer fit side by side in 323 pt; then L5 itself stacks them and this line falls away. In a stack RULINGS-5 L6 puts CONFIRM on top and CANCEL at the foot; the painting has CANCEL on top. L6 stands (R).
- A2 [B] The prompt's size: painted about 346 by 374 pt, a tall plate at the view's centre. Mine 361 by about 183, a low band.

## Size and weight

- A3 [B] Title: painted `ABANDON THIS RUN?` in gold display capitals, about 20 pt high. Mine pale, 22 pt (capitals 14.9).
- A4 [B] Body line: painted serif, capitals about 12 pt, two centred lines. Mine sans 16 pt (capitals 11.4), two centred lines. The size is a match; the face is not.
- A5 [B] Buttons: painted about 291 by 53 (CANCEL, capitals about 16) and 296 by 58 (CONFIRM, capitals about 19). Mine 157.5 by 52 each, words 17 pt (capitals 11.5).

## Trim

- A6 [B] The crest: painted seal and sprigs on the prompt's top edge. Mine none. The kit has `panel.crest`.
- A7 [B] The rule under the title: painted a long gold rule with a red diamond at its centre. Mine none.
- A8 [R] CONFIRM's face: painted bright destructive red with a white word. Mine the `button.warn` plate: M15 (LR392). The bright red is kept for `DELETE SAVE` alone (LR301, `SCREENS-menus.md:476`).
- A9 [B] CANCEL's word: painted in gold on iron. Mine pale on iron.

## Rebuild (one line per B)

- A2: the prompt grows with its parts (crest, larger title, rule, taller buttons); its height is then about the painted one. No library need beyond those parts.
- A3, A7: needs the prompt's title as the header part of G2R-13 inside `chrome.prompt` (gold display word, long rule with the diamond).
- A4: needs the body style of prompts in the serif face (a style, not a part).
- A5: button heights and word sizes from G2R-13; side by side or stacked by L5 at those sizes.
- A6: needs `chrome.prompt` to carry `panel.crest` on its top edge (every prompt wants it: Buy, Refund, Delete).
- A9: needs a gold-word state on the iron button (the same state LEVEL SELECT wants on Main, M23).

## Shapes and moments with no reference

- Computer, iPad, sideways phone: no Round 6 picture (Round 5 UI45; the clean originals are not in the workspace). I carry over UI80-3 m1: crest, gold title, rule, body, buttons by L5.
- `abandon_and_ride` (M14): the same prompt with the title `ABANDON AND RIDE?` over the Loadout.
- `focus_cancel`: `abandon` with the kit's focus ring on CANCEL.

## Count

R 2, F 0, C 0, K 0, B 7.

## After G2R-13 Part 1 (added 10:23 PM MT): what each B is built with

Points are those of `g2/RULINGS-G2.md`, G2R-13 Part 1. Sizes in the order upright phone, sideways phone, iPad, computer. I build with the named values, not typed numbers. `OPEN n` is a line of `out/title/look/OPEN.md`.

- A2: the prompt grows with its parts.
- A3, A6, A7: the head on the panel (point 20): the seal with its sprigs lapping the top edge, 57, 36 (the small head, named for a prompt on the sideways phone), 80, 97 (point 21); the title in gold capitals in `display2` 32, 26, 44, 56 by its steps (point 8); the rule with the kit's diamond under it. The painted diamond is red; the kit's stands.
- A4: the lines in `label` 20, 18, 26, 32, Vollkorn Bold (points 6, 7: `a prompt's lines`).
- A5: CANCEL as `second` and CONFIRM as `warn`, 52 / 28, 48 / 24, 68 / 30, 96 / 45 (point 13), one group and one step (point 16), the word's room rivet to rivet (point 15). Side by side where both words fit on the ladder of point 14, else stacked with CONFIRM on top (RULINGS-5 L5, L6).
- A9: CANCEL's gold word, OPEN 13.

## My proposals after point 2

Stand: `ABANDON AND RIDE?` drawn over the Loadout (M14; no painting). None falls.

## After P2C-81, P2C-91 and the stamps five, seven and ten (written 7:16 AM MT, Tue Dec 1; pictures at Text size 100% on the four shapes, the sheet opened by me)

Sizes in the order upright phone, sideways phone, iPad, computer. MEASURED: from the tool's measures files or my no-render count, as said. SEEN: on a sheet or picture I opened. Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece (STAND-IN); B built to the reference. This section stands in place of the ones written at 4:06 and 6:26 AM.

Pictures: 12 (3 moments by 4 shapes), all PASS in the tool (rendered 7:12 to 7:15 AM MT). Sheets: 1 in this folder (`abandon_upright_phone.jpg`, made again at 7:15 AM; no other shape is painted).

Arrangement:
- B: the library's `chrome.prompt(..., kind='warn', focus='cancel')` over the Resume panel (over the Loadout for `abandon_and_ride`). The module lays nothing of its own. The panel behind it is the Resume panel as built after P2C-91 (c), over Main with the doors' icons (P2C-91 (a)).
- F and R: upright: CANCEL and the action stand side by side, CANCEL left; the painting stacks them, CANCEL on top. The library lays the row where both hold; P2-44's order (action above, CANCEL at the foot) applies only where it stacks. SEEN.

Size and weight:
- R (G2R-13a point 7): the sentence in `body` Bold 16, two lines; painted larger.
- R (S8, title 13): CANCEL is the gold `main`, the action the `warn` plate; painted CANCEL iron with a gold word, the action red.
- B: the head `ABANDON THIS RUN?` at 28 on the upright phone (MEASURED: 295.9 pt in 298), by the library.

Trim:
- B: the dimming of the panel behind is the library's; SEEN: the painting dims it more.
- R (P2C-26): the action reads `ABANDON` by `menu.abandon.action`; painted `CONFIRM`.

Nothing stands in. Count (no-render, about 6:55 AM MT): exit 0 at 125%, 150%, 100%; `--longest` clean. The `_t125` and `_t150` measures files in `out/abandon_confirm/` are of older layouts (Nov 30, about 8:38 PM MT, by the files' times).

After P2C-111 (d) (written 8:49 AM MT, Tue Dec 1): the Resume panel behind the prompt draws `Saved time` over `04:30` on the iPad (the no-break space in `menu.resume.clock`; no change in a module, no layout changed). `abandon_ipad` and `focus_cancel_ipad` rendered again at 100%, PASS, 8:47 to 8:48 AM; `abandon_ipad` opened at full size. The sheet (upright phone) is not touched.

After the library's fourteenth stamp (written 9:56 AM MT, Tue Dec 1): no change in the module; the Main behind changed on the wide shapes (P2C-111 (f)). The 9 pictures of the sideways phone, the iPad and the computer rendered again at 100%, 9:53 to 9:55 AM MT, all PASS; `abandon_sideways_phone` opened at full size. Count (no-render, 9:42 to 9:44 AM): exit 0 at the three sizes, `--longest` clean. The sheet (upright phone) is not touched.

## B2, pass 1 (5:01 PM MT, Tue Dec 1, 2026, clock read)

Nothing of this screen's own stood in, so the kit ended nothing here; the views behind the prompt carry their own stand-ins. SEEN in the pictures of pass 1: nothing broken. Counts: `RULES.md`, `Moments and counts`.

## At the ready line of round 4 (written 5:56 AM MT, Wed Dec 2, 2026, clock read; stamp 24b, release 6; counted, not drawn; the sheets named at this file's head are of their own dates)

What differs from the reference since B2, each with its letter. The rules in words and the counts are in `RULES.md`.

- Nothing of the prompt's own changed since B2. The ground behind it moved with the Resume panel and the card; by (ah) what lies behind a prompt is ground.
- Round 4, seen (36 pictures at the three sizes, 7:31 to 7:44 AM MT, Dec 2): no fault found; no known item.
