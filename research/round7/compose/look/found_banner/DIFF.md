# found_banner: composed against the references

Layout writer for lessons. Written again 6:17 AM MT, Tue Dec 1, 2026, after the build of 5:33 AM (P2C-79 (a), (c), (d); the library's fourth stamp) and its render of 5:40 to 5:43 AM.
Pictures: 12 (four shapes at Text size 100%, 125% and 150%; `out/found_banner/found_banner_<shape>[_t125|_t150].webp`). Sheets: 4 of 4 opened, each whole (`out/found_banner/look/found_banner_<shape>.jpg`). The eight larger-Text pictures were opened too, their upper part where the plate stands.
References: upright Round 6 `UI64-1_m2`; sideways, iPad, computer Round 5 `UI29-4`, `UI29-2`, `UI29-1`, moment 2 (small tiles: good for arrangement, weak for sizes).
Composed boxes are MEASURED from the layout files. Painted sizes are read by eye on the sheets unless a line says MEASURED.
Letters: R ruling, F floor, C plan corrects content, K kit lacks the piece, B rebuild to the reference.

## The list now

1. R (P2C-31). Lines. Painted: one line on the three wide shapes, two on the upright phone. Composed: two lines on every shape at 100%, the sentence on the first, the name alone on the second in gold, by the tool's key `"break": "hl"` (P2C-79 (d)). MEASURED with `--longest`: it holds for the longest of the 42 names at 100%, 125% and 150% on four shapes.
2. R (P2C-79 (a)). Width: the plate is as wide as the picture, the widest line and its ends ask. MEASURED at 100%: upright 345.5, sideways 345.5, iPad 425 pt, computer 635 px. Painted: about 348 (MEASURED 347.8), 390, 500 pt and 875 px. The sentence is the widest line for every name (271.6 pt at 16 against 184.5 for the longest name), so the plate is one width for all 42 weapons.
3. R (P2C-79 (a), P2C-31). iPad: the plate ends at the HUD's caption room, 425 pt; the words ask all of it. The open line of 3:02 AM (500 against 425) is closed.
4. R (P2C-79 (c)). The two lines start at one left edge beside the picture. Painted on the upright phone: centred in the room right of the picture.
5. R (P2C-79 (b)). Place: upright from the slot rows' left edge, directly under them (x 16, y 176); the three wide shapes from the slots' right, level with slot row 1 (sideways x 247.5, iPad x 299.5, computer x 493). The plate no longer stands in the middle of a wider room: it stands at the slots' side and the field right of it is free.
6. R (P2-5). Type: `body` Bold, cream, the name gold at the same size (16, 16, 20 pt, 30 px). Painted: bold serif, the name a little larger.
7. R (P2C-79 (c)). Picture: two lines high (38.5, 38.5, 48 pt, 72 px). Painted about 23 pt on the upright phone and about 60 px on the computer.
8. K, STAND-IN (P2C-4). Skin: `plate.notice`, a flat dark face, a thin gold rim, one small flat stud at each end, drawn by code until the kit's piece lands. Painted ends on the three Round 5 tiles are pointed; P2-5 rules cut corners.
9. R (points 3 and 20 of Part 1). Sideways painting only: a crest on the plate's top edge. None is built.
10. Not this screen's: the upright HUD head stands lower than painted (the status bar's room), so the plate stands lower; the crowd is the HUD fixture's.

## Larger Text (MEASURED from the layouts; all eight pictures made and opened)

| Text | Upright | Sideways | iPad | Computer |
|---|---|---|---|---|
| 100% | 345.5 by 50.5, 2 lines | 345.5 by 50.5, 2 | 425 by 60, 2 | 635 by 89 px, 2 |
| 125% | 328 by 84, 3 lines | 328 by 84, 3 | 404 by 102, 3 | 780 by 107 px, 2 |
| 150% | 358 by 98.5, 3 lines | 357 by 98.5, 3 | 420 by 120, 3 | 925 by 125 px, 2 |

