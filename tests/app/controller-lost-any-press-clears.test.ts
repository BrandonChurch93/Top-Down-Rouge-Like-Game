// UNDER CONTROLLER LOST ANY FRESH PRESS OF A KEY CLEARS THE PROMPT, BACK TOO, AND IS NOT PASSED ON (the lead's
// order fr7m of Dec 10, 2026, 7:00 PM MT: "a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. His controller dies in a ride: CONTROLLER LOST stands, and its
// words say "carry on with keys, mouse or touch. The run waits until you press a button." He presses Escape
// on the keyboard: nothing. He presses P, an arrow, Tab: nothing. On a phone he presses the phone's Back:
// nothing. Only Enter or Space, which press the RESUME in focus, take the prompt away.
//
// THE RULE. game-plan/SCREENS-run.md, Screen 24, "Controls, Back, timing, and clearance": "Keyboard: any fresh
// key press (`Enter`, `Space`, `Escape`) clears the interruption cleanly without leaking"; "Where Back goes:
// Back (`Escape`, controller `B`, Back arrow, Android Back) clears the interruption cleanly and returns to the
// underlying screen without leaking a second Back action into Pause or menus". Exact rules I4, the table
// (game-plan/GAME-PLAN-exact-rules.md l.189): "Controller lost | Previously visible in-run screen | The first
// fresh available Back input only clears this interruption; it is not forwarded"; I5 (l.193): "A fresh
// keyboard, mouse, touch or connected controller action, including an explicit Resume tap, clears the
// interruption and restores the exact previous screen. Consume that action". game-plan/GAME-PLAN-settings.md
// l.324: "Any fresh press from keyboard, mouse, touch, or a connected controller ... dismisses the overlay,
// consumes that press".
//
// WHAT IS HELD HERE, under Node, with no page, on every window of the showcase, by the page's own route of a
// key (./keyboard `keyIntent` on the ground the page gives a screen that is no ride's and no hand's, then
// `takeIntent`), with the prompt over a live ride, a Level Up hand, Pause and the Leave prompt of Pause:
//  (1) CONTROL: the prompt stands with RESUME alone live and in focus; Enter and Space clear it.
//  (2) OWED: Escape, the Pause's key, an arrow down, an arrow right and Tab each clear it; so do Back's own
//      word and the word of the phone's Back (tests/app/phone-back-word.test.ts). RED TODAY.
//  (3) OWED with (2), "not forwarded", "consume that action": the very screen that stood before stands again,
//      and the rules have not moved (the state's hash and the gate's tick as they were): no Pause opened or
//      closed, no card picked, no prompt cancelled.
//  (4) CONTROL: the next step of a live ride then moves the rules.
// NOT HELD HERE: a key that has no word off a ride (the Move keys W, A, S, D), a click or a tap outside
// RESUME, and a button of the controller come back: the page's (src/app/game.ts), not reached under Node; a
// chest, an evolution and the Revive prompt under the prompt; the picture; a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { ROW, capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, toHand } from './helpers';
import { WINDOWS } from './pause-page';

/** The limit of a test of this file: it rides the loop to a hand for each press (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** Steps ridden before the controller goes: the size of this test (tests/app/controller-lost-freeze.test.ts), not a number of the game. */
const RIDDEN = 60;
const LOST = 'controller_lost';
const RESUME = 'run.ctrl.lost_resume';
/** The first key of the row Pause that is not Escape (tests/app/pause-key-is-no-back-on-menus.test.ts). */
const PAUSE_KEY = (ownKeys()[ROW.pause] ?? []).map((cap) => (cap === null ? null : capCode(cap))).find((code): code is string => code !== null && code !== 'Escape')!;

const riding = (window: string): Core => {
  const core = makeCore(window);
  core.act('menu.title.ride');
  for (let i = 0; i < RIDDEN; i++) core.step();
  return core;
};
const paused = (window: string): Core => { const core = riding(window); core.act('pause'); core.step(); return core; };
const atHand = (window: string): Core => { const core = makeCore(window); toHand(core); return core; };
const atLeave = (window: string): Core => { const core = paused(window); core.act('run.pause.leave'); core.step(); return core; };
const UNDER: readonly { name: string; make: (window: string) => Core; before: string | null }[] = [
  { name: 'a live ride', make: riding, before: null },
  { name: 'a Level Up hand', make: atHand, before: 'level_up' },
  { name: 'Pause', make: paused, before: 'pause' },
  { name: 'the Leave prompt of Pause', make: atLeave, before: 'leave_prompt' },
];

