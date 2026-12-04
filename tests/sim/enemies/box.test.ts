// CONTRACT 3B's line of the enemies (the lead's mail of Dec 3, 2026, 7:25 AM MT; contract 3, H1): a hazard's
// shape becomes an AnyShape, so the one reader of the enemies' folder, shapeTouches of ./hand.ts, reads a box:
// an oriented rectangle with square ends. Every length here is one of the game's own, read and not typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { shapeBox } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { shapeTouches } from '../../../src/sim/enemies/hand';
import { boxTouchesRider } from '../../../src/sim/rider/geometry';

/**
 * The time limit of one test of this file, in milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "none stands on vitest's own 5,000"). It rides no loop.
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const R = settingNumber('rider_hurt_radius_L');
const HALF_W = settingNumber('rider_body_radius_L');
/** A point a little past another: a share of the circle's own radius. */
const PAST = R / 2;

describe('shapeTouches of a box', () => {
  // A lane along +x from the origin, four of the circle's radius long.
  const length = R + R + R + R;
  const lane = shapeBox(0, 0, length, 0, HALF_W);
  const at = (x: number, y: number): Vec => ({ x, y });

  it('a circle on the lane, beside it and past its ends', () => {
    expect(lane.kind).toBe('box');
    // On its middle line and inside it.
    expect(shapeTouches(lane, at(length / 2, 0), R)).toBe(true);
    // Beside it: touching within the width plus the radius, not past it.
    expect(shapeTouches(lane, at(length / 2, HALF_W + R - PAST), R)).toBe(true);
    expect(shapeTouches(lane, at(length / 2, HALF_W + R + PAST), R)).toBe(false);
    expect(shapeTouches(lane, at(length / 2, -(HALF_W + R + PAST)), R)).toBe(false);
    // Past each end: touching within the end plus the radius, not past it.
    expect(shapeTouches(lane, at(length + R - PAST, 0), R)).toBe(true);
    expect(shapeTouches(lane, at(-(R - PAST), 0), R)).toBe(true);
    expect(shapeTouches(lane, at(length + R + PAST, 0), R)).toBe(false);
    expect(shapeTouches(lane, at(-(R + PAST), 0), R)).toBe(false);
  });

  it('its ends are square: a circle off a corner touches a capsule of the same lane and not the box', () => {
    // A capsule of the same two ends and half width bulges past the end by its radius; the box does not.
    const off = at(length + HALF_W / 2 + R, 0);
    expect(shapeTouches({ kind: 'capsule', x0: 0, y0: 0, x1: length, y1: 0, r: HALF_W }, off, R)).toBe(true);
    expect(shapeTouches(lane, off, R)).toBe(false);
    // Off a corner the reach is the distance to the corner itself, not to each side alone.
    const corner = at(length + R - PAST / 2, HALF_W + R - PAST / 2);
    const dx = corner.x - length;
    const dy = corner.y - HALF_W;
    expect(dx).toBeLessThan(R);
    expect(dy).toBeLessThan(R);
    expect(Math.sqrt(dx * dx + dy * dy)).toBeGreaterThan(R);
    expect(shapeTouches(lane, corner, R)).toBe(false);
  });

  it('a box of no length is its own middle only, as the rider\'s reader has it (the lead, Dec 3, 2026, 4:12 PM MT)', () => {
    // The contract gives the width "plus and minus the unit normal of (hx, hy) times w": with no length there is
    // no normal, and the width has no way to lie. The rider's reader (src/sim/rider/geometry.ts) takes the middle.
    const dot = shapeBox(0, 0, 0, 0, HALF_W);
    expect([dot.hx, dot.hy, dot.w]).toEqual([0, 0, HALF_W]);
    // A body of no radius, half the width above the middle and beside it: not touched.
    for (const p of [at(0, HALF_W / 2), at(0, -HALF_W / 2), at(HALF_W / 2, 0), at(-HALF_W / 2, 0)]) expect(shapeTouches(dot, p, 0)).toBe(false);
    expect(shapeTouches(dot, at(0, 0), 0)).toBe(true);
    // A circle touches it where the middle lies within its radius, the same on every side.
    for (const [ux, uy] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
      expect(shapeTouches(dot, at(ux * (R - PAST), uy * (R - PAST)), R)).toBe(true);
      expect(shapeTouches(dot, at(ux * (R + PAST), uy * (R + PAST)), R)).toBe(false);
    }
    // And the two readers agree at every point of a grid over it, for the box of no length and for the lane.
    let differ = 0;
    let seen = 0;
    for (const shape of [dot, lane]) {
      for (let i = -8; i <= 16; i++) {
        for (let j = -8; j <= 8; j++) {
          const p = at(i * PAST, j * PAST);
          seen += 1;
          if (shapeTouches(shape, p, R) !== boxTouchesRider(shape.x, shape.y, shape.hx, shape.hy, shape.w, p, R)) differ += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(differ).toBe(0);
  });

  it('a turned lane is read in its own axes', () => {
    // The same lane along +y: what was beside it is now along it.
    const up = shapeBox(0, 0, 0, length, HALF_W);
    expect(shapeTouches(up, at(0, length / 2), R)).toBe(true);
    expect(shapeTouches(up, at(HALF_W + R + PAST, length / 2), R)).toBe(false);
    expect(shapeTouches(up, at(0, length + R + PAST), R)).toBe(false);
    expect(shapeTouches(up, at(0, length + R - PAST), R)).toBe(true);
    expect(shapeTouches(up, at(HALF_W + R - PAST, length / 2), R)).toBe(true);
  });
});
