// `sink.markOver(x0, y0, x1, y1)`: whether a box of the ground, in L, touches an enemy danger mark of the
// picture AS PAINTED (the lead's ask of Dec 4, 2026, 3:33 PM MT, from the bodies' builder for the ice of a held
// body: "a held body whose ice lies over an enemy danger mark wears no cluster while the mark is there").
// "R87's shape: the card's shape grown by mark_paint_outset_L; every item of the kind hazard from its tell
// until it is gone; NOT a drawn missile, NOT a warning."
// The contract's word (src/contracts/world.ts, WorldSink.markOver): "the answer is never false where paint of
// a mark lies in the box, and may be true where the grown shape is cut away".
// The judge is the rules' own test of a shape (src/sim/rider/geometry.ts) with a round of the outset about a
// place, asked at a lattice of places of the box: the scene's own distances are not asked.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, Shape, State } from '../../../src/sim/contract/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MARK_OVER_HALVINGS, boxInPaintedMark, hazardsOf, inMark, inPaintedMark, markOutsetL, markOver, shotClearL } from '../../../src/scenes/level/in-mark';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { squareEnded } from '../../../src/world/marks/paint';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view (the lead's rule of Dec 4, 1:22 AM MT). */
const TEST_MS = 60_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** A length of the plan to size the test's shapes by: a boss's ring. */
const R = settingNumber('boss_arena_radius_L');
/** The count of boxes a side of the test's sweep has: the test's own, no number of the game. */
const SWEEP = 11;
/** The cells a side of the finest lattice markOver asks has, and the steps of the lattice that holds every place it can ask. */
const CELLS = 2 ** MARK_OVER_HALVINGS;
const STEPS = 2 * CELLS;

function bare(): State {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  state.hazards.length = 0;
  return state;
}

function mark(state: State, shape: Hazard['shape'], phase: Hazard['phase'], more: Partial<Hazard> = {}): Hazard {
  const tick = state.clock.tick;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase, shape,
    liveAt: phase === 'tell' ? tick + 1 : tick, endAt: tick + 2, once: false, raw: 1, own: {}, ...more,
  });
}

/** The shapes of a hazard about (cx, cy), sized by the ring (as tests/scenes/level/in-mark.test.ts lays them). */
function shapesAt(cx: number, cy: number): Shape[] {
  return [
    { kind: 'circle', x: cx, y: cy, r: R / 3 },
    { kind: 'capsule', x0: cx - R / 2, y0: cy, x1: cx + R / 2, y1: cy + R / 4, r: R / 8 },
    { kind: 'sector', x: cx, y: cy, rInner: R / 6, rOuter: R / 2, dir: (2 * Math.PI) / 3, halfAngle: Math.PI / 5 },
    { kind: 'sector', x: cx, y: cy, rInner: 0, rOuter: R / 2, dir: -Math.PI, halfAngle: Math.PI / 3 },
    { kind: 'ring', x: cx, y: cy, rInner: R / 3, rOuter: R / 2 },
  ];
}

/** The shape the marks paint for a hazard's shape before it is grown (in-mark.test.ts, paintedOf). */
function paintedOf(shape: Shape): AnyShape {
  if (shape.kind !== 'capsule' || !(paintNumbers().squareLanes && squareEnded(undefined))) return shape;
  const dx = shape.x1 - shape.x0;
  const dy = shape.y1 - shape.y0;
  const len = Math.hypot(dx, dy);
  const half = len / 2 + shape.r;
  return { kind: 'box', x: (shape.x0 + shape.x1) / 2, y: (shape.y0 + shape.y1) / 2, hx: (dx / len) * half, hy: (dy / len) * half, w: shape.r };
}

/** The boxes of the sweep about (cx, cy): their middles off every rim of the shapes, a box wider than high and one higher than wide. */
function boxes(cx: number, cy: number): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  const step = (2 * R) / SWEEP;
  for (let i = 0; i < SWEEP; i++) {
    for (let j = 0; j < SWEEP; j++) {
      const mx = cx - R + (i + 1 / Math.E) * step;
      const my = cy - R + (j + 1 / Math.PI) * step;
      const [hx, hy] = (i + j) % 2 === 0 ? [R / 9, R / 14] : [R / 16, R / 7];
      out.push([mx - hx, my - hy, mx + hx, my + hy]);
    }
  }
  return out;
}

