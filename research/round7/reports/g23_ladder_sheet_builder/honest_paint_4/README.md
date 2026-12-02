# honest_paint_4: fifth order (ORDER-5-builder.md, RULING-BOARDS-3.md)

Built by code, 96.4 px per L. No picture generator. Nothing pushed. No repo tool edited; `honest_paint/`, `honest_paint_2/`
and `honest_paint_3/` are imported, not changed. Written only here and (part 3) in `/home/user/workspace/overlap_seats_2/`.
Labels: MEASURED = I ran it or looked; STATED = a file says so; UNKNOWN = not known.

Rebuild (from the builder folder; picture runs go through the lead's slot wrapper, one at a time):
- `python3 honest_paint_4/boardC4.py 2=0.24 3=0.30 7=0.28 > honest_paint_4/boardC4_run.log` (part 2; the arguments are the cells raised by eye)
- `python3 honest_paint_4/brandon3.py > honest_paint_4/brandon3_run.log` (part 1)
- `python3 honest_paint_4/overlap2.py` (part 3) rewrites the seats' pictures. It refuses when any `answers.txt` stands in the
  neutral folder. Do NOT run it while seats read. `--probe` prints the scenes' numbers only.
- `python3 honest_paint_4/overlap2_lead/score.py` scores (writes nothing); `--self-test` proves it on made-up answers.

## Part 3. The overlap reading at half size (reading 2)

Neutral folder `/home/user/workspace/overlap_seats_2/`: `pictures/picture_01..16.png` (500 x 472), `last_picture_1..8.png`
(1464 x 430), `seat_1..12/TASK.txt` and nothing else. Key and score: `overlap2_lead/` (`key.csv`, `marks.csv`, `pages.csv`,
`seats.csv`, `numbers.json`, `score.py`, `overlay_S1..S4_way3_full_size.png`). Seed 2026113052. Log: `overlap2_run.log`.

Ways: 1 washes stack, every dark rim whole; 2 one wash over the union, every rim whole; 3 BD4 (inner dark rims left out,
pale inner line 3 px at 1:1, so 1.5 px after halving); 4 as 3 with the pale line 6 px (3 px after halving) where it stands in
for a dark line left out. In all ways the mark nearest to going off is drawn last; fronts as LR333 and BD3; Bolt faint stretch 0.35.
In ways 2 to 4 overlapping solids are one strength (they do not stack); a later solid wipes an earlier mark's front under it.

Proofs, MEASURED (`hp4.prove`, printed in the log): the fronts at the old places equal honest_paint_2's pixel for pixel
(must-fails 6,464 / 10,780 / 528 px); the layered paint on one mark equals mark_paint.paint byte for byte in ways 2, 3, 4
(must-fails 13,824 / 41,752 / 72,316); crossing solids one colour on 15,376 px (stacked paint fails on all 15,376); pale line
3 px in way 3 and 6 px in way 4; halving: 1 px stripes give 128, nearest-neighbour (must-fail) gives 255.

Scenes: reading 1's geometry kept (asserted against `honest_paint_3/overlap_lead/key.csv`: union, overlap, pivot, ride answers).
Changed: each front has its own progress; draw order soonest last; attackers' grey disks replaced by 20 px lettered disks laid
after halving (letters shuffled per picture); the cone's arc moves (on Board A2 it stood at the end of its travel).

| scene | land | DANGER | RIDE (shortest) | UNDER | FIRST (share, lead) | pivot to a mark's edge inside the union |
|---|---|---|---|---|---|---|
| S1 | LA1 | yes | down, 0.921 L | disk, bolt, both cones (not the lane) | Single Bolt line 0.80, lead 0.318 | just inside both cones: +0.375, +0.369 L |
| S2 | LA8 | no | down, 0.506 L | none | Lit Fuse disk 0.778, lead 0.296 | none |
| S3 | LA6 | yes | down-left, 0.83 L | Lit Fuse disk | Hook cone 0.935, lead 0.565 | just outside the Ram lane: -0.303 L |
| S4 | LA2 | yes | down or down-right, 0.775 L | Ram lane (his own) | the other Ram lane 0.85, lead 0.30 | none |

Every mark's distance from the pivot to its own painted edge is 0.30 L or more (`marks.csv`); the union's is 0.4 L or more.
Pages (scene: ways 1, 2, 3, 4): S1 14, 7, 2, 8; S2 3, 1, 15, 9; S3 16, 6, 12, 10; S4 13, 5, 11, 4. Each way of each scene is
read by three seats; seats k, k+4, k+8 read the same pages in different orders. Last pages: 1 to 4 = S1 in rotations
(A B C D = ways 1234, 2341, 3412, 4123), 5 to 8 = S3 likewise; each rotation used by three seats, a seat's two pages differ
(MEASURED: the eight pages are the same four panels reordered, pixel for pixel).
Way 3 dark rim px left out: S1 11,222; S2 5,717; S3 4,382; S4 8,218. Way 4 pale px added: 5,665; 2,858; 2,194; 4,108.
TASK.txt: every sentence stands in ORDER-5's quoted task (MEASURED by code); only the page list is added on top.

`score.py --self-test`, MEASURED: 8 made-up sets tally as known (all right 12/12 per way; all wrong 0; one seat right = 1 per
way; UNDER one letter short; every letter named; odd spellings; votes mapped to ways on both last pages); must-fail: answers
written in another page's lettering are marked wrong on 18 UNDER and 33 FIRST of 48 readings.

Seen at 1:1, ugly first: S1's knot under the rider is small and crowded in every way and two attacker disks sit just below
him; way 3's pale inner line is thin at half size; S3's lane edge is 0.303 L from the pivot (the order's floor) and two
lettered disks stand 38.5 px apart; in S4 his own lane's front stands close beside the other lane's rim and the rider's body
overlaps the Bolt band though his feet are 0.49 L outside it; the last pages show attackers as plain disks without letters
(my choice: the panels are lettered A to D). The FIRST marks are my choice. Run-to-run sameness of `overlap2.py`: UNKNOWN (not rerun).

## Part 2. Board C4: the faint stretch by the rule on all eight lands

Files: `boardC4_first_frame.png`, `boardC4_half_way.png` (1352 x 1398, eight 660 x 300 cells each, LA1 to LA8),
`boardC4_raised_by_eye.png` (1352 x 1066), `boardC4_table.csv`, `boardC4_cells.csv`, `numbers.json` (key `boardC4`), `boardC4_run.log`.

Rule (BD1), as I read "to 0.01": of the hundredths 0.01 to 0.50, the one whose first-frame dL* is nearest 8.0; where 0.50
reads less than 8.0 the cap holds. The measure is Board C3's (imported; its proof run again: flat grey +9.73, spreads 0,
must-fail 8 px slide +1.47). Board C3's 12 cells built again here read C3's dL* and wash L* (MEASURED).

MEASURED (first frame unless said; sd = standard deviation of L* among those pixels):

| land | floor crop L* | wash L* beside | strength | dL* first | dL* half way | CIEDE2000 first / half | lit less faint, half way | wash sd | track sd |
|---|---|---|---|---|---|---|---|---|---|
| LA1 | 55.68 | 53.06 | 0.34 | +7.96 | +8.27 | 11.56 / 11.90 | 14.95 | 5.43 | 3.83 |
| LA2 | 35.05 | 37.55 | 0.18 | +8.16 | +7.46 | 7.42 / 6.98 | 28.58 | 5.93 | 4.81 |
| LA3 | 37.35 | 39.00 | 0.22 | +8.04 | +8.09 | 7.98 / 8.04 | 28.51 | 6.50 | 4.69 |
| LA4 | 68.17 | 62.69 | 0.50 (cap) | +6.23 | +6.27 | 10.23 / 10.32 | 6.62 | 3.28 | 1.70 |
| LA5 | 66.98 | 60.64 | 0.50 (cap) | +6.74 | +6.36 | 8.39 / 8.15 | 8.54 | 6.30 | 3.62 |
| LA6 | 37.09 | 39.58 | 0.22 | +7.97 | +8.00 | 7.50 / 7.45 | 28.53 | 4.27 | 2.82 |
| LA7 | 43.43 | 39.96 | 0.20 | +7.93 | +7.31 | 9.80 / 9.13 | 27.58 | 5.54 | 3.82 |
| LA8 | 68.23 | 61.06 | 0.50 (cap) | +7.08 | +7.56 | 8.04 / 8.41 | 7.83 | 3.45 | 1.60 |

Lit stretch L* 75.49 on every land. Neighbours of each kept strength are in the log (e.g. LA1 0.33 +7.73, 0.35 +8.17).

Seen at 1:1, land by land, first frame:
- LA1 0.34: found without hunting; modest.
- LA2 0.18: found, weak; the dark floor's pale stones show through as strongly as the track. Raised by eye: 0.24 (+10.46).
- LA3 0.22: the weakest of the eight; straw streaks cross the track at its own strength; I hunted. Raised by eye: 0.30 (+11.08).
- LA4 0.50 (cap, +6.23): found without hunting on a quiet floor; at half way the lit bar is only 6.62 L* over the faint stretch, the tip is soft.
- LA5 0.50 (cap, +6.74): found without hunting, though dL* over wash sd is the lowest (1.07); lit less faint 8.54.
- LA6 0.22: found without hunting; tile seams cross it and do not hide it.
- LA7 0.20: found after a moment; the clover mottle is as strong as the track. Raised by eye: 0.28 (+10.78).
- LA8 0.50 (cap, +7.08): found without hunting; lit less faint 7.83.
Ugly: on the three pale lands the cap leaves the track short of 8.0 and the lit bar less than 9 L* over the faint stretch;
raising the cap would bring the two closer still. The raised numbers are my eye only, on one crop per land.

## Part 1. Brandon's picture, squared up

File: `brandon_honest_paint.jpg` (1318 x 1802, as before). Log `brandon3_run.log`; numbers in `numbers.json` (key `brandon`).

- a. All three hit pairs are 640 x 340 at x 14 and 664; the way-out pair 640 x 500 at the same two edges. The cone (LA1) and
  lane (LA2) pairs are painted again by Board A2's own steps in a cell 640 wide. MEASURED: the middle 420 columns of each new
  cell equal Board A2's cell pixel for pixel (0 px differ, four cells); the same steps at 420 wide give A2's cells exactly;
  no paint clipped. So nothing moved: the wider cell shows 110 px more of the same floor on each side.
- b. The two captions stand once, over the first row, at x 14 and 664. The title and the captions moved from x 234 (and 664) to x 14 (and 664). No word changed.
- c. Way-out pair: one place for the rider in both cells. His sprite's middle row is on the gap's axis (0.5 px off), he faces
  the gap, and he stands as far toward the mouth as leaves 20 empty px between every pixel of him (lance and ground shadow
  included) and the paint in the tight cell: MEASURED clear 20.4 px (1.25 L cell), 50.6 px (2.1 L cell); lance tip 8 px short
  of the paint's mouth line. The lanes are laid 40 px further right on the same floor so that he is not cut by the cell's
  edge. Must-fail: at the old place he read -1.0 px (touching). My reading of "level with the middle": his body, not his
  ground pivot; the pivot is 40.5 px below the axis and the lance 16 px above it.
- d. Left Bolt cell: the cross is 13 px across (arm 5; a cross centred on one pixel is odd, 14 was asked; it was 21). Of the
  thin mark's 210 px from its round end to the cross's centre, 151 are not under the cross. The tick stays.
- e. Gold arc and 24 px margins untouched (the Bolt cells are honest_paint_3's; the old-cross cell rebuilt here equals it).

Seen at full size (three crops at 1:1): one left edge for every line; the four pairs read. Ugly: the cone is small in a wide
cell with much empty floor; in the tight way-out cell the lance points at the upper lane's corner rather than down the gap's
middle; the cross on the thin mark covers its middle rows, the round end shows left of and around it.