- 125%, phones and iPad: the sentence alone is wider than the widest plate holds (339.5 pt at 20 on the phones, in 361), so it takes two lines and the name the third (P2C-31: three lines). The picture is whole (two lines high). The plate is narrower than at 100% because its widest line is now `A weapon can be found on`.
- 150%, phones and iPad: three lines; the picture gives way to one line's height (P2C-31). On the sideways phone the plate takes 4 of the 8 pt gap above the knight.
- Computer: two lines at every size, the picture whole.
- The name stands alone on the last line at every size for every name (the `hl` key). The STAND-IN of 3:02 AM (the breaker's lines at larger Text) is ended.
- PROPOSAL, not built: at 125% the sentence breaks `A weapon can be found on / this level:`. An even break (`A weapon can be found / on this level:`) reads better; the iPad at 150% has it by its width. It would be the text tools' (pairing on a paragraph that starts at the left), not a number in my module.

## STAND-IN

- The flat skin, drawn by code (line 8).
- The field and its crowd are the HUD fixture's.

## Counts

MEASURED 6:15 AM: `make.py found_banner --text-scale all --no-render` exit 0, lint PASS at 100%, 125%, 150%; `--longest` no miss. Render 5:40 to 5:43 AM: 12 pictures PASS.
Letters now: R 8 (1 to 7, 9), K 1 (8). No B, no OPEN.

## At the plan's closing (written 10:24 AM MT, Tue Dec 1, 2026)

- Counted again, MEASURED 10:11 to 10:12 AM MT, no render: `make.py found_banner --text-scale <size> --no-render` exit 0 and lint PASS at 100%, 125% and 150%; `python3 -m dk.measure --fit-layout --longest`: 4 layouts at each size, 0 misses. On the library's fourteenth stamp (9:38 AM MT, P2C-122) with `dk/widgets.py` as it stood after its change of 10:08 AM MT (file time).
- The lead, 7:50 AM MT: `The lessons are accepted as built. Nothing more is asked; keep the folder as it is.`
- What holds for a builder is in `RULES.md` beside this file; its section `Stand-ins` lists every K line above that is still open.

## The second half of Part B, pass 1 (of Tue Dec 1, 2026; written 6:00 AM MT, Wed Dec 2, 2026)

This section rules over the list above where the two differ. The counts, the library's stamp and the tool's release are in `RULES.md` beside this file, `Moments and counts`. Pictures at `research/round7/compose/out/found_banner/`.

- Struck: line 8 (K, STAND-IN). The skin is the kit's piece `plate.notice` (frame and a stud at each end), loaded 11:51 AM MT (P2C-131 (b)). Seen in the 12 pictures: one whole plate, no gap, the studs clear of the picture and of the last letter. The `STAND-IN` section above has no line of this screen left.
- Changed lines (P2C-167 (c)): at 125% and 150% on the phones and the iPad the sentence stands on two balanced lines, `A weapon can be found` / `on this level:`, the name alone in gold on the third. Plates: 314 by 84 pt (phones, 125%), 387 by 102 pt (iPad, 125%), 341 by 98.5 pt (phones, 150%), 420 by 120 pt (iPad, 150%). They were `A weapon can be found on this` / `level:` before. At 100% and on the computer no line moved.
- The picture gives way at 150% on the phones and the iPad, as before (seen).
- New: the layout says `over_field` and the plate is pinned `top_left` (P2C-141 (e), P2C-151 (c)); proved in 8 window views.
- Pictures: 12 drawn (four shapes at the three Text sizes), 12 PASS; 8 window views. All 20 opened by me. The sheets against the paintings (`look/found_banner_<shape>.jpg`) and the board are the earlier build's and were not made again.
- Letters now: R 8 (1 to 7, 9). No K, no B, no OPEN.

## To round 4's snapshot (written 6:00 AM MT, Wed Dec 2, 2026)

This section rules over the lists above where they differ. The counts, the md5s, the rulings and the table of every plate with its lines are in `RULES.md` beside this file (`Rulings that hold`, `Moments and counts`). The pictures since pass 1 are the farm's (rounds 1 to 4); none is drawn on the planning machine. What is wrong on round 4's pictures is in `RULES.md`, `Known items`.

- The name's line: P2C-193 (i) rules the name alone on its line, as built.
- The picture no longer steps to one line's height. It gives way on whole points and only as far as saves a line (the lead's mail of 3:13 AM MT, Dec 2, 2026, PROPOSAL of Project Planner under P2C-31): 38.5, 38.5, 44 pt and 72 px at 100%; 48, 48, 60 pt and 90 px at 125%; 51, 52, 38 pt and 108 px at 150% (upright phone, sideways phone, iPad, computer; MEASURED from round 4's layouts). In pass 1's pictures it was one line high at 150% on the phones and the iPad.
- Changed plates at a larger Text size (MEASURED from round 4's layouts): 334 by 84 pt (phones, 125%), 410 by 102 pt (iPad, 125%), 361 and 362 by 98.5 pt (upright and sideways phone, 150%), 420 by 120 pt (iPad, 150%), 815 by 107 and 925 by 125 px (computer). The lines are those of pass 1.
- The stud's air (the library's stamp 24, P2C-194 (c)): the plate's ends are wider where the air is kept. It is given up for the picture at 100% on the phones and the iPad and at 150% on the computer (the module's pass), and at 150% on the phones and the iPad by the library's own plan; those plates say `STUD AIR`.
- Pictures: the farm drew this screen in round 1 (4 at 150%), round 2 (12) and round 3 (12), all PASS, and drew round 4, the last, whole from the snapshot of 5:48:58 AM MT (STATED by the lead, 6:27 AM MT, Dec 2, 2026): 4 pictures at each of 100%, 125% and 150%; their measures files 12 PASS, 0 misses (MEASURED by me, 6:40 AM MT). I opened every one (written 6:42 AM MT). What is wrong on them: `RULES.md`, `Known items`: 1 item (the picture on the iPad at 150%). Nothing was built or drawn after the snapshot.
- The letters stand as in the section above: R 8 (1 to 7, 9). No K, no B, no OPEN.

