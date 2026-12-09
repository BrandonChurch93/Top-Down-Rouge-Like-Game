// THE MUSTER LINE'S ROW, SEEN WHERE IT HURTS (the lead's rulings of Dec 6, 2026, 3:14 PM MT: "on every tick
// of the march of W4 the row itself is seen where it hurts (plan l.524: its six guards, and the mark clears
// behind the row as the row passes)", and 3:19 PM MT: "first the row seen where it hurts with no new word
// (the band alone from Hazard.shape on every marching tick ...; the stand-in band is never shown as art),
// then the six guards when the word stands"; card W4, game-plan/ENEMIES-bosses.md l.519 to l.528; the
// mapper's row O1774: the row was drawn by no part).
//
// WHAT THE RULES HOLD (src/sim/boss/warlord.ts, startMuster, rowOf, sideMark; the role's maker's words of
// Dec 6, 2026, 3:23 PM MT): the row is two hazards of the boss, one a side of the aisle, each named by the
// kit card W4. In the TELL a side's shape is the way-out check's lane, a capsule ALONG the march and far wider
// than the ring: no row. LIVE it is the row on that side on that tick: a capsule ACROSS the march from the
// aisle's edge to the ring's wall, its radius half the row's depth (less where the wall leaves less room;
// the row stands whole at the start wall from the strike's first step, the role's cure of Dec 8, 2026, under
// the lead's ruling of 6:12 AM MT); a side with no floor is a point without size, its mark `none`. SPENT, it
// keeps its last shape and is not drawn. Each side's printed mark (Hazard.mark, a Stampede's box) is the
// floor still to be struck, from the row's back to the far wall: the scene lists it as before.
//
// WHAT IS LISTED: on every tick a side is live, ONE band more, after every mark of the ground and before
// every body: kind `hazard`, the hazard's own id, the capsule's two ends and its radius, `form` 'live', `t`
// 1, the danger look of a capsule of the hazard's class, the hazard's two ticks, and NO word of a printed
// mark: a plain live capsule, which the marks' painter lays as it lays every strike of a lane with no card.
// It is a STAND-IN (rowOf: "a STAND-IN, a capsule across the march whose far round tip lies on the wall on
// the row's middle line"; its round end lies in part beyond the round wall, and the band says the locked
// ring's fence, model.ts, musterBands), never shown as art: the band's own picture is the effects' painter's.
//
// THE BAND'S OWN PICTURE (the answers to the effects' painter of Dec 6, 2026, 4:16 PM MT; his ask of 4:50 PM
// MT): where a painter answers the kind `burst`, the look 'muster.band' and the form 'live', the band is
// listed for it in place of the plain capsule, in the same place of the order, under the hazard's id: the
// capsule's two ends and its radius, the march's way in `angle` (musterWay), the share of the march done in
// `t`, the side in `value` (musterSide: 1 or -1, the way out from the gap is (-sin(angle), cos(angle)) *
// value; on a disc too), the hazard's two ticks. The painter must be that look's OWN line: the effects name
// the death's painter for every look of the kind `burst`, and that line is no band's (model.ts, musterBands).
// Until the effects' own line is on the tree the plain capsule stands.
//
// WHAT IS READ, and nothing of the fight's bag: the hazard alone (its owner, its name, its phase, its shape).
// PICKS (each the easiest to undo):
//  - THE ROW IS KNOWN BY ITS NAME (`attack`, the kit card's: as the Great Barrel is, kegs.ts, standingKegOf):
//    a hazard says no more of what it is. A boss's other live capsule is no row. To undo: isMusterRow.
//  - THE BAND IS THE TICK'S SHAPE AS IT STANDS, nothing laid between two ticks (src/contracts/world.ts,
//    WorldItem.part: "Nothing is reckoned from ticks and nothing is laid between two ticks: the part shown
//    is the part that hurts"): between two ticks the band stands where the row hurt on the last one, at
//    most one tick's march behind. To undo: keep the shape of the tick before in the model and lay between.
//  - FROM THE CAPSULE, not from the mark's box cut to the row's depth (the role's maker: "the mark's box
//    clipped to the row's depth is nearer the card than the capsule's round ends; draw from which you like
//    and say it"): the capsule is what hurts, and a band wider than it would mark floor that does not hurt.
//  - A SIDE WITH NO FLOOR is no band: a shape without size (its radius nought or less) lists nothing.
import { kitCard } from '../../data/index';
import type { Hazard } from '../../sim/contract/index';

