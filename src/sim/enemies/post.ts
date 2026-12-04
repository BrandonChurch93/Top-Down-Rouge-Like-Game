// A guard's post (game-plan/boss-cards/LA8-dawnreach-terrace.md l.170 to l.173, the Hierarch's Break the
// Square; kit/addenda/014-the-hierarchs-standard.md): where a called guard walks to, waits, stands and
// strikes outward from. The boss's file writes the post on the body; this file reads it, and the module's
// own walk and cards (./index.ts) keep to it.
//
// The seam (agreed with the boss's stores' agent by mail, Dec 3, 2026, 12:09 PM MT): `Enemy.post`, written
// by the boss's move on every living guard that has a post in a standing square, on every tick; deleted on
// the tick the square breaks and on a guard that has no post. The enemies' move runs before the boss's in a
// tick (src/sim/contract/steps.ts, step 6): what is read here on a tick was written on the tick before.
import type { Enemy, Vec } from '../contract/index';

/**
 * A post: its point; `face`, the outward unit vector of its side of the square (one of the four compass
 * bearings); `clear`, false while the post lies within `hierarch.post_clear_L` of the knight (l.170, "a
 * guard whose post lies within 2 L of the knight waits where it is until the post is clear").
 */
export interface Post { x: number; y: number; face: Vec; clear: boolean }

/**
 * The post the boss gave the body; undefined for a body in its normal chase.
 * A stand-in of this side until the contract's field is on main (`Enemy.post`, `EnemyPost`: R73, cut on
 * agent/integration, Dec 3, 2026, 12:36 PM MT): the field is read by its name through this one function,
 * and never written, changed or taken off by this module.
 */
export function postOf(e: Enemy): Post | undefined {
  return (e as Enemy & { post?: Post }).post;
}

/** True when the body stands on its post: set on its very point by the last step of its walk (./index.ts, toPost). */
export function onPost(e: Enemy, post: Post): boolean {
  return e.pos.x === post.x && e.pos.y === post.y;
}

/**
 * True for a bearing that goes outward of the post's side (l.171, "guards on their posts face outward and
 * use their own attacks only outward"; l.173, "a guard on a post never turns inward").
 * PICK (LA8-dawnreach-terrace.md l.171 names no angle for "outward"): a bearing with a part along the post's
 * face, however small; a bearing along the side's own line, or inward of it, is not outward. To undo: this
 * one comparison.
 */
export function outward(post: Post, dx: number, dy: number): boolean {
  return dx * post.face.x + dy * post.face.y > 0;
}
