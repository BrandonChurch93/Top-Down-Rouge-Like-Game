// A page on the Pause of a ride, played by one device alone: the helper of floor reader 7's tests of the
// Pause's prompts (tests/app/pause-prompt-*.test.ts). No test of its own.
//
// The page is the app's core with the app's own Focus beside it, told as src/app/game.ts tells it: a picture
// tells the focus the screen; a key or a button is read by the app's readers and taken by `takeIntent`. The
// prompts of the Pause are the ride's (src/sim/loop/sim.ts, `pausePrompt`): a press is an input of the next
// step, so every press here is followed by one step of the core, as a frame of the page follows it.
//
// Typed here: the Title's road to a ride and the run's control of the Pause, as tests/app/remap-key-played
// .test.ts presses them; the keyboard's own names of keys (W3C UI Events, KeyboardEvent.code). Confirm, Back
// and the step of the focus on a controller are the buttons the reader reads as those, found, not typed.
import { expect } from 'vitest';
import showcase from '../../config/showcase.json';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { DEVICES } from '../../src/ui/binders/remap_keys';
import type { Device } from '../../src/ui/binders/remap_keys';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
export const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where a controller can be alone (src/app/core.ts, `padAlone`). */
export const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
export const [KEYBOARD, CONTROLLER] = DEVICES;
/** The cells: a keyboard alone on every window, a controller alone on every window with touch. */
export const CELLS: readonly { window: string; device: Device }[] = [
  ...WINDOWS.map((window) => ({ window, device: KEYBOARD })),
  ...TOUCH.map((window) => ({ window, device: CONTROLLER })),
];
const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown';
const RIDE = 'menu.title.ride';
/** The Pause: the run's control that asks for it, and the screen it shows (src/ui/flow.ts). */
export const PAUSE = 'pause';
/** How many steps of a ride a press of Pause may take to show the panel. */
const PAUSE_STEPS = WINDOWS.length + TOUCH.length;

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page on the Pause of a ride just begun, played by one device alone. */
export function pausePage(window: string, device: Device, at: string) {
  const core = makeCore(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  expect(core.act(RIDE), `${at}: the ride`).toBe('screen');
  expect(core.state(), `${at}: a ride stands`).not.toBeNull();
  core.step();
  core.act(PAUSE);
  for (let i = 0; i < PAUSE_STEPS && core.screen().id !== PAUSE; i += 1) core.step();
  expect(core.screen().id, `${at}: the Pause`).toBe(PAUSE);
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen (src/app/game.ts). */
  const picture = (): string | null => focus.on(core.screen(), controls());
  /** The intents taken, then one step of the core (the prompt's press is an input of that step), then a picture. */
  const take = (intents: readonly (Intent | null)[]): void => {
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    core.step();
    picture();
  };
  /** What the page's reader of the controller says of a fresh press of a button on the screen that stands (src/app/game.ts, `pollPad`). */
  const said = (place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  /** The button the reader reads as an intent of this kind on the screen that stands. Found, not typed. */
  const placeOf = (kind: Intent['kind'], step?: number): number => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === kind && (step === undefined || (i as { step?: number }).step === step)));
    if (place === undefined) throw new Error(`${at}: the reader reads no button as ${kind}`);
    return place;
  };
  const key = (code: string): void => { picture(); take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]); };
  const button = (place: number): void => { picture(); take(said(place)); };
  const confirm = (): void => (device === KEYBOARD ? key(ENTER) : button(placeOf('confirm')));
  const back = (): void => (device === KEYBOARD ? key(ESCAPE) : button(placeOf('back')));
  const next = (): void => (device === KEYBOARD ? key(DOWN) : button(placeOf('focus', 1)));
  /** The focus brought to a control by steps, as many at most as the screen has controls. */
  const to = (id: string): void => {
    for (let i = 0; i < controls().length && picture() !== id; i += 1) next();
    expect(picture(), `${at}: the focus comes to ${id} by steps`).toBe(id);
  };
  /** The focus brought to a control and Confirm pressed on it. */
  const press = (id: string): void => { to(id); confirm(); };
  const screen = (): string => core.screen().id;
  /** The controls of the screen that take a press, in the order the composed screen holds them. */
  const live = (): string[] => [...new Set(controls().filter((c) => c.enabled).map((c) => c.id))];
  return { core, picture, confirm, back, to, press, screen, live };
}
