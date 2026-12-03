// Bramble Cutoff: the signature of the Reliquary Hart, the Runner of the Blackwood Weald (land 2).
// Its card: game-plan/boss-cards/LA2-blackwood-weald.md l.166 to l.171.
//
//   Sees    (l.167) "An eligible R1 uses neutral broken outlines for its five 0.6 L radius circles since they
//                    never hurt. Same 0.9 s kit tell plus first-loop extension. ... The inside end shows a
//                    pale arrow and a dry snap."
//   Happens (l.168) "The linked discs are R1's five rings, touching rim to rim, a wall 6.0 L long with no
//                    way between them (LR471 (7) point 2); they are solid to both riders while live, for
//                    `hart.bramble.life_s` = 6.0 s. No damage, slow or contact pull. Keep a gap on the
//                    inside of the Hart's bend (`EscapeGap`: `way_out_clear_L` = 1.16 L or more clear of any
//                    other solid, `way_out_solid_L` = 1.63 L or more clear of any danger mark ...); it
//                    continues its normal outside chase line. A link is legal only when that gap is within
//                    the rider's reach in the 0.9 s tell (2.4 L) or he is already on the Hart's side of the
//                    wall, and no disc lies under the knight or within 0.58 L of his body's edge when the
//                    tell starts ... An R1 without a legal link uses the normal damage marks and patch
//                    behaviour."
//   Can do  (l.169) "Stay level with the chest on the inside flank and hit the exposed hinge from within
//                    `hart.cutoff.range_L` = 2.0 L while the wall is live. It counts only from the side, not
//                    from in front or behind. ... `hart.cutoff.open_s` = 1.5 s, once per link, starting
//                    after any attack already under way. No coin spill beyond the normal Runner rule."
//   Never   (l.170) "Never places a solid disc under the knight, within 0.58 L of his body's edge when the
//                    tell starts, or in the only exit ... No unmarked gore during the hinge opening, and no
//                    chase signature window can delay LR32's escape."
//   The stronger form (l.171): "R4 above after R2."
//
// What it gives the role (BrambleSeams below, and `hit` of the beat seams): at R1's lock, whether its rings
// link into the neutral wall and for how long the wall is solid; and the word that a hit on the hinge, from
// the inside flank while the wall is live, drops it open, once a link.
// Its state: the ticks the wall is live between, the side of it the gap is kept on, whether the hinge has
// been hit.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// NOT YET, two numbers the card writes with no name in src/data (their lines went to the data agent):
// - "within the rider's reach in the 0.9 s tell (2.4 L)" (l.168): the half of the rule that needs it is off.
//   A link is legal only when he is already on the Hart's side of the wall: the reading that can never shut
//   him off, since the reach that would let him round the wall has no number to be read from.
// - "within 0.58 L of his body's edge" (l.168, l.170): off. A disc under the knight's body makes no link.
//
// WAITS:
// - THE RINGS' SEAM (asked of the roles' owner Dec 3, 2026, 1:56 AM MT: BrambleSeams.spill below, and `hit`
//   of the beat seams; this hand's copies stand here and in skylord-la2.ts and go when role.ts holds them).
//   The role asks `spill` at R1's lock with the rings it would lay, before it lays them; on an answer it
//   lays them neutral and solid, with no patch after; on null it plays R1 plain. It starts the opening a
//   `hit` earns "after any attack already under way" (l.169), runs no attack in it (l.170 "No unmarked
//   gore"), and ends it when it leaves for the gate (l.170, LR32). Until then the Hart plays the plain kit.
// - A ring as a solid to both riders (l.168): the contract's solids are the field's alone (CONTRACT 2,
//   types.ts `State.solids`); a boss's solid WAITS FOR CONTRACT 3.
// - The place of a hit (the role's `hit` is told the damage, not where the blow fell): see the PICK at `hit`.
import { atan2, hypot } from '../../core/math';
import type { BossFight, Ctx, Enemy, Json, State, Tick, Vec } from '../contract/index';
import { solidsOf } from '../contract/index';
import { cardCount, dist, laySignOwn, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { runnerOwn } from './runner';
import type { RunnerSeams } from './runner';
import type { BeatSeams } from './skylord-la2';

/** A ring R1 would lay. */
export interface SeedRing { x: number; y: number; r: number }

/** The Runner's seam at R1's lock (WAITS, above): this hand's copy until runner.ts holds it. */
export interface BrambleSeams {
  /**
   * R1 locks: `rings` are the rings the role would lay, in their order from its body, and `tellS` its tell
   * (the first loop's extension in it). An answer lays them neutral (no damage, no slow, no patch after)
   * and solid for `solidS` seconds from the tell's end; null leaves R1 plain.
   */
  spill?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, rings: SeedRing[], tellS: number): { neutral: true; solidS: number } | null;
}

/** The key of fight.own this signature keeps its state under. */
export const BRAMBLE_CUTOFF_KEY = 'runner.la2';

export type CutoffOwn = {
  /** The wall is live from this tick until that one; both 0 before the first link. */
  from: Tick;
  until: Tick;
  /** The hinge of this link has been hit. */
  hinge: boolean;
};

export function cutoffOwn(fight: BossFight): CutoffOwn {
  return signOwn<CutoffOwn>(fight, BRAMBLE_CUTOFF_KEY);
}

/** Which side of the line from a to b a place lies on: 1, -1, or 0 on the line. */
function sideOf(a: Vec, b: Vec, p: Vec): number {
  const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  return cross > 0 ? 1 : cross < 0 ? -1 : 0;
}

