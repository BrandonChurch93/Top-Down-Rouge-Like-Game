# Round 6 ground-view pair (item D, LR230): note

Board: `r6/ground/Rouge lite Game - Round 6 Ground View Pair Flat and Tilted - 2502x3766.jpg`.
Pictures: `Ground View D1 Flat - 1179x2556.png` and `Ground View D2 Tilted - 1179x2556.png` (both in r6/ground/).
D1's floor can be swapped with one command: `sh r6/ground/swap_floor.sh "<floor.png>" "<label>"`.

## Scale, in plain words
The bodies stand at 96.4 px per L. Both floors are at LA1's painted scale, about 150 px per L, so a paving slab is 40 px wide (0.27 L) and the ground looks about 1.56 times larger than the bodies' scale. That was root's choice. Shrunk to 96.4 px per L, LA1 is 1075 x 605 px and would repeat about a dozen times; I tried that and threw it out (`tilt_floor_scaled.py`). D1's props are also at 150 px per L. A 26 px slab floor that is true to the props table exists (look_developer_a) for Project Planner. It is not used on the board.

## Readings (MEASURED by code)
- Mark, flat: 3 L radius = 289.2 px, so 578.4 x 578.4 px, centre (404, 980).
- Mark, tilted: 578.4 x 254.5 px at a squash of 0.44, centre (404, 1104). LA1's slab top faces measure 0.40 and 0.46 (look_developer_a), a mean of 0.43, which is within 0.02 of 0.44, so the stated 0.44 is kept.
- The knight's ground anchor is at (590, 1201) in both pictures. It lies on the rim: its distance from the centre is 289.2 px flat, and the same 289.2 px once the tilted height is divided by 0.44.
- 40 enemies plus the knight. Each body's size follows the plan, with the length in L listed per body in layout.py.

## Made by code where a painter would paint
- D2 floor: four 1179-px-wide bands of LA1 are stacked, then joined along minimum-error cuts with a 10 px feather. Every pixel comes from LA1, but the stacking was done by code. A join cuts the round tower down to a half ring.
- D1 props: PR1 cut-outs (tower, pillar, wall, shrub, banner) placed by code at the screen places of D2's ruins. No PR tile exists for D2's bridge and stream, so the banner and shrub stand in their place.
- Both pictures: the contact shadows, the 2 px dark edge on each body (plus the knight's 1 px ivory companion edge), the mark (mark_paint.py), body placement, the facing flips, pickup sizes (my proposal; the plan gives no number), and the HUD composite (UI56-1 with the boss parts cut away). The HUD values, Level 36 and 15:00, are inherited from UI56-1.

## Ruins repeated by the stacking
- D2: the stone bridge and stream appear twice, once at the top right (mostly behind the HUD) and once on the middle right.
- D1: the PR1-1 wall is used twice, once at the middle right and once at the top centre behind the HUD.

## What in the tilted picture cannot be true to the plan's numbers
- The plan's ground is flat, and a 3 L hurt circle is 578 x 578 px. Drawn as a 578 x 254 ellipse, the mark covers 0.44 of the true area on screen, so enemies at its top and bottom read as outside a ring they are inside.
- The bodies keep 96.4 px per L in both directions, but the painted ground implies 1/0.44 = 2.27 times more ground per screen pixel up the screen. Distances, speeds and arrival times up the screen therefore disagree with across the screen. LR230's own arithmetic gives 5.7 s against 1.39 s at a 0.50 tilt.
- The mark's 6 px dark and 3 px pale edges keep the same width all round; on a true tilt, the top and bottom edges would be thinner.
- The paving is at 150 px per L against the bodies' 96.4, in both pictures (by choice, see above).

## Cost of the better way
I joined LA1 bands by minimum-error cuts instead of the preview's feathered random patches, because the patches read as a soft jumble and lost the ruins. I tried the floor at 96.4 px per L and rejected it. I recomposed both pictures once, to move the mark up and left of the knight, away from the bridge and stream; this was done before either picture was handed over. Separately, EN1-4's quarrel tip, inherited from the body art, comes near the reserved danger colour.
