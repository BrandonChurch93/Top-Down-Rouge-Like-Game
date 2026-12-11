// AN ARROW ON A ROW THE SETTINGS DO NOT READ STILL MOVES THE SLIDER IN FOCUS: THE TAKER'S HALF, ON A SLIDER
// (floor reader 7's fault 43 of Dec 11, 2026, the keeper's row O3135; the lead's ruling fr7zf of Dec 11, 2026,
// 7:33 AM MT: "ONE RULE FOR EVERY KEY A SLOT MAY TAKE: a key that a row holds plays that row on the screens
// where that row is read, before the screens own use of that key ... Elsewhere the key does what it did").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He sets the Right arrow on the second key of Pause, on a turn of
// the plinth, on Open Settings or on a Move row of another way. He opens the Settings and brings the focus to
// a slider (Master volume). The Right arrow no longer raises it: nothing moves. The Left arrow still lowers
// it, so a slider once lowered cannot be raised again by a key. The plan gives a slider no other key
// (game-plan/GAME-PLAN-settings.md l.297: "`Left`/`Right` adjust sliders in single-press steps"; Enter and
// Space toggle, Tab moves the focus).
//
// WHY, by reading. The same as tests/app/arrow-row-or-focus.test.ts: the keys' file says the row's intent on
// every screen of the ground, marked with what the arrow did before (`moves`, here with `across`); the taker
// (src/app/inputs/intents.ts `takeIntent`) answers nothing for a row the screen does not read and does not
// yet fall back on the mark. That file holds the Title, Main, the hand and the panel; none of them shows a
// slider, where the mark is more than a move of the focus. THE TAKER IS THE APP BUILDER'S.
//
// WHAT IS HELD, under Node, on every window, by two pages alike but for the key set:
//   1. THE CONTROL, green before and after: with nothing set, on a slider in focus, Left lowers it a step,
//      Left again lowers it again, Right raises it;
//   2. with an arrow on a row the Settings do not read: the same three presses do what they do with nothing
//      set, the value read after each.
// NOT HELD HERE: an arrow on Previous tab or Next tab, the rows the Settings DO read (l.297 "`Q`/`E` switch
// category"): by the rule the arrow then switches the group and the slider is not moved by it; whether a
// slider in focus keeps Left and Right before those two rows is asked of the lead (fr7zi) and is not ruled.
// No number of the game is typed: the slider is the first range of the plan's table of settings that a group
// shows, its value is read off the view, and the rows are the keys' file's own names of them. What is typed
// is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { KeySteer, ROW, TURN_WAYS, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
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
/** The cap of Esc: the fixed binding of Pause's row, which is no slot a player sets (the lead's fr7zh (c)). */
const FIXED = codeCap('Escape');
/** The first slot of a row that a player sets. */
const slotOf = (action: string): number => OWN[action]!.findIndex((cap) => cap !== FIXED);
/** A letter no row holds: set on a row it tells a row whose key steers. */
const FREE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => `Key${letter}`).find((code) => codeCap(code) !== null && !Object.values(OWN).flat().includes(codeCap(code)))!;
/** The Move rows, by the keys' file's own steering: the rows whose key steers on a ride. */
const MOVES = Object.keys(OWN).filter((action) => new KeySteer().press(FREE, { keyboard: { ...OWN, [action]: [codeCap(FREE)] } }));
/** A Move row of another way than an arrow's: the first that does not hold that arrow of its own. */
const otherMove = (arrow: string): string => MOVES.find((action) => !OWN[action]!.includes(codeCap(arrow)))!;
/** The rows the Settings do not read, for an arrow: Pause's (Back there is Esc), a turn's (no plinth), Open Settings (no gear) and a Move row of another way (no stop). */
const notReadThere = (arrow: string): string[] => [ROW.pause, TURN_WAYS[[].length]!.action, ROW.openSettings, otherMove(arrow)];
/** The sliders of the Settings: the ranges of the plan's table. */
const SLIDERS = settingRows().filter((row) => row.kind === 'range');

