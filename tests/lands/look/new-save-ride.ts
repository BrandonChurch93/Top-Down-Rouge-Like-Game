// THE FIRST TEN MINUTES OF A NEW SAVE'S FIRST RIDE, ON THE REAL LOOP: the ride two measures of the look
// sample's keeper stand on (rows O440 and O443 of work/OWED.md, the two open rows whose place in the first ten
// minutes of level 1 was UNKNOWN; the keeper's mail of Dec 10, 2026, 8:08 PM MT: "one test file each that says
// the fact (a ride not steered falls early by addendum 042: use a rider that lives, and say which)").
//
// THE RIDER THAT LIVES, AND WHICH (my PICK, rule 24, inside the measure; no line of the plan names a rider for
// a row of the list): the plan's own rider of no upgrades (game-plan/BALANCE.md, section 1; bots/policy.ts,
// `makeMind` and `decide`, as every ride of bots/ makes him: RIDES_WITH), NOT kept alive: he lives by his own
// steering. His start is the start of a first Ride on a new save and nothing else (firstRideStart of the
// contract's fixture; a test of each file holds that the plan's rider `none` starts with the very same). Why
// not the bed's fighter kept alive (RunStart.keptAlive): he would say what the level sends and not that a
// rider who can be killed is there to meet it. To undo: `keptAlive: true` on START and the bed's FightRider.
// THE TEN MINUTES (my PICK; the list's mark is a name and no line gives its clock): the first level's own
// length in the data (levels.json, the column Length of the first level of the first land), counted on the
// WORLD's tick (state.clock.tick), the clock that stands while a hand, a chest or a prompt is open. The gate's
// tick, which goes on under them, is printed beside every fact: this rider answers a hand at once, a player
// reads it, so a player's own clock is later than the rider's by his reading, and by how much is UNKNOWN.
// NOT THE APP: the view is the fixture's square and not a window of the game, and no view is told as the
// app tells it (bots/bar-view.ts); the cap row is the computer's. No page, no picture, no eye.
// No number of the game is typed: the level, its length and its fights are read by name from the data, the
// seeds are the bed's, and every count is of what the ride met.
import { weaponIdsByName } from '../../../bots/command';
import { readCardScore, readRecipes } from '../../../bots/plan';
import { RIDES_WITH, decide, makeMind } from '../../../bots/policy';
import { riderStart } from '../../../bots/riders';
import { buildData, buildModules, createSim, firstRideStart, ticksOf } from '../../../src/sim/index';
import type { RunStart, SimEvent, State } from '../../../src/sim/index';
import { buildText, modelText, systemsText } from '../../bots/files';
import { BED_SEEDS } from '../../sim/integration/bed';

/** The test's own patience for one ride of ten minutes of the real loop, not a number of the game. */
export const RIDE_MS = 480_000;
/** The test's own patience for a read of the data that rides nothing. */
export const READ_MS = 60_000;

export const data = buildData();
/** The start of a first Ride on a new save, as the contract's fixture reads it from the data. */
export const START: RunStart = firstRideStart(data);
/** The first level of the first land, as the data holds it. */
export const level = data.level(START.level);
/** THE TEN MINUTES, in ticks of the world: the first level's own length (the PICK at the head). */
export const TEN_MINUTES = ticksOf(level.lengthS);
/** The seeds of the rides: the two the integration bed rides (tests/sim/integration/bed.ts), no numbers of the game. */
export const SEEDS: readonly number[] = BED_SEEDS;
/** The cap row of the rides: the computer's, the row the plan's model holds. */
const CAP_ROW = 'computer';
/** A count of nothing. */
const NONE = 0;

/** The plan's rider of no upgrades, started on the first level in the fixture's view: what bots/ rides as `none`. */
export function planRiderStart(): RunStart {
  return riderStart('none', { level: START.level, view: START.view, modelWay: false, data });
}

/** A clock for a line of the log: minutes and seconds of a count of ticks. */
export function clockOf(ticks: number): string {
  const SECONDS_A_MINUTE = 60;
  const seconds = ticks / data.stepHz;
  const whole = Math.floor(seconds / SECONDS_A_MINUTE);
  return `${whole}:${(seconds - whole * SECONDS_A_MINUTE).toFixed(1).padStart(4, '0')}`;
}

/** The world's tick and the gate's of a moment, for a line of the log. */
export function when(at: { tick: number; gate: number }): string {
  return `the world's tick ${at.tick} (${clockOf(at.tick)}), the gate's ${at.gate} (${clockOf(at.gate)})`;
}

/**
 * The world and the plan's rider of no upgrades at the start of a ride, for a file that steps the loop itself
 * (one that lets him fall, and reads on after his end): the same world and the same mind rideTenMinutes rides.
 */
export function planRide(seed: number, start: RunStart = START): { sim: ReturnType<typeof createSim>; mind: ReturnType<typeof makeMind> } {
  const sim = createSim(structuredClone(start), seed, CAP_ROW, buildModules());
  const score = readCardScore(modelText).value;
  const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
  return { sim, mind: makeMind({ ...RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: false }) };
}

/** How a ride of the first ten minutes stood when it was left. */
export interface NewSaveRide {
  seed: number;
  /** The calls of step(). */
  steps: number;
  /** The world's tick and the gate's when the ride was left. */
  tick: number;
  gate: number;
  /** The run's end where it had one inside the ten minutes (a rider who fell), or null: he rode on. */
  end: string | null;
  /** The knight's health when the ride was left, and the most he can hold. */
  hp: number;
  maxHp: number;
}

/**
 * Ride the first ten minutes of a new save's first Ride on the real modules by the plan's rider of no
 * upgrades, not kept alive. `seen` is called after every step with the state as it stands and the step's
 * events; `worldTick` says whether the world's clock moved on it. The ride is left on the first step on
 * which the world's tick stands at TEN_MINUTES, or at the run's end where he fell before.
 * `start` is START where it is not given. A file that gives another says so and why at its head: such a ride
 * is the same rider on the same level and is NOT a new save's first ride.
 */
export function rideTenMinutes(seed: number, seen: (state: State, events: readonly SimEvent[], worldTick: boolean) => void, start: RunStart = START): NewSaveRide {
  const sim = createSim(structuredClone(start), seed, CAP_ROW, buildModules());
  const state = sim.state;
  const score = readCardScore(modelText).value;
  const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
  const mind = makeMind({ ...RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: false });
  let steps = NONE;
  while (state.run.end === null && state.clock.tick < TEN_MINUTES) {
    const report = sim.step(decide(state, mind));
    steps += 1;
    seen(state, report.events, report.worldTick);
  }
  return { seed, steps, tick: state.clock.tick, gate: state.run.gateTick, end: state.run.end === null ? null : state.run.end.route, hp: state.rider.hp, maxHp: state.rider.maxHp };
}
