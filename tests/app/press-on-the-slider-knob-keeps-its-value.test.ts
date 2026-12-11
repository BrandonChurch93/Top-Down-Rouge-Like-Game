// A PRESS ON A SLIDER'S KNOB, WHERE THE KNOB STANDS, LEAVES THE VALUE WHERE IT IS (floor reader 7, Dec 11, 2026;
// found walking the Settings as a player meets them, the lead's fr7m: "go on reading the Settings screens as a
// player meets them, a failing test for each fault").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.297, the touch column of the Settings: "drag a slider or tap its
// groove"; game-plan/SOUND.md, the cue U014: "A slider knob is dragged or stepped and the value beside it
// changes". A knob that is dragged is first pressed where it stands; the plan names no value that a press on the
// knob itself sets, so the one it shows is the one that stands (THE READER'S READING, marked: no line of the plan
// says it in so many words).
//
// WHAT A PLAYER MEETS, MEASURED before this file was written (walk 155, the core under Node, the four windows,
// every slider in sight on the Settings, every value of its row): the knob is drawn INSIDE the control, its
// middle half a knob in from an end at the row's ends (src/ui/compose.ts `roledPieces`, held by
// tests/ui/binders/slider-toggle.test.ts of main: "the knob at its value"), and a press is read as its share of
// the control's WHOLE width (src/app/game.ts, the general press; src/app/inputs/lists.ts `alongOf`). So the
// knob's middle is not where the press that set it landed, but for the row's middle value: a press on the
// middle of the knob of Master volume at 0 sets 5, at 100 sets 95, and so for 12 of its 21 values on the
// computer; the controller's dead zone at its least goes two steps up. With a finger the slider takes that
// step at the touch, before any drag, and under the finger the knob stands up to half its own width away.
//
// WHAT IS HELD HERE, in every window of the showcase, on every slider in sight on the Settings:
//  1. RED: a press along the groove at each value's place, then a press on the middle of the knob as it came to
//     stand: the value is the one the first press set.
//  2. GREEN, the bound of a cure: a press at the groove's left end sets the row's least and at its right end the
//     row's most, and the knob stands whole inside its control (main's test of the knob's place stays).
//
// A PICK, with its undo: THE DOOR OF A PRESS is the page's own reading as it stands without a page under it,
// `alongOf(sliderOf(items, control), x)` handed to the core's `act` (tests/app/slider-drag.test.ts presses so).
// A cure that reads the press by another door (the knob's travel told to `alongOf`, or in the binder's `press`)
// turns the one function `pressAt` below and nothing else. The cure is not this file's: the files are the
// screens app builder's (src/app/game.ts, src/app/inputs/lists.ts) or the composer's (src/ui/compose.ts).
// No number of the game is typed here: the rows, their ends and their steps are the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import * as lists from '../../src/app/inputs/lists';
import { settingControl } from '../../src/ui/binders/settings';
import { ROUND_KNOB } from '../../src/ui/compose';
import type { Composed, Control } from '../../src/ui/compose';
import { atShare, settingRows } from '../../src/ui/settings-rows';
import type { RangeRow } from '../../src/ui/settings-rows';
import showcase from '../../config/showcase.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** This file's own time limit: each test opens the Settings in one window and presses every slider at every value. */
const KNOB_ROAD_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
const GEAR = 'settings';
const TAB = 'menu.settings.group_';
type Rect = { x: number; y: number; width: number; height: number };

/** THE DOOR OF A PRESS (the PICK above; its undo is this one function): a pointer's press at `x` on a slider. */
function pressAt(core: Core, view: Composed, control: Control, x: number): void {
  const groove = lists.sliderOf(view.items, control);
  expect(groove, `${control.id}: a slider in sight has a groove`).not.toBeNull();
  core.act(control.id, lists.alongOf(groove!, x));
}
/** The knob of a slider as drawn: the round knob whose middle lies on the control. */
function knobOf(view: Composed, control: Control): Rect | null {
  const d = control.drawn;
  for (const item of view.items) {
    if (item.kind !== 'rect' || item.piece?.part !== ROUND_KNOB) continue;
    const r = item.rect, mx = r.x + r.width / HALF, my = r.y + r.height / HALF;
    if (mx >= d.x && mx <= d.x + d.width && my >= d.y && my <= d.y + d.height) return r;
  }
  return null;
}
/** The Settings open from the Main menu, and every slider in sight of every group, each with its group open. */
function sliders(window: string, each: (core: Core, row: RangeRow, id: string) => void): number {
  const core: Core = makeCore(window);
  core.openScreen('title', 'returning_main');
  expect(core.act(GEAR)).toBe('screen');
  const ranges = settingRows().filter((row): row is RangeRow => row.kind === 'range');
  let met = 0;
  for (const tab of composed(core).controls.filter((c) => c.id.startsWith(TAB)).map((c) => c.id)) {
    core.act(tab);
    for (const row of ranges) {
      const id = settingControl(row.setting);
      const c = composed(core).controls.find((k) => k.id === id);
      if (c === undefined || !c.enabled || c.unseen) continue;
      met += 1;
      each(core, row, id);
    }
  }
  return met;
}
const live = (core: Core, id: string): { view: Composed; control: Control } => {
  const view = composed(core);
  return { view, control: view.controls.find((k) => k.id === id)! };
};
const stepsOf = (row: RangeRow): number => Math.round((row.most - row.least) / row.step);

