// PAGE UP AND PAGE DOWN DO NOTHING ON THE CODEX (floor reader 7's fault 40 of Dec 11, 2026; found by walking
// the Codex with the keys as a player meets it).
//
// WHAT A PLAYER MEETS. On the Armoury, the Bestiary or the Achievements the list is longer than its box. He
// presses Page Down: nothing moves. Page Up: nothing. MEASURED Dec 11, 2026, 6:04 AM MT under Node (a scratch
// walk in no sha, every window): on each of the three tabs `PageDown` and `PageUp` give no intent; `[` and `]`
// and the triggers give the turn of a plinth, which the Codex takes as nothing; the right stick gives no
// intent. MEASURED 6:06 AM MT on a built page of 563078d2 (Chromium 159.0.8154.6, the window wide, the three
// screens opened by the page's own `openScreen` on a fresh save): after PageDown, PageDown, PageUp, `]`, `[`,
// End and Home the picture is the same byte for byte and each list stands at 0; ArrowDown changes it.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.296, the row "Codex (Armoury, Bestiary, Achievements) | Switch
// tab, scroll, inspect detail, Back": "`Q`/`E` switch tab; Arrows/`PageUp`/`PageDown` scroll" and for a
// controller "D-pad/Right Stick/`LT`/`RT` scroll". l.264 and l.265 name the logical actions "Turn plinth left
// / Page up" and "Turn plinth right / Page down".
//
// THE CAUSE, by reading: src/app/inputs/keyboard.ts `keyIntent` knows `PageUp` and `PageDown` as the words of
// two caps a slot of Remap keys may take, and gives them no intent on any ground.
//
// WHAT IS HELD, the keys' half alone: on every window, on each tab of the Codex whose composed list is longer
// than its box, a press of `PageDown` and a press of `PageUp` each give an intent on the ground of a page. The
// control: the arrows, which the same line names, give one. What the page then moves, and by how much, is the
// page's (src/app/game.ts): no test under Node stands a page up. NOT HELD, the lead is asked: `[` and `]`,
// `LT` and `RT`, the right stick, Home and End.
// No key of the game is typed: what is typed is the keyboard's own name of a key (W3C UI Events,
// KeyboardEvent.code), and the ids of the controls a player presses on the road to the Codex.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files and opens the Codex's tabs once on one window. */
const PAGE_KEYS_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ROAD = ['menu.title.main_menu', 'menu.main.codex'] as const;
const CODEX = 'codex';
const TAB = 'tab';
const PAGE_KEYS = ['PageDown', 'PageUp'] as const;
const ARROWS = ['ArrowDown', 'ArrowUp'] as const;

/** A page on the Codex, by the road a player takes from the Title, on an account whose Codex door is earned. */
function onCodex(window: string): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.openScreen('title', 'returning_main');
  for (const id of ROAD) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id.startsWith(CODEX), `${window}: the screen ${core.screen().id}`).toBe(true);
  return core;
}
/** The tabs of the screen showing, by their ids. */
const tabsOf = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.role === TAB && c.enabled).map((c) => c.id))];
/** The lists of the screen showing that go up and down and are longer than their boxes. */
const longLists = (core: Core): string[] => composed(core).scrolls.filter((s) => s.axis === undefined && s.over > [].length).map((s) => s.name);

describe('the Codex: Page Up and Page Down scroll (GAME-PLAN-settings.md l.296)', () => {
  for (const window of WINDOWS) {
    it(`${window}: each tab holds a list longer than its box, and the arrows give an intent there (the control)`, { timeout: PAGE_KEYS_MS }, () => {
      const core = onCodex(window);
      const tabs = tabsOf(core);
      expect(tabs.length, `${window}: the tabs`).toBeGreaterThan([].length);
      for (const tab of tabs) {
        core.act(tab);
        expect(longLists(core), `${window} ${tab}: the lists longer than their boxes`).not.toEqual([]);
        for (const code of ARROWS) expect(keyIntent(code, 'page', false, core.bindings()), `${window} ${tab}: ${code}`).not.toBeNull();
      }
    });

    it(`${window}: on each tab PageDown and PageUp each give an intent`, { timeout: PAGE_KEYS_MS }, () => {
      const core = onCodex(window);
      const silent: string[] = [];
      for (const tab of tabsOf(core)) {
        core.act(tab);
        for (const code of PAGE_KEYS) if (keyIntent(code, 'page', false, core.bindings()) === null) silent.push(`${core.screen().id}: ${code} gives no intent`);
      }
      expect(silent, `${window}: the keys of l.296 that say nothing`).toEqual([]);
    });
  }
});
