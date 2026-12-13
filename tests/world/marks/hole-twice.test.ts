// A PIECE WITH ONE CORNER TWICE IS A TRIANGLE AND IS LAID AS ONE (hole.ts, laid and evenSided; the keeper's rows
// O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts, group 9).
// A line that runs by a corner at a hair's breadth leaves that corner out and finds the crossing on each of
// its two sides, and both findings are the same point: what is left has four corners, one of them twice. Of
// such a piece one side has no length. evenSided, which looks for a slice of a ring with straight sides, says
// no to it at its first line (`!(one > 0) || !(other > 0)`), and the piece is laid as triangles from its first
// corner: one unit triangle here. The sweep left the changed copies of that line (it never says no; it says no
// only where both sides have no length; a side of no length counts as one; it says yes and lays nothing), and
// no test of the list failed on them. On such a copy the piece comes out as a box of no width (its turn no
// number, where the side of no length is the one read first) with four triangles beside it, or as nothing: a
// hole in the paint.
// The two pieces are the test's own, found by a search of plain numbers; the first test of each holds that
// the lines still leave the corner twice, so that the others cannot go green by the numbers going blunt.
import { describe, expect, it, vi } from 'vitest';
import { cut, keepOf } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Piece { shape: string; x: number; y: number; sx: number; sy: number; rot: number }

function laidBy(lines: [number, number, number][], shape: 'tri' | 'box', x: number, y: number, sx: number, sy: number): { done: boolean; got: Piece[] } {
  const got: Piece[] = [];
  const lay: Lay = (s, px, py, psx, psy, prot) => { got.push({ shape: s, x: px, y: py, sx: psx, sy: psy, rot: prot }); };
  const done = cut(lay, keepOf(lines), 0.01, shape, x, y, sx, sy, 0);
  return { done, got };
}

// The unit triangle at 0, 1, 0.4 long and 1 wide: its point at 0.2, 1. The first line keeps the ground at x
// of 0 and more; the second (x + 0.1 y at most 0.3) runs by the point, which lies out of it by 3e-17.
const TRI = [0.2, 1, -0.2, 1.5, -0.2, 0.5];
const TRI_LINES: [number, number, number][] = [[-1, 0, 0], [1, 0.1, 0.3]];

// A square at 1, 1 with sides of 0.2. The first line keeps the half under its diagonal from 0.9, 0.9 to
// 1.1, 1.1; the second (0.1 x - 0.1 y at most 0.02) runs by the corner at 1.1, 0.9.
const BOX = [0.9, 0.9, 1.1, 0.9, 1.1, 1.1, 0.9, 1.1];
const BOX_LINES: [number, number, number][] = [[-1, 1, 0], [0.1, -0.1, 0.02]];

describe('hole.ts: a triangle whose point a line runs by at a hair\'s breadth (the corner twice: last and first)', () => {
  it('the test\'s own ground: what the lines keep has four corners, the point twice, and the side across it has a length', () => {
    const parts = keepOf(TRI_LINES).parts(TRI, 0);
    expect(parts).toHaveLength(1);
    const p = parts[0]!;
    expect(p).toHaveLength(8);
    expect([p[6], p[7]]).toEqual([p[0], p[1]]);
    expect(Math.abs(p[0]! - 0.2)).toBeLessThan(1e-15);
    expect(p.slice(2, 6)).toEqual([0, 1.25, 0, 0.75]);
  });

  it('is laid as one unit triangle: its point at 0.2, 1, its base of 0.5 on the line at x of 0', () => {
    const { done, got } = laidBy(TRI_LINES, 'tri', 0, 1, 0.4, 1);
    expect(done).toBe(true);
    expect(got).toHaveLength(1);
    const t = got[0]!;
    expect(t.shape).toBe('tri');
    expect(t.x).toBeCloseTo(0.1, 12);
    expect(t.y).toBeCloseTo(1, 12);
    expect(t.sx).toBeCloseTo(0.2, 12);
    expect(t.sy).toBeCloseTo(0.5, 12);
    expect(t.rot).toBeCloseTo(0, 12);
  });
});

describe('hole.ts: half a square whose corner a line runs by at a hair\'s breadth (the corner twice: second and third)', () => {
  it('the test\'s own ground: what the lines keep has four corners, the corner at 1.1, 0.9 twice', () => {
    expect(keepOf(BOX_LINES).parts(BOX, 0)).toEqual([[0.9, 0.9, 1.1, 0.9, 1.1, 0.9, 1.1, 1.1]]);
  });

  it('is laid as one unit triangle: its point at 1.1, 0.9, its base the diagonal', () => {
    const { done, got } = laidBy(BOX_LINES, 'box', 1, 1, 0.2, 0.2);
    expect(done).toBe(true);
    expect(got).toHaveLength(1);
    const t = got[0]!;
    expect(t.shape).toBe('tri');
    expect(t.x).toBeCloseTo(1.05, 12);
    expect(t.y).toBeCloseTo(0.95, 12);
    expect(t.sx).toBeCloseTo(Math.SQRT2 / 10, 12);
    expect(t.sy).toBeCloseTo(Math.SQRT2 / 5, 12);
    expect(t.rot).toBeCloseTo(-Math.PI / 4, 12);
  });
});
