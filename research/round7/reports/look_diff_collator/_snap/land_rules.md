# land_rules: composed against the references

Layout writer for lessons, Mon Nov 30, 2026, written 9:43 PM MT. Not rebuilt; no render made for this.
Sheets (28 of 28 opened, each whole): `out/land_rules/look/land_rule_la<N>_<shape>.jpg`, N = 2 to 8.
References. Full size: upright Round 6 `UI86-3_m1..m7` (take 2), sideways Round 6 `UI86-4_m1..m7`, computer land 2 Round 6 `UI86-1_m1_c`. Small tiles cut from Round 5 contact sheets (arrangement only): computer lands 3 to 8 (`UI54-1_m2..m7`), iPad lands 2 to 8 (`UI54-2_m1..m7`).
Sizes are read by eye on the sheets, in pt (computer: px of 1920): error about 10% on full size references, about 20% on tiles. Nothing was measured with the ruler. Composed boxes are MEASURED: built again at Text size 100% without a render at 9:47 PM (`/tmp/boxes100.txt`); a composed size written with `about` is read by eye.
Letters: R ruling, F floor, C plan corrects content, K kit lacks the piece, B rebuild to the reference.

## Arrangement

1. B. Upright: the painted plate runs nearly the whole width (about 327 to 350 pt) directly under the slot rows, one width for all seven lands. Composed: as wide as the words (234 to 315 pt), centred.
2. B. Sideways: the painted plate stands right of the slots under the clock, level with slot row 1, about 378 pt wide on five of the seven. Composed: as wide as the words (234 to 401 pt), half a slot row lower.
3. B. iPad: the painted plate starts at the slot grid's right edge, level with slot row 1, about 380 to 500 pt wide. Composed: centred under the clock, 283 to 444 pt, a row lower.
4. B. Computer, land 2 (Round 6): the plate starts at the slot grid's right edge, level with slot row 1, about 980 by 97 px. Composed: 601 by 50 px, centred under the clock. The Round 5 tiles of lands 3 to 8 centre the ribbon under the clock (620 to 830 px wide); the newer painting is the one I would follow. See "Asked".
5. B. Lines. Painted in two lines where composed has one: upright lands 4 and 5; iPad lands 5, 6, 7, 8; computer lands 7 and 8. This follows the size (line 9): at the painted size the words need two lines.
6. B, open at the library. Land 6 on both phones breaks `Some foes burst when they fall. Wait / for the embers, then take the gems.` The upright painting has the same poor break; the sideways painting breaks after `embers,`; the iPad painting breaks at the sentence end, which is best. MEASURED: `python3 -m dk.measure "<text>" small 12 208` (sentence 2 is 230.86 pt, sentence 1 is 176.87 pt). The library answered at 9:13 PM: no forced break tonight.
7. My PROPOSAL, kept: land 8 upright breaks at the sentence end; the upright painting breaks evenly (`... and shoot / in straight lines. Look for the gaps.`). The sideways and iPad paintings break as composed. No letter fits; the lead rules.
8. Not this screen's: the upright HUD head is taller than painted, so the plate stands about 74 pt lower than painted (it hangs from the HUD's rooms).

## Size and weight

9. B. Type: painted about 13 to 14 pt on the phones (16 pt on the stamped panels of lands 4 to 6), about 15 pt on the iPad, about 21 px (land 2, Round 6) to 26 px on the computer. Composed: 12 pt, computer 18 px. Composed line widths are 0.78 to 0.9 of painted on the phones, 0.75 to 0.82 on the iPad, 0.6 to 0.83 on the computer.
10. B. Face: painted serif (regular in Round 6, bold in Round 5). Composed: Noto Sans regular, pale.
11. B. Height: painted about 30 pt for one line and 37 to 40 pt for two on the upright phone, 22 pt for one line sideways. Composed: 40.5 and 55 pt (the 13 pt band of `ribbon.caption`).

## Trim

12. B. Plate: Round 6 paints a plain dark plate with a thin gold rim and slightly cut corners; Round 5 paints pointed ends. Composed: square box with the thick iron band and an inner gold line.
13. K. Studs at the ends (Round 5 tiles; Round 6 has none).
14. B or R, asked. A crest on the top edge: on the Round 5 tiles of computer lands 3, 6, 8 and iPad land 7 only; laurel sprigs or a jewel inside the ends on iPad lands 4, 7 and computer land 7. No Round 6 painting has either. Composed: none. See "Asked".
15. C. Upright lands 4 to 6 and sideways lands 4, 5, 6, 8 carry the caption on a plain rectangle in a plain serif: a correction stamped on the painting (the words were changed), not a design. The plate of lands 2, 3 and 7 carries over; the larger type is counted in line 9. The Round 5 tiles of land 3 show older words (`A hit can leave a second pool...`); the text file's line stands.
16. B. The composed ribbon's face lets the crowd show faintly through; painted faces are solid.

## The ground marks (stand-ins drawn by code; the art is not painted: K for all seven, B where code can come nearer)

