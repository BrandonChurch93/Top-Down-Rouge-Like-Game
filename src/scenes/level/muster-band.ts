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
// THE ROW AS A BOX (the mapper's row O2045; the boss roles' builder's mail of Dec 11, 2026, 10:10 AM MT: on
// his head 822b148c rowOf lays each side as the contract's box, shapeBox: its first end on the aisle's edge,
// its far end on the wall on the row's line nearest the ring's middle, its half width half the row's depth;
// "the cut at the wall is the picture's"). The band is listed for it as for the capsule, in the same words:
// its FIRST middle half the depth out from the aisle's edge, its SECOND middle the box's far end, its size
// the half width (musterRowOf). So the band's near end, the first middle less the size, is the aisle's edge,
// square in the effects' painter's picture (src/world/effects/muster.ts, `near`), and nothing of it reaches
// into the gap; past the second middle the band lies beyond the wall, where the locked ring's fence cuts it.
// The plain band says its rectangle besides (`size2`, `angle`: the half length about the middle of its two
// middles and its way, as a box's lane does, model.ts, hazard): from the aisle's edge to half the depth
// past the far end.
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
//  - A BOX'S SECOND MIDDLE IS ITS FAR END, not half the depth short of it as the capsule in the box has it
//    (footprint.ts, laneOf): a round far end about a middle half the depth short would leave the box's far
//    corner on the row's line nearest the ring's middle, which lies ON the wall, unpainted, floor that
//    hurts; about the far end itself the round end lies wholly on the wall or beyond it, and what is seen
//    inside the wall is the box and no more. A box shorter than half its depth: both middles one place,
//    half the depth out from the aisle's edge (the first middle never short of the aisle's edge). To undo:
//    laneOf's two middles in musterRowOf, and a word to the effects' painter that the far end is square.
//  - A BOX WITH NO LENGTH OR NO WIDTH is no row (a box with no length is its middle point alone,
//    footprint.ts l.158; the role lays a side with no floor as a point without size, a capsule).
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

/**
 * The row on one side as the rules hold it on this tick: the two middles and the size of the band that
 * hurts. A capsule's are its own. A box's (THE ROW AS A BOX, above) say `half` and `way` besides: half the
 * length of the band's rectangle about the middle of its two middles, and the way out from the gap in
 * radians as atan2(y, x) measures it; a capsule says neither.
 */
export interface MusterRow {
  readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number; readonly r: number;
  readonly half?: number; readonly way?: number;
}

/** A row to write a box's band into: the model keeps one, so that a picture makes none. */
export interface MusterRowSlot { x0: number; y0: number; x1: number; y1: number; r: number; half: number; way: number }

export function musterRowSlot(): MusterRowSlot {
  return { x0: 0, y0: 0, x1: 0, y1: 0, r: 0, half: 0, way: 0 };
}

/**
 * The row a hazard is on this tick, or null: a boss's live hazard of the Muster Line's name whose shape is a
 * capsule with a size, or a box with a length and a width. The tell's lane, a spent side, a side with no
 * floor and every other hazard are null. A box's row is written into `into` where one is given.
 */
export function musterRowOf(h: Hazard, into?: MusterRowSlot): MusterRow | null {
  if (h.owner !== 'boss' || h.phase !== 'live' || h.attack !== musterAttack()) return null;
  const s = h.shape;
  if (s.kind === 'capsule') return s.r > 0 ? s : null;
  if (s.kind !== 'box' || !(s.w > 0)) return null;
  const long = Math.hypot(s.hx, s.hy) * 2;
  if (!(long > 0)) return null;
  const ux = (s.hx * 2) / long;
  const uy = (s.hy * 2) / long;
  // The first end, on the aisle's edge; from it the first middle half the depth out, the second the far end.
  const ax = s.x - s.hx;
  const ay = s.y - s.hy;
  const reach = Math.max(long, s.w);
  const row = into ?? musterRowSlot();
  row.x0 = ax + ux * s.w;
  row.y0 = ay + uy * s.w;
  row.x1 = ax + ux * reach;
  row.y1 = ay + uy * reach;
  row.r = s.w;
  row.half = (reach + s.w) / 2;
  row.way = Math.atan2(s.hy, s.hx);
  return row;
}

/** The way out from the gap as a row says it, x or y: its first middle to its second; a box's own way where the two are one place; else 0. */
function outOf(row: MusterRow, y: boolean): number {
  const d = y ? row.y1 - row.y0 : row.x1 - row.x0;
  if (row.x1 !== row.x0 || row.y1 !== row.y0 || row.way === undefined) return d;
  return y ? Math.sin(row.way) : Math.cos(row.way);
}

/**
 * The march's way of a row, in radians as atan2(y, x) measures it: the way of the hazard's printed mark,
 * whose box runs along the march (src/sim/boss/warlord.ts, sideMark).
 * PICK (a hazard says no way of its march): with no box, a quarter turn back from the way out of the gap
 * (the row's first middle to its second, or a box's own way), so that a side of 1 is the way out; a disc
 * with no box: 0.
 */
export function musterWay(h: Hazard, row: MusterRow): number {
  const s = h.mark?.shape;
  if (s !== undefined && s.kind === 'box' && (s.hx !== 0 || s.hy !== 0)) return Math.atan2(s.hy, s.hx);
  const ax = outOf(row, false);
  const ay = outOf(row, true);
  return ax !== 0 || ay !== 0 ? Math.atan2(-ax, ay) : 0;
}

/**
 * The side of a row (the effects' painter's ask of Dec 6, 2026, 4:50 PM MT): 1 or -1, so that the way out
 * from the gap is (-sin(way), cos(way)) * side. From the capsule where it has a length: the way from its
 * first end, the gap's, to its second, the wall's (the role's maker's word of 4:56 PM MT: "the first end the
 * gap's, the second the wall's"). A capsule the rules cut to a disc says no way; a box says its own.
 * PICK (the hazard says no side, and the fight's bag is not read): then by the printed mark, the side of the
 * march's line through the ring's middle (`cx`, `cy`) on which the middle of its box lies: a side's floor
 * runs from the gap's edge to the wall on its own side. 0 where neither says it (no box, or its middle on
 * that line): the painter then draws the band as of 1.
 */
export function musterSide(h: Hazard, row: MusterRow, way: number, cx: number, cy: number): number {
  const nx = -Math.sin(way);
  const ny = Math.cos(way);
  let across = nx * outOf(row, false) + ny * outOf(row, true);
  if (across === 0) {
    const s = h.mark?.shape;
    if (s !== undefined && s.kind === 'box') across = nx * (s.x - cx) + ny * (s.y - cy);
  }
  return across > 0 ? 1 : across < 0 ? -1 : 0;
}
