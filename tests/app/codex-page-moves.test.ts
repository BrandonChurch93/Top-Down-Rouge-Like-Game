// ON THE CODEX THE PAGE KEYS, THE TRIGGERS AND THE RIGHT STICK MOVE THE LIST (the keeper's row O3110, floor reader
// 7's fault 40 of Dec 11, 2026; the second half beside tests/app/codex-page-keys.test.ts, which holds that Page
// Up and Page Down give an intent). Floor reader 4, Dec 12, 2026, by the keeper's PICK 1452.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.296, "Codex (Armoury, Bestiary, Achievements)": "Arrows/`PageUp`/
// `PageDown` scroll" and, for a controller, "D-pad/Right Stick/`LT`/`RT` scroll". l.264 and l.265: the rows
// "Turn plinth left / Page up" (`[`, `LT`) and "Turn plinth right / Page down" (`]`, `RT`). l.318: "menu analog
// sticks ... must return to neutral after a screen transition before scrolling".
//
// WHAT IS HELD, under Node, on every window and each tab of the Codex whose list is longer than its box:
//   1. Page Down and Page Up say a page down and a page up of this screen (`keyIntent`, then `pageStep`).
//   2. `[` and `]`, the keys of the rows of l.264 and l.265, say the same pages: no plinth stands on the Codex.
//   3. `LT` and `RT`, read by the controller's own reader (`PadReader`), say the same pages.
//   4. A list is found to move (`pageList`); a page down from its top moves it by its window's height or to its
//      last row, whichever is nearer; a page up from there brings it back to its top; no page passes an end.
//   5. The right stick: a lean down after a rest is a step down, a lean up a step up; a lean held, a lean
//      sideways and no controller are none (`stickStep`).
//   6. Off the Codex (the Title) none of these is a page.
// WHAT IS NOT HELD: that the page stands the list where `pagedTo` says (src/app/game.ts, `pageBy`: no test under
// Node stands a page up; the built page is the prober's), and the step of the focus the right stick's lean gives
// there. PICKS, each written at its function in src/app/inputs/intents.ts: a page is the window's own height;
// the list is the one the focus is in, else the first; the stick steps the focus.
// No number of the game is typed: the keys are the keyboard's own names (KeyboardEvent.code), the buttons the
// places of the reader's own table (`PAD`), the leans a stick's two ends.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { pageList, pageStep, pagedTo, stickStep, tabbed } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const PAGE_MOVES_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ROAD = ['menu.title.main_menu', 'menu.main.codex'] as const;
const CODEX = 'codex';
const TAB = 'tab';
const UP = -1, DOWN = 1, NONE = 0;
/** The keys that page, by their `code`, each with its way: the page keys of l.296 and the keys of the rows of l.264 and l.265. */
const KEYS: readonly (readonly [string, number])[] = [['PageDown', DOWN], ['PageUp', UP], ['BracketRight', DOWN], ['BracketLeft', UP]];
/** The triggers, by their places in the reader's table, each with its way (l.264, l.265). */
const TRIGGERS: readonly (readonly [number, number])[] = [[PAD.rt, DOWN], [PAD.lt, UP]];

/** A page on the Codex, by the road a player takes from the Title (tests/app/codex-page-keys.test.ts, `onCodex`). */
function onCodex(window: string): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.openScreen('title', 'returning_main');
  for (const id of ROAD) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id.startsWith(CODEX), `${window}: the screen ${core.screen().id}`).toBe(true);
  return core;
}
const tabsOf = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.role === TAB && c.enabled).map((c) => c.id))];
/** The way an intent pages the screen that stands. */
const pageOf = (core: Core, i: Intent | null): number => (i === null ? NONE : pageStep(core.screen().id, composed(core).controls, i));
/** A controller at rest but for one button down. */
const padWith = (place: number): PadLike => ({
  connected: true, axes: Object.values(PAD).map(() => NONE),
  buttons: Array.from({ length: Math.max(...Object.values(PAD)) + [place].length }, (_, i) => ({ pressed: i === place })),
});
/** The pages a fresh press of one button says on the screen that stands, by the controller's own reader. */
const pressed = (core: Core, place: number): number[] =>
  new PadReader().read(padWith(place), false, tabbed(core.screen().id), core.bindings()).intents.map((i) => pageOf(core, i)).filter((p) => p !== NONE);

