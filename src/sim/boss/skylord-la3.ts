// Feeding Reach: the signature of the Blood-Drinker Queen, the Skylord of the Blighted Mire (land 3).
// Its card: game-plan/boss-cards/LA3-blighted-mire.md l.111 to l.117, and its loop's line, l.116.
//
//   Sees    (l.112) "After S3 recovery, the Queen hovers in place and primes her needle with her stored blood.
//                    A `queen.meal.cone_L` = 2.4 L, `queen.meal.cone_deg` = 70-degree Cone locks from her
//                    needle toward the rider for `queen.meal.tell_s` = 1.4 s plus the first-loop extension. A
//                    dashed neutral tasting rim of `queen.meal.scent_L` = 3.2 L radius shows the further
//                    distance at which she can smell a meal."
//   Happens (l.113) "She thrusts in place ... The cone deals one Hit during `queen.meal.strike_s` = 0.50 s;
//                    exact hit area stays fixed and no body touch adds damage. ... The tasting rim never
//                    hurts. She saves some blood if she smells the rider inside the rim at any tick of the
//                    strike, even if the cone misses. Ordinary recovery `queen.meal.plain_recovery_s` =
//                    0.60 s".
//   Can do  (l.114) "Ride straight out beyond the dashed rim before the strike starts and stay outside
//                    through the whole pulse. A side dodge inside the rim is safe if it leaves the cone, but
//                    does not earn this opening. If she smells nothing, she pumps her blood reserve out ...
//                    She holds low and open for `queen.meal.open_s` = 2.0 s with `open_bonus_boss` instead of
//                    the normal recovery."
//   Never   (l.115) "No damage outside the cone, no latch, no healing and no health drain on a dodge. Use it
//                    only when the rider can reach clear floor beyond the rim during the tell under LR29.
//                    Ignore the mud mound for this signature".
//   The stronger form (l.117): "S4 above follows second S1 perch. The deflated abdomen still drops in the
//                    feeding opening; double wings carry no new damage."
//   The loop (l.116): "Insert Feeding Reach after S3 recovery and before the next S1; no Plague Mosquito
//                    attack tells or other attacks may overlap it. If the outward route fails the check, omit
//                    the signature and run the next regular kit slot."
//
// What it gives the role (the beat seams of beat.ts): after the Swarm Whine, one beat before what follows it:
// the cone as its one danger mark and the tasting rim as a neutral mark, the rim and the cone as what the
// rider must be able to leave in the tell, the thrust and the plain recovery; and, when she smelt nothing
// through the whole strike, the word that the beat ends in the feeding opening.
// Its state: whether she has smelt the rider in this beat's strike, and whether the beat's end is settled.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// The helpers (l.96 "They never take part in the Feeding Reach beat and may not attack during it"; l.116 "no
// Plague Mosquito attack tells or other attacks may overlap it"): the signature says when the role holds its
// helpers back (`quiet`, below; skylord.ts, SkylordSeams.quiet and `hush`; the keeper's row O2447). Nothing
// of this card waits.
//
// The needle's point (l.112 "from her needle") is the plan's own rule, no choice of this file and nothing owed
// (the lead's ruling of Dec 4, 2026, 9:22 PM MT; the mapper's row O1305): `game-plan/ENEMIES-bosses.md` l.153,
// "a lane, cone or line starts at the front edge of the boss's body"; the weapon point of a body card is for a
// shot, and the Blood Meal is a cone.
import { hypot } from '../../core/math';
import type { SettingName } from '../../data/index';
import type { BossFight, Json } from '../contract/index';
import { sayMoment } from './beats';
import { rad } from './kit';
import { angleTo, laySignOwn, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { skylordOwn } from './skylord';
import type { SkylordSeams } from './skylord';

/** The key of fight.own this signature keeps its state under. */
export const FEEDING_REACH_KEY = 'skylord.la3';

/** The name on the land card (l.111). */
export const FEEDING_REACH = 'Feeding Reach';

export type MealOwn = {
  /** True once she has smelt the rider inside the rim on a tick of this beat's strike. */
  smelt: boolean;
  /** True once this beat's end is settled: the feeding opening, or the plain recovery. */
  settled: boolean;
};

export function mealOwn(fight: BossFight): MealOwn {
  return signOwn<MealOwn>(fight, FEEDING_REACH_KEY);
}

/** Feeding Reach, for the Skylord's role: `skylord(frame, [feedingReach()])`. */
export function feedingReach(): Signature<SkylordSeams> {
  return {
    land: 3,
    role: 'Skylord',
    name: FEEDING_REACH,
    key: FEEDING_REACH_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: MealOwn & Record<string, Json> = { smelt: false, settled: false };
        laySignOwn(fight, FEEDING_REACH_KEY, own);
      },

      /**
       * Sees (l.112), Happens (l.113), the loop (l.116): once after each Swarm Whine, before what follows it.
       * PICK (l.116 "after S3 recovery and before the next S1" names no place beside the role's rest): at
       * the first joint after the Swarm Whine, before the rest, "in place" (l.112) where the Whine left her.
       * The cone's point (l.112 "from her needle"; `game-plan/ENEMIES-bosses.md` l.153: "a lane, cone or line
       * starts at the front edge of the boss's body", and the weapon point of a body card is for a shot): on
       * her body's edge toward the rider, as the Owl's quills leave its body's edge.
       * The rim is about her middle. "the rider can reach clear floor beyond the rim during the tell"
       * (l.115): the way-out check runs on the rim and the cone together; with no way out the role plays no
       * beat and goes on (l.116 "omit the signature and run the next regular kit slot").
       */
      beat(state, ctx, fight, body, joint) {
        if (joint.last !== 'call' || joint.next !== 'rest') return null;
        const n = (name: SettingName): number => ctx.data.number(name);
        const own = mealOwn(fight);
        own.smelt = false;
        own.settled = false;
        const face = angleTo(body.pos, state.rider.pos, skylordOwn(fight).aim) + 0;
        const u = unitOf(face);
        const cone = {
          kind: 'sector' as const,
          x: body.pos.x + u.x * body.radius + 0,
          y: body.pos.y + u.y * body.radius + 0,
          rInner: 0,
          rOuter: n('queen.meal.cone_L'),
          dir: face,
          halfAngle: rad(n('queen.meal.cone_deg')) / 2,
        };
        const rim = { kind: 'circle' as const, x: body.pos.x, y: body.pos.y, r: n('queen.meal.scent_L') };
        return {
          name: FEEDING_REACH,
          marks: [
            { class: 'Hit', shape: cone },
            // "The tasting rim never hurts" (l.113): a neutral mark, no hazard.
            { class: null, shape: rim },
          ],
          clearOf: [rim, cone],
          tellS: n('queen.meal.tell_s'),
          strikeS: n('queen.meal.strike_s'),
          recoveryS: n('queen.meal.plain_recovery_s'),
          // The plain recovery is not open; the feeding opening is the beat's other end (beatTick).
          openS: 0,
          instead: false,
          by: body.id,
          face,
          helpers: null,
        };
      },

      /**
       * Happens (l.113) "if she smells the rider inside the rim at any tick of the strike, even if the cone
       * misses"; Can do (l.114) "If she smells nothing ... open for `queen.meal.open_s` ... instead of the
       * normal recovery": settled on the first tick after the strike.
       * PICK (l.113 "inside the rim" names no part of the rider): his middle inside the rim's circle about
       * her middle, the rim's own line counted inside.
       */
      beatTick(state, ctx, fight, body, now) {
        if (now.name !== FEEDING_REACH) return null;
        const own = mealOwn(fight);
        if (now.phase === 'strike') {
          // "release or travel of Feeding Reach" (game-plan/sound/cues.tsv, B140): the strike's first tick.
          if (state.clock.tick === now.from) sayMoment(ctx, body, 'B140');
          const away = hypot(state.rider.pos.x - body.pos.x, state.rider.pos.y - body.pos.y);
          if (away <= ctx.data.number('queen.meal.scent_L')) own.smelt = true;
          return null;
        }
        if (now.phase !== 'recovery' || own.settled) return null;
        own.settled = true;
        if (own.smelt) return null;
        // Only the earned stand lands her. Let the beat lift her back
        // into flight when the bonus ends, before she pursues the rider.
        const beat = skylordOwn(fight).inter;
        if (beat?.name === FEEDING_REACH) beat.ground = true;
        // "the earned opening of Feeding Reach only ...: start of the 2.0 s open hold" (cues.tsv, B141).
        sayMoment(ctx, body, 'B141');
        return { openS: ctx.data.number('queen.meal.open_s'), coins: 0, skip: 0, slowTo: null };
      },

      /**
       * The helpers (l.96 "may not attack during it"; l.116 "no Plague Mosquito attack tells or other attacks
       * may overlap it"): the role holds every living helper back while this answers true.
       * PICK (l.116 says what may not overlap the beat and names no moment the hold begins; the contract
       * holds a body back from a new card only, "a card under way goes on", types.ts, Enemy.holdAttackUntil):
       * from the first tick of the Swarm Whine that the beat follows, through its tell, its strike and its
       * recovery, and then through the beat. A Dive told on the tick before the Whine is over before the cone
       * is told, since the Whine's three parts last no less than a Dive's mark stands (held by the data's
       * names in tests/sim/boss/skylord-quiet.test.ts, hold 7); a hold begun at the beat's own first tick
       * would leave a Dive told just before it standing in the cone's tell. Where the way-out check then
       * leaves the beat out (l.116), the helpers were held through the Whine alone.
       * PICK (l.114 "She holds low and open for `queen.meal.open_s` ... instead of the normal recovery"; l.96
       * "during it" names no part of the beat): the feeding opening is the beat's other end, and the helpers
       * are held through it as through the plain recovery.
       */
      quiet(_state, _ctx, fight) {
        const own = skylordOwn(fight);
        if (own.attack === 'call') return true;
        return own.phase === 'beat' && own.inter !== null && own.inter.name === FEEDING_REACH;
      },
    },
  };
}
