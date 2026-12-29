// Crossed Graft: the signature of the Hollow Sentinel, the Breaker of Blackwood Weald (land 2).
// Its card: game-plan/boss-cards/LA2-blackwood-weald.md l.31 to l.37.
//
//   Sees    (l.32) "Once after B3 recovery, each root hand sends a shoot creeping over the floor in an arc
//                   ... A dashed seam `sentinel.graft.seam_L` = 1.6 L long has hoof ticks on both sides.
//                   Hear two different creaks during `sentinel.graft.tell_s` = 1.4 s, with the shared
//                   first-loop extension. Lock the seam on clear floor within `sentinel.graft.reach_L` =
//                   1.5 L of the rider; light the nearer side's ticks first."
//   Happens (l.33) "No damage, solid wall or slow. At the first crossing through the seam, thin pale roots
//                   follow under the horse and the far ticks turn into return arrows. If the horse crosses
//                   the same seam back before the fill ends, the second root follows the new hoofbeats and
//                   loops across the first. Without the return crossing the two tips meet end to end and
//                   settle flat as the Sentinel lifts its fingers normally."
//   Can do  (l.34) "Ride across the marked seam, turn on clear ground, and cross it back before the fill
//                   closes. The crossed roots pull against one another ... Hold that split for
//                   `sentinel.graft.open_s` = 1.8 s with `open_bonus_boss`."
//   Never   (l.35) "Root art never catches the horse or changes the arena boundary. Offer the seam only if
//                   both crossings can be reached by one clear out-and-back path at base speed; otherwise
//                   stay with the plain loop. Neither Wall Stun nor a hit to the roots can trigger this
//                   opening."
//   Loop    (l.36) "Resolve the neutral graft after B3 recovery and before any B4 tell. The graft's open
//                   hold, when earned, replaces the next plain rest, not a kit opening or Wall Stun."
//
// What it gives the frame (breaker.ts, BreakerSeams): after the recovery of the Quake Stomp, a beat as long
// as the graft's fill where a seam can be offered; and at the fill's end the word that the rider crossed the
// seam and crossed it back, with how long the Sentinel is open for it. The frame holds the loop, opens the
// Sentinel and takes the loop up again. A crossing is his whole body beyond the seam's line, his place one
// rider_body_radius_L past it (the lead's ruling of Dec 10, 2026, 3:22 AM MT: `beat`).
//
// The seam is neutral ground: it is no hazard, it hurts nobody, stops nobody and slows nobody, and nothing of
// it is written among the fight's marks. The rule keeps it in this signature's state
// (fight.own['breaker.la2']: shown, seam, crossings, from, until), which no picture reads; what the picture
// reads is the seam said among the fight's grounds (the contract's BossFight.grounds, FightGround;
// kit/REQUESTS.md R26, the mapper's row O275): one ground of the kind SEAM_KIND from the lock to the fill's
// end, a line between the seam's two ends, its state the crossings ridden (SEAM_STATES), its side the
// rider's at the lock (l.32 "light the nearer side's ticks first"). No rule reads that key.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { cos, hypot, sin } from '../../core/math';
import { firstHit, solidsOf } from '../contract/index';
import type { BossFight, Ctx, Enemy, FightGround, State, Tick, Vec } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import type { BreakerSignature } from './breaker';
import { groundAt, hideGround, showGround } from './grounds';
import { laySignOwn, signOwn } from './role';

/** The key of fight.own this signature keeps its state under. */
export const CROSSED_GRAFT_KEY = 'breaker.la2';

/** The seam's word among the fight's grounds (FightGround.kind: "an open word its owner gives and lists"). */
export const SEAM_KIND = 'seam';

/**
 * The seam's states after its first, in their order (FightGround.state; absent: no crossing yet): the first
 * crossing is ridden (l.33 "the far ticks turn into return arrows"), then the return (l.33 "the second root
 * ... loops across the first").
 */
export const SEAM_STATES = ['crossed', 'returned'] as const;

