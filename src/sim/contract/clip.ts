// The walls' clip (the elites' line and the lead's ruling of Dec 3, 2026, 5:27 and 5:31 PM MT;
// game-plan/ENEMIES-elites.md l.20, l.188, l.390, l.479): the key `Hazard.clip` of types.ts, its guard, and
// the ONE reading of it, so that the rider's step 10, his way out and the scene's cut of the picture ask the
// same line of no width against the same walls: floor shown clear is floor the rules count as clear.
//
// Pure functions: they read the state and write nothing; no rule reads the machine.
import { wholeOf } from './shapes';
import { clipsMark, firstHit } from './solids';
import { solidsOf } from './state';
import { HAZARD_CLIPS } from './types';
import type { Hazard, HazardClip, HazardShape, Solid, State, Vec } from './types';

const CLIPS: readonly unknown[] = HAZARD_CLIPS;
const NO_WALLS: readonly Solid[] = [];

/** True for a word of HAZARD_CLIPS: what a maker's test asks of the key it writes. */
export function isHazardClip(word: unknown): word is HazardClip {
  return CLIPS.includes(word);
}

/**
 * The point a clipped shape is shadowed from: a circle's or a ring's own middle, as the elites' line names
 * them ("the shape's centre (a circle's or a ring's x, y)"; the lead's pick, named to the manager: the
 * Troll's belly for l.188, the ring's own middle for l.390 and l.479), and a sector's own origin (the
 * manager's BUILD-36A of Dec 3, 2026, 6:07 PM MT on ENEMIES-elites.md l.541 to l.543: the Bell-Arc "takes
 * the key as the disk and the ring do", cut from "the planted staff's place", and "the point is one for the
 * whole tell and the pulse"; the sector's x, y is that place whatever its inner radius). Null for a capsule
 * and a box. A shape with a hole (HazardShape) is shadowed from its whole's point (wholeOf): the hole moves
 * no centre.
 * PICK (game-plan/ENEMIES-elites.md l.20, "danger marks ... clip strictly at solid boundary walls"): no word
 * names a centre for a capsule or a box, so none is taken for them: the key on such a shape cuts nothing (it
 * reads as no key) and the guard clipStrays says so. Opening one more shape is one case here.
 */
export function clipCentre(of: HazardShape): Vec | null {
  const shape = wholeOf(of);
  return shape.kind === 'circle' || shape.kind === 'ring' || shape.kind === 'sector' ? { x: shape.x, y: shape.y } : null;
}

/**
 * The guard of the key: true when a hazard carries a `clip` that no reader can keep, that is a word that is
 * not of HAZARD_CLIPS, or the key on a shape with no centre to be shadowed from (clipCentre). A hazard with
 * no key never strays. A maker's test asks this of every hazard it lays with the key.
 */
export function clipStrays(hazard: Hazard): boolean {
  return hazard.clip !== undefined && (!isHazardClip(hazard.clip) || clipCentre(hazard.shape) === null);
}

/**
 * The solids a clip is cut by: those that stand (solidsOf) whose class cuts a mark (clipsMark of solids.ts,
 * the row `clips` of SOLID_STOPS), in their order: a map's wall, and a gate as the wall (the gate's rev; the
 * lead's pick and the manager's BUILD-39 3 (c)). Never a pillar, a prop or a barrier (ENEMIES-elites.md
 * l.20, "never at field pillars"). A reader that asks many places in one tick takes the list once and hands
 * it to clipCuts.
 */
export function clipWalls(state: State): readonly Solid[] {
  const solids = solidsOf(state);
  let walls = 0;
  for (let i = 0; i < solids.length; i++) if (clipsMark(solids[i]!)) walls++;
  if (walls === 0) return NO_WALLS;
  return walls === solids.length ? solids : solids.filter(clipsMark);
}

/**
 * True when the hazard carries the key and the place (x, y) is cut off from it: the line of no width from
 * the shape's centre to the place meets one of `walls` (firstHit of solids.ts with radius 0; a centre that
 * stands inside a wall is cut from every place, and a place inside a wall's body is cut). At such a place
 * the hazard does not hurt and is no danger to the way out, and the scene shows no mark. False for a hazard
 * with no key (as before), and for one whose key strays (clipStrays).
 */
export function clipCuts(walls: readonly Solid[], hazard: Hazard, x: number, y: number): boolean {
  if (hazard.clip !== 'walls') return false;
  const centre = clipCentre(hazard.shape);
  return centre !== null && cutFrom(walls, centre.x, centre.y, x, y);
}

/**
 * The one reading of a cut, from a place to a place: true when the line of no width from (x0, y0) to (x, y)
 * meets one of the solids handed (firstHit of solids.ts with radius 0; an origin that stands inside a solid
 * is cut from every place, and a place inside a solid's body is cut). clipCuts asks it from the centre of a
 * hazard with the key; an area that is no hazard (a weapon's: the weapons' ask of Dec 3, 2026, 8:30 PM MT)
 * asks it from its own origin. Which solids are handed is the caller's rule: clipWalls(state) gives the
 * walls alone. No solid handed: nothing is cut.
 */
export function cutFrom(walls: readonly Solid[], x0: number, y0: number, x: number, y: number): boolean {
  return walls.length !== 0 && firstHit(walls, x0, y0, x, y) !== null;
}

/** clipCuts against the walls of the state: the one question of a reader that asks one place. */
export function clippedAt(state: State, hazard: Hazard, x: number, y: number): boolean {
  return hazard.clip === 'walls' && clipCuts(clipWalls(state), hazard, x, y);
}
