// THE MUSTER LINE'S ROW AS A BOX (the mapper's row O2045; the boss roles' builder's mail of Dec 11, 2026,
// 10:10 AM MT: on his head 822b148c the live row is the contract's box, shapeBox: its first end on the
// aisle's edge, its far end on the wall on the row's line nearest the ring's middle, its half width half the
// row's depth; card W4, game-plan/ENEMIES-bosses.md l.519 to l.528: "The row hurts (Hit) along its whole
// length"). The band is seen where it hurts all the same (muster-band.test.ts holds the capsule).
// WHAT IS HELD (src/scenes/level/muster-band.ts, musterRowOf):
//  - a live side whose shape is a box with a length and a width has ONE band, plain or the effects' painter's;
//  - its first middle lies half the depth out from the aisle's edge, so the band's near end IS the aisle's
//    edge and nothing of it reaches into the gap; its second middle is the box's far end; its size the box's
//    half width;
//  - the plain band says its rectangle (size2 and angle, as a box's lane does): it holds the box whole, and
//    what it holds past the box's far end lies beyond the wall;
//  - a box shorter than half its depth: both middles one place, half the depth out from the aisle's edge;
//    the side is said by the printed mark;
//  - a locked ring's fence is said on the band;
//  - a box with no length, or with no width, is no row.
// The boxes are the test's own laying, as the role's rowOf lays them; no ride of that head is made here.
// Every number is read from the made state; the lengths are the test's own, in shares of the ring's radius
// and in ticks, and are no number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import { kitCard } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, shapeBox } from '../../../src/sim/contract/index';
import type { Hazard, HazardMark, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { hazardLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK } from '../../../src/scenes/level/muster-band';
import { register, unregister } from '../../../src/world/index';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** A test of the list alone: no ride. */
const TEST_MS = 60_000;
/** The Muster Line's name, from its card. */
const MUSTER = kitCard('W4').name;
/** How near two lengths of the picture are one length: the test's own. */
const NEAR = 1e-6;
/**
 * The made march, in shares of the ring's radius and in ticks: the test's own. `edge`: the aisle's edge
 * across the march on each side; `deep`: the row's depth; `front`: the row's front along the march from the
 * ring's middle; `span`: the ticks of a phase.
 */
const AT = { edge: 1 / 8, deep: 1 / 10, front: -1 / 4, span: 30 } as const;
/** The two sides of the aisle: to the march's left and to its right. */
const SIDES = [-1, 1] as const;

interface Ring { x: number; y: number; r: number }
interface Box { kind: 'box'; x: number; y: number; hx: number; hy: number; w: number }
interface Made { state: State; model: SceneModel; sides: Hazard[]; boxes: Box[]; ring: Ring }

/** The wall across the march on the row's line nearest the ring's middle, from that middle. */
function wallOf(ring: Ring): number {
  const to = AT.front * ring.r;
  const from = to - AT.deep * ring.r;
  const inner = Math.min(Math.max(0, from), to);
  return Math.sqrt(ring.r * ring.r - inner * inner);
}

/**
 * One side's row: a box across the march, its first end on the aisle's edge, `edge` from the ring's middle
 * across the march, its far end on the wall on the row's line nearest the ring's middle, half the made depth
 * its half width. The march runs along x.
 */
function rowOf(ring: Ring, side: number, edge: number): Box {
  const w = (AT.deep * ring.r) / 2;
  const along = AT.front * ring.r - w;
  return shapeBox(ring.x + along, ring.y + side * edge, ring.x + along, ring.y + side * wallOf(ring), w);
}

/** One side's printed mark: the floor from the row's back along the march to the far wall, from the aisle's edge to the wall. */
function markOf(ring: Ring, side: number, from: number): HazardMark {
  const edge = AT.edge * ring.r;
  const across = side * (edge + ring.r) / 2;
  return { kind: 'stampede', shape: shapeBox(ring.x + (AT.front - AT.deep) * ring.r, ring.y + across, ring.x + ring.r, ring.y + across, (ring.r - edge) / 2), from };
}

/** A state whose only hazards are the row's two sides, live, each the shape `shape` gives; `locked`: the ring's wall stands locked. */
function made(shape: (ring: Ring, side: number) => Hazard['shape'], locked = false): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  const fight = state.boss;
  if (!fight || !fight.ring) throw new Error('the demo scene has no ring');
  if (locked) fight.ring = { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r, locked: true };
  const ring = { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r };
  state.hazards = [];
  const tick = state.clock.tick;
  const boxes: Box[] = [];
  const sides = SIDES.map((side) => {
    const s = shape(ring, side);
    if (s.kind === 'box') boxes.push(s);
    return addHazard(state, {
      ownerId: fight.enemyId, owner: 'boss', attack: MUSTER, class: 'Hit', phase: 'live', shape: s,
      liveAt: tick - 1, endAt: tick + AT.span * 2, once: false, own: {}, tellAt: tick - AT.span,
      mark: markOf(ring, side, tick - AT.span),
    });
  });
  const model = modelLessEdges();
  model.tick(state, []);
  return { state, model, sides, boxes, ring };
}

