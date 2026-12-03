# The integration bed and what it found

Kept by agent A (the contract, the loop, the bed) on the branch `agent/integration`. Times are Mountain Time, Dec 2, 2026. A line marked MEASURED was run by A with the command beside it; STATED was read and not run.

## What the bed is

`tests/sim/integration/` rides whole runs of LA1.1 from `firstRideStart()` through `createSim` on the registry of `src/sim/index.ts`, with whatever real modules that registry holds.

| File | The run |
|---|---|
| `run-scripted.test.ts` | seed 20261202; a scripted steer (compass legs), every hand answered, every chest collected, Rise again when asked. Also: the same run under the other order of module construction, and a resume from a JSON save at the middle checkpoint and at an overlay checkpoint |
| `run-purchases.test.ts` | seed 20261203; the same steer with the three single purchases bought (extra reroll, chest redraw, revive) |
| `run-every-tick.test.ts` | seed 20261202; the riders' kind of input: a new steer on every tick, turning away from near bodies |

Each run ends by a named end or reaches the stated cap (twice the level's length in ticks). Every call of `step()` is checked: no NaN or endless number, the state plain and JSON-clean, ids unique, rising and under `nextId`, health within its bounds, the events of the contract's kinds only, no regular body left far outside the view for longer than the plan allows (`despawn_far_margin_L`, twice `despawn_far_delay_s`), no gone body or spent hazard left after the clean-up, `state.departed` within its two ticks, the registry's functions called in the order of `STEPS`. At the end: `checkReplay` equal at every checkpoint and at the end, the replay file JSON-same. Each run prints, a module, what it saw (the lines `BED ...` of the test's output).

Run it: `npx vitest run tests/sim/integration` (about 45 s on 4 cores with every module real).

## The module branches

Every branch was trial-merged into a local scratch branch made from `origin/main` plus the modules already proven (never pushed), its line of `src/sim/index.ts` swapped, then `npm test` and the bed.

