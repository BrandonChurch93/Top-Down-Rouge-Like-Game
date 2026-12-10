// THE WAIT HAS A WAY BACK (the lead's ruling of Dec 6, 2026, 7:23 AM MT, on the floor reader's finding: "In the
// wait the Title is frozen ... and NO press does anything (the cog, RIDE again, Escape, Enter). RULED: the wait
// carries a word and a way back ... Escape or the back control returning to the Title with the load going on
// behind. Red tests first.").
// Here: the core's side. While the land of a press is asked for (R119, tests/app/land-gate.test.ts), the way
// back (Escape, the controller's B, the phone's Back: one route, src/app/inputs/intents.ts) lets the press go:
// the screen it came from stands as it stood and takes presses again, nothing of a ride is begun, counted or
// written, the answer that comes afterwards begins nothing and raises no plate, and the same press asks again.
// Every other press in the wait still takes nothing. The word of the wait and the page's side (the mark taken
// off, the load going on behind) are the page's (src/app/game.ts, src/ui/press-taken.ts).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { firstRideStart } from '../../src/sim/index';
import { TRY_AGAIN } from '../../src/ui/land-refused';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore } from './helpers';

const RIDE = 'menu.title.ride';
/** A core whose page asks the door: the levels asked for are kept, and the test answers. */
function gated(core: Core = makeCore()): { core: Core; asked: string[] } {
  const asked: string[] = [];
  core.onLandAsk = (level) => { asked.push(level); };
  return { core, asked };
}
/** What stands: where the core is, and every control with whether it takes a press. */
const stood = (core: Core): string => JSON.stringify({ screen: core.screen(), view: core.view() ?? null, controls: composed(core).controls.map((c) => [c.id, c.enabled]) });

describe('the wait for a land has a way back', () => {
  it('the way back in the wait lets the press go: the screen stands as it stood, and nothing of a ride is begun or counted', () => {
    const { core, asked } = gated();
    const before = stood(core);
    const runs = core.store.runsStarted();
    const saved = core.store.hasSave();
    expect(core.act(RIDE)).toBe('screen');
    expect(core.asking()).toBe(true);
    expect(core.act(BACK)).toBe('screen');
    expect(core.asking()).toBe(false);
    expect(core.refused()).toBeNull();
    expect(core.wantedStart()).toBeNull();
    expect(core.state()).toBeNull();
    expect(stood(core)).toBe(before);
    expect(core.store.runsStarted()).toBe(runs);
    expect(core.store.hasSave()).toBe(saved);
    expect(asked).toHaveLength(1);
  }, RIDES_LOOP_MS);

  it('Escape, the controller\'s B and the phone\'s Back take that route', () => {
    for (const kind of ['pause', 'back'] as const) {
      const { core } = gated();
      core.act(RIDE);
      expect(takeIntent(core, new Focus(), composed(core).controls, { kind }), kind).toBe('screen');
      expect(core.asking(), kind).toBe(false);
      expect(core.state(), kind).toBeNull();
    }
  }, RIDES_LOOP_MS);

  it('the answer that comes after the way back begins no ride and raises no plate', () => {
    for (const stands of [true, false]) {
      const { core } = gated();
      const before = stood(core);
      core.act(RIDE);
      core.act(BACK);
      core.landAnswer(stands);
      expect(core.state(), String(stands)).toBeNull();
      expect(core.refused(), String(stands)).toBeNull();
      expect(core.asking(), String(stands)).toBe(false);
      expect(stood(core), String(stands)).toBe(before);
    }
  }, RIDES_LOOP_MS);

  it('after the way back the same press asks again, and answered well the ride begins as a press alone begins it', () => {
    const { core, asked } = gated();
    core.act(RIDE);
    core.act(BACK);
    expect(core.act(RIDE)).toBe('screen');
    expect(asked).toEqual([firstRideStart(core.data).level, firstRideStart(core.data).level]);
    expect(core.asking()).toBe(true);
    core.landAnswer(true);
    const plain = makeCore();
    plain.act(RIDE);
    expect(core.state()).not.toBeNull();
    expect(JSON.stringify(core.state()!.meta)).toBe(JSON.stringify(plain.state()!.meta));
  }, RIDES_LOOP_MS);

  it('the plate\'s own asking has the same way back: to the screen the press came from, as it stood', () => {
    const { core, asked } = gated();
    const before = stood(core);
    core.act(RIDE);
    core.landAnswer(false);
    expect(core.refused()).not.toBeNull();
    expect(core.act(TRY_AGAIN)).toBe('screen');
    expect(core.asking()).toBe(true);
    expect(core.act(BACK)).toBe('screen');
    expect(core.asking()).toBe(false);
    expect(core.refused()).toBeNull();
    expect(stood(core)).toBe(before);
    core.landAnswer(true);
    expect(core.state()).toBeNull();
    expect(asked).toHaveLength(2);
  }, RIDES_LOOP_MS);

  it('every other press in the wait still takes nothing, and asks no second time', () => {
    const { core, asked } = gated();
    const ids = composed(core).controls.map((c) => c.id).filter((id) => id !== BACK);
    core.act(RIDE);
    for (const id of ids) expect(core.act(id), id).toBe('none');
    expect(takeIntent(core, new Focus(), [], { kind: 'confirm' })).toBe('none');
    expect(core.asking()).toBe(true);
    expect(asked).toHaveLength(1);
  }, RIDES_LOOP_MS);
});
