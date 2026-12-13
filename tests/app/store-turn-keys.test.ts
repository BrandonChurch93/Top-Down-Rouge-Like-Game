// THE KEYS AND THE CONTROLLER'S TRIGGERS TURN THE FIGURE ON THE STORE'S PLINTH, IN EVERY WINDOW AT EVERY TEXT SIZE
// (the lead's order of Dec 10, 2026, 8:47 AM MT, on the keeper's row O2603: "one test that the keys still turn the
// Store there; if none holds it, write it (failing first if it fails)". THERE is the Store on the sideways phone at
// the largest Text size, whose composed legend names no turn and carries no LT and RT caps: not owed, by his ruling
// of the same mail on LR506 (1); what is owed is that the keys turn the figure all the same).
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.264 and l.265, the default map ("Turn plinth left / Page up | `[` |
// `LT`", "Turn plinth right / Page down | `]` | `RT`"), and l.295, the row "Store, Outfitter, Loadout, Stable | Turn
// the plinth": "`[` and `]` (or `J` and `L`) step 45 deg left/right", "`LT` and `RT` step 45 deg left/right
// (single-press digital alternative, XAG 107)".
//
// WHAT IS HELD, on the Store reached by its own road from the Title, on every tab whose thing stands on the
// plinth (the Store's own `previewPlaces`; on the weapons' tab the medallion stands, no arrow is composed and a
// turn takes no press: src/ui/binders/store.ts, `press`), in every window of config/showcase.json at every Text
// size of the plan, the row's own place among them by its name:
//   1. THE BED: the two arrows are controls of the page there and a press on each turns the figure one step, so
//      a red of clause 2 or 3 is the keys' own and not the Store's;
//   2. a fresh press of each of the plan's four keys, read by the keyboard's own reader (keyIntent) and taken as
//      the page takes it (takeIntent), turns the figure one step of the data: `[` and J as a press on the left
//      arrow turns it, `]` and L as a press on the right one;
//   3. a fresh press of the controller's left trigger and of its right one, read by the controller's own reader
//      (PadReader) and taken as the page takes it, turns it the same.
// The step and the way a turn is counted are asked of src/ui/binders/g2/turn.ts (`turned`), which reads the step
// by its name in the data: no number of the game is typed here. The hold (90 deg/s), the drag and the right stick
// of l.295 are not held here.
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { TURN, turnOf, turned } from '../../src/ui/binders/g2/turn';
import { EARNED } from '../../src/ui/binders/main_menu';
import { previewPlaces, tabControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The time limit of each test here, in the machine's milliseconds: each reads the carried files of the Store from the disk (the lead's rule: at least 60,000 for a test that reads a carried file). No number of the game. */
const READS_FILES_MS = 60_000;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SIZES = textScales().map((scale) => pctOf(scale));
/** The row's own place: the family of the sideways phone, at the largest Text size. */
const ROW_FAMILY = 'sideways_phone';
const ROW_SIZE = Math.max(...SIZES);
/** The road to the Store from the Title of a returning profile (tests/app/reveal-flag.test.ts walks the same). */
const ROAD = ['menu.title.main_menu', 'menu.main.store'];
const STORE = 'store';
/** The tabs whose thing stands on the plinth, by the Store's own reading. */
const PLINTH_TABS = previewPlaces().filter((place) => place.where === 'plinth').map((place) => place.tab);
/** The keys of the plan's row, by the names the browser gives them (KeyboardEvent.code), each with the arrow it stands for. */
const KEYS: readonly (readonly [string, string, string])[] = [
  ['BracketLeft', '[', TURN.left], ['BracketRight', ']', TURN.right], ['KeyJ', 'J', TURN.left], ['KeyL', 'L', TURN.right],
];
/** The two triggers by their places in the standard mapping (W3C Gamepad, "Standard Gamepad": buttons 6 and 7), each with the arrow it stands for: names of buttons, not numbers of the game. */
const TRIGGERS: readonly (readonly [number, string, string])[] = [[6, 'LT', TURN.left], [7, 'RT', TURN.right]];

/** A controller with these buttons down and its sticks at rest. */
const pad = (down: readonly number[] = []): PadLike => {
  const most = Math.max(...TRIGGERS.map(([at]) => at));
  return { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: most + 1 }, (_, at) => ({ pressed: down.includes(at) })) };
};

