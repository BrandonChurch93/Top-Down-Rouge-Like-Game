// THE FILLED CHEVRON'S BODY REACHES UNDER ITS EDGE: NO BARE SEAM BETWEEN THE TWO (found on the third sheet's
// stills, Dec 5, 2026: at eight times its size the lead chevron of the wide window's crossing shows single
// pixels of the floor between its body and its lighter edge, four or five to a chevron: the body's parts
// ended exactly where the edge's began, and the drawing left a pixel between two parts here and there. On a
// chevron that slides they would come and go).
//
// THE LAW ASKED (numbers.ts, CHEVRON; the sharp chevron's own law is chevron-sharp.test.ts's and stands):
//   The body (the bright at `fillOf`, laid once) is the chevron drawn smaller by `fillUnder` of the edge's
//   breadth on every side, not by the whole of it: it reaches under the inner part of its edge. The edge is
//   the pale colour at full strength and is laid after it, so nothing of that shows: where the edge lies the
//   picture is the edge's. The body never reaches the edge's outer part, nor beyond the edge.
//
// Written BEFORE the painter (red first). The items carry the words by hand. No picture is read.
// THE RED (Dec 5, 2026, 3:42 PM MT, on the painter of 670b49dc): 13 failed of 13: the number was not named,
// and with no number every place of the body counted as the edge's outer part. With the number named and the
// painter untouched (3:43 PM MT): 12 failed, 1 passed of 13, each at a place of the edge's inner part where
// no body lay.
// EDITED AFTER THE RED (3:43 PM MT), the test's own tidying: which places are read was written twice over (the
// chevron grown by the edge's breadth, and a second writing of the same with its point not moved); the one
// right writing stands. Then 13 passed.
import { describe, expect, it, vi } from 'vitest';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { CHEVRON } from '../../../src/world/marks/numbers';
import { reader, type Part } from './raster';
import { LANES, POINT_L, at, frontOf, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The body reaches so far of the edge's breadth under the edge: the test's own bounds of the named number. */
const UNDER_LEAST = 0.25;
const UNDER_MOST = 0.75;
/** A place is read so far from every line of the law (a share of the edge's breadth). */
const OFF_LINE = 1 / 20;
/** A chevron is read on a lattice of so many places across half its breadth. */
const ACROSS = 61;
const SHARES = [0.25, 0.5, 1];

type Named = { fillUnder?: number };
const C = CHEVRON as typeof CHEVRON & Named;
const UNDER = C.fillUnder ?? NaN;
const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const o = n.outsetL;
const g = o - w.dark - w.pale;
const s = w.surround;
const e = w.pale;
const LEAN = Math.atan2(1, CHEVRON.back + CHEVRON.tip);
const SIN = Math.sin(LEAN);
const TAN = Math.tan(LEAN);
const LEAD = `${CHEVRON.train}.${CHEVRON.asFilled}.${CHEVRON.asLead}`;

/** The sharp chevron's law on a lane (chevron-sharp.test.ts, lawOf). */
function lawOf(r: Rect): { A: number; T: number; far: number; back: number } {
  const painted = r.w + o;
  const A = Math.min(CHEVRON.fillBroadOf * painted, r.w + g - s);
  const T = (CHEVRON.fillLineOf * A * 2) / SIN;
  const nose = s / SIN;
  const farAt = (b: number): number => r.half + (b <= r.w ? g : Math.sqrt(Math.max(0, g * g - (b - r.w) * (b - r.w))));
  const Ad = A + s;
  return { A, T, far: Math.min(farAt(0), farAt(Ad) + Ad / TAN) - nose, back: -farAt(Ad) + Ad / TAN + T + nose };
}
/** Whether a place lies in the chevron whose point stands at X, drawn smaller by `d` on every side. */
function within(a: number, b: number, X: number, A: number, T: number, d: number): boolean {
  const half = A - d;
  const thick = T - (2 * d) / SIN;
  const x = X - d / SIN;
  return half > 0 && thick > 0 && Math.abs(b) <= half && a <= x - Math.abs(b) / TAN && a >= x - thick - Math.abs(b) / TAN;
}
const fills = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright && p.alpha < 1);
const edges = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright && p.alpha === 1);

describe('the filled chevron\'s body reaches under its edge', () => {
  it('the number is named: how far of the edge\'s breadth the body reaches under the edge', () => {
    expect(UNDER).toBeGreaterThanOrEqual(UNDER_LEAST);
    expect(UNDER).toBeLessThanOrEqual(UNDER_MOST);
  });

  for (const [name, r] of Object.entries(LANES)) {
    for (const t of SHARES) {
      it(`${name}, the tell ${t} run: under the inner part of the lead chevron's edge lies the body, once; under its outer part and beyond it none`, () => {
        const { A, T, far, back } = lawOf(r);
        const X = back + (far - back) * t;
        const front = frontOf(r, t, LEAD);
        const nFill = reader(fills(front));
        const nEdge = reader(edges(front));
        const off = e * OFF_LINE;
        const each = A / ACROSS;
        const under = UNDER * e;
        let inner = 0;
        let outer = 0;
        for (let a = X - A / TAN - T - e + each * 0.317; a < X + e; a += each) {
          for (let b = -A - e + each * 0.713; b < A + e; b += each) {
            // Other chevrons of the lead group stand a step behind: this one's own places alone.
            if (!within(a, b, X, A, T, -e)) continue;
            const [x, y] = at(r, a, b);
            const where = `${name} at ${a.toFixed(4)}, ${b.toFixed(4)}`;
            if (within(a, b, X, A, T, under + off) && !within(a, b, X, A, T, e - off)) {
              // The inner part of the edge: the body lies under it, once, and the edge on it.
              expect(nFill(x, y), `${where}: the inner part of the edge`).toBe(1);
              expect(nEdge(x, y), `${where}: the inner part of the edge`).toBeGreaterThan(0);
              inner++;
            } else if (!within(a, b, X, A, T, under - off)) {
              // The outer part of the edge, and beyond it: no body.
              expect(nFill(x, y), `${where}: the outer part of the edge, or beyond it`).toBe(0);
              outer++;
            }
          }
        }
        expect(inner).toBeGreaterThan(ACROSS);
        expect(outer).toBeGreaterThan(ACROSS);
      });
    }
  }
});
