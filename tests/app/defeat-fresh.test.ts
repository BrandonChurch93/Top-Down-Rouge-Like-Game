// Defeat acts on a fresh press alone (the lead's ruling of Dec 3, 2026, on BUILD-31: "what a press or a held
// thumb in the moment does when Defeat opens. My reading: nothing; Defeat acts on a fresh press alone"; the
// plan words it for the reveals, game-plan/GAME-PLAN-exact-rules.md l.59, D7, and has no line for the death
// moment; kit/addenda/012-sizes-and-lengths.md rule 4 gives the moment no Skip). No guard time is kept: a
// press is fresh by the device's own edge.
// Here: the app's core in the moment, and the controller's reader with a button held through it. The key
// held (its repeats) and the pointer held (its lift) are the page's own listeners, proved in a real browser
// by `node tests/app/page-check.mjs only=fresh`. The rider is struck by the test's own hand, as
// tests/app/death-moment.test.ts strikes him. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { ticksOf } from '../../src/sim/index';
import { LIVE_SCREENS as LIVE } from '../../src/ui/flow';
import { composed, makeCore } from './helpers';

const pad = (buttons: number[] = []): PadLike => {
  const most = Math.max(...Object.values(PAD));
  return { connected: true, axes: [0, 0], buttons: Array.from({ length: most + 1 }, (_, i) => ({ pressed: buttons.includes(i) })) };
};
/** The page's ground of the keys (src/app/game.ts `ground`): the ride while a live screen stands over a run. */
const rides = (core: Core): boolean => core.state() !== null && LIVE.includes(core.screen().id);
/** A ride of the first level, a step in, the rider struck dead with no revive left; the step that ends the run is taken. */
function fallen(): Core {
  const core = makeCore();
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  state.rider.reviveLeft = 0;
  state.rider.hp = 0;
  expect(core.step()).toBe(true);
  expect(core.state()!.run.end?.route).toBe('death');
  return core;
}
/** The steps of the moment left after the one that ended the run. */
const left = (core: Core): number => ticksOf(core.data.number('death_moment_s')) - 1;
/** Everything a device can ask in the moment: the keys' intents on the page's ground, and the controller's. */
const ASKED: readonly Intent[] = [{ kind: 'confirm' }, { kind: 'pause' }, { kind: 'back' }, { kind: 'skip' }, { kind: 'focus', step: 1 }];

describe('the death moment takes no press, and Defeat acts on a fresh one alone', () => {
  it('every press in the moment, on every control drawn and by every intent, does nothing: Defeat opens when the moment ends, as it would have', () => {
    const quiet = fallen();
    for (let i = 0; i < left(quiet); i++) quiet.step();
    expect(quiet.screen().id).toBe('defeat');
    const untouched = { screen: quiet.screen(), live: composed(quiet).controls.filter((c) => c.enabled).map((c) => c.id), hash: quiet.stateHash() };

    const core = fallen();
    const focus = new Focus();
    let pressed = 0;
    for (let i = 0; i < left(core); i++) {
      expect(core.screen().id).not.toBe('defeat');
      for (const control of composed(core).controls) { expect(core.act(control.id), `step ${i}: ${control.id}`).toBe('none'); pressed += 1; }
      for (const intent of ASKED) expect(takeIntent(core, focus, composed(core).controls, intent), `step ${i}: ${intent.kind}`).toBe('none');
      // The keys on the page's ground: Enter and Space are nothing on the ride, and Escape's Pause is refused.
      for (const code of ['Enter', 'Space', 'Escape']) {
        const intent = keyIntent(code, rides(core) ? 'ride' : 'page');
        if (intent !== null) expect(takeIntent(core, focus, composed(core).controls, intent), `step ${i}: ${code}`).toBe('none');
      }
      core.step();
    }
    expect(pressed).toBeGreaterThan(0);
    expect({ screen: core.screen(), live: composed(core).controls.filter((c) => c.enabled).map((c) => c.id), hash: core.stateHash() }).toEqual(untouched);
    // A fresh press on Defeat is taken; where it begins a ride, the ride carries nothing asked in the moment.
    expect(untouched.live).toContain('run.result.retry');
    expect(core.act('run.result.retry')).not.toBe('none');
    expect(core.screen().id).not.toBe('defeat');
    core.step();
    const after = core.state();
    if (after !== null) { expect(after.run.end).toBeNull(); expect(after.run.pause).toBeNull(); }
  });

  it('the controller: A held from the ride through the moment is no press when Defeat opens; let go and pressed, it is one', () => {
    const core = fallen();
    const reader = new PadReader();
    const focus = new Focus();
    const read = (buttons: number[]): Intent[] => reader.read(pad(buttons), rides(core), false).intents;
    // Held before the fall ends, on the ride.
    expect(read([PAD.a])).toEqual([]);
    for (let i = 0; i < left(core); i++) { core.step(); expect(read([PAD.a]), `step ${i}`).toEqual([]); }
    expect(core.screen().id).toBe('defeat');
    // Defeat stands and the button is still down: no press, for as long as it is held.
    for (let i = 0; i < left(core); i++) { core.step(); expect(read([PAD.a])).toEqual([]); }
    expect(core.screen().id).toBe('defeat');
    expect(read([])).toEqual([]);
    const fresh = read([PAD.a]);
    expect(fresh).toEqual([{ kind: 'confirm' }]);
    expect(takeIntent(core, focus, composed(core).controls, fresh[0]!)).not.toBe('none');
    expect(core.screen().id).not.toBe('defeat');
  });
});
