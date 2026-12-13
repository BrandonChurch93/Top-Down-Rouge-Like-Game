// A SLIDER IN FOCUS KEEPS LEFT AND RIGHT FOR ITSELF BEFORE THE TWO ROWS OF TABS, ON THE SETTINGS
// (the lead's ruling fr7zk of Dec 11, 2026, 9:12 AM MT, on floor reader 7's question fr7zi (ii): "RULED (B),
// ground game-plan/GAME-PLAN-settings.md l.297 (Left and Right adjust sliders in single-press steps): a
// slider in focus keeps Left and Right for itself before the two rows of tabs, on Settings alone; a failing
// test first; the half in the Focus is the app builders, by his yes"). The slider case of fault 43, the
// keeper's row O3135.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He sets the Right arrow on the second key of Next tab (or the
// Left arrow on Previous tab's, or both). He opens the Settings: the focus stands on a slider (Master
// volume). The Right arrow no longer raises it: the Settings go to the next group instead. The Left arrow
// no longer lowers it: on the first group it does nothing at all. The plan gives a slider no other key
// (l.297: "`Left`/`Right` adjust sliders in single-press steps"; Enter and Space toggle, Tab moves the
// focus), so a slider cannot be moved that way by any key, while the rows' own keys (`Q`, `E`) still switch
// the group.
//
// WHY, by reading. By the one rule of fault 43 (fr7zf) a key that a row holds plays that row where the row is
// read, and the Settings read the two rows of tabs (l.297, "`Q`/`E` switch category"). The keys' file says
// the row's intent MARKED with what the arrow did before (`moves`, with `across`); the taker
// (src/app/inputs/intents.ts `takeIntent`) switches the group and does not ask what holds the focus. THE
// TAKER IS THE APP BUILDER'S; the keys' half is whole (the mark is on the intent).
//
// WHAT IS HELD, under Node, on every window:
//   1. THE CONTROL, green before and after: with the two arrows set, the rows' own keys do on a slider in
//      focus what they do with nothing set, and one of them switches the group (the ruling is for Left and
//      Right alone; the groups do not go round, so on the first of them Previous tab has nowhere to go);
//   2. with the Right arrow on Next tab, with the Left arrow on Previous tab, and with both: on a slider in
//      focus, Left, Left again and Right do what they do with nothing set, the group, the focus and the value
//      read after each;
//   3. A GUARD, green before and after: with both set and the focus on a control that is no slider, the
//      Right arrow goes to another group (the rule of fault 43 stands where no slider holds the focus).
// NOT HELD HERE: the screens other than the Settings ("on Settings alone"); the controller (its shoulders
// are no arrows); a built page.
// No number of the game is typed: the slider is the first range of the plan's table of settings that a group
// shows, its value is read off the view, the rows are the keys' file's own names of them and the slot is the
// row's first empty one. What is typed is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { ROW, capCode, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { slotControl } from '../../src/ui/binders/remap_keys';
import { settingControl } from '../../src/ui/binders/settings';
import { settingRows } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files and opens a few pages of the Settings on one window; it rides nothing. */
const PAGES_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const TAB_ROLE = 'tab';
const TAB = 'Tab';
const LEFT = 'ArrowLeft';
const RIGHT = 'ArrowRight';
const LISTEN: KeyGround = 'listen';
const OWN = ownKeys();
/** The first empty slot of a row: where a player adds a second key and keeps the row's own. */
const spare = (action: string): number => OWN[action]!.findIndex((cap) => cap === null);
/** The own key of a row, by the keyboard's name of it. */
const ownCode = (action: string): string => capCode(OWN[action]!.find((cap) => cap !== null)!)!;
interface Set { action: string; code: string }
const NEXT: Set = { action: ROW.nextTab, code: RIGHT };
const PREVIOUS: Set = { action: ROW.previousTab, code: LEFT };
/** The sets of the ruling: the one arrow, the other, and both. */
const SETS: { name: string; set: Set[] }[] = [
  { name: `${RIGHT} on Next tab`, set: [NEXT] },
  { name: `${LEFT} on Previous tab`, set: [PREVIOUS] },
  { name: 'both arrows on the two rows of tabs', set: [PREVIOUS, NEXT] },
];
/** The sliders of the Settings: the ranges of the plan's table. */
const SLIDERS = settingRows().filter((row) => row.kind === 'range');
const SLIDER_CONTROLS = SLIDERS.map((row) => settingControl(row.setting));

