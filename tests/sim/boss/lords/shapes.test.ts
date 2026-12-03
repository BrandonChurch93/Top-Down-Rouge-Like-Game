// The lords' reading of a hazard's shape (CONTRACT 3, H1: a hazard's shape is any shape of the contract, the
// box among them; src/sim/contract/types.ts, BoxShape and AnyShape). No lord lays a box: inShape reads one by
// the contract's own words of it, ownShape refuses one aloud. The figures here are the test's own, places on
// a plane; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { shapeBox } from '../../../../src/sim/contract/index';
import type { AnyShape, Shape, Vec } from '../../../../src/sim/contract/index';
import { inShape, ownShape } from '../../../../src/sim/boss/lords/geometry';

/** A hair of the test's arithmetic. */
const HAIR = 1e-6;

/** A box along a slant: from (1, 1) to (4, 5), a length of 5, a half width of 1. */
const FROM: Vec = { x: 1, y: 1 };
const TO: Vec = { x: 4, y: 5 };
const HALF_WIDTH = 1;
const box = shapeBox(FROM.x, FROM.y, TO.x, TO.y, HALF_WIDTH);
const LENGTH = Math.hypot(TO.x - FROM.x, TO.y - FROM.y);
/** The unit along its long side and the unit across it. */
const U: Vec = { x: (TO.x - FROM.x) / LENGTH, y: (TO.y - FROM.y) / LENGTH };
const N: Vec = { x: -U.y, y: U.x };
/** The place `along` from its first end and `across` off its middle line. */
const at = (along: number, across: number): Vec => ({ x: FROM.x + U.x * along + N.x * across, y: FROM.y + U.y * along + N.y * across });

describe('inShape reads a box as the contract writes it: a middle, a half length along, a half width across, square ends', () => {
  it('a place on its middle line, at its ends and at its sides lies in it; a hair past an end or a side does not', () => {
    expect(inShape(box, at(LENGTH / 2, 0))).toBe(true);
    expect(inShape(box, at(0, 0))).toBe(true);
    expect(inShape(box, at(LENGTH, 0))).toBe(true);
    for (const side of [1, -1]) {
      expect(inShape(box, at(LENGTH / 2, side * (HALF_WIDTH - HAIR)))).toBe(true);
      expect(inShape(box, at(LENGTH / 2, side * (HALF_WIDTH + HAIR)))).toBe(false);
    }
    expect(inShape(box, at(-HAIR, 0))).toBe(false);
    expect(inShape(box, at(LENGTH + HAIR, 0))).toBe(false);
  });

  it('its ends are square: the corner lies in it, where a capsule of the same line and width does not reach', () => {
    const corner = at(HAIR, HALF_WIDTH - HAIR);
    expect(inShape(box, corner)).toBe(true);
    const capsule: Shape = { kind: 'capsule', x0: FROM.x + U.x * HALF_WIDTH, y0: FROM.y + U.y * HALF_WIDTH, x1: TO.x - U.x * HALF_WIDTH, y1: TO.y - U.y * HALF_WIDTH, r: HALF_WIDTH };
    // The capsule that ends where the box ends: its round end leaves the corner out.
    expect(inShape(capsule, at(HAIR, 0))).toBe(true);
    expect(inShape(capsule, corner)).toBe(false);
  });

  it('grown, it is grown round: by the growth past a side and past an end, and by no more than the growth off a corner', () => {
    const grow = HALF_WIDTH / 2;
    expect(inShape(box, at(LENGTH / 2, HALF_WIDTH + grow - HAIR), grow)).toBe(true);
    expect(inShape(box, at(LENGTH / 2, HALF_WIDTH + grow + HAIR), grow)).toBe(false);
    expect(inShape(box, at(LENGTH + grow - HAIR, 0), grow)).toBe(true);
    expect(inShape(box, at(LENGTH + grow + HAIR, 0), grow)).toBe(false);
    // Off the corner on its diagonal: inside by the growth along the diagonal, outside where each of the two
    // is short of the growth but the two together are past it.
    const off = grow / Math.SQRT2;
    expect(inShape(box, at(LENGTH + off - HAIR, HALF_WIDTH + off - HAIR), grow)).toBe(true);
    expect(inShape(box, at(LENGTH + off + HAIR, HALF_WIDTH + off + HAIR), grow)).toBe(false);
  });

  it('a box of no length is its half width round its middle', () => {
    const dot = shapeBox(FROM.x, FROM.y, FROM.x, FROM.y, HALF_WIDTH);
    expect(inShape(dot, { x: FROM.x + HALF_WIDTH - HAIR, y: FROM.y })).toBe(true);
    expect(inShape(dot, { x: FROM.x + HALF_WIDTH + HAIR, y: FROM.y })).toBe(false);
  });
});

describe('ownShape: a mark a lord laid himself is handed on as the Shape it was laid as', () => {
  it('every shape a lord lays comes back as it is, the same object', () => {
    const shapes: Shape[] = [
      { kind: 'circle', x: FROM.x, y: FROM.y, r: HALF_WIDTH },
      { kind: 'ring', x: FROM.x, y: FROM.y, rInner: HALF_WIDTH, rOuter: LENGTH },
      { kind: 'capsule', x0: FROM.x, y0: FROM.y, x1: TO.x, y1: TO.y, r: HALF_WIDTH },
      { kind: 'sector', x: FROM.x, y: FROM.y, rInner: 0, rOuter: LENGTH, dir: 0, halfAngle: 1 },
    ];
    for (const s of shapes) expect(ownShape(s)).toBe(s);
  });

  it('a box is refused aloud: no lord lays one', () => {
    const any: AnyShape = box;
    expect(() => ownShape(any)).toThrow(/a lord lays no box/);
  });
});