interface Page { core: Core; slider: string; value(): unknown; press(code: string): string }
/** A page on the Settings, the focus on the first slider a group shows, with a key set on a row or with nothing set. */
function sliderPage(window: string, set: { action: string; code: string } | null): Page {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  const settings = core.screen().id;
  const tabs = [...new Set(composed(core).controls.filter((c) => c.role === TAB_ROLE && c.enabled).map((c) => c.id))];
  expect(tabs.length, `${window}: the Settings show their groups`).toBeGreaterThan([].length);
  if (set !== null) {
    const opener = tabs.find((tab) => { core.act(tab); return composed(core).controls.some((c) => c.id === REMAP_ROW && c.enabled); });
    expect(opener, `${window}: a group shows the row REMAP KEYS`).toBeDefined();
    expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
    expect(core.act(slotControl(set.action, slotOf(set.action))), `${window}: the slot of ${set.action}`).toBe('screen');
    expect(listens(core), `${window}: the prompt is up`).toBe(true);
    takeIntent(core, new Focus(), composed(core).controls, keyIntent(set.code, LISTEN)!);
    expect(listens(core), `${window}: the prompt after ${set.code}`).toBe(false);
    expect(core.bindings().keyboard?.[set.action]?.[slotOf(set.action)], `${window}: ${set.action} holds ${set.code}`).toBe(codeCap(set.code));
    expect(core.act(BACK), `${window}: Back out of Remap keys`).toBe('screen');
    expect(core.screen().id, `${window}: the Settings again`).toBe(settings);
  }
  const shown = (): string | undefined => SLIDERS.map((row) => row.setting).find((setting) => composed(core).controls.some((c) => c.id === settingControl(setting) && c.enabled));
  tabs.find((tab) => { core.act(tab); return shown() !== undefined; });
  const slider = shown()!;
  expect(slider, `${window}: a group shows a slider`).toBeDefined();
  const focus = new Focus();
  const on = (): string | null => focus.on(core.screen(), composed(core).controls);
  const value = (): unknown => (core.view() as { values: Record<string, unknown> }).values[slider];
  /** A fresh press of a key as the page takes it off a ride (src/app/game.ts `ground`): what was taken, and the screen, the focus and the slider after it. */
  const press = (code: string): string => {
    const controls = composed(core).controls;
    focus.on(core.screen(), controls);
    const intent = keyIntent(code, listens(core) ? LISTEN : 'page', false, core.bindings());
    const taken = intent === null ? 'none' : takeIntent(core, focus, controls, intent);
    return `${code}: ${taken}, then ${core.screen().id}${core.screen().moment === undefined ? '' : `/${core.screen().moment}`}, the focus ${on()}, the slider ${String(value())}`;
  };
  // The focus comes to the slider by Tab, which no row holds: as many presses as the page has controls, and no more.
  for (const _ of composed(core).controls) if (on() !== settingControl(slider)) press(TAB);
  expect(on(), `${window}: the focus on the slider`).toBe(settingControl(slider));
  return { core, slider, value, press };
}
/** The three presses: down, down again, and up. */
const PRESSES = [LEFT, LEFT, RIGHT] as const;

describe('an arrow on a row the Settings do not read still moves the slider in focus: the taker\'s half, on a slider (fault 43, O3135; the lead\'s fr7zf)', () => {
  it('the rows are there: a slider, and for each arrow four rows the Settings do not read', { timeout: PAGES_MS }, () => {
    expect(SLIDERS.length).toBeGreaterThan([].length);
    for (const arrow of [LEFT, RIGHT]) for (const action of notReadThere(arrow)) {
      expect(OWN[action], `${arrow}: ${action}`).toBeDefined();
      expect(slotOf(action), `${arrow}: ${action} has a slot a player sets`).toBeGreaterThanOrEqual([].length);
    }
  });

  for (const window of WINDOWS) {
    it(`${window}: with nothing set, Left lowers the slider in focus, Left again lowers it again, and Right raises it (the control)`, { timeout: PAGES_MS }, () => {
      const page = sliderPage(window, null);
      const read: number[] = [Number(page.value())];
      for (const code of PRESSES) { page.press(code); read.push(Number(page.value())); }
      const [first, second, third, fourth] = read as [number, number, number, number];
      expect(second, `${window}: ${page.slider} after Left`).toBeLessThan(first);
      expect(third, `${window}: ${page.slider} after Left again`).toBeLessThan(second);
      expect(fourth, `${window}: ${page.slider} after Right`).toBeGreaterThan(third);
    });

    for (const arrow of [RIGHT, LEFT]) {
      it(`${window}: with ${arrow} on a row the Settings do not read, the three presses move the slider as with nothing set`, { timeout: PAGES_MS }, () => {
        const plain = sliderPage(window, null);
        const control = PRESSES.map((code) => plain.press(code));
        // Every row is read before the one answer, so that a row which fails does not hide the next.
        const met = notReadThere(arrow).map((action) => { const page = sliderPage(window, { action, code: arrow }); return [action, PRESSES.map((code) => page.press(code))]; });
        expect(Object.fromEntries(met), `${window}: ${arrow} on each row`).toEqual(Object.fromEntries(notReadThere(arrow).map((action) => [action, control])));
      });
    }
  }
});
