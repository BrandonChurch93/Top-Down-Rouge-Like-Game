# honest_paint_5 — sixth order (ORDER-6-builder.md)

Written Mon Nov 30, 2026, 2:12 PM MST (clock read before stamping). By code only; no picture generator;
nothing pushed; no repo tool edited; earlier folders imported, not edited.
Labels: MEASURED = I ran it or looked; STATED = a file says so; UNKNOWN = not found out.

## Part A — reading 3 of the overlap paint (reported 2:01 PM MST)

Neutral folder: `/home/user/workspace/overlap_seats_3/` (handed to the lead; seats are answering;
`overlap3.py` refuses to run once any `answers.txt` exists — do not rerun it).

| file | what |
|---|---|
| `hp5.py` | `paint5` (wash stopped at `cap`, dark line thinned to `keep` px inside another mark), `paint_way` for ways 1c, 5, 5c, 3, `differ`, `prove_single` |
| `overlap3.py`, `overlap3_run.log` | builds both picture sets, the 24 seats, the lead's files; runs every proof first |
| `overlap3_lead/key.csv`, `marks.csv`, `pages.csv`, `seats.csv` | the right answers, the page and letter draws, which seat sees what |
| `overlap3_lead/numbers.json` | every number below |
| `overlap3_lead/score.py` | `python3 score.py [folder]`; `--self-test` |
| `overlap3_lead/overlay_S1..S4_way_1c.jpg` | each scene with its marks named |

MEASURED (all in `overlap3_lead/numbers.json`):
- Pixels differing in the window with the rider, S1 / S2 / S3 / S4: 1c against reading 2's way 1:
  10,428 / 0 / 0 / 41; 5 against 1c: 2,672 / 1,580 / 1,306 / 2,342; 5c against 5: 2,968 / 1,738 / 1,411 / 2,427.
- 0 px on all four scenes: cap 99 against reading 2's way 1; way 3 against reading 2's way 3;
  6 px kept against 1c. Eight reading 2 pages rebuilt equal the files in `overlap_seats_2/pictures/` (0 px);
  must-fail 2,555 px.
- Dummies: one mark of each of four kinds, ways 1c / 5 / 5c against way 1: 0 px. Dark line inside another
  mark 6 / 4 / 2 px, outside 6 / 6 / 6. Cap 2: three deep has the colour of two deep; cap 99 differs.
- Seeds 2026113061 (set 1), 2026113062 (set 2). Pages 500 x 472 (set 1) and 1000 x 944 (set 2);
  last pages 1464 x 430 and 1464 x 580.

Ugly, as reported: 1c is the old way 1 in S2 and S3 (0 px); set 2's last pages show about a third of the
floor set 1's show and cut marks at the panel edges; in S1 two letter disks hide the cone tips near the rider.
UNKNOWN: the pixel size my viewer shows a page at (it returns no size). By eye a 1 px-stripe twin of
1464 x 580 showed even stripes, and a 1464 x 1000 must-fail showed beats.

## Part B — Board C5, the Bolt's lit stretch (reported 2:10 PM MST)

| file | what |
|---|---|
| `boardC5.py`, `boardC5_run.log` | builds and measures; `nice python3 honest_paint_5/boardC5.py` from the builder folder, about 50 s |
| `boardC5_half_way.png` | 2020 x 2058; six lands (LA4, LA5, LA8, LA1, LA2, LA6) by three ways, tip at half way, 1:1 |
| `boardC5_half_way_half_size.png` | 1010 x 1029; the same, exact 2 x 2 average |
| `boardC5_quarters.png` | 1352 x 2058; LA4, LA5, LA8; W1 and W2; tip at one quarter and three quarters |
| `boardC5_table.csv`, `numbers.json` (key `boardC5`) | the table and the proofs |

### My two readings of the order (say if wrong)
- W1: the surround is the lit stretch grown by 2 px less itself, inside the rims, laid over the faint
  stretch and under the lit. So it runs along both sides, round the tip and also round the shooter's end,
  under the cross. The order names the sides and the tip only.
