// A lane's item read against the rule of the cut (src/scenes/level/footprint.ts, laneOf and keptLane), for
// the tests that walk a fight and hold every lane of a run: the boss's (lane-ride.test.ts) and the roles'
// (stampede.test.ts). No test of its own: a reader the two share, so that a round lane and a square one are
// held the same way in both. No number of the game is typed: every place is the state's.
import { expect } from 'vitest';
import type { Hazard } from '../../../src/sim/contract/index';
import type { Lane } from '../../../src/scenes/level/footprint';
import type { DrawItem } from '../../../src/scenes/level/kinds';

/** Whether a lane has square ends (a box's: footprint.ts, Lane, `half`). */
export function isSquare(lane: Lane): boolean {
  return (lane.half ?? 0) > 0;
}
/** The unit way along a lane: a square lane's own way (its two ends may be one place), a round one's by its two ends. */
export function wayOf(lane: Lane): { x: number; y: number } {
  if (isSquare(lane)) return { x: Math.cos(lane.way ?? 0), y: Math.sin(lane.way ?? 0) };
  const len = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
  return { x: (lane.x1 - lane.x0) / len, y: (lane.y1 - lane.y0) / len };
}
/** How far along a lane's way a place lies, from the lane's first end. */
export function along(lane: Lane, x: number, y: number): number {
  const u = wayOf(lane);
  return (x - lane.x0) * u.x + (y - lane.y0) * u.y;
}
/** How far off a lane's middle line a place lies, with its side. */
export function across(lane: Lane, x: number, y: number): number {
  const u = wayOf(lane);
  return (x - lane.x0) * u.y - (y - lane.y0) * u.x;
}
/**
 * The lane's back edge and its far edge along its way, from its first end: a round lane's lie its half width
 * past its two ends, a square one's its half length either way from its middle.
 */
export function edgesOf(lane: Lane): { back: number; far: number } {
  const len = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
  if (isSquare(lane)) return { back: len / 2 - lane.half!, far: len / 2 + lane.half! };
  return { back: 0 - lane.r, far: len + lane.r };
}
/**
 * The back of what hurts along the lane's way: a capsule's hindmost middle less its radius; a box's middle
 * less its half length along the lane's way and its half width across it (its hindmost corner).
 */
export function backOf(lane: Lane, h: Hazard): number {
  const s = h.shape;
  if (s.kind === 'box') {
    const u = wayOf(lane);
    const half = Math.hypot(s.hx, s.hy);
    const far = Math.abs(s.hx * u.x + s.hy * u.y);
    const side = half > 0 ? Math.abs((s.hx * u.y - s.hy * u.x) / half) : 0;
    return along(lane, s.x, s.y) - far - s.w * side;
  }
  if (s.kind !== 'capsule') throw new Error(`hazard ${h.id}: what hurts is a ${s.kind}; a capsule or a box was read`);
  return Math.min(along(lane, s.x0, s.y0), along(lane, s.x1, s.y1)) - s.r;
}

/**
 * Holds a live lane's item against the lane cut at `cut` (how far along the lane's way from its first end
 * the kept part begins: the back of what hurts, or of the body). Gives how far past the lane's own back
 * edge the kept part starts: 0 where nothing is cut.
 *  - Round ends: the first end moved to the cut plus the half width, the far end where it was; where less
 *    is left than the lane is wide the two ends are one place, the far end.
 *  - Square ends: the rectangle from the cut to the far flat end, said by the item's middle (between its
 *    two ends), its half length (`size2`) and its way (`angle`); the two ends are the capsule that lies in
 *    it, or one place where less is left than it is wide; nothing left = the far end's middle, no width.
 */
export function expectKept(it: DrawItem, lane: Lane, cut: number, where: string): number {
  const len = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
  const edge = edgesOf(lane);
  expect(across(lane, it.x, it.y), where).toBeCloseTo(0);
  if (!isSquare(lane)) {
    const start = Math.max(0, Math.min(len, cut + lane.r));
    expect(along(lane, it.x, it.y), where).toBeCloseTo(start);
    expect([it.x2, it.y2, it.size, it.size2, it.angle], where).toEqual([lane.x1, lane.y1, lane.r, 0, 0]);
    return start;
  }
  const back = Math.max(edge.back, Math.min(edge.far, cut));
  const mx = (it.x + it.x2) / 2;
  const my = (it.y + it.y2) / 2;
  const mid = along(lane, mx, my);
  expect(across(lane, mx, my), where).toBeCloseTo(0);
  if (back >= edge.far) {
    expect([it.size, it.size2], where).toEqual([0, 0]);
    expect(mid, where).toBeCloseTo(edge.far);
    return back - edge.back;
  }
  expect(it.size, where).toBe(lane.r);
  expect(it.angle, where).toBe(lane.way);
  expect(mid - it.size2, where).toBeCloseTo(back);
  expect(mid + it.size2, where).toBeCloseTo(edge.far);
  const inner = Math.max(0, it.size2 - lane.r);
  expect(along(lane, it.x, it.y), where).toBeCloseTo(mid - inner);
  expect(along(lane, it.x2, it.y2), where).toBeCloseTo(mid + inner);
  return back - edge.back;
}
