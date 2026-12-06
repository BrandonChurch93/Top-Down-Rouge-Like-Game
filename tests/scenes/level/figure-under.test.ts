// A damage figure is kept under the top interface's lower edge (the lead's order of Dec 4, 2026, 9:17 PM MT,
// on the mapper's row O893: "a damage figure that lands under a piece of the top interface is a small fault
// of look ... THE CURE IS YOURS: a figure's place is kept under the top interface's lower edge by the hudTop
// you already read; red first"). The edge is the rules' own: State.view.base.hudTop times the zoom that
// stands, under the view's top (src/sim/rider/index.ts), the one the scene's coming cue is held by. What a
// figure reaches is read here from what is LAID for it, by the painter registered or by the stand-in, never
// from a painter's sums. No number of the game is typed: the windows are config/showcase.json's, the strip is
// the app's own (src/ui/hud-top.ts), the sizes of a figure are the data's (src/app/field-numbers.ts).
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { fieldNumbersPt } from '../../../src/app/field-numbers';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { layItem } from '../../../src/scenes/level/table';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { ANY, unregister } from '../../../src/world/index';
import { installField } from '../../../src/world/marks/index';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import showcase from '../../../config/showcase.json';
import { aspectOf, copy, recorder, windowPx } from './run';

/** A share as the per cent the Text size is asked in (a unit, no number of the game). */
const PER_CENT = 100;
/** The judged windows of config/showcase.json, by their keys. */
const JUDGED = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e) => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1])
  .map((e) => e[0]);
/** How near two lengths in L are one (a rounding of the sums, no number of the game). */
const NEAR = 9;
/** The test's own two zooms: the plain view and one drawn in (no number of the game). */
const ZOOMS = [1, 1.125] as const;
/** More than one window is judged. */
const WINDOWS_FLOOR = 1;
/**
 * A test of this file lays a model's lists by hand and, in its second half, reads the committed pack: the
 * machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number
 * of its own). No number of the game.
 */
const TEST_MS = 60_000;

/** A window as the app hands it to the scene (src/app/game.ts: resize(width, height, deviceScale, fieldNumbersPt)). */
function screenOf(key: string): { widthPt: number; heightPt: number; pts: { big: number; plain: number }; share: number } {
  const win = referenceWindow(key, windowPx(key));
  return {
    widthPt: win.width / win.deviceScale,
    heightPt: win.height / win.deviceScale,
    pts: fieldNumbersPt(layoutWindow(win)),
    share: hudTopShareOf(win, textScales()[0]! * PER_CENT),
  };
}

/** One point of the screen in L, as the view sums it at a picture (view.ts, lay: the larger scale holds). */
const pointL = (v: State['view'], s: { widthPt: number; heightPt: number }): number => 1 / Math.max(s.widthPt / v.w, s.heightPt / v.h);

/** The highest reach of what is laid for a figure, as y on the ground (y runs down): the least y of its parts. */
function topOf(item: DrawItem, point: number, pts: { big: number; plain: number } | null): number {
  const rec = recorder();
  const sink = pts ? { ...rec.sink, pointL: point, numbersPt: pts } : rec.sink;
  layItem(item, sink);
  expect(rec.parts.length + rec.pictures.length).toBeGreaterThan(0);
  let top = Infinity;
  // A picture's top lies its anchor's share of its height over the anchor (the middle where none is handed).
  for (const p of rec.pictures) {
    const share = p.ay ?? 0.5;
    top = Math.min(top, p.y - Math.abs(p.sy) * (p.sy < 0 ? 1 - share : share));
  }
  // A stand-in's digit is a box one tall about its middle (shapes.ts, "A digit in a box 1 tall").
  for (const p of rec.parts) top = Math.min(top, p.y - Math.abs(p.sy) / 2);
  return top;
}

/** The demo state of a window with its strip, at a zoom, and one body put by its feet's place. */
function scene(key: string, zoom: number, strip: boolean): { state: State; s: ReturnType<typeof screenOf>; edge: number; body: Enemy } {
  const s = screenOf(key);
  const state = demoScene(aspectOf(key)).state;
  const v = state.view;
  v.base.hudTop = strip ? v.base.h * s.share : 0;
  v.zoom = zoom;
  v.w = v.base.w * zoom;
  v.h = v.base.h * zoom;
  const body = state.enemies.find((e) => !e.gone && e.form === 'regular')!;
  return { state, s, edge: v.y - v.h / 2 + v.base.hudTop * zoom, body };
}

