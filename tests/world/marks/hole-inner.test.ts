// THE INNER CIRCLE OF A ROUND PIECE: A TIE OF SLICES, THREE CORNERS WITH NONE (hole.ts, round; the keeper's
// rows O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts, group 20).
// The sweep left three changed copies of two lines that no test of the list failed on:
// - l.404, "Math.floor((2 * Math.acos(1 - offIn)) / each + SAME)": met slices that follow one another are cut
//   as one shape, as many as leave its straight inner side no farther off the inner circle than `tol`. Where
//   that width is a whole count of slices the count holds; the copy (- SAME) cuts one slice fewer as one;
// - l.411, "if (inner > 0)": what holds a slice of a piece with no inner circle has three corners, the
//   middle first; two copies ask the cutter about a shape that names the middle twice.
// Whether a piece of the game lies on such a tie: NOT READ; the lines are held as the file has them.
import { describe, expect, it, vi } from 'vitest';
import { cut, type Cutter, type Poly } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The widest slice of the file (SLICE_MOST): a sixteenth of a turn.
const SLICE = Math.PI / 8;
// The share of a radius by which a straight side across two such slices lies off its circle in the middle.
const OFF_TWO = 1 - Math.cos(SLICE);

/** A cutter of the test's own that says yes to every shape and takes all of it; what it was asked. */
function greedy(): { cutter: Cutter; held: Poly[]; parted: Poly[] } {
  const held: Poly[] = [];
  const parted: Poly[] = [];
  const cutter: Cutter = {
    meets: (p: Poly) => {
      held.push([...p]);
      return true;
    },
    parts: (p: Poly) => {
      parted.push([...p]);
      return [];
    },
  };
  return { cutter, held, parted };
}

const nothing: Lay = () => {};

/** The corners of a shape, and whether one of them is named twice in a row (the last and the first too). */
const corners = (p: Poly): number => p.length / 2;
function twice(p: Poly): boolean {
  const n = corners(p);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (p[i * 2] === p[j * 2] && p[i * 2 + 1] === p[j * 2 + 1]) return true;
  }
  return false;
}

/** A whole ring about 2, 3 of the radius `r`, its inner circle at a half, cut with `tol`: what `parts` was asked. */
function ring(r: number, tol: number): Poly[] {
  const { cutter, parted } = greedy();
  expect(cut(nothing, cutter, tol, 'annulus', 2, 3, r, r, 0, 0.5)).toBe(true);
  return parted;
}

describe('hole.ts, round: how many slices are cut as one by the inner circle', () => {
  it('the inner side may lie off by just what two slices take: sixteen slices are cut two and two', () => {
    const parted = ring(1, 0.5 * OFF_TWO);
    expect(parted.length).toBe(8);
    // Two inner corners and the three outer ones of two slices.
    expect(parted.map(corners)).toEqual([5, 5, 5, 5, 5, 5, 5, 5]);
  });

  it('a hair less than that, and every slice is cut alone', () => {
    const parted = ring(1, 0.5 * OFF_TWO * (1 - 1e-6));
    expect(parted.length).toBe(16);
    expect(new Set(parted.map(corners))).toEqual(new Set([4]));
  });

  it('the tie is one of shares, not of sizes: the same at four times the radius', () => {
    const parted = ring(4, 4 * 0.5 * OFF_TWO);
    expect(parted.length).toBe(8);
    expect(parted.map(corners)).toEqual([5, 5, 5, 5, 5, 5, 5, 5]);
  });
});

describe('hole.ts, round: a piece with no inner circle', () => {
  it('a disc: what holds each slice has three corners, and no shape asked of the cutter names a corner twice', () => {
    const { cutter, held, parted } = greedy();
    expect(cut(nothing, cutter, 0.5 * OFF_TWO, 'disc', 2, 3, 1, 1, 0)).toBe(true);
    // Sixteen slices are held, then the four quarters are asked and parted.
    expect(held.length).toBe(20);
    expect(held.slice(0, 16).map(corners)).toEqual(new Array(16).fill(3));
    for (const p of held.slice(0, 16)) expect([p[0], p[1]]).toEqual([2, 3]);
    expect(held.some(twice)).toBe(false);
    expect(parted.map(corners)).toEqual([6, 6, 6, 6]);
    expect(parted.some(twice)).toBe(false);
  });
});
