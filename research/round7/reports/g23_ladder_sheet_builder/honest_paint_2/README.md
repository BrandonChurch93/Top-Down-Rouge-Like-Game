# Honest paint 2: boards at the ruled size (0.47 L) and the way-out board

Builder: /root/g23_ladder_sheet_builder. Third order of the lead (`lead/g23/ORDER-3-builder.md`, after ruling LR333 in `lead/g23/RULING.md`) plus the lead's addition of 11:36 AM MT (after ruling LR458 in `lead/g23/RULING-D.md`).
Written Mon Nov 30, 2026, 11:51 AM MT (clock read with `TZ=America/Boise date`).
By code only. No picture generator. Nothing pushed. No repo tool edited (`mark_paint.py`, the ladder files and `honest_paint/` are imported, not changed). Written only in this folder and /tmp.

Labels: MEASURED = I ran it or looked. STATED = a file says so (file and line given). UNKNOWN = not known.

## Files

| File | What |
|---|---|
| `hp2.py` | shared code: outset, footprint, fronts on the footprint, the rider's place, the measure and its proof |
| `boardD.py` | Board D (reader pages, key, lead overlays) |
| `boards.py` | Boards A2, C2, B2 and Brandon's picture |
| `boardA2_hit_edge.png`, `..._overlay.png`, `boardA2_depths.csv` | Board A2, 1724 x 2154 px, 5 rows x 4 cells of 420 x 340 |
| `boardC2_bolt_four_ways.png`, `..._overlay.png`, `boardC2_depths.csv` | Board C2, 1348 x 770 px, 2 x 2 cells of 660 x 300 |
| `boardB2_frame_way{1,2,3}_..._1179x2556.jpg`, `boardB2_crop_way{1,2,3}_..._1179x1100.png` | Board B2, whole frames (JPEG 92) and 1:1 crops (PNG) |
| `brandon_honest_paint.jpg` | the picture for Brandon, 1318 x 1802 px |
| `boardD_reader/READER-TASK.txt`, `boardD_reader/pages/page_01..20.png` | what a reader gets: one cell per file, nothing on it but its number |
| `boardD_lead/key.csv`, `score.py`, `numbers.json`, `overlay_*.png` | the lead's side of Board D |
| `numbers.json`, `boards_run.log`, `boardD_run.log` | every number below, as the code printed it |

Rebuild, from the builder's folder, in this order (boards.py reads Board D's scene and reader page 06):
`python3 honest_paint_2/boardD.py > honest_paint_2/boardD_run.log` then `python3 honest_paint_2/boards.py > honest_paint_2/boards_run.log`.
MEASURED: a second run gave byte-identical reader pages, key.csv and A2, C2, B2 files (md5).

## Constants

- STATED: 96.4 px per L; hurt circle 0.32 L = 30.848 px; outset 0.47 L = 45.308 px (ORDER-3, "The size").
- STATED: card shapes from `game-plan/ENEMIES-behaviours.md` at origin/main beaeda0c, lines 82 (Hook cone), 202 to 204 (Ram lane), 239 to 241 (Bolt line), 276 to 278 (Lit Fuse disk).
- MEASURED: fixtures used: cone FX8-1, lane FX6-3, bolt FX8-5, disk FX6-7; default palette; stage 1; rims 6 px dark and 3 px pale; wash 0.30.

## Proof of the measure (MEASURED, run before any board)

| Check | Reads |
|---|---|
| ladder self-test | 5 of 5 |
| dummy box, pivot 30.848 px outside the card edge: depth against the card | -30.848 px on N and on W |
| same pivot: depth inside the paint | +14.152 px on N and on W (ideal 14.46) |
| corner reach on the diagonal (round corner) | 45.25 px (a square corner would read 63.64) |
| must-fail: pivot shifted 3 px | 17.152 (caught) |
| must-fail: the old 0.445 L outset | 12.152 (caught) |

Why 14.152 and not 14.46: the painted outline is cut on whole pixels, so it moves 45 px, not 45.308. The 0.308 px is the whole difference. I did not hide it.

