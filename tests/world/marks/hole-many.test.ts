// THE SMALL ANSWERS OF hole.ts, ASKED BY THEMSELVES: rows of a sweep of hole.ts with changed copies (the
// keeper's row O2699; MARKS 251, Dec 11, 2026). The figures of what each row catches are in the record
// (work/reports/marks_painter.md).
//
// WHY: hole.test.ts and the tests of the painter ask hole.ts through whole marks; a changed copy of a small
// answer (a box with no ground, a fill's kept part) passes every test that reaches it.
//
// THE LAW ASKED, in the words of hole.ts:
//   boxHole: "A box on the ground by its lesser corner and its greater, as a hole to cut by ... or null
//   where it holds no ground: no width or no height."
//   keepOf: "What takes all of a shape but the part inside these lines (each `nx * x + ny * y` at most `c`)."
//   Cutter.meets: "Whether it takes more of the shape than a line"; Cutter.parts: "The shape less what it takes".
//
// THE TEST'S OWN FIGURES, none of them a number of the game or of numbers.ts: the corners of the boxes and of
// the square asked, and LEAST, an area under which a piece is nothing.
import { describe, expect, it } from 'vitest';
import { area, boxHole, keepOf, type Poly } from '../../../src/world/marks/hole';

/** The square from 0, 0 to 1, 1, its corners in order round it. */
const SQUARE: Poly = [0, 0, 1, 0, 1, 1, 0, 1];
/** The lines `x at most at`, and with it `y at most at`. */
const leftOf = (at: number): readonly [number, number, number] => [1, 0, at];
const under = (at: number): readonly [number, number, number] => [0, 1, at];
const LEAST = 1e-9;

describe('row 1 of the sweep of hole.ts: a box as a hole, and the kept part of a fill', () => {
  it('boxHole: a box with ground is a level hole about its middle, half as long and half as wide', () => {
    expect(boxHole(1, 2, 4, 3)).toEqual({ x: 2.5, y: 2.5, ux: 1, uy: 0, half: 1.5, wide: 0.5 });
  });

  it('boxHole: no width or no height is no hole, each by itself, and so is a box laid backward or of no number', () => {
    expect(boxHole(1, 2, 1, 3)).toBeNull();
    expect(boxHole(1, 2, 4, 2)).toBeNull();
    expect(boxHole(4, 2, 1, 3)).toBeNull();
    expect(boxHole(1, 3, 4, 2)).toBeNull();
    expect(boxHole(Number.NaN, 2, 4, 3)).toBeNull();
    expect(boxHole(1, 2, 4, Number.NaN)).toBeNull();
  });

  it('keepOf: a shape wholly inside the lines is not met, and its kept part is the shape', () => {
    const keep = keepOf([leftOf(2), under(2)]);
    expect(keep.meets(SQUARE, 0)).toBe(false);
    expect(keep.parts(SQUARE, 0)).toEqual([SQUARE]);
  });

  it('keepOf: a shape wholly beyond a line is met and nothing of it is kept', () => {
    const keep = keepOf([leftOf(-1), under(2)]);
    expect(keep.meets(SQUARE, LEAST)).toBe(true);
    expect(keep.parts(SQUARE, LEAST)).toEqual([]);
    expect(keep.parts(SQUARE, 0)).toEqual([]);
  });

  it('keepOf: a shape a line crosses is met, and the kept part is the part inside, one shape', () => {
    const keep = keepOf([leftOf(0.5)]);
    expect(keep.meets(SQUARE, LEAST)).toBe(true);
    const parts = keep.parts(SQUARE, LEAST);
    expect(parts).toHaveLength(1);
    expect(area(parts[0]!)).toBe(0.5);
    for (let i = 0; i < parts[0]!.length; i += 2) expect(parts[0]![i]!).toBeLessThanOrEqual(0.5);
  });

  it('keepOf: a kept part no greater than the least area is nothing, and what is taken counts only above it', () => {
    // The kept half is 0.5 of area: at the least 0.5 it is nothing, a hair under it is a part.
    expect(keepOf([leftOf(0.5)]).parts(SQUARE, 0.5)).toEqual([]);
    expect(keepOf([leftOf(0.5)]).parts(SQUARE, 0.5 - LEAST)).toHaveLength(1);
    // A sliver with corners enough, under the least area: nothing.
    expect(keepOf([leftOf(1e-6)]).parts(SQUARE, 1e-3)).toEqual([]);
    // The taken half is 0.5 of area: at the least 0.5 the shape is not met, a hair under it is.
    expect(keepOf([leftOf(0.5)]).meets(SQUARE, 0.5)).toBe(false);
    expect(keepOf([leftOf(0.5)]).meets(SQUARE, 0.5 - LEAST)).toBe(true);
  });
});
