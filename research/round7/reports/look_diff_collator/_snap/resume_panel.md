# Resume panel: reference beside composed

Written by /root/title_layout_writer, Mon Nov 30 2026, 9:31 PM MT.

Sheets (all opened): `out/resume_panel/look/<moment>_<shape>.jpg`, 4 sheets: `panel` and `boss_note` on the upright and the sideways phone (UI82-1, UI82-2).

How the numbers are labelled. Composed numbers are MEASURED (from `out/resume_panel/*_measures.json`, the build of 9:56 PM, which holds the half-point fix of the sideways foot). Reference numbers marked `about` are read off the sheet by eye and its scale (1.282 px per pt): good to about 3 pt. The measurers' sizes replace mine when they come.

Letters: R a ruling says so. F a floor cannot be held otherwise. C the plan corrects the painting's content. K the kit lacks the piece. B to be rebuilt to the reference.

## Arrangement

- P1 [R] Painted `BACK` pill at the panel's top left, and on the upright `boss_note` a third `BACK` button at the foot. Mine an X icon box at the top right and no BACK: M10 (LR387), LR242, LR124.
- P2 [B] Upright: the painted panel is about 370 by 718 pt and fills the view. Mine is 361 wide and about 640 high, hung lower, with the Main menu dim around it.
- P3 [R] Upright strip: painted one row of six tiles per kind, names under. Mine two rows of three per kind: M2 (LR379), as LR305.
- P4 [B] Sideways: painted land block as a column at the left (picture about 100 pt over the land, level and time, centred, with rules between), the two kinds at its right, each one row of six, and RESUME and ABANDON as a centred pair under all. Mine: the kinds across the whole width, the land block squeezed into the foot at the left beside the buttons, picture about 53 pt.
- P5 [R] Sideways foot: painted RESUME at the left, ABANDON at the right. Mine ABANDON then RESUME, the main action at the right end: RULINGS-5 L6 (cancel on the left, confirm on the right, on every shape).
- P6 [B] Sideways foot: the painted pair is centred, about 209 and 195 pt wide, with air around. Mine 228 each, pushed to the right edge.
- P7 [B] Boss note, sideways: painted between the strip and the buttons across the panel, in its own plate. Mine a bare line there. Upright the same.

## Size and weight

- P8 [B] Panel title: painted `RESUME RUN` in gold display capitals, about 30 pt high, with the long rule and star under it. Mine pale, 22 pt (capitals 14.9), no rule.
- P9 [B] Land block, upright: painted plate about 334 by 101 pt, picture about 111 by 84, land in serif capitals-height about 16, level and time serif about 14. Mine a dark plate about 78 high, picture 62 square, land 18 pt (capitals 12.2), lines 14 pt sans (capitals 10.0).
- P10 [B] Tiles: painted framed tiles about 48 pt (upright) and 58 pt (sideways), the icon filling the tile. Mine 35 pt icons in thin frames, alone in slots 106 pt wide: most of each slot is empty.
- P11 [F] Names under the tiles: painted in a narrow serif with capitals about 7 pt, so six fit a row. The text floor is capitals 7.5 pt (`rules.json` `cap_min`, LR125). Mine 12 pt (capitals 8.6); the three-a-row rule (P3) gives each name 106 pt, so no name is cut.
- P12 [B] RESUME: painted about 328 by 68 gold, capitals about 28 pt (upright); about 209 by 48, capitals about 20 (sideways). Mine 323 by 56, word 19 pt (capitals 12.8); sideways 228 by 52.
- P13 [B] ABANDON: painted about 328 by 68 iron, capitals about 28 (upright). Mine 323 by 52, word 17 pt (capitals 11.5).
- P14 [F] Boss note text: painted on one line with capitals about 6 pt on the upright phone, under the 7.5 pt floor (`cap_min`, LR125). Mine 14 pt (capitals 10.0) on two lines, 274.6 wide; at 14 pt the sentence does not fit one line of 323 pt.

## Trim

- P15 [B] The crest: painted seal and sprigs on the panel's top edge. Mine none. The kit has `panel.crest`.
- P16 [B] Land block face: painted gold plate with rivets and cut corners, the picture in a cut-corner frame. Mine a dark plate, plain picture.
- P17 [B] `Weapons` and `Relics` heads: painted as small riveted pills set on the top rule of a framed group box. Mine gold words alone, no box, no rule.
- P18 [B] Rank marks: painted small gold stars in the tile's foot. Mine five diamonds under the tile, outside it.
- P19 [C] Rank count: painted one to three stars; the plan has five ranks (LR305 asks five pips). The count stays.
- P20 [C] The iron button's word: painted `ABANDON RUN` on the upright phone; the key gives `ABANDON` (M10, LR387; the sideways painting agrees).
- P21 [B] Boss note trim: painted a pill with a gold edge and a filled gold warning sign. Mine a thin outline sign and bare text.
- P22 [B] Panel frame: painted heavy iron frame with corner rivets and a gold inner line; the backdrop is the painting, softened. Mine the kit's panel frame (close) over a much darker dim.

