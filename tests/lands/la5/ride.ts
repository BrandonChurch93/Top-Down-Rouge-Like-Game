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
// No number of the game is typed: the levels, the seeds and the windows are read from their files.
import * as simIndex from '../../../src/sim/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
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
 */
export function rideLevel(level: LevelId, watch: Watch, windowName?: string): LevelRide {
  const watched: SimApi = {
    ...simIndex,
    createSim: (...args) => {
      const sim = simIndex.createSim(...args);
      const step = sim.step.bind(sim);
      sim.step = (inputs) => {
        const report = step(inputs);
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
