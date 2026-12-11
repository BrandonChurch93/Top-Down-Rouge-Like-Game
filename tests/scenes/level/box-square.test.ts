// A box with a length in the picture, held to the rider's reader place by place: the two rows of the box
// readers' table that are the scene's (the lead's mail of Dec 3, 2026, 5:27 PM MT, point 2: "(2) scene: a
// box's item is a capsule (model.ts l.1432), so inHazardItem has round ends. (3) scene: laneOf for a box not
// longer than wide loses the turn"), and the request of the marks' painter by the lead's mail of 5:05 PM MT
// ("a lane shorter than it is wide: the two ends are one place, `size2` the half length and `angle` its
// way"). The reference is the rider's own test of a box (src/sim/rider/geometry.ts, boxTouchesRider), as in
// the table's test (tests/sim/integration/box-readers.test.ts); the lattice is laid the same way: boxes
// turned and not, longer than wide, square and shorter than wide, every length a whole count of the rider's
// hurt radius, and a place within a hair of the box's rim is not held. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, shapeBox, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, BoxShape, Hazard, Shape, State } from '../../../src/sim/contract/index';
import { boxTouchesRider } from '../../../src/sim/rider/geometry';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { isGround, isShot, keptLane, laneOf } from '../../../src/scenes/level/footprint';
import type { Lane } from '../../../src/scenes/level/footprint';
import { inHazardItem } from '../../../src/scenes/level/in-mark';
import { hazardLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

/** The lattice's unit: the rider's hurt radius, the length every hit is told by. */
const U = settingNumber('rider_hurt_radius_L');
/** A hair: a place nearer the rim than this is not held. */
const HAIR = U / (1 << 20);
const SPAN = ticksOf(LIFE_S.number);

/** The ways a box is turned: each by two whole steps, so no angle is worked. */
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [0, 1], [1, 1], [3, 4], [-2, 1], [1, -3], [-5, -12], [-1, 0]];
/** The sizes: [half length, half width] in units. Long and thin, a lane, a square, and two shorter than wide. */
const SIZES: readonly (readonly [number, number])[] = [[8, 1], [6, 2], [3, 3], [2, 3], [1, 4]];
/** The lattice's step, and how far past the box it runs. */
const STEP = U / 2;
const PAST = U * 4;

interface Asked { box: BoxShape; half: number; turned: boolean; long: boolean; square: boolean }
type Place = { x: number; y: number };

interface Bed { state: State; model: SceneModel; x: number; y: number }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  // The boxes stand off the knight, by more than the longest of them reaches.
  return { state, model: modelLessEdges(), x: state.rider.pos.x + U * 24, y: state.rider.pos.y };
}

function boxes(b: { x: number; y: number }): Asked[] {
  const out: Asked[] = [];
  for (const [a, c] of WAYS) for (const [h, w] of SIZES) {
    const far = Math.hypot(a, c);
    const half = h * U;
    const ex = (a / far) * half;
    const ey = (c / far) * half;
    out.push({ box: shapeBox(b.x - ex, b.y - ey, b.x + ex, b.y + ey, w * U), half, turned: a !== 0 && c !== 0, long: h > w, square: h === w });
  }
  return out;
}

/** The places of the lattice round a box: two square grids about its middle, past its farthest corner. */
function places(box: BoxShape): Place[] {
  const reach = Math.hypot(box.hx, box.hy) + box.w + PAST;
  const n = Math.ceil(reach / STEP);
  const out: Place[] = [];
  for (let i = 0 - n; i <= n; i++) for (let k = 0 - n; k <= n; k++) out.push({ x: box.x + i * STEP, y: box.y + k * STEP });
  // Off the first by a share of a step, so the grid is not laid on the box's own lines alone.
  for (let i = 0 - n; i <= n; i++) for (let k = 0 - n; k <= n; k++) out.push({ x: box.x + (i + 1 / 3) * STEP, y: box.y + (k + 1 / 7) * STEP });
  return out;
}