/** The row as the role lays it: from the made aisle's edge to the wall. */
const whole = (ring: Ring, side: number): Box => rowOf(ring, side, AT.edge * ring.r);
/** A row shorter than half its depth: its floor a quarter of the depth long. */
const short = (ring: Ring, side: number): Box => rowOf(ring, side, wallOf(ring) - (AT.deep * ring.r) / 4);

const itemsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => list.filter((o) => o.id === h.id && (o.kind === 'hazard' || o.kind === 'warning' || o.kind === 'shot' || o.kind === 'burst'));
const bandsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => itemsOf(list, h).filter((o) => o.mark === undefined);
const SHARES = [0, 1 / 2, 1] as const;

/** A box's length, its way out from the gap, and its two ends. */
function endsOf(b: Box): { long: number; ux: number; uy: number; ax: number; ay: number; bx: number; by: number } {
  const half = Math.hypot(b.hx, b.hy);
  return { long: half * 2, ux: b.hx / half, uy: b.hy / half, ax: b.x - b.hx, ay: b.y - b.hy, bx: b.x + b.hx, by: b.y + b.hy };
}

/** The band's five numbers against the box: first middle, second middle, size. */
function expectBand(band: DrawItem, b: Box, what: string): void {
  const e = endsOf(b);
  const reach = Math.max(e.long, b.w);
  expect(band.x, `${what}: the first middle, x`).toBeCloseTo(e.ax + e.ux * b.w);
  expect(band.y, `${what}: the first middle, y`).toBeCloseTo(e.ay + e.uy * b.w);
  expect(band.x2, `${what}: the second middle, x`).toBeCloseTo(e.ax + e.ux * reach);
  expect(band.y2, `${what}: the second middle, y`).toBeCloseTo(e.ay + e.uy * reach);
  expect(band.size, `${what}: the size`).toBe(b.w);
  // The near end: the first middle less the size, against the way out. It is the aisle's edge.
  expect(Math.hypot(band.x - e.ux * band.size - e.ax, band.y - e.uy * band.size - e.ay), `${what}: the band's near end is the aisle's edge`).toBeLessThanOrEqual(NEAR);
}

