# The picks whose words name no source

Made by `node tools/picks-unnamed.mjs --write` from the picks `npm run picks` gathers: 2319 picks in 496 files on the tree it was made on. A ROUGH list, by patterns of letters: a row is a place to look, never a fault by itself. Do not edit it by hand: mend the comment and run the command.

A pick stands here when its own words name NONE of four things: a file (by a name with its ending, or a path under a folder of the repo); a line (`l.45`, `line 45`); a numbered place (rule 3, section 4, row 2, a card or ruling with its number, a lettered number such as M6, R89 or LR430, a named rev or order such as BUILD-55 or CONTRACT 3C); a mail, ruling, order, ask or pick with whose it is or with its date. A pick that names any one of the four is not here, whatever else it lacks.

Each row is the file, the line and the pick's words as `npm run picks` writes them; under it, what was missed, what the words say in the place of a source, and one of three marks. An owner's rows stand with NOTHING NEAR first, then MAYBE NAMED, then NAMED ABOVE. NAMED ABOVE: the pick's own comment names a source above it (the build's habit: the comment cites the line, then the pick follows), or the words point back ("the same line") and a comment near above names one, or the pick of the same number names one: most likely a false row. MAYBE NAMED: a comment within 12 lines above names a source, or the same comment names a file or folder of code alone, or (where the words point back) the nearest comment above that names any, or (where the words say "the card", "the contract" and the like) the file's head names a file; it may be this pick's or another's: read before a builder is sent. NOTHING NEAR: no source was found beside it.

342 picks of 2319 name no source: 189 NAMED ABOVE, 110 MAYBE NAMED, 43 NOTHING NEAR.

| Owner (by folder) | rows | NAMED ABOVE | MAYBE NAMED | NOTHING NEAR |
| --- | ---: | ---: | ---: | ---: |
| bodies_builder (Q3) | 8 | 4 | 4 | 0 |
| boss_builder (J) | 33 | 27 | 5 | 1 |
| boss_roles_builder (J2) | 15 | 14 | 1 | 0 |
| capture_replay_builder (I) | 12 | 3 | 5 | 4 |
| cards_chests_builder (E) | 4 | 3 | 1 | 0 |
| contract_builder (A) | 1 | 1 | 0 | 0 |
| core_math_builder (core, S1) | 9 | 4 | 1 | 4 |
| effects_painter (Q7) | 43 | 6 | 19 | 18 |
| elites_builder (D2) | 3 | 2 | 1 | 0 |
| enemies_builder (D) | 32 | 29 | 2 | 1 |
| floors_builder (Q2) | 7 | 3 | 2 | 2 |
| giants_painter (Q3B) | 12 | 8 | 4 | 0 |
| knight_painter (Q4) | 6 | 3 | 1 | 2 |
| lords_builder (L1, L2) | 37 | 21 | 12 | 4 |
| marks_painter (Q6) | 10 | 6 | 4 | 0 |
| no owner read: src/sim/ | 1 | 1 | 0 | 0 |
| no owner read: src/world/ | 1 | 0 | 1 | 0 |
| no owner read: tools/ | 1 | 1 | 0 | 0 |
| no owner read: tools/lib/ | 1 | 0 | 1 | 0 |
| phase1_mapper (R1) | 4 | 2 | 1 | 1 |
| pipeline_builder (DATA) | 2 | 1 | 0 | 1 |
| rider_field_builder (B) | 17 | 13 | 4 | 0 |
| riders_builder (H) | 17 | 3 | 12 | 2 |
| sandbox_prober (K1) | 6 | 3 | 3 | 0 |
| scene_builder (F) | 28 | 15 | 13 | 0 |
| screens_app_builder (G) | 21 | 10 | 8 | 3 |
| sheets_builder (Q1) | 1 | 0 | 1 | 0 |
| tools_builder (T1) | 6 | 5 | 1 | 0 |
| weapons_builder (C) | 4 | 1 | 3 | 0 |

The owner is read from the file's folder (kit/PROGRESS.md, Running agents; work/PHASE-2-MAP.md 3.1): a test is its module's owner's; "no owner read" is a file no row of the tool's table fits.

## bodies_builder (Q3) (8: 4 NAMED ABOVE, 4 MAYBE NAMED, 0 NOTHING NEAR)

- `src/world/bodies/dev/ring-way-still.mjs` l.28: PICK (the lead's "the Boar Raider elite or the Gargoyle Hound elite ..., your pick"): the Boar Raider elite, the first elite a rider meets.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: a comment near above, l.26, names dev.ts
- `src/world/bodies/ice.ts` l.484: PICK: the ice round the stand-in's disc, the box's middle the item's place and its sides the item's diameter (the scene draws a stand-in round its place by its radius; the plan gives the ice no size).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). MAYBE NAMED: the same comment, l.483, names regular.ts
- `src/world/bodies/ice.ts` l.611: PICK, as frozenMarkOf's: round the disc of the item's radius at the item's place.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: the same comment, l.609, names regular.ts
- `src/world/bodies/lord.ts` l.242: PICK, to undo: the first key alone where `stateSince` is absent.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: the same comment, l.242, names src/sim/boss/lords/frame.ts
- `src/world/bodies/clip.ts` l.330: PICK (the plan eases the attack's clips by name and no other): a loop, an arrival, a hit and a death travel `ease-in-out` from key to key as a recovery does, a loop from its last key round to its first; the last key of an arrival, a hit, a strike and a death travels nowhere (the clip ends by a cut or by the body's going).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.329, names l.63
- `src/world/bodies/ice.ts` l.599: PICK until it is listed): one item `status`, `thawed`, right after a living body, from the first tick `frozen` is gone from its Enemy.shown and for thawTimes().ticks ticks: `id` the body's; `x`, `y` the body's shown place AT THE THAW'S TICK (the ice falls where it stood); `x2`, `y2` the body's shown place in this picture; `size` its radius; `facing` its; `t` the share of the thaw's life that is spent; `flags` the body's, and the bit `reduceMotion` while the option is on. None for a dead body, none for a body held anew.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.599, names kit/REQUESTS.md
- `tests/world/bodies/flash-out.test.ts` l.37: PICK: a name that no longer holds one is NOT a fault here (a red for a kept promise would stop the union); the round after takes such a name off. The knight's two (`rider`, `mount-destrier`) stood here until his 25 left in this same change (agent/world-rider-26 170d2632): they are read as any part now, and the destrier's frost frames are kept BY MEASURE (their pictures are not the rule's shape of their plain frames, their boxes not the plain frames' own).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the rule's"). NAMED ABOVE: the same comment, l.36, names lead's word
- `tests/world/bodies/outline-judge.test.ts` l.67: PICK: packed as he is, a row of the Phase 3 look list.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.64, names kit/addenda/027-the-outlines-pale-line.md, T48

## boss_builder (J) (33: 27 NAMED ABOVE, 5 MAYBE NAMED, 1 NOTHING NEAR)

