// THE FILLED CHEVRON, SHARP AND NOTCHED (the lead's ruling of Dec 5, 2026, 3:13 PM MT on the chevrons' second
// sheet, his point (4)):
//   "YES: sharp and notched as the approved FX6-2 and FX6-4 show (a pointed tip, a notched tail, the arms
//    ends cut, the lighter edge inside the fill), red first. The dark surround STAYS: settings l.137 is the
//    plans word and the approved pictures show none; the plan rules, the surround at the weight it has
//    today. Round fat arms read as a toy beside the painted bodies".
//
// THE LAW ASKED (numbers.ts, CHEVRON; in a lane's own frame, `a` along its way, `b` across it):
//   A filled chevron with its point at X is the place where |b| <= A and X - T - |b| / tan <= a <= X - |b| / tan:
//   two straight arms of one lean (the fixture's: an arm's end lies `back + tip` arms behind the point for
//   one arm aside) that meet in a POINT on the middle line, are NOTCHED behind it (nothing lies between the
//   arms), and END CUT ALONG THE LANE at A aside. A: half its breadth, `fillBroadOf` of half the painted
//   breadth. T: an arm's breadth along the lane; across itself an arm is `fillLineOf` of the chevron's
//   breadth, as the round one's line was.
//   THE LIGHTER EDGE INSIDE THE FILL: a line of the rim's own pale line's breadth (every line weight is the
//   mark's, GAME-PLAN-settings.md l.136) inside the chevron's outline, all round, `Bright interior motion`
//   at full strength; what it holds in is the same colour at the named strength `fillOf`, laid once on every
//   place and on nothing else of the chevron (it lets the lane show through, as the approved chevrons do).
//   THE DARK SURROUND, at the weight it has today (the front's surround, w.surround), outside the outline,
//   all round, with sharp corners: the chevron grown by it, less the chevron. So it is a chevron of the same
//   lean again, its point the surround over the lean's sine ahead of the pale one.
//   No part is round. The order: the fills, the surrounds, the pale lines (settings l.137).
//   WHERE THEY STAND: as PICK 59 and PICK 61, of the sharp shape: all of it inside the two edge lines at
//   every share of the tell; at the tell's first frame it touches them at the attacker's end, at release the
//   surround's point touches the far rim's. A train's stand a step apart (CHEVRON.stepOf of the painted
//   breadth). How far apart a lane's two stand is not asked here (the second sheet's fault D2 has a rev of
//   its own).
//
// Written BEFORE the painter (red first). The items carry the words by hand. No picture is read.
// THE RED (Dec 5, 2026, 3:22 PM MT, on the painter of 58e9b9a2, the round filled chevron): 33 failed, 1 passed
// of 34. The 1 green: the strike, the coarse picture and the open look (today's painter's own).
// EDITED AFTER THE RED (3:24 PM MT), the test's own fault: the walk that finds the points went ON the lane's
// middle line, where the sharp chevron's two arms meet, and found a point at every join of two parts; it goes
// a sixteenth of a point beside the line now (BESIDE). Then 34 passed.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { CHEVRON } from '../../../src/world/marks/numbers';
import { reader, type Part } from './raster';
import { EPS, LANES, POINT_L, at, cornersOf, endsOnLine, frontOf, inside, into, laid, rowOf, same, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const SHARES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
/** The strength of what the lighter edge holds in: told from the edge and from the bare lane (the test's own bounds). */
const FILL_LEAST = 0.3;
const FILL_MOST = 0.8;
/** A place is read so far from every line of the law (a share of the surround), so that no reading stands on a line. */
const OFF_LINE = 1 / 50;
/** The walk that finds the points goes so far beside the middle line, on which the two arms meet (chevron-read.ts, endsOnLine). */
const BESIDE = POINT_L / 16;
/** A chevron is read on a lattice of so many places across half its breadth. */
const ACROSS = 23;

type Named = { fillOf?: number };
const C = CHEVRON as typeof CHEVRON & Named;
const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const o = n.outsetL;
/** How far the inside of the two edge lines lies beyond the card. */
const g = o - w.dark - w.pale;
const s = w.surround;
const e = w.pale;
const FILLED = `.${CHEVRON.asFilled}`;
const FILL_OF = C.fillOf ?? NaN;
const LEAN = Math.atan2(1, CHEVRON.back + CHEVRON.tip);
const SIN = Math.sin(LEAN);
const TAN = Math.tan(LEAN);

interface Law { A: number; T: number; nose: number; far: number; back: number; step: number }
function lawOf(r: Rect): Law {
  const painted = r.w + o;
  const A = Math.min(CHEVRON.fillBroadOf * painted, r.w + g - s);
  const T = (CHEVRON.fillLineOf * A * 2) / SIN;
  const nose = s / SIN;
  /** The farthest place inside the lines at so far aside of the middle line: the rectangle grown as a true offset. */
  const farAt = (b: number): number => r.half + (b <= r.w ? g : Math.sqrt(Math.max(0, g * g - (b - r.w) * (b - r.w))));
  const Ad = A + s;
  const far = Math.min(farAt(0), farAt(Ad) + Ad / TAN) - nose;
  const back = -farAt(Ad) + Ad / TAN + T + nose * 2 - nose;
  return { A, T, nose, far, back, step: CHEVRON.stepOf * painted * 2 };
}
/** Where a train's points are asked, the farthest first. */
function trainAt(r: Rect, t: number): number[] {
  const { far, back, step } = lawOf(r);
  const lead = back + (far - back) * t;
  const many = 1 + Math.floor((lead - back) / step + EPS);
  return Array.from({ length: many }, (_, k) => lead - step * k);
}

type Kind = 'fill' | 'edge' | 'dark' | 'none';
const inChevron = (a: number, b: number, X: number, A: number, T: number): boolean => A > 0 && T > 0 && Math.abs(b) <= A && a <= X - Math.abs(b) / TAN && a >= X - T - Math.abs(b) / TAN;
/** What the law lays on a place of the lane's frame, of the chevrons whose points stand at `tips`. */
function kindAt(r: Rect, tips: readonly number[], a: number, b: number): Kind {
  const { A, T, nose } = lawOf(r);
  let kind: Kind = 'none';
  for (const X of tips) {
    if (inChevron(a, b, X - e / SIN, A - e, T - (2 * e) / SIN)) return 'fill';
    if (inChevron(a, b, X, A, T)) return 'edge';
    if (inChevron(a, b, X + nose, A + s, T + nose * 2)) kind = 'dark';
  }
  return kind;
}

const fills = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright && p.alpha < 1);
const edges = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright && p.alpha === 1);
const darks = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.edge);

