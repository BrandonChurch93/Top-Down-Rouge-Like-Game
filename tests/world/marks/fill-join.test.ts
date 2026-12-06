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
// NOT ASKED, AND SAID: a wedge wider than a half turn whose hole stays open but too narrow for the paint
// (wedgeBuild: `closing`, with a hole): its closed part is two triangles from the apex, and the sector's
// inner end lies on the first one's side. The last test holds that as it stands. No case of this file's
// cones of the game is one.
import { describe, expect, it, vi } from 'vitest';
import { fill, wedgeBuild, type Card, type Lay } from '../../../src/world/marks/index';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { count, grid, lapOf, outside, recorder, SAME_END, sidesOf, type Part } from './raster';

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

describe("a cone's fill: what is not asked", () => {
  it('THE FAULT AS IT STANDS: a closing wedge with an open hole has the sector end on the side of its closed part', () => {
    // Wider than a half turn; the hole is open under the paint, and too narrow at the apex to be left open.
    const g = n.outsetL;
    const card: Wedge = { kind: 'wedge', x: 0, y: 0, r: 4, half: 2.6, dir: 0.7, hole: g * 1.5 };
    expect(wedgeBuild(card, g)).toBe('closing');
    expect(faults(laid(card, g)).length).toBeGreaterThan(0);
  });
});
