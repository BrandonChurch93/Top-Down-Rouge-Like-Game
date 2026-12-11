// THE LEGEND OF REMAP KEYS NAMES NO TAB WHERE THE VIEW BEARS NONE (the lead's order fr7m of Dec 10, 2026,
// 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He has a controller alone (a tablet, a phone). Remap keys opens
// on the controller's list and bears no tab, as the plan has it. Under the list the legend still says
// `Previous Tab` beside one shoulder and `Next Tab` beside the other: he presses them and nothing happens,
// for there is no tab to go to.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.309: "with one of the two the view holds that one list and no
// tabs, with both the two tabs".
// A PICK, MARKED: the plan has no line of the legend of a view without tabs. This file reads "no tabs" as no
// word of them either: a legend names what a button does on the screen that stands. UNDO: this file out.
//
// WHY IT FAILED, by reading (the tree of 78fc87fa): the carried files of the controller's list named both tabs
// and, in their legend, the two shoulders with the names of the rows `Previous Tab` and `Next Tab`
// (src/ui/layouts/remap_keys, `controller_caps*`, `capture_pad*`).
// CURED ON MAIN (row O2640, in main 567ee9a4): the binder shows the list of a device alone off a moment the
// composing laid for it, with no tab and no word of one (src/ui/binders/remap_keys.ts, `ALONE`). This line's
// own cure (the binder taking the two pairs out of the legend) went out in the merge of that main, and the
// half of this file that held it on the carried files went with it.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone, and on
// each window with touch with a controller alone: the road to the view by presses on controls that take a
// press; the composed screen; the words of the two rows that turn the tabs, wherever they are drawn; the
// window of the list that holds those rows.
// NOT HELD HERE: a keyboard and a controller together on the composed screen (the tabs are due there, and the
// legend with them: tests/app/remap-tabs-by-attached.test.ts holds the tabs); how the legend looks (no picture
// is compared).
//
// No number of the game is typed here. The two rows are the inputs' own table (src/app/inputs/keyboard.ts,
// `ROW`); what is typed is the head of a row's text key, as the binder's own head says it
// (src/ui/binders/remap_keys.ts: "A row is found by its name's text key (`menu.remap.<action>`)").
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ROW as ROWS_PLAYED } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { DEVICES, slotControl } from '../../src/ui/binders/remap_keys';
import type { Device, RemapView } from '../../src/ui/binders/remap_keys';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The limit of a test of this file: it reads the carried files of one window's list. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where a controller can be alone (src/app/core.ts, `padAlone`). */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const REMAP = 'remap_keys';
/** The Controls group's tab and the row that opens the view (tests/app/remap-key-played.test.ts has the same). */
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const [KEYBOARD, CONTROLLER] = DEVICES;
/** The head of a row's text key (src/ui/binders/remap_keys.ts, its head). */
const ACTION = 'menu.remap.';
/** The two rows that turn the tabs. */
const TURNS: readonly string[] = [ROWS_PLAYED.previousTab, ROWS_PLAYED.nextTab];

/** A press on a control: only on one that takes a press on the screen that stands. */
function tap(core: Core, id: string, at: string): void {
  const on = core.screen();
  expect(composed(core).controls.some((c) => c.id === id && c.enabled), `${at}: ${id} takes a press on ${on.id}/${on.moment}`).toBe(true);
  expect(core.act(id), `${at}: ${id}`).toBe('screen');
}
/** The view opened from the Controls group, with one device attached. */
function opened(window: string, device: Device, at: string): Core {
  const core = makeCore(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  tap(core, SETTINGS, at);
  tap(core, CONTROLS, at);
  tap(core, ROW, at);
  expect(core.screen().id, at).toBe(REMAP);
  expect((core.view() as RemapView).device, `${at}: the list the view opens on`).toBe(device);
  return core;
}

/** The cells: a keyboard alone on every window, a controller alone on every window with touch. */
const CELLS: readonly { window: string; device: Device }[] = [
  ...WINDOWS.map((window) => ({ window, device: KEYBOARD })),
  ...TOUCH.map((window) => ({ window, device: CONTROLLER })),
];

describe('the legend of Remap keys names no tab where the view bears none (l.309)', () => {
  it('there is a window with touch, and the two rows that turn the tabs have their words', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
    for (const action of TURNS) expect(words(`${ACTION}${action}`).trim(), `the words of ${ACTION}${action}`).not.toBe('');
  }, TEST_MS);

  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`${at}: the words of the rows that turn the tabs are drawn in the list alone`, () => {
      const core = opened(window, device, at);
      const now = composed(core);
      // The view bears no tab (tests/app/remap-tabs-by-attached.test.ts holds it; here it is the ground).
      expect(now.controls.filter((c) => c.role === 'tab').map((c) => c.id), `${at}: the tabs of the view`).toEqual([]);
      // The window of the list that holds the rows, by the list the first row's slot names.
      const list = now.controls.find((c) => c.id === slotControl(TURNS[0]!, 0))?.list;
      expect(list, `${at}: the list that holds the row of ${TURNS[0]!}`).toBeDefined();
      const frame = now.scrolls.find((s) => s.name === list)?.rect;
      expect(frame, `${at}: the window of the list ${String(list)}`).toBeDefined();
      for (const action of TURNS) {
        const word = words(`${ACTION}${action}`).toLowerCase();
        const outside = now.items
          .filter((item) => item.kind === 'text' && item.text.toLowerCase() === word)
          .map((item) => item.rect)
          .filter((r) => r.y + r.height <= frame!.y || r.y >= frame!.y + frame!.height || r.x + r.width <= frame!.x || r.x >= frame!.x + frame!.width);
        expect(outside, `${at}: the places where "${word}" is drawn outside the list, on a view with no tab`).toEqual([]);
      }
    }, TEST_MS);
  }
});