| Module (agent) | Branch and commit tried | Merge | The bed with it in | State |
|---|---|---|---|---|
| rider, field (B) | `agent/rider-field` 57699b2 | clean | green | on main since a0d810c4 |
| cards, chests (E) | `agent/cards-chests` d0f000d | clean | green | on main since a0d810c4 |
| enemies, director (D) | `agent/enemies` 25efa8d, 9694857, 65b36c3 | clean each time | green | in `agent/integration` 2c25a14 |
| weapons (C) | `agent/weapons` 09ad285, aeb0ba3 (it merges `agent/weapons-2` itself) | clean | green | in `agent/integration` 2c25a14 |
| boss (J) | `agent/boss` 3bb229d | clean | ONE FAULT (below) | not taken |
| boss (J) | `agent/boss` 8752c71 | clean | green | in `agent/integration` 314c8da |
| enemies, director (D) | `agent/enemies` c173a7c (READY) | clean | green | in `agent/integration` b3611d8; on main since 0c3585c |
| weapons (C) | `agent/weapons` d942efa | clean | green | in `agent/integration` b3611d8 |
| boss (J) | `agent/boss` 6f267b3 | clean | green | on main since e857136 |
| cards, chests (E) | `agent/cards-chests` 0eaf91a | clean | the bed green; `npm test` 3 FAILED (fault 2) | not taken |
| cards, chests (E) | `agent/cards-chests` 5e609eb | clean | green | in `agent/integration` 08bf523 |
| weapons (C) | `agent/weapons` dd80e12 | clean | green | in `agent/integration` 08bf523 |
| boss (J) | `agent/boss` 758c33f (the ring's stand-in, the openings' pace) | clean | green | in `agent/integration` 08bf523 |
| rider, field (B) | `agent/rider-field` c2204f5 (the rider held by the ring's wall) | clean | green | in `agent/integration` 08bf523 |

No merge had a conflict. The order B, E, D, J, C merges clean; so does D, C, J, the order they went into `agent/integration`.

MEASURED on 314c8da (all eight modules real): `npm test` exit 0, 59 files, 907 passed, 9 skipped; `npm run build` exit 0; `npx vitest run tests/sim/integration`: 3 files, 37 passed, 8 skipped (the skipped are the tests of a stub's place), 0 faults.

MEASURED on b3611d8 (7:16 PM; revision 1 + main e857136 + D c173a7c + C d942efa): `npm test` exit 0, 66 files, 1039 passed, 9 skipped; `npm run build` exit 0; bed 0 faults.

MEASURED on de406a1 (7:19 PM; the credit's three kinds on top): `npm test` exit 0, 66 files, 1041 passed, 9 skipped; `npm run build` exit 0; bed 0 faults.

MEASURED on 08bf523 (7:23 PM; + main 0c3585c, E 5e609eb, C dd80e12, J 758c33f, B c2204f5): `npm test` exit 0, 72 files, 1071 passed, 9 skipped (run on a scratch branch whose tree hash equals 08bf523's); `npm run build` exit 0 on 08bf523; bed 0 faults.

## The runs' facts (08bf523, every module real, the rider held in a locked ring)

| | Run 1, scripted, seed 20261202 | Run 2, scripted + purchases, seed 20261203 | Run 3, a steer every tick, seed 20261202 |
|---|---|---|---|
| End | death, tick 16594 (wave 276.57 s) | death, tick 19267 (wave stands at 300 s), after 1 Rise again, 18 s into the first fight | death, tick 43203 (wave 600 s), in the last fight |
| Bodies spawned | 448 (2 elites) | 508 (5 helpers, 1 giant) | 2605 (5 helpers, 1 giant, 1 boss, 7 elites) |
| Most bodies at once | 145 | 108 | 216 |
| Landed hits = `enemyHit` events | 1065 | 2212 | 8756 |
| Kills (`enemyKilled` = `stats.kills`) | 240 | 300, 5 of them helpers | 1372, 5 of them helpers |
| Rider hit | 20 times, 100 health | 29 times, 155 health | 18 times, 115 health |
| Healed | 0 | 0 | 0 |
| Hands, picks | 5, 5 | 5, 5 | 5, 5 |
| Build at the end | greatsword 1, blight_curse 2, longbow 1, fireball 1, 1 relic | greatsword 2, fireball 2, 2 relics | greatsword 1, blight_curse 2, longbow 1, fireball 1, 1 relic |
| Boss | never reached | warned at 300 s, ring locked, fight from tick 18180, 1 opening, alive | first fight tick 18180 to 23415 (87 s), 5 openings, the giant killed; the last fight from tick 41595, alive at his death |
| Chests dropped, opened | 0, 0 | 0, 0 | 2, 0 (he never rides onto one) |
| Gold banked | 35 | 65 | 137 (`boss_gold_pile` 40) |

The ring changed the runs: before it (b3611d8) run 2 killed the giant in 433 s and run 3 never earned an opening (the table below). The scripted legs now ride run 2's rider into the wall beside the giant; the kiter, held inside, earns 5 openings and kills it in 87 s. The bed reaches the last fight for the first time; no run reaches Clear yet. A helper's kill pays nothing in any run (the bed checks it at every tick).

## The runs' facts before the ring (314c8da, every module real)

| | Run 1, scripted, seed 20261202 | Run 2, scripted + purchases, seed 20261203 | Run 3, a steer every tick, seed 20261202 |
|---|---|---|---|
| End | death, tick 14915 (wave 248.58 s) | death, tick 47365 (wave 307.82 s), after 1 Rise again | the cap, 72000 ticks (wave stands at 300 s, in the first fight) |
| Bodies spawned | 389 | 589 (19 helpers, 1 giant) | 508 (1 giant) |
| Most bodies at once | 294 | 106 | 216 |
| Landed hits = `enemyHit` events | 984 | 4048 | 1133 |
| Kills | 26 | 318 | 19 |
| Rider hit | 20 times, 100 health | 30 times, 150 health | 4 times, 20 health |
| Healed | 0 | 0 | 0 |
| Hands, picks | 1, 1 | 8, 8 | 0, 0 |
| Build at the end | greatsword 1, blight_curse 1 | greatsword 4, fireball 2, 3 relics | greatsword 1 |
| Boss | never reached | warned at 300 s, field cleared, ring locked, fight tick 18180 to 46896 (478.6 s), 9 openings, killed; 1 chest dropped, `boss_gold_pile` 40 | warned, ring locked, fight from tick 18180, 0 openings, alive at the cap |
| Chests dropped | 0 | 1 (the boss's) | 0 |
| Gold banked | 43 | 95 | none (no end) |

## Faults

| # | Found | Test, seed, tick | What differed | Owner | State |
|---|---|---|---|---|---|
| 1 | 6:57 PM | `run-purchases` > "holds at every tick", seed 20261203, gate tick 21292, world tick 21173 | `step()` threw in `boss.move` > `callHelpers` > `enemies.spawn`: "The data holds no roster body for the id "Boar Raider"". The boss gave the roster's shown name as `SpawnRequest.body`; the contract and the enemies want the catalogue's id | J | CLOSED at `agent/boss` 8752c71 (the bed is green on it) |
| 2 | 7:14 PM | `tests/sim/chests/real.test.ts` (2 tests) and `tests/sim/cards/real.test.ts` > "the field gives raw XP and gainXp alone multiplies it", seed 1, ticks 1 to 2, at `agent/cards-chests` 0eaf91a beside the real weapons | `gold.lines.chest_gold` 60 where 180 was looked for; "expected 2 to be 1". The tests wrote `build.derived.goldMult` and `xpMult` by hand; the real weapons' `rebuild` derives them again from the permanent ranks (`src/sim/weapons/stats.ts` l.65-66, l.80). A fault of the tests, not of the rules | E | CLOSED: mended at 5e609eb (the gains come from the start's permanent ranks), green |

## For an owner's look (no rule of the bed is broken)

| # | Seen | Run and tick | Owner |
|---|---|---|---|
| a | The first fight lasts 478.6 s against the bed's scripted rider (greatsword rank 4, fireball rank 2) | run 2, fight tick 18180 to 46896 | J; the riders (H) measure it against the model |
| b | No opening in 53820 ticks (897 s) of fight against the rider that kites: he is hit 4 times in the whole run and the boss never opens | run 3, tick 18180 to the cap 72000 | J |
| c | Elites arrive (2 in each run, 4 slots in run 3 on the stub boss) and none is killed, so no elite's chest drops in any run | every run | D, and the riders |
| d | Healed 0 in every run: no food reaches the rider (the food props and carriers are placed; the bed's rider does not seek them) | every run | B (a look only) |
| e | `blight_curse` is offered at the first hand and picked; its weapon file did nothing at aeb0ba3 | run 1, tick 6570 | C |
| f | 226 of the greatsword's hits in run 1 deal 0.09: they are its Bleed's ticks, each sent as an `enemyHit` of the weapon (so "one event a landed hit" counts a tick of a status as a hit). Not a fault; the scene should know | run 1 | C, the scene |
| g | A minus zero stands in `state.enemies[n].vel` (x or y). The hash takes it as zero and JSON drops the sign; the resumed run still ends equal | every run, from the first minutes | D (never read the sign of a zero) |
| h | The bare scripted rider (no purchase, one weapon) dies at 248.58 s, before the first fight | run 1 | the riders |
| i | (e) is closed: at d942efa the Blight Curse deals 1646 of run 1's damage | run 1 | C |
| j | (a) and (b) are overtaken by the ring (J 758c33f, B c2204f5): the giant falls in 87 s to the kiter held inside, and the scripted rider with the purchases dies 18 s into the fight | 08bf523: run 3, tick 18180 to 23415; run 2, tick 18180 to 19267 | J, B; the riders measure the fight against the model |
| k | 2 chests dropped and none opened: the kiter never rides onto a chest | 08bf523, run 3 | the riders (a look only) |

Each owner was mailed his lines at 7:13 PM (J, D, C, B) and 7:14 PM (E).

## For the one contract revision

The revision is written: `The contract, revision 1`, on `agent/integration` (see `src/sim/contract/README.md`, its last section, for the table and for what each owner fills). It is additive: the new calls are optional members, the stubs hold them all, and no merged module's behaviour changes but three lines wired in the rider (`weapons.block`, `boss.rest`, `Hazard.raw`).

What it holds, by the lead's numbers:

1. `WeaponsModule.block?(state, ctx, hit: RiderHit): boolean`, asked by `rider.hurt` after the safety windows and the model's way, before armour (the Iron Bulwark). Wired in `src/sim/rider/index.ts`.
2. `EnemiesModule.push?(state, ctx, from, radius, distance)`: left in `enemy.status.push {x, y, tick}`, applied whole at the top of the owner's next move and deleted. `SharedStatus` types the two keys of a status that more than one module reads: `push`, and `rootUntil` (a root is `slowMult` 0 with `status.rootUntil`).
3. `BossModule.rest?(state, ctx, seconds)`, asked by the Rise again with `revive_boss_rest_s`. Wired.
4. `WeaponsModule.freeze?(state, ctx, enemyId, freezeS, hardSlow, hardSlowS, source)`: the Stillwater Phial. On the weapons, not on the enemies and the boss, because the Freeze, its immunity and the strongest-slow rule stand in the weapons' status bag.
5. `FieldModule.hitProp?(state, ctx, propId, by): boolean`: a weapon's hit breaks a breakable.
6. `ChestSource` takes `war` (the caught Runner's war chest).
7. `ChestOverlay.stage` takes `reveal`; `HandOverlay.landedAt?` says where a landed Hold went.
8. `Hazard.raw?`: the damage before armour. The rider reads it first.
9. `Shape`: angles in radians, `dir = atan2(y, x)`.
10. `enemyKilled.credit`: true for every kill the rider earned, false only for a removal.
11. From the bed: a body's id is the catalogue's id; `enemyHit` is sent by `enemies.damage` and `boss.damage`, never by the weapons; a minus zero hashes as zero.
12. `State.departed` with `noteDeparture`: a death read across a tick.
13. A boss's kill effects have one count, the weapons'.
14. What `boss.rest` does, in its comment.
15. `enemies.kill` drops an elite's chest only; the two counts of `fieldCleared`.
16. `chests.payUnopened` gives the raw sum; the field credits it at the clear, multiplied once. Gold through `field.addGold` is raw and the field alone multiplies.
17. A hit on a gone or untargetable body is turned away in `enemies.damage`, for the boss's bodies too. STATED from the code at `agent/boss` 8752c71 and `agent/enemies` 65b36c3: `enemies.damage` returns before it passes on (`src/sim/enemies/index.ts`, `damage`), and `boss.damage` has no test of `targetable` of its own; so it is already one place.

Also in it: `CheckpointWhy` takes `discovery` and `runnerExit` (exact-rules H2 l.121); `VIEW_UNITS_PER_L` stands beside `STEER_GRID` in `inputs.ts`; the README says that Save and leave ends nothing (`field.endRun` only for End the run and Restart).

Not in it, still open: a setting for the stall's length (it is an argument of the accumulator); "Pause clears old input" (exact-rules l.167) is not done by the loop; no headless replay command of `npm`.

## Revision 1, the credit (de406a1)

The manager's ruling of 7:08 PM: the kill's credit has three kinds. `Departure.helper`, `enemyKilled.helper?`, `KillKind` and `killKind(event or departure)`; the README's paragraph; step 5 says `rider.move` holds the rider inside a locked ring. PICKS: the event's `helper` is optional and `killKind` reads the form when it is absent; the mark of a helper is the body's form (`helper`), not its owner, because a boss's helper is owned by the enemies and the boss's own body is a true kill.

## For a later revision (not in revision 1; gathered by the lead, 7:14 PM)

| From | The stand-in today | What the contract would give |
|---|---|---|
| D | `SpawnRequest` has no heading, so a stampede body gets its velocity on its spawn tick | a heading on the request |
| D | the lesson window is read from `director.own.lessonUntil` | a named field of the state |
| D | `EnemyHit` has no bearing, so a guard reads the rider's place | where the hit came from |
| E | `payUnopened` calls `cards.gainXp(state, ctx, 0, 'clear')` to drop a hand pending at a Clear that settles no gem | a call of the cards at a Clear |
| the scene | a weapon's swing is not visible to it; a hazard's start tick; an enemy's facing; sizes | events or fields for each |

## The picks of the loop (from A's loop report, so that they stand in the repo)

Each is marked `PICK` in a comment of `src/sim/loop/` with its plan file and line.

1. A `steer` or a `view` given while the gate is closed is stored at once (`work/PHASE-1-MAP.md` section 2).
2. Save and leave is a `pause` checkpoint and ends nothing (`GAME-PLAN-exact-rules.md` l.103).
3. Resume is taken only from Pause's own rows; `ask` of a prompt from any stage.
4. With `pause_on_focus_loss` off, `background` neither pauses nor makes a checkpoint (exact-rules H2 l.121, I6 l.195).
5. `rider.rewardsClosed` is not called after the revive prompt (exact-rules G2 l.95).
6. The wave clock stands from the tick a warning is due, also while it waits behind a reward (exact-rules F2 l.81).
7. `run_checkpoint_s` counts world ticks since any checkpoint; the `livePlay` one is dropped when another falls in the same call (exact-rules H2 l.121).
8. `saved()` and `resumeSim` are the Phase 1 reading of ruling O16 (the map, l.649).
9. Play at a picture rate is frames of 1/rate through the accumulator (the map, l.260).
10. `VIEW_UNITS_PER_L` was named in the loop; revision 1 moved it into the contract.

Numbers typed in the loop and the bed that are units or the bed's own and no number of the game: `S_PER_MIN` (seconds in a minute), `VIEW_UNITS_PER_L` and `STEER_GRID` (the file format's grids), the bed's two seeds, the length of a compass leg of the scripted rider, the tests' time limits.