## Earlier builds (history; not the current list)

### (history) The list of 3:02 AM (the build of 2:34 AM, before P2C-79)

1. R (P2C-31). Lines. Painted: one line on the three wide shapes, two on the upright phone. Composed: two lines on every shape, the sentence on the first, the name alone on the second in gold. At 100% the break holds for all 42 weapon names on four shapes (MEASURED, no render).
2. B, the library's; asked on a sheet. Upright: the painted lines are centred in the room right of the picture. Composed: both lines start at one left edge beside the picture (the library lays words with a lead from the left). Sheet `found_banner_upright_phone.jpg`.
3. R (P2-31, P2C-31). Width, composed against painted: upright 348 of 347.8 pt (MEASURED painted); sideways 357 of about 390 (the HUD's caption room); iPad 500 of about 500; computer 934 of about 875 px (the found tile; the land notice is MEASURED 976). The table of readings is kept below.
4. OPEN, for the lead. iPad: the plate is 500 pt (the painted width, the library's named value) from x 299.5; the HUD's caption room there is 425 pt wide. P2C-31 says a plate is never wider than that room. Built: 500.
5. B, PROPOSAL. iPad and computer: with two short lines the plate is far wider than its content (computer: picture and lines ask about 500 of 934 px; they stand as one group in the middle, with empty face at both ends). The painting filled the plate with one line. PROPOSAL: a found plate as wide as its lines ask, not under a floor, standing at the slot rows' side; it hides less field. Not built: P2-31 names the width. Sheet `found_banner_computer.jpg`.
6. MATCH. Place: upright directly under the slot rows; the three wide shapes right of the slots, level with slot row 1.
7. R (P2-5). Type: `body` Bold, cream, the name gold at the same size (16, 16, 20, 30). Painted: bold serif, the name a little larger.
8. B, small, the library's. Picture: composed two lines high (38.5, 38.5, 48 pt, 72 px). Painted about 23 pt on the upright phone and about 60 px on the computer.
9. K, STAND-IN (P2C-4). Skin: `plate.notice`, a flat dark face, a thin gold rim, one small flat stud at each end, drawn by code until the kit's piece lands. Painted ends on the three Round 5 tiles are pointed; P2-5 rules cut corners.
10. R (points 3 and 20 of Part 1). Sideways painting only: a crest on the plate's top edge. None is built.
11. Not this screen's: the upright HUD head stands lower than painted (the status bar's room), so the plate stands lower; the crowd is the HUD fixture's.

#### (3:02 AM) Larger Text (MEASURED from the layouts; pictures made only where the arrangement changed)

- 125%: phones and iPad, the picture gives way to one line's height and the plate goes to its widest (upright 361); two lines. Computer: two lines, the picture whole.
- 150%: phones and iPad three lines (P2C-42: one line more on every shape), the picture two lines high again in the taller plate; computer two lines.
- STAND-IN (P2C-31): at 125% and 150% on both phones, and at 150% on the iPad, the sentence itself takes two lines and no width keeps every one of the 42 names alone on the last line (a short name is pulled up beside `this level:`). The breaker's lines stand until the compose tool draws `"break": "hl"` (the lint judges the key since 2:31 AM; `compose.py` does not read it yet).

#### (3:02 AM) STAND-IN

- The flat skin, drawn by code (line 9).
- The break before the name at larger Text (above).
- The field and its crowd are the HUD fixture's.

#### (3:02 AM) Counts

MEASURED 2:34 AM: `make.py found_banner --text-scale all --no-render` exit 0, lint PASS at 100%, 125%, 150%; `--longest` no miss.
Letters now: R 4 (1, 3, 7, 10), B 3 (2, 5, 8), K 1 (9), OPEN 1 (4), MATCH 1.

### (history) Arrangement

1. B. Upright: the painted ribbon runs nearly the whole width (about 350 of 393 pt), directly under the slot rows. Composed: 272 pt, centred, as wide as its words.
2. B. Sideways: painted in ONE line, name and all, on a ribbon about 385 pt wide under the clock. Composed: two lines, 272 pt.
3. B. iPad: painted in one line on a ribbon about 500 pt wide, right of the slot grid, level with slot row 1. Composed: two lines in a 274 pt box under the clock, one row lower.
4. B. Computer: painted in one line on a ribbon about 870 px wide and 85 px high, right of the slots, level with slot row 1. Composed: two lines in a 406 by 71.5 px box under the clock.
5. Not this screen's: on the upright painting the HUD head is one compact row and the slots stand higher; the ribbon hangs from the HUD's rooms, so it moves when the HUD writer's screen moves. The painted crowd is about 14 small foes; the composed crowd is the fixture's stand-in (my PROPOSAL of the first report).

### (history) Size and weight

6. B. Words: painted in a bold serif, white; the sentence is about 255 pt wide on the upright phone against 206 pt composed (1.2 times), about 1.5 times on the iPad, about 2 times on the computer. Composed: Noto Sans regular, 12 pt (computer 18 px), thin and pale.
7. B. The weapon's name: painted gold, bold, a little larger than the sentence. Composed: gold, regular, the sentence's size.
8. B. The weapon's icon: painted about 23 pt on the upright phone, about 60 px on the computer. Composed: two caption lines high, about half that.
9. B. The ribbon's height: painted about 36 pt for two lines on the upright phone. Composed: 55 pt, because the words stand inside the iron band of `ribbon.caption` (13 pt in on each side).

### (history) Trim

10. B. The plate: painted flat and dark with a thin gold rim. Composed: the kit's `ribbon.caption`, a square box with a thick iron band and an inner gold line; it reads as a boxed sign, heavier outside and smaller inside.
11. B. Ends: pointed on the three wide paintings. Composed: square.
12. K. A small gold stud at each end of the plate (all four paintings). The kit's `plate.pointed` has none.
13. B. Sideways only: a crest (red seal with laurels) sits on the plate's top edge at the centre. The other three paintings have none. Composed: none. Question for the lead in section `Asked`.
14. B. The composed ribbon's face lets the crowd show faintly through; the painted face is solid.

### (history) How I would rebuild each B

- 1 to 4: one line on the three wide shapes (sentence, then the name in gold); two lines on the upright phone (sentence, name). The plate as wide as painted: the room's whole width on the upright phone; from the slot grid's edge to the coins on iPad and computer; under the clock on the sideways phone. The longest weapon name is tried at every text size; where one line does not hold it, two lines (then letter F, with the measure).
- 6, 7: the caption role at the reference's size from G2R-13, in the display serif, bold; the name one step larger. Needs: the role's size per shape, and a bold serif style for captions in `styles.json`.
- 8: the icon as high as the plate's inside (about 23 pt on phones).
- 9 to 11, 14: the library's caption ribbon drawn on `plate.pointed` (thin gold rim, pointed ends, solid face) with an inset of about 6 pt over and under the words in place of the 13 pt band. Needs: `w.caption` and my `notice()` on that piece, or a new part `ribbon.notice`.
- 12: studs from the kit (redraw list).
- 13: the kit's `panel.crest` at the plate's top edge, if the lead rules a crest on passing notices.

### (history) Asked

- Crest on passing notices (found banner, lessons, land rules): the paintings disagree (some have it, most do not). PROPOSAL: none on a notice that lies over live play; the crest stays for headers. One rule for all three screens, please.

### (history) Counts

B 12, K 1, R 0, F 0, C 0. One line (5) is another writer's.

### (history) After G2R-13 Part 1 (written 10:24 PM MT; no render, not rebuilt)

Each B line with the part and size it will be built with. `OPEN n` is a line of `out/teach_captions/look/OPEN.md`. Our widths are MEASURED with `dk.measure` in Vollkorn Bold.

- Correction to line 9: the run measurer's ruler reads the painted upright plate at 53.0 by 347.8 pt (`look_measurer_upright_run/MEASURES.md` row 99), not my eye's 36 pt. The composed 55 pt was near in height; the band inside it is still the difference.
- 1. Point 1: the plate as wide as painted on the upright phone, 348 pt (row 99), under the slot rows. Part: the notice plate (OPEN 3), `plate.pointed` as STAND-IN.
- 2, 3, 4. One line, name and all, on the three wide shapes; where the longest name does not hold, two lines (F, with the measure). At `small` the line with `Pyre Nova` is 307 pt (phones), 395 pt (iPad), 570 px (computer). Place: OPEN 4.
- 6. Points 6 and 7: Vollkorn Bold, cream, `small` (14, 14, 18, 26); the role is OPEN 1. Painted 14.3 pt (row 99). The sentence is 238 pt wide at 14 pt (painted about 255 by eye).
- 7. The name in the same role, gold, Bold. Painted 15.0 against 14.3 pt (row 100): inside the ruler's error, so one role (point 3). My `one step larger` falls.
- 8. The icon as high as the plate's inside (painted about 23 pt on the upright phone); a named value of the plate, not a number in my module (the lead's point 5 of 10:19 PM).
- 9, 10, 11, 14. The notice plate: OPEN 3. Solid face.
- 12. K stays: studs go on the reference chat's list (point 44).
- 13. Struck. Point 3 (the cluster most sheets share: three of the four found paintings and every Round 6 land tip have no crest) and point 20 (the seal belongs to heads). No crest on a passing notice.

