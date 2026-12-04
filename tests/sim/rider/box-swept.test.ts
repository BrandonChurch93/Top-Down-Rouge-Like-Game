// A box's hit is swept (the lead's order of Dec 3, 2026, 5:27 PM MT: "a box's hit is read where the rider
// stands now, not swept as a capsule's is: mend it to swept"), and shapeAway reads 0 inside a turned box
// (the same mail: "shapeAway.d inside a turned box reads up to 1.99e-15 L, not 0: make inside read 0 or less").
// The sizes are the test's, made of rider_hurt_radius_L and of whole steps; none is a number of the game.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, shapeBox } from '../../../src/sim/contract/index';
import type { AnyShape, BoxShape, Vec } from '../../../src/sim/contract/index';
import { boxSweptByRider, boxTouchesRider, shapeAway, shapeGap, shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { rider } from '../../../src/sim/rider/index';
import { hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const R = settingNumber('rider_hurt_radius_L');
const TWO = 1 + 1;
const LONG = (TWO + TWO + TWO) * R;
const WIDE = R / TWO;
/** A hair of the test's own, wide beside the rounding of a turned box and small beside his radius. */
const HAIR = R * Math.sqrt(Number.EPSILON);
/** Turns with whole parts, so no angle is worked: the box's long side lies along (c, s). */
const TURNS: [number, number][] = [[1, 0], [0, 1], [1, 1], [3, 4], [-2, 1], [1, -3], [-5, -12], [-1, 0]];
const MIDDLES: Vec[] = [{ x: 0, y: 0 }, { x: (TWO + 1) * R + R / (TWO + 1), y: 0 - (TWO + TWO + 1) * R - R / (TWO + TWO + TWO + 1) }];

/** A box of half length `long` and half width `wide` about a middle, its long side along the turn. */
function turned(at: Vec, turn: [number, number], long = LONG, wide = WIDE): BoxShape {
  const far = Math.hypot(turn[0], turn[1]);
  const c = turn[0] / far;
  const s = turn[1] / far;
  return shapeBox(at.x - long * c, at.y - long * s, at.x + long * c, at.y + long * s, wide);
}
/** The place `along` the box's long side and `across` it, from its middle. */
function placeIn(b: BoxShape, along: number, across: number): Vec {
  const far = Math.hypot(b.hx, b.hy);
  const c = b.hx / far;
  const s = b.hy / far;
  return { x: b.x + along * c - across * s, y: b.y + along * s + across * c };
}
const swept = (b: AnyShape, prev: Vec, pos: Vec): boolean => shapeTouchesRider(b, prev, pos, R);

describe('a box is swept by his way of the tick', () => {
  it('a rider who crosses a box between two ticks is touched, though he touches it at neither end of his way', () => {
    for (const at of MIDDLES) {
      for (const turn of TURNS) {
        const b = turned(at, turn);
        const from = placeIn(b, LONG / TWO, 0 - (WIDE + R + R));
        const to = placeIn(b, 0 - LONG / TWO, WIDE + R + R);
        expect(swept(b, from, from)).toBe(false);
        expect(swept(b, to, to)).toBe(false);
        expect(swept(b, from, to), `turn ${turn}`).toBe(true);
        expect(swept(b, to, from), `turn ${turn} back`).toBe(true);
      }
    }
  });
  it('a rider who stood in it and rode out of it within the tick is touched; one who rides beside it, never as near as his radius, is not', () => {
    for (const turn of TURNS) {
      const b = turned(MIDDLES[1]!, turn);
      const inside = placeIn(b, 0, 0);
      const out = placeIn(b, 0, WIDE + R + R);
      expect(swept(b, inside, out)).toBe(true);
      expect(swept(b, out, inside)).toBe(true);
      // He stood beside it, his circle over its long side and his middle out of it, and rode straight off.
      const leaning = placeIn(b, 0, WIDE + R - HAIR);
      expect(swept(b, leaning, out)).toBe(true);
      expect(swept(b, placeIn(b, 0, WIDE + R + HAIR), out)).toBe(false);
      // Along its long side, his radius and a hair off it, from past one end to past the other.
      expect(swept(b, placeIn(b, 0 - LONG - R - R, WIDE + R + HAIR), placeIn(b, LONG + R + R, WIDE + R + HAIR))).toBe(false);
      expect(swept(b, placeIn(b, 0 - LONG - R - R, WIDE + R - HAIR), placeIn(b, LONG + R + R, WIDE + R - HAIR))).toBe(true);
    }
  });
  it('past a corner his way is touched within his radius of the corner\'s point: the corner is square for the swept way too', () => {
    for (const turn of TURNS) {
      const b = turned(MIDDLES[0]!, turn);
      // A way across the corner's diagonal, at right angles to it: its nearest point to the corner lies
      // `off` out on the diagonal, and its two ends lie far from the box.
      const diag = 1 / Math.sqrt(TWO);
      const wayAt = (off: number): [Vec, Vec] => {
        const mx = LONG + off * diag;
        const my = WIDE + off * diag;
        const reach = (TWO + TWO) * R;
        return [placeIn(b, mx + reach * diag, my - reach * diag), placeIn(b, mx - reach * diag, my + reach * diag)];
      };
      const [a0, a1] = wayAt(R - HAIR);
      const [b0, b1] = wayAt(R + HAIR);
      expect(swept(b, a0, a0) || swept(b, a1, a1)).toBe(false);
      expect(swept(b, a0, a1), `turn ${turn}`).toBe(true);
      expect(swept(b, b0, b1), `turn ${turn}`).toBe(false);
    }
  });
  it('on a lattice of ways it says what his circle says at some point of the way, read step by step', () => {
    // The brute reading: his way cut into parts no longer than a hair of the lattice, each point asked of
    // the standing test. A touch the brute finds a hair inside must be swept; a swept touch must be found
    // by the brute a hair outside.
    const FINE = R / (TWO * TWO * TWO * TWO);
    let hits = 0;
    let clear = 0;
    for (const turn of TURNS) {
      const b = turned(MIDDLES[1]!, turn, (TWO + 1) * R, WIDE);
      const ends: Vec[] = [];
      for (let i = -TWO; i <= TWO; i++) for (let j = -TWO; j <= TWO; j++) ends.push({ x: b.x + i * (TWO + 1) * R + R / (TWO + 1), y: b.y + j * (TWO + 1) * R - R / (TWO + TWO + 1) });
      for (const p of ends) {
        for (const q of ends) {
          const parts = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / FINE));
          let inner = false;
          let outer = false;
          for (let k = 0; k <= parts && !inner; k++) {
            const at = { x: p.x + ((q.x - p.x) * k) / parts, y: p.y + ((q.y - p.y) * k) / parts };
            if (boxTouchesRider(b.x, b.y, b.hx, b.hy, b.w, at, R - FINE)) inner = true;
            if (boxTouchesRider(b.x, b.y, b.hx, b.hy, b.w, at, R + FINE)) outer = true;
          }
          const says = swept(b, p, q);
          if (inner) expect(says, `turn ${turn} from (${p.x}, ${p.y}) to (${q.x}, ${q.y})`).toBe(true);
          if (!outer) expect(says, `turn ${turn} from (${p.x}, ${p.y}) to (${q.x}, ${q.y})`).toBe(false);
          if (says) hits += 1;
          else clear += 1;
        }
      }
    }
    expect(hits).toBeGreaterThan(0);
    expect(clear).toBeGreaterThan(0);
  });
  it('a rider who stands is asked as before: the swept test of one place is the standing test', () => {
    for (const turn of TURNS) {
      const b = turned(MIDDLES[1]!, turn);
      for (let i = -(TWO + TWO); i <= TWO + TWO; i++) {
        for (let j = -(TWO + TWO); j <= TWO + TWO; j++) {
          const p = { x: b.x + (i * LONG) / (TWO + 1), y: b.y + (j * LONG) / (TWO + 1) };
          expect(swept(b, p, p)).toBe(boxTouchesRider(b.x, b.y, b.hx, b.hy, b.w, p, R));
          expect(boxSweptByRider(b.x, b.y, b.hx, b.hy, b.w, p, p, R)).toBe(boxTouchesRider(b.x, b.y, b.hx, b.hy, b.w, p, R));
        }
      }
    }
  });
  it('a box with no length is its middle point, and a way that passes the point within his radius touches it', () => {
    const at = MIDDLES[1]!;
    const dot: BoxShape = { kind: 'box', x: at.x, y: at.y, hx: 0, hy: 0, w: WIDE };
    const side = (off: number): [Vec, Vec] => [{ x: at.x - LONG, y: at.y + off }, { x: at.x + LONG, y: at.y + off }];
    expect(swept(dot, ...side(R - HAIR))).toBe(true);
    expect(swept(dot, ...side(R + HAIR))).toBe(false);
    // Its width has no way to lie: a way that passes within the width and not within his radius is clear.
    expect(WIDE + R).toBeGreaterThan(R + HAIR);
  });
  it('step 10: a live box he rode across within the tick hurts him, and a box he rode beside does not; turned or not', () => {
    for (const turn of TURNS) {
      for (const across of [true, false]) {
        const f = makeFixture({ modules: { rider } });
        const r = f.state.rider;
        const b = turned({ x: r.pos.x + R, y: r.pos.y + (TWO + TWO) * R }, turn);
        hazard(f, b);
        // His way of the tick: from one side of the box to the other, or along it on the one side.
        r.prev = placeIn(b, 0, 0 - WIDE - R - R);
        r.pos = across ? placeIn(b, 0, WIDE + R + R) : placeIn(b, LONG, 0 - WIDE - R - R);
        f.ctx.takeEvents();
        rider.takeHits(f.state, f.ctx);
        const hit = f.ctx.takeEvents().filter((e) => e.type === 'riderHit');
        expect(hit.length, `turn ${turn} ${across ? 'across' : 'beside'}`).toBe(across ? 1 : 0);
      }
    }
  });
});

