// Committed Landing: the signature of the Toadback Smuggler, the Runner of the Blighted Mire (land 3).
// Its card: game-plan/boss-cards/LA3-blighted-mire.md l.167 to l.172.
//
//   Sees    (l.168) "On an eligible R3, add a Landing ring at the lane end for the full 0.9 s kit tell plus
//                    first-loop extension. ... A neutral tick shows the reachable inside approach after
//                    touchdown."
//   Happens (l.169) "R3 leading edge does its usual Heavy. At arrival the toad splats belly-first ...; the
//                    separately warned end ring of `smuggler.hop.radius_L` = 1.2 L deals Hit for
//                    `smuggler.hop.impact_s` = 0.15 s under shared hit grace. That impact cannot catch the
//                    rider a second time after a lane hit. Ordinary Run/Sprint hops do no damage."
//   Can do  (l.170) "Cross the lane sideways and reach the inside tick by going around the circle before
//                    turning back. If the rider arrives at that `smuggler.hop.catch_range_L` = 1.5 L catch
//                    zone after the end ring stops hurting and during the standard opening, the alarmed
//                    Smuggler grabs for the chest with both hands and stops driving the toad; hold the
//                    opening for `smuggler.hop.open_s` = 2.2 s total from end-ring impact. Then ... the chase
//                    resumes."
//   Never   (l.171) "No secret damage from idle footing or a second hop after R3. Omit the end ring and
//                    special opening if the path around it fails LR29 or escape has begun. LR32 always wins;
//                    never hold him past escape to force a catch."
//   The stronger form (l.172): "R4 above after R2. The lamp gives no hit or distraction cue."
//
// What it gives the role: at R3's lock, the end ring and its neutral tick (`landing`, a seam the role does not
// ask at yet: asked of the roles' owner with the card's lines); every tick, whether the rider came to the
// catch zone in time (`tick`); and, when the standard opening has run out, the word that it stands open for
// the rest of `smuggler.hop.open_s` from the impact (`shies`, with no coin).
// Its state: whether this R3's ring is marked, the inside tick's place, the tick of the impact, whether the
// rider was caught reaching for the chest.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - The end ring as a mark and a hazard (l.168, l.169): the role lays it when it asks `landing` at R3's lock
//   (the ring told from the lock through the lane's tell and travel, live at arrival for the answer's
//   `lifeS`, checked for a way out with the lane, and no second hit after a lane hit). Until the role asks,
//   no ring is marked, and by l.171 ("Omit the end ring and special opening") no special opening is held:
//   the Smuggler plays its plain kit.
import { hypot } from '../../core/math';
import type { BossFight, Ctx, DamageClass, Enemy, Json, Shape, State } from '../contract/index';
import { angleTo, laySignOwn, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { runnerOwn } from './runner';
import type { RunnerSeams } from './runner';

/** The key of fight.own this signature keeps its state under. */
export const COMMITTED_LANDING_KEY = 'runner.la3';

/** The name on the land card (l.167). */
export const COMMITTED_LANDING = 'Committed Landing';

export type LandingOwn = {
  /** True from the lock of an R3 whose end ring is marked to the end of what follows it. */
  marked: boolean;
  /** The inside tick's place: the middle of the catch zone. */
  x: number;
  y: number;
  /** The tick of the end ring's impact (the tick the charge ended); -1 before it. */
  impact: number;
  /** True once the rider came to the catch zone after the ring stopped hurting, in the standard opening. */
  caught: boolean;
};

export function landingOwn(fight: BossFight): LandingOwn {
  return signOwn<LandingOwn>(fight, COMMITTED_LANDING_KEY);
}

/** R3's lane as the role locks it: from the front edge of its body to the lane's end. */
export type LeapLane = { x0: number; y0: number; x1: number; y1: number };

/** What the signature answers at R3's lock: the end ring the role lays, and the neutral tick it shows. */
export type LandingMark = {
  /** The hazard's `attack`. */
  name: string;
  class: DamageClass;
  /** The end ring, at the lane's end. */
  ring: Shape;
  /** How long the ring hurts from the charge's arrival, in seconds. */
  lifeS: number;
  /** The neutral tick of the inside approach: no hazard. */
  neutral: Shape[];
};

/** The seam this signature asks the Runner's role for (not asked at yet): R3's lock, with its lane. */
export interface LandingSeams {
  landing?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, lane: LeapLane): LandingMark | null;
}

