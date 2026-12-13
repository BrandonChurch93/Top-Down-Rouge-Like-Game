// THE CAP OF ESC IN PAUSE'S ROW IS THE FIXED BINDING SHOWN, NOT A SLOT A PLAYER SETS: THE VIEW'S HALF (floor
// reader 7's fault 44 of Dec 11, 2026; the lead's ruling fr7zh of Dec 11, 2026, 8:07 AM MT: "THE RULING IS (c),
// a working pick of mine where the plan is silent: the cap of Esc in the row of Pause is the fixed binding
// shown, not a slot a player sets. Selecting it opens no prompt and no key takes its place, so no row is ever
// given Esc and none is left without a key (l.307 kept whole). It is of one piece with fr7za: Esc is never the
// key of a slot. The second slot of Pause stays a slot like any other ... Owner of (c): the app builder").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. In Remap keys he selects the cap `Esc` of Pause, by a click, a
// touch or Enter. The prompt "Press any key, or Esc to cancel" opens, and the key he presses takes the place
// of Esc in the row. If another row held that key, that row is left with an empty slot (the keys' file's
// working pick until this half stands, src/app/inputs/keyboard.ts `bound`; before it, the row was handed an
// `Esc` that never played it: tests/app/esc-out-of-pause-row.test.ts).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.266 (Pause: "`Esc` or `P`"), l.305 (Pause is a row a player
// sets), l.307 ("Assigning a key already used in the same screen context swaps the two bindings ... rather than
// leaving an action unbound"), l.309 ("Fixed safety bindings: `Esc` always cancels key-capture mode and backs
// out of non-locked modals").
//
// WHAT IS HELD, under Node, on every window, on Remap keys with a keyboard attached:
//   1. THE CONTROL, green before and after: Pause's other slot, selected, opens the prompt, and Esc closes
//      it with nothing set;
//   2. the cap of Esc, selected as a pointer or a finger selects it: no prompt opens, the view stays, and a
//      key pressed after it takes no place in the row;
//   3. the same by the keys: with the focus on that cap (where the focus can stand on it at all), Enter opens
//      no prompt, and a key pressed after it takes no place in the row;
//   4. after 2 and 3 every row holds the keys it held with nothing set.
// NOT HELD HERE: how a fixed cap is told from a slot that can be set (the lead: "belongs to the look pass of
// the screens"); whether the cap stays a thing the focus can stand on; the controller's list, whose `B` is in
// no row (l.309).
// No key of the game is typed: the rows are the keys' file's own names of them. What is typed is the
// keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { ROW, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { slotControl } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files and opens Remap keys once on one window; it rides nothing. */
const PAGES_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const ESCAPE = 'Escape', ENTER = 'Enter', TAB = 'Tab';
const OWN = ownKeys();
/** The slot of Pause that holds Esc with nothing set, and its other slot. */
const ESC_SLOT = OWN[ROW.pause]!.indexOf(codeCap(ESCAPE)!);
const OTHER_SLOT = OWN[ROW.pause]!.findIndex((_, slot) => slot !== ESC_SLOT);
const ESC_CAP = slotControl(ROW.pause, ESC_SLOT);
/** A letter no row holds. */
const FREE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => `Key${letter}`).find((code) => codeCap(code) !== null && !Object.values(OWN).flat().includes(codeCap(code)))!;

/** A page on Remap keys, a keyboard attached, nothing set. */
function remap(window: string): Core {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, window).toBe(REMAP);
  return core;
}
/** A fresh press of a key as the page takes it on this view: the prompt's where a slot listens, a page's else. */
function press(core: Core, focus: Focus, code: string): void {
  const controls = composed(core).controls;
  focus.on(core.screen(), controls);
  const intent = keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings());
  if (intent !== null) takeIntent(core, focus, controls, intent);
}
/** The keys every row holds now: what the app holds of them, the rows' own where it holds none. */
const keysNow = (core: Core): unknown => core.bindings().keyboard ?? OWN;
/** The cap is a thing to select: a control of the view that is not switched off. */
const selectable = (core: Core, id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);

describe('the cap of Esc in Pause\'s row is the fixed binding shown, not a slot a player sets', () => {
  it('the row is found: Pause holds Esc in one slot and has another, and a letter is free', () => {
    expect(ESC_SLOT, 'the slot of Pause that holds Esc').toBeGreaterThanOrEqual([].length);
    expect(OTHER_SLOT, 'the other slot of Pause').toBeGreaterThanOrEqual([].length);
    expect(FREE, 'a letter no row holds').toBeDefined();
  });

  for (const window of WINDOWS) {
    it(`${window}: THE CONTROL: Pause's other slot, selected, opens the prompt, and Esc closes it with nothing set`, { timeout: PAGES_MS }, () => {
      const core = remap(window);
      expect(core.act(slotControl(ROW.pause, OTHER_SLOT)), `${window}: Pause's other slot`).toBe('screen');
      expect(listens(core), `${window}: the prompt is up`).toBe(true);
      press(core, new Focus(), ESCAPE);
      expect(listens(core), `${window}: the prompt after Esc`).toBe(false);
      expect(core.screen().id, `${window}: the view stays`).toBe(REMAP);
      expect(keysNow(core), `${window}: the keys of the rows`).toEqual(OWN);
    });

    it(`${window}: the cap of Esc, selected by a pointer or a finger, opens no prompt, and a key pressed after it takes no place in the row`, { timeout: PAGES_MS }, () => {
      const core = remap(window);
      if (selectable(core, ESC_CAP)) core.act(ESC_CAP);
      expect(listens(core), `${window}: a prompt is up after the cap of Esc was selected`).toBe(false);
      expect(core.screen().id, `${window}: the view stays`).toBe(REMAP);
      press(core, new Focus(), FREE);
      expect(keysNow(core), `${window}: the keys of the rows after ${codeCap(FREE)} was pressed`).toEqual(OWN);
      expect(core.screen().id, `${window}: the view stays`).toBe(REMAP);
    });

    it(`${window}: the cap of Esc under the focus: Enter opens no prompt, and a key pressed after it takes no place in the row`, { timeout: PAGES_MS }, () => {
      const core = remap(window);
      const focus = new Focus();
      // Tab by Tab through the view, once round at most: the focus stands on the cap, or the cap is no stop of it.
      const stops = composed(core).controls.length;
      let on = focus.on(core.screen(), composed(core).controls);
      for (let i = [].length; i < stops && on !== ESC_CAP; i++) { press(core, focus, TAB); on = focus.on(core.screen(), composed(core).controls); }
      if (on === ESC_CAP) press(core, focus, ENTER);
      expect(listens(core), `${window}: a prompt is up after Enter on the cap of Esc`).toBe(false);
      expect(core.screen().id, `${window}: the view stays`).toBe(REMAP);
      press(core, focus, FREE);
      expect(keysNow(core), `${window}: the keys of the rows after ${codeCap(FREE)} was pressed`).toEqual(OWN);
      expect(core.screen().id, `${window}: the view stays`).toBe(REMAP);
    });
  }
});
