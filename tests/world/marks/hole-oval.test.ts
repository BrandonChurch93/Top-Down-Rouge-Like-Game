// AN OVAL PIECE IS CUT SLICE BY SLICE: ONLY WHAT THE CUTTER MEETS IS HANDED TO IT, AND WHAT IT DOES NOT MEET
// IS NOT JOINED TO WHAT IT MEETS (hole.ts, round; the keeper's rows O2686 and O2699, the mutation sweep of
// src/world/marks/, a head a group: hole.ts, group 14).
// A round piece that is no true circle (sx is not sy) has no sector of its own: every slice is laid straight.
// The sweep left three changed copies that no test of the list failed on, each on that road:
//   - slices are run together into one shape whether or not the first of them is met: a slice the cutter
//     does not meet, followed by slices it meets, is then laid with them in one shape, UNCUT;
//   - the cutter's `parts` is asked of every shape, met or not (twice: by the test of the slice alone, and
//     by reading "and" as "or" where the slice's hold is met and the shape itself is not).
// The first is seen in the ground laid; the two others by a cutter of the test's own that writes down what
// it is asked: `parts` is the dear word of a cutter, and its own head says a shape it does not meet is laid
// as it came.
import { describe, expect, it, vi } from 'vitest';
import { area, cut, lessOf, side, type Cutter, type Poly } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Piece { shape: string; x: number; y: number; sx: number; sy: number; rot: number }

const SX = 1;
const SY = 0.6;
const TOL = 1e-4;

/** The ground of what was laid: boxes and triangles (what a cut piece is laid as). */
const ground = (got: Piece[]): number => got.reduce((sum, g) => sum + Math.abs(g.sx * g.sy) * (g.shape === 'box' ? 1 : 0.5), 0);

/** The oval's part within `half` to each side of its own way, as a shape of 4,000 straight sides. */
function fine(half: number): Poly {
  const p: Poly = half < Math.PI ? [0, 0] : [];
  const n = 4000;
  for (let i = 0; i <= n - (half < Math.PI ? 0 : 1); i++) {
    const a = -half + (2 * half * i) / n;
    p.push(Math.cos(a) * SX, Math.sin(a) * SY);
  }
  return p;
}

/** The oval piece cut by one line (it takes where nx * x + ny * y is at most c); what was laid and what the cutter was asked. */
function cutOval(shape: 'disc' | 'sector', half: number, line: [number, number, number]): { done: boolean; got: Piece[]; unmetAsked: number; asked: number } {
  const real = lessOf([line]);
  let unmetAsked = 0;
  let asked = 0;
  const cutter: Cutter = {
    meets: (p: Poly, least: number) => real.meets(p, least),
    parts: (p: Poly, least: number) => {
      asked++;
      if (!real.meets(p, least)) unmetAsked++;
      return real.parts(p, least);
    },
  };
  const got: Piece[] = [];
  const lay: Lay = (s, px, py, psx, psy, prot) => { got.push({ shape: s, x: px, y: py, sx: psx, sy: psy, rot: prot }); };
  const done = shape === 'disc' ? cut(lay, cutter, TOL, 'disc', 0, 0, SX, SY, 0) : cut(lay, cutter, TOL, 'sector', 0, 0, SX, SY, 0, half, 0);
  return { done, got, unmetAsked, asked };
}

describe('hole.ts: an oval piece (1 by 0.6 L) and one line', () => {
  // The part within 1.2 of its way: its first slices lie low (not met), its last ones reach over y 0.25 (met).
  const TAKES_HIGH: [number, number, number] = [0, -1, -0.25];

  it('a part whose first slices are not met and whose last are: the ground laid is the part less what the line takes', () => {
    const { done, got } = cutOval('sector', 1.2, TAKES_HIGH);
    const whole = area(fine(1.2));
    const kept = area(side(fine(1.2), 0, 1, 0.25, 1));
    // The line takes a good share, so a slice laid uncut is seen.
    expect(whole - kept).toBeGreaterThan(0.05);
    expect(done).toBe(true);
    expect(got.every((g) => g.shape === 'box' || g.shape === 'tri')).toBe(true);
    expect(Math.abs(ground(got) - kept)).toBeLessThan(1e-3);
  });

  it('the same part: the cutter is asked for the parts of some shapes, and of none it does not meet', () => {
    const { asked, unmetAsked } = cutOval('sector', 1.2, TAKES_HIGH);
    expect(asked).toBeGreaterThan(0);
    expect(unmetAsked).toBe(0);
  });

  it('a whole oval and a line that takes only the corner of two slices\' holds, outside the oval: the oval is laid whole in straight slices, and the cutter is asked for no parts', () => {
    // 256 slices to the turn at this tol: a hold's outer corner on the oval's own way stands out to 1 / cos(PI / 256).
    const far = 1 / Math.cos(Math.PI / 256);
    const { done, got, asked } = cutOval('disc', Math.PI, [-1, 0, -(far - 5e-6)]);
    expect(done).toBe(true);
    expect(asked).toBe(0);
    expect(got.every((g) => g.shape === 'box' || g.shape === 'tri')).toBe(true);
    expect(Math.abs(ground(got) - area(fine(Math.PI)))).toBeLessThan(1e-3);
  });
});