/** Read the chevrons whose points stand at `which` (of all at `tips`) place by place against the law; how many places were read. */
function readAgainst(r: Rect, front: readonly Part[], tips: readonly number[], which: readonly number[], label: string): number {
  const { A, T, nose } = lawOf(r);
  const nFill = reader(fills(front));
  const nEdge = reader(edges(front));
  const nDark = reader(darks(front));
  const off = s * OFF_LINE;
  const each = A / ACROSS;
  let read = 0;
  for (const X of which) {
    for (let a = X - A / TAN - T - nose - s * 2 + each * 0.317; a < X + nose + s * 2; a += each) {
      for (let b = -A - s * 3 + each * 0.713; b < A + s * 3; b += each) {
        const kind = kindAt(r, tips, a, b);
        // A place on a line of the law is not read.
        if ([[off, 0], [-off, 0], [0, off], [0, -off]].some(([da, db]) => kindAt(r, tips, a + da!, b + db!) !== kind)) continue;
        const [x, y] = at(r, a, b);
        const got = [nFill(x, y), nEdge(x, y), nDark(x, y)];
        const where = `${label} at ${a.toFixed(4)}, ${b.toFixed(4)}: the law says ${kind}`;
        if (kind === 'fill') expect(got, where).toEqual([1, 0, 0]);
        else if (kind === 'edge') { expect(got[1], where).toBeGreaterThan(0); expect(got[2], where).toBe(0); }
        else if (kind === 'dark') { expect(got[2], where).toBeGreaterThan(0); expect([got[0], got[1]], where).toEqual([0, 0]); }
        else expect(got, where).toEqual([0, 0, 0]);
        read++;
      }
    }
  }
  return read;
}

