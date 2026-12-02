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

## After P2C-81, P2C-91 (c) and the stamps five, seven, ten and eleven (written 7:16 AM MT, Tue Dec 1, the eleventh stamp's line added 7:51 AM; pictures at Text size 100% on the four shapes, every sheet opened by me)

Sizes in the order upright phone, sideways phone, iPad, computer. MEASURED: from the tool's measures files or my no-render count, as said. SEEN: on a sheet or picture I opened. Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece (STAND-IN); B built to the reference. This section stands in place of the ones written at 4:06 and 6:26 AM.

Pictures: 22 (5 moments by 4 shapes, `over_title` on the upright phone, `tile_name` on the sideways phone), all PASS in the tool (rendered 7:06 to 7:11 AM MT). Sheets: 5 in this folder, remade 7:14 AM: `panel` and `boss_note` on the upright and the sideways phone, `tile_name_sideways_phone.jpg` (the clean folder holds UI82-1 upright and UI82-2 sideways only; iPad and computer have no reference and take the sideways arrangement).

Arrangement:
- R (LR305, P2C-81 (f)): the panel is closed by its X at the top right, no BACK word; the painting has BACK in the head.
- R (P2C-81 (f)): ABANDON at the left, RESUME (gold) at the right, side by side on every shape; the painting stacks RESUME over ABANDON RUN on the upright phone.
- F: upright: each kind stands in two rows of three, names in `name` under each tile; the painting has one row of six with names under 10 pt. MEASURED: details 527 pt in a window of 527. SEEN on `panel_upright_phone.jpg`: the panel holds whole.
- R (P2C-81 (d)): sideways: no name stands under a tile; a tap on a tile, or the focus on it, shows its name in the library's `tooltip` part over the tile (moment `tile_name`, no library change). MEASURED at 100%: the details are 188 pt in a window of 188 and nothing scrolls. SEEN on `panel_sideways_phone.jpg` (the land, both kinds and the buttons in view) and on `tile_name_sideways_phone.jpg` (`Greatsword` over its tile; the tooltip lies over the head's rule, over no word). The painting draws the names under the tiles, under the table's floor.
- PROPOSAL inside (d): the gap under the `Weapons` and `Relics` heads is 4 pt on the sideways phone where the shape's gap is 8. MEASURED: with 8 the details are 196 pt in 191.5 and would scroll.
- R (P2C-81 (e)): sideways, iPad, computer: the land is a column at the left, the picture over its lines, each kind one row of six at its right. The column is as wide as its longest legal line asks (`Highdawn Terrace` in `name`) where the six cells leave that. MEASURED: sideways 141 of 141 asked (picture 110); iPad 127 of 192 asked; computer 295 of 365 asked. On the iPad and the computer the panel is already as wide as the page (1004 and 1920) and a cell is as wide as the longest legal word, so the column cannot have its line: a line breaks between two words and no word is cut. SEEN on `panel_ipad.webp` (`Borderland / Keep`, `Saved / time 04:30`) and `panel_computer.webp` (`Borderland / Keep`). To the lead.
- R (P2C-91 (c)): sideways phone, where the details do not hold their window, in this order before anything scrolls: the 4 pt under each head; the land's picture gives way in height, keeping its shape, down to `S.art_min` (48); the heads `Weapons` and `Relics` and their rules leave and the two rows stand 8 pt apart, weapons over relics; last the details scroll. MEASURED at 100% with the boss note: 150 pt in a window of 150, heads gone, the picture 87 by 83.5 (110 by 105.5 without the note), nothing scrolls. SEEN on `boss_note_sideways_phone.jpg`: land, both rows, the note and the buttons in view. The painting keeps both heads and the names there.
- PROPOSAL inside (c): where the heads leave, 8 pt of air stands over the first row (without it the last tile stood 6 pt under the Close X's touch space where the tool asks 8: a MISS in the first render), and the rows are centred beside the land's column.
- F (P2C-27): the boss note is fixed over the buttons; head and buttons never move. On the upright phone with the note the details scroll at 100% (603 in 507.5); (c) names the sideways phone only. SEEN on `boss_note_upright_phone.jpg`: the bar narrows the cells and `Thunder Bell` takes two lines.
- F: sideways at 125%: `panel` holds (188 in 188, heads on, column 175); `boss_note` scrolls after the whole order (132 in 121.5: the note is two lines, 60 high; the picture at its least 54 by 52; heads gone). At 150%: `panel` holds with the heads gone (191.5 in 191.5, picture 100.5 by 96.5, column 210); `boss_note` scrolls (143 in 111.5). MEASURED by the no-render count, about 6:56 AM; SEEN on `boss_note` at 125% and `panel` at 150%, both since deleted.
- R (P2C-111 (e)): `boss_note` shows `Saved time 07:00`: Save A, Level 4, inside the second boss's fight (the fixture by the ruling; the list gives no checked save for a boss checkpoint). The painting shows `04:30` there. SEEN on the two `boss_note` sheets.

Size and weight:
- B (seventh stamp): the head is laid by `chrome.modal(head=)` with `w.head_h(..., close_x=True)`: the library now keeps the X's room, and my `head_step` is gone. MEASURED: `RESUME RUN` at 34, 32, 60, 82 on the full panel and at 52 on the iPad's narrow panel (`incompatible`, `discard_prompt`). SEEN at full size on `incompatible_ipad.webp`: the head is clear of the X.
- R (G2R-13a point 4): names in `name` 16, none, 22, 42; never `fine`.
- B: tiles `S.resume_tile` 48, 58, 72, 108, ranks as pips in the tile's foot (title 14).
- R (title 12): the panel is as wide as the land's column and six cells ask: 577 of 734, 1004 of 1004, 1920 of 1920.

Trim:
- K (eleventh stamp, P2C-93 (a)): a lesson plate higher than one line is drawn by the library's code with cut corners and a stud at each end; no size moves. MEASURED: 11 layouts at 100% changed (`boss_note` on upright, iPad, computer; `incompatible` and `discard_prompt` on the four shapes); those pictures were rendered again 7:46 to 7:47 AM, PASS. SEEN on `boss_note_upright_phone.jpg` and at full size on four of the others. STAND-IN.
- B: the heads `Weapons` and `Relics` on the pill; the painting sets them on the rail of a framed box round each kind. F: the two framed boxes do not hold beside the land's column on the sideways phone.
- K: the land's picture is the catalogue's field tile. STAND-IN.
- PROPOSAL: `Weapons` and `Relics` use the Codex's keys.

Legal cases, from the rule: every legal name under a tile at six across (three on the upright phone). MEASURED at 100%: no legal word is wider than its cell and no legal name is over its lines on any shape (the cell is as wide as the longest legal word; the sideways phone draws no names).

Count (no-render, about 6:55 AM MT): exit 0 at 125%, 150%, 100%; `--longest` clean. The `_t125` and `_t150` measures files in `out/resume_panel/` are of older layouts (Nov 30, about 9:54 PM MT, by the files' times), but for `boss_note_sideways_phone_t125` and `panel_sideways_phone_t150` (6:58 AM MT Dec 1).


## After P2C-111 (written 8:49 AM MT, Tue Dec 1)

- R (P2C-111 (d)): the land column on the iPad and the computer stands as built. `menu.resume.clock` carries a no-break space between `Saved` and `time` (the text tools builder's, live 8:34 AM); no change in the module. SEEN on `panel_ipad` at full size: `Saved time` over `04:30` (was `Saved` over `time 04:30`). The other shapes draw the line whole as before.
- Accepted as built (P2C-111 (i)): the 8 pt over the first row where the heads have left.
- Rendered again at 100%, all PASS in the tool, 8:45 to 8:47 AM: `boss_note` on the four shapes, `panel_ipad`, `focus_resume_ipad` (6 pictures; the layouts of the last two did not change, the break is drawn from the key). Sheets remade 8:47 AM and opened: `boss_note_upright_phone.jpg`, `boss_note_sideways_phone.jpg`.
- Count (no-render, 8:50 to 8:52 AM MT): exit 0 at 125%, 150%, 100%; `--longest` clean (the lint's empty-clock MISS on the four `boss_note` layouts is gone). The figures of the lines above did not move.

## After the library's fourteenth stamp (written 9:56 AM MT, Tue Dec 1)

- No change in the module. The Main behind the panel changed on the wide shapes (P2C-111 (f): one icon height in the pair). The 16 pictures of the sideways phone, the iPad and the computer rendered again at 100%, 9:50 to 9:53 AM MT, all PASS in the tool. Sheets remade 9:53 AM and opened: `panel_sideways_phone.jpg`, `tile_name_sideways_phone.jpg`, `boss_note_sideways_phone.jpg`.
- Count (no-render, 9:42 to 9:44 AM MT): exit 0 at 125%, 150%, 100%; `--longest` clean.

## B2, pass 1 (5:01 PM MT, Tue Dec 1, 2026, clock read)

Ended by the kit, SEEN in the pictures of pass 1:
- The boss note's plate (the line on P7, P21 above): `pill.dark` stands in no more; the layout names the parts `plate.lesson` and `plate.lesson.stud` for the note (MEASURED in `boss_note_upright_phone.json`), and the note is whole on two or three lines.
- The lesson plate higher than one line (the eleventh stamp's line above): the layout names the kit's parts for it; whether the library still draws its cut corners by code is UNKNOWN to me and the library's to say.

New in B2: the foot of the list (P2C-161 (d)) cured by gaps; the name plate on the head's rule and the head alone at the list's foot, not cured; see `RULES.md`, `Seen in pass 1`. Counts: `RULES.md`, `Moments and counts`.

## At the ready line of round 4 (written 5:56 AM MT, Wed Dec 2, 2026, clock read; stamp 24b, release 6; counted, not drawn; the sheets named at this file's head are of their own dates)

What differs from the reference since B2, each with its letter. The rules in words and the counts are in `RULES.md`.

- R: the panel stands inside the page on every shape and size; where named tiles stand six across it is as wide as the page, the land's column as wide as its longest line and the six cells share the rest (the lead, 2:57 AM MT, Dec 2).
- R: a tile's caption is `body` Bold on one line or two (the same mail), not `name`.
- R: on the sideways phone the tile's name plate stands below its tile where it would cover the head's word (the same mail).
- R: the land's name takes the lines of its own words (the same mail).
- R, F: where the details scroll, the window's foot shows a third of a plate or nothing and a line of words whole or not at all; gaps grow before the foot moves (P2C-147 (j), P2C-161 (d), P2C-186 (b), P2C-193 (aa), (ab)); at the list's end the window's top cuts no letters.
- R: the run's facts come before the land's picture (the lead, 9:31 PM MT, Dec 1).
- R: on the upright phone the saved run plate's children stand clear of the rivets of `panel.gold` (side pad 28.5 pt).
- K: on the upright phone at 125% and 150% the saved run's gold plate takes five lines where 100% holds three (8 pictures). A known item; its cure is the air of the studs (P2C-194 (c) and (e)).
- K: a sentence ends inside a line in the reason plate (the upright phone at 125% and 150%) and in the discard prompt's body (the upright phone at 125%). Two known items, by the sentence rule.
- K: the name plate of `tile_name` touches or hides the last letter of `Borderland Keep` on the sideways phone (3 pictures). A known item.
- K: on the iPad at 100% `boss_note` parts `Saved time` from `07:00`. A known item.
- The window's foot at 150% stands under the foot rule by the lead's ruling of 8:05 AM MT: no item.
