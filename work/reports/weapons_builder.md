## THE LONGBOW'S HOLD AT THE RELEASE: NOTHING IN REACH SPENDS NO COOLDOWN (the lead's ruling of 8:56 AM MT Dec 9, wb17, which turns his own of 7:36 AM; OWED O2304)

Written at 10:58:47 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED.
STORED RIDES MOVE BY IT: FOUR OF replays/ (one of them, la7-5-all-seed-0, equal on my chain until now), NONE of the 12 of judged/ that were equal on 30de230f (named under THE STORED RIDES). HELD for the rules round, as ordered.

- THE HEAD MEASURED: fcbd06113f568f3e0b7796aece237ad463d90c2c. Under it: 52975f2426f2703feda92e01c33ad0955a8371c8 (the test turned and the cure, one commit), under that f987d871a677bb9d5cb40f3529a4d7e1abbd110d, a MERGE of c42150a445e30cd0058f841b240c1c5f9d04c8e9 (the Longbow's clauses, taken 8:56 AM) under 30de230fb09d9d1f840d7f8e9845a7125a524d1c (the gate's cure, held): the test to turn stood only on the c42150a4 line. main 988badfcc1f3260a6bc346f61221a67cef699955 under all (merged under, never rebased, never forced). The Fireball line (83dcaac4) is NOT under it.
- FILES against 30de230f beside what c42150a4 brought: src/sim/weapons/longbow.ts (the cure: `loose` says whether an arrow left; at the release, where none left, the lost shot's cooldown is over as of that tick: `nextAt`, the key of frame.ts's `cycle`, as iron_bulwark.ts writes it); tests/sim/weapons/longbow_clauses.test.ts (327 tests to 339); tests/sim/weapons/steel_pulse_loop.test.ts (one number of the bed, RING_LAND, and its note: below).
- THE RULING: "where nothing is in reach at the release, no arrow leaves and NO cooldown is spent; the bow stands ready as at a full cooldown and the shot starts anew on the step a foe is in reach, the arrow a draw later" (BALANCE-weapons.md l.312, "holds when nothing is in reach").

RED FIRST (MEASURED, 09:39:48 to 09:39:52 MT, the turned tests on the code as built, tsc clean): 12 failed, 327 passed of 339: on each of the six rows "no arrow leaves and no cooldown is spent: the foe is back in reach on the next tick, the shot starts anew on that tick and the arrow leaves a draw later" (expected 0 to be 1, or 3 on the Evolved row) and "the shot that starts anew after a lost one spends its cooldown from its own start" (e.g. expected [38] to deeply equal [9, 48]). With the cure: 339 of 339 (09:40:25 to 09:40:28).
THE TESTS: the test of 7:36 AM ("the cooldown is spent, as built") is TURNED by the lead's order, not kept; beside it two new on each row: the ready bow however long the wait (green as built: a bow whose spent cooldown is over fires as a held one does), and the cooldown from the new shot's own start.
TEETH (a PROBE of mine, STATED: wrong lines laid on the cured file, the file run on each): as built 12 red; ready after every release 102; ready only when arrows left 108; a new whole cooldown from the release 12; the arrow let go with no new draw 12.

MEASURED on fcbd0611, alone (tree clean before and after; free 2,279 MB after). BESIDE THE RUN: nothing run; one mail written to the lead and one read from the keeper.
- 55 files (the 54 of the Longbow's sweep and tests/sim/weapons/longbow_clauses.test.ts) as the data stands (0.75): 1,869 of 1,869, exit 0 (10:35:21 to 10:35:52); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: 1,869 of 1,869, exit 0 (10:35:52 to 10:36:21).
- npx tsc --noEmit exit 0; node tools/plan-values.mjs --check exit 0; npm run build exit 0 (10:36:21 to 10:37:05).
- npx vitest run tests/sim/weapons: 127 files, 4,324 passed, 1 skipped, exit 0 (10:37:05 to 10:57:25).
NOT RUN: the whole npm test (the whole vitest list), the folder at 1.00, the 59 test files that read a stored ride (on 30de230f: one red file, the capture builder's tests/capture/players-ride.test.ts; with la7-5-all-seed-0 moved, more of them may go red: UNKNOWN), tests/sim/weapons/made_7e_grid.test.ts apart from the folder run, npm run bots, node tools/replay.mjs ON THIS HEAD (run on 52975f24, whose src is the same: the two shas differ by two test files alone, MEASURED by name), the play proof, the page.

THE RED OF MY OWN THAT THE CURE MADE, AND ITS ANSWER (MEASURED). The folder run on 52975f24 (09:59:59 to 10:21:05) was RED, exit 1: 1 failed, 4,323 passed, 1 skipped: tests/sim/weapons/steel_pulse_loop.test.ts, "the ride has what is asked: bodies pushed in the locked ring, and a body in the air": expected 0 to be greater than 0. The bots' real ride on LA5.10 with the bed's first seed carries the Longbow; the cure moved it: before, 82 capsules, 1 body pushed in a locked ring, 1 in the air; after, 149 capsules, 0 and 0. No rule failed and no asking is moved or cut. The land of that ride, RING_LAND, is the bed's own pick (the lead's order of Dec 5, 7:55 AM MT), and the file says of it "a later round's rules that move this ride may take the witness away with no rule failed"; it was picked again once before, the same way. PICKED AGAIN by riding, on the cure, the last level of each of the other seven lands with the bed's first seed (a probe: seven scratch copies of the file, deleted; 10:22:29 to 10:34:23); each: capsules; in a locked ring; in the air: LA1.10: 59; 5; 0. LA2.10: 51; 12; 2. LA3.10: 51; 6; 0. LA4.10: 81; 1; 2. LA5.10: 149; 0; 0. LA6.10: 106; 1; 2. LA7.10: 77; 38; 2. LA8.10: 160; 3; 2. Land 7 is taken (of the five that show both, each with 2 in the air, the most in the ring). The file's own ride on fcbd0611 (the folder run): LA7.10: 77 capsules, 38 in a locked ring, 2 in the air, 0 capsules whose end is not the body's place. THIS WITNESS HANGS ON THE BOTS' RIDE AND WILL MOVE AGAIN whenever a rule moves that ride (the rules round merges more): a red there is the ride's, read first as such.

THE STORED RIDES REPLAYED (MEASURED on 52975f24, `node tools/replay.mjs`, alone, 09:44:39 to 09:59:58, exit 1): 14 of 21 equal at every checkpoint and at the end.
- THE BASE, as for the gate's cure: the three of replays/ my chain had moved already (the burst cure) were laid as the scratch files recorded on 889d53be (kept outside the clone, committed nowhere, replays/ put back after); the other three of replays/ and all of judged/ were replayed as stored. On 30de230f against that base all six of replays/ and 12 of 15 of judged/ were equal (the record below).
- replays/, FOUR MOVE BY THIS CURE:
  - la7-5-all-seed-0, against the STORED file: checkpoint 42 of 130 (livePlay, step 13,682, world tick 13,401); the play reaches no end in the file's steps. NEW: this ride was equal on every sha of my chain before.
  - la1-1-all-seed-0, against its scratch file: checkpoint 115 of 125 (livePlay, step 35,885, world tick 34,996); no end reached.
  - la1-1-none-seed-0, against its scratch file: checkpoint 49 of 118 (beforeHand, step 18,312, world tick 18,092); the end hash the same as recorded (clear at tick 41,384).
  - la1-5-all-seed-0, against its scratch file: checkpoint 46 of 135 (livePlay, step 13,613, world tick 13,292).
  la1-1-death and la1-1-death-revive: equal.
- judged/: the 12 that were equal on 30de230f are EQUAL. The three that the gate's cure moves move at the same checkpoints as on 30de230f (81 of 121, 83 of 121, 74 of 191): what this cure does to them after those checkpoints is UNKNOWN.
- NOT DONE: no ride stored anew by me (the pen of the stored rides is not mine); nothing of replays/ or judged/ is in my commits.

ALSO SET RIGHT in this head (comments and titles alone): two plan line numbers of longbow_clauses.test.ts were wrong, the words quoted right: aim_reach_nearest_L is BALANCE-weapons.md l.68 (the file said l.66), aim_view_margin_L l.71 (it said l.69). The lead found the like in the Fireball's file (l.67, l.70, l.71 are l.70, l.72, l.75): that file is on another line and is set right there. SEEN, NOT TOUCHED: src/sim/weapons/frame.ts l.165 cites "BALANCE-weapons.md l.71" for aim_hold_when_empty, which stands at l.75.

## THE CURE OF THE RE-HIT GATE OF THE MORNING STAR OF RUIN: THE GATE IS A BALL'S OWN (the lead's order of 3:57 AM MT Dec 9, confirmed 4:21 AM; OWED O2237)

Written at 05:19:08 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED.
THREE STORED RIDES MOVE BY IT, ALL OF judged/, NONE OF replays/ (named under (b)): by the lead's ruling this sha rides only in a round that stores the rides anew.

- THE SHA MEASURED: 7205a489fa639a55f87ed3b7c1a94dc302b9d20c, ONE commit over 889d53bed717868673d9a30c3b61d9de8af24d2c (the Flail sweep and its record, taken by the lead at 4:21 AM); main 988badfcc1f3260a6bc346f61221a67cef699955 under it (merged under, never rebased, never forced).
- FILES: src/sim/weapons/spiked_flail.ts (the cure, in `swing`), tests/sim/weapons/spiked_flail_clauses.test.ts (138 tests to 182). src/sim/weapons/comet_flail.ts: NOT TOUCHED (MEASURED by name, `git diff --name-only --no-renames` of the two shas: the two files above alone).
- THE FAULT (ruled): `swing` kept ONE gate a foe for every ball. Under Attack speed the two balls of the Evolved row pass a foe sooner after each other than `weapon_rehit_gate_s`, so every second pass was shut out (BALANCE-weapons.md l.84, l.266).
- THE CURE: each ball keeps a gate of its own in the weapon's state (`gate` for the first ball, `gate1` for the second). The first ball's keeps the name the one gate had, so the state of a weapon of one ball is bit for bit as it was. No number added; no setting read that was not read before.

RED FIRST (MEASURED, 04:34:29 to 04:34:33 MT, the new tests on the code of 889d53be, tsc clean): 5 failed, 177 passed of 182, every red on the Evolved row:
- "with the most Attack speed a foe on the chain takes one hit a ball a shortened circle" (the clause I left out of the sweep, now written for every row with no condition): expected 4 to be 8.
- "the hits of a foe on the chain come a ball's pass apart", under the most Attack speed, and under the most Attack speed and Area: expected 4 to be 8.
- "under the most Attack speed a big target in reach takes one hit a ball a pass (l.266)", a body of the boss's hurt radius and of the lord's: expected 6 to be 8.
With the cure: 182 of 182.
THE NEW TESTS (44): a premise (the data reaches the case: on some row a ball passes sooner after the last ball than the gate; no ball's own circle is shorter than the gate); a row, the one clause above with its condition taken off (it ran on five rows, now on six); a row, three builds of "a ball's pass apart", two sizes of big target under the most Attack speed, "the gate is still a gate" for each ball (a foe a ball rests on is hit once a gate's time); for the rows of one ball, the gate's state as it was before the cure (AS BUILT, said in the test: the name `gate`, the foe's id against the tick it may be hit again).
TEETH (a PROBE of mine, STATED: 10 wrong lines laid on the cured file, the new file run on each, not run alone): one gate for all balls 5 red; the first ball's gate under another name 5 red; the second ball never gated 10; the second ball's gate never let go 9; no gate let go 55; no gate read 61; the gate one tick long 12, one tick short 12; the ball's number folded to one gate 5. NOT HELD: the two balls' gates under each other's names (182 green): the state alone differs, no hit; no clause of the plan names it.

(a) THE ROWS OF ONE BALL, RANKS 1 TO 5, THE SAME BEFORE AND AFTER: MEASURED by a scratch test of mine (committed nowhere, removed) run on 889d53be and on the cure: 12 still bodies round the knight at three distances, 8 circles, each row under no gain, the most Attack speed, the most Area, and the most of all three. For each: the count of hits, the sum, a hash of every hit as it was sent, with its tick and a hash of the weapon's own state. Ranks 1 to 5: 20 lines of 20 equal to the letter. The Evolved row with no Attack speed (2 lines): hits and their hash equal (386 hits), the state alone differs (it holds `gate1`). The Evolved row with Attack speed (2 lines): 196 hits before, 388 after. These figures are a probe's (STATED) but for what the tests above hold.
(c) THE COMET FLAIL: file not touched; the same scratch test, 4 lines (the four builds), equal to the letter; its tests in the folder green (below).

(b) THE STORED RIDES REPLAYED (MEASURED, `node tools/replay.mjs`, alone, 04:41:13 to 04:57:11 MT, exit 1): 18 of 21 equal at every checkpoint and at the end.
- THE BASE: my chain already moved three rides of replays/ by the burst cure (la1-1-all-seed-0, la1-1-none-seed-0, la1-5-all-seed-0). So I recorded the six of replays/ anew ON 889d53be (`node bots/run.mjs --record replays`, alone, 04:21:16 to 04:31:20, exit 0, 6 of 6; a scratch recording, committed nowhere, replays/ put back) and laid those three scratch files for the replay; the other three of replays/ and all of judged/ were replayed as stored.
- replays/, all six EQUAL under the cure: la1-1-death, la1-1-death-revive, la7-5-all-seed-0 against the STORED files; la1-1-all-seed-0, la1-1-none-seed-0, la1-5-all-seed-0 against the scratch files of 889d53be. The gate cure moves no ride of replays/.
- judged/, 12 of 15 EQUAL. THE THREE THAT MOVE, the only three of the 21 stored files that take the Morning Star of Ruin (MEASURED by a search of the files for the chest's choice):
  - judged/la1-1-none-seed-20261203-phone-upright.json: the Morning Star taken at tick 25,454; moves at checkpoint 81 of 121 (afterCollect, step 25,476, world tick 24,550); the play reaches no end in the file's steps (stored end: clear at tick 38,384).
  - judged/la1-1-none-seed-20261203-wide.json: taken at tick 25,793; moves at checkpoint 83 of 121 (afterCollect, step 25,815, world tick 24,869); no end reached (stored: clear at tick 38,570).
  - judged/la1-10-all-seed-20261203-ipad.json: taken at tick 20,371; moves at checkpoint 74 of 191 (afterCollect, step 20,393, world tick 19,719); no end reached (stored: clear at tick 60,674).
  Each moves at its first checkpoint after the Morning Star is taken (the state then holds the second ball's gate), and plays on to another ride than the stored one. These three were equal on my chain before this sha (the record of the burst cure, below: "All 15 of judged/ ... equal"). They are the same three that later take the Comet Flail.
- NOT DONE: no ride stored anew by me (the pen of the stored rides is not mine); nothing of replays/ or judged/ is in my commits.

MEASURED on 7205a489 (tree clean before and after; free 2,291 MB after). BESIDE THE RUN, said: while it ran I read its times file, the replay's log and record, this report and the three judged files (rg, sed, node reading JSON); no test, no build, no git write.
- the 26 files that name the Flail (tests/sim/weapons 16, tests/data 3, tests/world/effects 3, tests/sim/cards, contract, enemies, integration 1 each) as the data stands (0.75): 26 files, 799 of 799, exit 0 (04:36:44 to 04:38:39); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: 799 of 799, exit 0 (04:38:39 to 04:40:28).
- npx tsc --noEmit exit 0 (04:40:28 to 04:40:44); node tools/plan-values.mjs --check exit 0; npm run build exit 0 (04:40:44 to 04:41:12).
- npx vitest run tests/sim/weapons: 126 files, 3,985 passed, 1 skipped, exit 0 (04:57:11 to 05:17:59). (3,941 before, and the 44 new.)
NOT RUN: the whole npm test (the whole vitest list); the folder at 1.00; the test files outside tests/sim/weapons that read a stored ride (59 by my list of the burst cure): those that replay one of the three judged rides above will be red on this sha until the three are stored anew, WHICH ONES IS UNKNOWN; npm run bots beyond the scratch recording; the play proof; the page.

READINGS (no PICK of a number; each easy to undo):
- The gate's key: a gate a ball (the lead's "keyed by ball and foe"), the first under the old name. The other way (one gate, keys of ball and foe joined) would have changed the state of a weapon of one ball or needed a second form of key.
- A foe that a ball rests on is hit by that ball once a gate's time, as before; the plan's l.84 says no more of it.

FOR THE KEEPER: O2237 answered by this sha; it waits on the lead's call of the round that stores the rides anew (three judged rides).

## TESTS ALONE: THE CLAUSES OF THE SPIKED FLAIL THAT NO TEST OF THE FOLDER HELD, AND THE LEAD'S TWO RULINGS ON SUNDERLANCE HELD BY CLAUSES (the lead's mail of 3:31 AM MT Dec 9, points 4 and 5)

Written at 04:19:22 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED.

- THE SHA MEASURED: 29d227889bad0a0e74ca2291cc34764eccfcc6ef, ONE commit over 0998777093449e0e3cf1611d391a1689c2222a51 (the Lance sweep and its record, taken by the lead at 3:31 AM); main 988badfcc1f3260a6bc346f61221a67cef699955 under it (merged under, never rebased, never forced).
- FILES (tests alone, no line of the rules): tests/sim/weapons/spiked_flail_clauses.test.ts (new, 138 tests; its own limit by name, 120,000 ms; beds at the view of 1 by name; two tests of the radial hold lay the window at 1.00x by hand and say so), tests/sim/weapons/knight_lance_clauses.test.ts (5 tests added, 224 to 229).
- No stored ride moves by it (STATED: no path under src/ changes).

MEASURED on 29d22788 (tree clean before and after; free 2,293 MB after). BESIDE THE RUN, said: while it ran I wrote one text file under /tmp and read this report with sed; no test, no build, no git write, no other process of mine.
- the three files (spiked_flail_clauses, spiked_flail.test, knight_lance_clauses) as the data stands (0.75): 3 files, 386 of 386, exit 0 (03:57:56 to 03:58:00); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: 386 of 386, exit 0 (03:58:00 to 03:58:04).
- npx tsc --noEmit exit 0 (03:58:04 to 03:58:19); node tools/plan-values.mjs --check exit 0; npm run build exit 0 (03:58:19 to 03:58:48).
- npx vitest run tests/sim/weapons: 126 files, 3,941 passed, 1 skipped, exit 0 (03:58:48 to 04:18:59).
NOT RUN: the whole npm test (the whole vitest list), the folder at 1.00, npm run bots, node tools/replay.mjs, the play proof, the page.

HOW THE CLAUSES WERE FOUND (a PROBE of mine, STATED: not run alone, its counts held by no test): src/sim/weapons/spiked_flail.ts changed a line at a time (48 changes, 3 more for the teeth), 22 test files that name the Flail run on each (599 tests). A change that left every test green is a clause no test held: 17 of the 48. NOT RUN against the changes: the three slow files that name the Flail (tests/sim/integration/forward-lift-ride.test.ts, tests/sim/weapons/comet_flail_quiver_spots.test.ts, tests/sim/weapons/fireball_quiver_spots.test.ts); STATED by reading: the first says it does not hold the Flail's first place, the other two ride the Quiver's ball, and the third never carries the Flail.

THE CLAUSES NOW HELD, each with the wrong line it stayed green on before (0 red of 599) and the tests of the new file red on that line now (probe, of 138):
- l.126 "the ball starts on the facing when the weapon is taken": started a quarter turn aside: 96 red (before 0; started behind it and started at angle 0 were held before by other tests).
- l.126 "when the weapon is TAKEN": a ball that turns with the knight when he turns: 6 red (a wrong line of my own making; no test of the 22 turns him).
- l.126 "Follows the knight: Yes": the chain hung from where he stood the tick before: 6 red (my own wrong line).
- l.266 "Attack speed shortens the circle" (BALANCE-build.md l.35): the row's period unscaled: 11 red. Before: 0.
- l.266 "Area scales chain and ball" (BALANCE-build.md l.36): the chain unscaled: 12 red; the chain scaled with no hold to the window's short side: 12 red. Before: 0 each.
- The ball's whole path of a tick hits (as built): only the tick's end place tested: 12 red. Before: 0.
- The hit's origin, the ball's place at the tick's start (the PICK of spiked_flail.ts l.49): from the tick's end: 6 red. Before: 0.
- A prop in the ball's reach is given to the field: half the reach: 6 red. Before: 0.
- The beat pass (SOUND.md l.281, l.283): never said: 18 red; said every tick: 18; said as the ball passes behind: 12; passes the side: 13; said at the knight's place: 12; the front taken as the facing at the take: 6 (my own wrong line). Before: 0 each.
- The shown ball (the scene's): half the radius: 12 red; the tick's start place: 84; one id for both balls: 6. Before: 0 each.
- l.266 "a boss in reach takes one hit per ball pass": written new (a body of the boss's and of the lord's hurt radius where the ball touches it longest); the gate halved: 10 red (gate changes were held before by other tests).

NOT HELD, and why:
- THE FAULT below (Evolved, one hit a ball a pass under the most Attack speed): red on the real code, not written in; the cure is ordered as its own sha (the lead, 3:57 AM).
- `after % TURN` taken off, and Rot laid twice a hit: no behaviour changes (the same angle; the same mark renewed). No test.
- "Projectile count does nothing (two balls stay two)", "Duration, Projectile speed and pierce do nothing": STATED held by tests/sim/weapons/reads.test.ts (what a weapon reads, by a measure); no clause of mine.

READINGS THE TESTS TAKE (each the code's own; easy to undo by its one test):
- The shown ball is the ball's place at the END of the tick's turn: on the tick the weapon is taken it is one tick's turn past the facing.
- The beat pass is said on the tick a ball's turn crosses the knight's facing of that tick, at the ball's place at the tick's end; none is said at the take.
- The hit's origin is the ball's place at the tick's start (the PICK already listed, spiked_flail.ts l.49).
- "Where the ball touches it longest": a body whose centre is sqrt(chain^2 - (ball radius + hurt radius)^2) from the knight (my reckoning; the test says its premise).
- The lord's size is laid on a body of the form boss (the contract has no form lord).

A FAULT OF THE CODE AGAINST THE PLAN (mailed 03:49:46 MT; RULED by the lead at 3:57 AM: "YOUR READING IS THE PLANS ... THE CURE IS ORDERED: the gate keyed by ball and foe"): the Morning Star of Ruin loses half its hits under Attack speed. STATED (a probe, one scratch test, removed): a still foe on the chain, 8 circles: no Attack speed 16 hits of 16, 22.61 a second; the most (rate 1.45) 8 of 16, 16.38 a second. spiked_flail.ts l.28 to l.47 keeps one re-hit gate a foe for both balls; BALANCE-weapons.md l.84 gives the gate to "a weapon shape". NOT CURED in this sha.

A WRONG LINE NUMBER OF MINE, set right here: my mail of 03:49 cited BALANCE-weapons.md l.264 for "Attack speed shortens the circle ... a boss in reach takes one hit per ball pass". Those words are l.266 (l.264 is the Evolved rank add: "two balls, damage 13 each"). The lead's ruling reads both lines by their right numbers.

THE LEAD'S ORDER OF 3:31 AM, POINT (4), "say which did": NO test of the folder held either ruling before this sha (a probe of mine: the burst's radius unscaled by Area and Smite laid on the burst both left knight_lance_clauses.test.ts and sunderlance_burst.test.ts green; no test laid a body beside Sunderlance's line under Area). Now held in tests/sim/weapons/knight_lance_clauses.test.ts, the readings quoted at the clauses: GAP 1 the width of the line (2 tests), GAP 1 the radius of the burst (2 tests), GAP 2 no Smite on the burst (1 test); red on the wrong lines (probe): the line's width unscaled on Sunderlance alone: 2 red; the burst's radius unscaled: 2; Smite on the burst: 1.

NOT DONE: the cure of the fault above (ordered at 3:57 AM as its own sha over this one: begun after this record); O1060 held by the lead's order; O158 waits on O154 and O156; the next weapon of the plan's list (Weapon 4, the Longbow) is not begun.

## TESTS ALONE: THE CLAUSES OF WEAPON 6 (src/sim/weapons/cinder_hatchets.ts; game-plan/BALANCE-weapons.md l.375 to l.421), EACH HELD BY A TEST (the lead's order of 11:14 AM MT Dec 9, wb19 point 5; the keeper's row O2339)

Written at 12:45:56 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED.

- THE SHA MEASURED: 07c7362c2b00f83171045d52bcbeea246854cd20, ONE commit over 748e4bd8e54ea698795faf69918de82b72513dcb (the lead took it at 11:14 AM for the round after); main 988badfcc1f3260a6bc346f61221a67cef699955 under it (merged under, never rebased, never forced). This record is one commit more, of this file alone.
- FILE (tests alone, no line of src): tests/sim/weapons/cinder_hatchets_clauses.test.ts (new, 269 tests; its own limit by name, FILE_MS 120,000 ms; beds at the view of 1 by name, BED_VIEW of helper.ts and builtMost of most_build.ts; every loop a count of ticks or rows; no number of the game typed).
- No stored ride moves by it (STATED: no path under src/ changes).
- WORDING (the lead's rule of 11:44 AM, wb22): this record names file, line and count. The test file's header and test names stand in the plan's words and were not rewritten for the rule (no change of what is tested); they are rewritten on the lead's word.

MEASURED on 07c7362c (tree clean before and after; free 2,270 MB after). BESIDE THE RUN, said: while it ran I wrote one text file under /tmp and read this report with rg and sed; no test, no build, no git write, no other process of mine.
- 57 files (the 56 that name the weapon or ride every weapon, and the new file) as the data stands (0.75): 57 files, 3,327 passed and 3 expected fail of 3,330, exit 0 (12:19:19 to 12:21:25); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: 57 files, 3,325 passed and 3 expected fail of 3,328, exit 0 (12:21:26 to 12:23:33); the new file 269 of 269 on both; the 2 tests fewer at 1.00 are of tests/sim/enemies/elites/cards-window.test.ts (1,579 tests at 0.75, 1,577 at 1.00; not my file, a count that follows the view).
- npx tsc --noEmit exit 0 (12:23:33 to 12:23:49); node tools/plan-values.mjs --check exit 0; npm run build exit 0 (12:23:49 to 12:24:16).
- npx vitest run tests/sim/weapons: 129 files, 4,730 passed, 1 skipped, exit 0 (12:24:17 to 12:45:21).
NOT RUN: the whole npm test (the whole vitest list), the folder at 1.00, npm run bots, node tools/replay.mjs, the play proof, the page.

HOW THE CLAUSES WERE FOUND (PROBES of mine, STATED: run beside nothing of a measure, their counts held by no test). 123 one-line changes of src/sim/weapons/cinder_hatchets.ts, each run and put back (the tree read clean after each sweep):
- s1 (11:22:25 to 11:33:38), 9 files that name the weapon (base 227 passed, 1 expected fail): 78 changes red, 45 green.
- s2 (11:33:38 to 11:53:54), the 45 on 28 more files (the 37 together: base 1,157 passed, 2 expected fail): 2 red, 43 green.
- s4 (12:05:51 to 12:18:56), the 43 on 14 more files (base 262 passed): 4 red (speed_no_fletch, speed_rate, reads_no_speed, reads_duration, 2 tests each), 39 green on all 51 files.
- s3 (11:58:00 to 12:04:02), all 123 on the new file alone: 106 red, 17 green.
- NOT RUN in the sweeps: tests/sim/weapons/cinder_hatchets.real.test.ts, tests/sim/integration/roll-strike-ride.test.ts, tests/sim/integration/forward-lift-ride.test.ts, tests/world/kit/ui_kit.test.ts, tests/ui/binders/land_view-ring.test.ts, tests/sim/enemies/elites/cards-window.test.ts, tests/sim/enemies/elites/made_7e_grid.test.ts, and the 15 files whose word "cinder" names a foe and not the weapon.

THE 29 CHANGES GREEN ON ALL 51 FILES AND RED ON THE NEW FILE NOW (name of the change in /tmp/reads/hx/s3.json; red tests of 269; the plan line the test cites):
- BALANCE-weapons.md l.391 with BALANCE-build.md l.37: range_area 14, range_speed 12, go_overshoots 12, end_never 15, shot_always_zero 6.
- l.390: speed_double 55, speed_area 12 (speed_no_fletch 24 and speed_rate 36 also red here; s4 found them held by 2 older tests).
- l.392 and l.405: hit_area 121, show_small 18.
- l.383 to l.388 and BALANCE-build.md l.38: pierces_never 6, pierces_fletch_only 6, hits_no_stop 12, cap_any_volley 6, cap_ends 6.
- the order of one tick (as built): met_end_only 18, met_unsorted 6, met_far_first 12; props_none 6.
- the facts of contract 2 on a hit (src/sim/contract/modules.ts, EnemyHit): hit_from_end 6, hit_from_knight 6, hit_no_pierces 6.
- BALANCE-build.md l.81: burn_row_damage 8.
- l.379, l.388, l.393 (the evolved row): burst_unsized 2, burst_double 5, burst_flash_small 2, burst_no_props 1, burst_unsorted 1, burst_no_quiver_share 1, burst_from_knight 1.

THE 10 CHANGES STILL GREEN ON ALL 52 FILES, and why (NOT HELD):
- spacing_lone_zero, fan_lone_off: no row of `w_hatchets_count` is 1 (l.383 to l.388); no behaviour changes.
- fan_right_first: the same set of ways in another order; no behaviour changes.
- burst_burn_always: only the evolved row has the burst and its `w_hatchets_burn` is Yes; no behaviour changes.
- scale_one, scale_raw_cooldown (BALANCE-weapons.md l.79, `weapon_anim_scale_rule`): the period is never under `w_hatchets_anim_s` on any row with the most Attack speed (probe below); no behaviour changes.
- quiver_keep_all: the list only grows; no behaviour changes within the rides tried.
- quiver_keep_this_only: NOT HELD and a behaviour does change: it needs a body moved between two volleys in flight under the most Attack speed. BALANCE-build.md l.24 is read as per volley, as built.
- pierces_always, pierces_row_only: every row's `w_hatchets_pierce` is 1 or more; no behaviour changes.
Green on the new file alone and red in the older files (so held): burst_no_burn, barrier_ignored, barrier_no_end, wall_ignored, wall_no_end (tests/sim/weapons/cinder_hatchets.test.ts, tests/sim/weapons/cinder_hatchets_wall.test.ts); reads_no_speed, reads_duration (tests/sim/weapons/reads.test.ts).

A PROBE FOR l.395 AND l.79 (STATED; a test of mine not committed; each row with the most Attack speed, no Quiver): the build's rate 1.450 on every row; the period 0.6897 s (Rank 1, 2, 3), 0.5517 s (Rank 4), 0.5655 s (Rank 5), 0.5517 s (Evolved) against `w_hatchets_anim_s` 0.25; ticks between volleys 42, 42, 42, 34, 34, 34; ticks of one flight 36 on every row; capsules of the weapon on the field at once, the most over 6 periods: 3, 4, 4, 8, 10, 12 against the row's count 3, 4, 4, 4, 5, 6.

GAPS OF THE PLAN, each to the lead first, nothing cured:
- GAP 1 (BALANCE-weapons.md l.395 against l.379, l.388, l.393 and SOUND.md l.290): l.395 names "up to 3 bursts". The other four lines give one burst for each hatchet of the evolved row that has hit. As built: up to 6 on one tick on the evolved row, 9 with the Quiver. The new file holds the count AS THE ROWS GIVE IT, computed from the data, and names l.395 in the test's title. Easiest to undo: one test.
- GAP 2 (l.395, the count in flight): l.395 counts one volley. With the most Attack speed Rank 4, Rank 5 and Evolved have a period shorter than the flight (34 ticks against 36), so two volleys are in flight at once (the probe above: 8, 10, 12). Held as computed from the data.
- NOT HELD (l.405, "at least 1" for a lone body at the distance the line names): on a row of an even count a body with no size dead ahead lies between two lines: the nearest lines pass 0.26 L off it against a radius of 0.25 L (my reckoning, STATED), so a body's own size of about 0.012 L or more is needed; the data's sizes of bodies were not read for it. The older test of tests/sim/weapons/cinder_hatchets.test.ts holds the mean over the fan. l.407 IS held for the evolved row by the new file.

A FINDING ON AN OLDER TEST OF MINE (not changed): the test "Area scales the hatchet and not its range" of tests/sim/weapons/cinder_hatchets.test.ts did not hold the range (range_area stayed green on all 51 files): it reads no place past the range's end. The new file holds it (14 red).

STALE PLAN LINE NUMBERS IN src (the keeper's row O2340; no line of src is in this sha, so they wait for my next sha that holds src): src/sim/weapons/frame.ts l.165 and src/sim/weapons/storm_falcons.ts l.193 cite BALANCE-weapons.md l.71 where the words stand on l.75; src/sim/weapons/frame.ts l.156 cites l.76 where `weapon_anim_scale_rule` stands on l.79; src/sim/weapons/cinder_hatchets.ts l.67 cites l.392 where the words stand on l.393, and l.71 cites l.393 where they stand on l.394.

READINGS THE NEW FILE TAKES (each the code's own, named where it is held; easy to undo by its one test): the burst is on the tick the hatchet ends, at the place of the body it hit last (the PICK of cinder_hatchets.ts on l.393 against l.379); the burst lays the row's Burn (the PICK on l.394); a hatchet is shown from the tick it left; the hits of one tick and of one burst go nearest first; a prop on a line or in a burst is given to the field and spends no hit. No new PICK.

NOT DONE: the 10 changes above; the l.405 clause above; the stale line numbers (they need src); the sweep's 7 slow files and the whole npm test.

## THE FIREBALL'S CLAUSES: THREE PLAN LINE NUMBERS SET RIGHT (found by the lead, wb18 of 10:08 AM MT Dec 9: "On main the line is l.70 ... you wrote l.67")

Written at 11:00:49 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. A FAULT OF MINE: in tests/sim/weapons/fireball_clauses.test.ts of 73111141 three settings of game-plan/BALANCE-weapons.md were cited at the wrong lines, the words quoted right: aim_reach_densest_L is l.70 (I wrote l.67), aim_densest_grid_L l.72 (l.70), aim_hold_when_empty l.75 (l.71). The section below this one, written before the finding, still says l.67 in its READING B: read l.70 there.
- THE SHA: 19c191e06379bb8e3418957947adcd2f75d67b06, ONE commit over 83dcaac4f412b340326273373b0b5ded1e6afd61 (taken by the lead 10:08 AM); one path, the test file; ten numbers in its header and three titles, no test's body (MEASURED by reading the diff).
- MEASURED on 19c191e0 (11:00:05 to 11:00:28, nothing beside it): the file alone as the data stands (0.75): 193 of 193; with the ONE line 1.00 laid at l.2758 and put back: 193 of 193; npx tsc --noEmit exit 0; node tools/plan-values.mjs --check exit 0.
- NOT RUN on it: the 53 other files of the sweep's list, npm run build, the folder, the whole npm test, bots, replay (STATED: comments and titles alone; all of them were measured on 73111141, the record below).
- EVERY OTHER PLAN LINE of the two headers (the Fireball's and the Longbow's) checked by a search of the plan for the words quoted (a probe of mine, STATED): the line numbers of the rest are right. The Longbow's two (l.66, l.69 for l.68, l.71) are set right on the line of the Longbow's hold (fcbd0611).

## TESTS ALONE: THE CLAUSES OF THE FIREBALL'S PLAN LINES, EACH HELD BY A TEST (the lead's order of 7:36 AM MT Dec 9, wb16: "the same sweep of Weapon 5, the Fireball")

Written at 09:36:45 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. This section stands below the first one for the reason the Longbow's does.

- THE SHA MEASURED: 731111413465ba8251261ad9ce950078553a793f, ONE commit over c42150a445e30cd0058f841b240c1c5f9d04c8e9 (the Longbow line, taken by the lead 8:56 AM), a line of its own; main 988badfcc1f3260a6bc346f61221a67cef699955 under it (merged under, never rebased, never forced). 30de230f (the gate's cure, held) is NOT under it.
- FILE (tests alone, no line of the rules): tests/sim/weapons/fireball_clauses.test.ts (new, 193 tests over the six rows; its own limit by name, 120,000 ms; beds at the view of 1 by name, no test reads the view; every loop a count of ticks).
- No stored ride moves by it (STATED: no path under src/ changes). node tools/replay.mjs NOT RUN on it.

MEASURED on 73111141, alone (tree clean before and after; free 2,281 MB after). BESIDE THE RUN: nothing; I waited on its end marker.
- 54 files (the 53 of the sweep's list: the files that name the Fireball or Hellfire Barrage, but tests/sim/weapons/made_7e_grid.test.ts, and the 27 of the folder that ride every weapon; and the new file) as the data stands (0.75): 1,586 passed and 1 expected fail of 1,587, exit 0 (09:08:08 to 09:10:28); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: the same 1,586 and 1 of 1,587, exit 0 (09:10:29 to 09:12:52). The one expected fail is another file's own (a test marked to fail), as before this commit: 1,393 and 1 without the new file (a probe, 08:03:44 to 08:06:09).
- npx tsc --noEmit exit 0 (09:12:53 to 09:13:08); node tools/plan-values.mjs --check exit 0; npm run build exit 0 (09:13:08 to 09:13:39).
- npx vitest run tests/sim/weapons: 128 files, 4,461 passed, 1 skipped, exit 0 (09:13:40 to 09:35:49). 4,268 of c42150a4 and the 193.
NOT RUN: the whole npm test (the whole vitest list), the folder at 1.00, tests/sim/weapons/made_7e_grid.test.ts apart from the folder run, npm run bots, node tools/replay.mjs, the play proof, the page.

HOW THE CLAUSES WERE FOUND (a PROBE of mine, STATED: its counts are held by no test). src/sim/weapons/fireball.ts changed a line at a time, 97 changes, 48 files run on each (1,335 tests; 08:07:15 to 08:53:03; tsc was run once beside it at about 08:17, said). THE 48 ARE NOT THE 53: the five slowest files of the list were left out of the sweep (tests/sim/weapons/fireball_quiver_spots.test.ts, comet_flail_quiver_spots.test.ts, burrower_loop.test.ts, made_7d_share_zero.test.ts, tests/world/sheets/items.test.ts), so "green" below is green on 48 files and NOT RUN on those five. 74 changes went red, 23 stayed green. The new file was then run alone on the same 97 (08:58:59 to 09:06:10): red on 88; one more of the 9 went red after the last line was added to a test (run by hand): 89 of 97.

THE CLAUSES NOW HELD, each with the wrong line that was green before (0 red of 1,335) and the tests of the new file red on it now (probe, of 193; the counts of the run of 08:58:59, made before one line was added to one test and the file's header was changed):
- l.128 "Cast 0.20 s": the cast twice as long: 138 red. (No test of the 48 held the cast's length.)
- l.128 "a lob that always takes 0.50 s", l.358 "Attack speed": the lob shortened by Attack speed: 12 red.
- l.333, l.345 "in a plus turned to the facing": the plus an eighth of a turn off the facing: 9 red; the plus laid the other way round (seen only with the Quiver's diagonals): 1.
- l.333 "lands five blasts at once": the four outer blasts a tick late: 8 red.
- l.346 "each Quiver extra throws one more ball", thrown together: the Quiver's balls a tick late: 12 red.
- l.346 "one child blast on a diagonal", the order as built (the PICK of fireball.ts): the diagonals taken from the last: 1 red.
- l.358 "Area scales blast radius and child offset": the radius not scaled: 12 red; the aim's radius not scaled: 6; the offset not scaled: 3; the offset halved: 16; the push scaled by Area (the plan names no Area on the push): 6.
- l.333 "pushes", BALANCE-build.md l.112 "along the line away from the source": the push away from the knight: 12 red; the push turned to a pull: 12.
- l.71 "keeps its cooldown full and fires on the first frame a foe enters reach": the cooldown running on with nothing in reach: 12 red.
- BALANCE-build.md l.81 "its local hit after rider/rank bonuses, including an added shot's coefficient": the Burn laid at the row's own number: 8 red.
- SOUND.md l.287, l.288 (the PICK of fireball.ts: the beat `land` once a landing): the beat at every blast: 6 red; on every live tick: 30.
- A prop in a live blast (as built): no prop struck: 6 red; at half the radius: 6.
The other tests of the file hold clauses of the same lines that other files held already, written so that the lines are whole in one file. The 8 changes the new file alone stays green on: 5 that other files hold (the hit said to a guard as coming from the blast's centre and as an area hit, 3 red of 1,335 each; the gap between the Quiver's balls doubled and halved, 11 each; the fallback of the Quiver's search, 18: the lead's ruling of Dec 7, held by other files of the 48) and the 3 below.

NO BEHAVIOUR AS THE DATA STANDS (green on the 48 and on the new file; no test):
- The cast's time not scaled under a short period, and the lob scaled by it: no row's period comes under w_fireball_anim_s (the shortest, ranks 4 and 5 with the most Attack speed, is 54 ticks).
- The Quiver's cap counted over the blasts of every cast in place of one cast's: no two casts' blasts stand at once (below).

THE GAPS AND THE READINGS, with their plan lines. Nothing is cured; each is undone by its one test.
- GAP A, l.348 "Most bodies alive: 1 ball in flight and 1 blast (5 blasts evolved, 8 with Quiver +3)": THE LINE NAMES NO COUNT for a row before evolving WITH the Quiver. As built and as l.346 gives it ("each Quiver extra throws one more ball"): 4 balls and 4 blasts at once at every rank with the Quiver at its last rank. HELD, named as following from the rows, in the test of the blasts that stand at once (the pattern of the lead's ruling on the Longbow's GAP 1); to undo, cut the two Quiver builds from that one loop for the rows before evolving.
- l.348 UNDER ATTACK SPEED HOLDS, with nothing to spare: the counts of the test's own titles (now held): no gain 1, 1, 1, 1, 1 and 5 by row; the Quiver 4, 4, 4, 4, 4 and 8; the same with the most Attack speed a build holds. A blast stands 54 ticks from its cast (12 the cast, 30 the lob, 12 live) and ranks 4 and 5 cast every 54 ticks at the most Attack speed, the evolved row every 56: one tick less of cooldown, or a longer live time, and two casts' blasts stand at once.
- READING B, l.358 "Densest group within 6.0 L" beside l.67 "reaches spots whose centre is within this distance": read by l.67. A foe up to a blast's radius past 6.0 L is cast at (held: a foe past the reach that a spot at the reach's edge holds is hit; one a hair further is not and the Fireball holds).
- SEEN, AS RULED (the lead's ruling of Dec 7, 11:53 AM, the Quiver's balls at least 1.5 radii from each other's SPOTS): a tie of spots goes to the nearer, so a tight group stands at the far edge of the first ball's blast, and the next balls, 1.5 radii from that spot, can hold the same group again. In my first draft three foes on one point were held by 3 of the cast's 4 circles (PROBE, STATED). Each foe takes of the Quiver's balls no more than quiver_extra_same_target_cap. Not a fault of the code against the ruling; said because a player sees the balls bunch on one group while other foes stand free. Held by no test of mine.
- PICKS OF fireball.ts THE TESTS HOLD AS BUILT (none new): the spot chosen on the tick the cast starts (l.128 names no moment); the blast's circle shown as a tell from the cast and live while it hits; the first of the Quiver's diagonals an eighth of a turn on from the facing.
- A body of the form giant or boss stands for the plan's "giants, bosses, lords" (the contract has no form lord).

## THE LONGBOW: THE LEAD'S TWO RULINGS OF 7:36 AM MT DEC 9 HELD BY TESTS (tests alone), AND HIS QUESTION ANSWERED

Written at 08:03:08 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. This section stands below the first one of the file, above the Longbow's first record, for the same reason as that one.

- THE SHA MEASURED: 7a476c8c150a5457ff8d35c942ea4f052de1163d, ONE commit over d5f70c9630c2676c849b94f4eb54b4ef1bf69e09 (the Longbow line; 889d53be and main 988badfcc1f3260a6bc346f61221a67cef699955 under it; 30de230f not under it; never rebased, never forced).
- FILE (tests alone): tests/sim/weapons/longbow_clauses.test.ts, 308 to 327 tests (19 new). No line of src; no stored ride moves (STATED).
- GAP 1 RULED ("THE ROWS HOLD AND l.302 GIVES WAY ... no cap is built"): 12 tests, each row under the most Attack speed, and under it with the Quiver at its last rank: the arrows alive at once are the arrows of a shot times the shots in flight, reckoned from the row's speed, w_longbow_range_L and the scaled cooldown (no number typed), and each test says the count in its name. THE FIGURE OF MY PROBE HOLDS AS A TEST: 2 at ranks 4 and 5 (a shot every 27 ticks, a flight of 32 and of 30), 8 with the Quiver; 1, 1, 1 at ranks 1 to 3 (4 with the Quiver); 3 evolved (6 with the Quiver). One premise test more: under the most Attack speed some row holds more shots than one in flight, with no gain none.
- GAP 2 RULED ("AS BUILT STANDS ... the draw was made"): 6 tests, one a row: the foe in reach when the shot begins, a hair past the reach from the next tick through the tick of the release, back in reach on the tick after: no arrow on any tick until a whole cooldown and a draw after the first shot began, then the row's arrows.
- PROVEN BY THROWAWAYS (a probe, STATED; each wrong line of longbow.ts put back, tree clean after): the release waiting for a foe in reach: 6 red of 327 (the six new); the cooldown given back when no arrow left: 6 red (the six); the reach doubled at the release: 15 red (the six among them); a cap of one shot alive: 6 red (four of the new at ranks 4 and 5, and two of the shots a cooldown apart).

MEASURED on 7a476c8c, alone (tree clean before and after; free 2,286 MB after). BESIDE THE RUN, said: I read game-plan/BALANCE-weapons.md, src/sim/weapons/fireball.ts and frame.ts with sed and rg (four reads, for the Fireball); no test, no build, no git write, no other process of mine.
- the 55 files as the data stands (0.75): 1,857 of 1,857, exit 0 (07:39:22 to 07:39:54); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: 1,857 of 1,857, exit 0 (07:39:54 to 07:40:24).
- npx tsc --noEmit exit 0 (07:40:25 to 07:40:40); node tools/plan-values.mjs --check exit 0; npm run build exit 0 (07:40:40 to 07:41:13).
- npx vitest run tests/sim/weapons: 127 files, 4,268 passed, 1 skipped, exit 0 (07:41:14 to 08:02:29).
NOT RUN: the whole npm test (the whole vitest list), the folder at 1.00, npm run bots, node tools/replay.mjs, the play proof, the page.

THE LEAD'S QUESTION ("is the foe picked when the draw begins and kept to the release, or picked anew at the release; and if the foe picked at the draw dies inside the draw while another stands in reach, does the arrow leave at the other"). STATED (read: longbow.ts, loose, calls nearestFirst on the tick of the release and keeps nothing from the draw's start; and a throwaway probe of mine on the six rows, held by no test): PICKED ANEW AT THE RELEASE. Nothing is kept from the draw's start but the shot itself. (a) A foe that was nearest when the draw began and is further off than another at the release: the arrow leaves at the other (ranks 1 to 5: 1 of 1; evolved: one at each of the two, the spare at the now nearer). (b) The foe of the draw's start gone inside the draw, another in reach and in view: every arrow leaves at the other (1 of 1; evolved 3 of 3). (c) Gone, and no other in reach: no arrow, the cooldown spent (the case of GAP 2).

## TESTS ALONE: THE CLAUSES OF THE LONGBOW'S PLAN LINES, EACH HELD BY A TEST (the lead's order of 5:46 AM MT Dec 9, said again 6:02 AM), AND THE RECORD OF THE RIDE-READING RUN ON 30de230f

Written at 07:31:48 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. THIS SECTION STANDS BELOW THE FIRST ONE ON PURPOSE: the line of the gate's cure (30de230f) wrote its record at the top of this file, and a section laid here merges with it without a conflict.

- THE SHA MEASURED: 541aafb75d27df58f0fd682978d6aa4fc0ac3db4, ONE commit over 889d53bed717868673d9a30c3b61d9de8af24d2c, on a line of its own (NOT over 30de230f, as ordered); main 988badfcc1f3260a6bc346f61221a67cef699955 under it (merged under, never rebased, never forced).
- FILE (tests alone, no line of the rules): tests/sim/weapons/longbow_clauses.test.ts (new, 308 tests over the six rows; its own limit by name, 120,000 ms; beds at the view of 1 by name; three tests of the view's margin lay the view by hand, as wide and as high as the aim's reach, and say so; every loop a count of ticks).
- No stored ride moves by it (STATED: no path under src/ changes). node tools/replay.mjs NOT RUN on it.

MEASURED on 541aafb7, alone (tree clean before and after; free 2,287 MB after). BESIDE THE RUN: nothing; I waited on its end marker.
- 55 files (the 54 of the sweep: 18 of the folder that name the Longbow, 27 of the folder that ride every weapon, 9 outside the folder; and the new file) as the data stands (0.75): 1,838 of 1,838, exit 0 (07:07:52 to 07:08:24); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: 1,838 of 1,838, exit 0 (07:08:24 to 07:08:54).
- npx tsc --noEmit exit 0 (07:08:54 to 07:09:08); node tools/plan-values.mjs --check exit 0; npm run build exit 0 (07:09:09 to 07:09:40).
- npx vitest run tests/sim/weapons: 127 files, 4,249 passed, 1 skipped, exit 0 (07:09:41 to 07:30:50). 3,941 of 889d53be and the 308.
NOT RUN: the whole npm test (the whole vitest list), the folder at 1.00, tests/sim/weapons/made_7e_grid.test.ts apart from the folder run, npm run bots, node tools/replay.mjs, the play proof, the page.

HOW THE CLAUSES WERE FOUND (a PROBE of mine, STATED: its counts are held by no test). src/sim/weapons/longbow.ts changed a line at a time, 80 changes, the 54 files run on each (1,530 tests; 06:21:15 to 07:00:20; tsc was run once beside it at about 06:29, said). 58 changes went red, 22 stayed green. The new file was then run alone on the same 80 and on 5 wrong lines more of my own making (07:02:40 to 07:06:33, and two again after one test gained a build).

THE CLAUSES NOW HELD, each with the wrong line that was green before (0 red of 1,530) and the tests of the new file red on it now (probe, of 308):
- l.66, l.312 "Nearest within 7.0 L", at the release: the reach doubled where the arrows are dealt: 9 red.
- l.69 "a foe is a target only while its centre is inside the view plus this margin", at the release: every foe taken, seen or not: 6 red.
- l.312 "holds when nothing is in reach": the hold's reach doubled: 6 red; no hold at all: 18; the hold counting unseen foes (my own wrong line): 6. A held bow keeps its cooldown full: the shot starts on the tick a foe comes into reach or into view.
- l.300 "spare arrows go to the nearest foe again": the spare arrows dealt round the foes in turn: 6 red.
- l.127 "straight at the target's position at release", the knight riding through the draw: aimed from where he stood a tick before: 6 red; the arrow leaving from where he stood a tick before (my own): 6.
- l.127 "the arrow flies on its own": an arrow carried along with the knight: 12 red.
- l.298 "an arrow flies this far, then ends", l.312 "Area (arrow size only, not range)", "Duration does nothing": the range scaled by Area: 12 red; the range the aim's reach: 54; the last stretch flown whole past the range: 24; the range scaled by Duration (my own): 6.
- l.299 "arrow hit radius; Area scales it": the radius doubled: 46 red; halved: 42; scaled by Duration (my own): 2.
- l.127 "hits on contact": two bodies reached on one tick taken in the order they were made: 6 red; furthest first: 6; an arrow with no hit left hitting on: 6.
- l.291 to l.296 "Pierce (count)": an arrow that has spent its hits flying on to its range, shown and breaking props: 6 red.
- l.295 "Chill stacks per hit" 2 at rank 5: one stack a hit whatever the row: 1 red.
- The Quiver's cap (quiver_extra_same_target_cap) is a shot's: the cap kept over every shot: 6 red.
- The shown arrow is the arrow that hits: shown at half its radius: 12 red.
- A prop in the arrow's path (as built): no prop struck: 6 red; at half the radius: 6.
- l.289 to l.296 "Arrow speed", the speed under Area (my own wrong line; not run on the 54): 0 red of the first draft, 6 after the test of the speed gained the build of the most Area.
The other tests of the file hold clauses of the same lines that other files held already (the draw, the count, the pierce, the big-target bonus, the cooldown under Attack speed, the Quiver's share): written so that the lines are whole in one file. Of the 85 changes the new file alone goes red on 75; the 10 it stays green on: 9 that other files hold (a foe on the knight, the draw scaled under a short period, the shot barrier, the wall, the mark's birth tick, the hit's origin twice, the pierce said to a guard, the Freeze of the evolved row) and the one below.

NOT HELD, AND THE GAPS, with their plan lines:
- GAP 1, l.302 "Most bodies alive: 1 arrow (3 evolved, 6 with Quiver +3)": DOES NOT HOLD UNDER ATTACK SPEED, by the plan's own rows. PROBE (STATED): with no gain 1, 1, 1, 1, 1 and 3 by row, with the Quiver at its last rank 4, 4, 4, 4, 4 and 6: as the line says. With the most Attack speed a build holds, ranks 4 and 5 hold 2 arrows alive at once (a shot every 27 ticks; an unstopped arrow flies 32 and 30 ticks: 8.0 L at 15 and 16 L/s against 0.65 s over the build's speed), and with the Quiver too 8, over the line's 6. Ranks 1 to 3 and the evolved row stay at 1, 1, 1 and 3 (4, 4, 4 and 6 with the Quiver). The code keeps the rows; the line is a count that the rows outrun. The test of l.302 in the file stands on no gain of the build and says so. Nothing cured: whose number gives way is the lead's.
- GAP 2, l.312 "holds when nothing is in reach" and l.127 "at release": the plan is silent on a target that leaves the reach DURING the draw. AS BUILT (PROBE, STATED): no arrow leaves and the cooldown is spent: the next arrow leaves a whole cooldown and a draw after the first shot's start, though the probe's foe is back in reach three ticks after the draw's end. Not held by a test: a ruling first.
- NO BEHAVIOUR AS THE DATA STANDS: the pierce said to a guard from the row alone (Fletching's left out) stayed green on all 54 files and on the new one: every row of l.291 to l.296 pierces 1 or more, so the word is the same. No test.

READINGS THE TESTS TAKE (each the code's own, easy to undo by its one test): the arrow leaves on the tick the draw is over and flies its first stretch on that tick; it hits along its whole path of a tick; contact is the arrow's radius reaching a body's centre (the bodies of the bed have no radius of their own, but the two big ones); the lord's size is laid on a body of the form boss (the contract has no form lord); a held bow starts its shot on the tick a foe is first in reach and in view. PICK: none new (no line of src).

THE RIDE-READING RUN ON 30de230f (the gate's cure, mailed 5:58 AM, in no report until now). MEASURED alone and niced, 05:20:15 to 05:58:08, exit 1: the 59 test files that read a stored ride, 57 passed, 1 failed, 1 skipped by itself (tests/sim/boss/marks-in-window.measure.test.ts); 1,112 tests passed, 3 failed, 4 skipped. THE ONE RED FILE is the capture builder's, tests/capture/players-ride.test.ts ("every stored ride is a player's ride"): the three judged rides that take the Morning Star of Ruin (judged/la1-1-none-seed-20261203-phone-upright, judged/la1-1-none-seed-20261203-wide, judged/la1-10-all-seed-20261203-ipad), each "passes the guard, played whole", an assertion. replays/ were laid with my scratch recording of 889d53be for the run and put back; judged/ as stored; tree clean after. The lead's word of 6:02 AM: the three reds belong to the rules round that stores the rides anew; nothing is changed before it.

## TESTS ALONE: THE CLAUSES OF THE KNIGHT'S LANCE THAT NO TEST OF THE FOLDER HELD (the lead's mails of 12:32 AM and 1:35 AM MT Dec 9, point 4)

Written at 03:16:21 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED.

- THE SHA MEASURED: 84ea87d70707b30e1aab88b20130cf06554da860, ONE commit over c9ba8442da3844c84175b0ed78f9f631187b3bb9 (the burst's cure and its record, taken by the lead at 1:36 AM); main 988badfcc1f3260a6bc346f61221a67cef699955 under it (merged under, never rebased, never forced).
- FILES (new, tests alone, no line of the rules): tests/sim/weapons/knight_lance_clauses.test.ts (224 tests; its own limit by name, 120,000 ms; beds at the view of 1 by name), tests/sim/weapons/most_build.ts (a bed whose build holds the most of a stat the data gives: the forge's ranks and the relic at rank_cap, made by the game's own rebuild).
- No stored ride moves by it (STATED: no path under src/ changes).

MEASURED on 84ea87d7, alone (nothing beside the run; tree clean before and after; free 2,296 MB after):
- the three Lance files (knight_lance_clauses, sunderlance_burst, knight_lance.test) as the data stands (0.75): 3 files, 270 of 270, exit 0 (02:54:19 to 02:54:22); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: 270 of 270, exit 0 (02:54:22 to 02:54:25).
- npx tsc --noEmit exit 0 (02:54:25 to 02:54:40); node tools/plan-values.mjs --check exit 0; npm run build exit 0 (02:54:40 to 02:55:13).
- npx vitest run tests/sim/weapons: 125 files, 3,798 passed, 1 skipped, exit 0 (02:55:13 to 03:15:22).
NOT RUN: the whole npm test (the whole vitest list), the folder at 1.00, npm run bots, node tools/replay.mjs, the play proof, the page.

HOW THE CLAUSES WERE FOUND (a PROBE of mine, STATED: not run alone, its counts held by no test): knight_lance.ts changed a line at a time (66 changes), every test file that names the Lance run on each (19 files before, 21 with the two new). A change that left every test green is a clause no test held.

THE CLAUSES NOW HELD, each with the wrong line it stayed green on before and the tests red on that line now (probe):
- l.193 "the heading inside 25 deg of the heading when the couch began": no turn limit at all, the limit halved, doubled: 48 red each; the limit taken from the last tick's heading: 24; one way only: 24; no wrap at the seam of the heading: 18. Before: 0 red each.
- l.193 "When a couched thrust fires, the couch clock starts again": no new start: 30 red; the new start keeps the old heading: 24. Before: 0.
- The couch time to the tick (the beat couched, SOUND.md l.278, on the first tick the couch is full): one tick late: 126 red; said on every tick: 36. Before: 0.
- l.221 "Attack speed shortens the cooldown, not the couch time": the couch time divided by the rate: 6 red. Before: 0.
- l.208 the speed share: tests of a hair over, a hair under, and one slow tick (before: only standing and full speed were held).
- l.125 "hit from 0.10 to 0.22 s": the jab's span ending later: 6 red. Before: 0.
- l.221 "Area scales jab and couched lane length and width": width not scaled: 22 red; length not scaled: 14. Before: 0.
- l.221 "not Sunderlance's 12.0 L line", l.210 "or 12.0 L": the line scaled by Area: 2 red; the line to the edge with no 12 L: 4. Before: 0 (no test rode where the edge is past the line: the view's diagonal).
- l.204 "the first foe in its lane and one more behind it": no ordering by nearness: 6 red. Before: 0 (the foes were always laid nearest first).
- l.209 the far share: on a rank row with Area (the lane then reaches past 4.5 L): 10 red; the 4.5 L scaled by Area: 1. Before: 0.

NOT HELD, and why (each still green on its wrong line):
- exactly 50 percent of riding speed ("or more"), and a body exactly 4.5 L from the knight ("past"): the place is a float's hair; I wrote no test that stands on one.
- weapon_anim_scale_rule (l.76) on the Lance: the data never reaches it (the period with the most Attack speed, rate 1.45, is longer than both end times). A GUARD test says so and goes red when the data comes to reach it: a test of the scale is then owed.
- the burst's radius under Area (scaled in the code), and no Smite on the burst (a PICK already listed): the plan settles neither (below); no test pins them.
- the line that stores the list of bodies taken: no behaviour changes without it (the same list).

READINGS THE TESTS TAKE (each the code's own; easy to undo by its one test):
- After a couched thrust the new couch's heading is the heading on the thrust's tick (l.193: the clock "starts again", the limit is "from the heading when the couch began").
- The far share counts from 4.5 L "from the knight" whatever the Area (l.209, by its words).
- "Outside the lane's end" is laid past the end by more than the half width, so the tests do not pin the round end of the code's lane.

FAULTS OR GAPS OF THE PLAN (untouched, no test, for the lead):
- BALANCE-weapons.md l.221 names what Area scales (jab and couched lane length and width) and what it does not (the 12 L line); it does not say whether the burst's radius or the WIDTH of Sunderlance's line scales. The code scales both.
- l.219 to l.221: whether the burst carries Smite on a big body is not said (the PICK: none).

NOT DONE: O1060 held by the lead's order; O158 waits on O154 and O156; the next weapon of the plan's list is not begun.

## THE BURST'S RECORD SET RIGHT, AND THE SCRATCH RECORDING (O2211)

- The record below was written while the cure was held local. It was PUSHED at 01:35:56 MT Dec 9 by the lead's order of 1:35 AM as c9ba8442da3844c84175b0ed78f9f631187b3bb9 on agent/weapons-lance-burst, read back by ls-remote, and TAKEN at 1:36 AM on the term that the three rides are recorded anew at the cut by the capture builder.
- O2211, MEASURED in my own clone at c9ba8442 as the scratch copy (replays/ put back after, no commit, nothing pushed):
  - nice node bots/run.mjs --record replays, alone: exit 0, 01:37:06 to 01:47:23, 6 of 6 recorded.
  - la1-1-all-seed-0: 39304 steps, 124 checkpoints, clear at tick 38395 -> 39273, 125, clear at 38364. la1-1-none-seed-0: 42146, 119, clear at 41417 -> 42072, 118, clear at 41384. la1-5-all-seed-0: 41835, 137, clear at 40823 -> 41510, 135, clear at 40498. The other three: the same steps, checkpoints and end.
  - 59 test files that read a stored ride, on that copy, alone and niced: exit 0, 01:47:37 to 02:26:05: 58 passed, 1 skipped by itself (tests/sim/boss/marks-in-window.measure.test.ts); 1,115 tests passed, 4 skipped. Listed: every .ts under tests/ that names replays/ or judged/ or the quoted word (46, 4 of them helpers), the tests that import one of those helpers (9), the tests that name replay.mjs, determinism.mjs, playproof.mjs, record.ts or --record (8 more).
  - NOT RUN there: the whole vitest list (STATED over 60 minutes: 2,287 test files), tsc, the build, bots, replay.mjs on the new rides.

## The Sunderlance burst (O2198): the cure HELD LOCAL, NOT PUSHED: it moves three stored rides (written 01:25:38 Dec 9, Mountain, clock read)

Commit: e736938f2580e18395c93ef2b9f570f6a08735ee, ONE commit over 77f365dd81a28f263747a57904953fa7d967c69b (main 988badfcc1f3260a6bc346f61221a67cef699955 under it). NOT PUSHED by the lead's order of 12:38 AM, point (4).
Files: src/sim/weapons/knight_lance.ts (four lines, l.125 to l.131: r.pos.y to endY in the beat, the flash, strikeProps and the hit with its from; no other line), tests/sim/weapons/sunderlance_burst.test.ts (new, 25 tests, its own limit by name, the bed at view 1 by name).
src/data/MANIFEST.json: NOT MOVED.

THE STORED RIDES (MEASURED, each run alone, tree clean before and after):
- On the cure e736938f, node tools/replay.mjs, all 21: exit 1, 00:44:27 to 01:00:53: 18 of 21 equal. The three that MOVE:
  - replays/la1-1-all-seed-0.json: checkpoint 77 of 124, step 22846 (world tick 22261), recorded de60417bb1531299, played 3f2a21965334a40e; no end reached (recorded: clear at tick 38395).
  - replays/la1-1-none-seed-0.json: checkpoint 89 of 119, step 32356 (world tick 31851), recorded 220befdcd57c4e98, played b0aa6df9394f62ba; no end reached (recorded: clear at tick 41417).
  - replays/la1-5-all-seed-0.json: checkpoint 76 of 137, step 22576 (world tick 21970), recorded f172647c2aa9acfd, played 26e14a0ec055228e; no end reached (recorded: clear at tick 40823).
  - All 15 of judged/ and replays la1-1-death, la1-1-death-revive, la7-5-all-seed-0: equal.
- On the base (the same tree with knight_lance.ts of 77f365dd laid over, put back after), the same three by name: exit 0, 01:21:59 to 01:24:54: 3 of 3 equal at every checkpoint and at the end. So the three are moved BY THE CURE and by nothing else.
- STATED: the three were last recorded in the commit "capture: T60, the 21 stored rides made anew" (git log by name). UNKNOWN: on which tick each ride first holds the evolved Lance (not read; the first unequal checkpoint is past the middle of each ride, as a weapon evolved late would give).

RED FIRST (MEASURED): the new file on the src of 77f365dd: 16 failed, 9 passed of 25 (the four ways off the level, four tests each, red; the two level ways and the premise green), seen at about 00:40:27 and again with the final test at 00:41:22. With the cure: 25 of 25.
TEETH (MEASURED, ended 00:41:58): each cured line put back alone (the beat, the flash, the props, the hit, the hit's from): 4 red each; a burst every tick 24 red; the burst never laid anew 24; burst share 1: 6; the burst not an area hit 6; radius halved 18.
THE TESTS, per way (six: level both ways, along the height both ways, aslant at 1/12 and 7/12 of a turn): the picture's circle at the lane's end with the row's radius; the beat burst at the end; a body beside the end takes share times the couched damage as an area hit from the end, one a hair outside nothing, one beside the knight nothing; a prop beside the end is given to the field on the burst's tick.

MEASURED on e736938f, alone (00:42:38 to 01:21:35):
- the two files (sunderlance_burst, knight_lance.test) at 0.75: 46 of 46, exit 0; with the ONE line 1.00 laid at l.2758 and put back: 46 of 46, exit 0.
- tsc exit 0; plan-values exit 0; npm run build exit 0.
- 23 files that name knight_lance (the 11 outside my folder and 12 of my folder, a slip of my glob): 863 of 863, exit 0.
- npx vitest run tests/sim/weapons: 124 files, 3,574 passed, 1 skipped, exit 0 (01:00:53 to 01:21:35).

POINT (5), by reading alone (STATED): the scene paints the burst from the circle shape's own x, y (src/world/effects/weapons.ts lanceOf, src/world/effects/starters.ts sunderBurst), so the picture follows the place of the flash with no line of the scene to change.

NOT RUN: the whole npm test; the folder at 1.00; npm run bots; the play proof; the page. No ride recorded anew, none stored.
NOT SETTLED BY THE PLAN, untouched, no test: the burst's radius is scaled by Area in the code (BALANCE-weapons.md l.221 names lane length and width only); no Smite on the burst (a PICK already listed).
NOT DONE: the Lance sweep (tests alone) goes on after this; O1060 held; O158 waits.

## TESTS ALONE: FOUR CLAUSES OF THE GREATSWORD, THE STARTER, THAT NO TEST OF THE FOLDER HELD (my pick, by the lead's mail of 10:46 PM MT, Dec 8, 2026: "your pick among your rows that wait on nothing")

Written at 00:05:51 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED.

- THE SHA MEASURED: 005bff294dc276cc2573cb5db50704715c73e1ab, a merge of two parents: 409ed9140a89938b89aca96be131796f0a6f8f07 (the tests, over e1679bf6094ea74df09d933f5774567a7d3bc3b9, taken by the lead for the round after T61) and main 988badfcc1f3260a6bc346f61221a67cef699955 (round T61), merged under, never rebased, never forced. The head of the branch is this report's commit over it.
- FILES of this piece: tests/sim/weapons/greatsword_clauses.test.ts (new, 44 tests) and this report. NO FILE UNDER src MOVED. No stored ride moved or recorded. No PICK taken. No test of any agent changed.
- WHY THIS PICK: my rows that wait on nothing are handed in (O16, O1947) or ruled not-now (O2175); O1060 is held by the lead and was not touched. Every ride begins with the Greatsword, so a clause of it that no test holds is the cheapest place for a later change to break the first ten minutes unseen.
- NO TEST WENT RED BY ITSELF: src/sim/weapons/greatsword.ts does what the four clauses say on this tree. No cure was owed. No fault of the plan or of the data was found.

### MEASURED on 005bff29, each run alone on my machine (nothing beside it; the tree clean before and after; free disk 2,327 MB after)

| run | command | result | start to end (MT) |
|---|---|---|---|
| the new file and greatsword.test.ts, as the data stands (0.75) | `npx vitest run tests/sim/weapons/greatsword_clauses.test.ts tests/sim/weapons/greatsword.test.ts` | 2 files, 64 of 64 passed (44 the new file's, 20 the old one's) | 23:43:14 to 23:43:19 |
| the same, the ONE line 1.00 laid over src/data/settings.json l.2758 (found anew) and put back | the same | 2 files, 64 of 64 passed | 23:43:19 to 23:43:23 |
| types | `npx tsc --noEmit` | exit 0, nothing printed | 23:43:24 to 23:43:41 |
| the plan's values | `node tools/plan-values.mjs --check` | exit 0 | 23:43:41 |
| the build | `npm run build` | exit 0 (dist/ 1008 files) | 23:43:41 to 23:44:16 |
| my folder, as the data stands (0.75) | `npx vitest run tests/sim/weapons` | 123 files, 3,549 passed, 1 skipped (before, on 8962aeb9: 122 files, 3,505 passed, 1 skipped; the 44 are the new file's) | 23:44:16 to 00:04:31 |

A RUN THROWN AWAY, said as the rule asks: the same script on 409ed914 (before the merge) began at 23:29:24; its two file runs, tsc, plan-values and the build ended with exit 0 by 23:30:14; its folder run, begun at 23:30:14, was stopped by me at about 23:42:31 (the clock read at the stop), unfinished, because the lead's mail of 11:39 PM put main 988badfc under the piece and a handed sha holds no unmeasured code. No figure of it is used above.

### WHAT THE TESTS HOLD (every expected number read from the data or computed from settings; beds on the view of 1 by name, BED_VIEW; every loop a count of ticks; the file's time limit a named 120,000 ms)

The build of each test is the game's own `rebuild`: every rank the forge sells of the one upgrade and its relic at the rank cap. A row each means the five ranks and the evolved row of the check, six.

- (1) THE SCALE OF A SHORT ATTACK, 13 tests. The plan: BALANCE-weapons.md l.79 (`weapon_anim_scale_rule`), l.124 (the cuts' times, the evolved circle's own end); BALANCE-build.md l.35 (the period).
  - One premise: with the most attack speed a build can hold, the evolved row's period is shorter than its attack. Red the day the data no longer reaches the rule.
  - A row each (6): over two attacks, tick by tick, every cut is told from the attack's start or the end of the cut before it and live for its window, each time multiplied by period over end where the period is the shorter.
  - A row each (6): a foe on each side takes its cut on the first tick of the window so scaled, attack after attack a period apart; on the evolved row the circle hits both again inside the same period.
- (2) THE EDGES OF THE TWO SIDE CUTS, 13 tests. The plan: BALANCE-weapons.md l.120, l.124, l.160.
  - One premise: the plan's two lines agree (cut 1 crosses the front by half `w_greatsword_overlap_deg`, and stops as far short of its arc on its own side).
  - A row each (6): the left cut lies from (arc minus the crossing) on his left to the crossing on his right, the right cut its mirror, each round the knight to the row's radius.
  - A row each (6): a foe just inside an edge is cut and one just outside is not; in the crossing the left cut takes the foe and the right cut passes it by; just past the crossing the right cut is the first to reach.
- (3) AREA SCALES THE RADIUS, NOT THE ARC, 12 tests. The plan: BALANCE-weapons.md l.172; BALANCE-build.md l.36 (the cap by the view's base with it).
  - A row each (6): with the most Area each side cut reaches the grown radius between the same two edges as with none.
  - A row each (6): a foe between the row's radius and the grown one is cut with the most Area and not with none; one as far just outside the arc's edge is cut by no side cut.
- (4) THE BLEED OF A CUT, 6 tests. The plan: BALANCE-weapons.md l.161; BALANCE-build.md l.34, l.85.
  - A row each (6): with the most Damage, one cut lays the setting's stacks; each pays its share of the hit's basis (the row's damage times the build's) every status tick until the row's timer ends, the last at the expiry; the mark is gone after.

### EACH NEW TEST SEEN RED, on a throwaway change put back before the commit (the tree clean after each batch, the batch's own last line)

MEASURED before the commit, on the uncommitted file over e1679bf6 (the batches ended 23:28:18, 23:28:52, 23:28:57, 23:29:00 by the stamps of their logs). The union of the red names over these batches is 44 of 44, counted from the logs. MEASURED: the committed file equals the working file (`cmp`), whose last write is 23:26:59 by its own stamp, before the first batch began.

| throwaway change | red of 44 |
|---|---|
| greatsword.ts: the attack's end always `w_greatsword_anim_s` (never the circle's own) | 2 |
| the scale laid 1 | 6 |
| the scale from the cooldown without the attack rate | 6 |
| a cut's first live tick unscaled | 6 |
| a cut's window unscaled | 6 |
| the wait before the next cut unscaled | 3 |
| the crossing the whole overlap, not half | 18 |
| the crossing nothing | 24 |
| the lesser edge without the crossing (the growing side; the other side) | 12; 24 |
| the greater edge without the crossing (each side) | 18; 18 |
| the radius without Area | 12 |
| the arc times the build's Area | 12 |
| the Bleed on the row's damage, not the hit's basis | 6 |
| the Bleed one second longer | 6 |
| one stack more | 6 |
| no Bleed | 6 |
| a cut's first live tick one tick late | 36 |
| the wait before the next cut one tick long | 6 |
| the right cut first | 30 |
| the circle shares the side cuts' list of foes already hit | 2 |
| no "one side cut a foe" guard | 18 |
| frame.ts: the period without the attack rate | 12 |
| src/data/settings.json: `w_greatsword_cooldown_s_evolved` laid 2.3 | 1 (the premise of the scale) |
| src/data/settings.json: `w_greatsword_overlap_deg` laid 30 | 19 (the premise of the edges and its tests) |

Three changes stay green in the new file and are not owed a test, STATED by reading:
- the arc passed through `radial`: its cap holds the arc where it is; the true change (the arc times the build's Area) is the red row above.
- the hit given no `from`: frame.ts `guardFacts` takes the rider's place when it is absent, the same point.
- the facing read at the tell only: the data's times lay no cut over the one before, so the two readings never differ.

### HOW THE CLAUSES WERE FOUND (a probe; every figure of it is STATED until a test holds it)

- The method: a script lays one exact change over src/sim/weapons/greatsword.ts, runs a list of test files, puts the file back and writes how many went red. 55 changes against the 20 files of my folder that name the Greatsword (932 tests; 22:50:01 to 23:03:39 by the log's stamps): 24 stayed green. Two of those against 80 other fast files of the folder (2,460 tests each; I stopped it after two as too slow): both stayed green. Twelve against eight more files (stats, reads, revision, whole_run, plays, shape_show, shape_hits, relic_held; ended 23:21:26): the radius without Area and the four `reads` entries are caught by reads.test.ts (that the key is read, not what it does), the props by revision.test.ts; six stayed green. The half-radius of the props against revision.test.ts, run after: 1 red of 26.
- NEVER RUN AGAINST A CHANGE: the 22 files of the folder that ride the real loop (30 s and more each). A survivor of the sweep may be held by one of them: UNKNOWN.
- THE REACH OF THE SCALE, by a throwaway log line in frame.ts `animScale`, put back: over every weapon and fusion with a check row, plain and at the most attack rate (1.45), the period is shorter than the attack's end only on the Greatsword: Rank 4 (0.6207 s against 0.65), Rank 5 (0.5862 against 0.65), Evolved (0.7931 against 1.05, from a rate of about 1.095 up). Held by a test now: only that the evolved row reaches the rule at the most attack speed (the premise), and that the three rows' times are scaled as the rule says. The other figures stay STATED.
- STATED by reading: the Censer, the Plague Mire, the Spiked Flail, the Cathedral of Dawn and the Comet Flail never call `animScale`; the Mire's guard (O1947) is the test that says when one of them is owed it.

### NOT RUN, NOT DONE

- NOT RUN on this sha: the whole `npm test` (the folders of the other agents: tests/sim/integration and the rest moved under by main 988badfc are not measured by me on this sha), my folder with the line 1.00 laid, the replays, `npm run bots`, the play proof, the page in a browser. None was asked.
- UNKNOWN: whether any test outside tests/sim/weapons moves; none can by this piece's files (a test of my folder and a report alone), STATED.
- NOT DONE: O1060 (held by the lead, untouched); O158 (waits on O154 and O156); the same sweep of the other weapons.

## TESTS ALONE: THE FIRE TRAIL UNDER THE REAR HOOF POINT (O16), THE GUARD OF THE MIRE'S UNREAD w_mire_anim_s (O1947), THE COMET'S STEP 60 NAMED (the lead's order of 10:02 PM MT, Dec 8, 2026)

Written at 22:28:08 MT, Dec 8, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED.

- THE SHA MEASURED: 8962aeb93051813c9ff5a2fd39310bfdf99d0dab (the tests), over 0d0cd1a30a26265f5bec2ce03b1bfc918a39a27d (taken by the lead for the round after T61), with main 8c47a60e7bf0c8662b0ecb8d8a61f4b473061a6d merged under (never rebased, never forced). The head of the branch is this report's commit over it.
- FILES of this piece: tests/sim/weapons/fire_trail_hoof.test.ts (new, 6 tests), tests/sim/weapons/mire_anim_guard.test.ts (new, 13 tests), tests/sim/weapons/windup_tells.test.ts (a comment of 6 lines, no assertion moved) and this report. NO FILE UNDER src MOVED. No stored ride moved or recorded. No PICK taken.
- NO TEST WENT RED BY ITSELF ON MAIN: the trail is laid on the rear hoof point as the plan says, so no cure was owed, in my files or the field builder's.

### MEASURED on 8962aeb9, each run alone on my machine (nothing beside it; the tree clean before and after; free disk 2,344 MB after)

| run | command | result | start to end (MT) |
|---|---|---|---|
| the three files, as the data stands (0.75) | `npx vitest run` of fire_trail_hoof, mire_anim_guard, windup_tells | 3 files, 45 of 45 passed | 22:05:22 to 22:05:25 |
| the three files, the ONE line 1.00 laid over src/data/settings.json l.2758 and put back | the same | 3 files, 45 of 45 passed | 22:05:25 to 22:05:28 |
| types | `npx tsc --noEmit` | exit 0 | 22:05:28 to 22:05:49 |
| the plan's values | `node tools/plan-values.mjs --check` | exit 0 | 22:05:49 |
| the build | `npm run build` | exit 0 (dist/ 1008 files) | 22:05:49 to 22:07:13 |
| my folder, as the data stands (0.75) | `npx vitest run tests/sim/weapons` | 122 files, 3,505 passed, 1 skipped (before: 120 files, 3,486 passed, 1 skipped; the 19 are the two new files') | 22:07:13 to 22:27:08 |
| the lead's question (3), by name | `npx vitest run tests/sim/weapons/iron_snares.test.ts -t "a boss" --reporter=verbose` | 6 passed (36 skipped by the filter), the four named below among them | 22:27:28 to 22:27:33 |

### WHAT THE TESTS HOLD (every expected number read from the data or computed from settings; beds on the view of 1 by name, BED_VIEW; every loop a count of ticks)

- O16, fire_trail_hoof.test.ts (time limit LOOP_MS, the named 240,000 ms, for the whole file: one test rides the real loop). The plan: BALANCE-build.md l.149 and the contract's Rider.rearHoof ("Absent until the rider writes it: a reader then takes rider.pos").
  - Stages 1, 2 and 3 (three tests): the test writes the point by hand as the contract words it, rider_rear_hoof_back_L behind the knight; every piece is born with its newer end on that point; the first piece begins there; each later one begins where the one before ended; the beat `fire` is said there.
  - The point never written (one test): a piece is born at the knight's own place.
  - Two sizeless bodies (one test): on the tick the trail begins, the body under the hoof point is in the fire and takes the line's Burn, the body under the knight's own middle is not; it is once the hoof point has come to it. The premise (a piece's radius is less than the hoof's length behind) is itself asserted.
  - The real loop, the rider the real one (one test, bound levelTicks): each of four pieces is born on the point the rider wrote on that step (state.rider.rearHoof), the setting's length behind his place.
- O1947, mire_anim_guard.test.ts (time limit a named 120,000 ms). The plan: BALANCE-weapons.md l.79, l.141, l.968, l.1375. NO CURE, as ruled; the name of each guard says what it guards.
  - One premise test: the check holds the five ranks and the evolved row, and w_mire_anim_s is a length above nothing.
  - THE GUARD, a row each (6): at the most attack speed the game's own `rebuild` makes (every rank of up_attack_speed the forge sells and the Hourglass at the rank cap), the Mire's shortest period is not shorter than w_mire_anim_s, and the plan's scale is 1. Red the day the data can make a shorter period: the cast is then owed the scale.
  - AS BUILT, a row each (6): the casts are the row's cooldown divided by the rate apart, and a pool opens the whole of w_mire_windup_s after its cast (a tell before, live from then).
  - As the data stands (STATED by my reading, held by the tests only as relations): the cooldown 3 s at every row, the most rate 1.45, the shortest period 125 ticks against an animation of 0.25 s.
- THE COMET'S STEP 60: the comment above that line of windup_tells.test.ts names the slip (the kind LR86 names) and the lead's ruling of 9:43 PM (not cured now; the count goes on whole numbers the day a piece opens comet_flail.ts for another cause, and that line changes with it). The keeper's row for it is O2175 (rev 196).

### EACH NEW TEST SEEN RED ONCE, on a throwaway change put back before the commit (`git checkout --`; the tree clean after each)

| throwaway change | red |
|---|---|
| src/sim/weapons/mutation.ts l.376: the trail laid at rider.pos, not at the hoof point | 5 of 6: the three stages, the two bodies, the real loop |
| the same line: the absent point read as rider.prev, not rider.pos | 1 of 6: the point never written |
| the trail's beat `fire` said at rider.pos | 3 of 6: the three stages |
| a piece begun at the new point, not where the last one ended | 4 of 6: the three stages, the two bodies |
| src/data/settings.json w_mire_anim_s laid 2.5 | 6 of 13: the six GUARDs |
| the same value laid 0 | 1 of 13: the premise test |
| src/sim/weapons/plague_mire.ts l.43: the pool opened one tick late | 6 of 13: the six AS BUILT |
| src/sim/weapons/frame.ts: the period without the attack rate | 6 of 13: the six AS BUILT |

### THE LEAD'S QUESTION (3): DOES A TEST OF MY FOLDER HOLD THAT THE EVOLVED SNARES HIT A BOSS THAT SPRINGS THEM IN FULL

YES, held already, no test added. tests/sim/weapons/iron_snares.test.ts, the evolved row (the Maw of the Pit):
- l.311, for enemy_giant_hurt_radius_L and for enemy_boss_hurt_radius_L: "a boss that stands on a jaw is bitten by every bite of it, each the row's hit" (the hits on the boss are the row's bites, each the row's damage). MEASURED green by name (the last row of the table above) and in the folder run.
- l.321, for the same two sizes: "a boss the knight stands on is struck by no jaw: the ring lies round it" (the evolved ring's radius is greater than the trigger and the boss's hurt circle together). MEASURED green likewise. That this is the ground of O1060's "deal none" where the knight rides onto the boss is STATED, not ridden.

### NOT RUN, NOT DONE

- NOT RUN on this sha: the whole `npm test` (the folders of the other agents), my folder with the line 1.00 laid, the replays, `npm run bots`, the play proof, the page in a browser. None was asked ("NOT ASKED: any whole run, any ride").
- UNKNOWN: whether any test outside tests/sim/weapons moves; none can by this piece's files (tests of my folder and a report alone), STATED.
- NOT DONE: O1060 (held by the lead); O158 (waits on the round of O154 and O156).
- SEEN, said here once: the keeper's rows O1832 (the effects painter's tell) and O1504 (a comment of J2) still name waits on me that read as met on main. STATED by reading, no test run for it.

## TESTS ALONE: THE LONGBOW'S LEAVE TICK, THE TELLS OF THE COMET FLAIL AND THE STORMWARD SNARES, AND THE LOOK AT comet_flail.ts l.39 (the lead's order of 8:52 PM MT, Dec 8, 2026, (3) and (4); the keeper's rows O2158 and O2160)

Written at 21:28:08 MT, Dec 8, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED.

- THE SHA MEASURED: 33cee468223d02307e5b25b2144a3e18bd40117a (the tests), with main 8c47a60e7bf0c8662b0ecb8d8a61f4b473061a6d merged under it (the merge eef1223771d2968d2c83e32e222e2504627e7807; never rebased, never forced). The head of the branch is this report's commit over it.
- FILES: tests/sim/weapons/windup_tells.test.ts (new, 26 tests) and this report. NO FILE UNDER src MOVED (MEASURED: `GIT_NO_LAZY_FETCH=1 git diff --no-renames --name-only 8c47a60e HEAD` names those two alone). No stored ride moved or recorded.

### MEASURED on 33cee468, each run alone on my machine (nothing beside it; the tree clean before and after)

| run | command | result | start to end (MT) |
|---|---|---|---|
| the file, as the data stands (0.75) | `npx vitest run tests/sim/weapons/windup_tells.test.ts` | 26 of 26 passed | 21:06:04 to 21:06:08 |
| the file, the ONE line 1.00 laid over src/data/settings.json l.2758 and put back | the same | 26 of 26 passed | 21:06:08 to 21:06:12 |
| types | `npx tsc --noEmit` | exit 0 | 21:06:12 to 21:06:29 |
| the plan's values | `node tools/plan-values.mjs --check` | exit 0 | 21:06:29 |
| the build | `npm run build` | exit 0 (dist/ 1008 files) | 21:06:29 to 21:07:11 |
| my folder, as the data stands (0.75) | `npx vitest run tests/sim/weapons` | 120 files, 3,486 passed, 1 skipped (before: 119 files, 3,460 passed, 1 skipped; the 26 are the new file's) | 21:07:11 to 21:27:06 |

### WHAT THE TESTS HOLD (every expected number read from the data or computed from settings; beds on the view of 1 by name; every loop a count of ticks; the file's time limit a named 120,000 ms)

- (a) THE LONGBOW, every row of its check (ranks 1 to 5 and Evolved), three tests a row: no shape at all in the wind-up; the row's arrows born on the tick ticks(w_longbow_windup_s x scale) after each of two attacks' starts, at the knight, in flight; the beat `fire` said that many ticks before the first shape (the lead's ruling (2): the event is not the firing of addendum 051, rule 6). As the data stands the tick is 9 on every row. One test more: an arrow flies at the place its foe stands on the tick it leaves, not at a place he stood on in the wind-up (the ground of ruling (1): the foe is chosen at the release).
- (b) THE COMET FLAIL'S TELL, three tests. FROM WHICH TICK: the ball is hurled on the tick the circle closes (the beat `fire`), the circles a period apart, and the blast's circle is born on that tick as a tell; as the data stands ticks 60 and 120. HOW LONG: a tell for ticks(w_fireball_windup_s) + ticks(w_fireball_lob_s) (12 + 30 = 42 ticks), live for ticks(w_fireball_hit_s) (12 ticks) under the same id, gone on the tick after; it says its last tick from its first. WHERE: the row's blast radius (1.3 L), one place for its whole life, within the aim's reach of the knight and holding the foe; the beat `land` at its middle and the blast's hit on the foe on the tick the tell ends (tick 102 for the first). This holds the Comet's wind-up by its tick, which fusions.test.ts held from above only.
- (c) THE STORMWARD SNARES' TELL, three tests: no shape before the drop (ticks 0 to 5); FROM WHICH TICK: on the tick of the drop, ticks(w_snares_windup_s) after the attack's start (tick 6), each of the row's three snares is born as a tell, a circle of the trigger radius on the snare's place, a tell on every tick until it arms; ARMED WHEN: ticks(w_snares_armed_after_s) after the drop (tick 24) each is armed under the id of its tell, stays so with no foe, and says the last tick of its armed life from its first.
- (4) THE GUARD, one test, NOT ASKED BY NAME (it holds the figure of the look so that it is not a probe's): a build with every rank of up_attack_speed the forge sells and the Hourglass at the rank cap is made by the game's own `rebuild`; the shortest circle it gives the Comet Flail is not shorter than w_fireball_anim_s, and the plan's scale is 1.

### EACH TEST SEEN RED ONCE, on a throwaway change put back before the commit (`git checkout --`; the tree clean after each)

| throwaway change | red |
|---|---|
| longbow.ts l.59: the wait one tick longer | 13 of 26: the six rows' "arrows are born" and "beat `fire`" tests, and the aim test |
| longbow.ts l.59: no wait at all | 19 of 26: the six rows' three tests each, and the aim test |
| longbow.ts `loose`: the aim taken at the foe's place of the tick before | 1 of 26: the aim test |
| comet_flail.ts l.39: the Fireball's wind-up left out of the landing | 2 of 26: HOW LONG, WHERE |
| fireball.ts l.67: the blast's circle said live from its first tick | 2 of 26: FROM WHICH TICK, HOW LONG |
| comet_flail.ts l.40: the blast laid a blast radius beside its spot | 1 of 26: WHERE |
| iron_snares.ts l.202: a waiting snare said armed from its first tick | 1 of 26: the Stormward's FROM WHICH TICK |
| iron_snares.ts `drop`: the arming one tick later | 1 of 26: ARMED WHEN |
| iron_snares.ts l.164: the drop with no wind-up | 3 of 26: the Stormward's three |
| src/data/settings.json: f_comet_period_s 1 laid as 0.4 | 1 of 26: the guard (expected 0.2759 to be at least 0.3); the Comet's three tell tests stayed green on that data |

### THE LOOK AT comet_flail.ts l.39 (the order's (4)): THE DATA CANNOT REACH THE CASE; NO FAILING TEST WRITTEN; NO CURE

- The case: comet_flail.ts l.39 waits ticks(w_fireball_windup_s) with no scale; fireball.ts l.128 to l.129 multiplies it by animScale(period, w_fireball_anim_s). The two differ only where the Comet's circle is shorter than w_fireball_anim_s, 0.3 s.
- The shortest circle the data can give: the period is max(cooldown_min_s, f_comet_period_s / attack rate) (BALANCE-build.md l.35) = max(0.12, 1 / attack rate). The attack rate has one writer (src/sim/weapons/stats.ts l.82: 1 + p_attack_speed + Hourglass, no cap of its own). The most by the data: 5 ranks of up_attack_speed at 0.03 (the table `upgrades`, five prices) and the Hourglass at rank 5, 30 per cent: 1 + 0.15 + 0.30 = 1.45 (MEASURED: the guard makes that build and reads derived.attackRateMult). The shortest circle is 1 / 1.45 = 0.690 s, more than twice 0.3 s. The case needs an attack rate above 1 / 0.3 = 3.33.
- So the scale is 1 on every circle the data can give, and a cure (the multiplier written in) would move no tick as the data stands: STATED by that arithmetic, not ridden.
- THE STORED RIDES THAT CARRY THE COMET FLAIL (MEASURED by a search of the 21 stored files, replays/ 6 and judged/ 15, for the chest's choice `"choice":"comet_flail"` in the ride's inputs; none played by me): judged/la1-1-none-seed-20261203-phone-upright.json (chosen at tick 30,443 of 39,553), judged/la1-1-none-seed-20261203-wide.json (tick 30,314 of 39,739), judged/la1-10-all-seed-20261203-ipad.json (tick 29,598 of 62,056). No file of replays/ names it. bots/records/campaign-la1-0d23a57c-2026-12-07.json names it 14 times (a record, no replay).

### FOUND WHILE MEASURING, NAMED AND NOT MENDED

- THE FIRST CIRCLE OF THE COMET FLAIL CLOSES ONE TICK LATER THAN A WHOLE COUNT (MEASURED, held by the test's FROM WHICH TICK): the ball is first hurled on tick 60, the 61st tick of the fusion, and then every 60 ticks (120, 180). The sum of 60 shares of a turn (TURN x step / period, comet_flail.ts l.28) falls a hair short of TURN in floating point, so the circle is counted full a tick later; what is over is kept, so every later circle is a period long. By a whole count of ticks the first ball would leave on tick 59. One tick, once a fusion; no player would meet it. The test reckons the tick by the same sum from the settings (60), holds it to the period's last tick or the one after, and holds every later circle to the exact period.
- PICK in a test, none in code: none. No pick of the plan was taken for this piece.

### NOT RUN, NOT DONE

- NOT RUN: the whole `npm test` (not asked); my folder at the view of 1.00 (the new file alone was run there); `node tools/replay.mjs` (no file under src moved); the bots; the play proof; the page.
- NOT DONE: no cure of comet_flail.ts l.39 (none until the lead rules); the first circle's tick (above); O1947 (`w_mire_anim_s` read by no file) still mine and not begun.
- THE KEEPER'S ROWS: O2158 is held by 33cee468 (tests/sim/weapons/windup_tells.test.ts); O2160 is answered by the look above (the data cannot reach the case), and the guard in the same file goes red the day it can.

## A LOOK, NO CODE: THE WIND-UP OF NINE WEAPONS THAT WRITE NO TELL IN THEIR OWN FILE (the lead's order of 8:33 PM MT, Dec 8, 2026)

Written at 20:39:40 MT, Dec 8, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. No file of src/ or tests/ moved; no sha of code. Read on my tree b7b9d739, whose src/sim/weapons/ is main 8c47a60e7bf0c8662b0ecb8d8a61f4b473061a6d's to the blob (MEASURED: the 33 names and shas of the folder by the GitHub contents API against git ls-tree, equal).

### How it was made

- STATED: every file and line below is read from the weapon's own file and its test.
- MEASURED by a throwaway look of mine (one test file, run alone at about 20:38 MT (between clock reads of 20:37:02 and 20:39:42), 1 passed, deleted, committed nowhere; the tree clean after): each of 14 weapons at its first check row (a fusion at its row), 150 steps of step 7 on a bed of the view of 1 with three still bodies 2 to 2.8 L ahead and one 0.8 L behind; the first tick of every phase in state.shapes and of the first hit. A figure of a probe: STATED until a test holds it, where no test is named beside it.

| weapon | ticks(wind-up) by the data | first shape, tick | first hit, tick | a shape in a tell |
|---|---|---|---|---|
| longbow | 9 (0.15 s) | 9, in flight | 11 | none |
| cinder_hatchets | 6 (0.1 s) | 6, in flight | 16 | none |
| rime_glaive | 6 (0.1 s) | 6, in flight | 9 | none |
| thunder_bell | 15 (0.25 s) | 15, live | 15 | none |
| rune_stones | 8 (0.12 s) | 8, in flight | 22 | none |
| blight_curse | 12 (0.2 s) | 12, live (a thread of one step) | 12 | none |
| spiked_flail, censer | 0 (plan l.126, l.138) | 0, live | 0 (censer) | none |
| iron_snares | 6 (0.1 s) | 6, a TELL (to arming), live 24 | 24 | yes, from the drop |
| fireball | 12 (0.2 s) | 0, a TELL (to landing), live 42 | 42 | yes, from the cast |
| storm_falcons | 18 (0.3 s) | 0, a TELL; flight 18; live 28 | 28 | yes |
| comet_flail | the Fireball's (l.1239) | the comet live 0; a TELL at 60 (the first full circle) | 0 (comet) | YES, the blast's circle |
| stormward_snares | the Snares' (l.1239) | 6, a TELL; armed and live 24 | 24 | YES, each snare |
| the_wild_hunt | the Falcons' and the Longbow's (l.1239) | 0, a TELL (the dive); an arrow in flight 9; live 28 | 11 | YES, the dive |

### The six starters: (a) the wind-up is kept as built, each

- longbow: src/sim/weapons/longbow.ts l.58-59 (`f.now >= startAt + ticks(w_longbow_windup_s x scale)`, scale = animScale of the period by w_longbow_anim_s). Test: NONE in tests/sim/weapons names the tick the arrow leaves on. tests/data/anim-scale-in-play.test.ts (the data's folder) holds it by the difference between four attack speeds (the first arrow lands earlier by ticks(windup) - ticks(windup x scale)).
- cinder_hatchets: cinder_hatchets.ts l.93-94. Test: tests/sim/weapons/cinder_hatchets.test.ts l.129 ("the row's hatchets leave at the wind-up's end": none after ticks(windup) steps, the row's count a step later).
- rime_glaive: rime_glaive.ts l.80-81. Test: rime_glaive.test.ts l.86 (l.100-102: the out pass no sooner than ticks(windup)).
- thunder_bell: thunder_bell.ts l.92-93. Test: thunder_bell.test.ts l.94 (every hit's tick is the toll's, l.101).
- rune_stones: rune_stones.ts l.361-362. Test: rune_stones.test.ts l.120 (no stone after ticks(windup) steps, the row's count a step later).
- blight_curse: blight_curse.ts l.184-189 (`nextAt = startAt + ticks(w_curse_windup_s x scale)`). Test: blight_curse.test.ts l.115 (the hits' ticks are windup + i x gap, l.120).

### (b) By which ruling none of the six lays a tell

- The lead's ruling of Dec 6, 2026, 5:41 PM MT on my reading of 5:32 PM (this report, "A READING FOR THE LEAD: WHERE EACH WEAPON STRIKES"; kit/PROGRESS.md Decision 301: "GROUPS C AND E GET A TELL, D stays").
- thunder_bell and blight_curse are GROUP D by name ("Thunder Bell, Blight Curse, the Stormward bolt choose their foe as the strike lands"; "A THING FOR BRANDON IN STATUS 91 ... recommendation: leave as built").
- longbow, cinder_hatchets, rime_glaive, rune_stones: NO RULING NAMES THEM. They are the second group of that reading ("the thing itself is seen on its way"), for which I asked nothing and the ruling ordered nothing. They lay none because the plan's row has the missile LEAVE at the wind-up's end (BALANCE-weapons.md l.127, l.129, l.132, l.136) and no order laid one.

### (c) My pick, each

- longbow, rime_glaive: NO TELL, and none can be laid without a rule's change: the foe is chosen at release by the plan's letter (l.127, "straight at the target's position at release"; l.132, "Thrown at 0.10 s toward the target's position"), so no place is known in the wind-up.
- cinder_hatchets, rune_stones: a tell COULD be laid (the way is the facing: the fan's lanes from the knight, going with him, as group C). My pick is NO: 6 and 8 ticks of three to five lanes 6 L long for a shot that is seen in flight at once; a stone's way after its first bounce is not known; and every ride that carries one moves its hash. If it is wanted: mine, one `show` in each file; the look the effects painter's.
- thunder_bell, blight_curse: D stays as ruled; Brandon's (status 91).
- WHAT THE TIME HAS ALREADY: each of the six says the beat `fire` (weaponFired) at the knight's place on the attack's FIRST tick (frame.ts `cycle`, l.167-180). The plan gives that time a picture at the knight, not on the ground: "Draw 0.15 s" (l.127), "The bell tolls over the knight for 0.25 s" (l.135), "Cast 0.20 s" (l.140). If anything is owed for the wind-up it is that picture, off that beat: the look's (the scene builder's and the effects painter's; the knight's pose the knight painter's). UNKNOWN to me whether one is drawn.

### The three fusions: EACH LAYS A TELL, written by its parent's function (the contract builder's reading by file is right of the file and not of the weapon)

- comet_flail. Plan: no wind-up line of its own; l.1239, "Comet Flail as Flail for the comet and Fireball for the blast"; the Fireball's is l.128 (0.2 s, then a lob of 0.5 s). (a) comet_flail.ts l.39: the blast lands ticks(w_fireball_windup_s) + ticks(w_fireball_lob_s / flightSpeedMult) after the full circle. The tell: the blast's circle from the cast to the landing, fireball.ts l.67 (`burst`, called at comet_flail.ts l.52). Test: tests/sim/weapons/fusions.test.ts l.144 holds the time from above only (the blasts have landed by then); NO test names the tell or the tick. (b) Group A of the reading (the place is handed ahead): nothing was owed. (c) Nothing owed of the rules; one measuring test owed, mine.
- stormward_snares. Plan: l.1239, "Stormward Snares as Snares (bolts as Bell ...)"; the Snares' is l.134 (dropped at 0.10 s, armed 0.30 s after); the bolt has no wind-up (l.1107, "Each snap calls a bolt on the snared spot"). (a) iron_snares.ts l.163-164 (`dropOnCooldown`, called at stormward_snares.ts l.139); test stormward_snares.test.ts l.48, l.131 (dropAt). The tell: each snare from its drop to its arming, iron_snares.ts l.202 (`spring`, called at stormward_snares.ts l.146); NO test names the fusion's tell. For the 6 ticks before the drop nothing is shown, as the Iron Snares'. (b) The snares: group A. The bolt: group D by name. (c) Nothing owed of the rules; one measuring test owed, mine.
- the_wild_hunt. Plan: l.1239, "The Wild Hunt as Longbow for arrows and Falcons for falcons"; l.137 (rise 0.30 s) and l.127 (0.15 s). (a) The dive: storm_falcons.ts l.222 (flyAt = now + ticks(w_falcons_windup_s x scale)), in `flock`, called at the_wild_hunt.ts l.155; two tells: at the bird (storm_falcons.ts l.254) and at the foe (l.270; group E of the ruling); test tests/sim/weapons/dive_tell.test.ts (its FLOCKS hold the_wild_hunt). The arrows: the_wild_hunt.ts l.183-184; test the_wild_hunt.test.ts l.143-146 (no arrow after looseAt steps, the row's count a step later). (b) The dives: group E, a tell ordered and built. The arrows: as the Longbow's, no ruling by name. (c) Nothing owed.

### FAULTS AND HOLES NAMED, NOT MENDED

1. A HOLE OF MY TESTS: the Longbow's wind-up is held by no test of my folder by its tick (above).
2. A HOLE OF MY TESTS: the Comet Flail's blast tell and the Stormward Snares' tell are held by no test under the fusion's name; the Comet's wind-up is held from above only.
3. A TRAP OF WORDS, no fault of code: addendum 051 (not on main), rule 6, "a weapon with no tell fires on the tick its first shape is born". The event weaponFired with the beat `fire` is NOT that tick for these six: the beat is said on the attack's first tick, the first shape ticks(windup x scale) later (9, 6, 6, 15, 8, 12 at the first row). As built the way is read on the first shape's tick (cinder_hatchets.ts `loose`, the fan on the facing of that tick; rune_stones.ts `loose`), which is rule 6. A reader who takes the beat for the firing is a wind-up early.
4. STATED, not a fault as the data stands: comet_flail.ts l.39 does not scale the Fireball's wind-up by the attack's scale as fireball.ts l.128-129 does; the scale would bite only at a circle shorter than w_fireball_anim_s (0.3 s) against f_comet_period_s (1 s).
5. Still mine and not begun: O1947 (`w_mire_anim_s` read by no file).

### NOT RUN

- No test of the tree for this look but the throwaway file; no ride on the real loop; nothing on the page.

## O2008: THE STATUSES OF ONE ENEMY, READ FOR THE ROW UNDER A BOSS'S BAR (the lead's order of 3:31 AM MT, Dec 8, 2026; the mapper's row O2020)

Written at 04:36:50 MT, Dec 8, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. Over main 17fae1689f179d3a9914e6574024154ef6e00274. Code and test: 25aebe5de12a46df839ed3db5af652025f86882b (red first: 4f805b6d6, the test alone, 25 failed and 1 passed of 26 on a src with no reader). Two files written: src/sim/weapons/frame.ts and tests/sim/weapons/status_row.test.ts (new). Nothing of src/sim/contract, of src/data or of another owner. No stored ride made anew.

### What a binder reads

- `import { statusRow, ROW_STATUSES } from '../../sim/weapons/frame'` (types `StatusRow`, `RowStatus`), as the binders already read `sim/weapons/recipes`. NO WORD OF THE CONTRACT IS NEEDED (my pick): the bag of a body's statuses (Enemy.status) is the weapons' own, and the reader stands beside it.
- `statusRow(enemy, state.clock.tick)` gives `{ stand: RowStatus[]; chill: number }`. `stand`: those of bleed, burn, chill, rot, shock that stand on the body, in the order of the contract's SHOWN_STATUSES (a list of the caller's own). `chill`: the stacks of Chill that stand, 0 where `chill` is not in `stand`.
- `ROW_STATUSES`: the five, in that order (SHOWN_STATUSES filtered; no order typed).
- The tick: after a step state.clock.tick is the tick the rules wrote Enemy.shown on (STATED: src/sim/loop/sim.ts counts the clock at step 2; MEASURED by the test: on every tick `stand` is the five of Enemy.shown). The clock stands in a pause, so the row stands.
- In src: the sentence of each of the five is now ONE (`standing(bag, now)`), read by `showStatuses` and by `statusRow`; `showStatuses` writes what it wrote before (MEASURED: the replay below, and the folder).

### A READ ALONE: no stored ride, hash or recording moves

- MEASURED: `node tools/replay.mjs` on 25aebe5d, alone, 03:57:42-04:15:41, exit 0: "PASS 21 of 21 replays equal at every checkpoint and at the end".
- MEASURED by the test: JSON of the whole state the same before and after the read (bed), JSON of state.enemies the same on every tick of the real loop's case.
- STATED: `statusRow` writes nothing and no file of src reads it.

### THE MOST STACKS OF CHILL (the lead's question)

- STATED, read from frame.ts `addChill`, `freeze`, `freezeFrom`, and MEASURED by the test on a plain body, a giant, a boss and a lord (form 'boss', hpClass 'Lord'), each with and without a tell of its own, a stack laid on every tick through a Freeze, the time it cannot be frozen again and a stack's life: AT MOST `status_chill_stacks_to_freeze` - 1 (2 as the data stands), on every body alike.
- Not immune: the stack that makes status_chill_stacks_to_freeze calls `freeze`, which takes them all, also where a giant, a boss or a lord under a tell of its own takes the slow (hard_body_control_slow) in place of the Freeze: so the third never stands.
- While it cannot be frozen again: the newest takes the place of the earliest at one fewer than a Freeze needs: 2 can stand (BALANCE-build.md l.87, "a 2-stack max"); MEASURED, the most while immune is 2.
- While Frozen: none (no Chill is laid, the Freeze took all). On a part that is a thing: none ever.
- So a mark of three stacks is never asked of the row; the Freeze itself is `frozen` in Enemy.shown, no word of this read.

### PICKS (each marked in frame.ts with the plan's file and line)

- `frozen`, `smite`, `slow`, `root` are no word of the read: the order names five (GAME-PLAN-systems.md l.170 to l.178 has six statuses and the Freeze). To undo: a name more in `IN_ROW`. A binder that wants the Freeze reads Enemy.shown.
- A body that is gone reads none (`showStatuses` passes a gone body by and nothing tends its bag after).
- A stack weakened at its source (the mount's mutations, `chillShare`) counts one stack, as it does on the road to a Freeze (BALANCE-build.md l.87).
- The reader lives in src/sim/weapons, not in the contract.

### MEASURED on 25aebe5d, each run alone on the machine (beside them only reads of the times' file and a mail come in)

- tests/sim/weapons/status_row.test.ts alone: 26 passed of 26 at 0.75 as the data stands (03:39:11-03:39:18) and at 1.00, the one line 2752 of src/data/settings.json laid over, committed nowhere and put back (04:15:41-04:15:47). Its beds stand on the view of 1 by name (BED_VIEW; made_loop); its loops are bounded; its limit is LOOP_MS (240,000), its own.
- THE WHOLE FOLDER `npx vitest run tests/sim/weapons`: at 0.75, 03:39:18-03:56:38, 119 files passed, 3,460 passed, 0 failed, 1 skipped; at 1.00, 04:15:47-04:36:00, 119 files passed, 3,460 passed, 0 failed, 1 skipped.
- `npx tsc --noEmit`: exit 0, no line (03:56:38-03:56:55). `node tools/plan-values.mjs --check`: exit 0. `npm run build`: exit 0 (03:56:55-03:57:42).
- The tree after: clean, head 25aebe5d; against main two names move (git diff --no-renames --name-only): the two files above.
- NOT RUN: `npm test` whole (the tests outside tests/sim/weapons), `npm run replay` with --twice --all-rates (the plain replay is MEASURED above), the bots, the play proof, the binder (screens_helper_3 builds it).

### FAULT OF MY OWN RED REV, said

- The real loop's case of 4f805b6d6 could not have gone green: made_loop rides with no director, so no body came (and the Frost Horn's first row lays one stack every w_horn_cooldown_s, STATED: never three in a stack's life). In 25aebe5d it is laid anew, a Swarmer put before the knight and the Longbow at its first row, and asks more than it did (the most also while it cannot be frozen again; none while Frozen). No other test's expect moved.

### Owed from Dec 7, not yet written: the snares cure at 1.00

- MEASURED then (03:06:53-03:25:08 MT, Dec 7) on 6c6c7c7bf06cb929d38e9beaad23b15721993e3d, the whole folder at 1.00, alone: 109 files, 3,313 passed, 0 failed, 1 skipped. STATED now from my notes of that run; its log is no longer read.

### Not done, mine

- O1947 (the mapper, low): `w_mire_anim_s` is read by no file; plague_mire.ts reads `w_mire_windup_s` alone. Not begun.
- O158 (resume lays the field anew): my nine picks are ruled; no code before the round of O154 and O156.

## THE THREE SNARES REDS OF THE JOINED ROUND: THE CAUSE AND THE CURE (the lead's order of 2:42 AM MT, Dec 7, 2026)

Written at 02:46:22 MT, Dec 7, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. Over the cured join aaae4d6a77dd7021bbdb163804767a49400fd175; two files written, both beds of tests in tests/sim/weapons/; nothing of src/; no stored ride made anew.

### The cause

- THE REDS (MEASURED on aaae4d6a as it stands, the four snares files alone, 02:43:51-02:43:59): 3 failed, 49 passed. tests/sim/weapons/stormward_snares_ring.test.ts 1 of 6 (ring_bed.ts l.219, `held` 0) and tests/sim/weapons/stormward_snares_wall.test.ts 2 of 8 (wall_bed.ts l.417, the Walled Courtyard LA1.3 and the Bridge LA1.5). The Iron Snares' two files pass.
- THE PIECE THAT MOVES IT: the rider and fields' fd2eb7d2, THE LET-GO (src/sim/rider/index.ts, letGo; the lead's ruling of Dec 6, 2026, 9:19 PM MT: "At a let-go the way kept is the one he had rider_stop_s before his last sample; a tap from a standstill is kept as built"). MEASURED: on aaae4d6a with ONLY src/sim/rider/index.ts of efa23834 laid over (scratch, put back, committed nowhere) the same four files: 52 passed, 0 failed.
- WHY (STATED, read): each of the three rides steered INTO the wall until he stood, steered ONE step off it and let go. That one step is now a let-go of the ride into the wall: his heading goes back to the way into the wall. He faces the wall, the fusion lays its snares behind him into the open field, none comes within the trigger's radius of a face, and `held` is 0.
- THE RULE HOLDS IN THE GAME: a snare is never laid nearer a face than its trigger's radius. The eleven cases of the two files that stand him with his back to the wall by hand pass on aaae4d6a untouched. Only the test's ride changed: it no longer was the ride its name says.

### The cure: a turn of the test's ride, no expect moved, nothing of src/sim

- tests/sim/weapons/wall_bed.ts: `turnsHisBack(m, way, turn)`, new: he lets the reins go against the wall and rests for as long as the let-go looks back (rider_stop_s of his steps, read from the data through ctx.ticks, and his last sample), then taps off the wall and lets go: a tap from a standstill, which the ruling keeps. dropsAtWall rides by it.
- tests/sim/weapons/ring_bed.ts: dropsInRing rides by it.
- The two beds are of the weapons' helper's hand in my folder; turned on the lead's order, the helper told.

### MEASURED on the cure

- The nine test files that read the two beds (cinder_hatchets_wall, foe_at_wall, iron_snares_ring, iron_snares_wall, longbow_wall, rime_glaive_wall, stormward_snares_ring, stormward_snares_wall, the_wild_hunt_wall), alone on the machine: at 0.75 as the data stands 02:45:37-02:45:56: 9 files, 100 passed, 0 failed; with the one line 1.00 laid over src/data/settings.json l.2752 (committed nowhere, put back) 02:45:56-02:46:17: 9 files, 100 passed, 0 failed.
- `npx tsc --noEmit`: exit 0, no line (ended 02:45:14).
- THE WHOLE FOLDER on the join with the cure (code b6bf2fdcd6888c702dcf2d2c54e258c0c986211f), `npx vitest run tests/sim/weapons`, alone on the machine (beside it only a mail and reads of text), at 0.75 as the data stands, 02:47:12-03:05:19: 109 files passed, 3,313 passed, 0 failed, 1 skipped.
- `npm run build` on the same code: exit 0 (ended 03:06:16).
- EVERY OTHER RIDE OF THE SAME MAKE in tests/sim/weapons (a tap of rider_stop_s steps or less out of a ride, which the test expects to turn him): NONE FOUND. MEASURED by the folder's 0 failed; STATED by a reading of every steer of the folder: aim_proof.test.ts l.74 lets go after one step from the level's start (a tap from a standstill, kept as built); steel_pulse_landed.test.ts l.96, steel_pulse_wall.test.ts l.147, rune_stones_box.test.ts l.624-633 and foe_at_wall.test.ts l.41 steer and ride on, no let-go that a test expects to turn him. No expect would have to move.
- NOT RUN at the writing (03:06 MT): the whole folder at 1.00 on the join (the nine readers of the two beds are MEASURED at 1.00 above), npm test whole, the plan-values check, the replay, the bots, the play proof, the tests outside tests/sim/weapons.

## THE TELLS ROW WITH THE SECOND TRIAL HEAD OF T55 MERGED UNDER IT (the lead's mail of 11:33 PM MT, Dec 6, 2026)

Written at 00:38:52 MT, Dec 7, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. No file of the tree written by me but this report; no stored ride made anew. What the row holds and its five PICKS stand as written in the sections below; the section next below is the same row on the FIRST head (e559d401), whole and green, kept as it was measured.

### The merge

- ed258a1521967ecea907cdc6d3b9b28f10f7108c: the second head trial/t55 657fe2408c68602f7e04ca25c07482bc87446e52 merged under the row (a merge commit with the trailer; no clash). THE CODE IS THIS SHA; every figure below is of its tree.
- MY FAULT, SAID: the disk read 3,998 MB free before that fetch, 2 MB under your line of 4 GB, and I fetched in the same breath without saying so first. Free after the fetch and the merge: 3,998 MB. (It stood at 4,451 MB before the fetch of the first head; what took the rest is the merge of the first head and the builds.)
- WHETHER THE MERGE TOUCHED A FILE OF MY PIECE: NO. MEASURED by name (`git diff --name-only --no-renames 9909ab68 657fe240`): the six paths you named, none under src/sim/weapons/ or tests/sim/weapons/. ONE TEST OF MINE READS ONE OF THEM: tests/sim/weapons/rune_stones_box.test.ts reads the windows of judged/*.json, so the judged ride recorded anew (la1-10-all-seed-20261203-ipad) is read by it; it is green in both folder runs below.

### MEASURED on ed258a15, one chain, each run alone on the machine (beside it only mail and text under /tmp)

- `npx tsc --noEmit`: exit 0.
- My folder at 0.75, `npx vitest run tests/sim/weapons`, 23:37:23 to 23:54:50 MT: 108 files passed, 3,225 tests passed, 0 failed, 1 skipped. The carrier hits_before is in it: NO HIT MOVED, no row written anew.
- My folder with the ONE line 1.00 laid over src/data/settings.json (l.2746; put back, committed nowhere), 23:54:50 to 00:12:21 MT: 108 files passed, 3,225 tests passed, 0 failed, 1 skipped.
- `npm run build`: exit 0, 00:12:21 to 00:12:50 MT.
- WHETHER A STORED RIDE MOVES: YES, ALL SIXTEEN (the Greatsword's tell; each starts with it), the judged ride recorded anew on this head among them. `node tools/replay.mjs`, 00:12:50 to 00:23:49 MT: 0 of 16 equal at every checkpoint, each from its checkpoint 2, all 16 end hashes moved; the END FACTS of all 16 (route, tick, banked gold, run level, kills) are equal to the stored ones. NONE MADE ANEW. Whether the sixteen are equal on this head without my row: NOT RUN by me.
- THE READERS OF SHAPES OUTSIDE MY FOLDER (tests/sim/contract, tests/sim/cards/relics.test.ts, tests/sim/enemies/glamour*, tests/sim/integration/contract3-fills.test.ts, tests/scenes/level, tests/world/effects, tests/sound, tests/capture/walk.test.ts, tests/capture/playproof-frames.test.ts, tests/bots): 00:23:49 to 00:38:35 MT: 374 files passed, 0 failed; 3,486 tests: 3,478 passed, 0 failed, 5 expected fail, 3 skipped.

### NOT DONE, NOT RUN, UNKNOWN

- NOT RUN on ed258a15: `npm test` whole; `node tools/plan-values.mjs --check`; tests/sim/cards outside relics.test.ts (the list of outside rides the second head mends is not in my lists); any bot's ride or the play proof; the built page's checks; tests/ui, tests/app, tests/world outside effects, tests/capture outside the two files named.
- UNKNOWN: whether the painter's lines for the tells of the Greatsword and the Frost Horn stand on this head (until they do, those two are drawn as the blow: STATED by him at 5:58 PM, Dec 6).
- sinceTurn: no writer built; it waits on the lead's order.

## THE TELLS ROW WITH THE TRIAL HEAD OF T55 MERGED UNDER IT (the lead's order of 10:31 PM MT, Dec 6, 2026)

Written at 23:36:51 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. No file of the tree written by me but this report; no stored ride made anew. What the row holds and its five PICKS stand as written in the sections below.

### The merge

- e559d4015f686d71b1980ec3f3eceaa4b5b1cbf2: the trial head trial/t55 9909ab68e4cf39ee658bd6d89d853088275ffc59 merged under the row c028ec20 (a merge commit with the trailer; no clash; free disk read before the fetch: 4,451 MB). THE CODE IS THIS SHA; every figure below is of its tree.
- WHETHER THE MERGE TOUCHED A FILE OF MY PIECE: NO. MEASURED by name (`git diff --name-only --no-renames 6315bbcc 9909ab68`, 861 names): none under src/sim/weapons/ or tests/sim/weapons/; neither replays/ nor judged/; neither src/data/settings.json nor src/data/MANIFEST.json. The fifteen names that both sides moved since 6315bbcc are the contract's and the integration bed's (src/contracts/world.ts, seven files of src/sim/contract/ and tests/sim/contract/, tests/sim/integration/bed.ts, solid-to-be.ts and its test), which my row held by its merges of the contract's 36c79e42 and c7f761dd. tests/sound/hunt.test.ts moved on the trial's side alone (the helper's tests/sound/hunt.ts on mine): green in the list below.

### MEASURED on e559d401, one chain, each run alone on the machine (beside it only mail and text under /tmp)

- `npx tsc --noEmit`: exit 0.
- My folder at 0.75, `npx vitest run tests/sim/weapons`, 22:32:45 to 22:49:47 MT: 108 files passed, 3,225 tests passed, 0 failed, 1 skipped. The carrier hits_before is in it: NO HIT MOVED, no row written anew.
- My folder with the ONE line 1.00 laid over src/data/settings.json (l.2746; put back, committed nowhere), 22:49:47 to 23:07:02 MT: 108 files passed, 3,225 tests passed, 0 failed, 1 skipped.
- `npm run build`: exit 0, 23:07:02 to 23:07:39 MT.
- WHETHER A STORED RIDE MOVES: YES, ALL SIXTEEN, as on the main (the tells of the Greatsword, with which each starts). `node tools/replay.mjs`, 23:07:39 to 23:18:33 MT: 0 of 16 equal at every checkpoint, each from its checkpoint 2, all 16 end hashes moved; the END FACTS of all 16 (route, tick, banked gold, run level, kills) are equal to the stored ones. NONE MADE ANEW. Whether the sixteen are equal on the trial head without my row: NOT RUN by me on this tree.
- THE READERS OF SHAPES OUTSIDE MY FOLDER (tests/sim/contract, tests/sim/cards/relics.test.ts, tests/sim/enemies/glamour*, tests/sim/integration/contract3-fills.test.ts, tests/scenes/level, tests/world/effects, tests/sound, tests/capture/walk.test.ts, tests/capture/playproof-frames.test.ts, tests/bots): 23:18:33 to 23:36:34 MT: 374 files passed, 0 failed; 3,486 tests: 3,478 passed, 0 failed, 5 expected fail, 3 skipped.

### NOT DONE, NOT RUN, UNKNOWN

- NOT RUN on e559d401: `npm test` whole; `node tools/plan-values.mjs --check`; any bot's ride or the play proof; the built page's checks; tests/ui, tests/app, tests/world outside effects, tests/capture outside the two files named.
- UNKNOWN: whether the painter's lines for the tells of the Greatsword and the Frost Horn stand on the trial head (until they do, those two are drawn as the blow: STATED by him at 5:58 PM).
- sinceTurn: no writer built; it waits on the lead's order.

## THE TELLS ROW OVER THE LANDED MAIN OF T54, for the round T55 (the lead's order of 8:19 PM MT, Dec 6, 2026)

Written at 21:24:17 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. No number typed; no setting added or moved; no file outside src/sim/weapons/, tests/sim/weapons/ and this report written by me. What the row holds, its PICKS (five) and the red-first figures are in the section below this one and stand as written there; this section is the measure of the row on its own tree over the landed main.

### What is merged (each a merge commit with the trailer, each with no clash)

- 236a2003690daf44864ee06ab5b45badcf3fa7c6: the landed main 6315bbcc97e4cf4e9a13a6d21c09ab17534590d8 (free disk read before the fetch: 4,622 MB).
- 260ebd5597db8717d1d42889f14605754b2cbeaf: the contract's c7f761ddfa4e6aaf3f3cb9b17b3e836a86f6461a (WeaponShape.sinceTurn). THE CODE OF THE ROW IS THIS SHA; every figure below is of its tree.
- 25788ebb0035fc67cf88c39dd497c7741ac842d3: the helper's 390e8465c0153a1105254fe5e0ba3d275a161a16 (his half over the same main). MEASURED by name (`git diff --name-only --no-renames 260ebd55 25788ebb`): work/reports/weapons_helper.md alone differs; no code.
- The landed main holds my cure of burrower_loop (f20e2eb0): the file is green in the folder runs below.

### MEASURED on 260ebd55, each run alone on the machine (one chain, one run after the other; beside it only mail and text under /tmp)

- `npx tsc --noEmit`: exit 0. `node tools/plan-values.mjs --check`: exit 0.
- The carrier: tests/sim/weapons/hits_before.test.ts green on the merge with every row as written before the tells (mine of 61544047, the helper's three of aac0cdd5): NO ROW MOVED, none written anew. With it at 20:19:46 to 20:20:49: contract3, hits_before, dive_tell, hunt_rise_cut, burrower_loop, push_gate, tests/sound/hunt.test.ts, tests/scenes/level/mark-fronts.test.ts, tests/sim/contract/shape-since-turn.test.ts: 9 files, 344 passed, 0 failed.
- My folder at 0.75, `npx vitest run tests/sim/weapons`, 20:21:03 to 20:38:32 MT: 108 files passed, 3,225 tests passed, 0 failed, 1 skipped.
- My folder with the ONE line 1.00 laid over src/data/settings.json (l.2746 on this tree: the key stands on l.2742; put back, committed nowhere), 20:38:33 to 20:55:50 MT: 108 files passed, 3,225 tests passed, 0 failed, 1 skipped.
- `npm run build`: exit 0, 20:55:51 to 20:56:15 MT.
- THE STORED AND JUDGED RIDES, `node tools/replay.mjs`, 20:56:15 to 21:06:57 MT: the landed main holds SIXTEEN (one more than my count of 7:42 PM: judged/la1-10-all-seed-20261203-ipad.json). 0 of 16 equal at every checkpoint: each fails first at its checkpoint 2, the end hash of all 16 moved, and the END FACTS of all 16 (route, tick, banked gold, run level, kills) are equal to the stored ones. All sixteen start with the Greatsword. MEASURED before the tells (the weapons folder of 61544047 put under this tree, put back after), two of the sixteen, 21:23:29 to 21:23:58: replays/la1-1-death.json and judged/la1-5-none-seed-20261202-wide.json, 2 of 2 equal at every checkpoint and at the end. The other fourteen before the tells: STATED (the lead landed them on the main).
- THE SIXTEEN, for the capture builder to store anew: replays/ la1-1-all-seed-0, la1-1-death-revive, la1-1-death, la1-1-none-seed-0, la1-5-all-seed-0; judged/ la1-1-none-seed-20261202-ipad, -phone-sideways, -phone-upright, -wide; la1-1-none-seed-20261203-phone-upright, -wide; la1-10-all-seed-20261203-ipad; la1-5-none-seed-20261202-ipad, -phone-sideways, -phone-upright, -wide.
- THE READERS OF SHAPES OUTSIDE MY FOLDER (tests/sim/contract, tests/sim/cards/relics.test.ts, tests/sim/enemies/glamour*, tests/sim/integration/contract3-fills.test.ts, tests/scenes/level, tests/world/effects, tests/sound, tests/capture/walk.test.ts, tests/capture/playproof-frames.test.ts, tests/bots): 21:06:57 to 21:23:16 MT: 365 files passed, 0 failed; 3,237 tests: 3,229 passed, 0 failed, 5 expected fail, 3 skipped.
- THE RED I MAILED AT 7:42 PM IS GONE ON THIS TREE: tests/scenes/level/mark-fronts.test.ts, 5 of 5 (in the nine files above).

### NOT DONE, NOT RUN, UNKNOWN

- NOT RUN on 260ebd55: `npm test` whole (about 1,800 files; what of it ran is the three lists above, the plan-values check and tsc); any bot's ride or the play proof; the built page's checks; tests/ui, tests/app, tests/world outside effects, tests/capture outside the two files named.
- STATED by the painter (5:58 PM): until his lines for the Greatsword and the Frost Horn stand on the tree, a tell of those two is drawn as the blow. Whether they stand on the landed main: UNKNOWN to me, not looked at.
- UNKNOWN: how each tell looks on the page (the painter's); PICKS 4 and 5 (a tell for the Cathedral and the Maelstrom, to which the plan gives no wind-up) wait on the lead's word.
- sinceTurn: the contract's word is on the tree by the merge; no writer of it is built (the Rune Stones are mine to write when the row is ordered).

## THE TELLS OF THE WIND-UP, group C (the lead's ruling of 5:41 PM MT, Dec 6, 2026), and the red of burrower_loop on the head of T54 (the lead's order of 6:19 PM MT)

Written at 19:41:58 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. No number typed; no setting added or moved; no file outside src/sim/weapons/, tests/sim/weapons/ and this report written by me.

### The red of burrower_loop.test.ts on e962ba75 (TAKEN by the lead at 6:38 PM for the landing of T54)

- The sha: f20e2eb0e18962dc685d52258138278f23f174b7, one commit over e962ba75c77e4f9792a787d091bdc48c9725fc5b, pushed as agent/weapons-t54-burrower. One file, tests/sim/weapons/burrower_loop.test.ts. It is NOT on this branch (wip/t54); it comes with the landed main.
- MEASURED red first, the file alone on e962ba75, 18:20:13 to 18:26:45 MT: 6 failed, 6 passed (the six plain cases).
- MEASURED cause, by a probe that is committed nowhere: on the head the director's first plain Burrower of LA2.5 (id 66) is met at tick 3625 behind the knight, never goes under and leaves the field alive at tick 4032 (state.departed, credit false); id 68 leaves alive at 4065; id 70 goes under at 4166 to 4238. With main's src/sim/enemies/landrule.ts put under the head, 66 goes under at 4006. The piece that moved the ride is the Briar Snag laid at a wall (b8b07608). The Burrower's rule did not move; the far removal that retires 66 and 68 is the plan's (STATED by the enemies builder: BALANCE-feel.md l.400, ENEMIES-behaviours.md l.29).
- The cure is the staging alone: a followed plain body that leaves alive is followed no more and the next plain Burrower the director brings is met as the first was. No expect moved; the bound and the 240,000 ms stand.
- MEASURED green on the text of f20e2eb0, the file alone: at 0.75, 18:33:47 to 18:34:50, 12 passed; with the one line 1.00 laid over settings.json (l.2746 on that head; put back), 18:34:50 to 18:35:49, 12 passed. tsc exit 0.
- NOT RUN on f20e2eb0: the rest of my folder, `npm test` whole, `npm run build`.

### The tells as built (red 73f638e6cc3cabe355f18ac4eb398059f7f34c17, code 0d8d01ac4ca83d81091edd63ca3f99d114154016, over the merged carrier of the helper 17cc7877)

Each is ONE shape of its own beside the strike's, `phase: 'tell'`, with the strike's `weapon` and `form`, said on every tick of the wind-up from the knight's place and facing of THAT tick. So wherever the place can still move in the wind-up, the show goes with it: that is every one of the six, since each strike is laid from the knight on the tick it lands. A test holds it for each ("goes with the knight").

| file | id of the shape | shape | from, to |
|---|---|---|---|
| greatsword.ts (Greatsword and Crimson Oath) | `tell<i>@<startAt>` | the cut's sector | cut 1 from the attack's first tick; each later cut from the end of the cut before; to the tick before the cut lands |
| frost_horn.ts | `tell@<startAt>` | the cone | the attack's first tick to the tick before it lands |
| pyre_nova.ts | `tell<no>@<at>` | a circle of the ring's last radius | the ring's own first tick, for the wind-up; the second ring from its own tick |
| saints_ray.ts (Saints Ray and Eye of Dawn) | `tell<b>@<from>` | each beam's box where it would appear on the facing of that tick | the cast to the tick before the beams appear |
| cathedral_of_dawn.ts | `tell<b>@<due>` | the six boxes | for ticks(w_ray_windup_s) before the flash's cooldown ends, never sooner than the tick after the flash before |
| frostfire_maelstrom.ts | `tell@<due>` | a circle of the last radius | for ticks(w_pyre_windup_s by the attack's scale) before the cooldown ends |

The dives (group E) are the helper's: his sha is merged here only when he hands it.

### PICKS (each the reading easiest to undo; marked `PICK` in the file with the plan's line)

1. Greatsword, cuts after the first: the tell of cut i+1 stands from the end of cut i (game-plan/BALANCE-weapons.md l.124 names one wind-up for the attack and no gap of its own between the cuts).
2. Pyre Nova: the tell is the CIRCLE of the ring's last radius, as the Bulwark's, not the ring's band (l.130).
3. Saints Ray and Eye of Dawn: the tell is each beam's box where it would appear, not the circle it turns through (l.139).
4. Cathedral of Dawn: the plan gives it no wind-up of its own (l.1129, l.1239); the tell stands for the Ray's wind-up before the cooldown ends, and the first flash of a carry has none.
5. Frostfire Maelstrom: the same reading with the Pyre's wind-up (l.1032, l.1239); ONE tell an attack, none for the fire ring (the ice ring lies on that ground).

### NO HIT MOVES, held by a test for each weapon

tests/sim/weapons/hits_before.test.ts (the helper's carrier, my rows added by 61544047 BEFORE the tells were written): the hits of a ride of each weapon and form, tick by tick, are equal to the rows written on the tree before the tells. Frost Horn's rows needed two more bodies ahead (`FLANKED`): its cone found one body of the crowd.

- MEASURED: `npx vitest run tests/sim/weapons/contract3.test.ts` on the red 73f638e6: 20 failed, 259 passed (the twenty new cases). On the code 0d8d01ac: contract3 279 passed, hits_before 14 passed, 0 failed.
- MEASURED on the stored and judged rides (below): the end of every one of the 15 (route, tick, banked gold, run level, kills) is equal to the stored end with the tells in.

### EVERY STORED AND JUDGED RIDE MOVES: all 15 (for the capture builder to store anew)

All fifteen start with the Greatsword (`start.loadout.starter` of each file), its tell is a shape, and shapes are hashed (src/sim/contract/hash.ts l.172). MEASURED, `node tools/replay.mjs` on 0d8d01ac, alone, 18:36:35 to 18:45:40 MT: 0 of 15 equal at every checkpoint; each fails first at its checkpoint 2 (the first after the first swing); the end hash of all 15 moved; the end FACTS of all 15 are equal to the stored ones. MEASURED before the tells (the weapons folder of 61544047 put under the same tree, put back after), two of the fifteen, 18:45:55 to 18:46:24: replays/la1-1-death.json and judged/la1-5-none-seed-20261202-wide.json, 2 of 2 equal at every checkpoint and at the end. The other thirteen before the tells: STATED by the helper (15 of 15 on his tree).

- replays/: la1-1-all-seed-0, la1-1-death-revive, la1-1-death, la1-1-none-seed-0, la1-5-all-seed-0.
- judged/: la1-1-none-seed-20261202-ipad, -phone-sideways, -phone-upright, -wide; la1-1-none-seed-20261203-phone-upright, -wide; la1-5-none-seed-20261202-ipad, -phone-sideways, -phone-upright, -wide.

The helper's tell alone moved none of them (STATED by him: no Falcon in the fifteen).

### MEASURED on the row (head of the code fba687bd72b29eaffa7bd9e92faad5b1f2f61bfc: my six tells, the helper's 0caa079c and 49f00809 merged, no clash)

- My folder alone at 0.75, `npx vitest run tests/sim/weapons`, on 0023b993 (before the helper's 49f00809, which adds one test file and turns tests/sound/hunt.ts), 19:05:18 to 19:22:13 MT: 107 files passed, 3,223 tests passed, 0 failed, 1 skipped. On fba687bd at 0.75, the file that merge adds and the sound's test of the Hunt: 2 files, 7 passed.
- My folder alone with the ONE line 1.00 laid over src/data/settings.json (l.2740 on this tree; put back, committed nowhere), on fba687bd, 19:23:38 to 19:40:16 MT: 108 files passed, 3,225 tests passed, 0 failed, 1 skipped.
- `npm run build` on fba687bd: exit 0, 19:40:29 to 19:41:00 MT. `node tools/plan-values.mjs --check`: exit 0. `npx tsc --noEmit`: exit 0.
- THE READERS OF SHAPES OUTSIDE MY FOLDER, on 0d8d01ac (my six tells, before the helper's merges), alone, 18:46:35 to 19:02:59 MT: `npx vitest run tests/sim/contract tests/sim/cards/relics.test.ts tests/sim/enemies/glamour tests/sim/integration/contract3-fills.test.ts tests/scenes/level tests/world/effects tests/sound tests/capture/walk.test.ts tests/capture/playproof-frames.test.ts tests/bots`: 356 files, 355 passed, 1 failed; 3,137 tests: 3,127 passed, 2 failed, 5 expected fail, 3 skipped.
- THE ONE RED THERE IS NOT OF THE TELLS: tests/scenes/level/mark-fronts.test.ts, 2 failed of 5 ("sweep.beam … its fan begins 0.36 from its point", l.137 and l.189). MEASURED: the same 2 red with the weapons folder of before the tells; 5 of 5 green with src/sim/contract of 1cc82de9 (before my merge of the contract's 36c79e42) put under the tree. So it is the contract's piece of the round after against the scene builder's test, neither path mine. A finding, mailed; nothing cut.
- BESIDE THE RUNS, said as it was: mail written and read, text written under /tmp. No other vitest, tsc, build or fetch beside a run.

### For the effects painter and the scene builder (STATED by the painter, 5:58 PM)

His tellFill takes sector, circle, box and capsule. Until his lines for the Greatsword and the Frost Horn stand on the tree, the scene lists every Greatsword sector as reach whatever its phase, so a tell of those two is drawn as the blow.

### NOT DONE, NOT RUN, UNKNOWN

- NOT MERGED: the landed T54 main (not named to me at the writing) and the contract's c7f761dd. This sha stands over my T54 hand-in 47641ce1, Row 2 (0e84063f) and the contract's 36c79e42. On that merge the carrier is run again; a row that moves is said, not rewritten.
- NOT RUN: `npm test` whole (about 1,800 files); the shape readers' list on fba687bd (run on 0d8d01ac; the helper's own measure of tests/scenes and tests/sound is on his tree); any bot's ride or the play proof; the built page's checks; tests/ui, tests/app, tests/world outside effects.
- UNKNOWN: how each tell looks on the page (the painter's); whether a tell of the Cathedral or the Maelstrom should stand at all, where the plan gives them no wind-up (PICKS 4 and 5).
- sinceTurn (the contract builder's new word, mine to write for the Rune Stones): nothing built, as he and the lead said, until the row is ordered.

## THE ESCAPING PLUNDERER AT ITS GATE, in pushEnd (the lead's order of 5:29 PM MT, Dec 6, 2026; the contract builder's word of 5:35 PM MT)

Written at 18:12:23 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. No number typed; no setting added; no PICK new of mine (one PICK of mine is closed, and one of the contract's goes with the word: below).

### The ask and the answer

My one line to the contract builder at 17:31 (my pick: an optional word on Enemy, written by the body's owner, read by pushEnd through stopsGround). His answer at 5:35 PM, YES: `Enemy.passesGates?: true` (src/sim/contract/types.ts), the one reading `passerOf(enemy)` and the guard `gatePassStrays` (src/sim/contract/gate-pass.ts), on his sha 36c79e42ee0a894e9565902122ea52e7e82ad4e9 (agent/contract-t55; main d76bc4f5 lies under it). STATED by him: his whole tree's tsc and his list were still running when he wrote.

### What is built (on the contract's 36c79e42, merged by bee6c30c; red 0e53ca1cd2dd005ed69972228a7c9b5d8980da61; the mend 3481b39a684d4fada19630b39805e5d422f06e45)

- src/sim/weapons/frame.ts, pushEnd: a ground body that says the word is asked of the solids as the gates' one passer, `solidsOf(state).filter((s) => stopsGround(s, passerOf(e)))`; every other ground body takes all of them, and a body that flies takes the fliers' solids, as before. It is the owner's own question, line for line (src/sim/enemies/index.ts, solidsFor l.999-1001). The PICK of pushEnd that named "the escaping Plunderer at its gate" as not known is closed and its words taken out.
- THE CONTRACT'S PICK THAT GOES WITH IT (types.ts, Enemy.passesGates): the word is the owner's answer of its LAST step; the weapons step before the enemies, so on the one tick his clock runs out pushEnd reckons the gate shut. To undo: the owner writes it a step ahead; nothing of mine changes.
- tests/sim/weapons/push_gate.test.ts, new, four tests, one clause each, a made bed with no loop (view 1 by name; a limit of its own, CASE_MS 60,000): a gate stops a body that does not say the word; a gate that names its passer does not stop a body that says it; a gate that names no passer stops it; a wall stops it.

### MEASURED

- Red first, `npx vitest run tests/sim/weapons/push_gate.test.ts` on 0e53ca1c (the test, before the code): 1 failed, 3 passed. The red: "a gate that names its passer does not stop a body that says the word: the push ends whole" (expected { x: 0, y: -2.5 } to deeply equal { x: 0, y: -3 }: the push ended at the gate). The other three hold what stays and are green before and after.
- After the code: 4 passed. `npx tsc --noEmit`: exit 0.
- My folder and the contract's test of the word, alone at 0.75, `npx vitest run tests/sim/weapons tests/sim/contract/enemy-passes-gates.test.ts`, 17:37:51 to 17:54:32 MT: 104 files passed, 3,159 tests passed, 0 failed, 1 skipped (exit 0; 998.27 s).
- The same alone with the ONE line 1.00 laid over src/data/settings.json (line 2740, the value of field_zoom_start, whose key stands on l.2736 after the merge; committed nowhere, put back, the tree clean after), 17:54:43 to 18:11:24 MT: 104 files passed, 3,159 tests passed, 0 failed, 1 skipped (exit 0; 999.02 s).
- `npm run build`: exit 0, 18:11:33 to 18:12:03 MT (dist/ holds 944 files).
- BESIDE THE TWO RUNS, said as it was: I read files of the tree (sed, rg), read two files of the helper's head by gh api, and wrote mail and this text. No vitest, no tsc, no build, no fetch, no file of the tree written beside either. The two runs took 998 s and 999 s, as the folder alone took before (about 16.5 min).

### NOT DONE, NOT RUN, UNKNOWN

- NOT DONE, not mine: THE WRITER. No module writes the word yet (the enemies' solidsFor is its place: the contract builder's word, and the lead orders that row). Until it is written no body says the word and pushEnd reads as before: this rev moves no ride (STATED by the code: passerOf gives nothing for a body without the word; MEASURED only so far as the folder's rides stand green).
- NOT DONE: the proof on the real loop (a Plunderer pushed through his gate by the Steel pulse, the capsule's end against the place his owner writes, as steel_pulse_loop.test.ts and steel_pulse_landed.test.ts do for the others). It cannot be made before the writer exists; it is owed by me the round after the writer lands.
- NOT RUN on this sha: the whole `npm test` beyond my folder and the one test of the contract named above; the bots; the play proof. The contract's sha under it brings the lords', the marks' and the contract's own files: none of them is measured by me.
- UNKNOWN: whether the contract builder's whole list is green on 36c79e42 (his to say).

# Weapons (agent C) — reports, newest on top

Labels: MEASURED (ran it; command and number), STATED (read, not run), UNKNOWN. Times are Mountain Time.

## A READING FOR THE LEAD: WHERE EACH WEAPON STRIKES, AND WHAT THE SIM HANDS THE LOOK OF THAT PLACE (the lead's order of 5:29 PM MT, Dec 6, 2026)

Written at 17:32 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. A reading, no code: no file of src/ or of tests/ moved by it.

How it was made. STATED: every line of the table is read from the weapon's own file on main d76bc4f5 (src/sim/weapons/, the paths in the last column; a line number is the line of the call named). MEASURED: the numbers are the settings as the data stands, read by node from src/data/settings.json (a pair a..b is rank 1 to the last rank; "ev" is the evolved form). Area (build.derived.areaMult) scales the sizes the files say it scales; the numbers below are before it. NOT RUN: no test was run for this reading; no ride was looked at.

### What the sim can hand the look at all (src/sim/weapons/frame.ts)

- A SHAPE in state.shapes (WeaponShape; `show` l.313, `flash` l.331): a circle, sector, ring, capsule or box at a place, with a phase: 'tell' (before it can hit), 'armed' (it waits), 'live' (it hits); `flight` on a shot in flight; `show` on a picture of one step.
- AN EVENT weaponFired with a place (`beat` l.278, `beatWay` l.289). THE BEAT `fire` OF EVERY WEAPON IS AT THE KNIGHT'S PLACE (`cycle` l.167), never at the place the strike will land.
- NO weapon lays a hazard and no weapon lays a thing (MEASURED by a search of src/sim/weapons/: state.hazards is read once, frame.ts l.1149, and written nowhere).
- NO weapon aims at random (MEASURED by a search: no weapon file asks the stream for its aim; frame.ts asks it once, for the crit).

### The table

| Weapon (base / evolved) | Where the strike lands | How far, how wide (settings) | Handed BEFORE the strike | Handed AS it strikes | File and line |
|---|---|---|---|---|---|
| Greatsword / Crimson Oath | The way he rides: two side cuts, left then right of the facing; ev a third cut, a full circle round him | radius_L 2 (ev 2); arc_deg 110..125 a side (ev 125), overlap_deg 20 | NOTHING: the wind-up (0.12 s) has no shape; beat fire at the knight | a live sector for each cut's window | greatsword.ts l.44 (facing), l.68 (show) |
| Knight's Lance / Sunderlance | The way he rides: a lane from him; couched after riding straight | lane_width_L 0.6; jab_length_L 2.2..2.4 (ev 2.6); couch_length_L 4..4.5 (ev 12, cut at the view's edge); ev burst_radius_L 1.2 at the line's end | a TELL: the lane itself for the wind-up (0.10 s jab, 0.08 s couched); beat couched at the knight when the couch fills | the live lane; ev the burst's flash and the beat burst at the line's end | knight_lance.ts l.82, l.102 (tell), l.106 (lane), l.125-126 (burst) |
| Spiked Flail / Morning Star of Ruin | Around him: a ball on a chain, turning without end; ev two balls | chain_L 1.6..1.8 (ev 2.1); ball_radius_L 0.35 | the ball's circle STANDS for as long as the weapon is carried (where it is, not where it will be) | the same circle; beat pass at the ball as it crosses the facing | spiked_flail.ts l.44 (show), l.42 (pass) |
| Longbow / Bow of the Long Winter | The nearest foe; ev the three nearest | aim_reach_nearest_L 7; range_L 8; arrow_radius_L 0.12; speed 14..16 L/s (ev 18) | NOTHING for the wind-up (0.15 s); then the arrow as a shot IN FLIGHT (capsule of its step) | the arrow's capsule | longbow.ts l.31 (aim), l.91 (show) |
| Fireball / Hellfire Barrage | A laid place: the densest group; ev five blasts, the spot and a plus round it | aim_reach_densest_L 6 (grid 0.5); radius_L 1.2..1.25 (ev 1.3); ev child_offset_L 0.9 | a TELL: the blast's circle at the very spot, from the cast, for the wind-up and the lob (0.2 + 0.5 s) | the live circle; beat land at the spot | fireball.ts l.69 (aim), l.43 (show), l.49 (land) |
| Frost Horn / Horn of the Long Winter | The way he rides: a cone | length_L 3..3.2 (ev 3.2); angle_deg 60 (ev 80) | NOTHING: the wind-up (0.2 s) has no shape | the live cone | frost_horn.ts l.23, l.33 (show) |
| Iron Bulwark / Aegis of the Last Keep | Around him: a wave that grows; also at once on a block | radius_L 2.2..2.35 (ev 2.6); push_L 1..1.4 | a TELL: the whole circle the wave will reach, for the wind-up (0.10 s) | the wave's front as it grows; beats block and fire at the knight | iron_bulwark.ts l.66 (tell), l.77 (wave), l.123 (block) |
| Thunder Bell / Doom Bell | The nearest foes, one bolt each; ev each bolt jumps once | aim_reach_nearest_L 7; strike_radius_L 0.35; bolts 2..4 (ev 5); ev chain_range_L 2.5 | NOTHING: the foes are chosen on the tick the bolts land (a PICK, l.36), so no place is known through the toll (0.25 s) | the bolt's live circle on each foe; beat land at the first bolt; beat jump at each jump | thunder_bell.ts l.35 (aim), l.48 (land), l.105 (show), l.70 (jump) |
| Censer / Thurible of Judgement | Around him: a circle of smoke, always on | radius_L 1.4..1.5 (ev 1.7) | the smoke's circle STANDS always | the same; beat burn at the knight on a tick that hits | censer.ts l.43 (show), l.55 (burn) |
| Blight Curse / Pestilence | The nearest foe, then a chain from body to body; ev a dead cursed foe bursts into a new curse | aim_reach_nearest_L 7; jump_range_L 2.5; no width (a thread) | NOTHING for the wind-up (0.2 s) | a thread of one step from the last place to the body struck (flash); beat jump at each body; ev beat burst at the dead foe | blight_curse.ts l.104-105 (aim), l.56 (thread), l.93, l.110 (jump), l.165 (burst) |
| Cinder Hatchets / Wildfire Volley | The way he rides: a fixed fan; ev a wider fan, each hatchet bursts at its last hit | range_L 6; fan_deg 30..32 (ev 40); hatchets 3..5 (ev 6); radius_L 0.25; ev burst_radius_L 0.6; speed 10 L/s | NOTHING for the wind-up (0.1 s); then each hatchet IN FLIGHT | the hatchet's capsule; ev the burst's flash and beat burst | cinder_hatchets.ts l.55 (fan on the facing), l.128 (show), l.78-79 (burst) |
| Iron Snares / Maw of the Pit | A laid place: a line straight behind him (first 0.8 L behind, then every 0.9 L: the plan's words, quoted in the file); ev four jaws in a ring 2.2 L round him | trigger_radius_L 0.4; snap_radius_L 1.2 (ev 0.6; ev pull_radius_L 1.5); snares 1..3 (ev 4) | a TELL at each snare's place until it arms, then ARMED (the trigger circle) until a foe springs it, up to armed_s 6 | the live snap circle; beats snap, pull, bite at the snare | iron_snares.ts l.30-53 (places), l.181 (tell, armed), l.208 (snap), l.187-203 (beats) |
| Plague Mire / Drowned Fen | A laid place: the densest group; ev four pools that spread | aim_reach_densest_L 6; radius_L 1.2..1.25 (ev 1.4, spread_L 0.4); pools 1..3 (ev 4) | a TELL: the pool's circle at the spot while it bubbles (0.3 s) | the live pool for its life (3..3.5 s, ev 4) | plague_mire.ts l.58 (aim), l.90 (show) |
| Pyre Nova / Pyre of Kings | Around him: a ring of flame that grows; ev a second ring 0.5 s after | radius_L 3..3.2 (ev 3.4; cap 5); ring_band_L 0.5 | NOTHING: the wind-up (0.25 s) has no shape | the live ring's band as it grows; ev beat second at the knight | pyre_nova.ts l.54 (show), l.49 (second) |
| Saint's Ray / Eye of Dawn | The way he rides when the beam appears, then one full circle clockwise; ev two beams opposite | length_L 4..4.2 (ev 4.7; cap 5.87); width_L 0.5; sweep 1.6..1.2 s | NOTHING: the wind-up (0.15 s) has no shape | the live beam (a box) where it is on each tick of the sweep | saints_ray.ts l.60 (angle), l.74 (show) |
| Rime Glaive / Winter's Crescent | The nearest foe's place, out and back; ev a second glaive the opposite way | aim_reach_nearest_L 7; throw_L 3.8..4.2 (ev 4.2; second 3); radius_L 0.35; speed 8..9 L/s (ev 9.5) | NOTHING for the wind-up (0.1 s); then the glaive IN FLIGHT | the glaive's circle; beat catch at the knight | rime_glaive.ts l.36 (aim), l.162 (show), l.159 (catch) |
| Rune Stones / Wyrd Stones | The way he rides, in a tight fan; then each stone turns to the nearest foe it has not hit, and at the box's edges | fan_deg 0..10; box_L 10 round him; bounce_reach_L 2.5; radius_L 0.25; speed 7..7.5 L/s (ev 8); stones 1..2 (ev 3) | NOTHING for the wind-up (0.12 s); then each stone IN FLIGHT | the stone's circle; beat bounce with the WAY it goes after (weaponFired.way) | rune_stones.ts l.76 (facing), l.322 (show), l.221, l.295 (way) |
| Storm Falcons / Storm Eagles | The strongest foe in reach, from above; ev lightning round the target | aim_reach_strongest_L 7; strike_radius_L 0.4; ev bolt_radius_L 1; orbit_L 1.2 | a TELL for the rise (0.3 s) and then a shot IN FLIGHT, both AT THE BIRD'S PLACE: the target is known to the dive from its first tick and is handed to no one | the strike's live circle; beat land at the strike; ev the lightning's flash | storm_falcons.ts l.66-70 (aim), l.232 (show), l.123 (land), l.156 (bolt) |
| Unbroken Charge (fusion) | The way he rides (the Lance's lane), and around him (a wave after an attack that hit) | couch_length_L 6; lane_width_L 0.6; jab the Lance's last (2.4); wave_radius_L 2.6 | ARMED: the couched lane while he is couched; a TELL of the lane for the wind-up; a TELL of the wave's circle | the live lane; the live wave; beat land at the knight | unbroken_charge.ts l.66-69 (armed), l.91 (tell), l.98 (lane), l.129 (wave's tell), l.135 (wave) |
| Comet Flail (fusion) | Around him (the comet on its chain), and a laid place: the densest group, one ball each full circle | chain_L 2.1; comet_radius_L 0.5; blast_radius_L 1.3; aim_reach_densest_L 6 | the comet's circle STANDS; a TELL of the blast's circle at the spot for the wind-up and the lob (0.2 + 0.5 s) | the live blast; beat land at the spot | comet_flail.ts l.21 (swing), l.33 (aim); fireball.ts l.43, l.49 |
| Cathedral of Dawn (fusion) | Around him (smoke), and a fixed star of six beams, the first on the way he rides | smoke_radius_L 1.2; beams 6, every beam_step_deg 60; beam_length_L 4.5; beam_width_L 0.5 | the smoke's circle STANDS; for the beams NOTHING | each beam a flash of one step on the tick it hits | cathedral_of_dawn.ts l.25 (smoke), l.53, l.62 (beams) |
| Frostfire Maelstrom (fusion) | Around him: an ice ring, then a fire ring 0.6 s later | radius_L 2.9 (the Pyre's cap 5); push_L 0.8 | NOTHING (no wind-up: the ice ring grows from the tick the cooldown starts, a PICK, l.28) | the live band of each ring; beat shatter at a Frozen foe the fire hits | frostfire_maelstrom.ts l.42 (show), l.59 (shatter) |
| The Wild Hunt (fusion) | The strongest foe (the falcons), and homing arrows at the marked foes, else the nearest | aim_reach_strongest_L 7; aim_reach_nearest_L 7; falcons 3; arrows 2, turning up to turn_deg_s 360; the arrow's range 8 | the dives as the Falcons' (AT THE BIRD'S PLACE); the arrows IN FLIGHT | the strike's circle; the arrow's capsule; beat volley at the knight | the_wild_hunt.ts l.55-58 (aim), l.127 (arrow), l.188 (volley); storm_falcons.ts l.171, l.232 |
| Stormward Snares (fusion) | A laid place: three snares in a line behind him; a bolt on the snared spot, then jumps | count 3; snap_radius_L 1.2; trigger 0.4; the Bell's strike_radius_L 0.35; jump_range_L 2.5 | the snares as the Iron Snares': a TELL, then ARMED; for the bolt NOTHING | the live snap; the bolt's live circle; beat jump at each body | stormward_snares.ts l.51-59 (call), l.150 (bolt), l.97, l.112 (jump); iron_snares.ts l.181 |

### What it says for a cue on the ground (my reading, for the lead to rule on)

- THE PLACE IS HANDED AHEAD ALREADY (a tell or an armed shape at the very place): Knight's Lance and Sunderlance, Fireball and Hellfire Barrage, Iron Bulwark and Aegis, Iron Snares and Maw, Plague Mire and Drowned Fen, Unbroken Charge, Comet Flail's blast, Stormward's snares. A cue here is the look's to draw from what stands in state.shapes; nothing of the rules is owed.
- THE THING ITSELF IS SEEN ON ITS WAY (a shot in flight, or a shape that stands always): Longbow, Cinder Hatchets, Rime Glaive, Rune Stones, The Wild Hunt's arrows; Spiked Flail, Censer, the Comet, the Cathedral's smoke.
- NOTHING IS HANDED BEFORE THE HIT, though the rules know the place at the attack's start (the shape is the knight's own and its angle is the facing): Greatsword (0.12 s), Frost Horn (0.2 s), Pyre Nova (0.25 s), Saint's Ray (0.15 s), the Cathedral's beams, Frostfire Maelstrom (no wind-up at all). A tell here would be one `show` of phase 'tell' in each file, as the Lance's and the Bulwark's are; it moves the end hash of every ride that carries the weapon (a shape is hashed).
- NOTHING IS HANDED BEFORE THE HIT AND THE RULES DO NOT KNOW THE PLACE EITHER: Thunder Bell and Doom Bell (the foes are chosen as the bolts land), Blight Curse and Pestilence (the nearest is asked as the wind-up ends: a PICK, blight_curse.ts l.185), the Stormward's bolt (it lands the tick the snare snaps). A cue ahead of these would need the pick moved to the attack's start, which is a rule's change and not a look's.
- THE PLACE IS KNOWN AND HANDED AT THE WRONG SPOT: Storm Falcons, Storm Eagles and The Wild Hunt's dives. The dive knows its target (the foe's id) from its first tick and flies at that foe's place of each tick (storm_falcons.ts l.103-109); the tell and the flight are said at the bird. A mark at the target would be one more `show` in `flock`, at a place that goes with the foe.
- NOT IN THE TABLE: the six lines of the mount's mutations (mutation.ts); they are no weapons of the arsenal. Said if asked.

## T54: THE COMET FLAIL'S REACH TEST SHOWN RED BY ITS CUT (the lead's word of 1:01 PM MT, Dec 6, 2026), and three rows of the mapper's list found built

Written at 17:24 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. A test's change alone: no code of the rules moved, no PICK new, no number typed, no setting added.

### The row taken

The lead's mail of 4:46 PM MT: "take your next open row of the mappers list over the new main, red first, and say in one line which". The mapper's list (OWED rev 149, 3:59 PM MT, read from agent/phase2-map with no fetch) names three rows of mine that wait on nothing: O1229, O1493, O1625. Each is BUILT on main d76bc4f5 (below), so none could be taken red first. The one open thing of mine was the lead's own of 1:01 PM MT ("The test of the reach not shown red: taken as said; if you find a cut that hurls beyond the reach, show it red in the short round"). That is the row taken.

### What is built (commit 8ea7a0b6bcf0d3d95ca33438bdef17e9c078e565, on main d76bc4f5fa369c3bba11f42389b0def180772ee1)

- tests/sim/weapons/fusions.test.ts, "Comet Flail ... and the Quiver", the test "an extra's ball is hurled within the fusion's own reach and no further", rev 2. THE SAME CLAUSE, the same two expects at its end (the first foe takes the circle's ball whole; the far foe takes no hit); nothing of it is weakened. What moved is where the two foes stand:
  - before: the far foe stood two reaches off on the knight's axis, outside the whole square the search goes over. No cut of one line could hurl at it, so the test could not go red (my word of 12:59).
  - now: the far foe stands on the CORNER spot of the search's square (inside the square, past the reach: the one line `if (d > reach) continue;` of frame.ts densestSpot is what passes it by), and the first foe stands past the reach on the knight's axis where one spot alone holds it (the spot at the reach), so the extra has no second spot of the first foe to go to and the next densest spot would be the far foe's.
  - Every place is computed from settings (aim_reach_densest_L, aim_densest_grid_L, f_comet_blast_radius_L); four expects before the ride say the beds are what the comment says, as the data stands. The bed is at view 1 by name (weaponFixture); the limit is the test's own CASE_MS (60,000); its ride has a bound.

### MEASURED

- Green on main's code, `npx vitest run tests/sim/weapons/fusions.test.ts`: 12 passed, 0 failed.
- RED BY ITS CUT: with frame.ts l.450 `if (d > reach) continue;` made a comment, the same command: 1 failed, 11 passed. The red is this test, its last expect: "expected [ ...(6) ] to deeply equal []", the far foe struck by a ball of amount 9 from x = -5 (a spot past the reach). The line put back (`git checkout -- src/sim/weapons/frame.ts`), the tree clean of it.
- `npx tsc --noEmit`: exit 0.
- My folder alone at 0.75, `npx vitest run tests/sim/weapons`, 16:50:46 to 17:07:14: 102 files, 3,148 passed, 0 failed, 1 skipped (985.68 s).
- My folder alone with the ONE line 1.00 laid over src/data/settings.json (line 2740, field_zoom_start; committed nowhere, put back, the tree clean after), 17:07:23 to 17:23:46: 102 files, 3,148 passed, 0 failed, 1 skipped (981.07 s).
- `npm run build`: exit 0 (dist/ holds 944 files), run alone after the two folder runs, ended 17:24:29.
- Nothing ran beside either folder run (I read files and wrote this text beside them; no run, no build, no git call that reads blobs).

### The three rows of the mapper's list: built on main d76bc4f5 (STATED by the lines, each held by a test that passed in the folder runs above)

- O1625 (a typed 1 in recipes.ts readyIn): src/sim/weapons/recipes.ts l.60-61 asks `relicHeld(r)` of src/sim/weapons/stats.ts l.35, with the plan's line quoted ("its relic owned", GAME-PLAN-systems.md l.138). Held by tests/sim/weapons/relic_held.test.ts. My report of T49 (below, "a relic held as one named word (O1625)").
- O1493 (the Unbroken Charge's armed shape): src/sim/weapons/unbroken_charge.ts l.53-69, a shape of phase 'armed' while couched. Held by tests/sim/weapons/charge_armed.test.ts. My report of T48 (below, section 3).
- O1229 (no root and no Freeze on an enemy's part that is an object): src/sim/weapons/frame.ts `thing(state, e)` (l.722) asked at each lay. Held by tests/sim/weapons/part_thing.test.ts and contract3.test.ts. What my report named STILL UNKNOWN under it stays so: the escaping Plunderer at its gate in `pushEnd` (needs a word of the contract; not measured, not mended).

### NOT RUN, NOT DONE

- NOT RUN on this sha: the whole `npm test` beyond my folder (the plan-values check, the other folders), the bots, the play proof. The change is one test of my folder; no file of src/ moved.
- NOT DONE: the Plunderer at its gate (above); the levels of O1060 (waits on the rider who chases).

## T53: THE COMET FLAIL TAKES THE QUIVER ON ITS FIREBALL (the lead's ruling of 11:54 AM MT, Dec 6, 2026)

Written at 12:59 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. No PICK new of mine: the one reading in it is the lead's, named below. No number typed; no setting added.

### The ruling

From game-plan/BALANCE-weapons.md l.1239 ("Comet Flail as Flail for the comet and Fireball for the blast"), l.266 (the Flail: "Projectile count does nothing (two balls stay two)"), l.358 (the Fireball: "Projectile count as above") and l.346 (w_fireball_quiver_rule: "before evolving, each Quiver extra throws one more ball at the next densest spot at `quiver_extra_hit_share`; after evolving, each extra adds one child blast on a diagonal"). The lead's words: "the comet takes nothing from the Quiver; the fireball hurled each full circle takes it by the Fireball's rule before evolving: each Quiver extra hurls one more ball at the next densest spot within the fusion's own reach, at quiver_extra_hit_share."

THE LEAD'S READING, named as he asked: that the before-evolving form of the rule holds for the fusion (it hurls one ball and has no child blasts). To undo: drop the loop in comet_flail.ts and the two names from its row.

### What is built (commit 0ebbe741a5e245d1f0eca801bf3ad23486e1b22e, on f66eab64)

- src/sim/weapons/comet_flail.ts: after the circle's own ball, one more ball for each of build.derived.extraCount, at `densestSpot(f, radius, used)` (the same search, so the same reach, aim_reach_densest_L), at the share build.derived.more.quiverHitShare. The same lines as the Fireball's own tick before evolving. The comet's swing is untouched.
- Its `reads` row gains extraCount and more.quiverHitShare. The cards and chests builder's table (the Comet Flail reads the Quiver) now agrees with the weapon; my finding of 10:51 against his table is closed by the ruling.
- tests/sim/weapons/fusions.test.ts: three tests under "Comet Flail ... and the Quiver", one clause each, each with a named limit of its own (CASE_MS, 60,000).

### MEASURED

- Red first, `npx vitest run tests/sim/weapons/fusions.test.ts tests/sim/weapons/reads.test.ts` with the tests and the row and before the code: 2 failed, 15 passed. The reds: "each Quiver extra hurls one more ball at the next densest spot, at quiver_extra_hit_share" (expected 0 to be 2: the next foe took no ball) and the row's measure in reads.test.ts (the row named two figures the weapon did not get). After the code: 17 passed.
- "the comet takes nothing from the Quiver" is green before the code and after (it holds what stays). Shown red by a cut, the swing given `1 + f.d.extraCount` balls: 1 failed, 11 passed; put back.
- "an extra's ball is hurled within the fusion's own reach and no further" is green before and after. NOT shown red: I found no cut of one line that hurls beyond the reach.
- `npx tsc --noEmit`: exit 0.
- My folder alone at 0.75, `npx vitest run tests/sim/weapons`, 12:26:09 to 12:42:00: 95 files, 3,005 passed, 0 failed, 1 skipped (3,002 + the three new). The lead's notice of the disk names 12:28 to 12:31; this run stood through it with no word of space.
- My folder alone with the ONE line 1.00 laid over src/data/settings.json (line 2740; committed nowhere, put back, the tree clean after), 12:42:06 to 12:57:56: 95 files, 3,005 passed, 0 failed, 1 skipped.
- `npm run build`: exit 0 (built in 11.07 s).
- Nothing ran beside either folder run.

### STATED (read, not run)

- With one group only in reach, an extra's ball lands on the next spot of the grid beside the first, over the same foes: `densestSpot` skips the spots already used and nothing else. That is the Fireball's rule as it stands since it was built, and the fusion now does the same.
- Nothing outside src/sim/weapons and tests/sim/weapons names comet_flail but data, text and layouts (rg over src, tests, tools).

### NOT RUN

- The whole `npm test`, and every folder but mine.
- The cards and chests builder's test of his table against the rows (tests/sim/cards/unread.test.ts is on his head ee757c74, not in my tree).
- Any ride (npm run bots, the play proof). A recorded ride with the Quiver and the Comet Flail carried together would differ from now on, by the ruling; whether a kept record of another seat holds such a build is UNKNOWN.
- The new tests under addendum 042 (they step the weapons alone on the fixture and lay no hit on the rider: STATED).

## T53: MAIN OF T52 MERGED IN, AND THE GRID'S RED UNDER ADDENDUM 042 CURED (the lead's notice of 11:16 AM MT, Dec 6, 2026)

Written at 12:23 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME (it moved with main's merge, 7e5612b0, and by nothing of mine). No PICK new. No number of the rules moved; no file of src changed by this section's work.

### The commits

- 46d95daa5e6dc002ab228d000b7bff75684371ad: the merge of origin/main 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee (T52 landed) into 0f4f16add479604f5b1e5ceba9c54c8e64807232. It merged by itself; no path of my folders in conflict. A merge, no rebase, no force; the trailer is on it.
- aaeda445fdc0ebceee11b80238f4c4b61e3114fc: the cure. Two files, both tests of mine: tests/sim/weapons/made_loop.ts (`standOutStart`) and tests/sim/weapons/made_7e_grid.test.ts (rev f: one call in `ride`, a paragraph in the head). No assertion cut, none loosened; `expect(UNREACHED).toEqual([])` stands.
- This report's commit on top holds the report alone.

### The red (the rider and field builder's finding of 11:07 AM MT)

Addendum 042, rule 1: a knight who has never steered takes no hurt in a level's first teach_ride_caption_s seconds. The grid lays the Steel line's pulse by a made hit on the rider (`m.modules.rider.hurt`); the pulse comes "on a hit that takes the rider's health". Under 042 that hit is turned away before a rider who never steered, no pulse comes, and a state a body shows only inside the window is beyond every bed.

- MEASURED red, on his tree 2639947f8b938126bad39eb17cc688ca3722afd9 (042 on the main of T51), the grid alone, 11:08:19 to 11:12:52: 1 failed, 640 passed (641); 638 cells; NOT REACHED (2): push by the Steel pulse on the Splitter in 'recovery' and on the Burrower in 'recovery'.
- NOT RUN: the same red on the merged head without the cure (the red is shown on his older tree only).

### The cure, and why it is his second way and not the lead's default

The lead's word: "yours to cure by your pick of his two ways; if you have no reason for the other, give the test one step of steer before the ride, so that it measures what it measured". I built the step of steer first and MEASURED it. It does not measure what the grid measured, so I took the other way.

| the grid alone, on the merged head | tests | cells | not reached | cells on another bed | pushes on the push's own point | cells moved against the head without a cure |
|---|---|---|---|---|---|---|
| no cure (verbose, 11:25 to 11:34 beside the row below) | 643 passed | 640 | 0 | 109 | 8 | (the base) |
| one step of steer, then the stick let go (way 1) | 643 passed | 640 | 0 | 101 | 0 | 18 |
| the window stood out on the start's point (way 2, TAKEN), 11:37:15 to 11:42:47 | 643 passed | 640 | 0 | 109 | 8 | 0 |
| way 2 with the rider builder's src/sim/rider/index.ts of 71575c19 (042 over this main) laid over uncommitted and put back, 11:43:37 to 11:49:04 | 643 passed | 640 | 0 | 109 | 8 | 0 |

"Cells moved" is a compare of all 643 test names (each names its step, its bed and whether the push stood on its own point) between two verbose runs.

WHY WAY 1 MOVES 18 CELLS (MEASURED by a probe outside the repo, /tmp/reads/own.test.ts; STATED until a test holds it). One step of steer leaves the knight 1/75 L (0.01333) off the round point (0, 0) of the start. A Flier that comes down on him, or a Burrower that comes up under him, then stands 1.7e-18 L off his point, the last bit of a float sum, and not on it. Before a knight at (0, 0) the same body stands on his very point, distance 0 exactly. So with way 1 the eight cells of "a push from the body's very point" (frame.ts, push, the PICK of BALANCE-build.md l.112; the helper's finding 8 of Dec 4) turn into whole pushes on the grid's own bed, ten more cells of the Flier's recovery and the Burrower's tell and recovery come home from the late beds, and the grid holds no cell of the own point at all. All 18 are the Flier's 'recovery' and the Burrower's 'tell' and 'recovery' under the six pushes.

WAY 2 AS BUILT: `standOutStart(m)` steps the loop ctx.ticks(settingNumber('teach_ride_caption_s')) times with no input, on the bed that holds no body yet, and throws if the knight has left his point or a body has come. `ride` calls it before the body is put; the steps of a ride are counted from there. The test's hand reaches into no part of the rider's own. On a tree without 042 it is that many still steps (MEASURED by a probe: 300 steps, 15 to 39 ms; nothing of the state moves but the clock, run.gateTick and the events mutationStage and checkpoint).

WHAT IT COSTS: the grid alone 259 s without the cure, 329 s with it (324 s under 042): about 70 s more. The folder: 884 s at 10:35 before the merge, 966 s now (the merge is in that difference too).

A THIRD WAY, TRIED AND DROPPED before the lead's word: four beds more, appended last, of a rider who touches the stick once. Green on my tree, one cell moved to the new bed; never run under 042. Not in any commit.

### A FINDING for the lead (the plan's or mine, his to rule; no fault of a first ten minutes)

The PICK "a body on the source's very point is asked no push" (frame.ts l.1227, BALANCE-build.md l.112 names no way for it) guards in play only a knight who has not moved since the run began. Once he has ridden a step, the body that lands on him is one last bit of a float off his point, takes the whole push, and its way is the sign of that bit (along +x in the probe). MEASURED by the probe only; STATED until a test holds it. It is the same in every run of a seed. My pick: leave it (any way off the knight is a way, and the plan names none); to hold it, a test of the real loop with a ridden knight would be the first row. tests/sim/weapons/push_share.test.ts holds the PICK itself on the fixture; the grid holds it in the real loop on eight cells, which is why I kept them.

### MEASURED on aaeda445 (each run alone on this machine; beside the two folder runs I read source and wrote drafts under /tmp, and ran nothing)

- `npx tsc --noEmit`: exit 0.
- My folder at 0.75, `npx vitest run tests/sim/weapons`, 11:49:43 to 12:05:52: 95 files, 3,002 passed, 0 failed, 1 skipped.
- My folder with the ONE line 1.00 laid over src/data/settings.json (line 2740 now, it was 2728 before the merge; committed nowhere, put back, the tree clean after), 12:06:13 to 12:22:15: 95 files, 3,002 passed, 0 failed, 1 skipped.
- `npm run build`: exit 0 (built in 11.75 s).
- The grid under 042: the table's last row.

### NOT RUN

- The whole `npm test` on the merged head (the plan-values check, and vitest outside tests/sim/weapons). The lead's notice names 10 FAIL of the page check as known reds of main; I ran none of it.
- The rider builder's own tests (tests/sim/rider/start-safe.test.ts, tests/sim/field/loop.test.ts) and my folder as a whole under 042: under 042 I ran the grid alone.
- The cards and chests builder's tests against the reads rows.
- No ride (npm run bots, the play proof): not in the order.

### UNKNOWN

- Whether another test of mine goes red under 042 beyond the one he named: he mailed one; I ran one.

### NOT DONE, and next

- The Comet Flail and the Quiver: ruled by the lead at 11:54 AM MT (the comet takes nothing; the circle's fireball takes the Quiver by the Fireball's rule before evolving). Not in this sha. It is the next row, red first, and is mailed as a sha of its own if it is green and measured.
- "042" for the rise of a results screen: I read my report, my test names and my file names; none says it.

## T53: WHAT A WEAPON READS IS SAID ON ITS WeaponDef (the lead's row of 9:32 AM MT, Dec 6, 2026)

Written at 11:07 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME.

The order: "put what a weapon reads on its WeaponDef, so his table can go. Name the shape to him first; no number of the rules moves". The shape was named to the cards and chests builder at 10:27 before a line was written; no "no" came.

### What is built (commit 58be5269804103694b80e09fa463cad92cf2591f)

- src/sim/weapons/frame.ts: `export type Figure` (a key of build.derived; a key of `more` as `more.<key>`: the cards builder's own type, letter for letter), `export const FRAME_READS` (damageMult, attackRateMult, critChancePct) and ONE new required field of WeaponDef: `reads: readonly Figure[]`.
- One row on each of the 24 definitions (the file's last statement, nothing else of a weapon's file touched; no import line moved, so the helper's work on five of those files merges clean unless he changed that one line).
- tests/sim/weapons/reads.test.ts, five tests, one clause each.
- No number of the rules, no field of the state, no event, no hashed key: a list of names on a definition.

### How a row is held

1. BY A MEASURE: the weapon carried alone at the rank cap, every relic of the data beside it at the cap, still bodies on a lattice about the knight, build.derived wrapped so that every key the rules get while step 7 runs is noted. The row is those keys, no more and no fewer, over the base and the evolved form (a fusion: its one form).
2. BY THE TEXT, from below: a figure the weapon's own file names is in its row.
3. BY THE TEXT, from above: a row holds no figure the text cannot reach (own file, a helper it calls, a kin's file it imports from).
4. The frame's list is the figures frame.ts names, and every row holds it.
5. Every row names figures of build.derived, each once.

### MEASURED

- Red first: `npx vitest run tests/sim/weapons/reads.test.ts` before the rows: 4 failed, 1 passed (the fifth, the fence from above, cannot fail on an empty row). After: 5 passed.
- Each clause shown red again by a cut, and green when put back: Greatsword without areaMult (test 3 red); Comet Flail with extraCount (3 red, the text fence green: the text over-reads there); Blight Curse with armour (3 and the fence from above red); Lance without mountSpeed (3 and the fence from below red); FRAME_READS without critChancePct (4 red); a figure named twice (5 and 3 red).
- The measure is the same at 5, 10 and 20 s, at rank 1 and at the cap, base and evolved (a probe outside the repo, /tmp/reads/probe.test.ts; STATED for the spans the test does not run: the test runs 10 s at the cap).
- `npx tsc --noEmit`: exit 0.
- The new test with the one line 1.00 laid over src/data/settings.json and put back: 5 passed.
- My folder alone at 0.75, nothing beside it: `npx vitest run tests/sim/weapons`, 10:35:33 to 10:50:17: 95 files, 3,002 passed, 0 failed, 1 skipped.
- My folder alone with the one line 1.00 laid over src/data/settings.json (committed nowhere, put back, the tree clean after), nothing beside it, 10:51:16 to 11:06:52: 95 files, 3,002 passed, 0 failed, 1 skipped.
- `npm run build`: exit 0 (built in 11.85 s).

### A FINDING for the cards and chests builder (mailed to him 10:51)

His table says the Comet Flail reads extraCount and more.quiverHitShare. MEASURED: it gets neither. It imports `blastsAt` and `burst` from the Fireball's file; the Fireball reads the count and the share in its own tick, which the Comet does not call. His reading of the text says "reads" wherever a weapon imports from a kin's file. With the rows a Quiver's card beside a Comet Flail alone is unread; his pair test will show that one pair red when he merges, and the expect is his to move. UNKNOWN: whether the plan means the Comet Flail to take the Quiver; the code does not, and no number moved here.

Two rows carry more than his table: knight_lance and unbroken_charge read mountSpeed (the Lance's PICK of WPN l.193, the couch read against the mount's speed). The other 21 rows are his table's.

### PICKS

None new. (The bed's own sizes, 4 cells aside and 10 s, are named in the test and are no number of the game; the lattice's step is rider_body_radius_L of the data.)

### NOT RUN / NOT DONE

- The whole `npm test` and the other folders' tests: NOT RUN. The cards' tests against the rows: NOT RUN (his file is not on my tree).
- The merge of main after T52's landing: NOT DONE at this writing; the hand-in sha follows it.
- `WEAPON_FIGURES` (the union of the rows) is not built: offered to him, not asked.

## THE EFFECTS PAINTER'S TRIAL WEIGHED, and ONE CORRECTION of my reading below (his ask of 10:22 AM MT; Dec 6, 2026)

Written at 10:26 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. No build, no file of the game written; this commit is the report alone.

CORRECTION (my reading of 09:26, the Hatchets' row): the 2.7 L2 of paint where nothing hits is MEASURED and stands; that it is "flame trail" was my reading of it, not measured, and it is WRONG. Measured now, one volley, paint at 0.25 or more: the hatchet's own picture lays 1.87 L2 outside the hit (it is lifted 0.19 up the glass along the whole flight), the flame 0.36, the shadow 0.00. With the tongue alone the flame's part is the same 0.36. What stands outside the hit is the lift, not the trail.

### What was weighed (MEASURED)

- "today" a817a5afa63e7aec0f0c5bafabe2a727e02fd444 and the trial 0ab759ed4eec7647e9a7fc40cb8c95b49734a7d8 of origin agent/world-effects, each checked out detached in my clone, tree clean, and left again. The same script as below (/tmp/reach/reach.test.ts, 1 passed each run), rank 1 base, 12 s; the trial's switches set on its own object at the run, no file touched: as it stands, `strong: true`, `hatchets: 'thin'`.
- The weigher now gives five strengths in one pass (/tmp/reach/an2.py: seen at 0.05, 0.10, 0.15, 0.25, 0.50), the share within 1.0 L of the knight, and the ticks of paint after the last live tick with the share of the last hit they cover.
- His tree's own common pack (main's, blob 57dd215b) holds no fx-hatchet frame, so on his tree the Hatchets' painter lays nothing. The Hatchets were weighed with the pack of trial/t52 797e7172 (blob 53d1f9e5) held in its place. The Greatsword's, the Lance's, the Horn's and the Stones' calls are identical under both packs (the dumps compared).

### Greatsword: seen share of the hit a tick, mean (today / trial 0.16 / strong 0.32)

| Seen at | whole wedge | within 1.0 L of him |
|---|---|---|
| 0.05 | 0.50 / 1.00 / 1.00 | 0.01 / 1.00 / 1.00 |
| 0.10 | 0.43 / 0.93 / 1.00 | 0.00 / 0.96 / 1.00 |
| 0.15 | 0.38 / 0.87 / 0.95 | 0.00 / 0.93 / 0.96 |
| 0.25 | 0.30 / 0.40 / 0.86 | 0.00 / 0.00 / 0.93 |
| 0.50 | 0.14 / 0.19 / 0.28 | 0.00 / 0.00 / 0.00 |

Mean opacity over the hit a tick: 0.18 / 0.30 / 0.41. Paint outside the wedge at 0.10 or more: 0.00 L2 in all three. Ticks drawn: as today. The fill is whole from the first live tick (the least tick at 0.15: 0.85).

### Lance (today / trial)

The live ticks are as today (seen 0.39 / 0.29 / 0.15 at 0.10 / 0.25 / 0.50). Ticks of paint after the last live tick: at 0.10, 2 / 4; at 0.25, 1 / 4; at 0.50, 0 / 3. The share of the lane those ticks paint: at 0.25, 0.05 / 0.06 (0.02 to 0.09); at 0.10, 0.18 / 0.15. So the picture is up 12 ticks of the lane's 14 where it was 9, and what holds is a line that covers a twentieth of the lane. STATED (his note): the scene keeps a shape 6 ticks, so 8 needs the scene's row.

### Hatchets (today / inside / thin; the T52 head's pack)

Front of the paint minus front of the hit: -0.33 to -0.15 / -0.15 to 0.00 / the same as inside. Seen share a tick at 0.25: 0.45 / 0.46 / 0.46. Paint outside the hit over the 12 s: 2.70 / 2.70 / 2.70 L2 (the lift, see the correction). Calls of the flame's frame: 5292 / 1512 / 3672.

### Not touched by the trial

Frost Horn and Rune Stones: identical to today.

## A READING, no build: the reach of the forward weapons at rank 1 against what is drawn (the lead's order of 9:13 AM MT; Dec 6, 2026)

Written at 09:26 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. Read on the head trial/t52 797e71729274bd59c1f731250efa93e05b2f2d06 (tree 810cb2678973854ca7ef8126934790d49d2be636), tree clean, no file of the repo written by the script. This commit is the report alone over 7422de14.

### How it was read (MEASURED unless marked)

- Script 1, /tmp/reach/reach.test.ts (outside the repo; run by path with a config of its own: `npx vitest run --config /tmp/reach/vitest.config.ts /tmp/reach/reach.test.ts`, 1 passed): per weapon a bed of tests/sim/weapons/helper.ts (`weaponFixture(id, 1, 'base')`, the view the data starts at, 0.75), 12 s of step 7 alone; after every tick `SceneModel.tick` and `SceneModel.list`, each item of the kind `shape` laid by `layItem` into a sink that writes down every `add` and `picture`. The painters are the game's own (`weaponLines(frameInfo)` without WAITS_ON_A_LOOK, the pack public/assets/common/pack.json held by `hold`). No foe on the bed for the weapons that aim by the way forward; one still body 0.8 x aim_reach_nearest_L ahead for the Longbow and the Glaive.
- Script 2, /tmp/reach/an.py: on a grid of 0.025 L, the live hit shapes of a tick against the paint of that tick. A picture's paint is the frame's own alpha, decoded from public/assets/common/common-0.webp (PIL), times the call's alpha, laid over each other; "seen" is 0.25 or more (the script's own number; 0.10 and 0.50 run beside it).
- The same dump at view 1.00 (the one line of the bed changed in a copy of the script, no file of the repo): identical for all ten weapons, so every length below holds at both views; at 0.75 a length is 1/0.75 as large on the glass.
- NOT RUN / UNKNOWN: the knight's own body and sword arm (the rider's painter) were not laid, only the weapons' shapes; no still was made and nothing was judged by eye; tints, `add` and `cutFoot` were not weighed; the edge of a real window against a reach was not measured (the bed's view is 13.5 L square at 0.75); Effect brightness at its default.

### One line a weapon (lengths in L; 60 ticks a second)

| Weapon | Hit shape (rules) | Drawn | Seen share of the hit, a tick (0.10 / 0.25 / 0.50) | Reach, drawn minus hit |
|---|---|---|---|---|
| Greatsword (the starter: catalogue order[0], STATED) | a wedge of 110 degrees from his middle (rInner 0) to 2.00, whole at once for 9 ticks, its middle 45 degrees left, then 45 degrees right of the way forward, by turns | an arc band from 1.0 to 1.9, sweeping in over the first 2 ticks; 9 ticks | 0.43 / 0.30 / 0.14; over both cuts 0.61 / 0.47 / 0.34 | rim -0.10 to -0.03; NOTHING drawn within 1.0 of him (1.74 of 6.97 L2 of the two cuts); nothing drawn outside the wedge |
| Knight's Lance | a lane from -0.30 to 2.50 ahead, 0.60 across; told 6 ticks, live 8 ticks | nothing in the tell (the painter's PICK, weapons.ts notTell); the thrust 8 ticks and 1 tick of after-light | 0.39 / 0.29 / 0.15; whole 0.35 | tip -0.03; across: the middle 0.2 is 67% painted, the next 0.1 each side 29%, the outer 0.1 each side 6% |
| Cinder Hatchets | three capsules of radius 0.25 (0.50 across), a fan that is 1.79 aside at the range 6.25; 36 ticks | a picture 0.43 x 0.38 at the tick's START place, lifted 0.19 up the glass; a shadow 0.52 x 0.27 on that place; a flame trail; 42 ticks | 0.49 / 0.45 / 0.20; whole 0.79 | front -0.33 to -0.15 (one step of 0.167 behind and lifted); 2.7 L2 of trail drawn where nothing hits (hit 8.43 L2) |
| Frost Horn | a wedge of 60 degrees to 3.00; 15 ticks | the gust to 3.01, 15 ticks and 3 of after-light | 0.91 / 0.76 / 0.29; whole 0.88 | +0.03; 0.02 L2 outside. READS TRUE |
| Rune Stones | a circle of radius 0.25 (0.50 across) that flies to 5.23 either way (the box) | a picture 0.34 x 0.35 lifted 0.19; a shadow 0.52 x 0.27 on its place | 0.72 / 0.69 / 0.30 | front 0.00; the stone is drawn 0.34 across for a hit 0.50 across |

Beside them, not forward by aim: Saint's Ray has no painter and is drawn by the scene's stand-in, the rules' own box (drawn minus hit 0.00); the Longbow's arrow tip is 0.03 short of the hit's front (hit radius 0.12); the Flail's ball is 0.04 past its hit circle.

### The three worst, and my pick of a cure for each (none of the three files is mine)

1. GREATSWORD. A new player sees a thin arc at arm's length and is hit-true only at the rim: the inner 1.0 L that also hits shows nothing, and nothing says that a cut covers one side only. PICK: the painter lays the rules' own wedge (the item's size, angle and arc; the unit shape `sector` is in WorldShape) as a faint fill under the cut for the ticks the shape is live. No number of the rules moves. To undo: one call.
2. KNIGHT'S LANCE. The lane is in force for 14 ticks and a picture is up for 9, a third of the lane's width. PICK: the after-light (fx-lance/after, the whole lane's length) holds as long as the thrust was live, in place of one tick; nothing is drawn before the blow, so LR290 (1) stands. Second choice, the lead's own words of Dec 3, 2:35 PM ("as a tell or not at all"): the tell as a faint lane.
3. CINDER HATCHETS (a far third; the Stones are close behind). PICK: the painter reads the capsule's far end, as the arrow's line does (arrowOf), so the picture's front is the hit's front, and the shadow stays under it.

### What is not done

No build, no test, no change of a file of the game: a reading. The T53 hand-in (the test of the second pick, 7422de14, with main merged) waits on the landing notice.

## THE WAY OF A BOUNCE: the Rune Stones tell the way a stone leaves a bounce by (weaponFired.way; T52 CUT; Dec 6, 2026)

Written at 08:38 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. ONE sha: the head of origin agent/weapons, code 384ef209fbabd6ab3d940f3edf202bd9c505ea34 and this report on it. It holds by merge: main fe55e8f662cc799016622cd89effe24964f967b4 (T51 landed), the contract's T52 head 62420992ce1b7cccd53c4ffcb503878b03b1719c (the key `way` on weaponFired; tsc 0 with the marks painter's row 2b9ccc01), the helper's T52 head 6513e2bdee8ac036e613bfad4a3273502ee558e4 (the Rune Stones turn at a map wall's inner face, whole and untouched).

### What it does

- The lead's yes of 7:41 AM MT (by the contract builder's mail of 7:44 AM MT) to `way?: number` on the event weaponFired (src/sim/contract/events.ts): "the way the weapon's thing goes AFTER the beat, in radians as a sector's dir ..., from -PI to PI. Its MAKER writes it on a beat that turns a thing". THE FAULT A PLAYER MEETS: the ring the effects' painter lays where a stone bounced lies with no way (the scene builder's need of 5:14 AM MT).
- src/sim/weapons/frame.ts: `beatWay(f, name, pos, dx, dy)`: a weaponFired with `way: atan2(dy, dx)` (the core's atan2). The one place of the weapons that writes the key; `beat` is as it was.
- src/sim/weapons/rune_stones.ts (the helper's file, his YES of 7:47 AM MT to all three): (1) the turn to the next foe says the way to that foe (the beat now stands below the lines that set the stone's way; no event lies between, so the order of events is as it was); (2) the turn at an edge (the plan's, the window's, a wall's) says the way of both axes after the turn, one beat at a corner; (3) a return on a lone target says no way.
- Nothing of the flight, of a hit or of a number moves. Events are not hashed (the contract builder's word; STATED): no state hash moves. A stored ride's own list of events, where a file holds one, would gain the key on those beats.

### Red first, MEASURED

- tests/sim/weapons/rune_stones_way.test.ts (new, 48 tests; a named limit of 120,000 ms; the bed at the view 1 by name through weaponFixture; every loop bounded): on the code before the fill (b1797ea5) 6 of 48 red ("the event tells a way: expected false to be true", "a way was told: expected 0 to be greater than 0"); after it 48 of 48. Clauses, one test each at the first row and the evolved one: (1) a turn at an edge tells the NEW way: the way the stone came by with an axis turned about, and the way the stone holds after the step, by exact equality; (2) a turn to the next foe tells the way to that foe from the beat's place; (3) a return tells no way; (4) no beat but `bounce` tells a way, and a way is a number from -PI to PI; (5) no other weapon and no fusion tells a way (40 cases).
- GREEN BEFORE THE FILL, said plainly: (3) and (5) are guards of what is absent; they were green before it and stay green.

### MEASURED (each run ALONE on its machine)

| what | the sha | the data | by | began to ended (MT) | files (red) | tests | passed | failed | skipped |
|---|---|---|---|---|---|---|---|---|---|
| tests/sim/weapons and the contract's two tests of the way (tests/sim/contract/weapon-fired-way.test.ts, tests/sim/integration/weapon-fired-way.test.ts) | 384ef209, THE HANDED CODE | as it stands, 0.75 | me | 08:12:27 to 08:27:43 | 96 (0) | 3,010 | 3,009 | 0 | 1 |
| of that run, tests/sim/weapons alone | 384ef209 | 0.75 | me | the same run | 94 (0) | 2,996 | 2,995 | 0 | 1 |
| tests/sim/weapons, the 35 files of the quick list beside it (the shapes' and beats' readers in tests/scenes and tests/sim, five files of stored rides) and the contract's two | af863410, the code BEFORE the two merges (the contract's 2d41bd8e and the helper's ce53c9b6 under it; tsc red there in the one line of tests/world/marks/footprints.test.ts the contract builder named) | 0.75 | me | 07:48:15 to 08:11:18 | 131 (0) | 3,469 | 3,468 | 0 | 1 |

- The one skipped test is blight_curse.real.test.ts's OWED case, as in every round.
- The 35 files of the quick list were NOT run again on 384ef209: the two merges over af863410 change five files, none in src/sim or tests/sim (src/world/marks/dev/patch-cast.ts, src/world/marks/paint.ts, tests/world/marks/footprints.test.ts, tests/world/marks/patch.test.ts, work/reports/weapons_helper.md; `git diff --name-only`, MEASURED).
- THE OTHER VIEW, 1.00 (the ONE line laid over src/data/settings.json, committed nowhere, put back), by the weapons helper on his machine, alone (his mail of 8:37 AM MT), on 384ef209: tests/sim/weapons 94 files, 2,996 tests, 2,995 passed, 0 failed, 1 skipped; 08:21:39 to 08:37:26.
- `npx tsc --noEmit` on 384ef209: exit 0, 08:11:59 to 08:12:12, alone.
- `npm run build` on 384ef209: exit 0, 08:27:54 to 08:28:18, alone.
- Free disk: 2.2 GB of 25 on my machine (under 3 GB, said).

### PICKS

- A return on a lone target tells NO way (rune_stones.ts, at the return's beat; events.ts, "Absent: no way is told, and a reader makes none up"; game-plan/SOUND.md l.313 names the return and no way of it): the stone is in no flight and goes nowhere after it. To undo: say `beatWay` there with the way the stone last flew by.
- A stone that stands on the next foe's middle when it turns keeps its way, and that kept way is the one told (the helper's point (a)): no test lays that case.

### Faults of the plan or the data

- None found in this row.

### NOT RUN, NOT DONE

- NOT RUN on the handed sha: the whole `npm test`, the plan-values check, tests/app/page-check.mjs, the gate, `judged --check`, `npm run bots`, the 45 other files that name a stored ride (so whether a test outside the lists holds a stored list of events with these beats is UNKNOWN).
- NOT DONE: nothing of the scene reads the way yet (the scene builder's row).

## THE WORD `show`: a show of one step says it (WeaponShape.show; T51, a second sha over the hand-in; Dec 6, 2026)

Written at 04:34 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. ONE sha over the T51 hand-in f6b02d8d: origin agent/weapons-show, code 6b9c4d45618571f0f6f1450bb316af64973d8fa9 and this report on it. It holds by merge f6b02d8d (so main 06f459f6 and the contract's head c0122670).

### What it does

- The lead's rulings of 2:10 and 2:34 AM MT, the contract builder's key of 3:01 AM MT (src/sim/contract/types.ts, WeaponShape.show; README, "the weapons builder fills it for his shapes that are a show of one step"). THE FAULT A PLAYER MEETS: while the world stands (a Level Up hand, a pause, a chest) a burst, a thread or a beam's flash hung on the screen through the whole stand.
- src/sim/weapons/frame.ts: `flash(f, name, shape)`, a shape live on this tick alone (from and until the tick), `show: true`. `show(...)` stays for everything that stands and says nothing. No rule reads the word; no hit, no event and no number moves.
- THE SHOWS (15, each one call moved from `show` to `flash`): knight_lance `burst`; cinder_hatchets `burst`; blight_curse `thread`; storm_falcons `bolt` and cathedral_of_dawn `beam` (the helper's paths, his YES of 3:31 AM MT); the mount's lines in mutation.ts: steel `pulse`, `pushed`; storm `sparks`, `arc`, `jump`; frost `breath`; holy `wing`, `glory`; blight `puff`, `spread`.
- WHAT STANDS and says nothing: every tell and armed shape; every shot in flight (arrows, hatchets, stones, the glaive, the dives); the smoke of the Censer and of the Cathedral; the Flail's balls; the snares; the pools; the Fire line's trail pieces; and every strike's window of more steps than one (the Greatsword's cut, the lanes, the Horn's cone, the waves, the rings, the bolts of the Bell and of the Stormward Snares, the Ray's turning beams, a Fireball's blast).

### Red first, MEASURED

- tests/sim/weapons/shape_show.test.ts (new, 52 tests; a named limit of 120,000 ms): on the code before the fill 13 of 52 red (every named show, "a show of one step says `show`: expected false to be true"); after it 52 of 52. It rides every weapon at its first rank and evolved, every fusion, every line at every stage, and asks: (1) a shape listed on one step, one tick for from and until, no flight, says the word; (2) a shape that says it is such a shape; (3) the contract's guard shapeShowStrays never names a stray; (4) the shows seen are the 15 named and no other; and the things that stand were seen as well.

### MEASURED on the code 6b9c4d45 (each run ALONE on its machine)

| what | the data | by | began to ended (MT) | files (red) | tests | passed | failed | skipped |
|---|---|---|---|---|---|---|---|---|
| tests/sim/weapons | as it stands, 0.75 | me | 04:04:01 to 04:26:16 (one run with the row below) | 92 (0) | 2,778 | 2,777 | 0 | 1 |
| tests/sim/weapons and 35 files outside it (the shapes' readers in tests/scenes and tests/sim, and five files of stored rides) | 0.75 | me | 04:04:01 to 04:26:16 | 127 (2) | 3,234 | 3,222 | 11 | 1 |
| tests/sim/weapons | the ONE line 1.00 laid over settings.json, committed nowhere, put back | the weapons helper, his machine (his mail of 4:19 AM) | 04:04:46 to 04:19:37 | 92 (0) | 2,778 | 2,777 | 0 | 1 |

- `npx tsc --noEmit`: exit 0.
- `npm run build`: exit 0, 04:34:12 to 04:34:38, alone.
- THE OTHER READERS OF A STORED RIDE, 45 test files outside the lists above (every test file that names replays/, judged/ or a stored ride: `rg -l`), as the data stands, by me, alone, 04:26:42 to 04:34:08: 45 files (1 red), 804 tests, 802 passed, 1 failed, 1 todo. The red: tests/sim/director/walls-ride.test.ts 1 of 5 ("WALLS: the stored ride replays/la1-1-death.json of LA1.1 plays equal at every checkpoint", checkpoint index 25).
- So, outside my folder, of 80 test files run: 12 red tests in 3 files, every one a stored or judged ride played against its recorded checkpoints.
- Free disk: 2.8 GB of 25 on my machine (under 3 GB, said); 5.8 GB on the helper's.

### THE COST, as the contract builder said it (the lead: the word stays in the hash)

state.shapes is hashed whole, so the end hash and every checkpoint after the first one-step show of a ride move. THE 12 REDS ARE THIS REV'S, by their words (a stored ride's checkpoints and guard): tests/capture/players-ride.test.ts 10 of 22 ("passes the guard, played whole": replays/la1-1-all-seed-0, la1-1-death-revive, la1-1-death, la1-1-none-seed-0; judged/la1-1-none-seed-20261202-ipad, -phone-sideways, -phone-upright, -wide, 20261203-phone-upright, -wide) tests/sim/integration/stored-rides.test.ts 1 of 2 ("the shortest stored ride ... meets every checkpoint", replays/la1-1-death.json) and tests/sim/director/walls-ride.test.ts 1 of 5 (the same ride, checkpoint index 25). STATED, not measured against the hand-in's src in this hour: that they are green without the fill (the landing mail: 0 red on the landed head). They go green when the stored and judged rides are recorded anew on the cut.

### PICKS

- A show is a shape of ONE step alone (the README's own words). A strike's window of more steps than one stays a thing that stands: it still hits after a stand ends, so the scene must not run it out. Easiest to undo: say the word on more shapes.
- `flash` takes no ticks: it cannot be said with a later until.

### NOT DONE, NOT RUN

- The whole npm test: NOT RUN (the lead's ruling of 3:31 AM MT). What it could find and this did not: a test outside my lists that holds a hash or a line of a ride.
- The stored and judged rides are not recorded anew by me (their owners', on the cut).
- `npm run bots`, the play proof: not ordered, not run.

## THE WAY FORWARD HAS ONE DOOR, THE CONTRACT'S: facingDir is gone, the weapons read wayForward (the second row, T51; Dec 6, 2026)

Written at 04:02 MT (24-hour clock, read at the writing; first written 03:21 before the landing). src/data/MANIFEST.json: NOT MOVED BY ME (the merges of main and of the contract's head bring what they bring). THE T51 HAND-IN: origin agent/weapons-t51, code 104ef4a9e0d371b7ad43e33daa395ad338548e46 and this report on it. It holds by merge, never rebased or forced: the landed main 06f459f606e86668a4520d2e1f8d8023a53359e4, the contract's T51 head c01226708c6fbcbedde59e87f0283aa4197ed1d3, and the row as it stood before the landing (af223624, code 74b9a8a9). No line of src or of a test moved between 74b9a8a9 and 104ef4a9 but by the two merges.

### MEASURED ON THE HAND-IN'S CODE 104ef4a9 (each run ALONE on its machine)

| what | the data | by | began to ended (MT) | files (red) | tests | passed | failed | skipped |
|---|---|---|---|---|---|---|---|---|
| tests/sim/weapons and the quick list (the 11 test files outside it that name the way forward) | as it stands, 0.75 | me | 03:42:39 to 03:57:36 | 102 (0) | 2,811 | 2,810 | 0 | 1 |
| of that, tests/sim/weapons | 0.75 | me | the same run | 91 (0) | 2,726 | 2,725 | 0 | 1 |
| tests/sim/weapons | the ONE line 1.00 laid over settings.json, committed nowhere, put back | the weapons helper, his machine (his mail) | 03:49:56 to 04:02:14 | 91 (0) | 2,726 | 2,725 | 0 | 1 |

- `npx tsc --noEmit`: exit 0. `npm run build`: exit 0, 03:57:49 to 03:58:12, alone.
- THE WHOLE npm test: NOT RUN on 104ef4a9 (the lead's ruling of 3:31 AM MT: no owner runs it before the hand-in; the readers run it on the cut's head). The whole run of before the landing is below.
- The quick list by name: tests/app/face, tests/bots/aim, tests/scenes/level/aim-way and weapon-shapes, tests/sim/contract/rider-dir and way-forward, tests/sim/loop/face-dir and face, tests/sim/rider/dir and face-told, tests/world/rider/aim.
- Free disk: 2.8 GB of 25 on my machine (under 3 GB, said; no new tree; my old JSONs of /tmp and dist cleared); 5.8 GB of 25 on the helper's.

### What it does

- The contract builder's want of 12:24 AM MT ("facingDir goes and every forward weapon reads wayForward(state); nothing of yours then reads rider.faceTold or rider.dir") and the lead's yes of 1:07 AM and 1:48 AM MT.
- src/sim/weapons/frame.ts: `facingDir` is deleted; the frame imports the contract's `wayForward` (src/sim/contract/state.ts) and hands it on under its own name; `facingAngle` reads it. No copy of the rule stands in the folder.
- The readers, one word each: knight_lance.ts, longbow.ts, mutation.ts (the Storm line's gallop, the Wings of Light's flanks), unbroken_charge.ts, and the helper's rime_glaive.ts (his YES of 1:46 AM MT). Through `facingAngle`: the Greatsword, the Frost Horn, the Wild Hunt's clause, the crests.
- What moves in the game: SYS l.93 as a told DIRECTION of any angle (the contract's `rider.faceToldDir`, T51) now turns the forward weapons; until this rev a told side alone did. With no direction told, nothing moves: the same side level, else the direction last ridden.
- Tests: tests/sim/weapons/helper.ts `forward(fx)` and the helper's made_7e_grid.test.ts (his YES) read wayForward; no expected value moved.

### Red first, MEASURED

- tests/sim/weapons/facing_turned.test.ts, "a told DIRECTION stands over the told side and the direction ridden": 1 of 1 red before the weapons read wayForward (the field stayed level by the told side); green after.
- tests/sim/weapons/facing_door.test.ts (new, 3 tests; it reads the folder's code, a named limit of 60,000 ms): on the T50 child's src (0c536d6e) 2 of 3 red, 15 lines of code named (frame.ts l.398 to l.406 and the five readers); on this rev 3 of 3. `rg -n "facingDir|faceTold|\.dir\b" src/sim/weapons`: two lines, both comments of frame.ts.

### MEASURED BEFORE THE LANDING

All on 74b9a8a9, as the data stands (field_zoom_start 0.75), each run ALONE on my machine (beside the whole run: three mails written, and two reads of src/sim/weapons/rune_stones.ts and the plan by rg for the lead's ask of 2:48 AM, under a second each; I name them and do not call the run thrown away, the lead may).

| what | began to ended (MT) | files (red) | tests | passed | failed | skipped | todo |
|---|---|---|---|---|---|---|---|
| tests/sim/weapons and the 11 test files outside it that name the way forward (/tmp/way.list less the stored rides) | 01:45:49 to 02:00:37 | 102 (0) | 2,811 | 2,810 | 0 | 1 | 0 |
| of that, tests/sim/weapons | the same run | 91 (0) | 2,726 | 2,725 | 0 | 1 | 0 |
| THE WHOLE `npm test` (plan-values, tsc, vitest) | 02:01:11 to 03:16:55 | 1,585 (7) | 26,597 | 26,436 | 32 | 113 | 15 |
| the 7 red files again, src/sim/weapons laid back to the T50 child's (0c536d6e), put back after, committed nowhere | 03:17:14 to 03:20:25 | 7 (7) | 78 | 46 | 32 | 0 | 0 |

- THE 32 REDS ARE NOT THIS REV'S, MEASURED: the same 32 by file and by name stand with the weapons' src of the T50 child under them (the two lists compared by a script: equal). None is in tests/sim/weapons. By file: tests/capture/players-ride.test.ts 19 of 22; tests/ui/ride-list.test.ts 4 of 20; tests/ui/words-made.test.ts 4 of 4; tests/scenes/level/marks-under-rider.test.ts 2 of 7; tests/bots/table-data.test.ts 1 of 2; tests/world/bodies/outline-judge.test.ts 1 of 21; tests/ui/binders/results-line-row.test.ts 1 of 2. STATED (read from their words, not run down): the stored and judged rides, the bots' table and the judge's bake are of the data set before DV70 ("is of another data set than src/data", ReplayDataSetError, "baked after the judge's run"): the trial's recording, their owners'.
- `npx tsc --noEmit`: exit 0 (alone, and again inside the whole run).
- The folder at 1.00 and the build were not run on 74b9a8a9; they are run on the hand-in's code (above).
- Free disk: 2.8 GB of 25 (under the floor of 3 GB; no new tree was started; dist and the old JSONs of /tmp were cleared before).
- A stamp of mine at fault, owned: my line to the lead on the Rune Stones' box said 2:59 AM; it was written near 2:50 (the clock read 02:51:01 just after). It was reckoned, not read.

### PICKS

- frame.ts hands the contract's function on by a re-export (`export { wayForward }`), so a weapon keeps one import line, the frame's. Easiest to undo: each weapon imports from the contract.
- facing_door.test.ts forbids the words `.dir`, `.faceTold`, `.faceToldDir`, `.facing` in any line of CODE of the folder, whatever stands before the dot: a later field of a weapon's own named `dir` would go red and take another name.

### NOT DONE, NOT RUN

- The whole npm test on the hand-in's code: NOT RUN (above).
- The 32 reds of the whole run before the landing: not mine, not cured here; the landed main records the rides anew (STATED from the landing mail: 0 red on its head).
- THE WORD `show` on WeaponShape (the contract builder's mail of 3:01 AM, the lead's of 2:10 AM): the row after this one, NOT in this sha; built on origin agent/weapons-show, handed in on its own.
- THE RUNE STONES' BOX on the upright phone (the lead's ask of 2:48 AM; RULED at 2:51 AM: the smaller of the plan's box and the view on each axis, in the helper's file): answered STATED; nothing built by me.
- `npm run bots`, the play proof: not ordered, not run.

## THE TESTS LAY BODIES BY THE WAY FORWARD; the Wild Hunt's clause held (the child of the T50 rev; Dec 6, 2026)

Written at 01:41 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME (the merge of the trial head brings the data builder's DV70: field_zoom_start now stands at 0.75). NO LINE OF src IN THIS REV: tests/sim/weapons alone, and this report. The order: the lead's mails of 12:21 AM and 1:07 AM MT ("begin now the first item of your own NOT DONE list"; "your ONE sha over the trial head b3531f06").

THE SHA: the head of agent/weapons, named in my mail. The code measured is `789df1299a6648d05c92325ca0fd41d4e02f75d6`; the sha handed in is its child and adds this report alone. It holds by merges (never rebased, never forced; the trailer on each): the T50 rev `5bdf3e33`, the trial head `b3531f0640d31f2642c75d8a277eb87457a5992a` (origin trial/t50), the helper's `54840cac` (the Wild Hunt's test, fast forward) and `e60699af` (his seven files).

### What it does (two items of the T50 rev's NOT DONE)

1. THE WILD HUNT'S CLAUSE (the_wild_hunt.ts l.75: a target standing on the knight himself takes the way forward) is held off the width: tests/sim/weapons/the_wild_hunt_facing.test.ts, the helper's, 8 tests. Red first, MEASURED by him on main 054cb0ea's src/sim/weapons: 5 of 8 red (every direction but the start's and to the right).
2. NO TEST OF THE FOLDER LAYS A BODY BY THE SIDE HIS PICTURE SHOWS. The guard is the bed itself (tests/sim/weapons/helper.ts, weaponFixture): it shows the picture's side AGAINST the way forward (rider.facing turned about from a run's start, no number typed), so a test that lays a body "ahead" by rider.facing lays it behind him and goes red. 25 files moved onto `forward(fx)` of helper.ts (18 mine, 7 the helper's); the three ride helpers (helper.ts rideStraight, mutation.test.ts rideAlone, guard.test.ts rideOn) ride along the way forward, x and y. No expected value moved. Three reads of the helper's were rewritten by him to say the same of any direction (cathedral_of_dawn.test.ts l.128 to l.129; rune_stones.test.ts "a stone has turned", twice).
   What still names rider.facing in the folder (MEASURED: `rg -n "\.facing\b" tests/sim/weapons/*.ts`): the guard's own line; facing_turned.test.ts l.192 (it turns the picture on purpose: the picture turns no weapon); two records that lay no body (aim_proof.test.ts l.81, made_7e_grid.test.ts l.271); charge_armed.test.ts l.107 (a field of the test's own record, filled from forward(fx).x); comments.

### Red first (MEASURED)

- The guard laid on `076dab9e` (the T50 code), the folder, as the data stood then (1.00), 00:24:18 to 00:39:28 MT, alone: 89 files, 2,714 tests, 126 red in 15 files, 2,587 passed, 1 skipped. Mine 78 (contract3 22, stormward_snares 15, iron_snares 14, prose_views 5, knight_lance 4, mutation 4, revision 4, cinder_hatchets 3, charge_armed 2, five_crit 2, stops_shots 2, shape_hits 1); the helper's 48 (rune_stones 45, rime_glaive_facing 2, cathedral_of_dawn 1).
- After my 18 files moved, before his: the guard laid on the merge of the trial head (`00117395`), the folder, as the data stands (0.75), 01:08:54 to 01:24:29 MT, alone: 90 files, 2,722 tests, 48 red, 2,673 passed, 1 skipped; the 48 are his three files' and no other.
- By the helper on his seven files (856 tests): 48 red with the guard before his move; 856 of 856 after, with the guard and without it, at 1.00 and at 0.75.

### The counts (MEASURED on the code `789df129`; `npx vitest run tests/sim/weapons --reporter=json`; each run ALONE on its machine)

| the data | by | began to ended (MT) | files (red) | tests | passed | failed | skipped |
|---|---|---|---|---|---|---|---|
| as it stands (field_zoom_start 0.75, the trial's data) | me | 01:25:18 to 01:40:39 | 90 (0) | 2,722 | 2,721 | 0 | 1 |
| the ONE line 1.00 laid over settings.json, committed nowhere, put back | the weapons helper, his machine (his mail of 1:41 AM) | 01:25:51 to 01:40:48 | 90 (0) | 2,722 | 2,721 | 0 | 1 |

The one skipped is tests/sim/weapons/blight_curse.real.test.ts, as before this rev. Alone: nothing beside my run but the wait (this report's frame was written in /tmp in its first half minute); the helper says the same of his.

- `npx tsc --noEmit`: exit 0 on 789df129.
- `npm run build`: exit 0, 01:40:52 to 01:41:37 MT, alone.
- Free disk after: 2.7 GB of 25 on my machine (UNDER the floor of 3 GB: the trial head's merge and the build's dist; I clear dist and /tmp before the next tree); 5.8 GB on the helper's.
- A stamp of mine to correct: my 1:25 AM mail to the helper said my run "began 1:25:10 AM"; the clock's file says 01:25:18.

### PICKS

1. THE GUARD IS THE BED, not a reading of the tests' text: the picture's side turned about on every weaponFixture. To undo: one line of helper.ts (l.84). What it does not reach: a test on a bed of its own that never calls weaponFixture (the real-loop beds: aim_proof, the made_7 files, steel_pulse_loop and steel_pulse_landed); there the rider's step writes both words.
2. `forward(fx).x` in the place of `rider.facing` where a test lays a body along the field's width with a height of nought: the offset is the number it was at a run's start (the way forward is (1, 0)); such a test says nothing of a turned direction, which facing_turned and the facing files hold.

### NOT DONE

- THE SECOND ROW, local, not in this sha (the lead's yes of 1:07 AM: its own sha for T51): facingDir gone, every forward weapon reads the contract's wayForward(state) over the contract's T51 branch; red first 1 of 1 (a told direction of any angle turns the weapons); it touches src and needs a whole run alone.
- The whole npm test and the narrow list: NOT RUN on this sha (no src of mine moved since the T50 rev; the trial runs the whole). What a whole run could find and this did not look at: every test outside tests/sim/weapons on the trial head's merge.
- `npm run bots`, the play proof: not ordered, not run.

## WHERE EACH WEAPON STRIKES AGAINST THE WAY HE RIDES: the ten of a first run and the Unbroken Charge (for Brandon; Dec 6, 2026)

Written at 00:22 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. No line of src or tests in this rev. The order: the lead's mail of 12:21 AM MT. The ten: work/SAMPLE-MAP.md l.57 (`greatsword, knight_lance, spiked_flail, longbow, fireball, frost_horn, iron_bulwark, thunder_bell, censer, blight_curse`).

READ from the plan (STATED) and MEASURED on my tree `5bdf3e339b325cdd3fe8aa28f9b184d9a28afcde`, as the data stands, 00:22:03 to 00:22:12 MT, alone: `npx vitest run` of greatsword, knight_lance, spiked_flail, longbow, fireball, frost_horn, iron_bulwark, thunder_bell, censer, blight_curse, fusions, facing_turned and aim_proof (.test.ts of tests/sim/weapons): 13 files, 510 tests, 510 passed, 0 failed. Each test named below is one of the 510 and green. "The way he rides" is the last direction ridden, kept while he stands, to the right at a run's start (SYS l.92).

| the weapon | where it strikes | in plain words | the plan | the test that holds it |
|---|---|---|---|---|
| Greatsword | FORWARD | two cuts across his front, the left side first, then the right; evolved, every third cut is a full circle round him | SYS l.144; WPN l.124 | facing_turned (greatsword, rank 1 and evolved, five directions); greatsword.test.ts l.91 |
| Knight's Lance | FORWARD | a straight lane ahead; after riding straight it couches and pierces the whole lane | SYS l.145; WPN l.125 | facing_turned (knight_lance); aim_proof (ridden on the real loop); knight_lance.test.ts l.52, l.61 |
| Spiked Flail | AROUND HIM | a ball that circles him without stopping and hits whatever stands on its circle, on any side; the way he rides sets only where the ball starts | SYS l.146; WPN l.126 | spiked_flail.test.ts l.38; facing_turned (spiked_flail) |
| Longbow | AT THE NEAREST FOE | the arrow flies at the nearest foe wherever it stands, ahead of him or not | SYS l.147; WPN l.127 | longbow.test.ts l.52 |
| Fireball | AT THE DENSEST GROUP | the ball lands where the foes stand thickest in reach, not on the nearest and not ahead; the blast stays where it lands | SYS l.148; WPN l.128 | fireball.test.ts l.55 |
| Frost Horn | FORWARD | a cone of wind that opens ahead, half its angle to each side | SYS l.151; WPN l.131 | frost_horn.test.ts l.86, l.98; facing_turned (frost_horn) |
| Iron Bulwark | AROUND HIM | a wave that grows outward from him to every side and pushes foes away from him | SYS l.153; WPN l.133 | iron_bulwark.test.ts l.85, l.101 |
| Thunder Bell | AT THE NEAREST FOES | one bolt on each of the nearest foes, working outward from him | SYS l.155; WPN l.135 | thunder_bell.test.ts l.94 |
| Censer | AROUND HIM | a ring of smoke close round him that goes with him and hits what stands inside | SYS l.158; WPN l.138 | censer.test.ts l.94, l.121 |
| Blight Curse | AT THE NEAREST FOE | strikes the nearest foe, then jumps from foe to the next nearest | SYS l.160; WPN l.140 | blight_curse.test.ts l.115, l.160 |
| Unbroken Charge | FORWARD and AROUND HIM | the Lance's jab and couched lane ahead; every attack that hits sends one wave out round him | SYS l.223; WPN l.1099 to l.1101 | facing_turned (unbroken_charge); fusions.test.ts l.63 |

- BEHIND HIM and WHERE IT WAS LAID: none of these eleven. Of the weapons found later, the Iron Snares are laid behind him and stay where they were laid (SYS l.154).
- ONE THING A PLAYER MAY READ AS HIS WEAPON AND IS NOT: carrying any Fire weapon (the Fireball is the one of the ten) opens the Fire line's first stage, a burning trail laid behind him where he has ridden (SYS l.317; BALANCE-build.md l.149). It is the mutation line's, by its own rule.
- So of the ten, three strike the way he rides (Greatsword, Lance, Frost Horn), three strike all round him (Flail, Bulwark, Censer) and four pick their own target (Longbow, Thunder Bell and Blight Curse the nearest; Fireball the thickest group).

## THE WAY FORWARD: the forward weapons take the last direction ridden (the aim proof handed in for T50; Dec 5 to 6, 2026)

Written at 23:36 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. The orders: the lead's mails of 10:01 PM, 10:05 PM and 10:44 PM MT (addendum 036). Brandon's words of 9:31 PM MT: "I have no way to know where my attack is coming from". The plan's own line: GAME-PLAN-systems.md l.92, "Facing is the last direction ridden; he keeps it while standing still. Forward weapons use it. Each run starts facing right".

THE SHA: the head of agent/weapons, named in my mail to the lead. The code measured is `e31796fcf61f7ee3d382051f9bf4668bd7667dd6`; the sha handed in is its child and adds this report alone (no line of src or tests). It holds, each by a merge (never rebased, never forced; the trailer on every merge commit of mine): main `054cb0eab64119687111e5304adfd9751b198574`, the aim proof `c6b6d5ce321809124206c828ad8329ebd89d6322`, the helper's `f98e4aebf7254c8f199fb2cdee40134f49d922a5` (fast forward), the contract's `f9681fcd742a84ca6edf30c5265322b5468d5497` (Rider.dir) and the rider's `f8ab88035a60cc5f78e7ba4847dc473c26dbd195` (his step writes it).

### The rule (STATED from the code; each clause held by the tests of the table below)

- ONE DOOR, `facingDir(state)` of src/sim/weapons/frame.ts (l.398): the told side, level, while `rider.faceTold` stands (SYS l.93, R101); else `rider.dir`, the contract's word: the last direction ridden, of length 1, kept at a standstill, (1, 0) at a run's start. `facingAngle` is its angle.
- No weapon reads the side his PICTURE shows (`rider.facing`; BALANCE-feel.md l.263: the picture's flip alone). MEASURED: `rg -n "\.facing\b|dirX|dirY" src/sim/weapons/` gives one line, a comment (frame.ts l.394).
- No weapon reads the rider module's own pair (rider.own.dirX, dirY): the proof's door is closed.
- THE LEAD'S QUESTION, is the fall back to the side still needed where makeState lays (1, 0): NO, and it is taken out. A state no rider rides says (1, 0), a run's start, and at a run's start the side is the right as well. What it cost: five of my tests laid the picture's side by hand to turn a weapon (frost_horn 1, ground 4) and one of the helper's (saints_ray 1); each now lays the direction by `ridden(fx, x, y)` of helper.ts, the one place of the tests that lays `rider.dir`. No expect of them moved.
- SYS l.93 (the option: mouse or right stick sets the facing): BUILT AS A TOLD SIDE ALONE (rider.faceTold 1 | -1), untouched; a told direction of any angle is NOT built. Named, not built here.
- A PLACE FOUND AT THE TABLE AND MENDED, red first: the Wings of Light (mutation.ts `holy`, stage 2; BALANCE-build.md l.159, "each lateral box's reach and front-to-back width") lay along the field's height whatever he rode: the one place of the weapons that knew two sides without reading one. Its two boxes now lie across the way forward and sweep outward from his way.
- Two places that take the facing only for a foe standing on the knight himself: the Longbow (longbow.ts l.40, mine, mended red first) and the Rime Glaive (rime_glaive.ts l.45, the helper's, mended red first by him).

### The table: every line of the plan that says Facing, on the facing, ahead, in front or behind the knight, beside the code that reads the way forward and the test that holds it

`turned` is tests/sim/weapons/facing_turned.test.ts: the knight stands on a field of 96 still bodies and has last ridden to the right; beside it the same knight on the same field, both turned by one angle (to the left, along the height both ways, aslant both ways). Every shape the weapon lists on every tick for two of the data's longest cooldowns is the first field's, turned, and every body takes the same hits on the same ticks. `loop` is tests/sim/weapons/aim_proof.test.ts (the real loop, a steering input ridden). `lines` is tests/sim/weapons/facing_lines.test.ts and `glaive` tests/sim/weapons/rime_glaive_facing.test.ts (the helper's), `wings` tests/sim/weapons/facing_wings.test.ts.

| the plan | what it says | the code | held by |
|---|---|---|---|
| SYS l.92, l.731 (D3) | the last direction ridden, kept standing, right at a start | frame.ts l.398 facingDir; src/sim/rider/index.ts l.1738, l.1808 (the rider's write) | turned (the start's field is the field ridden to the right; every row); loop (kept at a standstill; the picture keeps two sides); tests/sim/rider/dir.test.ts and tests/sim/contract/rider-dir.test.ts (their owners') |
| SYS l.93, l.732 (D4) | the option sets the facing | frame.ts l.400 (faceTold) | turned ("a told side stands over the direction ridden, level") |
| WPN l.120 | angles from the facing, positive to the knight's left | frame.ts LEFT (l.33), facingAngle l.405 | ground.test.ts (the left and right hand, facing either way); turned (the left of a turned facing is the left of the turned field) |
| SYS l.144; WPN l.124, l.172 | Greatsword: cuts left then right across the front | greatsword.ts l.44 | turned, rank 1 and evolved; loop |
| SYS l.145; WPN l.125, l.221 | Lance: a straight lane on the facing | knight_lance.ts l.82 | turned (the Jab: the knight stands); loop (ridden: the first shape turned; a body on the told lane is struck); knight_lance.test.ts (the Sunderlance's end at the view) |
| WPN l.126 | Flail: the ball starts on the facing | spiked_flail.ts l.24 (and the beat `pass`, l.40) | turned; ground.test.ts |
| SYS l.149; WPN l.129, l.379, l.405 | Hatchets: the fan centred on the facing | cinder_hatchets.ts l.55 | turned; loop |
| SYS l.151; WPN l.131, l.471, l.494 | Horn: the cone opens on the facing | frost_horn.ts l.23 | turned; frost_horn.test.ts ("turns with the knight") |
| SYS l.154; WPN l.134, l.607, l.637 | Snares: a line straight behind the knight; evolved at 45, 135, 225, 315 deg from the facing | iron_snares.ts l.33 | turned, rank 1 and evolved |
| SYS l.224; WPN l.1018, l.1106, l.1108, l.1595 | Stormward Snares: in a line behind the knight | stormward_snares.ts l.139 through iron_snares.ts dropOnCooldown | turned |
| SYS l.156; WPN l.136, l.703, l.734 | Rune Stones leave on the facing | rune_stones.ts l.76 | turned, rank 1 and evolved |
| storm_falcons.ts l.87 (the code's own clause; WPN l.137 names no facing) | Falcons: each falcon's place on the circle is counted from the facing | storm_falcons.ts l.87 | turned; the Wild Hunt: turned |
| SYS l.159; WPN l.139, l.847 | Ray: the beam appears on the facing | saints_ray.ts l.60 | turned; saints_ray.test.ts l.117 |
| WPN l.345, l.1286 | Hellfire: a plus turned to the facing | fireball.ts l.32 | turned (the plus round the spot, one body, no field turned; aslant too, and that the plus is seen to turn) |
| SYS l.223; WPN l.1099, l.1101 | Unbroken Charge: jab and couched thrust on the facing | unbroken_charge.ts l.32 | turned; loop |
| SYS l.227; WPN l.1070, l.1129, l.1130, l.1626 | Cathedral: one beam on the facing, the star turned with the facing | cathedral_of_dawn.ts l.53 | turned |
| WPN l.1134 to l.1139 | Comet Flail: keeps the Flail's ball | spiked_flail.ts l.24 (swing) | turned, the quarter turns (its hurled fireball aims by the field's grid: PICK 2) |
| BLD l.159 | Wings of Light: each lateral box, front-to-back width | mutation.ts l.547 to l.560 | wings (7 tests) |
| the Frost line's breath (mutation.ts `frost`) | the cone on the facing | mutation.ts l.484 | lines (12) |
| the Storm line's gallop (mutation.ts `storm`) | forward travel | mutation.ts l.435 | lines (5) |
| longbow.ts l.39, rime_glaive.ts l.44, the_wild_hunt.ts l.75 (the code's own clause, no line of the plan: a foe on the knight himself) | the shot leaves on the facing | longbow.ts l.40; rime_glaive.ts l.45; the_wild_hunt.ts l.75 | turned (Longbow, 5); glaive (15); the Wild Hunt's: NOT HELD off the width (see NOT DONE) |
| WPN l.74 | Facing weapons fire on every cooldown with no foe near | no direction in it | not of this rule |
| WPN l.174 | "no longer has to keep foes in front" | prose of play, no rule | not of this rule |

### Red first (MEASURED this evening, each at the rev it names; each `npx vitest run <the file>`)

- facing_turned.test.ts on main's weapons (git checkout origin/main -- src/sim/weapons, run, put back; main 054cb0ea; the direction laid in the rider's pair as the proof read it then): 115 tests, 114 red, 1 green (the start is the right). Of the 114, the 23 rows "ridden to the left" are red there only because the bed lays the direction and not the picture's side; under main's real rider a ride to the left turns the side with it.
- The Longbow's five rows: 5 of 5 red before longbow.ts l.40 was changed.
- The door moved onto rider.dir: with `ridden` laying the contract's word and the rule not yet reading it, facing_turned + rime_glaive_facing + facing_lines: 152 tests, 145 red, 7 green; after the door 152 green.
- The three door tests (the picture's side turns no weapon; the rider's pair turns none; a told side stands over the direction): 3 of 3 red on the door before (git stash of frame.ts, run, put back).
- facing_wings.test.ts before the mend of mutation.ts: 7 tests, 4 red (along the height both ways, aslant both ways), 3 green (the start, to the right, to the left: the same two boxes).
- By the helper (MEASURED by him, his mail of 10:36 PM MT): rime_glaive_facing 10 of 15 red before his mend; facing_lines 16 of 17 red on main's weapons.

### The counts (MEASURED)

Each whole run ALONE on its machine: nothing beside it but the wait (mine: I wrote this report's frame before it began and waited; the helper says the same of his). The list is PICK 6: `npx vitest run tests/sim/weapons <the 326 files outside it> --reporter=json`, on the code `e31796fc`.

| the data | by | began to ended (MT) | files (red) | tests | passed | failed | pending | todo |
|---|---|---|---|---|---|---|---|---|
| as it stands (field_zoom_start 1.00) | me | 22:55:55 to 23:31:33 | 415 (8) | 9,454 | 9,398 | 22 | 31 | 3 |
| the ONE line 0.75 laid over settings.json, committed nowhere, put back | the weapons helper, his machine (his mail of 11:30 PM) | 22:56:34 to 23:29:18 | 415 (16) | 9,454 | 9,380 | 40 | 31 | 3 |

tests/sim/weapons alone, in both runs: 89 files, 0 red; 2,714 tests, 2,713 passed, 0 failed, 1 skipped (the one that was skipped before this rev). No red of either run is a time limit.

- `npx tsc --noEmit`: exit 0 on e31796fc.
- `npm run build`: exit 0, 23:32:06 to 23:32:28 MT, alone.
- The five files of this rule alone, `npx vitest run` on e31796fc: facing_turned 128 of 128, aim_proof 14 of 14, facing_lines 17 of 17, rime_glaive_facing 15 of 15, facing_wings 7 of 7.
- The whole `npm test`: NOT RUN (the order: it is the trial's). What a whole run could find and this did not look at: every test file outside the 415.
- Free disk after the runs: 3.7 GB of 25 (mine), 6.7 GB (the helper's).

THE 22 REDS AS THE DATA STANDS, by file, line and words (all outside my folder):

| file | red | line | words | what it is |
|---|---|---|---|---|
| tests/capture/players-ride.test.ts | 11 | l.58, l.185 | expected [ Array(1) ] to deeply equal [] | stored and judged rides played on new rules |
| tests/ui/ride-list.test.ts | 2 | l.180 | expected 6589 to be 12957; 9635 to be 41825 | stored rides |
| tests/ui/words-made.test.ts | 2 | l.107 | the same two | stored rides |
| tests/scenes/level/marks-under-rider.test.ts | 2 | l.141 | expected 0 to be greater than 0 | stored rides |
| tests/sim/director/walls-ride.test.ts | 1 | l.284 | expected { index: 1, ... } to be null | a stored ride |
| tests/sim/integration/stored-rides.test.ts | 1 | l.103 | checkpoints: expected 18 to deeply equal 39 | a stored ride |
| tests/ui/binders/results-line-row.test.ts | 1 | l.217 (l.68) | at the Clear: expected null not to be null | a stored ride; its owner: stays red for the trial |
| tests/sim/boss/elites-t0.test.ts | 2 | l.178, l.208 | expected -1 to be 180; 'warning' to be 'fight' | a witness, CURED by its owner (below) |

The first 19 are the stored rides of the order's clause 4: not mine to cure, recorded anew once on the trial of T50 (the rule and rider.dir move every hash). STATED, not MEASURED: that nothing else hides behind a stored ride's red until it is recorded anew.

THE 40 REDS AT 0.75 (the helper's run; his list by file, line and words is his mail of 11:30 PM): the 20 of the stored rides and results-line-row above (elites-t0 is green at 0.75), and 20 that are red at 0.75 alone: sim/enemies/glamour 7, sim/enemies/elites/module 5, sim/enemies/elites/trims-marks 1, scenes/level/model 2, coming 1, seam 1, no-wait 1, capture/judged-ride 1, world/floors/courtyard 1.

WHOSE ARE THOSE 20: MEASURED by me, 23:32:36 to 23:34:40 MT, alone: main `054cb0ea` itself (detached; no line of mine), the one line 0.75 laid over, those nine files and elites-t0: 220 tests, 201 passed, 19 red. The 19 are the same tests with the same words (glamour 7, module 5, trims-marks 1, model 2, coming 1, seam 1, judged-ride 1, courtyard 1): THE VIEW'S ON MAIN, not this rev's; their owners' closer-view cures are not in main 054cb0ea. Two things differ:
- tests/world/floors/courtyard.test.ts, phoneSideways: red on main at 0.75 at l.133 (expected 15 to be greater than or equal to 19), red on this sha at 0.75 at l.127 (4.688 to be less than 4.621): one red test either way, a ride's fact moved.
- tests/scenes/level/no-wait.test.ts l.286 ("the ground cap": expected null not to be null): GREEN on main at 0.75, RED on this sha at 0.75 (run again alone by me, 23:34:50 to 23:35:48: 1 failed, 4 passed), green on this sha at 1.00. It plays the stored ride replays/la1-1-all-seed-0.json and waits for the ride's first ground look; on the rule and the closer view that stored ride shows none. A stored ride's fact, the same file results-line-row plays; told to the scenes builder.

### The witnesses that moved (rides' facts; no rule read as failed)

| the witness | its owner | what stands |
|---|---|---|
| tests/sim/boss/elites-t0.test.ts l.178, l.208 (2) | the bosses builder | CURED by him: agent/boss-39 `e36a51a2` (the cure 5726f6c8, his file alone; the two tests rode a warning by a count of steps, now to a tick of the world's clock). MEASURED by him: 2 of 5 red with the proof, 5 of 5 after. NOT in this sha (not ordered into it): red here until his branch is merged on the trial. |
| tests/sim/enemies/keg-staff.test.ts (1) | the rider field builder | GREEN in my run of this sha. Cured in his test besides: agent/rider-field-075 `3786732d`. |
| tests/sim/enemies/sapper-boss-ride.test.ts (1) | the enemies builder | GREEN in my run of this sha (17 of 17 by him too): no case of the test since his cure in main bb9f84f1. |
| tests/ui/binders/results-line-row.test.ts l.217 (1) | the screens app builder | STAYS RED FOR THE TRIAL by his word: it plays replays/la1-1-all-seed-0.json; cured when the stored rides are recorded anew. |
| tests/sim/weapons/steel_pulse_loop.test.ts l.399 (1), found by me | me | RING_LAND 7 to 5 (PICK 5), no expect moved: green. |
| tests/scenes/level/no-wait.test.ts l.286, at 0.75 alone (1), found by the helper's run | the scenes builder | told at this hand-in; a stored ride's fact. |

### What the rule hands others (one line each, sent 10:15 PM MT)

- The riders builder (bots/policy.ts l.726): a bot that wants its forward weapons on a foe rides TOWARD it, any angle; the side is the picture's alone.
- The scenes builder (the four places of src/scenes/level/model.ts that know two sides; the Lance's beam; the quiet mark): a WeaponShape tells its own lie, draw from the shape; the direction is rider.dir.

### PICKS (each the reading easiest to undo)

1. THE FIELD OF `turned` (no line of the plan; a bed): 48 bodies on a winding line round the knight, each a step farther out and a spoke farther round, so no two are equally near (an aim at the nearest has no tie for a turn's rounding to break); 48 on a lane ahead of and behind him, a hair off his line; all inside the shorter half of the view, so the aim's own view rule passes every body on any turn. The rounding bound 1e-9 is the arithmetic's. To undo: the four counts at the head of the file.
2. A WEAPON THAT ALSO AIMS BY THE FIELD'S OWN GRID (frame.ts densestSpot: the Comet Flail's hurled fireball; the Fireball's spot) is held on the quarter turns, which lay the grid on itself; the Hellfire's plus is held round its spot with one body and no field turned. To undo: `grid` in the list.
3. THE WINGS' PUSH (BLD l.159 names no point the push comes from): from the body's own foot on the line of his way, so outward is straight away from his way; on a way along the width it is the push it was. `across` is a quarter turn from the way; ridden to the left the two boxes keep their places and trade their names (wing1, wing-1). To undo: mutation.ts l.547 to l.560.
4. THE TOLD SIDE is read from rider.faceTold itself, level, not from the picture's side the rider sets from it. To undo: frame.ts l.400.
5. THE STEEL PULSE'S RING RIDE (tests/sim/weapons/steel_pulse_loop.test.ts, RING_LAND): picked again, 7 to 5. The rule moved that ride as the file's own note foresaw (the air lost its one body; the red "a body in the air", 0). Ridden again on the rule, the last level of each of the eight lands with the bed's first seed; capsules; in a locked ring; in the air (a probe's figures, STATED; the file's own ride holds land 5): LA1.10 55; 5; 0. LA2.10 52; 5; 2. LA3.10 12; 8; 1. LA4.10 66; 25; 0. LA5.10 109; 4; 6. LA6.10 76; 1; 1. LA7.10 69; 26; 0. LA8.10 74; 6; 0. With main's weapons land 7 gave 110; 19; 1. To undo: the one number.
6. "THE NARROW LIST": tests/sim/weapons whole, and the 324 files outside it that name sim/weapons, facing, buildModules, createSim or replay (the proof's list of 16:51 MT), plus the two new tests of the word (tests/sim/rider/dir.test.ts, tests/sim/contract/rider-dir.test.ts).

### Faults of the plan or the data

None new found. SYS l.93 names "the mouse or right stick sets the facing"; what is built is a told side (R101): a told direction of any angle is a row not yet built by anyone.

### NOT DONE

- THE WILD HUNT'S CLAUSE (the_wild_hunt.ts l.75: a target standing on the knight himself takes the facing) is held by no committed test off the width. The code reads the door (facingAngle). The helper wrote the test (the_wild_hunt_facing.test.ts, 8 of 8 green on a65947e3 by his mail), not committed, kept outside the tree: a row for T51.
- 28 files of tests/sim/weapons still name `rider.facing` (MEASURED: `rg -l "\.facing\b" tests/sim/weapons/*.ts | wc -l`), to lay a body ahead of a knight at a run's start, where the picture's side and the way forward are the same; none turns a weapon by it. They are not moved onto `forward(fx)` in this rev (the crest tests are).
- SYS l.93 as a told direction of any angle: not built (a told side alone).
- The 19 reds of the stored rides, results-line-row and no-wait at 0.75: the trial's recording. elites-t0: its owner's branch, not merged here.
- The 19 reds of main at 0.75 in other owners' files: not mine; named above.
- The whole npm test: not run. `npm run bots` and the play proof: not ordered, not run.
- The lead's word on a dying lord (weapons that still fire through his death): no row yet; nothing built.

## THE RULE OF THE CLOSER VIEW: the weapons' tests hold at field_zoom_start 0.75 and at 1.00 (Dec 5, 2026)

Written at 21:17 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. The order: the lead's mail of 7:55 PM MT. Over main `bb9f84f150ca31cc1bc0f703a460adb27c46fc08` by a merge (ddf6716b, the trailer on it). NO FILE OF src IS TOUCHED: tests only, all under tests/sim/weapons/. No expect of any test is moved or cut.

### The counts (MEASURED; `npx vitest run tests/sim/weapons/ --reporter=json`, each run alone on the machine)

| when | the data | files | tests | passed | failed | skipped |
|---|---|---|---|---|---|---|
| before any mend, 20:26:47 to 20:39:34 | the ONE line field_zoom_start 0.75 laid over settings.json | 84 (2 failed) | 2,516 | 2,511 | 4 | 1 |
| after the mend, 20:47:18 to 21:00:34 | the same line laid over | 84 (0 failed) | 2,533 | 2,532 | 0 | 1 |
| after the mend, 21:00:51 to 21:16:37 | as the data stands (1.00) | 84 (0 failed) | 2,533 | 2,532 | 0 | 1 |

The line was laid over src/data/settings.json alone, committed nowhere and put back (`git status --short src/` empty before the commit). The one skip is blight_curse.real's OWED of old. The 17 tests more: 16 new (aim 7, knight_lance 5, iron_bulwark 4) and made_7e_grid 643 for 642 (its count is the grid's own: one stretch more is found on the view of 1). tsc --noEmit: 0 (MEASURED, 21:16).

### The four reds read to their cause: all four the BED'S, no fault of the rules at 0.75 found

- made_7e_grid (3 of 642). The bed puts the body of a cell at `state.view.w / bed.near` before the rider (l.257, l.261): the SHOWN view's width is the test's yardstick, so at 0.75 every body stood a quarter nearer and three cells moved: (a) "push by unbroken_charge: Summoner, 'tell'" NOT REACHED; (b) LA1 War Banner, slow by the_wild_hunt in 'walking' at step 503 (the twin halted on that step: 0.02280 L against 0.00000 L); (c) LA1 Telegraphed Charger, Freeze by frost_horn in 'recovery' (the left-behind body's act after the thaw differs from the twin's). STATED for (c): which rule takes the body off sooner is UNKNOWN (likely the enemies' off-screen rule; not read through). MEASURED: with the bed on the view of 1 by name all 643 are green with the 0.75 line laid over.
- steel_pulse_loop (1 of 11, l.432, "0 got"). The hand's ride LA2.10 seed 20261202. STATED from my probe (a scratch test, deleted; a probe's figure, no test holds it): in the ring the view is 18 x 18 at zoom 1.000 at both starts (the ring fight widens it) and the boss module reads no view; the ride BEFORE the boss differs at 0.75, the ring locks with the knight elsewhere, the test's hand presses him on the wall 11.04 L from the Warlord, past the 7 L and 6 L reach of every weapon he holds, the fight never ends (hp 4,508 from tick 18,753 to 107,940), and the bodies the pulse reaches there take no push (pushShare 0: in their strike). At 1.00 the same seed: the Warlord 6.03 L off, killed, 50 pushed in the ring. A ride's fact of the test's hand, as "LA3.10 seed 20261203: 0 (no body pushed)" was at the picking. MEASURED: on the view of 1 by name, 11 of 11 with the 0.75 line laid over. steel_pulse_wall (O1590) was 6 of 6 at 0.75 before any mend.

### Which weapons read the screen (MEASURED by `rg -n "\.view\b" src/sim/weapons`: three places, no other)

1. `aimable` (frame.ts l.306 to l.311): a body is aimed at only on the rectangle SHOWN plus aim_view_margin_L (1.0). Through nearest / nearestFirst: Longbow, Rime Glaive, Thunder Bell (first target), Blight Curse (first target), Storm Falcons, The Wild Hunt; the Holy line's flash (mutation.ts l.557); through `densestSpot`: Fireball, Comet Flail, Plague Mire. The jumps and bounces (Bell l.66, Stormward Snares l.109, Rune Stones l.190, Curse l.105) read `foes`, no screen.
2. Sunderlance (knight_lance.ts l.86, the plan's own w_lance_burst_at_evolved "where the line leaves the view, or 12.0 L"): the line and its burst end at the edge of the rectangle SHOWN.
3. `radial` (shapes.ts l.16): the cap of a rider-centred attack reads `view.base`, the window at 1.00x: the same at every start (the lead's pick of the camera round).

WHAT IS OTHERWISE AT THE CLOSER VIEW (STATED, reckoned from the settings view_area_L2 324, the margin 1.0, the reaches 7.0 and 6.0, on a 16:9 window = 24 x 13.5 L; the camera taken as centred on the knight, which its lead may shift):
- The aim: at 1.00 the short half and the margin are 7.75 L, wider than the 7 L reach, so the reach binds. At 0.75 they are 6.06 L: a body 6.06 to 7 L straight above or below is aimed at on the window and NOT at 0.75 (it is more than the margin off the screen). The densest search (6 L) still stands inside, but counts no body past 6.06 L at the edge of a spot. Sideways nothing changes (9 + 1 L).
- Sunderlance: the line is 12 L on the window (its own length) and 9 L at 0.75, the burst with it: a quarter shorter. The plan's rule as written; the check's Evolved columns stand (their bodies are inside the jab).
- Counts and caps: none moves (radial reads the window).
None of this is read as a fault of the rules: it is the plan's "aimed at on the screen" and "where the line leaves the view" on a smaller screen. It is the lead's to weigh.

### What was done (files, all tests/sim/weapons/)

- (ii) BY NAME: helper.ts `BED_VIEW` (= the contract's ZOOM_NONE), given as `RunStart.fieldZoomStart` by `weaponFixture` (unless the test gives its own), by made_loop.ts `made`, real_ride.ts (2), steel_pulse_loop, burrower_loop, unseen_ticks, whole_run (2), and the bare fixtures of relic_held, stats (2), recipes, recipes_pure. helper.ts also: `dataView()` (the data's start, by the contract's one reader), `closerViews()` (the rows of field_zoom_start_choices under the window).
- (i) ABOUT THE VIEW: "Area scales" of frost_horn, censer, iron_bulwark now stand on `dataView()` and reckon the cap from `view.base`, as the rule does (they read the rectangle shown before).
- (ii) ONE TEST OF EACH RULE THAT READS THE VIEW, at every row of field_zoom_start_choices under 1 (0.67, 0.75, 0.83, read from the data): aim.test.ts (aimable along both sides; and in a weapon's hand: the Longbow on the widest window, view_max_aspect); knight_lance.test.ts (Sunderlance's end at the shown edge: NO test held that edge before today); iron_bulwark.test.ts (the twin of the ease-out test: the wave does not shrink on a ride that starts closer).
- (iii) A BOUND ON EVERY LOOP: helper.ts `bound(fx)` and `runWhile` (the level's length in ticks); 13 bare `while (...) run(fx, 1)` of the_wild_hunt, rime_glaive, storm_falcons, rune_stones (the helper's files: told, no expect moved); 3 more waits of the_wild_hunt; `for (;;)` of contract3 l.885; the `rode` loops of steel_pulse_landed and steel_pulse_wall (made_loop.ts `levelTicks`). The others had a bound already (STATED by reading each `while` and open `for` of the folder).
- TEETH (MEASURED, between the clock read of 20:42:17 and the run's start of 20:47:18, on uncommitted copies put back at once: aimable and Sunderlance made to read view.base, radial made to read the rectangle shown): 13 failed of 184 in the five files (aim 6, iron_bulwark 4 = the 3 new and the ease-out test, knight_lance 3). The "Area scales" of frost_horn and censer stayed green under it: their cap does not bite at the cap of Area on this window, before as now (no teeth on the cap; the bulwark's two tests hold it).

### PICKS

- PICK (the lead's rule, (i) against (ii)): "about the view" is read as a test whose SUBJECT is a rule that reads the view (the three above). A test that only uses the view as a yardstick to place a body (part_aim, mutation's flash, plague_mire, part_smite, share_zero, plays and others) stands on BED_VIEW by name through `weaponFixture`. To undo: give that test `{ start: { fieldZoomStart: dataView() } }`.
- PICK: the bound of a wait is the level's length in ticks (no setting names a test's bound). To undo: helper.ts `bound`.

### NOT DONE, NOT RUN

- NOT RUN: `npm test` whole, the plan-values check, `npm run build`, any file outside tests/sim/weapons/ (no src touched since my last whole run: none owed by the hand-in form).
- lr67_real_fight.test.ts lays its bed by tests/sim/boss/helpers `bossFixture` (the boss builder's; it takes no view): it stands on the data's start, unnamed. Green at both (MEASURED, in the counts above). A line in bossFixture is its owner's.
- The stored rides: nothing ((v), their owners', on the trial of the round in which the data moves).
- Free disk 3.7 GB (MEASURED, `df -h`, 21:16).

## THE AIM PROOF: the forward weapons on the direction last ridden (a proof, NOT a hand-in) (Dec 5, 2026)

Written at 17:26 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. The order: the lead's mail of 4:46 PM MT on Brandon's word of 4:36 PM MT ("the rider only ever faces left and right ... it was hard to determine where some of my weapons were going to hit").

- THE SHA: branch agent/weapons-aim-proof `c6b6d5ce321809124206c828ad8329ebd89d6322` = main `c2535c667522c30a533a7c697ab913909764f26d` + ONE commit. Five files: src/sim/weapons/frame.ts, knight_lance.ts, unbroken_charge.ts, mutation.ts; tests/sim/weapons/aim_proof.test.ts (new). It is not in agent/weapons. NO WHOLE RUN, no replay tool run, no cure of any red.
- WHAT IT DOES: frame.ts `facingDir(state)`: where the player tells a side (rider.faceTold), that side as before; else the direction last ridden as the rider keeps it, `rider.own.dirX`, `dirY` (THE DOOR OF THE PROOF ALONE: the rider module's private state, no word of the contract); where a state holds none (a fixture no rider module made), the side as before. `facingAngle` is its angle (along the width 0 or half a turn, bit for bit as before). The Lance's lane and its tell, the Charge's three lanes, and the Storm line's "forward travel" (mutation.ts) read the same direction; the Sunderlance ends where its line leaves the SHOWN rectangle on any direction (`toViewEdge`). Through `facingAngle`, with no line of theirs moved: Greatsword, Hatchets, Frost Horn, Rune Stones, Saint's Ray, Flail, Snares, Cathedral, Fireball's children, the falcons' ring, the Wild Hunt's standing dive, the Frost line's breath. rider.facing (the picture's side) is not written.
- MEASURED, the witness (aim_proof.test.ts, the real loop by made_loop.ts): 14 of 14 on the proof (16:50:30 MT); on main's src 11 red of 14 (16:50:47). Greatsword and Lance ridden left, up, down and two ways aslant: the first shape is the ride to the right's, turned by the ride's own angle; kept while standing; riding up the picture's side stays the start's; a body put on an upward lane is struck. tsc exit 0.

### The reds (a count by file, no cure)

MEASURED: `npx vitest run` of 406 files (the 82 of tests/sim/weapons, and the 324 outside it that name sim/weapons, facing, buildModules, createSim or replay: my reading of "the narrow list", /tmp/aim.list), 16:51:10 to 17:25:19 MT, 2,049 s, exit 1; beside it only reads of source and the plan. 9,099 tests: 9,042 passed, 24 FAILED in 10 files, 33 skipped or todo. No red is a time limit.

- tests/sim/weapons: 82 files, 2,400 passed, 0 RED. (STATED why: the folder's fixtures make a state with no rider module, so the side stands; its rides on the real loop ride along the width or ask nothing of a side.)
- A STORED RIDE NO LONGER PLAYS EQUAL (19 reds, 6 files; every stored ride of the tree, 4 of replays/ and 6 of judged/): tests/capture/players-ride.test.ts 11 of 22; tests/ui/ride-list.test.ts 2 of 20; tests/ui/words-made.test.ts 2 of 4; tests/scenes/level/marks-under-rider.test.ts 2 of 7; tests/sim/director/walls-ride.test.ts 1 of 5; tests/sim/integration/stored-rides.test.ts 1 of 2. The cure of a hand-in is the recording of every stored ride anew.
- A RIDE OF A BED'S SEED WHOSE WITNESS MOVED (5 reds, 4 files; a ride's fact, no rule read as failed, each UNKNOWN until its owner reads it): tests/sim/boss/elites-t0.test.ts 2 of 5; tests/sim/field/keg-staff.test.ts 1 of 2; tests/sim/enemies/sapper-boss-ride.test.ts 1 of 18; tests/ui/binders/results-line-row.test.ts 1 of 2.
- NOT RUN: the other 970 files of the tree; `npm run build`; `node tools/replay.mjs`.

### The plan's own lines a test can hold now (BALANCE-weapons.md l.120 to l.139; STATED by reading the rules, none held by a test of the proof but the two of aim_proof)

- l.120 "Angles are measured from the facing, positive to the knight's left": on two sides the left of the facing was only ever the screen's up or down.
- l.134 the Snares, "a line straight behind the knight": riding up or down the line lay to his SIDE, not on his trail (a fault a player meets). Evolved, "at 45, 135, 225 and 315 deg from the facing": the same four places on either side, so the turn could not be seen; it shows on a ride aslant.
- The Cathedral (l.1129, l.1130; setting l.1626 "first on the facing", every 60 deg): half a turn is three steps, so the six beams were one set on both sides; "turned with the facing" was held by no test and could not be.
- l.125 the Lance, "a straight lane on the facing", with l.193 (riding straight is by the HEADING inside 25 deg): a couch earned riding up thrust sideways.
- l.126 the Flail and l.139 the Ray ("starts on the facing"), l.124 the Greatsword's sides and its round "starting on the facing", l.129 the Hatchets' fan, l.131 the Horn's cone, l.136 the Rune Stones: each now on any direction.

### What the scene needs (STATED by reading src/scenes/level/model.ts and src/world/effects; the capture's clip is the measure)

- Every weapon shape is drawn from the shape's own ends or angle (model.ts `shapeInto`: capsule x2,y2; sector `dir`; box atan2 of its half length): a lane, a cone, a fan, a beam and a sweep lie at any angle with no new picture.
- DRAWN FOR TWO SIDES ONLY: (1) model.ts `sweepSense` (l.3101, read at l.875 and l.2571): the sense of the Greatsword's sweep is worked against 0 or half a turn of rider.facing, so off the width a cut may sweep the wrong way; it wants the facing's angle. (2) model.ts l.2604: the Charge's block spark, `angle` 0 or half a turn. (3) model.ts l.1013 and l.3013: fallbacks to a side where no direction is known. (4) The knight himself: one painted side, mirrored (FEEL l.263): stays, by the lead's pick; so the picture does not say where a forward weapon goes when he rides up or down: the weapon's own tell does.
- NOT LOOKED AT: the HUD and the edge markers (src/ui).

### My reading of the plan against the lead's

The same as the lead's, plainly: SYS l.92 is a DIRECTION, not a side. "Facing is the last direction ridden"; D3 (l.731) "Last ridden direction, kept when still"; WPN l.120 measures angles from it; WPN l.193 couches by the heading; FEEL l.263 names the two sides as the "Visual facing" and keeps the heading apart from it. The two sides came from the contract's `Rider.facing: 1 | -1`, which holds the VISUAL facing of FEEL l.263 and was read by the weapons as the facing of SYS l.92. One thing l.92 leaves open: D4's told facing ("point the lance at a boss") is a side too in the contract (`face`, side 1 or -1); the proof leaves it a side. Also not mine: Brandon's "really move far to the left or the right" is `facing_flip_deadzone` = 0.15 of the steering (FEEL l.263), the rider's and the touch stick's.

### Two guesses (GUESSES, nothing measured)

- THE RIDERS' TABLES: STATED, bots/policy.ts l.726 to l.727 pulls the playing program toward foes on the SIDE he will face (`(f.x - x) * facing > 0`). GUESS: with the proof that pull points beside the weapon on any ride off the width, so the programs' damage from forward weapons falls or scatters until policy.ts reads the direction, and every table of theirs moves.
- THE BALANCE SUMS: GUESS: the check's own columns (One target, Crowd) stand, their foes being laid on the facing in a fixture. On a ride, the Lance's couched share RISES (a straight ride of any heading now thrusts along itself, where three headings of four thrust beside it), and the Hatchets' fan and the Horn against a LONE chasing foe FALL for a knight who flees along the height (the foe is behind him; before, a side sometimes met it), while a knight who rides AT the foe meets it always.

## O1590: the wall of a locked ring, a made case on the real loop (Dec 5, 2026)

Written at 14:42 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. The order: the mapper's row O1590 (its mail of 1:51 PM MT: "the wall's witness of the Steel Pulse's ride stands on one body of one ride: a made case is yours"); the lead's yes of 2:36 PM MT.

- THE SHA: agent/weapons `87dbf3f1175a4931f594fdc1b0c6544a1d53156a` = `7a814cf05532f3812d4dfb66a49184ba11810472` (holds main `c2535c667522c30a533a7c697ab913909764f26d`) + ONE new file, tests/sim/weapons/steel_pulse_wall.test.ts (270 lines); this report is one commit on top. NO FILE OF src MOVED (MEASURED: `git diff --quiet -- src` after the teeth run, and `git show --stat 87dbf3f1`: 1 file).
- THE CASE (./made_loop.ts: every real module but the director): the level the first Swarmer of the rosters is first met on (LA1.1 by the data); its first fight made due by the loop's own word (`state.due.bossWarning`, what the loop's step 3 writes), so the warning, the ring, its size and its LOCKING are the boss module's own; the knight carries the Maw with its drops held (the Steel line at its last stage) and is kept safe until the test's hit; from the locking he rides straight away from the boss by one steering input for a count of ticks found by trying (the first on which the pulse lays a push on the body); one Swarmer is put on his way from the ring's centre, its edge short of the wall by half its own size; a made Graze by the rider's own `hurt` lets the pulse out. The probe is steel_pulse_loop.test.ts's (the place the owner writes while the push waits).
- SIX TESTS, one clause each: (1) the case is what is asked (the ring the fight locked, a ground body inside it, a push that would end outside the wall, no solid of the field on its way); (2) its owner stops the body ON THE WALL (centre = ring's radius less its own, short of the whole push); (3) the capsule is the body's (from the knight, as wide as the body); (4) THE CAPSULE'S END is where its owner puts it; (5) the twin (the same hand, no fight: the same wait, ride and place, no ring) is the case but for the ring; (6) there its owner moves the body by the WHOLE push and the capsule ends there, past where the wall stood.
- MEASURED (`npx vitest run tests/sim/weapons/steel_pulse_wall.test.ts`, 14:40:43 to 14:41:25 MT): 6 of 6, the file 0.67 s (limit 240,000 ms a test, named). The test's own print: the ring of 6 L locked after 181 ticks; the knight rode 50 ticks; the body of 0.2 L stood 0.14 L short of the wall; the push asked 0.75 L; its owner put it 0.14 L on; the capsule ends 0 L from that place. The twin: asked 0.75 L, put 0.75 L on, 0.61 L past where the wall stood. tsc exit 0 (14:42:04); `node tools/plan-values.mjs --check` exit 0; with steel_pulse_landed.test.ts 9 of 9 in 2 files; tests/sim/integration/limits.test.ts 3 of 3.
- RED FIRST, SAID AS IT IS: the rule held before the test (frame.ts, pushEnd, read the ring already), so the test was GREEN at its first writing against the tree; no red commit exists. ITS TEETH, MEASURED 14:41:36 MT on a copy of my own frame.ts never committed (pushEnd's ring share made 1, the file put back from the copy at once, `git status` clean after): 1 red of 6, test (4), "expected { x: -6.41, y: +0 } to deeply equal { x: -5.8, y: +0 }"; the other five green. The OWNER's half (clip.ts, ringShare) is another builder's path and was not broken for a teeth run: tests (2) and (6) stand on it, STATED.
- NOT RUN: no whole run and no replay of the stored rides on 87dbf3f1 (the rev touches no file of src; its base 4319bef6 has its whole run, alone, in the section below). Free disk 4.7 GB (`df -h`, 14:42).
- PICKS of the bed (no line of the plan names a place for a made case; each is the test's own and moves no rule): the level and the body (the first Swarmer's first level, as made_loop.ts's `firstOf`); the first fight of that level; the side ridden (away from the boss); the body's gap to the wall (half its own size).
- WHAT IS NOT DONE: nothing of O1590. Owed later and not started (the lead's 12:51 PM, "nothing before" the step that sets the zoom's start value): the three tests whose cap is read from view.w and h, and the zoom-in twin of iron_bulwark.test.ts.

## T49: the door shapeHits filled (O580), and a relic held as one named word (O1625) (Dec 5, 2026)

Written at 14:35 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. The orders: the lead's mails of 10:18 AM and 11:27 AM (the door, for T49, red first), the mapper's row O1625 of 11:50 AM (the lead's word of 11:46 AM as the mapper mailed it), the lead's mails of 12:51 PM and 1:19 PM MT (hand in; picks 1 and 2 stand; merge main c2535c66).

- THE SHA: agent/weapons `4319bef676c241f3c004908a479e9e6dcc0707f4` = main `c2535c667522c30a533a7c697ab913909764f26d` (T48 landed) + agent/weapons-t49-door `af47f4d4a6adcd5ccf7990720df20aa509dccb66` by a merge; this report is one commit on top and touches no code.
- WHAT DIFFERS FROM MAIN (MEASURED, `git diff --name-only origin/main 4319bef6`): src/sim/weapons/blight_curse.ts, index.ts, mutation.ts, recipes.ts, shape_hits.ts (new), stats.ts; tests/sim/weapons/relic_held.test.ts (new), shape_hits.test.ts (new). Eight files, all mine.
- THE COMMITS of af47f4d4, each red first: 9ed8bdd8c (red, shape_hits.test.ts alone), 4a2f83e2e (the door), 4642fced2 (red, relic_held.test.ts alone), af47f4d4a (relicHeld); under them my 7dc4a467 and the contract's 461e781b by a merge.

### The whole runs, said as they are

- ON af47f4d4 (main 1fe21cdc + the contract's 461e781b), MEASURED: `npm test` exit 0, 1,296 of 1,296 files, 21,340 passed, 0 failed (6 expected fail, 91 skipped, 16 todo), 12:10:08 to 13:13:57 MT, 3,829 s; `npm run build` exit 0, 13:13:57 to 13:14:27. NOT WHOLLY ALONE: from 12:46 to 12:50 I read source text beside it for the lead's field-zoom ask (rg, sed; no test, no build, no git, no node). Nothing else beside it.
- ON 4319bef6 (the landed main c2535c66), MEASURED, ALONE (nothing beside it on my machine: only the wait's polls of the end file and two reads of the clock and the log's tail): `npm test` EXIT 1, 1,373 of 1,376 files, 22,482 passed, 3 FAILED (6 expected fail, 102 skipped, 15 todo), 13:17:45 to 14:22:42 MT, 3,897 s; `npm run build` exit 0, 14:22:42 to 14:23:28. tsc exit 0 (13:17:29). No ENOSPC. Free disk 4.7 GB.
- THE THREE REDS, none in a path of mine, each run again alone on the same tree and green:
  1. tests/world/kit/ui_kit.portraits.test.ts, 1 of 6: `ENOENT ... references/approved/MANIFEST.sha256`. My clone holds nothing of references/ (the build's rule 1). With that ONE file checked out (25,923 bytes; `git sparse-checkout add /references/approved/MANIFEST.sha256`), alone: 6 of 6, 14:34. A FAULT OF THE TEST FOR EVERY SPARSE CLONE: it reads a file of references/ that the rules keep out; the lead named the same red on the contract builder's machine at 1:19 PM.
  2. tests/world/sheets/held.test.ts, 1 of 3: time limit 120,000 ms (the file took 127.4 s in the whole run). Alone, 14:31:00 to 14:32:19: 3 of 3, that test 75.1 s.
  3. tests/world/sheets/passed.test.ts, 1 of 3: time limit 120,000 ms (127.8 s in the whole run). Alone, 14:32:24 to 14:33:46: 3 of 3, that test 77.6 s.
  A FINDING for their owner: each of the two takes 75 to 78 s ALONE against a limit of 120 s, so a whole run's load carries it past. Both were green in the run on af47f4d4 two hours before (under the old main).
- In the run on 4319bef6: shape_hits.test.ts 59 of 59; relic_held.test.ts 65 of 65; steel_pulse_loop.test.ts 11 of 11 in 691.4 s (limit 900 s); recipes_pure 110 of 110; charge_armed 9 of 9.
- THE STORED RIDES, MEASURED (`node tools/replay.mjs --json`): on af47f4d4's tree 9 of 9 equal, 12:00:32 to 12:08:15, 463 s; on 4319bef6 10 of 10 equal (main holds a tenth), 14:23:39 to 14:30:48, 429 s. Nothing moves: no name of a shape changed, and no rule asks the door yet.

### 1. The door `WeaponsModule.shapeHits` (src/sim/weapons/shape_hits.ts; asked through the contract's `shapeHits(state, ctx, shape)`)

- WHAT IT SAYS: a shape in its tell or armed: false. A live shape: true, unless it is a PICTURE, known by the id it is said under and the first word of its NAME (frame.ts `show`; the frame keeps each standing shape's name beside its id in build.own.shapeIds, so the answer is read from the state alone, the same in a replay and after a load). It writes nothing, emits nothing, draws from no stream.
- THE PICTURES: the Steel line's `pushed` path; the Storm line's `arc` and `jump`; the Holy line's `glory` (the flash); the Blight line's `puff` and `spread` (circles they SEARCH); the Blight Curse's `thread`; a `dive` of storm_falcons or the_wild_hunt while `flight` is true (landed, the same shape is the strike's box).
- ONE WORD, TWO PLACES: mutation.ts and blight_curse.ts build those names from the constants of shape_hits.ts, so the say and the list cannot drift; the names are byte for byte what they were. The falcons' `dive` is the helper's file (not edited): the word is typed in shape_hits.ts and held by a test on a real dive.
- RED FIRST, MEASURED 11:31:56 MT (9ed8bdd8c, the test alone on the tree with the contract's door absent of an answer): 17 red of 59, tsc exit 0. GREEN, MEASURED: 59 of 59 (11:32:54); the weapons folder with tests/sim/contract and the glamour's tests, 137 files, 2,954 passed, 1 skipped, 11:33:16 to 11:49:55, 996.8 s.
- PICK 1 (in the file; the contract's sentence names the kinds, no line of the plan lists the shapes; TAKEN by the lead 1:19 PM): a line's AREA that acts on every body in it is a box that hits though it deals no damage of its own: the Steel pulse (pushes), the Storm sparks (Shock), the Holy wings (sweep), the Frost breath, the Fire trail. To undo: a row of the table for the word.
- PICK 2 (in the file; TAKEN): a shape no name is kept for (a test's own, a shape of a list long written over) is answered by the word of its phase, as the contract reads an absent door. To undo: the two `return true`s of the names.
- TWO FINDINGS FOR THE ASKER (mailed to the enemies' builder 1:22 PM, who passed them to the file's owner, /root/sample_mapper; STATED, read of src/sim/enemies/glamour.ts, not run): (a) `GLAMOUR_FLIGHT_NO_HIT = ['storm_falcons']` omits the_wild_hunt, whose dives are the same flock: today a Wild Hunt dive in flight pops a copy. (b) `hitbox` drops every shape of slot < 0; by PICK 1 the five line areas answer true at the door, so an asker that asks the door alone would let them pop a copy.
- THIN, said: a NEW picture said under a new word by a weapon that already has pictures is answered as a box until it is listed; no test scans the source for it (the test's own list and the door's would both miss it). A weapon with no picture is held: every live shape of it must answer true.
- STATED (a probe of mine, not kept): of 46 kinds of live shape seen on the made rides (weapon, word, kind), none of zero width is answered true; the shapes in flight that answer true are shots that hit (arrow, hatchet, glaive, stone).

### 2. A relic held (O1625; src/sim/weapons/stats.ts `relicHeld`, asked by recipes.ts `readyIn` and by the bonus)

- THE FAULT: a typed figure beside a relic's rank in recipes.ts (`rank >= 1`) and in stats.ts (`rank < 1`). The lead: not the data's to tune; quote the plan's line or write the word through a named function.
- THE WORD: `relicHeld(slot)`: a relic is held at or above the FIRST rank of its own row of the data (the lowest of its columns "Rank <n>", read once a relic). game-plan/BALANCE-build.md l.7, "Rank 1 gives its listed bonus immediately and opens the matching evolution ... A rank not owned gives zero"; game-plan/GAME-PLAN-systems.md l.138, "A rank 5 weapon with its relic owned can evolve at a chest". An item with no relic row throws, as the bonus did.
- NO ANSWER CHANGES for a rank a relic can stand at: the first rank of every relic's row is the figure that was typed (the nine and the ten stored rides equal, above).
- RED FIRST, MEASURED 11:59 MT (4642fced2): 27 red of 65 (`relicHeld is not a function`; the two files still set a rank beside a figure). GREEN: 65 of 65; with recipes*, stats, tests/no-clock.test.ts, tests/engine-math.test.ts and shape_hits 294 of 294 in 7 files, tsc 0 (12:00:19).
- The test's last clause reads recipes.ts and stats.ts and finds no rank set beside a figure. THIN: it reads those two files, not every file of the folder (MEASURED by rg at the writing: no other file of src/sim/weapons sets a rank beside a figure).

### 3. The field's zoom, by reading (the lead's ask of 12:45 PM; answered 12:50 PM; all STATED, nothing run)

- Three readers of the view in src/sim/weapons: frame.ts `aimable` (the rectangle SHOWN plus aim_view_margin_L), knight_lance.ts l.86 (the Sunderlance's line ends at the SHOWN edge), shapes.ts `radial` (view.base).
- TAKEN by the lead 12:51 PM: the radial cap stays on view.base; `aimable` and the Sunderlance keep the rectangle shown; flights are left.
- OWED BY ME AT THE STEP THAT SETS THE START VALUE, nothing before: the three tests whose expected cap is read from view.w and view.h and not view.base (frost_horn.test.ts l.128, censer.test.ts l.136, iron_bulwark.test.ts l.129), and a zoom-in twin of iron_bulwark.test.ts l.138 to 170.

### Not done

- O1590, a MADE case of the wall for the Steel pulse (the wall's asking is still a ride's fact): mine, waits on nothing (the mapper, 1:51 PM); next.
- The first stored ride that carries the Charge: recorded after this round (the lead, 11:27 AM).

## T48: the wall's own bed of the Steel Pulse, the pure forms of the recipes, the Charge's armed shape (Dec 5, 2026)

Written at 11:23 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. The orders: the lead's mails of 6:50 AM (the Charge), 8:11 AM and 8:44 AM (the bed), 9:46 AM and 9:54 AM MT (the pure forms; the landing). THE ONE SHA: 3f61f36f55bfa9f80b63912620c45ae068913e35 on agent/weapons. It holds main 1fe21cdc332245c9fd7e1812825e96689e230025 (T47 landed) by a merge (a9724548), and by two more merges the bed (cb95f9d11b242758aeeefde1b888d03ab1ee1f83, its red first be472dfa88dfab669de2332245fdd682e823635c) and the pure child (ef8ca186dbd75953e1788e1221e783443635f272); the Charge is 3bec868c (red first) and 976ea981 (the mend) of this branch. Every merge commit carries the trailer. No rebase, no force.

- WHAT DIFFERS FROM MAIN (MEASURED, `git diff --name-only origin/main HEAD`): src/sim/weapons/recipes.ts, src/sim/weapons/unbroken_charge.ts, tests/sim/weapons/charge_armed.test.ts, tests/sim/weapons/recipes_pure.test.ts, tests/sim/weapons/steel_pulse_loop.test.ts, this report. Nothing else.
- THE WHOLE RUN, MEASURED on 3f61f36f, ALONE (nothing beside it on my machine: no test, no build, no git; only the wait's own polls of the end file and three reads of the clock and the log's tail): `npm test`, exit 0, 1,288 of 1,288 files, 21,189 passed, 0 failed, 6 expected fail, 91 skipped, 16 todo, 10:16:30 to 11:21:25 MT (vitest's duration 3,878.09 s); `npm run build`, exit 0, 11:21:25 to 11:21:49 MT. tsc is the run's second step: 0. No ENOSPC in the log (0 lines). Free disk: 6.0 GB before and after (one scratch tree of T47 removed before the run).
  - In that run: steel_pulse_loop.test.ts 11 of 11 in 743.0 s against its limit of 900 s; charge_armed.test.ts 9 of 9; recipes_pure.test.ts 110 of 110.

### 1. The wall's own bed (cb95f9d1; red first be472dfa; tests/sim/weapons/steel_pulse_loop.test.ts alone)

- THE FAULT IT CURES: the wall's witness of R114 stood on ONE body of one ride (16 pushed in the ring, 1 stopped at its wall).
- THE BED: `RingHand`, a rider of the test: the bed's own rider until a boss's ring locks, then steered outward on his own bearing from the ring's centre at full tilt, so he stands pressed on the wall. Only the input is the test's: the real loop, the real ring, the real births, every rule the game's. The level is the last level of the first ride's land (`theHandsLevel()`, read from the data), one ride for each of `BED_SEEDS`. Three tests; the wall is asked of the rides together.
- RED FIRST, MEASURED (be472dfa: the hand a pulse's reach inside the wall, the ruling's first words): 1 red of 3; LA2.10, seed 20261202: 26 pushed in the ring, 0 at the wall; seed 20261203: 22, 0.
- THE MEND, MEASURED: the file alone on cb95f9d1's tree, 11 of 11, 09:43:35 to 09:55:35 MT, 717.9 s, tsc 0; and in the whole run above. The hand's rides: seed 20261202: 50 in the ring, 8 stopped at the wall (8 bodies, 4 of them moved by a part of their push); seed 20261203: 184, 70 (62 bodies, every one moved). 0 capsules whose end is not the body's place.
- PICK (in the file; no line of the plan names a place): PRESSED ON THE WALL, not a pulse's reach inside it. Why: a pulse goes off where the knight is hurt, it pushes the bodies about him, and the push (0.375 to 0.75 L asked on these rides) is shorter than the reach (2.43 L), so a body pushed from a reach inside does not come to the wall. Ruled YES by the lead at 10:01 AM MT. To undo: the stand of be472dfa.
- THIN, said: it is still a ride's fact and no made case (the made clause of the wall is mutation.test.ts's). STATED, probes of mine not kept: of five pressed rides tried, three showed a body at the wall (LA2.10 on both seeds, LA7.10: 10) and two showed none (LA1.10, LA3.10); other hands (herding, standing by a birth place, toward the nearest body) showed 0 to 2.
- The second describe's first test now asks of the kiter's ride what that ride is for: bodies pushed in the locked ring, and a body in the air; its wall count is printed, not asked (the wall's asking moved to the bed above, where it stands on 78 shoves). This is my own test; the asking of the wall is not dropped, it stands on more.

### 2. The pure forms of the recipes (ef8ca186, ONE child of 1fe21cdc; src/sim/weapons/recipes.ts and the new tests/sim/weapons/recipes_pure.test.ts)

- FOR WHOM: the cards' builder's read-only door (the lead's ask of 9:46 AM MT).
- THE FORMS, exported from recipes.ts: `readyIn(build): Recipe[]`; `mutationAfter(build): { build, events }`; `recipeAfter(build, now, recipe): { build, events }` (`BuildAfter`). Each works on its own `structuredClone` of the build: the build given is not written. `events` are `SimEventBody` in order, with no tick (ctx.emit stamps it). `recipeAfter` refuses a recipe that is not ready in applyRecipe's words. As applyRecipe, it does not raise the stages: `mutationAfter` of its build does.
- TWO THINGS BEYOND THE BUILD (said to the lead before building, ruled YES at 10:01 AM MT): a fusion's `since` is the tick, so the tick goes in (`now`); `stats.firstEvolutionTick` is the state's and stays with the emitting form.
- NOTHING OF A RIDE MOVES: the emitting forms (`readyRecipes`, `updateMutation`, `applyRecipe`) are made of the same two cores (`reachStages`, `makeRecipe`), which write the state's own build in place (no slot of a ride is a new object) and return the events, emitted in the same order. ctx.emit reads nothing of the build (STATED, src/sim/contract/ctx.ts l.45), so writing the build whole before the emits changes nothing.
- RED FIRST, MEASURED at 09:59:40 MT: the test on the parent's recipes.ts, 110 red of 110. It is a red of absence (`mutationAfter is not a function`, `readyIn ...`, `recipeAfter ...`): the forms were not there. It is ONE commit, as asked, so the red is no commit of its own.
- GREEN, MEASURED: 110 of 110 with the forms; with recipes.test.ts, tests/no-clock.test.ts and tests/engine-math.test.ts 159 of 159; tsc exit 0; and in the whole run above.
- WHAT THE TEST HOLDS (the made cases of recipes.test.ts): every weapon of the pool at the first rank, the rank of the second stage and evolved, and every fusion carried: mutationAfter and updateMutation give the same build and the same events; a stage that stands is told by neither. Every weapon evolved and every fusion fused: recipeAfter and applyRecipe give the same build and the same events, readyIn and readyRecipes the same list before and after; the fusion's slot is stamped with the tick given. The build handed to a pure form is FROZEN through and through, so a write to it throws. The refusal in the same words. The first evolution's tick not written by the pure form. And a pick as the door asks it: recipeAfter then mutationAfter tell what weapons.applyRecipe tells (its `evolved`, `fused` and `mutationStage` events) and leave its slots, closed list and stages.
- THE NINE STORED RIDES, MEASURED on ef8ca186 (`node tools/replay.mjs --json /tmp/replay_pure.json`): 9 of 9 equal at every checkpoint and at the end, 10:00:27 to 10:08:23 MT, 476 s. Beside it: git merges of mine in the other clone, no test. No hash, no stored ride, no checkpoint moves.
- `FILE_MS` of the new file: 60,000 ms, a named limit of the test.
- `FIRST_RANK` in the test is a count named in the file (the rank a thing is first carried at, as recipes.test.ts types it), no setting of the data: there is no setting for it (STATED: src/data/views.ts holds none).
- A THING SEEN AND NOT MOVED: recipes.ts asks a relic's `rank >= 1` with the 1 typed (it stood before this rev; I carried it into readyIn unchanged so nothing moves). It is the same count. Not cured here.

### 3. The Unbroken Charge says its armed shape (3bec868c red first, 976ea981 the mend; ruled YES for T48 at 6:50 AM MT)

- WHAT: while the Charge is couched, a shape `couched@<since>`, phase 'armed', the lane the couched thrust will be, `from` the tick the couch filled, `until` the tick it is said on. No rule reads it; no word of the contract added. THE KNIGHT'S LANCE is NOT in this (the lead's word).
- MEASURED: red first 7 red of 9 (3bec868c); the mend 9 of 9, tsc 0; the weapons folder alone on 976ea981's tree, 80 of 80 files, 2,271 passed, 1 skipped, 08:41:53 to about 08:55 MT, 793.9 s; and in the whole run above.
- THE STORED RIDES IT MOVES: 0 of 9. MEASURED on the merged tree 3f61f36f (`node tools/replay.mjs --json /tmp/replay_m.json`), 9 of 9 equal at every checkpoint and at the end, 10:08:32 to 10:16:15 MT, 463 s, nothing beside it.
- WHY 0, where I said at 6:47 AM that it moves the rides in which the Charge is couched: NO STORED RIDE CARRIES THE CHARGE. The shape is laid inside the hash (state.shapes is hashed when it holds a shape: hash.ts l.154, STATED), so a ride that couches the Charge would move. STATED, a probe of mine (not kept; the nine played once more through tools/lib/replay-run.mjs with the weapons' fire wrapped to read the build after each step, three processes side by side, 11:22 to 11:25 MT, every end hash the stored one): ticks with unbroken_charge carried, 0 in each of the nine; one ride carries a fusion at all (judged/la1-1-none-seed-20261203-phone-upright.json, comet_flail, 9,144 ticks). The nine are all rides of LA1.1. My word of 6:47 AM stands as a rule (a ride that couches it moves); of the nine stored today it touches none.
- TWO PICKs, in the code (unbroken_charge.ts l.54 and l.57): "couched" is the clock the beat `couched` tells (WPN l.1099, l.193), not the shield's ride clock, so the shape is not said on the tick a couched thrust starts; `until` is the tick it is said on, as a shot in flight says it (types.ts, WeaponShape; the plan has no line).

### PICKs of this rev

1. The bed: pressed on the wall (steel_pulse_loop.test.ts, `RingHand`). Ruled YES.
2. The bed: the level of the hand's rides is the last level of the first ride's land (`theHandsLevel()`); no line of the plan names a level.
3. The Charge: the two above.
4. The pure forms: `readyIn` beside the two asked (a door that asks "is a recipe ready after this pick" asks it of a build); the names `mutationAfter`, `recipeAfter`, `BuildAfter`.

### Faults of the plan or the data

None new.

### NOT DONE

- The door `WeaponsModule.shapeHits` (the contract's 461e781b, mailed 10:02 AM, handed in 11:10 AM MT): for T49, red first, after this hand-in. Ruled YES by the lead at 10:18 AM MT.
- NOT RUN: the whole run on ef8ca186 alone or on cb95f9d1 alone (they rode it inside 3f61f36f); the weapons folder alone on 3f61f36f (it rode in the whole run).

## A red of mine on T47's join, cured in the test: the second ride of R114 takes another land (Dec 5, 2026)

Written at 08:41 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME. The orders: the lead's mails of 7:55 AM, 8:11 AM (the cure ruled YES) and 8:26 AM MT (the limit ruled YES). ONE commit, 5e234620268dce755ecac6aa78cd31c4432005a7, its one parent the join 11bc7acd50621b4051ab46a0148687c158743d02, pushed as branch agent/weapons-t47-cure (MEASURED: `git ls-remote`); it moves tests/sim/weapons/steel_pulse_loop.test.ts alone (MEASURED: `git show --name-only`); no line of src. This section lives on agent/weapons, in a commit that moves this file alone.

- THE RED (MEASURED by the tools' builder in its whole run on 11bc7acd, told by the lead): steel_pulse_loop.test.ts, 1 red of 8, "the ride has what is asked: a body its owner stopped at the wall of the locked ring, and a body in the air"; the file's line: LA2.10, seed 20261202: pulses 45; capsules 25; took the push 25 (whole 25); in a locked ring 21, stopped at its wall 0; in the air 0; capsules whose end is not the body's place 0.
- IT IS THE RIDE THAT MOVED, NOT A RULE. MEASURED on 11bc7acd at 07:55 MT: tests/sim/weapons/mutation.test.ts and steel_pulse_landed.test.ts, 68 of 68; the made clauses of the rule are mutation.test.ts l.429 (the wall of a locked ring stops it short), l.440 (a ring that is not locked stops nothing), l.448 and l.457 (a body in the air). And every ride below ends every capsule at the body's place. What went was the bed's two witnesses: each stood on ONE body of that seed's ride on the rules before (named thin in my hand-in for T47), and the round's rules (the pack, the elites) move every ride.
- THE SEARCH, MEASURED on 11bc7acd: eleven rides of mine, and the red's own line beside them as told (STATED) (a scratch copy of the file's own ride, one ride a process, three and four at a time, so no time of them counts; the scratch is not kept). Each line: level, seed: capsules; in a locked ring; stopped at its wall; in the air. Every ride: 0 capsules whose end is not the body's place, no throw.
  - LA2.10, 20261202: 25; 21; 0; 0 (the red's own line).
  - LA2.10, 20261203: 41; 34; 0; 0.
  - LA2.10, 20261204: 35; 12; 0; 0.
  - LA2.10, 20261205: 93; 10; 0; 1.
  - LA1.10, 20261202: 41; 12; 0; 0.
  - LA3.10, 20261202: 68; 7; 0; 2.
  - LA3.10, 20261203: 0 capsules (56 pulses pushed no body).
  - LA4.10, 20261202: 56; 0; 0; 0.
  - LA5.10, 20261202: 172; 1; 0; 2.
  - LA6.10, 20261202: 101; 0; 0; 2.
  - LA7.10, 20261202: 315; 16; 1 (a helper Light Pack Flanker); 6 (six Light Fliers). THE ONE THAT SHOWS BOTH.
  - LA8.10, 20261202: 132; 6; 0; 0.
- THE CURE, TEST ONLY: `RING_LAND`, a named PICK of the bed (the land whose last level the second ride takes: 7, found by the search above; where the test rides, as the seed is, no number of a rule). `theLastLevel()` reads that land's last level from the data. The asking is word for word as it was: both witnesses are demanded of the real loop's ride, and every capsule's end is asked to the last bit. To undo: the land of the first ride.
- MEASURED, the file alone on the commit's tree, nothing beside it:
  - (a) with `GIT_NO_LAZY_FETCH=1` exported: `npx vitest run tests/sim/weapons/steel_pulse_loop.test.ts`, 8 of 8, 08:25:17 to 08:32:51 MT, 452.3 s.
  - (b) without it: the same command, 8 of 8, 08:32:51 to 08:40:30 MT, 457.1 s.
  - Both print the same two lines. LA2.5, seed 20261202: pulses 31; capsules 76; took the push 76 (whole 73, stopped short 3, not moved at all 0); gone before their move 0; ends off the body's place 0. LA7.10, seed 20261202: pulses 72; capsules 315; took the push 315 (whole 312); in a locked ring 16, stopped at its wall 1; in the air 6; ends off the body's place 0.
  - `npx tsc --noEmit` on the tree: 0 (08:40 MT, alone).
  - THROWN AWAY: one run before these, 8 of 8 in 457.3 s, on the words before the limit moved; its clock times were not kept. It is no proof of the commit.
- THE LIMIT, a limit of the test and no asking of the game: `FILE_MS` 480,000 -> 900,000 ms, in the same commit, the reason in the file. MEASURED: the LA7.10 ride's test takes 258.9 s and 261.2 s where the file as a whole takes 452 to 457 s, so 480,000 left under 30 s to spare.
- WHAT IS THIN, said again: the wall's witness stands on ONE body of one ride (1 body in 12 rides on these rules); a later round that moves this ride may take it away, and then the test goes red though no rule failed. RULED by the lead at 8:11 AM MT, for T48, early, as a child of the landed main: the knight steered by the test's hand to a pulse's reach inside the locked ring's wall, on the real loop (no rule stubbed, the real ring, the real births; only the input is the test's), so the witness does not hang on one body of one seed. NOT BUILT yet.
- WHY NOT SEEN BEFORE THE JOIN: this file was in no quick list of mine ridden on the union; I rode it on main's rules and on the trial head of T46.
- NOT RUN: the whole `npm test` on 5e234620; the weapons folder on it; `npm run build`; no other file of the tree.

## A finding run down for the lead: one ride of the riders' table, main against the join of T47 (Dec 5, 2026)

Written at 07:51 MT (24-hour clock, read at the writing). The order: the lead's mails of 7:40 AM and 7:48 AM MT. Nothing was cured and nothing was written in either tree. No file of mine moved; src/data/MANIFEST.json NOT moved by me.

- THE TREES: main 5c6048991dc6201c6fff1fdd63265e876e0c529c and the join 11bc7acd50621b4051ab46a0148687c158743d02 (trial/t47), two scratch worktrees. Free disk 5.1G before the checkouts, 3.3G after (MEASURED, `df -h`). `npm ci` NOT run: package.json and package-lock.json do not differ between the two (MEASURED by name), both stand on a link to my clone's node_modules. bots/ and tools/load-ts.mjs do not differ between the two (MEASURED by name).
- THE COMMAND (taken from bots/run.mjs and bots/command.ts; the riders' builder said after that it is the right one): `node bots/run.mjs --level LA1.1 --seeds 1 --rider none --out FILE` (seed 0).
- WALL TIMES, MEASURED, alone, one after the other: main 07:41:47 to 07:43:32, 102.2 s a run (105.2 s the process); the join 07:43:36 to 07:45:39, 115.2 s (123.1 s): 1.13 times. Not twice: the riders' builder took its "twice" back at 7:48 AM (a misread of its own print).
- THE PROFILES, MEASURED (`node --cpu-prof`, same command): main 07:46:11 to 07:47:57, 103.2 s a run, 106.1 s sampled; the join 07:47:57 to 07:49:59, 118.4 s, 120.9 s sampled: +14.8 s. Each holds the ride and its replay check; worldTick 93.0 s -> 106.9 s inclusive.
- EIGHT HEAVIEST BY OWN TIME, MAIN: enterShape (src/sim/contract/solids.ts) 6.4 s 6.0%; move (src/sim/enemies/index.ts) 5.3 s 5.0%; the garbage collector 3.6 s 3.4%; separate (enemies/index.ts) 3.6 s 3.3%; worldTick (src/sim/loop/sim.ts) 3.5 s 3.3%; pursue (enemies/index.ts) 3.1 s 2.9%; get (node_modules/vite/dist/node/module-runner.js) 3.0 s 2.8%; bodyDef (src/sim/enemies/bodies.ts) 2.8 s 2.7%.
- EIGHT HEAVIEST BY OWN TIME, THE JOIN: pursue 8.3 s 6.9%; enterShape 5.6 s 4.6%; packStep (src/sim/enemies/pack.ts; two rows of the profile, 2.7 s and 2.5 s) 5.3 s 4.4%; move 5.2 s 4.3%; the garbage collector 4.8 s 4.0%; get (module-runner.js) 4.1 s 3.4%; worldTick 3.5 s 2.9%; separate 3.0 s 2.5%.
- WHAT GREW, own seconds: pursue 3.09 -> 8.31; packStep 0 -> 5.28; the garbage collector +1.26; get of the module runner +1.10; outOfCrowd (pack.ts) 0 -> 1.00; openPack and addTo (pack.ts) 0 -> 0.60; the hands' `plays` (crow, plunderer, sapper, burrower, banner, skirmisher, elites/play.ts) +0.17 to +0.35 each. Inclusive: pursue 19.3 s -> 34.7 s (+15.4 s), outOfCrowd 3.9 s. What fell: enterShape -0.80, separate -0.53, begin -0.32, plainZeros -0.24 (in my mail I wrote "about 2 s" for enterShape, separate and moveRound together; by these rows it is about 1.3 s, moveRound's two rows cancel). 14 functions grew by 0.2 s or more; mutation.ts (mine) +0.19 s over its whole file.
- THE HAND-IN: D PACK. src/sim/enemies/pack.ts is new in the round (`git diff --name-status`: A); `git log 5c604899..11bc7acd -- src/sim/enemies/pack.ts`: 59fec0a22, 1648b7e0c, bf631cd75, on agent/enemies-pack.
- WHY, STATED from a read: packStep (pack.ts l.122) runs for each pursuing body each step over the grid's bodies near its stride and calls outOfCrowd for each neighbour; outOfCrowd (l.111) calls handOf (hands.ts l.36, a find over every hand's plays(e)) before it asks underground.
- THE PLAYER'S GAME: yes, each step (src/sim/enemies inside worldTick). Of the bots alone: the module runner's get and bots/policy.ts, bots/bar-view.ts (not grown).
- MY PICK, mailed: a small cure of outOfCrowd alone in the round after, by the enemies' builder; the pack's own search stays until the prober shows a step over its budget.
- NOT DONE: one sample a tree, no second ride for noise; no ride of rider `all` (dropped by the lead); no later level; nothing measured on a player's machine. The profiles and the two small readers of them lie in /tmp on my machine, not in the repo.

## isBig after the ruling (O1229), and R114 further on the real loop, on T46's joined head (Dec 5, 2026)

Written at 06:48 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED BY ME (MEASURED: `git diff --name-only origin/main 8d85fa18` names four files of src/sim/weapons, four of tests/sim/weapons, tests/sim/boss/warlord-la1.test.ts and this report; no other path). The orders: the lead's mails of 3:53 AM (isBig ruled; "also yours when you pass it: R114 on the real loop"), 3:59 AM (O580), 4:24 AM and 4:30 AM (the red of T46's join), 4:39 AM MT ("the isBig rev on the round's new head when I mail it").

### The sha

- THE SHA, MEASURED: the merge commit 8d85fa18cfd82fcc669a7def915b36c70c6019cf (parents f5d29d99850cb61f3e9f4c84bfd2f82f2f9c0c01 and main 5c6048991dc6201c6fff1fdd63265e876e0c529c, T46 landed). f5d29d99 is itself the merge of mine, 7e5f46f96ff161a0273b34c0ff7a191f7299939f, with 130256077b006790456778c0d7035a30b09d9dc3, the trial's head (the join 7e959ab6 with the enemies' builder's cure of the Plunderer 029efd63e and the helper's rev d f3a2399ae). Two merges, no rebase, no force; each message carries the trailer once. No conflict in either. The commit that carries this section is the one over 8d85fa18 and moves this file alone.
- WHY TWO MERGES: the head was not yet named to me when the run had to start (05:43), so I merged origin/trial/t46 as it stood on a head of my own, not pushed, and ran on it; the lead's mail of 6:08 AM named main 5c604899, whose second parent is that same trial head and whose tree is its tree. Nothing was pushed before the main was named.
- Mine over that head, in order: 32630d46c (red first, isBig), 2ca535da7 (isBig, the mend), 6041e5d32 (R114, the second ride; tests alone), d5afa5326 (red first, a landed Flier), 7e5f46f96 (the mend of it).
- tsc --noEmit: exit 0, MEASURED on the merge.

### isBig (the ruling of 3:53 AM: "a part that is a THING is NOT big")

- RED FIRST, MEASURED on 32630d46c: tests/sim/weapons/part_aim.test.ts (new, 21 tests), 11 red of 21.
- THE MEND, 2ca535da7: frame.ts `isBig(e, state?)`: a part is big only when it is of the fight's bar (`ofTheBar`); `smites` follows; `crowdCount` (below, a PICK). The callers that had the state now pass it: mutation.ts l.556, longbow.ts l.94 and the helper's storm_falcons.ts l.71 and l.76 (the helper was told and has read them: its mail of 4:43 AM).
- AN EXPECT OF ANOTHER OWNER MOVED, WITH ITS YES: tests/sim/boss/warlord-la1.test.ts l.183 and its words (title, the comment l.165 to l.168): `expect(isBig(part)).toBe(false)` and `expect(isBig(part, f.state)).toBe(false)`. The boss roles' builder's bounded yes, 4:01 AM MT; the lead's YES, 4:14 AM MT. No other line of that file.
- O580 (3:59 AM): the picks stand; tests/sim/weapons/contract3.test.ts l.3 reworded, no expect moved.
- STORED RIDES MOVED BY THE WHOLE REV (isBig and the R114 mend together): 0 of 9, MEASURED ALONE on 130256077 (`node tools/replay.mjs --json`, the 3 of replays/ and the 6 of judged/): the head alone 05:35:58 to 05:42:20 MT, 9 of 9 equal at every checkpoint and at the end; the head with 7e5f46f96 merged 05:29:37 to 05:35:49 MT, 9 of 9 equal, the nine end hashes the same on both. (The first count, on 7e959ab6 with the isBig commits alone, 04:34 to 04:47 MT: 9 of 9 on both.)

### The red of T46's join (made_7e_grid.test.ts, 2 of 624), read and measured: not mine

- STATED at 4:27 AM, then MEASURED on a scratch tree at 7e959ab6, the grid's file alone: with frame.ts and mutation.ts turned back to main 739c642a's, 04:27:57 to 04:31:00 MT, still 2 red of 624; with the join whole and `plunderer_burst_s` and `plunderer_burst_rest_s` taken out of settings.json, 04:31:09 to 04:34:08 MT, 625 of 625. So e557b2eb is cleared and the piece is the data's DV55 waking the Looter's burst, whose clocks a Freeze's hold did not shift (plunderer.ts). The cure was the enemies' builder's (029efd63e); it is in the head I merged. The scratch's edits were not kept.

### R114 further (named not done in the last hand-in)

- A SECOND RIDE, 6041e5d32 (tests alone): steel_pulse_loop.test.ts rides also the last level of the same land (LA2.10 by the data), 3 tests more (8 now). MEASURED on the merge among the six files below: LA2.5: pulses 29, capsules 25, 25 bodies took the push (24 whole, 1 stopped short), capsules whose end is not the body's place 0; LA2.10: pulses 50, capsules 47, 47 took the push (46 whole), in a locked ring 24, of them stopped at its wall 1, in the air 1, capsules whose end is not the body's place 0.
  - WHAT IS THIN: the wall of a locked ring and a body in the air are each met by ONE body on that ride; the second level has no twin ride without the probe.
- A LANDED FLIER, a made case on the real loop (tests/sim/weapons/steel_pulse_landed.test.ts, new, 3 tests, its limit its own 240,000 ms): the Flier of LA1.4 lands by its own card on the rider; a barrier is raised a hair past it; a made Graze lets the pulse out. RED FIRST, MEASURED on d5afa5326: 1 red of 3 (the capsule ended at the barrier; the owner moved the Flier the whole push). THE MEND, 7e5f46f96: frame.ts `pushEnd` reads a body as flying by its pose 'air' OR its role Flier (ENEMIES-behaviours.md l.434), as its owner does (src/sim/enemies/index.ts solidsFor reads def.flies, STATED). MEASURED on the merge: 3 of 3, the capsule ends 0 L from the place its owner put it.
- MEASURED on the scratch merge of 130256077 and 7e5f46f96, the six files alone (steel_pulse_landed, part_aim, warlord-la1, mutation, contract3, steel_pulse_loop), 05:23:29 to 05:29:24 MT: 6 files of 6, 383 passed, exit 0.

### PICKs (each marked in the code with the plan's file and line and how to undo)

- frame.ts `crowdCount`: a boss's THING counts as one foe in the search for the densest place (the ruling says a thing is not big; it does not name the crowd count). To undo: drop `&& !thing(state, e)`.
- The Longbow's bonus and the Storm Falcons' pick of the big follow the ruling by the same `isBig(e, state)`; no number moved.
- frame.ts `pushEnd`, rewritten: a landed Flier is clipped as a flier (now MEASURED, above). STILL UNKNOWN: the escaping Plunderer at its gate; his clock is in his owner's bag and the contract has no word for it. On him the capsule may end short of his place. To undo the Flier's part: drop the role from `flies`.

### MEASURED: the whole run, alone

- `npm test` then `npm run build` on f5d29d99850cb61f3e9f4c84bfd2f82f2f9c0c01 (my 7e5f46f96 merged with the trial's head 130256077), whose TREE 648e9a64fe6edab645b82ebf4ad24d40d5e23a6d is the tree of the handed merge 8d85fa18 (MEASURED: `git rev-parse` of both trees; main 5c604899 has the tree of the trial's head's child, so the second merge moved no file). Started 05:43:08 MT, tests ended 06:47:37, build ended 06:47:57.
  - plan-values equal; tsc 0; vitest 1,233 files passed of 1,233; 20,370 tests passed, 6 expected fail, 80 skipped, 17 todo (20,473); 3,858.2 s; test exit 0. In it: steel_pulse_loop.test.ts 8 of 8 (351.5 s), part_aim.test.ts 21 of 21, steel_pulse_landed.test.ts 3 of 3, made_7e_grid.test.ts 641 of 641, warlord-la1.test.ts green. The last file to end was tests/sound/deaf.test.ts (not mine; it rode alone for some 18 minutes at the end, green).
  - build exit 0.
- ALONE, AND WHAT STOOD BESIDE IT, said whole: no test, no tsc, no build, no ride and no git fetch ran beside it. What I did run while it went: the clock, `ps`, greps of the run's own log, one `git ls-files` (GIT_NO_LAZY_FETCH=1) and a read of tests/sound/deaf.test.ts at 06:33 to 06:41 to learn which file was still riding, and the writing of this section's draft in /tmp. No time limit went red.
- Free space of the disk at the hand-in: 5.1G (`df -h`, MEASURED).
- The nine stored rides are in the whole run's tree as they stood; T47 records them anew by design (the lead's mail of 6:08 AM).

### NOT DONE, NOT RUN

- The hit-box reader through the contract's door (ruled at 4:39 AM for the round after T47): not built, by the order.
- The escaping Plunderer at its gate in `pushEnd`: not measured, not mended (needs a word of the contract).
- A landed Flier or a Plunderer met on a plain real ride: not met on scratch rides of LA1.4, LA1.6, LA1.10 and LA2.6 (STATED: the scratch was not kept); the landed Flier is held by the made case alone.
- The body's own step of the next tick is not in the capsule's end (the PICK taken with the lead's yes).
- No bots ride and no play proof was run. Nothing was looked at on a screen.

## The merge of the main of T45 (739c642a) into agent/weapons (Dec 5, 2026)

Written at 02:30 MT (24-hour clock, read at the writing). The order: the lead's mail of 2:20 AM MT, "merge this main and say whether a file of yours moved".

- THE SHA, MEASURED: the merge commit fcc6136ea2538a2568f076df8418b7ce3bb5a9e4 (parents b2073ed18e097c34f75119ba00c090e4a7310153, the hand-in taken for T46, and main 739c642a341e7e1b8c9d7a00e1d868af4a47ebbf); a merge, no rebase, no force; its message carries the trailer once. The commit that carries this section is the one over it and moves this file alone.
- NO CONFLICT, MEASURED. Mine over this main (`git diff --name-only origin/main HEAD`): src/sim/weapons/frame.ts, src/sim/weapons/mutation.ts, tests/sim/weapons/mutation.test.ts, tests/sim/weapons/steel_pulse_loop.test.ts and this report; no other path.
- WHAT THE MAIN MOVED UNDER MY FOLDERS, MEASURED (`git diff --name-only b2073ed18 HEAD -- src/sim/weapons tests/sim/weapons`): no file of src/sim/weapons; in tests/sim/weapons the helper's seven files (made_7a_root_mid_travel, made_7b_under_ground, made_7c_freeze_under_ground, made_7d_share_zero, made_7e_grid, made_7e_hard_slow .test.ts and made_loop.ts), none written by me. src/data/MANIFEST.json is moved by the main, not by me.
- WHAT THE MAIN MOVED THAT MY MEND READS: src/sim/enemies/clip.ts is not moved (MEASURED by name); src/sim/enemies/index.ts is moved in `separate` alone (a Burrower under the soil is out of the separation, STATED from the diff), not in the taking of a push.
- tsc --noEmit: exit 0, MEASURED on the merge.
- `npx vitest run tests/sim/weapons`, ALONE (nothing beside it on my machine), 02:21:06 to 02:30:11 MT, MEASURED: 77 files of 77, 2,106 passed, 1 skipped, exit 0. The real loop's file of R114 (steel_pulse_loop.test.ts) is among them and green on this main.
- NOT RUN at this writing: the whole `npm test` and `npm run build` on the merge. The last whole run of my code is that of e557b2eb on the main before (01:14:19 to 01:53:55 MT, green); no line of src was written by me since. A whole run of the merge is started alone after this push and its outcome goes to the lead in one line.
- THE WHOLE RUN OF THE MERGE, MEASURED after the hand-in mail (written at 03:16 MT, read): 30d6c02bf4de64cfb4afdc3b726105605d456085, ALONE (nothing beside it on my machine), 02:30:51 to 03:15:47 MT: `npm test` plan-values equal, tsc 0, vitest 1,201 files of 1,201, 19,688 passed, 6 expected fail, 81 skipped, 15 todo, exit 0 (ended 03:15:29); `npm run build` exit 0. Logs /tmp/w15.log, /tmp/w15.build. The commit that carries this line is over 30d6c02b and moves this file alone.
- Free disk: 6.0G, MEASURED (`df -h`).

## R114 on the real loop: the Steel pulse's capsule ends where the body's owner puts it by the push (Dec 5, 2026)

Written at 01:54 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED (MEASURED: `git diff --name-only origin/main HEAD` names five files of src/sim/weapons and tests/sim/weapons and this report). The order: the lead's mail of 12:41 AM MT, "NEXT: R114, the capsules end on the real loop".

### The sha

- CODE, MEASURED: e557b2ebcc46fdff0557b31a25d87bfa8501c451 = the hand-in 7f81d802 (taken for T45) + two commits. It holds main f66c178ee9f7fc7c641195aee51167059aedc21a by ancestry (no merge commit; `git fetch` at 01:54 MT: main unmoved). The commit that carries this report is the one over it and moves this file alone.
  - 79bd458fd: RED FIRST. tests/sim/weapons/steel_pulse_loop.test.ts (new, 5 tests); mutation.ts exports the capsule's name (`pulsedName`), no rule moved.
  - e557b2ebc: the mend. frame.ts `pushEnd`; mutation.ts `showPulsed` lists the capsule to that place; 7 tests of the clauses in tests/sim/weapons/mutation.test.ts (58 before, 65 now).

### What was asked, and what the real loop showed

- The capsule of R114 ends at "the body's place after its push". As built it ended at the body's place plus the push that stood on it; the body's owner clips that push in its next move (BALANCE-build.md l.112, "then clip displacement along the line away from the source against terrain or arena edges"; src/sim/enemies/clip.ts, STATED), and the weapons did not read the clip (the PICK of the section of Dec 4 said so).
- THE RIDE: the real loop with every real module, the level the first on which a Burrower is met (LA2.5 by the data), seed the bed's first, the knight carrying the Steel line's weapon alone at the cap of the ranks, evolved (the line at stage 3), steered by the bed's rider, his health made whole on every step. Every pulse is let out by a real hit.
- THE PROBE: each pushed body is watched for the one tick after the pulse; the place its owner writes while the push still waits on it is its place after the push. A twin ride without the probe lists the same capsules and ends in the same state hash (a test of the file).
- MEASURED on the red commit 79bd458fd (`npx vitest run tests/sim/weapons/steel_pulse_loop.test.ts`): 1 red of 5. The ride: 37 pulses, 68 capsules, 68 bodies took the push in their next move; the owner moved 61 whole and stopped 7 short (4 of them not moved at all). On those 7 the capsule ended past the body's place, by 0.08 L to 0.75 L (two Burrowers, an elite Pack Flanker in its recovery, a Heavy Shieldbearer, two Skirmishers, a Splitter). On the 61 the end equalled the place exactly.
- WHY THE 7 (MEASURED in a scratch that is not kept: the enemies' own clipShare over the field's solids, asked on the pulse's tick, gave the share the owner applied, on each of them): a solid of the field on the body's way. No fault of the enemies' code was found.

### The mend

- frame.ts `pushEnd(f, e)`: the body's place plus what the clip leaves of the push that stands on it: the least of what a solid on its way leaves and what the wall of a locked ring leaves. Read with the contract's tools (firstHit, solidsOf, fliersSolids, state.boss.ring); it moves nothing, the push is still the owner's to apply.
- MEASURED on e557b2ebc: the file 5 of 5, "capsules whose end is not the body's place 0" of 68, to the last bit (the test asks equality, not nearness).
- The clauses, 7 tests in mutation.test.ts, each with its teeth MEASURED by a rule turned off in a scratch of frame.ts and taken back (`cmp` equal): no solid stops: 3 red of 65 (a solid on the way; a body in a solid pushed into it; a body in the air at a wall); no ring: 1 red (the wall of a locked ring); a solid the body leaves still stops: 1 red; the air not read: 1 red (a body in the air at a pillar); an unlocked ring stops: 1 red.

### PICKs (each marked in the code with the plan's file and line and how to undo)

- PICK 1, frame.ts `pushEnd` (BALANCE-build.md l.112 names the clip; the contract has no door that tells its outcome, and it is frozen): the weapons read the clip as the enemies' clip.ts applies it, place for place, with its two picks (the body stops where its circle first meets a solid and does not slide, and a solid it touches and leaves does not stop it; a body outside a locked ring's wall may be pushed inward only). Kept equal to the owner's move by steel_pulse_loop.test.ts on the real loop. To undo: the unclipped place.
- PICK 2, frame.ts `pushEnd` (the contract shows a body in the air by Enemy.pose and by no other word): a body whose pose is 'air' is stopped by the solids that stop a flier, every other body by all. TWO THINGS THE OWNER KNOWS AND THE WEAPONS DO NOT: a flier that has landed (its owner still clips it as a flier), and the escaping Plunderer at its gate. On those the capsule may end short of the body's place. Not met on the ride (NOT MEASURED).
- PICK 3, mutation.ts `showPulsed` (the order's "A body the rule does not push gets none" names the rule, not the clip): a body the pulse pushed and the clip leaves nothing of keeps its capsule, to its own place. To undo: no capsule where the end is the body's place.

### MEASURED: the whole run, alone

- `npm test` then `npm run build` on e557b2ebc, nothing beside them on my machine from start to end: started 01:14:19 MT, tests ended 01:53:41, build ended 01:53:55.
  - plan-values equal; tsc 0; vitest 1,153 files passed of 1,153; 18,387 tests passed, 6 expected fail, 78 skipped, 15 todo (18,486); 2,354.2 s; test exit 0. steel_pulse_loop.test.ts in it: 5 of 5, 177.5 s (its limit is its own 480,000 ms a test: the first test rides the level twice, whole).
  - build exit 0.
- Free space of the disk at the hand-in: 6.4G.
- No ride (bots, play proof) was run.

### What may move outside my folder

- state.shapes is hashed while it holds a shape (STATED: src/sim/contract/hash.ts l.153). So the state's hash differs from before on a tick on which a pulse's capsule is clipped, and on no other tick; no rule reads the list, no event and no draw moved. A stored ride moves only if a hash of it was taken on such a tick. No test of the tree went red by it (MEASURED: the whole run above).
- The effects' painter (src/world/effects/mutations.ts, not mine) reads the capsule as before; its far end now lies at the body's real place where a solid or a ring stops it (STATED, not looked at on a screen).

### NOT DONE

- The body's own step of the tick after the pulse is not in the capsule's end (by the order: the place after its push). On the ride the body's place at the end of that tick lay a median of 0.04 L from the unclipped end (MEASURED in the scratch, before the mend, over all the bodies of the ride's capsules, the 7 stopped short among them; not measured again after the mend).
- A locked ring and a flier were not met on the ride: the ring's wall and the air are kept by the made cases of mutation.test.ts alone.
- A landed flier and the Plunderer at its gate: PICK 2 above.
- `isBig` on a thing: the lead's open point, unchanged.

## The Holy flash's Smite shown on its body (a mend, red first); three picks marked where they stand; my word on the helper's findings 2, 3, 5, 6, 8 (Dec 5, 2026)

Written at 00:40 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED (MEASURED: `git diff --name-only origin/main HEAD` names four files: src/sim/weapons/frame.ts, src/sim/weapons/mutation.ts, tests/sim/weapons/mutation.test.ts, tests/sim/weapons/push_share.test.ts).

### The sha

- CODE, MEASURED: 9fd294fcceb43a77468dc618c952ac4c42eb7ce0 (tree 71f9c862) = main f66c178ee9f7fc7c641195aee51167059aedc21a (T44 landed) + three commits of mine. agent/weapons (9cf1099e) was an ancestor of that main, so the sha holds main by ancestry (a fast-forward, no merge commit). `git fetch` at 00:39 MT: main is still f66c178e. The commit that carries this report is the one over it; it moves no file but this one.
- The three commits, each with the trailer once as its last line:
  - 1a0f6663e: three PICK comments in src/sim/weapons/frame.ts and one keeping test in tests/sim/weapons/push_share.test.ts (8 tests before, 9 now). No rule moved.
  - b67b4ee24: RED FIRST, one test in tests/sim/weapons/mutation.test.ts (57 before, 58 now): "stage 3: a big body the flash strikes with Smite shows `smite` on the tick of that strike".
  - 9fd294fcc: the mend. frame.ts exports `noteSmite(e)` (the mark `hit` already wrote for a weapon's Smite); mutation.ts `strike` calls it when its hit took Smite.

### The mend: the Holy flash's Smite was not shown on its body

- THE FAULT (carried in my NOT DONE since the section below): a weapon's hit that takes Smite marks the body so that Enemy.shown holds `smite` on that tick (frame.ts, the PICK on BALANCE-build.md l.89, "Flag of this hit, not a debuff"). The Holy flash of the mutations (mutation.ts `strike`) deals its damage by its own road and did not write that mark, so a big body the flash struck with Smite showed nothing.
- RED, MEASURED on b67b4ee24: `npx vitest run tests/sim/weapons/mutation.test.ts`: 1 red of 58, "expected [] to deeply equal [ 600 ]" (the ticks on which the body shows `smite`, against the ticks of the flash's strikes read from the events).
- GREEN, MEASURED on 9fd294fcc: the same file 58 of 58; with part_smite, contract3 and part_thing: 366 of 366.
- WHAT MAY MOVE, NOT MEASURED: a stored ride in which the Holy flash takes Smite on an elite, a giant, a boss or a lord now holds `smite` in that body's Enemy.shown on that tick. No rule of damage, no event and no draw of a stream moved (STATED by the diff: one call that writes a tick on the body). No ride was run by me.

### The three picks marked (rule 5: a thing the plan does not settle is marked where it stands)

Each stood as built and unmarked; the helper's rows 7 found them (work/reports/weapons_helper.md at agent/helper-rows2 acaedeff, findings 2, 3 and 8, STATED by its report). Nothing of the rules moved; the comments name the plan's file and line and how to undo.

- PICK A, frame.ts `push`, `if (len === 0) return false` (BALANCE-build.md l.112, "clip displacement along the line away from the source", names no way for a body that stands on the source's very point): no push. Easiest to undo: give the line a way there. KEPT BY A TEST (push_share.test.ts, "a push from the very point the body stands on"): MEASURED with the guard taken out in a scratch, 1 red of 9, "expected { x: NaN, y: NaN, tick: 6 } to be undefined"; put back by `git checkout`.
- PICK B, frame.ts, the doc of `tickStatuses` (BALANCE-build.md l.94, l.108 "A root lasts its full authored time", l.110; the plan counts seconds, not the tick a length is read on): a control of L ticks laid in the weapons' step of tick N stands until N + L and is read `until > tick`, so a Freeze holds the L - 1 moves of the ticks N+1 to N+L-1 (the bodies move before the weapons in a tick: src/sim/loop/sim.ts l.341 to l.374, STATED). MEASURED by the helper, not by me: 119 moves of 120. To undo: lay `until` one tick later.
- PICK C, the same doc: a root, a Chill or a slow is written to slowMult by the statuses' turn of tick N+1 (the turn runs before the weapons of that tick) and is read by a walk from N+2; it leaves one tick late by the same order. To undo: write slowMult in the call that lays the control.

### My word on the helper's findings (its picks were each "as built")

- 2 (a root or Chill laid on tick N stops or slows the walk from N+2): AS BUILT, PICK C above.
- 3 (a Freeze or root of L ticks holds L - 1 moves): AS BUILT, PICK B above; ASKED of the lead with that pick, because work/manager/BUILD-53.md point 7c says the body "comes up later by the Freeze's length" and as built it is the length less one tick. Laying `until` a tick later would move every stored ride that holds a Freeze or a root (NOT MEASURED).
- 5 (a push on a Frozen body moves it; 26 cells of the Maelstrom's fire ring on its own Freeze): AS BUILT, and it is the plan's letter (STATED): BALANCE-weapons.md l.1115, "The fire ring pushes 0.8 L, leaves Burn, and a foe still Frozen when it is hit shatters"; the table of BALANCE-build.md l.98 to l.106 has no row or word that a Frozen body takes no push. The code that moves it is the enemies' (enemies/index.ts, `takePush` before `if (tick < e.stunUntil)`, STATED); not mine to move, and no fault in it by this reading.
- 6 (the mutations' turn does nothing while no weapon is carried, mutation.ts `tickMutations`): a FACT, no pick: a mutation is a stage of a carried weapon, and the knight always carries one in the game (STATED). A made case without a weapon is a bed's matter.
- 8 (a push from the body's own point is none): AS BUILT, PICK A above, now kept by a test.

### MEASURED: the whole run, alone

- `npm test` then `npm run build` on 9fd294fcc, nothing beside them on my machine from start to end (I waited and read only the clock and the log): started 00:00:16 MT, tests ended 00:39:07, build ended 00:39:21.
  - plan-values: both lines equal. tsc --noEmit: 0 (the run goes on to vitest only past it).
  - vitest: 1,152 files passed of 1,152; 18,375 tests passed, 6 expected fail, 78 skipped, 15 todo (18,474); 2,322.6 s. test exit 0.
  - build exit 0.
- Free space of the disk at the hand-in: 6.4G (`df -h /home/user`).
- No ride (bots, play proof) was run.

### NOT DONE

- `isBig` reads a thing as big for the aim and the flash's order: the lead's open point, unchanged.
- The capsule's end (R114) against the body's real end on the real loop: not measured.
- The length of a control (finding 3) stands as built until the lead says otherwise.
- The helper's rows 7 (acaedeff, tests only) are not in this sha; they are the helper's hand-in.

## Row O1196: a Bleed and a Burn on a Burrower under the soil, the real loop (the elite, the Burn's death, what it shows); row O1174 sent (Dec 4, 2026)

Written at 21:58 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED (MEASURED: `git diff --name-only e72159e3 ac6dbcd1` names one file, tests/sim/weapons/burrower_loop.test.ts).

### The sha

- TESTS, MEASURED: ac6dbcd1d80f3b465eb3e640519d1c802fc91856 (tree 468d4936) = main e72159e37b65f10ae78241cfa8d759b338da1fe3 (T43 landed) + one commit of mine. agent/weapons was an ancestor of that main, so the merge of 21:31 MT was a fast-forward: there is no merge commit, the sha holds main by ancestry. The commit that carries this report is the one over it.
- No file of src/ moved. One file of tests: tests/sim/weapons/burrower_loop.test.ts (3 tests before, 12 now). The trailer stands once as the last line.

### (2) Row O1196, what stood and what is added

- WHAT STOOD ALREADY (STATED by the file on main; the mapper's row had it as not begun): tests/sim/weapons/burrower_loop.test.ts, 3 tests on the real loop with every real module (the director's first plain Burrower of LA2.5): every tick of a Bleed, and of a Burn, due under the soil lands at basis x share x status_dot_tick_s and lowers the health by that; a Bleed's tick that kills it there is a true death. The weapons' side (frame.ts tickStatuses pays on every body that is not gone, a target or not) and the enemies' overturn (landed) hold it. No mend was owed, so no red commit stands: the tests come on green.
- ADDED, 9 tests, the same real loop, every number from the data, the settings or the twin ride:
  - the ELITE of BUILD-55's scope ("the Burrower, regular and elite"), 2 tests: every tick of a Bleed, of a Burn, due under the soil lands on an elite Burrower, as large as the settings make it.
  - what the body SHOWS, 4 tests (regular and elite, Bleed and Burn): Enemy.shown holds the status on every tick the body is under the soil with the status standing (the two edge ticks, the one it is laid at and the one it ends at, are not asked).
  - the DEATHS the first kill test did not play, 3 tests: a Burn's tick that kills a regular under the soil; a Bleed's and a Burn's that kill an elite there. Each: enemyKilled told once, on the tick, by the status's weapon, credit true, at the place the body is under the soil; `burning` true for the Burn and not for the Bleed; every gem falls on that tick; a chest it drops lies where it died; it does not come up (off the field, no mark of its own on the ground, no hit after); it pays what the same death above ground pays (deaths, the gems' experience, the chests' sources).
- THE ELITE IS A MADE CASE, and why (STATED: game-plan/ENEMIES-behaviours.md l.676 to l.695): the plan's table of the elite slots gives a slot to a Swarmer, a Flanker, a Heavy Shieldbearer, a Skirmisher and the two named bodies of a land; none to a Burrower. So no ride of the director brings an elite Burrower (its card, Double Break, l.475, stands all the same). The test puts one, by the enemies' own word (EnemiesModule.spawn, form 'elite', the body's own health, no slot), where the director's first plain Burrower is met. Whether an elite Burrower can reach a field by another road (a boss's or a lord's call) is UNKNOWN to me: not searched.
- FOUND ON THE WAY, no fault: on this ride the Burn's one cadence falls on the very tick the plain body goes under (tick 3940, the first tick it reads no target), and a Burn laid later joins that cadence (BALANCE-build.md l.86), so no killing Burn laid while it is a target can pay first inside that stretch; the body goes under once in the ride. The kill tests therefore lay the standing status `wait` ticks after the body is met: the least wait under one status tick for which a kill lands under the soil, found by riding, not typed. The plain body's Bleed needs none (the first kill test lays it with none); the waits found for the three new kills were not printed, so their sizes are UNKNOWN beyond being under one status tick. That the plain body goes under once in that ride and that the cadence falls on tick 3940 are MEASURED by a print of the scratch (one stretch, 3940 to 4012; the Burn's ticks due every 15 from 3625).
- PICK: none. No number typed: the one of the request (hpMult, the body's own health) and "no slot" are the contract's words, named.

### MEASURED

- `npx tsc --noEmit`: exit 0, on the tree of ac6dbcd1.
- `npx vitest run tests/sim/weapons/burrower_loop.test.ts`: 12 passed of 12, 41.6 s (its limit is its own 240,000 ms a test).
- THE TEETH, each a rule turned off in a scratch of frame.ts, run, and taken back by `git checkout` (never committed): tickStatuses passing by a body that is no target: 8 red of 12 (every tick test and every kill test); showStatuses passing by such a body: 4 red of 12 (the four that ask what is shown); addBurn not writing `burning`: 2 red of 12 (the two Burn deaths).
- `npx vitest run tests/sim/weapons`, 21:50 to 21:57 MT, nothing beside it: 68 files passed of 68, 1,513 tests passed, 1 skipped (blight_curse.real.test.ts, as before), 436.7 s.
- `node tools/plan-values.mjs --check`: exit 0. `npm run build`: exit 0, 15 s.
- NOT RUN: the whole `npm test` on this sha. No file of src/ moved since main e72159e3, whose whole run is the lead's (1,125 of 1,125 files, STATED by the lead's mail of 9:30 PM MT). No ride (bots, play proof) was run; no stored ride can move by a test alone.
- Free space of the disk at the writing: 6.6G.

### (1) Row O1174: the rows of BUILD-53 point 7, sent to the weapons' helper at 21:33 MT

- One mail, five rows (work/manager/BUILD-53.md l.39 to l.43), each a test of the real loop with the control laid by a real weapon: 7a a root of an Iron Snare that ends in mid-travel; 7b a real Burrower under a carried snare and under a jaw of the Maw springs none; 7c weapons.freeze on a Burrower under the soil, and what it shows; 7d a real weapon's push at a share of 0; 7e the weapons' cells of the grid of the controls (D's grid lays them by the contract's fields with stub weapons). The helper took them at 9:34 PM MT, after its rows 6, not for T44's cut (STATED by its mail).
- The Cinder Hatchet in a rising crest's footprint: built by the helper on the lead's loan (0b6021e3 on agent/helper-rows2, 18 tests, no fault found, STATED by its mail); not mine to build twice.

### NOT DONE

- An elite Burrower that the game itself brings: none exists by the plan's slots; the made case stands for it.
- The other states that cannot be struck (BUILD-57 point 3: the Marksman's unseen leap and the Skylord out of the view are tests/sim/weapons/unseen_ticks.test.ts; the rest stand as built): nothing new here.
- The rows 7a to 7e: the helper's, not begun (STATED).
- Carried from the section below, unchanged: `isBig` reads a thing as big for the aim and the flash's order (the lead's open point); the Holy flash's Smite not shown on its body; the capsule's end against the body's real end on the real loop.

## No Smite on a part that is a thing (`smites`), and R114: one capsule a body the Steel pulse pushes; on origin/trial/t42 by a merge (Dec 4, 2026)

Written at 17:49 MT (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED by this sha (MEASURED: `git diff --name-only 4948a563 2192021e` names six files, all of src/sim/weapons and tests/sim/weapons; `git diff --name-only a56a0717 2192021e -- src/data/MANIFEST.json` names none). By the lead's orders of 4:00 PM MT (BUILD-57 4 (e), no Smite on the planted staff; R114), his widening of 4:28 PM MT (no Smite on EVERY part that is a thing; "THE WORD ... the default is NO"), his reading of the word at 4:32 PM MT ("That is the ruling as I meant it"), and his mail of 4:56 PM MT ("a hand-in from now on builds on origin/trial/t42 by a merge").

### The sha

- CODE AND TESTS, MEASURED: 2192021e78a87e2b3d3ed754d37c5bd27a4df241 (tree 032c4d06) = a56a0717 (taken) + six commits of mine + one merge of origin/trial/t42 4948a5630b9fe8a3116990682119e64438316e43 (no conflict). The commit that holds this report is the same tree plus this file alone.
- The commits, in order: 8da65b15 (red first: Smite on a part that says an ordinary class; R114), 916ed270 (red first: contract3's part under Smite), 0a94bddb (the first mend, by the part's class word, and R114), efec6fde (words only), cf20edde (red first: the widening, every thing), f0653b33 (the mend of the widening: `smites(state, e)`), 2192021e (the merge of t42).
- The trailer stands once as the last line of every commit of mine and of the merge (the merge's message was amended before any push, to carry it; nothing pushed was rewritten).
- Files of src/ moved by me: src/sim/weapons/frame.ts, src/sim/weapons/mutation.ts. Tests: tests/sim/weapons/part_smite.test.ts (new), part_thing.test.ts, contract3.test.ts, mutation.test.ts. No file outside my folders.

### (1) Smite on a part: what is built

- `smites(state, e)`, exported by src/sim/weapons/frame.ts. A part takes Smite only as a body of the fight's one bar (the contract's B10, BossFight.enemyIds: the Hammer Warden's second body), where it is its boss. Every other part is a thing (the planted staff, the standard, the slab, the clapper) and takes none: no bonus, no `smite` on the hit sent, `smite` never shown. Every other form as it was. Read by `hit` (every weapon) and by the lines' `strike` (the Holy line's flash).
- PICK (the ruling names no word; the contract is frozen): the word that stands already for the holds, `ofTheBar` (the lead's yes of 1:22 PM MT). Default NO; nothing is written where a part is made. To undo: a word of the contract's on Enemy, read in `smites` alone. The lead read it at 4:32 PM MT.
- `isBig` is NOT moved: it still says true of a part for its other readers (the aim of the weapons that take the big first, the Holy flash's order, the shares of a hold). No order moves them. STATED.
- THE FIRST MEND (0a94bddb), by the part's own class word (Enemy.hpClass: Fodder, Light, Medium, Heavy take none), stood for 20 minutes and is replaced whole by the widening; the tests of it that said "a boss's part takes Smite as before" were moved by the lead's ruling of 4:28 PM MT, which changes his own of 2:03 PM MT. The elites' builder wrote `Light` on the staff for that first word (its a96fcbb4); no reader of mine needs it now; told at 4:31 PM MT.
- Red first, MEASURED: on 8da65b15, part_smite 7 red of 11, mutation's flash 1, part_thing 1; on 916ed270 contract3's 1 ("expected [ Array(24) ] to deeply equal []"); on the widening's red commit 12 red of 365 in the four files (every thing of the boss's, every thing that says no ordinary word, the body of the bar that says Light, the Censer's shown, the flash, contract3). After the mend: 365 of 365.
- tests moved, each by the ruling and none weakened: part_thing.test.ts "Rot and Shock stand on it ... Smite" now asks the plain hit and no flag on both kinds of thing, and the bonus on an elite beside it (its teeth); contract3.test.ts's part that is a thing now rides the Censer at a row that Smites beside the three weapons it rode, and asks of the staff and of the standard the elite's hits one for one with each Smite hit plain, and `smite` never shown (where no hit of the elite's is a Smite, the hits equal to the last digit, as before).
- The elites' keeper (tests/sim/enemies/elites/module.test.ts on its a96fcbb4, five cases under my addRot, addShock, addChill and hit): MEASURED on a scratch union with f0653b33, 16:31 MT: 47 passed of 47.

### (2) R114: what is built

- On the tick the Steel line's pulse goes off (stage 3, a hit that removed rider health, off its cooldown), state.shapes lists, beside the pulse's circle, one capsule for each body the pulse pushes: weapon `mutation_steel`, x0,y0 the knight's place, x1,y1 the body's place plus the push that stands on it, r the body's `radius`, from = until = that tick, an id of its own. A body the rule does not push gets none: out of the radius, behind a wall, a giant, a boss, a boss's part, a thing, a body whose push the lines' cap has spent.
- The listing is mine (state.shapes is the weapons'; frame.ts `show`). mutation.ts: `steel` notes the bodies its push was asked of and taken by; `showPulsed` says the capsules when every line is through. frame.ts: `push` now answers whether the body is one the push moves; `pushed(f, e)` reads the push that stands on a body on this tick.
- PICK 1 (the order's "the body's place after its push"; BALANCE-build.md l.112, "Simultaneous requests use the longest"; SharedStatus.push, the owner applies it "in its next move"): the place is the body's place on this tick plus the push that stands on it when the lines are through (so a longer push of the same tick, the Holy line's wings, moves the capsule's end with it). The owner moves the body in its next move, and a wall or a crowd may stop it short: the weapons do not see that move. To undo: one line of `showPulsed`.
- PICK 2 (the order's "the body's radius"; the contract gives a body two, types.ts l.637): `radius`, the size on the ground, not `hurtRadius`. To undo: one word.
- The effects' painter reads it as built (STATED, its ee418a7d, src/world/effects/mutations.ts l.698 to l.722: a capsule under the look mutation_steel, x, y the knight's place, x2, y2 the body's place, size the body's radius).
- Red first, MEASURED on 8da65b15: 5 red of the 6 new tests and the old test of the pulse (its list of shapes now names the capsule); the sixth (the cap spent: none) was green before and after, a keeper. After the mend: mutation.test.ts 57 of 57.
- `addBleed`, `addBurn` and the shape of `Fire` are not moved (the lords' builder's files).

### The whole run, ALONE (nothing beside it on my machine), niced, 17:06:53 to 17:46:45 MT, on 2192021e

- `npm test`: the plan-values check passed, tsc passed, vitest: 1,091 files, 1,086 passed, 5 failed; 17,218 tests passed, 16 failed, 6 expected fail, 78 skipped, 15 todo; 2,369 s; exit 1 by those five files alone. `npm run build`: exit 0.
- THE FIVE RED FILES, none mine, each red THE SAME on the bare head origin/trial/t42 4948a563 on my machine (MEASURED 17:47 to 17:48 MT, the five files alone on a detached checkout of the head: 5 failed of 5 files, 16 tests failed, 46 passed, at the same lines):
  - tests/world/sheets/held.test.ts l.79 (1 test) and tests/world/sheets/passed.test.ts l.36 (1 test): the two the lead's mail of 4:56 PM MT names for the bare head (the round's packs are not on it yet).
  - tests/world/kit/ui_kit.test.ts l.494 (1 test, "holds what lies in public/assets/ui/ ... to the sources as they are now") and tests/world/kit/ui_kit.side.test.ts l.103 (1 test, "no PNG or WebP under public/assets/ui/ is over the side"): the kit's. Cause UNKNOWN to me; not read further.
  - tests/ui/paint-hold-ride.test.ts l.309, l.327, l.335 (12 tests of 18, "asks no picture the ride has let go"): the screens'. Cause UNKNOWN to me; not read further.
- Green in it: tests/sim/weapons 68 files of 68 (counted in the log), with unseen_ticks.test.ts 6 of 6 (the reds of states 5 and 6 came on in t42 by the boss's union and are green there), burrower_loop 3 of 3, part_smite 17, part_thing 32, mutation 57, contract3 259; tests/sim/boss/warlord-la1.test.ts 25 of 25; tests/sim/enemies/elites/module.test.ts 42 of 42 (t42's own); tests/bots (bar-view, lane-ride, run, held, bands, solids, elites, policy): no stored ride moved by R114 or by Smite.
- BEFORE IT, the same code without t42: the whole run of f0653b33 over trial/t41 19c2c122, ALONE, 16:31:54 to 17:06:00 MT: 1,051 files, 1,050 passed, 1 failed (tests/sim/boss/warlord-la1.test.ts l.172, the roles', mended by its 514490ea in t42), 16,637 tests passed; 2,026 s; build exit 0.
- THROWN AWAY: the whole run of efec6fde (the first mend), begun 16:18:23, stopped by me at 16:29 when the widening came (11 minutes in); and a folder run begun 16:09:51 that ended with exit 143 after 43 s (killed, cause UNKNOWN), run again alone: tests/sim/weapons on 0a94bddb 67 files, 1,492 passed, 1 skipped, 420 s.

### Asked of me by others in this stretch

- The sound's builder (4:16 PM MT): 13 lines of its arms' rides asked for by nothing. Answered 4:19 PM MT, STATED by the code: no sender is missing; each needs a state the bed's EveryTickRider does not ride into (he turns away from bodies). Its mail of 5:43 PM MT: with a rider who rides at the nearest body, 13 to 0 (its SOUND 27 a7990f9b; MEASURED by it, not by me).
- The roles' builder: the word `smites(state, e)` for its warlord-la1.test.ts l.156, mailed 4:31 PM MT.
- The lead (5:22 PM MT, nothing asked yet): the stored ride wide LA1.1 seed 20261203 dies on t42 at step 24,468; which hand-in moved it is UNKNOWN. Not looked at by me; this sha is not in t42.

### NOT DONE

- No ride (npm run bots, the play proof): none asked.
- `isBig` still says true of a part that is a thing for the aim of the weapons that take the big first and for the Holy flash's order of the strongest: the ruling names Smite alone. If a thing is to stand out of those too, it is one more read of `ofTheBar`; not built, not asked.
- The Holy line's flash sends `smite` on its hit to a body that qualifies and that body does not show `smite` on that tick (mutation.ts `strike` does not note it for `showStatuses`, as before this stretch). Not asked; not moved. A fault of my own ground to name: STATED by the code, not measured.
- Whether the push's place in the capsule is where the body ends after its owner's move (walls, crowd): not measured on the real loop.

## For the round after: agent/weapons holds trial/t41 19c2c122 by a merge, and the Burrower on the real loop comes on green (O1196) (Dec 4, 2026)

Written at 15:58 MT (24-hour clock, read at the writing). src/data/MANIFEST.json MOVES in this sha by the merge of the round's head alone (the trial's own data set e4a6165a, as the lead names it); no line of mine moves it. No PICK new. No line of src/ moved by me. By the lead's mail of 3:20 PM MT ("one sha holding 19c2c122 by a merge; your whole run alone on that union, red files named").

### The sha

- CODE AND TESTS, MEASURED: 9b0ec15d30c667e2881fc43f742443596d061ad3 (tree e5a38f03) = my tip f73b5b1e (the mend 8de7f819 and its report) + a merge of origin/trial/t41 19c2c122991fa47588853dd9fd7093ef282a8f51 (no conflict; 184facdf) + a merge of my scratch branch agent/weapons-burrower 83c4a41c (one file, tests/sim/weapons/burrower_loop.test.ts, 3 tests; described in the section below). The commit over it holds this report alone.
- The trailer stands once as the last line of each of the two merges and of every commit of mine.

### The whole run, ALONE (nothing beside it on my machine), niced, 15:22:37 to 15:57:50 MT, on 9b0ec15d

- `npm test`: the plan-values check passed, tsc passed, vitest: 1,050 files, 1,049 passed, 1 failed; 16,613 tests passed, 1 failed, 6 expected fail, 78 skipped, 15 todo; 2,095 s; exit 1 by that one test alone.
- THE ONE RED, not mine and named before: tests/sim/boss/warlord-la1.test.ts l.172 ("the standard carries the contract's form of a part ... the weapons' readers that sort by form read it as they read its boss": `stepped(part)`, expected false to be true). It is red by my mend 03ef9b59 (the form part leaves `stepped`, the lead's order of 1:01 PM MT); its owner, the roles' builder, said yes at 1:07 PM MT and moves the line in its second sha, with which my mend rides (the lead's order of 2:03 PM MT). The elites' builder measured the same one red on its union of t41 and 8de7f819 (its mail of 3:38 PM MT, STATED).
- tests/bots/bar-view.test.ts is green on this base (in the 1,049).
- tests/sim/weapons: 66 files passed of 66 (counted in the log); burrower_loop.test.ts 3 of 3, 14.3 s.
- `npm run build`: exit 0, 18 s.

### Rows of work/OWED.md rev 98 (origin/agent/phase2-map d01a0c5c), as I read them for the lead

- O1196: its last part, the rule on the real loop, is this sha's burrower_loop.test.ts. Left of the row: nothing of mine; the elite Burrower on the real loop is not asked by my file.
- O53 (plays) and O54 (M1), the cards' rows that wait on me: PAID. tests/sim/weapons/registry.test.ts keeps that every weapon of the data has its file, and every fusion (3 tests, green in the whole run). MEASURED on 9b0ec15d, 15:22 MT: `npx vitest run tests/sim/cards/armoury.real.test.ts tests/sim/chests/fusions.real.test.ts tests/sim/cards/loan.real.test.ts tests/sim/weapons/registry.test.ts`: 4 files, 189 tests passed, 0 skipped (141, 13, 32, 3).
- O358 (M10): PAID, STATED by the code on this sha's base: the enemies copy `shockSpent` from the request to enemyHit (src/sim/enemies/index.ts, damage, both sends) and the boss does (src/sim/boss/index.ts, "Contract 3A2 (EnemyHit.shockSpent)"). The lords': tests/sim/boss/lords/hit-flags.test.ts names it; not read by me.
- O1229: built (03ef9b59, in 8de7f819), taken by the lead; in this sha.
- O16 waits on the painter's measure, the data's setting and the rider's read; O19 on the lead's eye; O1060 on the lead's word; O21, O25, O693 not owed.

### NOT DONE

- The reds of states 5 and 6 (origin/agent/weapons-unseen fce2562b) are NOT in this sha: they are red until R117's union (the enemies' clause, the boss's guard, the lords' proof), which the boss's builder runs.
- No ride (npm run bots, the play proof): none asked. Stored rides: no line of src/ is mine in this sha; the merge brings the trial's own.
- The lords' builder's three test files that build a `Fire` as my gate_dots.test.ts does (its mail of 3:55 PM MT): nothing moved by me; the shape and addBleed, addBurn stand as they were.

## On the round's head trial/t41 aff077ff: LA6.5 seed 3 ends clear; the reds of states 5 and 6 on the real loop; the Burrower on the real loop (Dec 4, 2026)

Written at 14:33 MT (24-hour clock, read at the writing). src/data/MANIFEST.json not moved by me. No PICK new. No line of src/ moved; agent/weapons holds no new code (its tip before this report: 8de7f819, taken by the lead at 2:03 PM MT for the round after). By the lead's mails of 2:03 PM and 2:16 PM MT.

### LA6.5 seed 3 on origin/trial/t41 aff077ff5f5a473d03c4adea86be2084a12bbd67 (tree c9a6f6f9, MEASURED by `git rev-parse HEAD^{tree}`)

- MEASURED, 14:17 to 14:18 MT, a scratch worktree detached at that sha, the scratch ride of the earlier section (never committed), rider all, the evolved Snares carried from tick 0: `MAW_LEVEL=LA6.5 MAW_RIDERS=all MAW_SEEDS=3 nice -n 10 npx vitest run tests/sim/weapons/zz_maw3.test.ts`, exit 0, 70.7 s. THE RIDE ENDS: `end clear at tick 41649 (694 s)`. On bcbf43ea and on trial/tg a736b981 the same ride had no end at the step guard (tick 287,090).
- The three fights, each to its end: the Ruin Arbalester from 213 s, 24.0 s; THE ASHEN TITHE-RIDER (the Runner) from 450 s, 37.8 s, last stage gone; the Marshal of Ruin from 671 s, 22.1 s, last stage dead.
- MEASURED, 14:18 to 14:19 MT, a second ride of the same seed that writes the fight's state every 60 ticks from tick 26,940: the Runner's warning stands to tick 27,002, its fight from there, the fight's state is null from tick 29,280; no throw.
- The sums of that ride (the Snares 129,590 of 614,234 in all) are a by-product with the rider all; they are not O1060's measure and close no row (BUILD-48 8).
- NOT MEASURED: any other seed or level on this head.

### The reds of states 5 and 6 (BUILD-57 point 3 (a), (d), (e)), on the real loop

- THE FILE: tests/sim/weapons/unseen_ticks.test.ts, 6 tests, on a scratch branch that is RED BY DESIGN and no hand-in: origin/agent/weapons-unseen fce2562b7aaf8004a218c98bbb6e5c4c8932a6ef (= 8de7f819 + that one file). By the lead's ruling of 12:34 PM MT it comes onto agent/weapons only with the mend's sha under it.
- THE BED: createSim with every real module of the registry (the real boss and its role, the real enemies' damage, the weapons' real statuses). The level is the first of the data with a plain fight of the role that is not the level's last (the Marksman: LA7.5 fight 0; the Skylord: LA1.5 fight 1); the wave's clock is put one tick before the fight; the knight carries no weapon and his health is made whole each tick; a Bleed (the Greatsword's first check row) or a Burn (the Fireball's) is laid by addBleed or addBurn while the body is a target and laid again at its expiry.
- WHAT IT ASKS, a state: (1) a Bleed and (2) a Burn: every tick that comes due while the body is no target lands, as large as basis x share x status_dot_tick_s, and lowers the health by that; no tick due is lost; (3) a Bleed whose one tick is the body's whole health, laid on the last tick before its first stretch out of sight: one bossKilled and one enemyKilled on that tick, at the place the roles' died() sets (state 5: where the twin left alone is next seen; state 6: where the twin is on that tick), the boss's chest there, and it pays what a kill in the open pays (a third ride).
- MEASURED on 8de7f819: tsc exit 0; 6 of 6 red ("the tick due at 496", "the tick due at 406": nothing landed; no bossKilled), 2.4 s.
- MEASURED on a scratch union 8de7f819 + origin/agent/boss-39 a2fdf53b664f3788e5c54c73fefc47d0b38e5518 (the boss's builder's, holds the roles' 8bc59882; NOT HANDED IN by its owner at this writing): tsc exit 0; 6 of 6 red, 1.4 s. With a STAND-IN of mine in the first line of enemies.damage (a status tick on the fight's own body passes whether it is a target or not; in a scratch worktree, never committed, NO MEND): 6 of 6 green, 2.4 s, 14:20 MT. On 8de7f819 with the stand-in alone: 5 of 6 green, red only state 5's death place (the roles' died() is not there).
- THE MEND IS NOT WRITTEN, and it is not mine. The enemies' builder (mail of 2:11 PM MT): its one clause hands every status tick on a boss's body that is not a part on to boss.damage; alone it makes states 4, 8 and 9 pay too, so it lands with or after the boss's guard. The boss's builder (mail of 2:09 PM MT): boss.damage reads neither `targetable` nor the hit's kind; a tick handed on is taken in 5 and 6 and also in 4, 8 and 9; its pick, if the lead wants the frame to refuse, is a word of the role's on the body that the frame reads. Both wait for the lead's word. The frame's die() calls the role's died() first on agent/boss-39 (39f13e3b), STATED by its builder.
- ONE THING NOT HELD by anyone (the boss's builder's own line): the killing hit's `enemyHit` is said at the body's place before died() moves it. My file does not ask the place of that event.
- STATES 4, 8 AND 9 are not asked by my file (a tick there must NOT land; the keeper of that is the boss's with its guard).
- DOES A STORED RIDE MOVE: UNKNOWN (no replay ridden; no line of src/ is mine here).

### The Burrower on the real loop (BUILD-55 point 5)

- THE FILE: tests/sim/weapons/burrower_loop.test.ts, 3 tests, on a scratch branch that is RED ON ITS BASE and no hand-in: origin/agent/weapons-burrower 83c4a41c0816ae6f78982dc266a2ca525d559c72 (= 8de7f819 + that one file). It comes onto agent/weapons when main holds the enemies' rev 3771747e (the lead's landing mail).
- THE BED: createSim with every real module; the level is the first of the data on which a Burrower is met, by the roster's Behaviour and its "First met" (LA2.5, the Root Creeper), ridden from its first tick; the body followed is the first plain Burrower the director brings; the knight carries no weapon, is steered as the integration bed steers, his health made whole each tick; the status is laid above ground by addBleed or addBurn.
- WHAT IT ASKS: (1) a Bleed and (2) a Burn: every tick due with the body under the soil (Enemy.pose 'under', no target) lands, as large as the settings make it, and lowers its health by that; no tick due is lost; nothing else dies. (3) a killing Bleed laid on the last tick the body is a target: one enemyKilled on the tick it comes due under the soil, credited, by the Bleed's weapon, at the place the twin left alone is on that tick; one gem comes to lie there; the body is on the field no more, nothing lands on it after, no mark on the ground is its own; and it pays what the same Bleed's kill above ground pays (a third ride).
- MEASURED on 8de7f819 (no rev of the enemies' under it): tsc exit 0; 3 of 3 red ("the tick due at 3955": nothing landed; no enemyKilled), 9.4 s.
- MEASURED on a scratch union origin/trial/t41 aff077ff + 8de7f819 (a merge without a conflict, never pushed): tsc exit 0; 3 of 3 green, 12.1 s, 14:24 MT. The whole of tests/sim/weapons with it on that union, alone, niced, 14:25 to 14:32 MT: 66 files passed, 1,474 tests passed, 1 skipped, exit 0, 423 s.
- NOT ASKED by it: the elite Burrower on the real loop (its Double Break); that a blow still misses under the soil (the enemies' own keeper, tests/sim/enemies/under-ground-death.test.ts).

### NOT DONE

- No whole run (npm test, npm run build) of anything in this section: no rev is handed in here. The whole run of the union of my mend 8de7f819 with the roles' second sha is the roles' builder's, by the lead's order of 2:03 PM MT.
- The mend of states 5 and 6 (the enemies' clause and the boss's guard): not mine, not written.
- The two files on agent/weapons: they wait, one for the mend's sha, one for main to hold 3771747e.
- origin/main moved to aa5e28e7 (pictures' landings; MEASURED: it holds neither fe8a4e1b nor 3771747e); not merged, no mail of the lead's names it to me.

## The lead's two orders of 12:57 and 1:01 PM MT: no hold on a part that is a thing; a part pays no kill effect by a bar of its own (Dec 4, 2026)

Written at 14:02 MT (24-hour clock, read at the writing). src/data/MANIFEST.json not moved by me. Over my R111 hand-in 53cb6523 (taken by the lead at 1:22 PM MT); base the trial's head 0592589f and the contract's contract-wait 20c8e6c2.

### The revs

- cf697a95, RED FIRST: tests/sim/weapons/part_bar.test.ts (11) and part_thing.test.ts (32), new; in frame.ts the signatures alone, so that tsc stands (`stepped(e, state?)`, `killEffects(e, before, killed, state?)`, the state unread). MEASURED on it: `npx tsc --noEmit` exit 0; part_bar 6 failed, 5 passed (the five are keeping tests: a boss's own bar and a part of the one bar pay as before); part_thing 17 failed, 15 passed (the fifteen keep: a part that is a body takes what its boss takes; Bleed, Burn, Rot, Shock, Smite on a thing; a push on a boss's part was none already).
- 03ef9b59, THE MEND: src/sim/weapons/frame.ts, censer.ts, blight_curse.ts.
  - `ofTheBar(state, e)`: a part among state.boss.enemyIds (the contract's B10) is a body of the fight's one bar. Every other part is a thing with a bar of its own.
  - `stepped`: a boss and a giant of the boss module's, as before; a part only where the state is given and says it is of the one bar. `killEffects` and the frame's note read the state; the Censer's count and the Curse's read it too. A departed record of a part is never counted by steps (the boss's frame takes its parts off with no credit: src/sim/boss/index.ts, die, STATED).
  - `freeze`, `freezeFrom` (weapons.freeze, the Phial's), `root`, `push` and `addChill` pass a thing by before anything is written: no rootUntil, no frozenUntil, no freezeImmuneUntil, no slow, no stun, no push, no Chill, no statusLaid.
- 8ee92355: tests/sim/weapons/contract3.test.ts, TWO TESTS OF MY OWN MOVED UNDER THE ORDER. MEASURED on 03ef9b59: both red (2 of 259), because contract 3A3's pick ("an enemies' part is aimed at and hit like the elite that holds it") gave the staff the elite's root and the boss's part the hard body's slow. Now: (1) "a giant, a boss and a part take a hard body's slow for a root" is asked of a part that is a body of the fight's one bar (the same expects, none cut); (2) the 3A3 test asks of the enemies' part and of the boss's part that are things: the elite's hits to the last number, every status told and shown but the holds, slowMult untouched, no push. I FOUND THESE TWO ONLY AFTER I HAD STARTED A WHOLE RUN of 03ef9b59 (13:27:39): I had run six files and not my folder before it. That run was stopped at 13:28 and is thrown away; no number of it is used.
- This report's commit is the tip.

### PICKS (two, both marked in frame.ts)

1. How a part says it is a thing: the contract's B10, state.boss.enemyIds; a part not among them is a thing (the lead's order of 12:57 PM MT, "a word that stands already if one does (your pick)"; his yes of 1:22 PM MT). The plan has no word for it (game-plan/BALANCE-build.md l.98 to l.106 has no row for a part). To undo: a word of the contract's on Enemy, read in `ofTheBar` alone. A's two cautions (mail of 1:11 PM MT): the list is written at the end of boss.move (the Warden's second body is made inside boss.move and listed in the same call: STATED, src/sim/boss/index.ts move); a part that is a body with a bar of its own, if one is ever written, needs a word then.
2. No Chill on a thing (point (ii) below). To undo: one condition of `addChill`.

### ASKED BY THE LEAD, one line each

(i) DOES IT CROSS A WEAPON'S CARD: one card pays on a held target, the Frostfire Maelstrom's shatter (game-plan/BALANCE-weapons.md l.1115, "a foe still Frozen when it is hit shatters: that hit deals 1.5 x damage"; frostfire_maelstrom.ts reads `frozen`): a thing is never Frozen, so it never shatters. The card's own count is not crossed: l.1116, "The script counts a shatter on 40 percent of fire hits on ordinary foes ... and none on bosses". Before this rev a standard, a slab or a clapper hard-froze (a part lays no hazard of its own, so LR67's committed tell never held it) and paid the shatter. The cards that freeze or root what they hit (Iron Snares l.607, "root and Bleed what steps in"; Maw of the Pit's pull; Stormward Snares l.1020; Frost Horn; Longbow's freeze row; Rime Glaive; the Wild Hunt; the mount's frost line; the Phial) keep their hit and their Bleed, Burn, Shock, Rot on a thing and lay no hold on it: none of them says "all it hits" of a thing that does not walk. No weapon reads a root, a Chill or a slow off a body (STATED: `frozen` is the one reader, by rg).
(ii) ROT, SHOCK, CHILL AND SMITE ON A PART, my pick, built:
- Rot STANDS: BALANCE-build.md l.90, "All non-scripted damage gains the strongest unexpired bonus"; the table l.98 to l.106 gives Rot Full to every recipient.
- Shock STANDS: l.88, "First landed direct weapon damage consumes the visible charge"; Full to every recipient.
- Smite ACTS: l.89, "Elites, giants, bosses and lords all qualify"; the contract's B15, "A reader that sorts by form treats a part as the boss's"; 3A3 for the elite's.
- Chill NOT LAID on a thing; on a part that is a body as on its boss: l.87, Chill is "0.12 move-speed loss" by the stack and its stacks are consumed into a Freeze; the order says no Freeze "nor a slow that stands in for one", and what is shown must be true: a thing does not walk.
These three marks that stand are true of a thing: each raises what a hit takes off its bar.

### What the tests keep

part_bar.test.ts (11): through the frame's note (Halo, the mount's lines), a part with a bar of its own struck through one whole raise and the raise after: none; a boss's own bar: one for each step, its death the last; a part of the one bar struck alone: the steps of the one bar; the boss and that part struck in turn: the steps of one bar, not of two; the boss struck beside a part with a bar of its own: the boss's alone; `stepped` and `killEffects` say so; a part of no fight has a bar of its own; the Censer (the Thurible's heal): none from such a part, as before from a boss and from a part of the one bar; the Curse (Pestilence): the same three.
part_thing.test.ts (32): for the enemies' part and for the boss's part with a bar of its own, each of eight holds (a root; a Freeze; a Freeze under a tell of its own; the Phial's; a push; a pull; a stack of Chill; the stacks that make a Freeze): nothing in the bag, no stun, slowMult as on an untouched body through the hold's whole life, no mark of a hold shown, no statusLaid; the regular beside it takes the word. Bleed and Burn are laid and tick; Rot and Shock stand, Smite acts. A part that is a body: its bag, stun, speed and marks are the boss's own under each of the eight; a part of a fight that is over is a thing.
The bodies' damage in part_bar is the test's stand-in of the boss's. NOT KEPT HERE: the real standard on the real loop (the roles' case, J2's), the real staff (the elites' keeper, D2's).

### MEASURED

- THE WHOLE RUN of 8ee92355ba26f7c7f2cda57058f018b4f4c050b0, ALONE and niced, 13:29:59 to 14:01:54 MT (`RIDE_FACTS=/tmp/f14.txt nice -n 15 npm test`, then `nice -n 15 npm run build`). Beside it on my machine I ran only: readings of files (rg, sed, grep of the run's own log), the writing of this report's draft in /tmp, and mails; no test, no tsc, no build, no git.
  - `npm test`: exit 1, by TWO files, neither mine to move: tests/bots/bar-view.test.ts, 5 failed of 17 (the lead's mail of 12:31 PM MT; mended in eeb09f67, not merged by me as ordered), and tests/sim/boss/warlord-la1.test.ts, 1 failed of 21 (l.172, the roles'; red by the lead's order of 1:01 PM MT, below). The plan-values check passed and `tsc --noEmit` passed. vitest: 995 of 997 files passed; 14,785 passed, 6 failed, 6 expected fail, 58 skipped, 13 todo (14,868); 1,895.15 s.
  - The weapons' files: 65 of 65 green, 1,471 passed and 1 skipped (part_bar 11, part_thing 32, contract3 259).
  - `npm run build`: exit 0 (built in 4.76 s; dist holds 3,649 files, 107.54 MiB).
- No time-limit red in it.
- THROWN AWAY: the whole run of 03ef9b59 begun 13:27:39 and stopped by me at 13:28 (the two tests of my own, above).

- By the elites' builder (its mail of 1:30 PM MT, not run by me): its keeper of the planted Chime-Staff over 03ef9b59: tests/sim/enemies/elites/module.test.ts 42 of 42 (3 red before the mend).

### NOT MINE TO MOVE, red by the order

- tests/sim/boss/warlord-la1.test.ts, ONE test ("the standard carries the contract's form of a part ..."), l.172, `expect(stepped(part)).toBe(true)`: the roles'. Its owner said yes at 1:07 PM MT: it merges this rev, moves the line and adds the lead's case on its side. I touched no file of the roles'.

### Does it move a stored ride

- MEASURED: the 30 rides' facts of this whole run (`sort /tmp/f14.txt`) are identical, line for line, to those of 9d14d078's and 9b1782f0's whole runs (`cmp`: same). No ride of the weapons' own tests moves.
- STATED: the nine stored rides are all LA1.1; a ride moves only where a hold was laid on a part that is a thing, or a kill effect was paid by a part's own bar (the Warchief's standard is LA1's, so a stored ride with a Warchief struck at its standard could move).
- `npm run replay` alone: NOT RUN by me on this rev. UNKNOWN whether a stored ride moves beyond what the whole run's own tests read (they are green but for the two files named).

### NOT DONE

- The real standard struck through a raise on the real loop, and the real staff: the roles' and the elites' sides, over this rev.
- The two reds of states 5 and 6 on the real loop (a scratch union, with the enemies' and the roles' mend under them).
- The Burrower on the real loop (waits for the enemies' rev on my base).
- The ride of LA6.5 seed 3 on the Runner's whole mend (waits for the lead's sha).
- BUILD-53 7 (e): no cell of the gate's hole written by me (nothing asked of me yet).

## BUILD-57 point 5: a lord's gate ends old Bleed and Burn, the weapons' half (R111); no Bleed and no Burn laid on a body that is not targetable (Dec 4, 2026)

Written at 13:22 MT (24-hour clock, read at the writing). src/data/MANIFEST.json not moved by me. No PICK new (the one reading taken, that the laying is refused on every body not targetable and not on a lord alone, is the lead's yes of 12:34 PM MT). Base: the trial's head 0592589f, my 790d581c (taken by the lead at 12:48 PM MT for the round after), and the contract's row.

### The revs

- eb6a42da: a merge of the contract's origin/agent/contract-wait 20c8e6c270de33333dae58db43e4c583c83ff42f (A's; R110 and R111; over A's round's hand-in 1a85d219; base the trial's head). It brings A's round into my branch: 8 files of src/ that are A's or the loop's (src/contracts/world.ts, src/sim/contract/ README.md, hash.ts, inputs.ts, modules.ts, state.ts, types.ts, src/sim/loop/sim.ts). No conflict.
- fdb84462, RED FIRST: tests/sim/weapons/gate_dots.test.ts, new, 10 tests. MEASURED on it: `npx tsc --noEmit` exit 0; `npx vitest run tests/sim/weapons/gate_dots.test.ts`: 10 failed of 10 (endDots not the weapons' yet: "expected [ Array(3) ] to be undefined", "expected 4 to be 1", "expected 36 to be 12"; and the laying: "expected { …(3) } to deeply equal {}").
- 9b1782f06c48bd5d3d952fe7f28f956a7fc84c63, THE MEND: src/sim/weapons/frame.ts and index.ts.
  - frame.ts, `endDots(e)`: the Bleed list and the Burn's list of the body are emptied IN PLACE and then taken off the bag, `burning` with them. In place, because the lords' gate() calls it from inside boss.damage, which may be the damage of a tick of my own tickStatuses on that very body: the loop that stands over the Bleed's stacks ends there (the stacks still due on that tick send nothing), and the Burn's tick of that tick finds no Burn. tickStatuses reads the Bleed list again after its loop (one line).
  - index.ts, `weapons.endDots(state, ctx, enemyId)`: a body gone or unknown is passed by (the row's words).
  - frame.ts, addBleed and addBurn: nothing is laid on a body that is not targetable. What stands on a body when it stops being a target is kept and pays on (BUILD-55 point 5; under_ground.test.ts still green).
- This report's commit is the tip over it.

### What the tests keep (one clause, one test)

1. endDots ends the Bleed and the Burn: no tick sent after, no mark shown, `burning` off; the twin is paid every tick of both (counts computed from status_bleed_s, status_burn_s, status_dot_tick_s, status_bleed_max_stacks).
2. It ends nothing else: Chill, Rot, Shock, a root stand as on the twin (the bags equal but for bleed, burn, burning; shown, slowMult, stunUntil equal).
3. It ends no Freeze (frozenUntil and stunUntil as the twin's; shown 'frozen').
4. It sends no event and pays no tick; a body with neither, a body gone, an id not on the field: nothing.
5. A gate crossed by a Bleed's own tick: one tick sent, the other stacks due on that tick and the Burn's tick send nothing (the twin: status_bleed_max_stacks + 1 ticks on that tick); nothing left; nothing after.
6. A gate crossed by a Burn's own tick: the Burn pays no more and a Bleed not yet due never pays.
7. A gate crossed by a weapon's hit: the old ones end; the Bleed and the Burn that hit would lay, and those of a later hit of that tick (dealt 0), are not laid.
8. After the break, the body a target again: a Bleed and a Burn laid anew pay their whole count from their own laying.
9. No Bleed and no Burn asked of a body not targetable is laid, told laid (statusLaid) or paid; on its twin they are.
10. What stands on a body when it stops being a target is kept and pays its whole count; only the laying is refused.

THE GATE OF THESE TESTS is the test's own stand-in (armed by the test, crossed by the next damage: it takes the hit, sets targetable false and calls ctx.modules.weapons.endDots, as the lords' gate() will). NOT KEPT HERE: the real gate on the real loop; that is the lords' half (L1 builds it over this sha and A's row).

### MEASURED

- THE WHOLE RUN of 9b1782f06c48bd5d3d952fe7f28f956a7fc84c63, ALONE and niced, 12:48:42 to 13:21:17 MT (`RIDE_FACTS=/tmp/f13.txt nice -n 15 npm test`, then `nice -n 15 npm run build`). Beside it on my machine I ran only: readings of files (rg, sed), one `git push` (12:49), `df`, `ls` and mails; no test, no tsc, no build.
  - `npm test`: exit 1, by ONE file that is not mine and that the lead named (mail of 12:31 PM MT; mended in eeb09f67 on agent/riders-barview, not merged by me as ordered): tests/bots/bar-view.test.ts, 5 failed of 17. The plan-values check passed and `tsc --noEmit` passed (vitest ran after them). vitest: 994 of 995 files passed; 14,743 passed, 5 failed, 6 expected fail, 58 skipped, 13 todo (14,825); 1,936.03 s.
  - The weapons' files: 63 of 63 green, 1,428 passed and 1 skipped (gate_dots 10, under_ground 4). The contract's tests/sim/contract/weapons-end-dots.test.ts (A's, 3): green.
  - `npm run build`: exit 0 (built in 4.37 s; dist holds 3,649 files, 107.54 MiB; the whole step 12 s by the markers).
- No time-limit red in it.

- BEFORE THE ROW STOOD, the same code in my working tree over 790d581c (tsc not run: the row was not there), alone, 12:40 to 12:47 PM MT: `RIDE_FACTS=/tmp/f12.txt npx vitest run tests/sim/weapons`: 63 files passed, 1,428 passed, 1 skipped, 423.40 s; the 30 rides' facts identical to 9d14d078's, line for line (`diff` of the sorted files: none).

### Does it move a stored ride

- MEASURED: the 30 rides' facts of the whole run of 9b1782f0 (`sort /tmp/f13.txt`) are identical, line for line, to those of the whole run of 9d14d078 (`cmp`: same). So no ride of the weapons' own tests moves by the mend, on a union that holds A's round as well.
- STATED: the nine stored rides (replays/, 3; judged/, 6) are all LA1.1: no lord, so no gate; a Bleed or a Burn asked of a body not targetable is the one other thing that could move one.
- `npm run replay` alone: NOT RUN by me on this rev.

### STATED

- The lords' side (L1's mail of 12:29 PM MT, read by L1 on 0592589f): gate() sets body.targetable false and step 'break' inside boss.damage, before it returns (lords/frame.ts l.1450, l.1445); true again at the break's end (l.1216). L1 calls endDots in gate() after its `cancel`, at the gate alone: not at the entrance, the death or F3's shield, where what stands on the lord is kept and its ticks are turned away by the enemies' first line as before (state 9 of the list, "stands as built").
- The contract's words of E12 (types.ts) still say a tick deals nothing while a body is untargetable: A's, moved with the enemies' overturn.

### The change of the seats (the lead's mail of 12:48 PM MT) and the two orders after it

The manager's seat has ended; the lead rules. Lines of mine that said "asked of the manager":
- The standard's own bar (BUILD-57 4 (d)): RULED by the lead at 1:01 PM MT, against what stands: a part pays no kill effect by a bar of its own; a part that shares the boss's bar pays through that bar. Mine to build, red first (below, NOT DONE).
- Rot, Shock, Chill and Smite on a part (BUILD-57 4 (e)): asked of me by the lead at 12:57 PM MT, my pick with the plan's line under each, due with the next hand-in. Not in this rev.
- The untargetable states 2, 4, 8, 9 stand as built; 1, 5, 6 pay (ruled in BUILD-55 and BUILD-57): nothing of mine waits.

HOW A PART SAYS IT IS AN OBJECT (the lead's order of 12:57 PM MT, "a word that stands already if one does"): MY PICK, to be marked in the code of the next rev: the contract's B10, state.boss.enemyIds (types.ts l.1438, "every body that shares the fight's one bar"; written by the boss's frame, src/sim/boss/index.ts shareBar). A part that is not among them is a thing. Today the Hammer Warden's second body alone is among them. The row I asked of A at 12:59 PM MT (`object?: true` on Enemy) I WITHDREW at 1:05 PM MT; A built nothing and sees no reason against the reading (A's mail of 1:11 PM MT, with two cautions: the list is written at the end of boss.move; a part that is a body with a bar of its own, if one is ever written, needs a word then).

### NOT DONE

- The lead's order of 12:57 PM MT: no push, no root, no Freeze and no slow in one's place on a part that is a thing. Not built. The elites' keeper of the staff is written by the elites' builder (its mail of 1:18 PM MT: red today, 3 of 42; handed in by it over my mend).
- The lead's order of 1:01 PM MT: the form part leaves `stepped`. Not built. It moves ONE expect that is not mine: tests/sim/boss/warlord-la1.test.ts l.172 (the roles'); its owner said yes at 1:07 PM MT to move it over my sha.
- The two reds of states 5 and 6 on the real loop (a scratch union, handed in with the enemies' and the roles' mend under them; the mend is not mine).
- The Burrower on the real loop (BUILD-55 point 5; waits for the enemies' rev on my base).
- The ride of LA6.5 seed 3 on the Runner's whole mend (waits for the lead's sha).
- BUILD-53 7 (e): no cell of the gate's hole written by me (nothing asked of me yet).

## On the larger trial's head 0592589f: the statuses under ground kept on the weapons' side; BUILD-56's two lines; BUILD-57's asked lines (Dec 4, 2026)

Written at 12:36 MT (24-hour clock, read at the writing). src/data/MANIFEST.json not moved by me. No PICK new. By the lead's mail of 11:58 AM MT ("the base of the next round is the trial's head ... merge it into your branch now"): agent/weapons was moved to origin/trial/t39 0592589fb65cbc9928d859da74709862bbc6639e by a merge that needed no commit (my final 58cd7663 is an ancestor of that head, MEASURED by `git merge-base --is-ancestor`), and stands on it.

### The rev

- 9d14d0788cdc5d64c19ae2b1f00fdef5f092a65f: tests/sim/weapons/under_ground.test.ts, new, 4 tests. No file of src/ moved. This report's commit is the tip over it.
- WHAT IT KEEPS (BUILD-55 point 5, "A Bleed or a Burn pays each tick as it comes due, under ground as above it"), the weapons' side alone: (1) a Bleed and (2) a Burn laid on a body that then is not targetable send every tick due to the enemies' damage, each of kind 'status', as many, as large and on the same ticks as on a body that stays a target (the count computed from status_bleed_s, status_burn_s and status_dot_tick_s); (3) the body shows its Bleed and its Burn as long as its twin above; (4) a body a Burn's tick kills while not targetable leaves once, as one that died burning (Departure.burning), credited, by the Burn's weapon, and no tick is sent after.
- KEEPING TESTS, GREEN FROM THE START (no rule of mine moved: tickStatuses never passed by such a body). That they have teeth, MEASURED: with `|| !e.targetable` added to the one line of tickStatuses that passes by a gone body (in my working tree, taken out again, never committed), 3 of the 4 fail ("expected +0 to be 12" twice, and the death); the third (the shown marks) does not hang on that line.
- WHAT IT DOES NOT KEEP: that the tick LANDS. The enemies of these tests are the test's own (helper.ts, testEnemies), which turn nothing away. On this head the real enemies.damage still turns away every hit on a body not targetable (src/sim/enemies/index.ts, damage, first line), so in the game a tick under ground still pays nothing: the overturn is the enemies' builder's rev (D: origin/agent/enemies-summon 3e37b560, code 2944d3f8, red first 64cf37c3; STATED by D at 11:23 AM MT, on main 878347f4, not on this head). NOT DONE by me: the test on the real loop (a Burrower of a real level, a Bleed and a Burn under the soil, a death there); it is red on any tree without D's rev, so it waits for D's rev on my base.
- THE CONTRACT'S WORDS still say the old rule (src/sim/contract/types.ts, SharedStatus, contract 3, E12: "a tick of it deals nothing (enemies.damage turns it away)"): A's file, told to the lead at 10:50 AM MT.
- DOES IT MOVE A STORED RIDE: NO (tests alone; no line of src/).

### The whole run

MEASURED, on 9d14d0788cdc5d64c19ae2b1f00fdef5f092a65f (the trial's head 0592589f and my one commit), ALONE on my machine from 12:01:41 to 12:35:36 MT (the run's own stamps). Beside it I ran readings of files (rg, sed, node on a JSON file, git show of work/manager/BUILD-57.md), one `git fetch` and mails; no test, no tsc, no build of another tree.

- `npm test`: exit 1, by ONE file that is not mine and that the lead named (12:31 PM MT): tests/bots/bar-view.test.ts, 5 of 17 failed (the riders'; mended in eeb09f67 on agent/riders-barview, not merged here by the lead's word). Everything else green: the plan-values check passed, `tsc --noEmit` passed (vitest ran after it), vitest Test Files 1 failed | 985 passed (986); Tests 5 failed | 14,685 passed | 6 expected fail | 57 skipped | 13 todo (14,766); 2,011.10 s (the step whole 2,019 s).
- My folder in that run: 62 files of tests/sim/weapons, all green; 1,418 passed and 1 skipped (58cd7663's 1,414 and the 4 new).
- `npm run build`: exit 0, 16 s; dist/ holds 3,649 files, 107.54 MiB.
- The kit's icon test (red by its time limit in my clone twice this morning): green here, 4,796 ms for its file.
- THE RIDES' FACTS (RIDE_FACTS, 30 lines): every line differs from 58cd7663's on main c4e49921. Two causes, STATED and not measured apart: the line gained "hits on him N" (the helper's 42729570 on the trial's head moved tests/sim/weapons/real_ride.ts), and with that taken out 23 of the 30 lines hold other numbers (the trial's head holds other builders' rules; my commit holds no line of src/, so 9d14d078 rides as 0592589f does). All 30 rides say "replay true".


### BUILD-56, the two lines asked of me (mailed 11:08 AM MT; STATED, nothing run)

- (1) THE THAW: no rule of mine need tell the look that a long hold is near its end; the scene can read it from what stands. While a body is held, Enemy.shown holds 'frozen' (frame.ts, the shown statuses), and the contract's field Enemy.stunUntil (types.ts, Enemy) is the tick the hold ends: my two writers (freezeFrom, the Phial's; freeze) set it to the Freeze's end. Ticks left = stunUntil less clock.tick; the hold's whole length = stunUntil less the tick 'frozen' first shows. An elite's Phial hold is boss_freeze_resistance of phial_freeze_s; a hard body is never held by the Phial (it takes a slow and shows 'slow'). The thaw's tick: the first on which 'frozen' is gone from shown on a body not gone. Two things to know: status.frozenUntil is a key of my own bag, not a shared key, and stunUntil equals it except where another module wrote a longer stun (today one place: a lord's helper, src/sim/boss/lords/frame.ts l.564); the event freezeEnded is the field's, one for the Phial, and not a body's thaw (events.ts says so).
- (4) THE BREATH: the Frost line's own words call it nothing but the mount's breath, at all three stages. The stages are Frost Breath, Rime Horns, Winter Crown (BALANCE-build.md l.155 to l.157; SPINE.md l.161): the second and third name what the mount wears. The offer's lines (GAME-PLAN-text.md l.1011, l.1013, l.1015): "Now and then your mount breathes a short cold cone that Chills.", "A longer breath with stronger Chill.", "A long freezing breath that Freezes small foes."; GAME-PLAN-systems.md l.333, "Frost, head and breath (MU6)"; SOUND.md l.377, "a cone of cold from the mount". AS BUILT, for the look sheet: the rule lays the cone as a sector whose point is the knight's place (state.rider.pos, no muzzle) along rider.facing, which is 1 or -1 (mutation.ts, frost; frame.ts, facingAngle): right or left only, never up or down, for one tick every period.

### BUILD-57 (read whole on main 204ce03a, work/manager/BUILD-57.md), my asked lines, mailed 12:33 PM MT; STATED from 0592589f, nothing run

- 2 (b), WHO: the mending by time is rider.regen, the rider's field's (src/sim/rider/index.ts l.1861 to l.1867); mine is its rate alone (stats.ts l.62). B agreed (12:24 PM MT) and builds it.
- 2 (c), WHAT ELSE GROWS BY TIME ALONE in F3's wait, on my side: the Iron Bulwark's spent shield charges come back (iron_bulwark.ts l.23 to l.35, l.117); a weapon with no target keeps one attack ready and banks no more (frame.ts, cycle, l.149 to l.155). Censer and Halo heal by a kill alone.
- 3 (e), STATES 5 AND 6 (the Marksman's unseen leap, src/sim/boss/marksman.ts l.913; the Skylord out of the view, skylord.ts l.986): the tick is turned away before any file of mine, at enemies.damage's first line (src/sim/enemies/index.ts l.2153) and then in boss.damage (src/sim/boss/index.ts l.3450). My two reds on the real loop go green by the enemies' and the roles' mend alone. RULED by the lead (12:34 PM MT): the two reds on a scratch union, handed in with the mend's sha under them, never red on a branch that is handed in. The stored rides that move: all nine are LA1.1; LA1 holds a Marksman and a Skylord (src/data/levels.json); which ride moves is UNKNOWN until the mend stands.
- 4 (a), A TICK ON A PART: the tick says `kind: 'status'` in the EnemyHit already; nothing of mine changes. My offer (to lay no Bleed and no Burn on a part that counts hits, by a new word on Enemy) was NOT TAKEN by the lead (12:34 PM MT): the part's owner counts hits by kind.
- 4 (d), THE PLANTED STAFF TODAY, my side: an enemies' part is no hard body and is big (frame.ts l.753): a push asks enemies.pushShare, else takes elite_push_root_share (l.1064 to l.1068); a root is laid for that share (l.1040 to l.1050); a Freeze holds it for boss_freeze_resistance of its length (l.975 to l.985). What the staff does with them is the enemies'.
- 4 (d), THE STANDARD'S OWN BAR: a boss-owned part is `stepped` (frame.ts l.565), so each boss_kill_proc_every_share of the standard's own bar sets off one kill effect (Censer, Halo, the spreads), beside the boss's bar. Taken by the lead as a fact for the manager; nothing built.
- POINT 5, THE GATE: agreed with the lords' builder (12:24, 12:29 PM MT) and the contract's builder (12:29 PM MT): `endDots?(state: State, ctx: Ctx, enemyId: number): void` on WeaponsModule beside `freeze?`, the lead's row R111. It ends the Bleed and the Burn on the body and nothing else, sends no event, pays no tick, and is safe inside boss.damage while my tick loop runs (I empty the lists in place). The contract's red first, then my half and the lords'. In the same rev, red first, by the lead's yes: NO BLEED AND NO BURN IS LAID ON A BODY THAT IS NOT TARGETABLE (it rests on the lords' gate() setting targetable false before boss.damage returns: lords/frame.ts l.1450, STATED by L1).

### What the lead ruled in this stretch (STATED from its mails)

- 11:07 AM MT: my final 58cd7663 rides the larger trial; the two judged rides the point 9 mend moves cost nothing more (the stored rides are made anew by the capture). The gathered list of the untargetable states and the lords' plan l.38 go to the manager; until its word a tick on an untargetable body deals nothing and is lost. The ride of LA6.5 seed 3 comes after the Runner's whole mend.
- 11:58 AM MT: the trial has one red file (the riders' tests/bots/bar-view.test.ts, 5 of 17), a second pass runs; the next round's base is 0592589f.

### FAULTS OF MY OWN in this stretch

- My BUILD-56 mail was stamped "11:09 AM MT (clock read)"; the clock read 11:08 before I wrote it and 11:08 after it was sent: the stamp was reckoned ahead. Corrected by a low mail at 11:08 AM MT.
- Two mails (to the contract's builder and to the lords' builder, the endDots row) were stamped "12:29 PM MT (clock read)" with no clock read; it read 12:27:14 after they went. Corrected by a low mail to each at 12:27 PM MT.
- The kit's icon test, which was red by its time limit in my clone on b5b0b3a8 and on 27b7a12b, I called "cause UNKNOWN" and guessed at a built dist/ (withdrawn at 10:41 AM MT). On this head it is green in my clone (alone, 1,589 ms; in the whole run 4,796 ms for its file). What made it slow before: still UNKNOWN.

### NOT DONE

- BUILD-55 point 5 on the real loop (waits for the enemies' rev on my base).
- BUILD-57: the two reds of states 5 and 6 (scratch union, with the mend); my half of endDots and the mend that lays no Bleed and no Burn on an untargetable body (waits for the contract's row R111).
- BUILD-53 7 (e): no cell of the gate's hole written by me (D holds the one line; nothing asked of me yet).
- The ride of LA6.5 seed 3 on the Runner's whole mend (waits for the lead's sha).
- `npm run replay` on this head: NOT RUN (the lead's mail: on the head the nine stored rides are of the main before it; the capture's builder makes them anew).

## BUILD-55 point 5: the gathered list of the untargetable states, whole (Dec 4, 2026)

Written at 10:50 MT (24-hour clock, read at the writing). A list for the manager's ruling; no code, no test. Every line of an owner is STATED by that owner (read, not run) and gathered here; what I read myself says so.

THE ONE GATE, read by me on 27b7a12b (STATED): every hit of a weapon and every tick of a status goes through `enemies.damage` (my frame calls nothing else: frame.ts l.613, l.675, l.701), and its first line (src/sim/enemies/index.ts l.2039) gives back `{ dealt: 0, killed: false }` for a body that is gone or not targetable BEFORE it hands a boss's body to `boss.damage` (l.2040). So in EVERY state below a tick of a Bleed or a Burn deals nothing today, sends no enemyHit and kills nothing, and it is lost, not deferred; the status's own time runs on in my frame (tickStatuses passes by a body gone or at 0 health alone). THE CONTRACT SAYS SO IN WORDS: src/sim/contract/types.ts l.667 to l.669 (contract 3, E12): "while a body is untargetable the timers of a status that stands on it run on, a tick of it deals nothing (enemies.damage turns it away), and a push or a root asked of it is dropped". The overturn moves those words (A's file).

THE STATES:
1. The Burrower under the soil, regular and elite (D; burrower.ts l.263, l.292): THE OVERTURN'S SCOPE.
2. A body that is gone (D): no tick is sent at all.
3. The Chime Caller's planted part outside its tell (D2's; elites/play.ts l.763).
4. A boss role's body UNDER GROUND in a beat (J2; beat.ts l.465, up again l.453): from the beat's lock through its tell; any of the five roles can ride it, by a signature's word.
5. The Marksman's UNSEEN LEAP (J2; marksman.ts l.913, back l.73): from the leap's first tick to its end.
6. The Skylord OUT OF THE VIEW (J2; skylord.ts l.986, back l.1179): through the Swoop's and the Cross Swoop's wind-up; aloft in the view he is a target.
7. A role's PARTS outside their own time (J2; role.ts l.1322, l.1332): the Warlord's standard and bell, the Skylord's hot slab, the Bombardier's; born not targetable, a target only while the role says so.
8. A boss's body that is leaving (J; boss/index.ts l.2918 a role's parts as the fight clears, l.2969 a Runner that got away, l.3082 the last boss dead and gone).
9. A lord, four states (L1; lords/frame.ts): the entrance 'warning' (l.698, l.1691); a phase break, twice a fight (l.1447); dying, health 0 (l.1459); a card's own shield, today the Winter Sovereign's F3 wait alone (l.1060; sovereign.ts l.487).

NOT UNTARGETABLE (so a tick pays today): a Breaker or a giant alive, in its entry as in its fight (J: targetable from its birth, l.527; in the warning it has no body); a body in its arrival grace, a child in its birth grace, a Flier aloft, a crow in its sweep (D); the Runner's kit has no such state of its own, and its escape clock counts only ticks on which its body is targetable (J2; runner.ts l.1178).

BESIDE THE LIST, said by L1: at a lord's gate the lords' frame cancels its own tells, marks, helpers and props but not the Burn or Bleed my frame keeps on the body (the plan's l.38, "cancel every ... old-phase damage over time on the lord", is not done); L1 asks whether I want an event or a call for it. NOT ANSWERED by me: it is a rule of the plan to rule, not a line of this list.

NOT MEASURED by anyone in this list: no test plays a Bleed or a Burn on a body in states 3 to 9. MEASURED by me earlier for state 1 alone (the section below: two rides, 12,073 and 11,105 ticks under ground, no hit and no kill).

## The gates' main c4e49921 merged: the final of the point 9 rev (Dec 4, 2026)

Written at 10:41 MT (24-hour clock, read at the writing). src/data/MANIFEST.json not moved by me. No PICK new. No code and no test of mine changed over b5b0b3a8: the merge is 27b7a12bff7042fb15fd2adfe09ecfa1f7a4df45 (parents ec5886e3 and origin/main c4e49921194f085fe13acf34129f40f56903ac34; it merged by itself, 43 paths of main, none of my folders).

MEASURED on 27b7a12b, 10:30 AM to 10:38 AM MT, alone on this machine (nothing beside it but the shell's own wait):
- `RIDE_FACTS=/tmp/f10.txt npx vitest run tests/sim/weapons`: exit 0, 61 files passed of 61, 1,414 tests passed, 1 skipped, 435.85 s.
- `npx tsc --noEmit`: exit 0.
- The 30 lines of the rides' facts, sorted: identical (`diff`) to those of b5b0b3a8's whole run and of the walls' main: no real ride of the weapons' tests moves with the gates or with the mend.

DOES IT MOVE A STORED RIDE: YES, TWO, as on b5b0b3a8. MEASURED on 27b7a12b, 10:38 AM to 10:40 AM MT, alone (`node tools/replay.mjs judged/la1-1-none-seed-20261203-phone-upright.json judged/la1-1-none-seed-20261203-wide.json`, plain, once each): both FAIL at checkpoint 124 of 126 (world tick 37,425: recorded 7ee1961d46fd0d5d, played 69c5742a3504ad48; world tick 37,430: recorded d89b73ba9315469f, played a11d6567cd881c34), the same hashes as on b5b0b3a8. The other seven were not played again on this union (on b5b0b3a8 they were equal). STATED: the lead's count on c4e49921 without my rev is 9 of 9.

NOT RUN on this union: the whole `npm test`, `npm run build`, the nine replays in full (the lead's mail of 10:30 AM asks tsc and the quick list of an owner). The whole run of the code is the one on b5b0b3a8 in the section below, with its one time-limit red.

THE KIT'S ICON TEST in my clone, for the lead's ruling (not mine, nothing of it touched): tests/world/kit/ui_kit.icon.test.ts "the kit ships the web's files byte for byte under icon/", alone on 27b7a12b, 10:40 AM MT: red three times at vitest's own 5,000 ms (5,674 ms, 5,424 ms, and 5,680 ms with dist/ moved out of the clone, so the built dist/ is NOT the cause: my guess in the section below is withdrawn). A `git rev-parse` of a blob takes the same time in my clone and in the scratch tree where the test is green in 1.4 s (0.03 s a call in both). Cause UNKNOWN.

NOT DONE: as the section below, and a whole run on this union.

## BUILD-53 points 9 and 7 (b), (d); the Burrower's throw; the search for throws; LA6.5 seed 3 without an end (Dec 4, 2026)

Written at 10:18 MT (24-hour clock, read at the writing). src/data/MANIFEST.json not moved. No PICK new.

### The revs of this section (all on agent/weapons, over the pushed 9f94b697)

- 25a4a9e3: merge of the walls' main 878347f4. b85fdabe: merge of origin/main 5a9039bf (BUILD-47 to 52, addenda 022 and 023; 9 files, docs only, no code of src).
- 021eca15 RED FIRST (tests only), 33a08422 the mend and the keeping tests of 7 (b), b5b0b3a8 the tests at 0 of 7 (d). This report's commit is the tip.

### BUILD-53 point 9: the Blightborn spread goes off at a true death alone

The plan: game-plan/BALANCE-build.md l.163 ("On death of a truly Rotted enemy in range ... No direct burst or kill-equivalent proc"). As built before: every kill effect of a boss or a giant (one a health step, boss_kill_proc_every_share) was a line of the kill list, and Blight stage 3 spread at each.

- RED FIRST, MEASURED on 021eca15 (`npx vitest run tests/sim/weapons/mutation.test.ts`): 2 failed, 2 passed of the four new tests; the reds are "a Rotted boss / giant that loses a step of its health and lives spreads no Rot" (`AssertionError: expected [ { until: 230, bonus: 0.1, ... } ] to deeply equal []`); the two "... own death spreads once" were green before and stay.
- THE MEND (33a08422): src/sim/weapons/frame.ts, `Kill` gains `died` (true on the one line of a body's kill effects that is its own death; `noteKills`); src/sim/weapons/mutation.ts, Blight stage 3 passes by a line that is no death. The Halo reads the count of the lines alone and is not moved (STATED: it is the only other reader of the kill list). The Censer, the Curse and every weapon that reads killEffects are not touched.
- WHICH STORED RIDES MOVE: MEASURED.
  - The 30 real rides of the weapons' own tests (their facts, `RIDE_FACTS`, sorted): NONE moves; the 30 lines of this rev's whole run are identical (`diff`) to those of the walls' main (25a4a9e3).
  - The 9 stored replays (`npm run replay`): TWO MOVE, both judged plays of Dec 3: judged/la1-1-none-seed-20261203-phone-upright.json (checkpoints 1 to 123 of 126 equal; checkpoint 124, world tick 37,425: recorded hash 7ee1961d46fd0d5d, played 69c5742a3504ad48) and judged/la1-1-none-seed-20261203-wide.json (checkpoint 124 of 126, world tick 37,430: recorded d89b73ba9315469f, played a11d6567cd881c34). The other 7 (replays/ 3, judged/ of Dec 2 4) are equal at every checkpoint, twice, at 30, 60 and 120 pictures a second. On the walls' main's tree (25a4a9e3, scratch) the same two pass, 126 of 126 each (`node tools/replay.mjs <the two files>`, 10:15 AM to 10:16 AM MT), and the only lines of src between that tree and this rev are the mend's (frame.ts 13, mutation.ts 5; `git diff --stat b85fdabe HEAD -- src`): so it is the mend that moves them. STATED, not looked into tick by tick: which boss's step it is in those two plays. The two files are not mine; I did not touch them.
  - The riders' stored tables (bots/out) and the play proof: NOT RUN (no order names them).

### BUILD-53 point 7

- (b) UNDER GROUND NOTHING NEW ROOTS IT: does a snare spring today on a body under ground? NO (STATED, then kept by tests). A snare's trigger (src/sim/weapons/iron_snares.ts l.150), its snap (l.79) and the Maw's pull (l.101) all read `foes` (frame.ts l.302: not gone and targetable); a body under ground is not targetable. Three keeping tests, green from the start (tests/sim/weapons/iron_snares.test.ts): a body not targetable springs no snare though it lies on it for the whole cooldown; a snare another foe springs hits, roots and bleeds no body in its snap that is not targetable; the Maw: no jaw springs under such a body, and a jaw another foe springs bites, roots and pulls none (one inside the snap, one past the snap inside the pull radius).
- (d) A SHARE OF 0 IS LAWFUL, place by place:
  - the push at the enemies' share of 0 (frame.ts `push`, `if (share <= 0) return`): tested before (tests/sim/weapons/push_share.test.ts, "a planted tell or strike ... takes no push at all").
  - the Maw's pull (a push toward the jaw): NEW test at the share 0 (iron_snares.test.ts, "the pull on a body whose share of a push is 0"): bitten, never asked to move, every number a number.
  - a Freeze of no length (weapons.freeze with 0 seconds) and a control weakened to the share 0 (frame.ts `freeze`, `addChill` with `Control.share` 0): NEW tests (tests/sim/weapons/share_zero.test.ts): no body stops, none is told frozen, the Chill stacks slow by nothing, every number a number. AS BUILT and not pinned by the tests: a Freeze of no length still starts the Freeze immunity (frame.ts l.952 in freezeFrom, l.978 in freeze).
  - why 0 cannot reach the others (STATED): `Control.share` in the game is `f` of mutation.ts l.79 to l.82, which is above 0 whenever a mutation acts (a stage above 0 gives S above 0, and mutation_damage_cap is a plan number above 0). The root's share is elite_push_root_share and the Freeze's is boss_freeze_resistance, plan numbers (0.5 each in src/data/settings.json today) with no call of the enemies in between; at 0 the root's and the Freeze's end is the tick itself and nothing reads it as standing (`> now`). No file of mine divides by a share: the one division of a control is by status_chill_slow_per_stack (frame.ts l.1005 to l.1006), a plan number.
- (a) a root that ends in mid-travel and (c) a Freeze under ground are the Burrower's own clocks (D's module); (e) THE GATE'S HOLE: D holds the one line. NOT DONE by me: no cell of (e) is written in my folders yet beyond the tests above; my cells (the root, the pull, the Freeze and the slows my frame writes, by a behaviour's state) wait for D's list of cells.

### The whole run of this rev

MEASURED on b5b0b3a8 (the code and the tests of this rev; the report's commit over it moves no code), 9:17 AM to 10:14 AM MT, on my clone, one chain (`npm test`, then `npm run build`, then `npm run replay`). Beside it ran only readings of files that take milliseconds (sed, awk, cat, rg, grep on logs, on the stored traces and on two source files, for B's and D's asks) and five mails; no ride, no vitest, no tsc, no build beside it.
- `npm test`: EXIT 1. plan-values passes, `tsc --noEmit` passes, vitest: 881 files passed of 882, 13,218 tests passed, 1 FAILED, 6 expected fail, 52 skipped, 12 todo (13,289), 1,625.54 s. Of these the weapons' own: 61 files of 61 passed, 1,414 tests passed, 1 skipped.
- THE ONE RED IS A TIME-LIMIT RED OF ANOTHER OWNER'S TEST, not an assertion: tests/world/kit/ui_kit.icon.test.ts, "the kit ships the web's files byte for byte under icon/ ...", `TestTimeoutError: Test timed out in 5000ms` (9,690 ms in the whole run). It stands on vitest's own 5,000 ms (no limit of its own in the file; T37's rule 1). Run again ALONE on my clone, three times: red at 6,654 ms; red (the time not kept); green at 5,000 ms. On a clean scratch tree of this same sha (dk-w at b5b0b3a8): green at 1,378 ms; on the walls' main's tree: green at 1,267 ms and once more green. So its time hangs on what lies in a clone (mine holds a built dist/ of 103 MB and out/), not on this rev: cause UNKNOWN, the test is the kit's (commit f7715806, KIT 16). I changed nothing of it.
- `npm run build`: exit 0 (dist/ 3,493 files, 100,199,286 bytes; 0 paths not relative, 0 outside addresses that could be loaded).
- `npm run replay`: EXIT 1, 7 of 9 equal; the two that move are named under point 9 above.

### The walls' main merged (25a4a9e3), before the code above

MEASURED on 25a4a9e3, 7:18 AM to 7:25 AM MT, alone: `RIDE_FACTS=... npx vitest run tests/sim/weapons`: 60 files passed of 60, 1,404 tests passed, 1 skipped, 448.64 s; `npx tsc --noEmit` exit 0. ONE of the 30 lines of the rides' facts moved with the walls: the fusion Frostfire Maelstrom's real ride with the Curse, `"cleared":38` became `"cleared":39`. The other 29 are identical to WEAPONS 14's.

### The Burrower's throw (found 7:34 AM MT, mailed to the lead and to D; D mended it: 9d0f94a9 red, 86a146eb mend, bcbf43ea report)

MEASURED on the walls' main (25a4a9e3), 7:26 AM to 8:13 AM MT, rider all, seeds 0 to 3, the evolved Snares carried from tick 0, three shells abreast: of 35 levels, 11 rides threw, all the same way: `Error: The state holds a number that is no number at enemies[N].ai.burrower.bx: NaN`: LA2.5 seeds 0, 2, 3; LA3.5 seed 3; LA4.6 seeds 0, 1, 2; LA5.6 seeds 0 to 3. LA2.5 seed 0 throws at tick 4112: enemy_la2_root_creeper id 237, rooted (rootUntil 4124), under ground. Cause (STATED, D's file): src/sim/enemies/burrower.ts l.268 to l.274 on that tree, a stride of 0 gives a share of 0, and the way is divided by it. With no Snares carried, 2 rides of 2 pass. LA8.6 on that tree: seed 0 alone was written (a death at tick 30047); seeds 1 to 3 NOT RIDDEN: the process ended without a word in its log about 7:53 AM MT, cause UNKNOWN. The sums of those rides (343 fights, the Snares 280,772 of 2,162,324 = 13.0%) are a by-product with the rider all; they are not O1060's measure and close no row (BUILD-48 8).

Asked by the lead and answered by reading (STATED): the one writer of a root (slowMult 0) is frame.ts `root`, called from iron_snares.ts `snap` alone: Iron Snares ranks 1 to 5, the Maw of the Pit (the snap and each bite), the fusion Stormward Snares. A regular takes the whole time, an elite elite_push_root_share of it, a giant, a boss and a boss's part no root (hard_body_control_slow instead). Chill never brings a body to 0 (three stacks become a Freeze, which writes stunUntil). No file of mine reads a body's speed or stride; my divisions by a length are guarded (frame.ts l.1068 to l.1070; rime_glaive.ts l.44, l.98; rune_stones.ts l.183; storm_falcons.ts l.111; longbow.ts l.40).

Statuses under ground, MEASURED 8:17 AM to 8:19 AM MT on bcbf43ea (a scratch test round `weapons.fire`, deleted): LA2.5 seed 0: 169 Burrowers, 12,073 ticks of a body not targetable, no hit and no kill on one; seed 2: 168, 11,105, none. STATED: frame.ts sends a Bleed's or a Burn's tick for every body not gone, and the enemies' `damage` gives `{ dealt: 0, killed: false }` for a body not targetable: under ground a status's time runs on and its ticks pay nothing; the scene draws on enemyHit alone, so a player sees nothing. The lead took this to the manager as a question, "as built".

### The search for throws on the mend (bcbf43ea = main 878347f4 + the gates' c3ccd9b0 + D's mend)

A SEARCH FOR THROWS, named so by the lead; rider all; not O1060's measure, closes no row. MEASURED 7:59 AM to 9:11 AM MT on a scratch worktree never pushed: 35 levels (lands 2 to 8, levels 3, 5, 6, 8, 9), seeds 0 to 3, 140 rides: NO THROW. 123 end clear, 16 end in death, 1 has no end.

End and tick, seeds 0 to 3:

| level | seed 0 | seed 1 | seed 2 | seed 3 |
|---|---|---|---|---|
| LA2.3 | clear 40303 | clear 39833 | clear 39977 | clear 40266 |
| LA2.5 | clear 39870 | clear 40332 | clear 42153 | clear 40119 |
| LA2.6 | clear 40120 | clear 40563 | clear 40032 | clear 40562 |
| LA2.8 | clear 41038 | clear 41460 | clear 41843 | clear 41899 |
| LA2.9 | clear 40826 | clear 40518 | clear 40375 | clear 40990 |
| LA3.3 | clear 39718 | clear 39763 | clear 41011 | clear 40689 |
| LA3.5 | clear 40578 | clear 40075 | clear 41594 | clear 40350 |
| LA3.6 | clear 40536 | clear 40548 | clear 42853 | clear 40551 |
| LA3.8 | clear 42173 | clear 41305 | clear 42209 | clear 41725 |
| LA3.9 | clear 41930 | clear 41877 | clear 42970 | clear 41577 |
| LA4.3 | clear 40422 | clear 39780 | clear 40345 | clear 39700 |
| LA4.5 | clear 40886 | clear 40587 | clear 42509 | clear 40459 |
| LA4.6 | clear 40655 | clear 40319 | clear 40280 | clear 41089 |
| LA4.8 | clear 42042 | clear 41798 | clear 43499 | clear 41896 |
| LA4.9 | clear 42799 | clear 42357 | clear 44072 | clear 42262 |
| LA5.3 | clear 40439 | clear 40049 | clear 42232 | clear 40740 |
| LA5.5 | clear 41173 | clear 39950 | clear 40419 | clear 40412 |
| LA5.6 | clear 41291 | clear 40593 | clear 43038 | clear 41428 |
| LA5.8 | clear 42847 | clear 41720 | clear 41136 | clear 41866 |
| LA5.9 | clear 43930 | clear 43155 | clear 47147 | clear 43359 |
| LA6.3 | clear 40536 | clear 40676 | clear 41888 | clear 41895 |
| LA6.5 | clear 41772 | clear 41088 | clear 40579 | NONE 287090 |
| LA6.6 | clear 41317 | clear 41340 | clear 42011 | clear 40815 |
| LA6.8 | death 26709 | clear 42257 | death 15051 | death 15383 |
| LA6.9 | clear 42957 | death 14176 | clear 41835 | death 23477 |
| LA7.3 | clear 40917 | clear 41068 | clear 41892 | clear 42226 |
| LA7.5 | clear 42338 | clear 41724 | clear 42052 | clear 41680 |
| LA7.6 | clear 41563 | clear 41702 | death 24051 | clear 43924 |
| LA7.8 | clear 44797 | clear 44622 | clear 42588 | clear 43447 |
| LA7.9 | clear 43328 | death 25430 | death 14249 | death 30045 |
| LA8.3 | clear 41213 | clear 41173 | clear 41391 | clear 40083 |
| LA8.5 | clear 42758 | clear 41179 | clear 40845 | clear 41424 |
| LA8.6 | clear 42406 | clear 41689 | clear 40684 | clear 41895 |
| LA8.8 | death 27441 | death 28456 | death 15166 | clear 42820 |
| LA8.9 | death 16224 | death 28573 | death 14778 | death 27677 |

### LA6.5 seed 3 has no end (found 9:00 AM MT; mailed to the lead, to D and to H)

MEASURED on bcbf43ea and, by the lead's order, on trial/tg a736b981 (the four gates' revs, without the Burrower mend): run.end is null at the step guard (tick 287,090) on the first and at tick 60,000 on the second; the same numbers on both. Two things meet:

1. THE RUNNER CANNOT COME TO ITS GATE (main's code; src/sim/boss does not differ by a line between 878347f4 and a736b981, `git diff --stat`). At tick 29,520: the Ashen Tithe-Rider (id 4851, body radius 0.6) rides for the gate's point (-8.823, 8.661) drawn in by its radius, (-8.823, 8.061) (src/sim/boss/runner.ts l.1055 to l.1056). A lawful prop stands there: solid id 1, class medium, circle (-8.708, 6.5) r 1; between its edge and the gate's point lie 1.164 L, the body is 1.2 L wide (way_out_clear_L = 1.16, BALANCE.md l.1085). placeFree at that place is false, freeSpot's goal (-8.844, 8.061) is false too (src/sim/boss/role.ts l.778 to l.785); rideToward (l.792 to l.810) never gives true, own.escaped is never set (runner.ts l.1063 to l.1068). The Runner stands at (-8.24, 8.04) from tick 29,400 for ever: phase "gate", no attack, no escape. The lead ordered the mend of J2.
2. THE RIDER ALL TURNS ABOUT BEFORE A PHIAL (the riders' mind's). From tick 27,750 he goes 3 ticks at steer (707, 707) and 3 at (-707, -707), between (-13.248, -2.329) and (-13.140, -2.220), later between (-13.199, -2.403) and (-13.090, -2.295). At tick 28,000 his goal is the nearest of 192 loose things: pickup id 11, kind phial, at (-12.432, -1.772), 0.838 L from him, 3.883 L from the ring's middle (ring (-8.823, -0.339) r 9, locked), 8.07 L from the nearest solid. Why no heading of his wins there: UNKNOWN (bots/policy.ts not read past l.436 to l.520).

WHERE THE RIDE PARTS, MEASURED (one line a tick to tick 28,200 on five scratch trees): the walls' main and A's merge (adb53b71) are the same for all 28,200 ticks; B's merge (ccb478aa, of 3e54b684: src/sim/field/index.ts and src/sim/field/solids.ts alone in src) first parts at tick 20,524 (342.1 s), between the fights, along the map's lower wall (y -10.64): identical through tick 20,523 (x -23.383025753600602, 0.0542115 L a tick in x); on main and A the stride in x is 0.0293565 from tick 20,524; on B, D's merge (8b69d201) and the scene's (a736b981) it is 0.0542115 through tick 20,526 (x -23.5456603) and 0.0293565 from tick 20,527. D's and the scene's merges are the same as B's for all 28,200 ticks. On the walls' main the same ride ends clear at tick 41,318 (the Runner killed in 26.5 s, before its escape time). B's line (its own measure with my script, 9:32 AM MT; STATED by me): the test rider's own steer (-383, -924) is sent at tick 20,523 on main and tick 20,526 on its rev; his look ahead reckons a farther slide at main's joint of two wall stretches at x -24. The lead RULED at 9:34 AM MT: no hole, the gates land as tried. H's line (STATED by me): the turning about is the test rider's own reckoning (bots/policy.ts l.646 to l.647 against l.630).

STILL OWED: one more ride of LA6.5 seed 3 on the trial's tree with the Runner's mend merged in scratch, when the lead sends its sha.

### BUILD-55 point 5 (the lead's mail of 9:56 AM MT): statuses under ground are overturned

"A Bleed or a Burn pays each tick as it comes due, under ground as above it"; red first, after the larger trial. NOT DONE yet (the order says after the trial). What stands:
- To D (10:10 AM MT): no new word on the contract is needed: a tick already says `kind: 'status'` (src/sim/contract/modules.ts l.72 to l.74), and one line of my folder writes it (frame.ts l.1098, dotTick, for a Bleed's and a Burn's tick alone; MEASURED by `rg`). My tickStatuses passes by a body gone or at 0 health alone, so the tick reaches the enemies' damage under ground today (STATED).
- THE LIST ASKED OF ME (every other untargetable state and what a tick does there today), as the owners sent it (STATED by each, gathered here; the roles' builder's line has not come):
  - D, the enemies: the Burrower under the soil (burrower.ts l.263, l.292) and a body that is gone; D2's: the Chime Caller's planted part outside its tell (elites/play.ts l.763). Arrival grace, birth grace, a Flier aloft, a crow in its sweep: targetable. A tick there today: enemies.damage gives { dealt: 0, killed: false } for any hit on a body not targetable; the status's time runs on.
  - J, the bosses (src/sim/boss/index.ts at ec6a244a): a living Breaker or giant is never untargetable (true from l.527 through entry and fight; no body in the warning); false only on a body leaving (l.2918, l.2969, l.3082). boss.damage does not read targetable (l.3467 to l.3469): a tick is paid in the entry as in the fight.
  - L1, the lords (src/sim/boss/lords/frame.ts): four states: the entrance 'warning' (l.698, l.1691), a phase break (l.1447), dying (l.1459), a card's own shield (l.1060; sovereign.ts l.487). A tick in each today: { dealt: 0, killed: false }, lost, not deferred. The frame does not cancel my Burn or Bleed at a gate (the plan's l.38 "cancel every ... old-phase damage over time on the lord" is not done; L1 asks whether I want an event or a call for it).
  - the five roles (in the air, under ground, a Runner's escape): the roles' builder's, NOT YET RECEIVED.

### FAULTS OF MY OWN in this stretch

- My 8:09 AM mail said a status "pays" under ground; it does not (corrected 8:19 AM, the lead's point withdrawn). A first count behind it (13 hits, 4 kills, the bodies read before the step) was wrong and is thrown away.
- A probe on trial/tg called the rider's `decide` a second time each tick and so moved the ride; its numbers are thrown away and used nowhere.
- My 9:12 AM mail named "(-13.09, -2.17)" as one of the two places the knight goes between; that place was not measured (corrected at 9:14 and 9:17 AM).
- My 9:17 AM mail said "35 of 35 levels, 140 rides, no throw, 139 end" before I had counted the output; counted a minute later, it holds (the table above).
- My 9:17 AM mail said "on B he rides on": wrong. On B's merge the stride falls too, three ticks later (corrected to the lead and to B at 9:27 and 9:28 AM, from the stored traces).
- The second of my three runs alone of the kit's icon test: I did not keep its time.

### NOT DONE

- BUILD-53 7 (e): no cell of the gate's hole is written by me yet (D holds the one line); 7 (a) and (c) are the Burrower's.
- O19 waits on the lead's eye; O1060 waits for the rider who chases (BUILD-48 8).
- BUILD-55 point 5: the reds for a Bleed and a Burn under ground and the gathered list's last line (the roles').
- The ride of LA6.5 seed 3 on the Runner's mend.
- A whole run that is green: this rev's is red by the one time-limit red above. The two judged replays that the mend moves are not recorded again (not mine).

## BUILD-46 item 13, the four rides of LA7.7 that ended in death: the level, not my stand-in start (Dec 4, 2026)

Written at 04:52 MT (24-hour clock, read at the writing). The manager's ASK (work/manager/BUILD-46.md l.46): "one line on the four rides of level 7 of land 7 that ended in death, whether the stand-in start or the level, when the riders' table has it". A measure, report only; no code, no test, nothing tuned. Main 0062a2f9 (BUILD-43 to 46 laid, four files of work/manager/ over 20f1bbd5) is merged: b5517fd2.

MEASURED on b5517fd2 (t38 landed), 4:48 AM to 4:51 AM MT, the scratch ride file with one line more (`MAW_CARRY=0` leaves the weapons' module as the riders build it, so the knight carries no Snares: the riders' own start, `riderStart('all', ...)` of bots/riders.ts, steered by `decide` and `makeMind` as before); the file untracked and removed after, `git status --short` empty. Two runs side by side, no whole run beside them:
- `MAW_CARRY=0 MAW_LEVEL=LA7.7 MAW_RIDERS=all MAW_SEEDS=0,1,2,3`: 4 of 4 rides to their end without a throw; ALL FOUR END IN DEATH, at 261 s, 253 s, 243 s and 260 s (seeds 0 to 3), each inside the first boss's fight, the Death's-Head Moth (from 213 s; the Moth at 5928 life had taken 2397, 3421, 1894 and 3220).
- the same with my stand-in (the Snares evolved from tick 0), on this main: seed 0 clears at 724 s; seed 1 dies at 244 s; seed 2 dies at 731 s; seed 3 dies at 241 s. On t37's main (the section below) the four were 256, 244, 235 and 372 s, all deaths: t38 moved these rides, as a landing with the riders' and the field's revs may.

So: it is the level as the rider `all` rides it, not the stand-in. The stand-in start is the kinder of the two (it carries one weapon more), and without it the rider dies in the Moth's fight in four seeds of four.

STATED: the riders' table of the levels (bots/out/levels.md l.81, LA7.7 "clear at 10:00") is ridden by the test rider `kept-alive`, whose health no hit takes under its floor (the same file, l.3), so it cannot say whether the rider `all` lives through LA7.7; whether M5's table rides LA7.7 at all I did not read. The window is the first ride's (firstRideStart's view). UNKNOWN: what in the Moth's fight kills him; that read is the riders' and the boss's.

The helper (C2) asked at 4:47 AM MT, by the lead's word, for the scratch file and the list of the 11 fights with no Snare damage: both sent at 04:47 MT, the 11 confirmed from the rides' own output.

## After t38's landing (Dec 4, 2026): main 20f1bbd5 merged, no code of the weapons over it

Written at 04:19 MT (24-hour clock, read at the writing). T38 landed WEAPONS 15, 16 and 17 (fc473b56 is in origin/main 20f1bbd537436b05142e0382ac900c2ad0f3337e, MEASURED by `git merge-base --is-ancestor`). The merge is d30bd886eace8906d08c833b9119463bc17b7839; `git diff --stat origin/main` on it names one file, this report (the two measures of the Snares below and this block). No file of src/ or tests/ differs from main.

MEASURED on d30bd886, 4:11 AM to 4:18 AM MT, alone on this machine (nothing beside it):
- `RIDE_FACTS=/tmp/f38.txt npx vitest run tests/sim/weapons`: exit 0, 60 files passed of 60, 1,404 tests passed, 1 skipped, 464.94 s.
- The 30 lines of the rides' facts, sorted: identical to WEAPONS 14's (`cmp`), so no real ride of the weapons moved with t38.
- `npx tsc --noEmit`: exit 0.
Not run by me on this main: the whole `npm test`, `npm run build`, `npm run replay` (the lead's own counts stand for the landing; I hold no rev over it).

O424: closed with the landing; the line went to the lead at 04:10 MT. O19: waits on the lead's eye after the walls' trial (its word of 3:21 AM MT). O693: not built, by ruling. OPEN OF MINE: nothing that waits on nothing.

## O742, the evolved Iron Snares further: levels 2, 4, 7 of lands 2 to 8 (Dec 4, 2026)

Written at 03:52 MT (24-hour clock, read at the writing). By the lead's yes of 3:21 AM MT ("carry on; say with it which ride and seed each number is from"). A measure for the manager; no rule moved, nothing tuned; this commit holds the report alone. The code under it is e4bf4f72 (the hand-in for t38).

A FAULT OF MY OWN: my line to the lead stamped "3:21 AM MT" was typed; the clock read 03:20 just before and just after it.

Which ride and seed each number is from: every number of this section and of the section below it (7 (f)) is from rides of the rider `all`, seeds 0, 1, 2 and 3 (the riders' own first four), one ride a seed a level, the knight holding `iron_snares` evolved at `rank_cap` from the first tick (my stand-in start, as before). A row of a table by level pools the four seeds' fights of that boss on that level; the two tables "by seed" at the foot give each fight alone, seed by seed, for both sections. No number is from the rider `none`, from a base form, or from another seed.

What was run (MEASURED, 3:20 AM to 3:52 AM MT, on the tree of c015b474 = the code of e4bf4f72 on the landed main 43ae4af6; the scratch ride file its one untracked file, removed after, `git status --short` empty): `MAW_LEVEL=<level> MAW_RIDERS=all MAW_FORM=evolved MAW_SEEDS=0,1,2,3 MAW_OUT=<file> npx vitest run tests/sim/weapons/zz_maw.test.ts`, once a level, for levels 2, 4 and 7 of lands 2 to 8: 21 levels, 84 of 84 tests passed (every ride to its end without a throw), three abreast; no whole run stood beside them.

How the 84 rides ended: 78 cleared, 6 ended in death: all four of LA7.7 (at 256 s, 244 s, 235 s, 372 s, seeds 0 to 3) and two of LA8.7 (seed 1 at 724 s, seed 3 at 493 s). With my start, so no number of the riders' table; said because it was seen. One ride (LA5.2, seed 2) fused the Snares away before its second boss: that fight is left out. 214 fights are counted.

Pooled:

| Fights | Count | With no Snare damage | Snares of all damage | Share | Snares a second on the boss | Seconds a fight | Jaws sprung | Touching a waiting jaw | Nearer than every jaw | Farther |
|---|---|---|---|---|---|---|---|---|---|---|
| these 21 levels | 214 | 11 | 139919 of 1137523 | 12.3% | 27.4 | 23.9 | 1492 | 3.7% | 15.8% | 80.5% |
| these 21: the first fight of a level | 84 | 0 | 60186 of 284192 | 21.2% | 32.9 | 21.8 | 657 | 4.2% | 18.6% | 77.2% |
| these 21: later fights | 130 | 11 | 79733 of 853331 | 9.3% | 24.3 | 25.2 | 835 | 3.4% | 14.2% | 82.3% |
| all 43 levels of this section and 7 (f) | 434 | 15 | 318637 of 2992655 | 10.6% | 27.3 | 26.9 | 3206 | 4.0% | 17.2% | 78.7% |

Over the whole ride (the 83 rides of these 21 levels that held the Maw at the end): 9,880,304 of 33,459,494 damage, 29.5%.

What it says:
- The same size again: 27.4 a second on a boss over these 21 levels (22 levels of 7 (f): 27.2; LA1.1: 25 to 28).
- One fight the Maw does not meet: the second boss of a seventh level. The Gold Thief on a Sand Strider (LA4.7), the Draugr Sled Robber (LA5.7) and the Ashen Tithe Rider (LA6.7) hold 7 of the 11 fights with no Snare damage (LA4.7 seeds 0, 1, 3; LA5.7 seeds 0, 1, 3; LA6.7 seed 0): 3.5, 9.0 and 6.0 a second pooled, and the body is farther than every jaw 96.5%, 92.0% and 95.4% of its fight. In those fights it takes little from any weapon (LA4.7: 971, 1054, 7177 and 323 by all; LA5.7 seed 3: 0 by all) and its last stage is `gone`: it reads as a runner that leaves. STATED from the numbers; I did not read its card. On LA4.2 the same Gold Thief is fought as any boss (20.9 a second, 16.7%, no fight with none). The Fox Plunder Rider of land 1 read the same way in 7 (f) (9.4 and 11.2 a second). A body that flees the knight does not cross jaws laid round him; the plan's check row is for a boss "in reach". Whether that is wanted is the manager's; nothing is changed.
- The other 4 fights with none, one each: the Drowned Bell Captain (LA3.4, seed 2), the Sand Khan of the Jackals (LA4.4, seed 1), the Mammoth Bull (LA5.2, seed 1), the Twin Forge Wardens (LA6.4, seed 1).
- Highest: the Death's-Head Moth of LA7.4 (57.1 a second), the Giant Marsh Leech of LA3.2 (49.6), the Crag Wyvern Matriarch of LA5.4 (49.1).

By level and boss (pooled over seeds 0 to 3; in brackets the median and the least to the most of the four fights):

| Level | Boss | Fights | With no Snare damage | Snares of all damage | Share | Snares a second on the boss | Seconds a fight | Jaws sprung | Touching a waiting jaw | Nearer than every jaw | Farther |
|---|---|---|---|---|---|---|---|---|---|---|---|
| LA2.2 | giant_briar_thrall | 4 | 0 | 935 of 8112 | 11.5% (12.5; 5.9 to 15.3) | 25.8 (27.2; 11.9 to 43.7) | 9.1 | 17 | 3.9% | 26.4% | 69.7% |
| LA2.2 | hollow_sentinel | 4 | 0 | 1550 of 20532 | 7.5% (6.6; 4.6 to 12.4) | 27.2 (24.0; 18.2 to 43.3) | 14.2 | 12 | 2.6% | 18.3% | 78.9% |
| LA2.4 | giant_barkskin_treant | 4 | 0 | 1825 of 8949 | 20.4% (23.6; 6.8 to 27.8) | 35.0 (36.1; 15.8 to 49.3) | 13.0 | 14 | 5.2% | 35.3% | 59.5% |
| LA2.4 | hollowmoon_owl | 4 | 0 | 2945 of 16789 | 17.5% (13.5; 7.7 to 35.4) | 46.9 (36.8; 18.3 to 104.3) | 15.7 | 28 | 6.1% | 18.6% | 75.5% |
| LA2.4 | briar_huntmistress | 4 | 0 | 1948 of 23550 | 8.3% (8.1; 6.0 to 10.9) | 27.2 (28.1; 19.7 to 36.1) | 17.9 | 16 | 3.8% | 8.4% | 87.8% |
| LA2.7 | hollow_sentinel | 4 | 0 | 2568 of 12872 | 20.0% (14.2; 11.6 to 39.8) | 30.3 (22.7; 18.4 to 55.9) | 21.2 | 24 | 3.7% | 16.2% | 80.0% |
| LA2.7 | reliquary_hart | 4 | 0 | 2936 of 23070 | 12.7% (9.7; 6.3 to 24.1) | 21.5 (17.9; 9.4 to 38.2) | 34.1 | 25 | 2.1% | 15.8% | 82.2% |
| LA2.7 | hollowmoon_owl | 4 | 0 | 3408 of 33788 | 10.1% (10.7; 4.7 to 14.3) | 34.1 (36.0; 16.2 to 47.4) | 25.0 | 43 | 6.5% | 17.6% | 76.1% |
| LA3.2 | giant_marsh_leech | 4 | 0 | 1805 of 8800 | 20.5% (19.7; 15.5 to 27.1) | 49.6 (44.3; 39.7 to 72.8) | 9.1 | 17 | 3.0% | 17.9% | 79.4% |
| LA3.2 | bloodfen_mosquito_queen | 4 | 0 | 1978 of 22198 | 8.9% (7.8; 6.5 to 13.5) | 27.7 (24.2; 19.4 to 45.8) | 17.8 | 25 | 4.1% | 13.6% | 82.2% |
| LA3.4 | giant_mire_troll | 4 | 0 | 1849 of 9753 | 19.0% (20.1; 12.5 to 23.1) | 33.1 (35.2; 24.6 to 36.2) | 14.0 | 16 | 4.8% | 14.7% | 80.6% |
| LA3.4 | drowned_bell_captain | 4 | 1 | 1005 of 18356 | 5.5% (5.6; 0.0 to 10.7) | 12.5 (14.4; 0.0 to 28.3) | 20.1 | 22 | 2.4% | 20.0% | 77.4% |
| LA3.4 | marsh_gas_ferryman | 4 | 0 | 2110 of 23772 | 8.9% (8.4; 7.2 to 11.3) | 26.9 (25.0; 20.3 to 42.4) | 19.6 | 16 | 5.4% | 6.1% | 88.4% |
| LA3.7 | bloodfen_mosquito_queen | 4 | 0 | 4450 of 14092 | 31.6% (33.4; 18.3 to 41.2) | 45.4 (44.3; 33.0 to 62.5) | 24.5 | 49 | 5.2% | 14.8% | 79.9% |
| LA3.7 | toadback_smuggler | 4 | 0 | 2328 of 25575 | 9.1% (8.8; 5.9 to 12.9) | 17.6 (16.3; 11.7 to 26.9) | 33.0 | 17 | 1.6% | 18.3% | 80.0% |
| LA3.7 | drowned_colossus | 4 | 0 | 3385 of 36850 | 9.2% (9.9; 4.7 to 12.1) | 38.4 (41.3; 23.5 to 47.0) | 22.1 | 24 | 2.0% | 18.5% | 79.6% |
| LA4.2 | gold_thief_on_a_sand_strider | 4 | 0 | 1985 of 11864 | 16.7% (17.1; 11.3 to 21.4) | 20.9 (21.3; 14.9 to 27.1) | 23.7 | 21 | 4.1% | 14.2% | 81.6% |
| LA4.2 | giant_sand_skitterer | 4 | 0 | 1083 of 19220 | 5.6% (5.5; 3.0 to 8.6) | 21.9 (21.5; 13.3 to 35.0) | 12.4 | 14 | 3.0% | 32.6% | 64.6% |
| LA4.4 | giant_sandstone_golem | 4 | 0 | 1655 of 10596 | 15.6% (14.5; 12.9 to 20.6) | 23.6 (22.3; 16.9 to 36.6) | 17.5 | 14 | 2.1% | 24.0% | 73.9% |
| LA4.4 | sand_khan_of_the_jackals | 4 | 1 | 1461 of 19864 | 7.4% (7.1; 0.0 to 15.2) | 18.8 (19.2; 0.0 to 42.4) | 19.4 | 22 | 1.2% | 13.1% | 85.7% |
| LA4.4 | giant_dune_scorpion | 4 | 0 | 1352 of 27812 | 4.9% (4.3; 3.3 to 7.6) | 20.9 (18.3; 13.7 to 34.4) | 16.2 | 11 | 1.7% | 19.3% | 78.8% |
| LA4.7 | great_roc | 4 | 0 | 5293 of 19136 | 27.7% (28.6; 18.4 to 35.1) | 45.6 (46.9; 34.5 to 53.4) | 29.0 | 64 | 4.7% | 28.3% | 67.1% |
| LA4.7 | gold_thief_on_a_sand_strider | 4 | 3 | 468 of 9525 | 4.9% (0.0; 0.0 to 6.5) | 3.5 (0.0; 0.0 to 13.6) | 33.6 | 4 | 1.0% | 2.5% | 96.5% |
| LA4.7 | jackal_sun_archer | 4 | 0 | 2827 of 40188 | 7.0% (7.8; 2.5 to 10.0) | 27.3 (26.5; 10.0 to 51.6) | 25.9 | 20 | 3.3% | 10.9% | 85.8% |
| LA5.2 | giant_snow_stalker | 4 | 0 | 1504 of 10184 | 14.8% (14.3; 10.8 to 19.7) | 30.4 (26.8; 23.7 to 47.4) | 12.4 | 13 | 2.6% | 27.7% | 69.4% |
| LA5.2 | mammoth_bull | 3 | 1 | 929 of 19332 | 4.8% (3.7; 0.0 to 10.7) | 13.3 (8.7; 0.0 to 34.9) | 23.4 | 12 | 3.0% | 11.1% | 85.9% |
| LA5.4 | giant_glacial_ram | 4 | 0 | 2854 of 11366 | 25.1% (29.4; 8.4 to 33.1) | 45.2 (52.4; 15.4 to 64.1) | 15.8 | 24 | 6.7% | 23.0% | 70.4% |
| LA5.4 | crag_wyvern_matriarch | 4 | 0 | 3386 of 21372 | 15.8% (15.1; 11.3 to 21.8) | 49.1 (44.9; 31.1 to 85.8) | 17.3 | 35 | 2.9% | 21.3% | 75.9% |
| LA5.4 | frostbow_draugr | 4 | 0 | 1939 of 29884 | 6.5% (7.5; 2.0 to 8.9) | 22.9 (26.3; 8.1 to 28.1) | 21.2 | 15 | 3.8% | 12.6% | 83.4% |
| LA5.7 | frostbow_draugr | 4 | 0 | 3584 of 20664 | 17.3% (17.5; 9.6 to 24.8) | 20.1 (19.4; 12.0 to 30.7) | 44.5 | 29 | 3.5% | 4.6% | 91.8% |
| LA5.7 | draugr_sled_robber | 4 | 3 | 1294 of 9963 | 13.0% (0.0; 0.0 to 19.8) | 9.0 (0.0; 0.0 to 33.0) | 35.8 | 12 | 1.0% | 6.9% | 92.0% |
| LA5.7 | mammoth_bull | 4 | 0 | 2712 of 43392 | 6.3% (7.3; 1.2 to 9.2) | 17.6 (20.5; 3.3 to 27.0) | 38.5 | 32 | 3.1% | 21.7% | 75.1% |
| LA6.2 | giant_ash_thrall | 4 | 0 | 1827 of 10872 | 16.8% (16.7; 11.0 to 22.8) | 35.9 (36.6; 23.6 to 51.1) | 12.7 | 18 | 3.7% | 24.2% | 72.1% |
| LA6.2 | ruin_arbalester | 4 | 0 | 1620 of 27468 | 5.9% (4.6; 1.5 to 12.8) | 12.6 (16.8; 1.4 to 42.2) | 32.2 | 15 | 2.0% | 3.7% | 94.3% |
| LA6.4 | giant_iron_juggernaut | 4 | 0 | 2610 of 12170 | 21.4% (18.8; 15.8 to 32.4) | 40.5 (40.1; 28.2 to 52.3) | 16.1 | 29 | 5.1% | 11.2% | 83.7% |
| LA6.4 | ember_wyrm | 4 | 0 | 3238 of 22884 | 14.1% (14.5; 9.0 to 18.7) | 46.9 (46.4; 27.0 to 74.9) | 17.3 | 33 | 6.7% | 17.2% | 76.3% |
| LA6.4 | twin_forge_wardens | 4 | 1 | 1893 of 29152 | 6.5% (8.0; 0.0 to 10.2) | 24.3 (30.9; 0.0 to 44.0) | 19.5 | 14 | 4.6% | 12.3% | 82.8% |
| LA6.7 | twin_forge_wardens | 4 | 0 | 5159 of 19824 | 26.0% (25.8; 21.8 to 31.1) | 32.4 (35.3; 24.2 to 38.4) | 39.8 | 53 | 4.2% | 17.0% | 78.7% |
| LA6.7 | ashen_tithe_rider | 4 | 1 | 809 of 10249 | 7.9% (7.3; 0.0 to 33.3) | 6.0 (5.8; 0.0 to 12.0) | 33.5 | 7 | 0.5% | 4.1% | 95.4% |
| LA6.7 | basalt_behemoth | 4 | 0 | 3759 of 46592 | 8.1% (6.5; 3.8 to 15.5) | 28.8 (28.1; 17.1 to 35.2) | 32.6 | 34 | 2.1% | 14.0% | 83.8% |
| LA7.2 | giant_gloam_hound | 4 | 0 | 2073 of 11528 | 18.0% (18.5; 9.8 to 25.3) | 42.9 (51.4; 18.8 to 57.6) | 12.1 | 17 | 6.2% | 15.7% | 78.1% |
| LA7.2 | briar_boggart | 4 | 0 | 1945 of 29272 | 6.6% (7.6; 2.7 to 8.6) | 26.2 (25.8; 15.9 to 35.9) | 18.5 | 14 | 2.0% | 38.2% | 59.9% |
| LA7.4 | giant_blackthorn_knight | 4 | 0 | 1589 of 13008 | 12.2% (11.1; 7.4 to 19.2) | 22.6 (22.0; 14.2 to 32.1) | 17.6 | 12 | 3.7% | 20.7% | 75.5% |
| LA7.4 | hollow_herald | 4 | 0 | 2838 of 24392 | 11.6% (13.3; 2.0 to 18.0) | 20.0 (26.8; 2.8 to 41.4) | 35.4 | 60 | 3.5% | 19.1% | 77.4% |
| LA7.4 | deaths_head_moth | 4 | 0 | 5326 of 34148 | 15.6% (16.2; 10.6 to 19.3) | 57.1 (58.0; 46.8 to 64.1) | 23.3 | 48 | 7.2% | 17.9% | 74.6% |
| LA7.7 | deaths_head_moth | 4 | 0 | 5897 of 19134 | 30.8% (30.5; 25.3 to 38.9) | 41.6 (40.2; 32.2 to 53.8) | 35.4 | 74 | 5.1% | 23.6% | 71.3% |
| LA8.2 | giant_dawn_lancer | 4 | 0 | 2281 of 12220 | 18.7% (19.1; 10.0 to 26.4) | 41.5 (38.4; 23.1 to 71.0) | 13.7 | 23 | 2.9% | 15.1% | 82.0% |
| LA8.2 | arbiter_of_rays | 4 | 0 | 2784 of 31020 | 9.0% (9.2; 5.1 to 12.4) | 25.9 (23.9; 19.8 to 35.4) | 26.8 | 20 | 3.9% | 10.4% | 85.8% |
| LA8.4 | giant_marble_acolyte | 4 | 0 | 2980 of 13812 | 21.6% (22.2; 12.9 to 29.1) | 33.9 (34.1; 26.3 to 39.8) | 22.0 | 46 | 3.9% | 23.5% | 72.6% |
| LA8.4 | smoke_chain_bearer | 4 | 0 | 2009 of 24307 | 8.3% (7.3; 2.3 to 17.1) | 18.4 (15.5; 5.3 to 37.6) | 27.3 | 24 | 3.8% | 4.0% | 91.9% |
| LA8.4 | hierarch_of_the_host | 4 | 0 | 3840 of 36232 | 10.6% (9.3; 3.3 to 20.4) | 30.0 (29.2; 13.3 to 40.0) | 32.0 | 56 | 4.9% | 9.5% | 85.5% |
| LA8.7 | hierarch_of_the_host | 4 | 0 | 5463 of 25236 | 21.6% (22.9; 15.3 to 25.6) | 25.0 (24.8; 18.6 to 32.7) | 54.6 | 83 | 4.3% | 17.7% | 78.1% |
| LA8.7 | treasury_chariot | 4 | 0 | 2789 of 18081 | 15.4% (11.9; 5.1 to 18.7) | 23.4 (18.2; 2.5 to 45.9) | 29.8 | 24 | 1.9% | 19.0% | 79.0% |
| LA8.7 | seraph_of_the_long_watch | 3 | 0 | 5839 of 34502 | 16.9% (17.0; 16.2 to 18.0) | 42.1 (42.3; 38.7 to 48.5) | 46.2 | 81 | 11.1% | 18.8% | 70.1% |

By seed, these 21 levels (rider `all`; a cell: the Snares' damage of all damage on the boss, and the fight's length):

| Level | Boss | Seed by seed |
|---|---|---|
| LA2.2 | giant_briar_thrall | seed 0: 258 of 2028 in 11.3 s; seed 1: 310 of 2028 in 7.1 s; seed 2: 247 of 2028 in 7.8 s; seed 3: 120 of 2028 in 10.1 s |
| LA2.2 | hollow_sentinel | seed 0: 359 of 5133 in 12.7 s; seed 1: 238 of 5133 in 12.1 s; seed 2: 637 of 5133 in 14.7 s; seed 3: 316 of 5133 in 17.4 s |
| LA2.4 | giant_barkskin_treant | seed 0: 545 of 2246 in 15.5 s; seed 1: 152 of 2246 in 9.6 s; seed 2: 615 of 2211 in 16.6 s; seed 3: 513 of 2246 in 10.4 s |
| LA2.4 | hollowmoon_owl | seed 0: 357 of 4212 in 15.6 s; seed 1: 772 of 4153 in 15.2 s; seed 2: 1492 of 4212 in 14.3 s; seed 3: 324 of 4212 in 17.7 s |
| LA2.4 | briar_huntmistress | seed 0: 354 of 5897 in 17.0 s; seed 1: 440 of 5897 in 22.3 s; seed 2: 512 of 5859 in 14.2 s; seed 3: 642 of 5897 in 18.1 s |
| LA2.7 | hollow_sentinel | seed 0: 496 of 3218 in 26.9 s; seed 1: 419 of 3218 in 17.8 s; seed 2: 1280 of 3218 in 22.9 s; seed 3: 373 of 3218 in 17.1 s |
| LA2.7 | reliquary_hart | seed 0: 489 of 6033 in 28.9 s; seed 1: 678 of 5998 in 36.0 s; seed 2: 317 of 5006 in 33.6 s; seed 3: 1452 of 6033 in 38.0 s |
| LA2.7 | hollowmoon_owl | seed 0: 956 of 8447 in 25.4 s; seed 1: 1205 of 8447 in 25.4 s; seed 2: 850 of 8447 in 24.7 s; seed 3: 397 of 8447 in 24.5 s |
| LA3.2 | giant_marsh_leech | seed 0: 456 of 2200 in 10.5 s; seed 1: 597 of 2200 in 8.2 s; seed 2: 411 of 2200 in 9.1 s; seed 3: 341 of 2200 in 8.6 s |
| LA3.2 | bloodfen_mosquito_queen | seed 0: 458 of 5570 in 16.8 s; seed 1: 358 of 5526 in 18.5 s; seed 2: 746 of 5532 in 16.3 s; seed 3: 416 of 5570 in 19.7 s |
| LA3.4 | giant_mire_troll | seed 0: 558 of 2412 in 15.4 s; seed 1: 305 of 2447 in 12.4 s; seed 2: 561 of 2447 in 15.9 s; seed 3: 425 of 2447 in 12.1 s |
| LA3.4 | drowned_bell_captain | seed 0: 489 of 4589 in 17.3 s; seed 1: 279 of 4589 in 17.0 s; seed 2: 0 of 4589 in 26.7 s; seed 3: 237 of 4589 in 19.2 s |
| LA3.4 | marsh_gas_ferryman | seed 0: 449 of 5654 in 17.0 s; seed 1: 683 of 6039 in 16.1 s; seed 2: 573 of 6425 in 28.2 s; seed 3: 405 of 5654 in 17.1 s |
| LA3.7 | bloodfen_mosquito_queen | seed 0: 1207 of 3523 in 26.9 s; seed 1: 1144 of 3523 in 18.3 s; seed 2: 1453 of 3523 in 33.3 s; seed 3: 646 of 3523 in 19.6 s |
| LA3.7 | toadback_smuggler | seed 0: 392 of 6605 in 33.6 s; seed 1: 851 of 6605 in 31.6 s; seed 2: 495 of 5760 in 35.0 s; seed 3: 590 of 6605 in 32.0 s |
| LA3.7 | drowned_colossus | seed 0: 901 of 9208 in 19.8 s; seed 1: 935 of 9247 in 19.9 s; seed 2: 1117 of 9247 in 30.1 s; seed 3: 432 of 9148 in 18.4 s |
| LA4.2 | gold_thief_on_a_sand_strider | seed 0: 336 of 2966 in 22.6 s; seed 1: 634 of 2966 in 26.4 s; seed 2: 517 of 2966 in 19.1 s; seed 3: 498 of 2966 in 26.7 s |
| LA4.2 | giant_sand_skitterer | seed 0: 413 of 4805 in 11.8 s; seed 1: 144 of 4805 in 9.2 s; seed 2: 290 of 4805 in 10.6 s; seed 3: 236 of 4805 in 17.8 s |
| LA4.4 | giant_sandstone_golem | seed 0: 390 of 2649 in 18.0 s; seed 1: 545 of 2649 in 14.9 s; seed 2: 377 of 2649 in 22.3 s; seed 3: 343 of 2649 in 14.9 s |
| LA4.4 | sand_khan_of_the_jackals | seed 0: 125 of 4966 in 24.1 s; seed 1: 0 of 4966 in 18.2 s; seed 2: 581 of 4966 in 17.5 s; seed 3: 755 of 4966 in 17.8 s |
| LA4.4 | giant_dune_scorpion | seed 0: 281 of 6953 in 14.9 s; seed 1: 317 of 6953 in 17.8 s; seed 2: 526 of 6953 in 15.3 s; seed 3: 228 of 6953 in 16.7 s |
| LA4.7 | great_roc | seed 0: 1681 of 4784 in 36.6 s; seed 1: 1322 of 4784 in 27.6 s; seed 2: 1410 of 4784 in 26.4 s; seed 3: 880 of 4784 in 25.5 s |
| LA4.7 | gold_thief_on_a_sand_strider | seed 0: 0 of 971 in 32.2 s; seed 1: 0 of 1054 in 31.8 s; seed 2: 468 of 7177 in 34.5 s; seed 3: 0 of 323 in 35.8 s |
| LA4.7 | jackal_sun_archer | seed 0: 622 of 10047 in 29.2 s; seed 1: 947 of 10047 in 29.8 s; seed 2: 1007 of 10047 in 19.5 s; seed 3: 251 of 10047 in 25.1 s |
| LA5.2 | giant_snow_stalker | seed 0: 431 of 2546 in 16.3 s; seed 1: 296 of 2546 in 10.9 s; seed 2: 502 of 2546 in 10.6 s; seed 3: 275 of 2546 in 11.6 s |
| LA5.2 | mammoth_bull | seed 0: 691 of 6444 in 19.8 s; seed 1: 0 of 6444 in 22.8 s; seed 2: left out (Snares fused away); seed 3: 238 of 6444 in 27.5 s |
| LA5.4 | giant_glacial_ram | seed 0: 940 of 2850 in 20.6 s; seed 1: 734 of 2850 in 12.4 s; seed 2: 943 of 2850 in 14.7 s; seed 3: 237 of 2816 in 15.4 s |
| LA5.4 | crag_wyvern_matriarch | seed 0: 652 of 5343 in 17.9 s; seed 1: 961 of 5343 in 18.0 s; seed 2: 1167 of 5343 in 13.6 s; seed 3: 606 of 5343 in 19.5 s |
| LA5.4 | frostbow_draugr | seed 0: 590 of 7481 in 21.0 s; seed 1: 664 of 7441 in 24.4 s; seed 2: 148 of 7481 in 18.3 s; seed 3: 537 of 7481 in 21.1 s |
| LA5.7 | frostbow_draugr | seed 0: 1280 of 5166 in 41.7 s; seed 1: 848 of 5166 in 39.8 s; seed 2: 959 of 5166 in 54.9 s; seed 3: 497 of 5166 in 41.5 s |
| LA5.7 | draugr_sled_robber | seed 0: 0 of 2224 in 35.6 s; seed 1: 0 of 1189 in 33.4 s; seed 2: 1294 of 6550 in 39.2 s; seed 3: 0 of 0 in 34.8 s |
| LA5.7 | mammoth_bull | seed 0: 877 of 10848 in 32.5 s; seed 1: 131 of 10848 in 39.2 s; seed 2: 1001 of 10848 in 46.0 s; seed 3: 703 of 10848 in 36.5 s |
| LA6.2 | giant_ash_thrall | seed 0: 375 of 2718 in 15.9 s; seed 1: 621 of 2718 in 13.4 s; seed 2: 531 of 2718 in 10.4 s; seed 3: 300 of 2718 in 11.2 s |
| LA6.2 | ruin_arbalester | seed 0: 458 of 6881 in 19.3 s; seed 1: 883 of 6881 in 20.9 s; seed 2: 179 of 6881 in 18.3 s; seed 3: 100 of 6825 in 70.3 s |
| LA6.4 | giant_iron_juggernaut | seed 0: 989 of 3051 in 18.9 s; seed 1: 541 of 3051 in 13.7 s; seed 2: 482 of 3051 in 17.1 s; seed 3: 598 of 3017 in 14.7 s |
| LA6.4 | ember_wyrm | seed 0: 824 of 5721 in 18.9 s; seed 1: 830 of 5721 in 16.9 s; seed 2: 1071 of 5721 in 14.3 s; seed 3: 513 of 5721 in 19.0 s |
| LA6.4 | twin_forge_wardens | seed 0: 719 of 7528 in 21.2 s; seed 1: 0 of 7528 in 24.1 s; seed 2: 718 of 7048 in 16.3 s; seed 3: 456 of 7048 in 16.3 s |
| LA6.7 | twin_forge_wardens | seed 0: 1396 of 4881 in 42.4 s; seed 1: 1063 of 4881 in 28.2 s; seed 2: 1194 of 5214 in 49.4 s; seed 3: 1506 of 4848 in 39.2 s |
| LA6.7 | ashen_tithe_rider | seed 0: 0 of 915 in 31.9 s; seed 1: 433 of 7208 in 36.1 s; seed 2: 117 of 1348 in 34.7 s; seed 3: 259 of 778 in 31.2 s |
| LA6.7 | basalt_behemoth | seed 0: 920 of 11648 in 27.1 s; seed 1: 442 of 11648 in 25.8 s; seed 2: 1807 of 11648 in 51.3 s; seed 3: 590 of 11648 in 26.4 s |
| LA7.2 | giant_gloam_hound | seed 0: 731 of 2891 in 12.7 s; seed 1: 510 of 2891 in 10.1 s; seed 2: 550 of 2855 in 10.5 s; seed 3: 282 of 2891 in 15.0 s |
| LA7.2 | briar_boggart | seed 0: 494 of 7318 in 17.6 s; seed 1: 200 of 7318 in 12.6 s; seed 2: 632 of 7318 in 17.6 s; seed 3: 619 of 7318 in 26.3 s |
| LA7.4 | giant_blackthorn_knight | seed 0: 625 of 3252 in 21.4 s; seed 1: 468 of 3252 in 14.6 s; seed 2: 255 of 3252 in 17.9 s; seed 3: 241 of 3252 in 16.3 s |
| LA7.4 | hollow_herald | seed 0: 873 of 6098 in 21.1 s; seed 1: 743 of 6098 in 22.2 s; seed 2: 122 of 6098 in 43.8 s; seed 3: 1100 of 6098 in 54.5 s |
| LA7.4 | deaths_head_moth | seed 0: 1339 of 8537 in 23.2 s; seed 1: 1430 of 8537 in 22.3 s; seed 2: 907 of 8537 in 19.4 s; seed 3: 1650 of 8537 in 28.3 s |
| LA7.7 | deaths_head_moth | seed 0: 2290 of 5889 in 42.6 s (ride ended in it); seed 1: 1225 of 4843 in 30.7 s (ride ended in it); seed 2: 885 of 2474 in 21.9 s (ride ended in it); seed 3: 1497 of 5928 in 46.5 s |
| LA8.2 | giant_dawn_lancer | seed 0: 482 of 3028 in 14.6 s; seed 1: 809 of 3064 in 11.4 s; seed 2: 307 of 3064 in 13.3 s; seed 3: 683 of 3064 in 15.6 s |
| LA8.2 | arbiter_of_rays | seed 0: 628 of 7755 in 25.2 s; seed 1: 959 of 7755 in 27.1 s; seed 2: 394 of 7755 in 19.9 s; seed 3: 803 of 7755 in 35.2 s |
| LA8.4 | giant_marble_acolyte | seed 0: 717 of 3453 in 20.9 s; seed 1: 444 of 3453 in 16.9 s; seed 2: 1004 of 3453 in 29.6 s; seed 3: 815 of 3453 in 20.5 s |
| LA8.4 | smoke_chain_bearer | seed 0: 744 of 6086 in 19.8 s; seed 1: 142 of 6086 in 21.8 s; seed 2: 975 of 5698 in 39.8 s; seed 3: 148 of 6437 in 27.8 s |
| LA8.4 | hierarch_of_the_host | seed 0: 1068 of 9065 in 26.7 s; seed 1: 620 of 9065 in 28.6 s; seed 2: 1852 of 9065 in 50.3 s; seed 3: 300 of 9037 in 22.6 s |
| LA8.7 | hierarch_of_the_host | seed 0: 964 of 6309 in 51.9 s; seed 1: 1612 of 6309 in 49.3 s; seed 2: 1362 of 6309 in 61.5 s; seed 3: 1525 of 6309 in 55.7 s |
| LA8.7 | treasury_chariot | seed 0: 88 of 1484 in 35.3 s; seed 1: 1637 of 9162 in 35.7 s; seed 2: 941 of 5041 in 36.8 s; seed 3: 123 of 2394 in 11.4 s (ride ended in it) |
| LA8.7 | seraph_of_the_long_watch | seed 0: 2148 of 13249 in 50.8 s; seed 1: 1441 of 8004 in 29.7 s (ride ended in it); seed 2: 2250 of 13249 in 58.1 s |

By seed, the 22 levels of 7 (f) below (rider `all`):

| Level | Boss | Seed by seed |
|---|---|---|
| LA1.2 | giant_gargoyle_hound | seed 0: 599 of 1820 in 9.1 s; seed 1: 263 of 1855 in 8.8 s; seed 2: 664 of 1855 in 7.8 s; seed 3: 225 of 1855 in 7.9 s |
| LA1.2 | brigand_quarrelmaster | seed 0: 322 of 4696 in 15.5 s; seed 1: 439 of 4696 in 15.9 s; seed 2: 444 of 4696 in 12.9 s; seed 3: 682 of 4696 in 24.1 s |
| LA1.3 | siege_breaker_ogre | seed 0: 314 of 2438 in 13.8 s; seed 1: 414 of 2438 in 9.4 s; seed 2: 377 of 2438 in 21.4 s; seed 3: 0 of 2438 in 14.1 s |
| LA1.3 | fox_plunder_rider | seed 0: 432 of 3656 in 18.1 s; seed 1: 0 of 0 in 32.4 s; seed 2: 184 of 3656 in 19.2 s; seed 3: 235 of 3656 in 21.3 s |
| LA1.3 | powder_badger | seed 0: 292 of 4812 in 16.4 s; seed 1: 441 of 5119 in 16.9 s; seed 2: 220 of 5119 in 14.3 s; seed 3: 125 of 5119 in 14.6 s |
| LA1.4 | brigand_quarrelmaster | seed 0: 349 of 2556 in 18.2 s; seed 1: 263 of 2556 in 17.9 s; seed 2: 416 of 2556 in 24.3 s; seed 3: 705 of 2556 in 19.9 s |
| LA1.4 | giant_battering_rammer | seed 0: 465 of 3068 in 10.8 s; seed 1: 414 of 3068 in 10.2 s; seed 2: 489 of 3068 in 10.1 s; seed 3: 465 of 3068 in 11.0 s |
| LA1.4 | battlement_gargoyle | seed 0: 1066 of 5368 in 15.5 s; seed 1: 1180 of 5368 in 16.4 s; seed 2: 1172 of 5368 in 15.8 s; seed 3: 612 of 5368 in 16.0 s |
| LA1.5 | powder_badger | seed 0: 668 of 2515 in 21.1 s; seed 1: 438 of 2515 in 12.9 s; seed 2: 112 of 2515 in 24.6 s; seed 3: 498 of 2515 in 17.4 s |
| LA1.5 | battlement_gargoyle | seed 0: 373 of 4013 in 14.8 s; seed 1: 224 of 4013 in 12.3 s; seed 2: 759 of 3975 in 16.4 s; seed 3: 378 of 4013 in 14.2 s |
| LA1.5 | siege_breaker_ogre | seed 0: 849 of 7022 in 16.1 s; seed 1: 464 of 7022 in 15.3 s; seed 2: 177 of 7022 in 15.7 s; seed 3: 494 of 7022 in 14.5 s |
| LA1.6 | fox_plunder_rider | seed 0: 520 of 2794 in 21.9 s; seed 1: 498 of 2794 in 23.3 s; seed 2: 882 of 2794 in 28.1 s; seed 3: 542 of 2794 in 23.5 s |
| LA1.6 | brigand_quarrelmaster | seed 0: 667 of 5239 in 16.0 s; seed 1: 341 of 5239 in 16.8 s; seed 2: 878 of 5239 in 16.1 s; seed 3: 626 of 5239 in 25.2 s |
| LA1.6 | skull_banner_warchief | seed 0: 303 of 5867 in 15.7 s; seed 1: 524 of 5867 in 14.0 s; seed 2: 143 of 5867 in 11.0 s; seed 3: 340 of 5867 in 14.1 s |
| LA1.7 | battlement_gargoyle | seed 0: 1143 of 3641 in 31.9 s; seed 1: 1061 of 3641 in 23.5 s; seed 2: 961 of 3641 in 28.6 s; seed 3: 818 of 3641 in 22.2 s |
| LA1.7 | fox_plunder_rider | seed 0: 296 of 5462 in 23.4 s; seed 1: 613 of 5462 in 32.1 s; seed 2: 0 of 1180 in 33.9 s; seed 3: 414 of 5462 in 28.4 s |
| LA1.7 | powder_badger | seed 0: 312 of 7187 in 19.4 s; seed 1: 1080 of 7646 in 25.0 s; seed 2: 883 of 7646 in 29.6 s; seed 3: 866 of 7646 in 21.4 s |
| LA1.8 | skull_banner_warchief | seed 0: 853 of 2996 in 19.3 s; seed 1: 0 of 3032 in 16.7 s; seed 2: 620 of 2996 in 24.4 s; seed 3: 172 of 3032 in 23.3 s |
| LA1.8 | siege_breaker_ogre | seed 0: 343 of 5684 in 17.8 s; seed 1: 503 of 5636 in 16.1 s; seed 2: 584 of 5684 in 15.8 s; seed 3: 494 of 5684 in 16.1 s |
| LA1.8 | brigand_quarrelmaster | seed 0: 544 of 7958 in 21.5 s; seed 1: 477 of 7958 in 26.8 s; seed 2: 455 of 7958 in 19.2 s; seed 3: 660 of 7958 in 26.1 s |
| LA1.9 | powder_badger | seed 0: 914 of 3666 in 24.5 s; seed 1: 548 of 3702 in 22.2 s; seed 2: 1372 of 3871 in 35.2 s; seed 3: 762 of 3702 in 31.5 s |
| LA1.9 | battlement_gargoyle | seed 0: 1047 of 5907 in 20.7 s; seed 1: 879 of 5907 in 19.6 s; seed 2: 1854 of 5907 in 37.0 s; seed 3: 623 of 5907 in 23.6 s |
| LA1.9 | skull_banner_warchief | seed 0: 445 of 8270 in 21.3 s; seed 1: 390 of 8270 in 22.5 s; seed 2: 826 of 8227 in 32.5 s; seed 3: 478 of 8270 in 56.8 s |
| LA2.1 | giant_dire_wolf | seed 0: 492 of 1918 in 9.3 s; seed 1: 398 of 1879 in 6.2 s; seed 2: 713 of 1918 in 14.6 s; seed 3: 54 of 1918 in 9.0 s |
| LA2.1 | briar_huntmistress | seed 0: 290 of 4856 in 14.1 s; seed 1: 176 of 4856 in 23.8 s; seed 2: 182 of 4856 in 20.0 s; seed 3: 807 of 4856 in 19.4 s |
| LA2.10 | wolfmother_thane | seed 0: 604 of 4534 in 37.4 s; seed 1: 397 of 4534 in 31.3 s; seed 2: 540 of 4534 in 24.3 s; seed 3: 660 of 4534 in 30.3 s |
| LA2.10 | hollow_sentinel | seed 0: 831 of 6802 in 18.9 s; seed 1: 91 of 6802 in 17.0 s; seed 2: 898 of 6802 in 15.2 s; seed 3: 991 of 6802 in 26.1 s |
| LA2.10 | the_horned_warden | seed 0: 3647 of 36540 in 99.8 s; seed 1: 1812 of 36540 in 95.2 s; seed 2: left out (Snares fused away); seed 3: 1842 of 36540 in 102.4 s |
| LA3.1 | giant_bog_drowned | seed 0: 321 of 2077 in 16.6 s; seed 1: 132 of 2077 in 9.0 s; seed 2: 656 of 2077 in 15.6 s; seed 3: 134 of 2077 in 9.0 s |
| LA3.1 | marsh_gas_ferryman | seed 0: 257 of 4898 in 16.2 s; seed 1: 398 of 5257 in 15.3 s; seed 2: 844 of 4941 in 22.8 s; seed 3: 261 of 4941 in 21.2 s |
| LA3.10 | drowned_colossus | seed 0: 1254 of 4982 in 31.2 s; seed 1: 967 of 4982 in 19.1 s; seed 2: 622 of 4982 in 22.1 s; seed 3: 1008 of 4982 in 18.5 s |
| LA3.10 | drowned_bell_captain | seed 0: 213 of 7438 in 35.6 s; seed 1: 413 of 7474 in 30.8 s; seed 2: 292 of 7474 in 21.1 s; seed 3: 460 of 7474 in 28.6 s |
| LA3.10 | the_drowned_baron | seed 0: 2467 of 36236 in 97.5 s; seed 1: 2332 of 36236 in 115.2 s; seed 2: left out (Snares fused away); seed 3: 1737 of 36198 in 72.0 s |
| LA4.1 | giant_jackal_raider | seed 0: 603 of 2235 in 11.4 s; seed 1: 312 of 2235 in 10.9 s; seed 2: 443 of 2202 in 16.8 s; seed 3: 412 of 2235 in 9.1 s |
| LA4.1 | giant_dune_scorpion | seed 0: 311 of 5658 in 14.2 s; seed 1: 701 of 5658 in 18.1 s; seed 2: 1484 of 5658 in 20.8 s; seed 3: 490 of 5658 in 18.7 s |
| LA4.10 | cinder_dung_roller | seed 0: 1006 of 4779 in 37.6 s; seed 1: 1122 of 5430 in 31.8 s; seed 2: 1009 of 5430 in 28.7 s; seed 3: 1072 of 5430 in 33.0 s |
| LA4.10 | giant_dune_scorpion | seed 0: 709 of 8146 in 20.5 s; seed 1: 599 of 8146 in 24.1 s; seed 2: 721 of 8146 in 19.4 s; seed 3: 396 of 8146 in 22.4 s |
| LA4.10 | pharaoh_of_dust | seed 0: 855 of 42180 in 109.8 s; seed 1: 940 of 42180 in 110.4 s; seed 2: 3733 of 42180 in 83.4 s; seed 3: 1562 of 42180 in 77.7 s |
| LA5.1 | giant_frost_draugr | seed 0: 391 of 2394 in 12.7 s; seed 1: 138 of 2394 in 11.6 s; seed 2: 248 of 2394 in 12.5 s; seed 3: 168 of 2394 in 11.7 s |
| LA5.1 | frostbow_draugr | seed 0: 539 of 6059 in 17.3 s; seed 1: 747 of 6059 in 21.3 s; seed 2: 227 of 5603 in 13.6 s; seed 3: 379 of 6059 in 32.4 s |
| LA5.10 | crag_wyvern_matriarch | seed 0: 1574 of 5878 in 46.0 s; seed 1: 1055 of 4434 in 28.2 s (ride ended in it); seed 2: 1315 of 5878 in 30.3 s; seed 3: 584 of 5513 in 36.8 s (ride ended in it) |
| LA5.10 | avalanche_ettin | seed 0: 990 of 8818 in 24.1 s; seed 2: 792 of 8767 in 19.0 s |
| LA5.10 | the_winter_sovereign | seed 0: 1506 of 47113 in 124.3 s; seed 2: left out (Snares fused away) |
| LA6.1 | giant_hellhound | seed 0: 254 of 2552 in 13.8 s; seed 1: 394 of 2552 in 10.3 s; seed 2: 293 of 2552 in 10.6 s; seed 3: 415 of 2552 in 10.2 s |
| LA6.1 | twin_forge_wardens | seed 0: 444 of 6072 in 17.3 s; seed 1: 173 of 6460 in 25.3 s; seed 2: 383 of 6420 in 15.6 s; seed 3: 898 of 6072 in 23.3 s |
| LA6.10 | ember_wyrm | seed 0: 1839 of 6326 in 48.4 s; seed 1: 1344 of 6326 in 32.4 s; seed 2: 1446 of 6326 in 45.4 s; seed 3: 1101 of 6326 in 36.1 s |
| LA6.10 | basalt_behemoth | seed 0: 625 of 9490 in 32.0 s; seed 1: 515 of 9490 in 18.6 s; seed 2: 998 of 9448 in 18.0 s; seed 3: 861 of 9490 in 27.0 s |
| LA6.10 | the_ashen_monarch | seed 0: 3794 of 52543 in 144.7 s; seed 1: left out (Snares fused away); seed 2: left out (Snares fused away); seed 3: 2540 of 52506 in 103.0 s |
| LA7.1 | giant_redcap_cutthroat | seed 0: 377 of 2710 in 14.9 s; seed 1: 441 of 2671 in 12.2 s; seed 2: 669 of 2675 in 10.7 s; seed 3: 501 of 2710 in 12.0 s |
| LA7.1 | deaths_head_moth | seed 0: 983 of 6861 in 17.5 s; seed 1: 481 of 6861 in 21.8 s; seed 2: 1142 of 6861 in 17.3 s; seed 3: 657 of 6861 in 24.9 s |
| LA7.10 | hollow_herald | seed 0: 721 of 6774 in 51.3 s; seed 1: 394 of 6774 in 51.7 s; seed 2: 1534 of 6774 in 44.6 s; seed 3: 693 of 6774 in 43.5 s |
| LA7.10 | briar_boggart | seed 0: 1371 of 10162 in 29.1 s; seed 1: 812 of 10162 in 26.2 s; seed 2: 1156 of 10162 in 19.0 s; seed 3: 1317 of 10162 in 43.8 s |
| LA7.10 | the_gloaming_queen | seed 0: 4156 of 50401 in 139.7 s; seed 1: 4788 of 50401 in 167.0 s; seed 2: left out (Snares fused away); seed 3: 3296 of 50401 in 163.5 s |
| LA8.1 | giant_brazen_eye_wheel | seed 0: 377 of 2869 in 13.5 s; seed 1: 263 of 2869 in 13.7 s; seed 2: 560 of 2869 in 11.4 s; seed 3: 245 of 2869 in 10.9 s |
| LA8.1 | hierarch_of_the_host | seed 0: 813 of 7262 in 21.4 s; seed 1: 1862 of 7262 in 39.8 s; seed 2: 275 of 7262 in 16.2 s; seed 3: 856 of 7196 in 29.4 s |
| LA8.10 | smoke_chain_bearer | seed 0: 1234 of 6356 in 49.4 s; seed 1: 1129 of 6789 in 35.5 s; seed 2: 1362 of 6789 in 37.0 s; seed 3: 1117 of 6356 in 48.9 s |
| LA8.10 | gold_seam_titan | seed 0: 1298 of 10833 in 27.9 s; seed 1: 1131 of 10833 in 19.5 s; seed 2: 1327 of 10833 in 19.1 s; seed 3: 1796 of 10833 in 44.1 s |
| LA8.10 | the_dawn_archon | seed 0: 5106 of 58148 in 154.3 s (ride ended in it); seed 1: left out (Snares fused away); seed 2: left out (Snares fused away); seed 3: 4579 of 62526 in 214.0 s |

NOT DONE: levels 3, 5, 6, 8, 9 of lands 2 to 8 (35 levels; held back for the walls' trial, as I hold the lead's order of it); rider `none`; a ride with the Snares evolved by the cards alone; bites split from Bleed. PICKS: none new, no code moved. O19, by the lead's word of 3:21 AM MT: no cut picture is built now, the whole shape stands as the pick it is (mutation.ts l.118), the row waits on the lead's eye after the walls' trial.

## BUILD-37 point 7 (f): the evolved Iron Snares on the bosses of 22 more levels (Dec 4, 2026)

Written at 02:21 MT (24-hour clock, read at the writing). A measure for the manager; no rule moved, nothing tuned. This commit holds the report alone, no code and no test; the code under it is e4bf4f72335df6e349b5581bbc1c37dfc7d3652c (the hand-in for t38, on the landed main 43ae4af6).

What was run (MEASURED, 1:40 AM to 2:20 AM MT, on the tree of fc473b56 with the scratch ride file its one untracked file, removed after; `git status --short` empty at the end): the same scratch file as the BUILD-32 section below (printed whole at its foot; committed nowhere), once a level:
`MAW_LEVEL=<level> MAW_RIDERS=all MAW_FORM=evolved MAW_SEEDS=0,1,2,3 MAW_OUT=<file> npx vitest run tests/sim/weapons/zz_maw.test.ts`
for LA1.2 to LA1.9, LA2.1 to LA8.1 and LA2.10 to LA8.10: 22 levels, 4 rides each, 88 of 88 tests passed (every ride to its end without a throw). The 22 runs went three abreast on this machine (4 cores); a ride is counted in ticks, so the numbers do not hang on the load. They are not whole runs and no whole run stood beside them.

What is the stand-in, as before (STATED): the rides are mine, steered by the riders' own mind (`riderStart`, `decide`, `makeMind`), rider `all`, the riders' seeds 0 to 3; the one thing not the riders' is that the knight holds `iron_snares` evolved at `rank_cap` from the first tick. A fight, the Snares' damage and the three places are counted as the BUILD-32 section says. The walls are the walls of 43ae4af6: a level whose rooms the walls' trial changes is to be ridden again after it.

How the 88 rides ended: 81 cleared, 7 ended in death (LA5.10: 2, LA6.10: 2, LA8.10: 3; with my start, so not a number of the riders' table). In 8 of the 28 rides of a tenth level the rider fused the Snares away (Stormward Snares) before the lord: those 8 lord fights hold no Maw and are left out; 2 rides of LA5.10 ended before the lord. So 18 lord fights are counted, 220 fights in all.

Pooled (same columns as below, but the first):

| Fights | Count | With no Snare damage | Snares of all damage | Share | Snares a second on the boss | Seconds a fight | Jaws sprung | Touching a waiting jaw | Nearer than every jaw | Farther |
|---|---|---|---|---|---|---|---|---|---|---|
| all 220 | 220 | 4 | 178718 of 1855132 | 9.6% | 27.2 | 29.9 | 1714 | 4.3% | 18.3% | 77.3% |
| land 1, levels 2 to 9 | 92 | 4 | 50256 of 421225 | 11.9% | 27.4 | 19.9 | 514 | 3.7% | 16.5% | 79.7% |
| lands 2 to 8, levels 1 and 10 | 128 | 0 | 128462 of 1433907 | 9.0% | 27.1 | 37.0 | 1200 | 4.5% | 19.0% | 76.4% |
| the first fight of a level | 88 | 2 | 57078 of 316558 | 18.0% | 28.7 | 22.6 | 684 | 3.8% | 19.0% | 77.1% |
| later fights, not lords | 114 | 2 | 70948 of 727525 | 9.8% | 29.5 | 21.1 | 680 | 3.5% | 17.0% | 79.4% |
| the lords of lands 2 to 8 | 18 | 0 | 50692 of 811049 | 6.3% | 23.3 | 120.8 | 350 | 5.6% | 19.1% | 75.3% |

Over the whole ride (the 80 rides that still held the Maw at the end): the Snares gave 9,122,683 of 33,406,937 damage, 27.3%.

What it says:
- The picture of LA1.1 holds on the other 22 levels: about 27 a second on a boss (LA1.1: 25 to 28), 4 fights of 220 with no Snare damage (LA1.1: 3 of 46), all four in land 1 (the Ogre of LA1.3, the Fox Plunder Rider of LA1.3 and LA1.7, the Warchief of LA1.8). The boss touches a waiting jaw about 4% of a fight and is nearer the knight than every jaw about 18% of it.
- The share falls as the boss's life grows, the rate does not: 18.0% of the first boss's damage, 9.8% of a later boss's, 6.3% of a lord's, at 28.7, 29.5 and 23.3 a second.
- The lords of lands 2 to 8 are not the Castellan of LA1.10 over again: 23.3 a second pooled (Castellan Vane: 7.7), 5.6% of the time on a jaw (he: 1.2%). The lowest lord is the Winter Sovereign, one fight: 12.1 a second, 3.2%.
- Lowest by rate: the Fox Plunder Rider (9.4 a second on LA1.3, 11.2 on LA1.7; but 25.2 on LA1.6) and the Drowned Bell Captain (11.9). Highest: the Battlement Gargoyle of LA1.4 (63.3) and the Giant Gargoyle Hound of LA1.2 (52.1).

By level and boss (the share and the rate: pooled, then in brackets the median and the least to the most of the fights):

| Level | Boss | Fights | With no Snare damage | Snares of all damage | Share | Snares a second on the boss | Seconds a fight | Jaws sprung | Touching a waiting jaw | Nearer than every jaw | Farther |
|---|---|---|---|---|---|---|---|---|---|---|---|
| LA1.2 | giant_gargoyle_hound | 4 | 0 | 1751 of 7385 | 23.7% (23.5; 12.1 to 35.8) | 52.1 (47.9; 28.5 to 85.1) | 8.4 | 16 | 5.7% | 17.3% | 77.1% |
| LA1.2 | brigand_quarrelmaster | 4 | 0 | 1887 of 18784 | 10.0% (9.4; 6.9 to 14.5) | 27.6 (28.0; 20.8 to 34.4) | 17.1 | 14 | 3.7% | 9.4% | 86.8% |
| LA1.3 | siege_breaker_ogre | 4 | 1 | 1105 of 9752 | 11.3% (14.2; 0.0 to 17.0) | 18.8 (20.2; 0.0 to 44.0) | 14.7 | 10 | 2.0% | 31.9% | 66.3% |
| LA1.3 | fox_plunder_rider | 4 | 1 | 851 of 10968 | 7.8% (5.7; 0.0 to 11.8) | 9.4 (10.3; 0.0 to 23.9) | 22.8 | 9 | 1.2% | 17.5% | 81.3% |
| LA1.3 | powder_badger | 4 | 0 | 1078 of 20169 | 5.3% (5.2; 2.4 to 8.6) | 17.3 (16.6; 8.6 to 26.1) | 15.5 | 12 | 3.9% | 17.5% | 78.5% |
| LA1.4 | brigand_quarrelmaster | 4 | 0 | 1733 of 10224 | 17.0% (15.0; 10.3 to 27.6) | 21.6 (18.1; 14.7 to 35.4) | 20.1 | 13 | 4.4% | 7.8% | 87.7% |
| LA1.4 | giant_battering_rammer | 4 | 0 | 1833 of 12272 | 14.9% (15.2; 13.5 to 15.9) | 43.5 (42.7; 40.6 to 48.4) | 10.5 | 16 | 2.9% | 27.8% | 69.4% |
| LA1.4 | battlement_gargoyle | 4 | 0 | 4030 of 21472 | 18.8% (20.8; 11.4 to 22.0) | 63.3 (70.4; 38.3 to 74.2) | 15.9 | 39 | 4.4% | 15.2% | 80.5% |
| LA1.5 | powder_badger | 4 | 0 | 1716 of 10060 | 17.1% (18.6; 4.5 to 26.6) | 22.6 (30.1; 4.6 to 34.0) | 19.0 | 15 | 4.5% | 15.1% | 80.5% |
| LA1.5 | battlement_gargoyle | 4 | 0 | 1734 of 16014 | 10.8% (9.4; 5.6 to 19.1) | 30.1 (25.9; 18.2 to 46.3) | 14.4 | 22 | 6.8% | 24.8% | 68.5% |
| LA1.5 | siege_breaker_ogre | 4 | 0 | 1984 of 28088 | 7.1% (6.8; 2.5 to 12.1) | 32.2 (32.2; 11.3 to 52.7) | 15.4 | 18 | 3.2% | 22.1% | 74.5% |
| LA1.6 | fox_plunder_rider | 4 | 0 | 2442 of 11176 | 21.9% (19.0; 17.8 to 31.6) | 25.2 (23.4; 21.4 to 31.4) | 24.2 | 25 | 2.7% | 15.6% | 81.7% |
| LA1.6 | brigand_quarrelmaster | 4 | 0 | 2512 of 20956 | 12.0% (12.3; 6.5 to 16.8) | 33.9 (33.3; 20.3 to 54.5) | 18.5 | 19 | 5.1% | 10.0% | 84.6% |
| LA1.6 | skull_banner_warchief | 4 | 0 | 1310 of 23468 | 5.6% (5.5; 2.4 to 8.9) | 23.9 (21.7; 13.0 to 37.4) | 13.7 | 13 | 3.8% | 16.6% | 79.9% |
| LA1.7 | battlement_gargoyle | 4 | 0 | 3983 of 14564 | 27.3% (27.8; 22.5 to 31.4) | 37.5 (36.3; 33.6 to 45.1) | 26.6 | 55 | 7.6% | 25.0% | 67.4% |
| LA1.7 | fox_plunder_rider | 4 | 1 | 1323 of 17566 | 7.5% (6.5; 0.0 to 11.2) | 11.2 (13.6; 0.0 to 19.1) | 29.5 | 15 | 1.4% | 16.9% | 81.7% |
| LA1.7 | powder_badger | 4 | 0 | 3141 of 30125 | 10.4% (11.4; 4.3 to 14.1) | 32.9 (35.1; 16.1 to 43.2) | 23.9 | 29 | 3.7% | 17.4% | 78.9% |
| LA1.8 | skull_banner_warchief | 4 | 1 | 1645 of 12056 | 13.6% (13.2; 0.0 to 28.5) | 19.7 (16.4; 0.0 to 44.2) | 20.9 | 26 | 3.2% | 25.1% | 71.7% |
| LA1.8 | siege_breaker_ogre | 4 | 0 | 1924 of 22688 | 8.5% (8.8; 6.0 to 10.3) | 29.2 (31.0; 19.3 to 37.0) | 16.5 | 14 | 1.2% | 24.9% | 73.9% |
| LA1.8 | brigand_quarrelmaster | 4 | 0 | 2136 of 31832 | 6.7% (6.4; 5.7 to 8.3) | 22.8 (24.5; 17.8 to 25.3) | 23.4 | 15 | 2.1% | 4.1% | 93.7% |
| LA1.9 | powder_badger | 4 | 0 | 3596 of 14941 | 24.1% (22.8; 14.8 to 35.4) | 31.7 (31.0; 24.2 to 39.0) | 28.4 | 38 | 4.0% | 11.8% | 84.2% |
| LA1.9 | battlement_gargoyle | 4 | 0 | 4403 of 23628 | 18.6% (16.3; 10.5 to 31.4) | 43.6 (47.5; 26.4 to 50.6) | 25.2 | 54 | 7.5% | 20.7% | 71.7% |
| LA1.9 | skull_banner_warchief | 4 | 0 | 2139 of 33037 | 6.5% (5.6; 4.7 to 10.0) | 16.1 (19.1; 8.4 to 25.4) | 33.3 | 27 | 2.5% | 5.5% | 92.0% |
| LA2.1 | giant_dire_wolf | 4 | 0 | 1657 of 7633 | 21.7% (23.4; 2.8 to 37.2) | 42.4 (50.9; 6.0 to 64.2) | 9.8 | 15 | 2.3% | 25.3% | 72.4% |
| LA2.1 | briar_huntmistress | 4 | 0 | 1455 of 19424 | 7.5% (4.9; 3.6 to 16.6) | 18.8 (14.8; 7.4 to 41.6) | 19.3 | 13 | 3.5% | 4.7% | 91.7% |
| LA2.10 | wolfmother_thane | 4 | 0 | 2201 of 18136 | 12.1% (12.6; 8.8 to 14.6) | 17.9 (19.0; 12.7 to 22.2) | 30.8 | 40 | 3.7% | 11.7% | 84.6% |
| LA2.10 | hollow_sentinel | 4 | 0 | 2811 of 27208 | 10.3% (12.7; 1.3 to 14.6) | 36.4 (41.0; 5.4 to 59.1) | 19.3 | 23 | 4.0% | 27.3% | 68.8% |
| LA2.10 | the_horned_warden | 3 | 0 | 7301 of 109620 | 6.7% (5.0; 5.0 to 10.0) | 24.5 (19.0; 18.0 to 36.5) | 99.1 | 56 | 5.2% | 28.6% | 66.1% |
| LA3.1 | giant_bog_drowned | 4 | 0 | 1243 of 8308 | 15.0% (11.0; 6.4 to 31.6) | 24.8 (17.1; 14.7 to 42.1) | 12.6 | 18 | 4.0% | 21.9% | 74.1% |
| LA3.1 | marsh_gas_ferryman | 4 | 0 | 1760 of 20037 | 8.8% (6.4; 5.2 to 17.1) | 23.3 (20.9; 12.3 to 37.0) | 18.9 | 17 | 5.0% | 12.7% | 82.1% |
| LA3.10 | drowned_colossus | 4 | 0 | 3851 of 19928 | 19.3% (19.8; 12.5 to 25.2) | 42.4 (45.4; 28.1 to 54.5) | 22.7 | 31 | 3.4% | 26.5% | 70.0% |
| LA3.10 | drowned_bell_captain | 4 | 0 | 1378 of 29860 | 4.6% (4.7; 2.9 to 6.2) | 11.9 (13.6; 6.0 to 16.1) | 29.0 | 19 | 2.3% | 18.9% | 78.8% |
| LA3.10 | the_drowned_baron | 3 | 0 | 6536 of 108670 | 6.0% (6.4; 4.8 to 6.8) | 23.0 (24.1; 20.2 to 25.3) | 94.9 | 42 | 6.6% | 9.0% | 84.4% |
| LA4.1 | giant_jackal_raider | 4 | 0 | 1770 of 8907 | 19.9% (19.3; 14.0 to 27.0) | 36.7 (36.9; 26.4 to 52.9) | 12.1 | 19 | 2.5% | 35.9% | 61.6% |
| LA4.1 | giant_dune_scorpion | 4 | 0 | 2986 of 22632 | 13.2% (10.5; 5.5 to 26.2) | 41.6 (32.5; 21.9 to 71.3) | 17.9 | 24 | 4.0% | 13.9% | 81.9% |
| LA4.10 | cinder_dung_roller | 4 | 0 | 4209 of 21069 | 20.0% (20.2; 18.6 to 21.1) | 32.1 (33.8; 26.8 to 35.3) | 32.8 | 37 | 3.4% | 15.1% | 81.5% |
| LA4.10 | giant_dune_scorpion | 4 | 0 | 2425 of 32584 | 7.4% (8.0; 4.9 to 8.9) | 28.1 (29.7; 17.7 to 37.2) | 21.6 | 22 | 2.5% | 30.1% | 67.4% |
| LA4.10 | pharaoh_of_dust | 4 | 0 | 7090 of 168720 | 4.2% (3.0; 2.0 to 8.9) | 18.6 (14.3; 7.8 to 44.8) | 95.3 | 45 | 4.6% | 37.0% | 58.3% |
| LA5.1 | giant_frost_draugr | 4 | 0 | 945 of 9576 | 9.9% (8.7; 5.8 to 16.3) | 19.5 (17.1; 11.9 to 30.8) | 12.1 | 21 | 3.1% | 16.1% | 81.0% |
| LA5.1 | frostbow_draugr | 4 | 0 | 1892 of 23780 | 8.0% (7.6; 4.1 to 12.3) | 22.4 (23.9; 11.7 to 35.1) | 21.1 | 16 | 4.6% | 5.3% | 89.8% |
| LA5.10 | crag_wyvern_matriarch | 4 | 0 | 4528 of 21703 | 20.9% (23.1; 10.6 to 26.8) | 32.0 (35.8; 15.9 to 43.4) | 35.3 | 59 | 4.1% | 20.9% | 75.0% |
| LA5.10 | avalanche_ettin | 2 | 0 | 1782 of 17585 | 10.1% (10.1; 9.0 to 11.2) | 41.3 (41.4; 41.1 to 41.7) | 21.6 | 14 | 2.8% | 16.2% | 80.7% |
| LA5.10 | the_winter_sovereign | 1 | 0 | 1506 of 47113 | 3.2% (3.2; 3.2 to 3.2) | 12.1 (12.1; 12.1 to 12.1) | 124.3 | 10 | 3.5% | 30.3% | 66.2% |
| LA6.1 | giant_hellhound | 4 | 0 | 1356 of 10208 | 13.3% (13.5; 10.0 to 16.3) | 30.2 (32.9; 18.4 to 40.7) | 11.2 | 13 | 2.7% | 35.2% | 61.9% |
| LA6.1 | twin_forge_wardens | 4 | 0 | 1898 of 25024 | 7.6% (6.6; 2.7 to 14.8) | 23.3 (25.1; 6.8 to 38.5) | 20.4 | 15 | 4.4% | 12.0% | 83.4% |
| LA6.10 | ember_wyrm | 4 | 0 | 5730 of 25304 | 22.6% (22.1; 17.4 to 29.1) | 35.3 (34.9; 30.5 to 41.5) | 40.6 | 74 | 3.8% | 16.7% | 79.4% |
| LA6.10 | basalt_behemoth | 4 | 0 | 2999 of 37918 | 7.9% (7.8; 5.4 to 10.6) | 31.4 (29.8; 19.5 to 55.4) | 23.9 | 26 | 2.2% | 19.8% | 78.1% |
| LA6.10 | the_ashen_monarch | 2 | 0 | 6334 of 105049 | 6.0% (6.0; 4.8 to 7.2) | 25.6 (25.4; 24.7 to 26.2) | 123.8 | 45 | 6.2% | 28.4% | 65.4% |
| LA7.1 | giant_redcap_cutthroat | 4 | 0 | 1988 of 10766 | 18.5% (17.5; 13.9 to 25.0) | 39.9 (38.9; 25.3 to 62.5) | 12.4 | 23 | 5.0% | 9.0% | 86.1% |
| LA7.1 | deaths_head_moth | 4 | 0 | 3263 of 27444 | 11.9% (12.0; 7.0 to 16.6) | 40.0 (41.3; 22.1 to 66.0) | 20.4 | 32 | 1.1% | 19.5% | 79.3% |
| LA7.10 | hollow_herald | 4 | 0 | 3342 of 27096 | 12.3% (10.4; 5.8 to 22.6) | 17.5 (15.0; 7.6 to 34.4) | 47.8 | 73 | 3.5% | 19.8% | 76.7% |
| LA7.10 | briar_boggart | 4 | 0 | 4656 of 40648 | 11.5% (12.2; 8.0 to 13.5) | 39.4 (39.1; 30.1 to 60.8) | 29.5 | 36 | 3.4% | 38.5% | 58.0% |
| LA7.10 | the_gloaming_queen | 3 | 0 | 12240 of 151203 | 8.1% (8.2; 6.5 to 9.5) | 26.0 (28.7; 20.2 to 29.7) | 156.7 | 85 | 6.1% | 5.7% | 88.3% |
| LA8.1 | giant_brazen_eye_wheel | 4 | 0 | 1445 of 11476 | 12.6% (11.2; 8.5 to 19.5) | 29.2 (25.2; 19.2 to 49.1) | 12.4 | 12 | 2.0% | 27.3% | 70.7% |
| LA8.1 | hierarch_of_the_host | 4 | 0 | 3806 of 28982 | 13.1% (11.5; 3.8 to 25.6) | 35.6 (33.6; 17.0 to 46.8) | 26.7 | 67 | 5.9% | 6.6% | 87.5% |
| LA8.10 | smoke_chain_bearer | 4 | 0 | 4842 of 26290 | 18.4% (18.5; 16.6 to 20.1) | 28.3 (28.4; 22.8 to 36.8) | 42.7 | 51 | 4.3% | 16.2% | 79.6% |
| LA8.10 | gold_seam_titan | 4 | 0 | 5552 of 43332 | 12.8% (12.1; 10.4 to 16.6) | 50.2 (52.3; 40.7 to 69.5) | 27.6 | 40 | 4.2% | 23.4% | 72.1% |
| LA8.10 | the_dawn_archon | 2 | 0 | 9685 of 120674 | 8.0% (8.1; 7.3 to 8.8) | 26.3 (27.2; 21.4 to 33.1) | 184.2 | 67 | 5.7% | 8.0% | 86.3% |

NOT DONE: levels 2 to 9 of lands 2 to 8 (56 levels); rider `none` on these levels; no ride of the riders' own command with the Snares evolved by the cards alone; no split of bites from Bleed; no second sample of the lords the rider fused the Snares away from. PICKS: none new, no code moved.

## THE HAND-IN FOR T38 (Dec 4, 2026): WEAPONS 15, 16 and 17 as ONE sha, on the landed main 43ae4af6

Written at 01:38 MT (24-hour clock, read at the writing). The last code commit is e4bf4f72335df6e349b5581bbc1c37dfc7d3652c; what follows it on the branch is this report only.

The chain over WEAPONS 14: 82b648a4 (WEAPONS 15, the stones at the ridge) -> ba679bb3 + 0be6c7d9 (WEAPONS 16, the Unbroken Charge's wind-ups) -> 9fa7c17f (WEAPONS 17, the seventeen real rides' time limit) -> 772d2b0a (the merge of origin/main 43ae4af65b8599bed82c3db995d1442215cdc460, t37 landed; never rebased) -> cd5d1a12 (mutation.ts: `cut` asks the contract's cutFrom; the stand-in is gone) -> e4bf4f72 (three more files' time limits, below).

e4bf4f72, by the lead's rule 1 of 1:22 AM MT and its mail of 1:29 AM MT ("any other of tests/sim/weapons under the rule's numbers"): tests/sim/weapons/whole_run.test.ts rides the loop (createSim) and stood on vitest's own 5,000 ms: a named `LIMIT = 240_000` on its eight runs (the seven builds and the first Ride's replay). tests/sim/weapons/plague_mire.test.ts (the crowd's counts, 1.3 to 1.7 s each alone) and tests/sim/weapons/plays.test.ts (three counts, about 1 s each alone) ride no real loop and read no pack, so the rule names no number for them; they stood on vitest's 5,000 and would fall under the load that felled the two real rides (about four times the time alone), so each has a named `LIMIT = 60_000`. No expect moves. Every other test of the folder takes under 0.5 s alone (MEASURED, `--reporter=verbose`) and stands on vitest's own limit: named here, not changed.

MEASURED ON THE LANDED MERGE, e4bf4f72 (the quick list of the folder, alone on the machine, begun 1:30 AM MT, read done 1:37 AM MT): `npx vitest run tests/sim/weapons` exit 0: 60 files passed of 60; 1,404 tests passed, 0 failed, 1 skipped; 412.34 s. `tsc --noEmit`: 0 errors. The 30 facts lines of the 17 real rides: identical to WEAPONS 14's (`sort | cmp`: same). The same list on cd5d1a12 (1:21 to 1:28 AM MT): 60 files, 1,404 passed, 1 skipped, exit 0.
MEASURED ON THE SCRATCH UNION WITH trial/t37 8bfbdb14 (the sections below): three whole runs, each exit 0, 807 files of 807: 12,106 passed (WEAPONS 15), 12,108 passed (WEAPONS 16), 12,108 passed (WEAPONS 17 with the cutFrom change laid on it); builds exit 0. e4bf4f72's three files' limits were NOT in a whole run: the quick list above holds them.
The rev touches no file the landing made anew (replays/, judged/, config/showcase.json, bots/out/, tests/sound/owed.json, tests/engine-math-owed.json, pipeline/PICTURE-MEMORY.tsv, src/data/): MEASURED, `git diff --stat 43ae4af6 e4bf4f72` names files of src/sim/weapons/, tests/sim/weapons/ and this report alone.

A FACT FOR THE REPLAY ON THE LANDED MERGE, STATED (src/sim/contract/hash.ts l.151): shapes are in the state's hash when the list is not empty; WEAPONS 16 adds tells to the Unbroken Charge, so a stored ride that carried that fusion would move its hashes with no hit moved. `npm run replay` was 7 of 7 on 0be6c7d9 before the merge; it is NOT run by me on the landed merge.

O424 (BUILD-41B 8 (a)): its one line that waited was the Unbroken Charge's tells; WEAPONS 16 builds it. None waits: closed when this sha lands.
One line to the effects' painter (1:21 AM MT, STATED): src/world/effects/weapons.ts has no look 'unbroken_charge' today, so the fusion's tells draw nothing; the day it paints the fusion its painter passes a `tell` by, as for the Lance and the Bulwark.

A CORRECTION of the section below (WEAPONS 17): "Before it, on that tree: tests/sim/weapons/mutation.test.ts 46 passed" was run on the scratch of WEAPONS 16 with the cutFrom change, not on the scratch of WEAPONS 17; the whole run of that section holds the file on its own tree.

PICKS: 103 marks in 28 files, 1 new since WEAPONS 14 (rune_stones.ts, `leaves`). NOT DONE: 7 (f), the evolved Snares measured beyond LA1.1; O693 not built, by ruling.

## WEAPONS 17 (Dec 4, 2026): the real rides' time limit, by the lead's order of 12:34 AM MT; and the contract's cutFrom, ready for the landing

Written at 00:58 MT (24-hour clock, read at the writing).

Code 9fa7c17fef37beaa6cc2999775e3d876fc564a45 (on top of WEAPONS 16): in each of the seventeen real rides, l.16 to l.20 of the file, the one line `const LIMIT = (level.lengthS + level.lengthS) * data.stepHz;` is `const LIMIT = 240_000;`. The old line was a count of steps handed to vitest as milliseconds (72,000 by the accident of the units; the lead's reading, STATED, and two reds under another agent's loaded run named by it: censer.real 87.1 s and plague_mire.real 81.1 s of 72 s). The number is the test's own time limit in milliseconds, the least the order names; it is no number of the game. No expect, no ride and no step limit moves: LIMIT is used nowhere but as the time limit of the `it`s (`rg -n LIMIT tests/sim/weapons/*.real.test.ts`, MEASURED: the one line and the `}, LIMIT);` lines alone).
The files, all under tests/sim/weapons/: blight_curse.real.test.ts, cathedral_of_dawn.real.test.ts, censer.real.test.ts, cinder_hatchets.real.test.ts, frost_horn.real.test.ts, frostfire_maelstrom.real.test.ts, iron_bulwark.real.test.ts, iron_snares.real.test.ts, plague_mire.real.test.ts, pyre_nova.real.test.ts, rime_glaive.real.test.ts, rune_stones.real.test.ts, saints_ray.real.test.ts, storm_falcons.real.test.ts, stormward_snares.real.test.ts, the_wild_hunt.real.test.ts, thunder_bell.real.test.ts.

The contract's cutFrom (the lead's word of 8:47 PM MT, Dec 3): it is in trial/t37 (src/sim/contract/clip.ts l.79) and not on main as this is written, so it is NOT on the branch yet: `cut` of mutation.ts becomes `return cutFrom(wallsOf(m), x, y, e.pos.x, e.pos.y);` (the import of firstHit goes) in the commit after the merge of the landed main.

MEASURED, THE WHOLE RUN, on a scratch merge (never pushed) of 9fa7c17f with trial/t37 8bfbdb14 AND that one change of mutation.ts laid on it, niced, alone, begun 12:35 AM MT, read done 12:57 AM MT: `npm test` exit 0: 807 files passed of 807; 12,108 tests passed, 0 failed, 1 expected fail, 52 skipped, 9 todo (12,170 in all); vitest's duration 1,305.02 s; tsc 0 errors. `npm run build` exit 0: dist/ holds 3,485 files, 99,157,887 bytes. The 30 facts lines of the 17 real rides: identical to WEAPONS 14's (`sort | cmp`: same). Before it, on that tree: tests/sim/weapons/mutation.test.ts 46 passed.

PICKS: 103 marks in 28 files, none new. NOT DONE: the merge of the landed main, the commit of cutFrom on it and the quick list (at the landing mail); 7 (f); O693.

## WEAPONS 15 and WEAPONS 16 (Dec 3, 2026): the manager's BUILD-37, 7 (c) and 9 (a), each a rev of its own

Written at 00:33 MT (24-hour clock, read at the writing). Both by the lead's order of 10:48 PM MT; both for t38 or after, nothing of them is in t37. Dec 3 turned to Dec 4 while the runs went; every time below is read from the clock.

MEASURED, THE TWO WHOLE RUNS, each on a SCRATCH merge with the trial's union trial/t37 = 8bfbdb14d115e61cd6af693e800b2eae98264f90, never pushed and never handed in (the lead's rule of 11:29 PM MT), niced, each alone:
- WEAPONS 15 (82b648a4 + trial/t37; the scratch merge differs from trial/t37 by the rev's 3 files alone, `git diff --stat`), begun 11:48 PM MT, read done 12:10 AM MT: `npm test` exit 0: 807 files passed of 807; 12,106 tests passed, 0 failed, 1 expected fail, 52 skipped, 9 todo (12,168 in all); vitest's duration 1,307.29 s; tsc --noEmit inside it, 0 errors. `npm run build` exit 0: dist/ holds 3,485 files, 99,157,595 bytes. The 30 facts lines of the 17 real rides: identical to WEAPONS 14's (`sort | cmp`: same).
- WEAPONS 16 (0be6c7d9 + trial/t37; differs from trial/t37 by the 5 files of the two revs alone), begun 12:10 AM MT, read done 12:32 AM MT: `npm test` exit 0: 807 files passed of 807; 12,108 tests passed, 0 failed, 1 expected fail, 52 skipped, 9 todo (12,170 in all); vitest's duration 1,298.74 s; tsc 0 errors. `npm run build` exit 0: dist/ holds 3,485 files, 99,157,844 bytes. The 30 facts lines: identical to WEAPONS 14's.
- NOT MEASURED YET: the quick list and tsc on the merge of the LANDED main (owed at the landing mail). One of the 52 skips is tests/tools/review.test.ts l.47, as in WEAPONS 14 (my sparse clone has no references/kit/parts/).

### WEAPONS 15, code 82b648a45afb56a40b57d53dd8064f35f803c34b: a stone's hit in the tick whose stretch reaches the ridge is a hit as any other (7 (c))

The manager's word (the lead's mail of 10:48 PM MT, STATED): "the hit lies before the edge, and after it the stone does what it does after any hit (BALANCE-weapons.md l.718), using one bounce; its next leg is judged by the ridge as every leg is. A stone that hit nothing still ends at the near edge".

What it holds:
- src/sim/weapons/rune_stones.ts: the one line that ended the stone (`if (stop) return false;` where a next foe stood in reach) is gone. A hit in the stretch that reaches the edge turns the stone to its next foe from the place it stands at the edge, using one bounce, or pays its returns where no next foe stands, as any hit. A stretch that hits nothing ends the stone at the near edge, as before. The outcome no longer hangs on where the ticks fall.
- src/sim/weapons/frame.ts: `shotMeets(f, x0, y0, x1, y1, r)` gives the whole meeting (place, share gone, the barrier's outward direction); `shotStop` calls it and is what it was.
- PICK, 1 new (rune_stones.ts, `leaves`; the manager's "its next leg is judged by the ridge as every leg is" does not say what a leg is that begins at the edge the stone turned at): a stone that has hit, stands at the barrier when its stretch begins (the share gone is none) and flies away from it by the barrier's own outward direction there is not stopped by it. A leg into the barrier or along it ends at once, having hit nothing. A stone that has hit nothing is judged as before. Why it is needed, MEASURED: with the manager's line alone the next leg, which begins at the stop place, met the barrier at share 0 by the rounding of the place and ended the stone before it flew (red control 2 below). To undo: drop `leaves`.

Tests, red first (MEASURED, read done 10:53 PM MT): tests/sim/weapons/stops_shots.test.ts, the describe "rune_stones: a hit in the tick whose stretch reaches a barrier that stops shots is a hit as any other", 2 tests: "with an unhit foe in reach on the near side, the stone turns to it at the edge, using one bounce, and hits it" and "with no foe in reach, the hit in that tick pays its returns to the body it hit, and no stone flies past the edge". The scene is laid from the thrown stone read from the slot (its place, heading, step, radius), the wall's edge half a step past a whole count of steps; every number is read from the settings or the slot.
- The file: 19 passed.
- Red control 1 (rune_stones.ts and frame.ts as they were at a81b6ae2): 1 failed (no turn at the edge), 18 passed.
- Red control 2 (the manager's line alone, `leaves` forced false): 1 failed (the next foe is never hit), 18 passed.
- stops_shots and the two rune_stones test files together: 3 files, 86 passed.

### WEAPONS 16, code 0be6c7d9bd594ce28b45437cc705feb49e6da418 (ba679bb3 + one line): the Unbroken Charge shows its wind-ups as its parents do (9 (a))

The lead's pick is overturned by the manager (STATED, the lead's mail of 10:48 PM MT): "the fusion shows its wind-up as its parents do (BALANCE-weapons.md l.1239, l.1099, l.125 wind-up 0.08 s, l.133 bulwark 0.1)".

What it holds (src/sim/weapons/unbroken_charge.ts):
- The thrust's wind-up: a shape `tell@<the attack's start>`, phase `tell` for its whole life, from the attack's start to the tick before its hit window opens: the lane the thrust will be, as it lies from the knight on that tick, as knight_lance.ts tells it. A shape of its own beside the lane; the lane keeps its start at the window's first tick.
- The wave's wind-up: a shape `waveTell@<the tick the wave was called>`, phase `tell`, from the tick the attack's first hit lands (the beat `land`) to the tick before the wave hits: the whole circle the wave will reach, round the knight on that tick, as iron_bulwark.ts tells it. Its start is reckoned (the wave's tick less w_bulwark_windup_s), so nothing more is kept in the slot's own.
- No new pick: the two tells' places are the parents' picks (knight_lance.ts and iron_bulwark.ts at `tell@`), carried by "as its parents do". The fusion's own standing pick is unchanged: its wave takes the Bulwark's wind-up and hit span not scaled by the attack's period.

Tests (tests/sim/weapons/contract3.test.ts), red first (MEASURED):
- 2 new, in the describe of the tells: "unbroken_charge: a thrust's wind-up shows the lane it will be ..." and "unbroken_charge: a wave's wind-up shows the whole circle it will reach ...". Before the code: 2 failed, 257 passed ("expected +0 to be 6"; "expected [] to deeply equal [ 6, 72, 138, 204, 270, 336 ]").
- With the code and the old letter of the lanes' test: 1 failed, 258 passed ("expected 12 to be less than or equal to 6"): the test the lead named.
- The letter changed, the sense kept ("unbroken_charge: each jab shows its lane ..."): the lanes counted are the LIVE ones, at most one an attack; every capsule is a live lane or a tell, a tell never becomes a lane, and the place, length and width are held for both. `held` (the tells' common reading) takes a reading of which bodies are the told shape's own, since the fusion's thrust goes on hitting in its lane while its wave is told; the parents' calls are unchanged. After it: 259 passed.
- Red control A (the wind-up shown with no phase, so live): 2 failed, 257 passed (the lanes' test: "expected 12 to be less than or equal to 6").
- Red control B (the tell under the lane's own name, one shape that is told and then live): 3 failed, 256 passed (the lanes' test: "expected 'tell' to be 'live'"; and the test "a shape keeps its id, its start and its kind for its whole life").

NO HIT CHANGES, MEASURED:
- The fusion itself, with and without the tells (a scratch test, not committed: seven still bodies, the fusion at its row, three snares' lives of ticks, standing and riding straight; unbroken_charge.ts of 0be6c7d9 against that of 82b648a4): the hits (102 standing, 118 riding), the events (37 and 53), the bodies' health and places and the slot's own are equal to the byte (`cmp`: same, 40,346 bytes each); the shapes said grew from 436 to 640 shape-ticks standing and from 453 to 641 riding.
- `npm run replay` (the 7 replays, twice, at 30, 60 and 120 pictures a second): on 0be6c7d9, niced, begun 11:26 PM MT and read done 11:48 PM MT: exit 0, "PASS  7 of 7 replays equal at every checkpoint and at the end, and at 30, 60, 120 pictures a second". The same on ba679bb3's tree (before its commit; begun 10:56 PM MT, read done 11:18 PM MT): exit 0, 7 of 7. Both hold WEAPONS 15 too.
- The 30 facts lines of the 17 real rides (`RIDE_FACTS=... npx vitest run tests/sim/weapons/*.real.test.ts`, on ba679bb3, read done 11:25 PM MT): 17 files, 66 passed, 1 skipped; the 30 lines identical to WEAPONS 14's (`sort | cmp`: same). This holds WEAPONS 15 too.
- A FACT FOR THE LEAD, STATED (src/sim/contract/hash.ts l.151): the state's hash leaves `shapes` out only when the list is empty, so the hash of a tick on which a tell stands differs from what it was. No rule reads the list and no hit moves, but a stored ride that carried the Unbroken Charge would move its hashes. None of the 7 replays and none of my 30 facts lines moved.

MEASURED on 0be6c7d9, before the merge of the landing: tsc --noEmit 0 errors; the weapons' folder less the real rides (`npx vitest run tests/sim/weapons --exclude '**/*.real.test.ts'`): 43 files, 1,338 passed, 0 failed (1,334 + 2 of WEAPONS 15 + 2 of WEAPONS 16).

THE CENSER (BUILD-37 4), one line sent to the effects' painter and to the scene (the clock read 10:57 PM MT as they went), STATED (read, not run): the rules say the reach on every tick in state.shapes, weapon 'censer', one circle round the knight whose r is the very radius that hits on that tick (censer.ts l.41 to l.43, l.50 to l.51: the row's w_censer_radius_L or w_censer_radius_L_evolved, times Area under the radial cap). The scene reads it at src/scenes/level/model.ts l.1767 (shapeInto: it.size = s.r); the painter scales its picture by item.size / w_censer_radius_L_evolved (src/world/effects/open.ts l.272; index.ts l.130, l.238). So the item's size is the reach at each level already; whether the painted puffs reach that circle's edge (open.ts l.261, "The puffs end a little inside the circle of the rules") is the painter's to judge.

PICKS: 103 marks in 28 files (`rg -c "PICK \(" src/sim/weapons tests/sim/weapons`): 102 of WEAPONS 14 + `leaves`.

NOT DONE: the merge of the landed main and the quick list on it (at the landing mail of t37); the swap of `cut`'s stand-in for the contract's cutFrom (when it is on main); 7 (f), the evolved Snares measured beyond LA1.1 (after the landing); O693 not built, by ruling.

## WEAPONS 14 (Dec 3, 2026): O19 over the landed t36, main 36e6bd11 merged

Written at 22:19 MT (24-hour clock, read at the writing).

The code of the rev is ceccc18e235c20581bd50c20f3444d0bcc3d520d: c46c66cd (O19, the section below) + 0c04d095 (report) + the merge of main 36e6bd11 (t36 landed; the lead's mail of 9:56 PM MT) + one change of mutation.ts: `wallsOf` now calls the contract's clipWalls(state) of the landed src/sim/contract/clip.ts, and `cut` carries the line that names the door that takes its place (`cutFrom(walls, x0, y0, x, y)` of clip.ts, the contract agent's commit 2990d68b on agent/integration, not on main yet; STATED by its mails of 8:33 and 8:56 PM MT to be the same reading place for place). The commit that adds this section holds this report alone.

FAULTS OF MY OWN:
- tests/sim/weapons/mutation.test.ts, the Blight line's stage 3 test of the spread was vacuous since it was written: the body was killed by the test's own call of enemies.damage after the fire of the tick, which notes no kill of the frame, so no spread ran, and the one expect on the marks was `every` over an empty list. Cured in c46c66cd (the section below): a kill inside the fire by the line's own weapon, and an expect of the one mark at the raised bonus. The rule passed it unchanged.
- My line to the lead of 8:28 PM MT said O19 moves the rides' hashes. It moves none today (no module lays a solid of class 'wall'); corrected by mail at 8:46 PM MT, measured below and in the whole run.
- The first commit of the section below carried a stamp in its title one minute ahead of the clock (8:47 for a read of 8:46); corrected in 0c04d095.

MEASURED, THE WHOLE RUN OF THE REV, on ceccc18e itself (agent/weapons with the landed main 36e6bd11 merged; no scratch), niced, alone, begun 9:57 PM MT and read done at 10:18 PM MT (both read from the clock):
- `npm test` exit 0: 775 files passed of 775; 11,691 tests passed, 0 failed, 1 expected fail, 52 skipped, 9 todo (11,753 in all); vitest's own duration 1,286.92 s. tsc --noEmit is inside it: 0 errors.
- `npm run build` exit 0: dist/ holds 3,428 files, 95,429,306 bytes.
- Against the lead's count on the landed main (STATED by its mail of 9:56 PM MT: 11,682 passed, 51 skipped): 10 more tests in all, which are the 10 of O19; one test more is skipped here and one fewer passes than that sum gives. Which test it is, found after the hand-in mail (10:19 PM MT): tests/tools/review.test.ts l.47, `it.skipIf(!hasKit)`, "reads the cut of the repo's own kit pieces (needs references/kit/parts/ in the clone; skipped without it)". MEASURED: `ls references/kit/parts` in this sparse clone: no such directory (rule 1 of the build: references/ is never checked out whole here); the run's log lists the file as "19 tests | 1 skipped", and the skips of the 15 files that have any sum to 52. So the one skip is the clone's, not the rev's.
- The 30 facts lines of the 17 real rides (RIDE_FACTS in the whole run): identical to those of the run on 7a5b39ce + O19 (`sort | cmp`: same), so t36 and O19 move no line of them.
- Before the whole run, on ceccc18e: tsc 0 errors; tests/sim/weapons/mutation.test.ts 46 passed.

PICKS: 102 marks in 28 files; the 3 new are listed in the section below. NOT DONE: as the section below, less the call of clipWalls, which is done.

## WEAPONS 14, the code before the merge of the landed t36 (Dec 3, 2026, 8:46 PM MT, clock read before the commit): O19, the walls cut the areas of the mount's lines

OWED 40 row O19 (game-plan/BALANCE-build.md l.142, "area effects clip against impassable terrain, travel does not go through walls"; l.172, "Retain target-side caps and any view/terrain clipping"), by the lead's order of 8:26 PM MT and its change of 8:30 PM MT: no second meaning of a clip; the contract's ONE reading (src/sim/contract/clip.ts of trial/t36 3e2a662d, read only, never merged).

What it holds (src/sim/weapons/mutation.ts, tests/sim/weapons/mutation.test.ts):
- `wallsOf(m)`: the solids of class 'wall' that stand (solidsOf), taken once a tick by the first effect that asks. `cut(m, x, y, body)`: true when the line of no width from the area's point to the body's place meets a wall (firstHit, radius 0). A cut body is out of the area: no hit, no status, no push, and a search that takes the nearest passes it by and takes the next.
- The areas cut, and the point each is cut from: Steel 3's pulse (the knight); Fire's trail (the nearest point of the piece's spine; a cut piece does not count as entered, so an older open piece under the body still does); Storm 1's sparks (the knight; a cut body's rearm is not spent); Storm 2's arc (the knight); Storm 3's jumps (the body the jump leaves); Frost's breath (the knight, the sector's origin); Holy 2's wings (the knight, where the box begins); Blight 2's puff (the knight); Blight 3's spread (the corpse).
- Not cut, and why: Steel's and Blight's touch (real mount-body contact, BLD l.172); Holy 3's flash (the on-screen target search, l.172; it has no place on the ground); Halo (a heal "at any distance", l.160); Blight 3's "Max corpse distance from rider" (a centre-to-centre range that says whether the spread happens, l.163, not an area that reaches bodies).
- The shapes said to the scene stay whole (the circle, the sector, the box, the capsule): the contract has no cut form of a weapon's shape. STATED.
- The stand-in comment of mutation.ts ("terrain clips nothing") is ended.

STAND-IN, named: clip.ts is not on main yet (it is in trial/t36), so `wallsOf` and `cut` are written here and are clipWalls and the contract agent's coming `cutFrom(walls, x0, y0, x, y)` to the bit (the contract agent's mail of 8:33 PM MT, STATED: "your pick is the same reading to the bit ... swap the call when I mail the sha"). After the merge of the landed t36 `wallsOf` calls clipWalls; `cut` calls cutFrom once that is on main (the contract agent hands it in for t37, so not before t37 lands).

PICKS, 3 new (102 marks in 28 files; MEASURED by `rg -c "PICK \(" src/sim/weapons tests/sim/weapons`):
1. mutation.ts, `wallsOf` (BLD l.142 says "impassable terrain" and names no class of solid): the walls alone, never a pillar, a prop, a gate or a barrier, as the enemies' danger marks are cut (ENEMIES-elites.md l.20) and as the lead ordered. To undo: another list in that one function.
2. mutation.ts, `cutFromSpine` (the contract's clipCentre names no point for a capsule): the Fire trail is cut from the nearest point of the piece's spine to the body. To undo: the piece's newer end, or no cut of the trail.
3. mutation.ts, the wings (clipCentre names no point for a box): a wing is cut from the knight's place, where its box begins. To undo: drop `open` at that line.
Also by the same reading and not a pick of mine: the body's place is its centre, as clipCuts asks the rider's place; a big body whose rim is in an area and whose centre is behind a wall is cut.

Tests, red first (MEASURED; ended 8:36 PM MT by the clock; begun after the contract agent's mail stamped 8:33 PM MT, the start not read): the describe "the walls cut the areas of the lines (O19)", 10 tests, one clause each. Each of nine lays its scene twice, with a wall and with a pillar of the same shape at the same place, and expects the pillar to cut nothing; the tenth is a wall that does not stand between. On b4795f12's mutation.ts: 9 failed, 37 passed. With the change: 46 passed. With the change taken out again (HEAD's mutation.ts): the same 9 failed.

A FAULT OF MY OWN TEST, cured here: mutation.test.ts, "Blight ... stage 3: the death of a Rotted body near the knight marks the nearest living round its corpse, at the raised bonus" proved nothing since it was written. Its body was killed by the test's own call of enemies.damage after the fire of the tick, which notes no kill of the frame, so no spread ever ran, and its one expect on the marks was `every` over an empty list. Found by the wall test's pillar control, which stayed false. Now the body stands in the path of the line's own weapon (found by a ride against a row of bodies: `struckWithin`), is Rotted by its hit, and dies to its next hit inside the fire; the expect is the list of the other body's marks equal to one mark of the raised bonus. The test is stronger, not weaker; the rule was right all along (MEASURED: it passes on b4795f12's mutation.ts).

MEASURED (on b4795f12 + this change, before the commit):
- tsc --noEmit: 0 errors.
- `npx vitest run tests/sim/weapons --exclude "**/*.real.test.ts"`: 43 files, 1,334 passed, 0 failed (1,324 + the 10).
- `RIDE_FACTS=/tmp/f14.txt npx vitest run tests/sim/weapons/*.real.test.ts` (8:36 to 8:43 PM MT): 17 files, 66 passed, 0 failed, 1 skipped; 30 facts lines.
- The facts and O19: 27 of the 30 lines are WEAPONS 12's; three differ (cinder_hatchets base and storm_falcons base: the rider's health 60.0 for 55.0; plague_mire base: dealt 5264.3 for 5265.2, health 40.0 for 45.0). Those three files run again on b4795f12's own mutation.ts give the same 6 lines to the letter as with the change (`grep -Fxc`: 6 of 6). So the three lines moved with main between f7c9f80a and 7a5b39ce (t34, t35), not with O19, and O19 moves no line of the 30.
- Why it moves none: no module lays a solid of class 'wall' today. `git grep "class: 'wall'" 3e2a662d -- src/sim src/scene` gives nothing, and the one place of the field that names the class is a comment (src/sim/field/solids.ts l.166). So on LA1.1 as it stands no stored ride and no replay moves by this rev; they move on the first map that lays walls.

NOT DONE:
- The swap of `cut` for the contract's cutFrom (waits on its landing).
- The cut of the shapes shown (no form for it in the contract; named above).
- O424 (the Unbroken Charge's tells: waits on the manager), O693 (the per-body read in showStatuses: the lead's ruling of 8:30 PM MT, NOT BUILT), the ridge's four picks.

## WEAPONS 13 (Dec 3, 2026, 4:04 PM MT): the helper's fire_beat.test.ts through this branch, main f7c9f80a merged; and the riders' own rides of the evolved Snares

The code of the rev is 504a0670 (WEAPONS 12 27f3970b + the Snares' report 8b9de1bb + the helper's test file f71c3732 + the merge of main f7c9f80a). The commit that adds this section holds this report alone.

What it holds beyond WEAPONS 12:
- tests/sim/weapons/fire_beat.test.ts, new, 17 tests, the helper's file of WEAPONS-2 2341889b taken unchanged (`git diff 2341889b f71c3732 -- tests/sim/weapons/fire_beat.test.ts` is empty; MEASURED). OWED O26: each of the helper's six weapon files (saints_ray, rime_glaive, rune_stones, storm_falcons, the_wild_hunt, stormward_snares) says `fire` and every beat names its slot's item, index and form; the four that start on the cooldown's clock (frame.ts `cycle`) say one `fire` for each attack the slot counts, where the knight stands. No file of src/ moved. The helper's report is its own (work/reports/weapons_helper.md on agent/weapons-2), not taken.
- The merge of main f7c9f80a (t33d landed), by the lead's mail of 3:30 PM MT. After it `git diff --stat HEAD origin/main` names my files alone: 7 of src/sim/weapons and tests/sim/weapons, and this report.

MEASURED:
- Between the helper's mail of 3:11 PM MT and 3:12 PM MT (clock read at the end), on the tree of f71c3732 (the file staged, committed after the runs): `npx vitest run tests/sim/weapons/fire_beat.test.ts`: 1 file, 17 passed. Red control of mine: `cycle` of frame.ts saying no beat: 14 failed, 3 passed (the three whose `fire` is their own call and not the cycle's: the Falcons at both rows and the Hunt); restored, `git diff --stat src/sim/weapons` empty. `npx vitest run tests/sim/weapons --exclude '**/*.real.test.ts'`: 43 files, 1324 passed, 0 failed.
- 3:20 to 3:39 PM MT, a whole run on the old main (local scratch 1d36937a = 27f3970b + 08e5cea9 + ccc28a11 + 2a21a346 + f71c3732): npm test exit 1 by the four named world reds alone (tests/world/marks/marks.test.ts 3, tests/world/sheets/door.test.ts 1); 627 files, 9615 passed, 4 failed, 1 expected fail, 47 skipped, 14 todo; build exit 0. Superseded by the next line.
- 3:45 to 4:04 PM MT, THE WHOLE RUN OF THE REV, niced, alone, on local scratch 6e1fc899 (parents: trial/t34 5e001e6f and 504a0670; never pushed), as the lead's mail of 3:40 PM MT asks: tsc --noEmit 0 errors; `npm test` exit 0: 708 files passed, 10,864 passed, 0 failed, 1 expected fail, 47 skipped, 13 todo, 1113 s; `npm run build` exit 0, dist/ 3,338 files, 93,544,266 bytes. The 30 facts lines of the real rides, sorted and compared by cmp: identical to WEAPONS 12's (and so to WEAPONS 11's).
- tsc on 504a0670 itself (agent/weapons, main merged): 0 errors. A whole run on 504a0670 alone was begun at 3:39 PM MT (clock read) and stopped by me after the lead's mail of 3:40 PM MT and before 3:45 PM MT (the minute not read) for the run above; it gave no count.

Also MEASURED in this stretch, for other agents' revs (mailed to the lead at the time):
- The land rules' rev 7 067bd0de (2:43 to 2:50 PM MT, scratch 0f7b644a + 08e5cea9 + ccc28a11 + 2a21a346 + 067bd0de, tsc 0): the profile of iron_bulwark.real "rank 1": rosterBody 4.00 s to 0.01 s own time, carriesGlamour 0.27 s to 0.00 s; bodies.ts + glamour.ts + landrule.ts 7.24 s to 2.46 s with formation.ts and ruleland.ts; 4.8 s given back of 59.8 s. The 17 real rides 66 passed, 1 skipped; the 30 facts lines identical.
- The enemies' 3a263ae7 (3:13 to 3:20 PM MT, scratch f71c3732 + the three cures + 3a263ae7, tsc 0): the 17 real rides 66 passed, 0 failed, 1 skipped; the 30 facts lines identical to WEAPONS 12's. No test of mine expects a regular moved by a push in its tell, and no ride moved.

The riders' own rides of the evolved Snares (STATED: the riders' agent's mail of 3:51 PM MT and its correction of 3:52 PM MT; its tree 65bfea22, its probe; not run by me):
- No ride of the gate holds the Snares at all: LA1.1, seeds 0 to 19, the three riders, 40 distinct rides, 0 with iron_snares. Its reason, STATED: every rider starts as a new save's first Ride (bots/riders.ts `riderStart`: poolUnlocks [], loan null) and the Snares are a found weapon (GAME-PLAN-systems.md l.154), so no hand deals them; the same holds on every level.
- With `poolUnlocks: ['iron_snares']` put into the start, the same rides: 16 of 40 hit with the Snares, 5 evolve them by the cards, 4 hold them evolved through the Siege-Breaker Ogre's fight. On the Ogre: none seed 8: 64 of 289 hits, 852 damage in 888 ticks; all seed 8: 30 of 218, 378 in 644 ticks; all seed 11: 39 of 228, 537 in 534 ticks; all seed 16: 7 of 146, 86 in 975 ticks. By the loop's 60 ticks a second (my reckoning from its ticks, not its number): 57.6, 35.2, 60.3 and 5.3 a second; my own 22 fights of the Ogre gave 27.9 a second pooled, 0.0 to 59.8. The fifth ride fused the Snares away (Stormward Snares) before the Ogre. In all five the first boss, the Giant Boar Raider, was fought with the base Snares.
- So the two readings agree in size, and the riders' adds one fact mine could not: as the riders stand, the evolved Snares are in none of the gate's rides.

PICKS: none new; 99 marks in 28 files (`rg -c "PICK \(" src/sim/weapons tests/sim/weapons`).

NOT DONE: the Unbroken Charge's tells (contract3.test.ts l.505; the lead: the fusion stays without tells); the per-body read left in `showStatuses`; the ridge's four picks wait on the manager (the Volley's burst past the ridge, a stone's returns still paid, Sunderlance's line a thrust, a ball on its chain swung); the Snares on a boss beyond LA1.1 and LA1.10.

## BUILD-32 point 2 (g), the manager's ASK (Dec 3, 2026, 3:10 PM MT): what the evolved Iron Snares do to a boss over the riders' whole fights

Asked by the manager in BUILD-32 ("what the evolved Snares do to a boss over the riders' whole fights, not the bed's boss that stands on the knight") and given to me by the lead at 2:39 PM MT ("the riders' agent gives the rides, you read the hits"). No rule moved and nothing is tuned; this commit holds the report alone, no code and no test.

Where the rides came from (STATED, and a stand-in): the riders' agent had not answered when the line was ready (asked by mail; the stamp 2:50 PM on that mail was typed by me and is wrong, it left at about 2:41 PM). So the rides are mine, played by the riders' own mind: a scratch file, printed whole at the foot of this section and committed nowhere, that makes the loop's `createSim` with the riders' start (`riderStart` of bots/riders.ts), steers every step by `decide` of bots/policy.ts with `makeMind` as bots/command.ts l.280 makes it, and plays to the run's end, as `playRun` does. One thing is not the riders': the knight holds `iron_snares` from the first tick (rank `rank_cap`, form evolved or base), put into the build as tests/sim/weapons/real_ride.ts puts it. The seeds are the riders' (from the model's first seed, 0, on). The riders `none` and `expected` ride the same runs on a new save (bots/README.md), so `none` and `all` are the two that differ.

MEASURED on 27f3970b (agent/weapons, the scratch file its one untracked file), 2:52 PM to 3:09 PM MT, all rides to their end without a throw (40 of 40 tests passed; 39 rides cleared the level, 1 of the rank 5 rides of `none` ended in death):
- `MAW_RIDERS=all MAW_FORM=evolved MAW_SEEDS=0,...,11 npx vitest run tests/sim/weapons/zz_maw.test.ts`: 12 passed.
- the same with `MAW_RIDERS=none`: 12 passed.
- `MAW_FORM=base` with `all` and with `none`, the same 12 seeds: 12 and 12 passed. In these the rider evolved the Snares by his own cards before 31 of the 44 fights the Snares were still held in, so they give a second sample of the Maw and a small one of rank 5.
- `MAW_LEVEL=LA1.10 MAW_RIDERS=all MAW_FORM=evolved MAW_SEEDS=0,1,2,3`: 4 passed (three fights a ride, the last the lord Castellan Vane).

What is counted: a fight is from the first tick the boss's stage is past `warning` to its end; the Snares' damage is the sum of `enemyHit` events on the boss's body whose `weapon` is `iron_snares` (bites and the Bleed they lay), "by all" the sum of every `enemyHit` on it; the three places are the boss's own on each world tick: its hurt circle touches the trigger circle of a jaw that waits, or it is nearer the knight than every waiting jaw, or farther. A fight before which the Snares had been fused away (Stormward Snares) is left out: 7 fights in all. In "share" and "a second" the first number is the pool's, the bracket holds the median of the fights and the least and most.

| Rides | Boss | Fights | With no Snare damage | Snares of all damage | Share | Snares a second on the boss | Seconds a fight | Jaws sprung | Touching a waiting jaw | Nearer than every jaw | Farther |
|---|---|---|---|---|---|---|---|---|---|---|---|
| LA1.1, carried evolved, rider all | giant_boar_raider | 12 | 0 | 3120 of 21009 | 14.9% (14.0; 6.7 to 31.5) | 26.2 (22.9; 13.7 to 48.7) | 9.9 | 47 | 3.1% | 29.3% | 67.5% |
| LA1.1, carried evolved, rider all | siege_breaker_ogre | 11 | 2 | 4633 of 48966 | 9.5% (8.7; 0.0 to 22.6) | 29.3 (32.5; 0.0 to 59.8) | 14.4 | 34 | 3.0% | 24.9% | 71.9% |
| LA1.1, carried evolved, rider none | giant_boar_raider | 12 | 1 | 5455 of 21092 | 25.9% (30.1; 0.0 to 45.2) | 24.1 (24.4; 0.0 to 36.6) | 18.9 | 98 | 4.2% | 24.0% | 71.7% |
| LA1.1, carried evolved, rider none | siege_breaker_ogre | 11 | 0 | 6899 of 49005 | 14.1% (10.5; 6.7 to 25.8) | 27.0 (24.0; 10.2 to 42.0) | 23.2 | 80 | 3.5% | 21.2% | 75.5% |
| LA1.1, carried evolved, both riders | giant_boar_raider | 24 | 1 | 8575 of 42101 | 20.4% (16.9; 0.0 to 45.2) | 24.8 (24.2; 0.0 to 48.7) | 14.4 | 145 | 3.8% | 25.8% | 70.2% |
| LA1.1, carried evolved, both riders | siege_breaker_ogre | 22 | 2 | 11532 of 97971 | 11.8% (10.1; 0.0 to 25.8) | 27.9 (29.8; 0.0 to 59.8) | 18.8 | 114 | 3.3% | 22.6% | 74.1% |
| evolved by his own hand | giant_boar_raider | 12 | 0 | 4575 of 21084 | 21.7% (24.4; 2.0 to 42.3) | 27.5 (25.9; 3.6 to 48.9) | 13.8 | 73 | 4.9% | 24.3% | 70.8% |
| evolved by his own hand | siege_breaker_ogre | 19 | 0 | 10453 of 84341 | 12.4% (12.6; 3.7 to 23.1) | 30.3 (30.2; 6.7 to 64.2) | 18.1 | 101 | 3.6% | 24.6% | 71.8% |
| rank 5 | giant_boar_raider | 12 | 3 | 1382 of 21070 | 6.6% (4.8; 0.0 to 17.0) | 5.9 (3.6; 0.0 to 19.5) | 19.5 | 75 | 1.8% | 51.5% | 46.7% |
| rank 5 | siege_breaker_ogre | 1 | 0 | 67 of 4455 | 1.5% (1.5; 1.5 to 1.5) | 2.6 (2.6; 2.6 to 2.6) | 25.7 | 3 | 0.4% | 25.3% | 74.3% |
| LA1.10, carried evolved, rider all | skull_banner_warchief | 4 | 0 | 1195 of 16347 | 7.3% (6.5; 2.8 to 13.5) | 10.6 (11.4; 4.8 to 13.7) | 28.2 | 21 | 2.1% | 12.4% | 85.4% |
| LA1.10, carried evolved, rider all | siege_breaker_ogre | 4 | 0 | 2830 of 24520 | 11.5% (11.5; 10.8 to 12.4) | 40.9 (40.0; 34.9 to 54.1) | 17.3 | 20 | 2.6% | 33.8% | 63.6% |
| LA1.10, carried evolved, rider all | castellan_vane | 3 | 0 | 4987 of 97676 | 5.1% (3.4; 3.3 to 8.5) | 7.7 (6.1; 3.0 to 26.2) | 216.9 | 34 | 1.2% | 9.0% | 89.8% |

What it says:
- The Maw does hit a boss in a rider's fight. Carried evolved on LA1.1, both riders, 46 fights: about 25 to 28 a second on the boss, 20% of the giant's damage and 12% of the boss's; 3 fights of 46 with none at all. The plan's check row for the evolved Snares (BALANCE-weapons.md l.650) has 26.9 a second for a boss in reach and 21.5 for the boss in the model; the rides' numbers hold the build's own cards and relics, the check's do not, so the two are of one size and not one measure.
- The bed's 0.0 is the bed's knight, not the Maw: he rides onto the boss and stays, so the ring lies round both. A rider moves, and the boss comes to him over the jaws laid a drop before: the boss is nearer the knight than every waiting jaw for about a quarter of a fight (23% to 26%), farther for about three quarters, and on a jaw's trigger 3% to 4% of the time.
- Against rank 5 in the same fights (small: 12 fights of the giant, 1 of the boss): 5.9 a second and 6.6% of the giant's damage, 3 fights of 12 with none. In the riders' fights the evolved Snares do about four times what rank 5 does to the giant, where the bed read the other way round (rank 1: 56.3 to the boss; evolved: 0.0).
- Over a whole ride the Snares give 28% to 29% of all damage (carried evolved, LA1.1); on the boss their share is lower, as a trap's would be.
- Where it is weakest: the lord of LA1.10 (3 fights of about 217 s): 7.7 a second, 5.1% of his damage, and he is farther than every jaw 90% of the time. A boss who keeps his distance meets few jaws. The Warchief of the same level: 10.6 a second, 7.3%.

For the manager's two levers (BUILD-32: "the ring's radius, or what springs a jaw"), what the rides show and no more: the case her lines do not fit (a boss inside the ring touches none) is a quarter of a rider's fight on LA1.1, not the whole of it; the fights with no Snare damage are 3 of 46.

NOT DONE: no ride of the riders' own command with the Snares evolved by the cards alone from a first-rank start (the riders' agent is asked); one level of ten of the first land but for the four rides of LA1.10; no other land; no split of bites from Bleed.

The scratch file (tests/sim/weapons/zz_maw.test.ts while it ran; deleted after; not in the tree):

```ts
// SCRATCH (never committed): the evolved Iron Snares carried from the start through a whole level, steered by
// the riders' own mind (bots/policy.ts, decide), and what its jaws do to each boss of the level's fights.
import { appendFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Modules, Slot, WeaponsModule } from '../../../src/sim/index';
import { weapons } from '../../../src/sim/weapons/index';
import { settingNumber } from '../../../src/data/index';
import { decide, makeMind } from '../../../bots/policy';
import { riderStart } from '../../../bots/riders';
import type { RiderName } from '../../../bots/plan';
import { readCardScore, readRecipes } from '../../../bots/plan';
import { STEP_GUARD } from '../../../bots/play';
import { levelFactsOf, weaponIdsByName } from '../../../bots/command';
import { buildText, data, modelText, systemsText } from '../../bots/files';
import { firstRideStart } from '../../../src/sim/contract/index';
import type { LevelId } from '../../../src/sim/contract/index';

const ITEM = 'iron_snares';
const FORM = (process.env['MAW_FORM'] ?? 'evolved') as 'evolved' | 'base';
const RANK = settingNumber('rank_cap');
const LEVEL = (process.env['MAW_LEVEL'] ?? 'LA1.1') as LevelId;
const RIDERS = (process.env['MAW_RIDERS'] ?? 'all').split(',') as RiderName[];
const SEEDS = (process.env['MAW_SEEDS'] ?? '1').split(',').map(Number);
const OUT = process.env['MAW_OUT'] ?? '/tmp/maw.txt';
const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const facts = levelFactsOf(LEVEL, data);
const hz = data.stepHz;

function carrying(): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      const slot: Slot = { item: ITEM, rank: RANK, form: FORM, since: state.clock.tick, own: {} };
      state.build.weapons.push(slot);
      weapons.rebuild(state, ctx);
    },
  };
}

interface Fight { form: string; boss: string; from: number; ticks: number; hits: number; dmg: number; all: number; hp: number; inside: number; band: number; outside: number; sprung: number; stage: string }

describe('the Maw against the riders\' bosses (scratch)', () => {
  for (const rider of RIDERS) for (const seed of SEEDS) {
    it(`${LEVEL} ${rider} seed ${seed}`, () => {
      const modules: Modules = { ...buildModules(), weapons: carrying() };
      const start = riderStart(rider, { level: LEVEL, view: firstRideStart(data).view, modelWay: false, data });
      const sim = createSim(structuredClone(start), seed, 'computer', modules);
      const state = sim.state;
      const mind = makeMind({ data, seed, score, recipes, modelWay: false, lord: facts.lord });
      const ring = settingNumber('w_snares_trigger_radius_L');
      const fights = new Map<number, Fight>();
      const sprungSeen = new Set<string>();
      const guard = facts.lengthS * hz * STEP_GUARD;
      let steps = 0;
      let before = 0;
      while (state.run.end === null && steps < guard) {
        steps += 1;
        const b = state.boss;
        const body = b ? state.enemies.find((e) => e.id === b.enemyId) : undefined;
        let f: Fight | undefined;
        if (b && body && b.stage !== 'warning') {
          f = fights.get(body.id);
          if (!f) {
            f = { form: (() => { const w = state.build.weapons.find((x) => x.item === ITEM); return w ? `${w.form}${w.rank}` : 'none'; })(), boss: body.body, from: state.clock.tick, ticks: 0, hits: 0, dmg: 0, all: 0, hp: body.hp, inside: 0, band: 0, outside: 0, sprung: 0, stage: b.stage };
            fights.set(body.id, f);
          }
        }
        const report = sim.step(decide(state, mind));
        for (const e of report.events) {
          if (e.type !== 'enemyHit') continue;
          const g = fights.get(e.id);
          if (!g) continue;
          g.all += e.amount;
          if (e.weapon === ITEM) { g.hits += 1; g.dmg += e.amount; }
        }
        if (f && report.worldTick && state.clock.tick !== before) {
          before = state.clock.tick;
          f.ticks += 1;
          f.stage = state.boss?.stage ?? 'gone';
          const now = state.enemies.find((e) => e.id === body!.id);
          const slot = state.build.weapons.find((w) => w.item === ITEM);
          const snares = ((slot?.own['snares'] ?? []) as unknown as { x: number; y: number; sprungAt: number; born: number; n: number }[]);
          for (const s of snares) {
            const key = `${s.born}:${s.n}`;
            if (s.sprungAt >= 0 && !sprungSeen.has(key)) { sprungSeen.add(key); f.sprung += 1; }
          }
          if (now) {
            // Where the boss stands by the jaws waiting: touching one's trigger, or not; and whether it is
            // nearer the knight than the nearest waiting jaw is (inside the ring) or farther.
            const waiting = snares.filter((s) => s.sprungAt < 0);
            const touch = waiting.some((s) => Math.sqrt((s.x - now.pos.x) * (s.x - now.pos.x) + (s.y - now.pos.y) * (s.y - now.pos.y)) <= ring + now.hurtRadius);
            const dk = Math.sqrt((now.pos.x - state.rider.pos.x) * (now.pos.x - state.rider.pos.x) + (now.pos.y - state.rider.pos.y) * (now.pos.y - state.rider.pos.y));
            const jk = Math.min(...waiting.map((s) => Math.sqrt((s.x - state.rider.pos.x) * (s.x - state.rider.pos.x) + (s.y - state.rider.pos.y) * (s.y - state.rider.pos.y))), Infinity);
            if (touch) f.band += 1; else if (dk < jk) f.inside += 1; else f.outside += 1;
          }
        }
      }
      const end = state.run.end;
      const head = `${LEVEL} ${rider} seed ${seed} form ${FORM}: end ${end ? end.route : 'NONE'} at tick ${state.clock.tick} (${(state.clock.tick / hz).toFixed(0)} s), snares in all ${(state.stats.damageByWeapon[ITEM] ?? 0).toFixed(0)} of ${Object.values(state.stats.damageByWeapon).reduce((a, n) => a + n, 0).toFixed(0)}, build ${state.build.weapons.map((w) => `${w.item}:${w.form}${w.rank}`).join(' ')}`;
      const lines = [...fights.values()].map((g) => `  fight ${g.boss} from ${(g.from / hz).toFixed(0)} s, ${(g.ticks / hz).toFixed(1)} s, last stage ${g.stage}, hp at start ${g.hp.toFixed(0)}: snares ${g.hits} hits ${g.dmg.toFixed(0)} dmg of ${g.all.toFixed(0)} by all (${g.all > 0 ? ((100 * g.dmg) / g.all).toFixed(1) : '0'}%); jaws sprung in the fight ${g.sprung}; boss touching a waiting jaw ${(g.band / hz).toFixed(1)} s, nearer than the nearest waiting jaw ${(g.inside / hz).toFixed(1)} s, farther ${(g.outside / hz).toFixed(1)} s; snares at the fight's start ${g.form}`);
      appendFileSync(OUT, `${[head, ...lines].join('\n')}\n`);
      expect(end).not.toBeNull();
    }, 3_600_000);
  }
});
```

## WEAPONS 12 (Dec 3, 2026, 2:19 PM MT): the Lance's and the Bulwark's tells, the Storm line's arc, the Holy line's glory strikes, as shapes for the scene

By the lead's mail of 1:58 PM MT ("NEXT, in your order, your NOT DONE list: the tells' shapes (Lance, Bulwark), the Storm line's arc, the Holy line's glory strikes"). The rev is the commit that adds this section, on WEAPONS 11 0f7b644a (main 470a8a74 in it). The whole run's numbers are in the mail.

What it holds (files: src/sim/weapons/knight_lance.ts, iron_bulwark.ts, mutation.ts; tests/sim/weapons/contract3.test.ts, mutation.test.ts):
- knight_lance.ts: from the tick an attack starts to the tick before its hit window opens, the thrust's lane is shown in the phase `tell` (name `tell@<start>`, from the start, until the window's first tick less one): the capsule the lane will be, from the knight as he is on that tick, the jab's or the couched thrust's length and the lane's width. The wind-up's time is the row's `w_lance_windup_s` for a jab and the plan's word `w_lance_couched_hit_from_s` for a couched thrust, scaled as the attack's timings are. The lane that hits (`lane@<start>`) is untouched: its id, its start (the window's first tick) and its geometry are what they were.
- iron_bulwark.ts: from the tick a wave is called (a pulse, or a block) to the tick before it starts to grow, the whole circle the wave will reach is shown in the phase `tell` (name `tell@<called>`), round the knight as he is on that tick. The wave that hits (`wave@<called>`) is untouched.
- mutation.ts, Storm: each leap of the arc is a capsule of no radius on the tick of its strike alone (`bolt`): `arc@<tick>` from the knight's place to the first body, `jump<i>@<tick>` from the body the arc leaves to the body it strikes.
- mutation.ts, Holy: each body Radiant Glory strikes is shown on the tick of the strike alone as a circle at the body's place, as wide as the body is to a hit (`glory<i>@<tick>`).
- No rule moved: no hit, no status, no beat, no clock is changed. What changes is `state.shapes`, which is in the state's hash: a ride that carries the Lance, the Bulwark, the Storm line at its second stage or the Holy line at its third has another hash than before from the first tick such a shape stands.

PICKS, four, each marked at its line:
1. knight_lance.ts, `tell@` (BALANCE-weapons.md l.125): the plan names the wind-up's time and no place for it; the tell is the lane the thrust will be. A shape of its own beside the lane, so the lane keeps its start. To undo: the one `show`.
2. iron_bulwark.ts, `tell@` (BALANCE-weapons.md l.133): the tell is the whole circle the wave will reach (the row's radius), not the 0.3 L it starts from. A shape of its own beside the wave. To undo: the one `show`.
3. mutation.ts, `bolt` (BALANCE-build.md l.153, l.154; GAME-PLAN-systems.md l.330): a leap has no width in the plan; it is a capsule of no radius, as the Blight Curse's thread. To undo: a width of the data in `r`.
4. mutation.ts, the glory's circle (BALANCE-build.md l.160; GAME-PLAN-systems.md l.334): the flash has no size in the plan; it is shown as the body it falls on (`hurtRadius`). To undo: a size of the data in `r`.

Why a tell of its own and not one shape with two phases (as the Fireball's blast is): STATED, read in src/scenes/level/model.ts l.1183 and src/world/effects/weapons.ts l.166, l.175: the scene gives a painter `t` as the share of the shape's life from `from` to `until`, and the Lance's and the Bulwark's painters play the thrust and the wave over that share. One shape from the attack's start would stretch both over the wind-up; a second shape leaves the painted thrust and wave as they are.

FOR THE PAINTER (STATED, not run in a picture): weapons.ts l.166 gives every capsule of `knight_lance` to the thrust's painter and l.175 every circle of `iron_bulwark` to the wave's, whatever the phase. Until those two lines pass by an item whose `state` is `tell` (or paint a tell for it), the wind-up's ticks draw the thrust and the wave's whole circle early, and let them go out, before the hit. One line to the effects' painter is sent with this rev.

MEASURED (2:17 PM MT, on the tree of this commit):
- `npx vitest run tests/sim/weapons --exclude '**/*.real.test.ts'`: 42 files, 1307 passed, 0 failed (1291 before, 16 new: 12 of the Lance, a jab and a couched thrust at each of its six rows; 2 of the Bulwark, its first rank and its evolved row, a block's wave among them; 1 of the arc at the two stages that have it; 1 of the flash).
- Red control: with src/sim/weapons of 0f7b644a under the new tests (`git stash push -- src/sim/weapons`, then the sixteen by name), 16 failed of 16; with the change, 16 passed.
- `npx vitest run tests/scenes/level/weapon-shapes.test.ts tests/sim/integration/contract3-fills.test.ts tests/world/effects tests/sim/contract/contract3.test.ts`: 11 files, 212 passed, 1 expected fail, 0 failed.
- `npx tsc --noEmit`: the three errors of 0f7b644a that are not the weapons' (src/scenes/level/model.ts l.1266, tests/sim/boss/warlord-ride.ts l.182 and l.187: cured by SCENE 29 rev 6 08e5cea9 and by 2a21a346 of agent/boss-2), none in src/sim/weapons or tests/sim/weapons.
- PICK marks: 99 in 28 files (`rg -c "PICK \(" src/sim/weapons tests/sim/weapons`), 95 before.

No test weakened: no line of an existing test is changed; the two test files gain tests and three imports (`animScale`, `proseNumber`, `LINE_SLOT`).

NOT DONE:
- The Unbroken Charge's tells (the fusion keeps the Lance's thrust and the Bulwark's wave). Built and taken out again: the test "unbroken_charge: each jab shows its lane" (contract3.test.ts l.505) asks every capsule of the fusion to be in the phase `live` and counts the capsules' ids against the attacks; a tell of the fusion's lane fails it (MEASURED: 1 failed of 1291 with it in), and that test is not mine to change without the manager's word. My pick: leave the fusion without tells until that word.
- The per-body read left in `showStatuses` (WEAPONS 11). The ridge question (ENEMIES-behaviours.md l.564) is with the manager; nothing more is built on it.

## WEAPONS 11 (Dec 3, 2026, 12:43 PM MT): a body no weapon has marked is passed by (the weapons' own share of the ride's time)

By the lead's mail of 12:14 PM MT, point 4 ("Your own 1.3 s (showStatuses at frame.ts l.1097, fire) in your next rev"). The rev is the commit that adds this section, on WEAPONS 10 81dcd209. The whole run's numbers are in the mail. Under it in this section: the measure of 12:12 PM MT, the crowd's count of 12:28 PM MT and the correction of 12:30 PM MT, which were mailed short.

What it holds (files: src/sim/weapons/frame.ts, tests/sim/weapons/contract3.test.ts):
- frame.ts, `tickStatuses`: a body whose status bag is empty (no key at all: `empty`) has its `slowMult` written whole and is passed by. The reading it skips would find no bleed, burn, rot, chill, freeze, shock, root or slow, and would write the same `slowMult`. The setting `status_chill_slow_per_stack` is read once a tick, not once a body.
- frame.ts, `showStatuses`: a body that showed nothing before, whose `slowMult` is not under the whole, whose bag holds none of the seven marks the function reads (`bare`), and that no hit took the Smite bonus on this tick, is passed by. The reading it skips would build nine falses, find nothing to show, delete an absent `shown` and tell nothing.
- No rule moved, no number added, no PICK. `fire` (index.ts l.48) is untouched: its "own time" in the profile is tickStatuses and showStatuses, which the engine inlines into it.
- contract3.test.ts, ONE TEST ADDED, none touched: "a body no weapon has marked", over every weapon at its first rank and its evolved row and every fusion: a body set out of every reach, its `slowMult` written `1 - status_chill_slow_per_stack` by another hand before each tick, has it made whole on every tick, never holds the key `shown`, keeps an empty bag and its hp, is told no `statusLaid`, while other bodies of the same bed are marked (asked: more than none). No number typed. NO RED CONTROL IS POSSIBLE: the change keeps behaviour, so the test passes on the old frame.ts too (MEASURED 12:40 PM MT, old frame.ts checked out, 1 passed; then the new file put back). It stands as the guard of the fast path, not as a proof of a change.

MEASURED, the same game (12:31 to 12:39 PM MT; a scratch test, not committed, run on the new frame.ts and on the old): six rides in the real loop (iron_bulwark, frost_horn, blight_curse, thunder_bell, censer, fireball; rank 1, the bed's first seed), and for each the sha of the replay file's checkpoints, the sha of every event of the ride, the count of `statusLaid`, the body-ticks with `shown`, the enemies' end state and the damage by weapon: the two outputs are identical byte for byte (`cmp /tmp/hn.txt /tmp/ho.txt`, no difference).

MEASURED, the time (`npx vitest run tests/sim/weapons/iron_bulwark.real.test.ts -t "rank 1" --execArgv=--cpu-prof --execArgv=--cpu-prof-dir=/tmp/cp`, the ride and its replay in one profile; own time of the functions of src/sim/weapons/):

| | before (81dcd209) | after (12:41 PM MT) |
|---|---|---|
| all of src/sim/weapons/ | 5.30 s of 55.9 s | 3.88 s of 53.6 s |
| showStatuses | 1.23 s, and 0.26 s its inner function | 0.72 s |
| fire (the two above inlined) | 0.81 s | 0.49 s |
| tickStatuses | 0.39 s | 0.25 s |

The test under the profile, after: the ride 26.9 s, its replay 26.1 s. So about 0.7 s of a ride (1.4 s of the ride and its replay) is given back, of the 1.3 s a ride the weapons grew by from T26 to T31. What is left in showStatuses (about 0.35 s a ride) is the reading of every body once a tick (`gone`, the bag, `shown`, `slowMult`); it cannot be less without a list of the marked bodies kept beside the state, which is state the replay would have to carry, so it is NOT DONE and not proposed. One run each; a profile's tenth of a second is the machine's noise.

### The measure of 12:12 PM MT (the lead's mail of 12:03 PM MT): where a first-level ride's time goes

MEASURED 12:03 to 12:12 PM MT, one ride (the Iron Bulwark's rank 1, no replay) under a profile on each tree of main, with a scratch test that counts the bodies (not committed; the tables whole are /tmp/prof-trees.txt on my machine, 628 lines):

| tree of main | ride | body-ticks | most at once | µs a body-tick | the enemies' step | of it the enemies' own code | of it contract/solids.ts | weapons | rider |
|---|---|---|---|---|---|---|---|---|---|
| T26 4d7e88cd | 19.4 s | 1,386,897 | 145 | 14.0 | 13.6 s | 6.6 s | 5.5 s | 1.5 s | 0.7 s |
| T28 b636686e | 19.0 s | 1,386,884 | 145 | 13.7 | 13.2 s | 6.6 s | | 1.5 s | 0.7 s |
| T29 7fcf9876 | 24.1 s | 1,504,538 | 183 | 16.0 | 16.6 s | 8.4 s | | 2.5 s | 1.0 s |
| T30 d2f4fe5b | 27.8 s | 1,571,712 | 186 | 17.7 | 19.3 s | 11.0 s | | 2.9 s | 1.2 s |
| T31 34a176cf | 28.4 s | 1,571,712 | 186 | 18.1 | 19.8 s | 11.2 s | 6.9 s | 2.8 s | 1.3 s |

The Censer's rank 1: 17.4 s on T26 (1,267,137 body-ticks, most 134), 25.8 s on T31 (1,475,396, most 184). The Iron Snares' on T31: 15.2 s.
- Where it went: of the 9.0 s the ride grew by, 6.2 s is the enemies' step (4.6 s its own code, 1.4 s solids.ts called from it), 1.3 s the weapons, 0.6 s the rider, the rest the loop and the director. The crowd is 13 percent larger in body-ticks; a body-tick costs 29 percent more.
- The limit: `LIMIT` in the real tests is `(level.lengthS + level.lengthS) * data.stepHz` milliseconds, handed to vitest as the test's timeout. It bounds how long this machine may take to run a ride; no line of the game reads it. So it holds the machine's speed, nothing of the game. My pick, which the lead took (12:14 PM MT): the ride stays as long as it is, the tests are split (WEAPONS 8, 9), no limit is lifted.
- The top functions on T31, by own time (the lines are of the SOURCE at 34a176cf, corrected at 12:30 PM MT: the profile names the lines of the code as vitest runs it, which differ): contract/solids.ts enterShape l.208 2.6 s, enterBox l.188 1.5 s, moveRound l.137 1.3 s, outFrom l.56 0.9 s; enemies/index.ts move l.1471 1.5 s (its thinking pass, the second `all.forEach`, l.1497), separate l.1334 1.3 s, wayRound l.738 0.9 s, think l.1044 0.8 s, pursue l.1012 0.6 s, and plainZeros l.1450, setPose l.152; enemies/bodies.ts bodyDef l.311 1.0 s; weapons/frame.ts showStatuses 0.6 s (l.1155 at 34a176cf). The rows went to D and to A at 12:19 PM MT with the command, by the lead's yes, no change asked.

### The crowd (the lead's mail of 12:14 PM MT, point 3): at which merge the body-ticks rise

MEASURED 12:17 to 12:28 PM MT, body-ticks alone (no profile) of the same ride on fifteen first-parent merges of T29 and T30 (/tmp/crowd-merges.txt on my machine). The count moves at three merges, and at no other of the fifteen:

| merge | what it lands | owner | body-ticks | most at once | killed |
|---|---|---|---|---|---|
| ccc358cd and the three merges before it in T29 | | | 1,386,884 | 145 | 101 |
| 4296f15d, and the two counted after it in T29 | ELITES 3 4278b00c (BUILD-24, point 2) | agent/elites | 1,504,538 | 183 | 84 |
| 0cf09df3 | ENEMIES BUDGET 80e4dc5a | agent/enemies | 1,469,050 | 181 | 99 |
| 9f517be8, the six counted after it in T30, and 81dcd209 | ENEMIES 6 f202dec5 (BUILD-26's points) | agent/enemies | 1,571,712 | 186 | 77 |

- The bodies that come are 519 on every one of the trees, minute by minute the same (60, 74, 95, 111, 172, 7). What differs is how many the rider's bot kills in the fifth minute (70, 45, 62, 49), so how long the hounds live (a hound's mean ticks alive 5,181, 5,873, 5,719, 5,984).
- Eight seeds on the four trees (the bed's two and 11 to 16; /tmp/crowd-seeds.txt), mean body-ticks: 1,265,666 before ELITES 3; 1,278,469 with it (+1.0 percent); 1,266,615 with ENEMIES BUDGET (+0.1 percent); 1,294,678 with ENEMIES 6 (+2.3 percent). Kills in all: 1,210, 1,082, 1,176, 1,196.
- My reading, STATED: no merge makes more bodies come. The 13 percent is this one seed's chance (the fight falls otherwise, fewer die); over eight seeds the crowd is within 2.3 percent. UNKNOWN: whether the 2.3 percent is a real drift; eight seeds do not settle it.

PICKS: 95 marks in 28 files (`rg -c "PICK \(" src/sim/weapons tests/sim/weapons`): none new, none gone.

NOT DONE: the list of marked bodies named above (not proposed); shapes for the Lance's and the Bulwark's tells, the Storm line's arc and the Holy line's glory strikes. The ridge question is with the manager.

## WEAPONS 10 (Dec 3, 2026, 11:13 AM MT): The Wild Hunt tells each of its two attacks' start (BUILD-30, point 1), on CONTRACT 3B 3619d19e

By the manager's BUILD-30, point 1 (10:34 AM MT), the lead's mails of 10:35, 10:41 and 11:02 AM MT and A's of 11:12 AM MT. The rev is the commit that adds this section. Under it: WEAPONS 9 a1636489; the merge of main 34a176cf (a0573166; main was 2b954df4, T31, when the lead wrote, and 34a176cf, the kit landing 32 of two text records, when I fetched); the merge of CONTRACT 3B 3619d19e of agent/integration (67d4fba3), by the lead's order ("on A's 3B sha"), never rebased.

What it holds (files: src/sim/weapons/the_wild_hunt.ts, src/sim/weapons/storm_falcons.ts, tests/sim/weapons/contract3.test.ts):
- storm_falcons.ts, `flock`: the beat `fire` is sent at the start of every dive of every flock (the Falcons', the Eagles', the Hunt's). The switch `quiet` is gone, with its PICK (one name for an attack's start, the Hunt's dive told by `land` alone): the manager said no to it.
- the_wild_hunt.ts: `quiet: true` is gone, so each dive of the Hunt says `fire` on the tick the falcon begins it (the Falcons' own tick: the dive is made, its tell begins, the rise follows). The volley's clock names no beat (`cycle(f, cooldown, ready, null)`). `loose` tells whether arrows left; when they did, the beat `volley` is sent on that tick, at the knight. A volley whose draw ends with nothing to aim at looses none and says nothing.
- A CHANGE the mail names: before, `fire` was sent at the volley's cycle start, which is the draw's first tick (`w_longbow_windup_s`, scaled, before the arrows leave); now `volley` is on the tick the arrows leave, as the manager's line and W076's own words have it ("two arrows leave"; SOUND.md l.350).
- contract3.test.ts, ONE TEST REPLACED, by the manager's ruling: "the_wild_hunt: `fire` is the arrows' alone; a dive is told by its `land`" asked `count(fire)` = the volleys' attackNo, `land` > 0, `summon` > 0, attackNo > 0. That first ask is what BUILD-30 refuses. The test in its place, "`fire` is said once for each dive on the tick the falcon begins it, `volley` once on each tick arrows leave, and the volley's clock says neither", asks, tick by tick over the span, with what the scene is shown new on the tick as the witness (a dive's circle, phase tell, from this tick; an arrow's capsule, in flight, from this tick): the count of `fire` is the dives begun on the tick; the count of `volley` is one when arrows left and none else; both at the knight's place; on a tick the volley's clock starts an attack and no dive begins and no arrow leaves, nothing is said but `land` and `summon`; the span holds each of the three cases (asked); `fire` in all = the flock's attackNo; `volley` in all = the volleys' attackNo or one less (the last may be in its draw); and the old test's `land` > 0 and `summon` > 0. No number typed.
- RED CONTROL, MEASURED 10:43 AM MT: the new test on the old the_wild_hunt.ts and storm_falcons.ts fails ("volley at tick 9: expected +0 to be 1"; 1 failed); with the change it passes. The test "every beat is one of the contract's" (untouched) held `volley` red until 3B's list: MEASURED before the merge of 3B, 1 failed ("to include 'volley'"), after it 42 files, 1290 passed.
- The sound agent writes the test of BUILD-30 (d) (the lead's mail of 10:41); the two beats are what it reads.

A FAULT NOT MINE, found by the merge of 3B (MEASURED 11:12 AM MT, `npx tsc --noEmit` on the merge 67d4fba3 alone, my change stashed, and again with it): one error, src/scenes/level/model.ts(1232,129), TS2345, "Argument of type 'AnyShape' is not assignable to parameter of type 'Shape'" (`keptLane(lane, h.shape)`; the file is SCENE 27's, on main since T31; 3B makes a hazard's shape AnyShape). a0573166 (main 34a176cf merged, before 3B) was clean (MEASURED 11:05 AM MT). So `npm test` stops at tsc on any tree that holds 3B and main as they stand; no file of mine is in the error.

PICKS: 95 marks in 28 files (`rg -c "PICK \(" src/sim/weapons tests/sim/weapons`): one gone (storm_falcons.ts, `quiet`), none new.

NOT DONE: shapes for the Lance's and the Bulwark's tells, the Storm line's arc and the Holy line's glory strikes. The ridge question is with the manager.

## WEAPONS 9 (Dec 3, 2026, 10:25 AM MT): every ride of the weapons' and its replay are a test apiece

By the lead's mail of 10:16 AM MT ("all sixteen rides split the same way in WEAPONS 9 for t33: a ride and its replay a test apiece, the same limit, every ask as it stands, and the report names each test's seconds after the split"). The rev is the commit that adds this section, on WEAPONS 8 c3b4b316 (main 261d92f5). The whole `npm test` and the build are run on this commit itself; their numbers are in the mail. A split is a change of the time's bound, not a cure for the crowd's cost: the profile's lines went to A (contract/solids.ts, 13.6 s of 56.3 s) and to D (enemies/index.ts, about 15 s) at 10:17 AM MT, one line each, no change asked.

What it holds (files: tests/sim/weapons/real_ride.ts and the seventeen tests/sim/weapons/*.real.test.ts; no file of src/):
- real_ride.ts: `SPLIT` and `replayed(r)` are here now, once, for all seventeen files (in WEAPONS 8 they stood in the Bulwark's file). `replayed` asks that the ride came back, did not throw and owes its replay, runs it (`Ride.again`), and asks the four lines every file asked of the replay, word for word: `replay` not null, `checkpoints` greater than 0, `difference` null, `equal` true.
- The twelve weapons' files of one shape and the Iron Snares' (its evolved ride still asks nothing of the boss's body, comment kept): `whole` is named `rode` and holds every line it held but the replay's four; each `it` is a `describe` of the same name with "the ride" and "its replay", each with the same `LIMIT`. The asks that followed `whole` (the evolved rank and row label) stand in "the ride".
- The four fusions' files (Stormward Snares, Frostfire Maelstrom, The Wild Hunt, Cathedral of Dawn): the one test is a `describe` of the same name with "the ride" (every line but the replay's four) and "its replay".
- blight_curse.real.test.ts: rank 1 as the others (its `curse.bursts` ask in "the ride"); the evolved ride is still ridden once (`evolvedRide`) for "the ride", "its replay" and the Pestilence tests after them, which are untouched, as are the five tests of the real removals.
- Count of `expect(` by file, before and after (MEASURED, `grep -c`): each of the sixteen lost the replay's four and no other (29 to 25 the Curse's, 17 to 13 or 15 to 11 a fusion's, 16 to 12 the others); the Bulwark's 19 to 12 (its four and the three guards moved to real_ride.ts, which holds 7). Tests in the seventeen files: 67 where WEAPONS 8 had 39 (WEAPONS 7: 37). (Mended 11:13 AM MT with WEAPONS 10: this line first said 41 and 39, a fault of my count; the whole run's total moved by 28, 8876 to 8904, as the mail WEAPONS 9 says.)

MEASURED 10:18 to 10:24 AM MT, `RIDE_FACTS=/tmp/fr.txt nice -n 15 npx vitest run tests/sim/weapons/*.real.test.ts`, the seventeen files alone, two workers side by side: 17 files passed; 66 passed, 1 skipped (67), 386 s. The limit of each test is 72 s; the longest test took 29.2 s. Each test's seconds:
- blight_curse (11 tests): rank 1 the ride 17.4 s, its replay 17.0 s; evolved the ride 17.0 s, its replay 16.4 s
- cathedral_of_dawn (2 tests): fusion the ride 16.6 s, its replay 14.2 s
- censer (4 tests): rank 1 the ride 26.1 s, its replay 25.3 s; evolved the ride 19.0 s, its replay 18.2 s
- cinder_hatchets (4 tests): rank 1 the ride 21.8 s, its replay 20.7 s; evolved the ride 18.3 s, its replay 18.0 s
- frost_horn (4 tests): rank 1 the ride 23.1 s, its replay 22.5 s; evolved the ride 21.4 s, its replay 20.2 s
- frostfire_maelstrom (2 tests): fusion the ride 18.7 s, its replay 17.8 s
- iron_bulwark (4 tests): rank 1 the ride 29.2 s, its replay 28.1 s; evolved the ride 24.2 s, its replay 23.1 s
- iron_snares (4 tests): rank 1 the ride 16.0 s, its replay 14.4 s; evolved the ride 18.0 s, its replay 17.5 s
- plague_mire (4 tests): rank 1 the ride 24.9 s, its replay 22.6 s; evolved the ride 24.3 s, its replay 24.0 s
- pyre_nova (4 tests): rank 1 the ride 23.8 s, its replay 23.1 s; evolved the ride 18.8 s, its replay 17.6 s
- rime_glaive (4 tests): rank 1 the ride 19.5 s, its replay 18.8 s; evolved the ride 18.7 s, its replay 17.8 s
- rune_stones (4 tests): rank 1 the ride 16.8 s, its replay 14.5 s; evolved the ride 17.2 s, its replay 16.3 s
- saints_ray (4 tests): rank 1 the ride 16.8 s, its replay 15.6 s; evolved the ride 15.6 s, its replay 15.1 s
- storm_falcons (4 tests): rank 1 the ride 16.4 s, its replay 15.9 s; evolved the ride 18.8 s, its replay 18.4 s
- stormward_snares (2 tests): fusion the ride 17.6 s, its replay 17.5 s
- the_wild_hunt (2 tests): fusion the ride 13.7 s, its replay 12.7 s
- thunder_bell (4 tests): rank 1 the ride 16.1 s, its replay 15.0 s; evolved the ride 17.7 s, its replay 16.4 s
In a whole run, beside the other folders' tests, a test takes longer than here (WEAPONS 8's whole run: the Bulwark's 28.7 s and 27.8 s, about as here).

MEASURED: the thirty facts lines of this run (`/tmp/fr.txt`) are, sorted, the thirty of WEAPONS 8's whole run (`/tmp/f.txt`, the sixteen rides unsplit), to the letter (`diff`, 0 lines): no ride and no replay changed by the split.

PICKS: 96 marks in 28 files, none new. NOT DONE: as WEAPONS 8 below.

## WEAPONS 8, second part (Dec 3, 2026, 10:00 AM MT): the Bulwark's ride and its replay are a test apiece; main 261d92f5 merged

By the lead's mail of 9:51 AM MT ("make the ride shorter or split it; the limit is not raised"). WEAPONS 8 is now three commits on WEAPONS 7 2682bfff: aff559d1 (the Curse's threads, the section below), the merge of main 261d92f5 (2bbc06be, never rebased) and the commit that adds this section. The whole `npm test` and the build are run on that last commit; their numbers are in the mail.

Where the ride's time goes (MEASURED 9:56 AM MT, a CPU profile of `ride('iron_bulwark', 1, 'base')` alone and niced, 56.3 s for the ride and its replay): the first lines by their own time are contract/solids.ts `enterShape` 5.1 s, enemies/index.ts `move` 3.5 s, solids.ts `enterBox` 3.2 s, `moveRound` 2.8 s, enemies `separate` 2.7 s, solids `outFrom` 2.1 s; the first line of mine is frame.ts `showStatuses` 1.2 s, then weapons/index.ts `fire` 0.8 s. The Bulwark kills the fewest of the weapons, so its ride goes among the largest crowd (a field clearing of 153 bodies at rank 1) and the steps of the other modules cost the most; the Iron Snares' same ride took 28.0 s (MEASURED, the same run of two rides, 9:55 AM MT). So the ride is not made shorter from my folder; it is split.

What it holds (files: tests/sim/weapons/real_ride.ts, tests/sim/weapons/iron_bulwark.real.test.ts; no file of src/):
- real_ride.ts: `ride(item, rank, form, split = false)`. A split ride comes back with its replay still owed in `Ride.again`; calling it runs `sim.replay()` and `checkReplay` as before, fills `Ride.replay` and tells the ride's facts line (once, after the replay, as it was). A ride that is not split is as it was, to the line of its facts: the sixteen other rides are untouched.
- iron_bulwark.real.test.ts: four tests where there were two, each with the same limit (`(level.lengthS + level.lengthS) * data.stepHz` ms). "the ride" asks all that `whole` asked up to the check rows (and, evolved, the rank and the row's label); "its replay" asks that the ride came back and did not throw, runs the replay, and asks the same four lines of the replay. No assertion is cut or changed; none is new but the three that guard the hand-over (the ride is there, it did not throw, its replay is owed).
- MEASURED 9:59 AM MT, `RIDE_FACTS=/tmp/fb.txt nice -n 15 npx vitest run tests/sim/weapons/iron_bulwark.real.test.ts`, alone: 4 passed; rank 1 the ride 27.9 s, its replay 28.1 s; evolved the ride 24.4 s, its replay 23.0 s; the limit of each is 72 s. The facts of both rides are the ones of before the split (rank 1: dealt 939.6, in the fight 78.3, to the boss 67.5, replay true at 37 checkpoints; evolved: dealt 2252.0, in the fight 325.6, to the boss 312.9, replay true at 37 checkpoints).

STATED, from the whole run on 2bbc06be that I stopped at 9:53 AM MT to make this change (two workers side by side, niced): the other rides of one test each took, at most, the Censer 50.4 s, the Plague Mire 47.6 s, the Frost Horn 46.5 s, the Pyre Nova 45.4 s, the Cinder Hatchets 44.1 s, the Rime Glaive 38.3 s; the Bulwark's 58.0 s. The same split is one argument and one more test a ride for any of them; it is not made here (the order named the Bulwark's). In that same stopped run tests/ui/carry.test.ts passed (9 tests, 2 skipped, 10.5 s) with the layouts' blobs fetched first as the lead's mail of 9:41 says.

## WEAPONS 8 (Dec 3, 2026, 9:38 AM MT): the Blight Curse shows each strike of a curse as a thread

The rev is the commit that adds this section, on WEAPONS 7 2682bfff (main d2f4fe5b, T30). The whole `npm test` and the build are run on this commit itself after it is made; their numbers are in the mail WEAPONS 8 (a report cannot hold the measure of its own commit).

Why: F's mail of 9:24 AM MT, by the lead's word of 9:22: the scene's stand-in `level.weapon.trace` leaves only when every look of the kind `shape` has a painter, and `blight_curse` stood in that list with no shape laid. The plan wants the curse seen: game-plan/BALANCE-weapons.md l.102, "Each return is drawn leaving and coming back"; l.924, "The curse jumps from the nearest outward, so the player sees where it goes". F keeps the look (told 9:27 AM MT); F's answer of 9:26: one tick is enough (the scene keeps a shape that left the list for its own SHAPE_KEPT_S), and a capsule of no radius is taken as it is.

What it holds (files: src/sim/weapons/blight_curse.ts, tests/sim/weapons/contract3.test.ts):
- blight_curse.ts: one shape for each strike of a curse (a cast's first strike, each jump, each return of LR78, each strike of a Pestilence burst), named `thread<n>@<tick>`: a capsule { x0, y0, x1, y1, r } from where the thread leaves (the knight for a cast's first strike; the body last hit, or where it stood; the dead foe for a burst's first) to the body struck; a return's two ends are both on the one body. Phase 'live', from = until = the tick of the strike. No rule of damage changed: the shape is said beside the strike.
- PICK (new, blight_curse.ts; BALANCE-weapons.md l.888 to l.935 give a curse's thread no width): the capsule's `r` is `NO_WIDTH`, its two ends alone. To undo: a width of the data in `r`.
- contract3.test.ts, seven new tests, no number typed: at the first rank and the evolved row, a tick shows one thread for each strike it lands, on that tick alone, ending on the body struck; a cast's first thread leaves the knight, each one after leaves the body the one before struck, one jump gap apart, and a cast makes 1 + `w_curse_jumps` of them; on a lone body every return's thread has both ends on the body, with a `jump` said there on its tick; evolved, a burst's first thread leaves the dead foe a jump gap after `burst` is said there, and the burst's chain strikes the next 1 + `w_curse_pest_jumps_evolved` bodies of a line. MEASURED: with blight_curse.ts as it was, the seven fail (7 failed, 235 passed in the file); with it, 242 pass.

PICKS: 96 marks in 28 files (`rg -c "PICK \(" src/sim/weapons tests/sim/weapons`), one new (above).

NOT DONE: shapes for the Lance's and the Bulwark's tells, the Storm line's arc and the Holy line's glory strikes. The ridge question is with the manager.

## WEAPONS 7 (Dec 3, 2026, 9:16 AM MT): main d2f4fe5b (T30) merged; a part of the enemies is no hard body (contract 3A3)

The rev is the commit that adds this section, on main d2f4fe5b (T30; it holds WEAPONS 6 eab1bca8 and CONTRACT 3A3 to 3A5), merged in c92061c6, never rebased. The whole `npm test` and the build are run on this commit itself after it is made; their numbers are in the mail WEAPONS 7 (a report cannot hold the measure of its own commit).

A fault of mine against the contract as it stands on this main, found by reading 3A3 after the merge (STATED from src/sim/contract/types.ts l.454 to l.465, EnemyForm 'part'): "a part may be the enemies' as well, owner 'enemies'"; "A reader that sorts by form reads `owner` beside it"; its pick, "an enemies' part is aimed at and hit like the elite that holds it". Until this rev src/sim/weapons/frame.ts `hardBody` read the form alone, so the Chime Caller's planted Chime-Staff was a boss's body to the weapons: it counted `boss_crowd_count` centres in the densest-group aim, took the hard body's slow in place of a Freeze or a Root, and took no push.

What it holds (files: src/sim/weapons/frame.ts, tests/sim/weapons/contract3.test.ts):
- frame.ts, `hardBody`: a part is a hard body only when its owner is 'boss'. An enemies' part is big, as an elite is (`isBig` unchanged), so it takes a control at the elite's share, a push by `enemies.pushShare` and one place in a crowd. `stepped` already read the owner. No number is new.
- contract3.test.ts, one new test, no number typed: over the first rows of the Iron Snares, the Frost Horn and the Thunder Bell, a field of parts of the enemies takes the same hits (tick, body, amount, kind, smite), the same statuses told and shown, the same slow and the same pushes as the same field of elites; under the Snares it is told a root, and a boss's part is not. MEASURED: with `hardBody` as it was, this test fails (1 failed, 234 passed in the file); with the mend 235 pass.
- contract3.test.ts, the test "a giant, a boss and a part take a hard body's slow for a root": its part is now made a boss's (`owner = 'boss'`) before the ride, as its giant and its boss are by the fixture's stub; the stub leaves a part the enemies', which was a boss's part by the contract's words before 3A3. Its assertions are unchanged, word for word.

PICKS: 95 marks in 28 files, none new (the pick read here is the contract's own, 3A3).

NOT DONE: as WEAPONS 6 below.

## G's ask on the Victory panel's row of a mutation line (Dec 3, 2026, 7:50 AM MT): no tick added

The lead's mail of 7:50 AM MT: the row "Holy" (`mutation_holy`, my pick in src/sim/weapons/mutation.ts l.32) shows a total and no DPS, because the state holds no tick the line began; G's pick is to leave it so. STATED, read and not run: the plan asks no DPS of a mutation line. game-plan/SCREENS-run.md l.820 and l.1357 list "each weapon carried" with total and DPS, and every checked sample of game-plan/BALANCE.md l.707 to l.724 lists weapons only; game-plan/GAME-PLAN-text.md l.303 words `run.result.damage_dps` as an "Optional value in the existing results row when known", and l.77 as shown "when its ledger supplies the value"; SCREENS-run.md l.821 allows it "only for a ledger-backed inline DPS value". So G's pick stands with the plan, no tick is added, and no mail goes out (the lead: "else nothing"). To undo, if the manager wants one: one tick in `build.own` of the line, written the tick its stage first stands above 0.

## WEAPONS 6 (Dec 3, 2026, 7:31 AM MT): main 7fcf9876 (T29) merged; the two events are sent, and a hit that spends a Shock says so

The rev is the commit that adds this section, on main 7fcf9876 (T29; it holds WEAPONS 4 and CONTRACT 3A2 at 865bf051), merged in e1273b73, never rebased. The whole `npm test` and the build are run on this commit itself after it is made; their numbers are in the mail WEAPONS 6 (a report cannot hold the measure of its own commit).

What it holds, over WEAPONS 5 22a50659 (files: src/sim/weapons/frame.ts, tests/sim/weapons/contract3.test.ts, tests/sim/weapons/stops_shots.test.ts):
- `weaponFired` and `statusLaid` are SENT. The switch `contract3Events` of frame.ts is gone (it was a stand-in of WEAPONS 4, fault 19): the bed takes a name of CONTRACT_3_EVENTS from 3A2 on (bed.ts l.330), and tests/sim/integration/contract3-events.test.ts holds each new name to one more than the same run without its table (A's mend 865bf051 of my finding of 5:22 AM MT). The two tests of the switch are replaced by one: the weapons send only events the contract names in either list, weaponFired and statusLaid among them. No test lost an assertion: the tests that set the switch on for themselves now run without setting it.
- `shockSpent` (W4; EnemyHit.shockSpent of 8f40cd56; fault 15 is closed): frame.ts `deal()` sets `shockSpent: true` on the request of the hit that takes a Shock off a body, before `enemies.damage`; absent otherwise, never false. Three tests in contract3.test.ts, no number typed: the Greatsword's first cut on a Shocked body carries the flag and the bonus (`status_shock_bonus`), and no other hit of the two rides has the key; on the Thunder Bell's rows that lay Shock, every hit that says it spent one fell on a body that showed `shock` after the tick before, and some do.
- 3B line: done, see the section below (unchanged here).

STATED, not mine to do: the copy of `shockSpent` from the request to the event `enemyHit` is the enemies' and the boss's (as `smite`); my tests read the request.

PICKS: 95 marks in 28 files (`rg -c "PICK \(" src/sim/weapons tests/sim/weapons`), none new, none dropped.

NOT DONE: shapes for the Blight Curse's threads, the Lance's and the Bulwark's tells, the Storm line's arc and the Holy line's glory strikes (strikes on bodies, with no area of their own). The ridge question (ENEMIES-behaviours.md l.564) is with the manager; nothing more is built on it.

## 3B line (Dec 3, 2026, 7:25 AM MT): a weapon may be null — done since WEAPONS 4, proved again on 22a50659

The lead's mail of 7:25 AM MT, line 3 (C: tests/sim/weapons/burn.test.ts l.47, mutation.test.ts l.98). A's probe ran on fb5d6f71 (main b636686e with A's revs), a tree that does not hold WEAPONS 4; the cure is in 8b81b7d3 (WEAPONS 4) and so in WEAPONS 5 22a50659: burn.test.ts l.26, `Paid.weapon: DataId | null` (the type the old l.47 fills), and mutation.test.ts l.98, `!h.weapon?.startsWith('mutation_')`.

MEASURED (7:25 AM MT, on the tree of 22a50659, nothing committed, the contract put back by `git checkout -- src/sim/contract` after): with `weapon: DataId | null` typed into `EnemyHit` (src/sim/contract/modules.ts l.90) and into the event `enemyHit` (src/sim/contract/events.ts l.65), `npx tsc --noEmit` prints 0 lines, for the whole tree and not only my folders; put back, it prints 0 lines again. To be named "3B line" in the mail of my next rev.

## WEAPONS 5 (Dec 3, 2026, 5:17 AM MT): the helper's WEAPONS-2 99aaff43 carried, and a ridge ends a hatchet too

The rev is the last commit of this section's work, on main b636686e (T28), merged in ecf4da84; it began on WEAPONS 4 406bb517 (main 4d7e88cd). The whole `npm test` and the build are run on this commit itself after it is made; their numbers are in the mail WEAPONS 5 (a report cannot hold the measure of its own commit). MEASURED before the commit, on this tree: `npx tsc --noEmit` prints nothing; `npx vitest run tests/sim/weapons --exclude '**/*.real.test.ts'`: 42 files passed, 1279 tests passed, 0 failed (5:16 AM MT).

MEASURED on WEAPONS 4 406bb517 (5:00 to 5:13 AM MT, mailed): `npm test` exit 0; files 374 passed, 0 failed; tests 5405 passed, 0 failed, 44 skipped, 11 todo; `npm run build` exit 0 (703 files, 18,587,968 bytes). The evolved Iron Snares' real ride on that tree: in the fight 21.6, to the boss 0.0; rank 1: 57.4 and 56.3.

What it holds:
- The merge d7e4a67a of origin/agent/weapons-2 99aaff43 (the helper's; no conflict): a barrier that stops shots ends a Rime Glaive on either leg, a Rune Stone in flight and The Wild Hunt's arrows at its near edge (`end` said there by the glaive and the stone); The Wild Hunt's arrows are shapes in flight; the Storm Eagles' lightning is a circle on its tick; tests/sim/weapons/stops_shots.test.ts, 17 tests. Its own report: work/reports/weapons_helper.md, top.
- cinder_hatchets.ts: a hatchet ends at the near edge of a barrier that stops shots, as the arrow does; one that had hit a foe bursts there as at any end (Wildfire Volley). Two tests in contract3.test.ts (first rank, evolved row): a ridge across the whole fan, a foe behind it on the way of the fan's first hatchet; stopped, the foe is never hit and no hatchet is shown past the near edge; with the flag false or absent the facts are equal and the foe is hit.
- frame.ts, shotStop: the PICK's words mended to the tree (the helper's note): every body of a weapon that flies along the floor ends at such a barrier (the Longbow's and The Wild Hunt's arrows, a hatchet, a glaive, a stone); what comes from above (a dive, a bolt, a lobbed fireball) and what the knight swings or lays reads none.
- a7f8fc7e, shapes that were not shown in WEAPONS 4 (5:25 AM MT): unbroken_charge.ts, the thrust's lane `lane@<start tick>` (a capsule from the knight, as the Lance's); mutation.ts, one-tick shapes for the lines: the Storm scan's `sparks@<tick>` (a circle, only on a tick it sparked), the Holy wings `wing<side>@<tick>` (the contract's `shapeBox`), the Blight's `puff@<tick>` and `spread<i>@<tick>` circles. Tests: contract3.test.ts, "unbroken_charge: each jab shows its lane"; the lines' test now asks that every one-tick shape of a line stands on a tick the line said a beat, and that every line but steel and blight shows a shape; mutation.test.ts, the pulse's and the puff's tests ask for the circle at the knight with the data's radius. No rule of damage changed.
- MEASURED (5:25 AM MT, on the tree of a7f8fc7e): `npx tsc --noEmit` prints nothing; `npx vitest run tests/sim/weapons --exclude '**/*.real.test.ts'`: 42 files passed, 1280 tests passed, 0 failed. No whole `npm test` on it (the lead's word of 5:17: one whole run, on the rev that is mailed).
- Ready and NOT on this branch (STATED; they stand on a local scratch branch that holds origin/agent/contract-3a2 8f40cd56, and come in with the merge of the main that lands 3A2):
  - `shockSpent`: frame.ts `deal()` sets `shockSpent: true` on the request of the hit that takes a Shock off a body; three tests in contract3.test.ts (the Greatsword's first cut on a Shocked body carries the flag and the bonus and no other hit has the key; the Thunder Bell's flagged hits each fell on a body that showed `shock` the tick before). MEASURED on the scratch tree (5:26 AM MT): weapons folder 42 files, 1282 passed.
  - the switch `contract3Events` taken out, the two events sent always. Finding mailed to A (5:22 AM MT), MEASURED on the scratch tree with 3A2 1191800c: tests/sim/integration/contract3-events.test.ts l.101 fails ("weaponFired: expected 9 to be 1") when the weapons really send; it asks for exactly one event of each new name. Until that line is mended on main the switch stays, keyed on EVENT_TYPES.
- ecf4da84 (6:12 AM MT): the merge of main b636686e (T28), no conflict, never rebased. STATED from that main: it holds CONTRACT 3A2 at 1191800c only. src/sim/contract/modules.ts `EnemyHit` has no `shockSpent` (it is in 8f40cd56), and tests/sim/integration/contract3-events.test.ts l.101 still asks for exactly one event of each new name (mended in 865bf051). So on this main: `shockSpent` is NOT SET (my line would not compile) and the switch `contract3Events` STAYS, keyed on EVENT_TYPES: the two events are worked out and tested and not sent. Both come in, from the scratch branch, on the main that lands 865bf051.
- MEASURED on that scratch tree with agent/integration a12254a8 (BED C3) as well (5:29 AM MT): `npx vitest run tests/sim/integration/run-scripted.test.ts tests/sim/integration/run-purchases.test.ts`: 2 files, 26 passed, 4 skipped, 0 failed; the bed's watch of my fills (shape ids, whole from/until, beats, statuses) gave no fault.

PICKS: 95 marks in 28 files (`rg -c "PICK \(" src/sim/weapons tests/sim/weapons`); new since WEAPONS 4: the helper's three (rime_glaive.ts, rune_stones.ts, the_wild_hunt.ts; ENEMIES-behaviours.md l.564). The shotStop PICK of frame.ts is reworded, not added.

QUESTION for the manager, with my pick and the helper's: ENEMIES-behaviours.md l.564 names "straight floor-level projectiles ... including the rider's arrows". Does a ridge end a hatchet, a glaive and a stone as well, or arrows only? Our pick: all of them, at its near edge. To undo for one weapon: its one call of shotStop.

NOT DONE: as in WEAPONS 4 below, less the helper's three weapons and The Wild Hunt's arrows' shapes, which are done here. Still not shown after a7f8fc7e: the Blight Curse's threads, the Lance's and the Bulwark's tells, the Storm line's arc and the Holy line's glory strikes (strikes on bodies, with no area of their own). `shockSpent` and the sending of the two events: see above.

## WEAPONS 4 (Dec 3, 2026, 4:51 AM MT): main 4d7e88cd (T26) merged, and CONTRACT 3 for the weapons (beats, statuses laid and shown, shapes, build.own, the rear hoof, parts, a barrier that stops shots)

The rev is the commit that adds this section. It stands on main 4d7e88cd (T26; CONTRACT 3 is on it), merged in aa07a1de, never rebased. The whole `npm test` and the build were run on this commit itself after it was made, so their numbers, and the two numbers of the evolved Iron Snares' ride, are in the mail WEAPONS 4 and not here (a report cannot hold the measure of its own commit). MEASURED before the commit, on this tree: `npx tsc --noEmit` prints nothing; `npx vitest run tests/sim/weapons --exclude '**/*.real.test.ts'`: 41 files passed, 1260 tests passed, 0 failed (5:00 AM MT).

The row "C, weapons" of src/sim/contract/README.md l.453, a thing a line:
- `state.shapes`: done (the list of what is not shown is under NOT DONE).
- `build.own`: done.
- `weaponFired`, `statusLaid`: worked out and tested, and NOT SENT on this main (fault 19): the weapons send the two only when `EVENT_TYPES` names them (frame.ts, `contract3Events`), which is the day the contract moves the names; no edit of mine is needed then.
- `enemyHit.shockSpent`: NOT DONE, and not mine to do alone (fault 15).
- `Enemy.shown`: done.
- A null `weapon` in the two tests of pick 10: done. tests/sim/weapons/burn.test.ts l.26 (the type the line 47 fills) and tests/sim/weapons/mutation.test.ts l.98 take a null. MEASURED: with `weapon: DataId | null` typed by hand into src/sim/contract/modules.ts l.90 and events.ts l.65 (then put back; `git diff --stat -- src/sim/contract` prints nothing), `npx tsc --noEmit` named those two lines and src/sound/signals.ts l.100 before the change; after it the two lines of mine compile under both types. No assertion changed: a hit whose weapon is null is no line's hit, as before.
- `Barrier.stopsShots`: done for the Longbow; the Glaive, the Stones and The Wild Hunt's arrows are the helper's next (NOT DONE).

What it holds (all in src/sim/weapons and tests/sim/weapons; no rule of damage changed, MEASURED by the weapons' own tests of before, which pass unchanged but for tests/sim/weapons/mutation.test.ts, whose two reads of the lines' ledger now read `state.build.own`, same assertions):
- The event `weaponFired` (W3), sent through one function of the frame (`beat`): slot index (-1 for a line), the slot's item id (`mutation_<line>` for a line), the slot's form (`base` for a line), the beat, the place, and `last` on `end` alone.
  - `fire`: every weapon whose attack starts on its cooldown's clock, from the frame's `cycle`; the Storm Falcons' dive; the Bulwark's wave after a block; the Comet Flail's hurled fireball; a line's effect going off (once a tick for a contact or a scan that acts).
  - No `fire` by design: the Censer (its beat is `burn`, once on a tick of the circle that burns a foe), the Cathedral's smoke (its star's flash is `fire`), the Lance and the Unbroken Charge on a couched attack (`couchedThrust` in its place, `couched` on the first tick the couch is full), the Spiked Flail (`pass`, a ball crossing the facing), The Wild Hunt's dives (its `fire` is the arrows').
  - The others: Fireball `land`; Hatchets `burst`; Lance Sunder `burst`; Pyre `second`; Bulwark `block`, `ready`; Snares `snap`, `end`, the Maw's `pull`, `bite`; Bell `land`, `jump`; Blight `jump`, Pestilence `burst`; Mire `end`; Frostfire `shatter`; Ray `end`; Glaive `catch`; Stones `bounce`, `end`; Falcons `summon`, `land`; Stormward `snap`, `end`, `jump`; Unbroken Charge `land`, `block`.
- The event `statusLaid` (W4) and `Enemy.shown` (E14), both written once a tick at the end of step 7: `shown` in the order of SHOWN_STATUSES, absent when a body shows nothing; `statusLaid` once for a body and a status on the tick the body starts to show it, under the first that laid it. A giant, a boss or a part that takes a hard body's slow for a root or a Freeze is told no `root` and no `freeze`, and shows `slow`.
- `state.shapes` (W1), written whole at the end of step 7 in the order said (weapons in slot order, then the lines). A shape keeps its id for its whole life; the ids are kept in `state.build.own` (`shapeIds`, `shapeNext`). Shown: Greatsword cut sectors; Lance lane and Sunder circle; Flail and Comet balls; Fireball blast (tell, live); Hatchets and Longbow in flight, hatchet burst; Pyre rings; Horn sector; Bulwark wave; Snares (tell, armed, live); Bell bolts; Mire pools (tell, live); Censer and Cathedral smoke, Cathedral beams; Frostfire rings; Ray beams; Glaive, Stones and dives in flight; Stormward bolts; Unbroken wave; the Fire line's trail, the Steel pulse, the Frost breath.
- `state.build.own` (W2): the lines' ledgers moved there from the slot they were kept in.
- `Rider.rearHoof` (O16): the Fire line's trail is laid from it, from the knight's place when it is absent.
- EnemyForm `part` is read as the boss's (big, counted by steps, a hard body); `child` is a small foe for the lines.
- `Barrier.stopsShots`: a Longbow arrow ends at the near edge of a barrier that stops shots; what stood before the edge is hit, nothing past it.
- tests/sim/weapons/contract3.test.ts, 229 tests, no typed number: every weapon at its first rank and its evolved row and every fusion (beats are the contract's and carry the slot's item, index and form; shape ids, starts and kinds hold for a life and no id comes back; the tick lies inside a shape's own life; a status is told laid on the tick a body starts to show it and on no other; the shown order), `fire` counted against the slot's own count of attacks, and the cases of each weapon and each line.

The run hash moves by design (STATED: the contract hashes `state.shapes` when it is not empty and `build.own` when it holds a key; the slots gain the keys `named`, `couchTold`, `born`, `n`, `cast`, `birds`).

PICKS added in this rev (11; the marks are in the code, each with its file and line):
1. frame.ts, statusLaid: sent once for a body and a status at the end of step 7 of the tick the body starts to show it. A Shock spent and laid again inside one tick is told once; Chill's stacks that a Freeze takes on the tick they are laid are told as the Freeze alone. (Found by the new test: before it, a Doom Bell sent `shock` three times on one body in one tick.)
2. frame.ts, `smite` is shown on the tick a hit took the bonus, and on that tick only (BALANCE-build.md l.89).
3. frame.ts, `slow` is shown while slowMult is under the whole, whatever slows the body.
4. frame.ts, shotStop: of the weapons' shots the Longbow's arrows alone are straight floor-level shots (ENEMIES-behaviours.md l.564).
5. frame.ts, shotStop: the shot ends where its own circle first touches the barrier.
6. censer.ts: `burn` once on a tick of the circle that burns a foe, none on a tick that burns none (SOUND.md l.322).
7. fireball.ts: `land` once a tick, however many blasts land on it (SOUND.md l.287, l.288).
8. knight_lance.ts (and unbroken_charge.ts): `couchedThrust` in place of `fire`, never both (SOUND.md l.277, l.279).
9. mutation.ts: a `child` is a small foe (BALANCE-build.md l.157).
10. storm_falcons.ts: The Wild Hunt's dives send no beat of their start; `fire` is its arrows' (SOUND.md l.318, l.350).
11. unbroken_charge.ts: `land` once for an attack that hits, on the tick the wave is called (SOUND.md l.346).

Faults of the contract and the plan found in this work:
- 15. `shockSpent` cannot be told by the weapons: the request EnemyHit (src/sim/contract/modules.ts, l.77 to l.100 on main 4d7e88cd) has no field for it, and the weapons never send the event enemyHit (events.ts l.65 has the field; whoever lands the hit sends it, as with `smite`). Mailed to A (4:23 AM MT). One line mends it: `shockSpent?: true` on the request, copied by enemies.damage and boss.damage as `smite` is. The weapons know it at the hit (frame.ts, the charge taken off the body) and will set it the rev after. No stand-in is possible on my side.
- 16. WEAPON_BEATS has one name for an attack's start, and The Wild Hunt has two attacks (its arrows, SOUND.md l.350; its falcons' dives, l.318). My pick is PICK 10; a name of its own for the dive would undo it.
- 17. The events carry the slot's item id (the base id in both forms; `form` says evolved) and `mutation_<line>` for a line. SOUND.md's table of cues (l.1771 on) keys by the evolved ids (`evolved_wyrd_stones`) and by a stage's name for a line. The reader of the sound must map by item and form; nothing in the weapons can send the evolved id without another table.
- 18. A Freeze laid by another step than step 7 (the Phial, `weapons.freeze`) is told laid at the next end of step 7: the same tick when the field's step is before step 7, the tick after when it is later.
- 19. The first module that sends an event of contract 3 turns the integration bed red. MEASURED 4:54 to 4:57 AM MT on 8b81b7d3 (this rev before the switch): `npm test` showed tests/sim/integration/run-wide.test.ts, run-wide-block.test.ts and run-away.test.ts failed at "holds at every tick" (the run was stopped there); `npx vitest run tests/sim/integration/run-away.test.ts`: 2 failed, 1169 and 1505 faults, of two kinds: "an event of no kind of the contract: weaponFired" and "... statusLaid". Why: tests/sim/integration/bed.ts l.326 reads `KINDS = EVENT_TYPES`, and the names of contract 3 stand in `CONTRACT_3_EVENTS` (src/sim/contract/events.ts l.222, the contract's pick 14: the sound's count holds one event for each name of EVENT_TYPES). The README's "nothing breaks until he does" (l.447) does not hold for the events: every owner's first sent event of that list does the same. The mend is not mine: the bed reads both lists, or the names move. My stand-in: the switch `contract3Events` of frame.ts, on exactly when EVENT_TYPES names both events; contract3.test.ts sets it for itself and proves the events as they will be sent, and holds two tests of the switch as shipped (it follows EVENT_TYPES; no weapon or fusion sends an event EVENT_TYPES does not name). No test was changed to pass.

NOT DONE:
- `weaponFired` and `statusLaid` are not sent on this main (fault 19; they are sent with no edit when EVENT_TYPES names them).
- `shockSpent` (fault 15).
- A barrier that stops shots and the Rime Glaive, the Rune Stones, The Wild Hunt's arrows (the helper's picks, mailed to me 4:53 AM MT: the glaive turns back at the near edge, a stone turns as at the box's edge, an arrow ends): the helper's next rev on top of this one.
- Terrain: no weapon reads the level's solids. Only a barrier that stops shots ends an arrow. OWED O19 is CONTRACT 4's by the asks' own line (work/CONTRACT-3-ASKS.md l.293).
- Shapes not shown: the Blight Curse's threads (a strike on a body has no shape of its own), the Lance's and the Bulwark's tells before the hit, The Wild Hunt's arrows, the Unbroken Charge's lane, the Comet's hurled fireball in flight, the Holy and Blight lines, the Storm line's arc.
- The Censer's heal ledger (O21, not owed).
- No bots ride and no play proof (not asked).

## WEAPONS 2 (Dec 3, 2026, 3:34 AM MT): the loosened test put back, two fixed cases added

The rev is the commit that adds this section. Its code and tests are those of 49bd35d9 (the section below) with two files of tests changed. The whole `npm test` and the build were run on this commit itself after it was made, so their numbers are in the mail WEAPONS 2 and not here (a report cannot hold the measure of its own commit).

What changed since 49bd35d9 (the lead's word of 3:29 AM MT: no test is weakened):
- tests/sim/weapons/iron_snares.real.test.ts is again the file of 1bee5b9, byte for byte (MEASURED: `git diff 1bee5b9 HEAD -- tests/sim/weapons/iron_snares.real.test.ts` prints nothing): the evolved ride asks damage inside the fight again.
- tests/sim/weapons/iron_snares.test.ts, four tests added (two cases, each at the giant's and the boss's hurt radius of the data), no ride in them:
  - a boss that stands on a jaw is bitten by every bite of it, each the row's hit;
  - a boss the knight stands on is struck by no jaw, and why: the ring's radius is more than the trigger's reach and the boss's hurt circle together.
- No file of src/ changed.

Why the fight's damage of the evolved ride moved (MEASURED by a trace of the same ride on three trees, a test file of my own that is not committed; `B` lines are the giant's attack, phase and step, `HIT` lines the Snares' hits in the fight):
- What it is: the Giant Boar Raider's own helpers. The loop of the giant is hook, hook, Warcry Rally; the cry calls the helpers; two of them walk onto a jaw and are bitten once each (10.8 and 10.8).
- On fa0ae7a1 (49bd35d9): the cry's tell at +370 ticks of the fight, its strike at +436, the two bites at +564 and +578 of the 600 ticks the ride goes on.
- On d8ad8b5b with the pull over its time (ef2a1630): no `warcry` in the whole trace. The first hook struck at +114; at step 1 the hook went from `approach` (+220) to `rest` (+310) with no tell and no strike; at the loop's last step the attack reads `hook` in the phase `opening` (+406), again with no tell; no helper was called and the Snares dealt 0.0. The knight stood on the giant's body, 0.35 L from its centre, from +240 to the end.
- On d8ad8b5b with the pull asked whole (1bee5b9): the knight was moved about the giant (0.24 to 0.96 L from its centre), helpers stood on the field by +480, and the bites came at +531 and +580.
- What in t22 changed it: with the knight standing on the giant's body, the giant of d8ad8b5b played neither its second hook nor its cry; the giant of fa0ae7a1 plays both (tell at +220 and strike at +286 of the second hook, then the cry). src/sim/rider and src/sim/boss are the only folders of src/ that differ between the two mains (MEASURED by `git diff --stat d8ad8b5b fa0ae7a1 -- src`). The cry gives way to the plain attack when the way-out check finds the rider no place clear of it (src/sim/boss/index.ts l.1010, LR29), so my reading is the rider's side of the way-out check over a body (addendum 008, rules 3 and 4): STATED from the two traces, not proved rule by rule; which rule let the second hook strike is UNKNOWN. The rides also part long before the fight (equal at tick 3600, different at 5400).
- So the test hangs on no random luck (the same tree gives the same ride), and it does hang on the ride: on the cry being played, and on a helper reaching a jaw in the last 36 ticks of the 600. The two fixed cases above ask the same damage of a fixture.

MANAGER (a finding, not tuned): the Maw of the Pit and a boss the knight stands against.
- The plan: the Maw's four jaws lie "at 2.2 L round the knight at 45, 135, 225 and 315 deg from the facing" (game-plan/BALANCE-weapons.md l.134; l.635 "four snares in a ring at 2.2 L"); a foe springs a jaw when its hurt circle touches the trigger circle, `w_snares_trigger_radius_L` = 0.4 (l.618); a giant's and a boss's hurt radius is 0.80 L (game-plan/BALANCE-feel.md l.498, l.500); a boss enters at least 4 L from the knight (game-plan/ENEMIES-bosses.md l.79).
- What follows (computed from those numbers, and held by the new fixed case): a jaw springs on a boss only when the boss's centre is within 1.2 L of the jaw, so not while the knight is nearer than 1.0 L to the boss's centre, and not on a boss that stands straight ahead of, behind or beside him at any distance (the nearest jaw is then 1.56 L from the boss's centre). It does bite a boss that stands 1.0 to 3.4 L from the knight within about 33 deg of one of the four diagonals.
- MEASURED in the real loop: to the boss 0.0 in all three evolved rides (the ride's knight rides straight onto the boss). The ranks' line behind the knight does strike it (rank 1 ride: to the boss 62.1 on fa0ae7a1).
- My pick: leave the rule as the plan has it. The jaws are a ring for what closes on the knight; the pull does not move a boss; a player bites a boss by holding it on a diagonal at the ring's distance. If the manager wants the Maw to strike a boss the knight stands against, that is a change of the plan's line 134 (the ring's radius or its place), not of my code.

Standing from the section below, unchanged: the PICK marks (79 in 24 files), fault 13 (Halo for a line's own kill: the lead's word of 3:29 AM MT, my pick stands), fault 14, and NOT DONE (all of CONTRACT 3: on origin/agent/contract-3 83b27c6f by A's mail of 3:26 AM MT, not on main; H13 there: when burn.test.ts l.47 and mutation.test.ts l.98 take a null weapon, tell A).

## WEAPONS on T22 (Dec 3, 2026, 3:28 AM MT): holds main fa0ae7a1 and the helper's 035c7207

The rev is the commit that adds this section; the code and the tests are those of 430c8666 (on which all below was run) but for one comment of a test that came with the helper's 035c7207. src/data/MANIFEST.json is not moved by me (it is main's: `git diff --stat origin/main HEAD -- src/data/MANIFEST.json work/PICKS.md src/sim/contract package.json` prints nothing, MEASURED).

What came in since bcd75f4 (the rev of the section below):
- 3c180de: tests/sim/weapons/real_ride.ts takes a fusion (its one check row); frostfire_maelstrom.real.test.ts, cathedral_of_dawn.real.test.ts. OWED O15, my half.
- 77dd1f8: frame.ts `frozen(f, e)`, the one reader of a Freeze; frostfire_maelstrom.ts reads it. OWED O24.
- 1a4aa38: three stand-ins of mutation.ts end (the lead's yes of 2:35 AM MT). OWED O17, O18, O20.
  - frame.ts `deal(state, ctx, e, sent, charge?)` is ONE damage event: the hit under it (a weapon's Rot and a weapon's own Shock inside), then a line's Shock gain, then a line's Rot gain above the weapon's, each cut to its line's ledger and the build's, and written to both by the share of the sent amount the body took. `hit()` and `dotTick()` go through it. A Shock carries the line that owns its charge.
  - mutation.ts `pushOf`: the lines' push on one body is a sum over a rolling second (`mutation_cc_cap`, its second word), kept on the body.
  - mutation.ts `payHalo`: Halo is paid for a kill before the Thurible's heal of the same kill (censer.ts calls it), and at the start of `tickMutations` for kills not yet asked.
  - real_ride.ts reads the Curse's `marks` and `threads` for blight_curse alone (the helper's fault of 2:49 AM MT).
  - mutation.test.ts: six new tests, "the rules that were stand-ins until T21".
- 778be87: merge of agent/weapons-2 6329ac4: the_wild_hunt.real.test.ts, stormward_snares.real.test.ts. OWED O15, whole.
- 1bee5b9: merge of main d8ad8b5b (BATCH 1, DV15). No conflict.
- ef2a1630: plan_words.ts reads the data's views and nothing else (`proseNumber`, `proseNumbers`); the table of plan files and lines is gone. OWED O23.
  - The Maw's jaws stand at the angles of the view `w_snares_ring_deg_evolved`, in their written order.
  - The Maw's pull is asked over the time of the view `w_snares_pull_s_evolved`, in equal steps a tick, of every foe within the pull radius on that tick (it was asked whole on the tick a jaw sprang). A jaw is kept until its pull has ended.
  - iron_snares.test.ts: the pull carried tick by tick to its end; plan_words.test.ts: each name is a view.
  - iron_snares.real.test.ts, the evolved ride: the fight's own seconds are no longer asked (see the fault below).
- 430c8666: merge of main fa0ae7a1 (T22). No conflict, nothing mended.

MEASURED on 430c8666:
- `npm test`, 3:17 to 3:26 AM MT: exit 0. Test Files 257 passed, 1 skipped (258). Tests 3607 passed, 0 failed, 43 skipped (3650). The skipped file is tests/sim/rider/rise.test.ts (not mine).
- `npx tsc --noEmit`: exit 0.
- `npm run build`: exit 0; dist/ holds 702 files, 14,899,832 bytes.
- The rev itself is 430c8666 + the merge of agent/weapons-2 035c7207 (a83ecebc: a comment of tests/sim/weapons/stormward_snares.real.test.ts and the helper's report file, no assertion changed, STATED by the helper and read in the diff's names) + this file. On a83ecebc: `npx tsc --noEmit` exit 0; `npx vitest run tests/sim/weapons/stormward_snares.real.test.ts`: 1 file, 1 passed. The whole `npm test` was NOT run again on a83ecebc.
- The helper's own whole run on its merge of fa0ae7a1 (STATED by the helper, 3:28 AM MT): the same counts.
- On the tree before T22 (ef2a1630's code on main d8ad8b5b), 2:59 to 3:09 AM MT, with the evolved ride's old assertion: exit 1; 249 files passed, 1 failed; 3517 passed, 1 failed, 34 skipped. The one red was tests/sim/weapons/iron_snares.real.test.ts, "owned at its evolved form from the start" (`dealtInFight` 0): fault 12 below. That tree was not run whole again after the mend; the T22 tree was.

The count that plays today (MEASURED, tests/sim/weapons/plays.test.ts in the run above): 18 of 18 weapons, 18 of 18 evolved forms, 6 of 6 fusions send damage under their own id, carried alone over still bodies (step 7 alone). In the real loop: 17 `.real.test.ts` files, the 13 weapons of before and the four fusions of Phase 2.

The real rides of this rev (MEASURED with `RIDE_FACTS`, the first level to the first fight and one checkpoint into it):
- iron_snares base: fight at tick 18180, stopped at 18780; dealt 4233.9 (in the fight 63.2, to the boss 62.1); a second 13.53, an active second 16.94 of 250; replay true at 34 checkpoints
- stormward_snares fusion: fight at tick 18180, stopped at 18780; dealt 15294.0 (in the fight 122.8, to the boss 122.8); a second 48.86, an active second 65.08 of 235; replay true at 43 checkpoints
- frostfire_maelstrom fusion: fight at tick 18180, stopped at 18780; dealt 9128.7 (in the fight 545.6, to the boss 524.0); a second 29.17, an active second 48.82 of 187; replay true at 40 checkpoints
- the_wild_hunt fusion: fight at tick 18180, stopped at 18780; dealt 24146.7 (in the fight 1384.7, to the boss 1384.7); a second 77.15, an active second 78.40 of 308; replay true at 40 checkpoints
- iron_snares evolved: fight at tick 18180, stopped at 18780; dealt 12922.9 (in the fight 21.6, to the boss 0.0); a second 41.29, an active second 51.69 of 250; replay true at 43 checkpoints
- cathedral_of_dawn fusion: fight at tick 18180, stopped at 18780; dealt 5627.4 (in the fight 479.1, to the boss 468.3); a second 17.98, an active second 26.93 of 209; replay true at 37 checkpoints

PICK marks (MEASURED by `rg -c` of comment sentences that open with the word, src/sim/weapons): 79 in 24 files. Two are new since bcd75f4, one is reworded:
- frame.ts l.494 (BALANCE-build.md l.198): a line's gain is written to the ledgers by the share of the sent amount the body took, so overkill and warded damage are not charged.
- mutation.ts l.210 (BALANCE-build.md l.172, l.194): the sum of a second is taken after f and before the class's share.
- iron_snares.ts l.84 (BALANCE-weapons.md l.622), reworded: the plan names the pull's distance and time, and not who is pulled once it has begun; every foe within the pull radius on a tick is asked that tick's step.

Faults and things seen:
12. The Maw of Iron in the fight (MEASURED, the evolved real ride, `dealtInFight` and `toBoss`): 21.6 and 0.0 on 1bee5b9 (main d8ad8b5b, the pull asked whole); 0.0 and 0.0 on the same main with the pull asked over its time; 21.6 and 0.0 on fa0ae7a1 with the pull asked over its time. The knight of the ride rides onto the boss, the boss stands inside the ring of jaws (BALANCE-weapons.md l.134) and no jaw springs on it; what the jaws bite in the fight is a body of the fight's wave that walks onto one, and whether one does turns with any change of the ride. The test asked `dealtInFight > 0` of that; it no longer does for the evolved form, and says why. The rank 1 ride asks both the fight and the boss.
13. Halo and a line's own kill (BALANCE-build.md l.160, "per credited kill"; l.200, "Resolve mutation before weapon on a shared kill"): Halo is paid for a kill a line's own strike makes at the next asking (the Thurible's heal, or the next tick's start), not inside the strike. Whether the plan asks more: UNKNOWN.
14. The Stormward Snares in the fight: on main d8ad8b5b its ride did not strike the boss (STATED by the helper, 2:49 AM MT: a snare lay 0.07 L short); on fa0ae7a1 it does (MEASURED, the line above). Its test asks neither the fight's seconds nor the boss.

NOT DONE:
1. Waits for CONTRACT 3: the rear hoof point (O16), terrain's clip of a line's reach by `solidsOf` (O19), `weaponFired` with its beats (`second`, `burn`, `last?` at `end`), `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown` (O22), the form 'part' (frame.ts sorts by form in three places), a barrier's `stopsShots`.
2. The Censer's ledger of the per-kill weapon heals stays in its own state (O21): it moves to the frame only when a second healing weapon comes.
3. The check's columns that the game cannot meet (faults 1 to 11 below): none is mended, each is built as the rule says.
4. No ride of the bots and no play proof by me (not in my order).

## WEAPONS on T21 (Dec 3, 2026, 2:33 AM MT): one rev for agent/weapons and agent/weapons-2

The rev is the commit that adds this section; the code and the tests are those of 0a6f039, on which all below was run. It holds main d3960359 (T21 LANDED, the bed 21B) and the helper's 656230e.

What came in since 2c7c1f7:
- 9a48908: merge of agent/weapons-2 97ddf21 (the helper's report file, main b9888f8). No conflict.
- ca1b387: merge of main d3960359. No conflict, nothing mended. src/data/MANIFEST.json, work/PICKS.md and src/sim/contract/ are main's (MEASURED: `git diff --stat origin/main HEAD -- src/data/MANIFEST.json work/PICKS.md src/sim/contract` prints nothing).
- a4b8415: merge of agent/weapons-2 656230e (its report file alone). No conflict.
- 0a6f039: one new file, tests/sim/weapons/plays.test.ts (4 tests).

MEASURED on 0a6f039:
- `npm test`, 2:22 to 2:32 AM MT: exit 0. Test Files 211 passed (211). Tests 3085 passed, 0 failed, 35 skipped (3120). tests/sim/integration/run-wall.test.ts is green.
- The same on ca1b387 (before plays.test.ts), 2:09 to 2:18 AM MT: 210 files passed (210); 3081 passed, 0 failed, 35 skipped (3116).
- `npx tsc --noEmit`: exit 0.
- `npm run build`: exit 0; dist/ holds 698 files, 13.08 MiB.
- What differs from origin/main d3960359 (`git diff --name-only origin/main HEAD`): 14 files of src/sim/weapons, 25 of tests/sim/weapons, 2 of work/reports. Nothing else.

The count that plays today (MEASURED, tests/sim/weapons/plays.test.ts, its log line "PLAYS: 18 weapons, 18 evolved forms, 6 fusions", all four tests green):
- 18 of 18 weapons at rank 1, 18 of 18 evolved forms, 6 of 6 fusions: each, carried alone, sends damage under its own id within one checkpoint's time over a field of still bodies. This is step 7 alone with the tests' stand-in of the enemies' damage (tests/sim/weapons/helper.ts), not the real loop.
- `weaponOf` throws on no id of the data (registry.test.ts, green in the run above).
- In the real loop (STATED from the files, all green in the run above): 13 weapons have a `.real.test.ts` (the eight of Phase 2 and blight_curse, censer, frost_horn, iron_bulwark, thunder_bell); whole_run.test.ts rides the first Ride's pool and the fusions in its reach. The four fusions of Phase 2 have no ride in the real loop yet.
- Against the plan's check rows: each of the 8 weapons and 4 fusions of Phase 2 has its own test file reading its rows (the numbers and where a row cannot be met are in the sections below, faults 1 to 11).

PICK marks in the Phase 2 files (MEASURED by `rg -c` of comment sentences that open with the word): 42 in 11 files. Mine 16: cinder_hatchets 3, iron_snares 3, plague_mire 4, frostfire_maelstrom 4, cathedral_of_dawn 2. The helper's 26: saints_ray 2, rime_glaive 2, rune_stones 5, storm_falcons 8, the_wild_hunt 5, stormward_snares 4. The helper's count of 26 was right and my 25 was wrong (storm_falcons holds 8). `node tools/picks.mjs --check` is red on this tree as on any tree with new marks (work/PICKS.md is the lead's).

NOT DONE:
1. A ride in the real loop for each of the four fusions of Phase 2 (the one change of tests/sim/weapons/real_ride.ts; the lead's yes of 1:30 AM MT). Next.
2. The five stand-ins of mutation.ts stand: the rear hoof point is the rider's place; the Shock and Rot marks' further damage is not charged to the ledgers; the cc cap's push is held for each request; terrain clips nothing; Halo is paid after the weapons' kill heals.
3. Nothing of CONTRACT 3 (not cut yet): `weaponFired` (with `last?` at the beat end, V8), `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown`, the form 'part' (B15: frame.ts l.373, l.406, l.512 sort by form), a barrier's `stopsShots` (the sand ridge, ENEMIES-behaviours.md l.564).
4. plan_words.ts still reads seven numbers out of the plan's prose by a stand-in; it ends when DV14 is on main (`w_snares_ring_deg_evolved` is not in src/data on d3960359, MEASURED by `rg`).
5. frostfire_maelstrom.ts reads a Freeze by the status name (STAND-IN); a reader in frame.ts ends it.
6. The check's columns that are the model's own counts and that the game cannot meet are listed as faults 1 to 11 below; none is mended, each is built as the rule says.

A slip of mine: my mail to the helper of this stretch is headed 2:33 AM MT; it was sent near 2:22 AM MT by the clock.

## Notes after the rev (Dec 3, 2026, 1:32 AM MT by the clock; my two S1 mails are headed 1:34 AM, two minutes fast)

- The lead, 1:30 AM MT: 2c7c1f7 is not listed while run-wall.test.ts is red on it. It is green on main b9888f88 (STATED by the lead; not run by me). After T21 LANDED: merge main and agent/weapons-2 97ddf21 (its report file and main alone, STATED by the helper), run the whole, mail one green rev for both branches.
- A real ride a fusion: yes after T21 LANDED, by the one change of tests/sim/weapons/real_ride.ts, with the stand-ins' end (the lead).
- S1 of the CONTRACT 3 list, answered to the lead and the mapper (STATED, read in the plan): the weapons' shots end at no solid prop (GAME-PLAN-systems.md l.451; BALANCE-feel.md l.326, `blocks_shots_and_marks = false`). The plan has no line on a ring's wall or a map wall for the player's weapons; my pick is that they end at no wall. A solid clips a push only (BALANCE-build.md l.112).
- The count of the helper's PICK marks: I count 25 comment lines that open with the word, the helper 26 words (storm_falcons.ts 8, one inside a sentence). `npm run picks` settles it at the merge.

## WEAPONS P2, C1 + C2 + C3 — rev 679cb94 (Dec 3, 2026, 1:22 AM MT)

### What the rev holds

- All 18 weapons and all 6 fusions of the data have a file. `tests/sim/weapons/registry.test.ts`: `NOT_YET` is empty; `weaponOf` throws on no weapon and no fusion of the data.
- C3, mine (86b8bbf, c824f62), each a new file and a new test, one line of registry.ts:
  - `src/sim/weapons/frostfire_maelstrom.ts`, `tests/sim/weapons/frostfire_maelstrom.test.ts` (15 tests)
  - `src/sim/weapons/cathedral_of_dawn.ts`, `tests/sim/weapons/cathedral_of_dawn.test.ts` (15 tests)
- C3, the helper's (agent/weapons-2 b9c8865 merged as 5f57004, b01fe1b merged as 679cb94): `the_wild_hunt.ts` (19 tests), `stormward_snares.ts` (21 tests). The first merge brought main 89d4251 with it.
- Exports added to files of this wave, no rule changed: `iron_snares.ts` (`Snare`, `drop`, `spring`, `dropOnCooldown`), `pyre_nova.ts` (`bandAt`), `saints_ray.ts` (`inBeam`), the helper's `storm_falcons.ts` (`Flock`, `flock`).
- The two Phase 1 tests mended, by the lead's word of 1:03 AM MT (86b8bbf): `ground.test.ts` measures the Ray's turn at every rank and both facings; `recipes.test.ts` holds the pool against the data.

### MEASURED

- `npm test` on 679cb94, started 1:16 AM MT: Test Files 183 passed, 1 failed (184); Tests 2718 passed, 1 failed, 32 skipped (2751). The one failure is `tests/sim/integration/run-wall.test.ts` "in a real fight a push meets the ring's wall": another owner's, named by the lead as going green on the bed.
- `npx tsc --noEmit` on 679cb94: clean. `npm run build` on 679cb94: exit 0, dist/ 698 files, 13.06 MiB.
- `npm test` on c824f62 (before the last merge), 1:11 AM MT: files 182 passed, 1 failed; tests 2695 passed, 1 failed, 32 skipped. Same one failure.
- Frostfire Maelstrom, one still ordinary foe at half the radius, by a probe at 1:21 AM MT: 47.55 against the check's 46.9 (see Faults 7).
- The helper's per-file numbers for its two fusions are STATED by it (136 passed in 8 files at b9c8865; 187 passed in 9 files at b01fe1b); the whole run above holds them.

### PICKS of Phase 2 (41 comment lines that open with the word, in 11 files)

Mine, 16: the 10 of C1 below, and
- `frostfire_maelstrom.ts` (4): a ring grows for the Pyre's hit span `w_pyre_hit_s`, with the Pyre's start radius and band (BALANCE-weapons.md l.1033, l.1115, l.1239: the time stands in words alone); the ice ring starts on the tick the cooldown starts, no wind-up (l.1032); a shatter does not thaw the foe (l.1115); the Burn's basis is the fire ring's hit without the shatter (l.1115; check_weapons.py l.490).
- `cathedral_of_dawn.ts` (2): the flash is one tick, the tick its cooldown starts, no wind-up (l.1129); a foe two beams cross is hit once a flash (l.1129).

Helper's, 25: the 16 of C2 below, `the_wild_hunt.ts` (5), `stormward_snares.ts` (4). They are listed with their plan lines in its mails and its report file.

Stand-ins, not PICKs: `plan_words.ts` (below); `frostfire_maelstrom.ts` reads the frame's Freeze mark `status.frozenUntil` by name, since frame.ts exports no reader and is not edited before T21 LANDED.

### Faults of the plan or the data (added to the six below)

7. Frostfire Maelstrom, the shatter share. check_weapons.py l.457 has `shatter_share=0.4`; BALANCE-weapons.md l.1116 says "Freeze immunity of 4.0 s stops every second pair". By the settings (status_freeze_s 0.75 + status_freeze_immunity_s 4.0 against a 2.4 s cooldown) a still ordinary foe shatters on 1 pair in 2, a share of 0.5. MEASURED 47.55 against 46.9, inside the check's tolerance; the test holds the column to the tolerance and counts the shatters exactly.
8. Frostfire Maelstrom on an elite: boss_freeze_resistance halves the Freeze to 0.375 s, shorter than the 0.6 s delay, so the fire ring never shatters an elite, a giant or a boss with these settings (MEASURED in the test, computed from the settings). The plan's words (l.1115) do not say whether that is meant.
9. Cathedral of Dawn, `One target` 27.6 and `Crowd` 209.8 are the model's own counts (beam_lone_share 0.3; H foes in the smoke; 1.2 foes a beam, check_weapons.py l.501 to l.508). No one crowd a run can stand up gives them. The test runs the whole cases either side of each count and reads the column between them.
10. Cathedral of Dawn, "turned with the facing" (l.1130): the row's six beams 60 deg apart are the same star after a half turn, and the knight faces only the screen's right or left, so the turn cannot be seen or tested with this row.
11. Cathedral of Dawn, the smoke's tick 0.25 s is 15 ticks; one rank of the attack speed upgrade (up_attack_speed 0.03) shortens it by less than a whole tick, so it changes nothing until more ranks are held (MEASURED: the test uses the upgrade at every rank).

### NOT DONE

- No `.real.test.ts` for the four new fusions: the order asks it of the weapons of C1 and C2; `tests/sim/weapons/real_ride.ts` reads `checkRows`, which holds no fusion's row.
- The five stand-ins of mutation.ts; `weaponFired` and its beats, `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown` (wait on T21 LANDED and CONTRACT 3).
- plan_words.ts onto the data's views (waits on DV14 reaching main).
- A reader of the Freeze in frame.ts (waits on T21 LANDED).

## WEAPONS P2, C1 + C2 — rev 2232e3e (Dec 3, 2026, 1:02 AM MT)

### What the rev holds

- C1 (mine, commit 0ac9fc0): four weapons, each one new file, ranks 1 to 5 and the evolved form.
  - `src/sim/weapons/cinder_hatchets.ts` (Cinder Hatchets, Wildfire Axes)
  - `src/sim/weapons/pyre_nova.ts` (Pyre Nova, its evolved form)
  - `src/sim/weapons/iron_snares.ts` (Iron Snares, Maw of the Pit)
  - `src/sim/weapons/plague_mire.ts` (Plague Mire, its evolved form)
  - `src/sim/weapons/plan_words.ts`: a stand-in reader of the seven numbers that stood in the plan's prose alone (see Faults 5).
  - `src/sim/weapons/registry.ts`: four imports and four LIST lines, nothing else.
  - Tests, all new files: `tests/sim/weapons/{cinder_hatchets,pyre_nova,iron_snares,plague_mire}.test.ts`, the four `.real.test.ts`, `plan_words.test.ts`.
- C2 (helper, agent/weapons-2 at 866caa2, merged as a878210): `saints_ray.ts`, `rime_glaive.ts`, `rune_stones.ts`, `storm_falcons.ts`, each with its `.test.ts` and `.real.test.ts`, and four registry lines.
- `tests/sim/weapons/registry.test.ts` (017e4d0): `weaponOf` throws on no weapon of the data (all 18); the four fusions with no file yet are named in `NOT_YET` and the list is held against the data, so it must end empty at C3.
- 2232e3e: `iron_snares.ts` exports `Snare`, `drop`, `spring` for the helper's Stormward Snares. No rule changed.

### MEASURED

- `npm test` on 017e4d0, started 12:53 AM MT: Test Files 3 failed, 177 passed (180); Tests 3 failed, 2626 passed, 32 skipped (2661). The plan-values check and `tsc --noEmit` ran before vitest in that command and did not stop it.
- The three failures, by name:
  1. `tests/sim/integration/run-wall.test.ts` "in a real fight a push meets the ring's wall". Not of the weapons. The helper MEASURED it failing at b2d80f9 too (my 4a01d04 + main, before C1 and C2); I did not run that rev myself (STATED from its mail).
  2. `tests/sim/weapons/ground.test.ts` "the Saint's Ray ... no file turns it yet". Mine, of Phase 1. It asserts `WEAPONS['saints_ray']` is undefined and says in its own comment that it fails when the Ray gets its file. The Ray has its file now.
  3. `tests/sim/weapons/recipes.test.ts` "holds ten weapons, and the two fusions whose parents are both in it". Mine, of Phase 1. It asserts no fusion without a file has both parents in the pool. With all 18 weapons in, the four fusions not written yet break it. It goes green by itself when the four fusions are in (STATED, not run).
- 2 and 3 are NOT mended in this rev. Both are files that stood before Wave 0, and the rule is new files only until T21 LANDED. I wrote the mend (the Ray's turn measured at every rank and both facings in ground.test.ts; the pool held against the data in recipes.test.ts), MEASURED it green at 12:58 AM MT (`npx vitest run tests/sim/weapons/ground.test.ts`: 48 passed; `recipes.test.ts` + `registry.test.ts`: 28 passed), and took it back out of the tree. It is not in any commit. It waits on the lead's word.
- On 2232e3e (only iron_snares.ts differs from 017e4d0): `npx tsc --noEmit` clean; `npx vitest run tests/sim/weapons/iron_snares.test.ts tests/sim/weapons/iron_snares.real.test.ts`: 2 files, 36 passed; `npm run build`: exit 0, dist/ 698 files, 13.05 MiB. The whole `npm test` was NOT run again on 2232e3e.
- Per-file runs of C1, 12:40 to 12:52 AM MT: cinder_hatchets.test 39 passed; pyre_nova.test 40; iron_snares.test 34; plague_mire.test 27; the four `.real` tests 8; plan_words.test 9; registry.test 3.
- The helper's own per-file numbers (STATED by it, not run by me apart from the whole run above): saints_ray 42; rime_glaive + engine-math 64; rune_stones + engine-math 79; storm_falcons + engine-math 69.

### PICKS (26 comment lines that open with the word, in 7 files)

Mine, 10:
- `cinder_hatchets.ts` (3): Quiver's extras fly outside the fan's edges, left edge first, and a one-hatchet row's spacing is the whole fan (BALANCE-build.md l.24); the burst is on the tick the hatchet ends, at the place of the last body it hit (BALANCE-weapons.md l.392 against l.379 and l.381); the burst lays Burn too (l.393).
- `iron_snares.ts` (3): the armed life runs from the arming tick (l.619); the Maw's pull is asked whole on the spring tick and the 0.40 s is not read (l.622); the first bite is on the spring tick (l.623).
- `plague_mire.ts` (4): "the others" are the pools of the same cast (l.948); the spots are chosen as the cast starts (l.141, l.968); the first tick is as the pool opens (l.141); Rot is laid after all the pools' ticks of one simulation tick (l.951).

Helper's, 16: `saints_ray.ts` (2), `rime_glaive.ts` (2), `rune_stones.ts` (5), `storm_falcons.ts` (7). Its mails counted 17 (3 in saints_ray.ts); I count 2 there by `rg` of comment lines opening with PICK. The difference is not resolved.

Not a PICK but a stand-in: `plan_words.ts` reads seven numbers from the plan's kept timing-table cells and the mire's place-rule words. That is against ruling O9 until the data's views land (DV14 0cfdf524 on agent/data-views, not on main). It ends then: `proseNumber` only, the ring's angles from the list `w_snares_ring_deg_evolved`, the pull over `w_snares_pull_s_evolved`.

### Faults of the plan or the data

1. `game-plan/model/check_weapons.py` l.418, `up = min(1, life/cd)`, against the rule at BALANCE-weapons.md l.948: Plague Mire at ranks 4, 5 and evolved deals more than the check column. MEASURED in plague_mire.test.ts: 7.47 against 6.4; 9.8 against 8.4; 17.07 against 12.8. The tests hold those rows to the rule's settings and show the fault.
2. Cinder Hatchets, the burst's place: BALANCE-weapons.md l.379 and l.381 against l.392.
3. Cinder Hatchets, the Crowd column is the model's find rate (check_weapons.py l.186, `hr`), which no run can reproduce. The test shows only that it stands under count × (1 + pierce) × damage. The one-target test reads the model's target width (15 deg) from check_weapons.py l.185.
4. Maw of the Pit cannot reach a boss the knight rides onto. MEASURED by a probe on the first fight of LA1, evolved: boss hurtRadius 0.8, the nearest armed jaw 1.37 L outside its hurt circle, damage to the boss 0. The check's "Boss in reach" 26.9 assumes the boss stands on a jaw. `iron_snares.real.test.ts` therefore does not ask the boss strike of the evolved form (reason in its comment).
5. Seven numbers stood in prose alone: BALANCE-weapons.md l.130 (pyre), l.134 (snares), l.1304, l.1329; timing table header l.122, hatchets l.129, mire l.141. Now views on DV14, not on main.
6. Reported before and standing: BALANCE-weapons.md l.124, l.346, l.48 to l.58; ENEMIES-behaviours.md l.163.

### NOT DONE

- C3: the four fusions (cathedral_of_dawn and frostfire_maelstrom mine; the_wild_hunt and stormward_snares the helper's). `NOT_YET` in registry.test.ts still names all four.
- The five stand-ins of mutation.ts (wait on T21 LANDED and CONTRACT 3).
- `weaponFired` and its beats, `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown` (wait on CONTRACT 3).
- plan_words.ts onto the data's views (waits on DV14 reaching main).
- The mend of ground.test.ts and recipes.test.ts (waits on the lead's word or T21 LANDED).