/** The reference: the rider's test of the box, for a point. */
const ref = (b: BoxShape, p: Place): boolean => boxTouchesRider(b.x, b.y, b.hx, b.hy, b.w, p, 0);

/** The box grown (or drawn in, under zero) by a length on every side. */
function grown(b: BoxShape, by: number): BoxShape | null {
  const half = Math.hypot(b.hx, b.hy);
  if (half + by <= 0 || b.w + by < 0) return null;
  const k = (half + by) / half;
  return { kind: 'box', x: b.x, y: b.y, hx: b.hx * k, hy: b.hy * k, w: b.w + by };
}
/** True where the place lies within a hair of the box's rim. */
function onRim(b: BoxShape, p: Place): boolean {
  const less = grown(b, 0 - HAIR);
  return ref(grown(b, HAIR)!, p) !== (less === null ? false : ref(less, p));
}

interface Count { asked: number; yes: number; missed: number; over: number }
/** One reader of one box against the reference over the box's lattice: `missed` where the box holds the place and the reader does not, `over` the other way. */
function hold(box: BoxShape, says: (p: Place) => boolean, into: Count): void {
  for (const p of places(box)) {
    if (onRim(box, p)) continue;
    const want = ref(box, p);
    const got = says(p);
    into.asked += 1;
    if (want) into.yes += 1;
    if (want && !got) into.missed += 1;
    if (!want && got) into.over += 1;
  }
}
const count = (): Count => ({ asked: 0, yes: 0, missed: 0, over: 0 });

/**
 * The rectangle a lane with square ends says: its middle between its two ends, its half length `half` along
 * `way`, its half width `r`. Null for a lane with round ends or a point (`half` 0).
 */
function rectOf(l: Lane): BoxShape | null {
  const half = l.half ?? 0;
  const way = l.way ?? 0;
  if (!(half > 0)) return null;
  return { kind: 'box', x: (l.x0 + l.x1) / 2, y: (l.y0 + l.y1) / 2, hx: Math.cos(way) * half, hy: Math.sin(way) * half, w: l.r };
}
/** The rectangle of a lane as it was read before this order: by its two ends and its half width alone. */
function rectByEnds(l: Lane): BoxShape {
  const len = Math.hypot(l.x1 - l.x0, l.y1 - l.y0);
  const ux = len > 0 ? (l.x1 - l.x0) / len : 1;
  const uy = len > 0 ? (l.y1 - l.y0) / len : 0;
  return { kind: 'box', x: (l.x0 + l.x1) / 2, y: (l.y0 + l.y1) / 2, hx: ux * (len / 2 + l.r), hy: uy * (len / 2 + l.r), w: l.r };
}

function lay(b: Bed, shape: AnyShape, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', shape: shape as Shape, liveAt: tick + SPAN, endAt: tick + SPAN * 2, once: false, own: {}, ...more });
}
/** The model's rows of the bed's picture, by the hazard's id. */
function rowsOf(b: Bed): Map<number, DrawItem[]> {
  b.model.tick(b.state, []);
  const out = new Map<number, DrawItem[]>();
  for (const it of copy(b.model.list(b.state, 0))) {
    if (it.kind !== 'hazard' && it.kind !== 'warning' && it.kind !== 'shot') continue;
    out.set(it.id, [...(out.get(it.id) ?? []), it]);
  }
  return out;
}
const partsOf = (it: DrawItem): Part[] => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };

/**
 * A long made-up run in one test (measured over 200 ms alone): the machine's time for it, under a loaded whole run
 * too (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own). No number of the game.
 */
const HEAVY_TEST_MS = 60_000;

