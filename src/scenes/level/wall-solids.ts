// THE SOLIDS THAT KEEP THEIR PLACE ON THE LINE OF A RING (src/contracts/world.ts, WorldItem.solids, kind
// arenaWall alone; the lead's loan of Dec 6, 2026, 4:16 PM MT, asked by the floors' builder; his ruling of
// 12:49 AM MT, row (c): "a solid that cannot break keeps its place"). The wall's painter leaves the wall's
// pieces off their feet, and so must know where they stand: the scene says them on the wall's item.
//
// WHICH: the solids of the map as the field holds them (state.field.solids), each that the ring did not
// clear and whose body on the ground reaches the band of the wall. Never a raised barrier (it stands in
// state.field.barriers, a list of its own, and is not read here). A thing that can break is no solid: it is
// a prop of the field (state.field.props), which the field breaks at the raise (src/sim/field/index.ts, THE
// BAND OF A RING IS CLEAR, row (a)).
// THE BAND: from the ring's radius to that and boss_arena_band_L, from the ring's middle (the wall item's
// own x, y, size). A solid reaches it where any part of its body lies between the two reaches (the
// contract's reading at WorldItem.solids; as the field reads a prop's foot: `d + radius > ring.r && d -
// radius < outer`): its farthest part is past the ring's radius and its nearest part is short of the band's
// outer reach. A solid that touches a reach and no more does not reach.
// THE FIVE NUMBERS are the solid's own item's (model.ts, solidItem): its middle, its radius, its half spine
// (0, 0 for a round one).
//
// PICKS (each the easiest to undo):
//  - EVERY CLASS of the map's solids, a gate too (the word: "a pillar, a stone, a wall of the map"; a gate
//    of the map stands in a wall's line and cannot break; the word says "the scene may list more: a painter
//    asks each whether it reaches"). To undo: one line of reachesBand's caller.
//  - ONLY THOSE THAT REACH, the least the word asks: the list is short and the wall of a ring with nothing
//    on its line is as before the word (absent).
//  - WHETHER THE SOLID IS IN THE WINDOW IS NOT ASKED: a solid on the band whose item the picture does not
//    list (it stands off the window) is said all the same, by the numbers its item would carry: more is
//    said, never less.
import { solidGap } from '../../sim/contract/index';
import type { SolidShape } from '../../sim/contract/index';

/** One solid of the list: the five numbers of its item. */
export interface WallSolid { x: number; y: number; size: number; x2: number; y2: number }

/**
 * Whether a solid's body on the ground reaches the band of a ring at (x, y): some part of it lies farther
 * out than `inner` and nearer than `outer`.
 */
export function reachesBand(shape: SolidShape, x: number, y: number, inner: number, outer: number): boolean {
  // Its nearest part: the gap from the ring's middle to its edge (under nought where the middle lies in it).
  if (!(solidGap(shape, x, y) < outer)) return false;
  // Its farthest part: the farther end of its spine and its radius.
  const hx = shape.kind === 'capsule' ? shape.hx : 0;
  const hy = shape.kind === 'capsule' ? shape.hy : 0;
  const far = Math.max(Math.hypot(shape.x - hx - x, shape.y - hy - y), Math.hypot(shape.x + hx - x, shape.y + hy - y)) + shape.r;
  return far > inner;
}
