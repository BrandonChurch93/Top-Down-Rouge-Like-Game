// A FINGER DRAGS A SLIDER THAT LIES IN A LIST (row O1523 of work/OWED.md, its builder's NOT DONE: "Dragging a
// slider's knob by a finger was not built before this rev and is not built by it"; game-plan/GAME-PLAN-settings.md
// l.297, the touch column of the Settings: "drag a slider or tap its groove").
//
// Every slider of the carried files lies in a list (found below, not typed). A finger that lands on a control of
// a list that scrolls waits (src/app/inputs/tap.ts): it may be a tap or the start of a drag of the list. So a
// finger that leaves its landing on a slider says which by the way it leaves: more sideways than up or down, the
// slider is the finger's and follows it, and the list does not move; otherwise the list is dragged as before.
//
// The page's road is src/app/game.ts, a finger on a list. What it asks is held here with no page under it
// (src/app/inputs/lists.ts): `sliderOf` (the groove of the slider a control is), `slides` (the way the finger
// left), `alongOf` (where along the groove the finger is, none to all, never past an end); and the core's own
// press along a slider (src/app/core.ts `act`) under a finger that goes from end to end.
// What the walks found is printed, not typed. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import * as lists from '../../src/app/inputs/lists';
import { settingControl } from '../../src/ui/binders/settings';
import type { Composed, Control, Item } from '../../src/ui/compose';
import { atShare, settingRow, settingRows } from '../../src/ui/settings-rows';
import type { RangeRow } from '../../src/ui/settings-rows';
import showcase from '../../config/showcase.json';
import { composedOf } from '../ui/binders/g2-kit';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { everyElement, layoutsOf, screenFolders } from '../ui/fit/walk';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** This file's own time limits: the walk reads every carried file; the road opens the Settings in every window. */
const SLIDER_FILES_MS = READS_FILES_MS;
const SLIDER_ROAD_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
/** The role of a slider, the schema's word (src/ui/compose.ts `roledPieces`). */
const SLIDER = 'slider';
type Rect = { x: number; y: number; width: number; height: number };
/** The words of this row, read loosely so that this file is red by its expects and not by its types. */
const mine = lists as unknown as {
  sliderOf?: (items: readonly Item[], control: Control) => Rect | null;
  slides?: (dx: number, dy: number) => boolean;
  alongOf?: (groove: Rect, x: number) => number;
  /** A CARRY'S READING (the lead's rule sa99 of Dec 11, 2026, on fault 50, row O3159: a press on the knob keeps the value, so a press and a carry are two readings; tests/app/slider-knob-caught.test.ts). */
  travelOf?: (groove: Rect, x: number) => number;
  carriedFrom?: (items: readonly Item[], control: Control, finger: boolean) => Rect | null;
};
/** The pointer that pressed: a finger, or the mouse. */
const FINGER = true;
const MOUSE = false;
const GEAR = 'settings';
const TAB = 'menu.settings.group_';

