// R73 (boss-cards/LA8-dawnreach-terrace.md l.170, l.171; addendum 014, rule 8; the lead's order of Dec 3,
// 2026, 12:10 PM MT): the form of a called guard's post (Enemy.post, EnemyPost of types.ts). Pure
// functions: they read a post and write nothing. The parts of a compass value are no numbers of the game:
// they are the unit steps of the ground's two axes.
import type { EnemyPost, Vec } from './types';

/**
 * The four exact compass values a post's `face` may hold, as (x, y) on the state's ground: along x, along
 * y, against x, against y. Which of them is north on the picture is ground.ts's word, not this list's. A
 * maker hands one of these (or a copy of one), never a sum that came near it.
 */
export const COMPASS_FACES: readonly Readonly<Vec>[] = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 0, y: -1 },
];

/** True for one of the four exact compass values: both parts as COMPASS_FACES writes them, no minus zero. */
export function isCompassFace(face: Vec): boolean {
  return COMPASS_FACES.some((c) => Object.is(c.x, face.x) && Object.is(c.y, face.y));
}

/**
 * What a post breaks of its form, one word a break, in this order: 'place' (x or y is no finite number),
 * 'face' (not one of the four exact compass values), 'clear' (no boolean). None: the post is whole. Read
 * loosely on purpose, so that a post a save gave back is asked as it stands.
 */
export function postStrays(post: EnemyPost): string[] {
  const loose = post as { x?: unknown; y?: unknown; face?: unknown; clear?: unknown };
  const strays: string[] = [];
  if (typeof loose.x !== 'number' || typeof loose.y !== 'number' || !Number.isFinite(loose.x) || !Number.isFinite(loose.y)) strays.push('place');
  const face = loose.face as { x?: unknown; y?: unknown } | null | undefined;
  if (face === null || typeof face !== 'object' || typeof face.x !== 'number' || typeof face.y !== 'number' || !isCompassFace({ x: face.x, y: face.y })) strays.push('face');
  if (typeof loose.clear !== 'boolean') strays.push('clear');
  return strays;
}
