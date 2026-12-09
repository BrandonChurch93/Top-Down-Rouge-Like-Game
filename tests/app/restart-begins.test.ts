// A RESTART BEGINS A LATER RUN (the lead's order and ruling of Dec 9, 2026, 12:32 AM MT, a fault of the first
// ten minutes found by the contract builder): "a Restart ends a run and begins a later one. Its start is the
// start of the ride before but for three things: firstRun is false; the view is the view of the window as it
// stands at the confirm, what a fresh ride of that window would hold; the cap row is the row of the window as
// it stands. All else as today: the level, the loadout, what was bought, the loan, the options as they stand,
// a new seed, and in the review copy what the door says now."
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.49, D2 ("If no chest was touched in that run, the teaching
// count is not transferred to a later run"); l.227, J21 ("no later run gets the first-run count override").
// THE CONTRACT: src/sim/contract/types.ts, RunStart.view ("spawning, the far removal and the field clearing
// read the visible rectangle, so the start must hold it; a later change of the window arrives as the input
// `view`"): none arrives after a Restart, so the start itself must hold the window as it stands.
//
// What a fresh ride of a window holds is read from a fresh ride of that window, begun here by the Title's own
// Ride: no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { windowRestS } from '../../src/app/open';
import { stepHz } from '../../src/sim/index';
import type { RunStart } from '../../src/sim/index';
import { layoutWindow } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, windowOf } from './helpers';

/** The steps of the rest after a change of the window (LR515 (h)), by the app's own length and the data's rate. */
const rest = (): number => Math.round(windowRestS() * stepHz());
/** A first ride begun by the Title's Ride in a window of the config. */
function firstRide(window: string): Core {
  const core = createCore({ window: windowOf(window), seed: SEED });
  expect(core.act('menu.title.ride')).toBe('screen');
  core.step();
  expect(core.state(), `${window}: a ride stands`).not.toBeNull();
  return core;
}
/** Pause's Restart and its confirm; the ride that stands after them. */
function restarted(core: Core): Core {
  if (core.state()!.run.pause === null) { expect(core.act('pause')).toBe('input'); core.step(); }
  expect(core.screen().id).toBe('pause');
  core.act('run.pause.restart');
  core.step();
  expect(core.screen()).toEqual({ id: 'restart_confirm', moment: 'restart_confirm' });
  const tick = core.state()!.clock.tick;
  core.act('run.pause.restart_btn');
  core.step();
  expect(core.state()!.run.end, 'a ride stands after the confirm').toBeNull();
  expect(core.state()!.clock.tick, 'and it is a new one').toBeLessThan(tick);
  return core;
}
const startOf = (core: Core): RunStart => structuredClone(core.state()!.meta.start);

describe('a Restart begins a later run (the lead\'s ruling of Dec 9, 2026)', () => {
  it('a Restart of a first ride is no first run: firstRun is false, and all else of the start is the ride\'s before (the window not changed)', () => {
    const core = firstRide('wide');
    const before = startOf(core), capRow = structuredClone(core.state()!.meta.capRow), seed = core.state()!.meta.seed;
    expect(before.firstRun, 'the Title\'s Ride on a fresh profile begins a first run').toBe(true);
    const after = startOf(restarted(core));
    expect(after.firstRun, 'exact-rules l.227, J21: no later run gets the first-run count override').toBe(false);
    expect(after).toEqual({ ...before, firstRun: false });
    expect(core.state()!.meta.capRow).toEqual(capRow);
    expect(core.state()!.meta.seed, 'a new seed').not.toBe(seed);
  }, RIDES_LOOP_MS);

  // The three turns of the order: upright to sideways, sideways to upright, wide to ipad.
  for (const [from, to] of [['phoneUpright', 'phoneSideways'], ['phoneSideways', 'phoneUpright'], ['wide', 'ipad']] as const) {
    it(`${from} turned to ${to} in the ride, then Restart: the start holds the view and the cap row a fresh ride of ${to} holds, and firstRun false`, () => {
      const fresh = firstRide(to);
      const core = firstRide(from);
      const before = startOf(core);
      // The windows differ where it matters here: else the test proves nothing.
      expect(before.view, `${from} and ${to} are of one view`).not.toEqual(fresh.state()!.meta.start.view);
      const told = structuredClone(core.state()!.view.base);
      core.setWindow(windowOf(to));
      for (let n = 0; n <= rest() + 1; n += 1) core.step();
      expect(core.layout(), 'the window is laid after the rest').toEqual(layoutWindow(windowOf(to)));
      // In the ride the rules were told the window by the input `view` (in thousandths, so not to the letter).
      expect(core.state()!.view.base, 'in the ride the rules were told the window').not.toEqual(told);
      const after = startOf(restarted(core));
      expect(after.view, 'the view of the window as it stands at the confirm').toEqual(fresh.state()!.meta.start.view);
      expect(core.state()!.view.base, 'and the rules hold it from the ride\'s first step').toEqual(fresh.state()!.view.base);
      expect(core.state()!.meta.capRow, 'the cap row of the window as it stands').toEqual(fresh.state()!.meta.capRow);
      expect(core.capRow()).toBe(fresh.capRow());
      expect(after.firstRun).toBe(false);
      // All else as the ride before: the level, the loadout, what was bought, the loan, the options.
      expect({ ...after, view: before.view, firstRun: before.firstRun }).toEqual(before);
      // And it stays so: no step of the new ride brings the old window back.
      for (let n = 0; n <= rest() + 1; n += 1) core.step();
      expect(core.state()!.view.base).toEqual(fresh.state()!.view.base);
    }, RIDES_LOOP_MS);
  }
});
