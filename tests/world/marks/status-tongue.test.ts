// ROWS O2686 AND O2699, THE SWEEP OF SMALL CHANGES: tongue of status.ts, the triangle of a mark and its outline.
// Two small changes of it stood the fast tests on Dec 11, 2026 and two files ridden on Dec 13 (n 49, n 55): the
// coloured triangle left out, and the coloured triangle moved off its outline. The tests asked the outline alone.
// THE LAWS ASKED HERE ARE THE FILE'S OWN WORDS, no look is judged:
//   "A tongue: a triangle ... with the outline about it: the same triangle grown about the middle of its inner
//    circle, so that the outline is `rim` broad at right angles to every side" (tongue);
//   "bleed, a falling drop: a round belly low in the box and a point over it"; "burn, a flame: a round foot and
//    three tongues" (THE SHAPES); the other three are bars, rounds and lozenges.
import { describe, expect, it, vi } from 'vitest';
import { STATUS_MARK, STATUS_MARK_LOOKS, statusMarkParts, type StatusPart } from '../../../src/world/marks/status';
import { READ_LIMIT_MS } from './limits';
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface At { readonly x: number; readonly y: number }
/** The corners of a triangle as the scene draws it (raster.ts, sidesOf): its point, then its foot's two ends. */
const UNIT = [[0.5, 0], [-0.5, -0.5], [-0.5, 0.5]] as const;
const corners = (p: StatusPart): At[] => UNIT.map(([u, v]) => ({
  x: p.x + u * p.sx * Math.cos(p.rot) - v * p.sy * Math.sin(p.rot),
  y: p.y + u * p.sx * Math.sin(p.rot) + v * p.sy * Math.cos(p.rot),
}));
/** How far `q` lies inside the side from `a` to `b` of a triangle whose third corner is `c`, at right angles to it. */
function inside(a: At, b: At, c: At, q: At): number {
  const nx = a.y - b.y;
  const ny = b.x - a.x;
  const way = Math.sign(nx * (c.x - a.x) + ny * (c.y - a.y));
  return (way * (nx * (q.x - a.x) + ny * (q.y - a.y))) / Math.hypot(nx, ny);
}
/** The breadth of `under` about `over` at each of the three sides, read at both ends of the side: six lengths. */
function breadths(under: StatusPart, over: StatusPart): number[] {
  const u = corners(under);
  const o = corners(over);
  return [0, 1, 2].flatMap((i) => [inside(u[i]!, u[(i + 1) % 3]!, u[(i + 2) % 3]!, o[i]!), inside(u[i]!, u[(i + 1) % 3]!, u[(i + 2) % 3]!, o[(i + 1) % 3]!)]);
}
const outlines = (parts: readonly StatusPart[]): StatusPart[] => parts.filter((p) => p.shape === 'tri' && p.colour === STATUS_MARK.outline);

describe('the tongue of a status mark: its triangle and the outline about it (tongue)', () => {
  it('bleed has one outlined triangle, burn three, and the other three marks none', () => {
    expect(Object.fromEntries(STATUS_MARK_LOOKS.map((look) => [look, outlines(statusMarkParts(look)).length]))).toEqual({ bleed: 1, burn: 3, chill: 0, rot: 0, shock: 0 });
  });

  it.each(['bleed', 'burn'] as const)('%s: over every outline lies one triangle of the mark\'s tone, the rim inside it at every side', (look) => {
    const parts = statusMarkParts(look);
    for (const under of outlines(parts)) {
      const over = parts.filter((p) => p.shape === 'tri' && p.colour === STATUS_MARK[look].mid && breadths(under, p).every((d) => Math.abs(d - STATUS_MARK.rim) < 1e-9));
      expect(over.length, `${look}, the outline at ${under.x}, ${under.y}`).toBe(1);
      expect(parts.indexOf(over[0]!), `${look}: laid over`).toBeGreaterThan(parts.indexOf(under));
    }
  });
});
