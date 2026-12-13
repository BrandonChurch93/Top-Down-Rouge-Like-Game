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
// THE START OF THE FIELD'S ZOOM A RIDE CARRIES (the keeper's row O3012: tests of this folder went red when
// `field_zoom_start` of src/data/settings.json was turned on disk to another row of its list, the capture's
// builder's find). A ride may carry a row of that list in its start: "the working copy lets Brandon pick
// the start by playing" (src/sim/contract/types.ts, RunStart.fieldZoomStart), so a ride at another row is a ride
// a player can take, and it is ridden here with no disk turned. `startsAt(row)` lays the row into the start
// of every ride this module makes from then on, as tests/lands/la6/ride.ts lays its own; not called, the
// start carries none and the setting stands, as before this word. `otherStarts()` reads the rows a twin
// file may ask for. A twin (./<name>.start-<n>.test.ts) calls startsAt and then asks the file it is the
// twin of, whole and unchanged; ./starts.test.ts holds that every other row has its twin.
//
// THE TALLY (floor reader 4's second reading of O3012, Dec 12, 2026: no clause inside a twin asked that the
// rides of its file carried the row it lays): every ride this module makes is written down with the row its
// state holds in its start (`state.meta.start.fieldZoomStart`, read from the sim that was made and not from
// the word above), and `ridesMade()` reads the list. A twin asks, after the file it is the twin of, that at
// least one ride was made and that each carried its row: a twin that lays no row, or a row that does not
// reach the start, is red there and no longer green as the file itself is green.
//
// No number of the game is typed: the levels, the seeds, the windows and the rows are read from their files.
import * as simIndex from '../../../src/sim/index';
import { STEER_GRID, fieldZoomChoices } from '../../../src/sim/contract/index';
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

/** The setting the field's zoom starts at when a ride carries no row. */
const START_SETTING = 'field_zoom_start';

/** The row the rides of this module carry as their start (above); none until `startsAt` is called. */
let carried: number | undefined;

/** The rides this module has made since it was read (the tally, above): for each, the row its start holds, or none. */
const made: (number | undefined)[] = [];

/** The tally as it stands: one entry a ride, in the order they were made. */
export function ridesMade(): readonly (number | undefined)[] {
  return made;
}

/** The rows of the list a ride may carry that are not the setting's own, in the list's order. */
export function otherStarts(): number[] {
  const set = data.number(START_SETTING);
  return fieldZoomChoices(data).filter((row) => row !== set);
}

/**
 * From now every ride of this module carries `row` as the start of the field's zoom. A row that is no row
 * of the list is the rules' to turn away (src/sim/contract/state.ts, fieldZoomStart: it throws).
 */
export function startsAt(row: number): void {
  carried = row;
}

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
    createSim: (start, ...rest) => {
      const sim = simIndex.createSim(carried === undefined ? start : { ...start, fieldZoomStart: carried }, ...rest);
      made.push(sim.state.meta.start.fieldZoomStart);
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