/** The name the row's hazards carry: the kit card's own (src/sim/boss/warlord.ts, startMuster: `attack: m.name`). */
export function musterAttack(): string {
  return kitCard('W4').name;
}

/**
 * The band as the effects' painter's picture (the scene's answers to him of Dec 6, 2026, 4:16 PM MT): the
 * kind, the look and the form his painter answers. Where one does, the band is listed for it in place of
 * the plain capsule (model.ts, musterBands).
 */
export const MUSTER_BAND_KIND = 'burst';
export const MUSTER_BAND_LOOK = 'muster.band';
export const MUSTER_BAND_FORM = 'live';

/** The row on one side as the rules hold it on this tick: the capsule that hurts. */
export interface MusterRow { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number; readonly r: number }

/**
 * The row a hazard is on this tick, or null: a boss's live hazard of the Muster Line's name whose shape is a
 * capsule with a size. The tell's lane, a spent side, a side with no floor and every other hazard are null.
 */
export function musterRowOf(h: Hazard): MusterRow | null {
  if (h.owner !== 'boss' || h.phase !== 'live' || h.attack !== musterAttack()) return null;
  const s = h.shape;
  if (s.kind !== 'capsule' || !(s.r > 0)) return null;
  return s;
}

/**
 * The march's way of a row, in radians as atan2(y, x) measures it: the way of the hazard's printed mark,
 * whose box runs along the march (src/sim/boss/warlord.ts, sideMark).
 * PICK (a hazard says no way of its march): with no box, a quarter turn back from the way out of the gap
 * (the capsule's first end to its second), so that a side of 1 is the way out; a disc with no box: 0.
 */
export function musterWay(h: Hazard, row: MusterRow): number {
  const s = h.mark?.shape;
  if (s !== undefined && s.kind === 'box' && (s.hx !== 0 || s.hy !== 0)) return Math.atan2(s.hy, s.hx);
  const ax = row.x1 - row.x0;
  const ay = row.y1 - row.y0;
  return ax !== 0 || ay !== 0 ? Math.atan2(-ax, ay) : 0;
}

/**
 * The side of a row (the effects' painter's ask of Dec 6, 2026, 4:50 PM MT): 1 or -1, so that the way out
 * from the gap is (-sin(way), cos(way)) * side. From the capsule where it has a length: the way from its
 * first end, the gap's, to its second, the wall's (the role's maker's word of 4:56 PM MT: "the first end the
 * gap's, the second the wall's"). A capsule the rules cut to a disc says no way.
 * PICK (the hazard says no side, and the fight's bag is not read): then by the printed mark, the side of the
 * march's line through the ring's middle (`cx`, `cy`) on which the middle of its box lies: a side's floor
 * runs from the gap's edge to the wall on its own side. 0 where neither says it (no box, or its middle on
 * that line): the painter then draws the band as of 1.
 */
export function musterSide(h: Hazard, row: MusterRow, way: number, cx: number, cy: number): number {
  const nx = -Math.sin(way);
  const ny = Math.cos(way);
  let across = nx * (row.x1 - row.x0) + ny * (row.y1 - row.y0);
  if (across === 0) {
    const s = h.mark?.shape;
    if (s !== undefined && s.kind === 'box') across = nx * (s.x - cx) + ny * (s.y - cy);
  }
  return across > 0 ? 1 : across < 0 ? -1 : 0;
}