- W2: the core is 8 of the beam's 22 rows, with round ends that touch the beam's two ends on its middle line.

### What is measured
Middle third = the 8 middle rows of the beam. Lit zone = 40 columns up to the tip; faint zone = 40 columns
after it (W1: less the surround's 2 columns). Step = the L* jump the eye crosses at the tip on the middle
line: lit | faint for W0 and W2, lit | surround for W1. At half size the surround is counted where at
least half the source pixels are surround (share 0.56, so it is blended).

| land | faint | W0 step (half size) | W1 step (half size) | W2 step (half size) | lit whole width less wash beside, W0 / W1 / W2 |
|---|---|---|---|---|---|
| LA4 | 0.50 | 5.09 (5.05) | 70.14 (38.40) | 25.38 (25.47) | 12.72 / 12.80 / 20.10 |
| LA5 | 0.50 | 8.43 (8.45) | 70.14 (39.30) | 28.72 (28.87) | 14.64 / 14.74 / 22.02 |
| LA8 | 0.50 | 8.70 (8.67) | 70.14 (39.23) | 28.99 (29.09) | 13.53 / 13.49 / 20.91 |
| LA1 | 0.34 | 15.64 (15.57) | 70.14 (41.43) | 35.93 (35.99) | 21.70 / 21.55 / 29.08 |
| LA2 | 0.24 | 27.84 (27.90) | 70.14 (44.53) | 48.13 (48.32) | 39.88 / 39.64 / 47.26 |
| LA6 | 0.22 | 29.54 (29.40) | 70.14 (45.34) | 49.83 (49.82) | 35.38 / 35.37 / 42.76 |

All MEASURED. Lit middle third L* 75.49 (W0, W1), 95.78 (W2: 4 px of the zone lie outside the core's round
end; the core itself is 96.04). Surround L* 5.35. W1's second step, surround | faint: 65.07, 61.69, 61.40,
54.53, 42.24, 40.67 at 1:1; 33.38, 30.85, 30.53, 25.90, 16.59, 16.02 at half size.
Against the lead's line (STATED, RULING-BOARDS-4 / ORDER-6: step at least 12 L* on each of six lands):
W0 fails on LA4, LA5, LA8; W1 and W2 pass at both sizes.
Quarter cells (LA4, LA5, LA8): W1 70.14 at both; W2 26.34 to 27.84.
Washed floor inside the band beside the beam, W2 cells, brightest px: LA4 79.49, LA5 78.68, LA8 76.52,
LA1 80.18, LA2 74.19, LA6 65.84; 0 px of 19,360 as bright as the core on any land. (The bare floor crop
does hold brighter px outside the band: LA5 max 99.21, 99th percentile 87.25; LA8 max 98.03, 82.47.)

### Proofs (MEASURED)
- W0 cells equal Board C4's cell at BD6's strengths: 0 px differing on all six lands.
- Flat floor dummy: zone spreads 0; pixels read by hand agree with the measure to 0.01 (W2 0.26, the four
  round-end px); W1 has 2 dark px after the tip on the middle line and 2 above the beam; the core's L* is
  that of #FFF0F4.
- Must-fail: the painter's masks slid 8 px; the lit zone's spread rises from 0 / 0 / 2.29 to 7.02 / 16.75 / 15.31 and
  the step falls to 13.99 / 11.01 / 30.15.
- The crops I looked at equal the final boards: 0 px differing after the last rerun (which only added
  three floor columns to the table).

### What I saw (1:1 crops of every cell, the half size board whole, the quarters board in three crops)
- W0: the tip is soft on LA4, LA5 and LA8 at both sizes; the lit stretch seems to carry on. Clear on LA1,
  LA2, LA6.
- W1: the tip is found at once on all six lands at both sizes and at both quarters. The band does not look
  crowded. The lit stretch does read as a second mark: an outlined pill inside the band that repeats the
  band's own dark rim. Strongest at one quarter, where it is a short pill holding the cross. At half size
  the ring is a thin grey line, weaker but still there.
- W2: the tip is found at once on all six lands at both sizes and at both quarters. The core does not read
  as white floor on LA5 or LA8: it is a straight even line inside the pink wash, with nothing as bright
  near it. Ugly: the tip is carried by the core's end alone (the pink flanks keep W0's weak step against
  the faint stretch), the beam reads thinner, and the cross's white fill runs into the core.
