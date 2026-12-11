// THE THAW ON THE SCENE'S OWN ITEM (the lead's bod162, Dec 9, 2026, 9:12 PM MT: "YOURS NOW: your painters
// answer to that look, a failing test first"; kit/REQUESTS.md R211; kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md
// l.23). The item is the scene's (src/scenes/level/model.ts, read here and never written): `status`, `thawed`,
// after a living body and its marks, for thawTimes().ticks ticks, at the place the ice stood. What is held here:
// the scene's item, laid by the painters the register answers (index.ts, installBodies), draws what the row's own
// item draws (tests/world/bodies/thaw.test.ts holds that picture piece by piece): the fallen pieces where the
// ice stood while the body walks on, the plain fade under Reduce Motion, nothing after the thaw's ticks.
// RED on a tree whose scene lists no such item. No number of the game is typed: the test's own counts are named.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG, lookFor, register, unregister } from '../../../src/world/index';
import { PAINTED, installBodies } from '../../../src/world/bodies/index';
import { GLASS, THAW, THAWED_ITEM } from '../../../src/world/bodies/ice';
import { thawTimes } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { aspectOf } from '../../scenes/level/run';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** The ticks a hold of the test lasts, how far the freed body walks a tick (a share of its radius), a share of a tick: the test's own. */
const HOLD = 3;
const WALK = 0.25;
const HALF = 0.5;
const LIFE = thawTimes().ticks;
const ICE_PART = `${GLASS.part}/`;
/** The frames of a body: 1 L by 2 L on the ground, the anchor at the middle of the foot line (thaw.test.ts). */
const BODY = { wL: 1, hL: 2, ax: 0.5, ay: 1 };
const CUT = JSON.parse(readFileSync(resolve('assets-src/body-ice/pieces/index.json'), 'utf8')) as Record<string, { box: [number, number, number, number] }>;
const PX = 100;
const withIce: FrameBook = (name) => {
  if (!name.startsWith(ICE_PART)) return BODY;
  const cut = CUT[name.slice(ICE_PART.length)];
  return cut ? { wL: cut.box[2] / PX, hL: cut.box[3] / PX, ax: 0.5, ay: 1 } : null;
};
const FALLEN = [THAW.heap, THAW.chunk].map((n) => `${ICE_PART}${n}`);
const HELD = [...GLASS.behind, GLASS.row, ...GLASS.panes].map((n) => `${ICE_PART}${n}`);

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
function sinkAt(now: number): { pics: Pic[]; shapes: number; sink: WorldSink } {
  const out = { pics: [] as Pic[], shapes: 0, sink: null as unknown as WorldSink };
  out.sink = {
    now,
    add: () => { out.shapes++; },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { out.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
  } as WorldSink;
  return out;
}

const lines: [WorldItem['kind'], string, string][] = [];
function paintBodies(): void {
  installBodies({ paint: (_pack, kind, look, form, painter) => { register(kind, look, form, painter); lines.push([kind, look, form]); }, frameInfo: withIce });
}
afterEach(() => {
  for (const l of lines.splice(0)) unregister(...l);
});

interface Bed { state: State; model: SceneModel; body: Enemy }
function bed(): Bed {
  const dev = demoScene(aspectOf('wide'));
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  const body = dev.state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0 && e.act === undefined && PAINTED.some((p) => p.id === e.body && p.forms.includes('regular')));
  if (!body) throw new Error('the demo state holds no free painted regular');
  return { state: dev.state, model, body };
}
function freeze(e: Enemy, until: number): void {
  e.stunUntil = until;
  e.shown = [STATUS_FROZEN];
  e.prev = { ...e.pos };
}
function walk(e: Enemy): void {
  e.prev = { ...e.pos };
  e.pos = { x: e.pos.x + e.radius * WALK, y: e.pos.y };
}
function free(e: Enemy, state: State): void {
  e.stunUntil = state.clock.tick;
  delete e.shown;
  walk(e);
}
/** One tick on, and the scene's items of the one body at the share `a` of it, copied, in the scene's order. */
function step(b: Bed, at: () => void, a = 0): WorldItem[] {
  b.state.clock.tick++;
  at();
  b.model.tick(b.state, []);
  return b.model.list(b.state, a).filter((it) => it.id === b.body.id && (it.kind === 'enemy' || it.kind === 'status')).map((it) => ({ ...it }) as WorldItem);
}
/** The hold ridden to its last held tick; that picture's items. */
function held(b: Bed): WorldItem[] {
  const until = b.state.clock.tick + 1 + HOLD;
  let list: WorldItem[] = [];
  for (let i = 0; i < HOLD; i++) list = step(b, () => freeze(b.body, until));
  return list;
}
/** What the register's painters lay of these items at `now`, in their order; the items no painter answers are passed, as the scene passes them to its stand-in. */
function laid(items: readonly WorldItem[], now: number): { pics: Pic[]; shapes: number } {
  const s = sinkAt(now);
  for (const it of items) lookFor(it.kind, it.look, it.form)?.(it, s.sink);
  return { pics: s.pics, shapes: s.shapes };
}
const thawOf = (items: readonly WorldItem[]): WorldItem | undefined => items.find((it) => it.kind === THAWED_ITEM.kind && it.look === THAWED_ITEM.look);
const bodyOf = (items: readonly WorldItem[]): WorldItem => items.find((it) => it.kind === 'enemy')!;
/** The row's own item (ice.ts, THAWED_ITEM's lines), made by hand of the body's item: the ice stood at `stood`, `t` of the thaw is spent. */
const rowItem = (body: WorldItem, stood: { x: number; y: number }, radius: number, t: number, reduce: boolean): WorldItem => ({
  ...body, kind: THAWED_ITEM.kind, look: THAWED_ITEM.look, form: THAWED_ITEM.form, x: stood.x, y: stood.y, x2: body.x, y2: body.y, size: radius, t, flags: body.flags | (reduce ? FLAG.reduceMotion : 0),
} as WorldItem);
const ofIce = (pics: readonly Pic[]): Pic[] => pics.filter((p) => p.frame.startsWith(ICE_PART));