describe('the Muster Line\'s row as a box is seen where it hurts: the plain band (O2045)', () => {
  it('RED FIRST: each live side is its printed mark and ONE band more, a plain live danger band that says its rectangle', () => {
    const m = made(whole);
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      m.sides.forEach((h, k) => {
        const what = `side ${h.id}, the picture at ${share}`;
        const b = m.boxes[k]!;
        const e = endsOf(b);
        expect(e.long, `${what}: the made row is longer than it is deep`).toBeGreaterThan(b.w * 2);
        expect(itemsOf(list, h).map((o) => [o.kind, o.mark]), what).toEqual([['hazard', h.mark!.kind], ['hazard', undefined]]);
        const band = bandsOf(list, h)[0]!;
        expectBand(band, b, what);
        expect(band.x2, what).toBeCloseTo(e.bx);
        expect(band.y2, what).toBeCloseTo(e.by);
        expect(band.form, what).toBe('live');
        expect(band.t, what).toBe(1);
        expect(band.look, what).toBe(hazardLook('capsule', h.class));
        expect([band.liveAt, band.endAt], what).toEqual([h.liveAt, h.endAt]);
        // Its rectangle: half its length about the middle of its two middles, and its way.
        expect(band.size2, `${what}: the rectangle's half length`).toBeCloseTo(Math.hypot(band.x2 - band.x, band.y2 - band.y) / 2 + band.size);
        expect(band.angle, `${what}: the rectangle's way`).toBeCloseTo(Math.atan2(b.hy, b.hx));
        // The rectangle holds the box whole: from the aisle's edge to the far end or past it.
        const mx = (band.x + band.x2) / 2, my = (band.y + band.y2) / 2;
        const near = (e.ax - mx) * e.ux + (e.ay - my) * e.uy;
        const far = (e.bx - mx) * e.ux + (e.by - my) * e.uy;
        expect(Math.abs(near + band.size2), `${what}: the rectangle begins on the aisle's edge`).toBeLessThanOrEqual(NEAR);
        expect(far, `${what}: the rectangle reaches the far end`).toBeLessThanOrEqual(band.size2 + NEAR);
        // What lies past the box's far end lies beyond the wall: the far end's two corners are on it or past it.
        for (const sign of SIDES) {
          const cx = e.bx - e.uy * b.w * sign, cy = e.by + e.ux * b.w * sign;
          expect(Math.hypot(cx - m.ring.x, cy - m.ring.y), `${what}: a far corner on the wall or beyond it`).toBeGreaterThanOrEqual(m.ring.r - NEAR);
        }
      });
      // Over every mark's fill and under every body, as the capsule's band is.
      const bands = m.sides.map((h) => list.indexOf(bandsOf(list, h)[0]!));
      const marks = list.map((o, i) => (o.kind === 'hazard' && o.mark !== undefined ? i : -1)).filter((i) => i >= 0);
      const bodies = list.map((o, i) => (o.kind === 'enemy' || o.kind === 'rider' ? i : -1)).filter((i) => i >= 0);
      expect(bodies.length, `the picture at ${share}`).toBeGreaterThan(0);
      expect(Math.min(...bands), `the picture at ${share}`).toBeGreaterThan(Math.max(...marks));
      expect(Math.max(...bands), `the picture at ${share}`).toBeLessThan(Math.min(...bodies));
    }
  }, TEST_MS);

  it('RED FIRST: a row shorter than half its depth: both middles one place, half the depth out from the aisle\'s edge, the rectangle said', () => {
    const m = made(short);
    const list = m.model.list(m.state, 0);
    m.sides.forEach((h, k) => {
      const what = `side ${h.id}`;
      const b = m.boxes[k]!;
      expect(endsOf(b).long, `${what}: the made row is shorter than half its depth`).toBeLessThan(b.w);
      expect(bandsOf(list, h).length, `${what}: one band`).toBe(1);
      const band = bandsOf(list, h)[0]!;
      expectBand(band, b, what);
      expect([band.x2, band.y2], what).toEqual([band.x, band.y]);
      expect(band.size2, what).toBeCloseTo(band.size);
      expect(band.angle, what).toBeCloseTo(Math.atan2(b.hy, b.hx));
    });
  }, TEST_MS);

  it('RED FIRST: the locked ring\'s fence is said on each band', () => {
    const m = made(whole, true);
    const list = m.model.list(m.state, 0);
    for (const h of m.sides) {
      const bands = bandsOf(list, h);
      expect(bands.length, `side ${h.id}: one band`).toBe(1);
      expect(bands[0]!.paintCut?.ring, `side ${h.id}: the fence said`).toEqual(m.ring);
    }
  }, TEST_MS);

  it('a box with no length, and a box with no width, is no row: its printed mark alone', () => {
    for (const shape of [
      (ring: Ring, side: number): Box => { const b = whole(ring, side); return { ...b, hx: 0, hy: 0 }; },
      (ring: Ring, side: number): Box => { const b = whole(ring, side); return { ...b, w: 0 }; },
    ]) {
      const m = made(shape);
      const list = m.model.list(m.state, 0);
      for (const h of m.sides) expect(bandsOf(list, h), `side ${h.id}`).toEqual([]);
    }
  }, TEST_MS);
});

