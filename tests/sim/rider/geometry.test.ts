// The touch tests of step 10 for the shapes that are no shot: a circle, a ring and a sector against the
// rider's hurt circle. A sector's dir and halfAngle are radians, dir as Math.atan2(y, x) (the lead's ruling
// of Dec 2, 2026, 6:34 PM MT). The sizes are the test's, made of rider_hurt_radius_L; none is a number of the game.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { shapeBox } from '../../../src/sim/contract/index';
import type { AnyShape, Shape } from '../../../src/sim/contract/index';
import { boxTouchesRider, capsuleTouchesRider, distSqPointSegment, shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const R = settingNumber('rider_hurt_radius_L');
const touches = (shape: AnyShape, x: number, y: number) => shapeTouchesRider(shape, { x, y }, { x, y }, R);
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

describe('a box (Contract 3, H1): an oriented rectangle with square ends', () => {
  // The sizes are the test's, made of his hurt radius: a lane of half length LONG and half width WIDE.
  const LONG = 10 * R;
  const WIDE = 2 * R;
  /** A hair of the test's own, wide beside the rounding of a turned box and small beside his radius. */
  const HAIR = R * Math.sqrt(Number.EPSILON);
  const lane = shapeBox(-LONG, 0, LONG, 0, WIDE);

  it('shapeBox lays the middle, the half-length vector and the half width', () => {
    expect(lane).toEqual({ kind: 'box', x: 0, y: 0, hx: LONG, hy: 0, w: WIDE });
  });
  it('hurts inside it, and at its long side up to his radius and not past it', () => {
    expect(touches(lane, 0, 0)).toBe(true);
    expect(touches(lane, LONG / 2, WIDE / 2)).toBe(true);
    for (const side of [-1, 1]) {
      expect(touches(lane, LONG / 2, side * (WIDE + R - HAIR))).toBe(true);
      expect(touches(lane, LONG / 2, side * (WIDE + R + HAIR))).toBe(false);
    }
  });
  it('hurts at its end up to his radius and not past it: the end is where the half length ends', () => {
    for (const end of [-1, 1]) {
      expect(touches(lane, end * (LONG + R - HAIR), 0)).toBe(true);
      expect(touches(lane, end * (LONG + R + HAIR), 0)).toBe(false);
    }
  });
  it('its ends are square: no round end past the half length, and at a corner he is touched within his radius of the corner\'s point', () => {
    // Past the end on the middle line by more than his radius: a round end of the same half width, drawn
    // about the end of the middle line, still reaches him there; the square end does not.
    const round: Shape = { kind: 'capsule', x0: -LONG, y0: 0, x1: LONG, y1: 0, r: WIDE };
    for (const end of [-1, 1]) {
      expect(touches(round, end * (LONG + R + HAIR), 0)).toBe(true);
      expect(touches(lane, end * (LONG + R + HAIR), 0)).toBe(false);
    }
    // The corner's own point is in the box.
    expect(touches(lane, LONG, WIDE)).toBe(true);
    // Past the corner on the diagonal: his radius from the corner's point is the edge.
    const off = R / Math.sqrt(2);
    expect(touches(lane, LONG + off - HAIR, WIDE + off - HAIR)).toBe(true);
    expect(touches(lane, LONG + off + HAIR, WIDE + off + HAIR)).toBe(false);
    // Past both by his radius each: a square around the box would hold it, the box does not.
    expect(touches(lane, LONG + R - HAIR, WIDE + R - HAIR)).toBe(false);
  });
  it('a box that is turned asks the same of the same places turned with it, and a box that is moved of the places moved with it', () => {
    const places: [number, number][] = [];
    for (const x of [0, LONG / 2, LONG + R - HAIR, LONG + R + HAIR, -(LONG + R / 2)]) {
      for (const y of [0, WIDE, WIDE + R - HAIR, WIDE + R + HAIR, -(WIDE + R / 2)]) places.push([x, y]);
    }
    const asked = places.map(([x, y]) => touches(lane, x, y));
    expect(asked).toContain(true);
    expect(asked).toContain(false);
    // A quarter turn and a turn of three, four, five (a turn with whole parts, so no angle is worked).
    const turns: [number, number][] = [[0, 1], [3 / 5, 4 / 5], [-4 / 5, 3 / 5], [-1, 0]];
    const at = { x: 7 * R, y: -3 * R };
    for (const [c, s] of turns) {
      const turned = shapeBox(at.x - LONG * c, at.y - LONG * s, at.x + LONG * c, at.y + LONG * s, WIDE);
      expect(places.map(([x, y]) => touches(turned, at.x + x * c - y * s, at.y + x * s + y * c))).toEqual(asked);
    }
  });
  // Until Dec 3, 2026, 5:27 PM MT this test asked the other reading ("a box stands: where he was does not
  // count, only where he is": the two lines below with `prev` read false). The lead's order of that mail
  // turned the rule: "a box's hit is read where the rider stands now, not swept as a capsule's is: mend it
  // to swept". The same three ways are asked; tests/sim/rider/box-swept.test.ts holds the rest.
  it('a box stands and his way of the tick is swept against it: where he was counts, and a way across it', () => {
    const inside = { x: 0, y: 0 };
    const outside = { x: 0, y: WIDE + R + R };
    expect(shapeTouchesRider(lane, outside, inside, R)).toBe(true);
    expect(shapeTouchesRider(lane, inside, outside, R)).toBe(true);
    // Across it in one tick, from one side to the other: a touch, as a capsule lane of the same width gives.
    const under = { x: 0, y: -(WIDE + R + R) };
    expect(shapeTouchesRider(lane, under, outside, R)).toBe(true);
    const round: Shape = { kind: 'capsule', x0: -LONG, y0: 0, x1: LONG, y1: 0, r: WIDE };
    expect(shapeTouchesRider(round, under, outside, R)).toBe(true);
    expect(shapeTouchesRider(round, inside, outside, R)).toBe(true);
    // He stands outside it: no touch.
    expect(shapeTouchesRider(lane, outside, outside, R)).toBe(false);
  });
  it('a box with no length is its middle point alone', () => {
    expect(boxTouchesRider(0, 0, 0, 0, WIDE, { x: R - HAIR, y: 0 }, R)).toBe(true);
    expect(boxTouchesRider(0, 0, 0, 0, WIDE, { x: R + HAIR, y: 0 }, R)).toBe(false);
    expect(boxTouchesRider(0, 0, 0, 0, WIDE, { x: 0, y: -(R + HAIR) }, R)).toBe(false);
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
