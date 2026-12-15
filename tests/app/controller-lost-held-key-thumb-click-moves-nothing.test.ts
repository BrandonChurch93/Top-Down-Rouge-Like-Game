// OWED (the lead's ruling fr7r5 (2) of 5:08 PM MT, Dec 11, 2026, row O3221 of the keeper's list; beside
// tests/app/controller-lost-lean-held-moves-nothing.test.ts, which holds the controller's lean):
// AFTER CONTROLLER LOST IS CLEARED ON A LIVE RIDE, A MOVE KEY STILL HELD, A THUMB STILL LEANING ON THE FIXED
// TOUCH STICK, AND THE CLICK OF THE MOUSE THAT STEERS, MOVE THE KNIGHT AT ONCE. THEY MAY NOT: EVERY STEERING
// DEVICE STEERS ONLY AFTER IT HAS BEEN AT REST ONCE SINCE THE CLEARING AND MOVES ANEW.
//
// THE RULING, its half on this: "(2) EVERY STEERING DEVICE, NOT THE CONTROLLER ALONE. I5 l.193 names keyboard,
// mouse, touch and controller as what clears Controller lost and then says, naming no device: consume that
// action, flush steering and require neutral then a fresh movement when live; no accidental card choice, chest
// Collect, or movement. l.269 says the same in short ... So after the clearing a held Move key, a held mouse
// button under Steer, a thumb on the touch stick and a lean of the controller alike steer only after that
// device has been at rest once since the clearing and moves anew. ... where a walk of yours shows the knight
// moving on a held key, a held button or a resting thumb, write those reds beside it".
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.193, I5: "Consume that action, flush steering and require
// neutral then a fresh movement when live; no accidental card choice, chest Collect, or movement."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS (floor reader 7's walks 279 to 281 of Dec 11, under Node).
//   KEYS. His controller drops out on a ride. He presses a Move key to go on by the keyboard: that press puts
//     the prompt away, and while the key is still down the knight rides off that way at once. The same where
//     the key was down since before the loss and Enter put the prompt away.
//   TOUCH, the stick set to Fixed. His thumb leans on the stick while the prompt stands; another finger taps
//     RESUME; the knight rides off at once the way the thumb leans.
//   THE MOUSE THAT STEERS (Mouse control: Steer; Hold click to steer off). He clicks RESUME; the knight rides
//     at once toward the place of that button, where the pointer stands, the mouse not moved.
// THE FLOATING STICK, HELD GREEN HERE BEFORE THE CORE'S CURE AND AFTER IT. Until Dec 12, 2026 a thumb that rested
// through the prompt had the stick anew where it rests (src/app/inputs/touch.ts `anew`, rows O1874 and O1929),
// so its lean was nothing until it moved. Since the lead's sa142 of that day (row O3400) a thumb held through
// a screen KEEPS ITS ANCHOR and leans on; after Controller lost it is the core's wait for a steer at rest
// (`Core.steerWaits`, I5) that holds the knight, for the Floating stick as for the fixed one.
// NOT IN THIS FILE, and why. With Hold click to steer on, a click on RESUME holds nothing (src/app/game.ts
// l.1944: the left button is held "on the field (no control ... was under it)"), and a button held since
// before the loss steers only while the pointer is the last device, which no key and no controller that puts
// the prompt away leaves it: READ, no path of a plain player found to it, so no test.
//
// HOW IT IS HELD, under Node. The page does not run under Node, so the page's own lines are MIRRORED here, at
// 9fa3fcf9: src/app/game.ts `pollPad` (l.1579 to l.1607), `steerFromKeys`, `steerFromTouch`, `steerFromMouse`
// (l.1615 to l.1654), `steerAll` (l.1674), the key's press and lift (l.1754 to l.1776), a finger's landing on
// the field (l.1948 to l.1953), its slide (l.2031) and lift (l.2096), a press on a button (l.1916 to l.1919)
// and the mouse's place (l.1853, l.1986). The rules, the core, the readers of the keys, the stick and the
// mouse are the game's own. A cure laid in the core's steering (as the stand-in of the controller's red:
// after the clearing, no steer is taken until one at rest was told) turns this file green as it stands; a
// cure laid in the page's lines needs these mirrors written after it, by its owner.
// TESTS OF THE TREE THAT STAND BESIDE THIS: tests/app/stick-anew.test.ts ("fixed: the middle is the place the
// page hands as the ride goes on") holds the stick's own reading after any screen; a cure in the core turns no
// line of it. tests/app/controller-lost-any-press-clears.test.ts holds that any key puts the prompt away.
//
// The control in every test is the same ride with the same device let go before the clearing: the knight's
// coasting after the freeze is then the same in both, and only the hold tells them apart.
// No number of the game is typed: the keys are the DOM's codes of the Move row's own keys, read back through
// the game's reader; the stick's reach, place and modes, the mouse's settings and the button's place are the
// game's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { KeySteer, keyIntent, steerOn } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { MOUSE_HOLD, MOUSE_MODE, MOUSE_STEER, groundOf, mouseRamp, mouseSteer } from '../../src/app/inputs/mouse';
import { playerStick } from '../../src/app/inputs/touch';
import { stickRest } from '../../src/app/stick-look';
import { RIDE } from '../../src/ui/binders/title';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { flagWords, settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, composed, makeCore, quietField } from './helpers';