describe('a box with a length in the picture is its rectangle, square at both ends', () => {
  it('the lattice holds boxes turned and not, longer than wide, square and shorter than wide', () => {
    const all = boxes({ x: 0, y: 0 });
    for (const turned of [false, true]) {
      expect(all.some((a) => a.turned === turned && a.long)).toBe(true);
      expect(all.some((a) => a.turned === turned && a.square)).toBe(true);
      expect(all.some((a) => a.turned === turned && !a.long && !a.square)).toBe(true);
    }
  });

  it('laneOf keeps the turn and the half length of every box: the rectangle it says is the box', () => {
    const b = { x: U * 5, y: 0 - U * 3 };
    const now = count();
    const before = count();
    for (const a of boxes(b)) {
      const lane = laneOf(a.box)!;
      const said = `box ${a.half / U} by ${a.box.w / U}, way ${a.box.hx}, ${a.box.hy}`;
      expect(lane.r, said).toBe(a.box.w);
      expect(lane.half, said).toBeCloseTo(a.half, 12);
      // The marks' painter's ask: a lane not longer than wide has its two ends at one place, its middle.
      // (To a hair: a square box that is turned is longer than wide, or not, by a rounding of its half length.)
      if (!a.long) for (const [x, y] of [[lane.x0, lane.y0], [lane.x1, lane.y1]] as const) expect(Math.hypot(x - a.box.x, y - a.box.y), said).toBeLessThan(HAIR);
      // A box shorter than wide: one place, with no rounding between the two.
      if (!a.long && !a.square) expect([lane.x1, lane.y1], said).toEqual([lane.x0, lane.y0]);
      // A lane longer than wide keeps the capsule that lies in it end to end, as before.
      else expect(Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0), said).toBeCloseTo(2 * (a.half - a.box.w), 12);
      const rect = rectOf(lane);
      expect(rect, said).not.toBeNull();
      hold(a.box, (p) => ref(rect!, p), now);
      // RED CONTROL: the reading before this order, by the two ends alone.
      if (!a.long) hold(a.box, (p) => ref(rectByEnds(lane), p), before);
    }
    expect(now.yes).toBeGreaterThan(0);
    expect(now.asked).toBeGreaterThan(now.yes);
    expect([now.missed, now.over]).toEqual([0, 0]);
    // The control: a box not longer than wide, read by its ends alone, is a square that is not turned.
    expect(before.missed + before.over).toBeGreaterThan(0);
  });

  it('a capsule is a lane with round ends: no half length is said, and a box with no length is its middle only', () => {
    const lane = laneOf({ kind: 'capsule', x0: 0, y0: 0, x1: U * 4, y1: U, r: U })!;
    expect(lane).toEqual({ x0: 0, y0: 0, x1: U * 4, y1: U, r: U, half: 0, way: 0 });
    expect(rectOf(lane)).toBeNull();
    expect(laneOf(shapeBox(U, U, U, U, U * 3))).toEqual({ x0: U, y0: U, x1: U, y1: U, r: 0, half: 0, way: 0 });
  });

  it('the item of a box is read with square ends by inHazardItem: as the shape that hurts, in the tell and live, and as a printed footprint', () => {
    const b = bed();
    const asked = boxes(b);
    const tick = b.state.clock.tick;
    const laid: { a: Asked; h: Hazard; how: string }[] = [];
    for (const a of asked) {
      laid.push({ a, h: lay(b, a.box), how: 'hurts, tell' });
      laid.push({ a, h: lay(b, a.box, { phase: 'live' }), how: 'hurts, live' });
      // A footprint of a kind that is no run (nothing of it is cleared behind a body): the box whole.
      laid.push({ a, h: lay(b, { kind: 'circle', x: a.box.x, y: a.box.y, r: U }, { mark: { kind: 'fissure', shape: a.box, from: tick } }), how: 'printed, tell' });
    }
    const rows = rowsOf(b);
    const now = count();
    const round = count();
    const short = count();
    for (const { a, h, how } of laid) {
      const said = `${how}: box ${a.half / U} by ${a.box.w / U}, way ${a.box.hx}, ${a.box.hy}`;
      const got = rows.get(h.id) ?? [];
      expect(got.length, said).toBe(1);
      const row = got[0]!;
      expect(row, said).toMatchObject({ kind: 'hazard', look: hazardLook('capsule', 'Hit'), size: a.box.w });
      // What the marks' painter asks for: `size2` the half length, `angle` its way.
      expect(row.size2, said).toBeCloseTo(a.half, 12);
      expect(Math.cos(row.angle) * a.half, said).toBeCloseTo(a.box.hx, 12);
      expect(Math.sin(row.angle) * a.half, said).toBeCloseTo(a.box.hy, 12);
      if (!a.long) for (const [x, y] of [[row.x, row.y], [row.x2, row.y2]] as const) expect(Math.hypot(x - a.box.x, y - a.box.y), said).toBeLessThan(HAIR);
      if (!a.long && !a.square) expect([row.x2, row.y2], said).toEqual([row.x, row.y]);
      hold(a.box, (p) => inHazardItem(row, p.x, p.y), now);
      // RED CONTROL: the same row with no half length said is read with round ends (the reading before this order).
      hold(a.box, (p) => inHazardItem({ ...row, size2: 0 }, p.x, p.y), a.long ? round : short);
    }
    expect(now.yes).toBeGreaterThan(0);
    expect([now.missed, now.over]).toEqual([0, 0]);
    // The control: round ends miss the corners of a box longer than wide and say nothing past it; a box not
    // longer than wide read as a disc as wide as the box says places past its two ends.
    expect(round.missed).toBeGreaterThan(0);
    expect(round.over).toBe(0);
    expect(short.over).toBeGreaterThan(0);
  }, HEAVY_TEST_MS);

  it('a capsule\'s item keeps its round ends in inHazardItem', () => {
    const b = bed();
    const h = lay(b, { kind: 'capsule', x0: b.x - U * 4, y0: b.y, x1: b.x + U * 4, y1: b.y, r: U * 2 });
    const row = rowsOf(b).get(h.id)![0]!;
    expect(row).toMatchObject({ kind: 'hazard', size: U * 2, size2: 0, angle: 0 });
    // Past its end by less than its half width, on its middle line: inside. At the corner of the rectangle that holds it: outside.
    expect(inHazardItem(row, b.x + U * 5, b.y)).toBe(true);
    expect(inHazardItem(row, b.x + U * 6 - HAIR, b.y + U * 2 - HAIR)).toBe(false);
  });

  it('the stand-in lays the box\'s rectangle and no round end, in the tell and live', () => {
    const b = bed();
    const asked = boxes(b);
    const laid = asked.flatMap((a) => [{ a, h: lay(b, a.box) }, { a, h: lay(b, a.box, { phase: 'live' }) }]);
    const rows = rowsOf(b);
    for (const { a, h } of laid) {
      const row = rows.get(h.id)![0]!;
      const said = `${h.phase}: box ${a.half / U} by ${a.box.w / U}, way ${a.box.hx}, ${a.box.hy}`;
      const parts = partsOf(row);
      expect(parts.length, said).toBeGreaterThan(0);
      // Nothing round is laid for it: every part is a rectangle.
      expect(parts.map((p) => p.shape).filter((s) => s !== 'box'), said).toEqual([]);
      // Its fill is the box: the same middle, as long, as wide, turned its way.
      const fill = parts[0]!;
      expect(Math.hypot(fill.x - a.box.x, fill.y - a.box.y), said).toBeLessThan(HAIR);
      expect(fill.sx, said).toBeCloseTo(2 * a.half, 12);
      expect(fill.sy, said).toBeCloseTo(2 * a.box.w, 12);
      expect(Math.cos(fill.rot) * a.half, said).toBeCloseTo(a.box.hx, 12);
      expect(Math.sin(fill.rot) * a.half, said).toBeCloseTo(a.box.hy, 12);
      // No part reaches past the box: the four corners of each lie in it, to a hair.
      const wide = grown(a.box, HAIR * 4)!;
      for (const p of parts) {
        const ux = Math.cos(p.rot);
        const uy = Math.sin(p.rot);
        for (const i of [-1, 1]) for (const k of [-1, 1]) {
          const corner = { x: p.x + (ux * p.sx * i) / 2 - (uy * p.sy * k) / 2, y: p.y + (uy * p.sx * i) / 2 + (ux * p.sy * k) / 2 };
          expect(ref(wide, corner), `${said}: a part ${p.sx} by ${p.sy} at ${p.x}, ${p.y}`).toBe(true);
        }
      }
    }
  });
});

