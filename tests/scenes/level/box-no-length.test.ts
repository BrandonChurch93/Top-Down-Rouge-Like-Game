// A box with no length (hx = hy = 0, half width w) in the picture: the lead's order of Dec 3, 2026, 4:12 PM
// MT, with the manager's word ("V1's box with no length: yes, if every reader of the box reads it so"):
// "what is drawn agrees with what hurts (its own middle only: nothing as wide as the box is drawn for it)".
// The rider's reader (src/sim/rider/geometry.ts, boxTouchesRider) reads such a box as its middle point
// alone; here the scene's row of it is held to that reader, place by place, and what the stand-in and the
// marks' painter lay for the row is held under the box's width. The state is the scene's demo state with
// hazards put on it by hand; every length is the test's own, in the knight's radii, and no number of the
// game is typed.
import { describe, expect, it } from 'vitest';
import { addHazard, shapeBox, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, Shape, State } from '../../../src/sim/contract/index';
import { boxTouchesRider } from '../../../src/sim/rider/geometry';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { keptLane, laneOf } from '../../../src/scenes/level/footprint';
import { asWorldItem, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { hazard as marksHazard } from '../../../src/world/marks/paint';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

const R = riderRadius();
const SPAN = ticksOf(LIFE_S.number);
/**
 * The half width of the test's box: well wider than the knight, so that a place beside its middle is told
 * from one on it, and wider than what a painter lays about a point (the marks' painter grows every mark by
 * the plan's `mark_paint_outset_L` and lays its edges on that: a point is painted as that outset's square).
 */
const W = R * 6;
/** How far from the box's middle the test's box stands from the knight, and the step of the places asked. */
const OFF = R * 12;
const STEP = R / 2;

interface Bed { state: State; model: SceneModel; x: number; y: number }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  return { state, model: modelLessEdges(), x: state.rider.pos.x + OFF, y: state.rider.pos.y };
}
/** The box of the test: no length, the half width W, its middle at the bed's place. */
const noLength = (b: Bed): AnyShape => shapeBox(b.x, b.y, b.x, b.y, W);
function lay(b: Bed, shape: AnyShape, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', shape: shape as Shape, liveAt: tick + SPAN, endAt: tick + SPAN * 2, once: false, own: {}, ...more });
}
function rowsOf(b: Bed, h: Hazard): DrawItem[] {
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, 0)).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'warning'));
}
/** How far a place lies from the line a row is drawn on (its two ends). */
function fromRow(it: DrawItem, px: number, py: number): number {
  const dx = it.x2 - it.x;
  const dy = it.y2 - it.y;
  const len2 = dx * dx + dy * dy;
  const k = len2 > 0 ? Math.max(0, Math.min(1, ((px - it.x) * dx + (py - it.y) * dy) / len2)) : 0;
  return Math.hypot(px - (it.x + dx * k), py - (it.y + dy * k));
}
/**
 * Every place of the test's grid about the box's middle, out past the box's half width and the knight's
 * radius: whether the rider's reader says he is touched there, and whether his circle touches a row drawn
 * `size` wide. The count of places where the two do not agree, and of places inside the box's old square
 * that the reader does not touch.
 */
function disagree(b: Bed, it: DrawItem, size: number): { places: number; apart: number; untouched: number } {
  const reach = W + R * 2;
  let places = 0;
  let apart = 0;
  let untouched = 0;
  for (let dx = -reach; dx <= reach; dx += STEP) {
    for (let dy = -reach; dy <= reach; dy += STEP) {
      const pos = { x: b.x + dx, y: b.y + dy };
      const hurts = boxTouchesRider(b.x, b.y, 0, 0, W, pos, R);
      const drawn = fromRow(it, pos.x, pos.y) <= R + size;
      places += 1;
      if (hurts !== drawn) apart += 1;
      if (!hurts && Math.abs(dx) <= W && Math.abs(dy) <= W) untouched += 1;
    }
  }
  return { places, apart, untouched };
}
/** The most a part can reach from the box's middle: how far its own middle lies, and its two measures whole. */
const reachOf = (p: Part, b: Bed): number => Math.hypot(p.x - b.x, p.y - b.y) + Math.hypot(p.sx, p.sy);
const partsOf = (it: DrawItem): Part[] => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };
const marksOf = (it: DrawItem): Part[] => { const rec = recorder(); marksHazard(asWorldItem(it), rec.sink); return rec.parts; };

