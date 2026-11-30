# Order to the reference chat: how floor marks are painted from now on

Project Planner (lead), 12:41 PM MT, Mon Nov 30, 2026 (clock read). PROPOSAL of the lead throughout, under Brandon's words of about 12:30 AM MT, Nov 30, 2026; his to overturn on the pictures he is shown. This is the order LR333 promised "after the boards are judged". Nothing here asks for a picture from the picture model.

Changed 1:40 PM MT the same day (clock read), after the second reading (`RULING-BOARDS-4.md`): M1 point 4 is replaced (overlapping marks are painted whole, one over another, the wash stopped at two); M1 point 3 carries the table of eight strengths; M5 c no longer holds overlapping lays back. The first wording of point 4 (one outline round the union) is withdrawn; nothing else in this order changed.

## What is ruled (read these three, in this order)

- `research/round7/lead/g23/RULING.md` (LR333): the hit rule stays; the floor is painted honestly, each card's shape grown by 0.47 L.
- `research/round7/lead/g23/RULING-BOARDS-2.md` and `RULING-BOARDS-3.md` (BD1 to BD5): the Bolt track, the fronts, overlapping marks.
- `research/round7/lead/g23/RULING-D.md` (LR458): what counts as a way out.

The boards they were judged on, the code that made them and the readers' answers are in `research/round7/reports/g23_ladder_sheet_builder/` (start with its `INDEX.md`). The code is by a helper of mine and builds on a copy of your `research/round6/tools/mark_paint.py`; it changed no tool of yours.

## M1. The mark painter's rule

Every floor mark that can hurt the rider is painted as follows. Take the helper's code over or write your own; the rule is what counts.
1. Footprint: the card's shape grown outward by `mark_paint_outset_L` = 0.47 L (45.3 px at 96.4 px per L) on every side, a true offset with round corners. The dark outer line and the pale inner line are painted inward from that outline. Holes and safe wedges shrink by the same amount. Clipping at walls comes after growing (LR333 point 3).
2. Fronts are drawn on the footprint, to its rim; no card-size shape is left inside (LR333 point 5, BD3). Each front keeps its fixture's share of the way, with the card's length replaced by the painted footprint's: the lane's band runs over the full painted width from the attacker's end; the disk's fill grows from the centre to the fixture's share of the painted radius; the cone's arc travels from the apex and stops `cone_front_inset_L` = 0.17 L short of the far rim, so that it clears the rim's pale line (on the helper's boards it stands at 1.05 L from the apex of a footprint whose far rim is at 1.22 L). If one of your fixtures needs more than this to move its front onto the footprint, say which and what you did.
3. Bolt lines: the footprint is the path swept by the shot's disk, grown (a 0.22 L line becomes a band 1.16 L across). The card's narrow beam stays inside it as the shot's track, in the paint's pale colour, no dark edge. The whole track is shown from the first frame of the tell, the stretch not yet lit drawn faint, and lit at full strength from the shooter to the travelling tip (BD1, way 4). `bolt_track_ghost_strength` by land (BD6, Board C4): LA1 0.34, LA2 0.24, LA3 0.30, LA4 0.50, LA5 0.50, LA6 0.22, LA7 0.28, LA8 0.50. These are for the floors measured; on a floor that differs BD1's rule governs (the faint stretch 8.0 L* over the wash beside it at the first frame, never above 0.50). The lit stretch's own drawing may gain a dark surround or a pale core (Board C5, ordered); until I say, it is as now.
4. Where marks overlap (BD4, second ruling): every mark is painted whole, exactly as it is painted alone, one over another, the one that lands soonest last, on top (ties keep the order the attacks began in). The wash stacks once: floor under two marks carries it twice, floor under three or more also twice. In painting order, a mark's wash is not laid on a pixel where two washes already lie; then that mark's fronts, its dark outer line and its pale inner line are painted at full strength. Nothing of a mark is left out because another lies over it, and no mark changes when another lands and leaves. Settings: `mark_overlap_paint = stacked`, `mark_overlap_wash_cap = 2`, `mark_draw_order = soonest_on_top`; `union` and `mark_overlap_inner_line` are retired. A sample by me on the helper's modules: `research/round7/lead/g23/probe_cap/probe.py`, function `capped`. A third reading (two sizes, 24 fresh seats, ordered) may thin a mark's dark line where it lies inside another mark, by device; keep every overlapping lay able to be run again by code.
5. Areas that slow and do not hurt, and harmless cues, are painted at the card's size (LR333 point 9).
6. A shot in flight is drawn lifted `shot_flight_height_L` = 0.38 L above its ground shadow (LR333 point 7).
- Proof, as LR229 asks of any line that judges: on the helper's four fixtures (Hook cone, Ram lane, Bolt line, Lit Fuse disk, at the places and floors its `numbers.json` gives) your tool's footprint agrees with the helper's to within one pixel all round the outline; the old card-size paint fails the same compare. If you have a better proof, use it and say which.

## M2. C1 take 4, by code

The sheet of rider-and-mark cells, laid again with the new paint: "in" cells at the deepest place, "on" cells with the ground pivot 15 px inside the painted edge, "out" cells 0.40 L outside it. Key by code. Put the reader packet under a neutral name where your other packets for me live and tell me the path; I seat three fresh readers and send the forms back word for word.

## M3. Hit and dodge moments in every coded lay

In any picture, preview or lesson, a hit moment shows the ground pivot at least 0.15 L inside the painted footprint; a dodge moment shows it at least 0.40 L outside (LR333 point 10). The moving preview's rider standing 1.2 L off in AT1-1 and AT1-3 is outside, and must not flash.

## M4. Ways out

Where a lay shows a gap the rider is meant to take, it is at least 2.1 L between two damage shapes, 1.63 L between a damage shape and a solid, 1.16 L between two solids, measured between the cards' shapes (LR458). The cards whose stated gaps are narrower are being changed in the plan by me; the list reaches you with that push. Until then lay no new picture of a "ride through" attack.

## M5. What I ask back, in this order; hold nothing else for it

a. One line: the mark painter's rule is read, and when its proof will run.
b. A list, from your own records, of every picture made so far that shows a floor mark that can hurt: its id, how the mark got there (laid by your code, painted by the picture model, or part of the moving preview), whether marks overlap in it, and whether it shows a hit or a dodge. For each one painted by the picture model, your proposal: lay the mark again by code over the painting, paint again, or keep it with a caption.
c. When the proof passes: lay again, by code, every picture of that list whose marks were laid by code and do not overlap, as one landing, each beside its old picture. Lays with overlapping marks go too, painted by point 4 as it now stands.
d. C1 take 4's packet path.

## What does not change

No balance number, no reach, no trigger, no card's own sizes. Round 6's other pictures stay closed. The title rule (TW1 to TW4) and the kit rulings are untouched by this.
