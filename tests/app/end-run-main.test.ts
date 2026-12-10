// END THE RUN GOES TO THE MAIN MENU, NOT TO DEFEAT (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (3); his
// ruling of 3:57 AM MT, (B) (iv): "a failing test first on the route, its own sha, small").
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.113 ("End the run | Death share only | G4, G5 and G7 through
// the pause | Main menu with terminal receipt"); l.224, J18 ("Fall banks 110 and opens Defeat; End the run banks
// 75 and goes Main. Both record the wave time, true kills and earned non-clear deed progress.").
//
// HELD HERE: the route of the app after the rules ended the ride by `endRun`. The pay stays as it was: the
// rules' own event and receipt, settled once (tests/app/save-wiring.test.ts holds the store's half). The line of
// what was kept on Main is not built here (no key of the words gives it yet).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import type { SimEvent } from '../../src/sim/index';
import { momentOf as mainMoment } from '../../src/ui/binders/main_menu';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { makeCore, quietField, SEED, toDefeat } from './helpers';

type MainView = Parameters<typeof mainMoment>[0];
/** The presses that end a ride from its Pause: Leave, End the run, its confirm. */
const END = ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];

/** A ride on a field with no foe, at its HUD, paused. */
function paused(): Core {
  const core = makeCore('wide', SEED, quietField);
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  expect(core.act('pause')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('pause');
  return core;
}
/** The events of every step from now on. */
function listen(core: Core): SimEvent[] {
  const seen: SimEvent[] = [];
  core.onStep = (_state, events) => { seen.push(...events); };
  return seen;
}

describe('End the run goes to the Main menu', () => {
  it('its confirm ends the ride by the route endRun, and in that step Main stands with no ride under it', () => {
    const core = paused();
    const seen = listen(core);
    for (const id of END) {
      expect(core.state(), `a ride stands before ${id}`).not.toBeNull();
      expect(core.act(id), id).toBe('input');
      core.step();
    }
    const ends = seen.filter((e) => e.type === 'runEnded');
    expect(ends.map((e) => e.type === 'runEnded' && e.route)).toEqual(['endRun']);
    const main = core.view() as MainView;
    expect(core.screen()).toEqual({ id: 'main_menu', moment: mainMoment(main) });
    expect(main.run, 'no ride is kept to resume: it ended').toBe(false);
    expect(core.state()).toBeNull();
    expect(core.sinceEnd()).toBeNull();
    expect(core.step(), 'no step with no ride').toBe(false);
  }, RIDES_LOOP_MS);

  it('the first press of End the run only asks: the ride stands under its confirm, and Cancel gives the Leave prompt back', () => {
    const core = paused();
    for (const id of END.slice(0, 2)) { expect(core.act(id), id).toBe('input'); core.step(); }
    expect(core.screen().id).toBe('end_run_confirm');
    expect(core.state()!.run.end).toBeNull();
    expect(core.act('run.pause.leave_cancel')).toBe('input');
    core.step();
    expect(core.state()).not.toBeNull();
    expect(core.state()!.run.end).toBeNull();
  }, RIDES_LOOP_MS);

  it('a death still opens Defeat (J18: "Fall banks ... and opens Defeat; End the run ... goes Main")', () => {
    const core = paused();
    toDefeat(core);
    expect(core.state()!.run.end!.route).toBe('death');
    expect(core.screen().id).toBe('defeat');
  }, RIDES_LOOP_MS);
});
