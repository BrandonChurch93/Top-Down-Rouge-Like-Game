// The foot of a map's wall (kit/REQUESTS.md R116; the lead's order of Dec 4, 2026, 8:22 PM MT): "each wall of
// a map listed ONCE MORE, the same item with the form foot, AFTER the ground and BEFORE the danger marks; the
// walls above stay where they are; no turning of the order for a strip."
// Why: a wall is listed over every mark (R99), and what its picture laid on the ground's side of its face
// (the cast shade, the stones and flowers at its foot) covered a mark on ground a body can stand on. The
// floors' builder cut each wall's pictures into wall and foot (src/world/floors/walls.ts, "THE WALL AND ITS
// FOOT"); the foot is painted by the painter named for the kind `solid`, the class of a map's wall and the
// form MAP_WALL_FOOT (src/world/floors/solids.ts), and by nothing else.
// The form's word is the floors' own (src/world/floors/walls.ts, MAP_WALL_FOOT). It is said here a second
// time and not read from that file: the floors' keeper lets no code of src/ but the solids' painter name the
// walls' file (tests/world/floors/walls.test.ts, "no code of src/ names the wall's painter"). The two are held
// to one word by tests/scenes/level/wall-foot.test.ts, which reads the floors' own. A word, no number.
import type { SolidClass } from '../../sim/contract/index';
import { BARRIER, MAP_WALL } from './kinds';
import type { DrawItem } from './kinds';

/** The form of a map wall's second item, its foot: the floors' word. */
export const WALL_FOOT_FORM = 'foot';

/** Whether an item is the foot of a map's wall: the wall's item listed once more, under the danger marks. */
export function isWallFoot(it: Pick<DrawItem, 'kind' | 'look' | 'form'>): boolean {
  return it.kind === 'solid' && it.look === MAP_WALL && it.form === WALL_FOOT_FORM;
}

// THE FOOT OF A RAISED BARRIER (the lead's mail of Dec 5, 2026, 9:03 AM MT, (4): the band under Castellan
// Vane's pike row "lies flat under every body"; the floors' builder's question of 9:05 AM MT, and the
// scene's answer of 9:14 AM MT): R116's habit, one way and no second. A live barrier is listed ONCE MORE,
// the same item with the form of a foot, after the ground and before the danger marks, where a painter of
// its own answers for (solid, barrier, foot); it is laid by that painter and by nothing else. With no such
// painter the list holds no such item, and nothing of the picture moves.
/** The form of a raised barrier's second item, its foot: the one word of a foot (WALL_FOOT_FORM). */
export const BARRIER_FOOT_FORM = WALL_FOOT_FORM;

/** Whether an item is the foot of a raised barrier: the barrier's item listed once more, under the danger marks. */
export function isBarrierFoot(it: Pick<DrawItem, 'kind' | 'look' | 'form'>): boolean {
  return it.kind === 'solid' && it.look === BARRIER && it.form === BARRIER_FOOT_FORM;
}

/**
 * DrawItem.state of a live barrier while the rules say the knight passes it (src/sim/contract/types.ts,
 * Barrier.passing holding RIDER_PASSING; game-plan/ENEMIES-lords.md l.87: the segment "non-solid to the
 * rider who stood in it as it locked until he leaves it once"). The word is the floors' builder's pick
 * (9:05 AM MT), taken by the scene; a word, no number.
 */
export const BARRIER_PASSING = 'passing';

// THE FOOT OF A STANDING STONE (the lead's order of Dec 7, 2026, 3:47 PM MT, as kit/REQUESTS.md will word it:
// "each standing solid of the classes small, medium, long that the picture reaches is listed once more with
// the form foot, after the ground and before the danger marks, where a painter of its own answers for (solid,
// class, foot); its cleared share handed as on the standing item"). R116's habit a third time: a stone stands
// among the bodies, over every danger mark (kinds.ts, STANDING_SOLIDS), and what its picture lays on the
// ground about its foot would cover a mark a body can stand on; the second item lies flat under the marks and
// is laid by the painter named for the foot and by nothing else. With no such painter the list holds no such
// item, and nothing of the picture moves.
/** The form of a standing stone's second item, its foot: the one word of a foot (WALL_FOOT_FORM). */
export const STONE_FOOT_FORM = WALL_FOOT_FORM;

/** The classes of a solid whose foot is listed: the three the order names. The pillar is not among them. */
export const STONE_FOOT_CLASSES = ['small', 'medium', 'long'] as const satisfies readonly SolidClass[];

/** Whether an item is the foot of a standing stone: the stone's item listed once more, under the danger marks. */
export function isStoneFoot(it: Pick<DrawItem, 'kind' | 'look' | 'form'>): boolean {
  return it.kind === 'solid' && it.form === STONE_FOOT_FORM && (STONE_FOOT_CLASSES as readonly string[]).includes(it.look);
}
