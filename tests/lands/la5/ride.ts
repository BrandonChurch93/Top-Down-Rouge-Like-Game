// The Land 5 team's ride of a level (tests/lands/la5/; the lead's order of Dec 9, 2026, 1:51 PM MT: "each
// difference is a failing test in tests/lands/la5/").
//
// A level of the land is ridden on the real loop with every real module by the rider the levels' table of
// the land was made by (tests/lands/la5/rides/levels-la5.md): the riders' builder's test rider, kept alive
// (bots/levels-ride.ts, TEST_RIDER, levelRide), in a window of config/showcase.json under the app's own
// window rule (tests/bots/doubles.ts, appRule), on the model's first seed (bots/plan.ts, readModelSeeds).
// Nothing of bots/ is changed: the rules the ride is made on are handed to levelRide with a watch on every
// step, which reads the state and the step's events and writes nothing in a run.
//
// A watch that answers true ends the ride there: the stop is thrown through levelRide, which "never throws:
// what the rules, the rider or the start throw is kept in `thrown`", and is read back here. Any other throw
// of a ride is thrown on, so that a ride that broke fails its test with its own words.
//
// A STEER (the keeper's rows O2496 and O2497: what a card does only where the rider stands just so is owed a
// test that brings it about) takes the reins from the test rider for the steps it answers: the `steer` among
// the step's inputs is the steer's, every other input (an answer to a hand, a facing) stays the rider's, and
// when the steer lets go the rider's last steering is said again. It is an input as a player gives one: no
// body is placed, no clock is set, no health is written.
//
// No number of the game is typed: the levels, the seeds and the windows are read from their files.
import * as simIndex from '../../../src/sim/index';
import { STEER_GRID } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import type { SimApi } from '../../../bots/command';
import { TEST_RIDER, levelRide, levelsSetup, rideWindows } from '../../../bots/levels-ride';
import type { LevelRide } from '../../../bots/levels-ride';
import { MODEL_FILE, readModelSeeds } from '../../../bots/plan';
import { appRule } from '../../bots/doubles';
import { data, read } from '../../bots/files';

/** The time a test that rides the real loop names for itself (the lead's standing word: no less than this). */
export const RIDE_LIMIT_MS = 240_000;

/** The words a watch's stop is thrown with. */
export const STOP = 'tests/lands/la5/ride.ts: the watch ended the ride';

/** What is asked at the end of every step: the state as it stands and the step's events. True ends the ride. */
export type Watch = (state: State, events: readonly SimEvent[]) => boolean | void;

/**
 * What is asked before every step: the way to ride on it, a direction of any length (its length is not read:
 * he rides at full tilt), `STAND` to stand, or null to leave the step to the test rider.
 */
export type Steer = (state: State) => Vec | null;

/** The steer's word for standing still. */
export const STAND: Vec = { x: 0, y: 0 };

/** A body a steer closes on: its place and its radius, in L (an Enemy is one). */
export interface Quarry { pos: Vec; radius: number }

/**
 * A STEER THAT CLOSES ON A BODY (the lead's lb253 (3) and (6), Dec 13, 2026, 12:27 PM MT: what a body does
 * with the rider near it is brought about "by its own steer and not by where a prop happens to lie", written
 * "against her retreat, not against a place"). Asked before every step whom to close on: where `who` names a
 * body he rides straight at it until the two middles stand nearer than `inner` of that body, stands until
 * they are `outer` apart again, and rides at it anew; where `who` names none the reins are the test rider's.
 * It reads where the body stands on the step and no place of the floor, so it holds wherever the body walks.
 */
export function closeOn(who: (state: State) => Quarry | null, inner: (body: Quarry) => number, outer: number): Steer {
  let standing = false;
  return (state) => {
    const body = who(state);
    if (body === null) {
      standing = false;
      return null;
    }
    const way = { x: body.pos.x - state.rider.pos.x, y: body.pos.y - state.rider.pos.y };
    const apart = Math.hypot(way.x, way.y);
    if (apart < inner(body)) standing = true;
    else if (apart >= outer) standing = false;
    return standing ? STAND : way;
  };
}

/** A way as a `steer` input on the grid of the contract, at full tilt; no minus zero goes into an input. */
function steerOf(way: Vec): InputBody {
  const long = Math.hypot(way.x, way.y);
  if (!(long > 0)) return { type: 'steer', x: 0, y: 0 };
  return { type: 'steer', x: Math.round((way.x / long) * STEER_GRID) + 0, y: Math.round((way.y / long) * STEER_GRID) + 0 };
}

/** The data the rides are made on. */
export const landData = data;

/** The seconds of the run's clock a state stands at. */
export const secondsOf = (state: State): number => state.clock.tick / data.stepHz;

const rule = appRule('tests/lands/la5/ride.ts');
const seed = readModelSeeds(read(MODEL_FILE)).value.from;

/** The names of the windows a level can be ridden in, in the order of config/showcase.json. */
export function windowNames(): string[] {
  return rideWindows(simIndex, { read }, data, rule).map((w) => w.name);
}

/**
 * Ride a level of the land to its end, or to the step at which the watch answers true. `windowName`: a window
 * of config/showcase.json; the first when not given (the one the levels' table of the land is printed for).
 * `steer`: the steer that may take the reins (above); none when not given, and the ride is the test rider's.
 */
export function rideLevel(level: LevelId, watch: Watch, windowName?: string, steer?: Steer): LevelRide {
  const watched: SimApi = {
    ...simIndex,
    createSim: (...args) => {
      const sim = simIndex.createSim(...args);
      const step = sim.step.bind(sim);
      /** The test rider's last steering, and whether the steer held the reins on the step before. */
      let riders: InputBody | null = null;
      let held = false;
      sim.step = (inputs = []) => {
        const said = inputs.find((i) => i.type === 'steer');
        if (said) riders = said;
        const way = steer ? steer(sim.state) : null;
        let given = inputs;
        if (way !== null) given = [...inputs.filter((i) => i.type !== 'steer'), steerOf(way)];
        else if (held && !said && riders) given = [...inputs, riders];
        held = way !== null;
        const report = step(given);
        if (watch(sim.state, report.events) === true) throw new Error(STOP);
        return report;
      };
      return sim;
    },
  };
  const windows = rideWindows(watched, { read }, data, rule);
  const window = windowName === undefined ? windows[0] : windows.find((w) => w.name === windowName);
  if (!window) throw new Error(`config/showcase.json holds no window ${windowName ?? 'at all'}`);
  const ride = levelRide(levelsSetup(watched, { read }, TEST_RIDER, undefined, '', rule), level, window, seed);
  if (ride.thrown !== null && ride.thrown.message !== STOP) {
    throw new Error(`The ride of ${level} threw: ${ride.thrown.message} (${ride.thrown.file ?? 'no file'} l.${ride.thrown.line ?? '?'})`);
  }
  return ride;
}
