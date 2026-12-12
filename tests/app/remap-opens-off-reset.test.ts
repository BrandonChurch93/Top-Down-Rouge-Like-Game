// REMAP KEYS DOES NOT OPEN WITH THE FOCUS ON `RESET TO DEFAULTS` (the lead's order fr7m of Dec 10, 2026,
// 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. He has set his keys. He
// brings the focus to `REMAP KEYS` in the Controls group and presses Confirm; the view opens, and the focus
// stands on `RESET TO DEFAULTS`, the button drawn lowest of the view. A second Confirm (a press given twice,
// or the press he gives to go into the list) takes every key he has set, with no question asked.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.314: "Focus order: top-to-bottom, left-to-right matching visual
// layout." l.303 names `RESET TO DEFAULTS` a button of the view; no line gives it the first focus.
// A PICK, MARKED: the plan names no control the view's focus starts on. This file holds the least: the control
// in focus as the view opens is drawn above `RESET TO DEFAULTS`, and a Confirm given as the view opens sets no
// key back. UNDO: none is needed for the least.
// THE FORM OF THE SCREENS APP BUILDER (his word of Dec 10, 2026, 8:19 PM MT: "on Remap keys the focus opens on
// the first slot of the first row, never on RESET TO DEFAULTS; say it by the control's kind (a slot) and not
// by an id typed") is held beside the least, in a test of its own: the control in focus as the view opens is
// a slot, and no slot that takes a press is drawn above it, or left of it at its height. UNDO: that one test.
//
// WHY, by reading (the tree of 0bd3696b). A new screen takes its first control that takes a press and is not
// of the header (src/app/inputs/intents.ts, `Focus.peek`); the carried files of the view name `RESET TO
// DEFAULTS` before the list (src/ui/layouts/remap_keys), so it is the first; and its press is the deed itself
// (src/ui/binders/remap_keys.ts, `press`).
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone, and on
// each window with touch with a controller alone: the road to the view by the focus and Confirm, as a player
// by the keys or the buttons takes it; the page's two readers and its taker; the focus told at each picture
// as the page tells it; what the app holds of the bindings.
// NOT HELD HERE: the ring drawn on the page; a keyboard and a controller together (the view then has no tab
// to the controller's list: tests/app/remap-tabs-by-attached.test.ts); where the focus stands when the view
// is left (tests/app/settings-back-returns-to-row.test.ts).
//
// No key and no button of the game is typed: the key set is a letter no cap of the keyboard's list bears, the
// button set the first the reader hands to a slot, Confirm and Back the buttons the reader reads as those.
// What is typed is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { CONTROL, DEVICES } from '../../src/ui/binders/remap_keys';
import type { Device, RemapView } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and walks the Settings and the view twice on one window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where Remap keys opens on the controller's list for a controller alone (src/app/core.ts, `padAlone`). */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const REMAP = 'remap_keys';
/** The Controls group's tab and the row that opens the view (tests/app/remap-key-played.test.ts has the same). */
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const [KEYBOARD, CONTROLLER] = DEVICES;
const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown';
/** A slot of a list, by the binder's own word of its control: every control of the view that is none of its named ones. */
const isSlot = (id: string): boolean => id !== CONTROL.reset && id !== CONTROL.cancel && id !== CONTROL.back && !Object.values(CONTROL.tab).includes(id as never);

const view = (core: Core): RemapView => core.view() as RemapView;
/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** A letter no cap of the keyboard's list bears, by the keyboard's name of its key. Found, not typed. */
function freeKey(): string {
  const taken = new Set(Object.values(ownKeys()).flat());
  const cap = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  const code = cap === undefined ? null : capCode(cap);
  if (code === null) throw new Error('every letter is on a cap of the list');
  return code;
}

