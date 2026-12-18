// The row O3495: a save taken up after a boss warning's clearing does not clear the field a second time.
// Its companion, the built witness of the enemies' effect, is taken-up-clears-once.w.test.ts beside this file.
//
// O3495, THROUGH THE REAL LOOP AND A REAL SAVE (game-plan/GAME-PLAN-exact-rules.md l.125, H4: "On resuming live
// play, replay its full warning ... Do not run field clearing or pay warning loot a second time").
// WHAT IS HELD ELSEWHERE: the boss's tests/sim/boss/taken-up-says-cleared-before.test.ts (the writer, its door
// called by hand), the enemies' tests/sim/enemies/clearing-not-twice.test.ts (the reader, the fight written by
// hand), and tests/sim/integration/take-up.test.ts (the real registry; a save in the waves, and "a fight of the
// test" made by hand). NONE rides the loop's resumeRide from a save the loop made in a fight the level sent.
// This file does. It writes no word of the state and calls no module's door.
// THE RIDE: the bed's first seed, level and start, kept alive, at a view of 1 by name, the bed's FightRider, the
// game's registry (buildModules), the computer's cap row by its name, to the level's first fight.
// THE SAVES are the loop's own: `sim.saved()`, the state of the last checkpoint (H2), as a text.
//   BEFORE  the checkpoint H2 asks after a boss warning: its clearing is still owed.
//   AT      a Pause's checkpoint on the step after the one that said `fieldCleared`.
//   LATE    a Pause's checkpoint on the warning's last tick.
//   FIGHT   a Pause's checkpoint in the fight under way.
// A save of a Pause is taken up paused (run.pause): the first step after its take-up is the Pause's end, as in the ride.
// THE ROWS and what each holds:
//   K   the key BossFight.clearedBefore, by the door's two readers alone (src/sim/contract/cleared.ts), on every
//       tick of a warning laid anew after the clearing. K says the WRITER wrote. It says nothing of a reader.
//   C+  `fieldCleared` said ONCE in a warning that owes its clearing (the ride; a take-up of BEFORE).
//   C-  `fieldCleared` said NOT AT ALL in a warning laid anew after the clearing. The event is the BOSS's own
//       clearing (the bodies and their loot), which main gates already: a CONTROL, no witness of the enemies'
//       four clearings, which say no event.
//   S   resumeSim of the same saves on the inputs the ride took: the ride tick for tick; no warning anew, no key.
//   R   the replay file of the ride checks equal.
// THE FOUR TREES (the red before, and the two halves alone as the controls):
//   main f1b70b1c: K RED in the six take-ups after the clearing.   The boss's half alone: all green.
//   The enemies' half alone: K RED, as main.                       Both: all green.
//   C+, C-, S, R: green on all four.
// NOT HELD HERE: W, the enemies' effect. This file only COUNTS for it (the line it prints) and plants nothing;
// see the foot, and the witness's own file. This file does not tell the boss's half alone from both.
// No number of the game is typed: the seed, the level, the start and the bound are the bed's.
import { beforeAll, describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, checkReplay, createSim, hashState, resumeRide, resumeSim } from '../../../src/sim/index';
import type { InputBody, RunStart, Sim, State, StepReport } from '../../../src/sim/index';
import { clearedBeforeOf, clearedBeforeStrays } from '../../../src/sim/contract/cleared';
import { BED_SEEDS, CAP_STEPS, FightRider, start } from './bed';
import type { BedRider } from './bed';
import { BED_MS, rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** The contract's word for a warning with no body of its fight on the field, a giant's (BossFight.enemyId). */
const NO_BODY = -1;
/** The key, by its name: read here only to say whether a fight carries it at all. */
const KEY = 'clearedBefore';
const SEED = BED_SEEDS[NONE];
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };
/** The computer's cap row, by its name, as the bed rides. */
const ROW = 'computer';
/** A Pause and its end (src/sim/contract/inputs.ts). */
const HOLD: InputBody = { type: 'pause' };
const LET: InputBody = { type: 'resume' };

type Cut = 'before' | 'at' | 'late' | 'fight';
type Second = 'early2' | 'late2' | 'owed2';
const CUTS = ['before', 'at', 'late', 'fight'] as const;
const SECONDS = ['early2', 'late2', 'owed2'] as const;
const AFTER = ['at', 'late', 'fight', ...SECONDS] as const;