/** A crit: a hit that is numbered in every word of damage_numbers but `off` (kinds.ts, hitNumbered, isBigHit). */
const hitOn = (state: State, e: Enemy): SimEvent => ({ type: 'enemyHit', tick: state.clock.tick, id: e.id, weapon: state.meta.start.loadout.starter, amount: e.maxHp / 2, crit: true, pos: { ...e.pos } });
const figureOf = (model: SceneModel, state: State, alpha = 0): DrawItem | undefined => copy(model.list(state, alpha)).find((o) => o.kind === 'number');

/** A model told the window, with one hit on the body where it stands; the figure through its whole life. */
function ride(key: string, zoom: number, strip: boolean, y: (edge: number, v: State['view'], r: number) => number, told = true): { tops: number[]; free: number[]; ys: number[]; hitY: number; edge: number; x: number; hitX: number } {
  const { state, s, edge, body } = scene(key, zoom, strip);
  const v = state.view;
  body.pos = { x: v.x, y: y(edge, v, body.radius) };
  body.prev = { ...body.pos };
  const model = new SceneModel();
  if (told) model.setScreen(s.widthPt, s.heightPt, s.pts);
  model.tick(state, [hitOn(state, body)]);
  const tops: number[] = [], free: number[] = [], ys: number[] = [];
  let x = NaN;
  const point = told ? pointL(v, s) : 0;
  const pts = told ? s.pts : null;
  for (let k = 0; k < ticksOf(LIFE_S.number); k++) {
    const item = figureOf(model, state);
    if (!item) break;
    x = item.x;
    ys.push(item.y);
    tops.push(topOf(item, point, pts));
    // The same figure laid at the blow's own place: where it would reach were it not kept.
    free.push(topOf({ ...item, y: body.pos.y }, point, pts));
    state.clock.tick++;
    model.tick(state, []);
  }
  return { tops, free, ys, hitY: body.pos.y, edge, x, hitX: body.pos.x };
}

/** One figure of the first judged window, laid as the picture lays it: who lays it is read from what comes. */
function laidOnce(): ReturnType<typeof recorder> {
  const got = scene(JUDGED[0]!, ZOOMS[0], true);
  const model = new SceneModel();
  model.setScreen(got.s.widthPt, got.s.heightPt, got.s.pts);
  model.tick(got.state, [hitOn(got.state, got.body)]);
  const item = figureOf(model, got.state)!;
  const rec = recorder();
  layItem(item, { ...rec.sink, pointL: pointL(got.state.view, got.s), numbersPt: got.s.pts });
  return rec;
}