describe('the Codex: the page keys, the triggers and the right stick move the list (GAME-PLAN-settings.md l.296)', () => {
  for (const window of WINDOWS) {
    it(`${window}: on each tab the page keys, the bracket keys and the triggers say a page, each its own way`, { timeout: PAGE_MOVES_MS }, () => {
      const core = onCodex(window);
      const tabs = tabsOf(core);
      expect(tabs.length, `${window}: the tabs`).toBeGreaterThan([].length);
      const wrong: string[] = [];
      for (const tab of tabs) {
        core.act(tab);
        const on = core.screen().id;
        for (const [code, way] of KEYS) { const said = pageOf(core, keyIntent(code, 'page', false, core.bindings())); if (said !== way) wrong.push(`${on}: ${code} says ${said}, not ${way}`); }
        for (const [place, way] of TRIGGERS) { const said = pressed(core, place); if (said.length !== [place].length || said[0] !== way) wrong.push(`${on}: the button at ${place} says [${said.join(', ')}], not [${way}]`); }
      }
      expect(wrong, `${window}: the presses of l.296 that are no page of their way`).toEqual([]);
    });

    it(`${window}: on each tab a list is found, and a page moves it by its window's height and never past an end`, { timeout: PAGE_MOVES_MS }, () => {
      const core = onCodex(window);
      for (const tab of tabsOf(core)) {
        core.act(tab);
        const who = `${window} ${core.screen().id}`;
        const list = pageList(composed(core).scrolls, undefined);
        expect(list, `${who}: the list a page moves`).not.toBeNull();
        expect(list!.over, `${who}: longer than its box`).toBeGreaterThan(NONE);
        expect(list!.axis, `${who}: it goes up and down`).toBeUndefined();
        const down = pagedTo(list!, NONE, DOWN);
        expect(down, `${who}: a page down from the top`).toBe(Math.min(list!.over, list!.rect.height));
        expect(down, `${who}: it moved`).toBeGreaterThan(NONE);
        expect(pagedTo(list!, down, UP), `${who}: a page up again`).toBe(NONE);
        expect(pagedTo(list!, NONE, UP), `${who}: a page up at the top`).toBe(NONE);
        expect(pagedTo(list!, list!.over, DOWN), `${who}: a page down at the last row`).toBe(list!.over);
      }
    });
  }

  it('the right stick: one lean up or down after a rest is one step; held, sideways or with no controller, none', () => {
    const rest = { x: NONE, y: NONE }, down = { x: NONE, y: DOWN }, up = { x: NONE, y: UP }, side = { x: DOWN, y: NONE };
    expect(stickStep(down, false)).toBe(DOWN);
    expect(stickStep(up, false)).toBe(UP);
    expect(stickStep(down, true)).toBe(NONE);
    expect(stickStep(rest, false)).toBe(NONE);
    expect(stickStep(side, false)).toBe(NONE);
    expect(stickStep(null, false)).toBe(NONE);
  });

  it('off the Codex none of them is a page (the Title)', { timeout: PAGE_MOVES_MS }, () => {
    const core = makeCore(WINDOWS[NONE]!, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
    core.openScreen('title', 'returning_main');
    for (const [code] of KEYS) expect(pageOf(core, keyIntent(code, 'page', false, core.bindings())), code).toBe(NONE);
    for (const [place] of TRIGGERS) expect(pressed(core, place), String(place)).toEqual([]);
  });
});