/** A page on the Store, in a window at a Text size, with gold and Main's earned doors (the Store stands on Main for it); on a tab of the plinth where one is named. */
function onStore(window: string, pct: number, attached: { keyboard?: boolean; controller?: boolean }, tab?: string): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), gold: Number.MAX_SAFE_INTEGER, doors: [...EARNED] });
  core.setTextSize(pct);
  core.setAttached(attached);
  core.openScreen('title', 'returning_main');
  for (const id of ROAD) expect(core.act(id), `${window} at ${pct}: the press on ${id}`).toBe('screen');
  expect(core.screen().id, `${window} at ${pct}: the screen`).toBe(STORE);
  expect(core.store.textSizePct(), `${window}: the Text size`).toBe(pct);
  if (tab !== undefined) {
    expect(core.act(tabControl(tab)), `${window} at ${pct}: the press on the tab ${tab}`).toBe('screen');
    expect((core.view() as StoreView).tab, `${window} at ${pct}: the tab open`).toBe(tab);
  }
  return core;
}
const turnNow = (core: Core): number => turnOf(core.view() as StoreView);

describe('the keys and the controller\'s triggers turn the figure on the Store\'s plinth (GAME-PLAN-settings.md l.264, l.265, l.295; the row O2603)', () => {
  it('the places held: every window at every Text size, the sideways phone at the largest among them', { timeout: READS_FILES_MS }, () => {
    expect(WINDOWS.length).toBeGreaterThan(0);
    expect(SIZES.length).toBeGreaterThan(1);
    expect(PLINTH_TABS.length).toBeGreaterThan(0);
    const families = WINDOWS.map((window) => onStore(window, ROW_SIZE, {}).layout().family);
    expect(families).toContain(ROW_FAMILY);
  });

  for (const window of WINDOWS) for (const pct of SIZES) {
    it(`${window} at Text ${pct}, the bed: on every tab of the plinth the two arrows are controls and a press on each turns the figure one step`, { timeout: READS_FILES_MS }, () => {
      for (const attached of [{ keyboard: true }, { controller: true }]) for (const tab of PLINTH_TABS) {
        const core = onStore(window, pct, attached, tab);
        const at = `${core.layout().family} at Text ${pct}, ${JSON.stringify(attached)}, the tab ${tab}`;
        for (const arrow of [TURN.left, TURN.right]) {
          expect(composed(core).controls.some((control) => control.id === arrow && control.enabled), `${at}: the arrow ${arrow} is a live control`).toBe(true);
          const before = turnNow(core);
          expect(core.act(arrow), `${at}: the press on ${arrow}`).toBe('screen');
          expect(turnNow(core), `${at}: the turn after ${arrow}`).toBe(turned(before, arrow));
          expect(turnNow(core), `${at}: ${arrow} moved the figure`).not.toBe(before);
        }
      }
    });

    it(`${window} at Text ${pct}: a fresh press of [ or J turns the figure one step left, of ] or L one step right`, { timeout: READS_FILES_MS }, () => {
      const faults: string[] = [];
      let family = '';
      for (const tab of PLINTH_TABS) {
        const core = onStore(window, pct, { keyboard: true }, tab);
        const focus = new Focus();
        family = core.layout().family;
        for (const [code, key, arrow] of KEYS) {
          const before = turnNow(core);
          const intent = keyIntent(code, 'page');
          if (intent === null) { faults.push(`${tab}: ${key} (${code}) is no intent of the keys on a page`); continue; }
          takeIntent(core, focus, composed(core).controls, intent);
          expect(core.screen().id, `${tab}, ${key}: the screen after it`).toBe(STORE);
          if (turnNow(core) !== turned(before, arrow)) faults.push(`${tab}: ${key} (${code}) left the figure at ${turnNow(core)} from ${before}, the arrow ${arrow} turns it to ${String(turned(before, arrow))}`);
        }
      }
      expect(faults, `${family} at Text ${pct}: the keys that do not turn the figure`).toEqual([]);
    });

    it(`${window} at Text ${pct}: a fresh press of LT turns the figure one step left, of RT one step right`, { timeout: READS_FILES_MS }, () => {
      const faults: string[] = [];
      let family = '';
      for (const tab of PLINTH_TABS) {
        const core = onStore(window, pct, { controller: true }, tab);
        const focus = new Focus();
        const reader = new PadReader();
        family = core.layout().family;
        for (const [at, name, arrow] of TRIGGERS) {
          const before = turnNow(core);
          // At rest first: a button is an intent on its fresh press only. Off the ride, and on no screen of the shoulders' tabs, as the page reads it on the Store.
          reader.read(pad(), false, false);
          const intents = reader.read(pad([at]), false, false).intents;
          if (intents.length === 0) { faults.push(`${tab}: ${name} is no intent of the controller off the ride`); continue; }
          for (const intent of intents) takeIntent(core, focus, composed(core).controls, intent);
          expect(core.screen().id, `${tab}, ${name}: the screen after it`).toBe(STORE);
          if (turnNow(core) !== turned(before, arrow)) faults.push(`${tab}: ${name} left the figure at ${turnNow(core)} from ${before}, the arrow ${arrow} turns it to ${String(turned(before, arrow))}`);
        }
      }
      expect(faults, `${family} at Text ${pct}: the triggers that do not turn the figure`).toEqual([]);
    });
  }
});