/** How far a finest cell of markOver's lattice reaches from its middle: the box's half diagonal over the cells a side. */
function cellReach(box: readonly [number, number, number, number]): number {
  return Math.hypot(box[2] - box[0], box[3] - box[1]) / 2 / CELLS;
}

/**
 * What the rules say of a box, at the lattice that holds every place markOver asks: `painted`, a place of it
 * lies in the paint (a round of the outset about it touches the painted shape), so paint lies in the box;
 * `near`, a place of it lies within the outset and a finest cell's reach of the painted shape. A yes is owed
 * where `painted`; a yes is allowed only where `near`.
 */
function byTheRules(painted: AnyShape, box: readonly [number, number, number, number], outset: number): { painted: boolean; near: boolean } {
  const [x0, y0, x1, y1] = box;
  const reach = cellReach(box);
  let paintedAt = false;
  let near = false;
  for (let i = 0; i <= STEPS; i++) {
    for (let j = 0; j <= STEPS; j++) {
      const p = { x: x0 + ((x1 - x0) * i) / STEPS, y: y0 + ((y1 - y0) * j) / STEPS };
      if (shapeTouchesRider(painted, p, p, outset)) paintedAt = true;
      if (shapeTouchesRider(painted, p, p, outset + reach)) near = true;
    }
  }
  return { painted: paintedAt, near };
}

/** Whether a middle of the finest lattice markOver asks lies in the paint: what a search of the middles alone would find. */
function paintedAtAMiddle(painted: AnyShape, box: readonly [number, number, number, number], outset: number): boolean {
  const [x0, y0, x1, y1] = box;
  for (let i = 1; i < STEPS; i += 2) {
    for (let j = 1; j < STEPS; j += 2) {
      const p = { x: x0 + ((x1 - x0) * i) / STEPS, y: y0 + ((y1 - y0) * j) / STEPS };
      if (shapeTouchesRider(painted, p, p, outset)) return true;
    }
  }
  return false;
}

