// AFTER NEXT TAB THE FOCUS IS NOT LEFT ON THE TAB OF A GROUP THAT IS NOT OPEN (the lead's order fr7m of Dec 10,
// 2026, 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or a controller. In Settings, Display, his
// focus stands on a row of the list. He presses Next tab (`E`, `RB`): Danger marks shows, and the focus stands on
// the first tab of the rail, `Sound`, which is not the group open. He presses Enter to act on what he sees and
// is sent to Sound. From every group, at every step along the rail.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.314: "On tabbed screens (Settings, Store, Outfitter, Codex,
// Pause), focus starts on the active tab or category rail, moves right/down into the content list or grid".
// l.297: "Arrows/`Q`/`E` switch category", "`LB`/`RB` or D-pad switch category".
//
// WHY, by reading (the tree of 9cdf45d3). The row in focus leaves the screen with its group's list;
// src/app/inputs/intents.ts `Focus.peek` then gives the screen's first control that is not of the header, which
// on the Settings is the first tab whichever group is open. The same line as under
// tests/app/stepper-end-keeps-focus.test.ts; the lead's word of Dec 10, 2026, 7:21 PM MT on that one: "the
// form in intents.ts is the app builders call; the rule of Dec 3 for the World Map stays where a row holds no
// other live control".
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard attached: from
// the first group, with the focus brought by the keys onto a row of the list shown, Next tab; the focus then
// stands on the tab of the group it opened (l.314, "the active tab") or on a control of the list shown, never
// on the tab of another group. Which tab is open is known by the count of the presses taken (l.297: the tab
// beside the one shown; tests/app/tabs-played.test.ts holds the switch).
// NOT HELD HERE: where the focus stood on a tab at the press (TURNED Dec 11, 2026: the pick that it stays on
// that tab gave way to the lead's rulings fr7zw and fr7zy (a), the row O3165: it stands on the plate of the tab
// now open, and so does a focus whose row left with its list; tests/app/tab-change-focus-on-open-tab.test.ts
// holds it); the ring drawn on the page.
//
// No group and no setting is typed here: the tabs and the rows are those the composed file bears. What is
// typed is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files and walks the Settings' rail once on one window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TAB_KEY = 'Tab';

describe('after Next tab the focus is not left on the tab of a group that is not open', () => {
  for (const window of WINDOWS) {
    it(`${window}: from a row of each group, Next tab`, () => {
      const core = makeCore(window);
      core.setAttached({ keyboard: true });
      const focus = new Focus();
      const controls = () => composed(core).controls;
      const on = (): string | null => focus.peek(core.screen(), controls());
      const key = (code: string) => takeIntent(core, focus, controls(), keyIntent(code, 'page', false, core.bindings())!);
      expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
      const tabs = [...new Set(controls().map((c) => c.id).filter((id) => SETTINGS_TAB.test(id)))];
      expect(tabs.length).toBeGreaterThan(1);
      expect(core.act(tabs[0]!)).not.toBe('none');
      /** A control of the list shown: no tab, and none of the header. */
      const ofList = (id: string | null): boolean => id !== null && !SETTINGS_TAB.test(id) && controls().some((c) => c.id === id && c.enabled && c.aside !== true);
      const astray: string[] = [];
      let switched = 0;
      for (let open = 1; open < tabs.length; open += 1) {
        // Onto a row of the list shown, by Tab, as a player comes to it.
        for (let i = 0; i < controls().length && !ofList(on()); i += 1) key(TAB_KEY);
        const from = on();
        if (!ofList(from)) { expect(takeIntent(core, focus, controls(), { kind: 'tab', step: 1 })).toBe('screen'); continue; }
        expect(takeIntent(core, focus, controls(), { kind: 'tab', step: 1 }), `${window}: Next tab, press ${open}`).toBe('screen');
        switched += 1;
        const now = on();
        if (now !== tabs[open] && !ofList(now)) astray.push(`${window}: from ${String(from)}, Next tab opened ${tabs[open]!} (${String(core.screen().moment)}): the focus stands on ${String(now)}`);
      }
      expect(switched, `${window}: the focus stood on a row at a switch`).toBeGreaterThan(0);
      console.log(`tab-switch-keeps-focus-near: ${window}: ${switched} switches from a row, ${astray.length} left the focus on another group's tab`);
      expect(astray).toEqual([]);
    }, TEST_MS);
  }
});