describe('a box with no length is its own middle only, in the picture as for the rider', () => {
  it('is given as its middle, with no half width', () => {
    const b = bed();
    expect(laneOf(noLength(b))).toEqual({ x0: b.x, y0: b.y, x1: b.x, y1: b.y, r: 0, half: 0, way: 0 });
    // A box with a length keeps its half width.
    expect(laneOf(shapeBox(b.x, b.y, b.x + W * 4, b.y, W))!.r).toBe(W);
  });

  it('lays its row at its middle with no size: as the shape that hurts and as a printed footprint, in the tell and live', () => {
    for (const printed of [false, true]) {
      for (const phase of ['tell', 'live'] as const) {
        const b = bed();
        const tick = b.state.clock.tick;
        const h = printed
          ? lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { phase, mark: { kind: 'lane', shape: noLength(b), from: tick } })
          : lay(b, noLength(b), { phase });
        const rows = rowsOf(b, h);
        expect(rows.length, `${phase}, printed ${printed}`).toBe(1);
        expect(rows[0]!, `${phase}, printed ${printed}`).toMatchObject({ kind: 'hazard', x: b.x, y: b.y, x2: b.x, y2: b.y, size: 0, form: phase });
      }
    }
  });

  it('what is drawn agrees with what hurts, at every place about it', () => {
    const b = bed();
    const row = rowsOf(b, lay(b, noLength(b), { phase: 'live' }))[0]!;
    const got = disagree(b, row, row.size);
    expect(got.places).toBeGreaterThan(0);
    // The reader leaves places inside the box's old square untouched: the check has something to tell apart.
    expect(got.untouched).toBeGreaterThan(0);
    expect(got.apart).toBe(0);
    // RED CONTROL: the same row drawn as wide as the box (the reading before this order) is apart from the reader.
    expect(disagree(b, row, W).apart).toBeGreaterThan(0);
  });

  it('nothing as wide as the box is laid for it: by the stand-in and by the marks\' painter, in the tell and live', () => {
    for (const phase of ['tell', 'live'] as const) {
      const b = bed();
      const row = rowsOf(b, lay(b, noLength(b), { phase }))[0]!;
      for (const [who, parts] of [['the stand-in', partsOf(row)], ['the marks\' painter', marksOf(row)]] as const) {
        for (const p of parts) {
          const said = `${who}, ${phase}: ${p.shape} ${p.sx} by ${p.sy} at ${p.x}, ${p.y}`;
          for (const n of [p.x, p.y, p.sx, p.sy, p.rot, p.alpha]) expect(Number.isFinite(n), said).toBe(true);
          // No part reaches the box's half width from its middle: its own middle's distance and the whole
          // of its two measures, whatever its shape reads them as (more than any shape's reach).
          expect(reachOf(p, b), said).toBeLessThan(W);
        }
      }
      // RED CONTROL: the same row with the box's half width for its size lays, by each, a part that reaches it.
      const wide: DrawItem = { ...row, size: W };
      expect(partsOf(wide).some((p) => reachOf(p, b) >= W), `the stand-in, ${phase}`).toBe(true);
      expect(marksOf(wide).some((p) => reachOf(p, b) >= W), `the marks' painter, ${phase}`).toBe(true);
    }
  });

  it('a weapon\'s shape that is a box with no length is its middle only: nothing as wide as the box is laid for it', () => {
    // The scene's row of a weapon's shape is a reader of the box too (src/contracts/world.ts, the kind
    // `shape`: "box: x, y its middle, x2, y2 the middle of one short side, size its half width").
    const b = bed();
    const tick = b.state.clock.tick;
    const put = (id: number, shape: AnyShape): void => {
      b.state.shapes.push({ id, slot: 0, weapon: b.state.meta.start.loadout.starter, form: 'base', from: tick, until: tick + SPAN, phase: 'live', shape });
    };
    const ids = b.state.shapes.map((sh) => sh.id);
    const free = (ids.length > 0 ? Math.max(...ids) : 0) + 1;
    put(free, noLength(b));
    // The control: the same box with a length, as long as it is wide.
    put(free + 1, shapeBox(b.x - W, b.y, b.x + W, b.y, W));
    b.model.tick(b.state, []);
    const rows = copy(b.model.list(b.state, 0)).filter((it) => it.kind === 'shape' && (it.id === free || it.id === free + 1));
    expect(rows.map((it) => it.id).sort()).toEqual([free, free + 1]);
    const point = rows.find((it) => it.id === free)!;
    const wide = rows.find((it) => it.id === free + 1)!;
    expect(point).toMatchObject({ shape: 'box', x: b.x, y: b.y, x2: b.x, y2: b.y, size: 0 });
    for (const p of partsOf(point)) expect(reachOf(p, b), `${p.shape} ${p.sx} by ${p.sy} at ${p.x}, ${p.y}`).toBeLessThan(W);
    // RED CONTROL: the box with a length keeps its half width, and a part of it reaches that far.
    expect(wide.size).toBe(W);
    expect(partsOf(wide).some((p) => reachOf(p, b) >= W)).toBe(true);
  });

  it('cuts a live lane at its middle where it is what hurts: nothing of its half width is taken', () => {
    const b = bed();
    const lane: Shape = { kind: 'capsule', x0: b.x - R * 10, y0: b.y, x1: b.x + R * 10, y1: b.y, r: R };
    const kept = keptLane(laneOf(lane)!, noLength(b));
    // The lane's own back edge lies its half width behind its first end.
    expect(kept.x0).toBeCloseTo(b.x + R);
    expect(kept).toEqual(keptLane(laneOf(lane)!, { kind: 'circle', x: b.x, y: b.y, r: 0 }));
    // A box with a length across the lane keeps its half width's reach.
    expect(keptLane(laneOf(lane)!, { kind: 'box', x: b.x, y: b.y, hx: 0, hy: R, w: W }).x0).toBeCloseTo(b.x - W + R);
  });
});