/** What a stretch of a ride said and showed. */
interface Leg {
  warnings: number; // `bossWarning` said
  clearings: { left: number; removed: number }[]; // `fieldCleared` said
  ticks: number; // world ticks that ended with the fight in its warning
  said: number; // of those, the ticks on which the key was read true
  carried: number; // of those, the ticks on which the fight bore the key at all
  faults: string[]; // the guard's, of every step
  lasting: number; // of those ticks, the ones that ended with an unspent hazard of the enemies on the field
  bodied: number; // of those ticks, the ones on which the fight had a body on the field: a lord's warning, where the enemies clear nothing
  keep: boolean; // whether the steps are recorded
  inputs: InputBody[][]; // what each recorded step took
  hashes: string[]; // the state's hash after each recorded step
}
const leg = (): Leg => ({ warnings: NONE, clearings: [], ticks: NONE, said: NONE, carried: NONE, faults: [], lasting: NONE, bodied: NONE, keep: false, inputs: [], hashes: [] });

function note(into: Leg, sim: Sim, took: InputBody[], report: StepReport): void {
  for (const e of report.events) {
    if (e.type === 'bossWarning') into.warnings += ONCE;
    if (e.type === 'fieldCleared') into.clearings.push({ left: e.left, removed: e.removed });
  }
  const fight = sim.state.boss;
  into.faults.push(...clearedBeforeStrays(fight));
  if (report.worldTick && fight !== null && fight.stage === 'warning') {
    into.ticks += ONCE;
    if (clearedBeforeOf(fight)) into.said += ONCE;
    if (KEY in fight) into.carried += ONCE;
    if (sim.state.hazards.some((h) => h.owner === 'enemies' && h.phase !== 'spent')) into.lasting += ONCE;
    if (fight.enemyId !== NO_BODY) into.bodied += ONCE;
  }
  if (into.keep) {
    into.inputs.push(took);
    into.hashes.push(sim.hash());
  }
}

/** Step the rider's answers until `stop` holds; the bound is the bed's, a bound and no rule. */
function walk(sim: Sim, rider: BedRider, into: Leg, stop: (state: State, report: StepReport) => boolean): Leg {
  for (let n = NONE; n < CAP_STEPS; n += ONCE) {
    const took = rider.inputs(sim.state);
    const report = sim.step(took);
    note(into, sim, took, report);
    if (stop(sim.state, report)) return into;
  }
  throw new Error('The ride did not come to what it was walked to within the bed\'s bound.');
}
/** Step the very inputs a ride took, and no rider. */
function follow(sim: Sim, inputs: readonly InputBody[][], into: Leg): Leg {
  for (const took of inputs) note(into, sim, took, sim.step(took));
  return into;
}

const inWarning = (s: State): boolean => s.boss !== null && s.boss.stage === 'warning';
const inFight = (s: State): boolean => s.boss !== null && s.boss.stage === 'fight';
const lastOfWarning = (s: State): boolean => inWarning(s) && s.boss!.warningUntil - s.clock.tick <= ONCE;
const clearingSaid = (_s: State, r: StepReport): boolean => r.events.some((e) => e.type === 'fieldCleared');
const open = (text: string): State => JSON.parse(text) as State;

/** The save as a store holds it: the last checkpoint's state as a text. It is of this very step, and the text loses nothing. */
function stored(sim: Sim): string {
  const kept = sim.saved();
  expect(hashState(kept), 'the last checkpoint is the state as it stands').toBe(sim.hash());
  const text = JSON.stringify(kept);
  expect(hashState(open(text)), 'the save through a text is the save').toBe(hashState(kept));
  return text;
}
/** A Pause, its checkpoint kept as a text (H2), and its end. Both steps are noted: a ride that follows takes them too. */
function held(sim: Sim, into: Leg): string {
  const report = sim.step([HOLD]);
  note(into, sim, [HOLD], report);
  expect(report.checkpoints.length, 'a Pause is checkpointed (H2)').toBeGreaterThan(NONE);
  const text = stored(sim);
  note(into, sim, [LET], sim.step([LET]));
  return text;
}

