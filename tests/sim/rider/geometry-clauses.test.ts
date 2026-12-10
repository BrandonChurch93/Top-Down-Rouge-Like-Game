// THE TOUCH TESTS OF STEP 10: the clauses the sweep of Dec 9, 2026 found with no test (the lead's order rf10
// of 6:02 AM MT, OWED O2269; work/reports/rider_field_builder.md, batch T). One clause, one test, each seen
// red on its own throwaway change of src/sim/rider/geometry.ts; the file itself is not moved. The plan's
// line: game-plan/BALANCE-feel.md l.412 (LR86, the swept-collision build requirement); the two readings of
// a shot against him (src/sim/rider/geometry.ts, capsuleTouchesRider: "a touch by either is a touch").
// Batch U of the same sweep (Dec 9, 2026, 4:50 PM to 5:09 PM MT) adds the measures the way out reads of a
// shape (game-plan/ENEMIES-behaviours.md l.39, "measured between card shapes across its tightest point";
// game-plan/boss-cards/LA7-gloaming-glade.md l.53 to l.54, the strip that "stays safe"): U05, U10, U16, U18
// and U29 below, each by the words geometry.ts itself gives the function.
// The sizes are the test's, made of rider_hurt_radius_L; none is a number of the game.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { shapeBox, shapeHoled } from '../../../src/sim/contract/index';
import type { BoxShape, Shape, Vec } from '../../../src/sim/contract/index';
import { capsuleTouchesRider, holeRide, holeRoom, shapeAway, shapeDeepest, shapeDepth, shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const R = settingNumber('rider_hurt_radius_L');
const TWO = 1 + 1;
const THREE = TWO + 1;
const FOUR = TWO + TWO;
/** Turns with whole parts, so no angle is worked: a box's long side lies along (c, s). */
const TURNS: [number, number][] = [[1, 0], [0, 1], [1, 1], [THREE, FOUR], [-TWO, 1], [1, -THREE], [-1, 0]];
/** A middle off every axis. */
const MID: Vec = { x: THREE * R + R / THREE, y: 0 - FOUR * R - R / (FOUR + THREE) };
/** A box of half length `long` and half width `wide` about a middle, its long side along the turn. */
function turned(mid: Vec, turn: [number, number], long: number, wide: number): BoxShape {
  const size = Math.hypot(turn[0], turn[1]);
  const c = turn[0] / size;
  const s = turn[1] / size;
  return shapeBox(mid.x - long * c, mid.y - long * s, mid.x + long * c, mid.y + long * s, wide);
}
/** The place `along` the box's long side and `across` it, from its middle. */
function placeIn(b: BoxShape, along: number, across: number): Vec {
  const size = Math.hypot(b.hx, b.hy);
  const c = b.hx / size;
  const s = b.hy / size;
  return { x: b.x + along * c - across * s, y: b.y + along * s + across * c };
}

describe('a shot against a rider who moves: the two readings (BALANCE-feel.md l.412)', () => {
  it('T07: a lane that lies still touches a rider who ends his step on it, however far he came in that step', () => {
    // The lane lies along the x axis; he ends on its middle and came from far beside it. The lane has not
    // moved, so the two motions taken together are no reading of it: the lane as it lies is.
    const long = FOUR * FOUR * R;
    const prev = { x: long / TWO, y: -long };
    const pos = { x: long / TWO, y: 0 };
    expect(capsuleTouchesRider(0, 0, long, 0, 0, prev, pos, R)).toBe(true);
    const lane: Shape = { kind: 'capsule', x0: 0, y0: 0, x1: long, y1: 0, r: 0 };
    expect(shapeTouchesRider(lane, prev, pos, R)).toBe(true);
    // The bed: the same step ending a lane's length past it touches nothing.
    expect(capsuleTouchesRider(0, 0, long, 0, 0, { x: long / TWO, y: -long - long }, { x: long / TWO, y: -long }, R)).toBe(false);
  });

  it('T09: a shot and a rider that cross between two ticks: the shot\'s path is read from his start to his end, not from his end to his start', () => {
    // He rides along the x axis; the shot starts under his start and ends far over his end, so that as he
    // saw it it came straight up through him, a third of the way into the tick.
    const u = R + R;
    const prev = { x: 0, y: 0 };
    const pos = { x: FOUR * u, y: 0 };
    const from = { x: prev.x, y: prev.y - THREE * u };
    const to = { x: pos.x, y: pos.y + THREE * THREE * u };
    expect(capsuleTouchesRider(from.x, from.y, to.x, to.y, 0, prev, pos, R)).toBe(true);
    // The bed: the shot's path as it lies comes nowhere near where he ends, and the same shot against the
    // same ride ridden the other way (the two ends of his step changed) passes him by.
    expect(capsuleTouchesRider(from.x, from.y, to.x, to.y, 0, pos, pos, R)).toBe(false);
    expect(capsuleTouchesRider(from.x, from.y, to.x, to.y, 0, pos, prev, R)).toBe(false);
  });
});

describe('the measures the way out reads of a shape (ENEMIES-behaviours.md l.39; LA7-gloaming-glade.md l.53 to l.54)', () => {
  it('U10: on a shape\'s very point (a circle\'s middle, a place on a capsule\'s spine, a box of no length) there is no way out to tell: 0 and the way (0, 1), a whole number each', () => {
    // Away's own words (geometry.ts): "(0, 1) where there is none (in the shape, or on a centre)". Without
    // it the way is nothing over nothing, and the way out's disk beside a shape is laid on no place at all.
    const none = { d: 0, nx: 0, ny: 1 };
    const far = FOUR * R;
    for (const r of [0, R]) {
      expect(shapeAway({ kind: 'circle', x: MID.x, y: MID.y, r: r }, MID.x, MID.y)).toEqual(none);
      const lane: Shape = { kind: 'capsule', x0: MID.x, y0: MID.y, x1: MID.x + far, y1: MID.y, r: r };
      expect(shapeAway(lane, MID.x, MID.y)).toEqual(none);
      expect(shapeAway(lane, MID.x + far / TWO, MID.y)).toEqual(none);
      expect(shapeAway(lane, MID.x + far, MID.y)).toEqual(none);
      // A lane of no length is its one point.
      expect(shapeAway({ kind: 'capsule', x0: MID.x, y0: MID.y, x1: MID.x, y1: MID.y, r: r }, MID.x, MID.y)).toEqual(none);
    }
    expect(shapeAway(shapeBox(MID.x, MID.y, MID.x, MID.y, R), MID.x, MID.y)).toEqual(none);
    // The bed: a step off the point the way is told, and it is the way of the step.
    const off = shapeAway({ kind: 'circle', x: MID.x, y: MID.y, r: 0 }, MID.x + R, MID.y);
    expect(off.d).toBeCloseTo(R);
    expect([off.nx, off.ny]).toEqual([1, 0]);
  });

  it('U16, U18: in the hole near an END of the strip the room is the length left to that end, and the way out of the shape leads back along the strip, into it', () => {
    // shapeAway's own words: "Where the room gives `d`, the way out of the shape is the way into the hole
    // from its nearest edge": an end of the box where the end is nearer than either long side (the side's
    // own case: tests/sim/rider/holed.test.ts, "from a place off the strip's middle line").
    const long = THREE * THREE * R;
    const wide = THREE * R;
    for (const turn of TURNS) {
      const hole = turned(MID, turn, long, wide);
      const holed = shapeHoled({ kind: 'circle', x: MID.x, y: MID.y, r: FOUR * long }, hole);
      for (const end of [-1, 1] as const) {
        for (const side of [-1, 0, 1] as const) {
          // A hurt radius from the end; two of them, or three, from the nearer long side.
          const p = placeIn(hole, end * (long - R), side * R);
          const says = `turn ${turn} end ${end} side ${side}`;
          expect(holeRoom(hole, p.x, p.y), says).toBeCloseTo(R);
          const away = shapeAway(holed, p.x, p.y);
          expect(away.d, says).toBeCloseTo(R);
          expect(Math.hypot(away.nx, away.ny), says).toBeCloseTo(1);
          // A hurt radius along the way told he stands a hurt radius farther from the end, beside the same line.
          const back = placeIn(hole, end * (long - R - R), side * R);
          expect(p.x + away.nx * R, says).toBeCloseTo(back.x);
          expect(p.y + away.ny * R, says).toBeCloseTo(back.y);
          expect(holeRoom(hole, p.x + away.nx * R, p.y + away.ny * R), says).toBeCloseTo(R + R);
        }
      }
    }
  });

  it('U29: a ring\'s depth at its thickest is the most shapeDepth reads anywhere in it: half its band, on the band\'s middle circle', () => {
    // shapeDeepest's own words: "The most shapeDepth reads anywhere in a shape" (the way out's lead on a
    // shape's first tick of hurt is made of it: way-out.ts, `lead`).
    const inner = TWO * R;
    const band = THREE * R;
    const ring: Shape = { kind: 'ring', x: MID.x, y: MID.y, rInner: inner, rOuter: inner + band };
    const parts = FOUR * FOUR;
    let most = 0;
    for (const turn of TURNS) {
      const size = Math.hypot(turn[0], turn[1]);
      // From inside the hollow to past the outer edge, the band's middle circle among the places.
      for (let i = 0 - parts; i <= parts + parts; i++) {
        const far = inner + (band * i) / parts;
        most = Math.max(most, shapeDepth(ring, MID.x + (far * turn[0]) / size, MID.y + (far * turn[1]) / size));
      }
    }
    expect(most).toBeCloseTo(band / TWO);
    expect(shapeDeepest(ring)).toBeCloseTo(most);
    // A ring with no band has no depth, and none is read in it.
    const thin: Shape = { kind: 'ring', x: MID.x, y: MID.y, rInner: inner, rOuter: inner };
    expect(shapeDeepest(thin)).toBe(0);
    expect(shapeDepth(thin, MID.x + inner, MID.y)).toBe(0);
  });

  it('U05: a hole of no length is its one point: asked for no room at all, the least ride to it is the ride to the point', () => {
    // holeRide's own words: "Infinity where no place of the hole has that room": the point has the room 0
    // (holeRoom; tests/sim/rider/holed.test.ts, "a box of no length ..."), so a ride to it is told. The way
    // out asks with his circle and its pad, more than nothing, and reads Infinity there (holed.test.ts).
    const point = shapeBox(MID.x, MID.y, MID.x, MID.y, R);
    const holed = shapeHoled({ kind: 'circle', x: MID.x, y: MID.y, r: FOUR * FOUR * R }, point);
    expect(holeRoom(point, MID.x, MID.y)).toBe(0);
    expect(holeRide(holed, MID.x, MID.y, 0)).toBe(0);
    // Three across and four up: five from the point.
    expect(holeRide(holed, MID.x + THREE * R, MID.y + FOUR * R, 0)).toBeCloseTo((TWO + THREE) * R);
    expect(holeRide(holed, MID.x, MID.y, R)).toBe(Infinity);
  });
});
