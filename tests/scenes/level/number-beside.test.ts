// A DAMAGE NUMBER THE TOP STRIP PUSHES DOWN GOES BESIDE ITS BODY'S HEALTH MARK, NEVER ONTO IT (the mapper's
// row O1633; the lead's ruling of Dec 5, 2026, 12:21 PM MT: "where the top strip pushes it down it goes
// beside the pill, never onto it; listed last as today"). A number is kept under the top interface's lower
// edge (figure-under.test.ts, O893); over a body with a health mark that stands close under the edge the
// push brought the number down onto the mark. What is laid for the number and for the mark is read here
// from the parts that are LAID, by the painter registered or by the stand-in, never from a painter's sums.
// No number of the game is typed: the window is config/showcase.json's, the strip is the app's own
// (src/ui/hud-top.ts), the sizes of a figure are the data's (src/app/field-numbers.ts).
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { fieldNumbersPt } from '../../../src/app/field-numbers';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FORMS_WITH_HEALTH } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { layItem } from '../../../src/scenes/level/table';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { ANY, unregister } from '../../../src/world/index';
import { installField } from '../../../src/world/marks/index';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';

/** A test's own limit: a demo state and its lists laid by hand, nothing rides the loop. */
const TEST_MS = 60_000;
/** A share as the per cent the Text size is asked in (a unit, no number of the game). */
const PER_CENT = 100;
/** How near two lengths in L are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;
/** The stand-in's shapes that are one wide and one tall about their middle (shapes.ts); every other is of radius 1. */
const HALF_SHAPES = /^(box|d[0-9])$/;

interface Box { x0: number; y0: number; x1: number; y1: number }

/** The box about everything laid for an item, in L on the ground (y runs down). */
function laid(item: DrawItem, point: number, pts: { big: number; plain: number }): Box {
  const rec = recorder();
  layItem(item, { ...rec.sink, pointL: point, numbersPt: pts });
  expect(rec.parts.length + rec.pictures.length).toBeGreaterThan(0);
  const b: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const take = (x0: number, y0: number, x1: number, y1: number): void => {
    b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.x1 = Math.max(b.x1, x1); b.y1 = Math.max(b.y1, y1);
  };
  for (const p of rec.pictures) {
    const ax = p.ax ?? 0.5;
    const ay = p.ay ?? 0.5;
    const x0 = p.x - Math.abs(p.sx) * (p.sx < 0 ? 1 - ax : ax);
    const y0 = p.y - Math.abs(p.sy) * (p.sy < 0 ? 1 - ay : ay);
    take(x0, y0, x0 + Math.abs(p.sx), y0 + Math.abs(p.sy));
  }
  for (const p of rec.parts) {
    const k = HALF_SHAPES.test(p.shape) ? 0.5 : 1;
    take(p.x - Math.abs(p.sx) * k, p.y - Math.abs(p.sy) * k, p.x + Math.abs(p.sx) * k, p.y + Math.abs(p.sy) * k);
  }
  return b;
}

const meet = (a: Box, b: Box): boolean => a.x0 < b.x1 - NEAR && b.x0 < a.x1 - NEAR && a.y0 < b.y1 - NEAR && b.y0 < a.y1 - NEAR;

/** A crit: a hit that is numbered in every word of damage_numbers but `off` (kinds.ts, hitNumbered). */
const hitOn = (state: State, e: Enemy): SimEvent => ({ type: 'enemyHit', tick: state.clock.tick, id: e.id, weapon: state.meta.start.loadout.starter, amount: e.maxHp / 4, crit: true, pos: { ...e.pos } });

interface Ride { met: number; pushed: number; overEdge: number; aside: number; pictures: number; inView: boolean }

/**
 * A body with a health mark stands `under` of its own radius under the strip's edge (its feet's place), in
 * the view's middle from left to right, and is hit once; the number through its whole life.
 */
function ride(key: string, under: number): Ride {
  const win = referenceWindow(key, windowPx(key));
  const pts = fieldNumbersPt(layoutWindow(win));
  const state = demoScene(aspectOf(key)).state;
  const v = state.view;
  v.base.hudTop = v.base.h * hudTopShareOf(win, textScales()[0]! * PER_CENT);
  const edge = v.y - v.h / 2 + v.base.hudTop * v.zoom;
  const body = state.enemies.find((e) => !e.gone && FORMS_WITH_HEALTH.includes(e.form))!;
  // Alone about its place: no other body's mark is in the reckoning.
  state.enemies = [body];
  body.pos = { x: v.x, y: edge + body.radius * under };
  body.prev = { ...body.pos };
  const model = new SceneModel();
  const widthPt = win.width / win.deviceScale;
  model.setScreen(widthPt, win.height / win.deviceScale, pts);
  model.tick(state, [hitOn(state, body)]);
  // One point of the screen in L, as the view sums it at a picture (view.ts, lay: the larger scale holds).
  const point = 1 / Math.max(widthPt / v.w, win.height / win.deviceScale / v.h);
  const out: Ride = { met: 0, pushed: 0, overEdge: 0, aside: 0, pictures: 0, inView: true };
  for (let k = 0; k < ticksOf(LIFE_S.number); k++) {
    const items = copy(model.list(state, 0));
    const number = items.find((o) => o.kind === 'number');
    if (!number) break;
    const mark = items.find((o) => o.kind === 'health' && o.id === body.id)!;
    const n = laid(number, point, pts);
    const m = laid(mark, point, pts);
    out.pictures++;
    if (meet(n, m)) out.met++;
    if (n.y0 < edge - NEAR) out.overEdge++;
    if (number.y > body.pos.y + NEAR) out.pushed++;
    if (Math.abs(number.x - body.pos.x) > NEAR) out.aside++;
    if (n.x0 < v.x - v.w / 2 || n.x1 > v.x + v.w / 2) out.inView = false;
    state.clock.tick++;
    model.tick(state, []);
  }
  return out;
}

