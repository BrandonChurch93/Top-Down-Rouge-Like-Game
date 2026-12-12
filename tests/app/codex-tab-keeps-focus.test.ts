// AFTER A TAB OF THE CODEX OPENS, THE FOCUS IS NOT LEFT ON THE TAB OF A LIST THAT IS NOT OPEN (the lead's order
// fr7m of Dec 10, 2026, 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing test
// for each fault"; floor reader 7's fault 32).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or a controller. In the Codex he brings the
// focus to the tab `BESTIARY` and presses Confirm: the Bestiary shows, and the focus stands on `ARMOURY`, the
// first tab of the rail, which is not the list open and not the control he pressed. He presses Confirm again to
// act on what he sees and is sent back to the Armoury. The same from a tile of a list by Next tab (`E`, `RB`):
// the next list shows and the focus stands on `ARMOURY`. On every tab but the first.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.314: "On tabbed screens (Settings, Store, Outfitter, Codex,
// Pause), focus starts on the active tab or category rail, moves right/down into the content list or grid".
// game-plan/SCREENS-menus.md l.586: "Armoury, Bestiary and Achievements | Codex from Main; its tabs are
// siblings. ... Tabs are not a chain of screens to back through." The lead's YES of Dec 3, 2026, 4:12 PM MT: "a
// new moment of the same screen keeps the control if it still takes a press, else the first". The screens app
// builder's form of Dec 10, 2026, 7:27 PM MT, for the Settings' groups: "after a tab switch the focus goes to
// the new tab's first live row where the old focus was a row, and stays on the tab where it was a tab".
//
// WHY, by reading (the tree of 06e62e8c). The three tabs of the Codex are three screens under one rail
// (src/ui/binders/codex_armoury.ts, `TABS`; src/app/inputs/intents.ts, `SHELLS`). `Focus.peek` keeps a control
// and reads the tabs' rule only where the screen's own name is the one the focus stood on, so on the Codex a
// tab that opens is read as a new screen and the focus takes its first control, the first tab, whichever list
// is open. The same fault as tests/app/tab-switch-keeps-focus-near.test.ts held for the Settings.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard attached, the
// Codex opened from Main by the keys:
//   (1) Confirm on each tab that is not open: the list of that tab shows, and the focus stands on the tab
//       pressed, the one open.
//   (2) from a control of the list shown, Next tab, at each step along the rail: the focus stands on the tab of
//       the list it opened or on a control of that list, never on the tab of another list.
// NOT HELD HERE: where the focus stood on a tab at Next tab (TURNED Dec 11, 2026: the pick that it stays on
// that tab gave way to the lead's rulings fr7zw and fr7zy (a), the row O3165: it stands on the plate of the tab
// now open; tests/app/tab-change-focus-on-open-tab.test.ts holds it); which control of a list is its first; the ring drawn on the
// page; the Store and the Outfitter, whose tabs are moments of one screen.
//
// No tab and no tile is typed here: the tabs are the build's own list and the controls are those the composed
// file bears. What is typed is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { TABS as CODEX_TABS } from '../../src/ui/binders/codex_armoury';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files and walks the Codex's rail on one window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/tab-switch-keeps-focus-near.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TAB_ROLE = 'tab';
const MAIN = 'menu.title.main_menu';
const CODEX = 'menu.main.codex';
const KEY = { next: 'ArrowDown', before: 'ArrowUp', confirm: 'Enter', back: 'Escape' } as const;
/** The tabs of the Codex, the build's own list. */
const TABS = Object.keys(CODEX_TABS);

