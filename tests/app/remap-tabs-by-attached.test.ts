// REMAP KEYS BEARS ITS TWO TABS WHERE A KEYBOARD AND A CONTROLLER ARE ATTACHED, AND NONE WHERE ONE IS (the lead's
// order fr7m of Dec 10, 2026, 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing
// test for each fault"). It fills the todo of tests/app/remap-pad-alone.test.ts ("with one of the two devices
// the view bears no tabs, with both the two (l.309): the binder's and the carried files'").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS.
// (1) He has a keyboard and a controller. Remap keys opens on the keyboard's list, and the view bears no tab:
//     no control on the screen leads to the controller's list. He cannot set one button of his controller.
// (2) He has a controller alone (a tablet, a phone). The view bears both tabs; `KEYBOARD` opens a list of keys
//     he has no keyboard for, and that list bears no tab to come back by: he leaves the view to see his
//     buttons again.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.309: "the same view holds a second list for a controller when one
// is attached, under two tabs `KEYBOARD` and `CONTROLLER`"; "with one of the two the view holds that one list
// and no tabs, with both the two tabs".
//
// WHY, by reading (the tree of ec052ce0): the carried file of the keyboard's list names neither tab and the
// files of the controller's lists name both; nothing of what is attached is asked where the view is laid
// (src/ui/binders/remap_keys.ts; src/ui/layouts/remap_keys). The core takes a press on the tab `CONTROLLER`
// where no control of that name is drawn, which no player can give.
// CURED SINCE, for (2) and for the press no player can give (the second head of fault 11): see `OWED` below.
// (1) stands, an expected fail.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase: the road to Remap keys by
// presses on controls that take a press on the screen that stands; what is attached, as the page tells the
// core; the tabs among the controls of the composed screen, and which is drawn open.
// NOT HELD HERE: how a tab is drawn; the list a tab opens, row by row (tests/app/remap-pad-alone.test.ts);
// the controller's shoulders on this view.
//
// No number of the game is typed here, and no name of a control but by the binder's own table.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { CONTROL, DEVICES } from '../../src/ui/binders/remap_keys';
import type { RemapView } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The limit of a test of this file: it reads the carried files of one window's lists. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where a controller can be alone (src/app/core.ts, `padAlone`); the others have their keys. */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const REMAP = 'remap_keys';
/** The Controls group's tab and the row that opens the view (tests/app/remap-key-played.test.ts has the same). */
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const [KEYBOARD, CONTROLLER] = DEVICES;
const TABS: readonly string[] = DEVICES.map((device) => CONTROL.tab[device]);

const view = (core: Core): RemapView => core.view() as RemapView;
/** The tabs of the view that take a press on the screen that stands, in the order drawn. */
const tabsOn = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && TABS.includes(c.id)).map((c) => c.id);
/** The tabs drawn open. */
const openOn = (core: Core): string[] => composed(core).controls.filter((c) => TABS.includes(c.id) && c.picked === true).map((c) => c.id);
/** A press on a control: only on one that takes a press on the screen that stands. */
function tap(core: Core, id: string, at: string): void {
  const on = core.screen();
  expect(composed(core).controls.some((c) => c.id === id && c.enabled), `${at}: ${id} takes a press on ${on.id}/${on.moment}`).toBe(true);
  expect(core.act(id), `${at}: ${id}`).toBe('screen');
}
/** Remap keys opened from the Title with these attached. */
function opened(window: string, attached: { keyboard: boolean; controller: boolean }, at: string): Core {
  const core = makeCore(window);
  core.setAttached(attached);
  tap(core, SETTINGS, at);
  tap(core, CONTROLS, at);
  tap(core, ROW, at);
  expect(core.screen().id, at).toBe(REMAP);
  return core;
}