My PROPOSALS of the first report, under point 2:
- Gold weapon name: stands; it is the painting.
- My ribbon size and `as wide as its words`: fall. Built to the painted width and the table.
- The stand-in crowd (the fixture's count, not the painting's about 14 foes): stays a stand-in, said as `STAND-IN` in the layout (point 1, K); the count is the plan's (C).

Counts after Part 1: B 11, K 1, struck 1 (line 13). Open: OPEN 1, 3, 4.

### (history) After G2R-13 Part 2 (written 1:43 AM MT, Tue Dec 1; counted with no render; no picture made, the sheets above are the old build's)

Built now (`screens/found_banner.py`): the library's notice plate (`w.notice`, P2-5: `body` Bold, cream, 6 pt over and under, pointed ends), the weapon's name gold, the picture as the plate's lead. Lines 6 to 11 and 14 above are answered by that part; line 12 (studs) is the library's with the plate.

Count, MEASURED: exit 0 at 100%, 125%, 150% on four shapes; lint PASS; with the longest values 2 to look at, both the HUD's on the upright phone (`health`, `gold`), none in the plate.

### The plate's width (P2-31): read off the paintings

A named value is asked of the library builder (`notice_w` per shape; mail 1:41 AM). Until it is named: STAND-IN `_NOTICE_W` in the module.