/** A player who has earned the doors of Main, the keys in hand, on the Codex as Main opens it. */
function onCodex(window: string) {
  const core: Core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.setAttached({ keyboard: true });
  core.openScreen('title', 'returning_main');
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const on = (): string | null => focus.on(core.screen(), controls());
  const key = (code: string) => { on(); const took = takeIntent(core, focus, controls(), keyIntent(code, 'page', false, core.bindings())!); on(); return took; };
  /**
   * The focus brought onto a control by the keys, as a player comes to it: down the screen, or up it where
   * `by` says so (the way back along the rail: down from a tab runs the whole of its list first, and since the
   * merge of main 567ee9a4 the Bestiary's list is long enough that the walk outran this file's limit).
   */
  const to = (wanted: (id: string | null) => boolean, by: string = KEY.next): boolean => {
    for (let i = 0; i <= controls().length && !wanted(on()); i += 1) key(by);
    return wanted(on());
  };
  const open = (): string | undefined => controls().find((c) => c.role === TAB_ROLE && c.picked === true)?.id;
  /** A control of the list shown: no tab, and none of the header. */
  const ofList = (id: string | null): boolean => id !== null && !TABS.includes(id) && controls().some((c) => c.id === id && c.enabled && c.aside !== true);
  for (const id of [MAIN, CODEX]) {
    expect(to((now) => now === id), `${window}: the keys reach ${id}`).toBe(true);
    expect(key(KEY.confirm), `${window}: ${id}`).toBe('screen');
  }
  expect(open(), `${window}: the Codex opens on its first tab`).toBe(TABS[0]);
  return { core, key, on, to, open, ofList, focus, controls };
}

describe('after a tab of the Codex opens, the focus is not left on the tab of a list that is not open', () => {
  for (const window of WINDOWS) {
    it(`${window}: Confirm on a tab, the focus stays on the tab pressed`, () => {
      const { key, on, to, open } = onCodex(window);
      const astray: string[] = [];
      // Each tab from each other: along the rail and back to the first.
      for (const tab of [...TABS.slice(1), ...TABS.slice(0, -1).reverse()]) {
        const from = open();
        const back = TABS.indexOf(tab) < TABS.indexOf(String(from));
        expect(to((now) => now === tab, back ? KEY.before : KEY.next), `${window}: the keys reach ${tab}`).toBe(true);
        expect(key(KEY.confirm), `${window}: Confirm on ${tab}`).toBe('screen');
        expect(open(), `${window}: ${tab} is the tab open`).toBe(tab);
        if (on() !== tab) astray.push(`${window}: from ${String(from)}, Confirm on ${tab}: the focus stands on ${String(on())}`);
      }
      console.log(`codex-tab-keeps-focus: ${window}: Confirm on a tab, ${astray.length} left the focus on another tab`);
      expect(astray).toEqual([]);
    }, TEST_MS);

    it(`${window}: from a control of each list, Next tab`, () => {
      const { core, on, to, open, ofList, focus, controls } = onCodex(window);
      const astray: string[] = [];
      let switched = 0;
      for (let at = 1; at < TABS.length; at += 1) {
        const nextTab = () => takeIntent(core, focus, controls(), { kind: 'tab', step: 1 });
        // Onto a control of the list shown, by the keys; a list with none is stepped over.
        if (!to(ofList)) { expect(nextTab(), `${window}: Next tab, press ${at}`).toBe('screen'); continue; }
        const from = on();
        expect(nextTab(), `${window}: Next tab, press ${at}`).toBe('screen');
        expect(open(), `${window}: press ${at} opened the tab beside`).toBe(TABS[at]);
        switched += 1;
        const now = on();
        if (now !== TABS[at] && !ofList(now)) astray.push(`${window}: from ${String(from)}, Next tab opened ${TABS[at]!} (${String(core.screen().moment)}): the focus stands on ${String(now)}`);
      }
      expect(switched, `${window}: the focus stood on a control of a list at a switch`).toBeGreaterThan(0);
      console.log(`codex-tab-keeps-focus: ${window}: ${switched} switches from a list, ${astray.length} left the focus on another list's tab`);
      expect(astray).toEqual([]);
    }, TEST_MS);
  }
});
