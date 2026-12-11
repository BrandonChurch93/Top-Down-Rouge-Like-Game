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
//   cutParts: "Null where the cutter does not meet the shape (it is laid as it came)."
//   partIn: "Gives true, and lays NOTHING, where the shape lies inside them all ... Else lays its part
//   through `lay`, in pieces side by side (none laid out over another, so nothing of it lies outside the
//   shape), nothing where none is left, and gives false."
//
// THE TEST'S OWN FIGURES, none of them a number of the game or of numbers.ts: the corners of the boxes and of
// the square asked, and LEAST, an area under which a piece is nothing; the place, the sizes and the turn of
// the triangle and the box of row 2 (AT), and HAIR, the digits a sum of areas is held to.
import { describe, expect, it } from 'vitest';
import { area, boxHole, cutParts, keepOf, lessOf, partIn, type Poly } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';

/** The square from 0, 0 to 1, 1, its corners in order round it. */
const SQUARE: Poly = [0, 0, 1, 0, 1, 1, 0, 1];
/** The lines `x at most at`, and with it `y at most at`. */
const leftOf = (at: number): [number, number, number] => [1, 0, at];
const under = (at: number): [number, number, number] => [0, 1, at];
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

/** A piece as it is laid: its corners in the ground's frame, by the unit shapes of the contract. */
type Laid = { shape: string; corners: [number, number][]; area: number };
const UNIT: Record<string, [number, number][]> = {
  box: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]],
  tri: [[0.5, 0], [-0.5, 0.5], [-0.5, -0.5]],
};
const cornersOf = (shape: string, x: number, y: number, sx: number, sy: number, rot: number): [number, number][] =>
  UNIT[shape]!.map(([u, v]) => [x + u * sx * Math.cos(rot) - v * sy * Math.sin(rot), y + u * sx * Math.sin(rot) + v * sy * Math.cos(rot)]);
const collect = (): { lay: Lay; got: Laid[] } => {
  const got: Laid[] = [];
  const lay: Lay = (shape, x, y, sx, sy, rot) => {
    if (!UNIT[shape]) throw new Error(`a piece that is no box and no triangle: ${shape}`);
    got.push({ shape, corners: cornersOf(shape, x, y, sx, sy, rot), area: Math.abs(sx * sy) * (shape === 'tri' ? 0.5 : 1) });
  };
  return { lay, got };
};
/** The place, the sizes and the turn of the shape asked: none of them round, none of the game's. */
const AT = { x: 3, y: -2, sx: 2, sy: 1.2, rot: 0.7 };
const HAIR = 9;
/** The line that keeps the part of the shape at AT whose own first number is at most `u` (`keep` 1) or at least `u` (-1). */
const across = (u: number, keep: 1 | -1): readonly [number, number, number] => {
  const nx = Math.cos(AT.rot) * keep;
  const ny = Math.sin(AT.rot) * keep;
  return [nx, ny, nx * AT.x + ny * AT.y + u * AT.sx * keep];
};
/** How far a place lies beyond a line (above 0: beyond). */
const beyond = (line: readonly [number, number, number], [px, py]: [number, number]): number => line[0] * px + line[1] * py - line[2];
/** The three sides of the triangle at AT as lines that hold it. */
const triSides = (): [number, number, number][] => {
  const c = cornersOf('tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot);
  const mx = (c[0]![0] + c[1]![0] + c[2]![0]) / 3;
  const my = (c[0]![1] + c[1]![1] + c[2]![1]) / 3;
  return c.map(([ax, ay], i) => {
    const [bx, by] = c[(i + 1) % 3]!;
    const len = Math.hypot(bx - ax, by - ay);
    let nx = (by - ay) / len;
    let ny = -(bx - ax) / len;
    if (nx * mx + ny * my > nx * ax + ny * ay) { nx = -nx; ny = -ny; }
    return [nx, ny, nx * ax + ny * ay];
  });
};

describe('row 2 of the sweep of hole.ts: what a cut lays of one shape, and the part of a triangle inside some lines', () => {
  it('cutParts: null where the cutter does not meet the shape; where it does, pieces that make up the rest', () => {
    // A box 2 by 1 about the middle of the ground, and what lies left of a line taken from it.
    expect(cutParts(lessOf([leftOf(-5)]), 0, 'box', 0, 0, 2, 1, 0)).toBeNull();
    const parts = cutParts(lessOf([leftOf(0.5)]), 0, 'box', 0, 0, 2, 1, 0);
    expect(parts).not.toBeNull();
    let sum = 0;
    for (const q of parts!) {
      sum += Math.abs(q.sx * q.sy) * (q.shape === 'tri' ? 0.5 : 1);
      for (const [px] of cornersOf(q.shape, q.x, q.y, q.sx, q.sy, q.rot)) expect(px).toBeGreaterThanOrEqual(0.5 - 1e-12);
    }
    expect(sum).toBeCloseTo(0.5, HAIR);
  });

  it('partIn: a triangle inside every line is said whole and nothing is laid, also where a box of its size would be crossed', () => {
    const { lay, got } = collect();
    expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [across(0.75, 1)])).toBe(true);
    // The unit triangle with no turn, and the line through its point across it: the point lies ON the line.
    expect(partIn(lay, 'tri', 0, 0, 1, 1, 0, [[1, 0, 0.5]])).toBe(true);
    // Two lines that hold the unit triangle; a box as large has a corner beyond each.
    expect(partIn(lay, 'tri', 0, 0, 1, 1, 0, [[1, 1, 0.6], [1, -1, 0.6]])).toBe(true);
    expect(got).toEqual([]);
    // The same two lines do cross a box of that size.
    expect(partIn(lay, 'box', 0, 0, 1, 1, 0, [[1, 1, 0.6], [1, -1, 0.6]])).toBe(false);
    expect(got.length).toBeGreaterThan(0);
  });

  it('partIn: a triangle a line crosses is laid as its part inside, to the area and inside its own outline', () => {
    const whole = (AT.sx * AT.sy) / 2;
    const sides = triSides();
    // The line across the triangle at `u` of its own length: the part toward the base, then the part toward the point.
    for (const u of [-0.25, 0, 0.3]) {
      for (const keep of [1, -1] as const) {
        const line = across(u, keep);
        const { lay, got } = collect();
        expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [line])).toBe(false);
        const tip = (0.5 - u) * (0.5 - u) * whole;
        expect(got.reduce((s, q) => s + q.area, 0)).toBeCloseTo(keep === 1 ? whole - tip : tip, HAIR);
        for (const q of got) for (const c of q.corners) {
          expect(beyond(line, c)).toBeLessThanOrEqual(1e-9);
          for (const s of sides) expect(beyond(s, c)).toBeLessThanOrEqual(1e-9);
        }
      }
    }
  });

  it('partIn: a triangle beyond a line, or with no more than a sliver inside it, lays nothing and is not said whole', () => {
    const { lay, got } = collect();
    expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [across(-0.75, 1)])).toBe(false);
    expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [across(-0.5, 1)])).toBe(false);
    expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [across(-0.5 + 1e-14, 1)])).toBe(false);
    expect(got).toEqual([]);
  });
});