/** A take-up from the store and its ride to the fight's start. */
interface Taken { sim: Sim; span: number; bodies: number; giant: boolean; leg: Leg }
function taken(text: string): Taken {
  const sim = resumeRide(open(text), buildModules());
  const span = sim.state.boss!.warningUntil - sim.state.clock.tick;
  const bodies = sim.state.enemies.filter((e) => e.owner === 'enemies' && !e.gone).length;
  // The warning as the doors of the take-up left it, before any step: a giant's, or the enemies clear nothing in it.
  const giant = inWarning(sim.state) && sim.state.boss!.enemyId === NO_BODY;
  const into = leg();
  if (sim.state.run.pause !== null) note(into, sim, [LET], sim.step([LET]));
  return { sim, span, bodies, giant, leg: inFight(sim.state) ? into : walk(sim, new FightRider(), into, inFight) };
}

/** The ride, with its three Pauses, to the fight; what it said before its first save; its saves; where each stands in its record. */
let ride: Leg;
let rideSim: Sim;
let saidBefore = NONE;
const save: Record<Cut, string> = { before: '', at: '', late: '', fight: '' };
const from: Record<Cut, number> = { before: NONE, at: NONE, late: NONE, fight: NONE };
/** The take-ups, each from its own reading of the text. */
const up = {} as Record<Cut | Second, Taken>;
/** The two legs walked between the saves of the second take-ups: kept for the guard of the warning alone. */
const between: Leg[] = [];

beforeAll(() => {
  rideSim = createSim(START, SEED, ROW, buildModules());
  const rider = new FightRider();
  ride = walk(rideSim, rider, leg(), (s, r) => inWarning(s) && r.checkpoints.length > NONE);
  saidBefore = ride.clearings.length;
  save.before = stored(rideSim);
  ride.keep = true;
  walk(rideSim, rider, ride, clearingSaid);
  save.at = held(rideSim, ride);
  from.at = ride.inputs.length - ONCE; // the save stands before the Pause's end
  walk(rideSim, rider, ride, lastOfWarning);
  save.late = held(rideSim, ride);
  from.late = ride.inputs.length - ONCE;
  walk(rideSim, rider, ride, inFight);
  save.fight = held(rideSim, ride);
  from.fight = ride.inputs.length - ONCE;

  for (const name of CUTS) up[name] = taken(save[name]);
  // A second take-up, EARLY: the state as the doors of the first left it, before any step.
  up.early2 = taken(stored(resumeRide(open(save.at), buildModules())));
  // A second take-up, LATE: the first one's warning laid anew, walked to its last tick.
  const again = resumeRide(open(save.at), buildModules());
  const mid = leg();
  note(mid, again, [LET], again.step([LET]));
  walk(again, new FightRider(), mid, lastOfWarning);
  up.late2 = taken(held(again, mid));
  between.push(mid);
  // A second take-up of a save that owed its clearing, after that clearing ran in the warning laid anew.
  const owed = resumeRide(open(save.before), buildModules());
  const paid = walk(owed, new FightRider(), leg(), clearingSaid);
  up.owed2 = taken(held(owed, paid));
  between.push(paid);
  const told = (of: (t: Taken) => number): string => [...CUTS, ...SECONDS].map((n) => `${n} ${of(up[n])}`).join(', ');
  console.log(`  W, counted only. Bodies of the enemies at a take-up: ${told((t) => t.bodies)}. Ticks of the warning laid anew that ended with an unspent hazard of theirs: ${told((t) => t.leg.lasting)}.`);
}, BED_MS);

describe('O3495: the saves are what their names say (the fixture, before any clause)', () => {
  it('BEFORE stands in the warning with no clearing said; AT and LATE in the warning after it; FIGHT in the fight; none bears the key', () => {
    expect(saidBefore).toBe(NONE);
    expect(inWarning(open(save.before))).toBe(true);
    expect(inWarning(open(save.at))).toBe(true);
    expect(inWarning(open(save.late))).toBe(true);
    expect(inFight(open(save.fight))).toBe(true);
    for (const name of CUTS) expect(KEY in open(save[name]).boss!, name).toBe(false);
  });
  it('THE GUARD OF THE WARNING: every warning walked is a giant\'s from its laying through its moment to its end (stage warning, the fight\'s body none): the ride\'s, each one laid anew by a take-up, the two walked between. In a lord\'s the enemies clear nothing and no row of this file tells anything', () => {
    for (const walked of [ride, ...between]) {
      expect(walked.ticks).toBeGreaterThan(NONE);
      expect(walked.bodied).toBe(NONE);
    }
    for (const name of [...CUTS, ...SECONDS]) {
      expect(up[name].giant, name).toBe(true);
      expect(up[name].leg.ticks, name).toBeGreaterThan(NONE);
      expect(up[name].leg.bodied, name).toBe(NONE);
    }
  });
});

