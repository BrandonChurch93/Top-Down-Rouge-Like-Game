// The ride of a level of Land 8 for the land's own tests: the riders' ride of the levels (bots/levels-ride.ts,
// levelRide: the test rider `kept-alive`, the app's own view and bar, the real modules of src/sim/), with every
// event of every step handed on beside the state it left, so that a test reads what the rules did and not what
// a table counted. Nothing of the rules is changed and no state is written: the hook reads.
import * as simIndex from '../../../src/sim/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import type { SimApi } from '../../../bots/command';
import { MODEL_FILE, readModelSeeds } from '../../../bots/plan';
import { LEVELS_RIDER, levelRide, levelsSetup, rideWindows } from '../../../bots/levels-ride';
import type { LevelRide } from '../../../bots/levels-ride';
import { appRule } from '../../bots/doubles';
import { data, read } from '../../bots/files';

/** The riders' first seed, the model's own (bots/plan.ts, readModelSeeds). */
export const FIRST_SEED = readModelSeeds(read(MODEL_FILE)).value.from;

/** What a test is handed after each step: the events of the step and the state they left. */
export type Watch = (events: readonly SimEvent[], state: State) => void;

/** One level ridden to its end in the first window of config/showcase.json by the test rider, watched. */
export function rideWatched(level: LevelId, watch: Watch, seed: number = FIRST_SEED): LevelRide {
  const rule = appRule('tests/lands/la8/ride.ts');
  const real = simIndex as unknown as SimApi;
  const watched = {
    ...real,
    createSim: ((...args: Parameters<NonNullable<SimApi['createSim']>>) => {
      const made = real.createSim!(...args);
      return {
        get state() { return made.state; },
        step(inputs: Parameters<typeof made.step>[0]) {
          const out = made.step(inputs);
          watch(out.events, made.state);
          return out;
        },
        replay: () => made.replay(),
      };
    }) as SimApi['createSim'],
  } as SimApi;
  const setup = levelsSetup(watched, { read }, LEVELS_RIDER, undefined, '', rule);
  const window = rideWindows(simIndex, { read }, data, rule)[0]!;
  return levelRide(setup, level, window, seed);
}
