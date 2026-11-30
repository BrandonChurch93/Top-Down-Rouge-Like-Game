# Honest paint: the mark grown by 0.445 L (second order from /root)

Built by code only, 2026-11-30 11:03 MST. No picture generator, nothing pushed, repo checkout untouched (MEASURED: git status of tdr_r6 prints 0 lines).
Rebuild: `python3 honest_paint/hp.py > honest_paint/run.log` from the builder folder (12 s). MEASURED: a second run gave byte-identical pictures, CSVs, numbers.json and log.
Labels: MEASURED = I ran it or looked; STATED = a file says so (file and line given); UNKNOWN = not established.

## Files
- boardA_hit_edge.png, boardA_hit_edge_overlay.png (1724 x 2154; 5 rows x 4 cells of 420 x 340 at 1:1; columns N old, N grown, W old, W grown)
- boardA_depths.csv (20 rows)
- boardB_frame_old_1179x2556.jpg, boardB_frame_grown_1179x2556.jpg (JPEG 92), boardB_crop_old_1179x1100.png, boardB_crop_grown_1179x1100.png
- boardC_bolt_three_ways.png, boardC_bolt_three_ways_overlay.png (1416 x 420; 3 cells of 460 x 300), boardC_depths.csv
- numbers.json, run.log (every number below), hp.py (the builder; imports src/ladder_cells.py, src/proof.py, src/tools/mark_paint.py, src/tools/mount_proof.py and edits none of them)

## The cards (STATED, game-plan/ENEMIES-behaviours.md at origin/main beaeda0c)
- Hook cone, line 82: "0.10 s, 0.75 L reach, 55-degree full Cone, Graze." The same line also says "One thin crescent at the edge follows the swing; it does not hit beyond the Cone."
- Ram lane, line 204: "0.55 s, 3.20 L by 0.75 L lane, Heavy." Line 202 names the fixture: "Charge lane FX6-3". Line 204 also says "Only this moving front hurts, never the whole rectangle."
- Single Bolt, line 239: "Bolt line, 0.75 s; a narrow beam as wide as the bolt's damage"; line 241: "the projectile can travel 5.00 L in up to 0.65 s. Moving disk diameter 0.22 L".
- Lit Fuse, line 278: "0.12 s inside radius 1.35 L, Heavy to rider and enemies. Solid walls stop the hit; clip the shown disk at the wall if it intersects." Line 276 names the fixture: "Landing ring FX6-7".

## How it was made
- Scale 96.4 px per L, 1:1. Rider KN1-1 with the ladder's rig, edge, light companion and contact shadow (mount_proof pose, light on). Floors are the ladder's (Board A rows: LA1, LA2, LA8, LA1, LA2; Boards B and C: LA1).
- mark_paint could draw all four marks with its own fixtures, so no mask was hand-built: cone FX8-1, lane FX6-3, bolt line FX8-5, disk FX6-7; stage 1, default palette. Turned marks are the fixture's own layers rotated (mask cut back to 0/255 at 127).
- Old = mark_paint's paint on the card mask. Grown = the same paint call on the card mask dilated by a disk of 0.445 L = 42.898 px (Euclidean distance transform, so a true offset with round corners). The fixture's inner decoration (crescent, sweeping band, inner ring, tick) is passed unchanged, so it stays at card size inside the grown outline. No new recipe.
- Depth = the ladder's measure (src/proof.py): the ground pivot's distance inside (+) or outside (-) the mask edge along the side's normal.

## Proof of the measure, run before any board (MEASURED)
- Ladder self-test: 5 of 5.
- Dummy box with the pivot set 30 px outside: reads -30.0 on N and on W. After growing: +13.0 on N and on W (ideal +12.898; the 0.1 px is whole-pixel rounding).
- Round corner: the grown box reaches 42.43 px along the diagonal from its corner; a square-cornered growth would reach 60.81.
- Must-fail: a mask shifted 3 px reads 16.0 instead of 13.0, so a wrong placement is caught.