interface Page { core: Core; slider: string; on(): string | null; group(): string; press(code: string): string }
/** A page on the Settings, the focus on the first slider a group shows, with these keys set on the first empty slot of their rows. */
function sliderPage(window: string, set: readonly Set[]): Page {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  const settings = core.screen().id;
  const tabs = [...new Set(composed(core).controls.filter((c) => c.role === TAB_ROLE && c.enabled).map((c) => c.id))];
  expect(tabs.length, `${window}: the Settings show their groups`).toBeGreaterThan([].length);
  if (set.length > [].length) {
    const opener = tabs.find((tab) => { core.act(tab); return composed(core).controls.some((c) => c.id === REMAP_ROW && c.enabled); });
    expect(opener, `${window}: a group shows the row REMAP KEYS`).toBeDefined();
    expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
    for (const { action, code } of set) {
      expect(core.act(slotControl(action, spare(action))), `${window}: the empty slot of ${action}`).toBe('screen');
      expect(listens(core), `${window}: the prompt is up`).toBe(true);
      takeIntent(core, new Focus(), composed(core).controls, keyIntent(code, LISTEN)!);
      expect(listens(core), `${window}: the prompt after ${code}`).toBe(false);
      expect(core.bindings().keyboard?.[action]?.[spare(action)], `${window}: ${action} holds ${code}`).toBe(codeCap(code));
    }
    expect(core.act(BACK), `${window}: Back out of Remap keys`).toBe('screen');
    expect(core.screen().id, `${window}: the Settings again`).toBe(settings);
  }
  const shown = (): string | undefined => SLIDERS.map((row) => row.setting).find((setting) => composed(core).controls.some((c) => c.id === settingControl(setting) && c.enabled));
  tabs.find((tab) => { core.act(tab); return shown() !== undefined; });
  const slider = shown()!;
  expect(slider, `${window}: a group shows a slider`).toBeDefined();
  const focus = new Focus();
  const on = (): string | null => focus.on(core.screen(), composed(core).controls);
  const group = (): string => `${core.screen().id}${core.screen().moment === undefined ? '' : `/${core.screen().moment}`}`;
  const value = (): unknown => (core.view() as { values: Record<string, unknown> }).values[slider];
  /** A fresh press of a key as the page takes it off a ride (src/app/game.ts `ground`): what was taken, and the group, the focus and the slider after it. */
  const press = (code: string): string => {
    const controls = composed(core).controls;
    focus.on(core.screen(), controls);
    const intent = keyIntent(code, listens(core) ? LISTEN : 'page', false, core.bindings());
    const taken = intent === null ? 'none' : takeIntent(core, focus, controls, intent);
    return `${code}: ${taken}, then ${group()}, the focus ${on()}, the slider ${String(value())}`;
  };
  // The focus comes to the slider by Tab, which no row holds: as many presses as the page has controls, and no more.
  for (const _ of composed(core).controls) if (on() !== settingControl(slider)) press(TAB);
  expect(on(), `${window}: the focus on the slider`).toBe(settingControl(slider));
  return { core, slider, on, group, press };
}
/** The three presses: down, down again, and up. */
const PRESSES = [LEFT, LEFT, RIGHT] as const;

describe('a slider in focus keeps Left and Right for itself before the two rows of tabs, on the Settings (the lead\'s fr7zk (B); GAME-PLAN-settings.md l.297; O3135)', () => {
  it('the rows are there: a slider, and an empty slot and an own key on each of the two rows of tabs', { timeout: PAGES_MS }, () => {
    expect(SLIDERS.length).toBeGreaterThan([].length);
    for (const { action } of [PREVIOUS, NEXT]) {
      expect(spare(action), `${action}: an empty slot`).toBeGreaterThanOrEqual([].length);
      expect(keyIntent(ownCode(action), 'page'), `${action}: its own key`).not.toBeNull();
    }
  });

  for (const window of WINDOWS) {
    it(`${window}: with both arrows set, the rows' own keys do on a slider in focus what they do with nothing set, and one of them switches the group (the control)`, { timeout: PAGES_MS }, () => {
      const switched: string[] = [];
      for (const { action } of [NEXT, PREVIOUS]) {
        const plain = sliderPage(window, []);
        const page = sliderPage(window, [PREVIOUS, NEXT]);
        const before = page.group();
        expect(page.press(ownCode(action)), `${window}: the own key of ${action}`).toBe(plain.press(ownCode(action)));
        if (page.group() !== before) switched.push(action);
      }
      // The Settings' groups do not go round: on the first group Previous tab has nowhere to go.
      expect(switched.length, `${window}: a row whose own key switched the group`).toBeGreaterThan([].length);
    });

    for (const { name, set } of SETS) {
      it(`${window}: with ${name}, Left, Left again and Right on a slider in focus move it as with nothing set`, { timeout: PAGES_MS }, () => {
        const plain = sliderPage(window, []);
        const control = PRESSES.map((code) => plain.press(code));
        const page = sliderPage(window, set);
        expect(PRESSES.map((code) => page.press(code)), `${window}: ${name}`).toEqual(control);
      });
    }

    it(`${window}: with both arrows set and the focus on a control that is no slider, the Right arrow goes to another group (a guard)`, { timeout: PAGES_MS }, () => {
      const page = sliderPage(window, [PREVIOUS, NEXT]);
      for (const _ of composed(page.core).controls) if (SLIDER_CONTROLS.includes(page.on() ?? '')) page.press(TAB);
      expect(page.on(), `${window}: a control in focus`).not.toBeNull();
      expect(SLIDER_CONTROLS, `${window}: the focus is on no slider`).not.toContain(page.on());
      const before = page.group();
      page.press(RIGHT);
      expect(page.group(), `${window}: the group after ${RIGHT}`).not.toBe(before);
    });
  }
});