| Shape | Value | Read | Sheet |
|---|---|---|---|
| Upright phone | 348 pt | MEASURED 347.8 by 53.0 pt; land tips 347 to 353 pt wide | `look_measurer_upright_run/MEASURES.md` row 99 (Round 6 `UI64-1_m2`); rows 177 to 180 |
| Sideways phone | 390 pt | MEASURED land hint plate 394.0 by 40.0 pt; found plate about 390 pt, x 231 to 621 (my read, error about 3.5 pt) | wide measurer `raw.tsv` line 522 (Round 6 `UI86-4_m1_c`); `out/found_banner/ref/5_UI29-4_m2_tile_-_485x224.jpg` |
| iPad | 500 pt | about 500 pt, x 307.5 to 808 (my read, error about 4 pt; no measurer row) | `out/found_banner/ref/5_UI29-2_m2_tile_-_485x364.jpg` |
| Computer | 976 px | MEASURED land notice 976.2 by 102.3 px; found plate about 875 px (my read, error about 8 px) | computer measurer `table.md` line 280 (`UI86-1_m1`); `out/found_banner/ref/5_UI29-1_m2_tile_-_485x273.jpg` |

### Where Part 2 does not hold in the count (built what holds)

- One line on the wide shapes (my block): at `body` Bold the line with the longest name, `Horn of the Long Winter`, is 459.3 pt (phones), 574.1 pt (iPad), 861.2 px (computer). No plate holds it on one line (computer: about 807 px inside a 934 px plate). Built: two lines on all four shapes, the sentence over the gold name.
- P2-31's painted widths beside the new HUD: sideways 390 pt and computer 976 px do not hold centred right of the slot grid. Built: 357 pt and 934 px, the HUD's centred caption room. iPad: 500 pt from x 299.5, as painted. Upright: 348 pt in a 361 pt room.
- P2-5, up to two lines: at 125% and 150% on both phones the line takes three (the sentence alone is wider than the plate's inside). On the sideways phone at 150% the plate takes 4 of the 8 pt gap above the knight. The picture is one line high at 150% on the phones.

### PROPOSALS

- The line breaks before the name for every weapon, so the name is never cut; picture and words stand as one centred group.
- At a larger Text size the plate grows up to its room before it takes a line; the picture gives way before the words (whole, then one line high, then none).

### STAND-IN

- P2-31: the widths above, until the library names them.
- P2-57 and the centred group: laid in this module's `notice()` over `w.notice`; asked of the library (`w.notice` to take the break).
- The field and its crowd are the HUD fixture's, not the painting's.