describe('shapeAway inside a box that is turned', () => {
  it('reads 0, and the way (0, 1), at every place the standing test of no radius holds, and more than 0 a hair out of it; shapeGap reads the same', () => {
    let inside = 0;
    let outside = 0;
    for (const at of MIDDLES) {
      for (const turn of TURNS) {
        for (const [long, wide] of [[LONG, WIDE], [(TWO + 1) * R, (TWO + 1) * R], [R, TWO * TWO * R]] as const) {
          const b = turned(at, turn, long, wide);
          const reach = long + wide + R;
          const step = R / TWO;
          for (let x = b.x - reach; x <= b.x + reach; x += step) {
            for (let y = b.y - reach; y <= b.y + reach; y += step) {
              const p = { x, y };
              const away = shapeAway(b, x, y);
              const holds = boxTouchesRider(b.x, b.y, b.hx, b.hy, b.w, p, 0);
              expect(shapeGap(b, x, y)).toBe(away.d);
              if (holds) {
                expect(away, `turn ${turn} at (${x}, ${y})`).toEqual({ d: 0, nx: 0, ny: 1 });
                inside += 1;
              } else if (!boxTouchesRider(b.x, b.y, b.hx, b.hy, b.w, p, HAIR)) {
                // More than a hair out of it (on the rim itself the two roundings may part): a distance.
                expect(away.d, `turn ${turn} at (${x}, ${y})`).toBeGreaterThan(0);
                outside += 1;
              }
            }
          }
        }
      }
    }
    expect(inside).toBeGreaterThan(0);
    expect(outside).toBeGreaterThan(0);
  });
});