Layered paint (used for B2 ways 2 and 3), proved against `mark_paint.paint` on a single mark: differing px 0 for cone, lane and disk. Must-fail (wash raised by 0.02): 13,824, 41,752 and 72,316 px differ.

Gap measure (Board D): a dummy pair set 37 px apart reads 37; a 2 px slip reads 39.

## Mark sizes (MEASURED)

| Mark | Card px | Painted px | Painted L | Card area L² | Painted area L² | Times |
|---|---|---|---|---|---|---|
| Hook cone | 73 x 68 | 163 x 158 | 1.691 x 1.639 | 0.276 | 2.036 | 7.38 |
| Ram lane | 310 x 74 | 400 x 164 | 4.149 x 1.701 | 2.469 | 6.877 | 2.79 |
| Bolt line | 504 x 22 | 594 x 112 | 6.162 x 1.162 | 1.182 | 6.886 | 5.83 |
| Lit Fuse disk | 262 x 262 | 352 x 352 | 3.651 across | 5.798 | 10.541 | 1.82 |

## Board A2: the hit edge, fronts on the footprint

Where the rider came to (MEASURED, the same in all 20 cells): placed on the farthest whole pixel at which the rule still hurts.

| Side | Pivot against the card edge | Circle reaches into the card | Against the old painted edge | Against the grown painted edge |
|---|---|---|---|---|
| N | -30.505 px | 0.343 px | -30.505 px (-0.32 L) | +14.495 px (+0.15 L) |
| W | -30.33 px | 0.518 px | -30.33 px (-0.31 L) | +14.67 px (+0.15 L) |

So he stands 30.505 and 30.33 px out, not 30.848; that is why the boards read 14.495 and 14.67 rather than the dummy's 14.152.

How the fronts were put on the footprint: `mark_paint.fixture` cannot take another shape. I drew the front layers with mark_paint's own `Shapes` class and passed them to `mark_paint.paint` as its motion and markings layers. No new recipe, no tool edited.
- Cone: one thin arc at 1.05 L from the apex, -26 to 26 degrees, the fixture's light weight. The far rim is at 1.22 L, so the crescent sits 0.17 L inside it. The 0.17 L is my choice, so that its dark surround clears the pale rim.
- Lane: the solid band runs from the attacker's end over the painted lane's full width, to the fixture's progress (0.5) of the painted length 4.14 L, with the fixture's own insets (0.10 and 0.12 L), kept 0.10 L off the round corners.
- Disk: concentric fill to 53.3% of the painted radius 1.82 L, which is 0.971 L, the same share as the fixture's fill of the card's radius.
- Bolt: C2 way 3.

What I saw at 1:1 (MEASURED by eye, all five rows):
- Old cells: his hooves and shadow on clean floor, a clear gap to the mark, in every cell.
- Grown cells: the rim under his hooves in every cell. On the W side the horse and cape hide the nearest stretch of rim.
- Cone: a round-cornered pick shape with the attacker's cross inside the narrow end and the crescent just inside the far rim. No card-size wedge is left inside. In row 5 (rider behind the attacker) the crescent is at the far end, away from him.
- Lane: a round-cornered slab, the solid band from the attacker's end to the tick, full height. No inner box left.
- Disk: a larger concentric fill with its ring. Reads right.
- Bolt, ugly part: the 420 px cell is narrower than the track. In the N cell the shooter's end is off the cell, so no cross shows and the lit beam enters from the cell's left edge. In the W cell only the rounded end of the lit beam shows at the right edge. The direction is read better on Board C2.

## Board C2: the Bolt track four ways

MEASURED, the same in all four cells: pivot -30.505 px against the card edge, +14.495 px inside the paint; band 112 px (1.162 L) wide; beam 22 px; painted area 6.886 L²; nothing clipped. The shooter's end is a cross in every cell.

The beam is the pale colour #FF9EB5 blended with `mark_paint.alpha_blend` after `paint()`, inside the rims, with no dark edge. This is the one step done outside `paint()`: its motion layer always adds a dark surround and has no strength setting. In way 2 the beam stops at the tick's dark surround.

