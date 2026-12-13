// A SLOT OF REMAP KEYS HEARS ITS OWN DEVICE ALONE: NO BUTTON OF A CONTROLLER IS SET AS A KEY, AND NO KEY AS A
// BUTTON (the lead's order fr7m of Dec 10, 2026, 7:00 PM MT: "go on reading the Settings screens as a player
// meets them, a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS.
// (1) He has a keyboard and a controller, and wants a button of his controller on a row. The list on the
//     screen is the keyboard's. He picks a slot with the controller, the prompt says "Press any key, or Esc
//     to cancel", and he presses a button. The prompt closes and the slot of the KEYBOARD's row shows the
//     button's cap: a key his keyboard has not, or the letter of that name. The key the row had is gone.
// (2) He has a controller and a keyboard beside it. A slot of the controller's list listens ("Press a
//     button, or B to cancel") and a key is pressed: the row of the CONTROLLER shows a letter, which no
//     button of his bears. The button the row had is gone.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.303: "Remappable keyboard actions (`key_bindings`, with primary
// and secondary key slots ...)"; l.306: "`Press any key, or Esc to cancel`"; l.309: "a second list for a
// controller ...: the same actions less the four Move rows, one slot each ...; its capture line is `Press a
// button, or B to cancel`". A key is the keyboard's list's and a button the controller's.
// A PICK, MARKED: no line says what a button does while a slot of the keyboard's list listens, beyond the
// fixed ones (l.309: Esc, Enter, `A`, `B`). This file holds the least: nothing is set by it. Whether the
// prompt stays up is not held. UNDO: none is needed for a row that holds its own.
//
// WHY, by reading (the tree of ec052ce0): the controller's reader hands the cap of a button as `heard` while
// any slot listens (src/app/inputs/gamepad.ts, `PadReader.read`, `listen`), the keyboard's the cap of a key
// (src/app/inputs/keyboard.ts, `keyIntent`, `listen`), and the view sets what it is handed on the list that
// is open (src/ui/binders/remap_keys.ts, `heard`); the list's device is asked by none of the three.
//
// WHAT IS HELD HERE, under Node, with no page: the road to Remap keys by presses on controls that take a
// press; the page's two readers and its taker (src/app/game.ts, `pollPad`, the keys' door); what the app
// holds of the bindings after it.
// NOT HELD HERE: the prompt's line; a keyboard's key on the controller's list where a window has no touch
// (the controller's list is not reached there by a press: tests/app/remap-tabs-by-attached.test.ts).
//
// No key and no button of the game is typed: the button is the first the reader hands to a slot, the key a
// letter no cap of the keyboard's list bears.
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
import type { RemapView } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The limit of a test of this file: it reads the carried files of one window's list. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where Remap keys opens on the controller's list for a controller alone (src/app/core.ts, `padAlone`). */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const [KEYBOARD, CONTROLLER] = DEVICES;
/** A slot of a list, by the binder's own word of its control (src/ui/binders/remap_keys.ts, `slotControl`). */
const isSlot = (id: string): boolean => id !== CONTROL.reset && id !== CONTROL.cancel && id !== CONTROL.back && !Object.values(CONTROL.tab).includes(id as never);

const view = (core: Core): RemapView => core.view() as RemapView;
/** A press on a control: only on one that takes a press on the screen that stands. */
function tap(core: Core, id: string, at: string): void {
  const on = core.screen();
  expect(composed(core).controls.some((c) => c.id === id && c.enabled), `${at}: ${id} takes a press on ${on.id}/${on.moment}`).toBe(true);
  expect(core.act(id), `${at}: ${id}`).toBe('screen');
}
/** Remap keys opened from the Title with these attached, and the first slot of its list listening. */
function listening(window: string, attached: { keyboard: boolean; controller: boolean }, device: string, at: string): Core {
  const core = makeCore(window);
  core.setAttached(attached);
  tap(core, SETTINGS, at);
  tap(core, CONTROLS, at);
  tap(core, ROW, at);
  expect(core.screen().id, at).toBe(REMAP);
  expect(view(core).device, `${at}: the list the view opens on`).toBe(device);
  const slot = composed(core).controls.find((c) => c.enabled && !c.aside && isSlot(c.id));
  expect(slot, `${at}: a slot of the list`).toBeDefined();
  tap(core, slot!.id, at);
  expect(listens(core), `${at}: the prompt is up`).toBe(true);
  return core;
}
/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** What the page's reader of the controller says of a fresh press of a button on the screen that stands (src/app/game.ts, `pollPad`). */
const said = (core: Core, place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
/** The first button the reader hands to a slot that listens. Found, not typed. */
function heardButton(core: Core): number {
  const place = Object.values(PAD).find((p) => said(core, p).some((i) => i.kind === 'heard'));
  if (place === undefined) throw new Error('the reader hands no button to a slot that listens');
  return place;
}
/** A letter no cap of the keyboard's list bears, by the keyboard's name of its key. Found, not typed. */
function freeKey(): { cap: string; code: string } {
  const taken = new Set(Object.values(ownKeys()).flat());
  const cap = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  const code = cap === undefined ? null : capCode(cap);
  if (cap === undefined || code === null) throw new Error('every letter is on a cap of the list');
  return { cap, code };
}

describe('a slot of Remap keys hears its own device alone', () => {
  for (const window of WINDOWS) {
    it(`${window}, a keyboard and a controller: a button of the controller sets no key of the keyboard's list`, () => {
      const at = `${window}, a keyboard and a controller`;
      const core = listening(window, { keyboard: true, controller: true }, KEYBOARD, at);
      const before = core.bindings().keyboard;
      const place = heardButton(core);
      for (const intent of said(core, place)) takeIntent(core, new Focus(), composed(core).controls, intent);
      expect(core.bindings().keyboard, `${at}: the keys the app holds after the button at place ${place}`).toEqual(before);
    }, TEST_MS);
  }

  for (const window of TOUCH) {
    it(`${window}, a controller, and a keyboard beside it heard while a slot listens: a key sets no button of the controller's list`, () => {
      const at = `${window}, a controller and then a keyboard`;
      const core = listening(window, { keyboard: false, controller: true }, CONTROLLER, at);
      const before = core.bindings().controller;
      // The page says a keyboard attached at its first key (src/app/game.ts), and hands the key.
      core.setAttached({ keyboard: true });
      const free = freeKey();
      const intent = keyIntent(free.code, 'listen', false, core.bindings());
      if (intent !== null) takeIntent(core, new Focus(), composed(core).controls, intent);
      expect(core.bindings().controller, `${at}: the buttons the app holds after the key ${free.cap}`).toEqual(before);
    }, TEST_MS);
  }
});