/** Bramble Cutoff, for the Runner's role: `runner(frame, [brambleCutoff()])`. */
export function brambleCutoff(): Signature<RunnerSeams & BeatSeams & BrambleSeams> {
  return {
    land: 2,
    role: 'Runner',
    name: 'Bramble Cutoff',
    key: BRAMBLE_CUTOFF_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: CutoffOwn & Record<string, Json> = { from: 0, until: 0, hinge: false };
        laySignOwn(fight, BRAMBLE_CUTOFF_KEY, own);
      },

      /**
       * Sees (l.167), Happens (l.168), Never (l.170): the link, when it is legal.
       * PICK (l.168 "R1's five rings ... a wall 6.0 L long"): a link needs every ring of the card's count;
       * an R1 that lost a ring to the ring wall is plain.
       * PICK (l.168 "the inside of the Hart's bend", "the Hart's side of the wall" name no side): it flees
       * "curving along the inside of the ring wall" (ENEMIES-bosses.md l.541), so its bend's inside, and the
       * side it rides round to, is the side of the wall's line the ring's middle lies on. A wall whose line
       * runs through the ring's middle has no inside: no link.
       * PICK (l.168 "Keep a gap on the inside" names no place): the gap is the way round the wall's end at
       * the Hart, the end it rides on from ("The inside end shows a pale arrow", l.167): a round place of the
       * gap's width, its rim on the first ring's rim, toward the Hart. It is checked against the ring wall
       * and the field's solids at `way_out_clear_L` and against every standing danger mark at
       * `way_out_solid_L`, each taken as the round that holds it whole: a gap is never called clear that is
       * not.
       */
      spill(state, ctx, fight, _body, rings, tellS) {
        const own = cutoffOwn(fight);
        const ring = fight.ring;
        if (!ring || runnerOwn(fight).leaving) return null;
        if (rings.length < cardCount('R1', 'Tell', /^(\w+) Landing rings/)) return null;
        const first = rings[0]!;
        const last = rings[rings.length - 1]!;
        const inside = sideOf(first, last, ring);
        if (inside === 0) return null;
        const rider = state.rider.pos;
        // NOT YET (above): the reach in the tell has no name; only the rider on the Hart's side makes a link.
        if (sideOf(first, last, rider) !== inside) return null;
        // No disc under the knight (l.168, l.170). NOT YET (above): the 0.58 L beyond his body's edge.
        const knight = ctx.data.number('rider_body_radius_L');
        if (rings.some((r) => dist(r, rider) < r.r + knight)) return null;
        // The gap at the Hart's end of the wall.
        const clear = ctx.data.number('way_out_clear_L') / 2;
        const solid = ctx.data.number('way_out_solid_L') / 2;
        const toward = atan2(first.y - last.y, first.x - last.x);
        const u = unitOf(toward);
        const gap = { x: first.x + u.x * (first.r + clear), y: first.y + u.y * (first.r + clear) };
        if (dist(gap, ring) + clear > ring.r) return null;
        for (const s of solidsOf(state)) {
          const reach = s.shape.kind === 'circle' ? s.shape.r : hypot(s.shape.hx, s.shape.hy) + s.shape.r;
          if (dist(gap, s.shape) < reach + clear) return null;
        }
        for (const h of state.hazards) {
          if (h.phase === 'spent') continue;
          const s = h.shape;
          const mid = s.kind === 'capsule' ? { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 } : { x: s.x, y: s.y };
          const reach = s.kind === 'circle' ? s.r : s.kind === 'capsule' ? hypot(s.x1 - s.x0, s.y1 - s.y0) / 2 + s.r : s.rOuter;
          if (dist(gap, mid) < reach + solid) return null;
        }
        const life = ctx.data.number('hart.bramble.life_s');
        own.from = state.clock.tick + ctx.ticks(tellS);
        own.until = own.from + ctx.ticks(life);
        own.hinge = false;
        return { neutral: true, solidS: life };
      },

      /**
       * Can do (l.169): the hinge, hit from the inside flank within `hart.cutoff.range_L` while the wall is
       * live, once a link.
       * PICK (the role's `hit` tells no place of the blow, WAITS): the blow comes from where the rider is.
       * PICK (l.169 "from within `hart.cutoff.range_L`" names no ends): from the Hart's middle to the rider's.
       * PICK (l.169 "only from the side, not from in front or behind" names no angle): he is at its side
       * when he stands nearer the line across its body than the line it heads along.
       * PICK (l.169 "the inside flank"): the flank toward the ring's middle, the inside of its bend (above).
       */
      hit(state, ctx, fight, body, _dealt, _now) {
        const own = cutoffOwn(fight);
        const bag = runnerOwn(fight);
        const tick = state.clock.tick;
        const ring = fight.ring;
        if (!ring || own.hinge || tick < own.from || tick >= own.until || bag.leaving) return null;
        const rider = state.rider.pos;
        if (dist(body.pos, rider) > ctx.data.number('hart.cutoff.range_L')) return null;
        const u = unitOf(bag.head);
        const ahead = { x: body.pos.x + u.x, y: body.pos.y + u.y };
        const along = (rider.x - body.pos.x) * u.x + (rider.y - body.pos.y) * u.y;
        const across = (rider.x - body.pos.x) * -u.y + (rider.y - body.pos.y) * u.x;
        if (Math.abs(across) <= Math.abs(along)) return null;
        const inside = sideOf(body.pos, ahead, ring);
        if (inside === 0 || sideOf(body.pos, ahead, rider) !== inside) return null;
        own.hinge = true;
        // "No coin spill beyond the normal Runner rule" (l.169): the hinge spills nothing of its own.
        return { openS: ctx.data.number('hart.cutoff.open_s'), coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