What I saw at 1:1:
1. Band and tick: reads as a plain lane. Nothing says it is a shot along a line.
2. Beam at 50% the whole length: faint, readable, no sense of direction beyond the cross.
3. Beam lit from the cross to half way, full strength: the clearest direction of the four.
4. As 3 with a faint ghost on to the far end: the same, and it shows where the shot will go.
In all four his hooves are on the top rim.

## Board B2: the busy frame three ways

Same frame, bearings and distances as Board B (cones 215 and 315, lane 55, bolt 5, disk 120 degrees; LA1 mirrored floor; paint order disk, lane, bolt, cone 1, cone 2). The bolt's front is C2 way 3. The geometry is the same in all three ways, so one set of numbers (MEASURED):

| Mark | Painted area L² | Px | Rider's pivot inside the paint | Inside the card |
|---|---|---|---|---|
| Lit Fuse disk | 10.541 | 97,956 | +60.0 px | +14.3 px |
| Ram lane | 6.939 | 64,488 | -146.2 px | -192.0 px |
| Bolt line | 6.943 | 64,517 | +55.6 px | +10.5 px |
| Hook cone 1 | 2.034 | 18,900 | +36.1 px | -8.9 px |
| Hook cone 2 | 2.041 | 18,968 | +35.6 px | -9.4 px |

- Sum of the marks 28.498 L²; union 21.689 L² = 201,551 px; share of the frame 6.69% (frame 12.23 x 26.51 L).
- Px under two or more marks 35,990; under three or more 19,204; most marks on one px 4. Nothing clipped.
- Way 3 leaves out 11,222 px of dark rim.
- Rider's pivot in the frame (589.17, 1200.99).

Correction to my Board B report (second order): its "overlap px" (5,081 old, 58,748 grown) was the sum of the marks less the union, which counts a pixel under three marks twice. The true count of px under two or more marks is: card size 4,128 (three or more 953, most 3); 0.445 L 33,518 (three or more 17,930, most 4); 0.47 L 35,990. The sum less the union at 0.47 L is 63,278.

How ways 2 and 3 were built: one wash over the union of the footprints at one mark's strength (0.30), then the fronts, the dark outer lines and the pale inner lines, with mark_paint's own colours, widths and blend. Way 3 drops the dark outer line wherever it lies inside another mark's footprint.

What I saw at 1:1 (crops) and at half size (whole frames):
1. Wash stacks: later marks tint earlier rims and fills; the knot under the rider is a little darker than the rest.
2. One wash: the fill in the knot is even and lighter, but every dark rim now sits on top at full strength, so the knot has more hard dark lines than way 1. It looks busier, not calmer.
3. One wash, inner rims thin: the calmest. One dark outline round the whole union, thin pale lines inside. The cost: the two cones become faint pale outlines and it is hard to tell there are two; their crescents and crosses still show. The disk's solid fill and the bolt's lit beam stay clear.
- In all three the rider stands on the crossing and hides part of it. The lane's solid end sits at the foot of the ruin. The floor is the mirrored filler as before (doubled arch). No paint falls off the frame (clipped px 0). This code does not clip paint at walls, so the lane runs up to the ruin unclipped.

## Board D: the way-out board (reported 11:26 AM MT, ruled LR458)

Seed 2026113011. 16 scenes and 4 catch cells, one cell per page, a 44 px number strip and nothing else. Cell sizes: lanes up 600 x 640, lanes across 640 x 600, disks up 940 x 540, disks across 540 x 940.

| Gap between cards | Gap px | Unpainted strip px | Pivot's free channel px |
|---|---|---|---|
| touching (catch) | 90 | 0 | 28 |
| 1.25 L | 120 | 30 | 58 |
| 1.5 L | 145 | 55 | 83 |
| 1.7 L | 164 | 74 | 102 |
| 2.1 L | 202 | 112 | 140 |
| 3.0 L (catch) | 289 | 199 | 227 |