/**
 * The seam's id among the fight's grounds.
 * PICK (src/sim/contract/types.ts, FightGround `id`: "a whole number its owner gives"; LA2-blackwood-weald.md
 * l.32 "Once after B3 recovery": one seam stands at a time): every seam of the fight says this one id, the
 * first there is; the seam of a later loop is told from the one before by its `since`. To undo: a count of
 * the fight's fills in GraftOwn in its place.
 */
export const SEAM_ID = 0;

export type GraftOwn = {
  /** True while the seam is shown: from its lock to the end of its fill. */
  shown: boolean;
  /** The seam's two ends, locked with the fill. */
  seam: { x0: number; y0: number; x1: number; y1: number };
  /** The ticks the fill began at and ends at. */
  from: Tick;
  until: Tick;
  /** The crossings through the seam in this fill: 0 none, 1 the first, 2 the first and the return. */
  crossings: number;
  /** The side of the seam's line the rider's own place is on (1 or -1), and the side he left at the first crossing (0 before it). */
  side: number;
  left: number;
  /** The side he last stood on with his whole body beyond the line; true when his place last changed sides through the seam, between its ends. */
  stood: number;
  through: boolean;
  /** Where the rider was on the last tick of the fill that was watched. */
  last: { x: number; y: number };
};

export function graftOwn(fight: BossFight): GraftOwn {
  return signOwn<GraftOwn>(fight, CROSSED_GRAFT_KEY);
}

type Seam = GraftOwn['seam'];

/**
 * The seam as the fight's ground, on the tick it is locked (FightGround). A line: a capsule of no radius.
 * Its side is the rider's at the lock; on the line itself no side is told (FightGround.side "Absent: no
 * side is told"), which the seam's own place never comes to (it is locked sentinel.graft.reach_L from him).
 * PICK (LA2-blackwood-weald.md l.33, l.34: the ticks, the arrows and the roots are the fill's; "Hold that
 * split for `sentinel.graft.open_s`" names the Sentinel's hands, shown by its pose, and no seam): the ground
 * stands for the fill alone, as `shown` does, and not through the hold the return earns. To undo: `until`
 * moved to the hold's end in `resolved`, and the ground taken out in `closed`.
 */
function seamGround(seam: Seam, side: number, from: Tick, until: Tick): FightGround {
  const ground: FightGround = { id: SEAM_ID, kind: SEAM_KIND, shape: { kind: 'capsule', ...seam, r: 0 }, since: from, until };
  if (side === 1 || side === -1) ground.side = side;
  return ground;
}

/** The seam's ground takes the state of a crossing just ridden, with its tick. */
function seamCrossed(fight: BossFight, own: GraftOwn, tick: Tick): void {
  const ground = groundAt(fight, SEAM_ID);
  const state = SEAM_STATES[own.crossings - 1];
  if (ground === undefined || state === undefined) return;
  // A ride around an end can put the first crossing opposite the lock.
  // Return arrows must lead back to the side the horse actually left.
  if (own.left === 1 || own.left === -1) ground.side = own.left;
  ground.state = state;
  ground.stateSince = tick;
}

/** The side of the seam's line a place lies on: 1, -1, or 0 on the line itself. */
function sideOf(seam: Seam, p: Vec): number {
  return Math.sign((seam.x1 - seam.x0) * (p.y - seam.y0) - (seam.y1 - seam.y0) * (p.x - seam.x0));
}

/** How far a place lies off the seam's line, on either side of it. */
function offLine(seam: Seam, p: Vec): number {
  const ex = seam.x1 - seam.x0;
  const ey = seam.y1 - seam.y0;
  return Math.abs(ex * (p.y - seam.y0) - ey * (p.x - seam.x0)) / hypot(ex, ey);
}

/** True when the straight step from a place to another passes through the seam between its two ends. */
function through(seam: Seam, a: Vec, b: Vec): boolean {
  const ex = seam.x1 - seam.x0;
  const ey = seam.y1 - seam.y0;
  // How far each end of the step lies off the seam's line (by the line's own length).
  const da = ex * (a.y - seam.y0) - ey * (a.x - seam.x0);
  const db = ex * (b.y - seam.y0) - ey * (b.x - seam.x0);
  if (da === db) return false;
  const t = da / (da - db);
  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;
  const along = ((x - seam.x0) * ex + (y - seam.y0) * ey) / (ex * ex + ey * ey);
  return along >= 0 && along <= 1;
}

