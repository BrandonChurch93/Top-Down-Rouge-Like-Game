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
// Sentinel and takes the loop up again.
//
// The seam is neutral ground: it is no hazard, it hurts nobody, stops nobody and slows nobody, and nothing of
// it is written among the fight's marks. The picture reads it from this signature's state
// (fight.own['breaker.la2']: shown, seam, crossings, from, until).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { hypot } from '../../core/math';
import { firstHit, solidsOf } from '../contract/index';
import type { BossFight, Ctx, Enemy, State, Tick, Vec } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import type { BreakerSignature } from './breaker';
import { laySignOwn, signOwn } from './role';

/** The key of fight.own this signature keeps its state under. */
export const CROSSED_GRAFT_KEY = 'breaker.la2';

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
  /** The side of the seam's line the rider is on (1 or -1), and the side he left at the first crossing (0 before it). */
  side: number;
  left: number;
  /** Where the rider was on the last tick of the fill that was watched. */
  last: { x: number; y: number };
};

export function graftOwn(fight: BossFight): GraftOwn {
  return signOwn<GraftOwn>(fight, CROSSED_GRAFT_KEY);
}

type Seam = GraftOwn['seam'];

/** The side of the seam's line a place lies on: 1, -1, or 0 on the line itself. */
function sideOf(seam: Seam, p: Vec): number {
  return Math.sign((seam.x1 - seam.x0) * (p.y - seam.y0) - (seam.y1 - seam.y0) * (p.x - seam.x0));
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
 * The seam of a fill that begins now, for a fill of so many seconds; null where none can be offered (l.35
 * "Offer the seam only if both crossings can be reached by one clear out-and-back path at base speed;
 * otherwise stay with the plain loop").
 *
 * PICK (l.32 "Lock the seam on clear floor within `sentinel.graft.reach_L` = 1.5 L of the rider" names how
 * far and neither where nor which way it lies): the seam lies square across the line from the Sentinel to
 * the rider, its middle on that line, sentinel.graft.reach_L from the rider: beyond him, away from the
 * Sentinel, where the floor there is clear, and between the two where it is not. A straight ride away from
 * the Sentinel, or at it, crosses it. To undo: the list of the two ways below.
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
  for (const way of [1, -1]) {
    const mid = { x: rider.x + ux * reach * way, y: rider.y + uy * reach * way };
    const a = { x: mid.x - uy * half, y: mid.y + ux * half };
    const b = { x: mid.x + uy * half, y: mid.y - ux * half };
    const turn = { x: rider.x + ux * out * way, y: rider.y + uy * out * way };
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
  const none = (): GraftOwn => ({ shown: false, seam: { x0: 0, y0: 0, x1: 0, y1: 0 }, from: 0, until: 0, crossings: 0, side: 0, left: 0, last: { x: 0, y: 0 } });
  return {
    land: 2,
    role: 'Breaker',
    name: NAME,
    key: CROSSED_GRAFT_KEY,
    seams: {
      poses: { earned: 'graftSplit', beat: 'graft' },
      begin(_state, _ctx, fight) {
        laySignOwn(fight, CROSSED_GRAFT_KEY, none());
      },
      // A Rise again spends the fill with every tell (LR34): no seam is left on the floor.
      rose(_state, _ctx, fight) {
        laySignOwn(fight, CROSSED_GRAFT_KEY, none());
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
        laySignOwn(fight, CROSSED_GRAFT_KEY, {
          shown: true, seam, from: tick, until: tick + ctx.ticks(fillS), crossings: 0,
          side: sideOf(seam, rider), left: 0, last: { x: rider.x, y: rider.y },
        });
        // What it says (game-plan/sound/cues.tsv l.934, "tell of the signature Crossed Graft ... once a loop
        // after B3 recovery: a root shoot creeps over the floor from each hand"): the fill lays no hazard, so
        // its tell is said here, at the Sentinel whose hands the roots leave, going live as the fill ends.
        // Nothing is said where no seam is offered.
        sayBeat(ctx, boss, NAME, 'none', 'tell', boss.pos, tick + ctx.ticks(fillS));
        return { forS: fillS };
      },
      beat(state, _ctx, fight) {
        const own = graftOwn(fight);
        if (!own.shown) return;
        const rider = state.rider.pos;
        const side = sideOf(own.seam, rider);
        // On the line itself he has not left the side he was on.
        if (side !== 0 && side !== own.side) {
          // PICK (l.33 "At the first crossing through the seam", "crosses the same seam back"): a crossing is
          // the rider's own place, his pivot, passing from one side of the seam's line to the other between
          // its two ends in one tick's step; a ride round an end of the seam is no crossing. The return is
          // the next crossing that brings him back to the side he left; a crossing after it changes nothing.
          if (through(own.seam, own.last, rider)) {
            if (own.crossings === 0) {
              own.crossings = 1;
              own.left = own.side;
            } else if (own.crossings === 1 && side === own.left) {
              own.crossings = 2;
            }
          }
          own.side = side;
        }
        own.last = { x: rider.x, y: rider.y };
      },
      resolved(_state, ctx, fight) {
        const own = graftOwn(fight);
        const crossed = own.shown && own.crossings >= 2;
        own.shown = false;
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