## Rebuild (one line per B)

- P2: the panel grows to the view on the upright phone at the new sizes; no library need.
- P4: sideways: land column at the left (picture over three centred lines), kinds at the right, buttons under; needs the framed picture tile.
- P6: the pair centred at the widths their words need at the new sizes.
- P7, P21: needs a note plate in the library (`plate.note`: gold edge, filled warning sign, one or two lines).
- P8: needs the panel title as the header part of G2R-13 (gold display word, long rule, star).
- P9, P16: needs a gold plate for the land block (as `card.gold`, lower) and the bold serif line style.
- P10, P18: tiles at about 64 pt in the 106 pt slots (two rows of three leave the room), rank marks in the tile's foot; needs the slot piece with a foot for marks (the kit has `pips.star.filled`).
- P12, P13: button heights and word sizes from G2R-13.
- P15: lay `panel.crest` on the top edge; the X keeps the top right corner.
- P17: needs a group box with a head pill in the library (`w.group`: framed box, head pill on its top rule).
- P22: dim strength is the library's (`chrome.modal`); ask that the dim lets the painting show as painted.

## Shapes and moments with no reference

- Computer and iPad: no Round 6 picture (Round 5 UI48-1, UI48-2; the clean originals are not in the workspace). I carry over UI82-2 (sideways): land column at the left, kinds at the right, buttons centred under.
- `focus_resume`: `panel` with the kit's focus ring on RESUME.
- `incompatible`, `discard_prompt` (N15, M13): the panel's frame, title and crest; the land block's place holds the reason plate; DISCARD RUN in ABANDON's place and look.
- `over_title`: `panel` over the returning Title (M11).

## Count

R 3, F 2, C 2, K 0, B 15.

## After G2R-13 Part 1 (added 10:23 PM MT): what each B is built with

Points are those of `g2/RULINGS-G2.md`, G2R-13 Part 1. Sizes in the order upright phone, sideways phone, iPad, computer; `w` as the table marks it. I build with the named values, not typed numbers. `OPEN n` is a line of `out/title/look/OPEN.md`.

- P2: the panel grows with its parts; the frame's slice is 29 pt (point 43).
- P4: the land as a column at the left on the wide shapes, OPEN 12.
- P6: the pair centred, one height (the taller kind's), as wide as the words ask (point 16).
- P7, P21: the boss note as a notice plate with the filled warning sign, its words in `small` 14, 14, 18, 26 Bold on up to two lines; `pill.dark` stands in (K: the gold-rimmed pill is not in the kit).
- P8, P15: the head on the panel (point 20): the seal with its sprigs on the top edge, lapping it by 0.35 of its height, 57, 43, 80, 97 (the small 36 on the sideways phone if the height asks it, point 21); `RESUME RUN` in gold capitals in `display` by fit, 46, 34, 64, 77 and its steps (point 8); the rule with the diamond under it. The X keeps the top right corner (M10).
- P9, P16: the land block on a gold plate with point 29's picture tile; the land in `name` 18, 18, 26, 42, level and time in `body` 16, 16, 20, 28, Bold.
- P10, P18: framed tiles with the icon filling them and the held ranks in the tile's foot (form (e)'s slot); their size is OPEN 14.
- P12: RESUME as `main`, 56 / 32, 52 / 28, 80 / 38, 102 / 56 (point 13). The painted plate is nearer `hero`; `hero` stands only where Part 2 names it (point 18).
- P13: ABANDON as `second`, 52 / 28, 48 / 24, 68 / 30, 96 / 45.
- P17: `Weapons` and `Relics` as the `pill` section head on the top rail of its own box, in `section` 16, 16, 26, 39, the pill 24, 22, 40, 47 high (point 33, which names this panel).
- P22: the dim is black 60% with no blur (point 34).

## My proposals after point 2

Fall:
- the land's plate dark, not gold (P16);
- the land in the foot row on the sideways phone (P4), and the 110 pt slots on the wide shapes, unless OPEN 12 keeps them.

Stand:
- ABANDON at the left, RESUME at the right (point 40; RULINGS-5 L6);
- RESUME over ABANDON on the upright phone (painted so);
- two rows of three named slots on the upright phone (LR305; P11 is the floor);
- `Weapons` and `Relics` from the Codex's keys (words, not look);
- the panel of a run that cannot be read, its focus and its reason line (N15; no painting);
- the details that scroll at the large Text sizes (a cure).
