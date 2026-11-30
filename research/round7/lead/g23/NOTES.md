# G23 working notes (lead). Not a ruling; the ruling goes into RULINGS-5.md Part 8 when the ladder sheet is read.

Written 3:24 AM MT, Nov 30, 2026.

## What is in hand

- Naive reading of C1 (225 cells), readers a and c (b still running at 3:24 AM). MEASURED by `score.py`:
  - pivot 11 px or more inside a mark: hurt 90/90 for both.
  - pivot 34 to 39 px outside: safe 45/45 for both, also on the south side, where the painted body stands over the mark (outS 0/15 hurt for both).
  - pivot 4 px inside the south edge: hurt 45/45 for both.
  - pivot 4 px inside the north edge: reader a hurt 9/45, reader c hurt 45/45.
  - Both HOW lines: judged by the feet and the ground shadow; head, cape (cloak) and lance over the paint did not count.
- So the eye puts the rider where his feet and shadow are (the ground pivot), not where his painted body is. This settles the centre for floor marks.
- Not tested by C1: a pivot 0 to 30 px outside the edge. Under the plan's rule (overlap with a circle of radius 0.32 L = 30.8 px) that band hurts. Ladder sheet ordered from `/root/g23_ladder_sheet_builder` at 3:21 AM MT: depths +12, +6, 0, -6, -12, -18, -24, -30 px on four sides, two marks, two rigs, 144 cells with 16 catch cells.
- Peer practice (`hit_area_practice_reader/practice.md`, read by me 3:22 AM MT):
  - Feet or shadow, smaller than the body: Isaac, Brotato, Heroes of the Storm, FFXIV (players and wikis; fair).
  - Floor areas: FFXIV tests one point at the feet against the drawn shape (MEASURED on akhmorning: "A player's position is determined by the direct center of their player model"); STATED it began with a foot circle and dropped it after complaints. World of Warcraft adds a player radius (one emulator developer) and players complain of hits while visibly outside.
  - Design writing: the real hurt area is equal to the drawing or slightly inside it, never outside (VFX Apprentice, GDKeys, a guide table).
  - Named developers: Crooks ("Every impact must be explicit and feel fair"), Kraj, Thorson ("everything is fudged a tiny bit in the player's favor").
  - The two baselines: UNKNOWN (no page gives Vampire Survivors' or Survivor.io's collider or floor-area rule).

## Where the thinking stands (PROPOSAL, not yet written as a ruling)

1. One ground plane. Every circle is around the feet (`ENEMIES-behaviours.md` line 25, "soft body circles around the feet"). The rider's hurt circle is centred on his ground pivot, the middle of the contact shadow. Flying shots are drawn lifted with their shadow on the ground point (`ENEMIES-behaviours.md` line 243, "shadow and flight are moved by the game"); the lift is not given anywhere in the plan (MEASURED, my grep) and has to be set so that a drawn bolt meets the drawn torso when the ground circles meet.
2. What is drawn decides which test is used.
   - A mark painted on the floor (circle, ring, cone, box, lane), standing or with a body travelling inside it: the rider is hurt only if his ground pivot is inside the hurt shape, and the hurt shape never reaches outside the drawn mark. Whether the hurt shape is the drawn mark exactly or pulled in by a few px is what the ladder sheet decides (the depth at which nearly every reader says hurt on the worst side).
   - A flying shot or a body's touch (two drawn things meeting): circle against circle, the rider's radius 0.32 L, as today. The narrow Bolt line is an aim line for a shot, not an area to stand in.
3. The way-out check (`ENEMIES-behaviours.md` line 38: hurt circle plus ClearancePad 0.15 L against damage shapes) stays as it is: it is the planner's margin, and a kinder hit test only widens it.
4. The first build still draws the circle and the pivot as an overlay for Brandon (RULINGS-4, G23 step 3).

## Still to do

- Reader b's answers; the ladder sheet and three fresh readers; then the grace in px and in L.
- Measure the chest height above the pivot on KN1-1 and the bolt-to-shadow offset on FX6-1 for the shot lift.
- Check what in `BALANCE-feel.md` and the model uses the overlap rule for marks (lines 159, 186 to 189) and what a kinder test changes there.