/** The test's own places of the body under the edge, in its radii: three close under it, and one far under it (no number of the game). */
const CLOSE = [1, 2, 3] as const;
const FAR = 12;

/** The cases, the same whoever lays the number and the mark. */
function cases(): void {
  it('RED CONTROL: far under the strip nothing is pushed: the number stands over the mark, over the body\'s place, and never meets the mark', () => {
    for (const key of PHASE_1_WINDOWS) {
      const r = ride(key, FAR);
      expect(r.pictures, key).toBeGreaterThan(1);
      expect([r.pushed, r.aside, r.met, r.overEdge], key).toEqual([0, 0, 0, 0]);
    }
  }, TEST_MS);

  it('CLOSE UNDER THE STRIP: the number NEVER MEETS ITS BODY\'S HEALTH MARK, is pushed down and never over the edge, stands inside the view, and never steps sideways in the middle of its life', () => {
    for (const key of PHASE_1_WINDOWS) {
      let beside = 0;
      for (const under of CLOSE) {
        const r = ride(key, under);
        const at = `${key}, ${under} radii under the edge`;
        expect(r.pictures, at).toBeGreaterThan(1);
        expect(r.met, at).toBe(0);
        expect(r.pushed, at).toBeGreaterThan(0);
        expect(r.overEdge, at).toBe(0);
        expect(r.inView, at).toBe(true);
        // Beside the mark from its first picture to its last, or over its body from the first to the last.
        expect([0, r.pictures], at).toContain(r.aside);
        if (r.aside > 0) beside++;
      }
      // The cases are no empty proof: in every window one of them at least sets the number beside the mark.
      expect(beside, key).toBeGreaterThan(0);
    }
  }, TEST_MS);

  it('a mark that lies wholly behind the strip is met by nothing: the number of a body whose place is at the edge is pushed down and stays over its body', () => {
    for (const key of PHASE_1_WINDOWS) {
      const r = ride(key, 0);
      expect(r.pictures, key).toBeGreaterThan(1);
      expect(r.pushed, key).toBe(r.pictures);
      expect([r.aside, r.met, r.overEdge], key).toEqual([0, 0, 0]);
    }
  }, TEST_MS);
}

describe('a number the top strip pushes down goes beside its body\'s health mark (O1633): laid by the stand-in', () => {
  cases();
});

describe('a number the top strip pushes down goes beside its body\'s health mark (O1633): laid by the field\'s painter of the committed pack', () => {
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
  it('keeps a HUD-displaced regular hit off the neighbouring crit and both painted bars', () => {
    const key = 'wide';
    const win = referenceWindow(key, windowPx(key));
    const pts = fieldNumbersPt(layoutWindow(win));
    const { state } = demoScene(aspectOf(key));
    const v = state.view;
    v.base.hudTop = v.base.h * hudTopShareOf(win, textScales()[0]! * PER_CENT);
    const edge = v.y - v.h / 2 + v.base.hudTop * v.zoom;
    const point = win.deviceScale / Math.max(win.width / v.w, win.height / v.h);
    const body = state.enemies.find(e => !e.gone && FORMS_WITH_HEALTH.includes(e.form))!;
    body.form = 'elite';
    body.pos = { x: v.x, y: v.y };
    body.prev = { ...body.pos };
    state.enemies = [body];
    const model = new SceneModel();
    model.setScreen(win.width / win.deviceScale, win.height / win.deviceScale, pts);
    model.setDamageNumbers('all');
    model.tick(state, []);
    const bar = laid(model.list(state, 0).find(o => o.kind === 'health' && o.id === body.id)!, point, pts);
    const lift = body.pos.y - bar.y0;
    const other = structuredClone(body);
    other.id++;
    body.pos.y = edge + lift;
    other.pos = { x: body.pos.x + (bar.x1 - bar.x0) * .75, y: body.pos.y + pts.big * point * 1.5 };
    body.prev = { ...body.pos };
    other.prev = { ...other.pos };
    state.enemies.push(other);
    state.clock.tick++;
    const plain = { ...hitOn(state, body), crit: false, amount: 28 };
    model.tick(state, [{ ...hitOn(state, other), amount: 43 } as SimEvent, plain]);
    const items = model.list(state, 0);
    const hits = items.filter(o => o.kind === 'number');
    expect(hits).toHaveLength(2);
    const shifted = hits.find(o => o.value === 28)!;
    expect(shifted.x).toBeLessThan(body.pos.x);
    const box = laid(shifted, point, pts);
    expect(box.y0).toBeGreaterThanOrEqual(edge - NEAR);
    for (const o of items) if (o !== shifted && (o.kind === 'number' || o.kind === 'health')) {
      expect(meet(box, laid(o, point, pts))).toBe(false);
    }
  });
  cases();
});
