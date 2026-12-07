// THE FILL OF A PLAIN TELL: ITS SIDE BOXES END ON THE MIDDLE OF THE RING'S SIDE. THE FAULT AS IT STANDS
// (MARKS 92, row 4; the lead's order of Dec 6, 2026, 9:35 PM MT: "row 5 on a held still, red first if a px
// shows, a sheet first").
//
// THE FAULT (kit/FAULTS.md: a visible seam or edge), STATED on HELD stills of the dev lay (W2's tell by its card
// alone, software drawing; a real GPU UNKNOWN): three px in a row along a straight side of the cone, one
// layer weaker than the px round them, at 50 and at 75 hundredths of the tell on the computer's window and at
// 50 on the upright phone's.
//
// THE CAUSE: the tell's fill of a cone whose sides are grown (a cone with a hole, a cone wider than a half
// turn) is a part of a ring and a box along each side (paint.ts, front). The box begins where the side's strip
// begins and ends inside the fill's circle; the ring's side runs from the fill's inner end to its head. The
// two lie on one line and end at four places: a pixel whose middle lies on that line can fall in neither.
// The fill is translucent, so the two cannot be laid over each other (twice is darker).
//
// RED FIRST (rev f8e887e6: 15 failed of 34), THEN A CURE BUILT AND WITHDRAWN, said plainly: the ring parted
// where a box begins and where it ends, at true shares, as shapes.ts parts the strike's (fill-join.test.ts),
// turned every clause here green and FOUR clauses of the marks' own tests red: shapes-asked.test.ts, "a ring
// with its gap, its tell" and "an event's ring with its gap, its tell: no more shapes cut ten times finer,
// and fewer than the scene keeps" (3,077 made shapes cut ten times finer where the coarser cut asks 320, and
// 1,942 where it asks 211; the scene keeps 96), and hole.test.ts, "a ring with its gap", the two strips: "a translucent piece lies beside it". A fill
// that moves cannot be parted at true shares: each picture asks made shapes no picture before asked. Parted
// in steps, an end of a box stands off its place in sight. So the clauses are turned round to HOLD THE FAULT:
// each turns RED when a cure lands (a three-sided piece of the scene with free corners would carry one: each
// side's strip as two such on the ring's whole side; the lead's ruling of 9:35 PM MT asks none now).
import { describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import type { Card } from '../../../src/world/marks/index';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, paintDanger } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { count, inPart, item, lapOf, recorder, sidesOf, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DEG = Math.PI / 180;
/** The test's own: the size of a screen pixel in L on the computer's window. */
const POINT_L = 1 / 32;
const n = paintNumbers();

type Wedge = Extract<Card, { kind: 'wedge' }>;
const CONES: readonly (readonly [string, Wedge])[] = [
  // W2 Crooked Axe (game-plan/ENEMIES-lords.md l.153: "the outer 1.05 L to 2.5 L of a 100-degree sweep"), by its card alone.
  ['a cone with a hole (W2)', { kind: 'wedge', x: 0.6, y: 1.1, r: 2.5, half: 50 * DEG, dir: 2.3, hole: 1.05 }],
  // The test's own: a cone wider than a half turn, no hole.
  ['a cone wider than a half turn', { kind: 'wedge', x: -0.4, y: 0.3, r: 2, half: 120 * DEG, dir: 0.7, hole: 0 }],
];
/** The test's own: the hundredths of the tell that are read. */
const SHARES = [20, 40, 50, 60, 75, 90, 97, 100] as const;
/** The test's own: the step of the grid the fill is read on (L), and how far a place stands off a piece's edge to be read. */
const STEP = 0.0137;
/** The test's own: a cone has two straight sides, and the tell's fill lays a box along each. */
const SIDES = 2;

/** The pieces of the tell's fill (the core's colour at the core's strength), at a share of the tell. */
function fillOf(card: Wedge, share: number): Part[] {
  const it0 = item('hazard', { look: 'sector.Heavy', form: 'tell', t: share, x: card.x, y: card.y, size: card.r, size2: card.hole, angle: card.dir, arc: card.half });
  const rec = recorder(POINT_L, 0);
  const sink = { ...rec.sink, pixelL: POINT_L } as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  paintDanger(cardOf(it0), it0.t, false, sink as WorldSink);
  return rec.parts.filter((p) => p.colour === n.palette.core && p.alpha === n.coreStrength);
}

/** How many pairs of pieces lie on one line and do not share the side end for end (raster.ts, lapOf). */
function joins(parts: readonly Part[]): number {
  const all = parts.map(sidesOf);
  let pairs = 0;
  for (let a = 0; a < all.length; a++) {
    for (let b = a + 1; b < all.length; b++) {
      if (all[a]!.sides.some((s) => all[b]!.sides.some((o) => lapOf(s, o) !== null))) pairs++;
    }
  }
  return pairs;
}

describe("a plain tell's fill", () => {
  for (const [name, card] of CONES) {
    it(`a guard: ${name}: the fill has a box along each side at some share of its tell`, () => {
      expect(SHARES.filter((s) => fillOf(card, s / 100).filter((p) => p.shape === 'box').length === SIDES).length).toBeGreaterThan(SIDES);
    });
    for (const s of SHARES) {
      it(`THE FAULT AS IT STANDS: ${name}, ${s} hundredths of its tell: where the fill has its boxes, each ends on the middle of the ring's side, and no other piece does`, () => {
        const parts = fillOf(card, s / 100);
        // Turn this round when the cure lands: 0 at every share.
        expect(joins(parts)).toBe(parts.filter((p) => p.shape === 'box').length);
      });
      it(`${name}, ${s} hundredths of its tell: the fill is laid once and whole (its ring from its inner end to its head, and its boxes)`, () => {
        const parts = fillOf(card, s / 100);
        const rings = parts.filter((p) => p.shape === 'sector');
        // ONE piece of the ring in every picture: parted, a fill that moves asks made shapes without end (shapes-asked.test.ts).
        expect(rings.length).toBe(1);
        const whole = rings[0]!;
        const boxes = parts.filter((p) => p.shape === 'box');
        let read = 0;
        for (let x = card.x - card.r - 1; x <= card.x + card.r + 1; x += STEP) {
          for (let y = card.y - card.r - 1; y <= card.y + card.r + 1; y += STEP) {
            const want = inPart(whole, x, y) || boxes.some((b) => inPart(b, x, y)) ? 1 : 0;
            const got = count(parts, x, y);
            if (got !== want) expect(`${got} at ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(`${want}`);
            read += want;
          }
        }
        expect(read).toBeGreaterThan(0);
      });
    }
  }
});
