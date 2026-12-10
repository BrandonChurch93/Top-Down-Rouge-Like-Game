// A guard's post (game-plan/boss-cards/LA8-dawnreach-terrace.md l.170 to l.173, the Hierarch's Break the
// Square; kit/addenda/014-the-hierarchs-standard.md): where a called guard walks to, waits, stands and
// strikes outward from. The boss's file writes the post on the body; this file reads it, and the module's
// own walk and cards (./index.ts) keep to it.
//
// The seam (agreed with the boss's stores' agent by mail, Dec 3, 2026, 12:09 PM MT): `Enemy.post`, written
// by the boss's move on every living guard that has a post in a standing square, on every tick; deleted on
// the tick the square breaks and on a guard that has no post. The enemies' move runs before the boss's in a
// tick (src/sim/contract/steps.ts, step 6): what is read here on a tick was written on the tick before.
import type { Enemy, EnemyPost, Vec } from '../contract/index';

/**
 * A post, the contract's own (R73, `EnemyPost`): its point; `face`, the outward unit vector of its side of
 * the square (one of the four compass bearings); `clear`, false while the post lies within
 * `hierarch.post_clear_L` of the knight (l.170, "a guard whose post lies within 2 L of the knight waits
 * where it is until the post is clear").
 */
export type Post = EnemyPost;

/**
 * The post the boss gave the body (the contract's field `Enemy.post`, R73); undefined for a body in its
 * normal chase. The field is read through this one function, and never written, changed or taken off by
 * this module.
 */
export function postOf(e: Enemy): Post | undefined {
  return e.post;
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

/** A round place a walk keeps out of: its middle, and the least distance of the walker's centre from it. */
export interface Round {
  x: number;
  y: number;
  r: number;
}

/**
 * The way of a walk from `from` to `to` past a round place it keeps out of (LA8-dawnreach-terrace.md l.170,
 * the posts lie "on a square ... centred on the Hierarch" and a guard walks to its post; BALANCE-feel.md
 * l.248, the distance of two centres; the keeper's row O2428). (ux, uy) is the straight way, `d` how far it
 * is. The answer is a unit vector: the straight way where it does not lead into the place, else the way
 * that touches the place's edge on the side the straight way lies on.
 * PICK (l.170 names a walk and no way round the Hierarch; BALANCE-feel.md l.248 names the distance and a
 * "soft repulsion", which is capped under a body's gait): the walk is bent so that it needs no repulsion.
 * The side is the nearer one (the side of the middle the straight way passes on), as a body rounds a solid
 * (ENEMIES-behaviours.md l.25, "the nearer free side"); with the middle on the way itself, `side`, the
 * body's own (1 or -1). To undo: return the straight way.
 * PICK (no line of the plan speaks of a body already inside that distance, by a push or its own card): it
 * walks out and round at once, at its gait and with no leap: the deeper it stands the more of its stride
 * goes straight out, and at the edge all of it goes along the edge. To undo: the last branch.
 * A goal inside the place cannot be shut: the place is taken no wider than the goal's own distance from its
 * middle.
 */
export function wayPast(from: Vec, to: Vec, ux: number, uy: number, d: number, round: Round, side: number): Vec {
  const cx = round.x - from.x;
  const cy = round.y - from.y;
  // How far along the straight way its nearest point to the middle lies: behind the walker, or past the goal, nothing is in the way.
  const along = cx * ux + cy * uy;
  if (along <= 0 || along >= d) return { x: ux, y: uy };
  const gx = to.x - round.x;
  const gy = to.y - round.y;
  const r = Math.min(round.r, Math.sqrt(gx * gx + gy * gy));
  // Over 0: the middle lies on the side +1 of the straight way, (-uy, ux).
  const off = ux * cy - uy * cx;
  if (off >= r || off <= 0 - r) return { x: ux, y: uy };
  const far = Math.sqrt(cx * cx + cy * cy);
  // The way to the middle, and the way square to it on the side the walk passes: away from the middle's side of the straight way.
  const mx = cx / far;
  const my = cy / far;
  const turn = off > 0 ? -1 : off < 0 ? 1 : side < 0 ? -1 : 1;
  const sx = (0 - my) * turn;
  const sy = mx * turn;
  if (far >= r) {
    // Outside: the line from the walker that touches the edge.
    const sine = r / far;
    const cosine = Math.sqrt(1 - sine * sine);
    return { x: mx * cosine + sx * sine, y: my * cosine + sy * sine };
  }
  // Inside: out and round at once.
  const share = far / r;
  const out = Math.sqrt(1 - share * share);
  return { x: sx * share - mx * out, y: sy * share - my * out };
}

/**
 * Where a push that would take a walker from `from` to `to` leaves it beside a round place it keeps out of
 * (BALANCE-feel.md l.248; the keeper's row O2428): `to` itself where that is no nearer the middle than the
 * place's edge, or no nearer than the walker stood; else the point of `to`'s bearing from the middle at that
 * least distance, so that the push slides it along the place and never into it.
 * PICK (BALANCE-feel.md l.248 names a soft repulsion among enemy centres and no order between two of them;
 * ENEMIES-behaviours.md l.26, "Heavy weight pushes light weight"): the body a guard guards is the heaviest
 * of its square, so a push of the crowd gives way to it. To undo: return `to`.
 */
export function keptOut(from: Vec, to: Vec, round: Round): Vec {
  const tx = to.x - round.x;
  const ty = to.y - round.y;
  const far = Math.sqrt(tx * tx + ty * ty);
  if (far >= round.r) return to;
  const fx = from.x - round.x;
  const fy = from.y - round.y;
  const least = Math.min(round.r, Math.sqrt(fx * fx + fy * fy));
  if (far >= least) return to;
  // On the very middle no bearing is left: the push is not taken.
  if (far === 0) return from;
  return { x: round.x + (tx / far) * least, y: round.y + (ty / far) * least };
}

/**
 * How much of a push a walker may take beside a round place it keeps out of: a share from 0 to 1 of the
 * displacement, along its own line, as the clip of a push reads a solid (./clip.ts; BALANCE-build.md l.112,
 * "clip displacement along the line away from the source against terrain or arena edges"). The body stops
 * on the line where its centre comes to the place's edge; one that stands inside the edge already and is
 * pushed farther in takes nothing; a push that leads away from the middle, or passes the place by, is whole.
 * PICK (BALANCE-build.md l.112 names terrain and arena edges and no body; boss-cards/LA8-dawnreach-terrace.md
 * l.170 sets the guards round the Hierarch, never in it): for a guard with a post the body it guards clips a
 * push as a solid of the field does. To undo: return 1.
 */
export function roundShare(from: Vec, push: Vec, round: Round): number {
  const a = push.x * push.x + push.y * push.y;
  if (a === 0) return 1;
  const px = from.x - round.x;
  const py = from.y - round.y;
  const b = px * push.x + py * push.y;
  if (b >= 0) return 1;
  const stood = px * px + py * py;
  // |p + t push| = r: a t^2 + 2 b t + c = 0, the first root; standing on the edge or inside it, c is not over 0.
  const c = stood - round.r * round.r;
  if (c <= 0) return 0;
  const disc = b * b - a * c;
  if (disc <= 0) return 1;
  const t = (0 - b - Math.sqrt(disc)) / a;
  return t >= 1 ? 1 : t;
}
