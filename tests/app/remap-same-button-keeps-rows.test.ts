// A SLOT OF REMAP KEYS THAT HEARS THE KEY OR THE BUTTON IT ALREADY SHOWS TAKES NO ROW'S AWAY (the lead's order
// fr7m of Dec 10, 2026, 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing test
// for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays with a controller and has set nothing. In Remap keys
// he picks the slot of Open Settings, which shows `Menu`, and at the prompt presses `Menu`, the button it
// shows. The row keeps `Menu`, and the row Pause, which showed `Menu` too, is empty: no button of his
// controller pauses a ride until he sets one. The same from Pause's slot: Open Settings is left empty.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.307: "Assigning a key already used in the same screen context
// swaps the two bindings and highlights the swap rather than leaving an action unbound." The plan itself
// gives one button to two rows of the controller's list: `Menu` to Pause (l.266) and to Open Settings (l.291).
// The binder says it of the view (src/ui/binders/remap_keys.ts, `heard`): "A key the slot already holds sets
// nothing."
//
// WHY, by reading (the tree of ec052ce0): the binder holds a slot's key against the keys the app HANDED the
// view, and with nothing set yet the app hands none for the device, so the deed is asked; the save's swap
// (src/app/inputs/keyboard.ts, `bound`) then meets the other row with the same button on a screen both are
// read on, asks whether the button the slot held stays with a row there, finds it on that very row, and
// leaves the row empty.
//
// WHAT IS HELD HERE, under Node, with no page: on each window with touch, a controller alone, the
// controller's list as the view opens it; on each window, a keyboard, the keyboard's list. Each slot that
// shows a cap is picked by a press on a view opened anew, hears that cap by the page's reader and taker, and
// the rows are read after it.
// NOT HELD HERE: a list on which a button is set already (there the binder's own guard holds: MEASURED by a
// walk, not by this file); the families of caps other than the one the app resolves; the marks of a swap.
//
// No key and no button of the game is typed: each is the cap its own row shows.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { PAD, PadReader, ownButtons, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { capCode, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { DEVICES, slotControl } from '../../src/ui/binders/remap_keys';
import type { Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The limit of a test of this file: it reads the carried files of one window's list and opens the view once for each slot of it. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where Remap keys opens on the controller's list for a controller alone (src/app/core.ts, `padAlone`). */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const [KEYBOARD, CONTROLLER] = DEVICES;

const view = (core: Core): RemapView => core.view() as RemapView;
const live = (core: Core, id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);
/** A press on a control: only on one that takes a press on the screen that stands. */
function tap(core: Core, id: string, at: string): void {
  const on = core.screen();
  expect(live(core, id), `${at}: ${id} takes a press on ${on.id}/${on.moment}`).toBe(true);
  expect(core.act(id), `${at}: ${id}`).toBe('screen');
}
/** Remap keys opened from the Title with these attached, on the list of a device. */
function opened(window: string, attached: { keyboard: boolean; controller: boolean }, device: string, at: string): Core {
  const core = makeCore(window);
  core.setAttached(attached);
  tap(core, SETTINGS, at);
  tap(core, CONTROLS, at);
  tap(core, ROW, at);
  expect(core.screen().id, at).toBe(REMAP);
  expect(view(core).device, `${at}: the list the view opens on`).toBe(device);
  return core;
}
/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const take = (core: Core, intents: readonly (Intent | null)[]): void => { for (const intent of intents) if (intent !== null) takeIntent(core, new Focus(), composed(core).controls, intent); };

/**
 * Each slot of a list that shows a cap hears that cap, each on a view opened anew with nothing set; what the
 * rows hold after it, where it is not what they held: one line a slot. `own`: the rows with nothing set;
 * `held`: what the app holds of the list, or none; `press`: the cap pressed as the page reads it; `fixed`: a
 * cap that is no slot a player sets and opens no prompt, which is passed by (the cap of Esc in Pause's row, the
 * lead's ruling fr7zh (c) of Dec 11, 2026, 8:07 AM MT), or none.
 */
function walked(open: () => Core, own: Keys, held: (core: Core) => Keys | undefined, press: (core: Core, cap: string) => void, at: string, fixed: string | null = null): string[] {
  const changed: string[] = [];
  let slots = 0;
  for (const [action, caps] of Object.entries(own)) for (const [slot, cap] of caps.entries()) {
    if (cap === null || cap === fixed) continue;
    const core = open();
    if (!live(core, slotControl(action, slot))) continue;
    slots += 1;
    tap(core, slotControl(action, slot), at);
    expect(listens(core), `${at}: the prompt of ${action}, slot ${slot}`).toBe(true);
    press(core, cap);
    const now = held(core);
    if (now === undefined) continue;
    const lost = Object.keys(own).filter((row) => JSON.stringify(now[row]) !== JSON.stringify(own[row]));
    if (lost.length > 0) changed.push(`${action}, slot ${slot}, heard ${cap}: ${lost.map((row) => `${row} ${JSON.stringify(own[row])} -> ${JSON.stringify(now[row])}`).join('; ')}`);
  }
  expect(slots, `${at}: the slots that show a cap and take a press`).toBeGreaterThan(0);
  return changed;
}

describe('a slot of Remap keys that hears what it already shows takes no row\'s away (l.307)', () => {
  it('there is a window with touch; two rows of the controller\'s list show one button, as the plan gives it (l.266, l.291)', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
    const caps = Object.values(ownButtons()).flat().filter((cap) => cap !== null);
    expect(new Set(caps).size, 'the buttons of the controller\'s rows, each counted once').toBeLessThan(caps.length);
  }, TEST_MS);

  for (const window of TOUCH) {
    it(`${window}, a controller alone, nothing set: each slot of the controller's list hears the button it shows`, () => {
      const at = `${window}, a controller alone`;
      const open = (): Core => opened(window, { keyboard: false, controller: true }, CONTROLLER, at);
      const family = open().bindings().prompts;
      const press = (core: Core, cap: string): void => {
        const place = padPlace(cap, family);
        if (place === null) throw new Error(`${at}: the cap ${cap} is on no button the reader knows`);
        take(core, new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents);
      };
      expect(walked(open, ownButtons(family), (core) => core.bindings().controller, press, at), `${at}: the rows that changed`).toEqual([]);
    }, TEST_MS);
  }

  for (const window of WINDOWS) {
    it(`${window}, a keyboard, nothing set: each slot of the keyboard's list hears the key it shows`, () => {
      const at = `${window}, a keyboard`;
      const open = (): Core => opened(window, { keyboard: true, controller: false }, KEYBOARD, at);
      const press = (core: Core, cap: string): void => {
        const code = capCode(cap);
        if (code === null) throw new Error(`${at}: the cap ${cap} is on no key the reader knows`);
        take(core, [keyIntent(code, 'listen', false, core.bindings())]);
      };
      expect(walked(open, ownKeys(), (core) => core.bindings().keyboard, press, at, codeCap('Escape')), `${at}: the rows that changed`).toEqual([]);
    }, TEST_MS);
  }
});
