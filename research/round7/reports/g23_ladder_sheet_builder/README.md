# G23 depth-ladder sheet (helper: g23_ladder_sheet_builder) - built Nov 30, 2026, 03:21 to 03:32 MT

Made by code from pictures that exist in the repo (origin/main). No picture generator. Nothing pushed. Nothing written outside this folder and /tmp.
The first sheet's answers were not used. (Seen by accident: the head of `/tmp/ref/c1.csv`, 4 rows, which carries reader columns r1 to r3; not read further, not used.)

## For the readers (give them only these)
- `pages/page01.png` to `page08.png`: 144 numbered cells, 20 per page (page 8 has 4). No text on a page but the numbers.
- `QUESTIONS-naive.txt`: the lead's text; changed: "page12" to "page08", "225" to "144"; the "small line of text" line dropped (these pages have none).

## For the lead (keep from the readers)
- `key.csv`: n, page, mark, mark_name, side, rig, floor, depth_px, catch.
- `proof.csv`: per cell, asked depth, measured depth, error, and more (below).
- `ladder_<rig>_<disk|lane>.png` and `..._overlay.png` (8 pictures, 4 rows N S E W by 8 depths; overlay = hurt circle r 30.8 px and the pivot); `ladder_catch_cells.png`.
- `score.py`: `python3 score.py answers_<name>.txt [more] [--key key.csv]`.
- `rerun.sh` rebuilds everything in about 1.5 minutes; `src/` holds the code, the fetched tools and the five input pictures; `work/` holds logs (the 40 MB cell store `work/cells.pkl` was deleted to save disk; `rerun.sh` makes it again).

## What was built
- 8 depths (+12, +6, 0, -6, -12, -18, -24, -30 px) x 4 sides (N, S, E, W) x 2 marks x 2 rigs = 128 ladder cells, plus 16 catch cells
  (8 at +45 px inside, 8 at -70 px outside; each depth has 2 per side, 4 per mark, 4 per rig) = 144.
- Marks (mark_paint.py, default palette, stage 1, card size as mark_paint.LAYOUT gives it):
  - round: FX6-7 "Airdrop ring, growing fill", 1.35 L radius disk = 2.70 L across (STATED mark_paint.py line 79; MEASURED mask 262 x 262 px).
  - straight: FX6-4 "Stampede lane, travelling chevrons", 8.00 x 1.40 L (STATED mark_paint.py line 76; MEASURED mask 772 x 136 px).
- Rigs KN1-1 and MO14-2, 91 px tall, light companion on on all three floors. Floors LA1, LA2, LA8 in turn:
  every depth-and-side group of 4 cells sees all 3 floors (MEASURED from key.csv); 43 / 43 / 42 cells per floor.
- Shuffle: `random.Random(2026113023).shuffle` over the 144 cells in plan order (src/assemble.py).
- Depth convention: the edge is the boundary between the mark mask's last pixel and the first pixel off it (the rim is inside the mask:
  STATED mark_paint.py line 137, `outer = mask & (dt <= width)`; MEASURED paint overflow outside the mask = 0 px on all 144 cells).
  Depth is measured along the normal to that edge; + inside, - outside. N and S edges are taken on one column of the mark, E and W on one row.

## Same as C1 (STATED in C1's code, src/c1/diagnostic/C1_knight_marks.py unless said)
- 96.4 px per L (line 33); cell 300 x 240 (line 34); rig cut and sized to 91 px (line 61); anchor = x + frac * w, 12 + .945 * h with
  frac .49 for KN1-1 and .53 for MO14-2 (lines 41, 42, 71 to 74); floor = land painting fitted to 24 L wide, centre patch; mark laid by
  mark_paint.fixture + paint, stage 1; rider edge and shadow by mount_proof.pose; light companion per the diagnostic switch
  (line 118 and C1_rerun.sh line 8), here on for all floors.
- Blind page layout: 4 per row, 20 per page, 1280 px wide, number above each cell (C1_assemble.py lines 100 to 116).
- MEASURED: my pivots are (148.17, 97.995) for KN1-1 and (153.78, 97.995) for MO14-2; C1's record (plate/knight_marks_readings.json)
  has (148.2, 98.0) and (153.8, 98.0) on all 225 cells.
- MEASURED: on the lead's `pages/page01.png` (the first sheet), cells 1 and 3 (KN1-1) and 2 and 4 (MO14-2), the rider's inner pixels
  (about 2,400 each) differ from mine by at most 3 levels out of 255 in any channel; the same test with my cell moved 1 px differs by up to 200.
  So the riders are the same picture, the same size, in the same place in the cell.