describe('a press on a slider\'s knob, where the knob stands, leaves the value where it is', () => {
  for (const window of WINDOWS) {
    it(`${window}: on the Settings, each slider in sight pressed along its groove at each value of its row, then pressed on the middle of its knob as it came to stand: the value stays`, { timeout: KNOB_ROAD_MS }, () => {
      const off: string[] = [];
      let pressed = 0;
      const met = sliders(window, (core, row, id) => {
        const steps = stepsOf(row);
        for (let i = 0; i <= steps; i++) {
          // The first press: on the groove, at the place of the row's value number i (the page's reading of a press).
          // TURNED BY THE SCREENS APP BUILDER WITH THE CURE (Dec 11, 2026; the reader's own second door, "the
          // knob's travel told to `alongOf`"): the place of value i is where the knob's middle stands at it, half
          // a knob in from the groove's end and i of `steps` along the rest (src/app/inputs/lists.ts `Groove.knob`;
          // with no knob told it is the reader's line as he wrote it, i of `steps` along the whole width).
          const first = live(core, id);
          const d = first.control.drawn;
          const knobWide = lists.sliderOf(first.view.items, first.control)?.knob ?? 0;
          pressAt(core, first.view, first.control, d.x + knobWide / HALF + (i / steps) * (d.width - knobWide));
          const set = Number(core.store.setting(row.setting));
          expect(set, `${id}: the press at ${i} of ${steps} along the groove`).toBe(atShare(row, i / steps));
          // The second: on the middle of the knob, where the first left it.
          const then = live(core, id);
          const knob = knobOf(then.view, then.control);
          expect(knob, `${id} at ${set}: a knob is drawn on the slider`).not.toBeNull();
          pressAt(core, then.view, then.control, knob!.x + knob!.width / HALF);
          pressed += 1;
          const now = Number(core.store.setting(row.setting));
          if (now !== set) off.push(`${id}: at ${set} a press on the knob's own middle sets ${now}`);
        }
      });
      console.log(`knob-press: ${window}: ${met} sliders in sight on the Settings, ${pressed} presses on a knob where it stood, ${off.length} of them moved the value`);
      expect(met, 'sliders in sight on the Settings').toBeGreaterThan(0);
      expect(off.slice(0, 40), `${off.length} of ${pressed} presses on a knob moved its slider`).toEqual([]);
    });

    it(`${window}: the bound of a cure: a press at the groove's left end sets the row's least and at its right end its most, and the knob stands whole inside its control`, { timeout: KNOB_ROAD_MS }, () => {
      const off: string[] = [];
      const met = sliders(window, (core, row, id) => {
        for (const [end, value] of [[0, row.least], [1, row.most]] as const) {
          const at = live(core, id);
          const d = at.control.drawn;
          pressAt(core, at.view, at.control, d.x + end * d.width);
          const now = Number(core.store.setting(row.setting));
          if (now !== value) off.push(`${id}: a press at the groove's ${end === 0 ? 'left' : 'right'} end sets ${now}, the row's end is ${value}`);
          const stood = live(core, id);
          const knob = knobOf(stood.view, stood.control);
          const box = stood.control.drawn;
          if (knob === null) off.push(`${id} at ${now}: no knob is drawn on the slider`);
          else if (knob.x < box.x - 1 / HALF || knob.x + knob.width > box.x + box.width + 1 / HALF) off.push(`${id} at ${now}: the knob stands over its control's end`);
        }
      });
      expect(met, 'sliders in sight on the Settings').toBeGreaterThan(0);
      expect(off, `${off.length} lines off`).toEqual([]);
    });
  }
});
