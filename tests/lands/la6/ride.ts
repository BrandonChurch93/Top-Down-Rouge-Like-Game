// The ride of a level of Land 6 by the bots on the real rules, for the tests of tests/lands/la6/ (the lead's
// order of Dec 9, 2026, 1:51 PM MT: "each difference is a failing test in tests/lands/la6/"). It is the ride of
// bots/levels.mjs (bots/levels-ride.ts, levelRide: the TEST RIDER kept alive, who starts and thinks as the rider
// `all` and whom no hit takes under his floor, so that a level is ridden to its own end), with the events of
// the rules read as they pass. It types no number of the game: the window is config/showcase.json's, the view
// the app's for that window at the view of 1 (VIEW_OF_ONE), the level and the seed the caller's.
// THE LOAN is laid as the app lays it at Ride (src/app/core.ts, `start.loan = loanAt(start.level,
// start.poolUnlocks)`; game-plan/GAME-PLAN-exact-rules.md l.67, E1: "If not bought at Ride, add only that
// level's loan"): the bots' own start lays none (bots/levels-ride.ts, levelRide), so a ride of theirs never
// shows a level's find, and a ride of the land must.
import * as simIndex from '../../../src/sim/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { loanAt } from '../../../src/sim/cards/pool';
import type { SimApi } from '../../../bots/command';
import { TEST_RIDER, levelRide, levelsSetup, rideWindows } from '../../../bots/levels-ride';
import type { LevelRide } from '../../../bots/levels-ride';
import { appRule } from '../../bots/doubles';
import { data, read } from '../../bots/files';

/** The window the land's rides are ridden in: the first of config/showcase.json, as bots/levels.mjs orders them. */
export const WINDOW_INDEX = 0;

/**
 * The view of 1 by name (the lead's rule of Dec 5, 2026, 7:55 PM MT, (ii): "A test that is not about the view
 * lays its bed at a view of 1 BY NAME, so that it says which view it stands on"): the field shown whole, the
 * contract's ZOOM_NONE. Every ride of this file starts on it, whatever the setting of the start holds.
 */
export const VIEW_OF_ONE = ZOOM_NONE;

/** What a test reads of a ride as it passes. */
export interface Watch {
  /** Called for every event of the rules (it carries its own world tick), with the wave clock in seconds and the state after its step. */
  seen?(event: SimEvent, waveS: number, state: State): void;
  /** Called after every step with its events; true ends the ride there (the test has read what it came for). */
  stepped?(state: State, events: readonly SimEvent[]): boolean;
}

/** The throw that ends a ride a test stopped: `levelRide` keeps it as the ride's throw, and `rideLevel` says so. */
class Stopped extends Error {}

/** One ride of a level, to its end, its throw, or the step a test stopped it at: the bots' own record of it. */
export function rideLevel(level: LevelId, seed: number, watch: Watch): { ride: LevelRide; stopped: boolean } {
  const hz = data.stepHz;
  let stopped = false;
  const api: SimApi = {
    buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
    stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
    createSim: (start, s, capRow, modules, options) => {
      const made = simIndex.createSim({ ...start, fieldZoomStart: VIEW_OF_ONE, loan: loanAt(start.level, start.poolUnlocks) }, s, capRow, modules, options);
      return {
        get state() {
          return made.state;
        },
        step(inputs) {
          const out = made.step(inputs);
          const state = made.state;
          if (watch.seen) for (const event of out.events) watch.seen(event, state.clock.wave / hz, state);
          if (watch.stepped?.(state, out.events) === true) {
            stopped = true;
            throw new Stopped('the test stopped the ride');
          }
          return out;
        },
        replay: () => made.replay(),
      };
    },
  };
  const io = { read };
  const rule = appRule('tests/lands/la6/ride.ts');
  const setup = levelsSetup(api, io, TEST_RIDER, undefined, '', rule);
  const window = rideWindows(api, io, setup.data, rule)[WINDOW_INDEX]!;
  const ride = levelRide(setup, level, window, seed);
  return { ride, stopped };
}
