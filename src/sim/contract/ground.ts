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
import type { Ctx } from './modules';
import type { Bounds, FieldGate, State, Vec } from './types';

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
 * PICK (BALANCE-weapons.md l.120, "positive to the knight's left"; the manager's point 8 (a): left and right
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

/**
 * THE WALLS' SEAM (the lead's order of Dec 3, 2026, 10:42 PM MT; his yes of 10:52 PM MT, (ii)): the one
 * reading of the faces of the legal ground. True when a circle of `r` at (x, y) lies STRICTLY inside the
 * bounds: clear of every face that is there, a circle that touches one is not inside
 * (game-plan/BALANCE-feel.md l.398, "ordinary spawns remain strictly inside the map walls"). A way with no
 * wall is open (a null edge: the Bridge along its length, ENEMIES-behaviours.md l.25) and holds nobody; no
 * bounds at all (an Open Field: state.field.bounds is absent) and every place is inside.
 * For the director's spawn point: an arc's point is legal only when its body's circle is inside by this AND
 * field.freePlace gives the point back unmoved; a denied arc is tried on the next open arc, else the body
 * stays owed and is asked again next tick. Never a place moved inward: the nearest free place may lie on
 * the screen (ENEMIES-behaviours.md l.29, "never pop in on screen").
 */
export function insideBounds(bounds: Bounds | null | undefined, x: number, y: number, r = 0): boolean {
  if (bounds === null || bounds === undefined) return true;
  if (bounds.x0 !== null && !(x - r > bounds.x0)) return false;
  if (bounds.x1 !== null && !(x + r < bounds.x1)) return false;
  if (bounds.y0 !== null && !(y - r > bounds.y0)) return false;
  if (bounds.y1 !== null && !(y + r < bounds.y1)) return false;
  return true;
}

/** No gate: the one empty list, so that a field with none makes nothing. */
const NO_GATES: readonly FieldGate[] = Object.freeze([]);

/**
 * THE GATE'S REV: the escape gates within `reach` L of `pos`, in the field's authoring order, as the field
 * hands them on (field.gatesNear; FieldGate of types.ts); the one empty list where the field says nothing
 * (an Open Field, a field that lays no gate). The one way to a gate for a module that is not the field.
 */
export function gatesNear(state: State, ctx: Ctx, pos: Vec, reach: number): readonly FieldGate[] {
  return ctx.modules.field.gatesNear?.(state, ctx, pos, reach) ?? NO_GATES;
}
