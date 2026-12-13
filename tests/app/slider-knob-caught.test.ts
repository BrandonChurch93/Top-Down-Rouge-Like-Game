// A SLIDER'S KNOB IS CAUGHT WHERE IT IS PRESSED (the lead's rule sa99 of Dec 11, 2026, 11:57 AM MT, on floor
// reader 7's fault 50, the keeper's row O3159): "a press on the knob keeps the value; a drag moves the value by
// the knobs travel from where it was caught; a tap on the groove sets the value there; the grooves ends set the
// rows ends; tests/ui/binders/slider-toggle.test.ts keeps the knobs place".
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.297, the touch column of the Settings: "drag a slider or tap its
// groove".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He lays a finger on the knob of Master volume a little to one side
// of its middle, to drag it: the volume jumps a step at the touch, and under his finger the knob's middle
// comes to the finger, so the value he reads is not the one he left. Floor reader 7's file holds the knob's own
// middle (tests/app/press-on-the-slider-knob-keeps-its-value.test.ts); this one holds the rest of the knob and
// the drag.
//
// WHAT IS HELD, in every window of the showcase, on every slider in sight on the Settings, at every value of
// its row (the value set by the core's own door, the share handed to `act`):
//  1. a press on the knob a quarter of its width to each side of its middle keeps the value;
//  2. caught there and carried by the travel of one, two and three of the row's steps to each side, the value
//     moves by as many steps (and stops at the row's ends): the knob keeps its place under the finger;
//  3. a tap on the groove at the place of another value, off the knob, sets that value.
// THE DOORS: a press is `alongOf(sliderOf(items, control), x)` handed to the core's `act`, as the page reads it
// (src/app/game.ts, the general press); a carry is `travelOf(groove, x - caughtOn(groove, x0))`, as the page's
// `slideTo` reads it (src/app/inputs/lists.ts). No number of the game is typed here: the rows, their ends and
// their steps are the data's, the boxes the composer's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import * as lists from '../../src/app/inputs/lists';
import { settingControl } from '../../src/ui/binders/settings';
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
/** The places on a knob asked, as shares of its width from its middle: a quarter to each side. */
const SIDES = [-1 / (HALF * HALF), 1 / (HALF * HALF)] as const;
/** How many of a row's steps a caught knob is carried, to each side. */
const CARRIES = [-3, -2, -1, 1, 2, 3] as const;
const GEAR = 'settings';
const TAB = 'menu.settings.group_';
type Rect = { x: number; y: number; width: number; height: number };
/** The groove as the page's reader hands it: with its knob's width and its knob's middle, where the composer drew one. */
type Groove = Rect & { knob?: number; at?: number };
/** The doors of a carry, which the page's reader gains with the cure. */
const door = lists as unknown as {
  sliderOf(items: Composed['items'], control: Control): Groove | null;
  alongOf(groove: Groove, x: number): number;
  caughtOn?: (groove: Groove, x: number) => number;
  travelOf?: (groove: Groove, x: number) => number;
};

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
/** The slider as it stands: its control and its groove, with the knob told. */
function live(core: Core, id: string): { control: Control; groove: Groove } {
  const view = composed(core);
  const control = view.controls.find((k) => k.id === id)!;
  const groove = door.sliderOf(view.items, control);
  expect(groove, `${id}: a slider in sight has a groove`).not.toBeNull();
  return { control, groove: groove! };
}
const stepsOf = (row: RangeRow): number => Math.round((row.most - row.least) / row.step);
const valueOf = (core: Core, row: RangeRow): number => Number(core.store.setting(row.setting));
/** The row's value number i set by the core's own door, and the slider as it then stands. */
function setTo(core: Core, row: RangeRow, id: string, i: number): { control: Control; groove: Groove } {
  core.act(id, i / stepsOf(row));
  expect(valueOf(core, row), `${id}: the share ${i} of ${stepsOf(row)} handed to the core`).toBe(atShare(row, i / stepsOf(row)));
  return live(core, id);
}