/** A page in the Controls group of the Settings, played by one device alone. */
function page(window: string, device: Device) {
  const core = makeCore(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen (src/app/game.ts). */
  const picture = (): string | null => focus.on(core.screen(), controls());
  const take = (intents: readonly (Intent | null)[]): void => {
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    picture();
  };
  /** What the page's reader of the controller says of a fresh press of a button on the screen that stands (src/app/game.ts, `pollPad`). */
  const said = (place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  /** The button the reader reads as an intent of this kind on the screen that stands. Found, not typed. */
  const placeOf = (kind: Intent['kind'], step?: number): number => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === kind && (step === undefined || (i as { step?: number }).step === step)));
    if (place === undefined) throw new Error(`the reader reads no button as ${kind}`);
    return place;
  };
  const key = (code: string): void => { picture(); take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]); };
  const button = (place: number): void => { picture(); take(said(place)); };
  const confirm = (): void => (device === KEYBOARD ? key(ENTER) : button(placeOf('confirm')));
  const back = (): void => (device === KEYBOARD ? key(ESCAPE) : button(placeOf('back')));
  const next = (): void => (device === KEYBOARD ? key(DOWN) : button(placeOf('focus', 1)));
  /** The focus brought to a control by steps, as many at most as the screen has controls. */
  const to = (id: string, at: string): void => {
    for (let i = 0; i < controls().length && picture() !== id; i += 1) next();
    expect(picture(), `${at}: the focus comes to ${id} by steps`).toBe(id);
  };
  /** The view opened from the row by Confirm. */
  const open = (at: string): void => {
    to(ROW, at);
    confirm();
    expect(core.screen().id, `${at}: Confirm on the row opens the view`).toBe(REMAP);
    expect(view(core).device, `${at}: the list the view opens on`).toBe(device);
  };
  /** What the app holds of the bindings of the device played. */
  const held = () => core.bindings()[device];
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  picture();
  return { core, controls, picture, key, button, said, confirm, back, to, open, held };
}

/** The cells: a keyboard alone on every window, a controller alone on every window with touch. */
const CELLS: readonly { window: string; device: Device }[] = [
  ...WINDOWS.map((window) => ({ window, device: KEYBOARD })),
  ...TOUCH.map((window) => ({ window, device: CONTROLLER })),
];

describe('Remap keys does not open with the focus on RESET TO DEFAULTS (l.314)', () => {
  it('there is a window with touch, where a controller can be alone', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
  }, TEST_MS);

  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`${at}: as the view opens, the control in focus is drawn above RESET TO DEFAULTS`, () => {
      const p = page(window, device);
      p.open(at);
      const on = p.picture();
      const drawn = (id: string | null) => p.controls().find((c) => c.id === id && c.enabled)?.drawn;
      const reset = drawn(CONTROL.reset), focused = drawn(on);
      expect(reset, `${at}: RESET TO DEFAULTS takes a press on the view`).toBeDefined();
      expect(focused, `${at}: the control in focus (${String(on)}) takes a press`).toBeDefined();
      expect(on, `${at}: the control in focus as the view opens`).not.toBe(CONTROL.reset);
      expect(focused!.y, `${at}: the control in focus (${String(on)}) is drawn above RESET TO DEFAULTS`).toBeLessThan(reset!.y);
    }, TEST_MS);

    it(`${at}: as the view opens, the control in focus is the first slot of the first row`, () => {
      const p = page(window, device);
      p.open(at);
      const on = p.picture();
      const slots = p.controls().filter((c) => c.enabled && !c.aside && isSlot(c.id));
      expect(slots.length, `${at}: the slots of the list that take a press`).toBeGreaterThan(0);
      const focused = slots.find((c) => c.id === on);
      expect(focused, `${at}: the control in focus as the view opens (${String(on)}) is a slot`).toBeDefined();
      const before = slots.filter((c) => c.drawn.y < focused!.drawn.y || (c.drawn.y === focused!.drawn.y && c.drawn.x < focused!.drawn.x)).map((c) => c.id);
      expect(before, `${at}: the slots drawn above ${String(on)}, or left of it at its height`).toEqual([]);
    }, TEST_MS);

    it(`${at}: a key set stays set through a Confirm given as the view opens again`, () => {
      const p = page(window, device);
      p.open(at);
      // A slot of the list listens, and hears a key or a button it does not hold.
      const slot = p.controls().find((c) => c.enabled && !c.aside && isSlot(c.id));
      expect(slot, `${at}: a slot of the list`).toBeDefined();
      p.to(slot!.id, at);
      p.confirm();
      expect(listens(p.core), `${at}: the prompt is up`).toBe(true);
      if (device === KEYBOARD) p.key(freeKey());
      else {
        const place = Object.values(PAD).find((b) => p.said(b).some((i) => i.kind === 'heard'));
        expect(place, `${at}: a button the reader hands to a slot`).toBeDefined();
        p.button(place!);
      }
      const set = p.held();
      expect(set, `${at}: the app holds what was set`).toBeDefined();
      // The view is left, and opened again by Confirm; one more Confirm is given as it opens.
      p.back();
      expect(p.core.screen().id, `${at}: Back leaves the view`).not.toBe(REMAP);
      p.open(at);
      p.confirm();
      expect(p.held(), `${at}: what the app holds after a Confirm given as the view opens`).toEqual(set);
    }, TEST_MS);
  }
});