describe('sink.markOver: a box of the ground over an enemy danger mark as painted', () => {
  it('says of every shape what the rules\' own test says of the box\'s places: never no where a place of the box is painted, yes only within a finest cell\'s reach of the paint; in the tell as when live; a spent mark is none', () => {
    const at = bare().rider.pos;
    const outset = markOutsetL();
    let thinTouches = 0;
    for (const shape of shapesAt(at.x, at.y)) {
      const painted = paintedOf(shape);
      for (const phase of ['tell', 'live'] as const) {
        const state = bare();
        mark(state, shape, phase);
        const list = new SceneModel().list(state, 0);
        let yes = 0;
        let no = 0;
        // The boxes a point at the middle would miss: over the paint, their middle outside it.
        let byTheSide = 0;
        // The boxes that hold paint at no middle of the finest lattice: the thin touch a lattice of middles alone would miss.
        let thin = 0;
        for (const box of boxes(at.x, at.y)) {
          const rules = byTheRules(painted, box, outset);
          const got = markOver(list, box[0], box[1], box[2], box[3]);
          const where = `${shape.kind} ${phase}, the box ${box.join(', ')}`;
          if (rules.painted) expect(got, where).toBe(true);
          if (!rules.near) expect(got, where).toBe(false);
          if (rules.painted && !paintedAtAMiddle(painted, box, outset)) thin++;
          // The corners said the other way round: the same answer.
          expect(markOver(list, box[2], box[3], box[0], box[1]), where).toBe(got);
          if (got) yes++;
          else no++;
          if (got && !inMark(list, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2)) byTheSide++;
        }
        // The sweep bites: boxes over the paint, boxes clear of it, and boxes over it by a side alone.
        expect(yes, `${shape.kind} ${phase}`).toBeGreaterThan(0);
        expect(no, `${shape.kind} ${phase}`).toBeGreaterThan(0);
        expect(byTheSide, `${shape.kind} ${phase}`).toBeGreaterThan(0);
        thinTouches += thin;
      }
      const state = bare();
      mark(state, shape, 'spent');
      const list = new SceneModel().list(state, 0);
      for (const box of boxes(at.x, at.y)) expect(markOver(list, box[0], box[1], box[2], box[3])).toBe(false);
    }
    // The sweep bites on the thin touch too: a box that holds paint at no middle of the finest lattice was asked.
    expect(thinTouches).toBeGreaterThan(0);
  }, TEST_MS);

  it('counts no drawn missile and no warning, which inMark and the picture hold', () => {
    const clear = shotClearL();
    const state = bare();
    const reach = 4 * clear;
    const shot = mark(state, { kind: 'capsule', x0: 0, y0: 0, x1: reach, y1: 0, r: clear / 4 }, 'live', { once: true, own: { vx: reach, vy: 0 } });
    const list = new SceneModel().list(state, 0);
    const it = list.find((item) => item.kind === 'shot' && item.id === shot.id)!;
    expect(list.filter((item) => item.kind === 'hazard').length).toBe(0);
    // RED CONTROL: the point's word says yes at the missile; the box's word, about the same place, says no.
    expect(inMark(list, it.x, it.y)).toBe(true);
    expect(markOver(list, it.x - clear, it.y - clear, it.x + clear, it.y + clear)).toBe(false);
    // A warning (an event's mark that deals nothing): drawn, and no danger mark.
    const other = bare();
    const at = other.rider.pos;
    const r = R / 3;
    mark(other, { kind: 'circle', x: at.x, y: at.y, r }, 'tell', { raw: 0 });
    const warned = new SceneModel().list(other, 0);
    expect(warned.filter((item) => item.kind === 'warning').length).toBe(1);
    expect(markOver(warned, at.x - r / 2, at.y - r / 2, at.x + r / 2, at.y + r / 2)).toBe(false);
    // RED CONTROL: the same round that deals something is a danger mark, and the same box is over it.
    const hurts = bare();
    mark(hurts, { kind: 'circle', x: at.x, y: at.y, r }, 'tell');
    const marked = new SceneModel().list(hurts, 0);
    expect(markOver(marked, at.x - r / 2, at.y - r / 2, at.x + r / 2, at.y + r / 2)).toBe(true);
    // hazardsOf: the danger marks alone, which is the list the view asks.
    const out: DrawItem[] = [];
    expect(hazardsOf(marked, out).every((item) => item.kind === 'hazard')).toBe(true);
    expect(out.length).toBe(1);
    expect(hazardsOf(list, out).length).toBe(0);
  }, TEST_MS);

  it('a box deep in a mark\'s hole and a box in the part a wall cut away are over no mark; a box across the hole\'s side or the cut\'s rim is', () => {
    const state = bare();
    const at = state.rider.pos;
    const outset = markOutsetL();
    const r = R / 2;
    mark(state, { kind: 'circle', x: at.x, y: at.y, r }, 'tell');
    const item = { ...new SceneModel().list(state, 0).find((it) => it.kind === 'hazard')! };
    // A hole as the item says one (kinds.ts, DrawItem.hole): a lane along x through the middle, `wide` its half width.
    const half = r / 2;
    const wide = 4 * outset;
    expect(Math.hypot(half, wide)).toBeLessThan(r);
    const holed = { ...item, hole: { x: at.x - half, y: at.y, x2: at.x + half, y2: at.y, size: wide, size2: half, angle: 0 } };
    // Deep in the hole: every place of the box deeper than the outset from the hole's sides.
    const deep = (wide - outset) / 2;
    expect(boxInPaintedMark(holed, at.x - deep, at.y - deep, at.x + deep, at.y + deep)).toBe(false);
    // RED CONTROL: with no hole the same box is over the mark.
    expect(boxInPaintedMark(item, at.x - deep, at.y - deep, at.x + deep, at.y + deep)).toBe(true);
    // Across the hole's side: the box reaches the paint beyond it.
    expect(boxInPaintedMark(holed, at.x - deep, at.y - (wide + deep), at.x + deep, at.y + (wide + deep))).toBe(true);
    // A cut: the half round toward +x reaches the card's rim, the half toward -x is stopped by a wall at half the radius.
    const cut = { ...item, cut: [{ from: -Math.PI / 2, to: Math.PI / 2, r }, { from: Math.PI / 2, to: (3 * Math.PI) / 2, r: r / 2 }] };
    const h = r / 8;
    // Behind the wall, between the cut's rim and the card's (every place of the box farther than the cut reaches): no paint.
    const behind = at.x - (3 * r) / 4;
    expect(boxInPaintedMark(cut, behind - h, at.y - h, behind + h, at.y + h)).toBe(false);
    // RED CONTROL: with no cut the same box is over the mark.
    expect(boxInPaintedMark(item, behind - h, at.y - h, behind + h, at.y + h)).toBe(true);
    // Across the cut's rim, and on the side no wall stops: over the mark.
    expect(boxInPaintedMark(cut, at.x - r / 2 - h, at.y - h, at.x - r / 2 + h, at.y + h)).toBe(true);
    expect(boxInPaintedMark(cut, at.x + (3 * r) / 4 - h, at.y - h, at.x + (3 * r) / 4 + h, at.y + h)).toBe(true);
    // The sweep over the holed mark and over the cut one, judged by the point's own word (inPaintedMark, which
    // in-mark.test.ts holds to the rules) at the box's lattice: never no where a place of the box is painted;
    // yes only within a finest cell's reach of the WHOLE mark's paint (the contract: it "may be true where
    // the grown shape is cut away").
    for (const [name, one] of [['holed', holed], ['cut', cut]] as const) {
      let yes = 0;
      let no = 0;
      for (const box of boxes(at.x, at.y)) {
        const reach = cellReach(box);
        let painted = false;
        let near = false;
        for (let i = 0; i <= STEPS; i++) {
          for (let j = 0; j <= STEPS; j++) {
            const x = box[0] + ((box[2] - box[0]) * i) / STEPS;
            const y = box[1] + ((box[3] - box[1]) * j) / STEPS;
            if (inPaintedMark(one, x, y)) painted = true;
            if (inPaintedMark(item, x, y, outset + reach)) near = true;
          }
        }
        const got = boxInPaintedMark(one, box[0], box[1], box[2], box[3]);
        if (painted) expect(got, `${name}, the box ${box.join(', ')}`).toBe(true);
        if (!near) expect(got, `${name}, the box ${box.join(', ')}`).toBe(false);
        if (got) yes++;
        else no++;
      }
      expect(Math.min(yes, no), name).toBeGreaterThan(0);
    }
  }, TEST_MS);

  it('answers a painter on the sink for the picture that is being laid, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      state.hazards.length = 0;
      const at = state.rider.pos;
      const r = R / 3;
      const h = R / 9;
      const outset = markOutsetL();
      // Three boxes: about the mark's middle; beside the mark, its middle clear of the paint and its side in it; far off.
      const beside = at.x + r + outset + h / 2;
      const far = at.x + r + r + h + h;
      const got: boolean[][] = [];
      const atMiddle: boolean[] = [];
      paint('rider', (_it, s) => {
        const over = s.markOver!;
        got.push([over(at.x - h, at.y - h, at.x + h, at.y + h), over(beside - h, at.y - h, beside + h, at.y + h), over(far - h, at.y - h, far + h, at.y + h)]);
        atMiddle.push(s.inMark!(beside, at.y));
      });
      const scene = new viewModule.LevelView();
      scene.resize(px.width, px.height);
      scene.tick(state, dev.events);
      scene.draw(state, 1);
      const laid = mark(state, { kind: 'circle', x: at.x, y: at.y, r }, 'tell');
      scene.draw(state, 1);
      laid.phase = 'live';
      scene.draw(state, 1);
      state.hazards.length = 0;
      scene.draw(state, 1);
      expect(got, name).toEqual([[false, false, false], [true, true, false], [true, true, false], [false, false, false]]);
      // Why a box is asked: the point at the second box's middle is clear of the paint in every picture.
      expect(atMiddle, name).toEqual([false, false, false, false]);
      scene.destroy();
    }
  }, TEST_MS);
});