/** The limit of a test of this file: two short rides on the real loop. */
const HELD_THROUGH_MS = RIDES_REAL_LOOP_MS;
/** Sizes of this file, not numbers of the game: steps before the first lean; steps of each stretch. */
const SETTLE_STEPS = 30;
const STEPS = 6;
const LOST = 'controller_lost';
const LOST_RESUME = 'run.ctrl.lost_resume';
const NONE = 0;
const FULL = 1;
const HALF = 2;
/** The DOM's codes of the keys this file presses: two Move keys to the right, and Confirm. */
const MOVE_RIGHT = ['KeyD', 'ArrowRight'];
const ENTER = 'Enter';
/** The stick's mode: the setting and its two choices, in the row's own order (as tests/app/stick-anew.test.ts reads them). */
const STICK_MODE = 'touch_stick_mode';
const [FLOATING, FIXED] = (settingRow(STICK_MODE) as ChoiceRow).choices as [string, string];
/** The fingers of this file, as the browser numbers pointers. */
const THUMB = 1;

type Point = { x: number; y: number };
type Device = 'keys' | 'pad' | 'pointer' | null;
const padOf = (leanX: number): PadLike => {
  const axes = [NONE, NONE, NONE, NONE];
  axes[PAD_AXES.leftX] = leanX;
  return { connected: true, axes, buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, () => ({ pressed: false })) };
};