describe('O3495, the ride of play (the control): one warning, one clearing, no key', () => {
  it('C+: it says the warning once and the clearing once, and that clearing took bodies', () => {
    expect(ride.warnings).toBe(ONCE);
    expect(ride.clearings.length).toBe(ONCE);
    expect(ride.clearings[NONE]!.removed).toBeGreaterThan(NONE);
  });
  it('K: no tick of its warning bears the key, and the guard finds no fault', () => {
    expect(ride.ticks).toBeGreaterThan(NONE);
    expect(ride.carried).toBe(NONE);
    expect(ride.faults).toEqual([]);
  });
});

describe('O3495, a take-up BEFORE the clearing: the clearing is owed and runs once; no key', () => {
  it('C+: the warning is said anew once and the clearing once', () => {
    expect(up.before.leg.warnings).toBe(ONCE);
    expect(up.before.leg.clearings.length).toBe(ONCE);
  });
  it('K: no tick of the warning laid anew bears the key', () => {
    expect(up.before.leg.ticks).toBeGreaterThan(NONE);
    expect(up.before.leg.carried).toBe(NONE);
    expect(up.before.leg.faults).toEqual([]);
  });
});

describe.each(AFTER)('O3495, a take-up AFTER the clearing (%s)', (name) => {
  it('the warning is laid anew whole: said once, and as long from the take-up as that of a take-up before the clearing', () => {
    expect(up[name].leg.warnings).toBe(ONCE);
    expect(up[name].span).toBe(up.before.span);
  });
  it('C-: no clearing is said in it', () => {
    expect(up[name].leg.clearings).toEqual([]);
  });
  it('K: every tick of it, from the first to the fight\'s start, says the field was cleared before; the guard finds no fault', () => {
    expect(up[name].leg.ticks).toBeGreaterThan(NONE);
    expect(up[name].leg.said).toBe(up[name].leg.ticks);
    expect(up[name].leg.faults).toEqual([]);
  });
});

describe('O3495: the same save taken up twice', () => {
  it('gives the same state at the fight\'s start', () => {
    expect(taken(save.at).sim.hash()).toBe(up.at.sim.hash());
  });
});

describe.each(CUTS)('O3495, resumeSim of the same save (%s): the ordinary way is untouched', (name) => {
  it('S: on the inputs the ride took it is the ride tick for tick: no warning anew, no key', () => {
    const went = leg();
    went.keep = true;
    follow(resumeSim(open(save[name]), buildModules()), ride.inputs.slice(from[name]), went);
    expect(went.hashes).toEqual(ride.hashes.slice(from[name]));
    expect(went.warnings).toBe(NONE);
    expect(went.carried).toBe(NONE);
    expect(went.clearings.length).toBe(name === 'before' ? ONCE : NONE);
  });
});

describe('O3495: the replay of the ride', () => {
  it('R: its file checks equal', () => {
    expect(checkReplay(rideSim.replay(), buildModules()).equal).toBe(true);
  });
});

// THE FOOT. W, THE ENEMIES' EFFECT (their four clearings: shots, effects, broods, blasts), IS NOT ASSERTED HERE.
// What would witness it in play: an unspent hazard of the enemies at a tick's end inside a warning laid anew
// (`lasting`): with the writer AND the reader it can stand; without either it is dropped at the end of the very
// move that laid it and is never seen. It needs a body of the enemies that stands at the take-up (`bodies`) and
// lays one of the four inside the warning. By the source: the boss's clearing takes every ordinary body, on
// screen and off; the waves stop at the warning's first tick; the enemies' door spends every hazard at the
// take-up. So only an elite left on the field could lay one. The line printed above says what this ride held.
// The built witness of W has a file of its own, taken-up-clears-once.w.test.ts; no row of it is a row of play.
