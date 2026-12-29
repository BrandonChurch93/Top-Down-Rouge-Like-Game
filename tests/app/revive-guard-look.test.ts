// ON THE CORE AS THE ROAD MAKES IT, THE TWO BUTTONS OF THE FALLEN PROMPT SHOW WHETHER A PRESS IS TAKEN (the
// keeper's row O2689: "a press of RISE AGAIN or FALL in the Revive prompt's first 20 steps does nothing, and the
// buttons show nothing of it"; lent by the screens app builder, Dec 10, 2026, 5:18 PM MT: "the look of the
// buttons alone, the guard is the rider's").
//
// THE PLAN: game-plan/SCREENS-run.md l.1141 ("so a frantic button press at death never throws away a revive");
// game-plan/STORES.md l.637 ("the input guard of the card hands applies, so a press meant for the fight starts
// nothing"). The guard stands as the rules make it; its length is read from the state and typed nowhere here.
//
// WHAT WAS MEASURED before this file, by floor reader 6 on main's built page in the four windows (the keeper's
// row, rev 257): at the prompt's first step RISE AGAIN and FALL are composed live; a press of RISE AGAIN answers
// 'none' and the health stays 0; after the guard the same press answers 'input' and the knight rises; between
// the picture inside the guard and the picture after it 0 pixels differ.
//
// WHAT IS HELD, in each window of the showcase, on a ride of the app's own with the lethal hit by this test's
// hand (as tests/app/death-moment.test.ts `struck` has it):
//   - at every step from the prompt's opening until the guard is over and one step past it, each button is a live
//     control of the composed prompt exactly when the rules take its press (the run's `gateTick` at or past the
//     overlay's `inputFrom`): THE RED is the steps inside the guard, where both were live;
//   - a press of RISE AGAIN inside the guard is answered 'none' and he lies; after it 'input' and he rises (the
//     guard of this file: what the page did before stands).
// The binder's own file-by-file test is tests/ui/binders/revive-guard-look.test.ts.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { settingNumber } from '../../src/data/index';
import { FALL, MOMENT as PROMPT, RISE } from '../../src/ui/binders/revive_prompt';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, handLimit, makeCore } from './helpers';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const BUTTONS = [RISE, FALL];

it('returns from automatic Pause over Fallen with a fresh keyboard choice after disconnect', () => {
  const core = fallenNow('wide');
  const state = core.state()!;
  const focus = new Focus();
  const on = () => focus.on(core.screen(), composed(core).controls);
  const key = (code: string) => takeIntent(core, focus, composed(core).controls, keyIntent(code, 'page')!);
  expect(on()).toBeNull();
  core.focusLost();
  core.setControllerLost(true);
  core.step();
  expect(on()).toBe('run.ctrl.lost_resume');
  expect(key('Enter')).toBe('screen');
  core.step();
  expect(core.screen().id).toBe('pause');
  expect(on()).not.toBeNull();
  expect(key('Escape')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('revive_prompt');
  expect(on()).toBeNull();
  expect(live(core)).toEqual([]);
  expect(key('Enter')).toBe('none');
  for (let i = 0; !taken(core) && i < handLimit(); i++) core.step();
  expect(live(core)).toEqual([...BUTTONS].sort());
  expect(state.stats.rises).toBe(0);
  expect(on()).toBe(RISE);
  key('ArrowRight');
  expect(on()).toBe(FALL);
  key('Escape');
  core.step();
  expect(core.screen().id).toBe('revive_prompt');
  expect(on()).toBe(FALL);
  key('ArrowLeft');
  expect(on()).toBe(RISE);
  expect(key('Enter')).toBe('input');
  core.step();
  expect(state.stats.rises).toBe(1);
  expect(state.rider.hp).toBeGreaterThan(0);
  expect(state.run.overlay).toBeNull();
});

/** A ride of the first level with the prompt standing at its first step: the lethal hit by the test's hand, with the revives of the data left. */
function fallenNow(window: string): Core {
  const core = makeCore(window);
  core.act(RIDE);
  core.step();
  const struck = core.state()!;
  struck.rider.reviveLeft = settingNumber('revive_charges');
  struck.rider.hp = 0;
  for (let n = 0; core.state()!.run.overlay === null && core.state()!.run.end === null && n < handLimit(); n++) core.step();
  expect(core.state()!.run.overlay?.kind).toBe('revive');
  expect(core.screen()).toEqual({ id: 'revive_prompt', moment: PROMPT });
  return core;
}
/** Whether the rules take a press of the prompt at this step. */
function taken(core: Core): boolean {
  const { run } = core.state()!;
  return run.overlay !== null && run.gateTick >= run.overlay.inputFrom;
}
/** Which of the two buttons are live controls of the prompt as the page composes it now. */
const live = (core: Core): string[] => composed(core).controls.filter((k) => k.enabled && BUTTONS.includes(k.id)).map((k) => k.id).sort();

describe('the FALLEN prompt on the road: the two buttons are live exactly when the rules take their press (O2689)', () => {
  for (const window of WINDOWS) {
    it(`${window}: inside the guard neither button is live and a press of RISE AGAIN does nothing; from the step it ends both are, and the press raises him`, () => {
      const core = fallenNow(window);
      expect(taken(core), 'the guard holds at the step the prompt opens').toBe(false);
      // A press inside the guard, as the page sends it: nothing, and he lies.
      expect(core.act(RISE), 'a press of RISE AGAIN inside the guard').toBe('none');
      expect(core.state()!.rider.hp).toBe(0);
      // Every step until the guard is over, and the step after.
      const faults: string[] = [];
      let steps = 0;
      for (let past = false; !past && steps < handLimit(); steps++) {
        past = taken(core);
        const want = past ? [...BUTTONS].sort() : [];
        const got = live(core);
        if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`step ${steps} of the prompt (the rules ${past ? 'take' : 'take no'} press): live ${JSON.stringify(got)}`);
        if (!past) core.step();
      }
      expect(steps, 'the guard ends within the limit').toBeLessThan(handLimit());
      expect(core.state()!.run.overlay?.kind, 'the prompt still stands when the guard ends').toBe('revive');
      expect(faults).toEqual([]);
      // The same press after the guard: taken, and he rises.
      expect(core.act(RISE), 'a press of RISE AGAIN after the guard').toBe('input');
      core.step();
      expect(core.state()!.run.overlay, 'the prompt is answered').toBeNull();
      expect(core.state()!.rider.hp).toBeGreaterThan(0);
    }, RIDES_LOOP_MS);
  }
});
