// THE STRIPE OF A PATCH THAT LIES HALF OVER ITS RIM (the keeper's row O2686, the sweep judged by groups:
// paint.ts, the group of l.642, paintPatch, and of l.695 to l.697, `segment`).
//
// patch.test.ts reads the stripes of ONE patch place by place, a seam short of the rim; on that patch no
// stripe lies half over the rim. NOT HELD before this file: the stripe of which only the nearer side lies in
// the patch. The slow pass (ride B part 2, Dec 12, 2026, on 68ec0f5d) left standing the changed copy that
// lays no such piece at all (n 902), two that part it by another measure (n 905, n 906), one that lays it
// less its middle (n 1044) and four of the parting's second step (n 1045, n 1047, n 1048, n 1050).
//
// THE LAW ASKED (paint.ts, paintPatch: "Only its nearer side lies in the patch: the piece between that side
// and the rim"; "the pieces lie side by side and none over another (a translucent piece laid twice is
// darker)"; "The stripes end under the pale edge, `tol` to either side of its middle"; segment: "a triangle
// with two equal sides, its point on the arc's middle, and the two pieces left beside it in the same way,
// until what is left stands no higher than `off` over its chord. What is left is not laid"):
//   - between the nearer side of such a stripe and the rim, every place asked lies under ONE piece of the
//     stripes, up to what the parting may leave unlaid at the arc (twice `tol`, under the pale edge);
//   - in that hair a place lies under the one piece or under none; beyond the rim none of it lies;
//   - it is ONE piece: the first step leaves a quarter of the height, and on these numbers a stripe's breadth
//     is under eight times `tol`, so nothing is parted further;
//   - what it costs is bounded: no more pieces than a patch's stripes may be (patch.test.ts, 120).
// MEASURED (ride B parts 4 and 5, Dec 12, 2026, on af567f9c): n 902, n 905, n 906 and n 1044 go red here.
// JUDGED THE SAME ON THIS DATA: n 1045, n 1047, n 1048, n 1050 (the parting's second step is never reached
// while a stripe's breadth is under eight times `tol`; they stood here too).
// No picture is read. The patch's place is the test's own: it is set so that a stripe's nearer side lies a
// chosen share of its breadth inside the rim and its farther side beyond it.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import { PATCH, STRIP } from '../../../src/world/marks/numbers';
import { inPart, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, the patch's radius, its two ticks, the stripe set on the rim, the most pieces. */
const POINT_L = 1 / 80;
const R = 0.7;
const LIVE_AT = 100;
const END_AT = 280;
const STRIPE = 10;
const PIECES_MOST = 120;
/** The least places asked of one stripe (the fewest measured is over it). */
const ASKED_LEAST = 100;
/** A hair over what the parting may leave unlaid at the arc, as a share of that. */
const HAIR = 1 / 16;

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
/** The stripes' lattice (patch.test.ts): their way, their pitch across it, their breadth; the rim they end at. */
const runLen = Math.hypot(PATCH.runX, PATCH.runY);
const ux = PATCH.runX / runLen;
const uy = PATCH.runY / runLen;
const pitch = (PATCH.stepL * Math.abs(PATCH.runY)) / runLen;
const wide = Math.min(Math.max(n.darkL, n.darkPt * POINT_L) * PATCH.lineOfDark, pitch / 2);
/** How far a stripe's round end may lie off its circle (paint.ts, hazard: the pale edge by STRIP.rimOff). */
const tol = w.pale * STRIP.rimOff;
/** The rim the stripes end at: the middle of the pale edge and `tol` beyond it (paintPatch, `rim`). */
const rim = R + n.outsetL - w.dark - w.pale / 2 + tol;
/** What the parting may leave unlaid at the arc (paintPatch hands `segment` twice the `tol`), and a hair. */
const left = tol * 2 * (1 + HAIR);

/**
 * A patch whose stripe `STRIPE` has its nearer side the share `inside` of a stripe's breadth inside the rim
 * (its farther side then lies beyond it), on the side `side` of the patch's middle: the patch's middle, and
 * the stripe's nearer side across the stripes from that middle.
 */
function ground(inside: number, side: 1 | -1): { x: number; y: number; near: number } {
  const near = side * (rim - wide * inside);
  const d = near + (side * wide) / 2;
  const mid = (STRIPE + 0.5) * pitch - d;
  return { x: -uy * mid, y: ux * mid, near };
}

function cores(at: { x: number; y: number }): Part[] {
  const got = recorder(POINT_L, LIVE_AT + (END_AT - LIVE_AT) * 0.25);
  hazard(item('hazard', { look: 'circle.Graze', form: 'live', x: at.x, y: at.y, size: R, t: 1, liveAt: LIVE_AT, endAt: END_AT, mark: PATCH.word }) as WorldItem, got.sink);
  return got.parts.filter((p) => p.colour === n.palette.core);
}

// The shares of a breadth: each leaves a height well over what the parting may leave unlaid (the first test).
const INSIDE = [0.4, 0.5, 0.65, 0.8, 0.95] as const;
const SIDES = [1, -1] as const;
const CASES = INSIDE.flatMap((inside) => SIDES.map((side) => [inside, side] as const));

describe('the stripe of a patch that lies half over its rim (paint.ts, paintPatch and segment)', () => {
  it('the test\'s own ground: the stripes have a breadth less than half their pitch or equal to it, and the rim is a rim', () => {
    expect(wide).toBeGreaterThan(0);
    expect(pitch).toBeGreaterThanOrEqual(wide * 2);
    expect(rim).toBeGreaterThan(wide * 4);
    expect(tol).toBeGreaterThan(0);
    // The least height asked is over what the parting may leave: the places asked are not all in the hair.
    expect(wide * INSIDE[0]).toBeGreaterThan(left * 1.2);
    // The parting's first step leaves a quarter of the height: on these numbers no more than may be left unlaid,
    // so a stripe half over the rim is ONE piece (the law of the one piece below stands on this).
    expect(wide / 4).toBeLessThanOrEqual(tol * 2);
  });

  it.each(CASES)('its nearer side %f of a breadth inside the rim, on the side %i: every place asked between that side and the rim lies under one piece, none beyond the rim, and the pieces are bounded', (inside, side) => {
    const at = ground(inside, side);
    const core = cores(at);
    expect(core.length).toBeGreaterThan(0);
    expect(core.length).toBeLessThanOrEqual(PIECES_MOST);
    /** The pieces found between the nearer side and the rim, the hair at the arc too. */
    const found = new Set<Part>();
    const over = (along: number, across: number): number => { const x = at.x + ux * along - uy * across; const y = at.y + uy * along + ux * across; const on = core.filter((p) => inPart(p, x, y)); for (const p of on) found.add(p); return on.length; };
    const high = wide * inside;
    let asked = 0;
    for (let i = 1; i < 48; i++) {
      // A place's length across the stripes from the patch's middle, between the nearer side and the rim.
      const across = side * (rim - high + (high * (i - 0.37)) / 48);
      const reach = Math.sqrt(rim * rim - across * across);
      for (let k = -23; k <= 23; k++) {
        const along = (reach * (k + 0.29)) / 24;
        if (Math.abs(along) >= reach) continue;
        // How far the place lies inside the rim's arc.
        const deep = rim - Math.hypot(along, across);
        // In the hair at the arc: under the one piece or under none, never under two.
        if (deep < left) { expect(over(along, across)).toBeLessThanOrEqual(1); continue; }
        expect(over(along, across), `across ${across.toFixed(5)}, along ${along.toFixed(5)}, ${deep.toFixed(6)} L inside the rim`).toBe(1);
        asked++;
      }
    }
    expect(asked).toBeGreaterThan(ASKED_LEAST);
    // ONE piece: what the first step leaves is within what may be left unlaid, so it is parted no further.
    expect(found.size).toBe(1);
    // Beyond the rim, on the ways about the stripe's middle: nothing of the stripes.
    for (let k = -11; k <= 11; k++) {
      const a = ((k + 0.29) / 12) * 0.4;
      for (const out of [tol * HAIR, wide / 2, wide]) expect(over(Math.sin(a) * (rim + out), side * Math.cos(a) * (rim + out)), `beyond the rim by ${out.toFixed(5)}`).toBe(0);
    }
  });
});