describe('a lane with square ends, cleared behind what runs it', () => {
  /** A lane's box along `way`, its back edge at the bed's place, `long` units long and `wide` units half wide. */
  function told(b: { x: number; y: number }, way: readonly [number, number], long: number, wide: number): { box: BoxShape; ux: number; uy: number } {
    const far = Math.hypot(way[0], way[1]);
    const ux = way[0] / far;
    const uy = way[1] / far;
    return { box: shapeBox(b.x, b.y, b.x + ux * long * U, b.y + uy * long * U, wide * U), ux, uy };
  }

  it('what is kept is the rectangle from the back of what hurts to the lane\'s far edge, also where less is left than the lane is wide', () => {
    const b = { x: U * 2, y: U * 7 };
    const LONG = 16;
    const WIDE = 2;
    const now = count();
    const before = count();
    let shortLeft = 0;
    for (const way of WAYS) {
      const { box, ux, uy } = told(b, way, LONG, WIDE);
      const lane = laneOf(box)!;
      // What hurts: a circle of one unit, its middle `at` units along the lane: its back lies one unit behind.
      for (let at = 2; at < LONG + 1; at += 1 / 2) {
        const hurt: AnyShape = { kind: 'circle', x: b.x + ux * at * U, y: b.y + uy * at * U, r: U };
        const kept = keptLane(lane, hurt);
        const said = `way ${way[0]}, ${way[1]}, what hurts at ${at}`;
        // The rectangle left: from the back of what hurts to the far edge.
        const left = shapeBox(b.x + ux * (at - 1) * U, b.y + uy * (at - 1) * U, b.x + ux * LONG * U, b.y + uy * LONG * U, WIDE * U);
        const leftHalf = ((LONG - at + 1) * U) / 2;
        expect(kept.r, said).toBe(WIDE * U);
        expect(kept.half, said).toBeCloseTo(leftHalf, 12);
        const rect = rectOf(kept);
        expect(rect, said).not.toBeNull();
        hold(left, (p) => ref(rect!, p), now);
        if (leftHalf < WIDE * U) {
          shortLeft += 1;
          // Shorter than wide: the two ends are one place, the middle of what is left.
          expect(Math.hypot(kept.x1 - kept.x0, kept.y1 - kept.y0), said).toBe(0);
          expect([kept.x0, kept.y0].map((n, i) => n - [left.x, left.y][i]!).every((d) => Math.abs(d) < HAIR), said).toBe(true);
          // RED CONTROL: read by its ends alone it is a square as wide as the lane.
          hold(left, (p) => ref(rectByEnds(kept), p), before);
        }
      }
      // Behind the lane's back edge nothing is cut; at its far edge and past it nothing is left: a point with no width.
      expect(keptLane(lane, { kind: 'circle', x: b.x - ux * U * 3, y: b.y - uy * U * 3, r: U })).toEqual(lane);
      for (const past of [LONG + 2, LONG + 9]) {
        const gone = keptLane(lane, { kind: 'circle', x: b.x + ux * past * U, y: b.y + uy * past * U, r: U });
        expect([gone.r, gone.half, Math.hypot(gone.x1 - gone.x0, gone.y1 - gone.y0)], `way ${way[0]}, ${way[1]}, past ${past}`).toEqual([0, 0, 0]);
        expect(Math.hypot(gone.x0 - (b.x + ux * LONG * U), gone.y0 - (b.y + uy * LONG * U)), `way ${way[0]}, ${way[1]}, past ${past}`).toBeLessThan(HAIR);
      }
    }
    expect(shortLeft).toBeGreaterThan(0);
    expect(now.yes).toBeGreaterThan(0);
    expect([now.missed, now.over]).toEqual([0, 0]);
    expect(before.over).toBeGreaterThan(0);
  }, HEAVY_TEST_MS);

  it('a lane not longer than wide is cut along its own way, though its two ends are one place', () => {
    const b = { x: 0 - U * 4, y: U };
    for (const way of WAYS) {
      // Two units long, three units half wide: shorter than wide.
      const { box, ux, uy } = told(b, way, 2, 3);
      const lane = laneOf(box)!;
      // What hurts: a point one unit along it.
      const kept = keptLane(lane, { kind: 'circle', x: b.x + ux * U, y: b.y + uy * U, r: 0 });
      const left = shapeBox(b.x + ux * U, b.y + uy * U, b.x + ux * U * 2, b.y + uy * U * 2, U * 3);
      const got = count();
      const rect = rectOf(kept);
      expect(rect, `way ${way[0]}, ${way[1]}`).not.toBeNull();
      hold(left, (p) => ref(rect!, p), got);
      expect([got.missed, got.over], `way ${way[0]}, ${way[1]}`).toEqual([0, 0]);
    }
  });

  it('a lane whose hurt shape is the whole lane is kept whole: the capsule that lies in its rectangle, along it or across it', () => {
    // The boss's stand-in of a lane (the boss agent's mail of Dec 3, 2026, 5:18 PM MT: "Hazard.shape is a
    // STAND-IN capsule inside the rectangle (ACROSS the lane where shorter than wide)"), put together here by
    // the same words: as wide as the lane and drawn in at both ends, or across it, as long as the lane is wide.
    const b = bed();
    const tick = b.state.clock.tick;
    const laid: { box: BoxShape; h: Hazard }[] = [];
    for (const a of boxes(b)) {
      const { box, half } = a;
      const ux = box.hx / half;
      const uy = box.hy / half;
      const inner = half - box.w;
      const hurt: AnyShape = inner >= 0
        ? { kind: 'capsule', x0: box.x - ux * inner, y0: box.y - uy * inner, x1: box.x + ux * inner, y1: box.y + uy * inner, r: box.w }
        : { kind: 'capsule', x0: box.x + uy * inner, y0: box.y - ux * inner, x1: box.x - uy * inner, y1: box.y + ux * inner, r: half };
      // Kept whole, to a hair (the back of what hurts is worked along the lane, the lane's back edge is not).
      const whole = laneOf(box)!;
      const kept = keptLane(whole, hurt);
      for (const key of ['x0', 'y0', 'x1', 'y1', 'r', 'half', 'way'] as const) expect(Math.abs(kept[key]! - whole[key]!), `${key}, box ${half / U} by ${box.w / U}`).toBeLessThan(HAIR);
      // In the picture: live, of a kind that is cleared behind its body (a crack that burns its whole lane).
      laid.push({ box, h: lay(b, hurt, { phase: 'live', tellAt: tick, mark: { kind: 'lane', shape: box, from: tick } }) });
    }
    const rows = rowsOf(b);
    const got = count();
    for (const { box, h } of laid) {
      const row = rows.get(h.id)![0]!;
      expect(row).toMatchObject({ kind: 'hazard', mark: 'lane', form: 'live', size: box.w });
      hold(box, (p) => inHazardItem(row, p.x, p.y), got);
    }
    expect(got.yes).toBeGreaterThan(0);
    expect([got.missed, got.over]).toEqual([0, 0]);
  });
});