describe('a finger drags a slider that lies in a list (O1523)', () => {
  it('the three words are there', { timeout: SLIDER_FILES_MS }, () => {
    expect(mine.sliderOf, 'src/app/inputs/lists.ts gives no `sliderOf`').toBeTypeOf('function');
    expect(mine.slides, 'src/app/inputs/lists.ts gives no `slides`').toBeTypeOf('function');
    expect(mine.alongOf, 'src/app/inputs/lists.ts gives no `alongOf`').toBeTypeOf('function');
  });

  it('in every carried file: each slider in sight is a control with a groove as wide as it, and no other control has one; every slider lies in a list', { timeout: SLIDER_FILES_MS }, () => {
    expect(mine.sliderOf, 'src/app/inputs/lists.ts gives no `sliderOf`').toBeTypeOf('function');
    const screens: Record<string, number> = {};
    const off: string[] = [];
    let files = 0, sliders = 0, inList = 0, listScrolls = 0, listWhole = 0, others = 0, unseen = 0;
    for (const screen of screenFolders()) for (const held of layoutsOf(screen)) {
      const els = everyElement(held.file).filter(({ el }) => el.role === SLIDER);
      if (els.length === 0) continue;
      files += 1;
      screens[screen] = (screens[screen] ?? 0) + 1;
      const out: Composed = composedOf(held.file);
      const names = new Set(els.map(({ el }) => el.name));
      for (const { el, outer } of els) {
        sliders += 1;
        if (outer.some((o) => o.clip === 'y')) inList += 1;
        else off.push(`${screen}/${held.name}: the slider "${el.name}" lies in no list`);
      }
      for (const c of out.controls) {
        const groove = mine.sliderOf!(out.items, c);
        if (!names.has(c.name)) {
          others += 1;
          if (groove !== null) off.push(`${screen}/${held.name}: "${c.name}" is no slider and is given a groove`);
          continue;
        }
        if (c.unseen) { unseen += 1; continue; }
        // A list that scrolls: one with more than its window holds (src/app/game.ts, the finger's road: `over` above none).
        if (c.list !== undefined && out.scrolls.some((sc) => sc.name === c.list && sc.over > 0)) listScrolls += 1;
        else listWhole += 1;
        if (groove === null) { off.push(`${screen}/${held.name}: the slider "${c.name}" is given no groove`); continue; }
        if (Math.abs(groove.x - c.drawn.x) > 1 / HALF || Math.abs(groove.width - c.drawn.width) > 1 / HALF) off.push(`${screen}/${held.name}: the groove of "${c.name}" is not as wide as it`);
      }
    }
    console.log(`slider-drag: ${files} carried files hold a slider (${Object.entries(screens).map(([k, n]) => `${k} ${n}`).join(', ')}): ${sliders} sliders, ${inList} of them in a list; at rest ${listScrolls} stand in sight in a list that scrolls (a finger drags these), ${listWhole} in sight in a list that is whole in its window (a press there acts at the press, as before: no drag), ${unseen} are out of sight; ${others} other controls are given no groove; ${off.length} lines off`);
    expect(files).toBeGreaterThan(0);
    expect(off.slice(0, 40), `${off.length} lines off`).toEqual([]);
  });

  it('the way a finger leaves its landing: more sideways than up or down is the slider\'s, anything else the list\'s; along the groove from none to all and never past an end', { timeout: SLIDER_FILES_MS }, () => {
    expect(mine.slides, 'src/app/inputs/lists.ts gives no `slides`').toBeTypeOf('function');
    expect(mine.alongOf, 'src/app/inputs/lists.ts gives no `alongOf`').toBeTypeOf('function');
    const far = HALF + HALF;
    expect(mine.slides!(far, 1)).toBe(true);
    expect(mine.slides!(-far, 1)).toBe(true);
    expect(mine.slides!(-far, -1)).toBe(true);
    expect(mine.slides!(1, far)).toBe(false);
    expect(mine.slides!(1, -far)).toBe(false);
    // As far each way: the list's, as before this row (a slider is never taken by a finger that may be scrolling).
    expect(mine.slides!(far, far)).toBe(false);
    expect(mine.slides!(0, 0)).toBe(false);
    const groove: Rect = { x: far, y: far, width: far * far, height: far };
    expect(mine.alongOf!(groove, groove.x)).toBe(0);
    expect(mine.alongOf!(groove, groove.x + groove.width)).toBe(1);
    expect(mine.alongOf!(groove, groove.x + groove.width / HALF)).toBe(1 / HALF);
    expect(mine.alongOf!(groove, groove.x - far)).toBe(0);
    expect(mine.alongOf!(groove, groove.x + groove.width + far)).toBe(1);
    // A groove of no width (a slider out of sight) sets nothing new: the none end.
    expect(mine.alongOf!({ ...groove, width: 0 }, groove.x)).toBe(0);
  });

  // A SLIDER IN A LIST THAT IS WHOLE IN ITS WINDOW (the walk above counts them). A finger's press on it does not
  // wait: it acts at the press, as on any control of no list that scrolls (the lead's ruling of Dec 5, 2026, 4:14
  // AM MT: "Outside a scrolling list and with a mouse nothing changes"). So the finger carries the slider from
  // the press on (`carriedFrom`: its groove), and the mouse carries nothing (GAME-PLAN-settings.md l.297 names
  // the drag in the touch column alone). The screens app builder's YES of 3:00 AM MT Dec 10, 2026, for the one
  // line of the general press in src/app/game.ts.
  it('in every carried file: a finger that pressed a slider in sight in a list whole in its window carries it from the press on, by its groove; the mouse carries nothing, and no finger carries a control that is no slider', { timeout: SLIDER_FILES_MS }, () => {
    expect(mine.carriedFrom, 'src/app/inputs/lists.ts gives no `carriedFrom`').toBeTypeOf('function');
    const off: string[] = [];
    let whole = 0, others = 0;
    const held: string[] = [];
    for (const screen of screenFolders()) for (const file of layoutsOf(screen)) {
      const names = new Set(everyElement(file.file).filter(({ el }) => el.role === SLIDER).map(({ el }) => el.name));
      if (names.size === 0) continue;
      const out: Composed = composedOf(file.file);
      for (const c of out.controls) {
        if (c.unseen) continue;
        const at = `${screen}/${file.name}: "${c.name}"`;
        if (mine.carriedFrom!(out.items, c, MOUSE) !== null) off.push(`${at}: the mouse is given a slider to carry`);
        const groove = mine.carriedFrom!(out.items, c, FINGER);
        if (!names.has(c.name)) {
          others += 1;
          if (groove !== null) off.push(`${at} is no slider and a finger is given it to carry`);
          continue;
        }
        if (c.list !== undefined && out.scrolls.some((sc) => sc.name === c.list && sc.over > 0)) continue;
        whole += 1;
        if (held.length === 0) held.push(at);
        if (groove === null) { off.push(`${at}: a finger that pressed it carries nothing`); continue; }
        if (Math.abs(groove.x - c.drawn.x) > 1 / HALF || Math.abs(groove.width - c.drawn.width) > 1 / HALF) off.push(`${at}: the groove carried is not as wide as it`);
        // Carried past each end it stands at the end; under the finger where it pressed, as the press set it.
        if (mine.travelOf!(groove, groove.x - groove.height) !== 0 || mine.travelOf!(groove, groove.x + groove.width + groove.height) !== 1) off.push(`${at}: carried past an end it does not stand at the end`);
        const mid = c.drawn.x + c.drawn.width / HALF;
        if (mine.travelOf!(groove, mid) !== (mid - c.drawn.x) / c.drawn.width) off.push(`${at}: carried to where it was pressed it is not where the press set it`);
      }
    }
    console.log(`slider-drag: ${whole} sliders stand in sight in a list that is whole in its window (the first: ${held[0] ?? 'none'}): a finger that pressed one carries it; ${others} other controls are carried by no finger; ${off.length} lines off`);
    expect(whole, 'sliders in a list whole in its window').toBeGreaterThan(0);
    expect(off.slice(0, 40), `${off.length} lines off`).toEqual([]);
  });

  for (const window of WINDOWS) {
    it(`${window}: on the Settings, a finger carried along each slider in sight from its left end past its right end and back sets every step of its row on the way, stands at the row's ends past the groove's, and moves no list`, { timeout: SLIDER_ROAD_MS }, () => {
      expect(mine.sliderOf, 'src/app/inputs/lists.ts gives no `sliderOf`').toBeTypeOf('function');
      expect(mine.travelOf, 'src/app/inputs/lists.ts gives no `travelOf`').toBeTypeOf('function');
      const core: Core = makeCore(window);
      core.openScreen('title', 'returning_main');
      expect(core.act(GEAR)).toBe('screen');
      const ranges = settingRows().filter((row): row is RangeRow => row.kind === 'range');
      let dragged = 0;
      for (const tab of composed(core).controls.filter((c) => c.id.startsWith(TAB)).map((c) => c.id)) {
        core.act(tab);
        for (const row of ranges) {
          const id = settingControl(row.setting);
          const first = composed(core);
          const c = first.controls.find((k) => k.id === id);
          if (c === undefined || !c.enabled || c.unseen) continue;
          const groove = mine.sliderOf!(first.items, c);
          if (groove === null) continue;
          dragged += 1;
          const before = first.scrolls.map((sc) => [sc.name, sc.at]);
          const seen = new Set<number>();
          // The finger goes a pixel at a time, from a knob's width before the groove to as far past it, and back.
          const from = Math.floor(groove.x - groove.height), to = Math.ceil(groove.x + groove.width + groove.height);
          const way = [...Array.from({ length: to - from + 1 }, (_, i) => from + i), ...Array.from({ length: to - from + 1 }, (_, i) => to - i)];
          for (const x of way) {
            // The groove is read anew at each move, as the page reads the composing that stands.
            const now = composed(core);
            const live = now.controls.find((k) => k.id === id)!;
            const g = mine.sliderOf!(now.items, live)!;
            expect(g, `${id} at x${x}: the slider keeps its groove while it is dragged`).not.toBeNull();
            // TURNED WITH THE CURE OF FAULT 50: a carry is read by `travelOf` (the finger landed before the groove's end, off the knob: nothing caught); `alongOf` is a press's, which keeps the value on the knob.
            const along = mine.travelOf!(g, x);
            core.act(id, along);
            const value = Number(core.store.setting(row.setting));
            expect(value, `${id} at x${x}`).toBe(atShare(row, along));
            seen.add(value);
            if (x <= g.x) expect(value, `${id}: at or before the groove's left end`).toBe(row.least);
            if (x >= g.x + g.width) expect(value, `${id}: at or past the groove's right end`).toBe(row.most);
            expect(now.scrolls.map((sc) => [sc.name, sc.at]), `${id}: no list moved`).toEqual(before);
          }
          // Every step of the row was stood on, where the groove has a pixel for each.
          const steps = Math.round((row.most - row.least) / row.step) + 1;
          if (groove.width >= steps) expect(seen.size, `${id}: ${[...seen].length} of the row's ${steps} steps`).toBe(steps);
          expect(Number(core.store.setting(row.setting)), `${id}: back at its left end`).toBe(row.least);
        }
      }
      console.log(`slider-drag: ${window}: ${dragged} sliders of the Settings carried end to end and back`);
      expect(dragged, 'sliders in sight on the Settings').toBeGreaterThan(0);
      expect(settingRow(ranges[0]!.setting)).not.toBeNull();
    });
  }
});