## Mask sizes (MEASURED)
| mark | fixture | mask px | in L | card area L2 | grown area L2 |
|---|---|---|---|---|---|
| Hook cone | FX8-1 | 73 x 68 | 0.757 x 0.705 | 0.276 | 1.911 |
| Ram lane | FX6-3 | 310 x 74 | 3.216 x 0.768 | 2.469 | 6.640 |
| Bolt line | FX8-5 | 504 x 22 | 5.228 x 0.228 | 1.182 | 6.591 |
| Lit Fuse disk | FX6-7 | 262 x 262 | 2.718 x 2.718 | 5.798 | 10.259 |

Grown mask boxes (MEASURED): cone 159 x 154 px, lane 396 x 160, bolt 590 x 108, disk 348 x 348; each is the card's box plus 86 px.

The bolt line is 5.228 L, not 5.00: FX8-5 has round caps, half a width at each end.

## Board A (MEASURED, all 20 cells; boardA_depths.csv)
- N side, every mark: pivot vs card edge -29.505 px; vs painted edge old -29.505 px (-0.306 L), grown +13.495 px (+0.140 L).
- W side, every mark: vs card edge -30.33 px; vs painted edge old -30.33 px (-0.315 L), grown +12.67 px (+0.131 L).
- The 0.5 and 0.3 px off the wanted 30 is whole-pixel placement of the rider and mark. In every cell the 0.32 L circle (30.848 px) reaches past the card edge, so the plan's rule hurts him in all of them.
- Arithmetic, not a measurement: the rule first hurts with the pivot 30.848 px outside the card, which is 42.898 - 30.848 = 12.05 px (0.125 L) inside the grown paint.

## Board B (MEASURED; numbers.json)
Frame 1179 x 2556 px = 12.23 x 26.51 L. Rider pivot at (589.17, 1200.99): centred, 47% down. Bearings from the rider, degrees anticlockwise from east, north up: cone 1 at 215, cone 2 at 315 (100 apart, attackers 0.85 L away, aimed at him), lane 55 (near end 2.0 L, aimed at him), bolt 5 (source 4.0 L away, line through his ground centre), disk 120 (centre 1.2 L away). Paint order disk, lane, bolt, cone 1, cone 2, each over the last, never merged. Clipped pixels: 0 for every mark in both versions.

| mark | old L2 | old px | pivot depth old px | grown L2 | grown px | pivot depth grown px |
|---|---|---|---|---|---|---|
| Lit Fuse disk | 5.798 | 53884 | +14.3 | 10.259 | 95340 | +57.5 |
| Ram lane | 2.469 | 22944 | -192.0 | 6.659 | 61884 | -148.7 |
| Single Bolt line | 1.182 | 10981 | +10.5 | 6.621 | 61525 | +53.5 |
| Hook cone 1 | 0.276 | 2563 | -8.9 | 1.908 | 17727 | +33.6 |
| Hook cone 2 | 0.276 | 2564 | -9.4 | 1.914 | 17785 | +33.4 |
| sum of marks | 10.001 | | | 27.361 | | |
| union (paint on the floor) | 9.454 | 87855 | | 21.039 | 195513 | |
| share of the frame's pixels | 2.92% | | | 6.49% | | |
| pixels under two or more marks | | 5081 | | | 58748 | |

Grown paint is 2.74 times the summed area and 2.23 times the painted floor of the old; pixels under two or more marks rise 11.6 times.

## Board C (MEASURED; boardC_depths.csv)
| version | pivot vs card edge | pivot vs painted edge | painted width | area L2 |
|---|---|---|---|---|
| (i) card's 0.22 L line, FX8-5 as it is | -29.505 px | -29.505 px | 22 px | 1.182 |
| (ii) grown, rims and fill only | -29.505 px | +13.495 px | 108 px | 6.591 |
| (iii) grown plus 0.22 L bright core | -29.505 px | +13.495 px | 108 px | 6.591 |

