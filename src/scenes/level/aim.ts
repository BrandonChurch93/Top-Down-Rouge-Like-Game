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
// The reading, in the order of the rules' own (src/sim/weapons/frame.ts, facingDir, of the weapons' builder's
// agent/weapons-aim-proof c6b6d5ce):
//  1. where the player tells a side (rider.faceTold, R101; GAME-PLAN-systems.md l.93), that side;
//  2. the direction last ridden;
//  3. where the state holds none, the side his picture shows.
// THE DIRECTION LAST RIDDEN is State's word `rider.dir`, a Vec of length 1 (the lead's ruling of 10:10 PM MT:
// "State tells it as rider.dir ... the last direction ridden, kept at a standstill, (1, 0) at a runs start").
// PICK (the same ruling: "a reader may go on reading the private pair until the write stands and says so in
// its hand-in"; no plan line): WHILE AIM_FROM_THE_PRIVATE_PAIR is true the rider's private pair (rider.own
// dirX, dirY: src/sim/rider/index.ts l.42) is read FIRST where the state holds it, and rider.dir where it
// holds no pair. Why: until the rider's step writes rider.dir the word stands at (1, 0) while the weapons'
// rule goes by the pair, and a mark that says right while the blow goes up is the very fault. Once the write
// stands the two are one and the same number. To undo, on the write's hand-in: the switch to false, one line.
import { atan2 } from '../../core/math';
import type { State, Vec } from '../../sim/contract/index';

/** True while the rider's private pair is read before State's word (the PICK above). */
export const AIM_FROM_THE_PRIVATE_PAIR = true;

/** The keys of the rider's private pair (src/sim/rider/index.ts, RiderOwn). */
const PAIR = ['dirX', 'dirY'] as const;

/** A rider whose state tells the direction last ridden: the contract's word, read where it stands. */
interface Told { readonly dir?: { readonly x?: unknown; readonly y?: unknown } }

function vecOf(x: unknown, y: unknown): Vec | null {
  return typeof x === 'number' && typeof y === 'number' && (x !== 0 || y !== 0) ? { x, y } : null;
}

/** The direction the knight's forward weapons take on this tick, as the state tells it: of length 1. */
export function aimWay(state: State): Vec {
  const r = state.rider;
  if (r.faceTold === undefined) {
    const told = (r as unknown as Told).dir;
    const word = told !== undefined && told !== null ? vecOf(told.x, told.y) : null;
    const pair = vecOf(r.own[PAIR[0]], r.own[PAIR[1]]);
    const way = AIM_FROM_THE_PRIVATE_PAIR ? pair ?? word : word;
    if (way !== null) return way;
  }
  return { x: r.facing, y: 0 };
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