- Catch cells: 5 (lanes up, LA8, touching), 12 (disks across, LA1, touching), 10 (lanes across, LA1, wide), 16 (disks up, LA8, wide).
- Up cells (goal at the top): 2, 4, 5, 7, 13, 14, 15, 16, 17, 19. Across cells (goal at the right): 1, 3, 6, 8, 9, 10, 11, 12, 18, 20.
- Pivot off the axis at most 0.495 px; 96.0 to 96.8 px before the tightest point; nothing clipped.
- Tightest point: for lanes the corridor's mouth (the line of the cards' near ends); for disks the line of centres. Both lanes' attacker ends are at the far end.
- The touching catch is 90 px (0.934 L), the largest whole-pixel gap with 0 unpainted px, not 90.6.

The readers (MEASURED: I re-ran `score.py` on the five seats' answers in `/home/user/workspace/wayout_seats/seat_{a..e}/answers.txt`): catch 20 of 20. Yes answers: 1.25 L 0 of 20; 1.5 L 2 of 20 (14 no, 4 unsure); 1.7 L 6 of 20 (14 unsure); 2.1 L 20 of 20. Across cells only: 1.5 L 2 yes, 4 no, 4 unsure of 10; 1.7 L 6 yes, 4 unsure. Up cells only: 1.5 L 0 of 10 (10 no); 1.7 L 0 of 10 (10 unsure).

What I saw: the rider overlaps the near rims. In the lane-up cells he sits side-on across the corridor's mouth, since the rig faces one way; the lead knows and LR458 rests on the crossing cells. On the lead's overlays the green tint (14%) is barely visible on grass; the cyan edge line and the yellow cards read clearly.

## The picture for Brandon

`brandon_honest_paint.jpg`, 1318 x 1802 px, JPEG 93, 4:4:4. Three pairs from Board A2 at 1:1 (Hook cone N, Ram lane N, Bolt line N; cells 420 px wide), then, under a thin rule, the lead's added pair at 1:1 (cells 640 x 500).

Words on it, and no others: the title, the two captions, the one line, and the added pair's two labels, all as the lead gave them.

The added pair (MEASURED): two Ram lanes, the rider about to cross between them, LA1 floor. Left: gap 120 px (1.245 L), unpainted strip 30 px (0.311 L), pivot's free channel 58 px. Right: gap 202 px (2.095 L), strip 112 px (1.162 L), channel 140 px. Pivot 96.33 px before the mouth, 0.495 px off the axis, nothing clipped.

A caution on the left label. The right cell is reader page 06 pixel for pixel (MEASURED), and all five readers said yes to it. The left cell is NOT a picture the readers saw: their lanes-across cell at 1.25 L was cell 8, on the LA8 floor (key.csv). It is the same geometry on the LA1 floor the lead asked for. All five said no to cell 8, and 0 of 20 said yes at 1.25 L over all four cells of that gap, so "0 of 5" holds for the geometry; it was not measured on this exact floor.

What I saw at full size: the title, captions and line render whole, nothing clipped or overlapping. Left cells show him clear of the mark, right cells on its edge. Ugly parts: the bolt pair's right cell has no cross (the shooter is off the cell) and its lit beam enters from the left edge; the three top pairs are centred over a wider bottom pair, so the page has two widths; in the left way-out cell his lance tip touches the upper lane's rim and the strip is a thin sliver.

## Deviations from the order

1. The outline moves 45 whole px, not 45.308: the dummy reads 14.152, not 14.46.
2. The rider stands 30.505 px (N) and 30.33 px (W) outside the card, not 30.848, because of whole-pixel placement; the rule still hurts there (circle 0.343 and 0.518 px into the card).
3. The cone's crescent is 0.17 L inside the far rim (my choice). The lane band keeps the fixture's insets. "Locked" is still taken as stage 1.
4. The beam's pale blend is done outside `mark_paint.paint` (reason above).
5. Brandon's picture carries two labels beyond the first order's "No other words", by the lead's addition. The cone pair is A2's row 1 (rider at the far arc).
6. The touching catch is 90 px, not 90.6.

## UNKNOWN

- How the three B2 ways read to fresh readers. Only I have looked.
- Whether a gap between 1.7 and 2.1 L reads as a way out. No cell was built there.
- How any of this looks in the engine. These are flat pictures made by code.
- Other floors (MO14-2 and the rest) and other marks. Not built.
- Marks against walls. No wall clips the paint here.