describe('the filled chevron, sharp and notched', () => {
  it('its numbers are named: what the lighter edge holds in is the pale colour at a strength told from the edge and from the bare lane', () => {
    expect(FILL_OF).toBeGreaterThanOrEqual(FILL_LEAST);
    expect(FILL_OF).toBeLessThanOrEqual(FILL_MOST);
    // RESTATED Dec 5, 2026, 4:10 PM MT (before: `toBe(false)`, "in the code it stands at OPEN until the third
    // sheet is ruled"): the third sheet is ruled (4:02 PM MT) and the lever stands at filled (chevron-lever.test.ts).
    expect(CHEVRON.filled).toBe(true);
  });

  for (const [name, r] of Object.entries(LANES)) {
    for (const [what, word] of [['a lane\'s two', CHEVRON.word], ['a train', CHEVRON.train]] as const) {
      it(`${name}, ${what}: no part is round; the fill in the pale colour at its named strength, the edge in it at full strength, the surround dark; the fills first, then the surrounds, then the pale lines`, () => {
        for (const t of SHARES) {
          const front = frontOf(r, t, word + FILLED);
          expect(front.length, `${name} t ${t}`).toBeGreaterThan(0);
          for (const p of front) {
            expect(['box', 'tri'], `${name} t ${t}`).toContain(p.shape);
            expect([n.edge, n.palette.bright]).toContain(p.colour);
            if (p.colour === n.edge) expect(p.alpha).toBe(1);
            else expect([1, FILL_OF]).toContain(p.alpha);
          }
          const order = front.map((p) => (p.colour === n.edge ? 1 : p.alpha < 1 ? 0 : 2));
          expect(order.every((k, i) => i === 0 || k >= order[i - 1]!), `${name} t ${t}`).toBe(true);
          expect(new Set(order).size).toBe(3);
        }
      });

      it(`${name}, ${what}: place by place the chevron is the law's: a pointed tip, a notched tail, the arms' ends cut along the lane, the lighter edge inside the fill, the fill laid once, the surround at today's weight all round`, () => {
        for (const t of name === 'crossing' ? [0, 0.5, 1] : SHARES) {
          const front = frontOf(r, t, word + FILLED);
          const tips = endsOnLine(r, [...fills(front), ...edges(front)], o, POINT_L / 4, BESIDE);
          expect(tips.length, `${name} t ${t}`).toBeGreaterThan(0);
          // The points as the walk finds them, each to within a quarter of a point of the screen; the true
          // point of each is the nearest corner of a pale line's part on the middle line (the chevron's own
          // point: the next corner on that line is the edge's breadth over the lean's sine behind it). Where
          // the points stand is asked by the tests below; here the law is laid on the points as they are.
          const onLine = edges(front).flatMap((p) => cornersOf(p)).map((q) => into(r, q.x, q.y)).filter((q) => Math.abs(q.b) < EPS).map((q) => q.a);
          expect(onLine.length, `${name} t ${t}`).toBeGreaterThan(0);
          const exact = (X: number): number => onLine.reduce((best, v) => (Math.abs(v - X) < Math.abs(best - X) ? v : best));
          const all = tips.map(exact);
          all.forEach((X, k) => expect(Math.abs(X - tips[k]!), `${name} t ${t} chevron ${k}`).toBeLessThan(POINT_L / 2));
          const which = [...new Set([all[0]!, all[Math.min(1, all.length - 1)]!, all[all.length - 1]!])];
          expect(readAgainst(r, front, all, which, `${name} t ${t}`)).toBeGreaterThan(ACROSS * ACROSS);
        }
      });

      it(`${name}, ${what}: all of it inside the two edge lines at every share; at the first frame it touches them at the attacker's end, at release the surround's point touches the far rim's`, () => {
        const { far, nose } = lawOf(r);
        for (const t of SHARES) {
          const front = frontOf(r, t, word + FILLED);
          let least = Infinity;
          let most = -Infinity;
          for (const p of front) {
            for (const q of cornersOf(p)) {
              least = Math.min(least, inside(r, g, q.x, q.y));
              most = Math.max(most, into(r, q.x, q.y).a);
            }
          }
          expect(least, `${name} t ${t}`).toBeGreaterThan(-EPS);
          if (t === 0) expect(least, `${name} at the first frame`).toBeLessThan(EPS);
          if (t === 1) {
            expect(most).toBeCloseTo(far + nose, 6);
            expect(most).toBeCloseTo(r.half + g, 6);
          }
        }
      });
    }

    it(`${name}, a train: the points stand where the law asks, a step apart, one more each time the lead has run a step`, () => {
      for (const t of SHARES) {
        const front = frontOf(r, t, CHEVRON.train + FILLED);
        const got = endsOnLine(r, [...fills(front), ...edges(front)], o, POINT_L / 4, BESIDE);
        const want = trainAt(r, t);
        expect(got.length, `${name} t ${t}`).toBe(want.length);
        got.forEach((a, k) => expect(Math.abs(a - want[k]!), `${name} t ${t} chevron ${k}`).toBeLessThan(POINT_L / 2));
      }
    });

    it(`${name}, a lane's two: two at every share, the same way apart, the lead's point running evenly from the first frame to the far rim`, () => {
      const { far } = lawOf(r);
      const at0 = endsOnLine(r, frontOf(r, 0, CHEVRON.word + FILLED).filter((p) => p.colour === n.palette.bright), o, POINT_L / 4, BESIDE);
      expect(at0.length).toBe(CHEVRON.count);
      for (const t of SHARES) {
        const front = frontOf(r, t, CHEVRON.word + FILLED);
        const got = endsOnLine(r, front.filter((p) => p.colour === n.palette.bright), o, POINT_L / 4, BESIDE);
        expect(got.length, `${name} t ${t}`).toBe(CHEVRON.count);
        expect(Math.abs(got[0]! - (at0[0]! + (far - at0[0]!) * t)), `${name} t ${t}`).toBeLessThan(POINT_L);
        expect(Math.abs(got[0]! - got[1]! - (at0[0]! - at0[1]!)), `${name} t ${t}`).toBeLessThan(POINT_L);
      }
    });
  }

  it('the strike is the whole footprint filled; on a picture too coarse to hold them the lane wears way B\'s band; the open look is not touched', () => {
    const r = LANES.cutIn!;
    const live = laid(rowOf(r, { form: 'live', t: 1, mark: 'lane' } as Partial<WorldItem>));
    for (const word of [CHEVRON.word + FILLED, CHEVRON.train + FILLED]) {
      const a = laid(rowOf(r, { form: 'live', t: 1, mark: word } as Partial<WorldItem>));
      expect(a.length).toBe(live.length);
      expect(a.every((p, i) => same(p, live[i]!))).toBe(true);
      const coarse = laid(rowOf(r, { t: 0.5, mark: word } as Partial<WorldItem>), 1 / 4);
      const band = laid(rowOf(r, { t: 0.5, mark: 'lane' } as Partial<WorldItem>), 1 / 4);
      expect(coarse.length).toBe(band.length);
      expect(coarse.every((p, i) => same(p, band[i]!))).toBe(true);
    }
    // The open look is the first child's still: round at the point and at the arms' ends.
    const open = frontOf(r, 0.5, `${CHEVRON.word}.${CHEVRON.asOpen}`);
    expect(open.some((p) => p.shape === 'disc')).toBe(true);
    expect(open.every((p) => p.alpha === 1)).toBe(true);
  });
});
