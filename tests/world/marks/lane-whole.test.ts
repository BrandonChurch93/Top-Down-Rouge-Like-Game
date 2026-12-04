// A lane's row that says its rectangle whole (SCENE 29 rev 13, src/scenes/level/footprint.ts, Lane, and
// model.ts: "a lane's row carries `size2` = half and `angle` = way (0 and 0 on a capsule)"; asked by the
// marks' painter in the lead's mail of Dec 3, 2026, 5:05 PM MT: "a lane shorter than it is wide: the two ends
// are one place, `size2` the half length and `angle` its way"). The card of such a row is the rectangle
// itself: its middle is the place half way between the row's two ends, `size2` is half its length from flat
// end to flat end, `angle` the way of its length, `size` half its width. A row that says none (`size2` 0: a
// capsule, a point, every lane of a rules' build that lays no box) is read by its two ends alone, as before.
// BUILD-36: the paint is that rectangle grown by the outset as a true offset with round corners, and it
// never shows less than what hurts. The sizes here are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { cardOf, fill, paintNumbers, stroke, type Lay } from '../../../src/world/marks/index';
import { SOLID_LOOK, hazard, warning } from '../../../src/world/marks/paint';
import { count, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const o = paintNumbers().outsetL;
const EPS = 0.004;
const STEP = 0.037;
const PAST = 0.3;

/** A rectangle of the test: its middle, half its length, half its width, the way of its length. */
interface Rect { x: number; y: number; half: number; w: number; way: number }

const RECTS: Record<string, Rect> = {
  // Longer than wide: the capsule that lies in it has two ends.
  long: { x: -1, y: 3.4, half: 4.9, w: 0.8, way: -0.11 },
  thin: { x: 6, y: -2.2, half: 0.75, w: 0.13, way: 3.7 },
  // As long as wide, and shorter: the row's two ends are one place.
  even: { x: 2, y: 1, half: 0.7, w: 0.7, way: 0.9 },
  short: { x: 1, y: 1, half: 0.3, w: 0.8, way: 0.6 },
  // Turned an eighth: where a square that is not turned parts from it the most.
  eighth: { x: -3, y: -2, half: 0.25, w: 0.9, way: Math.PI / 4 },
  sliver: { x: 0.5, y: -4, half: 0.02, w: 0.6, way: 2.2 },
  // No width: a line with a length.
  noWidth: { x: 4, y: 4, half: 1.2, w: 0, way: -2 },
};

/** The row the scene lists of a box (footprint.ts, laneOf, and model.ts): the capsule that lies in it, its half length, its way. */
function rowOf(r: Rect, more: Partial<WorldItem> = {}): WorldItem {
  const inner = Math.max(0, r.half - r.w);
  const ux = Math.cos(r.way);
  const uy = Math.sin(r.way);
  return {
    ...item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, x: r.x - ux * inner, y: r.y - uy * inner, x2: r.x + ux * inner, y2: r.y + uy * inner, size: r.w, size2: r.half, angle: r.way }),
    mark: 'lane', ...more,
  } as WorldItem;
}

/** A place of the rectangle's own frame: `a` along its way from its middle, `b` to the left of it. */
const at = (r: Rect, a: number, b: number): [number, number] => [r.x + Math.cos(r.way) * a - Math.sin(r.way) * b, r.y + Math.sin(r.way) * a + Math.cos(r.way) * b];

/** How far a place lies from the rectangle: above 0 outside it, below 0 inside it. The true distance. */
function from(r: Rect, x: number, y: number): number {
  const along = Math.abs((x - r.x) * Math.cos(r.way) + (y - r.y) * Math.sin(r.way)) - r.half;
  const across = Math.abs(-(x - r.x) * Math.sin(r.way) + (y - r.y) * Math.cos(r.way)) - r.w;
  return along > 0 || across > 0 ? Math.hypot(Math.max(along, 0), Math.max(across, 0)) : Math.max(along, across);
}

/** The places of a lattice about a rectangle, level with the picture (not with the rectangle), past its paint. */
function* lattice(r: Rect): Generator<[number, number]> {
  const reach = Math.hypot(r.half, r.w) + o + PAST;
  for (let y = r.y - reach; y <= r.y + reach; y += STEP) for (let x = r.x - reach; x <= r.x + reach; x += STEP) yield [x, y];
}