describe('a box is ground, and a missile only where it is the travelling front of a bolt line', () => {
  // The two lines of the lead's list that know a lane by its kind (INTEGRATION.md: the scene's isShot, and
  // the model's row of a shot): a missile is a disk swept from where it was to where it is, a capsule (the
  // manager's word of a swept shot's line, "as wide as the disk, round at both ends", the lead's mail of
  // Dec 3, 2026, 7:55 AM MT), and a box stands (src/sim/contract/types.ts, BoxShape: "what stands is a
  // middle and a half vector"). So a box that is live and spent by its first hit is laid on the ground, with
  // square ends, and no shot is listed for it.
  it('a live box spent by its first hit is no shot: it is listed as ground, with square ends', () => {
    const b = bed();
    const box = shapeBox(b.x - U * 4, b.y, b.x + U * 4, b.y, U);
    const h = lay(b, box, { phase: 'live', once: true });
    expect(isShot(h)).toBe(false);
    expect(isGround(h, b.state.clock.tick)).toBe(true);
    // The control: the capsule that lies in the same box, laid the same way, is a shot.
    const flown = lay(b, { kind: 'capsule', x0: b.x - U * 3, y0: b.y, x1: b.x + U * 3, y1: b.y, r: U }, { phase: 'live', once: true });
    expect(isShot(flown)).toBe(true);
    const rows = rowsOf(b);
    expect(rows.get(h.id)!.map((r) => r.kind)).toEqual(['hazard']);
    expect(rows.get(h.id)![0]!).toMatchObject({ size: U, form: 'live' });
    expect(rows.get(h.id)![0]!.size2).toBeCloseTo(U * 4, 12);
    expect(rows.get(flown.id)!.map((r) => r.kind)).toEqual(['shot']);
  });

  // TURNED on Dec 10, 2026 (the lead's ruling of 8:58 PM MT; the scene's builder's loan of 8:59 PM and 9:00 PM
  // MT to the lords' builder). Before: "a bolt line whose flying shape were a box lists its ground and no
  // shot". A lord's lane is the contract's box since the keeper's row O823, and a front of it that travels
  // hurts as it runs (game-plan/ENEMIES-lords.md l.188 "Only its moving front hits", l.667 "only the moving
  // head ... hurts"; game-plan/ENEMIES-animation.md l.92 "The leading body or object is the hurt shape, never
  // the whole lane at once"). So of the kinds of GROUND_AND_SHOT a live `once` box that is NOT its whole told
  // line is ground AND a shot, as a capsule is; one that IS its whole told line is ground alone, as a capsule is.
  // THE SHOT OF A BOX (PICK, no line of the plan says where a front's shot lies): the capsule that lies in the
  // box (laneOf), its head at that capsule's far end, the front; as wide as the box; its way the box's own.
  it('a bolt line whose flying shape is a box that is not its whole told line lists its ground and a shot: the shot at the front of the capsule that lies in the box', () => {
    const b = bed();
    const tick = b.state.clock.tick;
    const line: AnyShape = shapeBox(b.x - U * 6, b.y, b.x + U * 6, b.y, U);
    // Longer than wide, run toward +x: the capsule in it ends one half width short of its far flat end.
    const long = lay(b, shapeBox(b.x - U * 3, b.y, b.x + U, b.y, U), { phase: 'live', once: true, mark: { kind: 'boltLine', shape: line, from: tick } });
    // Not longer than wide, run toward -x: the capsule in it is its middle alone.
    const short = lay(b, shapeBox(b.x + U * 4, b.y + U * 4, b.x + U * 2, b.y + U * 4, U), { phase: 'live', once: true, mark: { kind: 'boltLine', shape: shapeBox(b.x + U * 6, b.y + U * 4, b.x - U * 6, b.y + U * 4, U), from: tick } });
    expect(isShot(long)).toBe(true);
    expect(isShot(short)).toBe(true);
    const rows = rowsOf(b);
    expect(rows.get(long.id)!.map((r) => r.kind).sort()).toEqual(['hazard', 'shot']);
    expect(rows.get(short.id)!.map((r) => r.kind).sort()).toEqual(['hazard', 'shot']);
    const shotOf = (h: Hazard): DrawItem => rows.get(h.id)!.find((r) => r.kind === 'shot')!;
    expect(shotOf(long)).toMatchObject({ size: U, form: 'live' });
    expect(shotOf(long).x).toBeCloseTo(b.x, 12);
    expect(shotOf(long).y).toBeCloseTo(b.y, 12);
    expect(shotOf(long).angle).toBeCloseTo(0, 12);
    expect(shotOf(short)).toMatchObject({ size: U, form: 'live' });
    expect(shotOf(short).x).toBeCloseTo(b.x + U * 3, 12);
    expect(shotOf(short).y).toBeCloseTo(b.y + U * 4, 12);
    expect(Math.abs(shotOf(short).angle!)).toBeCloseTo(Math.PI, 12);
    // Its flight, as a missile's (shot-flights.ts): its mouth is the first end of the capsule that lay in it
    // at the first tick the scene saw it, and the way flown is the way from that mouth to the front.
    expect(shotOf(long).from!.x).toBeCloseTo(b.x - U * 2, 12);
    expect(shotOf(long).from!.y).toBeCloseTo(b.y, 12);
    expect(shotOf(long).flown).toBeCloseTo(U * 2, 12);
    expect(shotOf(short).from!.x).toBeCloseTo(b.x + U * 3, 12);
    expect(shotOf(short).from!.y).toBeCloseTo(b.y + U * 4, 12);
    expect(shotOf(short).flown).toBeCloseTo(0, 12);
    // A tick on, the front has run three units along its line: the picture of the tick's first moment has the
    // head where the front was, the picture of its last where the front is, and the way flown grows by the run.
    b.state.clock.tick += 1;
    long.shape = shapeBox(b.x, b.y, b.x + U * 4, b.y, U) as Shape;
    b.model.tick(b.state, []);
    const at = (alpha: number): DrawItem => copy(b.model.list(b.state, alpha)).find((r) => r.id === long.id && r.kind === 'shot')!;
    expect(at(0).x).toBeCloseTo(b.x, 12);
    expect(at(0).flown).toBeCloseTo(U * 2, 12);
    expect(at(1).x).toBeCloseTo(b.x + U * 3, 12);
    expect(at(1).y).toBeCloseTo(b.y, 12);
    expect(at(1).flown).toBeCloseTo(U * 5, 12);
    expect(at(1).from!.x).toBeCloseTo(b.x - U * 2, 12);
    expect(at(1).x2).toBeCloseTo(b.x, 12);
    expect(at(1).angle).toBeCloseTo(0, 12);
  });

  it('a bolt line whose box is its whole told line is ground alone, either end first; and a box with any other mark is no shot', () => {
    const b = bed();
    const tick = b.state.clock.tick;
    const whole = lay(b, shapeBox(b.x - U * 6, b.y, b.x + U * 6, b.y, U), { phase: 'live', once: true, mark: { kind: 'boltLine', shape: shapeBox(b.x - U * 6, b.y, b.x + U * 6, b.y, U), from: tick } });
    const turned = lay(b, shapeBox(b.x + U * 6, b.y + U * 4, b.x - U * 6, b.y + U * 4, U), { phase: 'live', once: true, mark: { kind: 'boltLine', shape: shapeBox(b.x - U * 6, b.y + U * 4, b.x + U * 6, b.y + U * 4, U), from: tick } });
    const lane = lay(b, shapeBox(b.x - U, b.y + U * 8, b.x + U, b.y + U * 8, U), { phase: 'live', once: true, mark: { kind: 'lane', shape: shapeBox(b.x - U * 6, b.y + U * 8, b.x + U * 6, b.y + U * 8, U), from: tick } });
    for (const h of [whole, turned, lane]) expect(isShot(h)).toBe(false);
    const rows = rowsOf(b);
    for (const h of [whole, turned, lane]) expect(rows.get(h.id)!.map((r) => r.kind)).toEqual(['hazard']);
  });
});
