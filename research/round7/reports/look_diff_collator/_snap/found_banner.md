# found_banner: composed against the references

Layout writer for lessons, Mon Nov 30, 2026, written 9:42 PM MT. Not rebuilt; no render made for this.
Sheets (4 of 4 opened, each whole): `out/found_banner/look/found_banner_<shape>.jpg`.
References: upright Round 6 `UI64-1_m2` (852x1846, full size). Sideways, iPad, computer: Round 5 `UI29-4`, `UI29-2`, `UI29-1`, moment 2, cut from the contact sheets (about 485 to 590 px wide: good for arrangement, weak for sizes).
Sizes below are read by eye on the sheets, in pt (computer: px of 1920). Error about 10% on the upright sheet, about 20% on the three small ones. Nothing here was measured with the ruler. Composed boxes are MEASURED: built again at Text size 100% without a render at 9:47 PM (`/tmp/boxes100.txt`).
Letters: R ruling, F floor, C plan corrects content, K kit lacks the piece, B rebuild to the reference.

## Arrangement

1. B. Upright: the painted ribbon runs nearly the whole width (about 350 of 393 pt), directly under the slot rows. Composed: 272 pt, centred, as wide as its words.
2. B. Sideways: painted in ONE line, name and all, on a ribbon about 385 pt wide under the clock. Composed: two lines, 272 pt.
3. B. iPad: painted in one line on a ribbon about 500 pt wide, right of the slot grid, level with slot row 1. Composed: two lines in a 274 pt box under the clock, one row lower.
4. B. Computer: painted in one line on a ribbon about 870 px wide and 85 px high, right of the slots, level with slot row 1. Composed: two lines in a 406 by 71.5 px box under the clock.
5. Not this screen's: on the upright painting the HUD head is one compact row and the slots stand higher; the ribbon hangs from the HUD's rooms, so it moves when the HUD writer's screen moves. The painted crowd is about 14 small foes; the composed crowd is the fixture's stand-in (my PROPOSAL of the first report).

## Size and weight

6. B. Words: painted in a bold serif, white; the sentence is about 255 pt wide on the upright phone against 206 pt composed (1.2 times), about 1.5 times on the iPad, about 2 times on the computer. Composed: Noto Sans regular, 12 pt (computer 18 px), thin and pale.
7. B. The weapon's name: painted gold, bold, a little larger than the sentence. Composed: gold, regular, the sentence's size.
8. B. The weapon's icon: painted about 23 pt on the upright phone, about 60 px on the computer. Composed: two caption lines high, about half that.
9. B. The ribbon's height: painted about 36 pt for two lines on the upright phone. Composed: 55 pt, because the words stand inside the iron band of `ribbon.caption` (13 pt in on each side).

## Trim

10. B. The plate: painted flat and dark with a thin gold rim. Composed: the kit's `ribbon.caption`, a square box with a thick iron band and an inner gold line; it reads as a boxed sign, heavier outside and smaller inside.
11. B. Ends: pointed on the three wide paintings. Composed: square.
12. K. A small gold stud at each end of the plate (all four paintings). The kit's `plate.pointed` has none.
13. B. Sideways only: a crest (red seal with laurels) sits on the plate's top edge at the centre. The other three paintings have none. Composed: none. Question for the lead in section "Asked".
14. B. The composed ribbon's face lets the crowd show faintly through; the painted face is solid.

## How I would rebuild each B

- 1 to 4: one line on the three wide shapes (sentence, then the name in gold); two lines on the upright phone (sentence, name). The plate as wide as painted: the room's whole width on the upright phone; from the slot grid's edge to the coins on iPad and computer; under the clock on the sideways phone. The longest weapon name is tried at every text size; where one line does not hold it, two lines (then letter F, with the measure).
- 6, 7: the caption role at the reference's size from G2R-13, in the display serif, bold; the name one step larger. Needs: the role's size per shape, and a bold serif style for captions in `styles.json`.
- 8: the icon as high as the plate's inside (about 23 pt on phones).
- 9 to 11, 14: the library's caption ribbon drawn on `plate.pointed` (thin gold rim, pointed ends, solid face) with an inset of about 6 pt over and under the words in place of the 13 pt band. Needs: `w.caption` and my `notice()` on that piece, or a new part `ribbon.notice`.
- 12: studs from the kit (redraw list).
- 13: the kit's `panel.crest` at the plate's top edge, if the lead rules a crest on passing notices.

## Asked

- Crest on passing notices (found banner, lessons, land rules): the paintings disagree (some have it, most do not). PROPOSAL: none on a notice that lies over live play; the crest stays for headers. One rule for all three screens, please.

## Counts

B 12, K 1, R 0, F 0, C 0. One line (5) is another writer's.

## After G2R-13 Part 1 (written 10:24 PM MT; no render, not rebuilt)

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