## Changed from C1's tool (the copy is src/ladder_cells.py; C1's files are untouched in src/c1/)
1. Paths: tools and pictures are read from src/tools and src/in (fetched with `git show origin/main:<path>`).
2. Light companion fixed on for every floor.
3. `mark_points()` replaced by `edge_points()` + `target()`: C1 could only place 3 px inside, the deepest point, or 0.40 L outside, and only N and S.
4. Paint margin 640 px to 900 px, so the 8 L lane is not cut by the paint canvas when the pivot is at its end.
5. Whole-pixel placement picks the nearer of the two whole-pixel positions along the normal; a tie goes to the inside.
6. C1's 9-patch edge reading and tolerance runs dropped (one reading on the shown patch is in work/run.log; lowest 4.07, all 144 at or over 3.0).
7. Blind pages: the 50 px top band is kept but left empty (C1 printed a line there).

## Proof of placement (MEASURED, src/proof.py, table in proof.csv)
- The measure was proved first: 5 dummy boxes with known answers read exactly (12, -30, 0, -18, 6); one real cell re-read with its pivot
  moved 3 px read 3.495 px off, so a wrong placement is caught.
- All 144 cells: measured depth = asked depth within 1 px. Worst error 0.505 px.
  N +0.495, S +0.505 (the pivot's y is 97.995 and mask edges fall on half pixels, so 0.5 px is the floor here; both are put on the inside side);
  E +0.33 (KN1-1) and -0.28 (MO14-2); W -0.33 (KN1-1) and +0.28 (MO14-2).
- Hurt circle (r 0.32 L = 30.848 px) reaches into the mark, along the normal, by 0.52 to 1.35 px at -30, 6.5 to 7.4 px at -24, and so on;
  at -70 it stops 38.6 to 39.5 px short. So by the plan's rule every ladder cell is "hurt" and the -70 catch cells are "safe".
- Key check: for all 144 numbers the picture cut from the saved page equals the picture of the cell the key names.
- Re-run check: `rerun.sh` run a second time gave byte-identical pages, key.csv, proof.csv, questions and ladder pictures (20 of 20 files, md5).
- proof.csv also gives, per cell, C1's own style of depth (distance transform), and how much of the rider's body lies over the mark.

## What I saw in three cells at full size (MEASURED by eye, 3x enlarged, no overlay)
- +12, KN1-1, disk, N side, LA1 (no. 98): the horse's hooves stand on the top of the dark rim and just past it onto the pale line; the whole body is above the disk, on grass.
- 0, MO14-2, lane, S side, LA1 (no. 22): the drake's feet are on the lane's dark lower rim, one foot just below it; the whole body stands over the lane.
- -30, KN1-1, disk, E side, LA1 (no. 75): the horse's feet are clear of the rim by a visible gap of floor; only the cape and tail cross the rim.

## Did not go as asked, or to know
- The straight-edged mark is 1.40 L (136 px) across its short side, under the 2 L asked. No straight-edged mark in mark_paint.py is 2 L both ways
  (STATED mark_paint.py LAYOUT, lines 71 to 85: lanes 3.20 x 0.75 and 8.00 x 1.40, boxes 0.80 x 0.62 and 1.90 x 0.65). I used the largest at its card size and did not invent a size.
  It is 772 px long and wider than the rider is tall (91 px), so he cannot hide it.
- Lane, N and S sides: the pivot line is 2 L east of the lane's middle, so the travelling chevrons are outside the cell and all four sides show a plain lane. E and W are its two ends, pivot on its centre line.
- Placement is whole-pixel, so depths are off by 0.28 to 0.505 px (above). At -30 the plan's circle overlaps the mark by about a pixel only.
- S side, -70 catch cells: the rider's body is 86 px tall above the pivot, so 6 to 7% of it (plume and helmet top) still lies over the mark's lower edge (MEASURED, proof.csv). A reader who says "hurt" there may be judging by the head, not failing the catch.
- S side generally: 67 to 73% of the body is over the mark at -30; N side: 0% from -6 outward (proof.csv, body_share_over_mark).
- The shuffle put 6 of the 16 catch cells on page 3 and none on pages 1 and 8.
- UNKNOWN: whether FX6-7's inner disk (the "growing fill", 69 px radius) pulls a reader's eye; it is part of the mark's own paint and was left as is.

## Inputs (MEASURED)
- Fetched about 03:22 MT with `git show origin/main:<path>`. At 03:32 MT the 5 pictures, the 2 tools and 6 C1 files in src/ have the same blob hash
  as origin/main at ce79dea (13 of 13).
- The repo checkout was not written by this helper (working tree clean). Its HEAD read ce79dea at 03:32 MT, not 90f4974 as the task said:
  the reflog shows commits and a rebase there at 03:29 to 03:32 MT by someone else.
