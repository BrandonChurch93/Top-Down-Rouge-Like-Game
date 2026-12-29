// Break the Square: the signature of the Hierarch of the Host, the Warlord of Dawnreach Terrace (land 8).
// Its card: game-plan/boss-cards/LA8-dawnreach-terrace.md l.169 to l.175, its record DT5 l.276.
//
//   Sees    (l.170) "called guards do not run at the rider. They take posts on a square `hierarch.square_L`
//                    = 3.0 L across, centred on the Hierarch, its sides on the compass axes: two posts on
//                    each of three sides, each `hierarch.post_offset_L` = 0.75 L to either side of its
//                    side's middle (LR471 (9) point 4), front sides first, and the side away from the rider
//                    left open, shown by the gap in their shields. Every `hierarch.align_every_s` = 5.0 s
//                    the astrolabe's three rings swing into one line over 1.0 s with a rising chime, and
//                    the square re-forms in 0.6 s, turning a quarter or half turn so its open side is again
//                    away from the rider. Between alignments the square does not turn. Guards enter on the
//                    kit's entry marks (at least 2 L from the knight) and then walk to their posts at their
//                    normal gait; a guard whose post lies within 2 L of the knight waits where it is until
//                    the post is clear. A guard starts no tell while walking to a post, and a tell already
//                    running when the square re-forms finishes where it was locked ..."
//   Happens (l.171) "guards on their posts face outward and use their own attacks only outward ... If the
//                    knight comes in through the open side to within `hierarch.inside_L` = 1.5 L of the
//                    Hierarch, the square is broken: the guards leave their posts for their normal chase,
//                    the Hierarch fumbles its standard and the rings spin loose, and it stands open for
//                    `hierarch.broken_open_s` = 2.0 s (`open_bonus_boss`). A Mace Reave whose tell is
//                    already running finishes as marked. Once per loop; the square forms again at the next
//                    call."
//   Can do  (l.172) "watch the rings. Right after an alignment, ride round to the open side, out of the
//                    guards' reach, and get in before the next one. The square is a door that only moves on
//                    the chime."
//   Never   (l.173) "the square never turns between alignments, a guard on a post never turns inward, and
//                    the open side is never inside a live mark when the square re-forms."
//   Stronger (l.175) "The square still aligns every 5.0 s."
//   Record  (DT5, l.276) "our shield is a shape on the floor with a visible door and a visible clock, beaten
//                    by riding, not by damage".
//
// RULED (kit/addenda/014-the-hierarchs-standard.md, Dec 3, 2026; rules 1 to 4, 8 and 10 are this file's):
// built to the letter, "centred on the Hierarch" and the kit's hang-back put the square's open side beyond
// the ring's wall. A fight of the Hierarch has one place for its standard, found once, when the ring locks
// (`begin`: standardPlace): the ring's middle where the square about it stands `way_out_clear_L` inside the
// wall and clear of every solid (standardFits), else the nearest place that does, else none. A square that a
// call forms is laid about that place, not about the body, and stays there: its posts, its sides, the choice
// of the open side, whether the knight is inside and his way in are measured about it. `hierarch.inside_L`
// is measured as built, from the Hierarch's middle. Where no place passes, no square is laid in that fight.
// The role's part (rules 5, 7, 9: the walk to the place, the standing on it, the banner's place) is
// warlord.ts's, which asks the place of this file once (`place`).
//
// What it gives the role (warlord.ts, WarlordSeams `begin`, `place`, `tick`, `called`, `staggers`): the
// standard's place, and the word that the square is broken. The role stands open that long and takes its
// loop up again; a Mace Reave under way is played out first.
//
// Its state is the standard's place (`place`) and the square about it, a shape on the floor that no weapon
// beats: whether it stands (`formed`), its open
// side (`open`: 0 north, then clockwise as the player sees it), the astrolabe's clock (`next`, the tick the
// rings next begin to swing; `align`, the swing under way; `reform`, the tick the guards' walk to the turned
// posts is over), the posts with the guard of each, where the knight is by it (`within`, `through`) and the
// loop it was last broken in. The square, its door and its clock are neutral: no hazard, nothing among the
// fight's marks. The picture and the guards read them from here (fight.own['warlord.la8']).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE GUARDS' SEAM (addendum 014, rule 10 "The guards' part is built as the card writes it"; the lead's pick
// of Dec 3, 2026, 12:03 PM MT; agreed with the enemies' builder by mail, its word received at 12:08 PM MT):
// - Here: the posts. Each living guard that has a post in a standing square carries it on its own body
//   (`post`: its place, the outward step of its side, whether it is clear), written on every tick of the
//   square and taken off on the tick the square breaks, the tick its last guard is dead, and from a guard
//   that has no post (laySeam). This file reads no guard but whether it lives, moves none, and writes no
//   other word of one.
// - The enemies' module (l.170, l.171): a guard with a post walks to it at its own gait, waits where it is
//   while the post is not clear, starts no tell on the way, stands on it facing outward and strikes only
//   outward; with no post it chases as the kit's. It reads the post in enemies.move, which the loop calls
//   before boss.move in the same step (contract/steps.ts, step 6): what is written on one tick is read on
//   the next.
// - A post is a place a ground body may stand on, as far as solids go: it lies on the square's outline, and
//   the standard's place passed rule 2 (no solid's edge, wall of the map or wall of the ring nearer the
//   outline than `way_out_clear_L`). The other guards, the Hierarch and the knight are not counted.
//
// WAITS:
// - `hierarch.align_s`, `hierarch.reform_s` (l.170 "over 1.0 s", "in 0.6 s") and `hierarch.post_clear_L`
//   (l.170 "within 2 L of the knight"): three numbers the card writes with no name. They wait no more: the
//   data names them since its DV16 (main 4d7e88cd). On a data set with no `align_s` or no `reform_s` the rings
//   never swing and the square never turns; with no `post_clear_L` no post waits for the knight to clear it.
import { cos, hypot } from '../../core/math';
import type { AnyShape, BossFight, BossRing, Bounds, Ctx, Enemy, HazardShape, Json, Solid, SolidShape, State, Tick, Vec } from '../contract/index';
import { isHoled, leftOf, rightOf, solidGap, solidsOf, touchesHoled } from '../contract/index';
import { sayMoment } from './beats';
import { dist, laySignOwn, namedOrNull, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const BREAK_THE_SQUARE_KEY = 'warlord.la8';

/** A square's sides, and how many of them lie between a side and the one across from it: no measure of the game. */
const SIDES = 4;
const ACROSS = SIDES / 2;

/** The aim to the north on the state's ground, where y grows down the screen (contract/ground.ts). */
const NORTH = leftOf(0);

export type Post = {
  /** The id of the guard whose post it is; -1 while no guard has it. */
  guard: number;
  x: number;
  y: number;
  /** The way a guard on it faces: outward (l.171). */
  face: number;
  /** The same way as a step of length one: one of the four compass steps, each part whole (outOf). */
  out: Vec;
  /** False while the post lies within `hierarch.post_clear_L` of the knight: its guard waits where it is (l.170). */
  clear: boolean;
};

export type SquareOwn = {
  /**
   * The standard's place (addendum 014, rule 1): found once, when the ring locks, and held to the fight's
   * end. Null where no place in the ring passes rule 2's test: no square is laid in that fight (rule 4).
   */
  place: { x: number; y: number } | null;
  /** True from the call that formed the square to its breaking (l.171). */
  formed: boolean;
  /** The open side: 0 north, 1 east, 2 south, 3 west. */
  open: number;
  /** The tick the astrolabe's rings next begin to swing into line. */
  next: Tick;
  /** The swing under way: from its first tick to the tick the rings stand in line; null between swings. */
  align: { from: Tick; until: Tick } | null;
  /** The tick the guards' walk to the turned posts is over (l.170 "re-forms in 0.6 s"); 0 before the first turn. */
  reform: Tick;
  /** How many times the square has turned in this fight. */
  turns: number;
  /** The posts, front side first; empty while no square stands. */
  posts: Post[];
  /** True while the knight is inside the square. */
  within: boolean;
  /** True while he is inside and came in through the side that was open. */
  through: boolean;
  /** True from the breaking to the stand it earns. */
  owed: boolean;
  /** The loop of its last breaking; -1 before the first. */
  broke: number;
  /** The posts release before the earned stand if a Reave is locked. */
  brokeAt?: Tick;
};

export function squareOwn(fight: BossFight): SquareOwn {
  return signOwn<SquareOwn>(fight, BREAK_THE_SQUARE_KEY);
}

/** The outward aim of a side: north, and a quarter turn with the clock for each side on. */
function aimOf(side: number): number {
  let aim = NORTH;
  for (let i = 0; i < side; i++) aim = rightOf(aim);
  return aim;
}

/**
 * The step of length one out of a side. The sides lie on the compass axes (l.170), so each part of it is
 * whole: nought or one, to or fro.
 */
function outOf(side: number): Vec {
  const u = unitOf(aimOf(side));
  return { x: Math.round(u.x) + 0, y: Math.round(u.y) + 0 };
}

/** The step of length one along a side, with the clock as the player sees it. */
function alongOf(side: number): Vec {
  return outOf((side + 1) % SIDES);
}

/**
 * True when a mark holds a place. Every shape of the contract, the box among them (contract 3, H1: a
 * hazard's shape takes the box in the contract's next cut, src/sim/contract/types.ts, AnyShape).
 */
function holds(shape: AnyShape, p: Vec): boolean {
  switch (shape.kind) {
    case 'box': {
      // The contract's box (types.ts, BoxShape): a middle, the HALF length along its long side as a
      // vector, the HALF width across. A place is in it when it lies within both halves.
      // PICK (src/sim/contract/types.ts l.620 to l.624 give the box its corners by the unit normal of
      // its half vector and say nothing of a box with no length): it has no direction, so it holds its
      // own middle and nothing else. The rider's reader reads it so too (src/sim/rider/geometry.ts
      // l.70, boxTouchesRider: a point). To undo: the one line under this comment.
      const long = hypot(shape.hx, shape.hy);
      if (long === 0) return p.x === shape.x && p.y === shape.y;
      const dx = p.x - shape.x;
      const dy = p.y - shape.y;
      const along = (dx * shape.hx + dy * shape.hy) / long;
      const across = (dy * shape.hx - dx * shape.hy) / long;
      return Math.abs(along) <= long && Math.abs(across) <= shape.w;
    }
    case 'circle':
      return hypot(p.x - shape.x, p.y - shape.y) <= shape.r;
    case 'ring': {
      const d = hypot(p.x - shape.x, p.y - shape.y);
      return d >= shape.rInner && d <= shape.rOuter;
    }
    case 'sector': {
      const d = hypot(p.x - shape.x, p.y - shape.y);
      if (d < shape.rInner || d > shape.rOuter) return false;
      const u = unitOf(shape.dir);
      return d === 0 || ((p.x - shape.x) * u.x + (p.y - shape.y) * u.y) / d >= cos(shape.halfAngle);
    }
    case 'capsule': {
      const ax = shape.x1 - shape.x0;
      const ay = shape.y1 - shape.y0;
      const len = ax * ax + ay * ay;
      const t = len > 0 ? Math.min(1, Math.max(0, ((p.x - shape.x0) * ax + (p.y - shape.y0) * ay) / len)) : 0;
      return hypot(p.x - (shape.x0 + ax * t), p.y - (shape.y0 + ay * t)) <= shape.r;
    }
  }
}

/**
 * True when a hazard's shape holds a place: "does this place hurt". A shape with a hole (contract 3C,
 * src/sim/contract/types.ts, HoledShape) holds it where its whole does and the place does not lie in the
 * hole: the hole is tested, not filled (shapes.ts, touchesHoled). A place is a point: it has no radius.
 */
function hurts(shape: HazardShape, p: Vec): boolean {
  return isHoled(shape) ? touchesHoled(shape, p.x, p.y, 0, (whole) => holds(whole, p)) : holds(shape, p);
}

/** The two ends and the middle of a side of the square about `c`. */
function sidePlaces(c: Vec, half: number, side: number): Vec[] {
  const n = outOf(side);
  const t = alongOf(side);
  const mid = { x: c.x + n.x * half, y: c.y + n.y * half };
  return [{ x: mid.x - t.x * half, y: mid.y - t.y * half }, mid, { x: mid.x + t.x * half, y: mid.y + t.y * half }];
}

/**
 * True when a side lies in a live mark: at its middle or at either end (l.173).
 * A hazard whose effect is 'none' is no live mark (the lead's ruling of Dec 5, 2026, 9:09 AM MT, by l.173 and
 * the contract's words on `Hazard.effect`, src/sim/contract/types.ts: 'none' is "a mark on the ground only",
 * it "never hurts" and "is no danger mark"): an elite's aura ring is live for its Strike and hurts nobody.
 * A slow patch and a solid's ground go on holding the side, as in the enemies' clearAt.
 */
function inLiveMark(state: State, c: Vec, half: number, side: number): boolean {
  const places = sidePlaces(c, half, side);
  return state.hazards.some((h) => h.phase === 'live' && h.effect !== 'none' && places.some((p) => hurts(h.shape, p)));
}

/**
 * The sides in the order of how far each faces away from the knight, the farthest first (l.170 "the side
 * away from the rider").
 * PICK (l.170 names no rule between two sides that face equally away, a knight on the square's diagonal):
 * the side that is open now before another; then the first round the compass from north.
 */
function awaySides(c: Vec, rider: Vec, now: number): number[] {
  const d = dist(c, rider);
  const u = d > 0 ? { x: (rider.x - c.x) / d, y: (rider.y - c.y) / d } : { x: 0, y: 0 };
  const facing = (side: number): number => {
    const n = outOf(side);
    return n.x * u.x + n.y * u.y;
  };
  const sides = Array.from({ length: SIDES }, (_, i) => i);
  // A side that faces the knight less faces away from him more. The sort is stable: equals keep their order.
  return [now, ...sides.filter((s) => s !== now)].sort((a, b) => facing(a) - facing(b));
}

/**
 * The posts of the square about `c` with `open` its open side (l.170): two on each of the three other
 * sides, `hierarch.post_offset_L` to either side of its side's middle, each facing outward (l.171).
 * PICK (l.170 "front sides first" names no order of the three): the side across from the open one, which
 * faces the knight, then the side a quarter turn with the clock from it, then the last; on a side the post
 * against the clock first. The guards take them in the order they were called.
 */
function postsOf(ctx: Ctx, c: Vec, open: number, guards: readonly { id: number }[], rider: Vec): Post[] {
  const half = ctx.data.number('hierarch.square_L') / 2;
  const off = ctx.data.number('hierarch.post_offset_L');
  const clearL = namedOrNull(ctx.data, 'hierarch.post_clear_L');
  const posts: Post[] = [];
  for (const turn of [ACROSS, ACROSS + 1, ACROSS - 1]) {
    const side = (open + turn) % SIDES;
    const face = aimOf(side);
    const n = outOf(side);
    const t = alongOf(side);
    for (const along of [-off, off]) {
      const x = c.x + n.x * half + t.x * along + 0;
      const y = c.y + n.y * half + t.y * along + 0;
      posts.push({ guard: guards[posts.length]?.id ?? -1, x, y, face, out: { x: n.x, y: n.y }, clear: clearL === null || dist({ x, y }, rider) > clearL });
    }
  }
  return posts;
}

/**
 * The guards this Warlord called whose bodies stand, in the order they were called. The role's own bag
 * forgets a fallen guard after this signature is asked on a tick, so the bodies are read here.
 */
function standingGuards(state: State, fight: BossFight): { id: number }[] {
  return warlordOwn(fight).guards.filter((g) => state.enemies.some((e) => e.id === g.id && !e.gone));
}

/**
 * The post a guard carries on its own body for the enemies' module (THE GUARDS' SEAM above): the place it
 * walks to and stands on, the outward step of its side (one of the four compass steps, each part a whole
 * nought or one, to or fro, and never a nought with a sign), and whether the post is clear of the knight.
 * The word is the contract's: Enemy.post, an EnemyPost (R73; src/sim/contract/types.ts, post.ts).
 */

/**
 * The guards' seam, written: each body whose id a post names carries that post (a post names living guards
 * only: postsOf is handed standingGuards); every other body carries none. With no post in the list (the square broken, its last guard dead) every post is taken off.
 * Only this file writes the word, and one boss fights at a time, so a post on a body is this square's.
 */
function laySeam(state: State, posts: readonly Post[]): void {
  for (const e of state.enemies) {
    const post = posts.find((p) => p.guard === e.id);
    if (post === undefined) {
      if (e.post !== undefined) delete e.post;
      continue;
    }
    e.post = { x: post.x, y: post.y, face: { x: post.out.x, y: post.out.y }, clear: post.clear };
  }
}

/** True when a place lies inside the square about `c`, its edge counted in. */
function inSquare(c: Vec, half: number, p: Vec): boolean {
  return Math.abs(p.x - c.x) <= half && Math.abs(p.y - c.y) <= half;
}

/** True when the stride from `from` (outside the square) to `to` crosses the line of a side between that side's two ends. */
function crossesSide(c: Vec, half: number, side: number, from: Vec, to: Vec): boolean {
  const n = outOf(side);
  const t = alongOf(side);
  const out0 = (from.x - c.x) * n.x + (from.y - c.y) * n.y - half;
  const out1 = (to.x - c.x) * n.x + (to.y - c.y) * n.y - half;
  if (out0 <= 0 || out1 > 0) return false;
  const k = out0 / (out0 - out1);
  const along = (from.x + (to.x - from.x) * k - c.x) * t.x + (from.y + (to.y - from.y) * k - c.y) * t.y;
  return Math.abs(along) <= half;
}

/** How far a place lies out of the square about `c`: nought inside it and on its outline. */
function outOfSquare(c: Vec, half: number, x: number, y: number): number {
  return hypot(Math.max(Math.abs(x - c.x) - half, 0), Math.max(Math.abs(y - c.y) - half, 0));
}

/** True when the straight line from (ax, ay) to (bx, by) has a point inside the square about `c` or on its outline. */
function crossesSquare(c: Vec, half: number, ax: number, ay: number, bx: number, by: number): boolean {
  // The part of the line between the square's two pairs of sides: from `from` to `to` of its length, 0 to 1.
  let from = 0;
  let to = 1;
  // Between the west side and the east.
  const dx = bx - ax;
  if (dx === 0) {
    if (Math.abs(ax - c.x) > half) return false;
  } else {
    const t0 = (c.x - half - ax) / dx;
    const t1 = (c.x + half - ax) / dx;
    from = Math.max(from, Math.min(t0, t1));
    to = Math.min(to, Math.max(t0, t1));
    if (from > to) return false;
  }
  // Between the north side and the south.
  const dy = by - ay;
  if (dy === 0) {
    if (Math.abs(ay - c.y) > half) return false;
  } else {
    const t0 = (c.y - half - ay) / dy;
    const t1 = (c.y + half - ay) / dy;
    from = Math.max(from, Math.min(t0, t1));
    to = Math.min(to, Math.max(t0, t1));
    if (from > to) return false;
  }
  return true;
}

/**
 * The gap from a solid's edge to the square about `c`, the square's inside counted as the square: nought
 * where they touch, under nought where any part of the solid lies in it (addendum 014, rule 2 "no solid has
 * any part inside the square or nearer its outline than `way_out_clear_L`").
 * A solid is a round body about a spine (a circle's spine is its middle; contract/solids.ts). Where the
 * spine does not cross the square, the two are nearest at an end of the spine or at a corner of the square:
 * both are tried and the least is kept. A corner's gap is the contract's own measure (solidGap).
 */
function gapToSquare(shape: SolidShape, c: Vec, half: number): number {
  const hx = shape.kind === 'capsule' ? shape.hx : 0;
  const hy = shape.kind === 'capsule' ? shape.hy : 0;
  const ax = shape.x - hx;
  const ay = shape.y - hy;
  const bx = shape.x + hx;
  const by = shape.y + hy;
  if (crossesSquare(c, half, ax, ay, bx, by)) return 0 - shape.r;
  return Math.min(
    Math.min(outOfSquare(c, half, ax, ay), outOfSquare(c, half, bx, by)) - shape.r,
    solidGap(shape, c.x - half, c.y - half), solidGap(shape, c.x + half, c.y - half),
    solidGap(shape, c.x - half, c.y + half), solidGap(shape, c.x + half, c.y + half),
  );
}

/**
 * The test of a place for the standard (addendum 014, rule 2): the square of `hierarch.square_L` about it,
 * its sides on the compass axes, has every point of its outline inside the ring `way_out_clear_L` or more
 * from the ring's wall, and no solid has any part inside the square or nearer its outline than that. A
 * solid is what stops a ground body: a solid prop (`solids`) or a wall of the map (`bounds`). The guards'
 * bodies are no solids and are not asked for.
 * The outline's points farthest from the ring's middle are the square's corners, so the four of them
 * answer for the whole outline. A wall of the map is a straight line along an axis, so the square's side
 * toward it answers for it.
 */
export function standardFits(ctx: Ctx, ring: BossRing, solids: readonly Solid[], bounds: Bounds | null, c: Vec): boolean {
  return fitsWith(ring, solids, bounds, c, ctx.data.number('hierarch.square_L') / 2, ctx.data.number('way_out_clear_L'));
}

/** standardFits with the square's half and the width read once: the search asks it of many places. */
function fitsWith(ring: BossRing, solids: readonly Solid[], bounds: Bounds | null, c: Vec, half: number, clear: number): boolean {
  const inner = ring.r - clear;
  const west = c.x - half - ring.x;
  const east = c.x + half - ring.x;
  const north = c.y - half - ring.y;
  const south = c.y + half - ring.y;
  if (hypot(west, north) > inner || hypot(east, north) > inner || hypot(west, south) > inner || hypot(east, south) > inner) return false;
  if (bounds !== null) {
    if (bounds.x0 !== null && c.x - half - bounds.x0 < clear) return false;
    if (bounds.x1 !== null && bounds.x1 - (c.x + half) < clear) return false;
    if (bounds.y0 !== null && c.y - half - bounds.y0 < clear) return false;
    if (bounds.y1 !== null && bounds.y1 - (c.y + half) < clear) return false;
  }
  // A solid is measured only where it could be too near: one whose every part lies beyond the circle
  // through the square's corners by the width or more is clear of the whole square.
  const corner = hypot(half, half);
  for (const solid of solids) {
    const shape = solid.shape;
    const reach = shape.r + (shape.kind === 'capsule' ? hypot(shape.hx, shape.hy) : 0);
    if (hypot(shape.x - c.x, shape.y - c.y) - reach - corner >= clear) continue;
    if (gapToSquare(shape, c, half) < clear) return false;
  }
  return true;
}

/**
 * The step of the search for the standard's place, in L: the Hierarch's own stride of one tick at Slow, its
 * gait (LA8-dawnreach-terrace.md l.154; `speed_slow` of `knight_ride_speed_L_s`, over the rules' ticks a
 * second). Read from the data; no length is typed.
 */
export function standardStep(ctx: Ctx): number {
  return (ctx.data.number('speed_slow') * ctx.data.number('knight_ride_speed_L_s')) / ctx.data.stepHz;
}

/**
 * The standard's place in a ring (addendum 014, rule 1): the ring's middle where it passes rule 2's test
 * (standardFits), else the place nearest the middle that passes; null where none passes (rule 4).
 * PICK (rule 1 "How the nearest is sought is the Builder's pick, logged with its step; the same ring on the
 * same field gives the same place every time"): the places looked at are those of a net laid about the
 * ring's middle along the compass axes, one step (standardStep) from each to the next. They are taken in
 * the order of how far each lies from the middle, the nearest first, and the first that passes is the
 * place. Of two as far, the more northern; of two as far and as far north, the more western. The order is
 * reckoned in whole steps, so no rounding of a length decides it, and it reads nothing but the ring, the
 * solids and the data: the same ring on the same field gives the same place.
 * How the order is made: the net is taken ring by ring outward, each ring one step wide and sorted by
 * itself, so a place found near the middle costs only the rings up to it (the lock is one tick of the
 * fight, and the whole net is tens of thousands of places).
 * Why that step: a place nearer than one stride of the body that walks to it could not be told from it on
 * the ground, and the square of a place the net misses lies less than a step from one it holds.
 * What it costs: a place that passes only between the net's places (ground narrower than a step) is not
 * found; such a fight has no square (rule 4). To undo: another length in standardStep.
 * How far the net reaches: the square's corner farthest from the ring's middle must lie `way_out_clear_L`
 * inside the wall. A square that stands straight out along a compass axis reaches farthest so (out along
 * a diagonal its one corner meets the wall sooner), and there its two outer corners lie the square's half
 * to either side of the axis; no place farther than that is looked at.
 */
export function standardPlace(ctx: Ctx, ring: BossRing, solids: readonly Solid[], bounds: Bounds | null): Vec | null {
  const half = ctx.data.number('hierarch.square_L') / 2;
  const clear = ctx.data.number('way_out_clear_L');
  const middle = { x: ring.x, y: ring.y };
  if (fitsWith(ring, solids, bounds, middle, half, clear)) return middle;
  const inner = ring.r - clear;
  const room = inner * inner - (half * half + half * half);
  if (!(room > 0)) return null;
  const step = standardStep(ctx);
  const most = Math.floor((Math.sqrt(inner * inner - half * half) - half) / step);
  const across = most + most + 1;
  const c = { x: ring.x, y: ring.y };
  // Ring by ring outward, each one step wide: the places farther than `out - 1` steps and no farther than
  // `out`. Every place of a ring lies nearer than every place of the next, so the first that passes in a
  // ring, taken in the PICK's order, is the nearest of all, and no ring beyond it is ever laid.
  for (let out = 1; out <= most; out++) {
    const keys: number[] = [];
    for (let j = -out; j <= out; j++) {
      // In this row: the columns i with (out - 1)^2 < i^2 + j^2 <= out^2, found in whole numbers.
      const over = out * out - j * j;
      const under = (out - 1) * (out - 1) - j * j;
      let last = Math.floor(Math.sqrt(over));
      while (last * last > over) last -= 1;
      while ((last + 1) * (last + 1) <= over) last += 1;
      let first = under < 0 ? 0 : Math.floor(Math.sqrt(under)) + 1;
      while (first > 0 && (first - 1) * (first - 1) > under) first -= 1;
      while (first * first <= under) first += 1;
      for (let i = first; i <= last; i++) {
        // One whole number a place: how far (in steps, squared), then how far north, then how far west.
        const far = i * i + j * j;
        if (i > 0) keys.push((far * across + (j + most)) * across + (most - i));
        keys.push((far * across + (j + most)) * across + (most + i));
      }
    }
    keys.sort((p, q) => p - q);
    for (const key of keys) {
      c.x = ring.x + ((key % across) - most) * step;
      c.y = ring.y + ((Math.floor(key / across) % across) - most) * step;
      if (fitsWith(ring, solids, bounds, c, half, clear)) return { x: c.x, y: c.y };
    }
  }
  return null;
}

/**
 * The solids rule 2 asks of at the ring's lock: every solid that blocks whose edge lies within the ring,
 * through the field's own reader of a place where the field has one (field.solidsNear; a cleared prop is
 * left out), else the state's list (solidsOf), as the ring's own spot is found (index.ts, lockSpot). A
 * solid whose edge lies outside the wall is farther than `way_out_clear_L` from every square that passes.
 */
function solidsIn(state: State, ctx: Ctx, ring: BossRing): readonly Solid[] {
  return ctx.modules.field.solidsNear?.(state, ctx, { x: ring.x, y: ring.y }, ring.r) ?? solidsOf(state);
}

/** Break the Square, for the Warlord's role: `warlord(frame, [breakTheSquare()])`. */
/** The astrolabe's rings turn: the first tick of a stretch between two alignments (the cue B393; the PICK at `begin`). */
function turning(ctx: Ctx, body: Enemy): void {
  sayMoment(ctx, body, 'B393');
}

export function breakTheSquare(): Signature<WarlordSeams> {
  return {
    land: 8,
    role: 'Warlord',
    name: 'Break the Square',
    key: BREAK_THE_SQUARE_KEY,
    seams: {
      /**
       * PICK (l.170 "Every `hierarch.align_every_s`" names no first moment): the astrolabe's clock runs from
       * the fight's first tick, so the rings first begin to swing one such time after it, and then from
       * each swing's first tick to the next's.
       */
      begin(state, ctx, fight, body) {
        // "astrolabe_tick ... while it stands or paces between alignments: the three rings turning, the
        // clock of Break the Square. PROPOSAL: a loop" (the cue B393; the data holds it as a sound played
        // once, `loop` "one-shot").
        // PICK (the cue names a stretch of time and the data no loop for it): it is said once on the first
        // tick of each stretch between two alignments: here, as the astrolabe's clock starts, and at `tick`
        // on the tick the rings stand in line. Played once it ticks at the stretch's start; should the
        // data make it a loop, this is the loop's start and the alignment's chime (B394) its end. Off with
        // the astrolabe (a data set that names no time of the swing or of the re-form).
        // To undo: the two calls.
        if (namedOrNull(ctx.data, 'hierarch.align_s') !== null && namedOrNull(ctx.data, 'hierarch.reform_s') !== null) turning(ctx, body);
        // Addendum 014, rule 1: the standard's place, found here once, at the ring's lock, and never again.
        const ring = fight.ring;
        const place = ring === null ? null : standardPlace(ctx, ring, solidsIn(state, ctx, ring), state.field.bounds ?? null);
        // The contract's word for it (types.ts, BossFight.standard; the lead's row R226, the keeper's O698):
        // the place's two numbers, or null where none passes (rule 4), written on the fight here and nowhere
        // else, so that a reader outside this file (the bed's line of rule 4, the standard's painter) need
        // not reach into this module's own bag. Numbers of its own: the bag's place below is another object.
        // To undo: the line (the role and the square read the bag, never this).
        fight.standard = place === null ? null : { x: place.x, y: place.y };
        const own: SquareOwn & Record<string, Json> = {
          place: place === null ? null : { x: place.x, y: place.y },
          formed: false, open: 0, next: state.clock.tick + ctx.ticks(ctx.data.number('hierarch.align_every_s')),
          align: null, reform: 0, turns: 0, posts: [], within: false, through: false, owed: false, broke: -1,
        };
        laySignOwn(fight, BREAK_THE_SQUARE_KEY, own);
      },

      /**
       * Addendum 014, rule 1, for the role (warlord.ts, WarlordSeams `place`, asked once, right after
       * `begin`): the one place of this Hierarch's standard for the whole fight, as `begin` found it. Null
       * where none passes (rule 4): the role then moves and fights as the kit's Warlord.
       */
      place(_state, _ctx, fight) {
        const at = squareOwn(fight).place;
        return at === null ? null : { x: at.x, y: at.y };
      },

      /**
       * Sees (l.170): the guards of a Call to Arms have stepped out and the square forms, its open side
       * away from the knight. It lays no ground.
       * RULED (addendum 014, rules 4 and 8): it forms about the standard's place, and the side away from
       * the knight is reckoned from that place; in a fight with no place no call forms a square.
       * PICK (l.171 "the square forms again at the next call"): a call forms a square only where none
       * stands; a standing square is not turned by a call (l.173 "never turns between alignments").
       * PICK (l.173 speaks of the re-form only): a square that forms takes the side most away from the
       * knight that lies in no live mark, and that side whatever lies on it if all four do.
       * PICK (l.170 "called guards ... take posts on a square"; DT5 "a visible door"): the guards are the
       * square. A call that brought no guard forms none, and a square whose last guard is dead stands no
       * longer: it has no door to see, and it forms again at the next call.
       */
      called(state, ctx, fight) {
        const own = squareOwn(fight);
        const guards = standingGuards(state, fight);
        const place = own.place;
        if (place === null || guards.length === 0) return null;
        if (!own.formed) {
          const half = ctx.data.number('hierarch.square_L') / 2;
          const sides = awaySides(place, state.rider.pos, own.open);
          own.open = sides.find((s) => !inLiveMark(state, place, half, s)) ?? sides[0]!;
          own.formed = true;
          own.within = inSquare(place, half, state.rider.pos);
          own.through = false;
        }
        // Replacements need their posts before enemies.move, or they chase once even for a blocked post.
        own.posts = postsOf(ctx, place, own.open, guards, state.rider.pos);
        laySeam(state, own.posts);
        return null;
      },

      /**
       * Sees (l.170) and Never (l.173): the astrolabe's clock, the square's turn when the rings stand in
       * line, the posts about the standard's place, and the knight's way in.
       * PICK (addendum 014, rule 4, "no square is laid in that fight", names no fate of the astrolabe):
       * its rings swing on their clock as in every fight of the Hierarch, and turn nothing. The clock is
       * the body's own ornament and lays nothing; a fight with no place differs from the kit's Warlord in
       * nothing a rule of the game reads.
       * PICK (l.170 "swing into one line over 1.0 s ... and the square re-forms in 0.6 s"): the open side is
       * chosen on the tick the rings stand in line, against where the knight is then, and it is the open
       * side from that tick; the 0.6 s after it are the guards' walk to the turned posts.
       * PICK (l.173 "the open side is never inside a live mark when the square re-forms" names no fate of
       * such an alignment): the square keeps the side it has and does not turn at that chime.
       * PICK (l.171 "comes in through the open side"): his stride from outside the square to inside it
       * crosses the open side's line between that side's two ends. A knight the square forms round, and one
       * who came in by another side, has not come in through it until he rides out and in again; one who
       * came in through the side that was open then keeps that when the square turns about him.
       * PICK (l.171 "to within `hierarch.inside_L` ... of the Hierarch"): the knight's middle from the
       * Hierarch's middle, that far or nearer.
       * RULED (addendum 014, rule 8; it was a PICK here, "about its middle where it stands on this tick;
       * the square goes with it"): the square lies about the standard's place and stays there, wherever
       * the Hierarch stands; only `hierarch.inside_L` is measured from the Hierarch's own middle.
       */
      tick(state, ctx, fight, body) {
        const own = squareOwn(fight);
        const role = warlordOwn(fight);
        const tick = state.clock.tick;
        const half = ctx.data.number('hierarch.square_L') / 2;
        const rider = state.rider.pos;
        const place = own.place;
        // The astrolabe (l.170): off while the data names no time of the swing or of the re-form.
        const alignS = namedOrNull(ctx.data, 'hierarch.align_s');
        const reformS = namedOrNull(ctx.data, 'hierarch.reform_s');
        if (alignS !== null && reformS !== null) {
          if (own.align === null && tick >= own.next) {
            own.align = { from: tick, until: tick + ctx.ticks(alignS) };
            own.next = tick + ctx.ticks(ctx.data.number('hierarch.align_every_s'));
            // "astrolabe_align_chime ... every 5.0 s, while the three rings swing into one line over 1.0 s"
            // (the cue B394): the first tick of the swing.
            sayMoment(ctx, body, 'B394');
          }
          if (own.align !== null && tick >= own.align.until) {
            own.align = null;
            // The rings stand in line: the next stretch between alignments begins (the cue B393, at `begin`).
            turning(ctx, body);
            const to = place === null ? own.open : awaySides(place, rider, own.open)[0]!;
            if (place !== null && own.formed && to !== own.open && !inLiveMark(state, place, half, to)) {
              own.open = to;
              own.turns += 1;
              own.reform = tick + ctx.ticks(reformS);
              // "square_reform_stamp ... right after each alignment chime, while the guards on their posts
              // turn the square (0.6 s)" (the cue B395).
              // PICK (the cue's "each alignment" against l.173, a square that "never turns between
              // alignments" and keeps its side where the side away lies in a live mark, and against a
              // fight with no square): the stamp is the guards' turn, so it is said where the square
              // turns and at no alignment that turns nothing. To undo: the call, moved out of this branch.
              sayMoment(ctx, body, 'B395');
            }
          }
        }
        // The guards are the square (the PICK at `called`): with its last guard dead it stands no longer.
        const guards = standingGuards(state, fight);
        if (own.formed && guards.length === 0) {
          own.formed = false;
          own.posts = [];
          own.within = false;
          own.through = false;
          laySeam(state, own.posts);
        }
        if (!own.formed || place === null) return;
        own.posts = postsOf(ctx, place, own.open, guards, rider);
        // The knight's stride of this tick.
        const within = inSquare(place, half, rider);
        if (within && !own.within) own.through = crossesSide(place, half, own.open, state.rider.prev, rider);
        if (!within) own.through = false;
        own.within = within;
        // Happens (l.171): the square is broken, once per loop. The guards' posts are given up.
        if (own.through && own.broke !== role.loop && dist(rider, body.pos) <= ctx.data.number('hierarch.inside_L')) {
          own.formed = false;
          own.posts = [];
          own.within = false;
          own.through = false;
          own.owed = true;
          own.broke = role.loop;
          own.brokeAt = tick;
          // "square_break_clatter; signature or counter moment: Break the Square" (the cue B397).
          // PICK (the breaking and the Hierarch's stand may lie apart: a Mace Reave under way is played
          // out first, l.171): it is said on the tick the square breaks and the guards give up their
          // posts, not at the stand. To undo: say it in `staggers`.
          sayMoment(ctx, body, 'B397');
        }
        // The guards' seam: each living guard carries its post of this tick; a broken square leaves none.
        laySeam(state, own.posts);
      },

      /**
       * Happens (l.171): the Hierarch fumbles its standard and stands open for `hierarch.broken_open_s`.
       * "A Mace Reave whose tell is already running finishes as marked": while its tell runs no answer is
       * given, the role asks at no strike, and the stand comes on the first tick after the Reave's strike.
       * PICK (l.171 names no fate of a square broken in the loop's own opening, where the role asks for no
       * stagger): the stand is owed and comes when that opening is over.
       */
      staggers(_state, ctx, fight) {
        const own = squareOwn(fight);
        const role = warlordOwn(fight);
        if (!own.owed || (role.attack === 'reave' && role.phase === 'tell')) return null;
        own.owed = false;
        return { openS: ctx.data.number('hierarch.broken_open_s') };
      },
    },
  };
}