describe('the thaw on the scene\'s own item: the ice of a hold that ends on a living body breaks and falls where it stood', () => {
  it('the scene lists the item and the register\'s painter lays the fallen pieces of it, the picture the row\'s own item gives, on the thaw\'s tick and half a tick on', () => {
    paintBodies();
    const b = bed();
    const e = b.body;
    const before = laid(held(b), b.state.clock.tick);
    // the hold's last picture: the ice stands whole, no fallen piece
    expect(ofIce(before.pics).some((p) => HELD.includes(p.frame))).toBe(true);
    expect(ofIce(before.pics).some((p) => FALLEN.includes(p.frame))).toBe(false);
    const stood = { ...e.pos };
    const items = step(b, () => free(e, b.state));
    const now = b.state.clock.tick;
    const th = thawOf(items);
    expect(th, 'the scene lists `status`, `thawed` on the first tick the hold is gone').toBeDefined();
    const got = laid(items, now);
    // broken from the first picture: fallen pieces alone, none of the held ice, no shape of code, the body drawn
    expect(ofIce(got.pics).length).toBeGreaterThan(0);
    expect(ofIce(got.pics).every((p) => FALLEN.includes(p.frame))).toBe(true);
    expect(got.pics.some((p) => !p.frame.startsWith(ICE_PART))).toBe(true);
    // the same picture as the row's own item of this body
    const body = bodyOf(items);
    expect(got).toEqual(laid([body, rowItem(body, stood, e.radius, 0, false)], now));
    // half a tick on: the body is shown on its way, the picture's clock is the scene's (tick and share)
    const mid = b.model.list(b.state, HALF).filter((it) => it.id === e.id && (it.kind === 'enemy' || it.kind === 'status')).map((it) => ({ ...it }) as WorldItem);
    const bodyMid = bodyOf(mid);
    expect(bodyMid.x).not.toBe(body.x);
    const gotMid = laid(mid, now + HALF);
    expect(ofIce(gotMid.pics).length).toBeGreaterThan(0);
    expect(gotMid).toEqual(laid([bodyMid, rowItem(bodyMid, stood, e.radius, HALF / LIFE, false)], now + HALF));
  });

  it('THE ICE FALLS WHERE IT STOOD WHILE THE BODY WALKS ON: no fallen piece moves sideways over the thaw\'s ticks, the body does; after thawTimes().ticks ticks nothing of ice is laid', () => {
    paintBodies();
    const b = bed();
    const e = b.body;
    held(b);
    const stood = { ...e.pos };
    const heapX: number[] = [], bodyX: number[] = [];
    let pieces = 0;
    for (let k = 0; k < LIFE; k++) {
      const items = step(b, () => (k === 0 ? free(e, b.state) : walk(e)));
      const now = b.state.clock.tick;
      expect(thawOf(items), `tick ${k} of the thaw`).toBeDefined();
      const got = laid(items, now);
      const body = bodyOf(items);
      expect(got, `tick ${k}`).toEqual(laid([body, rowItem(body, stood, e.radius, k / LIFE, false)], now));
      const ice = ofIce(got.pics);
      expect(ice.every((p) => FALLEN.includes(p.frame)), `tick ${k}`).toBe(true);
      pieces += ice.length;
      const heap = ice.find((p) => p.frame === FALLEN[0]);
      if (heap) heapX.push(heap.x);
      bodyX.push(body.x);
    }
    expect(pieces).toBeGreaterThan(0);
    expect(heapX.length).toBeGreaterThan(1);
    for (const x of heapX) expect(x).toBeCloseTo(heapX[0]!, 9);
    expect(bodyX[bodyX.length - 1]! - bodyX[0]!).toBeGreaterThan(0);
    for (let k = 0; k < 2; k++) {
      const after = step(b, () => walk(e));
      expect(thawOf(after)).toBeUndefined();
      expect(ofIce(laid(after, b.state.clock.tick).pics).length).toBe(0);
    }
  });

  it('REDUCE MOTION: the scene\'s item wears the bit and the painter lays the plain fade, the picture of the row\'s own item with the bit: no fallen piece, nothing moves', () => {
    paintBodies();
    const b = bed();
    const e = b.body;
    held(b);
    const stood = { ...e.pos };
    b.model.setReduceMotion(true);
    const at: string[][] = [];
    for (let k = 0; k < LIFE; k++) {
      const items = step(b, () => (k === 0 ? free(e, b.state) : walk(e)));
      const now = b.state.clock.tick;
      const th = thawOf(items);
      expect(th, `tick ${k} of the thaw`).toBeDefined();
      expect(th!.flags & FLAG.reduceMotion).toBe(FLAG.reduceMotion);
      const got = laid(items, now);
      const body = bodyOf(items);
      expect(got, `tick ${k}`).toEqual(laid([body, rowItem(body, stood, e.radius, k / LIFE, true)], now));
      const ice = ofIce(got.pics);
      expect(ice.some((p) => FALLEN.includes(p.frame)), `tick ${k}`).toBe(false);
      if (ice.length) at.push(ice.map((p) => `${p.frame} ${p.x} ${p.y}`));
    }
    expect(at.length).toBeGreaterThan(0);
    for (const places of at) for (const place of places) expect(at[0]).toContain(place);
  });
});
