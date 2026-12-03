// Contract 2: which way y grows, and what the plan's `clockwise`, `left` and `right` are on the state's
// ground (the manager's point 8 (a) of Dec 2, 2026, 9:39 PM MT; README.md, "Which way y grows").
//
// The state: x grows to the right of the screen and y grows DOWN the screen. The scene draws the state as it
// stands, with no flip (src/scenes/level/view.ts l.97), and the camera's lines already read it so
// (src/sim/rider/index.ts l.166). An angle is atan2(y, x): 0 along +x, a quarter turn along +y, which is down
// the screen.
// The plan: y grows north, up the screen (game-plan/BALANCE-feel.md l.307, `G1` North at `(0, +18)`).
// The two map by the sign of y alone: planPoint.
// The plan's `clockwise`, `left` and `right` are as the player sees them on the screen.
import { PI } from '../../core/math';
import type { Vec } from './types';

/** A point the plan gives (y north) as a point of the state (y down the screen). Its own inverse. */
export function planPoint(x: number, y: number): Vec {
  return { x, y: 0 - y };
}

/**
 * The sign of an angle's change in a turn the player sees as clockwise: on a ground whose y grows down the
 * screen the angle atan2(y, x) grows in it.
 */
export const CLOCKWISE = 1;

/** A quarter turn, in radians. */
const QUARTER = PI / 2;

/**
 * The direction to the left of a facing as the player sees it from above: a quarter turn against the clock.
 * PICK (BALANCE-weapons.md l.121, "positive to the knight's left"; the manager's point 8 (a): left and right
 * are as the player sees them): the left of a facing is the body's own left hand as the player sees the
 * body from above, not the left side of the screen. Facing north the two are one.
 */
export function leftOf(facing: number): number {
  return facing - CLOCKWISE * QUARTER;
}

/** The direction to the right of a facing as the player sees it from above: a quarter turn with the clock. */
export function rightOf(facing: number): number {
  return facing + CLOCKWISE * QUARTER;
}