/** One ride with the page's lines of its four steering devices mirrored (src/app/game.ts; the head of this file names them). */
function page(window: string, set: (core: Core) => void = () => {}) {
  const core: Core = makeCore(window, SEED, quietField);
  set(core);
  expect(core.act(RIDE)).toBe('screen');
  for (let n = 0; n < SETTLE_STEPS; n += 1) core.step();
  const reader = new PadReader();
  const focus = new Focus();
  const keys = new KeySteer();
  const stick = playerStick((name) => core.store.setting(name));
  const mouse: { at: Point | null } = { at: null };
  let padSteered = false;
  let lastDevice: Device = null;
  /** The controller of this ride: there (leaning or at rest) or gone. */
  let found: PadLike | undefined = padOf(NONE);
  const ground = (): KeyGround => (core.state() !== null && LIVE_SCREENS.includes(core.screen().id) ? 'ride' : 'page');
  const controls = () => composed(core).controls;
  const canvas = () => ({ width: core.layout().widthPx, height: core.layout().heightPx });
  const mouseSteers = (): boolean => String(core.store.setting(MOUSE_MODE)) === MOUSE_STEER;
  const mouseHolds = (): boolean => String(core.store.setting(MOUSE_HOLD)) === flagWords()[0];

  const pollPad = (): void => {
    if (found === undefined) {
      if (padSteered) { padSteered = false; reader.forget(); core.setControllerLost(true); if (lastDevice === 'pad') core.steer(NONE, NONE); }
      return;
    }
    const read = reader.read(found, ground() === 'ride', tabbed(core.screen().id), core.bindings(), false);
    if (read.active) { lastDevice = 'pad'; padSteered = true; core.setRideDevice('controller'); }
    if (lastDevice === 'pad') { const s = steerOn(ground(), read.steer); core.steer(s.x, s.y); }
    for (const intent of read.intents) takeIntent(core, focus, controls(), intent);
  };
  const steerFromKeys = (): void => {
    if (lastDevice !== 'keys') return;
    const s = steerOn(ground(), keys.steer());
    core.steer(s.x, s.y);
  };
  const steerFromTouch = (): void => {
    if (stick.turns(ground() === 'ride')) {
      stick.fit(core.layout().scale * core.window().deviceScale);
      stick.anew(stickRest(core.window(), core.layout()));
    }
    if (lastDevice !== 'pointer' || stick.pointer === null) return;
    const s = steerOn(ground(), stick.steer());
    core.steer(s.x, s.y);
  };
  const steerFromMouse = (): void => {
    if (lastDevice !== 'pointer' || stick.pointer !== null || mouse.at === null || !mouseSteers()) return;
    const state = core.state();
    // (Hold click to steer is off in every test of this file: `mouseHolds` is asked where the ride is set.)
    const riding = state !== null && ground() === 'ride' && !mouseHolds();
    const s = riding ? mouseSteer(groundOf(mouse.at, canvas(), state.view), state.rider.pos, mouseRamp(core.data)) : { x: NONE, y: NONE };
    core.steer(s.x, s.y);
  };
  /** One picture of the page: `steerAll`, then one step of the game. */
  const step = (): void => { pollPad(); steerFromKeys(); steerFromTouch(); steerFromMouse(); core.step(); };
  const steps = (): void => { for (let n = 0; n < STEPS; n += 1) step(); };

  return {
    core, step, steps, stick,
    at: (): Point => ({ ...core.state()!.rider.pos }),
    /** The controller leans, rests, or is gone. */
    pad: (to: PadLike | undefined): void => { found = to; },
    /** A key goes down, as `onKeyDown` takes it. */
    keyDown: (code: string): void => {
      lastDevice = 'keys';
      core.setRideDevice('keys');
      keys.press(code, core.bindings());
      const i = keyIntent(code, ground(), false, core.bindings());
      if (i !== null) takeIntent(core, focus, controls(), i);
      steerFromKeys();
    },
    /** A key lifts, as `onKeyUp` takes it. */
    keyUp: (code: string): void => { keys.release(code); steerFromKeys(); },
    /** A finger lands on the field of the ride, in the stick's zone, as `onPointerDown` takes it. */
    thumbDown: (p: Point): void => {
      lastDevice = 'pointer';
      core.setRideDevice('touch');
      expect(ground(), 'the thumb lands on the ride').toBe('ride');
      stick.fit(core.layout().scale * core.window().deviceScale);
      stick.begin(THUMB, p.x, p.y, stickRest(core.window(), core.layout()));
      core.steer(NONE, NONE);
    },
    thumbTo: (p: Point): void => { stick.move(p.x, p.y); },
    thumbUp: (): void => { stick.end(); core.steer(NONE, NONE); },
    /** A press on a button (another finger's tap, or the mouse's click): the button's own act. The mouse's place is its middle. */
    pressOn: (id: string, byMouse: boolean): void => {
      const hit = controls().find((c) => c.id === id && c.enabled);
      expect(hit, `the button ${id} stands and is live`).toBeDefined();
      lastDevice = 'pointer';
      if (byMouse) {
        mouse.at = { x: hit!.drawn.x + hit!.drawn.width / HALF, y: hit!.drawn.y + hit!.drawn.height / HALF };
        if (mouseSteers()) core.setRideDevice(mouseHolds() ? 'mouse_hold' : 'mouse_point');
      }
      core.act(id);
    },
    /** The mouse moves to a place of the ground (told in L from the knight), as `onPointerMove` takes it. */
    mouseToGround: (from: Point): void => {
      const state = core.state()!;
      const view = state.view;
      const g = { x: state.rider.pos.x + from.x, y: state.rider.pos.y + from.y };
      mouse.at = { x: ((g.x - view.x + view.w / HALF) / view.w) * canvas().width, y: ((g.y - view.y + view.h / HALF) / view.h) * canvas().height };
    },
    rest: (): Point => stickRest(core.window(), core.layout()),
    fullReachL: (): number => mouseRamp(core.data).fullL,
  };
}
type Page = ReturnType<typeof page>;

