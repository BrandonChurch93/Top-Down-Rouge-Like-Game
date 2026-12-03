# The contract of the rules (`src/sim/contract/`)

One page for the agents who build `src/sim/rider/`, `field/`, `weapons/`, `enemies/`, `director/`, `boss/`, `cards/`, `chests/`, and for those who read the state (the scene, the screens, the riders, capture). Built from `work/PHASE-1-MAP.md`, sections 2 and 3, with the manager's rulings of Dec 2, 2026.

## What is frozen

Everything in this folder, once the lead has merged it. A change goes through the lead: one mail line saying what you need and why. Until it is answered, go on with a stand-in on your side: the `own` bag of your part of the state (below) holds whatever the contract does not name. Never edit this folder and never import another module's folder.

A module imports only `src/sim/contract/index` (types with `import type`), `src/data/index` and `src/core/rng`.

## The files

| File | Holds |
|---|---|
| `types.ts` | `State` and its parts (`Derived`: the stats of the stat order, by name), `RunStart` (with `view` and the O10 switch `modelWay`), `Overlay`, `Enemy`, `Hazard`, `Shape`, the things on the ground, `CapRow`, `LevelId`, `Checkpoint`, `Json` |
| `events.ts` | `SimEvent`, one tagged union (`type`), each with its `tick`; `SimEventBody` is what you hand to `ctx.emit` |
| `inputs.ts` | `InputEvent`, one tagged union (`type`), each with its `tick`; `STEER_GRID` |
| `replay.ts` | `ReplayFile`, `REPLAY_FORMAT`, the two named refusals |
| `streams.ts` | `PLAN_DRAWS` (the plan's four), `RULE_STREAMS` (the rules' seven of the map's 3.5 and `MODEL_WAY_STREAM`), `DRAW_STREAM`, `STREAM_NAMES` |
| `ticks.ts` | `ticksOf(seconds)` (LR86), `ticksOfMs`, `stepHz`, `stepSeconds`, `maxStepsPerFrame` (ruling O9) |
| `steps.ts` | `STEPS`: the order of a tick, with the registry functions each step runs |
| `modules.ts` | `Ctx`, one interface a module, `Modules` (the registry), the shapes that pass between modules |
| `data.ts` | `SimData` (the type of `ctx.data`) and `buildData()`; `levelId`, `parseLevelId` |
| `hash.ts` | `hashState(state)` and its rule |
| `state.ts` | `makeState(start, seed, capRow)`, `newSaveStart`, `capRowOf`, `takeId`, `addEnemy`, `addHazard`, `enemyById`, `gateClosed` |
| `ctx.ts` | `SimCtx`, the one implementation of `Ctx` (the loop and the fixtures use the same) |
| `stubs.ts` | A stub of every module and `stubModules()` |
| `fixture.ts` | `makeFixture(options)`, `firstRideStart()`, `viewOf(aspect)` |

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
| 1 | inputs | `rider.steer` for each `steer`; `view` is written to `state.view` by the loop |
| 2 | clocks | the loop: `clock.tick`, `clock.wave` (held while `clock.held` is not `none`, or a warning waits in `due.bossWarning`), `clock.minute` |
| 3 | schedule | the loop writes `state.due`; `field.quarter` for each quarter mark reached |
| 4 | director | `director.spawn` (reads `due.elites`, `due.minuteChanged`) |
| 5 | riderMoves | `rider.move` |
| 6 | enemiesMove | `enemies.move`, then `boss.move` |
| 7 | weapons | `weapons.fire` |
| 8 | clear | if `clock.held` is `cleared`: `field.beginClear`; steps 10 to 14 do not run |
| 9 | pickups | `field.collect` |
| 10 | enemyDamage | `rider.takeHits` |
| 11 | healing | `rider.regen` |
| 12 | death | `rider.death` |
| 13 | rewards | a touched chest first: `chests.open`; else the oldest queued hand: `cards.openHand`; then the checkpoint |
| 14 | bossWarning | `boss.warning`, when `due.bossWarning` is set and no overlay opened in step 13 |
| 15 | cleanUp | `enemies.cleanUp`, `field.cleanUp`, the periodic checkpoint |

While the run is `settling` (after Clear) a tick runs the clocks and `field.settle` only, until the field sets `victory`.

When an overlay closes at the gate, the loop opens what waits, with no live tick between (exact-rules F1, D8): a touched chest, then a queued hand; when nothing waits it calls `rider.rewardsClosed` (the place of `overlay_safety_s`). Pause gives no fresh safety.

## Who calls whom through the registry

| Caller | Calls | For |
|---|---|---|
| weapons | `enemies.damage(hit)` | every hit of a weapon, on any body. The enemies pass a body with `owner: 'boss'` on to `boss.damage` |
| enemies, boss | `enemies.kill(id, weapon)` | a death: the kill count, `field.drop(enemy, true)`, `chests.drop` for an elite or a middle boss, `enemyKilled` |
| boss, director | `enemies.remove(id, how)` | the field clearing (`clearedOnScreen` calls `field.drop(enemy, false)`; `silent` nothing), the withdrawal, the fade |
| director, boss | `enemies.spawn(request)` | every body but the boss's own, which the boss adds with `addEnemy` and `owner: 'boss'` |
| rider (step 10) | its own `hurt` | hazards with `phase: 'live'` and bodies with `contact: true`. The enemies and the boss make hazards and set `contact`; the rider tests them (the swept test for a `capsule`) |
| enemies, boss | `rider.hurt(hit)` | a hit that is no hazard and no contact (a boss's shove with damage) |
| field, cards | `rider.heal(amount, source)` | food, the full-build heal |
| field, boss, cards | `cards.gainXp(amount, source)` | a gem collected, the fight's payout, Skip |
| boss | `cards.xpForNextLevel()` | `boss_payout_levels` |
| chests | `cards.legalRanks()`, `cards.grant(item)` | the rank places of a chest |
| chests | `weapons.readyRecipes()`, `weapons.applyRecipe(recipe)` | the choice of a chest |
| cards, chests | `weapons.rebuild()` | after any change of the build: `build.derived` is made again (`cards.grant` and `weapons.applyRecipe` call it themselves) |
| chests, cards, boss | `field.addGold(amount, line)`, `field.place(thing)` | chest gold, the full-build gold, the boss's pile |
| field (at Clear) | `chests.payUnopened()` | exact-rules D9 |
| boss | `director.withdrawElites()`, `director.resume()` | LR4 |
| rider (step 12), loop (End the run, Restart, Leave) | `field.endRun(route)` | the settlement and the end; the field writes `run.end`, `gold.banked` and emits `runEnded` |

On the last boss's death the boss module sets `state.clock.held = 'cleared'`; the loop sees it in step 8 of that tick. `boss.warning` clears `due.bossWarning` and sets `clock.held`.

## Whose part of the state

Each module writes its own part and reads the others. What the contract does not name goes in your `own` bag (plain data; hashed like the rest).

| Part | Written by |
|---|---|
| `meta` | nobody after `makeState` |
| `clock` (but `held`), `due` (but the clearing of `bossWarning`), `run.pause`, `run.frozen`, `run.gateTick`, `view.w`, `view.h`, `rng`, `log` | the loop |
| `clock.held`, `boss`, `fightsDone` | boss |
| `run.overlay` | its owner: cards (`hand`), chests (`chest`), rider (`revive`) |
| `run.phase`, `run.settleUntil`, `run.end`, `gold`, `field` (but the chests' fields) | field |
| `rider`, `view.x`, `view.y`, `stats.hitsTaken`, `stats.lostByMinute` | rider |
| `build.weapons[].own`, `build.derived`, `build.mutation`, `enemy.status`, `enemy.slowMult`, `enemy.stunUntil`, `stats.damageByWeapon`, `stats.firstEvolutionTick` | weapons |
| `build.weapons`, `build.relics` (the slots and ranks), `build.banished`, `build.closed`, `charges` (but `redraw`), `xp`, `draws.levelUp`, `stats.cards`, `stats.firstCardTick`, `stats.levelByMinute` | cards |
| `field.chests`, `charges.redraw`, `draws.chestDrop`, `draws.rankAssign`, `draws.redraw`, `stats.chests`, `stats.firstChestTick` | chests (the field sets a chest's `touched` and pushes its id to `field.touchedChests`) |
| `enemies`, `hazards` (those with `owner: 'enemies'`), `stats.kills`, `stats.killsByMinute` | enemies |
| `director` | director |
| bodies and hazards with `owner: 'boss'`, `stats.bossStartTicks`, `stats.bossKillTicks` | boss |

Rules of the lists: `state.enemies` and `state.hazards` stay in id order (add with `addEnemy`, `addHazard`; ids rise and are never used twice). A body that dies or leaves is marked `gone: true` and taken out by `enemies.cleanUp` in step 15, so no list changes under a loop of another module. A spent hazard has `phase: 'spent'` and leaves the same way.

## The state is plain data

Numbers, text, yes or no, null, lists, plain objects. No class, no Map, no Set, no function. A number that is NaN or endless makes the hash throw with the path of the fault. No `Math.random`, no clock of the machine (`tests/no-clock.test.ts`).

The hash (`hashState`) covers the whole state but `log`; an object by its keys in sorted order; a list of things with a whole-number `id` in id order, any other list as it stands; a number by its 64 bits.

## Stubs and fixtures

`stubs.ts` holds a stub of every module: it does nothing but keep the state valid (a spawned body is in the list, a queue asked to open is taken off, a boss warning is over at once and the last marks Clear, so a run of stubs reaches Victory). No stub draws a random number.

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
