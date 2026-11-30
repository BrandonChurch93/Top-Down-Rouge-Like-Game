# Third order to /root/g23_ladder_sheet_builder: boards at the ruled size, and the way-out board

From the lead, Mon Nov 30, 2026. Your honest-paint boards were opened at 1:1, all of them; thank you for the plain "what I saw". The ruling is written: `/home/user/workspace/dk_decisions/round7/lead/g23/RULING.md` (read it first; points 3 to 6, 10 and 12 drive this order). By code only, no picture generator, nothing pushed, write only in your own folder: `g23_ladder_sheet_builder/honest_paint_2/`. Labels MEASURED, STATED, UNKNOWN. Times in Mountain Time, clock read before stamping. Report to /root by message when done; send the way-out sheet's part first if it is ready first.

## The size

`mark_paint_outset_L` = 0.32 + 0.15 = 0.47 L = 45.308 px at 96.4 px per L. True offset, round corners, as before. Prove the measure first as you did (dummy box: pivot 30.848 px outside the card edge must read 14.46 px inside the paint; a must-fail).

## Board A2: the hit edge with the moving front on the footprint

The five rows of Board A, same four columns, the rider's pivot 30.848 px outside the card's edge (the first px at which the rule hurts; whole-pixel placement as before, say what it came to). The "grown" cells now follow ruling point 5: no card-size shape left inside.
- Cone: the crescent is a thin band just inside the far rim of the painted footprint (the stretch of rim beyond the card's reach from the apex), same weight as the fixture's crescent.
- Lane: the sweeping band spans the painted lane's full width, from the attacker's end, at the fixture's progress.
- Disk: the advancing fill is concentric and reaches the same share of the painted radius as the fixture's fill does of the card's.
- Bolt: use C2's cell 3 (below).
If mark_paint cannot place a front on a new shape, build the front's mask by code and pass it in; say what you did. Edit no tool of the repo.

## Board C2: the Bolt track, four ways (1:1, rider as on Board C)

1. Band only (rims and wash), with the fixture's tick. This is Board C (ii) at 0.47.
2. Band, and the card's 0.22 L beam along the whole length in the paint's pale colour at 50% strength, no dark edge of its own, with the tick.
3. Band, and the beam lit only from the shooter's end to the tip, tip at half way, pale at full strength, no dark edge; the stretch beyond the tip not drawn.
4. As 3, with the stretch beyond the tip at 35% strength.
Show the shooter's end in every cell (a cross as before) so the direction can be read.

## Board B2: the busy frame, three ways (same frame, bearings and distances as Board B; whole frames and the 1179 x 1100 crops)

1. As Board B grown, at 0.47, fronts on the footprints, each mark painted over the last (wash stacks).
2. One wash over the union of all footprints at a single mark's strength (it never stacks); then every mark's rims and front on top.
3. As 2, and any stretch of a rim that lies inside another mark's footprint is drawn with the pale inner line only (no dark outer line).
Numbers as before (union area, share of frame, px under two or more marks).

## Board D: does the tightest way out read as a way out

Ruling point 12. The plan's way-out check lets two damage shapes stand 1.25 L apart (`EscapeGap`), a boss's 1.5 L (`boss_safe_gap_L`). With honest paint that shows 0.31 L and 0.56 L of unpainted floor. The readers decide whether a person sees a way through.

- Scenes: two marks with a gap G between their card shapes, painted at 0.47, fronts on the footprints. G = 1.25, 1.5, 1.7, 2.1 L (unpainted strip 0.31, 0.56, 0.76, 1.16 L). Two kinds: two Ram lanes side by side (long corridor between them) and two Lit Fuse disks (a short pinch). Two directions: the corridor running up the picture (marks to his left and right) and across it (marks above and below him). That is 16 scenes. KN1-1, his pivot on the corridor's axis, 1.0 L before the tightest point, facing as the rig faces. Floors: LA1 for half, LA8 for half, balanced over G.
- Catch cells, 4: two with the footprints touching (G = 0.94 L, no unpainted floor: the right answer is no) and two with G = 3.0 L (the right answer is yes).
- One cell per scene, 1:1, cell size as needed (say it), numbered in a shuffled order with a fixed seed; nothing on a cell but its number. No overlay, no circle, no captions on the reader's sheet. Pages of at most 6 cells so each can be opened at full size.
- `key.csv` (cell, kind, direction, G, strip px, floor, catch) and `score.py` (answers by G, kind and direction; catch cells first).
- `READER-TASK.txt`, the whole task for a reader who knows nothing of the project, in plain words: the pages' paths; "The pink and red areas on the ground are attacks about to go off. A rider standing in one when it goes off is hurt. He wants to get to the other side of the two areas (say which side on each page). For each numbered picture answer: `<number> yes|no|unsure`: is there a way between the two areas that he can ride through without being hurt? Then one line HOW: what you looked at to decide." Answers to `answers.txt` in the reader's own folder. Do not tell the reader any rule, size or what is expected.
- Also build, not for the readers, one overlay page per scene set showing the pivot's true free channel (the plan's rule) so the lead can see the truth beside the paint.

## One picture for Brandon

`brandon_honest_paint.jpg`, at most 1600 px wide, 1:1 crops: three pairs from Board A2 (Hook cone N side, Ram lane N side, Bolt line N side), left = card size, right = honest size. Title line: `Dusk Knight: where the rider is hurt`. Captions, word for word: left `Painted at the plan's size. He is hurt standing here, clear of the mark.` right `Painted at the honest size. He is hurt standing here, on its edge.` Under the board one line: `Same attack, same reach, same rule. Only the paint on the floor changes.` No other words. Open it at full size before you report and say what you saw.