function laid(run: (lay: Lay) => void): Part[] {
  const { sink, parts } = recorder();
  run((shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1));
  return parts;
}

function painted(it: WorldItem, now = 520): Part[] {
  const rec = recorder(1 / 32, now);
  (it.kind === 'warning' ? warning : hazard)(it, rec.sink);
  return rec.parts;
}

describe('a lane\'s row that says its rectangle whole is painted as that rectangle (SCENE 29 rev 13; BUILD-36)', () => {
  for (const [name, r] of Object.entries(RECTS)) {
    it(`${name}: the fill is the rectangle grown by the outset with round corners, laid once on every place`, () => {
      const card = cardOf(rowOf(r));
      expect(card).toMatchObject({ kind: 'lane', square: true });
      const parts = laid((lay) => fill(lay, card, o));
      let inside = 0;
      let outside = 0;
      for (const [x, y] of lattice(r)) {
        const d = from(r, x, y);
        if (Math.abs(d - o) < EPS) continue;
        const c = count(parts, x, y);
        if (d < o) inside++;
        else outside++;
        expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the rectangle`).toBe(d < o ? 1 : 0);
      }
      expect(inside).toBeGreaterThan(100);
      expect(outside).toBeGreaterThan(100);
    });

    it(`${name}: a line lies inward from the round-cornered outline, as wide as it is asked, and nowhere else`, () => {
      const card = cardOf(rowOf(r));
      for (const [g, w] of [[o, 0.06], [o - 0.05, 0.11], [0.1, 0.25]] as const) {
        const parts = laid((lay) => stroke(lay, card, g, w));
        let on = 0;
        for (const [x, y] of lattice(r)) {
          const d = from(r, x, y);
          if (Math.abs(d - g) < EPS || Math.abs(d - (g - w)) < EPS) continue;
          const c = count(parts, x, y);
          const where = `growth ${g}, width ${w}, at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the rectangle`;
          if (d > g || d < g - w) expect(c, where).toBe(0);
          else {
            on++;
            expect(c, where).toBeGreaterThan(0);
          }
        }
        expect(on).toBeGreaterThan(20);
      }
    });

    it(`${name}: the danger mark is painted on all of the grown rectangle and nowhere outside it, at every moment of its tell and in its strike`, () => {
      for (const more of [{ form: 'tell', t: 0 }, { form: 'tell', t: 0.4 }, { form: 'tell', t: 1 }, { form: 'live', t: 1, liveAt: 500, endAt: 560 }] as Partial<WorldItem>[]) {
        const parts = painted(rowOf(r, more));
        for (const [x, y] of lattice(r)) {
          const d = from(r, x, y);
          if (Math.abs(d - o) < EPS) continue;
          const c = count(parts, x, y);
          const where = `${more.form} ${more.t}, at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the rectangle`;
          if (d > o) expect(c, where).toBe(0);
          else expect(c, where).toBeGreaterThan(0);
        }
      }
    });

    it(`${name}: the tell's front runs along the rectangle's own way, from its first flat end to its far one`, () => {
      // Half way through the tell: more paint lies behind the front than ahead of it, on the middle line
      // and beside it, at a quarter of the painted length from each end.
      const parts = painted(rowOf(r, { form: 'tell', t: 0.5 }));
      const quarter = (r.half + o) / 2;
      for (const beside of [0, r.w * 0.5, -r.w * 0.5]) {
        expect(count(parts, ...at(r, -quarter, beside)), `beside ${beside}`).toBeGreaterThan(count(parts, ...at(r, quarter, beside)));
      }
    });
  }

  it('a rectangle longer than wide is the card its two ends alone say: the same paint, piece for piece', () => {
    for (const name of ['long', 'thin']) {
      const r = RECTS[name]!;
      for (const more of [{ form: 'tell', t: 0.4 }, { form: 'live', t: 1, liveAt: 500, endAt: 560 }] as Partial<WorldItem>[]) {
        const whole = painted(rowOf(r, more));
        const ends = painted({ ...rowOf(r, more), size2: 0, angle: 0 } as WorldItem);
        expect(whole.length, name).toBe(ends.length);
        for (let i = 0; i < whole.length; i++) {
          const a = whole[i]!;
          const b = ends[i]!;
          expect(a.shape, `${name} piece ${i}`).toBe(b.shape);
          expect(a.colour, `${name} piece ${i}`).toBe(b.colour);
          // A turn is the same turn a whole round on.
          expect(Math.cos(a.rot - b.rot), `${name} piece ${i} turn`).toBeCloseTo(1, 9);
          for (const k of ['x', 'y', 'sx', 'sy', 'alpha', 'p0', 'p1'] as const) expect(a[k], `${name} piece ${i} ${k}`).toBeCloseTo(b[k], 9);
        }
      }
    }
  });

  it('two ends a rounding apart say no way: the row\'s own way is read', () => {
    const r = RECTS['short']!;
    const row = rowOf(r);
    // The two ends as a sum could leave them: apart by less than any length of the game, across the way.
    const off = 1e-13;
    const askew = { ...row, x: row.x + Math.sin(r.way) * off, y: row.y - Math.cos(r.way) * off, x2: row.x2 - Math.sin(r.way) * off, y2: row.y2 + Math.cos(r.way) * off } as WorldItem;
    const parts = laid((lay) => fill(lay, cardOf(askew), o));
    for (const [x, y] of lattice(r)) {
      const d = from(r, x, y);
      if (Math.abs(d - o) < EPS) continue;
      expect(count(parts, x, y), `at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(d < o ? 1 : 0);
    }
  });

  it('a round-ended lane reads no rectangle: a Bolt line\'s row is its capsule whatever `size2` and `angle` hold', () => {
    const r = RECTS['long']!;
    const bolt = cardOf({ ...rowOf(r), mark: 'boltLine' } as WorldItem);
    expect(bolt).toMatchObject({ kind: 'lane', square: false });
    expect(bolt).toEqual(cardOf({ ...rowOf(r), mark: 'boltLine', size2: 0, angle: 0 } as WorldItem));
  });

  it('a row that says no rectangle (`size2` 0) is read by its two ends, as before: `angle` is not read', () => {
    const r = RECTS['long']!;
    const plain = { ...rowOf(r), size2: 0 } as WorldItem;
    expect(cardOf(plain)).toEqual(cardOf({ ...plain, angle: 0 } as WorldItem));
  });

  it('a thing that will stand solid on a rectangle shorter than wide: its bracket lies in the footprint, turned with it', () => {
    for (const name of ['short', 'eighth', 'even']) {
      const r = RECTS[name]!;
      const row = { ...rowOf(r), kind: 'warning', look: SOLID_LOOK, shape: 'capsule', mark: undefined } as unknown as WorldItem;
      const parts = painted(row);
      expect(parts.length, name).toBeGreaterThan(0);
      let on = 0;
      for (const [x, y] of lattice(r)) {
        const d = from(r, x, y);
        const c = count(parts, x, y);
        if (d > EPS) expect(c, `${name} at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L outside the footprint`).toBe(0);
        else if (c > 0) on++;
      }
      expect(on, name).toBeGreaterThan(10);
      // The back across each flat end: paint just inside the middle of each of the two.
      const inset = Math.min(r.half, r.w) * 0.1;
      for (const end of [-1, 1]) expect(count(parts, ...at(r, end * (r.half - inset), 0)), `${name} end ${end}`).toBeGreaterThan(0);
    }
  });

  it('a thing that will stand solid on a rectangle longer than wide is the bracket its two ends alone say, piece for piece', () => {
    const r = RECTS['long']!;
    const row = { ...rowOf(r), kind: 'warning', look: SOLID_LOOK, shape: 'capsule', mark: undefined } as unknown as WorldItem;
    const whole = painted(row);
    const ends = painted({ ...row, size2: 0, angle: 0 } as WorldItem);
    expect(whole.length).toBe(ends.length);
    expect(whole.length).toBeGreaterThan(0);
    for (let i = 0; i < whole.length; i++) {
      expect(whole[i]!.shape).toBe(ends[i]!.shape);
      expect(Math.cos(whole[i]!.rot - ends[i]!.rot), `piece ${i} turn`).toBeCloseTo(1, 9);
      for (const k of ['x', 'y', 'sx', 'sy'] as const) expect(whole[i]![k], `piece ${i} ${k}`).toBeCloseTo(ends[i]![k], 9);
    }
  });
});
