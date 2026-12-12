// A STEPPER BROUGHT TO ITS END KEEPS THE FOCUS ON ITS ROW (the lead's order fr7m of Dec 10, 2026, 7:00 PM MT: "go
// on reading the Settings screens as a player meets them, a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or a controller. In Settings, Display, he
// brings the focus down the list to the right arrow of `Flashing` and presses Enter twice: On, Reduced, Off.
// At Off the arrow goes dim, and the focus is no longer on the row: it stands on the first tab of the screen,
// `Sound`, a whole list away. He presses Enter once more to see the choice come round and is thrown out of
// Display into Sound. So with every stepper of every group, at either end: Reduce motion, Damage numbers, Text
// size, Graphics quality, Frame cap, Danger mark colour, Mouse control, Button prompts, the touch stick's two,
// Card input delay.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.314: "Focus order: top-to-bottom, left-to-right matching visual
// layout. On tabbed screens (Settings, Store, Outfitter, Codex, Pause), focus starts on the active tab or
// category rail, moves right/down into the content list or grid". l.316: "Closing a modal restores focus to the
// exact button or grid tile that opened it." l.317: "Focus never moves to an off-screen or hidden element".
// No line says where the focus stands when the control under it goes dim by its own press.
//
// WHY, by reading (the tree of 9cdf45d3). src/app/inputs/intents.ts `Focus.peek`: a control in focus that no
// longer takes a press is given up for "the first" control of the screen that is not of the header, which on
// the Settings is the first tab. The PICK written there (game-plan/SCREENS-menus.md l.580, the lead's YES of
// Dec 3, 2026, 4:12 PM MT) was made for a land of the World Map; a stepper's arrow that dims under the focus
// is met by the same line.
//
// A PICK, MARKED: where the plan is silent this file holds the least that keeps the player's place: after the
// press that brings a stepper to its end the focus stands on a control of the SAME setting (its other arrow,
// the one that still takes a press). UNDO: hold instead that it stands on a control of the same list (any row
// of the group, no tab and no Back), by the one test `sameRow` below.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard attached: the
// page's own reader of the keys (src/app/inputs/keyboard.ts `keyIntent`) and taker (src/app/inputs/intents.ts
// `takeIntent`, `Focus`), on the core as the road makes it; every arrow of every stepper the Settings show that
// takes a press, walked to by Tab and pressed by Enter to its end.
// NOT HELD HERE: the ring drawn on the page (src/app/game.ts: a built page alone shows it); a controller's own
// reader (it hands the same intents; tests/app/remap-pad-played.test.ts holds its reading).
//
// No setting, no choice and no number of the game is typed here: the steppers are those the composed lists
// bear, the presses as many as the plan's row has choices. What is typed is the keyboard's own name of a key
// (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS_TAB } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { settingRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files and presses the steppers of Settings on one window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const GEAR = 'settings';
/** The role of a stepper's arrow in a composed file (src/ui/compose.ts, `Control.role`). */
const STEPPER = 'stepper';
/** How a control of a setting's row is named: the setting after this, a stepper's end after it (src/ui/binders/settings.ts, `settingControl`). */
const OF_SETTING = /^setting:(\w+?)(?::\w+)?$/;
const TAB = 'Tab';
const ENTER = 'Enter';
const settingOf = (control: string | null): string | null => (control === null ? null : OF_SETTING.exec(control)?.[1] ?? null);
/** The PICK of this file's head: the focus stands on a control of the same setting. */
const sameRow = (control: string | null, setting: string): boolean => settingOf(control) === setting;

/** Every stepper's arrow brought to its end by the keys on a window: how many ends were met, and each where the focus left the row. */
function walked(window: string): { ends: number; lost: string[] } {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const on = (): string | null => focus.peek(core.screen(), controls());
  const key = (code: string): string => { const intent = keyIntent(code, 'page', false, core.bindings()); return intent === null ? 'none' : takeIntent(core, focus, controls(), intent); };
  expect(core.act(GEAR), `${window}: the gear`).toBe('screen');
  const tabs = [...new Set(controls().map((c) => c.id).filter((id) => SETTINGS_TAB.test(id)))];
  expect(tabs.length).toBeGreaterThan(0);
  const lost: string[] = [];
  let ends = 0;
  for (const tab of tabs) {
    core.act(tab);
    const arrows = [...new Set(controls().filter((c) => c.role === STEPPER && settingOf(c.id) !== null).map((c) => c.id))];
    for (const arrow of arrows) {
      // An arrow that stands at its end already takes no press: its row is met by the other.
      if (!controls().some((c) => c.id === arrow && c.enabled)) continue;
      const setting = settingOf(arrow)!, row = settingRow(setting);
      expect(row?.kind, `${window}: ${setting} is a row of choices`).toBe('choice');
      const choices = row?.kind === 'choice' ? row.choices.length : 0;
      // To the arrow by Tab, as a player comes to it.
      for (let i = 0; i < controls().length && on() !== arrow; i += 1) key(TAB);
      expect(on(), `${window}: Tab comes to ${arrow}`).toBe(arrow);
      // Enter while the arrow holds the focus: no more presses than the row has choices.
      let presses = 0;
      while (on() === arrow && presses < choices) { expect(key(ENTER), `${window}: Enter on ${arrow}`).toBe('screen'); presses += 1; }
      expect(controls().some((c) => c.id === arrow && c.enabled), `${window}: ${arrow} stands at its end after ${presses} presses`).toBe(false);
      ends += 1;
      if (!sameRow(on(), setting)) lost.push(`${window}, ${core.screen().moment}: ${arrow} at its end (${String(core.store.setting(setting as never))}): the focus stands on ${String(on())}`);
    }
  }
  return { ends, lost };
}

describe('a stepper brought to its end keeps the focus on its row', () => {
  for (const window of WINDOWS) {
    it(`${window}: after the press that dims an arrow the focus stands on its row`, () => {
      const { ends, lost } = walked(window);
      expect(ends, `${window}: steppers were brought to an end`).toBeGreaterThan(0);
      console.log(`stepper-end-keeps-focus: ${window}: ${ends} ends met, ${lost.length} left the row`);
      expect(lost).toEqual([]);
    }, TEST_MS);
  }
});