/** The word of a key as the page asks it under the prompt: the prompt's screen is no ride's and no hand's (src/app/game.ts, `ground`). */
const ofKey = (core: Core, code: string): Intent => {
  const word = keyIntent(code, 'page', false, core.bindings());
  if (word === null) throw new Error(`The key ${code} has no word off a ride.`);
  return word;
};
/** The presses: a name, and the word of it on the core given. */
const PRESSES: readonly { name: string; owed: boolean; word: (core: Core) => Intent }[] = [
  { name: 'Enter', owed: false, word: (core) => ofKey(core, 'Enter') },
  { name: 'Space', owed: false, word: (core) => ofKey(core, 'Space') },
  { name: 'Escape', owed: true, word: (core) => ofKey(core, 'Escape') },
  { name: 'the Pause\'s key', owed: true, word: (core) => ofKey(core, PAUSE_KEY) },
  { name: 'the arrow down', owed: true, word: (core) => ofKey(core, 'ArrowDown') },
  { name: 'the arrow right', owed: true, word: (core) => ofKey(core, 'ArrowRight') },
  { name: 'Tab', owed: true, word: (core) => ofKey(core, 'Tab') },
  { name: 'Back\'s own word', owed: true, word: () => ({ kind: 'back' }) },
  { name: 'the phone\'s Back', owed: true, word: () => ({ kind: 'back', pauses: true }) },
];

describe('SCREENS-run.md Screen 24, "any fresh key press (Enter, Space, Escape) clears the interruption cleanly without leaking"; I4 l.189, "The first fresh available Back input only clears this interruption; it is not forwarded"', () => {
  it('the prompt\'s screen is no ride\'s: the page asks a key\'s word there as on a page', () => {
    expect(LIVE_SCREENS).not.toContain(LOST);
  });
  for (const window of WINDOWS) for (const under of UNDER) {
    it(`${window}, over ${under.name}: each press clears the prompt, the screen that stood stands again and the rules have not moved`, () => {
      /** What each press did, and what it owes: the prompt gone, the screen that stood, the rules unmoved. */
      const did: Record<string, unknown> = {};
      const owes: Record<string, unknown> = {};
      for (const press of PRESSES) {
        const core = under.make(window);
        core.setAttached({ keyboard: true, controller: false });
        const stood = core.screen();
        if (under.before !== null) expect(stood.id).toBe(under.before);
        core.setControllerLost(true);
        const focus = new Focus();
        const controls = () => composed(core).controls;
        // (1) CONTROL: the prompt, RESUME alone live and in focus.
        expect(core.screen().id).toBe(LOST);
        expect([...new Set(controls().filter((c) => c.enabled).map((c) => c.id))]).toEqual([RESUME]);
        expect(focus.on(core.screen(), controls())).toBe(RESUME);
        const hash = core.stateHash();
        const gate = core.state()!.run.gateTick;
        const taken = takeIntent(core, focus, controls(), press.word(core));
        const now = { taken, screen: core.screen(), same: core.stateHash() === hash, gate: core.state()!.run.gateTick };
        did[press.name] = now;
        owes[press.name] = { taken: 'screen', screen: stood, same: true, gate };
        // (1) CONTROL: Enter and Space press RESUME.
        if (!press.owed) expect(now, press.name).toEqual(owes[press.name]);
        // (4) CONTROL: a live ride goes on at the next step, once the prompt is gone.
        if (!press.owed && under.before === null) { expect(core.step()).toBe(true); expect(core.state()!.run.gateTick).toBe(gate + 1); }
      }
      // (2), (3) OWED: every other press does what Enter does, and nothing of it is passed on.
      for (const press of PRESSES.filter((p) => p.owed)) expect(did[press.name], press.name).toEqual(owes[press.name]);
    }, TEST_MS);
  }
});
