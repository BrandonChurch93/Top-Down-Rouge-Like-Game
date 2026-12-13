// A damage figure is kept under a box the app names as covered (the lead's sc167 of Dec 10, 2026, 4:45 AM
// MT, point 1, on the mapper's row O893: "whether the damage figures hold can read the banners foot on the
// draw side for those three seconds without a number of the rules moving"; the screens' app builder's offer
// of 4:50 AM MT: an optional door `setCovered?(boxes: readonly Rect[] | null)` in window px; the scene's
// builder's YES of 5:02 AM MT). The box is the app's (the boss warning's banner while it shows); here it is
// the test's own, in shares of the window. The figure is moved down by what it lacks, never sideways, as it
// is under the strip (tests/scenes/level/figure-under.test.ts). No number of the game is typed: the windows
// are config/showcase.json's, the strip is the app's own, the sizes of a figure are the data's.
import { describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { fieldNumbersPt } from '../../../src/app/field-numbers';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { layItem } from '../../../src/scenes/level/table';
import { hudTopShareOf } from '../../../src/ui/hud-top';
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
/** The test's own box, in shares of the window: across its middle half, an eighth of its height, its top at the strip's foot. */
const BOX = { left: 1 / 4, right: 3 / 4, tall: 1 / 8 } as const;
/** Where the test's body stands that is beside the box: a share of the window's width from its left. */
const BESIDE = 1 / 16;
/** The test's second count of pixels in a point (no number of the game). */
const PX_PER_PT = 2;
/** The machine's time for a test of this file (a named number of its own; no number of the game). */
const TEST_MS = 60_000;

/** A box as the contract's door names it (src/contracts/level-scene.ts at the contract builder's head 296899ab, l.160 to l.163): its top left, `w` and `h` its size. */
interface Rect { x: number; y: number; w: number; h: number }
/** The door as the model is asked to hold it (the app's word; the view hands it on). */
type Covers = { setCovered(boxes: readonly Rect[] | null): void };

function screenOf(key: string): { widthPt: number; heightPt: number; pts: { big: number; plain: number }; share: number } {
  const win = referenceWindow(key, windowPx(key));
  return {
    widthPt: win.width / win.deviceScale,
    heightPt: win.height / win.deviceScale,
    pts: fieldNumbersPt(layoutWindow(win)),
    share: hudTopShareOf(win, textScales()[0]! * PER_CENT),
  };
}
type Screen = ReturnType<typeof screenOf>;

/** One point of the screen in L, as the view sums it at a picture (the larger scale holds). */
const pointL = (v: State['view'], s: Screen): number => 1 / Math.max(s.widthPt / v.w, s.heightPt / v.h);

/** The test's box in pixels of the window, `pxPerPt` to a point. */
const boxPx = (s: Screen, pxPerPt: number): Rect => ({
  x: s.widthPt * BOX.left * pxPerPt,
  y: s.heightPt * s.share * pxPerPt,
  w: s.widthPt * (BOX.right - BOX.left) * pxPerPt,
  h: s.heightPt * BOX.tall * pxPerPt,
});

/** The highest reach of what is laid for a figure, as y on the ground (y runs down). */
function topOf(item: DrawItem, point: number, pts: { big: number; plain: number }): number {
  const rec = recorder();
  layItem(item, { ...rec.sink, pointL: point, numbersPt: pts });
  expect(rec.parts.length + rec.pictures.length).toBeGreaterThan(0);
  let top = Infinity;
  for (const p of rec.pictures) {
    const share = p.ay ?? 0.5;
    top = Math.min(top, p.y - Math.abs(p.sy) * (p.sy < 0 ? 1 - share : share));
  }
  for (const p of rec.parts) top = Math.min(top, p.y - Math.abs(p.sy) / 2);
  return top;
}

const hitOn = (state: State, e: Enemy): SimEvent => ({ type: 'enemyHit', tick: state.clock.tick, id: e.id, weapon: state.meta.start.loadout.starter, amount: e.maxHp / 2, crit: true, pos: { ...e.pos } });
const figureOf = (model: SceneModel, state: State): DrawItem | undefined => copy(model.list(state, 0)).find((o) => o.kind === 'number');

/**
 * One hit on a body of the demo state through the figure's whole life. `across`: where the body stands, a
 * share of the window's width from its left. `down`: its feet's place, from the box's top and foot on the
 * ground and its radius. `word`: what the model is told of the box (`undefined`: nothing; never called).
 */
function ride(key: string, across: number, down: (top: number, foot: number, r: number, v: State['view']) => number, word: 'none' | 'box' | 'box then null' | 'box then the page moves its own', pxPerPt = 1): { tops: number[]; ys: number[]; xs: number[]; hitX: number; top: number; foot: number } {
  const s = screenOf(key);
  const state = demoScene(aspectOf(key)).state;
  const v = state.view;
  v.base.hudTop = v.base.h * s.share;
  const point = pointL(v, s);
  const box = boxPx(s, 1);
  const top = v.y + (box.y - s.heightPt / 2) * point;
  const foot = v.y + (box.y + box.h - s.heightPt / 2) * point;
  const body = state.enemies.find((e) => !e.gone && e.form === 'regular')!;
  body.pos = { x: v.x + (across - 1 / 2) * s.widthPt * point, y: down(top, foot, body.radius, v) };
  body.prev = { ...body.pos };
  const model = new SceneModel();
  model.setScreen(s.widthPt, s.heightPt, s.pts, pxPerPt);
  const door = model as unknown as Covers;
  const told = [boxPx(s, pxPerPt)];
  if (word !== 'none') door.setCovered(told);
  // The page's list is its own: it empties its box and its list after the telling.
  if (word === 'box then the page moves its own') {
    told[0]!.w = 0;
    told[0]!.h = 0;
    told.length = 0;
  }
  if (word === 'box then null') door.setCovered(null);
  model.tick(state, [hitOn(state, body)]);
  const tops: number[] = [], ys: number[] = [], xs: number[] = [];
  for (let k = 0; k < ticksOf(LIFE_S.number); k++) {
    const item = figureOf(model, state);
    if (!item) break;
    xs.push(item.x);
    ys.push(item.y);
    tops.push(topOf(item, point, s.pts));
    state.clock.tick++;
    model.tick(state, []);
  }
  return { tops, ys, xs, hitX: body.pos.x, top, foot };
}

/** Feet in the box's middle: the figure as laid lies in the box. */
const inBox = (top: number, foot: number): number => (top + foot) / 2;
/** Feet far under the box's foot: a quarter of the view. */
const farUnder = (_top: number, foot: number, _r: number, v: State['view']): number => foot + v.h / 4;

describe('a damage figure is kept under a box the app names as covered (O893, the boss warning\'s banner)', () => {
  it('RED CONTROL: with no word of a box, the figure of a body that stands in the box lies over the box\'s foot, in every judged window', () => {
    expect(JUDGED.length).toBeGreaterThan(1);
    for (const key of JUDGED) {
      const got = ride(key, 1 / 2, inBox, 'none');
      expect(got.tops.length).toBeGreaterThan(1);
      for (const t of got.tops) expect(t).toBeLessThan(got.foot);
    }
  }, TEST_MS);

  it('keeps the whole figure at the box\'s foot at every tick of its life, moved down and never sideways', () => {
    for (const key of JUDGED) {
      const got = ride(key, 1 / 2, inBox, 'box');
      expect(got.tops.length).toBeGreaterThan(1);
      for (const t of got.tops) expect(t).toBeCloseTo(got.foot, NEAR);
      for (const x of got.xs) expect(x).toBe(got.hitX);
    }
  }, TEST_MS);

  it("copies what it keeps (the contract's line: 'The lists are the page's own: the scene copies what it keeps'): the page empties its box and its list after the telling, and the figure is kept as before", () => {
    for (const key of JUDGED) {
      const got = ride(key, 1 / 2, inBox, 'box then the page moves its own');
      expect(got.tops.length).toBeGreaterThan(1);
      for (const t of got.tops) expect(t).toBeCloseTo(got.foot, NEAR);
    }
  }, TEST_MS);

  it('reads the box in pixels of the window: the same box at two pixels to a point keeps the figure at the same places', () => {
    for (const key of JUDGED) {
      const one = ride(key, 1 / 2, inBox, 'box');
      const two = ride(key, 1 / 2, inBox, 'box', PX_PER_PT);
      expect(two.ys.length).toBe(one.ys.length);
      for (let i = 0; i < one.ys.length; i++) expect(two.ys[i]).toBeCloseTo(one.ys[i]!, NEAR);
      for (const t of two.tops) expect(t).toBeCloseTo(two.foot, NEAR);
    }
  }, TEST_MS);

  it('leaves a figure beside the box, and one wholly under its foot, where they lie with no word', () => {
    for (const key of JUDGED) {
      for (const [across, down] of [[BESIDE, inBox], [1 / 2, farUnder]] as const) {
        const plain = ride(key, across, down, 'none');
        const told = ride(key, across, down, 'box');
        expect(plain.ys.length).toBeGreaterThan(1);
        expect(told.ys).toEqual(plain.ys);
        expect(told.xs).toEqual(plain.xs);
      }
      // The one under the foot is under it from its first picture to its last.
      for (const t of ride(key, 1 / 2, farUnder, 'none').tops) expect(t).toBeGreaterThan(ride(key, 1 / 2, farUnder, 'none').foot);
    }
  }, TEST_MS);

  it('lets the figure go again when the app names no box (null)', () => {
    for (const key of JUDGED) {
      const plain = ride(key, 1 / 2, inBox, 'none');
      const freed = ride(key, 1 / 2, inBox, 'box then null');
      expect(freed.ys).toEqual(plain.ys);
    }
  }, TEST_MS);
});
