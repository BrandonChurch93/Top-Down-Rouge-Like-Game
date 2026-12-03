// The touch tests of step 10 for the shapes that are no shot: a circle, a ring and a sector against the
// rider's hurt circle. A sector's dir and halfAngle are radians, dir as Math.atan2(y, x) (the lead's ruling
// of Dec 2, 2026, 6:34 PM MT). The sizes are the test's, made of rider_hurt_radius_L; none is a number of the game.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Shape } from '../../../src/sim/contract/index';
import { capsuleTouchesRider, distSqPointSegment, shapeTouchesRider } from '../../../src/sim/rider/geometry';

const R = settingNumber('rider_hurt_radius_L');
const touches = (shape: Shape, x: number, y: number) => shapeTouchesRider(shape, { x, y }, { x, y }, R);
const HALF = Math.PI / 2;
const EIGHTH = Math.PI / 4;

describe('a circle and a ring', () => {
  it('a circle touches at the sum of the radii and not past it', () => {
    const c: Shape = { kind: 'circle', x: 0, y: 0, r: R };
    expect(touches(c, R + R, 0)).toBe(true);
    expect(touches(c, 0, -(R + R))).toBe(true);
    expect(touches(c, R + R + R, 0)).toBe(false);
  });
  it('a ring hurts on its band, and neither in its hole nor outside it', () => {
    const ring: Shape = { kind: 'ring', x: 0, y: 0, rInner: 4 * R, rOuter: 6 * R };
    expect(touches(ring, 0, 0)).toBe(false);
    expect(touches(ring, 2 * R, 0)).toBe(false);
    expect(touches(ring, 3 * R + R / 2, 0)).toBe(true); // his circle reaches over the inner edge
    expect(touches(ring, 0, 5 * R)).toBe(true);
    expect(touches(ring, -(6 * R + R / 2), 0)).toBe(true); // his circle reaches over the outer edge
    expect(touches(ring, 8 * R, 0)).toBe(false);
  });
});

describe('a sector, in radians', () => {
  const far = 10 * R;
  const down: Shape = { kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: far, dir: Math.atan2(1, 0), halfAngle: EIGHTH };
  it('hurts inside its angle and its reach, along its dir', () => {
    expect(touches(down, 0, far / 2)).toBe(true);
    expect(touches(down, far / 4, far / 2)).toBe(true);
    expect(touches(down, 0, far + R)).toBe(true);
    expect(touches(down, 0, far + R + R)).toBe(false);
  });
  it('does not hurt behind it or well to its side', () => {
    expect(touches(down, 0, -far / 2)).toBe(false);
    expect(touches(down, far / 2, 0)).toBe(false);
    expect(touches(down, -far / 2, far / 4)).toBe(false);
  });
  it('his circle lying over a straight edge is a touch, though his centre is outside the angle', () => {
    // The edge runs along x = y; a centre a little past it, by less than his radius.
    const on = far / 2;
    expect(touches(down, on + R, on)).toBe(true);
    expect(touches(down, on + 2 * R, on)).toBe(false);
  });
  it('a sector across the turn of the angle (dir near pi) is whole', () => {
    const left: Shape = { kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: far, dir: Math.PI, halfAngle: EIGHTH };
    expect(touches(left, -far / 2, far / 8)).toBe(true);
    expect(touches(left, -far / 2, -far / 8)).toBe(true);
    expect(touches(left, far / 2, 0)).toBe(false);
  });
  it('a half angle of pi is a whole ring; an inner radius leaves a hole', () => {
    const all: Shape = { kind: 'sector', x: 0, y: 0, rInner: 4 * R, rOuter: far, dir: 0, halfAngle: Math.PI };
    expect(touches(all, -far / 2, 0)).toBe(true);
    expect(touches(all, 0, 0)).toBe(false);
    const wide: Shape = { kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: far, dir: 0, halfAngle: HALF };
    expect(touches(wide, far / 2, far / 2)).toBe(true);
    expect(touches(wide, -far / 2, 0)).toBe(false);
  });
});

describe('the segment tests', () => {
  it('the distance to a segment is to its nearest point, an end where the foot falls outside', () => {
    expect(distSqPointSegment(0, R, -R, 0, R, 0)).toBeCloseTo(R * R, 12);
    expect(distSqPointSegment(R + R, 0, -R, 0, R, 0)).toBeCloseTo(R * R, 12);
    expect(distSqPointSegment(R, R, 0, 0, 0, 0)).toBeCloseTo(2 * R * R, 12);
  });
  it('a shot and a rider that cross between two ticks touch, though neither end of either path is near the other', () => {
    const far = 10 * R;
    // The shot flies up the y axis while he rides along the x axis; both are at the origin mid-tick.
    expect(capsuleTouchesRider(0, -far, 0, far, 0, { x: -far, y: 0 }, { x: far, y: 0 }, R)).toBe(true);
    // The same shot against a rider who stays far to the side.
    expect(capsuleTouchesRider(0, -far, 0, far, 0, { x: far, y: 0 }, { x: far, y: 0 }, R)).toBe(false);
  });
});