/** How near a place comes to the straight line between two others. */
function nearTo(p: Vec, a: Vec, b: Vec): number {
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const len2 = ex * ex + ey * ey;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((p.x - a.x) * ex + (p.y - a.y) * ey) / len2)) : 0;
  return hypot(p.x - (a.x + ex * t), p.y - (a.y + ey * t));
}

/**
 * The ways round the rider a seam is tried in, each a way of length one, in the order they are tried.
 *
 * PICK (l.32 "Lock the seam on clear floor within `sentinel.graft.reach_L` = 1.5 L of the rider" names how
 * far and neither where nor which way it lies; the keeper's row O2623, the lead's bb25 of Dec 10, 2026,
 * 3:22 AM MT: "the seam is tried at two places only ... a rider at the wall seldom sees it. Within the
 * card's words; a thinner game than the card means. CURE: more places tried round the rider"):
 *  - first the way from the Sentinel to the rider (the seam beyond him, away from the Sentinel), then the
 *    way back (the seam between the two): the two ways tried before the row, in their order, so that every
 *    seam offered before it lies where it lay;
 *  - then the ways round him, evenly, as many as stand no more than one rider_body_radius_L apart on the
 *    round of the seam's distance, so that floor wide enough for his ride is passed over by no gap of the
 *    ways: by their turn from the way beyond him, the smallest turn first, and of the two of one turn first
 *    the one whose seam's middle lies nearer the ring's middle, where the more floor is.
 * To undo: the list of the two ways alone.
 */
function waysRound(ux: number, uy: number, rider: Vec, ring: { x: number; y: number }, reach: number, body: number): Vec[] {
  const ways: Vec[] = [{ x: ux, y: uy }, { x: -ux, y: -uy }];
  const count = Math.ceil((2 * Math.PI * reach) / body);
  const fromMiddle = (w: Vec): number => hypot(rider.x + w.x * reach - ring.x, rider.y + w.y * reach - ring.y);
  for (let k = 1; 2 * k < count; k++) {
    const turn = (2 * Math.PI * k) / count;
    const c = cos(turn);
    const s = sin(turn);
    const left = { x: ux * c - uy * s, y: ux * s + uy * c };
    const right = { x: ux * c + uy * s, y: uy * c - ux * s };
    if (fromMiddle(right) < fromMiddle(left)) ways.push(right, left);
    else ways.push(left, right);
  }
  return ways;
}

/**
 * The seam of a fill that begins now, for a fill of so many seconds; null where none can be offered (l.35
 * "Offer the seam only if both crossings can be reached by one clear out-and-back path at base speed;
 * otherwise stay with the plain loop").
 *
 * PICK (l.32 "Lock the seam on clear floor within `sentinel.graft.reach_L` = 1.5 L of the rider" names how
 * far and neither where nor which way it lies): the seam lies square across a way from the rider, its
 * middle on that way, sentinel.graft.reach_L from him: the first of the ways round him (`waysRound`) where
 * it can be offered. A straight ride that way crosses it. To undo: `waysRound`.
 * PICK (l.35 names "one clear out-and-back path at base speed" and no measure of it): the path is the
 * straight ride from the rider through the seam's middle to a turn one rider_body_radius_L past it, and
 * back. It is clear when the seam's ends and the turn lie inside the ring wall by the rider's body, no solid
 * lies on the seam or meets his body on the path, and the seam and the path keep clear of the Sentinel's
 * body by his own. It is in reach when its whole length is no more than he rides at knight_ride_speed_L_s in
 * the fill less boss_reach_margin_s, the reach of the way-out check (ENEMIES-bosses.md l.144).
 */
