// THE WAY THE KNIGHT'S FORWARD WEAPONS GO, for the scene (Brandon's word of Dec 5, 2026, 9:31 PM MT, after
// playing: "The character can only face left and right, and so many moves just come out in front of you. So
// I have no way to know where my attack is coming from"; the lead's order of 10:01 PM MT and its ruling of
// 10:10 PM MT; game-plan/GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he keeps it while
// standing still. Forward weapons use it."; kit/addenda/036).
//
// `rider.facing` (1 | -1) is the side his PICTURE shows and stays that alone (game-plan/BALANCE-feel.md l.263).
// What a forward weapon takes is a direction of any angle. The scene reads it here and nowhere else: for the
// quiet mark of his facing (kinds.ts, FACING_MARK), for the sense a sweep turns in, for the flash of the
// Charge's block, and for a blow and a hit that have no way of their own.
//
// THE WAY FORWARD (kit/addenda/036-forward-weapons-strike-the-way-he-rides.md, rules 1, 2 and 5; the lead's
// order of Dec 5, 2026, 10:44 PM MT): "where rider.faceTold stands, that side, level, (1, 0) or (-1, 0); else
// rider.dir". `rider.dir` is State's word of the direction last ridden, a Vec of length 1, written by the
// rider's step alone (src/sim/contract/types.ts, Rider.dir; src/sim/rider/index.ts). The rider's private pair
// is read by no line of the scene (rule 1: "no reader reads the rider's own pair for it"). The weapons hold
// the same rule in their own one function (facingDir); in round T51 the contract's builder lays one function
// of the way forward for every reader and aimWay below goes (rule 5).
import { atan2 } from '../../core/math';
import type { State, Vec } from '../../sim/contract/index';

/** The way forward on this tick, as the state tells it: the direction the knight's forward weapons take, of length 1. */
export function aimWay(state: State): Vec {
  const r = state.rider;
  return r.faceTold !== undefined ? { x: r.faceTold, y: 0 } : r.dir;
}

/**
 * The angle of a direction, in radians as the state's angles are (atan2 of y over x: 0 to the right, a
 * quarter turn down the screen), by the rules' own atan2 (src/core/math.ts), so that it is the number the
 * weapons' rule lays its shapes by. Along the field's width it is 0 or half a turn, bit for bit as the side
 * gave it before the aim was a direction.
 */
export function angleOfWay(way: Vec): number {
  if (way.y === 0) return way.x > 0 ? 0 : Math.PI;
  return atan2(way.y, way.x);
}

/** The angle of aimWay. */
export function aimAngle(state: State): number {
  return angleOfWay(aimWay(state));
}