function clear(own: LandingOwn): void {
  own.marked = false;
  own.impact = -1;
  own.caught = false;
}

/** Committed Landing, for the Runner's role: `runner(frame, [committedLanding()])`. */
export function committedLanding(): Signature<RunnerSeams & LandingSeams> {
  return {
    land: 3,
    role: 'Runner',
    name: COMMITTED_LANDING,
    key: COMMITTED_LANDING_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: LandingOwn & Record<string, Json> = { marked: false, x: 0, y: 0, impact: -1, caught: false };
        laySignOwn(fight, COMMITTED_LANDING_KEY, own);
      },

      /**
       * Sees (l.168), Happens (l.169): at R3's lock, the end ring at the lane's end and the inside tick.
       * "Omit the end ring and special opening if ... escape has begun" (l.171): none once it is leaving.
       * PICK (l.168 "a Landing ring at the lane end" names no middle): the ring's middle is the lane's end.
       * PICK (l.168 "A neutral tick shows the reachable inside approach", l.170 "the inside tick" name no
       * place): the tick is on the end ring's rim, toward the ring's middle (the inside of its chase line,
       * as the Hart's inside flank); with the lane's end at the very middle, back along the lane.
       * PICK (l.170 "that `smuggler.hop.catch_range_L` = 1.5 L catch zone" names no shape): a circle of that
       * radius about the tick.
       */
      landing(_state, ctx, fight, _body, lane) {
        const own = landingOwn(fight);
        clear(own);
        const ring = fight.ring!;
        if (runnerOwn(fight).leaving) return null;
        const radius = ctx.data.number('smuggler.hop.radius_L');
        const end = { x: lane.x1, y: lane.y1 };
        const back = angleTo(end, { x: lane.x0, y: lane.y0 }, 0);
        const u = unitOf(angleTo(end, ring, back));
        own.marked = true;
        own.x = end.x + u.x * radius + 0;
        own.y = end.y + u.y * radius + 0;
        return {
          name: COMMITTED_LANDING,
          class: 'Hit',
          ring: { kind: 'circle', x: end.x, y: end.y, r: radius },
          lifeS: ctx.data.number('smuggler.hop.impact_s'),
          neutral: [{ kind: 'circle', x: own.x, y: own.y, r: ctx.data.number('smuggler.hop.catch_range_L') }],
        };
      },

      /**
       * Can do (l.170) "If the rider arrives at that ... catch zone after the end ring stops hurting and
       * during the standard opening": watched on every tick of the opening that follows a marked R3.
       * The impact is the opening's first tick: R3's recovery is the opening (the role's kit).
       * PICK (l.170 "arrives" names no part of the rider and no moment): his middle is in the zone on a tick
       * of the standard opening after the ring's `smuggler.hop.impact_s` have run.
       */
      tick(state, ctx, fight) {
        const own = landingOwn(fight);
        if (!own.marked) return;
        const bag = runnerOwn(fight);
        if (bag.leaving) return clear(own);
        if (bag.phase !== 'opening' || bag.shied) return;
        own.impact = bag.from;
        if (own.caught || state.clock.tick < own.impact + ctx.ticks(ctx.data.number('smuggler.hop.impact_s'))) return;
        const away = hypot(state.rider.pos.x - own.x, state.rider.pos.y - own.y);
        if (away <= ctx.data.number('smuggler.hop.catch_range_L')) own.caught = true;
      },

      /**
       * Can do (l.170) "hold the opening for `smuggler.hop.open_s` = 2.2 s total from end-ring impact": asked
       * when the standard opening has run out and it would flee again; it stands open for what is left of
       * those seconds, once, with no coin (l.171 "No secret damage", and the card names no spill).
       * "LR32 always wins; never hold him past escape" (l.171): the role does not ask once it leaves.
       * Asked with no catch (a plain flight, or an R3 that never landed), it forgets the mark.
       */
      shies(state, ctx, fight) {
        const own = landingOwn(fight);
        const caught = own.caught;
        const run = state.clock.tick - own.impact;
        clear(own);
        if (!caught) return null;
        const left = ctx.data.number('smuggler.hop.open_s') - run / ctx.data.stepHz;
        return left > 0 ? { openS: left, coins: 0 } : null;
      },
    },
  };
}
