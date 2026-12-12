// THE FILL OF A CONE: NO PIECE ENDS ON THE MIDDLE OF ANOTHER'S SIDE (the lead's word of Dec 6, 2026, 6:58 AM
// MT: the fill() cure YES, red first, a rev of its own, after the cards).
//
// THE FAULT (MEASURED on the dev page's stills of MARKS 49, a software GPU; on a real one UNKNOWN): the wash
// and the strike of every wedge as the game draws them leave single bare pixels along a side's join. W2, the
// computer: 5 pixels of bare floor on the entering side, in the wash at every share and in the strike; V1's
// wash 4; V5's 2. THE CAUSE, STATED: src/world/marks/shapes.ts fill() lays ONE sector from under the hole to
// past the reach, and against its straight side the side's box (the hole to the reach) and the two round
// corners: one line with four ends, so the pieces are cut to pixels apart. The swept fill had the same fault
// and was cured by parting (sweep.ts, cure b; sweep.test.ts holds that law on the stills' cure).
//
// THE LAW, here on fill() itself: two pieces that lie on one line share the WHOLE side, end for end; two
// arcs of one circle are one arc, end for end. And the pieces still lie once on every place of the grown
// shape and on none outside it (marks.test.ts, "the grown footprint", holds that; one case is asked again
// here beside the law, on the cone with the hole).
//
// ASKED TOO, SINCE O2707: a wedge wider than a half turn whose hole stays open but too narrow for the paint
// (wedgeBuild: `closing`, with a hole). Its gap is laid in pieces of its own (shapes.ts gapFill); the last
// tests hold the law on them, where the two grown sides meet over the gap and where they do not. No case
// of this file's cones of the game is one. The cover of those pieces is cone-hole-shut.test.ts's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { cutSink, cutting, lessOf, type Cutter } from '../../../src/world/marks/hole';
import { fill, wedgeBuild, type Card, type Lay } from '../../../src/world/marks/index';
import { paintNumbers, STRIP } from '../../../src/world/marks/numbers';
import { cardOf, paintDanger, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { count, grid, item, lapOf, outside, reader, recorder, SAME_END, sidesOf, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DEG = Math.PI / 180;
/** The test's own: the size of a screen pixel in L on the computer's window. */
const POINT_L = 1 / 32;
const n = paintNumbers();
const w = widths(n, POINT_L, true);
/** What a wash and a strike's core are grown by (paint.ts, paintDanger: to the middle of the pale line). */
const under = n.outsetL - w.dark - w.pale / 2;

type Wedge = Extract<Card, { kind: 'wedge' }>;
// The cones of the lords' cards (the sizes are their rows', as sweep.test.ts holds them) and the test's own.
const CONES: Record<string, Wedge> = {
  // V1 Gate Sweep (game-plan/ENEMIES-lords.md l.66: "a 115-degree fan out to 2.6 L").
  'V1, a fan with no hole': { kind: 'wedge', x: 1.3, y: -0.7, r: 2.6, half: 57.5 * DEG, dir: 0.4, hole: 0 },
  // V5 Banner Reversal (l.110: "a 145-degree fan out to 2.5 L").
  'V5, a broad fan with no hole': { kind: 'wedge', x: -4.2, y: 3.1, r: 2.5, half: 72.5 * DEG, dir: -2.2, hole: 0 },
  // W2 Crooked Axe (l.153: "the outer 1.05 L to 2.5 L of a 100-degree sweep").
  'W2, a fan with a hole': { kind: 'wedge', x: 0.6, y: 1.1, r: 2.5, half: 50 * DEG, dir: 2.3, hole: 1.05 },
  'a narrow one, up the screen': { kind: 'wedge', x: 0.5, y: 0.25, r: 1.2, half: 20 * DEG, dir: -Math.PI / 2 + 0.1, hole: 0 },
  'a half turn': { kind: 'wedge', x: 0, y: 0, r: 2, half: Math.PI / 2, dir: 0.3, hole: 0 },
  'a shockwave, wider than a half turn, with a hole': { kind: 'wedge', x: 1, y: 2.5, r: 6, half: 2.531, dir: -0.32, hole: 1 },
  'a ring with a gap': { kind: 'wedge', x: 3, y: 1, r: 4.53, half: Math.PI - 0.35, dir: 2, hole: 4.13 },
  'wider than a half turn, closing at the apex, no hole': { kind: 'wedge', x: 0, y: 0, r: 4, half: 2.6, dir: 0.7, hole: 0 },
};
const GROWN: [string, number][] = [['by the outset', n.outsetL], ['as the wash and the core are', under]];

function laid(card: Card, g: number): Part[] {
  const { sink, parts } = recorder();
  const lay: Lay = (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1);
  fill(lay, card, g);
  return parts;
}

/** Every place where two pieces lie on one line and do not share the side, and every pair of arcs of one circle that are not one arc. */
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

describe("a cone's fill: the cases", () => {
  it('a guard: the cones are of the three builds with straight sides', () => {
    const builds = new Set(Object.values(CONES).map((c) => wedgeBuild(c, n.outsetL)));
    expect(builds).toEqual(new Set(['pie', 'band', 'closing']));
    expect(under).toBeGreaterThan(0);
    expect(under).toBeLessThan(n.outsetL);
  });
  it('a guard: the law reads a fault where one is laid, and none where two pieces share a side', () => {
    const box = (x: number, sx: number): Part => ({ shape: 'box', x, y: 0, sx, sy: 1, rot: 0, colour: 0, alpha: 1, p0: 0, p1: 0 });
    // Two boxes on one line, the second half as long: its end lies on the middle of the first one's side.
    const up: Part = { shape: 'box', x: 0.25, y: 1, sx: 0.5, sy: 1, rot: 0, colour: 0, alpha: 1, p0: 0, p1: 0 };
    expect(faults([box(0.5, 1), up]).length).toBeGreaterThan(0);
    expect(faults([box(0.5, 1), box(1.5, 1)])).toEqual([]);
  });
});

describe("a cone's fill: no piece ends on the middle of another's side", () => {
  for (const [name, card] of Object.entries(CONES)) {
    for (const [how, g] of GROWN) {
      it(`${name}, grown ${how}`, () => {
        const parts = laid(card, g);
        expect(parts.length).toBeGreaterThan(0);
        expect(faults(parts)).toEqual([]);
      });
    }
  }
  it('with nothing grown the cone is one piece, as before', () => {
    for (const card of Object.values(CONES)) expect(laid(card, 0).map((p) => p.shape)).toEqual(['sector']);
  });
});

describe("a cone's fill: the parted pieces are the same paint", () => {
  /** The test's own: how fine the places are asked (L), and how near the outline a place is not asked. */
  const STEP = 0.031;
  const AWAY = 0.004;
  for (const name of ['W2, a fan with a hole', 'V1, a fan with no hole']) {
    it(`${name}, grown as the wash is: once on every place of the grown shape, on none outside it`, () => {
      const card = CONES[name]!;
      const parts = laid(card, under);
      let inside = 0;
      for (const [x, y] of grid(card, under + 0.3, STEP)) {
        const d = outside(card, x, y);
        if (Math.abs(d - under) < AWAY) continue;
        const c = count(parts, x, y);
        if (d < under) { inside++; expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(1); } else expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
      }
      expect(inside).toBeGreaterThan(1000);
    });
  }
});

// THROUGH A SINK THAT CUTS (a standing stone's hole, the walls: hole.ts, cutSink) a round piece is cut by angle
// about its own middle, each piece on its own, so two that share an arc would be cut to different corners
// along it (hole.test.ts, "the pieces of a cut where they meet", went red on the parted fill laid piece by
// piece). There the painter hands the cone's three pieces to the cut as one (hole.ts, bandsOf; the law of
// that cut is the next describe's).
describe("a cone's fill: which sink cuts it", () => {
  /** The test's own cutter: it meets a shape whose box holds its one place, and takes nothing. */
  const at = (px: number, py: number): Cutter => ({
    meets: (p) => {
      const xs = p.filter((_, i) => i % 2 === 0);
      const ys = p.filter((_, i) => i % 2 === 1);
      return px >= Math.min(...xs) && px <= Math.max(...xs) && py >= Math.min(...ys) && py <= Math.max(...ys);
    },
    parts: (p) => [p],
  });
  const card = CONES['W2, a fan with a hole']!;
  const own = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'sector' && Math.hypot(p.x - card.x, p.y - card.y) < SAME_END);

  it('the fill hands its three pieces to the one who cuts, innermost first, and lays them itself where that one says nothing cuts them', () => {
    const lay = (bands: Parameters<typeof fill>[3]): Part[] => {
      const { sink, parts } = recorder();
      fill((shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1), card, under, bands);
      return parts;
    };
    const asked: number[][] = [];
    const taken = lay((x, y, rot, half, radii) => {
      expect([x, y, rot, half]).toEqual([card.x, card.y, card.dir, card.half]);
      asked.push([...radii]);
      return true;
    });
    expect(asked).toHaveLength(1);
    expect(asked[0]!.length).toBe(4);
    expect(asked[0]![0]).toBeCloseTo(card.hole - under, 12);
    expect(asked[0]!.slice(1)).toEqual([card.hole, card.r, card.r + under]);
    // The three are not laid twice: what is left is the strips and the corners.
    expect(own(taken)).toHaveLength(0);
    expect(taken.length).toBe(laid(card, under).length - 3);
    // Nothing cuts them: number for number the fill of a sink that cuts nothing.
    expect(lay(() => false)).toEqual(laid(card, under));
    // A fan with no hole: two pieces, from the apex.
    const none: number[][] = [];
    const v1 = CONES['V1, a fan with no hole']!;
    fill(() => undefined, v1, under, (_x, _y, _rot, _half, radii) => { none.push([...radii]); return true; });
    expect(none).toEqual([[0, v1.r, v1.r + under]]);
  });
  it('a sink that cuts nothing is not cutting; one that cuts says so where its cutter reaches, and one laid on it remembers', () => {
    const plain = recorder().sink;
    const reach = card.r + under;
    expect(cutting(plain, card.x, card.y, reach)).toBe(false);
    const near = cutSink(plain, at(card.x + reach / 2, card.y), 0);
    const far = cutSink(plain, at(card.x + reach * 3, card.y), 0);
    expect(cutting(near, card.x, card.y, reach)).toBe(true);
    expect(cutting(far, card.x, card.y, reach)).toBe(false);
    expect(cutting(cutSink(near, at(card.x + reach * 3, card.y), 0), card.x, card.y, reach)).toBe(true);
    // A reach that is no length: a sink that cuts says yes, one that does not says no.
    expect(cutting(far, card.x, card.y, Number.NaN)).toBe(true);
    expect(cutting(plain, card.x, card.y, Number.NaN)).toBe(false);
  });
  it('the painter lays a cone through a sink that cuts far off as through a plain one, number for number; through one that cuts it, no piece of the cone whole', () => {
    const it0 = item('hazard', { look: 'sector.Heavy', form: 'tell', t: 0.5, x: card.x, y: card.y, size: card.r, size2: card.hole, angle: card.dir, arc: card.half });
    const washOf = (wrap: (s: WorldSink) => WorldSink): Part[] => {
      const rec = recorder(POINT_L, 0);
      const washes: Part[] = [];
      const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
      sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
      paintDanger(cardOf(it0), it0.t, false, wrap(sink));
      return washes;
    };
    const reach = card.r + under;
    const plain = washOf((s) => s);
    expect(own(plain)).toHaveLength(3);
    expect(washOf((s) => cutSink(s, at(card.x + reach * 3, card.y), 0))).toEqual(plain);
    // A cutter that meets every slice and takes nothing: the cone is laid straight, and no part of it as a
    // true sector.
    const every: Cutter = { meets: () => true, parts: (p) => [p] };
    const none = 0;
    expect(cutting(cutSink(recorder().sink, every, none), card.x, card.y, reach)).toBe(true);
    const cutAll = washOf((s) => cutSink(s, every, none));
    expect(own(cutAll)).toHaveLength(0);
    expect(cutAll.filter((p) => p.shape === 'tri' || p.shape === 'box').length).toBeGreaterThan(plain.length);
  });
});

// THE CUT CONE'S CURE (the lead's word of Dec 6, 2026, 8:52 AM MT: "the cut learns the three pieces", a row of
// its own, red first). A cone that a stone's hole or a wall cuts is the cone a player meets beside every prop:
// its sides' joins must be the cured ones too. THE LAW, through a sink that cuts the cone: (1) along a
// straight side the cutter does not reach, the pieces share whole sides, end for end, as through a plain
// sink; (2) every place of the grown shape that the cutter leaves lies under one piece, and so do the places
// along the two circles where the cone's three pieces meet: no piece cut straight lies against a true arc
// (the lens between a chord and its arc is bare floor, or twice the paint).
describe("a cone's fill through a sink that cuts it: the cut learns the three pieces", () => {
  /** How far a cut piece's round rim may lie off its circle: as the painter says it (paint.ts, dangerOf). */
  const TOL = w.pale * STRIP.rimOff;
  /** The test's own: half the side of the stone (L), how fine the places are asked, how near a rim none is. */
  const STONE = 0.2;
  const STEP = 0.031;
  const AWAY = 0.004;
  const stone = (x: number, y: number): Cutter => lessOf([[1, 0, x + STONE], [-1, 0, -(x - STONE)], [0, 1, y + STONE], [0, -1, -(y - STONE)]]);
  const inStone = (sx: number, sy: number, x: number, y: number, by: number): boolean => Math.abs(x - sx) < STONE + by && Math.abs(y - sy) < STONE + by;
  /** The wash of a tell and the core of a strike, as the painter lays them through a sink that cuts by the stone. */
  const painted = (card: Wedge, sx: number, sy: number, live: boolean): Part[] => {
    const it0 = item('hazard', { look: 'sector.Heavy', form: live ? 'live' : 'tell', t: 0.5, x: card.x, y: card.y, size: card.r, size2: card.hole, angle: card.dir, arc: card.half });
    const rec = recorder(POINT_L, 0);
    const washes: Part[] = [];
    const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
    sink.wash = (shape, x, y, px, py, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx: px, sy: py, rot, colour, alpha, p0, p1 }); };
    paintDanger(cardOf(it0), it0.t, live, cutSink(sink, stone(sx, sy), TOL, 0));
    return live ? rec.parts.filter((p) => p.colour === n.palette.core && p.alpha === n.coreStrength) : washes;
  };
  /** The pieces with a straight side on one of the cone's two sides' lines. */
  const onSides = (parts: Part[], card: Wedge): Part[] => parts.filter((p) => {
    for (const side of [-1, 1]) {
      const e = card.dir + side * card.half;
      const off = (x: number, y: number): number => Math.abs((x - card.x) * Math.sin(e) - (y - card.y) * Math.cos(e));
      for (const s of sidesOf(p).sides) if (off(s.ax, s.ay) <= SAME_END && off(s.bx, s.by) <= SAME_END && Math.hypot(s.bx - s.ax, s.by - s.ay) > SAME_END) return true;
    }
    return false;
  });
  /** Where the stone stands: on the cone's middle way, at a share of the way from the hole to the reach. */
  const STONES: [string, (c: Wedge) => number][] = [
    ['a stone on the reach', (c) => c.r],
    ['a stone on the hole, or half way out where there is none', (c) => (c.hole > 0 ? c.hole : c.r / 2)],
  ];
  const NAMES = ['V1, a fan with no hole', 'V5, a broad fan with no hole', 'W2, a fan with a hole', 'a shockwave, wider than a half turn, with a hole', 'wider than a half turn, closing at the apex, no hole'];

  it('a guard: the stone cuts the cone and does not reach its sides', () => {
    for (const name of NAMES) {
      const card = CONES[name]!;
      for (const [, at] of STONES) {
        const d = at(card);
        const sx = card.x + Math.cos(card.dir) * d;
        const sy = card.y + Math.sin(card.dir) * d;
        expect(outside(card, sx, sy)).toBe(0);
        // The stone's far corner from the middle way lies well inside the cone's angle.
        expect(Math.atan2(STONE * Math.SQRT2, d - STONE * Math.SQRT2)).toBeLessThan(card.half / 2);
        const parts = painted(card, sx, sy, false);
        expect(parts.some((p) => p.shape === 'tri' || p.shape === 'box')).toBe(true);
        expect(count(parts, sx, sy)).toBe(0);
      }
    }
  });
  for (const name of NAMES) {
    for (const [where, at] of STONES) {
      for (const live of [false, true]) {
        // A cone with no hole wears no core in its strike (paint.ts, front: the crescent alone).
        if (live && wedgeBuild(CONES[name]!, under) === 'pie') continue;
        const what = live ? "the strike's core" : "the tell's wash";
        it(`${name}, ${where}, ${what}: along the sides no piece ends on the middle of another's side`, () => {
          const card = CONES[name]!;
          const d = at(card);
          const parts = painted(card, card.x + Math.cos(card.dir) * d, card.y + Math.sin(card.dir) * d, live);
          const sides = onSides(parts, card);
          // The strips' boxes and the cone's own pieces, at the least.
          expect(sides.length).toBeGreaterThanOrEqual(4);
          expect(faults(sides)).toEqual([]);
        });
        it(`${name}, ${where}, ${what}: once on every place the stone leaves, and along the circles where the cone's pieces meet`, () => {
          const card = CONES[name]!;
          const d = at(card);
          const sx = card.x + Math.cos(card.dir) * d;
          const sy = card.y + Math.sin(card.dir) * d;
          const read = reader(painted(card, sx, sy, live));
          const wrong: string[] = [];
          let inside = 0;
          for (const [x, y] of grid(card, under + 0.3, STEP)) {
            const out = outside(card, x, y);
            if (Math.abs(out - under) < TOL + AWAY || inStone(sx, sy, x, y, AWAY) !== inStone(sx, sy, x, y, -AWAY)) continue;
            const want = out < under && !inStone(sx, sy, x, y, 0) ? 1 : 0;
            if (want) inside++;
            const c = read(x, y);
            if (c !== want) wrong.push(`${c} at ${x.toFixed(3)}, ${y.toFixed(3)}`);
          }
          expect(inside).toBeGreaterThan(300);
          // The circles the three pieces meet on: a little inside and a little outside each, round the cone.
          const from = wedgeBuild(card, under) === 'band' ? card.hole : 0;
          let asked = 0;
          for (const r of [from, card.r]) {
            if (!(r > 0)) continue;
            for (const off of [-TOL, -TOL / 2, -TOL / 4, -TOL / 8, TOL / 8, TOL / 4, TOL / 2, TOL]) {
              for (let a = -card.half + 0.01; a <= card.half - 0.01; a += 0.0015) {
                const x = card.x + Math.cos(card.dir + a) * (r + off);
                const y = card.y + Math.sin(card.dir + a) * (r + off);
                if (inStone(sx, sy, x, y, AWAY)) continue;
                asked++;
                const c = read(x, y);
                if (c !== 1) wrong.push(`${c} at ${x.toFixed(4)}, ${y.toFixed(4)}, ${off.toFixed(5)} L off the circle of ${r.toFixed(2)} L`);
              }
            }
          }
          expect(asked).toBeGreaterThan(1000);
          expect(wrong.slice(0, 5)).toEqual([]);
        });
      }
    }
  }
});

describe("a cone's fill: a hole too narrow for the paint", () => {
  // Wider than a half turn; the hole is open under the paint, and its gap too narrow to be left open.
  const card: Wedge = { kind: 'wedge', x: 0, y: 0, r: 4, half: 2.6, dir: 0.7, hole: n.outsetL * 1.5 };
  for (const [how, g] of GROWN) {
    it(`a closing wedge with an open hole, grown ${how}: no piece ends on the middle of another's side`, () => {
      expect(wedgeBuild(card, g)).toBe('closing');
      expect(card.hole - g).toBeGreaterThan(0);
      const parts = laid(card, g);
      expect(parts.length).toBeGreaterThan(9);
      expect(faults(parts)).toEqual([]);
    });
  }
  it('a guard: the two grown sides meet over the gap in the one case and not in the other', () => {
    const q = card.hole * Math.tan(Math.PI - card.half);
    expect(n.outsetL).toBeGreaterThan(q);
    expect(under).toBeLessThan(q);
  });
});
