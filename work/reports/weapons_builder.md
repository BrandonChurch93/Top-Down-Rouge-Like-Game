## TESTS ALONE: THE CLAUSES OF WEAPON 7 (src/sim/weapons/pyre_nova.ts; game-plan/BALANCE-weapons.md l.422 to l.466), EACH HELD BY A TEST; AND O2340 (five plan line numbers in comments of src)

Written at 15:03:26 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. My own pick of the row under rule 24 (the lead's wb23: "Take the next weapon by your own order now"), the plan's order.

- THE SHA MEASURED: 83e0b24e4e6ae6cb730944b8e878abfd07349f03, on 187e98ec3da0f9769614fbdfd7fe1cc931ad829f (the head for round B, taken by the lead at 2:26 PM as thing 437), main 988badfcc1f3260a6bc346f61221a67cef699955 under it. Two commits over 187e98ec: one of comments in three files of src/sim/weapons (O2340), one of tests/sim/weapons/pyre_nova_clauses.test.ts. This record is one commit more, of this file alone.
- NO LINE OF CODE MOVES. O2340 (the keeper's row of 12:04 PM): five plan line numbers in comments, each checked against the plan's words: frame.ts l.156 (`weapon_anim_scale_rule`: l.76 to l.79), frame.ts l.165 and storm_falcons.ts l.193 (`aim_hold_when_empty`: l.71 to l.75), cinder_hatchets.ts l.67 (`w_hatchets_burst_radius_L_evolved`: l.392 to l.393) and l.71 (l.393 to l.394). STORED RIDES: none moves by this sha over 187e98ec (STATED: comments and tests alone; `node tools/replay.mjs` not run).
- THE NEW FILE: tests/sim/weapons/pyre_nova_clauses.test.ts, 231 tests (1c2b6ed4 under the round B head held its first 219; 12 more here). Its time limit is a named number of its own, FILE_MS 120,000. Its beds stand on the view of 1 by name (BED_VIEW through weaponFixture and builtMost); two tests lay state.view.base by hand and say so (l.438; BALANCE-build.md l.36). Every loop is a count of ticks, rows or rings. No number of the game is typed.

WHAT IS HELD, by plan line (each for the six rows of l.430 to l.435 unless said):
- l.130 `w_pyre_windup_s`, `w_pyre_hit_s`; l.74; l.450 "fires on every cooldown"; BALANCE-build.md l.35: the rings shown on every tick of 3 periods, under no gain and under the most Attack speed; SOUND.md l.291 the beat fire, 3 in 3 periods.
- l.130 notes, l.437 `w_pyre_ring_band_L`, l.438 `w_pyre_radius_cap_L`, BALANCE-build.md l.36: the two edges on every tick under no gain and the most Area; the cap and the hold each with the window laid by hand.
- l.130 notes "once per ring": 3 still bodies, 3 attacks, one hit a ring on the first tick the band covers each; the four edges of the band by a hair of a step; l.437 a body behind the inner edge takes 0 hits of that ring; a body's own size.
- l.130 last column: every shape centred on the knight's place of that tick while he rides; the beats' place.
- l.439 the push: one a hit, `w_pyre_push_L` long, on the line from the knight; l.450 Big targets with BALANCE-build.md l.103 to l.106 (0 pushes on three classes, `elite_push_root_share` on an elite).
- l.450 Damage; the facts of contract 2 on a hit (area, from the knight's place, no pierce); crit at the whole chance and per foe at half the whole; the four stats named as doing nothing (Quiver, Fletching, Reliquary: tick for tick equal).
- l.426, l.448, l.130 notes, SOUND.md l.292: the second ring `w_pyre_second_ring_after_s` after the first, the beat second, Burn from a ring after the first only, one stack for `status_burn_s`, its basis the build's hit (BALANCE-build.md l.81, l.86).
- l.440: the most rings shown on one tick is the row's count. l.452: a body at half the last radius, moved by each push, is hit by each ring of the evolved row.
- As built, named so: the tell (pyre_nova.ts l.52 to l.60); props (pyre_nova.ts l.67); the weapon's own list of rings is empty after each attack (pyre_nova.ts l.79).

THE PROBE (STATED: a builder's own probe; the tests above are what holds). 112 changes of one line each to pyre_nova.ts, each run and put back (tree clean after each sweep):
- On 20 files of the folder that name the weapon or ride every weapon, before this file: 80 red, 32 green.
- On the new file: 98 red, 14 green (all 112 run on the file of 219 tests, 14:20:25 to 14:26:22: 97 red; the one more is red on the test added after, run alone at 14:33). The last 6 tests, of l.450 crit per foe, came after every sweep: no change was run against them. 3 of the 14 are red on tests/sim/weapons/reads.test.ts (the three changes of the `reads` list; run on 49 files, 14:26:22 to 14:31:54).
- 11 GREEN ON EVERY FILE I RAN, each equal code on every row and build the game can make (STATED, by reading):
  - 5 of l.79 `weapon_anim_scale_rule` (the scale laid to 1, to the raw cooldown, off the wind-up, off the span, off the second ring): the shortest period a build holds is over `w_pyre_anim_s` on every row (held by the premise test of the file), so the scale is 1 everywhere.
  - the `min` of pyre_nova.ts l.23 and the `max` of l.25: the last radius is over `w_pyre_ring_from_L` on every row (premise test), and the first tick's outer edge, `w_pyre_ring_from_L` and one step, is over `w_pyre_ring_band_L` (both 0.5 L in the data).
  - one id for both tells of an attack: the two tells are never said on one tick, and a shape not said on a tick loses its id (frame.ts l.362 to l.363).
  - `into >= span` of pyre_nova.ts l.63 made `>` or cut: l.79 drops a ring on its last tick, so l.63 is never true.
  - `from` cut from the hit: the knight's place is what a hit says when none is given (frame.ts l.626 to l.628).
- NOT RUN in the probe: tests/sim/weapons/made_7e_grid.test.ts, made_7d_share_zero.test.ts, pyre_nova.real.test.ts, tests/world/sheets/items.test.ts, tests/scenes/level/show-stands.test.ts (they ran once, unchanged src, in the folder run below where they lie in the folder).

PICKS (rule 24; each as built, no line of code moved; named to the keeper):
- PICK N1 (l.130 notes, "grows from 0.5 L to its last radius between 0.25 and 0.85 s", names no place for the first tick): the outer edge grows by equal steps, stands one step past `w_pyre_ring_from_L` on the first tick of the hit span and on the last radius on the last tick (pyre_nova.ts l.22 to l.26). REASON: the last radius is then reached inside the span l.130 names, as iron_bulwark.ts does. To undo: pyre_nova.ts l.24 and one test.
- PICK N2 (l.438 against the rows): Rank 1 under the most Area a build holds ends at 4.950 L (3.0 by `area_mult_cap`), under the cap; the other five rows end on the cap (probe figures, STATED; the test reckons each from the data). No fault: the plan's line says "never past". Held as it falls.
- PICK N3 (l.452): held for a body that stands within the last radius less one push of the knight; a body farther out is pushed past the last radius before the second ring comes to it (STATED by the row's numbers, 3.4 L and 1.1 L; no fault of the plan).
- The tell stands as the PICK already written in pyre_nova.ts l.57 to l.59 (the lead's working value).
FAULTS OF THE PLAN OR THE DATA: none found on these lines. The plan line numbers cited in pyre_nova.ts (l.130, l.424, l.426, l.438, l.439; SOUND.md l.292) are right; its first line says "l.422 to l.465" and the section ends at l.466, a blank line.

MEASURED on 83e0b24e (tree clean before and after; free 2,264 MB after). BESIDE THE RUN, said: I wrote text files under /tmp, read files of the clone with sed and rg, ran `ps` twice and one python script of under a second that wrote one file under /tmp; no test, no build, no git write. The two 74-file runs took 3:35 and 2:38 here against 2:07 and 2:06 on 1c2b6ed4 (the same list, 12 tests fewer): the slower times stand beside that reading and writing; all green, no time limit met.
- 74 files (the list of the round B head's measure) at 0.75: exit 0, 74 files passed, 4,722 tests passed + 4 expected fail of 4,726 (14:35:10 to 14:38:45); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: exit 0, 74 files passed, 4,720 passed + 4 expected fail of 4,724 (14:38:46 to 14:41:24); the 2 fewer are of tests/sim/enemies/elites/cards-window.test.ts, said before. The new file: 231 of 231 at both.
- npx tsc --noEmit exit 0 (14:41:25 to 14:41:43); node tools/plan-values.mjs --check exit 0; npm run build exit 0 (14:41:43 to 14:42:14).
- npx vitest run tests/sim/weapons: exit 0, 130 files passed, 5,017 tests passed, 1 skipped (14:42:15 to 15:02:44; steel_pulse_loop.test.ts 751 s of it, 11 of 11).
NOT RUN: the whole npm test (the whole vitest list), the folder at 1.00, the 59 test files that read a stored ride, npm run bots, node tools/replay.mjs, the play proof, the page.
WHAT A PLAYER SEES: nothing new. No rule and no look moves; the sha holds comments and tests.
NEXT ROW, my pick: Weapon 8, src/sim/weapons/frost_horn.ts (BALANCE-weapons.md l.467 to l.510), then the word of wb26 in frostfire_maelstrom.ts when the contract's sha is in my mail.

