// BACK AND ESCAPE PUT THE CONTROLLER LOST PROMPT AWAY, AND ARE NOT SENT ON (floor reader 3's find of
// Dec 10, 2026, 10:37 PM MT, measured through the app's own taker of keys on main caf5e0f3).
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.189, the Back table: "Controller lost | Previously visible
// in-run screen | The first fresh available Back input only clears this interruption; it is not forwarded";
// l.193, I5: "A fresh keyboard, mouse, touch or connected controller action, including an explicit Resume tap,
// clears the interruption and restores the exact previous screen. Consume that action"; game-plan/SCREENS-run.md
// l.1171 to l.1175 (Screen 24): "Controller (once reconnected): any fresh button press (including `A` or
// `Start`) clears the interruption and returns to the exact paused state without leaking that button press";
// "Keyboard: any fresh key press (`Enter`, `Space`, `Escape`) clears the interruption cleanly without leaking.";
// "Where Back goes: Back (`Escape`, controller `B`, Back arrow, Android Back) clears the interruption cleanly
// and returns to the underlying screen without leaking a second Back action into Pause or menus".
// WHAT WAS FOUND: under the prompt the core takes `run.ctrl.lost_resume` alone (src/app/core.ts, `act`, the
// branch of `ui.controllerLost`); the kinds `pause` and `back` of the taker of keys (src/app/inputs/intents.ts,
// `takeIntent`) send `back` there and are answered 'none': Escape, the controller's Start and its B, and the
// Back route leave the prompt standing. Enter, Space and the controller's A put it away (the green cases).
// WHAT IS HELD: over a live ride, a Level Up hand, a chest, Pause and the Leave prompt of Pause, each of the
// plan's named presses puts the prompt away in that one press; the very screen that stood stands again; the
// rules are not moved by it (the state's hash); and the press is not sent on: no Pause opens over the ride,
// the Pause is not resumed, its Leave prompt is not cancelled, no card is chosen, no chest collected.
// WHAT IS NOT HELD HERE: a click or a tap beside RESUME (l.1173 to l.1174, "on `RESUME` or anywhere else"):
// that is the page's (src/app/game.ts reads the control under the point), which no test of this folder builds.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { composed, makeCore, toHand } from './helpers';

/** Steps ridden before the controller goes: the size of this test (tests/app/controller-lost-freeze.test.ts keeps the same), not a number of the game. */
const RIDDEN = 60;
const LOST = 'controller_lost';

const riding = (): Core => {
  const core = makeCore();
  core.act('menu.title.ride');
  for (let i = 0; i < RIDDEN; i++) core.step();
  return core;
};
const paused = (): Core => { const core = riding(); core.act('pause'); core.step(); return core; };
const atLeave = (): Core => { const core = paused(); core.act('run.pause.leave'); core.step(); return core; };
const atHand = (): Core => { const core = makeCore(); toHand(core); return core; };
/** The stubs drop no chest: its overlay is laid on the state as the chests module lays it (tests/app/controller-lost-freeze.test.ts, `atChest`). */
const atChest = (): Core => {
  const core = riding();
  const state = core.state()!;
  state.run.overlay = {
    kind: 'chest', chestId: 0, stage: 'summary', count: 1, choices: [],
    places: [{ kind: 'gold', item: null, rank: 0, gold: state.gold.collected }], redraws: 0, inputFrom: state.run.gateTick,
  };
  return core;
};

const STOOD: { name: string; make: () => Core; id: string | null }[] = [
  { name: 'a live ride', make: riding, id: null },
  { name: 'a Level Up hand', make: atHand, id: 'level_up' },
  { name: 'a chest', make: atChest, id: 'chest' },
  { name: 'Pause', make: paused, id: 'pause' },
  { name: 'the Leave prompt of Pause', make: atLeave, id: 'leave_prompt' },
];

