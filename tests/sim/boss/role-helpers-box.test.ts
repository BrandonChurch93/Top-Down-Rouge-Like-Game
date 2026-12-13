// The roles' test helpers on a BOX OF NO LENGTH (the finding of the boss's builder, Dec 11, 2026, 10:44 AM
// MT, in tests/sim/boss/role-helpers.ts, `awayFrom`; the lead's br199: "then the finding in
// tests/sim/boss/role-helpers.ts").
// THE RULE (src/sim/rider/geometry.ts, boxTouchesRider's pick: "a box whose half length is zero has no
// normal, and the contract does not say what it is: it is its middle point alone, with no width, since its
// width has no way to lie"; read so by every reader of the rules: shapeAway of the same file, inShape of
// src/sim/boss/lords/geometry.ts). The contract's own shapeBox of two equal ends makes such a box.
// THE FAULT: the helper read it as a round of its half width, so a test that asked `inside` or `awayFrom`
// of such a box would have called a place hurt that the game calls clear, up to the half width from the
// middle. The helper must read a shape as the rules read it: the tests here hold the helper to the rules'
// own reader (shapeAway, boxTouchesRider), on a box of no length and on boxes with one.
// Every length here is a share of the test's own shape: no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { shapeBox } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { boxTouchesRider, shapeAway } from '../../../src/sim/rider/geometry';
import { NEAR, awayFrom, inside } from './role-helpers';

/** The limit of a test of this file, in ms: it asks functions of the tests and of the rules; no number of the game. */
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const TURN = Math.PI * 2;
/** The half width of the test's boxes, the places' distances as shares of it, and the ways from the middle: the test's own. */
const W = 1;
const SHARES = [1 / 4, 1 / 2, 1 - NEAR, 1, 1 + NEAR, 2, 5];
const WAYS = [0, TURN / 7, TURN / 4, (TURN * 2) / 5, TURN / 2, (TURN * 5) / 6];
const MIDDLE: Vec = { x: W / 3, y: -W / 2 };
const off = (way: number, far: number): Vec => ({ x: MIDDLE.x + Math.cos(way) * far, y: MIDDLE.y + Math.sin(way) * far });
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

describe('the roles\' test helpers on a box of no length: its middle point alone, as the rules read it (rider/geometry.ts, boxTouchesRider\'s pick)', () => {
  const point = shapeBox(MIDDLE.x, MIDDLE.y, MIDDLE.x, MIDDLE.y, W);

  it('the scene is what it says: shapeBox of two equal ends is a box of no length that keeps its half width', () => {
    expect(Math.hypot(point.hx, point.hy)).toBe(0);
    expect(point.w).toBe(W);
  });

  it('awayFrom is the distance to the middle, the half width not taken off; it is what the rules\' shapeAway says', () => {
    expect(awayFrom(point, MIDDLE)).toBe(0);
    for (const way of WAYS) {
      for (const share of SHARES) {
        const p = off(way, W * share);
        const what = `way ${way}, ${share} of the half width`;
        expect(awayFrom(point, p), what).toBeCloseTo(away(p, MIDDLE));
        expect(awayFrom(point, p), what).toBeCloseTo(shapeAway(point, p.x, p.y).d);
      }
    }
  });

  it('inside holds at the middle and nowhere else, as a rider of no radius is touched (boxTouchesRider)', () => {
    expect(inside(point, MIDDLE)).toBe(true);
    expect(boxTouchesRider(point.x, point.y, point.hx, point.hy, point.w, MIDDLE, 0)).toBe(true);
    for (const way of WAYS) {
      for (const share of SHARES) {
        const p = off(way, W * share);
        const what = `way ${way}, ${share} of the half width`;
        expect(boxTouchesRider(point.x, point.y, point.hx, point.hy, point.w, p, 0), what).toBe(false);
        expect(inside(point, p), what).toBe(false);
      }
    }
  });
});

describe('the roles\' test helpers on a box with a length read it as the rules do (shapeAway, boxTouchesRider)', () => {
  /** The half lengths of the boxes, as shares of the half width: shorter than wide, square, longer. */
  const LONG = [1 / 8, 1, 3];

  it('off the box, awayFrom is the rules\' distance; in it, nothing or less; inside is the rules\' touch of a rider of no radius', () => {
    let offIt = 0;
    let inIt = 0;
    for (const long of LONG) {
      for (const turn of WAYS) {
        const end = { x: Math.cos(turn) * W * long, y: Math.sin(turn) * W * long };
        const box = shapeBox(MIDDLE.x - end.x, MIDDLE.y - end.y, MIDDLE.x + end.x, MIDDLE.y + end.y, W);
        for (const way of WAYS) {
          for (const share of SHARES) {
            const p = off(way, W * share);
            const what = `half length ${long}, turned ${turn}, way ${way}, ${share} of the half width`;
            const rule = shapeAway(box, p.x, p.y).d;
            // A place on the very edge is either's to call by a rounding: left out.
            if (Math.abs(awayFrom(box, p)) < NEAR / 2) continue;
            const touched = boxTouchesRider(box.x, box.y, box.hx, box.hy, box.w, p, 0);
            expect(inside(box, p), what).toBe(touched);
            if (touched) {
              expect(awayFrom(box, p), what).toBeLessThanOrEqual(0);
              expect(rule, what).toBe(0);
              inIt += 1;
            } else {
              expect(awayFrom(box, p), what).toBeCloseTo(rule);
              offIt += 1;
            }
          }
        }
      }
    }
    // The scene is what it says: places in the boxes and places off them.
    expect(inIt).toBeGreaterThan(0);
    expect(offIt).toBeGreaterThan(0);
  });
});
