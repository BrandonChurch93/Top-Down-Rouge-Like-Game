# G23 ruling, DRAFT (lead). Not final until the honest-paint boards are seen.

Draft written 10:54 AM MT, Mon Nov 30, 2026 (clock read when the file was saved). Boards ordered from `/root/g23_ladder_sheet_builder` a minute or two before that (folder `g23_ladder_sheet_builder/honest_paint/`).

## The choice

Two ways to make the eye and the game agree:

- M: keep the paint at the card's size and hurt only when the ground pivot is inside it. Every attack then reaches 0.445 L less on every edge than the plan balanced it. Hook (cone 0.75 L, trigger at 0.85 L, `ENEMIES-behaviours.md` lines 79 to 82) could never reach a rider it swings at; a 0.22 L Bolt line could hit nobody; every trigger, reach and the dodge table (`BALANCE-feel.md` line 107) would have to be made again.
- P: keep the hit rule exactly as the plan has it (the rider's circle, radius 0.32 L, round the ground pivot, against the card's shape) and change the paint: the painted footprint is the card's shape grown outward by 0.445 L on every side (0.32 L for the circle + 0.125 L of grace), true offset, round corners; rims painted inward as today. Then no hit can land unless the pivot is at least 0.125 L (12 px at 96.4 px per L) inside the paint, which is the depth at which 48 of 48 ladder answers say hurt.

Leaning P. Reasons:
1. Nothing in the balance moves: triggers, reaches, the dodge table, the way-out check (`ENEMIES-behaviours.md` line 38) are all written against the 0.32 L circle and stay true.
2. It is the practice the hit-area reading found for floor areas: the feet point against the drawn shape (FFXIV), the real hurt area equal to the drawing or slightly inside it, never outside (VFX Apprentice, GDKeys), fudged a little in the player's favour (Thorson).
3. It mends C1 take 3's seven missed cells, which are all rim cells keyed "in danger" and read "clear" (`research/round6/run-tools/follow-up/C1/take3/README.md`): with the grown paint those cells are 46 px inside the paint.
4. It mends the marks that hide under the rider at card size (C1 take 3: FX8-1 Cone 24% to 32% visible).
5. It tells the truth about narrow gaps: a thin Bolt line or a 0.75 L cone at card size shows open ground where the game hurts.

## What P costs

- More red on the floor: Hook 0.75 L cone becomes a rounded shape about 1.64 x 1.58 L; Ram lane 0.75 L wide becomes 1.64 L; Bolt line 0.22 L becomes 1.11 L; Lit Fuse radius 1.35 L becomes 1.795 L. Boards B and C are ordered to see this at phone size.
- The tightest way out the plan allows (`EscapeGap` 1.25 L between card shapes) shows 0.36 L of unpainted floor; a boss safe gap of 1.5 L shows 0.61 L; a lord's 2.1 L corridor shows 1.21 L. The game was always that tight for the feet; the old paint hid it. Decide: leave the gaps as starting values and name them as the first thing to tune in the first build, or raise them now.
- Coded lays in the reference run (tell-key lays, plates, C1, the moving preview) show marks at card size.

## Parts of the ruling (to be numbered)

1. One ground plane. Every circle is centred on its body's ground pivot, the middle of the contact shadow (`BALANCE-feel.md` lines 197 and 212 already say so; the gap was that no line said it for the hurt circle against marks).
2. Hit rule unchanged for marks, moving fronts, shots and touch.
3. Painted footprint = card shape grown by `mark_paint_outset_L` = `rider_hurt_radius_L` + `mark_edge_grace_L` = 0.32 + 0.125 = 0.445 L. Applies to every floor mark that can hurt, slow or otherwise act on the rider. Not to harmless cues. Holes and safe wedges shrink by the same amount. Clipping at walls as the card says, after growing.
4. Bolt lines: the footprint is the path swept by the shot's disk, grown the same way; the narrow line as wide as the shot stays as a bright core (to be judged on Board C).
5. Shots are drawn lifted: `shot_flight_height_L` about 0.38 L above their ground shadow (read by the lead on the KN1-1 rig at 6x: horse's torso and rider's waist are centred about 36 px above the pivot; FX6-1 shows the bolt about 0.30 to 0.38 L above its shadow). Then a drawn shot touches the drawn torso when the ground circles touch.
6. A hit moment in any picture or preview: the rider's pivot at least 0.125 L inside the painted footprint. A dodge moment: the pivot outside the paint.
7. The overlay in the first build: pivot, 0.32 L circle, card shapes as thin lines, painted footprints; Brandon plays with it on and off.
8. C1 take 4 by code with the grown paint: in = deepest, on = 12 px inside the painted edge, out = 0.40 L outside the painted edge.
9. `EscapeGap` and `boss_safe_gap_L`: see "What P costs".

## Open before final

- Boards A, B, C seen at 1:1.
- Whether the grown cone reads as a direction (the bright crescent gives it).
- Slow areas and puddles (Briar Snags, Acid Puddle, Bile): which circle they test; same paint rule.
- `EscapeGap`: leave or raise.
- What to ask of the reference chat and when.
