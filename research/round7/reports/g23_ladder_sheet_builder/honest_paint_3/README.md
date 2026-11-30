# honest_paint_3: fourth order (ORDER-4-builder.md, RULING-BOARDS-2.md)

Built by code, 96.4 px per L, 1:1. No picture generator. Nothing pushed. No repo tool edited; `honest_paint/` and
`honest_paint_2/` are imported, not changed. Written only here and (part 3) in `/home/user/workspace/overlap_seats/`.
Labels: MEASURED = I ran it or looked; STATED = a file says so; UNKNOWN = not known.

Rebuild (from the builder folder): `python3 honest_paint_3/boards3.py > honest_paint_3/boards3_run.log` (parts 1 and 2).
`overlap.py` (part 3) rewrites the seats' pictures: do NOT run it while seats read.

## Part 2. Board C3: the Bolt track's faint stretch (way 4)

Files: `boardC3_LA1_seen.png`, `boardC3_LA8_palest.png`, `boardC3_LA2_darkest.png` (1348 x 770, four 660 x 300 cells each),
`boardC3_track.csv`, `numbers.json`, `boards3_run.log`.

Floors, MEASURED: mean CIE L* of the 660 x 300 floor crop each cell is cut from (Board C2's place on every land):
LA1 55.68, LA2 35.05, LA3 37.35, LA4 68.17, LA5 66.98, LA6 37.09, LA7 43.43, LA8 68.23.
Palest LA8 (by 0.06 over LA4), darkest LA2. Whole-floor means give the same two (LA8 64.61, LA2 29.92).

The measure: track = the faint stretch's pixels; beside = wash within 6 px of the faint stretch (not lit, not rim);
pixels under the cross or the rider left out. dL* = mean L* track less mean L* beside; CIEDE2000 between the two mean colours.
Proof, MEASURED: on a flat grey floor the measure reads +9.73 with both spreads 0.00, and two single pixels read by hand
(track 188,120,137; wash 152,100,113) give +9.73; must-fail: the track's mask slid 8 px reads +1.47 with spread 4.69.
L* of white 100, black 0; CIEDE2000 of L* 50 to 51 grey 0.9992.
LA1 at 0.35, half way equals Board C2's cell 4 pixel for pixel (MEASURED).

| floor | strength | progress | track L* | beside L* | dL* | CIEDE2000 | lit less faint dL* (extra) |
|---|---|---|---|---|---|---|---|
| LA1 | 0.35 | 0   | 61.23 | 53.06 | +8.17  | 11.88 | |
| LA1 | 0.35 | 0.5 | 60.75 | 52.26 | +8.49  | 12.25 | 14.74 |
| LA1 | 0.50 | 0   | 64.55 | 53.06 | +11.49 | 16.70 | |
| LA1 | 0.50 | 0.5 | 64.18 | 52.26 | +11.91 | 17.35 | 11.31 |
| LA8 palest | 0.35 | 0   | 65.93 | 61.06 | +4.87 | 5.72 | |
| LA8 palest | 0.35 | 0.5 | 65.29 | 60.09 | +5.20 | 5.98 | 10.19 |
| LA8 palest | 0.50 | 0   | 68.14 | 61.06 | +7.08 | 8.04 | |
| LA8 palest | 0.50 | 0.5 | 67.65 | 60.09 | +7.56 | 8.41 | 7.83 |
| LA2 darkest | 0.35 | 0   | 52.14 | 37.55 | +14.59 | 13.97 | |
| LA2 darkest | 0.35 | 0.5 | 53.06 | 39.45 | +13.61 | 13.38 | 22.43 |
| LA2 darkest | 0.50 | 0   | 57.69 | 37.55 | +20.14 | 20.09 | |
| LA2 darkest | 0.50 | 0.5 | 58.38 | 39.45 | +18.94 | 19.20 | 17.10 |

Track 10,795 px at progress 0 (5,302 at 0.5); beside 6,288 px (3,152). Lit stretch L* 75.49 on every floor. Paint clipped 0.
Rider: 30.505 px outside the card's edge, +14.495 px in the paint, in all twelve.

What I saw at 1:1 (MEASURED by eye, one viewer who knew where to look; fresh readers UNKNOWN):
- LA8, 0.35, first frame: seen, but the weakest of the twelve. A soft paler bar from the cross toward the right end.
  The floor's own pale tile seams cross the band on a slant and are about as strong as the track's edges.
- LA8, 0.35, half way: the faint rest seen as the lit bar's continuation; the lit bar points at it.
- LA8, 0.50, first frame: seen plainly. LA8, 0.50, half way: seen; lit still plainly brighter, by less (7.83 against 10.19).
- LA1, all four: seen at once; nothing on the floor competes.
- LA2, 0.35, first frame: plain. LA2, 0.50, first frame: very plain, almost a bar in its own right.
  Ugly: a pale lozenge of the floor's stone shows through the middle of the track on LA2.
- One strength is not one visibility: 0.35 gives +4.87 on LA8 and +14.59 on LA2; 0.50 on LA8 (+7.08) is still below 0.35 on LA1 (+8.17).
UNKNOWN: whether a fresh reader takes the faint track at the first frame (nothing lit beside it) for a lit beam; not tested.

Deviations: "beside" also takes the wash within 6 px round the track's round ends, not only along its two sides.
The last column was not asked for.

## Part 1. Brandon's picture, mended: `brandon_honest_paint.jpg` (1318 x 1802, JPEG 93, 4:4:4, 900 KB)

- Bolt pair in 640 x 340 cells on LA8 (Board A2's bolt floor, same place). Left: the fixture at the card's size. Right:
  footprint + C2 way 4 (faint stretch 0.35, tip half way). Shooter's cross at x 79, y 154 in both; paint clipped 0 in both (MEASURED).
  Rider 30.505 px outside the card's edge in both; +14.495 px in the paint on the right.
  The left cell's middle 420 columns equal Board A2's old bolt cell pixel for pixel (MEASURED). The right cell's middle 420
  differ from A2's grown cell in 4,432 px, all in the track's 22 rows right of the tip: way 4's faint stretch (MEASURED).
- Cone and lane pairs: cut pixel for pixel from `honest_paint_2/boardA2_hit_edge.png`.
- Layout: cone and lane pairs centred; the bolt and way-out pairs full width. I chose centred because all four pairs then
  share one centre gutter (x 654 to 664); left-aligned leaves a 440 px hole on the right and two gutters.
- Added pair: LA1 both sides, lane, across; left gap 120 px (1.245 L), strip 30 px; right gap 202 px (2.095 L), strip 112 px.
  Words as ordered, word for word. Title, two captions and the "Same attack" line: words unchanged (the line moved to the
  page's left edge, x 14, to sit under the wide cells).

What I saw at full size, ugly first:
1. Two widths on one page: the cone and lane pairs stand 220 px in from each side on dark margin, and there are two left
   edges for text (title and top captions at x 234; the "Same attack" line and lower captions at x 14).
2. Left bolt cell: the cross sits on the thin mark's round left end and is nearly as tall as the mark (22 px); the end is
   hard to make out under it. A small tick in the middle of the old mark reads as a blemish.
3. Right bolt cell: the band is whole but close to the cell's sides (24 px to spare each side).
4. LA8's own gold arc runs along the bottom of both bolt cells.
5. Left way-out cell: the lance tip touches the upper lane's rim.
6. The top captions stand over the narrow columns only; the wide cells have none of their own.
Otherwise: cross and whole band show in both bolt cells; lit bar solid to half way, faint rest seen on LA8; all words whole,
no wrapping or clipping; no JPEG blocking seen round text or rims.

Caution, as before: the left way-out picture (lane, across, 1.25 L, LA1) is not a page readers read. STATED
`honest_paint_2/boardD_lead/key.csv`: at 1.25 L across, readers read the lane on LA8 (cell 8) and the disk on LA1 (cell 3).
The new words speak of the width, which holds (STATED RULING-BOARDS-2.md BD2: yes 0 of 20 at 1.25 L, 20 of 20 at 2.1 L).

## Part 3. Overlap reading packet (built 12:20 PM MT; seats reading since the lead's note stamped 12:45 PM MT, which reached me when my clock read 12:26 PM MST)

Neutral folder `/home/user/workspace/overlap_seats/`: `pictures/picture_01..12.png` (1000 x 944), `last_picture_1..3.png`
(1552 x 640), `seat_1..9/TASK.txt`. Lead's side: `overlap_lead/` key.csv, pages.csv, seats.csv, numbers.json, score.py,
overlay_S1..S4_way3.png. Run log `overlap_run.log`. Seed 2026113012.
MEASURED (key.csv, numbers.json): S1 LA1 5 marks, inside 0.891 L, way out down 0.921 L; S2 LA8 4 marks, outside 0.500 L,
down 0.506 L to paint; S3 LA6 3 marks, inside 0.671 L, down-left 0.830 L; S4 LA2 3 marks, inside 0.745 L, down 0.775 L
(down-right 0.858 L also right). Clipped 0. Each picture read by three seats. S1 = Board B2's marks (union, overlap and
per-mark pixel counts equal).
Way 3 dark rim px left out: S1 11,222; S2 5,717; S3 4,382; S4 8,218 (numbers.json; my 12:21 message may have carried
6,331 and 4,435 for S2 and S3 from an earlier arrangement: the file is right).
Not in the log: the "9,387 px differ from Board B2's way-1 crop" figure was a one-off check, not re-run.
Score: `python3 honest_paint_3/overlap_lead/score.py` (reads the seats' answers.txt; writes nothing in the neutral folder).
