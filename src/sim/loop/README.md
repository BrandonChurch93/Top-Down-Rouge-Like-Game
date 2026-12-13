# The loop of the rules (`src/sim/loop/`)

One call of `step()` is one tick of the gate, `1 / sim_step_hz` of a second. It takes the inputs of that tick and, when no hand, chest, prompt, Pause or freeze is open, runs one world tick: the steps of `STEPS` (`src/sim/contract/steps.ts`), in that order, over the registry. Everything here is exported from `src/sim/index.ts`.

## A run, in five lines

```ts
import { buildModules, checkReplay, createSim, firstRideStart } from '../sim/index';

const sim = createSim(firstRideStart(), seed, 'computer', buildModules()); // the start, a whole-number seed, the cap row (its name or the row), the registry
const report = sim.step([{ type: 'steer', x: 1000, y: 0 }]);               // one tick; this tick's inputs, without a tick (the loop stamps them); step() for none
const over = sim.state.run.end !== null;                                    // sim.state is the whole state; report.worldTick, report.events, report.checkpoints
const file = sim.replay();                                                  // the replay file of the run so far (plain data: JSON.stringify it)
const check = checkReplay(file, buildModules());                            // plays it headless; check.equal is true when every checkpoint and the end are equal
```

`createSim(start, seed, capRow, modules, options?)`: `options.data` (by default the data of `src/data/`) and `options.buildCommit` (for the replay file). It makes the state, runs every module's `init` in the order of `MODULE_NAMES` and makes the checkpoint of the Ride's start.

`sim.step(inputs?)` gives a `StepReport`: `worldTick` (false when the gate was closed), `events` (every event sent in the call, in order; the first call also gives those of the inits and the first checkpoint) and `checkpoints` (those made at the end of the call). Call it at the step rate also while a hand, a chest or Pause is open: the gate's clock (`state.run.gateTick`) is the clock of the input guards and of the replay. A run that is over takes no input and runs no tick.

`sim.hash()` is the state hash now. `sim.saved()` is a copy of the state as it stood at the last checkpoint, kept in memory; `resumeSim(state, modules, options?)` takes a run up from such a state (or from any `structuredClone` of `sim.state`), an open hand or chest and all, and draws nothing. A run taken up gives no replay file. A hand, a chest or the Revive prompt that stands open in the state is guarded anew at the taking up, and again where the input `resume` closes a Pause over it (exact-rules H3, "with fresh input guard"; `guardAnew` of the contract): its `inputFrom` becomes what an opening would have left, the data's `card_input_delay_s` after the tick of the gate of that `resume`, or after the last tick the state taken up has taken, so a state kept at the checkpoint of an opening is taken up word for word. It is the one word of the state `resumeSim` writes.

`resumeRide(state, modules, options?)` is the take-up FROM THE STORE (row O158; exact-rules l.125, H4): the state is taken up as `resumeSim` takes it, and then the one optional door `resumed?(state, ctx)` of each module that has one is called once, in the order of `MODULE_NAMES`, before the first step, so that each module lays its part of the field anew (`src/sim/contract/modules.ts`, `Resumable`; `src/sim/contract/README.md`, the section of O158). The loop lays nothing itself, runs no tick and makes no checkpoint; what the doors draw from the kept streams is written back at once, `sim.saved()` is the state as they left it, and the events they send leave with the first step's report. A run that is over calls no door. It is for the app's take-up from the store alone: a return from the background or from Pause in one sitting, the tests, the bed and the tools keep `resumeSim`, which calls no module. Held by `tests/sim/loop/resume-ride.test.ts`.

## The page: the accumulator

```ts
const rules = frameRules(sim.data, stallS);          // stallS: the stall length in seconds; the caller's, no default (the lead's data view)
const f = frame(carry, frameSeconds, rules);         // pure: the frame's length is the caller's; carry is 0 at the start
carry = f.carry;                                     // also the drawing's alpha between rider.prev and rider.pos
if (f.stalled) sim.step([{ type: 'focusLost' }]);    // a stall pauses by pause_on_focus_loss, as a focus lost on a page still seen
else for (let i = 0; i < f.ticks; i++) sim.step(i === 0 ? inputsSinceLastTick : []);
```