- `src/sim/boss/beat.ts` l.871: PICK (the land cards' "open ... from that hit" name no place the loop is taken up at; as the pick of the Warlord's standard): what the stand broke off is over, and what follows it follows the stand.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("name no"). NOTHING NEAR
- `src/sim/boss/breaker-la1.ts` l.92: PICK (the card's "Happens" line): the turn is counted from where the rider is when the rest or the recovery begins. The swing from the locked aim of the attack just played is not counted, or every Charge that ran past the rider would trip the Ogre by itself.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the card's"). MAYBE NAMED: the file's head, l.2, names game-plan/boss-cards/LA1-borderland-keep.md
- `src/sim/boss/breaker-la5.ts` l.93: PICK (the same line, "1.5 to 3.5 L off the ... flank", names no point the two distances are counted from): they are counted from the Ettin's middle, as the Shockwave ring's and the chunks' "from the Ettin" of the same line are, and the rider is inside while his middle is. To undo: add the body's radius to both.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("names no"). MAYBE NAMED: a comment near above, l.85, names breaker-la3.ts
- `src/sim/boss/breaker-la7.ts` l.147: PICK (no line names a stone that lands on a solid prop): where a solid leaves it no room the Boggart keeps its stone in hand and no stone stands in this loop. To undo: the line.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"). MAYBE NAMED: a comment near above, l.135, names l.56
- `src/sim/boss/marksman-la2.ts` l.137: PICK (the card names no case for a fan of fewer lines than the stakes' count, or for two end points nearer than a stake is across): the plain fan.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). MAYBE NAMED: the same comment, l.134, names marksman.ts
- `src/sim/boss/marksman.ts` l.962: PICK (the same line names no side of the circling): the side it keeps in its bag; where the ring wall is in its way it goes along the wall, and it turns about when the wall stops its stride.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("names no"). MAYBE NAMED: the same comment, l.961, names role.ts
- `src/sim/boss/bombardier-la3.ts` l.205: PICK (the card names no case of a warning taken off before it vents, a Rise again): that pocket is inert again, as one that never warned.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.203, names l.88
- `src/sim/boss/bombardier-la4.ts` l.40: PICK (the card names no way a husk holds still, and a helper's steps are the enemies' own): the contract's own word for a body that "neither moves nor attacks" (Enemy.stunUntil), raised to the tick of its burst. That word is the weapons' to write by the contract's line; a door of the role's to hold a helper would take its place.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.37, names l.100
- `src/sim/boss/bombardier-la4.ts` l.202: PICK (the card names no case of a husk the knight kills): its ring stands and bursts as it was told.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.201, names l.102
- `src/sim/boss/bombardier-la8.ts` l.237: PICK: no attack of the loop begins while a haul-back is under way; he stands where he is, not open, and is asked again on the next tick. A snag while he stands so (the role asks `staggers` on no tick of a stand) is given its open stand here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.236, names l.106
- `src/sim/boss/bombardier.ts` l.1306: PICK (the ruling names no measure of "open"): a way is open as far as its body goes straight along it from the spot before the ring's wall, a map's wall or a solid prop stops it (straightRun). The rider is no part of the measure: what his body does to its run is the frame's and the rider's, not this role's.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.1303, names l.412
- `src/sim/boss/bombardier.ts` l.1309: PICK (the ruling names no moment the way is chosen): on the first tick of its run, after the wind-up, by the props that stand then; the way is kept to the run's end.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.1303, names l.412
- `src/sim/boss/breaker-la1.ts` l.119: PICK (the same line, "has to turn more than 90 degrees within 1.0 s"): the turn is the net turn of the window, one way less the other, not the sum of both ways.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"). NAMED ABOVE: a comment near above, l.107, names l.37
- `src/sim/boss/breaker-la6.ts` l.153: PICK (the cue's words name a lane that hisses hot, and none that is laid cooling after a shatter): it is said for a crack that burns. To undo: the condition.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.152, names game-plan/sound/cues.tsv, B251
- `src/sim/boss/breaker-la6.ts` l.167: PICK (the same words name no time for that cooling): a crack that burns stops hurting on this tick and cools from it for `behemoth.plate_cool_s`, as one whose hot time ran out.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same words"); says a text is silent ("name no"). NAMED ABOVE: the same comment, l.166, names l.29
- `src/sim/boss/index.ts` l.671: PICK (the same line names "the front edge of the body" and no radius): the edge is the hurt radius from the centre.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"). NAMED ABOVE: the same comment, l.670, names ENEMIES-bosses.md, l.153
- `src/sim/boss/index.ts` l.1664: PICK (the same line gives the depth and no shape): a round body, half the depth its radius, on the body's own centre and kept inside the lane's two ends; a tick hurts on the ground it swept. With the card's numbers the depth is the lane's width, so it fills the lane and never leaves the shape that was told.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); names a text by "the" ("the card's"). NAMED ABOVE: the same comment, l.1662, names l.155
- `src/sim/boss/index.ts` l.1912: PICK (the 'step' answer names no place to turn to): the copy is the mark the enemies laid for this body, a hazard of owner 'enemies' whose ownerId is the body's and that is not spent; the first of them in the list, and no turn where there is none. To undo: drop the turn; the body turns with its first stride.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"). NAMED ABOVE: the same comment, l.1909, names ENEMIES-behaviours.md, l.596
- `src/sim/boss/index.ts` l.1931: PICK (LandRuleEnd.blocked, "True for a rush that a solid or a root stopped short of its lane's end"; a giant's lane is cut at its lock by the wall and the solids, lungeFrom, and nothing stops its lunge after that): blocked where the lane locked shorter than its card's length. To undo: `blocked: false`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.1927, names R89
- `src/sim/boss/index.ts` l.1985: PICK (the card names no place of the ring but the lane's end): its centre is where the body stops, the end of the lane as it was told, cut by the wall or a solid where the lane is.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.1984, names l.650
- `src/sim/boss/index.ts` l.1987: PICK (Hazard.liveAt is the tick a hazard first hurts, and the ring hurts a run's time after its fill is whole): `tellAt` is the tell's first tick and `liveAt` the run's last; the tick its fill is whole, the lane's `liveAt`, is in its own bag under `fullAt` for the drawer.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.1984, names l.650
- `src/sim/boss/index.ts` l.2074: PICK (the card names a later lane that leaves no way out, and none that the wall or a solid leaves no run of): that lane is cancelled the same way.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.2071, names l.641
- `src/sim/boss/index.ts` l.2448: PICK (the same line names no measure): the run ends where the Ogre's body, by its own radius as every ground body's, meets the solid; the ring wall's end stays measured from its front, as built. The radius is less the arithmetic's own width, so that a body that leans on a solid may charge away.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("names no"). NAMED ABOVE: the same comment, l.2447, names LR71
- `src/sim/boss/index.ts` l.3052: PICK (the card has no Timeline; "drives the ram into the ground at the end: the end ring hurts, Heavy, 0.15 s. Recovery, 1.2 s"): the ring's time follows the run and the recovery follows the ring's time.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("has no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.3051, names l.650, card G3
- `src/sim/boss/index.ts` l.3123: PICK (the same card): a trip in the recovery of the loop's last attack is followed by the loop's own opening, as the loop has no rest there to use up.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same card"); says a text is silent ("has no"). NAMED ABOVE: a comment near above, l.3112, names card B2
- `src/sim/boss/index.ts` l.3388: PICK (the same line names what becomes of the coins and not of the marks it laid): every mark of the boss is spent on the tick it leaves, as at a death.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"). NAMED ABOVE: the same comment, l.3386, names kit/addenda/012-sizes-and-lengths.md, addendum 012
- `src/sim/boss/marksman-la2.ts` l.213: PICK (the card names no case of a crossing shot that lands on the rider): it cuts as well.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.210, names l.61, M2
- `src/sim/boss/marksman-la3.ts` l.123: PICK (the card names no case for a line shorter than the disk is across, the bow hard against the wall it shoots at): no ring, the plain fan.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.121, names l.58, M1
- `src/sim/boss/marksman-la3.ts` l.132: PICK (the card names no case for a wall that is not the two volleys' count of lines): the kit's wall.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.130, names l.55
- `src/sim/boss/marksman-la5.ts` l.197: PICK (the card names no case of a line taken off before its flight is over: a Rise again spends his marks, a shard that grazed the knight is spent with its pair): a shard whose hazard is spent or gone flies no more and reaches nobody.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.194, names game-plan/sound/cues.tsv, l.536, B224
- `src/sim/boss/marksman.ts` l.574: PICK (the same line names no rule of the swing of the two): the lines beyond the gap swing by one angle and keep their spacing.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("names no"). NAMED ABOVE: the same comment, l.569, names l.349
- `src/sim/boss/role.ts` l.548: PICK (the same line names no rule of the curve): it rides straight away from the rider; where that stride would carry it into the wall it rides along the wall instead, to the side its way from the rider leans. Along the wall it keeps the side it rides to, and turns back only when the rider is more ahead of it than beside it: when its way from him leans against its ride by more than it leans out to the wall. So a rider who comes straight at it does not pin it where the wall is farthest from him: it breaks along the wall, and it neither stands nor dithers there. With a footing the solid props are rounded (roundSolids), and on a walled map a wall of the map is a wall to it as the ring's is: it rides along the one its way presses on harder, and from the one on along the next in their corner. With none (a reckoning of the bare ring) the answer is as it ever was.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("names no"). NAMED ABOVE: the same comment, l.545, names ENEMIES-bosses.md, l.541
- `tests/sim/boss/bombardier-la7.test.ts` l.253: PICK of the signature's file: the knight rides over a bud when his middle is inside its circle, the rim counted.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.253, names l.109

## boss_roles_builder (J2) (15: 14 NAMED ABOVE, 1 MAYBE NAMED, 0 NOTHING NEAR)

- `src/sim/boss/runner-la2.ts` l.192: PICK (the first case, "within his 2.4 L"): from his middle to the middle of the clear disk, by a straight line no solid of the state's list stands in (the rings are not solid in the tell).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: the same comment, l.188, names runner.ts
- `src/sim/boss/runner-la2.ts` l.103: PICK (the ruling's "fits round that end" names no place): the clear disk lies on the row's line, past the inside end, its rim on the end disc's rim: the nearest place a rider rounds the end by.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling's"). NAMED ABOVE: the same comment, l.101, names l.168
- `src/sim/boss/runner-la2.ts` l.228: PICK (the role's `hit` tells no place of the blow, WAITS): the blow comes from where the rider is.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no place of the blow"). NAMED ABOVE: the same comment, l.226, names l.169
- `src/sim/boss/runner-la5.ts` l.76: PICK (the card names no place the loop is taken up at): what the slash broke off begins again after the stall.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.74, names LR32
- `src/sim/boss/runner-la6.ts` l.176: PICK (the cue is one chime, and a trail's puddles harden on one tick): one chime a trail, said for its first puddle that hardens into coins; a puddle that cools to slag chimes nothing. To undo: the condition.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.174, names l.158, B267
- `src/sim/boss/runner.ts` l.198: PICK (the line names the three stretches and no case beside them): the word is said only where that very stretch runs. An opening that follows a Knife Flick played in the gore's place, a rest that a signature's beat takes, and every other rest and opening say none, and the phase is the pose there as before.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("as before"); names a text by "the" ("the word"). NAMED ABOVE: the same comment, l.195, names kit/REQUESTS.md
- `src/sim/boss/runner.ts` l.786: PICK (the cue's row names no tick of the rest or of the opening): the tick each begins, once.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"). NAMED ABOVE: the same comment, l.785, names LA3-blighted-mire.md, l.155
- `src/sim/boss/runner.ts` l.1003: PICK (the cards' When name no points the ranges are measured between; the frame's pick for the Giant Hook): from middle to middle, but for the Cart Fishtail, measured from the cart.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("name no"); names a text by "the" ("the cards"). NAMED ABOVE: the same comment, l.1000, names l.136
- `src/sim/boss/skylord-la5.ts` l.131: PICK (the role's `hit` tells no place of the blow, WAITS): the blow comes from where the rider is.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no place of the blow"). NAMED ABOVE: the same comment, l.129, names l.107
- `src/sim/boss/skylord-la6.ts` l.116: PICK (no line says what a slab is where the data names no `ember_wyrm.slab_break_hits`): a slab that can not break is no target; a weapon is not drawn to what it can not shatter.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"); names a text by "the" ("the data"). NAMED ABOVE: the same comment, l.114, names card S2
- `src/sim/boss/skylord-la7.ts` l.122: PICK (the role's stand ends inside the role's own tick, after this seam was asked): the fan is said where the cloud is taken away, on the first tick the search is seen to be over: the tick after the stand's last. A search broken off (a Rise again) ends the same way: the cloud goes and the fan is said. To undo: the call.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.120, names l.141, B317
- `src/sim/boss/skylord-la8.ts` l.210: PICK (the cue begins at the pose of the reach, which the Seraph takes whether or not it can lift the head, and names the hover only as the time the hum is held through): it is said on the tick the Seraph comes for its head in the rest after a Head Drop, with the knight near the head or far from it. To undo: say it in the branch of the hover alone.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.209, names B388
- `src/sim/boss/warlord-la5.ts` l.217: PICK (the role's `hit` tells no place of the blow, WAITS): the blow comes from where the rider is.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no place of the blow"). NAMED ABOVE: the same comment, l.214, names l.133
- `src/sim/boss/warlord-la7.ts` l.129: PICK (the role's stand ends inside the role's own tick, after this seam was asked): the creak is said on the first tick the standard is seen to lie no more by the topple (WarlordOwn.staggered): the tick after the stand's last. A topple broken off (a Rise again) ends the same way. To undo: the call.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.128, names l.169
- `src/sim/boss/warlord.ts` l.1142: PICK (the ruling's "when it was planted"; the ask names the tick the body is made and "a standard raised again takes the side he faces then", and the body lives on through the Roar, the Muster Line and a topple): it takes its side on the tick it comes to stand planted, each time: the tick its body is made, each planting after it was held up, and the tick it stands again after it lay. What the part keeps for it is one word in its own bag, `stands`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling's"). NAMED ABOVE: the same comment, l.1136, names E4, painter's ask

## capture_replay_builder (I) (12: 3 NAMED ABOVE, 5 MAYBE NAMED, 4 NOTHING NEAR)

- `tools/playproof.mjs` l.903: PICK (a property of the proof, no number of the game): the proof waits one picture frame after each touch event. The browser hands a finger's move to the page with its next picture frame, not when the event is sent (measured: without this wait the page took 72 of 247 moves).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `tools/playproof.mjs` l.998: PICK: how many steps the page may take in one call while the state-reading rider has nothing to send.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `tools/playproof.mjs` l.1000: PICK: how far a heading the page took may lie from the rider's and still count as his, in units of the steering grid. It is counted for the report only.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `tools/playproof.mjs` l.1016: PICK: how many times running the rider may give one answer on one screen before the proof says the page does not take it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `tests/capture/replay.test.ts` l.232: PICK (the contract's CONTRACT OPTIONS names the input and no moment for a test of it): the step after the Pause, as from Settings, and the other of what stands.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the contract's"). MAYBE NAMED: the file's head, l.1, names kit/07-QUALITY-BAR.md
- `tools/playproof.mjs` l.161: PICK: G named no Resume control; the first control of Pause whose id holds the word.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the word"). MAYBE NAMED: a comment near above, l.150, names tests/capture/playproof-ride.test.ts
- `tools/playproof.mjs` l.222: PICK (no line of the plan turns a heading into keys; a property of the proof, no number of the game): the nearest of the eight ways the four keys can hold, whatever the tilt.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: the file's head, l.1, names tools/playproof.mjs
- `tools/playproof.mjs` l.779: PICK (the plan's reference shapes give the wide window no touch; the proof's pairs ask for touch on every window): a finger needs a screen that takes one, so the page of a touch pair is opened with touch and the window stays the named one, with or without touch.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan's"). MAYBE NAMED: the file's head, l.1, names tools/playproof.mjs
- `tools/playproof.mjs` l.1406: PICK (no line of the plan; the riders of the build are bots/'s): its numbers (a new way each second, a card of each hand, one Pause) are the proof's own and no number of the game; it plays only with --fake or --hand-rider.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: the file's head, l.1, names tools/playproof.mjs
- `src/capture/game-interface.ts` l.37: PICK (the same line asks for a call to "go to a tick of it" and names no clock): toTick counts on the steps taken (the tick of an input) unless the caller names the world tick or the wave clock.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("names no"). NAMED ABOVE: the same comment, l.36, names kit/05-ARCHITECTURE.md, l.112
- `tools/playproof.mjs` l.381: PICK (the same ruling, "so the gate can fail PLAY on a count above 0 from Phase 2"): the counts are said in the route's line and kept in the record; they fail no route here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same ruling"); names a text by "the" ("the gate"). NAMED ABOVE: the same comment, l.379, names point 3, lead's ruling
- `tools/playproof.mjs` l.451: PICK (the same ruling names --gate 2 and not --gate 1): the two limits hold under --gate of either phase, the two being one ride list (GATE_PHASES, above).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same ruling"). NAMED ABOVE: the same comment, l.448, names lead's ruling

## cards_chests_builder (E) (4: 3 NAMED ABOVE, 1 MAYBE NAMED, 0 NOTHING NEAR)

- `src/sim/cards/index.ts` l.54: PICK (the contract's stats.levelByMinute names no writer): written here at each level-up, by the clock's minute; a minute with no level-up is filled with the level held before it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the contract's"). MAYBE NAMED: the file's head, l.1, names work/PHASE-1-MAP.md
- `src/sim/cards/hand.ts` l.26: PICK (the contract does not say who writes build.closed): both are read, so a parent is closed whether the weapons module wrote it there or only put the fusion in its slot.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("does not say"); names a text by "the" ("the contract"). NAMED ABOVE: the same comment, l.25, names l.53, rules D4
- `src/sim/cards/index.ts` l.19: PICK (the contract's gainXp takes "amount, source" and does not say which side multiplies): every other source is given raw and multiplied here by build.derived.xpMult.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("does not say"); names a text by "the" ("the contract's"). NAMED ABOVE: the same comment, l.18, names l.41, rules C5
- `src/sim/chests/index.ts` l.75: PICK (the contract's ChestSource says `war` and not which Runner was caught): read from the level ridden, by the data's levels: a level whose Runner fight is in its stronger form. A level holds one Runner at most.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the contract's"). NAMED ABOVE: the same comment, l.73, names rules D1

## contract_builder (A) (1: 1 NAMED ABOVE, 0 MAYBE NAMED, 0 NOTHING NEAR)

- `src/sim/contract/streams.ts` l.14: PICK: the ruling asks for the switch and names no stream; a waived hit is decided inside the rules, so it needs a stream of the rules. It is never drawn in a run started from a screen.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.13, names ruling O10

## core_math_builder (core, S1) (9: 4 NAMED ABOVE, 1 MAYBE NAMED, 4 NOTHING NEAR)

- `src/core/math.ts` l.526: PICK 3
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 3"). NOTHING NEAR
- `src/core/math.ts` l.527: PICK 3: the whole part toward zero
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 3"). NOTHING NEAR
- `src/core/math.ts` l.559: PICK 4
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 4"). NOTHING NEAR
- `tests/core/math.test.ts` l.129: PICK 1
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 1"). NOTHING NEAR
- `tests/sound/count.test.ts` l.120: PICK, in the report.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: the same comment, l.120, names src/sim/boss/index.ts
- `src/core/math.ts` l.35: PICK 1 sin, cos, tan of |x| >= 2^52 (4.5e15) give NaN. Such an angle is a fault of the caller, and a NaN is seen where a wrong but tidy number is not. (Math gives a number there.)
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 1"). NAMED ABOVE: the same comment, l.25, names P1
- `src/core/math.ts` l.37: PICK 2 pow uses powInt for a whole exponent of |n| <= POW_INT_MAX = 3 (x * (x * x): worst case 1 ulp, 1.5 with the division of a negative n); a larger whole exponent takes the general path, which is more exact. powInt itself takes any whole n.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 2"). NAMED ABOVE: the same comment, l.25, names P1
- `src/core/math.ts` l.40: PICK 3 powInt of an n that is not whole takes its whole part toward zero; of an n that is not finite, NaN.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 3"). NAMED ABOVE: the same comment, l.25, names P1
- `src/core/math.ts` l.41: PICK 4 pow(x, 0.5) is Math.sqrt(x) for a finite x > 0 (correctly rounded).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 4"). NAMED ABOVE: the same comment, l.25, names P1

## effects_painter (Q7) (43: 6 NAMED ABOVE, 19 MAYBE NAMED, 18 NOTHING NEAR)

- `src/world/effects/dev/dev.ts` l.336: PICK of the sheet (no body is painted for the Badger): the paw that throws stands this many of a boss's body radii over his ground point.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/dev/still.mjs` l.1167: PICK of the sheet: the first step alone in its own still; in the still of the flights one moment while it settles and two settled, far enough apart that no tail lies over the missile behind it
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/mutations.ts` l.60: PICKS of the trail's look, every one a share: no length or time of the game stands here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/mutations.ts` l.237: PICKS of the fit of the two shapes of one tick: shares.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/mutations.ts` l.243: PICKS of the storm line's sparks: shares and a count.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/mutations.ts` l.291: PICKS of the holy line's wings.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/mutations.ts` l.338: PICKS of the blight line's puff: shares and a colour.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/open.ts` l.56: PICKS of the Fireball's look, every one a share (of the blast's life, of its radius): no length or time of the game stands here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/open.ts` l.122: PICKS of the Frost Horn's look: shares.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/open.ts` l.163: PICKS of the Iron Bulwark's look: shares.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/open.ts` l.190: PICKS of the Thunder Bell's look: shares.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/open.ts` l.226: PICKS of the Censer's look: shares and a count.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/open.ts` l.298: PICKS of the Blight Curse's look: shares.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/starters.ts` l.37: PICKS of the Lance's look, every one a share (of the thrust's life, of the lane): no length or time of the game stands here. The lane's length and width come from the item.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/starters.ts` l.96: PICKS of the Sunder's burst (the evolved Lance), every one a share of its life or of its radius.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/starters.ts` l.132: PICKS of the Flail's look: shares and counts.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/status.ts` l.42: PICKS of the look, every one a share (of the body's radius, of the mark's size, of a turn, of an alpha) or a colour: no length, speed or time of the game stands here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/effects/steel.ts` l.293: PICK B3 (seen on the still of a giant's tell, Dec 5, 2026: a third of its life in, the glint alone was all but gone): on a big body no ring takes the glint's place, so the glint fades over the spark's WHOLE life; on a regular it is out at `fadeFrom`, where the ring is at its strongest.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK B3"). NOTHING NEAR
- `src/world/effects/dev/dev.ts` l.1472: PICK of the sheet: one life for every blast of his kegs, counted from the Keg Lob's own strike (the end ring of a Fuse Roll is live one tick in the rules)
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the rules"). MAYBE NAMED: the file's head, l.1, names index.html
- `src/world/effects/dev/kegs.ts` l.39: PICK K2: whole turns of the tumble over one flight.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK K2"). MAYBE NAMED: a comment near above, l.37, names l.379
- `src/world/effects/dev/kegs.ts` l.41: PICK K3: the keg drawn this much larger at the top of its arc (nearer the eye) than on the ground.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK K3"). MAYBE NAMED: a comment near above, l.37, names l.379
- `src/world/effects/dev/kegs.ts` l.47: PICK K5: the shadow's paint at the throw and at the landing, as shares of the plan's own shot shadow (`shot_shadow_alpha`).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan's"); bears its own number ("PICK K5"). MAYBE NAMED: a comment near above, l.43, names l.375
- `src/world/effects/dev/kegs.ts` l.53: PICK K6: the fuse's spark, of the keg's width, and its two sizes turn about by the tick (a sputter).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK K6"). MAYBE NAMED: a comment near above, l.49, names ../shots.ts
- `src/world/effects/dev/kegs.ts` l.221: PICK K6 (as draft 1): the flame at the fuse, of the keg's length, its two sizes turn about by the tick.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK K6"). MAYBE NAMED: a comment near above, l.216, names cut.py
- `src/world/effects/kegs.ts` l.52: PICK K0 (no line of the plan says where the keg leaves him): the paw that throws stands this many of a boss's body radii over his ground point (the giants painter's key lob-tell-3, by eye: STATED).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"); bears its own number ("PICK K0"). MAYBE NAMED: a comment near above, l.50, names l.379
- `src/world/effects/kegs.ts` l.54: PICK K2: whole turns of the tumble over one flight (a WHOLE number: the standing keg has a lid and a foot, and it lands on its foot).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK K2"). MAYBE NAMED: a comment near above, l.50, names l.379
- `src/world/effects/kegs.ts` l.56: PICK K3: the keg drawn this much larger at the top of its arc (nearer the eye) than on the ground.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK K3"). MAYBE NAMED: a comment near above, l.50, names l.379
- `src/world/effects/kegs.ts` l.60: PICK K5: the shadow's paint at the throw and at the landing, as shares of the plan's own shot shadow (`shot_shadow_alpha`).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan's"); bears its own number ("PICK K5"). MAYBE NAMED: a comment near above, l.58, names l.375
- `src/world/effects/kegs.ts` l.74: PICK K6: the light's two sizes turn about by this many ticks (a sputter).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK K6"). MAYBE NAMED: a comment near above, l.68, names ruled
- `src/world/effects/kegs.ts` l.92: PICK K9: a lying view shows its next frame after each of this share of one turn of a keg of its own girth (judged moving, on its mark).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK K9"). MAYBE NAMED: a comment near above, l.90, names l.390
- `src/world/effects/mutations.ts` l.474: PICKS of the rot's burst at a death: shares (of the body's box, of the burst's shown life, of an opacity).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: a comment near above, l.462, names assets-src/fx-rot/take3_keys_proof.py
- `src/world/effects/rings.ts` l.38: PICKS of the look, every one a share (of the item's size, of the effect's life, of a turn): no length, speed or time of the game stands here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: a comment near above, l.28, names kinds.ts, lead's ruling
- `src/world/effects/smite.ts` l.41: PICKS of the look, every one a share (of the radius the hit's pieces are painted for, of the spark's life, of the piece's height, of a turn): no length, speed or time of the game stands here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: a comment near above, l.31, names src/scenes/level/kinds.ts
- `src/world/effects/status.ts` l.208: PICKS of the pennant, every one a share (of the overhead mark's size, of the body's radius, of a turn, of a colour's way to another): no length, speed or time of the game stands here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: a comment near above, l.200, names RULED 5
- `src/world/effects/steel.ts` l.77: PICK B4 (seen on the still of Dec 5, 2026, upright phone, a blow from below him: the glint sat between his knees): the side step counts in full across the picture and by this share up and down it, since he stands UP from his ground point and a blow from the near side meets his front, not his feet. So the spark stays on his trunk: between (bigMid - bigSide * bigSideUp) and (bigMid + bigSide * bigSideUp) of his radius above the ground.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); bears its own number ("PICK B4"). MAYBE NAMED: a comment near above, l.71, names src/scenes/level/kinds.ts
- `src/world/effects/swing.ts` l.30: PICKS of the look: shares, a count and a colour. No length, angle or time of the game stands here: the reach, the cone and the strike's ticks come from the card and the item.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the card"). MAYBE NAMED: a comment near above, l.23, names src/sim/contract/types.ts
- `src/world/effects/weapons.ts` l.14: PICKS of the fit, every one a share: no length or time of the game stands here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: a comment near above, l.7, names mail, Dec 3
- `src/world/effects/banner.ts` l.30: PICK (the names are not agreed yet; asked of the scene's builder, Dec 4, 2026): the look `rally` and the shape word `octagon`. To undo: the two words below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.27, names kit/REQUESTS.md, R129
- `src/world/effects/dev/dev.ts` l.428: PICK of the sheet: a rime ring round his heels, well inside his outline); `heelslit` the same small ring with its light.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.427, names ruling, 7:43 AM
- `src/world/effects/index.ts` l.338: PICK (the plan names no time for a mark's own motion): the beat is the time a frozen body stands still, `status_freeze_s`, by name: the stars over it go round once while it lasts.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.337, names game-plan/BALANCE-feel.md, l.161
- `src/world/effects/kegs.ts` l.112: PICK K11 on sheet 6): BOTH of his cures at once: the flash is laid FIRST, under the smoke and the splinters, and in the warm colour alone (no pale core; the spark's picture tinted the warm colour), plain paint of KEGS.flashReduced at most. `over`: as it stood at 9af3c3ea (the smear), and `none`: no flash at all under reduced; the dev page names those two for a sheet's still alone.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK K11"). NAMED ABOVE: the same comment, l.108, names lead's ruling
- `src/world/effects/open.ts` l.311: PICK (no place is named to leave to): the strike alone, on the body, swelling from this share of its painted size to the whole at the middle of its life and back, so that it leaves the body and comes back to it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no place"). NAMED ABOVE: the same comment, l.310, names game-plan/BALANCE-weapons.md, l.102
- `src/world/effects/status.ts` l.200: PICK: the stun's stars (and the painted marks of a status when they are built) hold the middle over the head, in the mark's own size; the pennant stands LAST, on its staff BEHIND the head the way the body looks, its cloth flying backward, so no part of it lies in the middle the others hold. To undo: PENNANT.behind.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no part"). NAMED ABOVE: the same comment, l.200, names RULED 5

## elites_builder (D2) (3: 2 NAMED ABOVE, 1 MAYBE NAMED, 0 NOTHING NEAR)

- `tests/sim/enemies/elites/measure/cleave-rides.mjs` l.9: PICK (the lead's row names "every level that holds a Captain" and no rider for the levels the set does not hold): that rider, because the riders' table says he reaches every level's own end, so every level's Captain is met; a rider of the plan may fall before the Captain's slot.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the lead's row"). MAYBE NAMED: the same comment, l.8, names bots/levels-ride.ts
- `src/sim/enemies/elites/play.ts` l.268: PICK (the three lines say "next cast" on the card's own Recovery): the next cast of that card; the body's other card is not held by it. What a card left on the ground to stay (a pool) is the land's and holds none.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the card's"). NAMED ABOVE: the same comment, l.266, names l.287
- `src/sim/enemies/elites/play.ts` l.1512: PICK (`LandRule.BriarSnagsCap`, "across regulars and elites": the state names no snag): every slow patch of the enemies is a snag but one that says it is an elite's own thing (`own.patch`, the glyph's name). To undo: `patchesInPlay`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"). NAMED ABOVE: the same comment, l.1501, names l.143, CONTRACT 3

## enemies_builder (D) (32: 29 NAMED ABOVE, 2 MAYBE NAMED, 1 NOTHING NEAR)

- `tests/sim/enemies/formation.share.test.ts` l.42: PICK (a raised limit): the ride takes seconds of the machine, not of the game. MEASURED alone on this sandbox: 8.0 s for the three rides of a minute; 10.2 s in a whole npm test (Dec 4, 2026, 2:15 to 2:39 AM MT). The limit is the file's own named one (it was the level's length in steps, read as milliseconds: no number of the machine's of its own); the hand's run of the whole sample has none.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/sim/director/ring.ts` l.63: PICK (the ruling names "the bodies' own spacing" and gives no number): along the arc it is the spacing the count has on the whole ring, never less than a body's width; between two ranks, a body's width. To undo: `spacing` and the rank's radius below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("gives no"); names a text by "the" ("the ruling"). MAYBE NAMED: the file's head, l.1, names BALANCE.md
- `src/sim/enemies/formation.ts` l.332: PICK ("looks for" names no time to look): the Lancer walks straight at the rider, so the rider's share to the side of an axis shrinks with the distance; while that share can still fall within the sideways bound before the near bound is passed (side / along no greater than the sideways bound over the near bound) the body walks on and asks again, and beyond it the formation is denied at once. To undo: `closing` below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"). MAYBE NAMED: the same comment, l.330, names charger.ts
- `src/sim/director/index.ts` l.187: PICK (the plan names "Cap, ordinary" and "Cap during an event" and says no more of which bodies each one counts): the arrivals of the waves and the elites stop at the ordinary cap, counted over every body of the field; only the bodies of an event may take the count past it, up to the event's cap.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("says no"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.187, names BALANCE.md, l.297
- `src/sim/director/index.ts` l.449: PICK (the order names the edge and no place on it; a drawn place has no "nearest" that would not gather every arrival of the top in one corner): on the edge it takes, the place the same share of the way along it as the place drawn lay along the ring's top side, both counted as the clock's hand passes them (the top from the left, the right edge downward, the bottom from the right, the left edge upward), along the part of the edge that lies beside the view, so never above the view's top. `out`: the whole body that far past the edge. An edge is blocked when that place is (`blocked`). To undo: the three places of `along` below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); says a text is silent ("no place"); names a text by "the" ("the order"). NAMED ABOVE: the same comment, l.445, names ENEMIES-elites.md, l.18
- `src/sim/director/index.ts` l.474: PICK (the order names no place on the edge): on an upright edge the place nearest where it left is held to the view's top line, so an elite that left above the view's top comes back beside the view and never above it. To undo: the `Math.max` below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); says a text is silent ("names no"); names a text by "the" ("the order"). NAMED ABOVE: the same comment, l.470, names ENEMIES-bosses.md, l.71
- `src/sim/director/index.ts` l.578: PICK (the ruling says the place moves "to free floor inside" and not where): first into the walls by the shortest way, a body's radius clear of the wall's face, and off a solid as the field moves it (freePlace); then, where that is no legal place either, to the first legal one of the places round it, a body's width farther out at a time on the group's own bearings, the first toward the group's middle. No draw. To undo: the body of `moved` below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.575, names BALANCE.md, l.340
- `src/sim/director/index.ts` l.677: PICK (O1421 names "every body a level can bear" and no reading of a body one cause brings in two forms or two causes bring in one): the key is (body, form), and `by` is the first cause in the order above. To undo: `add`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); names a text by "the" ("the key"). NAMED ABOVE: the same comment, l.673, names levels.json
- `src/sim/director/plan-of-level.ts` l.390: PICK (the ruling, "the rows optional slot if it has one", of a row with two, and of one whose optional slot does not send): the last optional slot that sends; with none sending, the "else". To undo: one line of flockSlot.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.387, names l.649
- `src/sim/director/plan-of-level.ts` l.396: PICK (the ruling, "never the first slot unless it is the only one", says nothing of the block when the first slot is all that is left to give): no slot is given and the block holds one place over its count for the flock's time; the flock does not wait (the ruling). No minute of the game's rows comes to it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.393, names l.646
- `src/sim/director/ring.ts` l.129: PICK (the ruling gives "never faces a wall" no length): the floor is asked a gap's width past the last rank, so that the knight who rides out through the gap has the gap's own width of floor before him. To undo: `far` below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.123, names BUILD-40
- `src/sim/enemies/formation.ts` l.90: PICK (the data holds that name in the plan's table alone, as prose, and names no measure of the card's Strike): it is read as the first length of the Strike, by place. To undo: this place, when the data names it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the data"). NAMED ABOVE: the same comment, l.90, names l.734
- `src/sim/enemies/formation.ts` l.272: PICK ("the nearest clockwise bearing" names nothing it is clockwise of): of the body's bearing to the rider; of two axes as near, the one a clockwise turn from that bearing wins. To undo: the second key of the comparison.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.271, names l.605
- `src/sim/enemies/formation.ts` l.526: PICK (the plan gives the bracket no measure): its shape is the capsule from the file's first centre to its last, of a body's radius. To undo: the shape below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.524, names l.606
- `src/sim/enemies/glamour.ts` l.120: PICK (the seam's four calls are optional, and a module that answers none can never be asked the step): a giant shows a copy only where the module answers the seam's start (ctx.modules.enemies.landRuleStart), so that no copy stands that could only end at the giant's first tell. To undo: the test in `tick`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the seam's"). NAMED ABOVE: the same comment, l.118, names l.596
- `src/sim/enemies/glamour.ts` l.293: PICK ("edge" names the line round a warning; the frame's test of a shape and a disk reads the shape whole): a copy that meets a warning's shape anywhere, on its line or within it, is on its edge. To undo: a test of the shape's outline alone.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.290, names l.594
- `src/sim/enemies/glamour.ts` l.426: PICK (the module gives each body a side at its birth, one of two, and the plan names neither): the side the module wrote is a quarter turn the way the state's angle grows from the movement, the other side a quarter turn back. To undo: the sign below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.424, names l.594
- `src/sim/enemies/index.ts` l.1486: PICK (the order names the edge and no place on it): on the edge it takes, the place nearest where the body stands, an upright edge's held to the view's top line so that it is never above it. An edge is clear when the field gives that place back unmoved (contract 2, freePlace) and the body's circle there lies inside the level's walls (the same test the director's edgeBlocked makes). To undo: the three places below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); says a text is silent ("no place"); names a text by "the" ("the order"). NAMED ABOVE: the same comment, l.1484, names lead's reading
- `src/sim/enemies/index.ts` l.1859: PICK (no line says where the promised child goes when that place lies past the wall): it is brought straight toward the ring's middle until its circle touches the wall from inside, and from there on the same way to the first place the field leaves free (freePlaceAlong, "moved straight toward the ring's middle to the first place where one may"). To undo: `return null`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"). NAMED ABOVE: the same comment, l.1856, names BUILD-55
- `src/sim/enemies/skirmisher.ts` l.199: PICK (the contract holds no mark apart from a hazard): a line is a hazard that is spent on the tick its tell ends, so it is drawn as a tell and never hurts; the shots are laid at the release.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("holds no"); names a text by "the" ("the contract"). NAMED ABOVE: the same comment, l.198, names l.244
- `tests/sim/enemies/formation.giant.loop.test.ts` l.21: PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.20, names lead's rule
- `tests/sim/enemies/formation.giant.test.ts` l.23: PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.21, names lead's rule
- `tests/sim/enemies/formation.share.test.ts` l.28: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 10,160 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.26, names lead's rule
- `tests/sim/enemies/formation.share.ts` l.54: PICKS of the Hooks: - "the share of completed Hooks" is read over the Hooks of the file's carriers alone (the sentence opens "For Acolytes"); the Hooks of other bodies are counted beside (hooks.others). To undo: `carrier` below. - the Hooks of every minute are in it, as the files are.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.48, names l.535
- `tests/sim/enemies/formation.share.ts` l.137: PICK: the last of them on which the director sends files (the most bodies taught). To undo: this function.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.135, names BUILD-34, asks, Dec 3
- `tests/sim/enemies/formation.test.ts` l.28: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 160 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.26, names lead's rule
- `tests/sim/enemies/glamour.giant.loop.test.ts` l.23: PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.22, names lead's rule
- `tests/sim/enemies/glamour.giant.test.ts` l.28: PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.26, names lead's rule
- `tests/sim/enemies/glamour.hold.test.ts` l.28: PICK (no line of the plan): the least the rule names for a bed that reads the data. A limit of the clock only: no rule of the game reads it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.27, names lead's rule
- `tests/sim/enemies/glamour.hounds.test.ts` l.27: PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.26, names lead's rule
- `tests/sim/enemies/glamour.test.ts` l.24: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 50 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.22, names lead's rule
- `tests/sim/enemies/glamour.weapon.test.ts` l.32: PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.31, names lead's rule

## floors_builder (Q2) (7: 3 NAMED ABOVE, 2 MAYBE NAMED, 2 NOTHING NEAR)

- `tests/world/floors/props.test.ts` l.163: PICKS of this test (no plan line gives a tolerance): a tenth of a device pixel on the phone for the edge as a whole; a quarter for any one place on its rim.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `tests/world/floors/solids.test.ts` l.194: PICK held: no wall is turned from its painting by more than a fifth of a quarter turn
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/floors/look.ts` l.179: PICK of the floors' builder: a burst as short as a hit's flash, and a wreck that is fading for half the show, so that the loot it dropped is not hidden for long.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: the same comment, l.178, names src/contracts/world.ts
- `tests/world/floors/reading.test.ts` l.66: PICKS: the least share of each planted seam, and of the four together, that shows the bare base (no decal's faintest rim over it).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: a comment near above, l.64, names lead's order
- `src/world/floors/look.ts` l.171: PICK of the floors' builder.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.168, names kit/03-METHOD.md, l.131
- `src/world/floors/look.ts` l.190: PICK of the floors' builder: a little wider than the stone, so that it darkens the grass at its foot and is not seen as a shape of its own.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.190, names game-plan/BALANCE-feel.md, l.216
- `src/world/floors/look.ts` l.260: PICK, by eye: a worn pale threshold, paler than the band and duller than the pale cue) at `openAlpha`. - `bars`: barred, `count` pale bars across the wall, each `share` of its step wide, and one pale rail along the wall, `railL` thick. By eye: iron seen from above, as the map wall's gate reads (WALL_LOOK.gate). - `leaf`: unbarred, the two leaves swung outward from the posts, each `share` of half the gap long, `turn` radians from the wall, `thickL` thick with a pale core of `coreShare`. They lie outside the ring alone.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"). NAMED ABOVE: the same comment, l.252, names BUILD-57

## giants_painter (Q3B) (12: 8 NAMED ABOVE, 4 MAYBE NAMED, 0 NOTHING NEAR)

- `src/world/bodies/big/badger.ts` l.189: PICK (no line times the two): each stands one key of the entry (`boss_entry_key_s`); the sit holds what is left. To undo: another time here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"). MAYBE NAMED: the same comment, l.189, names bombardier.ts
- `src/world/bodies/big/fox.ts` l.195: PICK: the first key stands one hold; then he gallops, the boar's eight keys under the riding clip, since one key carried across the ring would slide; the third key is the word `gone`, the tick he is through. The second key, "the boar's full Sprint", is the gallop itself and is not laid: named in the report.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the word"). MAYBE NAMED: the same comment, l.194, names runner.ts
- `src/world/bodies/big/index.ts` l.274: PICK (the seam's words name "the picture a body is drawn as on the tick of its death"; a giant and a boss hold, through the hitstop, the pose of the tick they died, whichever it was, and the first death key follows it): the box is the first death key's, as for the small bodies, so one box answers every death of a body. NULL for a look and form no big body has, for a body that waits for its pack (WAITING), for a part that has no death of its own (the Warchief's standard: the rules fade it with its boss), and while the pack is not entered or holds no such key. NOT IN THE BOX: an elite's rim and ring, and the contact shadow. Reads the register's frames and changes nothing.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("has no"); names a text by "the" ("the seam's words"). MAYBE NAMED: the same comment, l.272, names big.ts
- `src/world/bodies/big/warchief.ts` l.122: PICK (the card orders the two poses of the raising and times neither): the heave holds; the stamp that plants it stands the last `boss_flinch_s` of the raising, the plan's one time of a body off its feet.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the card"). MAYBE NAMED: the file's head, l.1, names game-plan/boss-cards/LA1-borderland-keep.md
- `src/world/bodies/big/badger.ts` l.58: PICK: three keys are painted (a keg hoisted, a keg set down, the crouch), so the five poses before the crouch are a keg set down and a keg hoisted in turn, three set down for the card's four. To undo: one take of the four drops. - Powder Ring, strike, "it cowers in the safe middle": the tell's crouch. Its recovery, "straight into the opening pose, first a cough, then soot shaken off, then the sit": the first poses of the opening. - Hold Still, "3, the yelp, paw flung open, the keg falling; 4, shaking the singed paw, held and breathing as the opening pose; 5, it relights the match": the relight is the entry's third, where he blows on the match. - The throws of a Keg Lob: the follow-through of the keg just thrown, then the three poses of the next keg's tell.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the card's"). NAMED ABOVE: the same comment, l.54, names l.97
- `src/world/bodies/big/badger.ts` l.170: PICK (no line times the four poses within a gap): they split it evenly; after the last keg the follow-through is held, breathing, into the strike.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"). NAMED ABOVE: the same comment, l.167, names l.85
- `src/world/bodies/big/big.ts` l.397: PICK (the line names the freeze and not its picture): the pose the body had on that tick.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.396, names ENEMIES-bosses.md, l.223
- `src/world/bodies/big/ogre.ts` l.36: PICK (the same line names one travel pose; held for the whole lane the Ogre slides, the fault the lead named on Dec 3, 2026, 4:34 AM MT): where the part holds more than two strike keys, the keys before the last are the steps of the run (the clip table's row Move: near step, rise, far step, drop) and loop at `poseRate` poses a second until the impact. To undo: a part with two strike keys shows the one travel pose again.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"). NAMED ABOVE: the same comment, l.33, names l.31
- `src/world/bodies/big/ogre.ts` l.61: PICK (the line orders the keys and times none): each key but the held one stands `boss_flinch_s`, the plan's one time of a body thrown off its feet, so three steps run faster than its walk and the knee is down for more than half of the opening; the fourth holds what is left; the fifth ends with the opening. To undo: name another time in `quick`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan's"). NAMED ABOVE: the same comment, l.58, names l.38
- `src/world/bodies/big/plan.ts` l.211: PICK (no line gives a boss's run a rate of its own): the regular's rate at the gait Run, as the walk's and the charge's above; in a burst the Sprint's (bossChargePoseRate).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); says a text is silent ("no line"). NAMED ABOVE: the same comment, l.210, names game-plan/boss-cards/LA1-borderland-keep.md, l.158
- `src/world/bodies/big/standard.ts` l.69: PICK (the card: "At rest the banner ripples and the skull's jaw rattles", no rate): each key stands the longest a boss's picture may stand still (`boss_max_still_s`, the time the Warchief's own rest gives each of its keys). To undo: another time here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the card"). NAMED ABOVE: the same comment, l.68, names assets-src/body-la1-warchief-standard/RECIPE.md
- `src/world/bodies/big/warchief.ts` l.51: PICK: the strike's one pose opens the recovery, before its three ("lowers the scimitar; points it at the rider; steps back to the standard"). To undo: drop it from the list. - The bag's first tick (`start`): the entry's last key, the standard in his hand, since no standard stands yet. - Strike the Standard: "2, the Warchief turns and lunges for the pole" is the run to the standard; "3, back to the rider, heaving the pole up with both arms" and "4, ... it plants it with a stamp (the opening ends)" are the raising.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.50, names warlord.ts, l.492

## knight_painter (Q4) (6: 3 NAMED ABOVE, 1 MAYBE NAMED, 2 NOTHING NEAR)

- `src/world/rider/index.ts` l.348: PICK: the ring is paint on the floor and a fleck has its own life; a ring that dimmed with the breath was faint on the pale floor half of every second).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/world/rider/index.ts` l.833: PICK: the gold light of a rise is not laid on the frost, which has no `rim-` frame.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("has no"). NOTHING NEAR
- `src/world/rider/index.ts` l.813: PICK: the lit steel is to read gold for the whole safety, at the breath's least too; light added to a pale place can only whiten it, so the gold is laid there as paint first, by the same frame; none of his own frames is dyed or changed).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: the same comment, l.808, names assets-src/rider/build-rig.py
- `src/world/rider/index.ts` l.330: PICK: the ruling says steady and names no strength; to change it, the line that says HALF below).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.324, names work/manager/BUILD-43.md, BUILD-43
- `src/world/rider/index.ts` l.748: PICK (the kit's gold as paint is close to the palest floor's own colour): under each segment the same piece lies once more, `look.ringEdge` of its width wider all round, in the rig's dark edge colour (`edge_dark_rgb`), so that the gold holds on a pale floor.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the kit's"). NAMED ABOVE: the same comment, l.746, names LR328
- `src/world/rider/index.ts` l.786: PICK (no line of the plan names a flash under the prompt or on a rise): none is laid while the prompt stands or the aura does.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.785, names src/sim/contract/types.ts, l.294, G2

## lords_builder (L1, L2) (37: 21 NAMED ABOVE, 12 MAYBE NAMED, 4 NOTHING NEAR)

- `src/sim/boss/lords/geometry.ts` l.141: PICK (the same lack of a rectangle): a head at least as deep as it is wide is a capsule along the lane, inside its own depth; a head wider than it is deep is a capsule across the lane, its round ends inside the lane's width. Either way its front edge is at `front`, it reaches no farther than the lane's end and no farther back than its start; only its corners are rounded off. A head of no depth (a front that has not left the lane's start; a lane of no length) is that one place, with no width, as a lane of no length is.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("has not"). NOTHING NEAR
- `src/sim/boss/lords/sovereign.ts` l.234: PICK (a rider who is still, or who steers along the locked aim, has no lateral direction): his own right as he faces the rider, which is with the state's growing angle.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("has no"). NOTHING NEAR
- `tests/sim/boss/lords/march-late.test.ts` l.113: PICK of the test: three marches of his, or the level's length; a lord every card of whose first phase strikes at any range walks up to none, and then says none.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `tests/sim/boss/lords/march.test.ts` l.104: PICK of the test: three marches of his, or the level's length; a lord every card of whose first phase strikes at any range walks up to none, and then says none.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `src/sim/boss/lords/frame.ts` l.688: PICK (Enemy.role is "the role word of the plan"; a lord has no role word): the word the level's row gives the fight, "the lord".
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("has no"); names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.683, names l.26
- `src/sim/boss/lords/pharaoh.ts` l.106: PICK (the card names no place of the two stones): each line begins abreast of his body's middle, to his left and his right, so far out that the stated seam lies between the two lines' inner edges, his locked aim down the seam's middle.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the card"). MAYBE NAMED: the file's head, l.1, names game-plan/ENEMIES-lords.md
- `src/sim/boss/lords/pharaoh.ts` l.141: PICK (a rider as far from the one as from the other): the gate.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the gate"). MAYBE NAMED: the file's head, l.1, names game-plan/ENEMIES-lords.md
- `src/sim/boss/lords/pharaoh.ts` l.194: PICK ("legal" names no test): a point where his body stands whole inside the wall, as the frame holds every body of a lord's fight (holdInRing); drawn in toward the ring's middle first, then along the seam toward him, which keeps it inside.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the seam"). MAYBE NAMED: a comment near above, l.190, names point 1
- `src/sim/boss/lords/pharaoh.ts` l.236: PICK ("runs from the old position" gives one end): its shape is the whole straight seam he travels, from where he stood at the lock to the Landing ring's middle, fixed at the lock; the part behind his body is the trail, and a reader has his body's place.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: the same comment, l.233, names seam.ts
- `src/sim/boss/lords/pharaoh.ts` l.239: PICK ("thin" names no width): a capsule of no width, the line itself; its stroke is the picture's.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"). MAYBE NAMED: the same comment, l.233, names seam.ts
- `src/sim/boss/lords/pharaoh.ts` l.318: PICK ("ahead of the Pharaoh" names no point): along his locked aim from his body's middle.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"). MAYBE NAMED: a comment near above, l.313, names S4
- `src/sim/boss/lords/pharaoh.ts` l.376: PICK ("perpendicular to the gate" for a rider with no travel line): the disks lie on the line square to the gate-to-back axis through him, one to each side of that axis.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the gate"). MAYBE NAMED: the file's head, l.1, names game-plan/ENEMIES-lords.md
- `src/sim/boss/lords/warden.ts` l.207: PICK (the card names the flanks and no place): the two places lord_helper_clearance_L to either side of the trail, abreast of the rider's locked point; the first-born takes the side it is on and the next the other, so that no wolf crosses the trail's far end to get there.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no place"); names a text by "the" ("the card"). MAYBE NAMED: a comment near above, l.203, names l.185, W5
- `tests/sim/boss/lords/tick-state9.test.ts` l.141: PICK (no line of the plan): their basis is his whole health, a test's own amount, so that a tick let through would be seen.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: the file's head, l.5, names ENEMIES-lords.md
- `tests/sim/boss/lords/tick-state9.test.ts` l.187: PICK (no line of the plan): a basis so small that what they pay in the strike's own time, while he is still a target, is far from the gate: what stands above the gate, over the ticks of their whole life and the Bleed's most stacks. A test's own amount.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: the nearest comment above that names any, l.151, names seam.ts, LORD 36
- `tests/sim/boss/lords/union-gate-dots.test.ts` l.41: PICK (no line of the plan): their basis is the lord's whole health, a test's own amount, so that one tick of them is more than a phase's whole share and crosses the gate by itself.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: the file's head, l.2, names game-plan/ENEMIES-lords.md
- `src/sim/boss/lords/pharaoh.ts` l.208: PICK ("visible" names no test): no solid of the state stands in the straight line his body travels.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"). NAMED ABOVE: the same comment, l.207, names D4
- `src/sim/boss/lords/sovereign.ts` l.133: PICK (the contract: "`at` is the tick ring.r reaches it, absent while a rider still outside delays it"): it is written on the tick it is reached and not ahead, since the wall follows the rider in.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the contract"). NAMED ABOVE: the same comment, l.131, names src/sim/contract/types.ts, B13
- `tests/sim/boss/lords/archon-cards.test.ts` l.20: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 4,598 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.18, names lead's rule
- `tests/sim/boss/lords/archon-fight.test.ts` l.17: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 59 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.15, names lead's rule
- `tests/sim/boss/lords/gate-dots.test.ts` l.19: PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.17, names lead's rule
- `tests/sim/boss/lords/lane-marks-late.test.ts` l.41: PICK: the rule's least; the ride's seconds are in the report.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the rule's"). NAMED ABOVE: the same comment, l.40, names lead's rule
- `tests/sim/boss/lords/m9-late.test.ts` l.31: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 127 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.29, names lead's rule
- `tests/sim/boss/lords/march-late.test.ts` l.22: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 599 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.20, names lead's rule
- `tests/sim/boss/lords/monarch-cards.test.ts` l.18: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 40 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.16, names lead's rule
- `tests/sim/boss/lords/monarch-fight.test.ts` l.17: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 54 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.15, names lead's rule
- `tests/sim/boss/lords/over-loop.test.ts` l.25: PICK ("is not hit" names no measure; the knight of that ride comes into the body in the grace of a hit, and a lock may fall inside that grace, when no hit lands whatever he does): BOTH are held, the loop's own word (riderHit) and his place against the live marks, so that a grace cannot pass the rule for him. To undo: drop the count of the marks.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the rule"). NAMED ABOVE: the same comment, l.20, names rule 3
- `tests/sim/boss/lords/over-ride-late.test.ts` l.34: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 1,066 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.32, names lead's rule
- `tests/sim/boss/lords/queen-cards.test.ts` l.22: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 706 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.20, names lead's rule
- `tests/sim/boss/lords/queen-fight.test.ts` l.20: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 251 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.18, names lead's rule
- `tests/sim/boss/lords/regen-held.test.ts` l.13: PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.11, names lead's rule
- `tests/sim/boss/lords/sound-rows-late.test.ts` l.31: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 240 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.29, names lead's rule
- `tests/sim/boss/lords/sovereign-cards.test.ts` l.19: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 115 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.17, names lead's rule
- `tests/sim/boss/lords/sovereign-fight.test.ts` l.17: PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test took 70 ms. A limit of the clock only: no rule of the game reads it and no expect is moved.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.15, names lead's rule
- `tests/sim/boss/lords/tick-state9.test.ts` l.32: PICK (no line of the plan): the least the rule names. A limit of the clock only.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.30, names lead's rule
- `tests/sim/boss/lords/union-gate-dots.test.ts` l.21: PICK (no line of the plan): the least the rule names. A limit of the clock only.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.19, names lead's rule
- `tests/sim/boss/lords/union-regen-held.test.ts` l.27: PICK (no line of the plan): the least the rule names. A limit of the clock only.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.25, names lead's rule

## marks_painter (Q6) (10: 6 NAMED ABOVE, 4 MAYBE NAMED, 0 NOTHING NEAR)

- `src/world/marks/dev/pack-places.ts` l.6: PICKS, all the sheet's own and none a number of the game (no line of the plan lays a pack out: the rules part no two bodies, so a pack's bodies stand where their moves leave them): the twelve stand in three rows of four, every other row set half a place aside, their middles so many of the body's own radius apart that floor is seen between two free bodies. To undo: any other layout; the measure is made on the stills.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: the same comment, l.4, names tests/world/marks/ice.test.ts
- `src/world/marks/dev/rim-over.ts` l.14: PICK (the order says "above the bodies" and names no place among the things over them): right above the last body, so that the line crosses no health mark and never the knight. Not on this sheet: the danger marks of the row `warning` (a level's event, the boss's ring) get no line, and a circle that is a shot is listed after the knight and gets none. The knight's painter and the health mark's stand only while their pack stands, so each is wrapped when a mark is painted.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); says a text is silent ("names no"); names a text by "the" ("the order"). MAYBE NAMED: the same comment, l.10, names rim.ts
- `src/world/marks/field.ts` l.47: PICK (the contract gives `sink.numbersPt` as absent "for a list drawn for no screen"; the scene's own two ratios are its stand-in's): with no size handed, or no point of the screen, the em is the item's `size`. No picture is made of such a list.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the contract"). MAYBE NAMED: a comment near above, l.41, names table.ts, l.178
- `src/world/marks/paint.ts` l.688: PICK (no line says what a patch wears where its item or its sink says no clock): 0, the arc whole, so a patch never tells less time than is left.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"). MAYBE NAMED: the same comment, l.687, names src/contracts/world.ts
- `src/world/marks/dev/pack-places.ts` l.81: PICKS of the sheet: the cone points up the screen, and it lies with the middle of its reach on the pack's middle (so bodies stand all about it); no body stands at its point (the pair's packs have no owner either). To undo: any other way or place; the measure is made on the stills.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("have no"). NAMED ABOVE: the same comment, l.77, names l.133
- `src/world/marks/dev/pack-places.ts` l.172: PICKS, all the still's own and none a number of the game: one elite Gargoyle Hound straight under the ring's leftmost place on its outer line AS PAINTED, where the line runs up and down, so many of its own radius under it that its health mark stands on that stretch of the line (how far over a body its mark stands is the scene's own to say and is read nowhere here: the test holds that the line runs through the mark); and plain Gargoyle Hounds on the line along that stretch, each so many of the body's radius farther round the ring, so that the line is seen on bodies up to the mark from both sides. To undo: any other layout; what the still shows is measured on the still.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.169, names lead's ruling
- `src/world/marks/gust.ts` l.31: PICK 57): a still of the front alone was a dotted ring that grows. A puff that can stay apart from all other litter is not gone at the front's back: its dust (not its paler heart) is left behind, at most half as strong as the front's strongest at that tick, slowing to rest and thinning to nothing by `hangL` behind the front's back. Nothing is ever ahead of the rules' front, and the strongest puff is always in it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the rules"); bears its own number ("PICK 57"). NAMED ABOVE: the same comment, l.30, names numbers.ts, lead's ruling
- `src/world/marks/numbers.ts` l.443: PICK 44: the ruling does not say a third of what; of the standing mark's whole breadth, which is what the eye sets it against. A third of the first sheet's ash would be a quarter narrower. `beadMinL`: the bead's pale core is no less than this across (the ruling's "at least 0.12 L").
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("does not say"); names a text by "the" ("the ruling"); bears its own number ("PICK 44"). NAMED ABOVE: the same comment, l.425, names FX6
- `src/world/marks/numbers.ts` l.530: PICK 48 IS TAKEN OUT (the trail's three tones of its own, read off the pack's frame `fx-steel/dust-2`, "the game's own dust"): the lead's eye found them grey-white; the trail wears the land's one dust (LAND_DUST below). The pack's frame is the effects painter's and stays as it is: this painter raises no dust at a blow.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 48"). NAMED ABOVE: the same comment, l.523, names l.178
- `src/world/marks/numbers.ts` l.567: PICK 56 (the ruling's "lands 2 to 8 when their floors are built" names no answer until then): until a land's road is read, `landDust` answers land 1's for it (never a throw; a picture in the wrong tan, never a picture lost), and the painters ask with no land: no item and no sink names the land to a mark's painter today (a question for the contract when land 2's floor is built).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling's"); bears its own number ("PICK 56"). NAMED ABOVE: the same comment, l.567, names LANDS 2

## no owner read: src/sim/ (1: 1 NAMED ABOVE, 0 MAYBE NAMED, 0 NOTHING NEAR)

- `src/sim/loop/sim.ts` l.219: PICK: it is taken from Pause's own rows only, so a prompt is cancelled first; `ask` is taken from any stage, for End the run stands inside the Leave prompt.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.219, names game-plan/GAME-PLAN-exact-rules.md, l.103, G6

## no owner read: src/world/ (1: 0 NAMED ABOVE, 1 MAYBE NAMED, 0 NOTHING NEAR)

- `src/world/index.ts` l.97: PICK (no line of the plan or the kit names it; it is no number of the game: nothing of the rules reads it). One body on the screen is asked for a few times a picture, so a lone body asks again after seconds and a crowd after a share of a second, then half as often each time. To undo: a tick of the rules given to the door.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.85, names PACK.md

## no owner read: tools/ (1: 1 NAMED ABOVE, 0 MAYBE NAMED, 0 NOTHING NEAR)

- `tools/probe.mjs` l.23: PICK (the same line; no file says how long the measurement runs): the page is left to itself for --seconds of the wall clock, 5 by default, a working value of this tool and no number of the game; a page whose measurement is longer says so by `resultsScreen.reached: false` and the command is run with more.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("no file"). NAMED ABOVE: the same comment, l.21, names kit/PROGRESS.md

## no owner read: tools/lib/ (1: 0 NAMED ABOVE, 1 MAYBE NAMED, 0 NOTHING NEAR)

- `tools/lib/png.mjs` l.120: PICK (no line of the plan says how a PNG names sRGB): the chunk sRGB, or a profile (iCCP) whose name holds "sRGB", whatever the case of its letters; a file that names neither is not said to be sRGB.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: the file's head, l.2, names kit/05-ARCHITECTURE.md

## phase1_mapper (R1) (4: 2 NAMED ABOVE, 1 MAYBE NAMED, 1 NOTHING NEAR)

- `pipeline/parts.mjs` l.99: PICK: a part has one row and one unit).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `pipeline/parts.mjs` l.110: PICK list: the ways whose screens are marked `sample`. A screen of no line of the file is UNKNOWN and is not marked.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the file"). MAYBE NAMED: a comment near above, l.103, names parts/FIRST-RUN.json
- `pipeline/parts.mjs` l.165: PICK list: the unit of a class (the table: the icons of weapons and relics with `arsenal`, the others with the screens) and, for a class the kit names no icon of, the list of the data its icons stand one for one with. A class that no line finds stops the script. An icon's id is `<class>.<name>`; where the kit gives a class a count and not one name an icon, the icons are numbered.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the table"). NAMED ABOVE: the same comment, l.165, names references/kit/kit_parts.json
- `tests/tools/parts.test.ts` l.104: PICK: the least the rule names, the same minute as the scripts' (no line of the plan: a rule of the build).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the rule"). NAMED ABOVE: the same comment, l.102, names rule 1

## pipeline_builder (DATA) (2: 1 NAMED ABOVE, 0 MAYBE NAMED, 1 NOTHING NEAR)

- `pipeline/lib/build.mjs` l.296: PICK: a file of the planning record that a view reads and that is not in this clone is read from the plan commit itself (git show <plan.commit>:<path>; a partial clone fetches the one file), so no clone needs a new line of its sparse set for the data to be made. The file's hash stands in the manifest's sources either way, and a file of the tree that is not the plan commit's is a fault below. Without git (--no-git), or when git cannot give the file, the build stops and names the sparse line that brings it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). NOTHING NEAR
- `tests/data/start-gap.test.ts` l.25: PICK of the name: status_icon_L, in the manner of that setting and of danger_border_L, the row above it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); names a text by "the" ("the row"). NAMED ABOVE: the same comment, l.24, names painter's ask

## rider_field_builder (B) (17: 13 NAMED ABOVE, 4 MAYBE NAMED, 0 NOTHING NEAR)

- `src/sim/field/index.ts` l.447: PICK (the plan names no health of a breakable): hp is not used; a prop breaks at the rider's touch.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.443, names l.404
- `src/sim/field/index.ts` l.889: PICK (the plan does not say what breaks a breakable prop, and the contract gives the weapons no call for it): a prop breaks when the rider's body circle (rider_body_radius_L) touches it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("does not say"); names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.882, names step 13
- `src/sim/field/index.ts` l.979: PICK (the plan names no health of a breakable): one hit of any weapon breaks it, whatever its damage.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.971, names G3
- `src/sim/rider/geometry.ts` l.87: PICK (the order says "swept as a capsule's is" and not which reading of a sweep): his whole way, both ends in it, so a rider who stood in the box at the last tick and rode out of it within this one is touched, as a capsule lane touches him today by its second reading. To undo: drop the line that asks `prev`, and begin the crossing and the corners past his first place.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the order"). MAYBE NAMED: the same comment, l.80, names types.ts
- `src/sim/field/index.ts` l.336: PICK (the contract tells the field of no spawn and names no stream for this): the field reads the new ids of state.enemies itself, and draws on prop.drop: one draw for the mark of each eligible body, and one more for the kind of a marked one.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the contract"). NAMED ABOVE: the same comment, l.335, names step 15
- `src/sim/rider/index.ts` l.192: PICK (the addendum speaks of the zoom at the cap; with boss_camera_fit off no window zooms to its cap): no ring is held with boss_camera_fit off, and the camera is as it was built for that word.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.191, names work/reports/rider_field_builder.md, HOLD 1
- `src/sim/rider/index.ts` l.278: PICK (the ruling names the zoom): the ring's weights on the centre step with the zoom, out and back, since a zoom stepped under a centre still easing would leave the ring cut by the HUD-clear rectangle through the ease.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.277, names LR33
- `src/sim/rider/index.ts` l.288: PICK (the contract does not say which way y grows): y grows down the screen, as PixiJS has it, so "up by half the strip" is toward the smaller y, and a rest place of 0.54 is under the rectangle's middle.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("does not say"); names a text by "the" ("the contract"). NAMED ABOVE: the same comment, l.287, names lead's word
- `src/sim/rider/index.ts` l.520: PICK (the order does not say what a window does that changes its sides, as a phone turned): the hold is under the new window's foot on the same step, with no ease, as it was: there the foot may sink by more than the overscan and his body, and an ease would leave him under the strip for its whole time. A window is the same one when its sides are within one unit of the input's own grid (VIEW_UNITS_PER_L: the app's input carries whole units, so a view told again differs from the one the run began under by its rounding). To undo: ease every change (the two `same` lines gone).
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("does not say"); names a text by "the" ("the order"). NAMED ABOVE: the same comment, l.516, names BALANCE-feel.md, l.175
- `src/sim/rider/index.ts` l.789: PICK (the manager's sentence says the part is taken from the held step and not how): the held step is cut short on its own line, so that what a wall or a solid made of it is not turned a second time. MEASURED, Dec 3, 2026 (the same giant at the same wall): a knight who rides along the wall at the body from outside stands on its rim, 0.9600 L from its middle, for as long as he steers so. To undo: no call of it in move.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.779, names point 2
- `src/sim/rider/index.ts` l.1226: PICK (the same line does not say whether a second body touched while the first is still touched is a first tick): the touch is by `into`. One event when he comes to touch any body of that word after a tick with none of it, with the id of the first such body in the list's order; the ring's wall has no id. To undo: keep the ids touched in place of the words.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("does not say"); names a text by "the" ("the words"). NAMED ABOVE: the same comment, l.1223, names src/sim/contract/events.ts, l.190
- `src/sim/rider/index.ts` l.1230: PICK (the same line, "the first tick of the knight's touch", does not say how near a touch is): a body is touched while the gap of the two circles is no more than a straight step of the mount along its flank opens (the reach squared and the step squared: mountSpeed by the step's seconds, no number of mine). A straight step from a rim ends off it, so he slides round a body a hair clear of it on every tick (MEASURED Dec 3, 2026: with the bare reach, 0 events on 24 rides at a boss's middle; with the machine's own digit for a rim, 1 to 5 a ride); that is one touch, not one a tick. To undo: the bare reach.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("does not say"). NAMED ABOVE: the same comment, l.1223, names src/sim/contract/events.ts, l.190
- `src/sim/rider/index.ts` l.1872: PICK (the word is "a body that does not move has prev equal to pos" and names no speed; the camera's words above: "his last velocity stands in the state"): rider.vel is left as it stood. To undo: lay it at 0 here; the camera's lead in the settling is 0 already and reads no velocity.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); says a text is silent ("names no"); names a text by "the" ("the word"). NAMED ABOVE: the same comment, l.1867, names step 5
- `src/sim/rider/index.ts` l.1895: PICK (the same line, "the older attack or earlier arrival", does not say older by what): the hazard earlier in state.hazards and the body earlier in state.enemies, the order each was made in, as before this rev. To undo: a memory of the tick each body's touch began, and the earlier of them first.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("does not say"); names a text by "the" ("the order"). NAMED ABOVE: the same comment, l.1891, names ENEMIES-behaviours.md, l.27
- `src/sim/rider/way-out.ts` l.660: PICK (the same words; a place he comes to at or past the latest end has nothing left to hurt it, and the three widths would ask nothing): a disk counts where his pivot comes to it BEFORE the latest end, against every shape not ended as he comes (a hazard that ends before he arrives closes no floor). To undo: let the last arrival count too, in the loop's bound.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same words"). NAMED ABOVE: the same comment, l.658, names point 1, lead's mail
- `src/sim/rider/way-out.ts` l.688: PICK (the same words, "stays open through the full 2.00 s solid window"): the probe ends with the solid's window, and a place his pivot comes to only when the window is over is no route through it (the bound of "The end" above, kept). To undo: the latest end among the solids to be, taken a step later.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same words"). NAMED ABOVE: the same comment, l.685, names l.39
- `src/sim/rider/way-out.ts` l.691: PICK (the same words name the route that "stays open" and no rule for a knight who had none before the ridge, walled in by the map alone): the ridge is not asked whether it is the cause; where he has no clear disk in reach through the window the answer is null, and the ridge crumbles. It errs to the harmless crumble and never to a pen. To undo: ask a second time with the solids to be left out, and answer null only where that asking finds a way. Before a danger nothing moves: with a shape that hurts laid or standing the probe ends with the latest hit as it did, whatever the solids to be.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same words"); says a text is silent ("no rule"). NAMED ABOVE: the same comment, l.685, names l.39

## riders_builder (H) (17: 3 NAMED ABOVE, 12 MAYBE NAMED, 2 NOTHING NEAR)

- `bots/play.ts` l.238: PICK (the target row "Health lost per minute" names no clock): the minutes are the wave clock's, with no floor of half a minute as the model has.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the model"). NOTHING NEAR
- `bots/play.ts` l.243: PICK (as the model counts, no line of the plan): the level at each whole minute; a run that has ended counts as 0 from then on; a clear holds its last level at the level's end.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the model"). NOTHING NEAR
- `bots/command.ts` l.412: PICK (no line of the plan): two riders whose starts are equal ride the same runs (on a new save the expected rider has banked nothing and holds no rank, as the model's own cell says): a run is played once and counted for each.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.400, names bots/bar-view.ts
- `bots/levels.mjs` l.197: PICK (the gate reads one record): a ride of a part of the levels writes its record beside the whole one's, not over it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the gate"). MAYBE NAMED: the file's head, l.2, names work/PHASE-2-MAP.md
- `bots/play.ts` l.20: PICK (no line of the plan; a guard of the command): how many calls of step() a run may take, as a multiple of the level's length in ticks, before the command says it did not reach an end. A guard of the command against a run that hangs, not a number of the game: fights and settling stand outside the wave clock, and every hand and chest takes calls of its own.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.10, names src/sim/loop/
- `bots/play.ts` l.159: PICK (the plan gives the model's pickup share and no way to measure it in a run): the share gathered is the XP of gems gathered over that and the XP still lying. The XP of gems gathered, as the gems held it (the rider's gain multiple taken off again), and the ground at each whole minute.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.153, names research/round8/model/balance_model.py, l.609
- `bots/policy.ts` l.517: PICK (the plan gives the rider no order of goals): an elite in sight is fought when nothing free is there to gather: its fall drops the chest (the first comes at 1:30). He stands off its body by a share of his weapon's reach, on the side he is on.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.511, names work/reports/weapons_helper.md
- `bots/policy.ts` l.549: PICK (no order of goals in the plan): nothing in sight, and things lie where he left them: he rides back to the nearest. (The ground holds no more than gem_merge_over gems; past it a kill's XP joins a gem already lying, however far: a rider who rides on from what he left is given nothing near him any more.)
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("holds no"); names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.539, names bots/play.ts
- `bots/policy.ts` l.563: PICK (no order of goals in the plan): every thing in sight lies under the crowd: he rides round the crowd, always the same way, a part of a turn on at the distance he is at, so that the crowd follows him off what it stands over.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). MAYBE NAMED: the file's head, l.1, names work/PHASE-1-MAP.md
- `bots/policy.ts` l.609: PICK (no order of goals in the plan; the goal of last resort): nothing to gather: he rides to the fight, at the nearest body in sight.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). MAYBE NAMED: a comment near above, l.598, names work/reports/riders_builder.md
- `bots/policy.ts` l.660: PICK (the plan gives the rider no fight rule): the reach of the weapon he started with, at its rank (w_<weapon>_radius_L): he fights where bodies are inside it on the side he faces.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan"). MAYBE NAMED: the file's head, l.1, names work/PHASE-1-MAP.md
- `bots/record.ts` l.212: PICK (as above): a run that now ends another way than its line says is a failure, since what it proves no longer holds.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("as above"). MAYBE NAMED: the nearest comment above that names any, l.193, names bots/bar-view.ts
- `bots/record.ts` l.213: PICK (as above, for the two things a line may ask more): a pause the run ended before, and a count of rises other than the line said, are failures too.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("as above"). MAYBE NAMED: the nearest comment above that names any, l.193, names bots/bar-view.ts
- `bots/run.mjs` l.32: PICK (no line of the plan): the table's head line is read from git. Which main this tree holds and the last commit of each module of the rules: '' when git does not say.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: the file's head, l.1, names kit/07-QUALITY-BAR.md
- `bots/command.ts` l.50: PICK (the gate's count stands in no setting): the two are typed here as names of the gate, no number of the game.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the gate's"). NAMED ABOVE: the same comment, l.50, names ruling O1, ruling, Dec 2
- `bots/levels-ride.ts` l.614: PICK (SAMPLE_FILE, the same sentence: "portrait" names no window): a window taller than wide is a portrait one, read from the view it rides. To undo: `isPortrait`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same sentence"); says a text is silent ("names no"). NAMED ABOVE: the same comment, l.612, names BUILD-41B
- `bots/run.mjs` l.112: PICK (the mail says `npm run bots` prints it, not which rides of this command do): the gate's ride alone prints it; a ride of one rider, of a few seeds or of another level is a trial and does not ride 80 levels.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the mail"). NAMED ABOVE: the same comment, l.111, names M10, lead's mail

## sandbox_prober (K1) (6: 3 NAMED ABOVE, 3 MAYBE NAMED, 0 NOTHING NEAR)

- `src/packs/bind.ts` l.384: PICK (the same lines): the three composed pages of a preview and of the keys show Sample Pack A alone, so every pack is laid on their boxes, its tiles on their grid.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same lines"). MAYBE NAMED: the nearest comment above that names any, l.328, names PACKS.md, section 5
- `tests/doorways/one-window.test.ts` l.11: PICK: a window that changes its family, a phone turned, a computer's window pulled narrow, keeps what it fetched; the worst case, as the base). A word that is no family is a fault and its picture is counted in every window, the heavy side.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: the same comment, l.8, names src/app/doorways/picture-memory.mjs
- `tests/doorways/picture-memory-check.mjs` l.79: PICK (the same ruling, "at its highest count"; it says nothing of a count the library may have lowered; to undo: write whatever was counted): the canvas library frees the card's copy of a picture its idle time after the picture's last draw, so a ride that outlasts that time since the showing before it began may have had pictures of that showing freed under it, and its count is then no highest. The line says how long the ride took since that showing began. With --write a ride that outlasted the idle time is red and nothing is written (run it again, alone); without it, it is a NOTE: such a count can only be lower, and only more is a fault.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same ruling"); names a text by "the" ("the card's"). MAYBE NAMED: the same comment, l.72, names tests/doorways/heavy-ride.mjs
- `src/app/doorways/picture-memory.mjs` l.52: PICK (the same mail, "under the 300 MB line"): the peak counts `shown` beside the menus and `ride` beside each land, so the heavier of the menus with what the page makes while they stand and each land with what the page makes in a ride. The played check holds the row to the page: a window that makes more than the record says is red there.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same mail"); names a text by "the" ("the row"). NAMED ABOVE: the same comment, l.50, names pipeline/PICTURE-MEMORY.page.json
- `src/packs/bind.ts` l.331: PICK (the same PROPOSAL, "a thing tapped or focused is shown by the Store's preview in the picture's own box"): no composed page shows a notice with a preview or with the keys' legend, so while a notice stands the page is laid as its action's own page.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.328, names PACKS.md, section 5
- `tests/doorways/draw-cost.mjs` l.175: PICK (the order says "the bodies at that step"; the hundred holds a hundred steps): the middle of the least and the most of the hundred, as the lead's own sum of that mail reads it (154.5 of 153 to 156). To undo: the bodies of the picture at the 95th.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the order"). NAMED ABOVE: the same comment, l.173, names order, Dec 5

## scene_builder (F) (28: 15 NAMED ABOVE, 13 MAYBE NAMED, 0 NOTHING NEAR)

- `src/scenes/level/give-way.ts` l.36: PICK (the ruling says "drawn in parts along its length" and no width of a part): a part as wide as the solid's radius, half its depth, a length the state holds. To undo: columnsOf. The columns run across the solid's picture as its painter lays it: where the picture is turned, they are turned with it (the frame of `rot`), so the pieces are pieces of the painted picture, edge to edge.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). MAYBE NAMED: the file's head, l.11, names model.ts
- `src/scenes/level/kinds.ts` l.797: PICK (a bound has no id): under zero, where no solid of the field has one. To undo: other numbers. - mapWallDepthL(shown): how far a wall is drawn out from its inner face, given how far past that face a window can show.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("has no"). MAYBE NAMED: the same comment, l.793, names src/sim/contract/types.ts
- `src/scenes/level/model.ts` l.233: PICK (the scene knows a picture's box and not its outline): the solid is its ground shape raised by its picture's height (GiveWay.high), so a solid may still give way to a body of which a strip shows past the solid's own outline, at a round shoulder.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: the same comment, l.230, names give-way.ts
- `src/scenes/level/model.ts` l.663: PICKS (the ruling names no side and no moment): - judged at each picture by the body's place of that picture: a body that stands is judged alike through the number's whole life (the mark and the edge stand, and the figure is as tall at every share of its life as it is laid), so the figure never steps sideways in the middle of its rise; a body that walks out from under the edge while its number stands moves it once. To undo: judge once, at the hit. - to the right of the mark; to the left where the right would leave the view. To undo: `side`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling"). MAYBE NAMED: the same comment, l.658, names measure.ts
- `src/scenes/level/model.ts` l.879: PICK (the same lines of the plan as for the coming, and the same reading): by his place at the tick and the rules' view at the tick, without the shake and without the share between two ticks; the picture's own test of his body (list(), the elites going off) reads all three, so on the tick his way ends a picture may show his body with no cue, or for a shake's reach the other way about. To undo: the cue listed by the body's own test, in list().
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same lines"); names a text by "the" ("the plan"). MAYBE NAMED: the same comment, l.876, names src/ui/edge-marker.ts
- `src/scenes/level/model.ts` l.1461: PICKS (the rulings give the outcomes; "the how is yours"): - (a) is read on the column's box and not on the picture's own outline, which the scene cannot know; - (c) the knight's picture is taken as wide as his mount is long (MOUNT_HALF_LENGTH_L either way, the size his own item says) and as his body's round up and down (riderR); - the fade is as long for the going over the knight as for the giving way. To undo any: its own lines below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the rulings"). MAYBE NAMED: the same comment, l.1452, names in-mark.ts
- `src/scenes/level/model.ts` l.1803: PICK (those lines give the flash's seconds and say nothing of a world that stands; MEASURED by the knight's painter on Dec 3, 2026, 1:37 PM MT: the rider's item kept the bit `flash` of the hit that felled him on every picture of the fall): a flash ends by the gate's ticks as well, so no body is held white for as long as the world stands. While the world runs the two counts are one. To undo: `flashNow` is `now` again, and the stamps of the hits their events' own ticks.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the gate's"). MAYBE NAMED: the same comment, l.1802, names src/sim/loop/sim.ts
- `src/scenes/level/model.ts` l.1964: PICK (the ruling names the sinking and not the place in the order): where it stood. To undo: `sinks` gives false, and it lies flat with the others below.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). MAYBE NAMED: the same comment, l.1959, names gone-barriers.ts
- `src/scenes/level/model.ts` l.2520: PICK (the order names the pass and not the order inside it; no plan line): the shapes first, the rings of a take over them, so that a take's small glint is not lost under a wave as wide as the pulse. To undo: the two lines change places.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the order"). MAYBE NAMED: the same comment, l.2518, names kinds.ts
- `src/scenes/level/model.ts` l.2652: PICK (the ruling says "over the bodies" and names no place among what else lies over them): over the shots, as a thing that comes down from above every one of them, and under the knight's weapons' shapes and the scene's own marks, so that none hides where a weapon hits. To undo: move this block.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("above"); says a text is silent ("names no"); names a text by "the" ("the ruling"). MAYBE NAMED: the same comment, l.2650, names skylord-blocks.ts
- `src/scenes/level/table.ts` l.595: PICK (no part of the stand-in is the edge of a sector, of a lane with round ends or of a mark cut at the walls): those lay no line. To undo: a part for each.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no part of the stand"). MAYBE NAMED: the same comment, l.591, names src/world/
- `src/scenes/level/view.ts` l.590: PICK (the ruling counts in the gate's ticks and names no share between two): the loop's share between two steps is added, so a fall moves at every picture (the gate's ticks run while the world stands, so this share is the frame's own and not the standing one). To undo: `+ alpha` here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling"). MAYBE NAMED: the same comment, l.589, names src/sim/field/index.ts
- `src/scenes/level/view.ts` l.593: PICK (a state made by hand may hold an end and no checkpoint of it): counted then from the gate's tick at which this view first drew that end. To undo: the three lines of `endGate`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the gate's"). MAYBE NAMED: the same comment, l.589, names src/sim/field/index.ts
- `src/scenes/level/dev/demo-state.ts` l.45: PICK (no line of the plan times a dev sheet): twice `arrival_grace_s`, the same 48 ticks on that day. To undo: any other named length.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.43, names dev.ts, point 3
- `src/scenes/level/footprint.ts` l.143: PICK (the ruling says nothing of a body that stands off its lane: a lord beside the herd he sends): a body whose circle does not touch the lane's band, or lies past either of its ends, cannot be crossed by a cut of it and is not read. To undo: drop the test of `onLane`. A shape that hurts with a hole in it (HazardShape) is read as its whole (wholeOf): its hindmost point is the whole's, so no more of the lane is cleared than with no hole.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.140, names lead's ruling
- `src/scenes/level/kinds.ts` l.628: PICK (the order names "under its body" and no place among the other bodies): right before its own body, so it lies under him and under every body before him, and over the bodies behind him, as his own picture does. To undo: empty this list.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no place"); names a text by "the" ("the order"). NAMED ABOVE: the same comment, l.625, names lead's order
- `src/scenes/level/laid-box.ts` l.120: PICK (the ruling says "its mark" of one mark; a body may have two standing at once): the box is kept from the first picture a mark of the body stands in to the first picture none does, one box a body, not one a mark. To undo: key the rows by the hazard's id as well. No object is made at a picture but the row of a maker newly seen.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.115, names MARKS 23
- `src/scenes/level/mark-under.ts` l.33: PICK (no line of game-plan/ names it; the scene's own drawing fineness, no number of the game): 1/1024 L, under a tenth of a picture's dot at every window of the plan. To undo: 0, and the bound alone holds.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.30, names builder's pick
- `src/scenes/level/model.ts` l.208: PICK (those rows give a drawn length a class and no width of a picture): as wide as it is high, about the feet. To undo: the half width here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.207, names game-plan/BALANCE-feel.md, l.233
- `src/scenes/level/model.ts` l.1877: PICK (the row names the two ends and no place among the floor's own things between them): right after the ground, as the floor's paint: under a solid that lies flat, a prop, a boss's ring, a lord's props and every splash. To undo: move this one line down.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no place"); names a text by "the" ("the row"). NAMED ABOVE: the same comment, l.1876, names R99
- `src/scenes/level/model.ts` l.2119: PICK (the ruling names no place among the things over the floor): under the gems, the gold, the pickups and the chests, which lie on the legal ground and are never to be hidden by its edge. To undo: move this block.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.2111, names kit/REQUESTS.md, R99, lead's ruling
- `src/scenes/level/model.ts` l.3075: PICK (the seam has no word for an outline only): the mark at the first moment of its tell, `t` 0, where nothing has grown; the item's `mark` says its kind. A need of the seam: a word.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("has no"); names a text by "the" ("the seam"). NAMED ABOVE: the same comment, l.3074, names lead's ruling
- `src/scenes/level/model.ts` l.3257: PICK (no line orders a flier against a body that winds up): the wind-up stays on top, as it was. To undo: the two numbers.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"). NAMED ABOVE: the same comment, l.3254, names game-plan/GAME-PLAN-systems.md, l.451, BUILD-57
- `src/scenes/level/model.ts` l.3327: PICK (the same line; a sector's middle may lie on the facing itself, as the whole round's does where its owner writes it so): a sector that is the whole round, and one whose middle is neither to the left nor to the right, turn clockwise, the one sense the plan names for a round.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.3323, names game-plan/BALANCE-weapons.md, l.124
- `src/scenes/level/shot-flights.ts` l.33: PICK (the same): the way flown is the length of the path behind it, tick by tick, not the straight line from the mouth: the two are one on a straight shot and the path is the true one on a shot that turns. To undo either: this file alone.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.27, names types.ts, l.200
- `src/scenes/level/table.ts` l.572: PICK (the same line, "left unfilled behind it"; the stand-in's parts are whole shapes laid over each other and none takes a rectangle out of another): the stand-in still FILLS inside the hole and only lines it, so the safe strip is shown by its edges and not by bare floor; wrong toward danger only, and only where no painter of the marks answers. To undo: this function, when a part can be cut.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"). NAMED ABOVE: the same comment, l.570, names game-plan/boss-cards/LA7-gloaming-glade.md, l.53
- `src/scenes/level/view.ts` l.582: PICK (the ruling names the bodies' places and not the painters' moment): `now` stands with them, so a painter's own motion read from `now` does not tremble with the loop's share either. To undo: `alpha`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.581, names lead's ruling
- `tests/scenes/level/barrier-gives-way.test.ts` l.149: PICK held here (the rules' Barrier says no word of what it is): a raised solid with no spine is the block.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("says no"); names a text by "the" ("the rules"). NAMED ABOVE: the same comment, l.147, names lead's ruling

## screens_app_builder (G) (21: 10 NAMED ABOVE, 8 MAYBE NAMED, 3 NOTHING NEAR)

- `src/app/forms.ts` l.69: PICK 1: the pictures waited after a first failure, and the most waited after any.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: bears its own number ("PICK 1"). NOTHING NEAR
- `src/ui/paint.ts` l.47: PICK (the task's "safest way that keeps the build's check"): a generic family name; nothing is fetched.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR
- `tests/ui/turned-groups.test.ts` l.65: PICK (no line of the record says how two turns of one branch meet in one item; CSS would lay the inner turn first and the outer over it): the composer keeps the inner element's turn on its items and lays no second one. No carried file asks it; this case goes red the day one does.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the record"). NOTHING NEAR
- `src/app/inputs/touch.ts` l.78: PICK (the plan says "softly chases" and gives no rate): the STEERING middle follows at once, on the same move; the lean is full at that distance already, so the steer does not jump. "Softly" is for a drawn base to ease after this middle; no base is drawn today. To undo: ease `origin` toward the place set here.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("gives no"); names a text by "the" ("the plan"). MAYBE NAMED: the file's head, l.1, names game-plan/BALANCE-feel.md
- `src/app/main.ts` l.50: PICK (the order names "the play copy" and no page of it): every page of that build that makes the game holds the door, the live page and a still's alike. Undone by asking `ask.save` here as well.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the order"). MAYBE NAMED: the same comment, l.48, names tests/app/page-check.mjs
- `src/ui/binders/g2/turn.ts` l.20: PICK (the plan's row names the step and not what a turn is counted from, nor that a pick or a tab sets it back): the turn is counted to the right of the front, a press to the left takes one step off and a press to the right puts one on, round and round; it stays through a pick and a tab, so the same press the other way undoes it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan's row"). MAYBE NAMED: the file's head, l.2, names game-plan/GAME-PLAN-settings.md
- `src/ui/binders/results.ts` l.107: PICK (no line of the plan lays the box): what the damage's words ask over their box, to a half unit, where the damage stands after the weapon's name on its line, aligned right: is given at the box's left, its right edge standing where the file has it, as a gold line's amount is laid (`roomForAmounts`); where the box then comes nearer the name's box than the file has them, the name's box gives way by the rest and is given back among those that gave way (its words then stand on their own lines, `growOwnWords` in a list that scrolls); where the damage stands under the name, aligned left, the damage a second at the row's right (the upright phone, and the larger Text sizes of the iPad and the sideways phone): is given at the box's right, to the start of the damage a second at the most. A damage its box holds stays as the file has it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the plan"). MAYBE NAMED: the same comment, l.106, names src/ui/paint.ts
- `src/ui/paint.ts` l.174: PICK (the same order names no place in the call): they go when the menus' own pictures have come, the last thing before the call settles, so the screen that is left keeps its pictures until the menus can be drawn; the menus' pictures and the ride's are held together for that while, as they were through all the menus before this. What the painters ask for while they draw that screen again without them is not fetched back. NOT CURED HERE: a ride begun from the time over a ride with no menus between (the next land from Victory) still holds the old list until the new ride is told, which the app does after the land has answered.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same order"); says a text is silent ("names no"). MAYBE NAMED: the same comment, l.168, names src/app/world.ts
- `tests/app/touch-chase.test.ts` l.171: PICK of the cure, held here: the plan's distance, or the travel of the full gallop (steer_full_tilt of a radius, over the sensitivity) where that is longer, so that the gallop stays in reach.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the plan's"). MAYBE NAMED: the file's head, l.3, names game-plan/BALANCE-feel.md
- `tests/ui/land-refused.test.ts` l.167: PICK 3: the head's words are wider than the form's head box, so the head takes what lacks into the panel's padding, about its own middle, as high as it was; the padding left is not under the rule's least (the frame's band plus a quarter of S.pad_s, never under S.pad_s), and the word stands clear of the frame's corners.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the rule's"); bears its own number ("PICK 3"). MAYBE NAMED: the file's head, l.6, names src/ui/layouts/save_notices
- `tests/ui/paint-window.test.ts` l.11: PICKS: (1) a kit told no family loads every row, as today (the page's kit until the app tells it); (2) the family is read again at EVERY telling, a ride's and the time over one too, so a window that turned (a phone laid on its side) has its own family's rows at the next telling and lets the other's go; (3) a row may carry a list of families (a painting two windows share); (4) a word that is no family of the window rule is said as a fault and the row is read as a row without the word (it is drawn in every window). The register and the pictures of this file are made up; the families are the window rule's own, read by name.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the row"). MAYBE NAMED: the same comment, l.3, names kit-register.ts
- `src/app/core.ts` l.622: PICKS (the ruling says "the press that starts a level"): 1. A tool's door is no press: `rideAt`, `startRun` and a ride played back begin at once, as before (a proof, a check and a record are made by them, and they name their own start). 2. Pause's Restart is not asked: the same level begins again, and its land stood for the ride it leaves.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("as before"); names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.620, names src/ui/land-refused.ts, ruling, 6:16 PM
- `src/app/core.ts` l.977: PICK (the same line; it does not say what Flashing is when Reduce Motion ends, nor whether the player may set it on again meanwhile): the value itself is set once, when Reduce Motion becomes active, and is the player's to change after; it is not set back when Reduce Motion ends.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"); says a text is silent ("does not say"). NAMED ABOVE: the same comment, l.976, names game-plan/GAME-PLAN-settings.md, l.94
- `src/app/game.ts` l.193: PICK (no line names how the page comes to a fresh launch's Title): the page is loaded again, at its own address. Nothing of this page's memory outlives it; the save was halted at the throw and wrote nothing after it, and the launch opens it as any launch does. Undone by this one line.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"). NAMED ABOVE: the same comment, l.191, names BUILD-55
- `src/app/mode.ts` l.57: PICK (the ruling names no word and no place): the address, as every other word of a builder's page is; the shipped page's own address names none, and no control of the game sets it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the ruling"). NAMED ABOVE: the same comment, l.52, names R119, lead's ruling
- `src/ui/binders/boss_warning.ts` l.72: PICK (the text table gives each word its use, not an order where two hold at once): a lord first, then a stronger form (DREAD BOSS), a Runner, a giant, and BOSS for the rest.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.71, names GAME-PLAN-text.md, l.186
- `src/ui/binders/boss_warning.ts` l.105: PICK (no line gives the pulse's curve): a cosine, the softest that has no corner.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line"). NAMED ABOVE: the same comment, l.104, names l.96
- `src/ui/compose.ts` l.1102: PICK (the same order: the rules before "the other linear ones"): a piece with a stroke of its own (the chest's ribbons) stays its first solid colour until its own rev, since the painter lays a wash with no stroke over it. To undo: drop the `stroke === null` and draw the stroke over the wash.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same order"); names a text by "the" ("the rules"). NAMED ABOVE: the same comment, l.1099, names BUILD-40
- `src/ui/hud-top.ts` l.93: PICK (the plan names the Twins by their name and the data holds no word for "shares one bar" on a card or a level's row; the rules say it only once the fight stands, BossFight.enemyIds, too late for a number that is told before the fight): the card is the one the composed layout of the Twins' bar is drawn for, read from that layout (boss_bar/bar_twin, the name's own `boss`), so no name is typed here. To undo: read it from the data when a card or a row says it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("holds no"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.92, names game-plan/ENEMIES-bosses.md, l.976
- `tests/ui/paint-rims.test.ts` l.17: PICKS: (a) a side "lies on the well's wall" where it stands within `ON_WALL_PX` of the well's own side as the painter lays the track (the composer gives a fill the well's box and cuts its far end by its share, so a wall side is the well's to the bit); (b) a fill part clear is drawn whole in its holder and the SHAPE carries the strength: the canvas multiplies the holder by the shape's alpha, so the fill and the rim are made clear as one picture; (c) an empty fill (no width or no height) is drawn as before: nothing shows, the track alone.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("as before"). NAMED ABOVE: the same comment, l.16, names work/reports/screens_helper_3.md
- `tests/ui/seat.test.ts` l.219: PICKS (the mail names none): (f) the two words of the edge go together, one without the other is an ill-made seat; (g) an edge whose paint cannot be read is left out alone, the seat is drawn; (h) the edge is never thinner than the rule as drawn.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the mail"). NAMED ABOVE: the same comment, l.214, names UI5

## sheets_builder (Q1) (1: 0 NAMED ABOVE, 1 MAYBE NAMED, 0 NOTHING NEAR)

- `pipeline/art/pictures.mjs` l.17: PICK: no file's name may hold a land's code as a word of its own (the ledger's groupOf reads a land's code in a path as that land's sheet), so land 1's picture is `land1.webp` and its name `picture.LA1` is on its row. It reads no clock and no random number: the same recipe and pictures give the same files.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same files"); says a text is silent ("no file"). MAYBE NAMED: the same comment, l.16, names src/app/doorways/picture-memory.mjs

## tools_builder (T1) (6: 5 NAMED ABOVE, 1 MAYBE NAMED, 0 NOTHING NEAR)

- `tools/lib/gate2.mjs` l.1308: PICKS (the rule names no shape for these): the film's unit is the one with the id `film`; nothing written and no view set reads NOT BUILT, a part FAIL; a unit that names no `builtInPhase` is a fault and its views are read as due; the record of a view of a screen is of this commit; the line counts the views not due by their phase and names the first of each, and every one of them, a view a line, is `notDue` for the gate's log.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the rule"). MAYBE NAMED: the same comment, l.1304, names tools/views.mjs
- `tools/gate.mjs` l.880: PICK (the order names no rule for either): a pair that lacks a route and did not pass stands among the owed with the record's faults of it, and is no FAIL by that alone, since the play proof itself fails a pair for a route not ridden; a fault the gate reads by itself (a pair missing, a replay not equal, a still, an answer never given, a pair that holds its routes and did not pass) reads FAIL all the same, with the owed routes named beside it.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the order"). NAMED ABOVE: the same comment, l.877, names ruling, 4:24 PM
- `tools/lib/gate2.mjs` l.575: PICK (the order says "opaque" beside "no transparent pixel", and names no rule for a file whose alpha channel is full everywhere): such a file reads FAIL too, since a store reads the file's kind and not its pixels; the line says which of the two it is.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("names no"); names a text by "the" ("the order"). NAMED ABOVE: the same comment, l.572, names M12, lead's order
- `tools/lib/gate2.mjs` l.1079: PICK (the same orders, which name the steps and no line, and no file of the plan names either): they are one line of their own, DEEP, each step read by its exit code and by the report of its tests by name; a step fails on an exit code other than 0, on a failed test, on no report and on a report with no test; a test that did not run is counted and named and fails nothing (the orders do not say that none may be skipped); a step whose file is not in the tree is named with its owner and fails nothing, and the line then reads NOT BUILT, never PASS, as FLOOR does for a land that is not painted yet; a red step reads FAIL whatever the others are.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same orders"); says a text is silent ("no line"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.1076, names lead's orders
- `tools/lib/gate2.mjs` l.1110: PICK (the same mails; no file of the plan names the line): it is read by its exit code and its last line alone, `programs: PASS` or `programs: FAIL`, as the command's head says it ends; it reads NOT BUILT where the command's file is not in the tree; an exit code and a last line that do not agree read FAIL.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same mails"); says a text is silent ("no file of the plan"); names a text by "the" ("the plan"). NAMED ABOVE: the same comment, l.1108, names tests/ui/programs-page-check.mjs, lead's mails
- `tools/lib/gate2.mjs` l.1222: PICK (the same rule, which says when a view is set and when it is not, and nothing of one between): a view that names a seed or a screen and lacks another of its words is set in part, `part: true`, and the reader holds it a fault at every gate, so that a level misspelled does not turn a set view into one not due yet. To undo: read `part` as not set.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same rule"). NAMED ABOVE: the same comment, l.1221, names lead's rule

## weapons_builder (C) (4: 1 NAMED ABOVE, 3 MAYBE NAMED, 0 NOTHING NEAR)

- `src/sim/weapons/mutation.ts` l.33: PICK (the contract's damageByWeapon): `mutation_<line>`.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the contract's"). MAYBE NAMED: a comment near above, l.23, names l.146
- `src/sim/weapons/mutation.ts` l.346: PICK (the order's "A body the rule does not push gets none" names the rule, not the clip): a body the pulse pushed and the clip leaves nothing of (it stands against a solid on its way) keeps its capsule, to its own place: the rule pushed it, and its place after its push is where it stands. To undo: no capsule where the end is the body's place.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: names a text by "the" ("the order's"). MAYBE NAMED: the same comment, l.343, names tests/sim/weapons/steel_pulse_loop.test.ts
- `src/sim/weapons/shape_hits.ts` l.47: PICK (the contract's sentence names the kinds; no line of the plan lists the shapes): a line's AREA that acts on every body in it is a box that hits, though it deals no damage of its own: the Steel line's pulse (it pushes), the Storm line's sparks (they Shock), the Holy line's wings (they sweep), beside the Frost line's breath and the Fire line's trail. A rule that reads a rider's WEAPON alone still has the shape's slot (LINE_SLOT is no weapon's). To undo: a row here for the word.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: says a text is silent ("no line of the plan"); names a text by "the" ("the contract's"). MAYBE NAMED: the same comment, l.45, names storm_falcons.ts
- `src/sim/weapons/unbroken_charge.ts` l.92: PICK: scaled by Area with the lane it lies in.
  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NAMED ABOVE: the same comment, l.92, names l.1101
