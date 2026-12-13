# The contract of the rules (`src/sim/contract/`)

One page for the agents who build `src/sim/rider/`, `field/`, `weapons/`, `enemies/`, `director/`, `boss/`, `cards/`, `chests/`, and for those who read the state (the scene, the screens, the riders, capture). Built from `work/PHASE-1-MAP.md`, sections 2 and 3, with the manager's rulings of Dec 2, 2026.

## What is frozen

Everything in this folder, once the lead has merged it. A change goes through the lead: one mail line saying what you need and why. Until it is answered, go on with a stand-in on your side: the `own` bag of your part of the state (below) holds whatever the contract does not name. Never edit this folder and never import another module's folder.

A module imports only `src/sim/contract/index` (types with `import type`), `src/data/index` and `src/core/rng`.

**Contract 2 (Dec 2, 2026)** stands on the branch `agent/contract-2` until the lead lands it (his yes of 10:47 PM MT to the draft, with the hit's origin, kind and pierce added): the solid props and their one helper, the y line, the Smite flag of a hit, the Fire death of a leaving, and what a hit tells a frontal guard. Its section is the last of this page. It is additive and moves no run: the list of solids is empty until the field fills it.

**Contract 3 (Dec 3, 2026)** stands on the branch `agent/contract-3` until the lead lands it: the asks of every owner, kept by the mapper in `work/CONTRACT-3-ASKS.md` (rev 18 with rev 19's lines), cut once. Its section is the last of this page. It is additive and moves no run: every new field is optional or stands at rest in `makeState`, every new call is an optional member, and a field at rest is not hashed (the hash, rule 9).

**Revision 1 (Dec 2, 2026) is in.** It is the one revision the lead gathered from every builder's asks and from the integration bed. What it added, and what each owner fills, is the last section of this page. It is additive: a module merged before it builds and runs as it did.

## The files

| File | Holds |
|---|---|
| `types.ts` | `State` and its parts (`Derived`: the stats of the stat order, by name), `RunStart` (with `view` and the O10 switch `modelWay`), `Overlay`, `Enemy`, `SharedStatus`, `Departure`, `Hazard`, `Shape`, the things on the ground, `ChestSource`, `CapRow`, `LevelId`, `Checkpoint`, `Json` |
| `events.ts` | `SimEvent`, one tagged union (`type`), each with its `tick`; `SimEventBody` is what you hand to `ctx.emit` |
| `inputs.ts` | `InputEvent`, one tagged union (`type`), each with its `tick`; `STEER_GRID`, `VIEW_UNITS_PER_L` |
| `replay.ts` | `ReplayFile`, `REPLAY_FORMAT`, the two named refusals |
| `streams.ts` | `PLAN_DRAWS` (the plan's four), `RULE_STREAMS` (the rules' seven of the map's 3.5 and `MODEL_WAY_STREAM`), `DRAW_STREAM`, `STREAM_NAMES` |
| `ticks.ts` | `ticksOf(seconds)` (LR86), `ticksOfMs`, `stepHz`, `stepSeconds`, `maxStepsPerFrame` (ruling O9) |
| `steps.ts` | `STEPS`: the order of a tick, with the registry functions each step runs |
| `modules.ts` | `Ctx`, one interface a module, `Modules` (the registry), the shapes that pass between modules |
| `data.ts` | `SimData` (the type of `ctx.data`) and `buildData()`; `levelId`, `parseLevelId`; `waveDamageMult(state, ctx)`: the one reading of `wave_dmg_land_mult` and `lord_wave_dmg_land_mult` for the run's level (BALANCE.md l.254 to l.261), called by the rider's `classDamage` and the boss's `rawOf` |
| `hash.ts` | `hashState(state)` and its rule |
| `state.ts` | `makeState(start, seed, capRow)`, `newSaveStart`, `capRowOf`, `takeId`, `addEnemy`, `addHazard`, `enemyById`, `sharedStatus`, `noteDeparture`, `gateClosed` |
| `ctx.ts` | `SimCtx`, the one implementation of `Ctx` (the loop and the fixtures use the same) |
| `stubs.ts` | A stub of every module and `stubModules()` |
| `fixture.ts` | `makeFixture(options)`, `firstRideStart()`, `viewOf(aspect, data, hudTopShare = 0)` |
| `solids.ts` | Contract 2: the one shared helper of the solid props: `solidGap`, `solidNormal`, `pushOut`, `solidTouch`, `slideStep`, `moveRound`, `placeFree`, `nearestSolid`, `firstHit`; `solidCircle`, `solidCapsule`; `solidsReach` |
| `clip.ts` | The walls' clip: `isHazardClip`, `clipCentre`, `clipStrays` (the guard), `clipWalls`, `clipCuts`, `clippedAt` (the one reading of `Hazard.clip`), `cutFrom` (the same reading from a place that is no hazard's centre) |
| `pieces.ts` | A piece of one drawn thing: `thingOf`, `piecesOf` (the one reading of `Hazard.pieceOf`), `pieceEndsOf` (a piece's two ends), `piecePathOf` (the raw middle line of a thing, each joint once), `pieceStrays` (the guard, which the bed asks of every ride). |
| `gate-pass.ts` | A body that passes a gate: `passerOf` (the one reading of `Enemy.passesGates`), `gatePassStrays` (the guard) |
| `sent.ts` | A helper its boss sends or stands still: `sentTo`, `harmlessAt`, `pausedAt` (the one readings of `Enemy.goTo`, `harmlessUntil`, `pausedUntil`), `sentStrays` (the guard) |
| `maker.ts` | The maker of a mark: `NO_MAKER`, `makerOf` (the one reading of `Hazard.ownerId`), `makerStrays` (the guard) |
| `director-words.ts` | The words two modules share in a bag: `DIRECTOR_WORDS`, `lessonOf`, `ringGapAt`, `crossingAt`, `promisedBodies`; `CARRY_WORDS`, `carryOf`, `carryBack`; `directorWordsStray` (the guard) |
| `ground.ts` | Contract 2: which way y grows: `planPoint`, `CLOCKWISE`, `leftOf`, `rightOf` |
| `hits.ts` | Contract 2: the one reading of a frontal guard: `hitOrigin`, `inGuardArc`, `hitGuarded`. O199: `hitPlace` (where a mark's or a shot's hit on the knight comes from), `riderHitPosStrays` (the guard of `riderHit.pos`) |

## What a module is

One object of its interface, exported from `src/sim/<folder>/index.ts` (for example `export const rider: RiderModule = { ... }`). The lead puts it in the registry by swapping one line of `src/sim/index.ts`.

Every function takes `(state, ctx, ...)`. A step function changes the state in place and returns nothing. `ctx` gives:

- `ctx.data`: the data (`number`, `numbers`, `flag`, `word`, `columns`, `on`, `level(id)`, `capRow(name)`, `tables`). You may also call the typed access of `src/data/index.ts` yourself.
- `ctx.modules`: every module. The only way from one module to another.
- `ctx.stream(name)`: a kept stream of the rules, one of `RULE_STREAMS`. A draw in one never moves another. `draw.fx` is refused: the rules never read it.
- `ctx.draw(kind, object, op, make)`: one of the plan's four draws (exact-rules H3). It is made on a stream of its own from the run seed, the stable object id and the operation index; its outcome and index are stored in `state.draws`; asked again with the same three it gives the stored outcome and draws nothing. Use it for every card and chest decision: `levelUp` by hand number, `chestDrop` by chest id, `rankAssign` by chest id (the position in the operation index), `redraw` by chest id (the redraw index in the operation index). The outcome must be plain data.
- `ctx.emit(event)`: send an event; the context stamps the world tick.
- `ctx.ticks(seconds)`: LR86. A timer is stored as the tick it ends: `until = state.clock.tick + ctx.ticks(s)`; it is running while `state.clock.tick < until`. Each timer counts from the tick it starts; there is no carry between timers.
- `ctx.checkpoint(why)`: ask for a checkpoint where exact-rules H2 lists one (after a pick, a Collect, a tool, a recipe choice, at a boss warning, a boss death, the revive prompt and its choice). The loop makes it when the call of `step()` is whole. The loop itself makes those at Ride start, before a shown hand or chest, at Pause, at background and every `run_checkpoint_s` of live play.

## The order of a tick, and who is called

`STEPS` is the table of the map's section 2. Step 0 is the gate: while a hand, a chest, the revive prompt, Pause or a freeze is open, no world step runs; the tick's inputs go to the owner of the overlay.

| # | Step | The loop calls |
|---|---|---|
| 0 | gate | `cards.overlayInput` (a hand), `chests.overlayInput` (a chest), `rider.overlayInput` (the revive prompt); Pause, its prompts and the freeze are the loop's |
| 1 | inputs | `rider.steer` for each `steer`; `view` is written to `state.view.base` by the loop, and `view.w`, `view.h` as the base's times the zoom that stands |
| 2 | clocks | the loop: `clock.tick`, `clock.wave` (held while `clock.held` is not `none`, or a warning waits in `due.bossWarning`), `clock.minute` |
| 3 | schedule | the loop writes `state.due`; `field.quarter` for each quarter mark reached |
| 4 | director | `director.spawn` (reads `due.elites`, `due.minuteChanged`) |
| 5 | riderMoves | `rider.move`. While `state.boss.ring` is locked the rider is held inside it here, by `rider.move` (ruled Dec 2, 2026; the boss's stand-in in `boss.move` goes when the rider holds him) |
| 6 | enemiesMove | `enemies.move`, then `boss.move` |
| 7 | weapons | `weapons.fire` |
| 8 | clear | if `clock.held` is `cleared`: `field.beginClear`; steps 10 to 14 do not run |
| 9 | pickups | `field.collect` |
| 10 | enemyDamage | `rider.takeHits` |
| 11 | healing | `rider.regen` |
| 12 | death | `rider.death` |
| 13 | rewards | unless `boss.falling` says true (it is asked only where a chest or a hand waits): a touched chest first: `chests.open`; else the oldest queued hand: `cards.openHand`; then the checkpoint |
| 14 | bossWarning | `boss.warning`, when `due.bossWarning` is set and no overlay opened in step 13 |
| 15 | cleanUp | `enemies.cleanUp`, `field.cleanUp`, the periodic checkpoint |

While the run is `settling` (after Clear) a tick runs the clocks, then `rider.settleCamera` if the rider has one, then `field.settle`, and nothing else, until the field sets `victory`. `settleCamera(state, ctx)` is the camera's step alone (the lead's ruling of Dec 2, 2026, 9:11 PM MT: the camera's way back from a ring starts however the fight ends, so its ease runs in the settling too): it writes `view.x`, `view.y`, `view.zoom`, the rider's own camera state and `rider.prev` (laid on `rider.pos`: he is not stepped in the settling; the lead's order of Dec 4, 2026, 12:23 AM MT), moves no body, reads no input, draws no random number. It is optional; the stub has none. After the run's end (`run.end` set) no tick runs and nothing moves.

When an overlay closes at the gate, the loop opens what waits, with no live tick between (exact-rules F1, D8): a touched chest, then a queued hand; when nothing waits it calls `rider.rewardsClosed` (the place of `overlay_safety_s`). Pause gives no fresh safety.

## Who calls whom through the registry

| Caller | Calls | For |
|---|---|---|
| weapons | `enemies.damage(hit)` | every hit of a weapon, on any body. A gone or untargetable body is turned away here, for the boss's bodies too (the one place). The enemies pass a body with `owner: 'boss'` on to `boss.damage`. Whichever lands the hit emits `enemyHit`, once; the weapons never do |
| weapons | `field.hitProp?.(propId, by)` | revision 1: a weapon's hit reached a breakable prop |
| enemies, boss | `enemies.kill(id, weapon)` | a death: the kill count, `field.drop(enemy, true)`, `chests.drop(pos, 'elite')` for an elite, `enemyKilled` with `credit: true`, `noteDeparture`. The middle boss's chest is dropped by the boss: `chests.drop(pos, 'boss')` |
| boss, director | `enemies.remove(id, how)` | the field clearing (`clearedOnScreen` calls `field.drop(enemy, false)`; `silent` nothing), the withdrawal, the fade; `noteDeparture` with credit false |
| rider (Rise again), weapons | `enemies.push?.(from, radius, distance)` | revision 1: a push of every body in a circle, left in `enemy.status.push` for the owner's next move |
| weapons | `enemies.pushShare?.(enemy)` | after revision 1: the share of a push the body takes for its class and its pose; read only |
| rider (`hurt`) | `weapons.block?.(hit)` | revision 1: the Iron Bulwark, after the safety windows and the model's way, before armour |
| rider (Rise again) | `boss.rest?.(seconds)` | revision 1: the boss's rest of `revive_boss_rest_s` (exact-rules J10) |
| field | `weapons.freeze?.(enemyId, freezeS, hardSlow, hardSlowS, source)` | revision 1: the Stillwater Phial, for each body in its reach |
| director, boss | `enemies.spawn(request)` | every body but the boss's own, which the boss adds with `addEnemy` and `owner: 'boss'` |
| rider (step 10) | its own `hurt` | hazards with `phase: 'live'` and bodies with `contact: true`. The enemies and the boss make hazards and set `contact`; the rider tests them (the swept test for a `capsule`) |
| enemies, boss | `rider.hurt(hit)` | a hit that is no hazard and no contact (a boss's shove with damage) |
| field, cards | `rider.heal(amount, source)` | food, the full-build heal |
| field, boss, cards | `cards.gainXp(amount, source)` | a gem collected, the fight's payout, Skip |
| boss | `cards.xpForNextLevel()` | `boss_payout_levels` |
| chests | `cards.legalRanks()`, `cards.grant(item)` | the rank places of a chest |
| chests | `weapons.readyRecipes()`, `weapons.applyRecipe(recipe)` | the choice of a chest |
| cards, chests | `weapons.rebuild()` | after any change of the build: `build.derived` is made again (`cards.grant` and `weapons.applyRecipe` call it themselves) |
| chests, cards, boss | `field.addGold(amount, line)`, `field.place(thing)` | chest gold, the full-build gold, the boss's pile. Every amount is RAW: the field alone multiplies (the land and Gold gain), once |
| field (at Clear) | `chests.payUnopened()` | exact-rules D9: the chests close them and give the RAW sum; the field credits it as gold earned at the clear, multiplied once |
| boss | `director.withdrawElites()`, `director.resume()` | LR4 |
| rider (step 12), loop (End the run, Restart) | `field.endRun(route)` | the settlement and the end; the field writes `run.end`, `gold.banked` and emits `runEnded`. Save and leave ends nothing: it is a `pause` checkpoint, and the run stands to be resumed (exact-rules l.103) |

On the last boss's death the boss module sets `state.clock.held = 'cleared'`; the loop sees it in step 8 of that tick. `boss.warning` clears `due.bossWarning` and sets `clock.held`.

## Whose part of the state

Each module writes its own part and reads the others. What the contract does not name goes in your `own` bag (plain data; hashed like the rest).

| Part | Written by |
|---|---|
| `meta` | nobody after `makeState` |
| `clock` (but `held`), `due` (but the clearing of `bossWarning`), `run.pause`, `run.frozen`, `run.gateTick`, `view.base`, `view.w` and `view.h` when the window changes, `rng`, `log` | the loop |
| `clock.held`, `boss`, `fightsDone` | boss |
| `run.overlay` | its owner: cards (`hand`), chests (`chest`), rider (`revive`) |
| `run.phase`, `run.settleUntil`, `run.end`, `gold`, `field` (but the chests' fields), `field.solids` (contract 2: the field alone) | field |
| `rider`, `view.x`, `view.y`, `view.zoom` and with it `view.w`, `view.h` on every tick (the camera at a ring), `stats.hitsTaken`, `stats.lostByMinute` | rider |
| `build.weapons[].own`, `build.derived`, `build.mutation`, `enemy.status`, `enemy.slowMult`, `enemy.stunUntil`, `stats.damageByWeapon`, `stats.firstEvolutionTick` | weapons |
| `build.weapons`, `build.relics` (the slots and ranks), `build.banished`, `build.closed`, `charges` (but `redraw`), `xp`, `draws.levelUp`, `stats.cards`, `stats.firstCardTick`, `stats.levelByMinute` | cards |
| `field.chests`, `charges.redraw`, `draws.chestDrop`, `draws.rankAssign`, `draws.redraw`, `stats.chests`, `stats.firstChestTick` | chests (the field sets a chest's `touched` and pushes its id to `field.touchedChests`) |
| `enemies`, `hazards` (those with `owner: 'enemies'`), `stats.kills`, `stats.killsByMinute` | enemies |
| `departed` | whoever takes a body off (enemies, boss), with `noteDeparture`; the loop drops a record older than the last tick |
| `enemy.status.push` | the weapons (one body) and `enemies.push` (a circle) write it; the body's owner applies it at the top of its move and deletes it |
| `director` | director |
| bodies and hazards with `owner: 'boss'`, `stats.bossStartTicks`, `stats.bossKillTicks` | boss |

Rules of the lists: `state.enemies` and `state.hazards` stay in id order (add with `addEnemy`, `addHazard`; ids rise and are never used twice). A body that dies or leaves is marked `gone: true` and taken out by `enemies.cleanUp` in step 15, so no list changes under a loop of another module. A spent hazard has `phase: 'spent'` and leaves the same way.

## The state is plain data

Numbers, text, yes or no, null, lists, plain objects. No class, no Map, no Set, no function. A number that is NaN or endless makes the hash throw with the path of the fault. No `Math.random`, no clock of the machine (`tests/no-clock.test.ts`).

The hash (`hashState`) covers the whole state but `log`; an object by its keys in sorted order; a list of things with a whole-number `id` in id order, any other list as it stands; a number by its 64 bits.

## Stubs and fixtures

`stubs.ts` holds a stub of every module: it does nothing but keep the state valid (a spawned body is in the list, a queue asked to open is taken off, a boss warning is over at once and the last marks Clear, so a run of stubs reaches Victory). No stub draws a random number.

**A stub beside its real module.** A test of one module rides the others as stubs, so where a stub answers otherwise than the real module a fault is green on the stub and wrong in the game. `tests/sim/integration/stub-beside-real.test.ts` sets the two side by side, call by call: each field of an answer is the same on both or named there with its reason. `enemies.spawn` so far: the stub gives the body's number, name, form, owner and place as asked, its clocks and flags, copies `SpawnRequest.parent` to `Enemy.parent` and tells `enemySpawned`, as the real one; it reads no body of the data, so it says no role, no class and no size, gives the ask's multiplier as the health, bears a name the data does not hold, moves no body to a free place and draws no stream. A test that needs a body's size or health lays the real enemies. `enemies.kill` and `enemies.remove`: on both a body already gone is left as it is; a kill leaves the body no health, counts in `stats.kills` and in the minute's kills and tells `enemyKilled` once; a removal tells no kill. The stub writes no record of the leaving (`state.departed`), which the real ones write: a module that takes a body off through the stub notes it itself where none is noted, as the boss does. The stub drops nothing, plays no card of a death, keeps no timers of a withdrawn elite, and takes a part off the field as any body where the real enemies leave a part of their own to its holder. A test that needs a death's drop lays the real enemies and the real field. `field.raise` and the field's step 15, who passes a barrier: on both a barrier laid `passUntilClear` holds `passing` always, the bodies that lie in it in the list's order and then the knight, an empty list where nobody does; a body gone is not noted; who touches the edge and no more does not lie in it; in step 15 (`cleanUp`) a body gone or once clear and the knight once clear pass it no longer. The one measure is `liesInSolid` of `solids.ts` (over it by more than a rounding), which the field's own `within` reads: one copy of the sum. The stub still moves nothing that lies under a new barrier and keeps the order laid (THE READ, F1 and F3).

A test of your module:

```ts
import { makeFixture } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';

const { state, ctx, data, modules } = makeFixture({ modules: { rider } }); // every other module is a stub
rider.move(state, ctx);
ctx.takeEvents(); // what was emitted
```

`makeFixture` options: `start` (fields laid over `firstRideStart()`: a new save's first Ride on the data's first level), `seed`, `capRow` (`'computer'` by default), `modules`, `init` (run every module's `init`; on by default), `data`. A test's expected numbers are read from the data, never typed.

## Things settled here that you should know

- A level's id is text, `LA1.1` to `LA8.10` (ruling O1): `levelId`, `parseLevelId`.
- `RunStart.modelWay` (ruling O10) is off unless `bots/` turns it on; it is in the replay file and in the hash. With it on, `rider.hurt` may waive a hit by a draw on `ctx.stream(MODEL_WAY_STREAM)` and says so in `RiderHitResult.waived`; with it off that stream is never drawn.
- `build.derived` is typed (`Derived`): the weapons module writes it in `rebuild` by the stat order of BALANCE-build.md; the rider reads `mountSpeed`, `maxHp`, `regenPerS`, `armour`; the field `pickupRadius`, `goldMult`; the cards `xpMult`. `makeState` gives the values of a build with no rank and no relic.
- Death is decided by the hit (ruling O11): `rider.regen` and `rider.heal` give nothing at zero health or under.
- `rider.safetyUntil` and `rider.contactUntil` are two timers of two settings, both rider-wide (ruling O13).
- An input's `tick` is `state.run.gateTick`, the count of calls of `step()`, not the world tick: under an overlay no world tick runs.
- PICK: `RunStart.view` and the input `view`. The rules read the logical camera rectangle (BALANCE-feel.md l.398 to l.404), so the start holds it and a change of the window is an input.
- PICK: `run.phase` has no `overlay` value; a closed gate is `gateClosed(state)` (`run.overlay`, `run.pause`, `run.frozen`).
- A body's data id (`Enemy.body`, `SpawnRequest.body`) is the catalogue's id (`enemy_la1_boar_raider`), never the shown name. `BossFight.card` and the events `bossWarning`, `bossKilled` hold the card's shown name.
- Every angle is in radians. A sector's `dir` is `Math.atan2(y, x)` of its middle direction; `halfAngle` is half its arc.
- A minus zero in the state is hashed as zero and JSON drops its sign: no rule may read the sign of a zero.

## Revision 1 (Dec 2, 2026)

One commit, `The contract, revision 1`. Additive: each new call is an optional member (`name?(...)`), called as `ctx.modules.x.name?.(state, ctx, ...)`; each new field of the state is optional but `State.departed`, which `makeState` gives. The stubs hold every new call. When each owner has filled his own, one line of the lead makes them required.

| # | What | Where |
|---|---|---|
| 1 | `WeaponsModule.block?(state, ctx, hit): boolean` | `modules.ts`; called by `rider.hurt` (wired) |
| 2 | `EnemiesModule.push?(state, ctx, from, radius, distance)`; `SharedStatus` (`push`, `rootUntil`), `PushAsk`, `sharedStatus(enemy)` | `modules.ts`, `types.ts`, `state.ts` |
| 3 | `BossModule.rest?(state, ctx, seconds)` | `modules.ts`; called by the rider's Rise again (wired) with `revive_boss_rest_s` |
| 4 | `WeaponsModule.freeze?(state, ctx, enemyId, freezeS, hardSlow, hardSlowS, source)`: the Phial's freeze, on the weapons because the status bag is theirs | `modules.ts` |
| 5 | `FieldModule.hitProp?(state, ctx, propId, by): boolean` | `modules.ts` |
| 6 | `ChestSource` takes `war`; `GroundChest.source`, `chests.drop` and the event `chestDropped` use it | `types.ts`, `modules.ts`, `events.ts` |
| 7 | `ChestOverlay.stage` takes `reveal`; `HandOverlay.landedAt?` (where a landed Hold went) | `types.ts` |
| 8 | `Hazard.raw?`: the damage before armour; the rider reads it first (wired), then the older `own.raw`, then the class's damage | `types.ts` |
| 9 | `Shape`: `dir` and `halfAngle` in radians, `dir = atan2(y, x)` | `types.ts` (words) |
| 10 | The kill's credit has three kinds (`KillKind`, read with `killKind(event or departure)`): `enemyKilled.credit` with `enemyKilled.helper?` and `Departure.helper`. The paragraph under this table | `events.ts`, `types.ts`, `state.ts` |
| 11 | From the bed: a body's id is the catalogue's; `enemyHit` is sent by `enemies.damage` and `boss.damage`, one a landed hit, never by the weapons; minus zero | `types.ts`, `events.ts`, `modules.ts` (words) |
| 12 | `State.departed`, `Departure`, `noteDeparture(state, enemy, credit, weapon)`: a death read across a tick; the loop drops an older record in step 2 | `types.ts`, `state.ts`, `src/sim/loop/sim.ts` |
| 13 | A boss's kill effects (`boss_kill_proc_every_share`): ONE count. The weapons count the shares from the health they take off the boss, as the Censer and the Curse do; the boss keeps no count of its own | this page (words) |
| 14 | What `boss.rest` does: spend the boss's hazards, close an opening, rest, start the loop again from its first attack with plain tells, empty the Wrong Foot log | `modules.ts` (words) |
| 15 | `enemies.kill` drops an elite's chest only (the boss drops its own); the two counts of `fieldCleared` | `modules.ts`, `events.ts` (words) |
| 16 | `chests.payUnopened` gives the RAW sum; the field credits it at the clear with the land and Gold gain multipliers once. `field.addGold` takes raw gold | `modules.ts` (words) |
| 17 | A hit on a gone or untargetable body is turned away in `enemies.damage`, for the boss's bodies too: one place | `modules.ts` (words) |
| after | `EnemiesModule.pushShare?(state, ctx, enemy): number` (Dec 2, 8:01 PM MT, after the revision's commit): the share of a push a body takes for its class and its pose on this tick (`BALANCE-build.md` l.102 to l.112). D fills it; C's frame asks it for a weapon's own push in place of `elite_push_root_share`. The stub holds none | `modules.ts` |
| - | `CheckpointWhy` takes `discovery` and `runnerExit` (exact-rules H2); `VIEW_UNITS_PER_L` moved to `inputs.ts`; Save and leave ends nothing | `types.ts`, `inputs.ts`, this page |

**The kill's credit (the manager's ruling of Dec 2, 2026, 7:08 PM MT; `GAME-PLAN-exact-rules.md` l.99, G4; `BALANCE-build.md` l.200 and l.213).** The kill's credit has three kinds, not two.

- A true kill counts everywhere. `credit: true`, not a helper: `killKind` gives `kill`.
- A boss's or a lord's helper that the rider kills counts for on-kill effects and for the run's raw kills (`stats.kills`), and not for lifetime kills, the Bestiary or progress achievements; by LR1 it pays no XP, gold or chest. `credit: true`, `helper: true`: `helperKill`.
- A removal counts for nothing. `credit: false`: `removal` (the field clearing at a warning, the far removal, a withdrawal, helpers faded with their boss, the level's end).
- A boss's kill-equivalent event (`boss_kill_proc_every_share`) sets off kill effects under the same caps and is a kill in no tally: it sends no `enemyKilled` and leaves no `Departure`.

`helper` stands beside `credit` on the event `enemyKilled` and on a `Departure`. `noteDeparture` fills it from the body: its form is `helper`, whichever module owns it (a boss's helper is spawned through `enemies.spawn` with `form: 'helper'`, so the owner is not the mark). PICK: on the event it is optional in revision 1, and `killKind` reads the form when it is absent, so the kind is right before the sender fills it. Whoever tallies (the field's receipt, the save's lifetime kills, the Bestiary, the achievements) asks `killKind` and nothing else.

What each owner fills (nothing breaks until he does: the call is skipped):

| Owner | His |
|---|---|
| B, rider | The Rise again's push through `enemies.push?.(...)` in place of his own loop, once D has filled it. (`weapons.block`, `boss.rest` and `Hazard.raw` are wired.) |
| B, rider | the rider held inside a locked ring by `rider.move` (step 5) |
| B, field | `hitProp`; the Phial through `weapons.freeze?.(...)` for each body in its reach; at the clear credit what `chests.payUnopened` gives through the multipliers, once (16) |
| C, weapons | `block` (his `blockHit` of `weapons/index.ts`); `freeze` (his own `freeze()`, the hard body's slow); `field.hitProp?.(...)` where a hit's shape reaches a prop; the Blight Curse reads `state.departed` (records of the tick before, `credit` true) in place of inferring a death; he keeps the one count of (13) |
| D, enemies | `push`; `noteDeparture` in `kill` (credit true), in `remove` and the far removal (credit false); `helper: e.form === 'helper'` on his `enemyKilled`; `Hazard.raw` on every hazard he makes; `enemyKilled.credit` as (10) says |
| J, boss | `rest` as (14) says; `noteDeparture` for a body of his own that dies (credit true) and for helpers removed with their boss (credit false); `Hazard.raw` on his hazards; his `own.killProcs` goes away (13); the `runnerExit` checkpoint is the Runner's owner's |
| E, cards and chests | `HandOverlay.landedAt` at the opening of a hand; the `reveal` stage of a chest and its Skip; the odds of a `war` chest (`warChestOdds()`); `payUnopened` credits nothing itself (16) |

## The camera at a ring (Dec 2, 2026, after revision 1; `work/CAMERA.md`)

The lead's line on the manager's point 3 of 8:05 PM MT. Additive: at zoom 1 with no top HUD strip no run moves and no hash moves (the bed's five runs give the hashes they gave before it).

| What | Where |
|---|---|
| The input `view` is `{ type: 'view'; w; h; hudTop? }` in thousandths of L at 1.00x; `ViewSize` (so `RunStart.view`) is `{ w; h; hudTop? }` in L at 1.00x. `hudTop` is the height of the top HUD strip as it stands in a ring fight; absent is 0 | `inputs.ts`, `types.ts` |
| `State.view` is `{ x, y, w, h, zoom, base: { w, h, hudTop } }`. `base` is the window at 1.00x; `x, y, w, h` are the centre and the sides of the rectangle really shown, `w = base.w x zoom`, `h = base.h x zoom`; `zoom` is `ZOOM_NONE` (1) at the start and outside a ring fight | `types.ts`, `state.ts` (`viewAtStart`, `ZOOM_NONE`) |
| The loop writes `base` from the start and from the input `view`, and with it `w` and `h` as the base's times the zoom that stands (`setViewBase`), so nothing is stale before the rider's step. The rider's step 5 writes `x, y, w, h, zoom` on every tick | `state.ts`, `src/sim/loop/sim.ts` |
| `viewOf(aspect, data, hudTopShare = 0)`: `hudTop = share x h`. PICK: a share of 0 gives no `hudTop` (absent is 0), so a view made without a share is what it was | `fixture.ts` |
| The field zoom (Dec 5, 2026, 1:28 PM MT; the section at this file's end): tick 0 is made at `fieldZoomStart(start, data)`, under `ZOOM_NONE` where the field starts closer; `RunStart.fieldZoomStart?` gives a row of the list in the setting's place; `crowdInBase(state, x, y)` counts the bodies in the base about a place | `state.ts`, `types.ts` |
| The hash, rule 6: a zoom of `ZOOM_NONE`, and a base that is the view's own `w` and `h` with no strip, are hashed as if not there; anything else is hashed whole. PICK: this keeps every hash of a run in which no camera moves | `hash.ts` |

Who reads what: every reader of `state.view` (spawning, the far despawn, the start of an attack, the clearing of LR33, a weapon's aim) stays as it is and reads the rectangle shown. One reader wants the window and not the zoom: a weapon's radial cap reads `state.view.base` (C). The app sends `hudTop` at the start and in every input `view` (G); the riders start from the window's view with its `hudTop` (H).

## The player's options (Dec 2, 2026; the manager's word of 8:40 and 8:44 PM MT, the lead's order of 8:51 PM MT)

Reduce motion and Quick Chests reach the rules as logged input, at the start and at a change inside a run (`game-plan/GAME-PLAN-settings.md` l.18: "Every setting takes effect immediately without restarting a run"), so a replay holds them. Additive: a run that gives no option moves in nothing and its hash does not move.

| What | Where |
|---|---|
| `PlayerOptions` is `{ reduceMotion?: boolean; quickChests?: boolean }`. A key that is absent means the data's default | `types.ts` |
| `RunStart.options?: PlayerOptions`: the options as they stand when the run starts. Absent: none given | `types.ts` |
| The input `{ type: 'options'; reduceMotion?: boolean; quickChests?: boolean }` holds the keys that changed; a key that is absent stays as it stands. The loop takes it at the gate of the call it comes in, under any overlay and in Pause (as it takes `view`), with no world step and no checkpoint of its own; it is logged with the gate's tick | `inputs.ts`, the loop's `take` |
| `State.options: PlayerOptions` holds what the player gave and no key for what he did not: from `RunStart.options` (`optionsGiven`), then from each input (`setOptions`). Written by the loop alone | `types.ts`, `state.ts` |
| `optionOn(state, data, name)` with `name` one of `OPTION_NAMES` (`'reduceMotion'`, `'quickChests'`; the type `OptionName`): what the player gave, else the data's default (`reduce_motion`, `quick_chests`). The one reader: no module reads `state.options` bare | `state.ts` |
| The hash, rule 7: `options` with no key is hashed as if it were not there; an option given is hashed, on or off | `hash.ts` |
| THE PLAYER'S NUMBER (Dec 11, 2026; fault 46, row O3146; the lead's ct102 of 10:27 AM MT): `PlayerNumbers` is `{ cardInputDelayS?: number }`, Card input delay in SECONDS (`game-plan/GAME-PLAN-settings.md` l.58). It rides in the same bag as the switches, `PlayerGiven = PlayerOptions & PlayerNumbers`: `RunStart.options?: PlayerGiven`, `State.options: PlayerGiven`, the input `{ type: 'options'; ...; cardInputDelayS?: number }` | `types.ts`, `inputs.ts` |
| `optionNumber(state, data, name)` with `name` one of `OPTION_NUMBERS` (`'cardInputDelayS'`; the type `OptionNumberName`): the player's number where he gave one, else the data's start value (`card_input_delay_s`), in seconds. The one reader of a number of his | `state.ts` |
| What is held: a number that is finite and not below 0, as it came (a zero is the player's own zero; a zero with a minus sign is held as plain zero). A number that is not finite or is below 0 is no number given: at the start the data's value stands, at a change what stood before (`optionsGiven`) | `state.ts` |

PICKS: the shape is the lead's own offer; the input is taken at the gate and not in step 1 (Settings opens from Pause, where no world tick runs); `reduce_motion = auto` (the device's own setting, `BALANCE-feel.md` l.467) is not on in the rules, which read no machine: the app reads the device and gives what it found in `RunStart.options` or by the input.

PICKS OF THE NUMBER (Dec 11, 2026): a number the plan's row does not name is taken as given where it is finite and not below 0, with no bound above, because the rules hold no list of the row's values (they live with the screen); `PlayerOptions` and `OPTION_NAMES` stay the two switches, and the number has a type of its own, because the app writes `Required<PlayerOptions>` for the switches it always sends; no new replay format: a file made before holds no such key and reads the data's start value, as it did. Who reads the number (theirs): the cards' guard of a hand (`src/sim/cards/index.ts`) and the chests' guard of a decision (`src/sim/chests/index.ts`) by `ctx.ticks(optionNumber(state, ctx.data, 'cardInputDelayS'))`; the Revive prompt's guard (`src/sim/rider/index.ts`) keeps the data's number, the lead's working pick; the app sends it at the start and at a change.

Who reads it (theirs, not written here): the rider's camera (`optionOn(state, ctx.data, 'reduceMotion')`: the lead is 0 under it, `BALANCE-feel.md` l.173 and l.178); the chests (`optionOn(state, ctx.data, 'quickChests')` in place of `settingFlag('quick_chests')`, `src/sim/chests/index.ts` l.245); the app sends the input and fills the start; capture and replay carry both in the file as they carry every start and input.

## Contract 2 (Dec 2, 2026; the lead's order of 9:45 PM MT, his yes and his three additions of 10:47 PM MT)

Additive, as revision 1 was: each new field is optional and each new call is an optional member. No behaviour moves and no hash moves: no module writes a solid yet, and an empty list is hashed as if it were not there. Tests: `tests/sim/contract/solids.test.ts`, `tests/sim/contract/contract2.test.ts`, `tests/sim/contract/hits.test.ts`.

| # | What | Where |
|---|---|---|
| a | `Solid { id, class, shape }`, `SolidClass` (`small`, `medium`, `long`), `SolidShape` (a circle `x, y, r`; a capsule `x, y, hx, hy, r`); `State.field.solids?: Solid[]`; `solidsOf(state)`, the one reader | `types.ts`, `state.ts` |
| b | The one shared helper, pure functions over that list | `solids.ts` |
| c | `FieldModule.solidsWindow?(state, ctx)`, `solidsNear?(state, ctx, pos, reach)`, `freePlace?(state, ctx, pos, radius)`; `solidsReach(data)`; the hash, rule 8 | `modules.ts`, `solids.ts`, `hash.ts`, `src/sim/loop/sim.ts` |
| d | Which way y grows: `planPoint(x, y)`, `CLOCKWISE`, `leftOf(facing)`, `rightOf(facing)` | `ground.ts` |
| e | `EnemyHit.smite?: boolean` and with it the event `enemyHit.smite?` | `modules.ts`, `events.ts` |
| f | `SharedStatus.burning?`, `Departure.burning?` (filled by `noteDeparture`), the event `enemyKilled.burning?` | `types.ts`, `state.ts`, `events.ts` |
| g | Nothing: the zoom's goal is not on the contract (below) | - |
| h | The guard: `EnemyHit.from?`, `kind?` (`HitKind`: `direct`, `area`, `status`), `pierces?`; the event `enemyHit.guarded?`; `hitOrigin`, `inGuardArc`, `hitGuarded`; `pushShare?`'s fourth argument `from?` | `modules.ts`, `events.ts`, `hits.ts` |

### The solids (`game-plan/BALANCE-feel.md` l.316 to l.332)

**What a solid is.** One solid prop of the level: a whole-number `id`, its class and its shape in L on the state's ground. A Small and a Medium solid are circles (`prop_small_radius_L`, `prop_medium_radius_L`); a Long solid is a capsule. A ground decal is no solid and is never in the list. A solid has no health and never leaves; the breakable props of `state.field.props` are another thing and stop no body.

**Who is stopped (l.326).** Ground bodies only: the knight, ground enemies and bosses. Never a shot, a danger mark, a weapon of the player or a flier. Solids stay where they are when a ring forms. The record holds no flag for this: every interior prop has the same three (`blocks_ground_bodies`, not fliers, not shots and marks), so the rule is this paragraph. A body's owner knows its fliers and asks nothing for them; a push is applied by the body's owner (`SharedStatus.push`), so the owner clips it.

**The capsule.** `{ kind: 'capsule', x, y, hx, hy, r }`: a spine from the centre less `(hx, hy)` to the centre plus `(hx, hy)`, thickened by `r` all round, so no reader works an angle (B's frame). Its whole length is twice the length of `(hx, hy)` plus `2 x r`, its depth `2 x r`. PICK (`BALANCE-feel.md` l.318, "`2.60 L` long x `1.00 L` deep", does not say whether the round ends lie inside the length): `solidCapsule(x, y, length, depth, angle)` takes the length as the whole length, the round ends included. To undo: that one function.

**The list is a window.** The Open Field has no edge, so the solids of a level are a pure function of the level's seed and the place, and `state.field.solids` holds only those near the view: at the least every solid any part of which lies in the rectangle shown (`state.view` `x, y, w, h`) grown on each side by `solidsReach(data)`, in id order; the field may list more (B lists the cells within one cell's side of the rectangle). PICK: the reach is `despawn_far_margin_L` (`BALANCE-feel.md` l.400): an ordinary body that far past the edge leaves, and a spawn of `spawn_ring_margin_L` past the edge is inside it. What stands outside the window is not in the list: a reader that must know asks `field.solidsNear?.(state, ctx, pos, reach)`, which gives every solid within `reach` of a place, outside the window too (an elite on its way back from far out, a rider's look ahead). Whoever puts a thing on the ground asks `field.freePlace?.(state, ctx, pos, radius)`: the nearest place clear of every solid by the field's pad. The caller hands the body's own radius and nothing more, whatever the body: a giant's and a boss's body is wider than an elite's and a lord's wider still (`enemy_giant_body_radius_L`, `enemy_boss_body_radius_L`, `enemy_lord_body_radius_L`; `BALANCE-feel.md` l.495 to l.501). The pad is added to that radius inside `freePlace`, by the field, so that no body is born in a solid or against one (`ENEMIES-behaviours.md` l.29). No list grows without end, and a replay holds: the same place gives the same solids on every tick, the field draws from no kept stream for them and reads no clock.

**The id.** The solid's own for the whole level: the same solid has the same id every time it comes into the window, and no two solids of a level share one. It is the field's, a function of the place (of the cell, if the field places by cells), never `takeId`.

**Who writes it, and in which step.** The field alone, by its `solidsWindow(state, ctx)`, which makes the list again for the view as it stands. The field calls it itself in `init` (the list at tick 0), in `cleanUp` (step 15: after the camera's step 5 of that tick, so the list that the scene draws and that the next tick's steps 4 to 7 read is in step with the view) and in `settle` (the camera eases on in the settling). The loop calls `field.solidsWindow?.()` in one place: when it takes an input `view`, at the gate, under an overlay and in Pause too, where no step of the field runs. PICK (the order did not name the step): step 15 and not step 3, because the view moves in step 5.

**The one helper (`solids.ts`).** Pure functions; core/math only; they write nothing. Hand them `solidsOf(state)`.

| Function | Gives | For |
|---|---|---|
| `solidGap(shape, x, y, r = 0)` | the distance from a circle to a solid: edge to edge, 0 touching, under 0 by the depth of an overlap | everyone |
| `solidNormal(shape, x, y)` | the unit vector out of the solid at a place | the enemies' way round, separation |
| `pushOut(shape, x, y, r, clear = 0)` | the nearest place where the circle is clear of the solid by `clear`; the place itself when it is | separation, a spawn nudged off a solid, a body found inside one |
| `liesInSolid(shape, x, y, r)` | true where the circle lies IN the solid: over it by more than the rounding of the sums that put a body on an edge; a body on the edge to the last digit does not | who passes a barrier (`Barrier.passing`): the stub field at the raise and in its step 15; the field's own `within` reads it and keeps no copy of the sum (`tests/sim/field/barrier-one-measure.test.ts`) |
| `solidTouch(shape, x, y, r)` | for a circle that touches the solid or lies in it: the place it is put back to and the way out there; null when clear | the knight, who takes the part of his velocity along the edge from it (l.330), in the hit grace too; the Breaker's stun |
| `slideStep(shape, x, y, r, dx, dy)` | the tangent slide past one solid (l.330): the step really taken; the part into the solid is taken off, the whole part along its edge is kept; a clear end gives the step back bit for bit | the knight, ground enemies |
| `moveRound(solids, x, y, r, dx, dy)` | the place after a whole step slid past every solid, in the list's order | the knight's `move`, the enemies' `move`, the boss's `move` |
| `placeFree(solids, x, y, r, clear = 0)` | is this place free for a circle of radius `r` | spawns, a chest's or a pickup's place, the boss's entry, the riders |
| `nearestSolid(solids, x, y, r = 0)` | the nearest solid and its gap, or null | the way round, the riders |
| `firstHit(solids, x0, y0, x1, y1, r = 0)` | the first solid a circle of radius `r` meets on a straight path: the solid, the share of the path `t`, the place, the way out there; null when clear | the feelers of l.331 (`r` 0), a push or a charge longer than a step, the boss's way out (l.326), a Breaker's charge that ends on a pillar |

`slideStep` and `moveRound` test the step's end, so they are for a step no longer than a solid is thick; a longer move asks `firstHit` first. `moveRound` makes one pass: by `prop_min_gap_L` no body of the game reaches two solids at once. A centre that lies on a spine itself is pushed out square to the spine, always to the same side: a tie-break, the same on every machine.

**The placement's shape (the field's; agreed with B on his frame of Dec 2, 2026, 10:06 PM MT; not built here).** A pure function of `state.meta.seed` and the place, no stream drawn (`hashUnit` of `src/core/rng.ts` over the seed, a name and the cell's two whole numbers). The field is cut in square cells of `100 / prop_density_per_100L2` L^2 with the start at a cell's middle; each cell but the start's holds one solid, its centre inside the cell's middle part, which is the cell less (`prop_min_gap_L / 2` + the Long solid's half length) on each side: so the gap of l.324 holds between any two by construction, and the clear start of l.325 by the empty cell. The id is made of the cell's two numbers. What the plan does not give (the shares of the three classes, a Long solid's angles, the pad of `freePlace`) is B's pick, to the lead with the lines read.

### Which way y grows (`ground.ts`)

- **The state.** x grows to the right of the screen and y grows DOWN the screen. The scene draws the state as it stands, with no flip (`src/scenes/level/view.ts` l.97), and the camera's lines already read it so (`src/sim/rider/index.ts` l.166). An angle is `atan2(y, x)`: 0 along +x, a quarter turn along +y, which is down the screen.
- **The plan.** y grows north, up the screen (`BALANCE-feel.md` l.307: `G1` North at `(0, +18)`).
- **How the two map.** By the sign of y alone: `planPoint(x, y)` gives `{ x, y: -y }` and is its own inverse. Every point the plan gives in L (a gate, a pillar of the courtyard, a place of a boss card) goes through it; `G1` North stands at `(0, -18)` in the state, at the top of the screen.
- **`clockwise`, `left`, `right`.** As the player sees them on the screen. A turn the player sees as clockwise is one in which the state's angle grows: `CLOCKWISE` is `+1`. The left of a facing, as the player sees the body from above (the knight's own left hand, `BALANCE-weapons.md` l.120), is `leftOf(facing)`, a quarter turn against the clock; `rightOf(facing)` a quarter turn with it. Facing north, the left is the west and the left of the screen.

STATED, read and not run, for the owners (nothing is mended here): the boss's Quake reads it so already (`src/sim/boss/index.ts` l.517). The weapons' frame holds `LEFT = 1` with the words "If the scene draws y down the screen, flip this one sign" (`src/sim/weapons/frame.ts` l.22 to l.27): by this page the sign is `-CLOCKWISE`, so the Flail and the Greatsword's first cut turn the other way than the plan says until C flips it. That flip moves ridden runs: it lands after the gate.

### The Smite flag and the Fire death

- `EnemyHit.smite?: boolean`: true when Smite acted on this hit: the weapon's row marks it and the body is one Smite acts on (`BALANCE-build.md` l.45 and l.89), so the bonus is in `amount`. The weapons set it; whoever lands the hit (`enemies.damage`, `boss.damage`) copies it to the event `enemyHit.smite?`; the scene gives such a hit a number of its own (`GAME-PLAN-settings.md` l.38). PICK: a hit that the row marks on a body Smite does not act on is no Smite hit (l.89: "Normal hits on ordinary foes").
- `Departure.burning?: boolean` and the event `enemyKilled.burning?`: "An enemy that dies burning uses the Fire death, no matter which eligible source dealt the last hit" (`BALANCE-build.md` l.92). The weapons keep `SharedStatus.burning` true while a Burn stands on a body and delete the key when none does; `noteDeparture` reads it and writes `burning: true` on the record, and no key when the body did not burn (so a record of today is what it was); the sender of `enemyKilled` copies it from the record that `noteDeparture` gives back.

### What a hit tells a guard (`hits.ts`; the manager's ruling of Dec 2, 2026, 10:43 PM MT, Part 1 point 1)

The plan (`ENEMIES-behaviours.md` l.163, the Heavy Shieldbearer's card; `ENEMIES-elites.md` l.35, the Captain's): the `GuardArc` is "centred on its facing, measured to the attack origin or incoming projectile"; a guard "reduces eligible direct frontal damage to half"; "Hits resolving from behind, area hits, and weapons flagged as piercing bypass guard"; "Show a shield spark rather than a body hit-flinch on a blocked front hit". Before contract 2 a hit held no place, and the enemies halved every hit while the knight stood in the arc. Now a hit carries three things, each optional:

| On `EnemyHit` | What | Who fills it |
|---|---|---|
| `from?: Vec` | the place the hit comes from, on the state's ground: for a body of a weapon that flies or turns on its own (an arrow, a hatchet, a falcon, the Flail's ball) that body's place at the hit; for a cut or a thrust made from the knight, the knight's place; absent for a strike with no place on the ground (a bolt from the sky, a curse) | the sender of the hit |
| `kind?: HitKind` | `direct`; `area` (the weapon kinds burst and field of `BALANCE-weapons.md` l.48 to l.58, the burst or field part of a weapon of two kinds, a keg's blast); `status` (a tick of a status) | the sender |
| `pierces?: boolean` | true when the weapon's pierce count at the hit is 1 or more, or all, whatever gave it (a relic's pierce counts: the lead's pick) | the sender |

- **A hit that fills nothing is read as it was.** No `kind` and no `from`: a direct hit from where the knight stands. So no run moves until a sender fills its hits. A sender that fills `from` or `pierces` fills `kind` too.
- **The one reading.** `hitGuarded(state, hit, body, fx, fy, half)` is true when a guard that is up takes the hit: the kind is `direct` (or absent), `pierces` is not true, and `hitOrigin(state, hit)` lies in the arc of half-angle `half` (radians) round the unit facing `(fx, fy)` at the body's centre (`inGuardArc`). Whether the guard is up in the body's pose, the arc's angle and the share are the body's owner's, from its card. Whoever lands the hit (`enemies.damage`, `boss.damage`) asks it, halves, and sends the event with `guarded: true`.
- **The edge at a quarter turn** (CONTRACT 3A4; J's Bulwark Slam, Dec 3, 2026). `inGuardArc` holds the arc's edge in the arc as far as the cosine is exact. With `half` a quarter turn it is not: the core's `cos(PI / 2)` is a hair over zero, so a place exactly abeam of the body reads behind. No card's guard is a half turn wide; a caller that means the whole front half of the ground, its line with it, tests the sign of `dx * fx + dy * fy` itself. `inGuardArc` is not turned (the lead's word of 7:21 AM MT: it would move the enemies' guards); `tests/sim/contract/hits.test.ts` holds the reading.
- **A strike with no place** (a `kind`, no `from`) has no front to come from and passes the guard (PICK 10).
- **The event.** `enemyHit.guarded?: true` for a hit the guard halved; `amount` is what landed after the guard. The scene shows the shield spark and no flinch of the body (l.163).
- **The push of the same hit.** `from` serves it too. `enemies.pushShare?(state, ctx, enemy, from?)` takes the place the push comes from as an optional fourth argument: the hit's `from`, the knight's place for a cut. `enemies.push` already takes its `from`. No card of Phase 1 reads the side; the two later cards that split the share by side (`ENEMIES-elites.md` l.46 and l.244: the guarded push from the front, the recovery's from the flank or the rear) read it then, with `inGuardArc`.
- **Not settled here** (the manager leaves them to the build; they are the sender's picks, to the lead): the kind and the place of a mutation's hit; which weapons' hits have no place.

### The zoom's goal

Not on the contract. With Reduce motion the zoom's step at a ring is the rules' own (the rider builds it): `state.view.zoom` is then the zoom that stands, the scene draws the view as the state holds it, and no reader needs where an ease is going.

### What each owner fills (nothing breaks until he does)

| Owner | His |
|---|---|
| B, field | `solidsWindow`, `solidsNear`, `freePlace` and the placement; `state.field.solids`; his own breakables and pickups through `freePlace`; a keg's blast as `kind: 'area'` from the keg's place |
| B, rider | the knight's step through `moveRound`, or `solidTouch` and his own velocity (l.330); Reduce motion's step of the zoom |
| C, weapons | `EnemyHit.smite`; `EnemyHit.from`, `kind` and `pierces` on every hit it sends (a weapon's, a status's tick, a mutation's); the push's `from` to `pushShare`; `SharedStatus.burning`; `LEFT` by `CLOCKWISE`; a weapon's push is clipped by the body's owner, not by the weapon |
| D, enemies | ground bodies through `moveRound` and the two feelers with `firstHit` (l.331); separation and an applied push kept out of a solid; a spawn on free ground; fliers ask nothing; `smite` copied to `enemyHit`, `burning` to `enemyKilled`; the guard by `hitGuarded` in `enemies.damage` (its own pick, the hit from where the rider stands, falls away) and `guarded: true` on the event |
| D, enemies and director | a ground body's spawn place through `field.freePlace?.()` in `enemies.spawn`, the one place every spawn passes (PICK 9) |
| E, chests | a chest's drop through `field.freePlace?.()` |
| J, boss | the boss's body through `moveRound`; the way out's path with `firstHit` (l.326: an attack's only safe gap never hides behind a solid); a Breaker's charge that meets a solid; `smite`, `guarded` and `burning` on its own events; the guard of a giant built on the Heavy Shieldbearer by `hitGuarded` when its land is built |
| F, scene | draws `solidsOf(state)` by id and class; the Smite number; the Fire death; the shield spark in place of the flinch on `enemyHit.guarded` |
| H, riders | steer round solids with `nearestSolid` and `firstHit` |

### The picks of contract 2

1. The capsule's length holds its round ends (`solids.ts`, `solidCapsule`; `BALANCE-feel.md` l.318).
2. The window reaches `despawn_far_margin_L` past the view (`solids.ts`, `SOLIDS_REACH_SETTING`; l.400).
3. The field writes the window in step 15, in `init` and in `settle`; the loop calls it at an input `view` (`modules.ts`, `solidsWindow`).
4. The hash, rule 8: an absent or an empty list of solids is not hashed (`hash.ts`).
5. No flag for a flier on a body: the owner knows its own.
6. `left` and `right` of a facing are the body's own hands as the player sees it from above, not the sides of the screen (`ground.ts`; `BALANCE-weapons.md` l.120).
7. A Smite hit is one on which Smite acted (`modules.ts`, `EnemyHit.smite`; `BALANCE-build.md` l.89).
8. `burning` reaches the record through one shared status key that the weapons keep (`types.ts`, `SharedStatus.burning`), and is written only when true.
9. A spawn is put on free ground in `enemies.spawn`, not by each caller: the director and the boss both spawn through it (this page; no line of code holds it yet).
10. A strike that says its kind and has no place on the ground passes the guard (`hits.ts`, `hitGuarded`; `ENEMIES-behaviours.md` l.163 measures the arc "to the attack origin").
11. A pierce that a relic adds makes the hit a piercing one (`modules.ts`, `EnemyHit.pierces`; the lead's pick of Dec 2, 2026, 10:47 PM MT).
12. The push of a hit comes from the hit's own place: `pushShare?` takes it as an optional fourth argument (`modules.ts`).

Which ground a level has is in the data: the plan's table with the header `Map shape` (`GAME-PLAN-systems.md` l.437; `planTable('GAME-PLAN-systems')`), read by the level's number in its land (`state.meta.level.level`). The field reads it; no pick is needed for `LA1.1`.

Owed by the data (`src/data/` is not the contract's): the feelers' `1.2 L` (`BALANCE-feel.md` l.331) is in no setting and no view; the Long solid's two sizes (l.318) are in the plan's table alone (`planTable('BALANCE-feel')`, the table whose header opens with `Prop class`) until DV11 (`prop_long_length_L`, `prop_long_depth_L`).

## Contract 3 (Dec 3, 2026; the lead's order of 2:08 AM MT; `work/CONTRACT-3-ASKS.md`, rev 18 with rev 19's lines)

Cut once from the asks the mapper kept. Additive, as revision 1 and contract 2 were. Three kinds of line:

- **An optional field or call.** Absent reads as the state read before the cut. A caller reads a call guarded: `ctx.modules.rider.shoveWay?.(...)`.
- **A required field that `makeState` lays at rest** (`run.extraTryUsed`, `rider.reviveSafetyUntil`, `build.own`, `stats.rises`, `stats.firstSteerTick`, `state.shapes`). No reader meets an absent one, and by the hash's rule 9 a field at rest is not hashed, so no hash and no replay moves until an owner writes one.
- **Words.** A sentence in the comment of the type it speaks of, and no field.

Tests: `tests/sim/contract/contract3.test.ts`. The ids are the asks' own.

### The state

| Ask | What | Where |
|---|---|---|
| R1, R2 | `run.extraTryUsed: boolean`; `RiseSource` (`revive`, `extraTry`); `RiderModule.rise?(state, ctx, source)` | `types.ts`, `modules.ts` |
| R4, R5, G3 | `stats.rises`, `rider.reviveSafetyUntil`, `stats.firstSteerTick` (`NO_TICK` until it happens) | `types.ts`, `state.ts` |
| R11 | `RunStart.keptAlive?`: a test's switch, beside `modelWay` | `types.ts` |
| R12 | `RiderModule.shoveWay?(state, ctx, body, from?): ShoveWay \| null` | `modules.ts` |
| W1 | `state.shapes: WeaponShape[]`, written whole by the weapons at the end of step 7, and laid empty by the weapons' door `resumed` at a take-up from the store (row O158, clause 6); one rule reads it, Fae Glamour's pop (`weaponTouched` of src/sim/enemies/glamour.ts, O580), in step 6 and so the list of the tick before | `types.ts` |
| W2, W5 | `build.own: JsonObject`; `rider.rearHoof?: Vec` | `types.ts` |
| H1 | `BoxShape { kind: 'box', x, y, hx, hy, w }`, `AnyShape`, `shapeBox(x0, y0, x1, y1, halfWidth)`. `Hazard.shape` takes the box since CONTRACT 3B (pick 7, closed) | `types.ts`, `state.ts` |
| H2 to H10 | On a hazard, all optional: `group`, `groupUntil`, `again`, `effect`, `share`, `tellAt`, `mark` (`HazardMark`), `card`, `prev`, `gapDir`, `gapL` | `types.ts` |
| E1, E2 | `SpawnRequest.heading?`, `parent?`; `Enemy.parent?`; the form `child` | `modules.ts`, `types.ts` |
| E16 | `SpawnRequest.tougher?: true`, `Enemy.tougher?: true`: the word of each body, absent = plain (Dec 7, 2026; the section of that name below) | `modules.ts`, `types.ts` |
| E3 to E7, E14, E15 | On a body, all optional: `pose` (`EnemyPose`), `facing`, `rallyUntil`, `takenMult`, `holdAttackUntil`, `shown` (`SHOWN_STATUSES`, the draw order), `act` (`EnemyAct`) | `types.ts` |
| B15 | The form `part`: a boss's part that is a target | `types.ts` |
| B1, B2 | `BossFight.phase?`, `phases?` (absent is 1 and 1); `BossStage` gains `break` and `dying` | `types.ts` |
| B5 | `BossFight.escapeLeft?`, in ticks; the event `bossEscaped` | `types.ts`, `events.ts` |
| B6, B13 | `BossRing`: `gate?` (the entry side), `gates?`, `next?: { r, from, at? }` | `types.ts` |
| B7, B10, B11 | `BossFight.role?`, `enemyIds?`, `pose?` | `types.ts` |
| B12 | `BossFight.ringShown?`, `ringShownOff?`: the one spot the ring is drawn on, and what the camera adds | `types.ts` |
| B14 | `BossFight.figures?: BossFigure[]` | `types.ts` |
| B4 | `stats.lordKilled?` beside the event `lordKilled` | `types.ts`, `events.ts` |
| S1 | `Barrier` (a `Solid` of class `barrier`), `state.field.barriers?`, `FieldModule.raise?(state, ctx, ask: BarrierAsk): number`, `lower?(state, ctx, id): boolean`; `solidsOf(state)` gives the solids and then the barriers; `RIDER_PASSING` | `types.ts`, `modules.ts`, `state.ts` |
| S2, S3 | `SolidClass` gains `wall`, `pillar`, `gate`, `barrier`; `Solid.passableBy?`; `state.field.bounds?` (`Bounds`) | `types.ts` |
| S4 | `PICKUP_KINDS`, `PickupKind`. `Pickup.kind` is the type since CONTRACT 3B (pick 8, closed) | `types.ts` |
| C1 | `CardsModule.atClear?(state, ctx)`; the stub field's `beginClear` calls it; a second caller, the lords' frame when a lord's victory locks, phase `live` (O3526) | `modules.ts`, `stubs.ts` |
| P1, P2 | `Game.setDiagnostic?(name)`; `Game.startRun(start, seed, capRow, buildCommit?)` | `src/contracts/game.ts` |

### A prop a lord's ring cleared (addendum 009; the asks' S5, rev 21)

`kit/addenda/009-a-lords-ring.md`, rules 2 to 4, and the lead's mails of Dec 3, 2026, 3:06 and 3:08 AM MT.

| What | Where |
|---|---|
| `Solid.clearedAt?`: the tick a lord's ring cleared the prop; absent, it blocks | `types.ts` |
| `PROP_CLASSES`: the three classes the rule clears | `types.ts` |
| `FieldModule.clearSolids?(state, ctx, x, y, r)`: the lords' frame calls it at the lock with the ring's centre and outer edge; the field keeps id to tick in its own bag and gives back what it cleared, in id order | `modules.ts` |
| `solidsOf(state)` leaves a cleared prop out; with none cleared it gives the field's own list, as before | `state.ts` |

The field stamps `clearedAt` on the entries of `state.field.solids` each time it writes the window, and leaves the cleared out of `field.solidsNear`. A reader that wants a cleared prop for its picture reads `state.field.solids`; every other reader reads `solidsOf(state)` or `field.solidsNear`. No event. The stub field clears in the list it holds.

### The events

The names of the new events stand in `CONTRACT_3_EVENTS`, and since CONTRACT 3B in `EVENT_TYPES` too, which is every event name once (pick 14, closed). None is sent until its owner sends it.

| Ask | Event | Sent by |
|---|---|---|
| V1, V6 | `attackBeat { id, hazard, body, attack, class, beat, pos, liveAt? }`; `ATTACK_BEATS` (`tell`, `preview`, `lock`, `strike`, `recovery`, `end`). It stands in place of every module's own tell and strike events | enemies, boss |
| V2, V7 | `enemyBeat { id, body, beat }` (`ENEMY_BEATS`); `hazardEnded { attack, hit, id?, body? }` | enemies, boss |
| V3 | `bossBeat { id, body, moment }`; the moments' names are in the comment | boss |
| B3, B4, B5 | `lordPhase { fight, card, phase }`, `lordKilled { fight, card, land, mount, opensLand }`, `bossEscaped { fight, card, pos }` | boss |
| B13, V9 | `ringChanged { fight, r }`, `ringFell { fight }` | boss |
| W3, V8 | `weaponFired { slot, weapon, form, beat, pos, last? }` (`WEAPON_BEATS`, a closed list) | weapons |
| W4 | `statusLaid { id, status, weapon }` (`LAID_STATUSES`); `enemyHit.shockSpent?`, and with 3A2 `EnemyHit.shockSpent?` on the request, which `enemies.damage` and `boss.damage` copy to the event as they copy `smite` | weapons; enemies and boss copy |
| R6, R10 | `riderMoved { moving }`, `riderTurned { facing }`, `riderBumped { into, id? }`, `auraEnded` | rider |
| R7 | `propBroken { pos }`, `itemDropped { kind, pos }`, `freezeEnded` | field |
| G1 | `landRuleMet { land }` | director |
| R3 | `revived.source?` | rider |
| H13 | `enemyHit.source?: 'enemy'` on the event and `EnemyHit.source?` on the call; `weapon` takes a null since CONTRACT 3B (pick 10, closed) | enemies |
| V5, B7, E13 | `pickupCollected.size?`, `eliteArrived.veteran?`, `bossWarning.dread?` and `role?`, `ringLocked.role?`, `eliteWithdrawn.pos?` | field, director, boss |

### Words, and what was not cut

Words only, each in the comment of its type: H12 (a lord's hit and `lord_hit_grace_s`, on `RiderModule.takeHits`), H14 (a shot that travels has no shape of its own, on `Shape`), E11 (a lord is the form `boss` with the class `Lord`), E12 (a status on an untargetable body, on `SharedStatus`), B8 (a lord's body stands from the warning's first tick, on `BossFight.enemyId`).

Not cut, by the asks' own state: H11, E6, E10, B9, C2 and B6 (d) need no cut; E8, G2 and H9 as a form word were struck (H9 is `Hazard.prev`); V4 is folded in V3; G4 stays in the director's bag; E9, R8 and R9 wait for contract 4. B11's exported word for the Hollow Herald's stance comes with its card.

### The hash, rule 9

`run.extraTryUsed` when false, `rider.reviveSafetyUntil` when 0, `build.own` with no key that holds a value, `stats.rises` when 0, `stats.firstSteerTick` when `NO_TICK`, `shapes` when empty, and `field.barriers` when absent or empty are hashed as if they were not there. Each is hashed whole when it is anything else. Every optional field is hashed when it is there (rule 5).

### The stubs

`stubRider.rise` takes what the source takes, counts the rise and sends `revived`; it makes no rise. `stubField.raise` lays the barrier as asked with an id of its own, `lower` takes it off, `cleanUp` takes it off at its `until`; nothing under it is moved. `stubField.beginClear` calls `cards.atClear?.()` right after the phase is `settling`; `stubCards.atClear` drops the hands owed. There is no stub `shoveWay`.

### What each owner fills (nothing breaks until he does)

| Owner | His |
|---|---|
| B, rider | `rise` (R2) with `run.extraTryUsed`, `stats.rises`, `rider.reviveSafetyUntil`, `revived.source`; `stats.firstSteerTick`; `shoveWay`; `rider.rearHoof`; `RunStart.keptAlive`; the box's swept test; `lord_hit_grace_s`; the camera's aim by `BossFight.ringShownOff`; `riderMoved`, `riderTurned`, `riderBumped`, `auraEnded` |
| B, field | `raise`, `lower`, `state.field.barriers` and the barriers in `solidsNear` and `freePlace`; `state.field.bounds`; the solids' new classes; `cards.atClear?.()` in `beginClear`; `propBroken`, `itemDropped`, `freezeEnded`; `pickupCollected.size`; `PickupKind` in `placePickup` |
| C, weapons | `state.shapes`; `build.own`; `weaponFired`, `statusLaid`, `enemyHit.shockSpent`; `Enemy.shown`; a null `weapon` in its two tests of pick 10 (and the sound in `src/sound/signals.ts` l.100); `Barrier.stopsShots` |
| D, enemies and director | the hazards' new fields and the box; `attackBeat`, `enemyBeat`, `hazardEnded` in place of its own events; `heading`, `parent`, the form `child`; `pose`, `facing`, `rallyUntil`, `takenMult`, `holdAttackUntil`, `act`; `eliteWithdrawn.pos`, `eliteArrived.veteran`; `landRuleMet` |
| E, cards and chests | `atClear`; the chests' call `cards.gainXp(state, ctx, 0, 'clear')` goes |
| J, boss, and the lords | the fight's new fields; `ringShown` and `ringShownOff` from `fight.own` to the fight; the form `part`; `attackBeat`, `bossBeat`, `lordPhase`, `lordKilled` with `stats.lordKilled`, `bossEscaped`, `ringChanged`, `ringFell`; `role` and `dread` on `bossWarning` |
| F, scene | draws `state.shapes`, a hazard's `mark`, the box, `ringShown`, `ring.next`, `ring.gates`, the figures, `Enemy.shown`, `pose` and `act`; the rows `part` and `child` of its form table are laid empty with this cut |
| G, app | `Game.setDiagnostic`, `startRun`'s `buildCommit`; Results and the save read `stats.lordKilled`, `stats.rises` |
| H, riders, and I, capture | `keptAlive` in a ride; `buildCommit` handed to `startRun` |

### The picks of contract 3

1. The box carries two halves: (hx, hy) the half length as a vector, `w` the half width (`types.ts`, `BoxShape`; `ENEMIES-behaviours.md` l.117).
2. One habit of shapes and no field renamed: what travels is two ends, what stands is a middle and a half vector; a weapon's shape is the contract's `AnyShape` (`types.ts`, `BoxShape`, `WeaponShape`).
3. `attackBeat.class` is the hit's class, or `none` for a mark that hurts nothing (`events.ts`).
4. One name, `lordPhase { fight, card, phase }` (`events.ts`).
5. The escape clock is a count of ticks left, `BossFight.escapeLeft`, and no tick (`types.ts`).
6. A child's credited kill is a `kill` in the tallies; it pays nothing, by its form (`state.ts`, `killKind`).
7. `Hazard.shape` stays a `Shape` in this cut: a box in it breaks four readers outside the contract (`src/sim/rider/geometry.ts` l.58, `bots/policy.ts` l.247, `src/scenes/level/dev/ride.ts` l.17, `tests/sim/boss/helpers.ts` l.320). Each can take an `AnyShape` now; when the four do, one line here widens the hazard (`types.ts`, `AnyShape`). CLOSED by CONTRACT 3B: `Hazard.shape` is an `AnyShape`.
8. `Pickup.kind` stays a string in this cut: typed, it breaks `src/sim/field/index.ts` l.233 and `tests/scenes/level/model.test.ts` l.302 (`types.ts`, `PICKUP_KINDS`). CLOSED by CONTRACT 3B: `Pickup.kind` is a `PickupKind`.
9. The barriers stand in `state.field.barriers`, the field's own, and not in a list of the state's own; a barrier's id is the field's (`types.ts`, `Barrier`).
10. `weapon` stays a `DataId` in this cut, in the call `EnemyHit` and in the event `enemyHit`, with `source?: 'enemy'` beside it in both: a null in the call breaks `tests/sim/weapons/burn.test.ts` l.47 and `tests/sim/weapons/mutation.test.ts` l.98, a null in the event breaks `src/sound/signals.ts` l.100. Until the three take a null, the sender of such a hit writes the dealing body's own data id (`modules.ts`, `events.ts`). CLOSED by CONTRACT 3B: `weapon` is `DataId | null` in both; a sender that still writes the body's id stays right.
11. `revived.source` and `eliteWithdrawn.pos` are optional until their owners send them (`events.ts`).
12. `ringChanged` is sent on the tick `ring.r` stands on `ring.next.r` (`events.ts`).
13. The hash, rule 9: a field of the cut at rest is not hashed (`hash.ts`).
14. The new events' names stand in `CONTRACT_3_EVENTS` and not in `EVENT_TYPES`: the sound's count holds one made event for each name of `EVENT_TYPES` (`tests/sound/count.test.ts` l.80), and a longer list breaks it. When the sound makes one of each, the names move into `EVENT_TYPES` (`events.ts`). CLOSED by CONTRACT 3B: the names stand in `EVENT_TYPES` too; `CONTRACT_3_EVENTS` stays as the list of what contract 3 brought.
15. The bed takes a name of either list, `EVENT_TYPES` or `CONTRACT_3_EVENTS`, as a kind of the contract; the names do not move for it (`tests/sim/integration/bed.ts`, `KINDS`; the lead's order of Dec 3, 2026, 5:07 AM MT, on C's finding). `tests/sim/integration/contract3-events.test.ts` puts one event of every new name through the bed's check. An owner who sends a new event before 3B keys his sending on `CONTRACT_3_EVENTS`; a switch that reads `EVENT_TYPES` turns with 3B. CLOSED by CONTRACT 3B: the bed's `KINDS` is `EVENT_TYPES` alone.

### CONTRACT 3B: the four flips, cut (Dec 3, 2026; on main `2b954df4`, trial t31 landed)

One rev of the contract's own lines, held until every reader that is not the contract's took the wider type (CONTRACT 3A2; the lead's mails of Dec 3, 2026, 4:49 and 5:07 AM MT). The lists of what each flip waited for stood here from 3A2 to 3A5 and are in this file's history; the owners' cures are on main.

| The flip | What a reader meets | Picks closed |
|---|---|---|
| `Hazard.shape: AnyShape` (`types.ts`) | a hazard may be a box; a reader of a hazard's shape takes an `AnyShape` and says what a box does | 7 |
| `Pickup.kind: PickupKind` (`types.ts`) | a pickup's kind is one of `PICKUP_KINDS`; a writer of another word does not build | 8 |
| `weapon: DataId \| null` in the call `EnemyHit` (`modules.ts`) and in the event `enemyHit` (`events.ts`) | a hit no weapon dealt may say null; `source: 'enemy'` still says whose it is, and a sender that writes the body's own id stays right | 10 |
| The 19 names of `CONTRACT_3_EVENTS` stand in `EVENT_TYPES` too (`events.ts`) | `EVENT_TYPES` is every event name once; `CONTRACT_3_EVENTS` stays, the list of what contract 3 brought; a reader that joined the two lists reads `EVENT_TYPES` alone | 14, 15 |

With the flips ride two lines of their own section each: a hazard that will be a solid, and the first free place along a way (below).

The probe that measured each flip before the cut, for an owner who wants to see a rev of its own against a flip to come: on a clean tree change the one line of the contract and run `npx tsc --noEmit -p .`, then `git checkout -- src/sim/contract`.

### The readers of a fight's stage (no line of the contract)

The readers of a fight's stage. `BossStage` has held 'break' and 'dying' since contract 3 (`types.ts`; a lord's phase break and his death, `clock.held` 'fight' through both), and L1 keeps the lords' two stages behind one switch, off, while these read `stage === 'fight'` alone (MEASURED by L1, and read again on main `4d7e88cd`). Each reader says, for what it shows, which of 'break' and 'dying' it holds with 'fight'; the switch turns when the seven stand:

| The reader's line | What it reads the stage for | Owner |
|---|---|---|
| `src/ui/binders/boss_bar.ts` l.24 | the bar's body | G |
| `src/ui/flow.ts` l.27, l.74 | the ring's flag; the boss bar's place | G |
| `src/ui/edge-marker.ts` l.19, l.109 | the boss's warning mark; the marker of a fight | G |
| `src/scenes/level/model.ts` l.267 | the locked ring's item | F |
| `src/sim/field/index.ts` l.597 | the ring in the field's route | B |

### A lord's shield (words only; L1's pick, the lead's mail of Dec 3, 2026, 5:07 AM MT)

No field of the contract says "shielded". The reader's rule, which G's bar reads for the shield hatch and its text cue (ENEMIES-lords.md l.42): a lord is shielded when the fight's ring is locked, his body (`BossFight.enemyId`) is not `targetable`, and `BossFight.pose` is not 'dying'. STATED by L1: the rule held on every tick of all eight lords' fights by his measure. To undo: a field `BossFight.shielded?: true` in a later rev.

### The Shock a hit spent (CONTRACT 3A2; C's ask of Dec 3, 2026, 4:23 AM MT, the lead's order of 5:17 AM MT)

Contract 3 put `shockSpent?: true` on the event `enemyHit` and not on the request, so no sender could say it. 3A2 adds `EnemyHit.shockSpent?: true` (`modules.ts`): the weapons set it on a hit that spent a Shock, as they set `smite`; `enemies.damage` (D) and `boss.damage` (J, and the lords' wrapper) copy it to the event. Absent = no Shock spent; it is never false. Additive: nothing reads it until its owners write it.

### A part of the enemies (CONTRACT 3A3; D2's ask of Dec 3, 2026, 5:36 AM MT, taken by the lead)

Contract 3 worded the form `part` as a boss's alone. 3A3 widens the words and adds no field (`types.ts`, `EnemyForm`): a part may be owner 'enemies', a thing an elite planted that is a target and is neither the elite nor a child (the Chime Caller's planted Chime-Staff, `ENEMIES-elites.md` l.551, l.554). It has no contact, pays no reward and has no place in any cap; `enemies.damage` hands the damage dealt to the holder's hand (its card's state), which keeps the part's own health, and never removes the part by `hp`; the holder's hp is not touched (D2's reading of 6:19 AM MT, CONTRACT 3A4's wording), as `boss.damage` hands a boss's part's damage to the role. How it is planted is the enemies' frame's own (`host.plant`, D's), no call of the contract. Two picks, each marked in `types.ts`: an enemies' part names its holder in `Enemy.parent`; it is aimed at and hit like the elite that holds it. A reader that sorts by form reads `owner` beside it. Its size is not named in the plan yet (with the lead and the manager). The bed holds an enemies' part to: no contact; a holder in `parent` that is no part; no pickup and no chest where it fell.

### The rider's way out (CONTRACT 3A5; B's ask, B WAY OUT `2806a947`, the lead's order of Dec 3, 2026, 7:41 AM MT)

Two optional calls on `RiderModule` (`modules.ts`), for a hand of the enemies, the elites or the boss that would start an attack (ENEMIES-behaviours.md l.39, "Keep a way out"; LR458, LR471 (1)):

- `wayOut?(state, ctx, laid: readonly LaidShape[]): WayOut | null`. The hand passes the damage shapes of its card with their first and last tick; the rider lays them over the hazards that stand and the solids and answers the knight's way out, or null where he has none. It writes nothing, draws no random number and tells no event.
- `tellWayOut?(state, outcome: WayOutOutcome): void`. The hand tells how a start that asked went: exactly one end ('begun', 'cancelled' or 'begunWithNone'), and at most once beside it 'delayed'. The rider counts it in its own bag; no event, and no rule reads the count (the capture does).

Both are read guarded, `ctx.modules.rider.wayOut?.(...)`: with the stub rider, or a rider of before the cut, the hand gets `undefined` and goes on as before. Additive: nothing breaks and no run moves until a hand calls them.

One pick, marked in `modules.ts`: the contract imports nothing from a module's folder, so the four types (`LaidShape`, `WayOut`, `WayOutOutcome`, the list `WAY_OUT_OUTCOMES`) are laid in the contract, word for word B's of `src/sim/rider/way-out.ts`, and the rider reads them from here. B's `Laid` is `LaidShape` here; the fields are the same, so B's own types fit until he turns his import. The test that the rider's object carries both is B's.


### A hazard that will be a solid (CONTRACT 3B's fifth line; L1's ask of Dec 3, 2026, 9:52 AM MT, the lead's order of 9:54 AM MT)

`Hazard.effect` takes a third word, `'solid'` (`HAZARD_EFFECTS`, `HazardEffect` in `types.ts`), for the Sand Ridges (`game-plan/ENEMIES-behaviours.md` l.559 to l.568): a neutral shape in a tell that stands as a solid ridge from `liveAt` until `endAt`. A widening, so no reader breaks: as every hazard with an `effect` it never hurts, and it never slows.

- Its shape is the very footprint of the barrier its maker raises through the field at `liveAt`; `liveAt` and `endAt` are the ticks that barrier stands from and until. The key raises nothing: it is for a reader that plans a path.
- In its tell such a reader (the rider's way out) takes the shape as a solid from `liveAt` to `endAt`, and as nothing before `liveAt`. Once the hazard is live the reader takes the field's barrier and not the hazard, so the maker keeps the hazard to `endAt` for the scene and nothing is counted twice.
- A ridge that crumbles at the tell's end (l.562) is spent or removed on that tick, so no later asking sees a solid that never stood.
- The scene draws it in the neutral family, as `'none'`.

The conditions it rides on (the manager's BUILD-30, 2, Dec 3, 2026, 10:34 AM MT; `game-plan/ENEMIES-behaviours.md`): (a) in its tell it is a picture and nothing else (l.562, "No solid collision in the tell"); (b) while it stands it is a wall and only a wall, during the rider's hit-safety too, with no damage, no speed status and no aim or input change (l.564), and the wall is the barrier its maker raises, since his movement reads the field's solids and no hazard; (c) the previews read it as solid terrain (l.564); (d) at its end the collision drops at once (l.565); (e) no reader of a hazard's effect passes over it in silence; (f) it is drawn neutral, with none of danger's shapes (l.562; `LEAD-RULINGS.md` l.377, LR290).

For (e), every reader of a hazard on the tree 3B was cut on (main `2b954df4`; B's at `4ed1e80f`, D's at `d14b3d24`), and what each does with `'solid'`. STATED by a grep of `.effect` over `src/` and `bots/` and by each owner's own mail:

| The reader | What it reads the effect for | With `'solid'` | Owner |
|---|---|---|---|
| `src/sim/rider/words.ts`, `hurts` (the hit step) | a hazard with any effect never hurts | no hit, no health, no status, in the tell or standing, in his safety or out of it | B |
| `src/sim/rider/words.ts`, `slowShare` (his speed) | `'slow'` and live alone slows | never slows | B |
| `src/sim/rider/way-out.ts`, `gather` (the previews' reader, (c)) | `'slow'` is a patch | on main `2b954df4` passed over; on B's `4ed1e80f` a solid from `liveAt` to `endAt` while in its tell, and the field's barrier once live | B |
| `src/sim/enemies/index.ts`, `sendBeat` | an effect makes the `attackBeat`'s class `none` | class `none` | D |
| `src/sim/enemies/index.ts`, the giving back of a body's place | a hazard with an effect keeps no place for its body | keeps no place | D |
| `src/sim/enemies/landrule.ts`, `siteFree` | a tell with no effect is a danger mark a rule's effect may not cover | passed over; a ridge carries `own.rule` and is held by the branch above | D |
| `src/sim/enemies/elites/play.ts` l.808 | a mark with no effect may hurt at a ridge's tip | passed over | D2 |

Three readers of a hazard do not read its effect at all, and so would read a `'solid'` in silence; each is its owner's line to turn before a ridge is shown:

| The reader | What it does today | Owed | Owner |
|---|---|---|---|
| `src/scenes/level/model.ts` l.36, `isWarning` | the neutral family is a hazard whose `raw` is 0, not one with an effect | read `effect !== undefined` as neutral, for (f); until then a `'solid'` is drawn neutral only where its maker writes `raw: 0` too | F |
| `bots/policy.ts` l.336 (`threatShape`) | every hazard not spent is a threat the gate's rider flees | a hazard with an effect is no danger; a `'solid'` is ground to ride round from `liveAt` | H |
| `src/scenes/level/dev/ride.ts` l.54 | skips a hazard whose `raw` is 0 | as the scene's | F |

The test of (e), with its red control, is `tests/sim/contract/hazard-effect.test.ts`: a whole run of the loop with the real rider, steered, with a hazard that carries a hit and a share kept on his centre through its tell and through its standing. With `'solid'` (and with `'none'`) his whole part of the state is at every tick what it is with no hazard at all, and no `riderHit` and no `statusLaid` is told. The control: the same hazard with no effect hurts him while it stands, and with `'slow'` it changes his ride.

Not built by this cut: the wall itself (its maker's barrier, L1), B's read on main, the enemies' grounded movement against a standing ridge (D), the painter's and the gate rider's lines above.

### The first free place along a way (CONTRACT 3B's sixth line; J's ask for addendum 012, rule 10; the lead's order of Dec 3, 2026, 10:12 AM MT)

`FieldModule.freePlaceAlong?(state, ctx, pos, radius, wx, wy): Vec` (`modules.ts`), optional, beside `freePlace`: the first place from `pos` along the way (wx, wy), never back, where a circle of `radius` lies clear of every solid. It is the field's own function as it stands (`src/sim/field/solids.ts`, `freePlaceAlong`); B wires it on the field in a rev of its own, and until then a guarded call gets no answer. B's words on it:

- (wx, wy) is a unit way; a way of zero gives `pos` back unmoved. A place that is clear already comes back as it is (a new point, equal).
- The clear is `freePlace`'s own, so a place it gives is one `freePlace` leaves as it is.
- It reads the laid solids and the live barriers within one cell's side of `pos`, and no wall, a map's or a ring's: its caller holds the place to those.
- Pure: it writes nothing and draws nothing.

Its first caller is the boss, for a gem's place "moved straight toward the ring's middle to the first place where one may" (addendum 012, rule 10).

### The Wild Hunt's two starts (CONTRACT 3B; the manager's BUILD-30, 1, and the lead's order of Dec 3, 2026, 10:35 AM MT)

`WEAPON_BEATS` gains one name, `'volley'`: the tick The Wild Hunt's two arrows leave. The Hunt has two attacks and each tells its own start (`game-plan/SOUND.md` l.318, l.350, l.351, l.1775, l.1807): a falcon's dive sends `'fire'` on the tick it begins (W044, the dive's cue for all three weapons of its row), the arrows send `'volley'` (W076, the Hunt's alone), and a dive that lands sends `'land'` (W077) as before. One PICK, marked in `events.ts`: the dive keeps `'fire'` and the arrows take the new name, so no row of the sound's table moves but W076.

Owed by their owners on this cut: C's senders, three lines on the tree 3B was cut on (the sound agent's measure of Dec 3, 2026, mailed by the lead at 10:41 AM MT: on a scratch ride the Hunt's 846 `'fire'` are all sent at the arrows' cycle start, none on a tick arrows left, and no dive's start sends anything): `'volley'` on the tick the arrows are loosed (`src/sim/weapons/the_wild_hunt.ts`, where `loosed` turns true, not the cycle's start); `'fire'` on the tick a falcon begins its dive (`src/sim/weapons/storm_falcons.ts` l.231; the `quiet` switch of l.58 to l.65 and its PICK go, and the Hunt's `quiet: true`); and the arrows' cycle start sends no beat (`cycle(..., null)`). And the sound's table (`tests/sound/gen/pairing-gen.ts`, `W076: 'volley'`), with the manager's test: on a ride with the Wild Hunt W044 is asked for at a dive's start and at no pair of arrows, W076 the other way round, with a red control.

### CONTRACT 3C: a shape with a hole (Dec 3, 2026; on CONTRACT 3B `3619d19e`, main `2b954df4`)

The lead's order of 11:02 AM MT, the manager's BUILD-30, 3 ("no reader can skip the hole in silence"), and the boss's wish of 9:24 AM MT. The plan has one hole: the Standing Stone's strip in the Breaker's Quake (`game-plan/boss-cards/LA7-gloaming-glade.md` l.53 "clipped at the stone ... and left unfilled behind it, in a strip `boggart.lee_width_L` = 2.1 L wide", l.54 "the band passes on both sides of the stone and the strip behind it stays safe"). Until a hazard may carry it, the boss lays the band in pieces that share a `group` and the scene narrows a lane: both are stand-ins, named as such by their owners.

This cut lays the type and its rule and flips nothing. It breaks nobody: no line of any other folder changes meaning, and tsc holds what it held.

| What | Where |
|---|---|
| `HoledShape { kind: 'holed', of: AnyShape, hole: BoxShape }`: the whole shape and the box cut out of it. No member of `AnyShape`, on purpose | `types.ts` |
| `HazardShape = AnyShape \| HoledShape`: what `Hazard.shape` will be. Read by nothing yet | `types.ts` |
| `shapeHoled(of, hole)`, `isHoled(shape)` | `shapes.ts` |
| `bodyInBox(box, x, y, r)`: a round body wholly inside a box, its rim on an edge counting as inside | `shapes.ts` |
| `touchesHoled(shape, x, y, r, touches)`: THE RULE, laid over the reader's own test of the whole shape | `shapes.ts` |
| `wholeOf(shape)`: the whole shape, the hole filled | `shapes.ts` |

THE RULE. A round body touches a shape with a hole when it touches the whole shape and does not lie wholly inside the hole. The body is the reader's own (the rider's hurt circle, `rider_hurt_radius_L`, for the hit; `LEAD-RULINGS.md` LR333: the hit is a touch of that circle on the shape that hurts), at the place it holds on this tick. So a body with any part of it over the strip's edge and on the band is hit, and the floor that is seen clear is narrower than the hole by the painted outset on each side (l.53: a strip 2.1 L wide shows 1.16 L of clear floor, `mark_paint_outset_L` taken off each side by the painter, as on every mark).

How a reader looks. A reader handed a `HazardShape` cannot pass it to a line written for an `AnyShape`: tsc refuses it (`tests/sim/contract/contract3c.test.ts` holds that with `@ts-expect-error`). Two ways compile, and each is said by name:

1. It tests the hole: `isHoled(shape) ? touchesHoled(shape, x, y, r, (whole) => ownTest(whole)) : ownTest(shape)`. The rider's hit, a gate rider's danger, an enemy that must not stand in a band.
2. It fills the hole: `wholeOf(shape)`. For a reach, a bound, a cull, or a reader that takes the hole for no shelter. Filling is wrong toward danger only: it never shows or counts a safe place that is not one. `rg "wholeOf\(" src bots` is the list of the readers that fill.

The painter is the third kind of reader and has no rule here: the whole shape is drawn as its family is, and the hole's two long edges are drawn with a thin ivory line, never the danger colour (l.53); where the painted outset closes a hole narrower than twice the outset the footprint is painted closed (`LEAD-RULINGS.md` LR490 (12)). A printed footprint (`HazardMark.shape`) stays an `AnyShape` in this cut; the painter reads the hole from the hazard's own shape (the boss's word, below).

PICKS of this cut, each marked where it stands:

| # | The pick | To undo |
|---|---|---|
| 1 | The hole is a box, and a shape holds one hole (`of` is no holed shape): the plan's only hole is a straight strip | widen `hole` in `types.ts`, and the one test of `shapes.ts` |
| 2 | The kind's word is `'holed'`; the fields are `of` and `hole`, both whole shapes of the contract | the names in `types.ts` and `shapes.ts` |
| 3 | The test is "touches the whole and is not wholly inside the hole", not the true cut of two shapes. It differs only for a body across an edge of the hole where the whole shape lies inside the hole alone (an end of the strip), and there it says a hit: it never spares a body the true cut would hit (held on a grid of places by the test) | `touchesHoled` alone |
| 4 | RULED, no pick any more (the lead's order of Dec 3, 2026, 4:12 PM MT; BUILD-32B 3 (c)): a box of no length is its middle point alone, with no width, as the rider's readers read it (`src/sim/rider/geometry.ts`, `boxTouchesRider`). It holds a body of no radius on that point and no other body. Before the ruling the pick was that it holds no body at all | one `if` of `bodyInBox` |

The boss's word on the form (its mail of Dec 3, 2026, after reading `a14f166a`; STATED, nothing run by it): yes to all four. (1) One hole, a box, is enough: its Quake is one sector in the strike and one in the tell, and the strip is one `shapeBox` from the stone's far side to the ring wall, half of `boggart.lee_width_L` wide; the tell and the strike carry the same made box. (2) The rule is the plan's reading: the wedge it lays today spares a sliver beside the strip that l.53 does not. (3) The tantrum's "inside the strip" (l.54) will ask `bodyInBox(hole, x, y, rider_hurt_radius_L)`, the very question the hit asks; its PICK, listed in its rev of the flip. (4) The painter reads the hole from `Hazard.shape`; `HazardMark.shape` stays an `AnyShape` (its Quake lays no mark of its own). Its way-out check takes `wholeOf` on purpose (l.53: the strip is no way out, LR29 is checked on the kit's gap).

THE FLIP (`Hazard.shape: HazardShape`) is not in this cut. It rides the cut where a probe of it prints no line that is another owner's. MEASURED on this tree with the one word flipped, Dec 3, 2026, 11:17 AM MT (`npx tsc --noEmit -p .`): 459 lines in 63 files, one of them the scene's line of 3B. By folder: `src/sim/boss/lords` 6 lines in 6 files, `src/sim/boss` 3 in 3, `src/sim/rider` 4 in 3, `src/sim/enemies/elites` 5 in 1, `src/sim/enemies` 4 in 3, `src/scenes` 3 in 2, `bots` 1 in 1: 26 lines of code. The other 433 are tests (`tests/sim/boss/lords` 272 in 15, `tests/sim/boss` 136 in 18, the enemies' 16 in 7, the rider's 4, the scene's 2, the riders' 2, mine 1), nearly all one test file's own helper typed `AnyShape` and handed `h.shape` many times: widening the helper's one parameter, or one `wholeOf`, cures a file. The 26 lines of code are the readers' list.

THE FLIP, STEP ONE (O1300; the lead's order of Dec 6, 2026, 5:12 PM MT and ruling of 5:20 PM MT; on `f5874216`). The contract's own readers of a hazard's shape take the wider type before the word is flipped, so that the flip prints no line of the contract's. Additive: no hazard carries a hole yet, and a shape with none reads as it did.

| The reader | What it does with a hole |
|---|---|
| `pieceEndsOf(shape: HazardShape)`, and through it `piecePathOf` and `pieceStrays` (`pieces.ts`) | fills it (`wholeOf`): a piece's middle line, its ends and its joints are its whole shape's. PICK, marked there (`LA7-gloaming-glade.md` l.53: the plan words no drawn thing of pieces that has a hole) |
| the bed's watch of a solid to be (`tests/sim/integration/solid-to-be.ts`) | fills it: the wall lies under the middle of the whole shape. Before this cut a shape with a hole had no middle there, and every barrier that ended with the hazard read as its wall |

Held by `tests/sim/contract/hazard-hole-readers.test.ts` and one test of `tests/sim/integration/solid-to-be.test.ts`. The probe again, MEASURED Dec 6, 2026, 5:15 PM MT on `f5874216` with the one word flipped in a scratch tree and turned back (`npx tsc --noEmit -p .`): 49 lines of fault in 16 files, against the 459 in 63 of Dec 3. Five files were the contract's (`pieces.ts`, the two of the solid to be, `world-bolt-path.test.ts`, and the line of `contract3c.test.ts` that says "not flipped yet", which turns with the flip); the other eleven are other owners' (the lords' `baron.ts`, `cards.ts`, `monarch.ts`, `queen.ts`, `sovereign.ts`; the rider's `way-out.ts` and `walls-clip.test.ts`; the boss's `marks-seen.ts`, `marks-window.ts`, `beat-travel-mouth.test.ts`; `src/world/rider/dev/level.ts`), each a hazard's shape handed where an `AnyShape` is asked. The probe is a command and no test: the compiler of this tree has no reader a test can call (`typescript` 7 ships the `tsc` program alone), so the count stands by the command's output, handed with the sha.

STEP TWO, ruled and not in that cut (the lead, 5:20 PM MT): the one word, the line of `contract3c.test.ts`, and `wholeOf` on each of those other owners' lines, lent by name, in ONE sha over the main that round T54 lands.

THE FLIP, STEP TWO: DONE (O1300; Dec 6, 2026, 8:20 PM MT; over main `6315bbcc`). `Hazard.shape` is a `HazardShape`: a hazard may be laid with a hole by `addHazard`, with no cast. In the one sha:

- the one word in `types.ts`, and the line of `contract3c.test.ts` that said "not flipped yet", turned;
- `wholeOf` on the lines of the other owners, lent by name by the lead (5:20 and 5:41 PM MT), and nothing else on those lines: the lords' marks (`baron.ts` 2, `cards.ts` 1, `monarch.ts` 4, `queen.ts` 2, `sovereign.ts` 1: a hazard's printed mark is an `AnyShape`, so a mark copied from the hazard's shape is its whole); the boss's test helpers `tests/sim/boss/marks-seen.ts` (3), `marks-window.ts` (1) and `beat-travel-mouth.test.ts` (1); `src/world/rider/dev/level.ts` (1). Five of the nine files take a new import line of `wholeOf` (`baron.ts`, `monarch.ts`, `queen.ts`, `sovereign.ts`, `marks-seen.ts`); four add the word to an import they had. No hazard carries a hole yet, so each of those lines reads as it did: `wholeOf` of a shape with no hole is that shape.
- THE WAY OUT'S LIST TAKES THE HOLE: `LaidShape.shape` (`modules.ts`, the contract's own type, which the rider reads as `Laid`) is a `HazardShape` too. The rider's way out read the hole of a shape already (`tests/sim/rider/holed.test.ts`, the lead's ruling of Dec 4, 2026, 1:41 AM MT, on `LA7-gloaming-glade.md` l.54: the strip is a way), by a cast in its test; a hazard's shape now goes into its list as it is, and NO line of the rider is touched. The ruling of 5:20 PM MT lent `wholeOf` on four lines of `way-out.ts` and one of `tests/sim/rider/walls-clip.test.ts`, with a named limit (the way out reads a hazard whole); MEASURED on a scratch join with the head of round T54, that turned `tests/sim/rider/holed.test.ts` l.301 red, so the loan of those five lines is not used and there is no such limit (said to the lead, 6:35 PM MT; his yes, 6:38 PM MT).
- Who writes the first hole: the boss's builder (the Quake of LA7, `game-plan/boss-cards/LA7-gloaming-glade.md` l.53), over this sha.
- The probe after the flip is the whole tree's `npx tsc --noEmit -p .` itself: a line of it is a reader that was handed a hazard's shape where an `AnyShape` is asked.
- Held by `tests/sim/integration/hazard-holed-ride.test.ts` (6 tests: by type, the hazard's and the way out's list; laid by the maker and hashed; on the real loop and the real modules a hazard with the hole over the knight rides with no fault of the bed and does not hit him, and the same hole beside him, or no hole, hits him) and by the turned line of `tests/sim/contract/contract3c.test.ts`. Red first by tsc: 5 lines.

### R71: the neutral families of a printed footprint (Dec 3, 2026; on CONTRACT 3C `ffb7d698`)

The scene's form of 11:38 AM MT and the lead's order of 12:03 PM MT. The plan words four neutral broken marks that hurt nobody, and `HazardMark.kind` had no word for them, so the scene could only draw every hazard with an effect as one plain neutral look. No field is new.

| What | Where |
|---|---|
| `DANGER_MARK_KINDS`: `cone`, `lane`, `ring`, `boltLine`, `fissure`, `clamp`, `stampede`, the families the kind had | `types.ts` |
| `NEUTRAL_MARK_KINDS`: `spark`, `aura`, `spot`, `bracket`, the four new words | `types.ts` |
| `HAZARD_MARK_KINDS`: `none`, then the danger families, then the neutral ones; `HazardMark.kind` is a word of it | `types.ts` |
| `isDangerMarkKind(kind)`, `isNeutralMarkKind(kind)`; `neutralMarkStrays(hazard)`: THE RULE as a function | `marks.ts` |

The four words, each a look of the plan:

| Word | The plan |
|---|---|
| `spark` | `ENEMIES-behaviours.md` l.303: "a neutral broken spark at the death point", "a growing neutral spark" |
| `aura` | `ENEMIES-behaviours.md` l.784, l.785: "broken neutral aura"; `ENEMIES-elites.md` l.568, the Captain's rally aura |
| `spot` | `ENEMIES-behaviours.md` l.378: "neutral broken circles", "one answering tap per spot"; l.389, l.400: one broken neutral circle a child |
| `bracket` | `ENEMIES-behaviours.md` l.562: "neutral broken tan bracket bounds a 1.50 L ridge"; l.606: "a neutral broken ivory file bracket" |

THE RULE. A neutral kind stands only on a hazard that has an effect (`Hazard.effect` written, whatever its word). Such a hazard never hurts (step 10 skips it) and is no danger mark, so a reader that meets a neutral word need not ask whether the hazard under it can hurt. The maker of a hazard with an effect writes `mark` with the word and the shape that is drawn; a hazard with an effect and no mark is drawn as before, plain in the neutral family. The other way is free: a hazard with an effect may carry `none`, and a danger word on it is not ruled here.

Who holds it. `neutralMarkStrays(hazard)` is true for a hazard that breaks the rule. The bed (`tests/sim/integration/marks.ts`) asks it of every hazard at every tick of every ride, with the word's place in `HAZARD_MARK_KINDS`, and a ride with one such hazard is red by a fault that names the hazard, its attack and the word. Every ride prints a line: the hazards that carried a mark, by its word, how many carried a neutral word, and how many of those had no effect. The red control is a test of the bed itself (`tests/sim/integration/marks.test.ts`): a ride on the contract's stubs in which a hazard with no effect is laid under a neutral word is red by that fault, and the same ride with an effect is green.

What it costs the readers. MEASURED on this tree (`npx tsc --noEmit -p .`): one new line, `tests/world/marks/footprints.test.ts` l.13, where the marks' painter holds a record of every kind on purpose ("a kind the contract gains is red at tsc until it stands here"). That line and the painter's answer for the four words are the marks' painter's. No other reader of `HazardMark['kind']` breaks: a list of some kinds stays a list of some kinds.

PICK of this cut, marked in `types.ts`: the four words are the scene's, one a look of the plan; the plan names the looks and no list of them. To undo: the words in `types.ts`, and the painters' rows under them.

Not in this cut: no maker writes a neutral word yet (the Volatile's spark, the War Banner's aura, the summoners' spots, the Sand Ridge's and the Cantor's bracket are their owners'), and the scene's reading of the words is the scene's.

### R74: the bed holds a solid to be to its barrier (Dec 3, 2026; on R71 `d324357b`)

The lead's order of 12:16 PM MT, on the riders' question of 12:06 PM MT: a rider that reads `solidsOf(state)` alone reads a Sand Ridge only if its maker raised the barrier. The word stands above ("A hazard that will be a solid": the hazard's shape is the very footprint of the barrier its maker raises through the field at `liveAt`; `liveAt` and `endAt` are the ticks that barrier stands from and until; the key raises nothing). No line of the contract changes with this cut. What is new is who holds the word:

- The bed (`tests/sim/integration/solid-to-be.ts`) asks at every tick of every ride, of every hazard whose `effect` is `'solid'`, whose phase is `live` and whose time holds this tick (`liveAt` to before `endAt`): does a barrier of `state.field.barriers` stand under it? A barrier is the hazard's wall when its `until` is the hazard's `endAt` and the middle of the hazard's shape lies in it or on its rim. No shape is compared field by field: a hazard's capsule is two ends, a solid's a middle and a half vector, and the sums between them need not come back to the last bit.
- A hazard that stands so with no wall is a fault that names the hazard, its attack and its ticks. In its tell, spent, or past its end it owes nothing (a ridge that crumbles is spent on that tick).
- Every ride prints a line: the hazards of effect solid it showed, those that stood live, those live with no barrier under them.
- The red control is a test of the bed itself (`tests/sim/integration/solid-to-be.test.ts`): a ride on the contract's stubs whose maker writes the hazard and raises nothing is red by that fault; the same ride with the barrier raised through `field.raise` is green.

A maker's own way of raising (the place it tests, the crumble) is the maker's. A reader of the wall reads `solidsOf(state)` or `field.solidsNear`, never the hazard, once it is live.

### R73: a called guard's post (Dec 3, 2026; on R74 `cd5e18b9`; addendum 014, rules 8 and 10)

The scaffold's and the enemies' ask through the mapper (12:09 PM MT), the lead's order of 12:10 PM MT. The plan: `game-plan/boss-cards/LA8-dawnreach-terrace.md` l.170, l.171 (the called guards take posts on a square; a guard whose post lies within 2 L of the knight waits where it is); `kit/addenda/014-the-hierarchs-standard.md`, rule 8 (the square is laid about the standard's place and stays there).

- One optional field of `Enemy`, beside E7's `takenMult` and `holdAttackUntil`: `post?: EnemyPost`, `{ x, y, face: Vec, clear: boolean }`. `(x, y)` is the place the guard walks to and stands on. `face` is the outward unit vector of its side, one of the four exact compass values (`COMPASS_FACES` of `post.ts`: parts 0, 1 or -1, never a minus zero). `clear` is false while the post lies within `hierarch.post_clear_L` of the knight: the guard waits where it is. Absent = none: the normal chase.
- Who writes it: the boss alone (`src/sim/boss/warlord-la8.ts`), in `boss.move`, on each living guard with a post in a standing square, every tick; it deletes the key on the tick the square breaks. Who reads it: `enemies.move`, one tick later (step 6 calls `enemies.move` before `boss.move`). No event and no call go with it.
- `post.ts`: `COMPASS_FACES`, `isCompassFace(face)`, `postStrays(post)` (the words `place`, `face`, `clear` for what a post breaks of its form; none for a whole one).
- The hash and a save need no line: a body's keys are hashed as they stand, so a post moves the hash while it stands and the hash comes back when the key is deleted (deleted, not set to undefined: rule 5 leaves both out of the hash, and a save drops both, but `'post' in enemy` is the reader's cheap test). A post is plain numbers and a boolean and goes through a save whole (`tests/sim/contract/r73.test.ts`).
- The bed holds it on every ride (`tests/sim/integration/posts.ts`): a post is set, changed and taken off only while a function of the module `boss` is the innermost one running (the bed's spy looks before and after every call of a module, the calls inside calls too; the loop's own code between calls is another hand); a body that leaves the field with its post is no write; a body that comes to the field with one is its maker's write. At each tick's end every post that stands is whole by `postStrays`. Every ride prints a line: the bodies that carried a post, the writes by function, those by another hand, the posts not whole.
- The red controls are tests of the bed (`tests/sim/integration/posts.test.ts`): rides on the contract's stubs where the enemies set the post, or change it, or the field takes it off, are red by that fault and name the function; the same where the writer calls into the boss before it gives back; a post of the boss's with a minus zero in its face is red.

Not held, because the state does not say it: that the body is a guard of a standing square, that the place is a post of that square, and that `clear` agrees with the distance to the knight. Those are the boss's own tests.

R73 joins addendum 014's set (the stores' agent, the second boss agent, the enemies' agent): all or none. Alone it changes no rule: no module of this tree writes or reads the key.

### The page out of sight and the focus lost: two inputs (Dec 3, 2026; on R73 `0f1fc065`; the lead's order of 12:10 PM MT, a fault against the plan's words)

The plan: `game-plan/GAME-PLAN-exact-rules.md` l.195 (I6: "When visibility goes to background, save and pause live play every time ... For ordinary focus loss while still visible, `Pause on focus loss` controls whether live play pauses; always clear stale input"), l.121 (H2: a checkpoint at Pause and at background), `GAME-PLAN-settings.md` l.56 ("backgrounding always saves and pauses"), `BALANCE-feel.md` l.412 (a stalled frame). The fault: the loop asked the switch `pause_on_focus_loss` of the input `background` too, under a PICK; with the switch off a page gone out of sight would neither pause nor save. Agreed by mail with the screens' agent (its form of 12:13 PM MT): two inputs, not one with a word.

- `{ type: 'background' }`: the page is out of sight (the tab hidden, the app in the background). Pause and the checkpoint `background`, every time, whatever the switch says; under a Pause that stands it checkpoints again. The PICK came out of `src/sim/loop/sim.ts`.
- `{ type: 'focusLost' }`, new: the page is still seen and lost the focus, or a frame stalled (the accumulator's `stalled`). Where `pause_on_focus_loss` is on it is the input `pause` to the letter (Pause, and Pause's checkpoint if none stood); where it is off it does nothing. The loop reads the switch from the data (`data.on`), as the accumulator does.
- One PICK (`src/sim/loop/sim.ts`, at `focusLost`; exact-rules l.195, I6 "always clear stale input" names no hand): the loop moves no stick at either input; the page clears the stale input with a `steer` at rest.
- No new checkpoint word, no new key of the state, no line of the hash: a recorded run holds the input by its name and plays again equal (`tests/sim/loop/background.test.ts`).
- With the plan's data (the switch on) `background` does to the letter what it did: no replay that holds one moves. A page that gave `background` for a stalled frame gives `focusLost` from now on, and then the checkpoint of that call is `pause`, not `background`.

### The solids' helper makes no object where a solid is far (Dec 3, 2026; on main `470a8a74`; the weapons' agent's measure of 12:18 PM MT)

No rule moves and no answer moves: `src/sim/contract/solids.ts` does the same sums in the same order and gives the same numbers to the last bit. What changed is how it is written. `outFrom` made an object for every solid asked, `enterBox` a list of two lists for its axes, `enterShape` an object and a list; the ways round ask them for every solid of the window at every step of every ground body, and nearly every answer is "far". Now:

- `fromSpine` (not exported) gives outFrom's distance alone; `solidGap`, `pushOut`, `solidTouch`, `slideStep` and `enterShape` ask it first and ask `outFrom` for the way out only when the body is pushed.
- `moveRound` asks pushOut's own test first and leaves the place as it is for a solid the body is clear of.
- `enterBox` writes its two axes out; `enterShape` keeps its frame in plain numbers; `firstHit` and `moveRound` walk the list by its index.

How it is held: `tests/sim/contract/solids-slow.ts` is the helper as main `470a8a74` had it, word for word, and `tests/sim/contract/solids-same.test.ts` asks every exported function of both with the same cases and compares the eight bytes of every number. A change of a solid's rule is made in both files in one rev.

### The walls' clip: `Hazard.clip` (Dec 3, 2026; on `e16c82c2`, main `fc03d98d`; the elites' line, the lead's ruling of 5:27 and 5:31 PM MT)

The plan (game-plan/ENEMIES-elites.md): l.20 "danger marks and projectiles clip strictly at solid boundary walls (plus LA4 Sand Ridges for floor-level shots), never at field pillars"; l.188 "fixed 2.00 L radius disk clipped at walls, Heavy once"; l.390 "pulsing Hit once over 0.14 s clipped at walls"; l.479 "0.14 s active Graze pulse clipped at walls". Before this a hazard hurt by its whole shape, through a wall.

What is new, all additive (absent = as before; no run moves; a state with no such hazard hashes as it did):

- `Hazard.clip?: HazardClip`, and `HAZARD_CLIPS`, the list of its words: one word, `'walls'`. Its maker writes the key and nothing else: no second shape.
- What it means: a hazard that carries it does not hurt, and is no danger to the way out, at a place whose line of no width from the shape's centre is cut by a solid of class `'wall'`, and since the gate's rev by a gate as the wall (`clipsMark`, the row `clips` of `SOLID_STOPS`; "The gate" below); the scene cuts the mark's picture at the same solids. Never a pillar, a prop or a barrier.
- The ONE reading, `clip.ts`, so the three readers cannot part: `clippedAt(state, hazard, x, y)` for a reader that asks one place (the rider's step 10 asks his ground pivot, `state.rider.pos`); `clipWalls(state)` once and `clipCuts(walls, hazard, x, y)` for a reader that asks many places in a tick (the way out, the scene's cut). Both are `firstHit` of `solids.ts` with radius 0 from `clipCentre(hazard.shape)` to the place, against `solidsOf(state)` of class `'wall'` alone. False for a hazard with no key.
- `clipCentre(shape)`: a circle's or a ring's own `x`, `y` (the lead's pick, named to the manager: the point the wall shadows from is the shape's centre), and a sector's own origin `x`, `y` (the manager's BUILD-36A of 6:07 PM MT on ENEMIES-elites.md l.541 to l.543: the Bell-Arc is cut from the planted staff's place, one point for the whole tell and the pulse, and the veteran's second wedge from the same staff); `null` for a capsule and a box, for which no word names a centre. The key on such a shape cuts nothing and reads as no key (a PICK in `clip.ts`). It takes a `HazardShape` (Dec 4, 2026, 2:50 AM MT, the elites' finding in the flip's probe): a shape with a hole is shadowed from its whole's point (`wholeOf`), the hole moves no centre and gives none.
- The guard `clipStrays(hazard)`: true for a word that is not of the list, or the key on a shape with no centre. `isHazardClip(word)` is the guard of the word alone. A maker's test asks `clipStrays` of every hazard it lays with the key.
- Edges, as `firstHit` reads them: a centre that stands inside a wall is cut from every place; a place inside a wall's own body is cut; a line that runs exactly along a wall's edge is at the mercy of the rounding.
- `cutFrom(walls, x0, y0, x, y)` (Dec 3, 2026, 8:50 PM MT; the weapons' ask, the lead's O19): the same line of no width from a place to a place, for an area that is no `Hazard` (a mutation's pulse, breath, trail). `clipCuts` calls it itself from the hazard's centre, so there is one reading. The solids handed are the caller's (`clipWalls(state)` is the walls alone); the origin of an area is the caller's too (`clipCentre` gives none for a capsule or a box). Held by `tests/sim/contract/clip-from.test.ts` (7 tests, red first: 7 of 7 failed with no such function).

Who does what: the rider reads it in step 10 and in the way out (red tests first: behind a wall inside a clipped disk, not hurt and no danger; behind a pillar, hurt; no key, as before); the scene cuts the picture by the same reading; the elites write the key on Belly Belch, Ashen Finality and Closing Rim Echo once it is on main. Until the rider's rev lands, a hazard with the key hurts as one without it.

How it is held: `tests/sim/contract/clip.test.ts` (16 tests; the sector's is the sixteenth, red first): the one word and the type; no key cuts nothing and hashes as before, and the real rider behind a wall inside a disk with no key is hurt; a wall cuts and no other class of solid does, a barrier among them; the places before, beside and behind a wall; a ring from its middle; a sector from its origin, opening toward the wall and away from it; the line's no width; a grid of places against the distance from four round walls to the line, worked in the test; the guard on every kind of shape.

### `BossFight.stronger` (Dec 3, 2026, 8:55 PM MT; OWED O722, the lead's yes of 8:33 PM MT)

The plan: game-plan/ENEMIES-bosses.md l.202 "From level 5 of a land on, a boss may come back in its stronger form", l.96 (the word Dread before its name); GAME-PLAN-systems.md l.521 (LR65: a stronger boss form is a further picture inside the body's Bestiary entry). The rules' contract did not say it: the boss kept it in its own `own.strong`, and the event `bossWarning` says `dread` once.

- `BossFight.stronger?: true`: the key alone, cut from CONTRACT 4's list. Absent = the plain form; never `false`. The boss module writes it where the fight is made (its file, its rev, red first). The scene reads it for `WorldItem.picture` (src/contracts/world.ts).
- It is hashed with the fight (the hash takes the fight whole): a stronger form's fight hashes anew once the boss writes the key. STATED: no stored ride holds such a fight (the three of replays/ and the four of judged/ start level LA1.1; the first stronger form is level 5, ENEMIES-bosses.md l.916).
- Held by `tests/sim/contract/boss-stronger.test.ts` (2 tests; red first by tsc: five errors TS2339 with no such key).

### The door that moves the knight (Dec 3, 2026, 10:45 PM MT; OWED O885)

The plan: game-plan/boss-cards/LA7-gloaming-glade.md l.80 (Follow Her Through, itself a PROPOSAL), l.82 ("he comes out of the far arch 0.25 s later, 1.0 L behind her ... Nothing can hurt the knight for `courtier.arch_arrival_grace_s` = 0.4 s after he comes out"), l.84 (the check made again at the entry). The rider's module had no door by which another module moves him. Ordered by the lead (9:02 PM MT), ruled by him (10:33, 10:34, 10:39 PM MT), with the yes of the rider's agent and of the signs' agent.

- `RiderCarry { to, at, safeUntil, by, source }` (`types.ts`): the place he comes out, fixed at the ask; the world tick he comes out; the world tick his safety ends; the asker's body; the data's word of the move. No number of it is the contract's.
- `Rider.carry?: RiderCarry & { from }` (`types.ts`): the carry that stands, written by the rider alone, from the ask until the tick `at`; dropped at a level's init and at a death. Absent hashes as before; present it is hashed whole and saved.
- `RiderModule.carryFree?(state, ctx, ask)` (`modules.ts`): the pure probe. False where he is at zero health or under, where a carry stands, or where `to` is a place his own move of step 5 would not leave him at (a solid of the field, a wall of the map, outside a locked ring; by his body's circle). THE DOOR READS NO MARK and no body: the card's check of marks at his exit is the asker's, over the larger of his body's circle and his hurt circle, at the forming and again at the entry.
- `RiderModule.carry?(state, ctx, ask)` (`modules.ts`): asks `carryFree` itself; on true alone it writes `rider.carry` and holds `rider.safetyUntil` at `ask.safeUntil` or later. While the carry stands nothing of his steering runs in step 5 (it writes `prev` = `pos` and no more: heading, speed, `vel` and facing stand as at the ask, and no event of his move comes of the wait); on the first tick at or past `at` it writes `pos` = `prev` = `to`, the view's centre and the rear hoof point, and takes the key off.
- Three readings where the card is silent (the lead's): (a) nothing can hurt him while it stands; (b) he is at `from` for every other reader until the key is gone; (c) the camera follows by its own rule.
- `RiderModule.wayOut` while a carry stands answers null (PICK, the lead's, 10:48 PM MT; the card's l.82 is silent): no strike is formed on a knight who is carried, and the asker asks again when the carry has ended.
- `carryFree`'s place is the rider's own (the lead's ruling of 10:48 PM MT): `field.freePlace` is not it, for it adds the field's pad and its words name no wall of the map.
- No event in this cut: a new event name is held whole by tsc in the sound's `tests/sound/events.ts` and by `EVENT_TYPES`, which the bots' tables print. `carryBegan` and `carryEnded` are a cut of their own, on the lead's order, when the rider sends them.
- A stored ride records nothing new: the carry is made by the rules from the state alone.

Who does what: the rider fills the two doors and step 5 (its file, its rev, red first); a boss's role asks them, read guarded, and moves nobody where the rider has neither; the scene draws nothing of him while the key stands.

How it is held: `tests/sim/contract/carry.test.ts` (4 tests; red first by tsc: 28 errors with no such key, type or door): the key and the type; absent hashes as before, each field of a standing carry moves the hash, taken off the hash is back; a rider with neither door is read guarded and nothing is written; the doors' signatures.

### The walls' seam (Dec 3, 2026, 10:57 PM MT; the lead's order of 10:42 PM MT, his yes of 10:49 and 10:52 PM MT)

The fault it answers (MEASURED by the scene's agent on main `36e6bd11`, LA1.6 ridden whole): the state held no wall as a solid; the knight and the fight's body were held by `state.field.bounds`, and no other body was (473 of 3,645 with their middle past a wall). The contract had named the classes `wall` and `gate` since Contract 3 (S2) and nobody laid one.

The plan: `ENEMIES-behaviours.md` l.25 ("Walled Courtyard and Bridge have solid boundary walls; Bridge stays open along its length"), l.246 (a shot is "stopped at first wall"), l.29 ("never pop in on screen"); `BALANCE-feel.md` l.332 (flyers are "blocked only by outer map walls ... and by active arena rings"), l.398 (spawns "strictly inside the map walls", else the spawn "shifts to another open off-camera arc or defers"), l.307 (the gates), l.305 and l.326 (a prop's flags).

- WHO LAYS, AS WHAT (`types.ts`, `Solid`): the FIELD, on a walled map: for each edge of `state.field.bounds` that is not null, solids of class `wall`, in `state.field.solids` and by `solidsOf` and `field.solidsNear`. NOT by the two placers as any solid (mended Dec 4, 2026, on the lead's order of 9:45 PM MT, to the words of `modules.ts`): `freePlace` does not read a map's wall for its pad, and `freePlaceAlong` reads "NO wall, a map's or a ring's: its caller holds the place to those", a map's gate with its walls. A capsule, no new shape: its flat inner face exactly ON the bound's line, never inside it; its spine to the edge's ends or past them; the faces of one edge meet with no gap. Its depth is the field's pick. An open way lays none; an Open Field lays none and hashes as before.
- The Bridge: its two parapets by stretches of `bridge_escape_gate_spacing_L` along x, each with an id of its own by its place; nothing is held along x.
- THE GATES come with the gate's rev ("The gate" below): until the field's part of it a wall runs whole through a gate's place (the Courtyard: 4 walls). That rev cuts the wall at each gate and lays a solid of class `gate` in its line with `passableBy`.
- `state.field.bounds` STAYS the one statement of the inner faces. A reader holds a body by the solid or by the bounds, never by both.
- THE FLAGS (`solids.ts`): `SOLID_STOPS[class] = { ground, fliers, shots, clips }` (`clips` came with the gate's rev), one table, and its words `stopsGround(solid, passer?)`, `stopsFlier(solid)`, `stopsShot(solid)` (the row, or a barrier's own `stopsShots`), `fliersSolids(solids)` (what a body that flies is held by, in place of none). A prop, a pillar and a barrier: ground only. A wall: ground, fliers, enemies' shots. PICK (the lead's; l.307 is silent): a gate reads as the wall against a flier, a shot and a clipped mark. A mark with no `Hazard.clip` is stopped by none. A weapon of the player was stopped by none until T53: the column `weapons` and `stopsWeapon(solid)`, below ("The walls' seam: the column of the player's weapons").
- `clip.ts` did NOT move in this cut: `clipWalls` read the class `'wall'` alone. It came to the gate in the gate's rev ("The gate" below), with the rider's own test of it (`tests/sim/rider/walls-clip.test.ts`, B's, holds a gate as no wall today; MEASURED: moved here first, 3 of its 16 failed, and the move was taken back).
- `insideBounds(bounds, x, y, r)` (`ground.ts`): the one reading of "strictly inside". The director's point of an arc is legal only when its body's circle is inside by it AND `field.freePlace` gives the point back unmoved; a denied arc is tried on the next open arc, else the body stays owed and is asked again next tick; never a place moved inward.
- A flier and a boss aloft are held by `fliersSolids` with the same sums as a ground body. A ring at a map's wall: no new word; a body is held by the ring and by the wall, and where they cross the wall holds.

Who does what, and in what order (the lead, 10:49 PM MT): the contract's words (this cut); the field lays the walls on it (B); the enemies' rules on B's (ground steering, fliers by `fliersSolids`, spawns by `insideBounds`, the three shot readers by `stopsShot`, the Plunderer by `stopsGround(solid, 'plunderer')`); B's and D's revs in ONE trial or neither, for a wall laid while spawns still fall past it shuts bodies out. The scene draws the walls from the bounds as a stand-in until its row for `wall` lands. The boss needs nothing of the table for its ring (J, MEASURED by it: `ringSpot` locks at the same place with the walls in the list, 13,272 of 13,272).

How it is held: `tests/sim/contract/walls.test.ts` (11 tests; red first by tsc, 8 errors with no such words): the table's rows, the four words, the clip as it stands (a wall cuts, a pillar and a gate do not yet), `insideBounds` strict at each face and open along the Bridge. `tests/sim/integration/walls.test.ts` (6 tests, 1 todo) and `walls.ts`: the reading of a level's walls against its bounds, with controls; every level of the first land on the real field.

### An event that could not be held: `eventNotHeld` (Dec 4, 2026, 12:25 AM MT; the manager's BUILD-40, points 1 to 3; the lead's yes of 12:18 AM MT)

The ruling it serves (the lead's words of 12:13 AM MT): an event at a wall keeps its whole count on the arc inside the walls; an event with no place inside waits unsaid in its window and is counted NOT HELD if the window closes; no gold runner on a walled level and no gold event said there until the gates ride with him, his row not held there and said so.

- ONE event, no key of State (`events.ts`): `{ type: 'eventNotHeld'; kind: string; why: NotHeldWhy }`, with `NOT_HELD_WHYS = ['noPlace', 'walled']`. `kind` is the word `eventStarted` would have said.
- WHO SENDS, WHEN: the director, once for an event. `'noPlace'` on the tick the event's window closes, where no place inside the walls took its whole count; `'walled'` once for the gold runner's event on the tick his row falls due on a walled level (`state.field.bounds` is no null). An event told by `eventNotHeld` is never also told by `eventStarted`.
- On an open level none is sent: no stored ride of an open level moves.
- What stays the director's alone (no word of the contract moves): the arc inside the walls (`Field.bounds`, `insideBounds`, `field.freePlace`), the wait in the window, the gap that never faces a wall and never lies behind a pillar (`solidsNear`, the classes, `SOLID_STOPS`).
- PICK of the lead (ENEMIES-behaviours.md l.648): the plan gives an event its time and no word for one that cannot be held. To undo: the event's row, its name in `EVENT_TYPES`, `NOT_HELD_WHYS`, the director's two senders.

What it asks of another owner (MEASURED, `npx tsc --noEmit -p .` with the name added: 1 error): `tests/sound/events.ts` l.26, the sound's list of every event name held whole by tsc, wants the name (and its made event beside the others). No row of `tests/sound/owed.json` moved in the sound's own tests with the name added (no sender stands yet). So these words and the sound's line ride as one.

How it is held: `tests/sim/contract/event-not-held.test.ts` (4 tests; red first by tsc, 6 errors with no such words). The bed's reading, `tests/sim/integration/events-held.ts` (`eventsHeld`, `notHeldCount`, `heldFaults`, `heldLine`), is held on made events by `events-held.test.ts` (6 tests); its two rows on the real field are `todo` until the director sends the event and names the gold runner's kind.

### The gate (Dec 4, 2026, 12:40 AM MT; the lead's order of 12:18 AM MT, D's ask; the manager's BUILD-39 3 (c))

The plan: `BALANCE-feel.md` l.307 ("Authored NPC escape gates (LR71)": the Courtyard's `G1` to `G4`, the Bridge's by `bridge_escape_gate_spacing_L`, each `escape_gate_width_L` wide, "solid to the knight and ordinary enemies, passable only by an escaping Plunderer once its chase timer ends"); `ENEMIES-behaviours.md` l.488 (the Plunderer's choice of a gate, "then gate authoring order"; "Do not escape before that clock expires").

- WHAT A GATE STOPS (`solids.ts`): the row `gate` of `SOLID_STOPS` is the wall's row, now with the column `clips`: a ground body, a flier, an enemy's shot and a mark that carries `Hazard.clip`. PICK of the lead (l.307 names the knight and ordinary enemies only): to undo, the row of a prop.
- WHO ALONE PASSES: `GATE_PASSER` (`'plunderer'`), the one word `Solid.passableBy` holds. `stopsGround(solid, GATE_PASSER)` is asked ONLY for a Plunderer whose escape clock (`gold_runner_escape_s`) has run out; until then he is asked as any ground body. The clock is the enemies'; the contract keeps none. A flier and a shot take no passer.
- THE CLIP (`clip.ts`): `clipWalls` gives the solids whose row says `clips` (`clipsMark(solid)`): a wall, and a gate as the wall. `clippedAt`, `clipCuts`, the rider's step 10 and the way out read it through `clipWalls` and move with it.
- THE KEY (`modules.ts`, `ground.ts`, `types.ts`): `field.gatesNear?(state, ctx, pos, reach): readonly FieldGate[]`, read by everyone else as `gatesNear(state, ctx, pos, reach)` (the one empty list where the field says nothing). `FieldGate = { id, solid, x, y, along, width }`: the plan's name of the gate (or the field's by its place), the id of its ONE solid, its middle ON the bound's line, the way its wall runs (`'x'` | `'y'`), its opening. The list is in authoring order. Pure; no key of State; an Open Field has none. The gate is the map's and the list is the window's (B's word, 12:43 AM MT): `solid` is the id the gate's solid has by its place on every tick, and that solid stands in `state.field.solids` only while the window touches it, as a wall does; `field.solidsNear` gives it at any place.
- WHAT THE FIELD OWES of each gate (`FieldGate`'s comment): one solid of class `gate` with `passableBy: GATE_PASSER`, its flat inner face on the bound's line across the whole width (the side stays covered whole for everybody else), and the opening CLEAR through the depth: no wall's shape, a round end among them, in the band of the gate's width behind the line. (A wall's spine ends its own radius short of the opening; the gate's spine runs that far past it.)
- WHAT THE ENEMIES DO with it: steer the escaping Plunderer by the gates' places, ask `stopsGround(solid, GATE_PASSER)` for him alone once his clock has run out, and judge "crossing an authored gate" (l.488) by his centre past the bound's line within the width. Their rule; no word of the contract.

What it asks of other owners (MEASURED on the scratch union of `431b041f` with trial/t37 `8bfbdb14`):
- B, `tests/sim/rider/walls-clip.test.ts`: 3 of its tests hold a gate as no wall through `OTHERS` (l.26, `c !== 'wall'`) at l.92, l.129, l.160; with the clip at the gate the 3 are red ("gate: expected +0 to be 1", twice; "gate: expected { … } to be null"). B's YES of 12:43 AM MT, and the mend is B's, on the merge of these words: `OTHERS` by `!SOLID_STOPS[c].clips`. No line of `src/sim/rider/` moves: it reads `clipWalls`. Until B's line rides beside them these words are red by those three.
- F, `src/scenes/level/wall-clip.ts` l.95 reads `solid.class !== 'wall'` by hand: the picture of a clipped mark is not cut at a gate until it reads `clipsMark(solid)`; its test `tests/scenes/level/wall-clip.test.ts` l.93, l.286 holds a gate as cutting nothing (green today, for the scene reads its own).
- D, the three shot readers that read the class `'wall'` by hand (`src/sim/enemies/play.ts`, `shards.ts`, `skirmisher.ts`): `stopsShot(solid)`.

How it is held: `tests/sim/contract/gate.test.ts` (6 tests; red first by tsc, 16 errors with no such words): the row, the passer, the clip by the table for every class, the key (none where the field says nothing; the field's own list and order). `tests/sim/integration/gates.ts` (`gateFaults`) and `gates.test.ts` (3 tests, 1 todo): a gate made by hand as the contract words it has no fault and its side is whole by the walls' reading; 12 controls, each a named fault; every level of the first land on the real field (no gate handed on yet: the field's rev).

### Two keys of a fight for t39: `BossFight.openIds`, `BossFight.clearAt` (Dec 4, 2026, 1:57 AM MT; the lead's yes of 1:29 AM MT and order of 1:41 AM MT)

Both are optional, laid with their lines of the plan. `openIds` is written by the boss module since the boss builder's rev of Dec 9, 2026 (`src/sim/boss/index.ts`, tellOpen; his `29f34c81`); `clearAt` is written by the lords' frame (`src/sim/boss/lords/frame.ts`, beside `warningUntil`); the boss module keeps the tick in its `own`.

- `BossFight.openIds?: number[]` (J's question 1 of 1:22 AM MT): the second bodies of the fight on which a hit takes an opening's bonus, by Enemy id, in id order: every body of the one bar but the first that stands open, whichever opened it, its own stagger or the loop's opening with the first, as the Hammer Warden stands (the boss builder's pick with the lead's yes of Dec 9, 2026, 12:29 PM MT; the plan's l.81 and l.82 name the struck warden alone). The plan: game-plan/boss-cards/LA6-ashen-citadel.md l.82 "earn a 1.5 s open punish window on the stunned warden", l.240 "stuns the struck warden open" (`warden.crossfire_open_s`); ENEMIES-bosses.md l.98 (the twins' one bar). Absent = none, never an empty list. `open` stays the loop's opening and the body of `enemyId`; this list is the bodies open beside it, never the first body, and a body may stand in it whether `open` is true or false. Writer: the boss module (J), at the tick's end. Reader: the scene, which flags each body in it as it flags `enemyId` while `open` is true (src/scenes/level/model.ts flags the body of `enemyId` alone today).
- `BossFight.clearAt?: Tick` (the enemies' ask): the tick the field clears in the fight's warning. The plan: game-plan/ENEMIES-bosses.md l.67 "At 1.0 s into the warning every ordinary enemy on the screen dies at once (lead ruling LR33)" (`boss_warning_field_clears_at_s`); ENEMIES-lords.md l.26, a lord's. Written where the fight is made, beside `warningUntil`, and never moved after. Absent = not told: the reader counts back from `warningUntil` as before. Writers: the boss module and the lords' frame, each of which keeps the tick in its `own` today (`own.clearAt`). Reader: the enemies (D), for what must be ready by the clearing.
- Both are hashed with the fight (the hash takes the fight whole): a fight hashes anew on the tick a writer first writes one. STATED: `clearAt` will move the hash of every stored ride that reaches a boss's warning, on the rev of the writer and not on this one; the writer's rev makes replays/ and judged/ anew by the rule of a landing-made file.
- Held by `tests/sim/contract/boss-open-ids.test.ts` and `tests/sim/contract/boss-clear-at.test.ts` (2 tests each; red first by tsc: 7 errors TS2339 each with no such key).

### The HUD's parts over the field: `ViewSize.hudOver`, `hudOverGround` (Dec 4, 2026, 3:47 AM MT; R82, the manager's BUILD-44, 2; the lead's rulings of 3:35 and 3:41 AM MT; the enemies' Q1)

`game-plan/ENEMIES-behaviours.md` l.37: "Attack attempts blocked by walls, obscured by UI, or denied room do not enter wind-up." The top strip was the only UI the rules knew (`hudTop`). The parts that stand over the field under it (the row of weapon slots, the row of relic slots) now reach the rules by the same road, so a guard asks them and types no number.

- `HudRect = { part, x, y, w, h }` (`types.ts`): one part as one rectangle of the window; `x`, `y` its upper left corner from the window's upper left corner, y down the screen. `part` is the screens' name (`weapons`, `relics` today; the screens may add one).
- `ViewSize.hudOver?: HudRect[]` in L at 1.00x (so on `RunStart.view`); the input `view` carries `hudOver?` in thousandths of L; the loop writes `state.view.base.hudOver` (`setViewBase(state, w, h, hudTop, hudOver?)`). Absent or empty: the key is not there. The window is told whole: an input `view` without the list takes it away. A window with no such part leaves the key off on the start too: the start is hashed as it is handed (`state.meta.start`).
- `hudOverGround(state)` (`state.ts`): the same rectangles on the ground now, each from the upper left corner of the rectangle shown, place and sides times the zoom that stands. A list of its own on every asking. The top strip is no member: `hudTop` stays the strip's one source, and a reader that wants both reads both.
- The hash, rule 6: a base with the list is hashed whole; with none it is hashed as before, so no hash of a run made before the word moves.
- PICK (`types.ts`, HudRect; ENEMIES-behaviours.md l.37 names no part): only what stands for the whole run is handed; a part that lies over the field for a time is not. To undo: the screens add the part under its own name.
- Who does what: the screens fill it in `src/app/core.ts` beside `hudTop` (the start and every input `view`, sent when it changes; the Text size moves it); the enemies' guard reads `hudOverGround`. The three revs ride ONE trial (t39).

### The land's rule at a giant's inherited attack (Dec 4, 2026, 6:00 AM MT; R89, the lead's ruling of 4:50 AM MT; for the trial after t39)

`game-plan/ENEMIES-behaviours.md` l.159 (and the same line of every inherited giant card): "If this body carries a land rule, apply it to this attack as on its regular (LR74), including Fae Glamour for the Giant Gloam Hound (LR55)"; `ENEMIES-bosses.md` l.612 names the giants that carry one. A giant is the boss's body and the land rules live with the enemies; the boss imports nothing of `src/sim/enemies`. The seam is four optional calls of `EnemiesModule` (`modules.ts`), each with the boss's own body:

| Call | Asked by the boss | The answer |
|---|---|---|
| `landRuleAim?(state, ctx, body, card, plain)` | where the body takes the aim of its inherited card, before its lane, its place and its way out | `plain` where no rule has a say, a unit bearing of a rule's own, or null: the card does not begin on this tick |
| `landRuleStart?(state, ctx, body, ready)` | once the card is ready but for where the feet stand, the place and the way out; `ready()` gives the card's own shapes (`LaidShape[]`) from `body.pos` as it stands when called, or null | one of `LAND_RULE_STARTS`: `none` (go on as ever), `wait` (no card begins on this tick, the body moves as ever), `step` (a rule took the place and began a step: nothing more on this tick) |
| `landRuleCarry?(state, ctx, body)` | once a tick for a body between its cards, from the tick after a `step` | true while the step carries the body: the rule moved it, the boss runs nothing of its own for it and it gives no touch; false, and the card is tried from where the body stands, with its full tell |
| `landRuleEnded?(state, ctx, body, end)` | once for each completed inherited attack, where the card's last strike is over; `end` is a `LandRuleEnd` (`at`, `dir`, `card`, `blocked`) | nothing: the rules that follow an attack's end lay their effect from it |

The stub holds none of the four, and a caller that finds none goes on as ever. The enemies' side fills them (the enemies' builder for the module's door and the rules it owns, the land rules' agents for theirs); the boss calls them; each side red first. One pick, marked in `modules.ts`: the plan names no moment and the ruling names "start and strike"; the four moments are those a regular's own card has with a land rule, so that a rule is written once for both. The test of the contract's part: `tests/sim/contract/land-rule-seam.test.ts` (the three words, the guarded reading, a filled module reached through `ctx.modules`, and that no file under `src/sim/boss` names the enemies' folder in an import).

### The form of a call's entry marks: `EntryMarks.form` (Dec 9, 2026; the marks' painter's ask of 6:30 PM MT, his A5 of the keeper's row O2238, sent on by the lead's mp36)

- WHY: `game-plan/boss-cards/LA7-gloaming-glade.md` l.159, "Entry marks drawn as dashed grey rings of tiny toadstools", and l.214, "six dashed grey entry marks, drawn as tiny toadstool rings": one land's cards name a form for their entry marks, and no word of the marks said which form a call's marks are of.
- THE KEY (`types.ts`, on `EntryMarks`): `form?: string`, an open word the boss module gives and lists, written with the marks and the same for the whole call. Absent: the plain mark. The picture alone reads it; no rule reads it.
- THE GUARD (`state.ts`, `entryMarksStray`): true also when the marks name a form that is no word of one letter or more. The bed asks it of every fight of every ride, as before.
- PICK (`types.ts`, at `EntryMarks`; the plan names one land's form and no list of forms): an open word, as `FightGround.kind` is. To undo: a closed list and one clause of `entryMarksStray`.
- WHAT MOVES: nothing by this cut. No boss module says the word yet, and marks without it hash as before the key. It is hashed with the marks, so a ride with a call of land 7 moves from the commit of the boss module that first says it. `src/data/MANIFEST.json` does not move.
- Who: the boss module of the land whose card names a form writes it; the scene carries it to the item of the look `entry` as `WorldItem.entryForm?: string` (`src/contracts/world.ts`, right behind `boltGround`; the lead's yes and lend in his ct38 of Dec 9, 2026, 7:35 PM MT; a field of its own, since the item's `form` holds the mark's phase; held by `tests/sim/contract/world-entry-form.test.ts`, 5 tests, red first 2 of 5 and tsc 6 lines on `0af75f00`); the marks' painter reads it.
- Held by `tests/sim/contract/entry-marks.test.ts` (5 tests more, 11). Red first: 3 failed of 11 and tsc red on 2 lines on `de50333c`.

### The beat a mark strikes on: `Hazard.strikeBeat` and `WorldItem.strikeBeat` (Dec 9, 2026; row O2229 of work/OWED.md; the lead's yes and lend of `src/contracts/world.ts` in his ct38 of 7:35 PM MT)

- WHY: `game-plan/ENEMIES-lords.md` l.697, "Opposite corners pair by beat"; l.698, "one bar for the first opposite pair, two slotted bars for the second"; l.542, "one notch on the first and two on the second". The sign of a beat counts it, and no word of a mark said on which beat it strikes: the Dawn Archon's file writes `own.part` ('first', 'second'), a key of its own bag that no picture may read.
- THE RULES' KEY (`types.ts`, on `Hazard`, behind `figures`): `strikeBeat?: number`, a whole number, one or more: 1 on the marks of a card that go live first, 2 on those that go live second. Written by its maker once, on the tick it lays the mark. For the picture alone: no reader of the rules reads it, and a mark goes live when its maker moves its phase, as before.
- THE GUARD (`state.ts`): `strikeBeatStrays(hazard)`, true for a beat that is no whole number of one or more; the bed asks it of every hazard of every ride.
- THE PICTURE'S WORD (`src/contracts/world.ts`, behind `board`): `strikeBeat?: number`, kinds hazard and warning, the hazard's own number handed on unchanged.
- PICK (`types.ts`): a number that counts the beat, not a word; the name `strikeBeat`, since a beat of the events (`attackBeat`) is a word of an attack's course. To undo: a closed list of words and one clause of `strikeBeatStrays`.
- WHAT MOVES: nothing by this cut. No maker writes the key yet, and a mark without it hashes as before. It is hashed where given, so a ride of a card that says it moves from the commit of the maker that first writes it. `src/data/MANIFEST.json` does not move. `types.ts` keeps its 2,398 lines: the comment over `Hazard.seen` is wrapped wider, no word of it changed, so `figures` and `seen` stand on l.1615 and l.1642 as before.
- Who: the maker of a card of more than one beat writes it (the lords' builder's, for R4 Marble Sentence, beside or in the place of `own.part`); the scene hands it on; the marks' painter reads it.
- Held by `tests/sim/contract/hazard-strike-beat.test.ts` (10 tests). Red first: 8 failed of 10 and tsc red on 15 lines on `15f3c9d3`.

### The helpers a giant calls, told to the land's rule: `landRuleCalled` (Dec 9, 2026; the boss' builder's ask of 5:55 PM MT by the lead's bb15; the keeper's row O2391)

`game-plan/boss-cards/LA8-dawnreach-terrace.md` l.219 (the Giant Marble Acolyte's Warcry Rally): "Called Acolytes: they carry the land rule as their regular does"; l.220: "as do the files of the Acolytes it calls". Nothing told the land's rule who was born of a giant's call. One optional call more of `EnemiesModule` (`modules.ts`), of the family of the four above:

| Call | Said by the boss | The answer |
|---|---|---|
| `landRuleCalled?(state, ctx, body, born)` | once a call, on the tick the helpers are born and after the last of them is born; `body` is the giant, `born` the helpers of that call in the order born (`readonly Enemy[]`), each in `state.enemies` already. A call that bears none tells nothing | nothing: what a rule makes of the helpers (a file's word in a helper's `ai`) is the rule's |

The stub holds none, and a caller that finds none goes on as ever. The boss' builder calls it (`src/sim/boss/index.ts`, `callHelpers`; his `742e171d` reads it guarded until this stands under his head); the enemies' side fills it (the Land 8 team for Geometric Formation). One pick, marked in `modules.ts`: the plan names no moment at which the rule learns of the called; one telling for a call, after its last birth. WHAT MOVES: nothing by this cut; no key of the state, no hash; `src/data/MANIFEST.json` does not move. Held by `tests/sim/contract/land-rule-called.test.ts` (5 tests). Red first: 3 failed of 5 and tsc red on 11 lines on `f5077ed7`.

### `eventNotHeld`'s third why: `noRoom` (Dec 4, 2026, 6:19 AM MT; the enemies' ask of 6:16 AM MT on the manager's BUILD-47 (b), O1041)

"An event with room for none waits unsaid in its window, as one with no place does (BUILD-40 1 (b)), and is counted not held, under a name of its own, if the window closes." `NOT_HELD_WHYS` (`events.ts`) holds a third word, `noRoom`: the event's window closed with no room under the event's cap for one body of it. The director sends it once for an event, on the tick the window closes, on an open level as on a walled one. So the row's old line "On an open level none is sent" now reads: neither `noPlace` nor `walled` is sent on an open level; `noRoom` can be. No key of State, no step, no hash rule moves.

The bed's reader (`tests/sim/integration/events-held.ts`, `heldFaults`) follows: an event not held for no room is no fault on any level; the walls' two whys stay a fault each on an open level; on a walled level the gold runner's why stays `walled`, and `noRoom` said of him there is a fault. Red first: tsc 1 error (the closed list), 4 tests failed of the two files.

### The tray's foot: `ViewSize.hudTray`, `hudFoot` (Dec 4, 2026, 11:36 AM MT; R96, the lead's order of 8:58 AM MT; the name is the screens' pick of 9:02 AM MT; the shape agreed by mail with the rider and field agent, 9:14 AM MT, and the screens' builder, 9:17 AM MT)

"ONE OPTIONAL NUMBER more on the run's start view and on the input view: the tray's foot where it hangs lower than the strip's foot." The top strip's foot (`hudTop`) was the one height of the HUD the rules knew; where the rows of slots hang lower, their foot now reaches the rules by the same road.

- `ViewSize.hudTray?: number` in L at 1.00x, measured from the window's top (so on `RunStart.view`); the input `view` carries `hudTray?` in thousandths of L, whole; the loop writes `state.view.base.hudTray` (`setViewBase(state, w, h, hudTop, hudOver?, hudTray?)`).
- It is a tray only where it is greater than `hudTop`. Absent is the one way to say none (never 0). A number at or under the strip's foot is taken as none: the key is not there. The window is told whole: an input `view` without it takes it away.
- `hudFoot(state)` (`state.ts`): `base.hudTray` where there is one, else `base.hudTop`; in L at 1.00x. It reads `state.view.base` alone, no zoom and no place of the view; a reader lays it under the view's top times the zoom that stands, as it does the strip.
- The hash, rule 6: a base with the tray is hashed, with a strip of 0 and no part beside it too; with none it is hashed as before. So the hash of a ride made anew carries the number where its window sends it, and only there; no hash of a ride made before the word moves. (The start is hashed as it is handed, `state.meta.start`: a start that names a tray is another start.)
- It is a second saying of `hudOver`: the lowest foot of the parts `weapons` and `relics` (MEASURED by the screens' builder, Dec 4, 9:52 AM MT: equal in the four reference windows at the three Text sizes). The screens reckon both from one layout; a reader of the foot reads `hudFoot` alone.
- Held by `tests/sim/contract/hud-tray.test.ts` (11 tests) and `tests/sim/loop/view-tray.test.ts` (3 tests); red first by tsc: 15 lines of the two files with no such word.
- Who does what: the screens fill it in the start and every input `view`, beside `hudTop` and `hudOver`; the rider and field agent's camera reads `hudFoot`.

### The room a summon has promised: `EnemiesModule.promisedBirths` (Dec 4, 2026, 11:37 AM MT; R97, the lead's order of 9:16 AM MT; the manager's BUILD-53, point 10 (b); the enemies' builder's yes of 9:54 AM MT)

"THE PROMISE IS OF THE BIRTH: the count told is the count born (told places count as taken from the tell on)." The director holds, under its caps, the room of the bodies a cast has told and not yet borne. Its stand-in read the casters' own bags (`e.ai['births']`); the word takes that reading's place, so the director reads no bag of a body and imports nothing of the enemies' folder.

- `promisedBirths?(state: State): number` on `EnemiesModule` (`modules.ts`): one for each place a cast has told, from the tick of its tell to the tick of its birth. Reads only.
- A promise is dropped, and the count falls on that tick: when the body is born, when its caster is gone, when the caster ends the cast itself.
- Optional; absent is 0. The stub holds none.
- Held by `tests/sim/contract/enemies-promised.test.ts` (3 tests; red first by tsc: 5 lines with no such word). The clauses of the count itself (the tell, the birth, the drop) are the enemies' to hold, on their own casts; the director's two caps are the director's.
- Who does what: the enemies fill it; the director moves its stand-in to it, red first, once the word is on a main.

### A blow that is told and not yet laid: `EnemiesModule.toldBlows` (Dec 7, 2026, 7:36 PM MT; the lead's order of 7:19 PM MT on his ruling of 7:14 PM MT; the signature as the boss builder read it by mail at 7:19 PM MT)

The boss's way-out check counts a guard's blow to come from the first frame of its tell (`ENEMIES-behaviours.md` l.37 and l.39, `ENEMIES-bosses.md` l.144 and l.485). A regular's card that lays no mark in its tell (a Hook, a Cut-in, a Shield Shove) lays its hazard only when the tell ends, so a check that reads `state.hazards` alone does not see it. The word says it before it is laid, so the boss reads no bag of a body's `ai`.

- `toldBlows?(state: State, ctx: Ctx): readonly ToldBlow[]` on `EnemiesModule` and `ToldBlow { ownerId, shape, liveAt, endAt }` (`modules.ts`): for each body of the enemies' (not gone, no part) that stands in the tell of a card whose strike will lay a hurting hazard not yet in `state.hazards`, the very hazard that strike will lay: its maker (`Hazard.ownerId`), its shape, its `liveAt` and its `endAt`.
- Not in it: a body that moves, strikes or recovers; a body whose card lays its mark in the tell (that hazard stands in the list in the phase `tell`, and an entry would count it twice); a tell that lays nothing that hurts. No such body: an empty list.
- What befalls a body in its tell (`ENEMIES-behaviours.md` l.28): one that dies has no entry from that step; one that is frozen keeps its entry, with `liveAt` and `endAt` as the strike will then be laid, the thaw counted in by `Enemy.stunUntil` from after the enemies' move of the tick it is asked on (the enemies' word of 7:38 PM MT; it holds while no later hand moves `stunUntil`); one that is stunned is read as a frozen one, for a stun and a Freeze are that one clock (his word of 8:03 PM MT); a flinch, a hit or a root changes no entry.
- The cards in it, as the enemies name them: the Hook, the Cut-in, the Shield Shove; the Plunderer's Back Kick and the Splitter's Shell Snap of a body they lay no mark for; the Skirmisher's Single Bolt, the Fan Shot that the elite of a Skirmisher's body plays, and the Toad's Acid Glob (the elite of a shooting body is played by the Skirmisher's hand and has entries; the hands of the enemies' folder `elites/` say none: his word of 10:59 PM MT). Two shapes are wider than the hazard's after the move of its first live tick: a lane (the Cut-in) is the card's whole lane as laid; a shot is one entry a ray, the whole ground the ray's shot crosses, so one `ownerId` may stand more than once.
- Reads only; draws no stream; asked twice on one tick it answers the same. Optional; absent is an empty list. The stub holds none.
- Held by `tests/sim/contract/enemies-told-blows.test.ts` (4 tests; red first by tsc: 7 lines with no such word). The clauses of the list itself (who is in it, the three of l.28, each against the hazard that is laid in the end) are the enemies' to hold on their own cards; the reading of it in the way-out check is the boss's.
- Who does what: the enemies fill it; the boss reads it guarded (`blowsOf`), leaving out an entry whose `ownerId` is the fight's own body.

### A told facing side: the input `face`, `Rider.faceTold` (Dec 4, 2026, 11:49 AM MT; R101, the lead's order of 9:56 AM MT; the screens' builder's yes of 11:39 AM MT to the shape and the names)

`game-plan/GAME-PLAN-systems.md` l.93 (D4): "Option, off by default: on a computer or controller, the mouse or right stick sets the facing for forward weapons only. Everything else still aims itself. When the right stick is let go, facing follows the riding direction again." The settings are `mouse_control_mode` = `face` and `right_stick_facing` (`GAME-PLAN-settings.md` l.49, l.51, l.279). Both ride ONE input.

- `{ type: 'face'; side?: 1 | -1 }` (`inputs.ts`): 1 right, -1 left, as `rider.facing`. No `side` takes the told side away; absent is the one way to say none. Logged when it changes, as `steer`. A world input (`WORLD_INPUTS`), stored at once under a closed gate too.
- `state.rider.faceTold?: 1 | -1` (`types.ts`): written by the loop alone (`setFaceTold` of `state.ts`); the key is absent where none is told. No new call of the `RiderModule`.
- The hash: a ride that never tells holds no key, so no hash of a ride made before the word moves; a ride made anew carries the side in its log and, while one stands, in its state.
- R102, the rider's: step 5 sets `rider.facing` to `faceTold` where it stands, and to the riding direction as before where it is absent. `rider.facing` stays the one facing every reader reads.
- The page's (the screens'): which side a pointer or a stick tells, after the device's own settings and its dead zone; it sends `face` only while one of the two options is on, and the taking away when it goes off. The rules read no option for it; that one mouse never has two jobs (D4) stays the settings'.
- Held by `tests/sim/loop/face.test.ts` (7 tests; red first by tsc: 19 lines with no such word).

### What cuts a mark's paint: `WorldItem.paintCut` (Dec 4, 2026, 11:58 AM MT; R95, the lead's order of 8:53 AM MT, its yes and its lending of `src/contracts/world.ts` by name of 11:51 AM MT; the marks' painter's yes of 11:50 AM MT; the scene's three clauses of 11:56 AM MT)

`game-plan/BALANCE-feel.md` l.189: a mark is painted as "the card's shape grown outward by `mark_paint_outset_L` on every side, as a true offset (round corners) ... Clipping at walls is done after growing". `cut` says what the walls leave of the rules' own shape; a painter of the grown shape could not stop its paint at a wall without knowing a wall of the state. The word is in `src/contracts/world.ts`, on the items of kinds hazard and warning, right under `hole`.

- `paintCut?: { ring?: {x, y, r}; boxes?: readonly {x, y, x2, y2, size, size2, angle}[]; wedges?: readonly {from, to, r}[] }`, every part optional; absent = nothing cuts the paint.
- `ring`: the ring wall's inner face as the rules hold it (`state.boss.ring`), while a ring stands locked.
- `boxes`: the solids of `clipWalls` alone (a map's wall, a gate as the wall), each said with all of `hole`'s fields by `hole`'s habit; on a mark of any shape, with the hazard's clip or without. What is cut is the wall's true body, the capsule of its spine and `size`, round ends included (the marks' painter's saying of 12:01 PM MT); `size2` and `angle` say the box that holds it.
- `wedges`: only on a hazard that carries the clip and has a `clipCentre`: the walls' shadow alone, once round for every such shape, a narrow sector too (here they part from `cut`), each `r` the way's reach to the first wall, at most `size` + `mark_paint_outset_L`. An empty list: nothing is painted.
- What the scene may list: what cuts is never left out; what lies clear of the circle about the grown mark is never listed; a ring or a box between the two that cuts nothing may be listed.
- The rule a painter reads: painted = in the grown mark, inside `ring`, in a wedge where wedges stand, in no box's body, not in `hole`. Each part takes away; none adds ground.
- Who does what: the scene fills it; the marks' painter reads it and reads `cut` no more; `cut` stays for the scene's stand-in.
- Held by `tests/sim/contract/world-paint-cut.test.ts` (8 tests: the form and a painter's reading of the rule; red first by tsc: 20 lines with no such word).

### A status item's two ticks: `stateSince`, `until` on kind status (Dec 4, 2026, 11:58 AM MT; R104, the scene's ask of 11:10 AM MT and its sentence of 11:56 AM MT; the lead's lending of 11:51 AM MT)

One paragraph of the doc over `WorldItem.state` in `src/contracts/world.ts`; no type moves. On the look `frozen` alone, `stateSince` is the first tick the scene saw 'frozen' in the body's `Enemy.shown` in this hold and `until` is the body's `Enemy.stunUntil`; on the look `thaw`, `stateSince` is the first tick 'frozen' is gone and there is no `until`; no `state` and no `card` on any status item. The scene builds the two ticks and the look `thaw` on its item, red first, after the trial. No test of mine holds a doc line: the scene's own test of its item does.

### The knight's health held from mending by time: `BossFight.regenHeld`, `isRegenHeld` (Dec 4, 2026, 12:46 PM MT; R110, the lead's orders of 12:24 and 12:30 PM MT on the manager's BUILD-57, ruled in Brandon's place)

"IN F3'S WAIT THE KNIGHT'S HEALTH DOES NOT MEND BY TIME, from the end of F3's strike until the tick he stands inside. Nothing else of his changes" (the lead's mail of 12:17 PM MT; `work/manager/BUILD-57.md` is not on the head yet, so its letter is STATED here, not read). `game-plan/ENEMIES-lords.md` l.411: "No following tell until the rider stands inside".

- `state.boss.regenHeld?: true` (`types.ts`, `BossFight`): a presence and no more, no id and no count; absent = none, never `false`. On the fight, so that a fight that ends takes it with it.
- Who writes: the lords alone, at the end of F3's strike while the knight is outside; taken away on the tick he stands inside, at a Rise again and at every end of the fight.
- Who reads: the rider in `rider.regen` through `isRegenHeld(state)` (`state.ts`): what mends by time alone (`stats.regenPerS`) mends nothing while it stands. A heal that is no time's is paid as before.
- The hash: a ride with no lord holds no key and moves no hash.
- Held by `tests/sim/contract/boss-regen-held.test.ts` (3 tests; red first by tsc).

### A lord's gate ends the Bleed and the Burn: `WeaponsModule.endDots` (Dec 4, 2026, 12:46 PM MT; R111, the weapons' builder's row of 12:27 PM MT with the lords' builder's yes; the manager's BUILD-57, question 4)

`game-plan/ENEMIES-lords.md` l.38: "Stop damage at the gate and discard excess; cancel every tell, strike, pool, helper and old-phase damage over time on the lord."

- `endDots?(state: State, ctx: Ctx, enemyId: number): void` (`modules.ts`, beside `freeze?`): every Bleed and every Burn on the body ends now; no tick of them is paid after the call; `burning` goes with the Burn; nothing else ends; no event; safe from inside `boss.damage` while the weapons' tick loop runs; a body gone or unknown is passed by.
- Who fills it: the weapons. Who calls it: the lords' frame, twice: in its gate (`gate()`), and at the take-up of a lord's fight (`lordResumed()`, row O158; the lead's pr279 of Dec 13, 2026, 3:39 AM MT), where a lord started anew carries no status of the old fight. A second call changes nothing the first left. No other caller is opened: a third is a new row.
- Optional: no stub, no state field, no hashed key; absent = nothing ends, as before.
- Held by `tests/sim/contract/weapons-end-dots.test.ts` (4 tests; the first 3 red first by tsc: 17 lines for the two words together; the fourth, row O3587, holds the second call with the real weapons).

### The place a foe's blow came from: `enemyHit.from` (Dec 4, 2026, 1:23 PM MT; R113, the lead's order of 1:09 PM MT; the scene's line of 1:09 PM MT)

The event named the struck body's `pos` alone, so the scene turned every spark of a foe's blast one way (its `NO_BLOW_ANGLE`, a pick of its own). The request has held the place since contract 2 (`EnemyHit.from`, `modules.ts`).

- `from?: Vec` on the event `enemyHit` (`events.ts`): on a hit that says `source: 'enemy'` alone, the middle of the blast or of the body that dealt it on the tick of the hit, in L on the state's ground, as `pos` is; a place of the event's own, never the request's object.
- Absent when the hit has no place of its own, and on every hit whose source is not an enemy, whatever its request holds: no event of the knight's hits moves.
- Who fills it: whoever lands the hit (`enemies.damage`, `boss.damage`: copied from the request; the enemies' own sender for a body that hurt another: its place). Who reads it: the scene (the spark's way, atan2 of `pos` less `from`).
- Held by `tests/sim/contract/enemy-hit-from.test.ts` (2 tests; red first by tsc: 6 lines with no such word).

### Three doc lines, no type moved (Dec 4, 2026, 1:23 PM MT; the lead's mails of 1:09 and 1:14 PM MT, `src/contracts/world.ts` lent by name)

- R106, `WorldItem.bounds`: the ground's item and a gate's (look `gate`) carry the state's `field.bounds` as a wall's does; held by the scene's `tests/scenes/level/ground-bounds.test.ts` (on its `e450684b`).
- R105, `WorldFlags.stunned`: a dead body's item keeps the bit where the body showed 'frozen' at the last tick the scene saw it alive; held by the scene's `tests/scenes/level/dead-frozen.test.ts`.
- A body that flies (the scene's row for BUILD-57 9 (e), its pick `flies?: true`): NO NEW WORD. One stands since contract 3: `Enemy.pose` is 'air' for "a Flier, a boss aloft" (E3, `types.ts`), written by the body's owner, absent = the ground; the enemies write it (`src/sim/enemies/index.ts`, setPose). The comment at the head of `solids.ts` that said the contract's Enemy holds no word for a flier (a PICK of contract 2) is brought in line: that pick ended with E3. A fault found beside it, not the contract's to mend: no line of `src/sim/boss` writes `pose` on a body (the Skylord aloft holds it in its own bag, `own.air`), so a boss aloft does not say 'air' today.

### A tick of a status is no blow, and who sends `enemyHit`: comments only (Dec 4, 2026, 3:27 PM MT; the lead's order in the landing mail of 2:39 PM MT)

No type and no line of code moves; the sentences that the manager's letters overturned are brought in line, and three docs gain their plan lines.

- BUILD-55, point 5 (`work/manager/BUILD-55.md` l.39) and BUILD-57, point 3 (`BUILD-57.md` l.20) overturn E12's "a tick of it deals nothing (enemies.damage turns it away)". Three comments say the rule now: `SharedStatus` (`types.ts`), `EnemiesModule.damage` and `BossModule.damage` (`modules.ts`), and the sender's line over `enemyHit` (`events.ts`). A blow on a body that is not to be hit is turned away by `enemies.damage`, as ever; a tick (`EnemyHit.kind` 'status') pays wherever the plan does not call the body invulnerable, unhittable or gone, and where it pays it is told as every hit that lands.
- Who answers for which body: the enemies for their own (built: `tests/sim/enemies/under-ground-death.test.ts`, `tests/sim/weapons/under_ground.test.ts`); the boss for its own, by the state the body is in (row R117, not built on this tree: the enemies turn such a tick away still); a part's owner reads the hit's kind where its card counts hits (BUILD-57, point 4).
- R117 asks NO NEW WORD of the contract: the hit's `kind` is the whole of it. It does end one sentence, now rewritten: "boss.damage is never asked for such a body" holds for a gone body and for a blow; by a tick, and by a tick alone, `boss.damage` may be asked for an untargetable body of its own.
- H13's sentence over `enemyHit`: the module that owns the struck body sends it, once for each hit that lands, by whichever door the hit came in (`enemies.damage`, or the enemies' own door for a strike of one body on another: `tests/sim/enemies/hurt-hit.test.ts`).
- The plan lines of the letters: R97 (`promisedBirths`) names `BUILD-53.md` l.60 and l.58; R110 (`regenHeld`) `BUILD-57.md` l.16; R111 (`endDots`) `BUILD-57.md` l.35. BUILD-58 is not on this tree: nothing of it is cited.

### Whether a box touches a danger mark as painted: `WorldSink.markOver` (Dec 4, 2026, 4:05 PM MT; the lead's order of 3:33 PM MT; the mapper's row O1258)

- `markOver?(x0, y0, x1, y1): boolean` on `WorldSink` (`src/contracts/world.ts`, lent by the order's line): whether a box of the ground, in L, lesser corner first, touches an enemy danger mark of this picture as painted: R87's shape (the card's shape grown by `mark_paint_outset_L`), every item of the kind hazard from its tell until it is gone; not a drawn missile, not a warning. It reads only.
- Absent: the caller cannot say and falls back; it is never read as a no. No caller breaks: the word is optional, and `inMark` stands beside it unchanged (a place, with a missile's clear radius).
- PICK (`world.ts`, over the word; BALANCE-feel.md l.189): the answer is never false where paint lies in the box, and may be true where the grown shape is cut away (`hole`, `paintCut`).
- Who: the bodies' builder asks it for the ice's allowance; the scene's builder builds the sink's side (its row O1257). Held by `tests/sim/contract/world-mark-over.test.ts` (3 tests; red first by tsc: 9 lines with no such word).

### A picture that lies flat or stands, and the top of what stands by column: `FrameStand` (Dec 4, 2026, 4:07 PM MT; the lead's order of 3:53 PM MT; the mapper's row O1259)

The scene lets a standing solid give way only where a thing lies behind what stands; it knew a picture's box alone (its sheet 45c). Two words of a frame's record in a pack, named as the scene asked and the floors' builder said yes to:

- `lies: 'flat' | 'stands'`: a picture painted on the ground (a shadow, a footing), or one that stands up.
- `top?: readonly number[]`: on a standing frame, K shares of the frame's height for K equal strips across its width, left to right, each where the hiding paint begins counted down from the top row (0 the top row, 1 none); where a strip's columns differ, never above the lowest of their tops: the top of the longest run of rows that hide in every column of the strip (the floors' builder's rule of 4:24 PM MT), 1 where no row does; K is the list's length. Absent on a flat frame.
- The type is `FrameStand` in `src/contracts/world.ts`; the frame is the frame as packed, in its own upright; shares alone, no length in L.
- NO NEW READER: one stands, `frameInfo(name)` of `src/world/sheets/pack.ts`, the same in node and in the browser. The two words are keys of the frame's own record, so `FrameInfo` gains `lies?` and `top?` (the sheets' builder's file; `Partial<FrameStand>` says it), and a record with no `lies` says nothing of its frame.
- Who: the floors' builder bakes them into `part.json` (what hides, the longest run, K and the rounding are its make script's); the packer carries them untouched; the scene reads them. Held here by `tests/sim/contract/world-frame-stand.test.ts` (3 tests; red first by tsc: 3 lines with no such type).

### A hazard's line, its maker, and the box of a body's pictures: `WorldItem.line`, `WorldItem.maker`, `WorldSink.laidBox` (Dec 4, 2026, 5:00 PM MT; R123, the lead's rulings of 4:36 and 4:57 PM MT and its order of 4:56 PM MT)

The scene lists a hazard's item a second time, after the last body's things and before the first health mark, so that the mark's pale edge is seen over a body that stands on it. Three words in `src/contracts/world.ts` (lent by the order), all optional:

- `line?: true` on `WorldItem`, kind hazard: on the SECOND listing alone. A painter paints of that item the pale edge alone (game-plan/GAME-PLAN-settings.md l.137). The second item is the first with this word: every field of the mark stands on it. Absent on the first listing and on every other kind; there is no false.
- `maker?: number` on `WorldItem`, kind hazard, on both listings: the id of the body that laid the mark (the rules' `Hazard.ownerId` where `Hazard.owner` is 'enemies' and a body made it), the `id` of that body's item of the kind enemy. Absent on a boss's mark and on a field's.
- `laidBox?(id: number): LaidBox | null` on `WorldSink`, after `markOver`: the box in L (`LaidBox`: `x0`, `y0` the lesser corner, `x1`, `y1` the greater) about every picture the view has laid so far in this picture for the body with that id: the sink's pictures alone, not the coded shadow. null where none was laid. Absent: the sink cannot say, and the marks' painter then lays NO line for an item with a `maker`. The box is the sink's own: read it, do not keep it.
- THE MAKER OF A MARK THAT STANDS (added Dec 4, 2026, 11:53 PM MT; the lead's ruling of 11:03 PM MT, O1347; the scene's builder's wording of 11:45 PM MT; `world.ts` lent at 11:53 PM MT for the sentence): for a body that a hazard's item listed in this picture names as its `maker`, once it has laid in this picture, `laidBox` answers the box about every picture laid for it in every picture since a mark of it first stood, each taken about the body's place of its own picture and set about its place of this one, grown and never shrunk while a mark of it stands; forgotten in the first picture that lists no mark of that body, and at a level's end. One box a body, not one a mark (the scene's builder's reading, marked in its own file). Every other body: this picture's box alone. `LaidBox` and the word's form do not move. True of the code from the scene's builder's `agent/scene-box` rev on, and lands with it.
- PICK (`world.ts`, over `line`; GAME-PLAN-settings.md l.137 names the pale edge and no way to say it of an item; the order: "Flag or field: your pick"): a field and not a bit of `WorldFlags`, whose values live twice (the scene and `FLAG` of `src/world/index.ts`).
- Who: the scene's builder lists the second item and builds the view's side of `laidBox`; the marks' painter paints the line. A painter of the kind hazard reads `line` from the rev that lists a second item, or it paints the whole mark twice. Held here by `tests/sim/contract/world-hazard-line.test.ts` (3 tests; red first by tsc: 14 lines with no such words) and `tests/sim/contract/world-laid-box.test.ts` (3 tests; red first by tsc: 11 lines with no such word).

### A frame's shape in one colour, made at the draw: `WorldSink.shapeOf` (Dec 4, 2026, 6:53 PM MT; the scene's builder's ask of 6:50 PM MT; the lead's ruling of 6:52 PM MT)

- `shapeOf?(frame, x, y, sx, sy, rot, colour, alpha, ax?, ay?, add?): void` on `WorldSink` (`src/contracts/world.ts`, lent by the ruling), after `picture`: the frame's own alpha in one colour, laid where and as `picture` lays the frame. The numbers are `picture`'s own in its order; the seventh is the colour, as `add` and `wash` name it.
- The name and the form are the scene's own, as it built them on its sink (`agent/scene-flash` `8edd9c24`, `src/scenes/level/table.ts`): no caller and no sink moves by the word.
- Absent: the sink cannot make it (a measuring sink; the sink that cuts a giving solid's picture), and the painter lays its stored flash frame by `picture`, as before.
- MENDED Dec 4, 2026, 11:53 PM MT (the lead's ruling of 11:12 PM MT; the bodies' builder's line of 11:45 PM MT; `world.ts` lent at 11:53 PM MT for the sentence): from the rev in which the flash frames the draw can make leave the packs, a sink without `shapeOf` is laid NO such flash. A body's painter lays a hit's white, a wash or a rim line by `shapeOf` of the plain frame alone and no pack holds a `flash-` frame for it; only the frames the sheets keep (an elite's travelling-head layers, `flash-head-`, `flash-nohead-`) go by `picture`. The sentence is true of the code from the bodies' builder's rev on, and lands with it.
- Who: the scene's builder builds the sink's side; the painters call it. Held here by `tests/sim/contract/world-shape-of.test.ts` (3 tests; red first by tsc: 7 lines with no such word).

### The tick of a rally's refresh on a linked body: `Enemy.rallyRefreshedAt` (Dec 4, 2026, 10:56 PM MT; R130, the lead's order of 9:58 PM MT; the mapper's row O1316)

The plan: `ENEMIES-behaviours.md` l.428 (Marching Rally, the elite War Banner: "At 1.50 s after release, one harmless bone pulse restores the next-Graze boost on each live link that has used it; any unused boost remains one. No new links, damage or stacked strength"), l.430 ("plus a single neutral refresh pulse on the shared aura layer"). The fault it answers: the Banner's `refreshAt` lives in its own bag (`src/sim/enemies/banner.ts`) and reaches no reader, so the scene and the effects painter cannot show the pulse.

- THE WORD (`types.ts`, `Enemy`, beside `rallyUntil`): `rallyRefreshedAt?: Tick`, the tick on which a rally's refresh last passed over this linked body. Optional; absent = no refresh has passed over this link. One word, no type more, no event, no call.
- WHO WRITES: the body's owner alone (the enemies' rules, the Banner's hand), on the tick of the refresh, on each live body linked to that Banner; deleted where `rallyUntil` is deleted (the link's end, the Banner's death). Not filled in this cut: the enemies' builder fills it in `src/sim/enemies/banner.ts`, red first, on the lead's order.
- WHO READS: the scene and the effects painter, for the pulse, from this tick for a length of their own. The rule (which boost was used, which is one again) stays in the enemies' bag and no reader reads it.
- PICK (l.428 and l.430 do not say whether a link whose boost was not used shows the pulse): the tick is written on every live link of the Banner, used or not, for the pulse is one and the aura is shared.
- IT IS A PART OF THE STATE: the hash moves with it. This cut moves no state (nobody writes the word yet); the rev that FILLS it moves the state of a level where an elite Banner refreshes, and the stored rides that hold one are made anew with that rev.

How it is held: `tests/sim/contract/rally-refreshed.test.ts` (4 tests; red first by tsc: 9 errors with no such word): absent on a spawned body and read guarded; written, the hash moves with it and with its tick and comes back when it is taken off; through a save whole beside `rallyUntil`; a tick and nothing else (tsc).

### The foot of the top HUD's row in the field: `ViewSize.hudRow`, `hudRowFoot` (Dec 5, 2026, 5:12 AM MT; O592, the lead's ruling of 3:53 AM MT: "the HUD row's height on the state is the contract's field (your name for it), the app fills it, the scene reads it for the coming cue's far end")

`hudTop` is the foot of the boss's block (the top row with the boss's bar under it): the camera's one number, told for the fight's kind of bar from the run's start. In the field no block hangs under the row, and the strip that stands is shorter; the scene could not hold the far end of a coming cue clear of it (`work/reports/scene_builder.md` l.2743, "A NEED"; `game-plan/BALANCE-feel.md` l.405, "the bottom of the top HUD strip"). The row's foot now reaches the state by `hudTop`'s own road.

- `ViewSize.hudRow?: number` in L at 1.00x, measured from the window's top (so on `RunStart.view`); the input `view` carries `hudRow?` in thousandths of L, whole; the loop writes `state.view.base.hudRow` (`setViewBase(state, w, h, hudTop, hudOver?, hudTray?, hudRow?)`).
- It is a row of its own only where its foot is above the block's: greater than 0 and less than `hudTop`. Absent is the one way to say none (never 0). A number at or under the block's foot, or with no strip told, is taken as none: the key is not there. The window is told whole: an input `view` without it takes it away.
- `hudRowFoot(state)` (`state.ts`): `base.hudRow` where there is one, else `base.hudTop`; in L at 1.00x. It reads `state.view.base` alone, no zoom and no place of the view; a reader lays it under the view's top times the zoom that stands. It never reads the tray, and `hudFoot` never reads the row. Whether the boss's block shows now is not said by it: a reader that draws under a fight's bar reads `base.hudTop`.
- PICK (`game-plan/BALANCE-feel.md` l.405 names one top strip and no second height of it for the field): a window that says no row is read as the block's foot, the deeper of the two, so a reader holds a thing clear of more of the window and never of less. To undo: the reader's else, one line of `state.ts`.
- The hash, rule 6: a base with the row is hashed; with none it is hashed as before. This cut moves no state and no hash (nobody sends the word yet). THE REV THAT FILLS IT MOVES THE STORED RIDES: the start is hashed as it is handed (`state.meta.start`), so a start that names a row is another start, and a ride whose window sends the row carries it in its view.
- No rule reads it. Who does what: the screens fill it in the start and in every input `view`, beside `hudTop`, `hudOver` and `hudTray` (their `hudRowShare` of `src/ui/hud-top.ts` is the same measure, STATED); the scene reads `hudRowFoot` for the coming cue's far end.
- Held by `tests/sim/contract/hud-row.test.ts` (13 tests) and `tests/sim/loop/view-row.test.ts` (3 tests); red first by tsc: 15 errors with no such word, and 11 of the 16 tests red under vitest.

### The one reader of the weapons' shapes: `state.shapes`, Fae Glamour's pop (Dec 5, 2026, 5:12 AM MT; O580 and O1419, the lead's yes of 3:19 AM MT: "The list is fit to be read by a rule; reword the two sentences to name the one reader and hold it by the scan test of src/sim/")

The contract said "No rule reads the list". One rule now does: the Fae Glamour copy is no body, so no weapon aims at it, and `game-plan/ENEMIES-behaviours.md` l.597 has "a swept rider weapon hitbox touching that circle" pop it. The land rules' builder's `weaponTouched` of `src/sim/enemies/glamour.ts` reads `state.shapes` for it.

- WHY THE LIST IS FIT: it is state and no picture's; `makeState` lays it empty and the hash's rule 9 hashes it whenever it holds a shape, so a save and a replay carry it. It is written whole at the end of step 7 and stands until the next step 7.
- WHAT THE READER MEETS: it reads in step 6, so it meets the list the weapons wrote on the tick before: one tick late, the same in every replay. A swing of one tick is still in the list when it reads. It writes nothing to the list.
- A FAULT THAT STANDS (the weapons' builder's word, by the land rules' builder's mail of Dec 5, 2026, 4:26 AM MT; STATED, not measured here): `WeaponShape.phase` says 'live' is "while it hits", and some 'live' shapes are pictures that hit nothing (a mutation line's pushed path, flash and searched circle; a thread of no width; a dive in flight). The record carries no word that says which shape hits, so the reader keeps guards of its own (`hitbox` of `glamour.ts`: a carried weapon's shape, a width, no flight of a named weapon). RULED by the lead, 4:39 AM MT, for the round after T47: no word more on the record; a reader of the weapons' own behind ONE door of the contract (the state and a shape in; is a hit box out), read by the glamour's rule and the land rules in place of their guesses. Nothing of it is built here.
- THE SENTENCE IS BOUND TO THE TREE by `tests/sim/contract/shapes-one-reader.test.ts` (6 tests): the weapons' frame is the one file of the rules that writes the list; the sentence of `WeaponShape` names one reader and the file is there; no file of `src/sim/` outside the contract names the list in its code but the writer and the reader the sentence names; the README's row W1 names the same reader. A second reader is named in the sentence before it reads. The scan sees `state.shapes`, `shapes` taken out of `state` by its braces and `['shapes']`; a rule that reads the list through a helper under another name is not seen.
- Red first: on `cb4eb02a` with the sentence as it was, 2 of the 6 red (the sentence names no reader; row W1 says no rule reads it); with the land rules' `glamour.ts` of `b1c2db72` laid over that tree, 3 of the 6 red (the third: a reader the sentence does not name); with the new sentence, 6 of 6 green both without that file's read and with it.

### An enemy's item says its aim: a sentence on `WorldItem.angle` (Dec 5, 2026, 5:12 AM MT; the lead's lending of `src/contracts/world.ts` by name of 4:45 AM MT; the scene's builder's words of 4:46 AM MT, written as sent)

- A comment alone; no type, no field and no state moved. For kind enemy, `angle` is the aim of the body's act (`EnemyAct.dir`) in radians on the state's ground, not mirrored by `facing`, standing in every state of an act; 0 where there is no act or the way has no length.
- The scene fills it (STATED: its rev `be19d5d4` on `agent/scene-t47`, not run here); the painters read it. No test of mine holds it: the sentence says what the scene's rev does, and the scene's tests are its holders.

### The reader of a weapon's shape: `WeaponsModule.shapeHits`, `shapeHits` (Dec 5, 2026, 7:11 AM MT; O580, the lead's ruling of 4:39 AM MT: "a READER behind a door of the contract ... state and shape in; is a hit box out, its module fills it, and the glamour's rule and the land rules read it in place of their three guesses; no module of the rules imports another")

- THE DOOR: `WeaponsModule.shapeHits?(state, shape): boolean` (`modules.ts`, beside `endDots`). True for a box of a rider's weapon that hits as it stands in `state.shapes`; a field between its beats stays true; false for a picture that hits nothing whatever its `phase` says, and for a shape in its tell or armed. The weapons fill it. It reads and writes nothing.
- THE ONE WAY TO IT: `shapeHits(state, ctx, shape)` (`shapes.ts`) = the door's answer where the weapons give one, else `shape.phase === 'live'`. A rule that is not the weapons' asks this and keeps no guess of its own.
- PICK (`game-plan/ENEMIES-behaviours.md` l.597 names "a swept rider weapon hitbox" and no way to know one where the weapons say nothing): an absent door reads as the word of `phase`. The weapons' builder's pick was true for every shape; told to it at 6:17 AM MT. To undo: the right side of the `??`.
- No state, no event, no hashed key. Not filled in this cut: the weapons fill the door and the land rules' builder asks `shapeHits` in place of `hitbox`'s guards of `glamour.ts`, each in its own rev.
- Held by `tests/sim/contract/weapons-shape-hits.test.ts` (5 tests).

### Two words more of a hazard's footprint: `patch`, `fuse` (Dec 5, 2026, 7:11 AM MT; the lead's rulings of 4:45 and 5:11 AM MT; the scene's builder's sentences of 6:06 and 6:23 AM MT)

- The scene's word is that the MAKER of a hazard writes them in `Hazard.mark.kind`, so they are words of the rules' list: both stand at the end of `DANGER_MARK_KINDS` (so in `HAZARD_MARK_KINDS`). `patch`: lingering ground printed as a disc; `fuse`: the Great Barrel's Landing ring (`game-plan/ENEMIES-bosses.md` l.409).
- PICK (the plan names the looks and no list of them; R71 leaves a danger word on a hazard with an effect unruled): both in the danger list; a patch that slows carries `patch` beside its effect. Whether a hazard can hurt is asked of `Hazard.effect`, never of the word. To undo: a third list.
- `patch` says the footprint and nothing of how it lands (the enemies' builder's word of 7:14 AM MT: the Lingering Bile and the Acid pool stay and land once, the Briar Snag slows and never lands): once or staying, with a group or its cast alone, all carry it.
- Nobody wrote either word in that cut. A mark is state: the rev of a maker that writes one moves the hash of the rides that hold such a hazard. SINCE (T53): written, and who writes it is said at the word in `types.ts` in the measured form (`WRITER of`, below).
- `tests/world/marks/footprints.test.ts` l.20 (the marks' painter's) is red at tsc on a tree that holds the two words without its two rows, as it was built to be: this rev stands on the marks' painter's sha that holds them.
- Held by `tests/sim/contract/mark-patch-fuse.test.ts` (5 tests).

### One word more of a hazard's footprint: `chevrons` (T50; Dec 5, 2026, 9:10 PM MT; the lead's row of 5:15 PM MT and his yes of 8:05 PM MT; agreed by the scene's builder and the marks' painter at 5:06 PM MT)

- `chevrons` stands at the end of `DANGER_MARK_KINDS` (so in `HAZARD_MARK_KINDS`): a lane whose tell is the plan's way A, travelling chevrons (`game-plan/ENEMIES-behaviours.md` l.48, l.131). It says the way of the tell and neither a count nor a fill: those are the painter's.
- Its maker writes it in place of `lane`, on the lanes the plan gives way A alone: the Quick Cut-in used by an elite, a giant, a boss or a lord (l.131, l.142, l.153), the elite's Charge lane (`ENEMIES-elites.md` l.86), the giant's Pounce Chain (`ENEMIES-bosses.md` l.638). A lane of way B (the Heavy Ram, a boss's Stampede lane) keeps `lane`; the Crow Sweep keeps `stampede`; the Breaker's charge (`ENEMIES-bosses.md` l.260) stays way B and carries no word in T50 (the lead's ruling of 8:05 PM MT).
- Such a lane no longer says `lane`: a reader that asks a mark whether it is a lane takes `chevrons` with it (`src/scenes/level/footprint.ts`, `CUT_BEHIND`: the scene's one line, in the round the word rides). No rule of `src/sim/` reads `kind === 'lane'` (STATED from a search of `src/sim/`: makers only).
- Nobody wrote it in that cut. A mark is state: the rev of a maker that writes it moves the hash of the rides that hold such a lane. SINCE (T53): written, and who writes it is said at the word in `types.ts` in the measured form (`WRITER of`, below).
- `tests/world/marks/footprints.test.ts` l.24 (the marks' painter's) is red at tsc on a tree that holds the word without its row, as it was built to be: this rev stands on the marks' painter's sha that holds the row.
- Held by `tests/sim/contract/mark-chevrons.test.ts` (5 tests).

### Two words more of a hazard's footprint, and the part that hurts: `sweep`, `sweep.against`, `WorldItem.part` (T52; Dec 6, 2026, 4:15 AM MT; the lead's ruling of 3:15 AM MT on the swept cone and his words of 3:29 and 3:59 AM MT; the marks' painter's lines R-SWEEP-1 and R-SWEEP-2 of 3:24, 3:48 and 4:00 AM MT)

- `sweep` and `sweep.against` stand in `DANGER_MARK_KINDS` right behind `cone`, whose swept kind they are (`chevrons` stays the list's last word): a cone whose tell a bright edge crosses (`game-plan/ENEMIES-lords.md` l.64, V1; l.108, V5). `sweep`: the edge crosses from `dir` less `halfAngle` to `dir` plus `halfAngle`, with the state's growing angle (clockwise on the screen), evenly with the tell's share; `sweep.against`: the reverse. The word says the way and nothing of the look.
- Its maker writes it by the turn his blade holds: `sweepWordOf(turn)` gives the word of a turn of 1 or -1, and `sweepTurnOf(kind)` gives a reader the turn of a word, 0 for every other word (`src/sim/contract/marks.ts`). `mark.shape` is the WHOLE fan as laid at the lock, `mark.from` the tell's first tick; neither moves in the strike, and the part that hurts on a live tick stays `Hazard.shape`.
- The picture's seam: `WorldItem.part?: { angle, arc }` (`src/contracts/world.ts`), the middle and the half angle of the part the blade has crossed so far, copied by the scene from the live `Hazard.shape` (`dir`, `halfAngle`) on LIVE items of the two words alone; absent in the tell and on every other item, and where it is absent on a live item a painter lays the strike as before the word. Nothing new is hashed but `Hazard.mark`.
- Nobody wrote the words in that cut: the lords' builder writes them in his own rev (`src/sim/boss/lords/cards.ts`, `fanCard`), and the hash of a ride that holds such a fan moves with it there. SINCE (T53): written, and who writes it is said at the word in `types.ts` in the measured form (`WRITER of`, below). On T52's joined head `fanCard` writes them where its measures say `edge` (`sweepCard`: V1 and V5). The swept cone's words ride since T52 (`src/sim/boss/lords/cards.ts` l.98), and the lead's look at its sheets is done (Dec 6, 2026, 10:17 AM MT, three of eight): the swept cone rides T53.
- `tests/world/marks/footprints.test.ts` l.29 (the marks' painter's) is red at tsc on a tree that holds the words without their rows, as it was built to be: this round's hand-in stands on the marks' painter's sha that rows them.
- Held by `tests/sim/contract/mark-sweep.test.ts` (11 tests). Red first: 7 of 11 and tsc red.
- The rule as a function: `sweepStrays(hazard)` (`src/sim/contract/marks.ts`) names what a hazard of the two words breaks: its mark's shape is a sector, the whole fan; on a live tick the shape that hurts is a sector from the fan's point between its two edges, of a half angle over nought, inside the whole fan (the angles read round the circle). In the tell the shape is not asked, and the side the part grows from is its maker's. The bed asks it of every hazard of every ride (`tests/sim/integration/bed.ts`, `stateFaults`). Held by `tests/sim/contract/mark-sweep-part.test.ts` (10 tests). Red first: 10 of 10 and tsc 1 line.

### The word `teeth` on a lane's telling, its bounds and its guard (T52; Dec 6, 2026, 5:29 AM MT; the lead's row of 5:23 AM MT, ruled on the marks' painter's sheets, MARKS 47b)

- The word: `teeth` in `DANGER_MARK_KINDS`, right behind `stampede` (`chevrons` stays the last). A lane in whose tell teeth stand (`game-plan/ENEMIES-lords.md` l.86, Castellan Vane's Pike Wall: "short iron teeth ticking upward inside it"). It says the dress of the tell and neither a count nor a look; the teeth run with the lane from its first end to its far end; the strike wears none, and the word stays on the mark, which is state.
- Its maker writes it in place of the lane's own word (`stampede` on the Pike Wall's two rows), as `chevrons` stands in place of `lane`; a lane without it is the lane it was. PICK (the row leaves name and field to the contract): a word of the list and no field of its own on the mark; to undo, take the word out.
- Bounds, as a function: `teethStrays(hazard, fight)` (`src/sim/contract/marks.ts`) names a mark of the word whose shape is no lane (neither a box nor a capsule), a hazard that is not the boss module's, and a fight that is no lord's (`BossFight.phases` not written, or no fight). The bed asks it of every hazard of every ride (`tests/sim/integration/bed.ts`, `stateFaults`).
- The guard that no maker but a lord's writes it yet: a scan of `src/sim` holds that no file outside `src/sim/contract/` and `src/sim/boss/lords/` names the word between quotes (`tests/sim/contract/mark-teeth.test.ts`, 16 tests).
- What a reader of `stampede` loses on the two rows: nothing a player sees. The edge's chevron reads a lord's lane by `Hazard.owner` (`src/ui/edge-marker.ts`, `bossLane`); the scene's cut behind a live lane (`src/scenes/level/footprint.ts`, `CUT_BEHIND`) has nothing to cut on rows that hurt whole on one tick.
- Not ruled, and no part of the word: the plan names teeth in two tells that are no lanes (`ENEMIES-lords.md` l.231, a ring; l.442, an arc).
- Nobody wrote it in the contract's cut: the lords' builder writes it in `src/sim/boss/lords/vane.ts`, and the hash of a ride that holds a Pike Wall moves with it there. SINCE (T53): written, and who writes it is said at the word in `types.ts` in the measured form (`WRITER of`, below). `tsc` asks the marks' painter's row first: `tests/world/marks/footprints.test.ts`, `KINDS`.

### `weaponFired.way`: the way a weapon's thing goes after the beat (Dec 6, 2026, 5:18 AM MT; the scene's builder's need of 5:14 AM MT; a PICK built on `agent/contract-asks`; ruled yes by the lead at 7:41 AM MT, as built)

- The need: the Rune Stones' beat `bounce` tells where a stone turned (`pos`) and not which way it goes on, so the scene lays the effects' painter's ring of a bounce with no way (`src/contracts/world.ts`, `look`: `size2` 0).
- The word: `way?: number` on the event `weaponFired` (`src/sim/contract/events.ts`): the way the thing goes AFTER the beat, in radians as a sector's `dir`, from -PI to PI. Its maker writes it on a beat that turns a thing; absent, no way is told and a reader makes none up. No second event and no word of state: no hash moves by the key.
- Nobody wrote it in the contract's cut: the weapons' builder writes it on the stones' `bounce` (`src/sim/weapons/rune_stones.ts`, `beatWay`: a turn at a foe and a turn at the box's edge; his PICK: a return on a lone target tells none), and the scene reads it there after. SINCE (T53): who writes it is said at the word in `events.ts` in the measured form (`WRITER of`, below).
- The bed's watch (`tests/sim/integration/fills.ts`, `fillFaults`) names a way that is no number of that span, at every tick of a whole run. Held by `tests/sim/contract/weapon-fired-way.test.ts` (4) and `tests/sim/integration/weapon-fired-way.test.ts` (10).

### The glyph's word and the family of a word: `patch.cross`, `markFamilyOf` (Dec 6, 2026, 4:52 AM MT; the mapper's row O1728; a PICK built on `agent/contract-glyph`; ruled yes by the lead at 7:41 AM MT)

- The need (the elites' builder's finding of 2:39 AM MT): the Elder Briar Witch's Hex-Cross Root Glyph and the Briar Snags both said `patch` on `Hazard.mark`, so a painter had no word to tell them by, and the plan sets them apart (`game-plan/ENEMIES-elites.md` l.143: a "distinct crossed-X" glyph, "visually distinct from regular circular LA2 `Briar Snags`").
- The word: `patch.cross` in `DANGER_MARK_KINDS`, behind `fuse` (`chevrons` stays the last word, as three tests read it). It says the footprint's form and nothing of its look. Its maker writes it in place of `patch`, on the glyph alone; the snags keep `patch`; `Hazard.shape` and `mark.shape` stay the disc, so where the glyph slows does not move.
- The family: `markFamilyOf(kind)` (`src/sim/contract/marks.ts`) gives the word before the point: `patch` for `patch.cross`, `sweep` for `sweep.against`, the word itself where it has no point. A reader that asks whether a mark is a patch asks the family and compares no pointed word by name. The readers that compare to `patch` today, each its owner's to move BEFORE the maker writes the word: `src/scenes/level/model.ts` l.4369 (`MARK_PATCH`), `src/world/marks/paint.ts` l.679 and `src/world/marks/dev/patch-cast.ts` l.30 (`PATCH.word`).
- Nobody wrote the word in the contract's cut, and no hash moved by it. SINCE (T53): written, and who writes it is said at the word in `types.ts` in the measured form (`WRITER of`, below). `tsc` was red in one line until the marks' painter added his row: `tests/world/marks/footprints.test.ts` l.34, `KINDS`. Held by `tests/sim/contract/mark-patch-cross.test.ts` (10).
- As ruled: the marks' painter's `KINDS` row and his two readers of the family are his, red first, over this branch's head; the elites' builder writes the word on the Hex-Cross Root Glyph alone, and because his rev moves the hash it rides T52 only together with the recorded rides made anew at the join.

### A painter asked outside the draw, and the Skylord's bag (Dec 6, 2026, 7:41 AM MT; the scene's builder's asks of 5:14 AM MT; the lead's rulings of 7:41 AM MT)

- The sink that measures: one sentence at `WorldPainter` (`src/contracts/world.ts`, the lead's file, lent by name for that one comment and its test), in the scene's builder's words: a painter may be asked outside the draw, into a sink that keeps nothing and only measures what is laid (`src/scenes/level/measure.ts`), with an item that is no body of the state and at a moment that is not the picture's; so a painter keeps no memory between askings and reads nothing but its item and its sink. Held by `tests/sim/contract/world-measuring-sink.test.ts` (3 tests). Red first: 1 of 3.
- The Skylord's bag: NO word of the contract, as ruled. The contract imports no module; the scene reads the bag by the boss module's own typed reader (`src/sim/boss/skylord.ts`, `SKYLORD_KEY` and `skylordOwn(fight)`), and `tests/scenes/level/skylord-blocks.test.ts` (the scene's) rides the real fight and holds the join. A falling block as a thing of the state is not ordered.

### Words of `src/contracts/world.ts` for T48: `cast`, `gates`, the kind `arenaWall`, the marks `patch` and `fuse`, the flag `leaving` (Dec 5, 2026, 7:11 AM MT; lent by the lead by name, 4:45 and 6:15 AM MT; the scene's builder's words written as sent)

- `WorldItem.cast?`: on a live patch that shares its group with another live patch, the printed discs of every live patch of the cast, the same array on each item and each line, so a painter lays one wash.
- `WorldItem.board?` (Dec 9, 2026, 7:50 PM MT; row O2228, the lead's yes and lend in his ct38; right behind `entryForm`): the boxes of one cast, handed as the discs of a cast are: on a mark whose hazard's shape is a box and shares its `Hazard.group` with another such hazard the picture lists, the boxes `{ x, y, hx, hy, w }` of every one of them (the rules' `BoxShape` less its kind), in the tell and live alike, in ascending hazard id, the same array on each item and each line, so a painter lays one outline for the board. PICK (`world.ts`; `game-plan/ENEMIES-lords.md` l.697 names the slabs and no word that makes them one cast): one cast is `Hazard.group`; a maker whose boxes are to be one board writes the group (the Dawn Archon's card writes none today: its owner's). Held by `tests/sim/contract/world-board.test.ts` (5 tests). Red first: 2 of 5 and tsc 6 lines (`97ae4d06`).
- `WorldItem.gates?`: the ring's gates as the rules hold them (`BossFight.ring.gates`), the state's own array. PICK (`game-plan/ENEMIES-bosses.md` l.540): one field on BOTH kinds, `arena` and `arenaWall`; the scene's yes of 6:06 AM MT.
- The kind `arenaWall`: its sentence stands at `gates`. THE ONE LINE OF `WorldKind` IS NOT IN THIS REV: the lead lent it to the scene's builder (6:15 AM MT), whose `KINDS_ARE_THE_SEAMS` (`src/scenes/level/kinds.ts`) is red at tsc on a tree that holds the member without the scene's own kind and row.
- `mark`: the scene's sentences for `patch` and `fuse`. `WorldFlags.leaving`: also on a body the rules took off the field through a gate (O1082).
- Comments and two optional fields; no state moved. The scene fills, the painters read; each holds its own. The form is held by `tests/sim/contract/world-cast-gates.test.ts` (6 tests).
- Red first for the three files: tsc 26 errors; vitest 5 of 15 red.

### `Departure.blast`: the strike and the recovery of a body that perished at its own live blast (Dec 5, 2026, 9:21 AM MT; the lead's ruling of 8:29 AM MT; the words agreed with the enemies' builder, 8:55 AM MT)

- `Departure.blast?: { strikeUntil: Tick; recoverUntil: Tick }` (`types.ts`): written by the body's owner on the record `noteDeparture` gave back, on the tick the body leaves, for a body that perished at its own LIVE blast (the Sapper's Lit Fuse and Deep Fuse). Absent on every other leaving; a Sapper killed before its blast (the Dead Fuse) carries none. `noteDeparture` never writes it and takes no new argument.
- Both are world ticks, read as every `Until` of the contract: the card's strike is shown on every tick before `strikeUntil` (the blast ring's own `Hazard.endAt`), its recovery from `strikeUntil` and before `recoverUntil`. So `tick <= strikeUntil <= recoverUntil`; `blastStrays(record)` of `state.ts` says when not, and the bed asks it of every record of every ride.
- Who reads it: the scene, to keep an item at `pos` for the strike and the recovery. The record still leaves `state.departed` after its two ticks: the reader keeps the two ticks it read.
- A state key, hashed where given: the enemies' rev that writes it moves the rides that hold such a death. Not written by anyone in this cut.
- Held by `tests/sim/contract/departure-blast.test.ts` (4 tests). Red first: tsc 15 errors, all in that file; vitest 3 of 4 red.

### `cutFoot`, a twelfth number of `WorldSink.picture` (Dec 5, 2026, 10:00 AM MT; the lead's ruling of 9:15 AM MT, `src/contracts/world.ts` lent by name at 9:54 AM MT; the floors' builder's words of 9:59 AM MT, written as sent)

- `picture(frame, x, y, sx, sy, rot, tint, alpha, ax?, ay?, add?, cutFoot?: number)`: the share of the whole frame's height that is not drawn, taken from the frame's own foot, before the mirror and the turn; what is left lies exactly where it lies in the whole frame. 0 or absent: whole. 1 or more: nothing.
- Who says it: a painter (the floors' first: a stake of the ring's wall rising out of the ground). Who reads it: the sink of the draw, the scene's (`src/scenes/level/view.ts`), which holds it into 0 to 1. A sink that measures, counts or hands a call on may leave it unread: the frame whole, more seen and never less.
- Not on `add`, `shapeOf` or `wash`; no field of `WorldItem`; no state. NOT BUILT in this cut: no sink reads it and no painter says it; the scene's sink and the floors' painter each in its own rev.
- Held by `tests/sim/contract/world-cut-foot.test.ts` (3 tests; the form alone). Red first: tsc 16 lines of error, all in that file.
- `shapeOf` keeps `picture`'s first eleven and not this one (a flash is laid whole): its sentence says so, and the clause of `tests/sim/contract/world-shape-of.test.ts` that held the two lists equal now holds `shapeOf`'s equal to `picture`'s without its last (it was red at tsc with the word, l.69, and is my own test of my own sentence).

### The words of T49: a barrier's `what`, `from` and its end, a shot's `mouth` and `flown`, `BossFight.entryMarks`, `WorldPainter.wholeOverFoes` (Dec 5, 2026, 11:27 AM MT; the lead's yes of 11:11 AM MT to the four held needs; the names told to the makers, the field, the scene and the painters at 11:13 AM MT and their answers of 11:14 to 11:23 AM MT)

- `Barrier.what?: BarrierWhat`, a word of `BARRIER_WHATS` (`types.ts`): `ridge`, `block`, `bramble`, `stake`, `mirror`, `disk`, `stone`, `drum`, `cluster`, `pikes`. The maker says it in its ask (`BarrierAsk.what`), the field copies it. `bramble` is the roles' builder's word (the Bramble Cutoff; a plain Caltrop Spill is no barrier). Absent: unsaid.
- `Barrier.from?: Tick`: the tick of the raise, written by the field. `barrierStrays(barrier, tick)` (`state.ts`): raised after the tick asked of, or after its own end.
- The end's own word, the event `barrierEnded { id, how, pos, what? }` (`events.ts`, in `EVENT_TYPES`), sent by the field in the tick it takes a barrier off, once: `how` a word of `BARRIER_ENDS`, `spent` at its `until`, and by `field.lower(state, ctx, id, how?)` the owner's word, `shattered`, or `lowered` where it says none. `barrierEnd(barrier, how)` makes it; `pos` and the key shape are the field's builder's words. PICK (`events.ts`): an event, not the barrier kept in the list. PICK (`types.ts`, `game-plan/boss-cards/LA1-borderland-keep.md` l.122): two words for an early end, by the floors' builder's note.
- R181, THE WORDS OF AN END (Dec 10, 2026, 9:51 PM MT; the lead's ruling ct84 of 9:41 PM MT, on the floors' reader's list of the thirteen calls of `field.lower`). `BARRIER_ENDS` is `spent`, `lowered`, `shattered`, `sunk`, `moved`; an owner may say the last four (`BarrierLowerHow`). The owner's word is the plan's word for that end: no word, `lowered`, THE DEFAULT, the barrier's own ending picture; `shattered` ONLY where the plan says a break, and no caller says it else; `sunk` where the plan says a sinking; `moved` where NOTHING ENDED and the owner raises the thing again in that tick (the event is sent once all the same; the new barrier has a new id and is told by no event). The words add: the three of before are sent as before. THE ITEM (`src/contracts/world.ts`, the sentence of (C) at `WorldItem.lanedAt`; the scene's builder's yes, stamped 9:47 PM MT, not read; corrected 9:51 PM MT, read): a gone item's `state` is `shattered` on `shattered`, `sunk` on `sunk`, `spent` on `spent` and on `lowered`; on `moved` no gone item is listed; a row sinks where it stood on `sunk`. NOT BUILT in this cut: no caller says `sunk` or `moved` (each owner on its own line, a failing test first), and the scene reads neither: READ at `src/scenes/level/gone-barriers.ts` l.191 to l.196, a word it does not know that comes before the barrier's `until` is listed as `shattered` today, so the callers say the two words after the scene follows. Held by `tests/sim/contract/barrier-words.test.ts` (13 tests; the form alone, on the contract's stub field; red first: 1 of 13, and tsc 3 lines of error, all in that file) and `tests/sim/contract/world-raised-solid.test.ts` (the table of the item's words, each word of `BARRIER_ENDS` a line, by tsc).
- `Hazard.mouth?: Vec` (once, at the release) and `Hazard.flown?: number` (L along the path, each tick the shot is laid again), written by a shot's maker. `shotStrays(hazard)`: a way under nought or no number. `WorldItem.from?` and `flown?` (kind shot) and the sentence of a status item's `form` stand in `src/contracts/world.ts`.
- `BossFight.entryMarks?: EntryMarks { marks, from, liveAt, endAt }`: written by the boss module from the tick a call's tell starts, the key deleted when the marks are over; the ticks as a hazard's (a role's call: `endAt` equal to `liveAt`). `entryMarksOf(fight)`, `entryMarksStray(fight)`. The word mailed at 11:13 AM MT said `until`; it is cut in two because a giant's marks stand through the strike.
- `WorldPainter.wholeOverFoes?: true`, beside `dimInMark`: the scene thins no part of that painter's picture for a living foe behind it; a danger mark under it and the knight behind it thin it as any solid. The name is the scene's builder's; the sentence the lead's ruling of 11:22 AM MT.
- The stub field writes `from`, copies `what` and sends the event at both of its endings. NOT BUILT in this cut: the real field writes none of the three, no maker says `what`, `mouth`, `flown` or `entryMarks`, no painter says `wholeOverFoes`, the scene reads none. Each is state where given (the event aside): the rev of a writer moves the rides that hold such a thing.
- The bed (`tests/sim/integration/bed.ts`) asks the three strays of every tick of every ride, and that a barrier told as ended stands no longer.
- `tests/sound/events.ts` l.26 (the sound's) is red at tsc on a tree that holds the event's name without its row there, as it was built to be: the sound's builder's row is its one child `0fab666c` over the first cut (its mail of 11:38 AM MT), and the branch holds it.
- A RAISED SOLID'S ITEM (11:44 AM MT; the scene's rows of 11:39 AM MT and its whole sentence of 11:42 AM MT, written as sent in `src/contracts/world.ts` at `WorldItem.lanedAt`): kind solid, look `barrier`, listed as four things told apart by `form`, `state` and `brokenAt`: standing (`form` '', `state` `passing` while the knight passes it), its foot (`form` `foot`), gone (`brokenAt`, `state` `shattered` or `spent`), falling (`form` and `state` `falling`, a Block Drop's block from the strike's first tick to its landing). Two fields are new: `WorldItem.lanedAt?: number`, a Skylord's block: the first tick a lane ended at it; `WorldItem.what?: string`, the barrier's `what`, a field of its own and not the form (the scene's pick). The scene's own item holds `lanedAt` already (`agent/scene-t49`); nothing fills `what` yet. Held by `world-raised-solid.test.ts` (5 tests); red first by tsc, 12 lines.
- Held by `tests/sim/contract/barrier-words.test.ts` (11 tests), `shot-mouth-flown.test.ts` (4), `entry-marks.test.ts` (4), `world-whole-over-foes.test.ts` (4), `world-shot-flight.test.ts` (3). Red first: tsc 59 lines of error in the first cut of the five files; vitest 15 of 25 red.

### The field zoom's start value and the crowd's door (Dec 5, 2026, 1:28 PM MT; Brandon's word of 11:53 AM MT, "start more zoomed in and then slowly zoom out as you progress"; the lead's order of 1:06 PM MT, (1) to (3))

- `fieldZoomStart(start, data)` (`state.ts`): the zoom a ride's field starts at. The row the ride carried, else the setting `field_zoom_start`. `fieldZoomChoices(data)`: the list `field_zoom_start_choices` as the data holds it. Both settings are the data's since DV64 (`kit/addenda/031` and `032`) and are read plain, `data.number` and `data.numbers` (the guard of the first cut is gone: Dec 5, 2026, 3:05 PM MT, the lead's yes of 3:01 PM MT): a data set that lacks one is refused where the start is made, and no value stands in for it. A value that is not above 0 or is over `ZOOM_NONE`, a setting that is no number, a list that is no list of such values: each throws.
- `RunStart.fieldZoomStart?: number` (`types.ts`): absent, the setting stands; given, it must be a row of the list, else `makeState` throws; it is compared as the data holds it, never rounded, clamped or taken for the nearest (addendum 032, rule 2). A key of the start and not of `PlayerOptions`: it stands for the whole ride and has no input. The start is hashed whole, so a ride that gave a row says so by its hash.
- `makeState` makes tick 0 at that value: `viewAtStart(view, zoom)` writes `zoom` and `w`, `h` as the window's sides times it; `base` is the window at 1.00x as before. Why at the start and not at the rider's first step: the director's spawn is step 4 and the rider's step 5 comes after it (`src/sim/loop/sim.ts`), so the first spawn would read the wide window.
- Kept as they were: `ZOOM_NONE` (a unit, the window itself), `view.base` and its readers, the input `view`, the loop (no line moved: `setViewBase` writes `w` and `h` as the base's times the zoom that stands), rule 6 of the hash, `REPLAY_FORMAT`.
- `crowdInBase(state, x, y)` (`state.ts`): every body of `state.enemies` that is not `gone` whose middle lies in `view.base`'s `w` by `h` about (x, y), the top strip not taken off; any form, either owner. PICK: the rectangle is closed. It reads the base, so the count does not feed on the zoom it drives.
- With a start value of `ZOOM_NONE` the view of tick 0 is the window at rest and its zoom is no part of the hash; a closer start value is hashed from tick 0 (rule 6: a zoom that is not `ZOOM_NONE` is hashed whole). MEASURED on `35cd2309`, while the data held no such setting: a ride of the real modules on data with none hashed call for call as one on data at `ZOOM_NONE` (the bed's rider of every tick, 9,000 calls). That comparison cannot be ridden any more, since a data set without the setting is refused; a ride made before the setting is held by its own record, played anew to its checkpoints (`tests/sim/integration/stored-rides.test.ts`, the replay tool).
- The bed asks of every tick of every ride that `w` and `h` are the base's times the zoom and that the zoom is never under the ride's start value.
- A ride that carries `ZOOM_NONE` and one that carries none, on data at `ZOOM_NONE`, are one ride but for the start they hold (addendum 032, rules 4 and 6; the same test, 9,000 calls): the state holds its start (`meta.start`) and the hash is the whole state but the log, so the two hashes differ at every call by the start's line and by nothing else. PICK (addendum 031, rule 13, "its hash says which"): the start stays hashed. To undo: one rule of `hash.ts` that leaves the start's value out.
- NOT BUILT here: the rule that widens the view (the rider's step 5, the field's builder), a screen that gives the key (the app's). Tests that say the zoom is `ZOOM_NONE` in the field are their owners' to move with the rule.
- Held by `tests/sim/contract/field-zoom.test.ts` (12 tests), `crowd-in-base.test.ts` (7), `tests/sim/loop/field-zoom.test.ts` (3), `tests/sim/integration/field-zoom-same.test.ts` (2); the tests' start values are rows of the data's own list (`tests/sim/contract/field-zoom-data.ts`), none typed, and a test lays another value over the data through both of its doors (the readers and the table). Red first: tsc 11 lines at the first cut; one test of 22 at the guard's end.

### T50: the tick a fight's entry marks go on (Dec 5, 2026, 9:15 PM MT; the boss roles' builder's question of 8:30 PM MT, the lead's ruling of 8:19 PM MT that he writes the key)

- `BossFight.entryMarks` is taken off (the key deleted) in the boss module's own step of the tick `endAt`, as a hazard is spent on its `endAt` and taken out in that tick's clean-up: no state after that step holds the key. A role's call (`endAt` equal to `liveAt`) loses it on the tick its helpers step in; a call given up before its end loses it at once. Never empty, never null.
- PICK (`game-plan/ENEMIES-bosses.md` l.490 and l.628 name the marks and no tick they go on): the tick `endAt` itself, which keeps what the scene showed before the word, tick for tick. To undo: one tick later, in the sentence and in `entryMarksStray`.
- `entryMarksStray(fight, tick?)` (`state.ts`): asked with the world's tick, true also when the marks' end is that tick or behind it. A state between two steps holds the tick last stepped (the loop moves the clock first), so the state of the tick `endAt` is the first without the key. The bed asks it so of every state of every ride (`tests/sim/integration/bed.ts`).
- MEASURED Dec 5, 2026, 9:27 PM MT on a trial merge with the boss builder's `948f885c` (never pushed): on the real loop a giant's key stood in the states of the ticks `from` to `endAt - 1` and was gone in the state of the tick `endAt`, in all 56 calls of the two rides of `run-every-tick` and `run-away`. The helper as first written (`f1f36455`) judged one tick late; mended red first.
- Nobody writes the key at this cut. Held by `tests/sim/contract/entry-marks.test.ts` (6 tests).

### T50: `Rider.dir`, the last direction ridden (Dec 5, 2026, 10:08 PM MT; the lead's mail of 10:05 PM MT (his ruling stamped 10:10 PM MT) on the weapons builder's ask of 10:03 PM MT; addendum 036)

- `Rider.dir: Vec` (`types.ts`): `game-plan/GAME-PLAN-systems.md` l.92, D3, "Facing is the last direction ridden; he keeps it while standing still. Forward weapons use it. Each run starts facing right". Of length 1, y down the screen; `makeState` lays `(1, 0)`.
- WHO WRITES IT: the rider's step alone, on every tick he steers, from his own pair (`own.dirX`, `own.dirY` of `src/sim/rider/index.ts`), in his own rev, red first. Kept while he stands still and while he is carried. Nobody writes it at this cut: every state holds `(1, 0)`.
- WHO READS IT: the forward weapons, the scene (the quiet mark on the ground, the Lance's beam), a bot. No reader reads the rider's own bag. A reader may go on reading the private pair until the write stands, and says so in its hand-in (the lead's order).
- `facing` (1 or -1) stays the side his picture shows and the side an input `face` tells (`faceTold`, R101): `dir` is the way he rode, and no input but the steering moves it.
- `riderDirStrays(state)` (`state.ts`): true when the pair is not of length 1, by the float's hair (`8 * Number.EPSILON`, a closeness of the float and no number of the game). The bed asks it of every state of every ride.
- THE HASH, rule 10 (`hash.ts`): the pair is left out while it is `(1, 0)` and hashed whole when it is any other. PICK (the plan names no hash; the ruling says "It moves every hash; the rides are recorded anew in T50 anyway"): so the word alone moves no hash, and the hashes move in the one rev that writes it, the rider's. To undo: hash the rider as it stands.
- Held by `tests/sim/contract/rider-dir.test.ts` (6 tests).

### T51, row 1: `wayForward(state)`, the one function of the way forward (Dec 5, 2026, 11:52 PM MT; addendum 036, rules 2 and 5; the lead's mail of 10:44 PM MT)

- `wayForward(state): Vec` (`state.ts`): the direction the forward weapons take and the scene's quiet mark points. `rider.dir` in any direction; while `rider.faceTold` stands (the option of `game-plan/GAME-PLAN-systems.md` l.93) that side, level, `(1, 0)` or `(-1, 0)`; `rider.dir` again at once when the told side is taken away. A pair of its own on every asking.
- READERS: the weapons' `facingDir` and the scene's one line each hold a copy of this rule in T50 (the addendum's rule 5); in T51 each reads this function and its copy goes, in its owner's rev. A rule outside the weapons that reads the plan's facing of the knight (rule 6) reads it too.
- NOT IN IT: the told facing as a direction (the pointer's bearing, the right stick's own bearing), the second row of T51, with the app's builder and the rider field builder.
- Held by `tests/sim/contract/way-forward.test.ts` (7 tests).

### T51, row 2, the contract's side: the told facing as a direction (Dec 6, 2026, 12:03 AM MT; addendum 036, rule 5; a PICK mailed to the lead 12:02 AM MT)

- THE INPUT (`inputs.ts`): `{ type: 'face'; side?: 1 | -1; x?: number; y?: number }`. `x`, `y` are a bearing on the grid of `STEER_GRID`, as `steer` holds the stick: the pointer's place from the knight on the ground, the right stick's own lean. Given only beside a side. A side with no bearing means what it meant before the keys; a bearing with no side tells nothing.
- THE STATE (`types.ts`): `Rider.faceToldDir?: Vec`, the bearing over its length; absent where no side is told and where the telling carried no bearing. Written by the loop alone (`setFaceTold(state, side, x, y)`), at once, under a closed gate too. `faceTold` stays the side his picture shows (R102: the rider's step is unchanged) and `dir` is not moved.
- THE WAY FORWARD: `wayForward(state)` gives `faceToldDir` where it stands, else the told side level, else `dir`. No reader but `wayForward` reads the key.
- `faceToldStrays(state)`: true where the direction stands with no told side or is not of length 1. A row of the bed.
- THE HASH: an absent key is not hashed (rule 5), so a ride that tells a side alone, or none, hashes as before; a replay of before the keys plays as before.
- THE APP'S, not built here: `src/app/inputs/face.ts` and `src/app/core.ts` l.1337 send the side alone today. To tell a direction the page sends the bearing beside the side; how coarse it makes it (the input is logged at each change) is the page's.
- PICK (addendum 036 rule 5 names the direction and no shape): two optional keys of the input and one optional key of the state, beside the side. To undo: drop them.
- Held by `tests/sim/loop/face-dir.test.ts` (9 tests).

### T51: the line may carry the map's walls (Dec 6, 2026, 12:16 AM MT; the lead's ruling of 12:04 AM MT on the floors' builder's fault of 12:01 AM MT; `src/contracts/world.ts` lent by the ruling's naming of its l.530 to l.532)

- The fault: the pale line of a danger mark (addendum 029) ran on over a map wall's face, where the mark's own paint is hidden.
- THE CLAUSE (`world.ts`, over `line`): the second listing is still the first in every field, with one thing it may carry that the first does not: the map's walls, as more boxes of `paintCut.boxes`, in the form and the frame of a box there, read by the rule of `paintCut` as it stands. Every box of the first stands on the second too. No type moved; no paint of the first moves.
- RESTATED Dec 11, 2026 (kit/REQUESTS.md R128; the lead's ruling ct99 of 3:39 AM MT: the scene's working pick stands and the contract follows it): a clipped mark's FIRST (its hazard carries the walls' clip, its shape has a centre, a solid of the clip stands nearer its place than `size` + `mark_paint_outset_L`) carries `wedges` and with them the box of every such solid, and its paint ends at them. "No paint of the first moves" stands for the boxes the line alone carries (the map's walls as the scene draws them, after the first's); it no longer says that a first never ends at a wall. Where no drawn wall reaches the line, the second's boxes are the first's. No type moved.
- Who: the scene's builder hands the boxes on the line's item alone; the marks' painter reads the line's own `paintCut` and keeps no memory of the first, as before.
- Held by `tests/sim/contract/world-line-walls.test.ts` (5 tests; red first: the sentence's test, 1 of 5).

### T51: `Enemy.stand`, a part says how it stands (Dec 6, 2026, 12:33 AM MT; the giants' painter's finding of Dec 5, 11:02 PM MT; the lead's ruling of 12:27 AM MT on the boss builder's lines)

- The fault a player meets: the rules topple the Warchief's standard and hold it lying through his heave, and the picture stands upright: no word said how the part stands.
- THE WORD (`types.ts`): `stand?: PartStand` on `Enemy`, `PartStand = { how: 'planted' | 'held' | 'lie'; since: Tick; until?: Tick }`, the words in `PART_STANDS`. The shape is the boss builder's pick, which the lead let stand.
- `since`: the tick it came to stand so. `until`: on a lying part alone, the tick it stands again; absent while its boss runs to it, given through the heave.
- Absent on every body that is no part and on a part whose maker says nothing. Written by the part's maker alone (the role that made it), on the tick of the change. A reader shows the part by it and reads no rule from it.
- THE HASH: hashed where given; an absent key is not hashed (rule 5), so a ride with no such part hashes as before.
- `partStandStrays(state)` (`state.ts`): a word on a body that is no part, a word that is none of the three, a `since` ahead, an `until` on a part that does not lie, or a lying part whose `until` is the state's tick or behind it. A row of the bed.
- PICK (`types.ts`, at the key; LA1-borderland-keep.md l.149): the state of the tick `until` is the first that holds the part planted. To undo: one comparison of `partStandStrays`.
- Who: the boss roles' builder writes it (`src/sim/boss/warlord.ts`); the scene's builder hands it on; the giants' painter reads it. No word of `src/contracts/world.ts` is laid for it here: that file is the lead's and was not lent for this.
- Held by `tests/sim/contract/part-stand.test.ts` (8 tests; red first: 8 of 8 and tsc 18 lines).

### T51: `fieldZoomRateStrays`, the bed's row for the field zoom's rate (Dec 6, 2026, 12:45 AM MT; owed since the lead's mail of Dec 5, 11:39 PM MT)

- THE RULE is the rider and field builder's (`src/sim/rider/field-zoom.ts`; kit/addenda/031, rule 1: in the field the value never falls; rule 5: it goes toward the wider "by no more than `field_zoom_rate_per_s` a second"). Nothing of it is moved here.
- THE GUARD (`state.ts`): `fieldZoomRateStrays(was, now, data)` is true when the view's zoom of one world tick lies under the zoom of the tick before, or over it and one tick of the rate, summed as the rule sums it (the value and the rate times `stepSeconds()`), or when either is no number. The rate is read from the data by its name; no hair is laid on it.
- THE BED'S ROW (`tests/sim/integration/bed.ts`, `stateFaults`): asked of every world tick of every ride before the ride's first fight, where the view's zoom is the field's value itself. From the first fight on the row rests: the ease into a ring and back goes by the camera's own time and is the rider and field builder's to hold.
- THE BED'S RIDER'S LOOK (`tests/sim/integration/bed.ts`, `lookOf(state)`; the lead's ruling of Dec 6, 2026, 1:58 AM MT): a quarter of the NARROWER side of the view as the state holds it after the zoom. The one function of the share: the kiter's turning, the look round a solid, and any test or probe that needs it read it and keep no copy. Held by `tests/sim/integration/bed-look.test.ts`; the rides that moved are in `work/INTEGRATION.md`.
- THE BED'S GATHERER AND ITS ONE CLEAR (`tests/sim/integration/bed.ts`, `new EveryTickRider(seed, true)`; the lead's order of Dec 6, 2026, 3:04 AM MT and his ruling of 3:36 AM MT): the kiter who rides to the nearest gem he can reach while no body stands within `lookOf`, used by ONE ride alone, `tests/sim/integration/run-clear.test.ts`, which must end by a Clear with every boss of the level killed. Every other ride keeps the kiter, who seeks no gem. Held by `tests/sim/integration/bed-gather.test.ts`; the two tables of twenty seeds and the cause are in `work/INTEGRATION.md`.
- Held by `tests/sim/contract/field-zoom-rate.test.ts` (6 tests: every row of the data's list) and `tests/sim/integration/field-zoom-rate.test.ts` (5 tests: a ride of the real modules to the first quarter mark at every row of the list a ride may carry, the closest row among them). Red first: 10 of 11 and tsc 2 lines.

### T51: `WorldItem.stand`, the item of a part says how the part stands (Dec 6, 2026, 1:05 AM MT; `src/contracts/world.ts` lent by the lead at 12:48 AM MT for this one word)

- THE WORD (`src/contracts/world.ts`, after `pose`): `stand?: { how: 'planted' | 'held' | 'lie'; since; until? }` on an item of kind enemy and the form `part`: the rules' `Enemy.stand`, handed on by the scene as the state holds it, changed in nothing. Absent = as before the word.
- A painter shows the part by the word and by `sink.now` against the two ticks, keeps no memory and reads no rule from it.
- PICK (`world.ts`, at the key; LA1-borderland-keep.md l.138): a dead part's item keeps the word of its last living tick, as it stood. The first reading gave a dead part none; the scene's builder said no at 1:08 AM MT: a standard that lay when its boss was killed would be drawn standing, to fall a second time. To undo: one line of the scene (`model.ts`, `layDead`) and the sentence.
- Who: the scene's builder hands it on; the giants' painter reads it. No type but this key moved.
- Held by `tests/sim/contract/world-part-stand.test.ts` (6 tests; red first: 1 of 5 and tsc 14 lines, then 1 of 6 for the dead part's word).

### T51: `Hazard.flown`, which end (Dec 6, 2026, 1:47 AM MT; the second boss roles' builder's question of 1:36 AM MT, answered at 1:41 AM MT)

- The sentence over `flown` (`types.ts`) says it now in so many words: the way from the mouth to the FIRST end of the piece laid on that tick (the place of `prev`), nought on the tick of the release, whose piece runs from the mouth; the line's length less the last step on the last tick. It is the count the scene kept in the word's place (`src/scenes/level/shot-flights.ts`), which adds the share of the tick's piece for the head in a picture.
- Who owes `mouth` and `flown`: a travelling shot alone. A mark on the ground with a clock (a thrown or a rolling keg) owes neither.
- Words alone: no type moved and `shotStrays` is as it was. Held by `tests/sim/contract/shot-mouth-flown.test.ts` (6 tests; red first: 1 of 6).

### T51: the event `enemyHit` says `kind: 'status'` on a tick of a status (Dec 6, 2026, 1:49 AM MT; the lead's yes of Dec 5, 10:05 PM MT to the sound builder's ask, its order to build of Dec 6, 1:48 AM MT)

- The fault a player meets: the sound gave a hit cue for every tick of a Bleed or a Burn, since the event did not tell a tick from a blow (game-plan/SOUND.md l.166: "no sound for a tick of damage").
- THE KEY (`events.ts`): `kind?: 'status'` on the event `enemyHit`: the request's own word (`EnemyHit.kind`), copied by whoever lands the hit only where it says 'status', absent on every blow. Logged, not hashed: no state and no stored ride moves.
- THE ONE READING (`hits.ts`): `hitKindTold(hit)` gives `{ kind: 'status' }` or nothing; every sender spreads it into its event (`...hitKindTold(hit)`) and writes the key in no other way.
- `hitKindStrays(event)` (`hits.ts`): an `enemyHit` that carries the key with anything but 'status'. A row of the bed's `eventFaults`.
- Who: the three senders copy it, each in its own rev: the enemies (`src/sim/enemies/index.ts`, the two places of `damage`), the boss (`src/sim/boss/index.ts`), the lords (`src/sim/boss/lords/frame.ts`). The sound reads it (`src/sound/signals.ts`); its `tests/sound/ticks.test.ts` is green only with all three senders in one round (the sound builder's word, STATED).
- Held by `tests/sim/contract/enemy-hit-kind.test.ts` (6 tests; red first: 5 of 6 and tsc 7 lines).

### T51: `WeaponShape.show`, a show or a thing that stands (Dec 6, 2026, 2:53 AM MT; the lead's rulings of 2:10 and 2:34 AM MT on the scene builder's finding)

- The fault a player meets: while the world stands (a Level Up hand, a pause, a chest) a show of ONE step that is no mutation flash (a burst, a thread, a beam's flash) hangs on the screen through the whole stand. The scene ran a short show out on its own clock (since Dec 7 only one on its last tick: TURNED, below), but a show whose `from` and `until` are both the tick it was made could not be told from a standing thing's first step.
- THE KEY (`types.ts`): `show?: true` on `WeaponShape`, beside `flight?: true`. True on a shape that is a show; absent on a thing that stands. A show is never listed again with a later `until`, says the word on every tick it is listed, and is no `flight`. Absent on every shape reads as before the word.
- `shapeShowStrays(was, now)` (`shapes.ts`): the guard, the list of the tick before against this tick's. A row of the bed's `stateFaults` (the watch keeps a copy of the last list).
- THE HASH: the word is hashed with its shape (`hash.ts`, rule 9, as it stands; the lead: "no word of the state is left out of the hash for a look's sake"). The rev in which the weapons fill it moves the end hash of every ride that lays such a shape; the stored and the judged rides are recorded anew in that round.
- Who: the weapons builder fills it for his shapes that are a show of one step; the scene builder reads it.
- THE SCENE'S SENTENCE (`src/contracts/world.ts`, at the item's `shape`; the file lent by the lead by name for it at 2:34 AM MT, and again for this turn by his mail of Dec 7, 3:10 AM MT): while the world stands a show with life left (its `until` ahead of the world's tick) stands with the world and is given as the rules say it; the scene gives `stateSince`, `until`, `endAt` and `keptUntil` of a show on its last tick, of every show after a run's end and of a kept shape earlier by the gate's ticks the world has stood since it began to run; and a thing that stands as the rules say it.
- TURNED, WORDS ALONE (Dec 7, 2026, 3:13 AM MT; the lead's order of 2:23 AM MT, built by the scene builder, his SHOW 1 on `agent/scene-t55` e7bda9f3, STATED from his report: "a look of a shape stands by the WORLD's ticks while the world stands under a hand, a pause or a chest, and goes on from where it stood"): on T51's day the scene ran every short show out on its own clock from the step the world stopped, and one that ran out under a hand still struck when the world went on, with no picture (the starter's own stroke: a fault of the first ten minutes, by his measure). Now only a show ON ITS LAST TICK when the world stops runs out, and every show after a run's end (his word `SHOW_RUNS_OUT_WHEN` of `src/scenes/level/kinds.ts`, `spent`). A show of one step is on its last tick on the tick it is made, so the key `show` tells what it told: no type, no guard and no rule moves, and no hash. The sentence over `WeaponShape` in `types.ts` and the scene's sentence say so; `tests/sim/contract/shape-show.test.ts` holds both as turned (8 tests; red first: 2 of 8).
- Held by `tests/sim/contract/shape-show.test.ts` (7 tests; red first: 5 of 7 and tsc 4 lines).


### The walls' seam: the column of the player's weapons, `weapons` and `stopsWeapon` (T53; Dec 6, 2026, 10:10 AM MT; the lead's ruling of 9:58 AM MT on the weapons' helper's list, the plan silent)

- The ruling: "a snare's jaw is laid at a map wall's face, arrows and hatchets end at it, the glaive turns back (beams, swings, falcons stay; the scene cuts their picture)." So the table's sentence "a weapon of the player is stopped by none" turns.
- The column: `SOLID_STOPS[class].weapons`, and the word `stopsWeapon(solid)` (`solids.ts`): what stops a thing of the player's weapon that flies or is laid along the floor. A wall: yes. A gate: yes, as the wall. `small`, `medium`, `long`, `pillar`: no (`game-plan/BALANCE-feel.md` l.326, "never block shots, danger marks, player weapons, or flyers"). A barrier: by its own `stopsShots` alone, as `stopsShot` reads it and as the weapons read it already (`src/sim/weapons/frame.ts`, `shotStop`; `ENEMIES-behaviours.md` l.564, "including the rider's arrows").
- PICK (the ruling names the wall and three weapons and no row for a gate, a barrier or a prop): each row is the reading that moves least. To undo: turn a row's `weapons`.
- The table says WHAT is stopped and nothing of how: which thing ends, turns back or is laid at the face is the weapons' own, by the helper's list.
- THE FACE FOR A THING THAT FLIES FAR: `state.field.solids` is a window about the view (`solidsReach`); `state.field.bounds` is the one statement of the inner faces, whole on every walled side. A weapon whose thing can outfly the window reads the face from the bounds, as the Rune Stones do; a reader stops a thing by the solid or by the bounds, never by both.
- No state and no hash moves by the column. The weapons' rev that reads it moves the state of a walled level (a Walled Courtyard, a Bridge): the stored and the judged rides of such a level are made anew at that join.
- THE LIST (the weapons' helper's words of Dec 6, 2026, 10:30 AM MT, word for word in the sentence at `SOLID_STOPS`; red first: 1 of 6): a Rune Stone turns at the inner face, its rim on it; an arrow of the Longbow or of The Wild Hunt and a Cinder Hatchet end where the shot's MIDDLE meets the face; a Rime Glaive on its way out turns back there; a snare that would lie past the face is laid at it, its trigger circle's rim inside; a gate is the wall to each; every other weapon reads no wall; a prop and a boss's ring stop none. He needs no row and no field more.
- Held by `tests/sim/contract/walls-weapons.test.ts` (6 tests; red first: 6 of 6).

### Who writes a word, said in one measured form: `WRITER of` (T53; Dec 6, 2026, 9:56 AM MT; the weapons' builder's line of 8:40 AM MT; the lead's "agreed" of 8:40 AM MT)

- The fault: the contract cuts a word in one round and its maker writes it in a later one, so "Nobody writes it in this cut" stood in `events.ts` and `types.ts` after the writers had joined (six sentences on T52's joined head: `patch` and `fuse`, `chevrons`, the two words of the swept cone, `teeth`, `patch.cross`, `weaponFired.way`), and no test read them.
- The form, on one line of a comment of a `.ts` file of this folder: ``WRITER of <the word>: `<a text of the writer's code>` in <a file>[, <a file>].`` or ``WRITER of <the word>: none yet (`<a text a writer's code would hold>`).`` A line names a writer, not every writer: a second maker of a word moves no line.
- What is held (`tests/sim/contract/writers-named.test.ts`, 6 tests; red first: 3 of 6): no `.ts` file of this folder says that nobody writes a word; every line that opens the form is of the form; a named file is a file of `src/sim/` or `bots/` outside this folder and holds the text in its code, comments aside; a word with none yet has no such file; every word of `HAZARD_MARK_KINDS` is written between quotes by a file of the rules or named by a line of the form.
- No word, no state and no hash moves: comment lines of `events.ts` and `types.ts`, this file, and the test. The sentences of the sections above are left as the record of their cut, each with its `SINCE (T53)`.
- The cure stands only over a tree that holds the writers (T52's joined head and after): on a tree before them the named files hold no such text and the test says so.

### What hurts inside a mark that is kept whole: `sweep.beam`, `sweep.head`, `sweep.against.head`, `cone.front`, `ring.front` (T53; Dec 6, 2026, 10:29 AM MT; the lead's order of 10:16 AM MT)

- The rows: R-SWEEP-3 and R-SWEEP-4 (`kit/REQUESTS.md` R198, R199; the marks' painter's, ruled by the lead at 7:53 AM MT), and the word the lords' builder asked for a front travelling inside a kept mark (his LORD 59: on eight cards the told footprint left the scene's list at the strike's first tick and the moving front alone was listed; `game-plan/ENEMIES-lords.md` l.31, "Every card marks its exact reachable danger").
- Five words in `DANGER_MARK_KINDS` (`types.ts`), each its family's, a point and more (`markFamilyOf`): the sweep's three right behind `sweep.against`, `cone.front` behind them, `ring.front` right behind `ring`. For all five the maker writes `mark.shape` the WHOLE footprint at the lock and never moves it; what hurts on a live tick stays `Hazard.shape`; in the tell `Hazard.shape` is not ruled.
- `sweep.beam` (F1): the live shape is the rules' lane from the fan's point (R198: "what hurts stays the rules' lane"; `src/sim/boss/lords/geometry.ts`, `lane`): a capsule drawn in at both ends by half of `mark.wide`, its `x0`, `y0` half the breadth from the fan's point on its own middle line, its far round end no farther from the point than the fan's `rOuter`, its middle line between the fan's sides, its `r` half of `mark.wide`. (Mended Dec 6, 2026, 11:54 AM MT, red first, 2 of 20: the first sentence asked `x0`, `y0` ON the fan's point, which a lane of the rules never is; the lords' builder measured it on 45 of 45 live ticks of F1 before any rev of his carried the word.) `sweep.head`, `sweep.against.head` (A6): a sector with the fan's point and radii, anywhere inside the fan. `cone.front`, `ring.front`: a shape of the mark's form about its point, its radii inside the mark's, a fan's between the fan's sides (a band, a wedge, or the whole).
- THE PRINT OF A BEAM IS WIDER THAN ITS FAN (Dec 6, 2026, 12:04 PM MT; the lead's principle of 11:54 AM MT, "what the tell prints covers every place the live beam hurts", and his ruling of 11:59 AM MT on the form): the beam's middle line turns from one side of the plan's cone to the other (`game-plan/ENEMIES-lords.md` l.385 to l.388), so half of the beam hurts outside the cone at each side and about its point. `mark.shape` stays the plan's cone, from its point (`rInner` nought, a clause of `frontStrays`), and the tell prints every place within half of `mark.wide` of it and no farther from its point than `rOuter`: `markPadOf(mark)` (half of `wide` for `sweep.beam`, nought for every other word) and `inBeamPrint(mark, x, y)` (`marks.ts`). PICK: the second of the lead's two forms; the first, a wider cone in `mark.shape`, cannot hold a beam of a breadth at the fan's own point. The paint is the marks' painter's (the fan's sides moved out, a round about the point, the rim not moved out), ordered by the lead; a beam under `sweep.beam` rides a round only together with that print (the lead's order of 11:59 AM MT), and until then F1 keeps the wider cone of LORD 59. Held by three tests of `mark-fronts.test.ts` (red first: 4 of 23): through every tick of a strike, at both edges of the fan, no place on the rim of the live beam lies outside the print.
- ONE NEW FIELD OF STATE: `HazardMark.wide`, on `sweep.beam` alone, the beam's whole breadth in L, written by the maker with the mark (PICK: R198 asks the breadth "from the tell's first tick" and names no place of the state for it). It is hashed with the mark (`hash.ts`, rule 9, as it stands).
- The readers: `markFrontOf(kind)` (`marks.ts`): `'band' | 'head' | 'beam' | null`, the one place a word becomes a front; `frontStrays(hazard)`: the rule as a function, a row of the bed's `stateFaults` (`tests/sim/integration/bed.ts`), asked of every hazard of every ride. `sweepTurnOf` and `sweepStrays` stay the two swept words' alone.
- THE SCENE'S SENTENCE (`src/contracts/world.ts`, at the item's `part`; the lead's file, taken as lent by his order for this one comment and its type): `part` becomes `{ angle?, arc?, wide?, inner?, outer? }`, and its keys are told word by word: `sweep.beam` `wide` from the tell's first tick and `angle` (the beam's MIDDLE line) on a live item; the heads `angle` and `arc` (the MIDDLE way, as a sector's); `cone.front` `angle`, `arc`, `inner`, `outer`; `ring.front` `inner`, `outer`. The item is the whole mark in every phase.
- PICKS: the two words `cone.front` and `ring.front` (the order names no word; none for a lane; none for the dress of the plan's FX6-8 and FX6-5, which is not ruled); the places in the list; `HazardMark.wide`.
- Who writes them (Dec 6, 2026, 12:05 PM MT; the lords' builder's `agent/lords-held`, joined into this branch by merges): `sweep.head` is written by A6 Hung Chain (`src/sim/boss/lords/monarch.ts`, `hungChain`; LORD 60, 012b0e0c); `cone.front` by B2 and B5 (`baron.ts`), F6 (`sovereign.ts`), A2 and A7 (`monarch.ts`), G1 and G8 (`queen.ts`), and `ring.front` by A3 (`monarch.ts`), all under `src/sim/boss/lords/` (ec9f2dfc); each `WRITER of` line names its files. `sweep.beam` is written by F1 Boreal Sweep (`sovereign.ts`; the lords' builder's ed565ac6, joined Dec 6, 2026, 1:10 PM MT, in the round after T53, on one tree with the marks' painter's widened print, 206e89e8, as the lead ordered at 11:59 AM MT). `sweep.against.head` stays without a writer by the lords' builder's pick (`game-plan/ENEMIES-lords.md` l.533 names no side for the head). A `WRITER of` line that says none yet carries the text its maker will write (`kind: '<word>'`), and `writers-named.test.ts` turns red on the head that first holds such a text until the line names the file, so a maker's rev and the line's turn join in one cut. `tsc` asks the marks' painter's row first: `tests/world/marks/footprints.test.ts`, `KINDS`.
- THE FAN THAT CAN HOLD A BEAM (the round after T53; Dec 6, 2026, 12:51 PM MT; the lead's row of 12:49 PM MT on the marks' painter's MARKS 68): his painter holds a guard (`src/world/marks/sweep.ts`, `beamIn`: a fan with a hole, of a half turn or more, or a beam no longer than broad is painted as the cone without the word), and there his paint would not cover the print. The contract's side, by `frontStrays`, from the tell's first tick: under `sweep.beam` the fan's half angle is over nought and under a quarter turn, and its `rOuter` is over `mark.wide`; `rInner` nought stood already. So no card may carry the word where the guard says no (the bed asks it of every hazard of every ride, the lords' front tests of his cards), and `inBeamPrint` is not moved: it is asked of a mark `frontStrays` lets stand.
- Held by `tests/sim/contract/mark-fronts.test.ts` (25 tests; red first: 17 of 20, then 2 of 20 for the lane's two ends, then 4 of 23 for the print, then 2 of 25 for the fan that can hold a beam).

### The radius an aura's line begins clear of: `WorldItem.size2` on a circle whose mark is `aura` (T53; Dec 6, 2026, 10:29 AM MT; the lead's ruling of 9:58 AM MT and his row of 10:11 AM MT)

- The fault: the Captain's Rally's rim began under his bar. The row: "a field on an AURA's item with the radius its rim BEGINS at ... If the contract has a field free, add it red first".
- The field that was free: `size2`, which the scene writes on a lane, a sector and a ring and on no circle of the kinds hazard and warning. No new field, no state, no hash.
- The word (with the marks' painter, 10:16 AM MT, and the scene's builder, 10:22 AM MT; the lead's line to the scene's builder of 10:23 AM MT): the radius, in L from the item's `x`, `y`, that the WHOLE of the aura's line stands outside when it begins: the line's INNER edge. The scene writes the far corner of the bar and its gap; the painter adds his line's breadth, which nobody else says. Never more than `size`; 0: not told.
- The sentence stands in `src/contracts/world.ts` at `size2` (the lead's file, lent for this one comment at 10:14 AM MT). Held by `tests/sim/contract/world-aura-rim.test.ts` (3 tests; red first: 1 of 3).

### A piece of one drawn thing: `Hazard.pieceOf` (the round after T53; Dec 6, 2026, 12:33 PM MT; the lead's ruling of 12:29 PM MT, asked by the second boss roles' builder with the scene builder)

- The word: optional, a number: a piece of the one drawn thing whose first piece has this id, laid first piece first. A maker that lays ONE thing of the picture as several hazards writes on each piece the id of the piece it laid first, in the order the pieces join.
- Additive. Absent = as before, a thing of its own. No reader of the rules reads it: every piece hurts, is told, is spent and ends as a hazard of its own. It is plain data of the state, so the hash of a state that says it moves, and of no other.
- The ONE reading, `pieces.ts`: `thingOf(hazard)` (what it says, or its own id) and `piecesOf(hazards, thing)` (the pieces in the list's order, first piece first). The guard: `pieceStrays(hazards)`: the word is an id; no piece names a hazard laid after it; the hazard a piece names says no other thing; the pieces of one thing stand in the order laid. The bed asks it of every tick of every ride (`tests/sim/integration/bed.ts`).
- A PICK, said to the lead: the first piece may say its own id or none, and reads the same; and it may be over and out of the list before the rest, which name its id still: a reader puts the pieces together by the number and never looks the first piece up. To undo: one clause more in `pieceStrays`.
- WRITER of the word: none on this head (the second boss roles' builder's `own.pieceOf` is his stand-in until he moves to the word). The scene's reader and `WorldItem` are not moved here: `src/contracts/world.ts` is the lead's.
- THE JOINTS (1:08 PM MT; the scene builder's ask of 1:00 PM MT, the lead's yes of 1:04 PM MT, the second boss roles' builder's word of 1:03 PM MT on `src/sim/boss/marksman.ts`): one clause more in `pieceStrays`. Of two pieces of one thing laid one right after the other (their ids follow), both with two ends (`pieceEndsOf` of what each prints: a capsule, a box) and BOTH IN THEIR TELL, the later begins on the earlier's last end, to a hair of the longer piece's length and half breadth. Not asked: a live piece (its maker writes its shape anew each tick, the part flown), a piece of another shape, a pair with another laid between (a middle piece over before the rest). The maker's own figures, STATED by him from a probe: 1,935 pairs in their tell, the gap at most 1.2e-16 L.
- THE PATH ON THE PICTURE'S SEAM (1:08 PM MT; the lead's ruling of 1:00 PM MT, point 5, `src/contracts/world.ts` lent by name at 1:04 PM MT for this one word): `WorldItem.boltPath?: readonly number[]` (first typed `path`, the scene builder's name; renamed at 1:15 PM MT, a fault of mine found by tsc on 93401743 before any hand-in: `path` is the name the fox's dust trail already reads off the type as a list of places `{ x, y }`, `src/world/marks/trail.ts` l.117, and two of the trail's tests stopped compiling, TS2352 at `tests/world/marks/dust.test.ts` l.72 and `tests/world/marks/trail.test.ts` l.94; the trail's `path` stayed untyped in that cut and is typed by the next line), the scene builder's sentence: the middle line of the one drawn thing, x then y, from the bow's mouth through each joint once to the bolt's far tip; the same whole list on every picture of the tell and the flight; `flown` is the length along it. The rules' side gives the raw list, `piecePathOf(pieces)`: the pieces' own ends, each joint once (what each prints in its tell: its mark's shape where it carries one); the scene keeps it from the tell and moves the two outer places out by the half breadth, to the mouth and the tip.
- THE FOX'S TRAIL ON THE PICTURE'S SEAM (1:28 PM MT; the lead's row of 1:14 PM MT, behind `boltPath`, the file lent by name for this second word; the marks painter's sentence and his yes on the shape, 1:19 PM MT): `WorldItem.path?: readonly { readonly x: number; readonly y: number }[]`, on an item of the row `warning` with the look `trail` alone: the places the Runner will stand on, nearest first, as the rules hold them (`src/sim/boss/runner-la1.ts`, `fight.own['runner.la1'].trail`, whose places carry `x` and `y` and so fit the word as they are). It was the one word a reader took off a `WorldItem` that no line of the seam typed (by rg, read by hand, over `src/world`, `src/scenes`, `src/app`, their dev folders aside: four words are read off an item by a cast at five places, `part` in `src/world/marks/sweep.ts` l.336 and l.403, `cast` and `gates` in `src/world/marks/paint.ts` l.628 and l.1545, all three typed, and `path` in `src/world/marks/trail.ts` l.117). Held by `tests/sim/contract/world-trail-path.test.ts` (3 tests; red first 2 of 3, with 1 of 7 of the bolt's file). STATED, by rg: no file of `src/scenes` or `src/app` outside a dev folder names the look `trail` or reads `fight.own['runner.la1'].trail`, so the game lists no such item yet (`src/world/marks/trail.ts` l.7 says the same).
- Held by `tests/sim/contract/hazard-piece.test.ts` (18 tests; red first: 10 of 11, then 5 of 18 for the joints) and `tests/sim/contract/world-bolt-path.test.ts` (7 tests, the seventh the name, red first 2 of 7, then 1 of 7 where `path` is typed; before it 6 tests; red first: 3 of 6).

### The side a lying part fell to: `PartStand.fall` and `WorldItem.stand.fall` (the round after T53; Dec 6, 2026, 3:26 PM MT; the lead's ruling of 3:05 PM MT to the second boss roles' builder and his yes of 3:10 PM MT on my pick)

- The plan: `game-plan/boss-cards/LA1-borderland-keep.md` l.151, Never: "a toppled standard never falls on the rider". The side the standard falls to is a sign of its own, written by the rules on the topple tick, not the part's `facing`.
- THE KEY (`types.ts`, on `PartStand`): `fall?: 1 | -1`, on a lying part alone: 1 to the right and -1 to the left on the state's ground. Written by the part's maker on the tick `how` becomes 'lie' and kept as long as `how` is 'lie'. Absent on a part that stands or is held, and on a lying part whose maker names no side: a reader then shows it as before the key.
- THE HASH: hashed where given; an absent key is not hashed (rule 5). No ride moves by this commit: no maker writes the key on this head. STATED: the stored and the judged rides through a topple move from the commit of the second boss roles' builder that writes it.
- THE GUARD (`state.ts`, `partStandStrays`): two clauses more: a side on a part that does not lie, and a side that is neither 1 nor -1. The bed's row asks it of every state of every ride, as before.
- THE PICTURE'S SEAM (`src/contracts/world.ts`, lent by the lead by name for this ONE key): `WorldItem.stand` carries `fall?: 1 | -1`, the rules' key handed on as it is; a dead part's item keeps it with the rest of its last word.
- Who: the second boss roles' builder writes it (`src/sim/boss/warlord.ts`: away from the rider, his own rule); the scene's builder hands it on; the giants' painter reads it. No line of theirs is moved here.
- Held by `tests/sim/contract/part-stand.test.ts` (4 tests more) and `tests/sim/contract/world-part-stand.test.ts` (2 tests more). Red first: 3 of 20 and tsc 18 lines (2fb234e8).

### The bolt's two numbers on the picture's seam: `WorldItem.boltTold` and `WorldItem.boltOver` (the round after the round after T53; Dec 6, 2026, 3:39 PM MT; the marks painter's R-BOLT-1 and R-BOLT-2 of MARKS 72; the lead's yes of 2:25 PM MT and his lend of 2:51 PM MT)

- The fault a fresh eye meets (the marks painter's report): a bolt of three pieces is filled three times, each fill from its own piece's start with its own head line; and with the first piece flown the next ends flat at the cut with no outline.
- `boltTold?: number` (`src/contracts/world.ts`, after `boltPath`): on an item that carries `boltPath` alone, how far the tell of the thing's FIRST piece has run, a share from 0 to 1; 1 from the tick that piece is live and after it is over. The same on every item of the thing in one picture. For ONE fill along the whole line.
- `boltOver?: number` (after `boltTold`): how many of the first places of `boltPath` lie behind pieces that are over, counted from the first with no piece skipped; a whole number from 0 to the list's places less one. For the end toward the mouth closed round.
- Absent, both: an item with no `boltPath`, and an item of a scene that does not write them yet; a painter then lays each piece as before.
- Who: the scene's builder writes them (`src/scenes/level/model.ts`); the marks' painter reads them. No line of `src/sim` is moved: the rules say neither number, the scene counts them from what it kept of the tell.
- Held by `tests/sim/contract/world-bolt-told.test.ts` (4 tests). Red first: 3 of 4 and tsc 9 lines (f4443890).
- A THIRD NUMBER (Dec 9, 2026, 7:42 PM MT; the marks painter's ask of 6:30 PM MT, the scene builder's pick of a number of its own, the lead's yes and lend in his ct38 of 7:35 PM MT): `boltGround?: number` (right behind `boltOver`): the place of `boltPath` at which the first piece still listed on the ground begins: the pieces, from the first with none skipped, that are listed on the ground no more, over or flying as the shot; a whole number from `boltOver` to the list's places less one; equal to `boltOver` while no piece is the shot. `boltOver` keeps its count and its readers. Absent: the ground line begins at `boltOver`, as before the number. The scene writes it, the marks' painter reads it; no rule reads it and no stored ride moves. Held by `tests/sim/contract/world-bolt-ground.test.ts` (5 tests). Red first: 2 of 5 and tsc 6 lines (cac08908).

### The figures of a row: `Hazard.figures` (the round after the round after T53; Dec 6, 2026, 3:40 PM MT; the lead's yes of 3:19 PM MT to the scene builder's muster row; settled by the scene builder, the second boss roles' builder and me)

- The plan (`game-plan/ENEMIES-bosses.md` l.522, l.524, l.526): six spectral guards form in one row along the wall and march; those beyond the round wall do not show; they are a formation effect, not helpers; they are the guards' own walk poses with a pale wash. The picture had the band alone: no word said which figure stands where.
- THE KEY (`types.ts`): `figures?: HazardFigure[]` on `Hazard`, `HazardFigure = { body: DataId; x: number; y: number }`. On a hazard that lays a row of figures alone (today W4 Muster Line, each side's hazard its own guards): the figures that SHOW on this tick, from the aisle outward; `body` the catalogue's id of the enemy whose walk the figure wears (as `Enemy.body`; the scene's `look` is made from it); `x`, `y` its ground point in L. Given from the tick the tell begins to the hazard's end.
- Additive. Absent = as before: a reader draws the band alone. No reader of the rules reads it. It is plain data of the state, so the hash of a state that says it moves, and of no other.
- THE GUARD (`figures.ts`, `figureStrays(hazards)`): a key that is no list, a figure that is none, a body that is no word, a place that is no number. A row of the bed (`tests/sim/integration/bed.ts`, `stateFaults`).
- PICK (`types.ts`, at the key; ENEMIES-bosses.md l.524): an empty list is let stand (no figure shows on this tick). To undo: one clause more in `figureStrays`.
- Who: the second boss roles' builder writes it (`src/sim/boss/warlord.ts`); the scene's builder lays each figure as a body of that look and washes it. No word of `WorldItem` is asked.
- Held by `tests/sim/contract/hazard-figures.test.ts` (7 tests). Red first: 6 of 7 and tsc 5 lines (6f26388f).

### Seen and hurting no more: `Hazard.seen` (the round after the round after T53; Dec 6, 2026, 3:52 PM MT; the lead's order of 3:30 PM MT on the lords builder's finding of 3:28 PM MT)

- The fault a player meets: the rider spends a `once` hazard at its landed hit and a spent hazard leaves the lists, so the fan of V1 Gate Sweep and the beam of F1 leave the floor bare for the rest of the strike, while the lord goes on sweeping. The plan (`game-plan/ENEMIES-lords.md` l.34, l.389): one damage event per card; the beam sweeps the marked angle.
- THE KEY (`types.ts`): `seen?: HazardSeen`, a word of `HAZARD_SEENS`, on a `once` hazard alone. `'hurting'`: written by its maker when it lays the hazard: it is to be seen to the end of its strike. `'spent'`: written by the rider's rule, and by no other hand, in the place of the phase `'spent'`, on the tick its hit lands or its group is spent: seen and hurting no more. Its phase, id, mark and place in the list stay; its maker goes on writing its shape; it ends as before.
- THE ONE READING (`seen.ts`): `seenSpent(hazard)`. Whoever asks whether a hazard can hurt reads it beside the phase; the scene and the painters read the hazard as live ground.
- THE GUARD (`seen.ts`, `seenStrays(hazards)`): a word that is none of the two; either word on a hazard that stays (`once` false). A row of the bed.
- Additive. Absent = as before. Hashed where given, so a ride moves from the commit of the first maker that writes `'hurting'`, not from this one.
- PICK (`types.ts`, at the key; ENEMIES-lords.md l.34): the key says no tick of the hit. To undo: nothing; a key beside it.
- Who: the lords' builder writes `'hurting'` (V1, F1) and keeps rewriting the shape (`frame.ts`, `laid`); the rider and field builder writes `'spent'` (`src/sim/rider/index.ts`, where the hit lands and where a spent group's mark is spent) and reads `seenSpent`; the marks' painter has the look. No line of theirs is moved here; no word of `WorldItem` is laid.
- Held by `tests/sim/contract/hazard-seen.test.ts` (8 tests). Red first: 7 of 8 and tsc 4 lines (116c070e).

### Two words on the picture's seam: `WorldItem.seen` and `WorldItem.solids` (the round after the round after T53; Dec 6, 2026, 4:19 PM MT; the lead's loan of 4:16 PM MT, of these two keys alone)

- `seen?: 'spent'` (`src/contracts/world.ts`, after `cut`; the marks' painter's ask of 4:08 PM MT): on an item of the row `warning` or `hazard` that the scene lists for a hazard of the state, `'spent'` from the tick the hazard's own `seen` says `'spent'` (`seenSpent` of `seen.ts`) to the end of its strike. Absent: a hazard that hurts or can hurt still, as before the word. The hurting word is not on the item. The scene's builder writes it; the marks' painter reads it, his look a sheet to the lead first.
- `solids?: { x; y; size; x2; y2 }[]` (after `gates`; the floors' builder's ask; the lead's ruling of Dec 6, 12:49 AM MT, row (c): "a solid that cannot break keeps its place"): on the kind `arenaWall` alone, the standing solids of the map that cannot break (a pillar, a stone, a wall of the map; never one a lord's ring cleared, never a raised barrier), each the five numbers of that solid's own item: its middle, its radius, its half spine (0, 0: round). At least those whose foot reaches the band (`BossRing.r` to that and `boss_arena_band_L`); the scene may list more. Absent or empty: the wall as before the word. The scene's builder fills it; the floors' builder leaves the wall's pieces off their feet.
- Additive, both. No item of the state and no maker's line is moved: no stored ride and no hash moves.
- PICK (`world.ts`, at `solids`; the lead's word "whose foot reaches the band"; `game-plan/BALANCE-feel.md` l.132): a solid reaches the band where any part of its capsule lies between the two reaches, as the field reads a prop's foot. To undo: the scene's fill alone.
- Held by `tests/sim/contract/world-seen-spent.test.ts` (3 tests; red first 2 of 3 and tsc 6 lines, e693cbd7) and `tests/sim/contract/world-wall-solids.test.ts` (3 tests; red first 2 of 3 and tsc 11 lines, b21acd4a).

### A signature's neutral ground: `BossFight.grounds` (Dec 6, 2026, 5:03 PM MT; `kit/REQUESTS.md` R26, the lead's yes of Dec 3, 4:12 AM MT; the mapper's row O275; the lead's yes to the row and the pick, Dec 6, 5:02 PM MT)

- The fault a player meets: the Hollow Sentinel of land 2 offers Crossed Graft and its card tells him to "Ride across the marked seam" (`game-plan/boss-cards/LA2-blackwood-weald.md` l.34); the seam stood in `fight.own['breaker.la2']` (`src/sim/boss/breaker-la2.ts`) and was drawn by nobody.
- THE KEY (`types.ts`): `grounds?: FightGround[]` on `BossFight`; `FightGround { id; kind; shape; since; until; state?; stateSince?; side? }`. Ground that is shown and is no hazard: it hurts nobody, stops nobody and slows nobody, and no rule reads it. A ground stands in the list from its `since` and only while `until` is ahead of the world's tick; absent: none is shown; never empty.
- THE ONE READING (`grounds.ts`): `groundsOf(fight)`, an empty list where there is none.
- THE GUARD (`grounds.ts`, `groundStrays(fight, tick?)`): the form of every ground, and with the world's tick that none is said before it is shown or stands past its end. A row of the bed.
- Additive. Hashed where given, in id order, so a ride moves from the commit of the first signature that writes it, not from this one.
- PICK (`types.ts`, at `FightGround`; LA2-blackwood-weald.md l.32, l.33): `kind` and `state` are open words their owner gives, as `role` and `pose` are, and `side` is the one fact of a line the plan asks beside them. To undo: a closed list and one clause of the guard.
- Who: the boss's builder writes it (Crossed Graft's seam first; the Hart's arrow, R45, may follow); the scene's builder lists it; the marks' painter has the look. No line of theirs is moved here.
- Held by `tests/sim/contract/fight-grounds.test.ts` (8 tests). Red first: 7 of 8 and tsc 2 lines (05f531de).

### A body that passes a gate: `Enemy.passesGates` (Dec 6, 2026, 5:34 PM MT; the weapons builder's ask of 5:31 PM MT, by the lead's order of 5:29 PM MT)

- WHY: the weapons reckon where a pushed body's owner will put it (the end of a push), and for the escaping Plunderer whose clock is over that place may lie past a gate (`BALANCE-feel.md` l.307; `ENEMIES-behaviours.md` l.488). His clock is in his owner's bag, so no other module can know that a gate does not stop him.
- THE KEY (`types.ts`, on `Enemy`): `passesGates?: true`. Its owner sets it on the body on every step it asks `stopsGround(solid, GATE_PASSER)` for it, and takes it off (never false) where it does not.
- THE ONE READING (`gate-pass.ts`): `passerOf(enemy)`, the passer to hand `stopsGround`: `GATE_PASSER` for a body that says the word, none for every other. A reader asks `stopsGround(solid, passerOf(enemy))`.
- THE GUARD (`gate-pass.ts`, `gatePassStrays(enemies)`): the word is true, or the key is absent. A row of the bed.
- Additive. Hashed where given, so a ride moves from the commit of the owner that first writes it, and only a ride with a Plunderer whose clock runs out.
- PICK (`types.ts`, at `passesGates`; `ENEMIES-behaviours.md` l.488): the word is the owner's answer of its last step; a module that steps before the owner reads the tick before. To undo: the owner writes the word a step ahead.
- Not picked: a door of the contract that reckons it (the contract would need the owner's clock).
- Who: the enemies' builder writes it (`src/sim/enemies/index.ts`, `solidsFor`); the weapons' builder reads it (`src/sim/weapons/frame.ts`, `pushEnd`). No line of theirs is moved here.
- Held by `tests/sim/contract/enemy-passes-gates.test.ts` (7 tests). Red first: 5 of 7 and tsc 2 lines (74ea36fd).

### How far a shape in flight has flown since its turn: `WeaponShape.sinceTurn` (Dec 6, 2026, 5:47 PM MT; the lead's yes of 5:41 PM MT, the effects painter's ask through the scene builder, 5:46 PM MT)

- WHY: a Rune Stone turns at a foe and at its box's edge (`BALANCE-weapons.md` l.703), and for the ticks after a corner the trace the scene draws behind a shape in flight lay along the new way, on ground the stone never crossed.
- THE KEY (`types.ts`, on `WeaponShape`): `sinceTurn?: number`, in L, on a shape that says `flight` alone: the straight way from the place it last turned (its release, where it has never turned) to its place on this tick. Nought on the tick of a turn or of the release. Written on every tick the shape is listed.
- THE GUARD (`shapes.ts`, `sinceTurnStrays(shapes)`): the word is a length of nought or more, on a shape in flight alone; and who owes it (below, Dec 8, 2026): a circle in flight that says none is a fault, a capsule in flight that says one is a fault, a sector in flight is asked for the form alone. A row of the bed.
- Additive. Hashed where given, so a ride moves from the commit of the weapon that first writes it.
- PICK (`types.ts`, at the bullet of `sinceTurn`; `BALANCE-weapons.md` l.703): the far end is the shape's place on this tick, not the place of the tick before. To undo: the sentence, and the writer takes the last step off.
- Who: the weapons' builder writes it (`src/sim/weapons/rune_stones.ts` first); the scene's builder hands it on; the effects' painter has the look. No line of theirs is moved here. The scene's item says it in `arc` on a flown circle (`src/contracts/world.ts`, at `shape`; the lead's loan of Dec 6, 2026, 6:01 PM MT, one sentence, no key): that way in L; 0 is nought and lays no trace on that tick, below 0 is not told and the trace is then drawn as before the word (restated Dec 10, 2026: the bullet RESTATED below). The scene's builder is the writer.
- Held by `tests/sim/contract/shape-since-turn.test.ts` (12 tests). Red first: 6 of 8 and tsc 3 lines (51c063e6); the guard's two halves of who owes it, 2 of 12 (e80d4f8a).
- The sentence of `world.ts` is held by `tests/sim/contract/world-stone-ways.test.ts` ((C), 6 tests of its 14). Red first: 3 of 12 (e8c50ab6); the restatement, 2 of 14 (4832883b).
- RESTATED (Dec 10, 2026, 5:12 PM MT; the lead's ct75 of 5:07 PM MT, on the effects' painter's ask of his hand-in `ec18a4e1`): on a flown circle `arc` 0 is NOUGHT, the tick of a turn or of the release, and no trace is laid behind it on that tick; `arc` BELOW 0 is NOT TOLD, and the trace is then drawn as before the word; a circle of no flight carries 0 in `arc`, as before the word. No new key. The pick that stood ("`arc` 0 reads both as not told and as nought, since on the tick of a turn there is no trace to lay") is undone: the trace of before the word is a whole trace, and on the one step where an edge sets the stone on itself it lay against the move of that set (the painter's ground).
- WHO OWES THE MARK OF NOT TOLD: the scene's builder (`src/scenes/level/model.ts`, where a flown circle's shape says no `sinceTurn`; it leaves 0 there today). Until his line stands a stone that is not told reads as nought and lays no trace; the rules send such a stone only by a fault, which the bed's guard `sinceTurnStrays` names. The effects' painter has the look of both. No line of theirs is moved here.
- PICK (the sentence of `src/contracts/world.ts` at `shape`): not told is any `arc` below 0, no one figure. To undo: a second word of the item, which is a key and the lead's.
- The name stands as `sinceTurn` (the lead, 6:01 PM MT): `Hazard.flown` already means another length.
- WHO OWES THE WORD (the lead's ruling of Dec 7, 2026, 10:37 AM MT, on the weapons helper's finding of 10:33 AM MT; a sentence, no rule and no hash moved): a shape in flight laid as a circle at its place owes it on every tick it is listed; a shape in flight laid as a capsule (the piece it flew on this tick: an arrow, a hatchet) says none, since its two ends tell its way on the tick. The guard `sinceTurnStrays` asks both halves (Dec 8, 2026, 1:44 AM MT; the lead's yes of Dec 7, 11:53 AM MT, once main held the weapons helper's `90229239`, as main `17fae168` does): a flown circle that says none is a fault, and a flown capsule that says the word is a fault. No rule and no hash moved: the guard reads the list and writes nothing. That every weapon's flown circle says it stays held on the weapons' side too, by the weapons' own test of the keep of the word.
- PICK (`shapes.ts`, at `sinceTurnStrays`; `BALANCE-weapons.md` l.703; the ruling names circles and capsules alone): a sector in flight owes nothing and may say the word; the guard asks it for the form alone. To undo: one line of the guard.


### A helper its boss sends, and one it stands still: `Enemy.goTo`, `harmlessUntil`, `pausedUntil` (Dec 6, 2026, 9:02 PM MT; OWED O297, ASKS N5 and N6, the boss roles builder's ask; the lead's yes of 9:00 PM MT)

- WHY: `boss-cards/LA3-blighted-mire.md` l.141, "Already risen guards walk to the indicated bank, harmless while moving"; `boss-cards/LA4-scorched-wastes.md` l.158, "pauses that opposite flank's guards for 1.0 s". The place and the pause stood in the Warlord's own bag (`src/sim/boss/warlord.ts`, `guardsTo`, `paused`), which the body's owner cannot read: a sent guard began no attack (`Enemy.holdAttackUntil`) but chased the knight with a touch that hurt, and a paused guard walked.
- THE KEYS (`types.ts`, on `Enemy`, each optional): `goTo?: Vec` (the place its boss sends it: it walks there and stands, in place of its chase), `harmlessUntil?: Tick` (its touch lands no hit before this tick), `pausedUntil?: Tick` (it does not walk before this tick). Written by its boss alone, in `boss.move`; a place is taken off (deleted) when the sending ends, a tick is taken off or left to pass, so a word ends by itself if the boss is gone.
- THE ONE READINGS (`sent.ts`): `sentTo(enemy)`, `harmlessAt(enemy, tick)`, `pausedAt(enemy, tick)`. The walk's reader is the body's owner, one tick later (step 6 calls `enemies.move` before `boss.move`); the touch's reader is where a body's touch is tested against the rider.
- THE GUARD (`sent.ts`, `sentStrays(enemies)`): a place is a pair of finite numbers; a tick is a whole number from nought on, never `NO_TICK` and never null. A row of the bed.
- Additive. Hashed where given (rule 5 of `hash.ts`), so a ride moves from the commit of the owner that first writes one, and only a ride that meets a Warlord whose guards are sent or paused. Held on the real loop: a ride whose bodies carry the three keys with no value hashes at every checkpoint as the ride without them (`tests/sim/integration/enemy-sent-ride.test.ts`).
- NOT a stun and not the post: no status is shown for a pause (`Enemy.shown`), `Enemy.stunUntil` stays the weapons'; `Enemy.post` (R73) is not widened, its `face` is a compass word of LA8 held by `postStrays`.
- PICK (`types.ts`, at `goTo`; `LA3-blighted-mire.md` l.141): one place for a body, as its boss names it; several sent to one place stand about it by their owner's own keeping apart. To undo: the boss writes a place for each.
- PICK (`types.ts`, at `harmlessUntil`; `LA3-blighted-mire.md` l.141): the touch alone; a strike begun before the sending runs out as it stands. To undo: the reader of a hazard's hit asks `harmlessAt` of its owner too.
- PICK (`types.ts`, at `pausedUntil`; `LA4-scorched-wastes.md` l.158): the feet alone, by the body's own walk; a push or a carry moves it as on any tick, and a paused body that is also sent walks on when the pause ends. To undo: one line of the owner's walk.
- Not picked: `goTo` as `Vec | null` (the asker's form: a null is hashed and a save keeps it; an absent key is neither); one key for the walk and the harm (a boss may hold a touch off a body it sends nowhere).
- Who: the boss roles' builder writes the three (`src/sim/boss/warlord.ts`, `writeGuards`); the enemies' builder walks and stands (`enemies.move`); the rider field's builder reads the touch (`src/sim/rider/index.ts`, the contact test). No line of theirs is moved here; their parts are movers and ride one round together on the lead's word.
- Held by `tests/sim/contract/enemy-sent-paused.test.ts` (11 tests). Red first: 9 of 11 and tsc 6 lines (40222abc).

### The place a hit on the knight came from: `riderHit.pos` (Dec 6, 2026, 9:40 PM MT; OWED O199, ASKS N3, the scene builder's ask; the lead's yes of 9:00 PM MT)

- WHY: his flinch is "away from the attacker" (`BALANCE-feel.md` l.252), and the kit's request for the rider's item says of its angle "or from the hit's place" (`kit/REQUESTS.md` l.25, R9). The event named a body (`from`) and no place, so a hit no standing body dealt (a mark with no owner, a shot whose owner is gone) is drawn as met head on, against his facing (`src/scenes/level/model.ts`, its PICK at `riderHit`).
- THE KEYS: `pos?: Vec` on the event `riderHit` (`events.ts`) and on the hit handed to `rider.hurt` (`RiderHit`, `modules.ts`). The maker of a hit names the place where it knows one; the rider sends it on as the event's `pos`. Absent = none: a reader reads `from` as before.
- THE ONE READING (`hits.ts`): `hitPlace(shape, x, y)`, where a mark's or a shot's hit comes from for a body at a place: the middle of a circle or a ring, the apex of a sector, the nearest point of the middle line of a capsule or a box, and for a shape with a hole that of its whole.
- THE GUARD (`hits.ts`, `riderHitPosStrays(event)`): a place is a pair of finite numbers, or the key is left out. A row of the bed's events.
- Additive, and no hash moves by it at all: an event is no part of the state. What moves is the picture of a hit, from the commit of the scene that reads it.
- PICK (`events.ts`, at `riderHit`; `BALANCE-feel.md` l.252): the place is where the hurt came from on the ground, not the body that owns it. To undo: the sender hands the owner's place where one stands; no reader changes.
- Who: the rider field's builder sends (`src/sim/rider/index.ts`, `land` and its two callers); the scene's builder reads (`src/scenes/level/model.ts`, `riderHit`); the sound may. No line of theirs is moved here.
- Held by `tests/sim/contract/rider-hit-pos.test.ts` (8 tests). Red first: 6 of 8 and tsc 4 lines (9763ecd8).

### The marks' edges over the weapons' effects: `WorldItem.edges`, the maker of a boss's mark, `WorldSink.riderBox` (Dec 6, 2026, 10:16 PM MT; the lead's order of 10:03 PM MT)

- WHY: "draw marks above weapon effects, never over the rider" (`game-plan/ENEMIES-lords.md` l.31, Danger marks). A weapon's shape is laid over a mark, so under a build's spells a mark's rim is lost. The scene lists every hurting mark once more after the last weapon's shape, behind a switch of its own; the painter of marks lays its two edges there.
- THE WORD ON THE ITEM (`src/contracts/world.ts`, after `maker`): `edges?: true`, on that last listing alone. The item says `line` too, so a painter of before the word lays the pale line of it and never the whole mark (the scene's builder's caution, "it fails soft"). Painted: the dark outer edge and the pale inner edge (`GAME-PLAN-settings.md` l.118); no wash, no fill and no front.
- THE MAKER (`world.ts`, `maker`; `types.ts`, `Hazard.ownerId`): the sentence is turned, no sender is: a boss's and a lord's mark name their body already (STATED from a search of the writers of `ownerId` in `src/sim`, not proven writer by writer; the guard asks it of every ride of the bed). THE ONE READING (`maker.ts`): `makerOf(hazard)`, the body's id whichever module owns the mark, null for `NO_MAKER`. THE GUARD (`maker.ts`, `makerStrays(hazards, nextEnemy)`): a whole number, `NO_MAKER` or an id the state has given. A row of the bed.
- THE KNIGHT'S BOX (`world.ts`, on the sink beside `laidBox`): `riderBox?(): LaidBox | null`, the box about his painted body in this picture; no asking of `laidBox`, since his item's id 0 may be an enemy's too. Absent: the painter lays nothing of an item with `edges`.
- Additive, and no hash moves by it: no key of the state is added. What moves is a picture, from the commits of the scene (the listing, its switch on) and of the marks' painter.
- PICK (`world.ts`, at `edges`; the order: "WorldItem.edges, or line as edges; your pick, say which"): a word of its own beside `line`. To undo: take the field out; the listing is then a second `line`.
- Who: the scene's builder lists the item, drops `h.owner === 'enemies'` at his `maker` and fills `riderBox` in his view; the marks' painter paints the two edges and asks the two boxes. No line of theirs is moved here.
- Held by `tests/sim/contract/world-mark-edges.test.ts` (15 tests). Red first: 9 of 15 and tsc 12 lines (51c365fd).

### The words two modules share in a bag: `director-words.ts` (Dec 7, 2026, 12:26 AM MT; OWED O433, O43, O44 and O1884, the row of `pending` and `crossing`; the lead's yes of Dec 6, 10:05 PM MT)

- WHY: the enemies read six words of the director's own bag by a typed string (`lessonUntil`, `lessonRole`, `lessonTold`, `gap`, `crossing`, `pending`), and the director carries two words of a withdrawn elite's bag (`left`, `note`): stand-ins that named themselves, each waiting on a word of the contract. No player meets any of it.
- THE NAMES: `DIRECTOR_WORDS` (the director writes, the enemies read) and `CARRY_WORDS` (the enemies write, the director carries).
- THE ONE READINGS: `lessonOf(state)` (the beat that runs: its end, its role, whether its first tell was seen; `ENEMIES-behaviours.md` l.38, l.646), `ringGapAt(state, tick)` (`BALANCE.md` l.326), `crossingAt(state, tick)`, `promisedBodies(state)`, `carryOf(enemy)` and `carryBack(enemy, carry)` (`ENEMIES-bosses.md` l.71).
- THE GUARD (`directorWordsStray(state)`): each of the six, where the bag holds it, has its form. A row of the bed.
- NO HASH MOVES, by this or by the owner's turning: the words lie where they lay, in the form they had. Held on the real loop by `tests/sim/integration/director-words-ride.test.ts`: at every call of the enemies in the bed's kiter's ride to the first ring (it meets a lesson's beat with its role and its tell, a warning's promise and a ring's gap) each reading says what the enemies' line of today says, and a ride that asks the readings is the ride that asks none.
- PICK (`director-words.ts`, its head; `work/OWED.md` O433: "A field of the contract (A's) would replace three reads"): readers over the bag and not fields of the state, since `lessonUntil` and `gap` lie in the bag from tick 0 and a field would move the hash of every stored ride. To undo: give the state the fields and turn the bodies of these functions alone.
- Who: the enemies' builder turns his six reads (`src/sim/enemies/index.ts`: `promisedBodies`, `openBook`, `capOf`, the body's first tick twice; `hand.ts`, `inLesson`) and the director's two (`src/sim/director/index.ts`, `withdrawElites` and the return) into calls. No line of his is moved here.
- Held by `tests/sim/contract/director-words.test.ts` (15 tests) and `tests/sim/integration/director-words-ride.test.ts` (2 tests). Red first: 6584e785 (17 of 17 red, tsc 4 lines) and 96015691 (the ride lengthened to the first ring, the bed's kiter its rider: 17 of 17 red).

### The boxes a mark's edges are left out of: `WorldSink.coverBox` (Dec 7, 2026, 3:24 AM MT; the lead's ruling of 3:12 AM MT, row (a), by the scene builder's mail of 3:20 AM MT; the lead's lend of the one door, 3:22 AM MT)

- WHY: the edges of a danger mark are laid after the last weapon's shape (`WorldItem.edges`), so over every body and every health mark. The ruling: "both lines left out of the box of EVERY body laid in the picture and of every health mark, so over a foe stands only what addendum 029 ruled" (the pale line of the listing with `line`; nothing of a mark over a health bar: `kit/addenda/029-the-pale-line-of-a-danger-mark.md`, rules 3 and 5).
- THE DOOR (`src/contracts/world.ts`, on the sink beside `laidBox` and `riderBox`): `coverBox?(i: number): LaidBox | null`, the box about the pictures laid so far in this picture for ONE item of the kind enemy or of the kind health, the i-th of them counted from 0 in the order they were laid; null past the last. A painter walks i from 0 until null. No new type; `LaidBox` does not move.
- WHAT IS AMONG THEM: one box an item, not one a body (a body laid by two items has two; a health mark has its own; the mount's bar is of the kind health). The knight is not: `riderBox` stays his word. This picture's box alone, of a mark's maker too: the grown box of a maker whose mark stands is asked by `laidBox(maker)` as before (the scene's builder's pick, marked at the door).
- Absent: the one who lays cannot say, and the marks' painter then lays nothing of an item with `edges`, as with `riderBox`.
- A PICK (`world.ts`, at `coverBox`; the scene's builder: "If you would rather another name or a count beside it, say so"): his name, a number in, and no count beside it: the walk ends at the first null, so no count can part from the boxes. To undo: a second word `coverCount?(): number` beside it; no reader of the walk moves.
- Additive, and no hash moves by it: no key of the state is added and no rule reads it. What moves is a picture, from the commits of the scene (the boxes) and of the marks' painter (the cut).
- Who: the scene's builder answers it in his view (`src/scenes/level/view.ts`) and holds it by `tests/scenes/level/cover-box.test.ts`; the marks' painter walks it for an item with `edges`. No line of theirs is moved here.
- Held by `tests/sim/contract/world-cover-box.test.ts` (8 tests). Red first: 3 of 8 and tsc 7 lines (16b941c8).

### `WorldItem.keptUntil` said of a warning too: a land rule's patch in its harmless fade (Dec 7, 2026, 3:26 AM MT; the lead's word of 3:22 AM MT; the mapper's row O1898, the scene builder's)

- WORDS ALONE (`src/contracts/world.ts`, the sentence over `keptUntil`): no type moves, the word was a number on every kind already. The sentence gave it to a kept shape alone; the scene lays it on an item of the kind warning too (`src/scenes/level/patch-fades.ts`), so a painter that read the seam alone would not look for it there.
- WHICH TICK: on a kept shape `keptUntil` is the LAST tick the scene lists it; on a patch in its fade it is the FIRST tick the scene lists it no more, as `endAt` on a mark is the first tick the rules list it no more. The share spent reads the same on both, `sink.now` less `endAt` over `keptUntil` less `endAt`: on the patch 0 at its first kept picture and under 1 at its last.
- Absent on a patch the rules still list, on one the rules took off before its `endAt` (dropped, no fade: the scene's pick) and on a mark whose card names no such fade.
- Who: the scene's builder lists the patch on (built); the marks' painter lays the fade (his row O1883). No line of theirs is moved here.
- Held by `tests/sim/contract/world-kept-until.test.ts` (7 tests, 3 of them new). Red first: 1 of 7 (9087041f).

### The word of each body: `SpawnRequest.tougher`, `Enemy.tougher` (Dec 7, 2026, 9:51 AM MT; the lead's order of 9:35 AM MT; E16, my name for the ask)

The plan: `ENEMIES-behaviours.md` l.717 to l.719 (the tougher forms from level 6 on arrive by the clock, one learned role at a time beside plain ones), l.643 ("These rows govern new arrivals, not removal of prior-wave bodies") and l.645 ("Previously living bodies retain their scripts"). The fault it answers: the game read the number of the level, one word for every regular body from the level's first step (`tougher(state, ctx)` of `src/sim/enemies/reads.ts`), and the scene painted by the same number; a schedule of the director had no word to carry to the body, and the scene none to read. The enemies builder's reading and table: `work/reports/enemies_builder.md` at `40875ae1`, his entry of 9:26 AM MT. The names were settled with him by mail (his yes, 9:49 AM MT).

- THE WORDS: `SpawnRequest.tougher?: true` (`modules.ts`, after `parent`) and `Enemy.tougher?: true` (`types.ts`, after `parent`). Absent = plain, as every asking and every body before them. No type more, no event, no call, no reader function: the word is read bare, `enemy.tougher === true` (the enemies builder's choice and mine).
- NEVER `false`: the type is `true`. Plain is the word's absence, so plain has one spelling in the state and one hash.
- WHO WRITES: who asks for the body writes the asking's word (the director; the enemies on their own spawn of a tougher parent's child). The enemies copy it to the body at the spawn, alone and never after: a body is plain or tougher from its spawn to its end.
- WHICH BODIES: the enemies' rule says it, no list in the type. As the enemies builder words it: a body of the waves, of an event, of a file, the gold runner, the flock, a tougher Splitter's child; no elite, named elite, giant, boss, helper or part.
- WHO READS: the enemies' rules (in the place of the level's number), the scene (which picture of a regular it names; `WorldItem.picture` stays the scene's one word to a painter, nothing of `src/contracts/world.ts` moves here) and the bodies' pictures.
- IT IS A PART OF THE STATE: the hash moves with it. THIS CUT MOVES NOTHING: nobody writes either word yet, the contract's stub spawn copies nothing, and `tougher(state, ctx)` stands as it was. The rev that FILLS it (the enemies builder's, with the director's schedule) moves the state of the levels from 6 on, and the stored rides of those levels are made anew with that rev.

How it is held: `tests/sim/contract/tougher-word.test.ts` (6 tests; red first `3d453d7d`: 1 failed of 6, and 11 lines of tsc with no such word): each word stands in its own interface as an optional `true`, once, and no flag of two values; absent on an asking and on a body, both read as plain; the stub copies nothing and the state is as with a plain asking; written, the hash moves and comes back; through a save whole; `false` is no value of either (tsc).

### The sign of a barrier's id: `isBarrierId`, and the stub field's ids (Dec 7, 2026, 1:53 PM MT; the lead's ruling of 1:43 PM MT on my finding of 1:40 PM MT)

The plan: `ENEMIES-bosses.md` l.161 ("When a boss dies, everything it made is cleared at once"). The fault it answers: the real field's barrier ids fall from -1 (`src/sim/field/barriers.ts`, `nextId`, its own pick since Dec 3: a solid of a cell or a pillar has an id of zero or more, so no id under zero is a solid's); this folder's stub field gave ids that ROSE from 1; and the contract promised no sign. Five signatures of the boss kept -1 for "no barrier" and read `solid >= 0` as "there is one" (`breaker-la3.ts`, `breaker-la7.ts`, `breaker-la8.ts`, `marksman-la2.ts`, `marksman-la4.ts`). Their tests ride the stub and were green; on the real field each read said "none" of a barrier that stood. Seen on the real loop by the bed's probes: in LA7.2 the Boggart's stone was never hauled and a second was planted beside it; in LA3.8 the Colossus's disk was not lowered at his death.

- THE SENTENCE (`types.ts`, over `Barrier`): a barrier's id is UNDER ZERO, the first of a level -1 and each later one lower by one; a solid of the level has an id of zero or more.
- NONE IS NO NUMBER: a module that keeps a barrier's id and may hold none keeps `undefined` or `null` for none (as `skylord.ts`, `runner.ts`, the lords' frame and the enemies' ridges do), and never reads `id >= 0` as "there is one". -1 is an id: a `lower` of a stand-in -1 would take off the first barrier of the level, whoever raised it.
- THE READER: `isBarrierId(id)` (`state.ts`), true for an id under zero. For a reader that holds an id of `solidsOf(state)` and asks which kind it is; a holder's own "have I one" is its own `undefined`.
- THE STUB (`stubs.ts`, `stubField.raise`): the same ids as the real field for the same raises. What the stub does NOT do stands as it was: it moves nothing under the barrier and notes nobody as passing.
- WHAT MOVES: nothing of the real rules by this cut: the real field stood so already, and no ride on the real modules reads the stub. A test that rides the stub and leans on the sign turns red with it: that is the fault shown, and its cure is in the five files (the boss roles builder's half of the same round). `src/data/MANIFEST.json` does not move.
- NOT IN THIS CUT, said to the lead: the ORDER of `state.field.barriers`. The real field keeps the list in rising id order, so the barrier laid last stands FIRST; the stub adds at the END, so on the stub the list is in the order laid. Six tests of the boss's folder read the list in the order of the raise.

How it is held: `tests/sim/integration/barrier-id-sign.test.ts` (2 tests; red first `b3bb49ac`: 1 failed of 2, the stub's ids 1 to 10 against the field's -1 to -10): the same raises give the same ids on the stub field and on the real one, each a barrier's by `isBarrierId`, none twice; and no solid of the real field's own list has a barrier's id.

### Which of its shapes a weapon's shape is: `WeaponShape.what` (Dec 9, 2026; the lead's order ct31 on the effects' painter's finding Q7; `kit/REQUESTS.md` R208)

- WHY: the Frostfire Maelstrom lays its ice ring and its fire ring as two rings of one weapon and one form (`src/sim/weapons/frostfire_maelstrom.ts`; `BALANCE-weapons.md` l.1115, "Each cooldown sends an ice ring, then a fire ring"), and no word of the shape told a painter which of the two a ring is.
- THE KEY (`types.ts`, on `WeaponShape`): `what?: string`, the weapon's own word, the same on every tick the shape is listed. The Maelstrom says `ice` and `fire`; the Stormward Snares say `bolt` on a bolt's circle and nothing on a snare's (`BALANCE-weapons.md` l.1107, "Each snap calls a bolt on the snared spot"; the lead's yes wb28 of Dec 9, 2026, 3:52 PM MT to the weapons' builder, as he told it at 5:17 PM MT); the Wild Hunt says `mark` on the circle of a mark on a marked body and nothing on a falcon's or an arrow's (`BALANCE-weapons.md` l.1122, "A falcon dive marks its target"; a picture that hits nothing; the weapons' builder's word of 9:03 PM MT, by the lead's fx26 and fx29 to him). Absent on every other shape: as before the word. The weapons fill it; no rule reads it.
- THE GUARD (`shapes.ts`, `shapeWhatStrays(shapes)`): a shape that holds the key holds a word of one letter or more; a shape that says no word holds no key. A row of the bed.
- THE SEAM (`src/contracts/world.ts`, the item's `what`; the lead's yes and loan ct32 of 2:39 PM MT, one clause of the sentence, no key): on kind shape the scene carries the weapon's word as it is; on a barrier the key says what it said before.
- PICK (`types.ts`, at the bullet of `what`; the order names "an optional string said by the weapon" and no list of words): no list of words in the contract. To undo: a list beside `BARRIER_WHATS`, and the guard asks it.
- WHAT MOVES: nothing by this cut. No weapon says the word yet, and a shape with no word hashes as before the key. The word is hashed where given (`hash.ts`, rule 9), so a ride that lays the Maelstrom's rings moves from the commit of the weapon that first says it. `src/data/MANIFEST.json` does not move.
- Who: the weapons' builder says the words (`src/sim/weapons/frostfire_maelstrom.ts`, `src/sim/weapons/stormward_snares.ts`; his `1a524e02`, not under this head; `src/sim/weapons/the_wild_hunt.ts`, his `14e03ea5`, not under this head), the scene's builder carries them to the item, the effects' painter reads them. No line of theirs is moved here.
- Held by `tests/sim/contract/shape-what.test.ts` (15 tests). Red first: 9 failed of 11 on `a099957e`; the two of the Snares' word, 2 failed of 13 on `813caa87`; the two of the Wild Hunt's word, 2 failed of 15 on `11a1c4d8`.

### One word more of a hazard's footprint: `ticks` (Dec 9, 2026; the lead's order ct33 of 2:55 PM MT, "as dive was ruled"; the marks' painter's piece `0b9bcb70`)

- THE WORD (`types.ts`, `DANGER_MARK_KINDS`, right behind `dive`): the Shockwave ring of a boss or a lord whose tell is the plan's way A, ticks (`game-plan/ENEMIES-behaviours.md` l.52, "Boss or lord Shockwave ring", "**A/B**: tick or radial fill"; `game-plan/ENEMIES-bosses.md` l.280, the Quake Stomp's Tell: "Short ticks run outward along the band"). It says the way of the tell and nothing of how the band strikes.
- WHO WRITES IT: the maker of the hazard, in `Hazard.mark.kind`, on the band of a card whose Tell says way A, with `mark.shape` the band as told (a fan with its hole and its way out, or a whole ring). No maker writes it yet (`types.ts`, the line of who writes it: none yet); the boss' builder writes it on the Ogre's Quake Stomp by the lead's order. A Shockwave ring of way B keeps the word it has, or none.
- A family of its own with no front (`markFamilyOf('ticks')` is `'ticks'`, `markFrontOf` null), as `dive` is: no reader takes it for a ring or a cone by its word.
- PICK (`types.ts`, beside the list; the order names the word and no place): right behind `dive`, the ring's kin together; `chevrons` stays the list's last word. To undo: take the word out, and its maker's line with it.
- WHAT MOVES: nothing by this cut: no hazard carries the word. The word is state, so a ride moves from the commit of the maker that first writes it. `src/data/MANIFEST.json` does not move.
- THE PAINTER'S KEY CAME FIRST: `tests/world/marks/footprints.test.ts` types every word of the list (with the word in the list and no key there tsc is red at its `KINDS`); the marks' painter laid the key ahead of the contract in `78f019ec` (asked 3:05 PM MT, his sha of 3:10 PM MT), which stands under this cut by a merge.
- Held by `tests/sim/contract/mark-ticks.test.ts` (6 tests). Red first: 3 failed of 6 on `a099957e`; the other 3 red by throwaways (the journal).

### Four words more of a hazard's footprint, each one card's aura: `aura.howl`, `aura.toll`, `aura.sun`, `aura.chime` (Dec 9, 2026; the marks' painter's ask of 10:08 PM MT, the mapper's row O1738; built by rule 24 (1), the contract being its builder's piece)

- The gap: the plan dresses five neutral auras of the elites, each its own way (`game-plan/ENEMIES-elites.md` l.43, l.120, l.207, l.273, l.552), and each was written with the one word `aura`, so a painter could not tell them.
- The words: four in `NEUTRAL_MARK_KINDS`, right behind `aura`, in the order of the plan's cards: `aura.howl` (Pack Snarl, the Alpha Dire Wolf), `aura.toll` (Drowned Toll, the Coven Mire-Witch), `aura.sun` (Solar Standard, the Sun-Priestess), `aura.chime` (Harmonic Cadence, the Chime Caller). The plain `aura` stays the Captain's and the War Banner's. Each says which aura it is and nothing of its look.
- The family: each is the aura's word, a point and one word more (`markFamilyOf` gives `aura`; `markFrontOf` null). A reader that asks whether a mark is an aura asks the family and compares no pointed word by name. READ under this head, three places compare the word `aura` by name and are their owners' to turn before a maker writes one of the four: `src/scenes/level/model.ts` (twice, by `AURA_MARK` of `kinds.ts`), `src/sim/enemies/elites/play.ts` (the guard of a second aura) and `src/sim/enemies/elites/cards.ts` (the live time of an aura's ring).
- No rule reads which: each stands under the rule of the neutral kinds as `aura` does (`neutralMarkStrays`).
- PICK (`types.ts`, beside the list; the plan names no word for any): the painter's four names, in the aura's family. To undo: take the four out; their makers write `aura` again.
- WHAT MOVES: nothing by this cut: no hazard carries one of the words. A word is state, so a ride moves from the commit of the maker that first writes it. `src/data/MANIFEST.json` does not move.
- THE PAINTER'S KEYS COME FIRST, as with `ticks`: `tests/world/marks/footprints.test.ts` types every word of the list, so with the four in the list and no key there `tsc` is red in that one line.
- Held by `tests/sim/contract/mark-aura-words.test.ts` (10 tests). Red first: 6 failed of 10 on `39f6c7c6`. `tests/sim/contract/r71.test.ts` asked that the neutral list be four words long: it asks now that its families be the scene's four.

### The block's word: `RiderHitResult.blocked` (Dec 10, 2026, 9:58 AM MT; the keeper's row O2717; the lead's rulings of 9:50 and 9:53 AM MT on the integration's finding of 9:21 AM MT)

- THE FAULT (MEASURED on the real loop, `work/INTEGRATION.md`): the Iron Bulwark's block turned a bolt's hit, the bolt stayed live over the knight, who stood under no safety, and landed its hit on the next step. On two half rides of LA1.2, 19 hits of a hazard of one hit were turned and 16 of them were followed by a landed hit on the very next step.
- THE PLAN: `game-plan/BALANCE-weapons.md` l.572, "a charged shield turns the next hit that would remove rider health into 0"; `game-plan/ENEMIES-behaviours.md` l.246, "stopped at first wall or rider impact"; l.257, "The fan deals one Hit maximum to the rider, not one per ray".
- THE RULING: "a shot of one hit that the block turns is spent as on a landed hit ... the block turns the hit into 0; it does not undo the impact. Nothing else of a blocked hit changes: no health, no timer, no count of a landed hit." And of a cast: "a blocked hit is the casts one Hit and the marks of its cast after it are spent as on a landed hit. A shot of another cast in the next steps may land".
- THE WORD (`modules.ts`, `RiderHitResult`): `blocked?: true`, true when `weapons.block` turned the hit; absent on every other answer, never false. `landed` stays false, `taken` 0, `waived` false.
- THE CLOCKS (the lead's ruling of Dec 10, 2026, 11:02 AM MT, row O2720, which takes "no timer" out of the ruling above; `ENEMIES-behaviours.md` l.27, `BALANCE-weapons.md` l.572 and l.573): "A hit that the shield turns into 0 is a landed hit of 0. It starts safety_after_hit_s and contact_damage_interval_s, both rider-wide, exactly as the hit it stopped would have." The rider starts the safety on any blocked hit and the touch's interval on a blocked touch; "A hit inside that safety removes no health and so asks no charge". The health, the count of landed hits and the `riderHit` event stand as ruled at 9:50 AM MT: none goes with a block. The fault it cures (MEASURED on the real loop, `work/INTEGRATION.md`): of 28 touches the block turned on three half rides of LA1.2, 24 were followed by the same body's touch landing on the very next step.
- WHO SAYS IT: the rider, on the one answer of a hit (behind `hurt` and behind its own step 10). WHO READS IT: the rider's step 10 (`takeHits`), which spends a hazard of one hit (`Hazard.once`) on it as on a landed hit, with the marks of its cast after it. A touch is no hazard: its body stands. The enemies' reader of a spent shot (`hazardEnded`, `hit: true` for a shot a step not the enemies' spent) stands as it is, by the ruling of 9:53 AM MT, (a): a blocked shot met the rider.
- WHAT MOVES: nothing by the word alone (a type and its comment; the stub says no such key). With the rider's lines, every ride on which the block turns a hazard of one hit moves from that step on. Of the 23 stored rides (`replays/`, `judged/`) none moved under a throwaway of the two lines (MEASURED Dec 10, 2026, 10:01 to 10:22 AM MT); the rider's own lines are to be ridden again by their builder.
- Held by `tests/sim/contract/revision1.test.ts` (the answer of a blocked hit, and the key absent on a hit that lands, on one a safety turns and on the stub's) and, on the real loop, by `tests/sim/integration/bulwark-block-ride.test.ts`. Red first: the journal has the counts.

### The place of the Hierarch's standard: `BossFight.standard`, `standardStray` (Dec 10, 2026, 4:04 PM MT; the keeper's row O698; the lead's yes ct73 of 4:01 PM MT on floor reader 8's finding of 3:32 PM MT)

The rule: `kit/addenda/014-the-hierarchs-standard.md`, rule 1: "A fight of the Hierarch has one place for its standard. It is found once, when the ring locks, and it holds to the fight's end." Rule 4: "Where no place in the ring passes, no square is laid in that fight ... Such a fight is one line to the manager: the level, the seed and the field."

- The gap: the place lived in the boss module's own bag alone (`fight.own['warlord.la8'].place`, `src/sim/boss/warlord-la8.ts`, `SquareOwn`). The bed could not print the line rule 4 owes without reaching into that bag, which no reader outside a module does.
- The word: `BossFight.standard?: Vec | null`. Absent = the fight has no such rule, or its place is not sought yet (a Hierarch's fight before its ring locks). `null` = sought when the ring locked, and no place in the ring passes rule 2's test: no square is laid in this fight. A place = the standard's place, in L of the world.
- Who writes it: the boss module, on the tick it seeks the place, once. From that tick to the fight's end the key holds what it was given. Its own bag keeps its own copy for its rules. WRITTEN since Dec 10, 2026 (5:21 PM MT; the scaffold builder's `0b0810d2`, the lead's R226): `fight.standard = ` in `src/sim/boss/warlord-la8.ts`, in `begin`, where the place is found at the ring's lock; the Warlord of the kit with no signature writes none. The line of T53 in `types.ts` names the file in the one form (`WRITER of BossFight.standard`), held by `tests/sim/contract/writers-named.test.ts`: it stood as `none yet` until that head, went red on it (1 of 6), and is turned over it. It is not the Warlord's `own.standard` (`src/sim/boss/warlord.ts`), the id of a standard's body in that module's own bag.
- Who reads it: the bed's reader of rule 4 (`tests/sim/integration/place.ts`, floor reader 8's, on loan under four bounds), and whoever paints the planted standard (rule 9).
- The guard: `standardStray(fight, was?)` of `state.ts`: true for a place that is no two finite numbers; and, asked with the same fight a step before, for a place that moved, a null that became a place, a place that became null, or a key that went. A key newly written, another fight a step before, and no fight are no stray. NOT ASKED by the bed yet: it asks it when the word is filled.
- It is hashed with the fight (the hash takes the fight whole). WHAT MOVES: nothing by this cut: no fight carries the key. A Hierarch's fight hashes anew from the commit of the maker that first writes it; the stored rides that hold such a fight are told anew in that head. `src/data/MANIFEST.json` does not move.
- PICK (the addendum names the place and no word for it): one key of three readings and no second key for "none passes". Reason: a reader must tell "no such rule" from "sought and none", and a place and its absence are one fact. To undo: `standard?: Vec` and `standardNone?: true`.
- Held by `tests/sim/contract/boss-standard.test.ts` (6 tests). Red first on `b42ce42b`: 3 failed of 6 at run time (`standardStray is not a function`), and by tsc with no such key.

### The Rot that stands on a body, for a hit that is no weapon's: `WeaponsModule.rot` (Dec 10, 2026, 5:39 PM MT; the keeper's row O2883; the lead's ruling ct76 of 5:07 PM MT; the rider and field builder's ask of 5:32 PM MT)

`game-plan/BALANCE-build.md` l.124, the Powder Keg: "Rot can amplify up to the same listed HP cap". l.90, Rot: "All non-scripted damage gains the strongest unexpired bonus, including status ticks and mutation hits. The evolved Flail's larger weapon row replaces the normal bonus, it does not add to it."

- WHY: the lead ruled Rot's raise on the Keg's hit owed (O2883); the field sends that hit and imports no module, and the size of the Rot on a body is in no word of the contract: `Enemy.shown` says that Rot stands, not how strong (the norm, the evolved Flail's larger row, a mutation's stage).
- THE DOOR: `rot?(state: State, ctx: Ctx, enemyId: number): number` (`modules.ts`, after `shapeHits`): the strongest unexpired bonus on the body now, in the unit of `status_rot_damage_taken`; 0 for a body with no Rot, and for a body gone or unknown. It writes nothing of the state, sends no event, draws from no stream; asked twice of one body on one tick it answers the same. The door lays no bonus and no cap: the asker does.
- Who fills it: the weapons (their `rotOn` of `src/sim/weapons/frame.ts` is that reading). NOT FILLED YET by this cut; the lead's yes of Dec 10, 2026, 5:43 PM MT (ct77), the row of `kit/REQUESTS.md` his to write. Who asks it: the field, for the Powder Keg's hit alone, today; a second asker is a new row.
- Optional: no stub, no state field, no event, no hashed key. Absent = the asker's own stand-in, named by the asker as a PICK with its undo (the field's: the norm where `Enemy.shown` names `rot`). WHAT MOVES: nothing by this cut; a ride moves from the commit of the field that first raises a Keg's hit.
- PICK (the ask named `rot`): a door that answers a number, and no key on `Enemy`. Reason: a key on the body is state, hashed, and moves every ride with Rot in it; the door is read only and moves none. To undo: the door, and a key of the body in its place.
- Held by `tests/sim/contract/weapons-rot.test.ts` (5 tests). Red first: 2 of 5 at run time and 8 lines of tsc.
- NOT HELD here: that the weapons' answer is the strongest unexpired mark (their test), that the field's hit is raised and capped (the field's test, and `tests/sim/integration/keg-ride.test.ts`, the expected failure of O2883, on the real loop).

### A windup is committed: `BossModule.committed`, `committedNow` (Dec 10, 2026, 5:48 PM MT; the lead's ruling ct77 (3) of 5:43 PM MT on the integration's finding of 5:37 PM MT)

`game-plan/BALANCE-build.md` l.96, LR67: "A giant, boss or lord may hard-freeze only in a move, rest or recovery without a committed hostile tell or strike. A Freeze attempt during a committed tell or strike instead applies the hard-body slow below for the resisted Freeze duration; do not slide known tells, cancel attacks or move script phase gates."

- WHY (MEASURED on the real loop, LA1.5, the Bombardier, Dec 10, 2026): a weapon's Freeze that fell on the first step of the windup before Keg Lob, where no hazard of the boss stands yet, was laid as a hard Freeze (`stunUntil`, `frozen` shown, no hard-body slow); the fight counts its windup as attacking and holds nothing, so the tell came on its step and the boss threw while shown frozen. The weapons read "committed" from the hazards alone (the lead's ruling of Dec 2, 2026, made before the fights had a windup of their own). The lead ruled: a windup is committed; it is none of a move, a rest or a recovery.
- THE DOOR: `committed?(state: State, ctx: Ctx, enemyId: number): boolean | undefined` (`modules.ts`, on `BossModule`, after `rest?`). true from the first step of a windup to the end of its strike; false while the fight says the body walks, rests or recovers; undefined where the fight of this body says nothing, and for a body that is not the module's, gone or unknown. Read only: it writes nothing, sends no event, draws from no stream; the same answer twice on one tick.
- THE ONE WAY TO ASK: `committedNow(state, ctx, enemy)` (`state.ts`). THE WORD ADDS AND NEVER TAKES AWAY (the lead's ruling ct81 of Dec 10, 2026, 7:00 PM MT): the body is committed where the fight says yes, with or without a hazard, and where a hazard of the body's own, of its own module, is in its tell or live, whatever the fight says: yes, no or nothing. A false of the fight does not lift a standing hazard. (Before ct81: the fight's yes or no was the word, and the hazards were read only where there was no answer.)
- Who fills the door: the boss builder for the bosses and the giants (`src/sim/boss/index.ts`), the lords' builder for a lord, the boss roles' builder where a role has a windup of its own (`src/sim/boss/role.ts`, the Bombardier first). Who asks: the weapons' builder, `committed` of `src/sim/weapons/frame.ts`, through `committedNow`. NOT FILLED and NOT ASKED YET by this cut.
- Optional: no stub, no state field, no event, no hashed key. WHAT MOVES: nothing by this cut. From the commits that fill and ask it, a ride that meets a Freeze of a weapon inside a windup moves; which stored rides do is UNKNOWN.
- PICK (the lead's words name "a word of the contract"; the form is mine): a door that answers yes, no or nothing, and no key on the fight or the body. Reason: a key is hashed state and would move every ride with a windup in it; the door moves only the rides the ruling means to move; and three answers let a fight say "not committed" against a hazard that outlives its strike, or say nothing and leave the hazards to speak. To undo: the door and the reader, and a key in their place.
- FALLEN PICK (mine of 5:48 PM MT; fell by the lead's ruling ct81 of Dec 10, 2026, 7:00 PM MT): "where the fight says no, a hazard of its own does not commit it". The lead, by LR67: "THE WORD ADDS AND NEVER TAKES AWAY. A fight is committed when its module says true OR while a hazard of the bodys own still stands, also in a walk, rest or recovery; a modules false does not lift a standing hazard, so the slow is laid there as before the word." A marked pick of the lead's; to undo: the one line of `committedNow` (`??` in place of `=== true ||`).
- Held by `tests/sim/contract/boss-committed.test.ts` (10 tests since ct81; 9 before). Red first on `dc291c39`: 7 of 9 at run time and 5 lines of tsc.
- NOT HELD here: that a fight's answer follows its phases (each filler's test), that the weapons lay the slow and no hold (theirs), and the whole on the real loop (the stage of `tests/sim/integration/freeze-windup-ride.test.ts`).

### A Hold let go because its item is no longer legal: the event `holdReleased` (Dec 11, 2026, 7:56 PM MT; the keeper's row O3218; the cards' builder's ask of 7:51 PM MT on the lead's order cch210 as he gives it)

`game-plan/GAME-PLAN-exact-rules.md` l.37, C3: "Validate after each committed change and just before that hand opens. If no longer legal, release and refund the charge, show why, and draw normally."

- THE WORD: `holdReleased { item, charges }` (`events.ts`, in `EVENT_TYPES`): `item` the item let go, `charges` the Hold charges left once the one came back.
- Who sends it: the cards (`checkHold` of `src/sim/cards/index.ts`), once for each such release, in the tick the reserve is taken off. NOT SENT YET by this cut. Who reads it: whoever shows why (the screens).
- WHAT MOVES: nothing by the word alone: no state, no hashed key. A table that prints a row for every name of `EVENT_TYPES` gains one row (the bots' tables). The sound's record of every event (`tests/sound/events.ts`, `EVERY_EVENT` and `theRest`) holds the name and one made event of it, two lines laid in this head by the contract's hand on the sound owner's yes (the core math builder's, Dec 11, 2026, 8:21 PM MT; the lead's ct111): without them tsc is red there by one line. It starts no cue today.
- PICK (the plan names the showing and no word for it): an event, and no key of State for a picture. To undo: the row, its name in `EVENT_TYPES`, the sound's row, the cards' sending.
- Held by `tests/sim/contract/hold-released.test.ts` (3 tests; the form alone). NOT HELD here: that the cards send it, when, and what the player is shown.

### A ride taken up from the store lays its field anew: `Resumable.resumed`, the loop's `resumeRide` (Dec 12, 2026, 6:26 PM MT; the keeper's row O158; the lead's ruling of Dec 7, 2026, 3:22 AM MT and his order ct127 of Dec 12, 2026, 5:46 PM MT)

`game-plan/GAME-PLAN-exact-rules.md` l.125, H4: "Resume restores the saved wave clock, health, build, position, facing, XP and gold; no offline simulation. For waves, place the saved enemy counts at legal screen-edge positions, in stable order; use the nearest legal inner edge point if the map is too narrow. Respawn them with their matching saved type and current health, and keep the encounter cursor so no dead elite comes back." And of a fight: "On resuming live play, replay its full warning and start the same boss at full health and the opening phase, not its recorded tell or old helper positions." The row with its six owners and the app: `work/INTEGRATION.md`, "O158, the row for the mapper".

- WHY: `resumeSim` takes a state up word for word and calls no module, which is right for the tests, the bed and a return in one sitting, and wrong for a take-up from the store, where H4 lays the field anew. MEASURED on main `02dfdff0` by the lead (ct127): the app calls `resumeSim` at its three take-ups, and no door for the other stood.
- THE DOOR OF THE MODULES: `resumed?(state: State, ctx: Ctx): void` (`modules.ts`, on `Resumable`, which the interface of every module extends: one word, eight modules). Called once for a take-up from the store, before the first step, in the order of `MODULE_NAMES`. A module lays anew its own keys alone; it may draw from the kept streams and send events; it runs no tick and asks no checkpoint; the same save taken up twice gives the same state.
- THE DOOR OF THE LOOP: `resumeRide(state, modules, options?)` (`src/sim/loop/sim.ts`): `resumeSim`'s refusal of another data set and its guard anew of an open decision, then the modules' doors, then the streams written back. `resumeSim` is unmoved, word for word.
- WHO FILLS IT, each one clause on a head of his own over this one (the lead's order): the enemies with the director; the boss; the boss roles; the lords; the weapons; and the rider and field builder for a status on the knight (the lead's ct131). WHO CALLS `resumeRide`: the app, for a take-up from the store alone, last.
- Optional: no stub, no state field, no event, no hashed key. WHAT MOVES: nothing by this cut: no caller of `resumeRide` stands in `src/`, and no stored ride takes a save up.
- PICK (the row names the two doors; these are mine): (1) one interface `Resumable` that every module's interface extends, and not eight copies of one line at the foot of eight interfaces. To undo: the interface and the eight words `extends Resumable`. (2) A run that is over calls no door: H4 speaks of a run to be played on. (3) The loop makes no checkpoint at the take-up: H2 names the causes of a checkpoint and a take-up is none; the store still holds the save taken up, and the same save gives the same field. (4) The events of the doors leave with the first step's report, as those of the inits do at a start. To undo any of the three: `resumeRide` alone.
- Held by `tests/sim/loop/resume-ride.test.ts` (8 tests). Red first on `2e4c1a5b`: 7 of 8 at run time and 3 lines of tsc.
- NOT HELD by that file: what any module lays anew (each filler's test); the guard of the bed over the real registry; the app's road; that a status on the knight is dropped.
- THE FILLERS, JOINED INTO ONE HEAD over the door (Dec 12, 2026, 9:18 PM MT; the lead's ct127, ct131 and en103), each clause held by its owner's own test, MEASURED alone on the joined tree: the enemies with the director (`tests/sim/enemies/resumed.test.ts`, 11 tests; `tests/sim/director/resumed.test.ts`, 7 tests); the boss (`tests/sim/boss/resumed.test.ts`, 17 tests); the boss roles (`tests/sim/boss/roles-resumed.test.ts`, 23 tests); the lords (`tests/sim/boss/lords/resumed.test.ts`, 15 tests); the weapons (`tests/sim/weapons/resumed.test.ts`, 11 tests); THE SEVENTH, a status on the knight (the row's line "THE KNIGHT"; the lead's ruling ct131 of Dec 12, 2026, 6:28 PM MT), the rider and field builder's two doors `rider.resumed` and `field.resumed` (`tests/sim/rider/resumed.test.ts`, 22 tests; `tests/sim/field/resumed.test.ts`, 12 tests).
- THE GUARD OF THE BED over the real registry: `tests/sim/integration/take-up.ts` and `take-up.test.ts` (8 tests): after a take-up no hazard under way and no weapon's shape stands, every body keeps its id, kind and health in the save's order, no tick is stepped, and the same save taken up twice gives the same state. In a fight that is not over the fight's own body may stand at full health (H4, "the same boss at full health") and a helper may be gone; that clause is held on a fight laid by hand, the fight made anew itself by the three owners' tests.
- NOT HELD YET: the app's road. `tests/app/resume-from-store-field.test.ts` (V1's) reads 2 failed of 7 on the joined tree, the two clauses that need the app to call `resumeRide` at a take-up from the store: the app's clause, the app builder's, last.

### The field cleared before the warning: `BossFight.clearedBefore`, `clearedBeforeOf`, `clearedBeforeStrays` (Dec 12, 2026, 10:05 PM MT; the keeper's row O3495 under O158; the boss builder's read of 9:53 PM MT)

- THE FAULT, READ and not measured: a built boss's fight tells no `BossFight.clearAt` (`src/sim/boss/index.ts`, layWarning; the lords alone tell it), so the enemies count the clearing back from `warningUntil` (`src/sim/enemies/index.ts`, fieldClears) and drop their shots, effects, broods and blasts on every tick from that moment to the warning's end. A take-up from the store lays the warning anew with a new `warningUntil`: the enemies' clearing runs again in the warning replayed, though the boss holds it done in its own bag. `game-plan/GAME-PLAN-exact-rules.md` l.125, H4: "Do not run field clearing or pay warning loot a second time."
- THE WORD: `BossFight.clearedBefore?: true`, a presence: the field of this fight was cleared before this warning began, and no clearing is owed in it. Written by the boss module alone, beside `warningUntil`, only where a take-up from the store makes anew a fight whose field was cleared before the save; it stands to the fight's end. Read by whoever clears something of its own in the warning: while it stands, nothing is cleared. `clearedBeforeOf(fight)` of `cleared.ts` reads it; `clearedBeforeStrays(fight)` is the guard (true or absent), asked by the bed of every ride.
- ADDITIVE: no word is changed or removed. Absent, the state hashes as before (rule 5 of `hash.ts`), and the key is never written in a warning of play: no stored ride moves.
- PICK (the boss builder named two roads): not a `clearAt` told past the warning's end, which would name a moment that never comes, against the key's own sentence and against the lords, who keep the tick as saved; and not a `cleared` written at every clearing, which would stand in every fight of play and move every stored ride with a fight in it. To undo: the key, `cleared.ts`, the reader's one line.
- A lord's frame is not owed the key: no reader clears in a lord's warning (`enemyId` is not -1 there).
- HELD by `tests/sim/contract/cleared-before.test.ts` (7 tests): the reader, the guard, the hash, the sentence with the plan's line, and that the bed asks the guard.
- NOT HELD here, each its owner's, over this door: that the boss writes the key at a take-up after the clearing (the boss builder's red on the real loop and his line in layWarning); that the enemies' fieldClears reads it (the enemies' builder's line).

### The tick until which a boss's haste stands on a body: `Enemy.hasteUntil` (Dec 13, 2026; `kit/REQUESTS.md` R142; the keeper's row O3597; the lead's ruling pr289 (2) of 4:59 AM MT, "YES, name and kind stand")

The plan: `ENEMIES-bosses.md` l.502 (the Warlord's Rallying Roar: "Every guard it passes takes a pale gold rim glow (an on-body buff cue, to be drawn; never the danger colour) and moves one speed step faster", "It does not stack", "Other buffs (the banner's glow) are separate and both apply"). The haste stood in the Warlord's bag alone (`hasted` of `src/sim/boss/warlord.ts`), which no painter reads: the rim could not be drawn (R142).

- THE WORD (`types.ts`, `Enemy`, beside `rallyUntil`): `hasteUntil?: Tick`, the tick until which a boss's haste stands on this body. Optional; absent = none. One word, no type more, no event, no call.
- WHO WRITES: the boss that hastes its helpers (the boss builder, `src/sim/boss/warlord.ts`), on each guard the gust passes; a haste started again writes the one tick anew; taken off where the bag forgets the haste. Not filled in this cut.
- WHO READS: the pictures alone (the world item and the scene carry it; the bodies' builder draws the rim). The rule (the speed step; `types.ts`, E7 (a)) stays with its boss and no reader reads it from this word.
- IT IS A PART OF THE STATE: the hash moves with it. This cut moves no state (nobody writes the word yet); the rev that FILLS it moves the state of a fight where a Roar's gust passes a guard, and the stored rides that hold one are made anew with that rev.
- UNDO: the nine lines of the word out of `types.ts`, the one sentence of E7 (a) back to "it has no field here", this section and the test file out.

How it is held: `tests/sim/contract/haste-until.test.ts` (4 tests; red first by tsc with no such word): absent on a spawned body and read guarded; written, the hash moves with it and with its tick and comes back when it is taken off; beside `rallyUntil`, each moves the hash alone, and both go through a save whole; a tick and nothing else (tsc).
