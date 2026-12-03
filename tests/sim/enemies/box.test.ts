// CONTRACT 3B's line of the enemies (the lead's mail of Dec 3, 2026, 7:25 AM MT; contract 3, H1): a hazard's
// shape becomes an AnyShape, so the one reader of the enemies' folder, shapeTouches of ./hand.ts, reads a box:
// an oriented rectangle with square ends. Every length here is one of the game's own, read and not typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { shapeBox } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { shapeTouches } from '../../../src/sim/enemies/hand';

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