/** The cases, the same whoever lays the figure. */
function cases(): void {
  it('has the judged windows, each with a strip of the app\'s own and the data\'s two sizes', () => {
    expect(JUDGED.length).toBeGreaterThan(WINDOWS_FLOOR);
    for (const key of JUDGED) {
      const s = screenOf(key);
      expect(s.share).toBeGreaterThan(0);
      expect(s.share).toBeLessThan(1);
      expect(s.pts.big).toBeGreaterThan(0);
      expect(s.pts.plain).toBeGreaterThan(0);
    }
  }, TEST_MS);

  it('RED CONTROL: a hit on a body whose feet stand right under the strip would lay its figure over the edge, in every window and at both zooms', () => {
    for (const key of JUDGED) for (const zoom of ZOOMS) {
      const got = ride(key, zoom, true, (edge, _v, r) => edge + r);
      expect(got.free.length).toBeGreaterThan(1);
      for (const top of got.free) expect(top).toBeLessThan(got.edge);
    }
  }, TEST_MS);

  it('keeps the whole figure at or under the edge at every tick of its life, and no lower than the edge asks', () => {
    for (const key of JUDGED) for (const zoom of ZOOMS) {
      const got = ride(key, zoom, true, (edge, _v, r) => edge + r);
      expect(got.tops.length).toBe(got.free.length);
      for (const top of got.tops) expect(top).toBeCloseTo(got.edge, NEAR);
      // It is moved down and never sideways.
      expect(got.x).toBe(got.hitX);
      for (const y of got.ys) expect(y).toBeGreaterThan(got.hitY);
    }
  }, TEST_MS);

  it('keeps a figure of a body that stands behind the strip, inside the view', () => {
    for (const key of JUDGED) {
      const got = ride(key, ZOOMS[0], true, (edge, v) => (edge + (v.y - v.h / 2)) / 2);
      expect(got.tops.length).toBeGreaterThan(1);
      for (const top of got.tops) expect(top).toBeCloseTo(got.edge, NEAR);
    }
  }, TEST_MS);

  it('leaves a figure where the blow landed when the whole of it stands under the edge', () => {
    for (const key of JUDGED) for (const zoom of ZOOMS) {
      const got = ride(key, zoom, true, (_edge, v) => v.y);
      expect(got.tops.length).toBeGreaterThan(1);
      for (const top of got.tops) expect(top).toBeGreaterThan(got.edge);
      for (const y of got.ys) expect(y).toBe(got.hitY);
    }
  }, TEST_MS);

  it('keeps a figure that rises to the edge only from the tick it reaches it', () => {
    for (const key of JUDGED) {
      // The body is put so that the figure starts under the edge and ends over it: by its own reach at its first and last tick.
      const low = ride(key, ZOOMS[0], true, (_edge, v) => v.y);
      const first = low.hitY - low.free[0]!;
      const last = low.hitY - low.free[low.free.length - 1]!;
      expect(last).toBeGreaterThan(first);
      const got = ride(key, ZOOMS[0], true, (edge) => edge + (first + last) / 2);
      expect(got.ys[0]).toBe(got.hitY);
      expect(got.tops[0]!).toBeGreaterThan(got.edge);
      const end = got.tops.length - 1;
      expect(got.ys[end]!).toBeGreaterThan(got.hitY);
      expect(got.tops[end]!).toBeCloseTo(got.edge, NEAR);
      for (let k = 0; k <= end; k++) expect(got.tops[k]!).toBeCloseTo(Math.max(got.free[k]!, got.edge), NEAR);
    }
  }, TEST_MS);

  it('leaves alone a figure of a blow that landed over the view\'s top: it is not drawn down into the view', () => {
    for (const key of JUDGED) {
      const got = ride(key, ZOOMS[0], true, (_edge, v, r) => v.y - v.h / 2 - r);
      expect(got.ys.length).toBeGreaterThan(1);
      for (const y of got.ys) expect(y).toBe(got.hitY);
    }
  }, TEST_MS);

  it('with no strip the edge is the view\'s own top: a figure of a blow inside the view is kept inside it', () => {
    for (const key of JUDGED) {
      const got = ride(key, ZOOMS[0], false, (edge, _v, r) => edge + r);
      expect(got.free.some((top) => top < got.edge)).toBe(true);
      for (let k = 0; k < got.tops.length; k++) expect(got.tops[k]!).toBeCloseTo(Math.max(got.free[k]!, got.edge), NEAR);
    }
  }, TEST_MS);

  it('keeps it too in a model that was told no window (a list drawn for no screen), by what is laid for no screen', () => {
    const key = JUDGED[0]!;
    const got = ride(key, ZOOMS[0], true, (edge, _v, r) => edge + r, false);
    expect(got.free.length).toBeGreaterThan(1);
    for (const top of got.free) expect(top).toBeLessThan(got.edge);
    for (const top of got.tops) expect(top).toBeCloseTo(got.edge, NEAR);
  }, TEST_MS);
}

describe('a damage figure is kept under the top interface\'s lower edge (O893): laid by the stand-in', () => {
  it('the figure is laid as shapes of the stand-in, no picture of a pack', () => {
    const rec = laidOnce();
    expect(rec.parts.length).toBeGreaterThan(0);
    expect(rec.pictures.length).toBe(0);
  }, TEST_MS);
  cases();
});

describe('a damage figure is kept under the top interface\'s lower edge (O893): laid by the field\'s painter of the committed pack', () => {
  const COMMON: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  beforeAll(() => {
    hold(COMMON);
    expect(installField()).toBe(true);
  });
  afterAll(() => {
    unregister('number', ANY, ANY);
    unregister('health', ANY, ANY);
    drop(COMMON);
  });

  it('the figure is laid as pictures of the pack, no shape of the stand-in', () => {
    const rec = laidOnce();
    expect(rec.pictures.length).toBeGreaterThan(0);
    expect(rec.parts.length).toBe(0);
  }, TEST_MS);
  cases();
});