The core in (iii) is paint's own motion layer given the card's line as its shape: pale #FF9EB5 with paint's dark surround.

## What I saw (MEASURED by eye, every picture opened at 1:1; whole frames also at half size)
Board A
- Old paint, every mark: his hooves and shadow stand on clean floor with a visible gap to the paint, yet the overlay circle already crosses the card outline. This is the complaint, shown.
- Grown paint, every mark: the outer rim runs under his hooves, so he reads as standing on the edge of the paint. On the W side the horse's body and cape hide the stretch of rim nearest him.
- Grown cone: no longer a pointed wedge. It is a round-cornered teardrop 159 x 154 px against the card's 73 x 68 (MEASURED from the mask), the attacker's cross sits inside it with about 43 px of paint behind the attacker, and the card's crescent floats alone in the middle, far from the rim.
- Grown lane: a round-cornered slab 396 x 160 px (MEASURED from the mask; card 310 x 74). The card's solid sweeping band stays card-size and floats inside like a smaller second box that no longer touches the rim.
- Grown bolt: a 108 px band instead of a 22 px line; the tick becomes a small dash lost in the middle. It reads as a lane, not as a shot's track.
- Grown disk: looks right; a bigger ring round the same inner ring. The least changed of the four.
Board B
- Old: five marks, each readable on its own. Rims cross where the bolt's tail lies over the disk, where the two cones meet the bolt beside the rider, and where cone 1 clips the disk's lower rim; the lane touches nothing.
- Grown: the two cones, the bolt's tail and the disk pile into one knot of four crossing rims under and south of the rider, and he stands on top of the crossing and hides part of it. The cones cannot be told apart from each other or from the bolt's round end; only the two crescents and the crosses say there are two cones. The lane's round end now bites into the disk (it did not touch it before).
- Each mark is painted whole over the last, so a later rim cuts straight across an earlier mark's fill and the fill darkens where marks stack.
- The Ram's cross and the lane's far end lie at the foot of the standing ruin in both versions; grown, the slab's round end covers the rubble and the base of the wall. Nothing is clipped at walls (line 278 asks for that on the disk; not done here).
- The floor above frame row 550 and below row 1851 is the LA1 floor mirrored to fill the phone's height; the mirror seam shows as a doubled ruin arch above the marks. It is filler, not a real map.
Board C
- (i) thin line well below his hooves. (ii) plain band, top rim under his hooves, reads as a lane. (iii) the bright core keeps the bolt's own track readable inside the band and is the only version that shows both where the shot goes and where it hurts; the core is a flat pale bar 22 px wide with dark edges, strong, close to the rims in weight.

## Where I did not follow the words, and why
- Cone aim. The order says east for the W pair and south for the N pair "so the rider is at its far arc". With the rider on the W or N side that aim puts him behind the attacker. Row 1 follows the purpose (aimed west and north, rider at the far arc); row 5 follows the words (aimed east and south, rider behind the attacker). Depths are the same in both.
- Lane and bolt on the W side run west, so he stands off the far end, not at the attacker's end. On the N side he is beside the middle.
- Board B bearings were turned once (cone 1 205 to 215, cone 2 305 to 315, lane 80 to 55, bolt 15 to 5, disk 140 to 120) after the first look, to separate the lane from the disk and the bolt from cone 1 in the old version. All ordered distances are unchanged.
- Board B floor: mark_paint's own phone floor would stretch LA1 4.5 times, so the ladder-scale floor was used and mirrored top and bottom.

## UNKNOWN
- Which stage "locked" means; stage 1 of mark_paint was used for every mark.
- Whether the inner decoration should grow with the outline; it was left at card size.
- Whether the grown lane should show the whole rectangle when line 204 says only the moving front hurts, and whether the grown cone may paint beyond the Cone when line 82 says the crescent does not hit beyond it. Both cards were painted as whole shapes here.
- How any of this reads to a fresh reader; no reader has seen these boards.
- Other rigs (MO14-2), other floors for Board B, and marks in motion were not built.
