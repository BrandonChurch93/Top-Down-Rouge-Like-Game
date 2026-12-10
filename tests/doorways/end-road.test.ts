// THE ROADS OF THE PLAYED CHECKS OUT OF A RIDE, WALKED ON THE APP'S OWN CORE (the lead's order of Dec 9, 2026,
// 3:00 PM MT, pr7: the screens app builder's road c21f4cb6, "End the run now leaves to Main, no Defeat between",
// breaks three doorway scripts that still walk Defeat after End the run).
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.113 ("End the run | Death share only | G4, G5 and G7 through
// the pause | Main menu with terminal receipt"); l.224, J18 ("Fall banks 110 and opens Defeat; End the run banks
// 75 and goes Main."). tests/app/end-run-main.test.ts (the screens app builder's) holds the app's route.
//
// HELD HERE: the presses the played checks of this folder make (tests/doorways/end-road.mjs, heavy-ride.mjs),
// pressed under Node on the core the page runs, so that a road the app turns is red in the folder's own vitest
// run and not first in a check that is run by hand on a built page.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { firstRideStart } from '../../src/sim/index';
import { handLimit, makeCore, quietField, SEED } from '../app/helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { END_ON, END_ROAD, MENU, PAUSE, WAY_BACK } from './end-road.mjs';
import { DOORS, HEAVY } from './heavy-ride.mjs';
import { liveScreens } from './live-screens.mjs';

const LIVE = liveScreens();

/** A ride of the first level with the knight kept alive (the door of the heavy ride, `rideAt`), on a field with no foe, paused. */
function paused(): Core {
  const core = makeCore('wide', SEED, quietField);
  core.rideAt(firstRideStart(core.data).level, true);
  let n = 0;
  while (!LIVE.includes(core.screen().id) && n < handLimit()) { core.step(); n += 1; }
  core.step();
  expect(core.act(PAUSE), 'Pause is taken on a screen of live play').toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  return core;
}

/** The presses of a road, each made on the screen the road names for it; the screen that stands after the last. */
function walk(core: Core, road: readonly (readonly [string, string])[]): string {
  for (const [on, control] of road) {
    expect(core.screen().id, `${control} is pressed on ${on}`).toBe(on);
    expect(core.act(control), control).toBe('input');
    core.step();
  }
  return core.screen().id;
}

describe('the roads of the played checks out of a ride', () => {
  it('End the run, pressed as the played checks press it, ends on the screen they wait for (END_ON), and their way back comes to the menu', () => {
    const core = paused();
    expect(walk(core, END_ROAD)).toBe(END_ON);
    expect(walk(core, WAY_BACK)).toBe(MENU);
    expect(core.state(), 'no ride stands under the menu').toBeNull();
  }, RIDES_LOOP_MS);

  it('the heavy ride\'s road from Pause ends on Defeat, the last of the moments of its ruling', () => {
    const core = paused();
    walk(core, DOORS.road);
    // The fall, where the road names one: the fields of the rider it lays to nothing.
    const state = core.state();
    if (state !== null) for (const field of DOORS.fall ?? []) (state.rider as unknown as Record<string, number>)[field] = 0;
    // Stepped whatever a step answers: a ride that has ended takes no step of the rules, and the app still
    // counts its death moment out before Defeat opens (src/app/core.ts; tests/app/helpers.ts, pastDeathMoment).
    let n = 0;
    while (core.screen().id !== DOORS.defeat && n < handLimit()) { core.step(); n += 1; }
    expect(HEAVY.at(-1)).toBe(DOORS.defeat);
    expect(core.screen().id).toBe(DOORS.defeat);
  }, RIDES_LOOP_MS);

  it('the two played checks that leave a ride by End the run, and the heavy ride, take their road from tests/doorways/end-road.mjs', () => {
    // The stand-in check's roads stand in a file of their own since row O2440 (tests/doorways/stand-in-roads.mjs,
    // which the check takes them from: stand-in-roads.test.ts); the check itself types no press of the leaving still.
    for (const file of ['stand-in-roads.mjs', 'ride-first-measure.mjs', 'heavy-ride.mjs']) {
      const text = readFileSync(resolve(__dirname, file), 'utf8');
      expect(text, file).toMatch(/from '\.\/end-road\.mjs'/);
      expect(text, `${file} types no press of the leaving of its own`).not.toMatch(/'run\.pause\.leave(_end_btn)?'/);
    }
    expect(readFileSync(resolve(__dirname, 'stand-in-check.mjs'), 'utf8'), 'stand-in-check.mjs types no press of the leaving of its own').not.toMatch(/'run\.pause\.leave(_end_btn)?'/);
  }, RIDES_LOOP_MS);
});
