// A CLOSING WEDGE WITH AN OPEN HOLE (the lead's word of Dec 6, 2026, 6:57 PM MT: "NEXT, red first: ... the
// closing wedge, as you name them"; the row NOT DONE of tests/world/marks/fill-join.test.ts, "THE FAULT AS IT
// STANDS").
//
// THE SHAPE: a band wider than a half turn, so its safe wedge is narrower than a half turn, whose hole stays
// open under the paint (the hole less the growth is above 0) while the safe wedge is too narrow at the hole
// to stay open (shapes.ts, wedgeBuild: `closing`). The paint closes the wedge's mouth there, and the floor
// about the middle stays bare as an island: the round of the hole less the growth and, toward the wedge, a
// point between the rounds about the two corners where the sides end on the hole.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.132: the painted footprint is the hit shape grown; "Holes and
// safe wedges shrink by the same amount. Where that closes a hole or a wedge ... the footprint is painted
// closed there and nothing is drawn to mark the opening". LR333: paint the truth.
//
// THE FAULT, as fill() and stroke() stand (MEASURED here): the closed part is a kite from the band's middle
// point, so it is painted over the island's part toward the wedge, where nothing hurts; the sector's inner
// end lies on the middle of the kite's side; where the hole's corner lies beyond the foot of the grown apex
// the side's strip begins before the side does and the tip is drawn to a point where it is round; and no
// edge line is laid along the island's side toward the wedge.
//
// THE LAWS:
//   1. the fill lies once on every place nearer the band than the growth and on none farther (the true
//      distance: raster.ts, outside);
//   2. no piece of the fill ends on the middle of another's side, and two arcs of one circle are one arc
//      (fill-join.test.ts, its law);
//   3. the edge line lies on every place of the fill within the line's width of the fill's edge, on none
//      outside the fill, and on none deeper in it than its width and DEEPER (the test's own: a share of the
//      line's width, for the point where two round lines meet).
// No card of the game is such a band today (fill-join.test.ts l.17 to 20): the cases are the test's own,
// their sizes shares of the growth, the growth the data's by its name.
import { describe, expect, it, vi } from 'vitest';
import { fill, stroke, wedgeBuild, type Card, type Lay } from '../../../src/world/marks/index';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { darkWide, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { count, grid, lapOf, outside, recorder, SAME_END, sidesOf, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the size of a screen pixel in L on the computer's window. */
const POINT_L = 1 / 32;
const n = paintNumbers();
const w = widths(n, POINT_L, true);
const g = n.outsetL;
/** What a wash and a strike's core are grown by (paint.ts, paintDanger: to the middle of the pale line). */
const under = g - w.dark - w.pale / 2;

type Wedge = Extract<Card, { kind: 'wedge' }>;
/** The safe wedge's half angle. */
const safe = (c: Wedge): number => Math.PI - c.half;
/** Where along a side the foot of the grown apex lies (shapes.ts, closingFrom). */
const foot = (c: Wedge, by: number): number => by / Math.tan(safe(c));

// The test's own bands: each wider than a half turn, the hole a share of the growth.
const BANDS: Record<string, Wedge> = {
  'a band whose hole ends before the foot of the grown apex': { kind: 'wedge', x: 0, y: 0, r: 4, half: 2.6, dir: 0.7, hole: g * 1.5 },
  'a band whose hole ends beyond the foot of the grown apex': { kind: 'wedge', x: 1.5, y: -0.8, r: 4, half: 2.6, dir: -1.9, hole: g * 1.8 },
  'a band with a narrow safe wedge': { kind: 'wedge', x: -2, y: 0.4, r: 5, half: Math.PI - 0.2, dir: 2.4, hole: g * 2.6 },
  'a band with a broad safe wedge': { kind: 'wedge', x: 0.3, y: 1.2, r: 3, half: (Math.PI * 2) / 3, dir: 0.1, hole: g * 1.1 },
};
const GROWN: [string, number][] = [['by the outset, as the dark line is', g], ['as the pale line is', g - w.dark], ['as the wash and the core are', under]];

function laid(card: Card, by: number): Part[] {
  const { sink, parts } = recorder();
  const lay: Lay = (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1);
  fill(lay, card, by);
  return parts;
}

function lined(card: Card, by: number, wide: number): Part[] {
  const { sink, parts } = recorder();
  const lay: Lay = (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1);
  stroke(lay, card, by, wide);
  return parts;
}

/** Every place where two pieces lie on one line and do not share the side, and every pair of arcs of one circle that are not one arc (fill-join.test.ts). */
function faults(parts: Part[]): string[] {
  const all = parts.map(sidesOf);
  const out: string[] = [];
  for (let a = 0; a < all.length; a++) {
    for (let b = 0; b < all.length; b++) {
      if (a === b) continue;
      for (const s of all[a]!.sides) {
        for (const o of all[b]!.sides) {
          const lap = lapOf(s, o);
          if (lap) out.push(`a ${parts[a]!.shape} and a ${parts[b]!.shape} lie on one line from ${lap.ax.toFixed(4)}, ${lap.ay.toFixed(4)} to ${lap.bx.toFixed(4)}, ${lap.by.toFixed(4)} and do not share the side`);
        }
      }
      for (const s of all[a]!.arcs) {
        for (const o of all[b]!.arcs) {
          if (Math.hypot(s.x - o.x, s.y - o.y) > SAME_END || Math.abs(s.r - o.r) > SAME_END) continue;
          if (Math.min(s.to, o.to) - Math.max(s.from, o.from) <= SAME_END * 10) continue;
          if (Math.abs(s.from - o.from) + Math.abs(s.to - o.to) > SAME_END * 2) out.push(`a ${parts[a]!.shape} and a ${parts[b]!.shape} lie on one circle and are not one arc`);
        }
      }
    }
  }
  return out;
}

/** The test's own: how fine the whole band is asked and how fine the floor about its middle (L), and how near an edge a place is not asked. */
const STEP = 0.031;
const FINE = 0.0043;
const AWAY = 0.004;
/** The test's own: how much deeper than its width a line may lie, as a share of the width. */
const DEEPER = 0.5;

/** The places asked: the whole band coarsely, and the floor about its middle as far as the grown apex finely. */
function* places(card: Wedge, by: number): Generator<[number, number]> {
  yield* grid(card, by + 0.3, STEP);
  const reach = Math.max(card.hole, by / Math.sin(safe(card))) + by + 0.2;
  for (let y = card.y - reach; y <= card.y + reach; y += FINE) for (let x = card.x - reach; x <= card.x + reach; x += FINE) yield [x, y];
}

describe('a closing wedge with an open hole: the cases', () => {
  it('a guard: each band closes its wedge under the outset and keeps its hole open, and the cases hold a hole that ends before the foot of the grown apex and one beyond', () => {
    const where = new Set<string>();
    for (const [name, card] of Object.entries(BANDS)) {
      expect(wedgeBuild(card, g), name).toBe('closing');
      expect(card.hole - g, name).toBeGreaterThan(0);
      where.add(card.hole <= foot(card, g) ? 'before' : 'beyond');
    }
    expect(where).toEqual(new Set(['before', 'beyond']));
    expect(under).toBeGreaterThan(0);
    expect(under).toBeLessThan(g - w.dark);
  });
  it('a guard: the island is there: floor about the middle point that lies farther from the band than the growth, and paint between it and the open wedge', () => {
    for (const [name, card] of Object.entries(BANDS)) {
      expect(outside(card, card.x, card.y), name).toBeGreaterThan(g);
      // On the wedge's middle way, between the two corners where the sides end on the hole: under the paint.
      const far = card.hole * Math.cos(safe(card));
      expect(outside(card, card.x - Math.cos(card.dir) * far, card.y - Math.sin(card.dir) * far), name).toBeLessThan(g);
    }
  });
});

describe('a closing wedge with an open hole: the fill is the band grown, once on every place', () => {
  for (const [name, card] of Object.entries(BANDS)) {
    for (const [how, by] of GROWN) {
      it(`${name}, grown ${how}`, () => {
        const parts = laid(card, by);
        const wrong: string[] = [];
        let inside = 0;
        let island = 0;
        for (const [x, y] of places(card, by)) {
          const d = outside(card, x, y);
          if (Math.abs(d - by) < AWAY) continue;
          const want = d < by ? 1 : 0;
          if (want) inside++;
          else if (Math.hypot(x - card.x, y - card.y) < card.hole) island++;
          const c = count(parts, x, y);
          if (c !== want) wrong.push(`${c} for ${want} at ${(x - card.x).toFixed(3)}, ${(y - card.y).toFixed(3)} of the middle point, ${d.toFixed(3)} L off the band`);
        }
        expect(inside).toBeGreaterThan(1000);
        expect(island).toBeGreaterThan(100);
        expect(wrong.length, wrong.slice(0, 5).join('; ')).toBe(0);
      });
    }
  }
});

describe("a closing wedge with an open hole: no piece of the fill ends on the middle of another's side", () => {
  for (const [name, card] of Object.entries(BANDS)) {
    for (const [how, by] of GROWN) {
      it(`${name}, grown ${how}`, () => {
        const parts = laid(card, by);
        expect(parts.length).toBeGreaterThan(0);
        expect(faults(parts).slice(0, 5)).toEqual([]);
      });
    }
  }
});

describe("a closing wedge with an open hole: the edge line lies along the whole edge of the fill, the island's too", () => {
  const LINES: [string, number, number][] = [['the dark line', g, darkWide(w)], ['the pale line', g - w.dark, w.pale]];
  for (const [name, card] of Object.entries(BANDS)) {
    for (const [which, by, wide] of LINES) {
      it(`${name}, ${which}`, () => {
        const parts = lined(card, by, wide);
        const bare: string[] = [];
        const out: string[] = [];
        const deep: string[] = [];
        let asked = 0;
        for (const [x, y] of places(card, by)) {
          const d = outside(card, x, y);
          const c = count(parts, x, y);
          const at = `${(x - card.x).toFixed(3)}, ${(y - card.y).toFixed(3)} of the middle point, ${d.toFixed(3)} L off the band`;
          if (d > by + AWAY) {
            if (c > 0) out.push(at);
          } else if (d < by - AWAY && d > by - wide + AWAY) {
            asked++;
            if (c === 0) bare.push(at);
          } else if (d < by - wide * (1 + DEEPER) - AWAY && c > 0) deep.push(at);
        }
        expect(asked).toBeGreaterThan(1000);
        expect(bare.length, `no line on the fill's edge: ${bare.slice(0, 5).join('; ')}`).toBe(0);
        expect(out.length, `a line outside the fill: ${out.slice(0, 5).join('; ')}`).toBe(0);
        expect(deep.length, `a line deep in the fill: ${deep.slice(0, 5).join('; ')}`).toBe(0);
      });
    }
  }
});