17. K. Land 2, roots: painted curled roots lying on the floor. Composed: a tan dashed ring.
18. K. Land 3, pools: painted bubbling yellow-green pools with a pink double ring. Composed: flat green discs with a dark red rim.
19. B. Land 4, ridge: painted a tan bracket with a line, clear on the sand. Composed: a faint dashed outline, weak on the sand (my finding of the 1:1 look).
20. MATCH in kind. Land 5, shards: three pink lanes from one foe.
21. B. Land 6, burst: painted a red ring about 75 pt (150 px on the computer) round a fallen beast, with smoke. Composed: a filled red disc about 46 pt (115 px).
22. B. Land 7, copy: painted a pale glowing outline of the foe with a pink arrow lane. Composed: a pink box with a red rim.
23. B. Land 8, files: painted white corner brackets round three foes. Composed: a dashed white box round a file and a pink shot lane.

## How I would rebuild each B

- 1 to 4: one plate width per shape for all seven lands, as painted: the room's whole width on the upright phone; from the slot grid's edge toward the coins, level with slot row 1, on sideways, iPad and computer. Needs from the HUD writer: the notices' room to start level with slot row 1 right of the slots on the three wide shapes (today my room starts under the clock's row).
- 5, 9, 10: the caption role at the reference's size from G2R-13 in the display serif; one line where it fits the plate, else two even lines broken at a sentence end.
- 6: the land 6 caption is 410.84 pt of words in one line at 12 pt (MEASURED, `dk.measure`), more than the painted 378 pt plate holds, and it grows with the type; so it stays two lines on both phones and needs the break at the sentence end on both. Needs: a sentence-end break on `text()` (asked 9:00 PM, declined for tonight), or leave to set the break in my module.
- 11, 12, 16: the caption ribbon on `plate.pointed` or a plain plate with cut corners, thin gold rim, solid face, inset about 6 pt over and under. Needs the library part (the same ask as found_banner and teach_captions), and the lead's word on which end: pointed (Round 5) or cut corners (Round 6).
- 19, 21, 22, 23: marks drawn nearer the painted ones by code: the ridge as a solid tan bracket with a dark edge; the burst as a ring 75 pt across over the fallen foe; the copy as the foe's outline in a pale glow with an arrow lane; the files as corner brackets round the file. They stay stand-ins until the art is painted.

## Asked

- Plate end and crest on passing notices: one rule for found banner, lessons and land rules (PROPOSAL: Round 6's quiet plate, pointed ends, no crest).
- Computer: plate at the slot grid's edge (Round 6, land 2) or centred under the clock (Round 5, lands 3 to 8).
- Line 7: the land 8 break.

## Counts

B 16 (line 14 counted as B), K 3, C 1, R 0, F 0. MATCH: 1. PROPOSAL without a letter: 1. One line (8) is another writer's.

## After G2R-13 Part 1 (written 10:24 PM MT; no render, not rebuilt)

Each B line with the part and size it will be built with. `OPEN n` is a line of `out/teach_captions/look/OPEN.md`. Our widths are MEASURED with `dk.measure` in Vollkorn Bold.

- 1. Point 1: one plate width for all seven lands on the upright phone, 348 to 353 pt as ruled by the run measurer (rows 177 to 180), under the slot rows. Part: the notice plate (OPEN 3), `plate.pointed` as STAND-IN.
- 2, 3, 4. One plate width per shape, starting at the slot grid's right edge level with slot row 1: OPEN 4. Needs the HUD writer's room.
- 5. Lines follow the table, not each painting (point 3). At `small` on the upright phone (14 pt, about 330 pt inside the plate): lands 3, 4, 5 take one line (295, 315, 309 pt); lands 2, 6, 7, 8 take two (428, 471, 473, 455 pt). iPad (18 pt): one line up to about 480 pt of plate for lands 3, 4, 5 (379, 405, 397 pt); two for lands 2, 6, 7, 8 (551 to 608 pt). Computer (26 px): one line for all seven if the plate is the painted 980 px of land 2 (the longest is 878 px). The painted two lines of upright lands 4 and 5 were the stamped panels at 17.4 pt (line 15, C).
- 6, 7. OPEN 7. At 14 pt land 6's sentences are 204 and 264 pt: each holds a line, so the sentence-end break is free on the upright phone.
- 9. Points 6, 7: `small` (14, 14, 18, 26); the role is OPEN 1. Painted 14.0 to 15.0 pt on the upright phone (rows 177, 178, 180), which corrects my eye's `13 to 14`.
- 10. Point 6: Vollkorn Bold, cream. The Round 6 tips are painted in regular weight; one voice rules (OPEN 1 names the choice).
- 11. Height from the words and 6 pt over and under: painted 28.6 pt for one line, 34.6 to 43.6 for two (rows 177 to 180). The value belongs to the plate, not to my module.
- 12, 16. The notice plate: OPEN 3. Solid face.
- 13. K stays (studs; point 44's list).
- 14. Struck. Point 3 (most sheets have no crest, and no Round 6 sheet has one) and point 20. None is built; line 14 leaves the B count.
- 15. C stays.
- 17 to 23. The seven ground marks are not in Part 1's tables. They stay code-drawn stand-ins, each said as `STAND-IN` in the layout (point 1, K), drawn nearer the painting as lines 19, 21, 22, 23 say; their sizes stay ENEMIES-behaviours.md's.

My PROPOSALS under point 2:
- `As wide as the words, centred`: falls.
- Stand-in mark colours and the stand-in crowd: stay stand-ins (K), not designs.
- Land 8's sentence-end break: OPEN 7.

Counts after Part 1: B 15, K 3, C 1, struck 1 (line 14). Open: OPEN 1, 3, 4, 7.