describe('the Muster Line\'s row as a box: the effects\' painter\'s picture (kind burst, look muster.band)', () => {
  let painted = false;
  const paint = (): void => {
    register(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM, () => undefined);
    painted = true;
  };
  afterEach(() => {
    if (painted) unregister(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM);
    painted = false;
  });
  /** The way out from the gap as the item says it. */
  const outOf = (o: DrawItem): [number, number] => [-Math.sin(o.angle) * o.value, Math.cos(o.angle) * o.value];

  it('RED FIRST: each live side is its printed mark and ONE band of the painter\'s: the middles, the size, the march\'s way, the share of the march, the side', () => {
    paint();
    const m = made(whole);
    for (const share of SHARES) {
      const list = m.model.list(m.state, share);
      m.sides.forEach((h, k) => {
        const what = `side ${h.id}, the picture at ${share}`;
        const b = m.boxes[k]!;
        const e = endsOf(b);
        expect(itemsOf(list, h).map((o) => [o.kind, o.mark]), what).toEqual([['hazard', h.mark!.kind], [MUSTER_BAND_KIND, undefined]]);
        const band = bandsOf(list, h)[0]!;
        expectBand(band, b, what);
        expect([band.look, band.form], what).toEqual([MUSTER_BAND_LOOK, MUSTER_BAND_FORM]);
        const box = h.mark!.shape;
        if (box.kind !== 'box') throw new Error('the made mark is no box');
        expect(band.angle, what).toBe(Math.atan2(box.hy, box.hx));
        expect(band.t, what).toBe(Math.min(1, Math.max(0, (m.state.clock.tick + share - h.liveAt) / (h.endAt - h.liveAt))));
        expect(band.value, what).toBe(SIDES[k]);
        const out = outOf(band);
        expect(out[0], what).toBeCloseTo(e.ux);
        expect(out[1], what).toBeCloseTo(e.uy);
      });
    }
  }, TEST_MS);

  it('RED FIRST: a row shorter than half its depth says its side all the same, and with no printed mark too', () => {
    paint();
    for (const bare of [false, true]) {
      const m = made(short);
      if (bare) for (const h of m.sides) delete h.mark;
      const list = m.model.list(m.state, 0);
      m.sides.forEach((h, k) => {
        const what = `side ${h.id}${bare ? ', no printed mark' : ''}`;
        const b = m.boxes[k]!;
        const e = endsOf(b);
        const band = list.find((o) => o.id === h.id && o.kind === MUSTER_BAND_KIND);
        expect(band, `${what}: one band of the painter's`).toBeDefined();
        expectBand(band!, b, what);
        expect([band!.x2, band!.y2], what).toEqual([band!.x, band!.y]);
        // By the printed mark the side is the march's own; with none the hazard says no way of its march, and
        // the side is 1 or -1 with the way that goes with it: the way out is the box's all the same.
        if (bare) expect(Math.abs(band!.value), what).toBe(1);
        else expect(band!.value, what).toBe(SIDES[k]);
        const out = outOf(band!);
        expect(out[0], what).toBeCloseTo(e.ux);
        expect(out[1], what).toBeCloseTo(e.uy);
      });
    }
  }, TEST_MS);

  it('RED FIRST: the locked ring\'s fence is said on each band of the painter\'s', () => {
    paint();
    const m = made(whole, true);
    const list = m.model.list(m.state, 0);
    for (const h of m.sides) {
      const bands = bandsOf(list, h);
      expect(bands.length, `side ${h.id}: one band`).toBe(1);
      expect(bands[0]!.kind, `side ${h.id}`).toBe(MUSTER_BAND_KIND);
      expect(bands[0]!.paintCut?.ring, `side ${h.id}: the fence said`).toEqual(m.ring);
    }
  }, TEST_MS);
});