A frame longer than `sim_max_frame_dt_s` is cut to it, so a frame runs at most `maxStepsPerFrame()` ticks. A frame that runs no tick (a fast screen) keeps its inputs for the next one. When the page goes out of sight, give `background`: it pauses and checkpoints every time, whatever the switch says (exact-rules I6, H2). When the page is still seen and loses the focus, or a frame stalled, give `focusLost`: with `pause_on_focus_loss` on it is `pause` to the letter, with the switch off it is nothing; the stale input is the page's to clear with a `steer` at rest; when the window rule freezes, `freeze` and then `thaw`; when the logical camera rectangle changes, `view` with `w` and `h` in whole `VIEW_UNITS_PER_L` of an L.

## What the loop owns

- The gate (step 0). Under a hand, a chest or the revive prompt the inputs go to the owner's `overlayInput`. `steer` and `view` are stored at once even then. Pause, its prompts (`leave`, `endRun`, `restart`: `ask`, then `confirm` or `cancel`), `background`, `focusLost`, `freeze` and `thaw` are the loop's. Pause and the freeze stand over a hand: no choice is taken until they are gone. `endRun` and `restart` confirmed call `field.endRun(route)`. `leave` confirmed is Save and leave: a `pause` checkpoint, and the run stays paused and is not ended (exact-rules G6).
- The rewards (step 13 and the gate): a touched chest first, then the oldest queued hand; the loop asks for the checkpoint `beforeChest` or `beforeHand` once the overlay is set. When an overlay closes, what waits opens in the same call with no world tick between; when nothing waits after a hand or a chest it calls `rider.rewardsClosed`, and the world goes on in that same call. While `boss.falling` says true (the fall of a middle boss, the lead's bb64 and bb66 of Dec 11, 2026; and a lord's death from his kill until the clear, the lords' module's own, row O3515 of Dec 12, 2026) no chest and no hand opens: it is asked only where a chest or a hand waits, ahead of `chests.open` and `cards.openHand`; the chest waits on `field.touchedChests` and the hand on `xp.handQueue`, and they open on the first step the word says false, the chest first.
- The clocks and the schedule (steps 2 and 3): `clock.tick`, `clock.wave` (it stands while `clock.held` is not `none`, and while a warning that is due waits behind a reward), `clock.minute`, `due.*` from the level's row (`ctx.data.level(id)`), `field.quarter` for each quarter mark.
- Clear (step 8): when `clock.held` is `cleared` it calls `field.beginClear` and skips steps 10 to 14; while the run is `settling` a tick is the clock and `field.settle` only.
- Checkpoints (exact-rules H2): at the Ride's start, before a drawn hand or chest shows, at Pause, at background, at the end, after every `run_checkpoint_s` of world ticks with no other checkpoint, and wherever a module asks with `ctx.checkpoint(why)`. They are made when the call of `step()` is whole, so each holds a state a run can be taken up from; one call makes one of each cause at most. Each is a row of `state.log.checkpoints` and an event `checkpoint`.
- The record: every input with the tick of the gate at which it was taken, and the count of calls.

## The replay

`playReplay(file, modules, options?)` plays a file from its start and gives the sim; `checkReplay` plays it and compares every checkpoint (gate tick, world tick, cause, hash) and the end (route, tick, banked gold, run level, kills) with the file's: `{ equal, checkpoints, matched, difference, end, endEqual }`. `options.pictureRate` plays it as a page drawing that many pictures a second would, through the accumulator. `refuseReplay(file, data?)` throws `ReplayDataSetError` for a file made on another data set (`file.dataHash` is not `DATA_SET_HASH`, the `dataSetHash` of `src/data/MANIFEST.json`) and `ReplayFormatError` for another file format; `playReplay` and `checkReplay` call it before anything is played.
