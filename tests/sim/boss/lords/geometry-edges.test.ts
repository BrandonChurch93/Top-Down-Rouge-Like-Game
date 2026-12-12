// THE EDGES OF THE LORDS' GEOMETRY (src/sim/boss/lords/geometry.ts), held after a sweep of the file
// (Dec 10, 2026, 11:09 PM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see
// whether a test goes red, and write tests for the changes that stood"). Twenty-four lines of the file were
// changed one at a time; under nine of them the whole of tests/sim/boss/lords stayed green. Eight of the nine
// change what the file gives, and each is held here by a clause, named by the words of the file, that goes
// red under it. The ninth changes nothing that can be read (wrap's upper end taken out: the line after it
// brings half a turn back), so its clause, the first here, holds the words and kills no change.
// The figures are the test's own, places on a plane; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { atan2 } from '../../../../src/core/math';
import type { Shape, Vec } from '../../../../src/sim/contract/index';
import { TURN, head, inShape, lane, laneBox, toWall, wrap } from '../../../../src/sim/boss/lords/geometry';

/** A lane of the test: from a place, along a slant, a length and a width. */
const FROM: Vec = { x: 1, y: 2 };
const AIM = TURN / 8;
const LENGTH = 6;
const WIDE = 2;
const DEPTH = 1;
/** A length behind the lane's start. */
const BEHIND = -3;

/** A fan of the test: from the plane's middle along x, half as wide as the slant of (1, 1), as far as 4. */
const HALF_FAN = atan2(1, 1);
const FAN: Shape & { kind: 'sector' } = { kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: 4, dir: 0, halfAngle: HALF_FAN };
/** How far the fan is grown round. */
const GROW = 1;

describe('wrap: "An angle wrapped into (-half a turn, half a turn]"', () => {
  it('half a turn stays half a turn: the upper end is in', () => {
    expect(wrap(TURN / 2)).toBe(TURN / 2);
  });

  it('half a turn back is half a turn on: the lower end is out', () => {
    expect(wrap(-TURN / 2)).toBe(TURN / 2);
  });
});

describe('toWall: "How far a point may go along an aim before it meets a circle it stands in"', () => {
  it('from a place outside the circle, along an aim that never meets it, the way is nothing, and a number', () => {
    expect(toWall({ x: 0, y: 0, r: 1 }, { x: 2, y: 2 }, 0)).toBe(0);
  });
});

describe('a lane of less than no length', () => {
  it('lane: "a lane of no length is its start alone", and one asked shorter than nothing is that too', () => {
    const none = lane(FROM, AIM, 0, WIDE);
    expect(none).toEqual({ kind: 'capsule', x0: FROM.x, y0: FROM.y, x1: FROM.x, y1: FROM.y, r: 0 });
    expect(lane(FROM, AIM, BEHIND, WIDE)).toEqual(none);
  });

  it('laneBox: "a lane of no length is its start alone", and one asked shorter than nothing is that too', () => {
    const none = laneBox(FROM, AIM, 0, WIDE);
    expect({ x: none.x, y: none.y, long: Math.hypot(none.hx, none.hy), w: none.w }).toEqual({ x: FROM.x, y: FROM.y, long: 0, w: WIDE / 2 });
    expect(laneBox(FROM, AIM, BEHIND, WIDE)).toEqual(none);
  });

  it('head: "it reaches ... no farther back than its start": a front behind the lane\'s start is the start alone', () => {
    const none = head(FROM, AIM, LENGTH, WIDE, DEPTH, 0);
    expect({ x: none.x, y: none.y, long: Math.hypot(none.hx, none.hy) }).toEqual({ x: FROM.x, y: FROM.y, long: 0 });
    expect(head(FROM, AIM, LENGTH, WIDE, DEPTH, BEHIND)).toEqual(none);
  });
});

describe('inShape, a fan: its straight edges and its point, grown round', () => {
  it('a place on a straight edge of the fan is in it, with nothing grown', () => {
    expect(inShape(FAN, { x: 1, y: 1 })).toBe(true);
    expect(inShape(FAN, { x: 1, y: -1 })).toBe(true);
  });

  it('a place straight behind the fan\'s point, nearer to it than the fan is grown, is in the grown fan', () => {
    expect(inShape(FAN, { x: -GROW / 2, y: 0 }, GROW)).toBe(true);
  });

  it('"Grown sideways: the distance to the nearer straight edge": a place behind the fan\'s point, farther from it than the fan is grown, is out, though the edge\'s line passes near it', () => {
    // Behind the point the nearest place of the fan is the point itself.
    const away = GROW + GROW / 5;
    expect(inShape(FAN, { x: -away, y: 0 }, GROW)).toBe(false);
    expect(inShape(FAN, { x: -away, y: 0 }, away)).toBe(true);
  });
});
