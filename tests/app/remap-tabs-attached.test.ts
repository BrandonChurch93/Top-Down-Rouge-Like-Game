// THE TABS OF REMAP KEYS ARE SHOWN BY WHAT IS ATTACHED (the keeper's O2640, "no press leads to the controller's
// list"; lent by the screens app builder, Dec 10, 2026, 5:30 AM MT: "a red each, and the lines by mail to their
// holders and to me").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.309: "the same view holds a second list for a controller when one
// is attached, under two tabs `KEYBOARD` and `CONTROLLER`"; "with one of the two the view holds that one list
// and no tabs, with both the two tabs".
//
// WHAT STANDS, READ and MEASURED on 1a337548 before this file was written: the keyboard's list bears a tab in
// no carried file of any family of windows (src/ui/layouts/remap_keys: `list*`, `key_caps*`, `swap*`,
// `after_reset*`, `capture*` hold no `menu.remap.tab_*`); the controller's lists (`controller_caps*`,
// `capture_pad*`) bear the two, always. So: with a keyboard and a controller the view opens on the keyboard's
// list, and no control of it leads to the controller's; with a controller alone the controller's list bears
// the two tabs, the tab KEYBOARD takes a press, and the keyboard's list it opens has no way back.
//
// THE CURE is in no file of this file's writer: the binder (src/ui/binders/remap_keys.ts, the second screens
// helper's), the road (src/app/roads.ts and `where()` of src/app/core.ts, the scaffold builder's: the view is
// not told what is attached), and, if the planning composes a keyboard's list with tabs, the carried files.
//
// WHAT IS ATTACHED, as the core reads it (src/app/core.ts, `settingsMoment`, `where()`): a window with no touch
// has its keys; a window with touch has a keyboard once one is told.
//
// Every press is on a control that takes a press on the screen that stands (`tap`). No number of the game.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { CONTROL, DEVICES, slotControl } from '../../src/ui/binders/remap_keys';
import type { RemapView } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The time one case may take, in ms: it reads carried layouts (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const TABS_ATTACHED_MS = READS_FILES_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const [KEYBOARD, CONTROLLER] = DEVICES;
/** The role of a tab, as the carried files and the composed controls name it. */
const TAB = 'tab';
/** The row of both lists that is played here to tell them apart by a press: Pause (GAME-PLAN-settings.md l.303, l.309). */
const BOTH_ROW = 'pause';
/** A row of the keyboard's list alone (l.309: "the same actions less the four Move rows"). */
const KEY_ROW = 'move_up';

type Attached = { keyboard?: boolean; controller?: boolean };
/** What a window is told so that it has the two devices, a controller alone, a keyboard alone: a window with no touch has its keys untold. */
const told = (window: string): { both: Attached; pad: Attached | null; keys: Attached } =>
  (windowOf(window).touch ? { both: { keyboard: true, controller: true }, pad: { controller: true }, keys: { keyboard: true } } : { both: { controller: true }, pad: null, keys: {} });

const view = (core: Core): RemapView => core.view() as RemapView;
const controlsOf = (core: Core) => composed(core).controls;
const live = (core: Core, id: string): boolean => controlsOf(core).some((c) => c.id === id && c.enabled);
/**
 * A row has a slot that takes a press: one of its slots, whichever. A slot that shows a fixed binding takes none
 * (src/ui/binders/remap_keys.ts `FIXED`; the lead's ruling fr7zh of Dec 11, 2026, on floor reader 7's fault 44:
 * "the cap of Esc in the row of Pause is the fixed binding shown, not a slot a player sets ... The second slot
 * of Pause stays a slot like any other"; tests/app/pause-esc-cap-is-no-slot.test.ts).
 */
const rowLive = (core: Core, action: string): boolean => controlsOf(core).some((c, _, all) => c.enabled && all.some((__, n) => c.id === slotControl(action, n)));
/** The tabs the screen that stands shows: its controls of the role tab, each once. */
const tabsOf = (core: Core): string[] => [...new Set(controlsOf(core).filter((c) => c.role === TAB).map((c) => c.id))].sort();
const TWO = [CONTROL.tab[KEYBOARD], CONTROL.tab[CONTROLLER]].sort();
/** A press on a control: only on one that takes a press on the screen that stands. */
function tap(core: Core, id: string, at: string): Taken {
  const on = core.screen();
  expect(live(core, id), `${at}: ${id} is live on ${on.id}/${on.moment}`).toBe(true);
  return core.act(id);
}
/** From the Title, with what is attached: the gear, the Controls group, the row REMAP KEYS. */
function opened(window: string, now: Attached, at: string): Core {
  const core = makeCore(window);
  core.setAttached(now);
  expect(tap(core, SETTINGS, at), `${at}: the gear`).toBe('screen');
  expect(tap(core, CONTROLS, at), `${at}: the Controls group`).toBe('screen');
  expect(tap(core, ROW, at), `${at}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, at).toBe(REMAP);
  return core;
}
/** The list that stands is this device's: by the view, and by the slots that take a press. */
function stands(core: Core, device: string, at: string): void {
  expect(view(core).device, `${at}: the list`).toBe(device);
  expect(rowLive(core, BOTH_ROW), `${at}: a slot of ${BOTH_ROW} takes a press`).toBe(true);
  expect(controlsOf(core).some((c) => c.id === slotControl(KEY_ROW, 0)), `${at}: the keyboard's row ${KEY_ROW} is on the list`).toBe(device === KEYBOARD);
}

describe('with a keyboard and a controller the view bears the two tabs, and each leads to its list (l.309)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the list that opens bears KEYBOARD and CONTROLLER; CONTROLLER opens the controller's list, KEYBOARD the keyboard's again, the two tabs standing on both`, () => {
      const at = `${window}, a keyboard and a controller`;
      const core = opened(window, told(window).both, at);
      const first = view(core).device;
      expect(tabsOf(core), `${at}: the tabs of the list that opens (the ${first}'s)`).toEqual(TWO);
      for (const device of [first === KEYBOARD ? CONTROLLER : KEYBOARD, first]) {
        expect(tap(core, CONTROL.tab[device], at), `${at}: the tab of the ${device}`).toBe('screen');
        stands(core, device, `${at}, after the tab of the ${device}`);
        expect(tabsOf(core), `${at}: the tabs of the ${device}'s list`).toEqual(TWO);
      }
    }, TABS_ATTACHED_MS);
  }
});

describe('with one of the two the view holds that one list and no tabs (l.309)', () => {
  for (const window of WINDOWS) {
    const { pad, keys } = told(window);
    if (pad !== null) it(`${window}, a controller alone: the controller's list, and no tab`, () => {
      const at = `${window}, a controller alone`;
      const core = opened(window, pad, at);
      stands(core, CONTROLLER, at);
      expect(tabsOf(core), `${at}: the tabs`).toEqual([]);
    }, TABS_ATTACHED_MS);
    it(`${window}, a keyboard alone: the keyboard's list, and no tab (the guard: so it stands)`, () => {
      const at = `${window}, a keyboard alone`;
      const core = opened(window, keys, at);
      stands(core, KEYBOARD, at);
      expect(tabsOf(core), `${at}: the tabs`).toEqual([]);
    }, TABS_ATTACHED_MS);
  }
});
