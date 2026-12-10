// THE KEYS AND THE CONTROLLER'S TRIGGERS TURN THE FIGURE ON THE PLINTH OF THE STABLE, THE LOADOUT AND THE
// OUTFITTER, IN EVERY WINDOW AT EVERY TEXT SIZE: the kin of tests/app/store-turn-keys.test.ts (the lead's order
// of Dec 10, 2026, 8:47 AM MT, on the keeper's row O2603, asked the Store's; these three screens are of the
// same row of the plan and of the same lack, so that a cure laid for the Store alone leaves them red).
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.264 and l.265, the default map ("Turn plinth left / Page up | `[` |
// `LT`", "Turn plinth right / Page down | `]` | `RT`"), and l.295, the row "Store, Outfitter, Loadout, Stable | Turn
// the plinth": "`[` and `]` (or `J` and `L`) step 45 deg left/right", "`LT` and `RT` step 45 deg left/right
// (single-press digital alternative, XAG 107)".
//
// WHAT IS HELD, on each of the three screens reached by its own road from the Title, in every window of
// config/showcase.json at every Text size of the plan:
//   1. THE BED: the two arrows are live controls of the page there and a press on each turns the figure one
//      step, so a red of clause 2 or 3 is the keys' own and not the screen's;
//   2. a fresh press of each of the plan's four keys, read by the keyboard's own reader (keyIntent) and taken as
//      the page takes it (takeIntent), leaves the figure where a press on the arrow of its side leaves it;
//   3. a fresh press of the controller's left trigger and of its right one, read by the controller's own reader
//      (PadReader) and taken as the page takes it, does the same.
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
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER } from '../../src/ui/binders/loadout';
import { EARNED, LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { ENTER } from '../../src/ui/binders/world_map';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The time limit of each test here, in the machine's milliseconds: each reads the carried files of its screens from the disk (the lead's rule: at least 60,000 for a test that reads a carried file). No number of the game. */
const READS_FILES_MS = 60_000;
/** The judged windows: the names of config/showcase.json that give a window (its `note` gives a sentence). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SIZES = textScales().map((scale) => pctOf(scale));
/** Main's door to the Stable, by the id its words give it (src/ui/binders/main_menu.ts names it by no constant). */
const STABLE_DOOR = 'menu.main.stable';
/** The three screens, each with its road from the Title of a returning profile. */
const SCREENS: readonly { id: string; road: readonly string[] }[] = [
  { id: 'stable', road: [MAIN_MENU, STABLE_DOOR] },
  { id: 'loadout', road: [MAIN_MENU, LEVEL_SELECT, ENTER, START] },
  { id: 'outfitter', road: [MAIN_MENU, LEVEL_SELECT, ENTER, START, OUTFITTER] },
];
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

/** A page on one of the screens, in a window at a Text size, with gold and Main's earned doors (the Stable stands on Main for them). */
function onScreen(screen: (typeof SCREENS)[number], window: string, pct: number, attached: { keyboard?: boolean; controller?: boolean }): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), gold: Number.MAX_SAFE_INTEGER, doors: [...EARNED] });
  core.setTextSize(pct);
  core.setAttached(attached);
  core.openScreen('title', 'returning_main');
  for (const id of screen.road) expect(core.act(id), `${window} at ${pct}: the press on ${id}`).toBe('screen');
  expect(core.screen().id, `${window} at ${pct}: the screen`).toBe(screen.id);
  expect(core.store.textSizePct(), `${window}: the Text size`).toBe(pct);
  return core;
}
const turnNow = (core: Core): number => turnOf(core.view() as { turn?: number });

describe('the keys and the controller\'s triggers turn the figure on the plinth of the Stable, the Loadout and the Outfitter (GAME-PLAN-settings.md l.264, l.265, l.295)', () => {
  it('the places held: three screens, every window, more than one Text size', { timeout: READS_FILES_MS }, () => {
    expect(SCREENS.length).toBeGreaterThan(0);
    expect(WINDOWS.length).toBeGreaterThan(0);
    expect(SIZES.length).toBeGreaterThan(1);
  });

  for (const screen of SCREENS) for (const window of WINDOWS) {
    it(`${screen.id}, ${window}, the bed: at every Text size the two arrows are live controls and a press on each turns the figure one step`, { timeout: READS_FILES_MS }, () => {
      for (const pct of SIZES) for (const attached of [{ keyboard: true }, { controller: true }]) {
        const core = onScreen(screen, window, pct, attached);
        const at = `${core.layout().family} at Text ${pct}, ${JSON.stringify(attached)}`;
        for (const arrow of [TURN.left, TURN.right]) {
          expect(composed(core).controls.some((control) => control.id === arrow && control.enabled), `${at}: the arrow ${arrow} is a live control`).toBe(true);
          const before = turnNow(core);
          expect(core.act(arrow), `${at}: the press on ${arrow}`).toBe('screen');
          expect(core.screen().id, `${at}: the screen after ${arrow}`).toBe(screen.id);
          expect(turnNow(core), `${at}: the turn after ${arrow}`).toBe(turned(before, arrow));
          expect(turnNow(core), `${at}: ${arrow} moved the figure`).not.toBe(before);
        }
      }
    });

    it(`${screen.id}, ${window}: at every Text size a fresh press of [ or J turns the figure one step left, of ] or L one step right`, { timeout: READS_FILES_MS }, () => {
      const faults: string[] = [];
      for (const pct of SIZES) {
        const core = onScreen(screen, window, pct, { keyboard: true });
        const focus = new Focus();
        for (const [code, key, arrow] of KEYS) {
          const before = turnNow(core);
          const intent = keyIntent(code, 'page');
          if (intent === null) { faults.push(`Text ${pct}: ${key} (${code}) is no intent of the keys on a page`); continue; }
          takeIntent(core, focus, composed(core).controls, intent);
          expect(core.screen().id, `Text ${pct}, ${key}: the screen after it`).toBe(screen.id);
          if (turnNow(core) !== turned(before, arrow)) faults.push(`Text ${pct}: ${key} (${code}) left the figure at ${turnNow(core)} from ${before}, the arrow ${arrow} turns it to ${String(turned(before, arrow))}`);
        }
      }
      expect(faults, `${screen.id}, ${window}: the keys that do not turn the figure`).toEqual([]);
    });

    it(`${screen.id}, ${window}: at every Text size a fresh press of LT turns the figure one step left, of RT one step right`, { timeout: READS_FILES_MS }, () => {
      const faults: string[] = [];
      for (const pct of SIZES) {
        const core = onScreen(screen, window, pct, { controller: true });
        const focus = new Focus();
        const reader = new PadReader();
        for (const [at, name, arrow] of TRIGGERS) {
          const before = turnNow(core);
          // At rest first: a button is an intent on its fresh press only. Off the ride, and on no screen of the shoulders' tabs, as the page reads it there.
          reader.read(pad(), false, false);
          const intents = reader.read(pad([at]), false, false).intents;
          if (intents.length === 0) { faults.push(`Text ${pct}: ${name} is no intent of the controller off the ride`); continue; }
          for (const intent of intents) takeIntent(core, focus, composed(core).controls, intent);
          expect(core.screen().id, `Text ${pct}, ${name}: the screen after it`).toBe(screen.id);
          if (turnNow(core) !== turned(before, arrow)) faults.push(`Text ${pct}: ${name} left the figure at ${turnNow(core)} from ${before}, the arrow ${arrow} turns it to ${String(turned(before, arrow))}`);
        }
      }
      expect(faults, `${screen.id}, ${window}: the triggers that do not turn the figure`).toEqual([]);
    });
  }
});