/** The ride up to the prompt, the same in the held ride and its control: the controller steers, then goes. */
function toThePrompt(ride: Page, between: (ride: Page) => void = () => {}): void {
  ride.pad(padOf(FULL));
  ride.steps();
  ride.pad(padOf(NONE));
  ride.step();
  between(ride);
  ride.pad(undefined);
  const before = { ...ride.at() };
  ride.steps();
  expect(ride.core.screen().id, 'the controller that steered is gone: Controller lost stands').toBe(LOST);
  expect(ride.at(), 'frozen under the prompt').toEqual(before);
}
/** After the clearing: the held ride's knight is where the control's is, step by step. */
function movesNothing(held: Page, control: Page, what: string): void {
  expect(held.core.screen().id, 'the fresh action puts the prompt away').not.toBe(LOST);
  expect(control.core.screen().id).not.toBe(LOST);
  for (let n = 0; n < STEPS; n += 1) {
    held.step(); control.step();
    expect(held.at(), `step ${n + 1} after the clearing: ${what} moves the knight (the control's knight, that device let go, is the second)`).toEqual(control.at());
  }
}

describe('exact-rules l.193, I5, by the lead\'s ruling of Dec 11, 5:08 PM MT: after Controller lost is cleared, every steering device "require[s] neutral then a fresh movement"', () => {
  it('the keys of this file steer to the right by the game\'s own reader', () => {
    for (const code of MOVE_RIGHT) {
      const keys = new KeySteer();
      expect(keys.press(code), `${code} is a Move key`).toBe(true);
      expect(keys.steer().x, `${code} steers to the right`).toBeGreaterThan(NONE);
    }
  });

  for (const window of ['wide', 'ipad']) for (const code of MOVE_RIGHT) {
    it(`${window}, the Move key ${code} pressed under the prompt puts it away, and held on it moves the knight nowhere; lifted and pressed anew it steers`, { timeout: HELD_THROUGH_MS }, () => {
      const held = page(window), control = page(window);
      toThePrompt(held); toThePrompt(control);
      expect(held.at(), 'the two rides are one ride so far').toEqual(control.at());
      // The press that clears: the Move key, kept down; the control's is Enter, lifted at once.
      held.keyDown(code);
      control.keyDown(ENTER); control.keyUp(ENTER);
      movesNothing(held, control, `the Move key ${code}, still down from the press that put the prompt away,`);
      held.keyUp(code); held.step(); control.step();
      held.keyDown(code); held.steps(); control.steps();
      expect(held.at(), 'lifted once, then pressed anew: he moves').not.toEqual(control.at());
    });
  }

  for (const window of ['wide', 'ipad']) {
    it(`${window}, a Move key down since before the loss, Enter puts the prompt away: the key moves the knight nowhere until it is lifted and pressed anew`, { timeout: HELD_THROUGH_MS }, () => {
      const code = MOVE_RIGHT[0]!;
      const held = page(window), control = page(window);
      // Both press the key on the ride, with the controller at rest; the control lifts it under the prompt.
      toThePrompt(held, (r) => { r.keyDown(code); r.pad(padOf(FULL)); r.steps(); r.pad(padOf(NONE)); r.step(); });
      toThePrompt(control, (r) => { r.keyDown(code); r.pad(padOf(FULL)); r.steps(); r.pad(padOf(NONE)); r.step(); });
      control.keyUp(code);
      expect(held.at(), 'the two rides are one ride so far').toEqual(control.at());
      held.keyDown(ENTER); held.keyUp(ENTER);
      control.keyDown(ENTER); control.keyUp(ENTER);
      movesNothing(held, control, `the Move key ${code}, down since before the loss,`);
      held.keyUp(code); held.step(); control.step();
      held.keyDown(code); held.steps(); control.steps();
      expect(held.at(), 'lifted once, then pressed anew: he moves').not.toEqual(control.at());
    });
  }

  for (const window of ['ipad', 'phoneUpright']) for (const mode of [FIXED, FLOATING]) {
    it(`${window}, the stick ${mode}: a thumb leaning on it through the prompt, RESUME tapped by another finger, moves the knight nowhere until it has rested and leans anew`, { timeout: HELD_THROUGH_MS }, () => {
      const set = (core: Core): void => { core.store.setSetting(STICK_MODE, mode); };
      const held = page(window, set), control = page(window, set);
      expect(String(held.core.store.setting(STICK_MODE))).toBe(mode);
      // Both lay the thumb on the stick's place and lean it a full reach to the right; the control lifts it under the prompt.
      const lean = (r: Page): void => { const m = r.rest(); r.thumbDown(m); r.thumbTo({ x: m.x + r.stick.reach(), y: m.y }); r.steps(); };
      toThePrompt(held, lean); toThePrompt(control, lean);
      control.thumbUp();
      expect(held.at(), 'the two rides are one ride so far').toEqual(control.at());
      held.pressOn(LOST_RESUME, false); control.pressOn(LOST_RESUME, false);
      movesNothing(held, control, `the thumb, leaning on the ${mode} stick since before the loss,`);
      // At rest once (lifted), then anew: he moves.
      held.thumbUp(); held.step(); control.step();
      const m = held.rest();
      held.thumbDown(m); held.thumbTo({ x: m.x + held.stick.reach(), y: m.y }); held.steps(); control.steps();
      expect(held.at(), 'lifted once, then leaning anew: he moves').not.toEqual(control.at());
    });
  }

  it('wide, Mouse control Steer, Hold click to steer off: the click on RESUME moves the knight nowhere while the mouse rests; on the knight once, then away anew, it steers', { timeout: HELD_THROUGH_MS }, () => {
    const held = page('wide', (core) => { core.store.setSetting(MOUSE_MODE, MOUSE_STEER); }), control = page('wide');
    expect(String(held.core.store.setting(MOUSE_MODE))).toBe(MOUSE_STEER);
    expect(String(held.core.store.setting(MOUSE_HOLD)), 'Hold click to steer is off').not.toBe(flagWords()[0]);
    expect(String(control.core.store.setting(MOUSE_MODE)), "the control's mouse steers nothing").not.toBe(MOUSE_STEER);
    toThePrompt(held); toThePrompt(control);
    expect(held.at(), 'the two rides are one ride so far').toEqual(control.at());
    held.pressOn(LOST_RESUME, true); control.pressOn(LOST_RESUME, true);
    movesNothing(held, control, 'the click on RESUME, the mouse not moved since,');
    // Neutral once (the pointer on the knight), then a fresh movement (away from him by the full reach): he moves.
    held.mouseToGround({ x: NONE, y: NONE }); held.step(); control.step();
    held.mouseToGround({ x: held.fullReachL(), y: NONE }); held.steps(); control.steps();
    expect(held.at(), 'on the knight once, then away anew: he moves').not.toEqual(control.at());
  });
});
