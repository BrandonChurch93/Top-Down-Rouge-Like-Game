// The clip of a push (BALANCE-build.md l.112: "then clip displacement along the line away from the source
// against terrain or arena edges"; GAME-PLAN-exact-rules.md l.95, the Rise again's push: "limited to legal
// space"). Every push of the game waits in enemy.status.push and is applied in the move of the body's owner:
// this is the one place it passes, whoever asked it (a weapon, a mutation, the Rise again).
import { firstHit, solidGap } from '../contract/index';
import type { Enemy, Solid, SolidHit, State, Vec } from '../contract/index';

/**
 * How much of a waiting push a body may take: a share from 0 to 1 of the displacement, along its own line.
 * The body stops on the line where it meets a solid; it does not slide.
 * The arena edge: the wall of a locked ring (ENEMIES-bosses.md l.84: "Ours is a solid wall"), while the fight
 * is not dead: the body's centre stays within the ring's radius less its own radius of the ring's centre (the
 * rider's hold and the boss's own read the wall the same way).
 * PICK (BALANCE-build.md l.112 clips at the edge and names no body that stands outside it already; a helper
 * comes in on the wall itself): such a body may be pushed inward, as far as the wall on the far side or, on a
 * line that passes the legal ground by, as far as its nearest point; a push that takes it farther out gives
 * nothing.
 * Terrain (contract 2): the solids of the field (BALANCE-feel.md l.316 to l.326: they stop ground bodies).
 * `solids` is the list that stops this body: the caller hands none for a body that flies. The body stops
 * where its circle first meets one on the push's line.
 * PICK (BALANCE-build.md l.112 clips "against terrain" and names no body that stands against a solid
 * already): a body that touches a solid and is pushed off it is not stopped by that solid; pushed into it,
 * it takes nothing.
 */
export function clipShare(state: State, e: Enemy, push: Vec, solids: readonly Solid[] = NO_SOLIDS): number {
  return Math.min(ringShare(state, e, push), solidShare(solids, e, push));
}

const NO_SOLIDS: readonly Solid[] = [];

/** What the rounding may leave of a body in a solid, in L: a bound of the arithmetic (as the contract's ON_SPINE, solids.ts), no number of the game. */
const ROUNDING = 1e-9;

/** The share of a push a body may take before its circle meets a solid on the push's line. */
function solidShare(solids: readonly Solid[], e: Enemy, push: Vec): number {
  if (solids.length === 0 || (push.x === 0 && push.y === 0)) return 1;
  let left = solids;
  // Each pass sets one solid aside (the one the body stands against and leaves), so the passes end.
  for (let pass = 0; pass <= solids.length; pass++) {
    const hit = firstHit(left, e.pos.x, e.pos.y, e.pos.x + push.x, e.pos.y + push.y, e.radius);
    const share = hit === null ? 1 : hit.t;
    if (hit === null || hit.t > 0 || !(hit.nx * push.x + hit.ny * push.y > 0)) return endsIn(left, hit, e, push, share) ? 0 : share;
    const leaving = hit.solid;
    left = left.filter((s) => s !== leaving);
  }
  return 1;
}

/**
 * THE EDGE BY THE ROUNDING (MEASURED, tests/sim/enemies/clip-touch.test.ts: of 5,184 pushes into a prop the
 * body touched, 88 went their whole length into it; in play a Pack Flanker's first step of a Cut-in, LA1 at
 * seed 20261202, ticks 3,999 and 4,472): the move's put-out lays a body on a solid's edge to within the
 * rounding, on either side of it, and the contract's firstHit sees no entry on a path that begins a rounding
 * inside the edge and is not yet "in" the solid by its distance (solids.ts: "at the mercy of the rounding").
 * So the share that firstHit gives is asked once more at its end: a push whose end lies in a solid of the
 * list that firstHit did not stop it at began on that solid's edge and went into it, and by the PICK above
 * "it takes nothing". The solid it was stopped at is left out, since the body ends on that one's edge by the
 * same rounding; so is a solid it stands in already and leaves (set aside by the caller's pass). An end that
 * lies in a solid by no more than the rounding is no entry: a body that slides along a face it touches goes on.
 */
function endsIn(solids: readonly Solid[], hit: SolidHit | null, e: Enemy, push: Vec, share: number): boolean {
  const x = e.pos.x + push.x * share;
  const y = e.pos.y + push.y * share;
  for (let i = 0; i < solids.length; i++) {
    const s = solids[i]!;
    if (hit !== null && s === hit.solid) continue;
    if (solidGap(s.shape, x, y, e.radius) < 0 - ROUNDING) return true;
  }
  return false;
}

/** The share of a push a body may take before it meets the wall of a locked ring. */
function ringShare(state: State, e: Enemy, push: Vec): number {
  const fight = state.boss;
  if (fight === null || fight.ring === null || !fight.ring.locked || fight.stage === 'dead') return 1;
  const ring = fight.ring;
  const most = Math.max(0, ring.r - e.radius);
  const px = e.pos.x - ring.x;
  const py = e.pos.y - ring.y;
  // |p + t d| = most: a t^2 + 2 b t + c = 0.
  const a = push.x * push.x + push.y * push.y;
  if (a === 0) return 1;
  const b = px * push.x + py * push.y;
  const c = px * px + py * py - most * most;
  if (c > 0 && b >= 0) return 0;
  const disc = b * b - a * c;
  if (disc < 0) return Math.min(1, -b / a);
  return Math.max(0, Math.min(1, (-b + Math.sqrt(disc)) / a));
}
