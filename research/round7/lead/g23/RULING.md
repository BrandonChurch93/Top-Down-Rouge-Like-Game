# G23 ruling (LR333): where the rider is hurt, and what the floor shows

Project Planner (lead). Written 11:12 AM MT, Mon Nov 30, 2026 (clock read when the file was saved). PROPOSAL of the lead throughout; nothing here is Brandon's word. It closes G23 of `RULINGS-4.md` (lines 24 to 28) and replaces `RULING-DRAFT.md`.

## What was open

`BALANCE-feel.md` line 186 sizes the rider's hurt circle by eye on the horse's chest; lines 188 and 189 give the radii (0.32 L hurt, 0.36 L body); no line said where the circle's centre is, and no one had checked that a hit by the plan's rule looks like a hit.

## What was found

- MEASURED, naive reading of C1 (225 cells, readers a and c, `NOTES.md`): people judge by the mount's feet and the shadow under them. Head, cloak and lance over a mark do not count.
- MEASURED, ladder sheet (three fresh readers, 144 cells each, catch cells 8 of 8 each; `NOTES.md`, table): share of answers "hurt" by how deep the ground pivot stands inside (+) or outside (-) the mark's drawn edge: +12 px 100% (48 of 48), +6 px 81%, 0 px 65%, -6 px 56%, -12 px 27%, -18 px 17%, -24 px 8%, -30 px 6%.
- The plan's rule (the 0.32 L circle, 30.8 px at 96.4 px per L, touching the card's shape) starts to hurt with the pivot 30.8 px outside the drawn edge. There 94% of answers say safe. So the plan as written hurts a rider whom nearly everyone sees standing clear.
- MEASURED by eye, mine, at 1:1 on `g23_ladder_sheet_builder/honest_paint/boardA_hit_edge.png` (all 20 cells): with the mark painted at the card's size the hooves and shadow stand on clean floor with a clear gap to the mark at the moment the rule hurts him; with the paint grown the hooves stand on the rim.
- STATED, practice (`hit_area_practice_reader/practice.md`, pages read by the helper): the feet point against the drawn floor shape ([Akh Morning](https://www.akhmorning.com/resources/raiding-fundamentals/)); the real hurt area equal to the drawing or a little inside it, never outside ([VFX Apprentice](https://www.vfxapprentice.com/blog/area-of-effect-aoe-in-games), [GDKeys](https://gdkeys.com/game-design-dirty-little-secrets/)); fudged a little in the player's favour ([Maddy Thorson](https://maddymakesgames.com/articles/celeste_and_forgiveness/)). The two baselines' own collider rules: UNKNOWN.
- STATED, the plan's own dodge check already measures the ride out to the same line: `BALANCE-feel.md` line 107, `dodge_need_from_rest = (lane_width / 2 + rider_hurt_radius_L 0.32 + clearance_pad 0.15) / 4.0 + 0.30 s margin + rider_accel_s 0.08 s`; and the way-out check adds the same pad to the same circle (`ENEMIES-behaviours.md` line 38).

## The choice

- M: paint at the card's size and hurt only when the feet are inside it. Every attack then reaches 0.32 L less on every side than it was balanced for: Hook (0.75 L cone, started at 0.85 L, `ENEMIES-behaviours.md` lines 79 to 82) could not reach the rider it swings at, a 0.22 L Bolt line could hit nobody, and every reach, trigger and check would have to be written again.
- P: keep the hit rule and every number, and paint the truth: the floor shows the whole area in which the rider's feet are in danger.

Ruling: P. Reasons: nothing in the balance moves; it is what the plan's dodge check and way-out check already assume; it is the practice found; it mends the seven missed cells of C1 take 3 (all rim cells keyed "in danger" and read "clear") and the marks that hide under the rider at card size (FX8-1 Cone 24% to 32% visible).

## The ruling

1. One ground plane. Every circle of every body is centred on that body's ground pivot, the middle of its contact shadow. For the rider that is the hurt circle (0.32 L) and the body circle (0.36 L) alike. `BALANCE-feel.md` line 186's "sits tightly inside the horse's chest" describes the circle's size, not its place.
2. The hit rule does not change: marks, moving fronts, shots and touch test the rider's hurt circle against the card's shape or the other body's circle, as written.
3. The painted footprint. Every floor mark that can hurt the rider is painted as the card's shape grown outward by `mark_paint_outset_L` on every side, as a true offset (round corners). `mark_paint_outset_L = rider_hurt_radius_L + ClearancePad` = 0.32 + 0.15 = 0.47 L (45.3 px at 96.4 px per L). The dark outer edge and the pale inner edge are painted inward from that outline, as `GAME-PLAN-settings.md` line 111 says. Holes and safe wedges shrink by the same amount. Clipping at walls is done after growing.
4. Why that number. A hit can then land only with the pivot at least 0.15 L (14.5 px) inside the painted edge, deeper than the 12 px at which every ladder answer said hurt. The painted edge is also exactly the line the way-out check and the dodge check already use, so floor shown clear is floor the game counts as clear. `ClearancePad` may not be set below 0.125 L (12 px, the ladder's figure); a check line says so.
5. The footprint is the mark. The moving front (crescent, sweeping band, ticks, advancing fill) is drawn on the painted footprint, to its rim. No card-size shape is left inside it, with one exception in point 6. Art that stands for the danger itself (a pool's liquid, a fissure's cracks, fire) fills the painted footprint.
6. Bolt lines. The footprint is the path swept by the shot's disk, grown the same way (a 0.22 L line becomes a band 1.16 L across). The card's narrow beam (`ENEMIES-behaviours.md` line 239, "a narrow beam as wide as the bolt's damage") stays inside it as the shot's track, in the paint's pale colour with no dark edge of its own, lit from the shooter to the travelling tip. Its strength is judged on a board (order below).
7. Shots in flight are drawn lifted above their ground shadow by `shot_flight_height_L`, start value 0.38 L (MEASURED by me on the KN1-1 rig at six times size: horse's chest and rider's waist are centred about 36 px above the pivot; FX6-1 shows its bolt 0.30 to 0.38 L above its shadow). A drawn shot then meets the drawn body when the ground circles meet. The shadow marks the ground point.
8. Which shape a test uses. Tests of what the game does (hits, the way-out check, `EscapeGap`, `boss_safe_gap_L`, triggers, ranges) use the card's shape and the circles, as written. Tests of what the player must be able to see (the whole shape on screen and clear of the HUD before a tell starts, marks that may not overlap or hide one another, the 12 px between marks that must read apart) use the painted footprint.
9. Areas that slow and do not hurt (Briar Snags) are painted at the card's size and act when the ground pivot is inside the painted shape. Solids keep the body circle. Harmless cues are not grown.
10. In any picture, preview or lesson: a hit moment shows the pivot at least 0.15 L inside the painted footprint; a dodge moment shows it at least 0.40 L outside.
11. The first build draws an overlay that can be switched on: the pivot, the 0.32 L circle, each card's shape as a thin line and each painted footprint. Brandon plays with it on and off (RULINGS-4, G23 step 3).
12. `EscapeGap` (1.25 L), `boss_safe_gap_L` (1.5 L) and the lords' corridors keep their values today. With honest paint the tightest way out the plan allows shows 0.31 L of unpainted floor (1.25 less twice 0.47), a boss's 0.56 L, a lord's 2.1 L corridor 1.16 L. Whether 0.31 L reads as a way out is tested now on a board with fresh readers (order below); the gaps are ruled when that is read.

## What it costs, seen on the boards

- MEASURED by the builder: the painted floor grows. Hook's cone 0.276 to 1.911 L2, the Ram lane 2.469 to 6.640, the Bolt line 1.182 to 6.591, the Lit Fuse disk 5.798 to 10.259 (at 0.445 L; the boards were built before point 4 fixed 0.47). On a phone frame with five marks round the rider the painted share goes from 2.92% to 6.49% and the pixels under two or more marks from 5,081 to 58,748.
- Seen by me at 1:1: the small close marks change most. Hook's wedge becomes a round-cornered pick about 1.6 L across with the attacker standing in its narrow end; it is easier to see beside the two bodies than the card-size wedge, which the rider hides. The lane, the line and the disk keep their kind of shape with round corners.
- Seen by me on Board B: five marks aimed at one spot make a knot of crossing rims and stacked wash under the rider. The old paint looked tidier there because it showed gaps the game does not have. How overlapping marks are painted (wash that does not stack, rims kept) is tried on the next board; the in-engine look stays UNKNOWN until the running build (LR90).
- Every lay made so far that shows a mark shows it at card size.

## Plan edits (for the integrator)

- `game-plan/BALANCE-feel.md` lines 186 to 189: add points 1, 3, 4 and 7 with the two new settings (`mark_paint_outset_L`, derived; `shot_flight_height_L` 0.38 L); line 107: a note that the ride out it measures ends at the painted edge.
- `game-plan/GAME-PLAN-settings.md` line 111 (Danger marks in colour): the footprint is the card's shape grown by `mark_paint_outset_L`; the edges are painted inward from it; points 5 and 6.
- `game-plan/ENEMIES-behaviours.md` line 34 (Show the area first): "its exact danger shape" is the painted footprint; line 38: point 8 and point 12's figures; line 40 (How to read the cards): a card's sizes are the hit geometry, and the floor shows them grown; Briar Snags (line 534): point 9.
- `game-plan/ENEMIES-bosses.md` line 144 and `ENEMIES-lords.md`: point 8 and point 12's figures beside `boss_safe_gap_L`.
- `PLAN.md`: G23 closed by LR333; the test of point 12 open.

## Orders

- Builder (`/root/g23_ladder_sheet_builder`), today: boards at 0.47 L with the moving front drawn on the footprint; the Bolt track at three strengths; the busy frame with wash that does not stack; the way-out board (gaps 1.25, 1.5, 1.7 and 2.1 L), read by three fresh readers.
- Reference chat, after the boards are judged: its mark painter takes the outset as its rule; C1 take 4 by code (in = deepest, on = 15 px inside the painted edge, out = 0.40 L outside it); every coded lay that shows a hit or a dodge follows point 10; the moving preview's rider at 1.2 L (AT1-1, AT1-3) must not flash.
- Brandon: one board in the summary, with the choice named, his to overturn.