- The faint stretch is hard to see on LA2 and LA6 at half size in every way (BD6's strengths; not asked).

## Order 7, part A: Brandon's picture "When attacks overlap" (added Nov 30, 2026, 4:57 PM MST)

| File | What |
|---|---|
| brandon_overlap.py | builds the page; imports hp5 and the earlier folders, edits none |
| brandon_overlap_run.log | the run's output |
| brandon_overlap_paint.jpg (1318 x 2120, JPEG quality 93, 4:4:4) | the picture |
| numbers.json, key brandon_overlap | votes, printed numbers, paintings, page layout |

Run from the builder folder: `nice python3 honest_paint_5/brandon_overlap.py > honest_paint_5/brandon_overlap_run.log`
(about 10 s). It also writes a lossless twin to /tmp for looking.

Page (MEASURED): head y 0-120; rows 121-669, 686-1238, 1255-1826; rules at 670, 1239, 1827; foot 1843-2119.
23 text lines, none under a picture, none on each other, least spare 153 px. Paintings: half-size pictures
500 x 450 at x 84 and 734 (y 153-602 and 1310-1759); row 2 windows 640 x 500 at x 14 and 664 (y 718-1217).

### Proofs (MEASURED)
- The six paintings are 0 px from the pictures reading 3's readers saw; must-fail against the other way 5,239 to
  19,479 px.
- 17 printed numbers agree with my own recount of the answers (reading 1: 9 of 9; reading 2: 19 and 23 of 24;
  reading 3: 35 and 40 of 48, in-between paints 4 and 6; stress test 14 / 6 and 3 / 17 of 24).
- `small_swing_outline`: the cone's dark ring clear of the rider is 2,806 px, all inside other marks. Left painting
  2,806 dark; right painting 72 dark, all where the blast's clock line with its dark surround crosses the ring,
  0 off those crossings. The pale line holds 1,359 of 1,359 px in both. Must-fail on a disk ring: 5,644 dark px.
- Reading 3's way 1 is `hp5.paint_way '1c'` (cap 2, no thinning, soonest drawn last), the ruling
  (STATED, RULING-BOARDS-5.md line 8).
- Readings 2 and 3 ask the same four questions; the vote question differs only by "on a phone" in reading 2.

### Text revisions (the lead's orders, text only)
1. 2:52 PM: row 1's caption now ends "In the right-hand picture it has no dark outline left, only a thin pale
   line."; new foot lines with breaks the lead set.
2. 4:04 PM: reading 3's line says "four paints. Whole outlines as chosen called easiest 35 of 48;"; the "Reading 1
   went the other way" line became two lines naming what differed. The page grew one line, 2096 to 2120 px; type
   not shrunk. Six paintings 0 px changed against the earlier file (decoded JPEG and lossless twin); must-fail,
   the foot: 75,518 and 30,415 px; above the foot 0 px.
   Checked for the new words (STATED): reading 1 "three ways" and a grey disk without a letter
   (overlap_seats/seat_1/TASK.txt lines 19 and 11); readings 2 and 3 "four ways" and "disk with a letter"
   (their seat TASK.txt lines 20 and 12).

### Flags
- The Reading 1 continuation line hangs at the indent made for "Reading N: " labels, though that line has no label.
- `overlap3_lead/score.py` reads no votes from the "last_picture_N EASIEST:" lines of reading 3's answers; the
  lead's `overlap3_score/score_lead.py` handles them. My recount used my own reader in brandon_overlap.py.
- The readers are AI readers; the page says so.

The third picture for Brandon was built under Order 8: see honest_paint_6/README.md.