/** A controller with these buttons down (the standard mapping's places, src/app/inputs/gamepad.ts `PAD`). */
const pad = (buttons: number[]): PadLike => {
  const most = Math.max(...Object.values(PAD));
  return { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: most + 1 }, (_, i) => ({ pressed: buttons.includes(i) })) };
};
/**
 * The intents of one fresh button of a controller that is connected again, read as the page reads it under the
 * prompt (src/app/game.ts `pollPad`: `ride` is false on a screen that is not of live play, and the prompt is
 * neither Pause nor the Settings). The first read is the controller at rest; the second is the press.
 */
const button = (place: number): Intent[] => {
  const reader = new PadReader();
  reader.read(pad([]), false, false);
  return reader.read(pad([place]), false, false).intents;
};
/** The intent of a key on a screen that is neither live play nor a hand, as the prompt is (src/app/game.ts `ground`). */
const key = (code: string): Intent[] => { const i = keyIntent(code, 'page'); return i === null ? [] : [i]; };

const PRESSES: { name: string; intents: () => Intent[] }[] = [
  { name: 'Escape', intents: () => key('Escape') },
  { name: 'the controller\'s Start', intents: () => button(PAD.menu) },
  { name: 'the controller\'s B', intents: () => button(PAD.b) },
  // The Back arrow and the device's Back come to the app as this one kind (src/app/inputs/intents.ts `takeIntent`).
  { name: 'Back', intents: () => [{ kind: 'back' }] },
];
const GUARDS: { name: string; intents: () => Intent[] }[] = [
  { name: 'Enter', intents: () => key('Enter') },
  { name: 'Space', intents: () => key('Space') },
  { name: 'the controller\'s A', intents: () => button(PAD.a) },
];

/** What a press may not move: the screen under the prompt and every fact of the run. */
const facts = (core: Core) => {
  const run = core.state()!.run;
  return { hash: core.stateHash(), paused: run.pause === null ? null : run.pause.stage, overlay: run.overlay === null ? null : run.overlay.kind, ended: run.end !== null };
};

function pressUnder(make: () => Core, id: string | null, intents: Intent[]) {
  const core = make();
  const stood = core.screen();
  if (id !== null) expect(stood.id).toBe(id);
  const before = facts(core);
  core.setControllerLost(true);
  expect(core.screen().id).toBe(LOST);
  const focus = new Focus();
  // The press is the plan's own: one intent of the app, and no other.
  expect(intents.length).toBe(1);
  const took = takeIntent(core, focus, composed(core).controls, intents[0]!);
  return { took, now: core.screen(), stood, before, after: facts(core) };
}

describe('Back and Escape put the Controller lost prompt away (exact-rules l.189, l.193; SCREENS-run.md l.1171 to l.1175)', () => {
  for (const { name, make, id } of STOOD) {
    for (const press of PRESSES) {
      it(`over ${name}, ${press.name}: the prompt is gone in that one press, the screen that stood stands again, and the press is not sent on`, () => {
        const { took, now, stood, before, after } = pressUnder(make, id, press.intents());
        expect({ took, now }).toEqual({ took: 'screen', now: stood });
        // "it is not forwarded": the ride is not paused by it, the Pause not resumed, its prompt not cancelled, no hand or chest answered.
        expect(after).toEqual(before);
      });
    }
  }
});

describe('the presses that put it away today still do (the guard of the cure)', () => {
  for (const { name, make, id } of STOOD) {
    for (const press of GUARDS) {
      it(`over ${name}, ${press.name}: the prompt is gone, the screen that stood stands again, and nothing under it is answered`, () => {
        const { took, now, stood, before, after } = pressUnder(make, id, press.intents());
        expect({ took, now }).toEqual({ took: 'screen', now: stood });
        expect(after).toEqual(before);
      });
    }
  }

  it('the press after the one that cleared it is a press of the screen again: Escape then pauses the ride', () => {
    const core = riding();
    core.setControllerLost(true);
    expect(core.act('run.ctrl.lost_resume')).toBe('screen');
    const focus = new Focus();
    // The prompt is gone and the ride plays: the key is read on the ride's ground, where Escape is the row Pause's (row O3027).
    takeIntent(core, focus, composed(core).controls, keyIntent('Escape', 'ride')!);
    core.step();
    expect(core.screen().id).toBe('pause');
  });
});