function seamFor(state: State, ctx: Ctx, fight: BossFight, boss: Enemy, fillS: number): Seam | null {
  const n = ctx.data.number;
  const ring = fight.ring;
  if (!ring) return null;
  const rider = state.rider.pos;
  const away = hypot(rider.x - boss.pos.x, rider.y - boss.pos.y);
  if (away === 0) return null;
  const ux = (rider.x - boss.pos.x) / away;
  const uy = (rider.y - boss.pos.y) / away;
  const reach = n('sentinel.graft.reach_L');
  const half = n('sentinel.graft.seam_L') / 2;
  const body = n('rider_body_radius_L');
  const out = reach + body;
  if (2 * out > (fillS - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s')) return null;
  const solids = solidsOf(state);
  const inRing = (p: Vec): boolean => hypot(p.x - ring.x, p.y - ring.y) <= ring.r - body;
  const keep = boss.radius + body;
  for (const way of waysRound(ux, uy, rider, ring, reach, body)) {
    const mid = { x: rider.x + way.x * reach, y: rider.y + way.y * reach };
    // The seam's first end is the one to the left of the way from the Sentinel to the rider, as it was told
    // before the row for the two first ways: the fight's ground says its side by the line's own direction.
    const hand = way.x * ux + way.y * uy < 0 ? -half : half;
    const a = { x: mid.x - way.y * hand, y: mid.y + way.x * hand };
    const b = { x: mid.x + way.y * hand, y: mid.y - way.x * hand };
    const turn = { x: rider.x + way.x * out, y: rider.y + way.y * out };
    if (!inRing(a) || !inRing(b) || !inRing(turn)) continue;
    if (nearTo(boss.pos, a, b) < keep || nearTo(boss.pos, rider, turn) < keep) continue;
    if (firstHit(solids, a.x, a.y, b.x, b.y) !== null) continue;
    if (firstHit(solids, rider.x, rider.y, turn.x, turn.y, body) !== null) continue;
    return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
  }
  return null;
}

/** The signature's name, as its card heads it and as its beats are said (LA2-blackwood-weald.md l.31). */
const NAME = 'Crossed Graft';

/** Crossed Graft, for the frame of the Breaker. */
export function crossedGraft(): BreakerSignature {
  const none = (): GraftOwn => ({ shown: false, seam: { x0: 0, y0: 0, x1: 0, y1: 0 }, from: 0, until: 0, crossings: 0, side: 0, left: 0, stood: 0, through: false, last: { x: 0, y: 0 } });
  return {
    land: 2,
    role: 'Breaker',
    name: NAME,
    key: CROSSED_GRAFT_KEY,
    seams: {
      poses: { earned: 'graftSplit', beat: 'graft' },
      begin(_state, _ctx, fight) {
        laySignOwn(fight, CROSSED_GRAFT_KEY, none());
        hideGround(fight, SEAM_ID);
      },
      // A Rise again spends the fill with every tell (LR34): no seam is left on the floor.
      rose(_state, _ctx, fight) {
        laySignOwn(fight, CROSSED_GRAFT_KEY, none());
        hideGround(fight, SEAM_ID);
      },
      // The Sentinel's death in the fill: the seam leaves with it (FightGround: "at once where the fight
      // gives it up (a Rise again, the death, the fight's end)").
      over(_state, _ctx, fight) {
        hideGround(fight, SEAM_ID);
      },
      after(state, ctx, fight, boss, now) {
        // "Once after B3 recovery": the loop plays the Quake Stomp once. A Quake Stomp that gave way to the
        // plain attack (LR29) is no B3, and no graft follows it.
        if (now.attack !== 'quake') return null;
        const fillS = ctx.data.number('sentinel.graft.tell_s') + now.extraTellS;
        const seam = seamFor(state, ctx, fight, boss, fillS);
        if (seam === null) return null;
        const rider = state.rider.pos;
        const tick = state.clock.tick;
        const until = tick + ctx.ticks(fillS);
        const side = sideOf(seam, rider);
        laySignOwn(fight, CROSSED_GRAFT_KEY, {
          shown: true, seam, from: tick, until, crossings: 0,
          side, left: 0, stood: side, through: false, last: { x: rider.x, y: rider.y },
        });
        showGround(fight, seamGround(seam, side, tick, until));
        // What it says (game-plan/sound/cues.tsv l.934, "tell of the signature Crossed Graft ... once a loop
        // after B3 recovery: a root shoot creeps over the floor from each hand"): the fill lays no hazard, so
        // its tell is said here, at the Sentinel whose hands the roots leave, going live as the fill ends.
        // Nothing is said where no seam is offered.
        sayBeat(ctx, boss, NAME, 'none', 'tell', boss.pos, tick + ctx.ticks(fillS));
        return { forS: fillS };
      },
      beat(state, ctx, fight) {
        const own = graftOwn(fight);
        if (!own.shown) return;
        const rider = state.rider.pos;
        const side = sideOf(own.seam, rider);
        // On the line itself his place has not left the side it was on. A change of sides is through the
        // seam, between its two ends in one tick's step, or round an end of it.
        if (side !== 0 && side !== own.side) {
          own.through = through(own.seam, own.last, rider);
          own.side = side;
        }
        // RULED (the lead, Dec 10, 2026, 3:22 AM MT, bb25, on l.34 "Ride across the marked seam, turn on clear
        // ground, and cross it back" and l.33 "thin pale roots follow under the horse"): "a crossing counts
        // only once his whole body is beyond the line (his place one rider body radius past it)"; "a turn on
        // the very step shows a player no crossing". So a crossing is ridden on the tick he stands whole on
        // the side he did not last stand whole on, his place come there through the seam; come there round an
        // end of the seam he has crossed nothing (the seam is locked sentinel.graft.reach_L from him, so he
        // stands whole on his side at the lock). The return is the next crossing that brings him back to the
        // side he left; a crossing after it changes nothing. A place one body past the line is past it where
        // it is short of that by no more than the rounding of the sums that put a body on an edge: the
        // contract's own measure of that rounding (solids.ts, liesInSolid: the machine's step of a number,
        // by the size of the numbers summed, twice over).
        // PICK (the ruling names "his place one rider body radius past it" and no rounding of the sums, and "a
        // turn on the very step" and no ride round an end of the seam; J 111): short of the line by that
        // rounding alone he is past it, and round an end he has crossed nothing. To undo: the `rounding`
        // term; the `through` condition.
        const body = ctx.data.number('rider_body_radius_L');
        const size = Math.abs(rider.x) + Math.abs(rider.y) + body;
        const rounding = Number.EPSILON * (1 + size) * (1 + size);
        if (own.side !== own.stood && offLine(own.seam, rider) >= body - rounding) {
          if (own.through) {
            if (own.crossings === 0) {
              own.crossings = 1;
              own.left = own.stood;
              seamCrossed(fight, own, state.clock.tick);
            } else if (own.crossings === 1 && own.side === own.left) {
              own.crossings = 2;
              seamCrossed(fight, own, state.clock.tick);
            }
          }
          own.stood = own.side;
        }
        own.last = { x: rider.x, y: rider.y };
      },
      resolved(_state, ctx, fight) {
        const own = graftOwn(fight);
        const crossed = own.shown && own.crossings >= 2;
        own.shown = false;
        // The fill is over on this tick, the ground's `until`: it is taken out in this step (FightGround).
        hideGround(fight, SEAM_ID);
        // PICK (l.34 "cross it back before the fill closes ... Hold that split for `sentinel.graft.open_s`";
        // l.36 "replaces the next plain rest, not a kit opening or Wall Stun"): the hold begins as the fill
        // ends, whenever in it the return was ridden. On the stronger body it stands in place of the rest
        // before the Twin Charge; on the plain body, whose loop has no rest after the Quake Stomp, the kit's
        // own opening follows it.
        return crossed ? { openS: ctx.data.number('sentinel.graft.open_s') } : null;
      },
      // "end of the Crossed Graft opening (after the 1.8 s hold): the crossed roots give and both hands come
      // free" (the cue B633, game-plan/sound/cues.tsv): the hold is the one opening this signature earns.
      closed(_state, ctx, _fight, boss) {
        sayMoment(ctx, boss, 'B633');
      },
    },
  };
}