/**
 * THE EXPECTED FAILS (the screens app builder's word of Dec 10, 2026, 7:56 PM MT: "what only a carried file can
 * cure is NOT yours and not mine: name me the file and the row and mark those cells expected fails with a row of
 * the kept list ... so no unmarked red rides"). `OWED` names each cell that is an expected fail (`it.fails`),
 * with what it is short of; the one place has its row in tests/tools/skips.list.ts. A cell that comes to hold
 * fails to fail: its name then goes out of `OWED`, and with the last of them the place and its row.
 * READ, not run: no carried file of the keyboard's list names a tab (src/ui/layouts/remap_keys: `list`,
 * `capture`, `key_caps`, `swap`, `after_reset`, every family and Text size), and every carried file of the
 * controller's list names both (`controller_caps`, `controller_caps_nintendo`, `controller_caps_playstation`,
 * `capture_pad`).
 * LIFTED (Dec 10, 2026, the second head of fault 11; the screens app builder's yes of 8:13 PM MT): the cells of
 * a controller alone. The view is told what is attached (src/app/core.ts, `handed`; the binder's `viewOf`), the
 * binder takes the tabs' element out where the tabs are not due and its `press` refuses a tab's press there.
 * What stays owed is the cells of a keyboard and a controller: the tabs over the keyboard's list are a form
 * the composing has not laid.
 */
const NO_TABS_FORM = 'the keyboard\'s list has no carried form under the two tabs';
const OWED: Record<string, string> = {
  ...Object.fromEntries(WINDOWS.map((window) => [`${window}, both`, NO_TABS_FORM])),
};
/** A test of a cell: an expected fail where `OWED` names the cell. */
function cell(name: string, title: string, body: () => void): void {
  const owed = OWED[name];
  if (owed === undefined) it(title, body, TEST_MS);
  else it.fails(`EXPECTED FAIL fault 11 (${name}: ${owed}): ${title}`, body, TEST_MS);
}

describe('Remap keys bears its two tabs where a keyboard and a controller are attached, and none where one is (l.309)', () => {
  it('there is a window with touch, where a controller can be alone', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
  }, TEST_MS);

  for (const window of WINDOWS) {
    cell(`${window}, both`, `${window}, a keyboard and a controller: the view opens with both tabs, and each leads to the other's list and back`, () => {
      const at = `${window}, a keyboard and a controller`;
      const core = opened(window, { keyboard: true, controller: true }, at);
      const first = view(core).device;
      expect(tabsOn(core).sort(), `${at}: the tabs on the list of the ${first}`).toEqual([...TABS].sort());
      expect(openOn(core), `${at}: the tab drawn open`).toEqual([CONTROL.tab[first]]);
      for (const device of [first === KEYBOARD ? CONTROLLER : KEYBOARD, first]) {
        tap(core, CONTROL.tab[device], at);
        expect(view(core).device, `${at}: the list after the tab ${CONTROL.tab[device]}`).toBe(device);
        expect(tabsOn(core).sort(), `${at}: the tabs on the list of the ${device}`).toEqual([...TABS].sort());
        expect(openOn(core), `${at}: the tab drawn open on the list of the ${device}`).toEqual([CONTROL.tab[device]]);
      }
    });

    it(`${window}, a keyboard alone: the keyboard's list and no tab`, () => {
      const at = `${window}, a keyboard alone`;
      const core = opened(window, { keyboard: true, controller: false }, at);
      expect(view(core).device, at).toBe(KEYBOARD);
      expect(tabsOn(core), `${at}: the tabs`).toEqual([]);
      // A press no player can give (no tab is drawn) is not taken either: the list stays the keyboard's.
      expect(core.act(CONTROL.tab[CONTROLLER]), `${at}: a press on the tab ${CONTROL.tab[CONTROLLER]}, which is not drawn`).not.toBe('screen');
      expect(view(core).device, `${at}: the list after that press`).toBe(KEYBOARD);
    }, TEST_MS);
  }

  for (const window of TOUCH) {
    cell(`${window}, a controller alone`, `${window}, a controller alone: the controller's list and no tab`, () => {
      const at = `${window}, a controller alone`;
      const core = opened(window, { keyboard: false, controller: true }, at);
      expect(view(core).device, at).toBe(CONTROLLER);
      expect(tabsOn(core), `${at}: the tabs`).toEqual([]);
      expect(openOn(core), `${at}: the tabs drawn open`).toEqual([]);
      // A press no player can give (no tab is drawn) is not taken either: the list stays the controller's.
      expect(core.act(CONTROL.tab[KEYBOARD]), `${at}: a press on the tab ${CONTROL.tab[KEYBOARD]}, which is not drawn`).not.toBe('screen');
      expect(view(core).device, `${at}: the list after that press`).toBe(CONTROLLER);
    });
  }
});
