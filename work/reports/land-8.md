# Land 8 (Highdawn Terrace), the team's record. Agent E, branch agent/land-8

Words: MEASURED = I ran it; STATED = I read it; UNKNOWN = neither. Hours are Mountain Time, read from the clock.

## LAND 8, PIECE 3: what each part of unit land-8 needs to be built (the lead's order of 1:51 PM MT, Dec 9, 2026, point 4)

Written 4:13 PM to 4:17 PM MT, Dec 9, 2026 (the end is its first commit's push, read from the clock). The parts are the 38 rows of `parts/PARTS.json` whose unit is
`land-8` (MEASURED by a script on the file: 22 bodies, 12 attacks, 1 land_ground, 1 scene_stand_in, 2 music
lines). "Behaviour" is what the rules do in a ride today; "data" is what `src/data/` holds; "picture" is the
part's state in the register. No picture of this land is judged here: the look waits for Brandon's word on the
look sample (the lead's guard).

Where the behaviour is said to stand, it was MEASURED on rides of the ten levels by the real loop with a rider
who is kept alive (the riders' first seed; the probes are scratch, their counts are in this section), not on a
player's ride. Levels are named by their number alone (4 = LA8.4).

The differences D1 to D6 are the failing tests of `tests/lands/la8/` (the section below this one); their rows
on the list of what is owed: D1 = O2359, D2 = O2387, D3 = O2388, D4 = O2389, D5 = O2390, D6 = O2391 (the
keeper's mail of 4:13 PM MT, STATED).

### The regulars (10 bodies; each reads `stand-in` in the register)

- `enemy_la8_marble_acolyte` (Swarmer, first met on Level 1). Behaviour: stands; Hook on all ten levels, and the land's rule: a wave's Acolytes march in files with the file's cue (80 to 120 cues a level). Needs: the Acolytes a fight calls to come as files too (D6). Data: stands. Picture: later.
- `enemy_la8_brazen_eye_wheel` (Pack Flanker, Level 1). Behaviour: stands; Cut-in on all ten levels, Crossing Pair on 1 and 4 to 10; the roster gives it no land twist. Needs: nothing found. Data: stands. Picture: later.
- `enemy_la8_marble_praetor` (Heavy Shieldbearer, Level 2). Behaviour: stands; Shield Shove on 2 to 10, Braced Shove on 2, 6, 9, 10. Needs: nothing found. Data: stands. Picture: later.
- `enemy_la8_choir_cantor` (Skirmisher, Level 2). Behaviour: stands; Single Bolt on 2 to 10, on a floor axis 79 to 84% of the time on Levels 4 to 10 (the plan's band, `ENEMIES-behaviours.md` l.533, reads "65 to 85%"); Fan Shot on 2 to 9. Needs: nothing found. Data: stands. Picture: later.
- `enemy_la8_votive_censer` (Sapper, Level 3). Behaviour: stands; Lit Fuse and Dead Fuse on 3 and 5 to 9; not sent as a regular on 4 or 10. Needs: nothing found. Data: stands. Picture: later.
- `enemy_la8_dawn_lancer` (Telegraphed Charger, Level 3). Behaviour: stands; Ram on 3 to 10; on a floor axis 44 to 55% of the time on Levels 4 to 10, under the plan's band (l.533; l.535 says the bands are targets, not measured frequencies). Needs: a look at the axis share in `src/sim/enemies/formation.ts` (mine; not a failing test, the plan does not make it a fault). Data: stands. Picture: later.
- `enemy_la8_shattered_idol` (Splitter, Level 5). Behaviour: stands; Shell Snap on 5 to 10, its brood born on each. Needs: nothing found. Data: stands. Picture: later.
- `enemy_la8_gate_prelate` (Summoner, Level 6). Behaviour: stands; Raise on 6 and 10, the only two levels that send it as a regular. Needs: nothing found. Data: stands. Picture: later.
- `enemy_la8_standard_of_dawn` (War Banner, Level 4). Behaviour: stands; Rally on 4 and 10, the only two levels that send it. Needs: its lesson to come second on Level 4, after the Flier's (D1; the enemies builder's). Data: stands. Picture: later.
- `enemy_la8_winged_sentinel` (Flier, Level 4). Behaviour: stands; Dive on 4 and 10 as a regular and on 3, 5, 7, 9 as the Seraph's helper. Needs: its lesson to come first on Level 4 (D1). Data: stands. Picture: later.

### The two named elites and their four attacks (each reads `stand-in`)

- `enemy_la8_judicator_of_the_gate` (Heavy Shieldbearer + Telegraphed Charger). Behaviour: sent on all ten levels (1 to 3 a level); march and cross lie on the floor's axes. Needs: the cure of D2 (the elites builder's). Data: stands. Picture: later.
- `enemy_la8_chime_caller` (War Banner + Skirmisher, from Level 2). Behaviour: sent on 2 to 10 with its planted staff (3 to 19 staffs a level). Needs: nothing found; its two cards were not read number by number. Data: stands. Picture: later.
- `attack_la8_judicator_of_the_gate_cardinal_bastion_march` (`ENEMIES-elites.md` l.505). Behaviour: said on all ten levels, on axis. Needs: nothing found. Picture: later (l.512: 4 / 4 / 3 poses).
- `attack_la8_judicator_of_the_gate_judgement_halberd_cross` (l.516). Behaviour: said on every level but 7; its strike beats name marks that no longer stand, and the veteran's Star-Turn is told by marks that never stand and is never struck (D2). Needs: that cure. Picture: later (l.523: 4 / 4 / 3 poses and the fissure-arm overlay).
- `attack_la8_chime_caller_resonant_chime_staff` (l.538). Behaviour: said on 2 to 10. Needs: nothing found; not read number by number. Picture: later (l.545).
- `attack_la8_chime_caller_harmonic_cadence` (l.549). Behaviour: said on 2 to 10. Needs: nothing found; not read number by number. Picture: later (l.556).

### The three giants (each reads `built` in the register; I did not look at their pictures)

- `enemy_la8_giant_brazen_eye_wheel` (Level 1). Behaviour: 12 Giant Cut-ins in the ride; Pounce Chain never said: the kept-alive rider stood 1.73 to 1.90 L away at its slot and the move's When reads "2 to 6 L". Needs: a ride that stands in its range before it is called built or not (UNKNOWN today). Data: stands.
- `enemy_la8_giant_dawn_lancer` (Level 2). Behaviour: 7 Giant Rams (3 of them on a floor axis); Wall Breaker never said: the rider stood 2.21 to 2.29 L away and its When reads "3 L or more". Needs: the same (UNKNOWN today). Data: stands.
- `enemy_la8_giant_marble_acolyte` (Level 4). Behaviour: Giant Hook and Warcry Rally said; 30 Acolytes called, none as a file (D6); the giant's own entry as a file is NOT BUILT (the PICK at `src/sim/enemies/formation.ts` l.50). Needs: both, after the seam where the giant's helpers are born (the boss builder's). Data: stands.

### The six bosses and the lord (each reads `stand-in`; `src/data/levels.json` says "to be drawn" of each boss)

- `enemy_la8_gold_seam_titan` (Breaker; Levels 3, 6, 8, 9, 10). Behaviour: Breaker Charge, Overhead Smash, Quake Stomp; Twin Charge on the stronger fights (8, 9, 10). Needs: the Quake's four gaps on the compass points (D4: a seam in `breaker.ts`, the boss builder's, then `breaker-la8.ts`, mine). The Loose Drum was seen as a moment, not read number by number. Picture: later.
- `enemy_la8_arbiter_of_rays` (Marksman; 2, 5, 6, 8). Behaviour: Fan Volley of five lines 45 degrees apart on the compass bearings, Tracking Burst on bearings, Fall Back; Bolt Wall on the stronger fights (6, 8). Needs: nothing found; the sidestep and the jam were not read number by number. Picture: later.
- `enemy_la8_smoke_chain_bearer` (Bombardier; 4, 6, 8, 10). Behaviour: Keg Lob, Fuse Roll, Powder Ring, Snag the Chain (haul-back told 54 steps; a snag cancelled the haul once); Great Barrel on the stronger fights (8, 10). Needs: the Lattice on the compass points (D5: `bombardier-la8.ts`, mine); its called Acolytes as files (D6: the seam `calls`/`called` of `bombardier.ts`, taken by its owner at 4:14 PM MT, then mine). Picture: later.
- `enemy_la8_seraph_of_the_long_watch` (Skylord; 3, 5, 7, 9). Behaviour: Block Drop, Swoop, Rookery Call; Cross Swoop on the stronger fights (7, 9); the dive lanes turn 45 degrees each time and pass through the ring's centre. Needs: nothing found; Keep the Head was not read number by number. Picture: later.
- `enemy_la8_hierarch_of_the_host` (Warlord; 1, 4, 7, 9). Behaviour: Call to Arms, Rallying Roar, Scimitar Reave; Muster Line on the stronger fights (7, 9); the guards stand on their posts. Seen, not judged: a guard walked through the Hierarch's middle on a re-form. Needs: nothing found; Break the Square was not read number by number. Picture: later.
- `enemy_la8_treasury_chariot` (Runner; 3, 5, 7). Behaviour: Caltrop Spill, Knife Flick, Wheel and Gore, Rails; Cart Fishtail on the stronger fight (7); it got away in all three kept-alive rides. Needs: the cure of D3 (the Rails tell said on 200 steps running; `runner-la8.ts`, mine). Picture: later.
- `enemy_la8_the_dawn_archon` (the lord; Level 10). Behaviour: all eight attacks said, in the order of `ENEMIES-lords.md` l.656; two phase turns; killed by the kept-alive rider. The riders' `all` cleared Level 10 in 4 of 5 seeds. Needs: nothing found in the order; the eight cards (l.662 to l.739) were not read number by number. Picture: later.

### The Dawn Archon's eight attacks (each reads `stand-in`; each was said in the ride of Level 10)

- `attack_la8_the_dawn_archon_justiciar_point` (R1, `ENEMIES-lords.md` l.662). Needs: nothing found; card not read number by number. Picture: later.
- `attack_la8_the_dawn_archon_divide_the_terrace` (R2, l.673). Needs: the same.
- `attack_la8_the_dawn_archon_procession_of_blades` (R3, l.684). Needs: the same.
- `attack_la8_the_dawn_archon_marble_sentence` (R4, l.695). Needs: the same.
- `attack_la8_the_dawn_archon_the_three_edicts` (R5, l.706). Needs: the same.
- `attack_la8_the_dawn_archon_first_light` (R6, l.717, the signature). Needs: the same.
- `attack_la8_the_dawn_archon_hinge_line` (R7, l.728, the plain fallback). Needs: the same.
- `attack_la8_the_dawn_archon_a_terrace_apart` (R8, l.739). Needs: the same.

### The ground and the music

- `LA8` (land_ground: the floor and props; `stand-in`). Needs: a painted floor, with the Dawn Compass of a locked ring (boss card `LA8-dawnreach-terrace.md` l.11) and the Chariot's rails as inlay (l.198); nothing of it is painted and none may be now. Behaviour and data: nothing owed.
- `level.ground.LA8` (scene_stand_in; `stand-in`). It is the flat field in the land's ground colour that `src/scenes/level/lands.ts` lays by code (the scene builder's). Needs: nothing until the painted floor takes its place.
- `S008` (music_line; the register marks the row `gone`: the kind is struck, the land's track is counted once as the cue S008 of unit game). Needs: its track's file. STATED, not measured by me.
- `S021` (music_line; `gone` the same way; the Dawn Archon's own track). Needs: its file; until one is supplied his fight plays the lords' track S020 (`work/reports/core_math_builder.md` l.3587, STATED).

## LAND 8, PIECE 2: the differences between the plan's pages and the rides, a failing test each

Handed in at d2d8b6068b78089a37175ae148a73376645eb3e6, mailed to the lead at 4:11 PM MT, Dec 9, 2026. That rev
was red by the lead's order: 11 of the 18 tests of `tests/lands/la8/` failed, each a difference.

THE FORM CHANGED (the lead's rule R47, by mail of 4:26 PM MT: "a land head rides a round only green"): each of
the 11 is an expected fail (`it.fails`) named `EXPECTED FAIL Dn (plan lines; whose cure it is)`, with its row
in `tests/tools/skips.list.ts` (owner: the owner of the cure; lifts: the keeper's row). The content of no test
changed; the two tests of D6 that one `it.each` held are two places under two titles, one a caller. The owner
of a cure takes the mark and the row out in the sha of the cure. Where a cell of the table below says "red",
read "expected fail".

| | What the plan says | What the ride showed (MEASURED) | The test | Who cures |
|---|---|---|---|---|
| D1 | `ENEMIES-behaviours.md` l.714, l.703: Level 4 teaches "Flier, War Banner", the comma is order | the director teaches "War Banner, Flier" | `first-meetings.test.ts` (1 red of 3) | the enemies builder |
| D2 | `ENEMIES-elites.md` l.521, l.525: the Halberd-Cross strikes Heavy once; the veteran adds a Star-Turn, told and struck | Level 6, twice of twice: the Cross's strike beats name marks that no longer stand; the Star-Turn's tells name marks that never stand; it is never struck. Cause UNKNOWN | `judicator-ride.test.ts` (3 red of 4) | the elites builder |
| D3 | boss card l.198, l.201: a junction gives a single glint; the chariot drives only on the rails | Level 7: the Rails tell said 207 times, 200 of them on steps 33563 to 33762 running while the chariot stood still on the outer rail (26 on Level 5, 6 on Level 3). Cause not verified | `chariot-rails-ride.test.ts` (2 red of 3) | me (`runner-la8.ts`), after round B |
| D4 | boss card l.52: four gaps of 40 degrees, one on each compass point | Level 8: each of 6 Quakes is one band with the kit's one gap of 70 degrees, on no compass point; no code reads `breaker.quake.gaps` | `card-overrides-ride.test.ts` (2 red) | the boss builder (a seam), then me |
| D5 | boss card l.108: the Lattice is turned to the compass points, not his facing | Level 8: the four rings lie 6, 23 and 17 degrees off the compass | `card-overrides-ride.test.ts` (1 red) | me (`bombardier-la8.ts`), after round B |
| D6 | boss card l.117, l.219, l.220; behaviours l.517: the Acolytes these two fights call use the land's rule | Level 4: 12 called by the Bearer and 30 by the giant, the file's cue said of none (Levels 6, 8, 10 the same) | `helper-files-ride.test.ts` (2 red of 3) | the owners of the helpers' birth (a seam each), then me |

The finds: `GAME-PLAN-exact-rules.md` l.67 says "none in LA8" and the data agrees (`finds.test.ts`, green).

Read and found equal, with no test written: the order of fights and the stronger forms from Level 6's third
fight; the elite slots and the minute pattern of the waves; the Archon's order and phase turns; the Seraph's
dive lanes; the Arbiter's fan on the bearings; the Bearer's haul-back; the Hierarch's guards on their posts;
the Chariot on its two rails outside its three named leaves.

Not read: the lines of the card that are picture, pose or sound; the lord's page beyond the order; the waves
beyond slots and the minute pattern; the signatures' numbers (their beds are in `tests/sim/boss/*la8*`).

A fault of mine in this piece: three cited lines of the plan were wrong by one or two lines in its first
commit (I typed them from an earlier read); read again and set right in d2d8b606, and 29 quoted phrases were
then checked against their lines by a script: all found.

## LAND 8, PIECE 1: the table of rides

Handed in at 9f0b8cb401ee960bcdd1502229dcb8994a36dcbe, mailed to the lead at 4:03 PM MT, Dec 9, 2026. The
tables are `tests/lands/la8/rides/LA8.1.md` to `LA8.10.md` (5 seeds a rider, three riders, 15 runs a level)
and `levels-kept-alive.md`. They ride on the riders builder's 80837e566f20bf26ff07136bce843b9247b104b7,
merged under this line by his word (not on main).

MEASURED: every level loads and is ridden to an end, 15 of 15 on each of the ten. Clear rate of the riders
`none` / `all`: Level 1 20% / 100%; 2 40% / 100%; 3 0% / 100%; 4 0% / 100%; 5 0% / 80%; 6 0% / 100%; 7 0% /
80%; 8 0% / 60%; 9 0% / 20%; 10 0% / 80%. The rider `expected` is not ridden as the plan means him on these
levels (each table says so). The kept-alive ride: 10 of 10 levels clear. No time of these tables is clean:
levels were ridden two and three side by side.

## The picks of this piece

- The time limit of a test that rides the real loop is 480,000 ms, twice the least the lead's rule names (a
  PICK comment in each of the four ride tests; no line of the plan).
- RULED (R47, the lead, 4:26 PM MT): a difference is an expected fail (`it.fails`) with its row in
  `tests/tools/skips.list.ts`, the rows of this land added by its team. The pick of plain red is undone.

## Rows of this seat that are not Land 8

- O1865 (the chest's other shows on the built page, five sheets, one a state): by Rule 24 the row came from
  the lead to me, "YOUR PICK STANDS: build on it and write it with its reason in your record" (the keeper's
  mail of 2:50 PM MT, Dec 9, STATED; OWED rev 219). The pick: the five sheets as mailed on Dec 6 stand as the
  row's whole answer, and no code changes for it. The reason: they showed each state as the built page drew
  it and no fault was found in them; the one state not reached by a hand-set tape (a chest of source war)
  stays named as not reached.
- My two flash picks ride as working picks until the lead rules them (his word of Dec 8).
