// The readings of a lane's chevrons that the tests of the train and of the two looks share (chevron-train.test.ts,
// chevron-look.test.ts): the test's own lanes, the row the scene lists of one, the lane's front apart from what
// every lane wears, and places in a lane's own frame. The first chevrons' test (chevrons.test.ts) holds its own
// writing of the same and is not edited for this file.
import type { WorldItem } from '../../../src/contracts/world';
import { hazard } from '../../../src/world/marks/paint';
import { item, outline, reader, recorder, type Part } from './raster';

/** The test's own: the length of a point in L, and how near two lengths are one. */
export const POINT_L = 1 / 80;
export const EPS = 1e-6;

/** A lane of the test, as a rectangle: its middle, half its length from flat end to flat end, half its width, the way of its length. */
export interface Rect { x: number; y: number; half: number; w: number; way: number }
export const LANES: Record<string, Rect> = {
  // An elite's Cut-in (ENEMIES-behaviours.md l.132: "1.50 L long by 0.52 L wide"): the sizes are the test's.
  cutIn: { x: 2.1, y: -1.3, half: 0.75, w: 0.26, way: 0.4 },
  // A crossing (l.117: "1.40 L wide"), as long as a wide window.
  crossing: { x: -3, y: 4, half: 12, w: 0.7, way: Math.PI },
  // Turned the other way about and up the screen.
  upward: { x: 0.5, y: 0.5, half: 1.6, w: 0.375, way: -Math.PI / 2 + 0.2 },
  // As thin as a line: the outset alone holds the chevrons.
  thin: { x: 5, y: 5, half: 2, w: 0.02, way: 2.6 },
};

/** The row the scene lists of a box (tests/world/marks/lane-whole.test.ts, rowOf): the capsule that lies in it, its half length, its way. */
export function rowOf(r: Rect, more: Partial<WorldItem> = {}): WorldItem {
  const inner = Math.max(0, r.half - r.w);
  const ux = Math.cos(r.way);
  const uy = Math.sin(r.way);
  return {
    ...item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, x: r.x - ux * inner, y: r.y - uy * inner, x2: r.x + ux * inner, y2: r.y + uy * inner, size: r.w, size2: r.half, angle: r.way }),
    ...more,
  } as WorldItem;
}

/** What the game's painter lays of an item, on a picture of so long a point. */
export function laid(it: WorldItem, pointL = POINT_L): Part[] {
  const rec = recorder(pointL, 0);
  hazard(it, rec.sink);
  return rec.parts;
}

export const same = (a: Part, b: Part): boolean => a.shape === b.shape && a.colour === b.colour && a.alpha === b.alpha
  && Math.abs(a.x - b.x) < EPS && Math.abs(a.y - b.y) < EPS && Math.abs(a.sx - b.sx) < EPS && Math.abs(a.sy - b.sy) < EPS && Math.abs(a.rot - b.rot) < EPS;

/**
 * The front of a lane's tell, apart from what every lane wears: the parts between the wash (the first parts,
 * the same with any word) and the two edges (the last parts, the same too). `word`: the item's `mark`.
 */
export function frontOf(r: Rect, t: number, word: string, against = 'lane'): Part[] {
  const mine = laid(rowOf(r, { t, mark: word } as Partial<WorldItem>));
  if (word === against) throw new Error('the front of a lane is read against another word');
  const other = laid(rowOf(r, { t, mark: against } as Partial<WorldItem>));
  let head = 0;
  while (head < mine.length && head < other.length && same(mine[head]!, other[head]!)) head++;
  let tail = 0;
  while (tail < mine.length - head && tail < other.length - head && same(mine[mine.length - 1 - tail]!, other[other.length - 1 - tail]!)) tail++;
  return mine.slice(head, mine.length - tail);
}

/** A place in a lane's own frame: `a` along its way from its middle, `b` across it. */
export const at = (r: Rect, a: number, b: number): [number, number] => [r.x + Math.cos(r.way) * a - Math.sin(r.way) * b, r.y + Math.sin(r.way) * a + Math.cos(r.way) * b];
/** A place of the picture in a lane's own frame. */
export const into = (r: Rect, x: number, y: number): { a: number; b: number } => ({
  a: (x - r.x) * Math.cos(r.way) + (y - r.y) * Math.sin(r.way),
  b: -(x - r.x) * Math.sin(r.way) + (y - r.y) * Math.cos(r.way),
});

/** The farthest place of a list of parts along a lane's way, from its middle: a disc's by its middle and its radius, a box's by its corners. */
export function farOf(r: Rect, parts: readonly Part[]): number {
  let far = -Infinity;
  for (const p of parts) {
    if (p.shape === 'disc') far = Math.max(far, into(r, p.x, p.y).a + p.sx);
    else for (const q of outline(p, 64)) far = Math.max(far, into(r, q.x, q.y).a);
  }
  return far;
}

/** How far a place lies inside the rectangle grown by `g` as a true offset (below 0: outside it). */
export function inside(r: Rect, g: number, x: number, y: number): number {
  const p = into(r, x, y);
  const along = Math.abs(p.a) - r.half;
  const across = Math.abs(p.b) - r.w;
  const out = along > 0 || across > 0 ? Math.hypot(Math.max(along, 0), Math.max(across, 0)) : Math.max(along, across);
  return g - out;
}

/**
 * The chevrons' points among a front's parts of one colour, along the lane from its middle, the farthest
 * first: a chevron's point is the one round part of it that lies on the lane's middle line.
 */
export function pointsOf(r: Rect, parts: readonly Part[], colour: number): number[] {
  const out: number[] = [];
  for (const p of parts) {
    if (p.colour !== colour || p.shape !== 'disc') continue;
    const q = into(r, p.x, p.y);
    if (Math.abs(q.b) < EPS) out.push(q.a);
  }
  return out.sort((a, b) => b - a);
}

/** The corners of a straight-sided part (a box's four, a triangle's three), as it is laid. */
export function cornersOf(p: Part): { x: number; y: number }[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const uv: [number, number][] = p.shape === 'box' ? [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]
    : p.shape === 'tri' ? [[0.5, 0], [-0.5, 0.5], [-0.5, -0.5]]
      : (() => { throw new Error(`the test reads no corners of "${p.shape}"`); })();
  return uv.map(([u, v]) => ({ x: p.x + u * p.sx * c - v * p.sy * s, y: p.y + u * p.sx * s + v * p.sy * c }));
}

/**
 * Where a list of parts ends on a lane's middle line, walked from its attacker's end to its far end in
 * steps of `step`: the far end of every stretch of the line that the parts cover, the farthest first, each
 * to within a step. A sharp chevron's point is such an end (it has no round part to be told by). `aside`:
 * the walk goes so far beside the middle line (a sharp chevron's two arms meet ON it, and a place on the
 * join of two parts is in one, in both or in none by the last bit of a number).
 */
export function endsOnLine(r: Rect, parts: readonly Part[], reach: number, step: number, aside = 0): number[] {
  const read = reader(parts);
  const out: number[] = [];
  let on = false;
  for (let a = -r.half - reach; a <= r.half + reach + step; a += step) {
    const here = read(...at(r, a, aside)) > 0;
    if (on && !here) out.push(a - step);
    on = here;
  }
  return out.sort((x, y) => y - x);
}
