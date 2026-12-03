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
// What it gives the role (warlord.ts, WarlordSeams `begin`, `tick`, `called`, `staggers`): the word that the
// square is broken. The role stands open that long and takes its loop up again; a Mace Reave under way is
// played out first.
//
// Its state is the square, a shape on the floor that no weapon beats: whether it stands (`formed`), its open
// side (`open`: 0 north, then clockwise as the player sees it), the astrolabe's clock (`next`, the tick the
// rings next begin to swing; `align`, the swing under way; `reform`, the tick the guards' walk to the turned
// posts is over), the posts with the guard of each, where the knight is by it (`within`, `through`) and the
// loop it was last broken in. The square, its door and its clock are neutral: no hazard, nothing among the
// fight's marks. The picture and the guards read them from here (fight.own['warlord.la8']).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - The guards' own part (l.170, l.171: they walk to their posts, wait while a post is not clear, start no
//   tell on the way, face outward and strike only outward on a post, leave for their chase when the square
//   is broken): the enemies' module moves a guard and reads no state of a role yet (CONTRACT 3; warlord.ts
//   writes nothing on a guard either). Each post here names its guard, its place, its facing and whether it
//   is clear, for that module to read. Until it does, the guards chase as the kit's.
// - `hierarch.align_s`, `hierarch.reform_s` (l.170 "over 1.0 s", "in 0.6 s") and `hierarch.post_clear_L`
//   (l.170 "within 2 L of the knight"): three numbers the card writes with no name. They wait no more: the
//   data names them since its DV16 (main 4d7e88cd). On a data set with no `align_s` or no `reform_s` the rings
//   never swing and the square never turns; with no `post_clear_L` no post waits for the knight to clear it.
import { cos, hypot } from '../../core/math';
import type { AnyShape, BossFight, Ctx, Json, State, Tick, Vec } from '../contract/index';
import { leftOf, rightOf } from '../contract/index';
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
  /** False while the post lies within `hierarch.post_clear_L` of the knight: its guard waits where it is (l.170). */
  clear: boolean;
};

export type SquareOwn = {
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

/** The two ends and the middle of a side of the square about `c`. */
function sidePlaces(c: Vec, half: number, side: number): Vec[] {
  const n = outOf(side);
  const t = alongOf(side);
  const mid = { x: c.x + n.x * half, y: c.y + n.y * half };
  return [{ x: mid.x - t.x * half, y: mid.y - t.y * half }, mid, { x: mid.x + t.x * half, y: mid.y + t.y * half }];
}

/** True when a side lies in a live mark: at its middle or at either end (l.173). */
function inLiveMark(state: State, c: Vec, half: number, side: number): boolean {
  const places = sidePlaces(c, half, side);
  return state.hazards.some((h) => h.phase === 'live' && places.some((p) => holds(h.shape, p)));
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
      posts.push({ guard: guards[posts.length]?.id ?? -1, x, y, face, clear: clearL === null || dist({ x, y }, rider) > clearL });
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

/** Break the Square, for the Warlord's role: `warlord(frame, [breakTheSquare()])`. */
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
      begin(state, ctx, fight) {
        const own: SquareOwn & Record<string, Json> = {
          formed: false, open: 0, next: state.clock.tick + ctx.ticks(ctx.data.number('hierarch.align_every_s')),
          align: null, reform: 0, turns: 0, posts: [], within: false, through: false, owed: false, broke: -1,
        };
        laySignOwn(fight, BREAK_THE_SQUARE_KEY, own);
      },

      /**
       * Sees (l.170): the guards of a Call to Arms have stepped out and the square forms, its open side
       * away from the knight. It lays no ground.
       * PICK (l.171 "the square forms again at the next call"): a call forms a square only where none
       * stands; a standing square is not turned by a call (l.173 "never turns between alignments").
       * PICK (l.173 speaks of the re-form only): a square that forms takes the side most away from the
       * knight that lies in no live mark, and that side whatever lies on it if all four do.
       * PICK (l.170 "called guards ... take posts on a square"; DT5 "a visible door"): the guards are the
       * square. A call that brought no guard forms none, and a square whose last guard is dead stands no
       * longer: it has no door to see, and it forms again at the next call.
       */
      called(state, ctx, fight, body) {
        const own = squareOwn(fight);
        const guards = standingGuards(state, fight);
        if (own.formed || guards.length === 0) return null;
        const half = ctx.data.number('hierarch.square_L') / 2;
        const sides = awaySides(body.pos, state.rider.pos, own.open);
        own.open = sides.find((s) => !inLiveMark(state, body.pos, half, s)) ?? sides[0]!;
        own.formed = true;
        own.within = inSquare(body.pos, half, state.rider.pos);
        own.through = false;
        own.posts = postsOf(ctx, body.pos, own.open, guards, state.rider.pos);
        return null;
      },

      /**
       * Sees (l.170) and Never (l.173): the astrolabe's clock, the square's turn when the rings stand in
       * line, the posts about the Hierarch where it stands now, and the knight's way in.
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
       * PICK (l.170 "centred on the Hierarch"): about its middle where it stands on this tick; the square
       * goes with it and never turns by that.
       */
      tick(state, ctx, fight, body) {
        const own = squareOwn(fight);
        const role = warlordOwn(fight);
        const tick = state.clock.tick;
        const half = ctx.data.number('hierarch.square_L') / 2;
        const rider = state.rider.pos;
        // The astrolabe (l.170): off while the data names no time of the swing or of the re-form.
        const alignS = namedOrNull(ctx.data, 'hierarch.align_s');
        const reformS = namedOrNull(ctx.data, 'hierarch.reform_s');
        if (alignS !== null && reformS !== null) {
          if (own.align === null && tick >= own.next) {
            own.align = { from: tick, until: tick + ctx.ticks(alignS) };
            own.next = tick + ctx.ticks(ctx.data.number('hierarch.align_every_s'));
          }
          if (own.align !== null && tick >= own.align.until) {
            own.align = null;
            const to = awaySides(body.pos, rider, own.open)[0]!;
            if (own.formed && to !== own.open && !inLiveMark(state, body.pos, half, to)) {
              own.open = to;
              own.turns += 1;
              own.reform = tick + ctx.ticks(reformS);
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
        }
        if (!own.formed) return;
        own.posts = postsOf(ctx, body.pos, own.open, guards, rider);
        // The knight's stride of this tick.
        const within = inSquare(body.pos, half, rider);
        if (within && !own.within) own.through = crossesSide(body.pos, half, own.open, state.rider.prev, rider);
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
        }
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
