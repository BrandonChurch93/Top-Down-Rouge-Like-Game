// The readings of a Bolt's track that its tests share (track.test.ts and what follows it): the test's own
// Bolt lines, the row the scene lists of one, and the track's parts apart from what every Bolt line wears.
import type { WorldItem } from '../../../src/contracts/world';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';

/** The test's own: the length of a point in L, and how near two lengths are one. */
export const POINT_L = 1 / 80;
export const EPS = 1e-6;

/** A Bolt line of the test: the shooter's end, the way of the shot, how far it travels, the shot's disk's radius. */
export interface Bolt { x: number; y: number; way: number; len: number; r: number }
export const BOLTS: Record<string, Bolt> = {
  // A Skirmisher's Single Bolt (ENEMIES-behaviours.md l.770: "5.00 L of travel, 0.22 L disk"): the sizes are the test's.
  single: { x: 1.2, y: -0.7, way: 0.3, len: 5, r: 0.11 },
  // A Shatter Shard (l.794: "2.30 L travel per shard, 0.18 L disks"), up the screen and to the left.
  shard: { x: -2, y: 3, way: -2.1, len: 2.3, r: 0.09 },
  // A broad one (a lord's lane under the same word), straight down.
  broad: { x: 0, y: 0, way: Math.PI / 2, len: 3.2, r: 0.3 },
};

/** The row the scene lists of a Bolt line: a capsule from the shooter's end to the far end, the disk's radius its size. */
export function rowOf(b: Bolt, more: Partial<WorldItem> = {}): WorldItem {
  return {
    ...item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, x: b.x, y: b.y, x2: b.x + Math.cos(b.way) * b.len, y2: b.y + Math.sin(b.way) * b.len, size: b.r }),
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
 * A Bolt line's tell under a word, parted in three: what it lays first as the plain word's line does (the
 * wash), what it lays last as the plain word's line does (the two edges), and what lies between: its front.
 */
export function partsOf(b: Bolt, t: number, word: string, plain: string, pointL = POINT_L): { head: Part[]; front: Part[]; tail: Part[]; other: Part[] } {
  const mine = laid(rowOf(b, { t, mark: word } as Partial<WorldItem>), pointL);
  const other = laid(rowOf(b, { t, mark: plain } as Partial<WorldItem>), pointL);
  let head = 0;
  while (head < mine.length && head < other.length && same(mine[head]!, other[head]!)) head++;
  let tail = 0;
  while (tail < mine.length - head && tail < other.length - head && same(mine[mine.length - 1 - tail]!, other[other.length - 1 - tail]!)) tail++;
  return { head: mine.slice(0, head), front: mine.slice(head, mine.length - tail), tail: mine.slice(mine.length - tail), other };
}

/** A place in a Bolt line's own frame: `a` along the shot's way from the shooter's end, `b` across it. */
export const at = (b: Bolt, a: number, c: number): [number, number] => [b.x + Math.cos(b.way) * a - Math.sin(b.way) * c, b.y + Math.sin(b.way) * a + Math.cos(b.way) * c];

/** How far a place of a Bolt line's frame lies outside the capsule from the shooter's end to `to` along, of the radius `r` (below 0: inside). */
export function outOf(a: number, c: number, to: number, r: number): number {
  const along = a < 0 ? -a : a > to ? a - to : 0;
  return Math.hypot(along, c) - r;
}