describe('a slider\'s knob is caught where it is pressed: the press keeps the value and the carry moves it by the knob\'s travel', () => {
  it('the page\'s reader of a slider tells where its knob stands and has the two doors of a carry', () => {
    expect(door.caughtOn, 'src/app/inputs/lists.ts gives no `caughtOn`').toBeTypeOf('function');
    expect(door.travelOf, 'src/app/inputs/lists.ts gives no `travelOf`').toBeTypeOf('function');
  });

  for (const window of WINDOWS) {
    it(`${window}: a press on the knob a quarter of its width to each side of its middle keeps the value`, { timeout: KNOB_ROAD_MS }, () => {
      const off: string[] = [];
      let pressed = 0;
      const met = sliders(window, (core, row, id) => {
        for (let i = 0; i <= stepsOf(row); i++) {
          for (const side of SIDES) {
            const { groove } = setTo(core, row, id, i);
            const set = valueOf(core, row);
            expect(groove.knob, `${id} at ${set}: the groove tells its knob's width`).toBeGreaterThan(0);
            expect(groove.at, `${id} at ${set}: the groove tells where its knob's middle stands`).toBeTypeOf('number');
            core.act(id, door.alongOf(groove, groove.at! + side * groove.knob!));
            pressed += 1;
            const now = valueOf(core, row);
            if (now !== set) off.push(`${id}: at ${set} a press on the knob, ${side} of its width from its middle, sets ${now}`);
          }
        }
      });
      console.log(`knob-caught: ${window}: ${met} sliders in sight on the Settings, ${pressed} presses on a knob off its middle, ${off.length} of them moved the value`);
      expect(met, 'sliders in sight on the Settings').toBeGreaterThan(0);
      expect(off.slice(0, 40), `${off.length} of ${pressed} presses on a knob moved its slider`).toEqual([]);
    });

    it(`${window}: caught a quarter of its width from its middle and carried by the travel of some of the row's steps, the value moves by as many steps`, { timeout: KNOB_ROAD_MS }, () => {
      expect(door.caughtOn, 'src/app/inputs/lists.ts gives no `caughtOn`').toBeTypeOf('function');
      expect(door.travelOf, 'src/app/inputs/lists.ts gives no `travelOf`').toBeTypeOf('function');
      const off: string[] = [];
      let carried = 0;
      const met = sliders(window, (core, row, id) => {
        const steps = stepsOf(row);
        for (let i = 0; i <= steps; i++) {
          for (const side of SIDES) {
            for (const by of CARRIES) {
              const { groove } = setTo(core, row, id, i);
              const from = groove.at! + side * groove.knob!;
              const caught = door.caughtOn!(groove, from);
              // The finger goes the way the knob's middle goes for `by` of the row's steps.
              const to = from + (by / steps) * (groove.width - groove.knob!);
              core.act(id, door.travelOf!(live(core, id).groove, to - caught));
              carried += 1;
              const want = atShare(row, Math.max(0, Math.min(steps, i + by)) / steps);
              const now = valueOf(core, row);
              if (now !== want) off.push(`${id}: at ${atShare(row, i / steps)}, caught ${side} of the knob from its middle and carried ${by} steps, it stands at ${now}, not ${want}`);
            }
          }
        }
      });
      console.log(`knob-caught: ${window}: ${met} sliders, ${carried} carries of a caught knob, ${off.length} of them off`);
      expect(met, 'sliders in sight on the Settings').toBeGreaterThan(0);
      expect(off.slice(0, 40), `${off.length} of ${carried} carries off`).toEqual([]);
    });

    it(`${window}: a tap on the groove at the place of another value, off the knob, sets that value`, { timeout: KNOB_ROAD_MS }, () => {
      const off: string[] = [];
      let tapped = 0;
      const met = sliders(window, (core, row, id) => {
        const steps = stepsOf(row);
        for (let i = 0; i <= steps; i++) {
          for (let j = 0; j <= steps; j++) {
            const { groove } = setTo(core, row, id, i);
            const place = groove.x + (groove.knob ?? 0) / HALF + (j / steps) * (groove.width - (groove.knob ?? 0));
            // Only a place the knob does not stand on is a tap on the groove.
            if (groove.at === undefined || Math.abs(place - groove.at) <= (groove.knob ?? 0) / HALF) continue;
            core.act(id, door.alongOf(groove, place));
            tapped += 1;
            const now = valueOf(core, row);
            if (now !== atShare(row, j / steps)) off.push(`${id}: at ${atShare(row, i / steps)} a tap on the groove at the place of ${atShare(row, j / steps)} sets ${now}`);
          }
        }
      });
      console.log(`knob-caught: ${window}: ${met} sliders, ${tapped} taps on a groove off the knob, ${off.length} of them off`);
      expect(met, 'sliders in sight on the Settings').toBeGreaterThan(0);
      expect(tapped, 'taps on a groove off the knob').toBeGreaterThan(0);
      expect(off.slice(0, 40), `${off.length} of ${tapped} taps off`).toEqual([]);
    });
  }
});
