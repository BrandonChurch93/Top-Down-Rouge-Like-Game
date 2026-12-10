// Crossfire: the signature of the Twin Forge-Wardens, the Bombardier of the Ashen Citadel (land 6).
// Its card: game-plan/boss-cards/LA6-ashen-citadel.md l.79 to l.85; the body's lines l.63 to l.70; the land
// table's rows l.74 to l.77; the land's own row l.240.
//
//   Body    (l.63)  "Two hulking, squat blackened-iron armoured wardens sharing one health bar"
//           (l.64)  "the Cannon Warden keeps 4 L away (`warden.gunner_keep_L` = 4.0) with his four-barrel
//                    cannon levelled, while the Hammer Warden plods steadily toward the rider at Walk"
//           (l.66)  "Both wardens tramp through the ember smoke shoulder to shoulder"
//   Sees    (l.80)  "The Hammer Warden walks toward the rider while the Cannon Warden stays 4 L away firing
//                    Quad-Barrel Lob (Bo1) rings, and the Hammer Warden launches Ingot Bowl (Bo2) and
//                    Slag-Vent Slam (Bo3). Whenever a Landing ring or blast of one warden overlaps the other
//                    warden, a bright pale-gold rim light flashes on the overlapping warden's own body, and
//                    a broken pale-gold foot rim (separated segments) shows at his feet during the tell."
//   Happens (l.81)  "If any blast from one warden hits the other warden, it deals
//                    `bombardier.self_blast_share` damage to their shared health bar and drops the struck
//                    warden into a 1.5 s open stagger (`warden.crossfire_open_s` = 1.5, `open_bonus_boss`),
//                    while also killing any Ash Thrall helpers caught in the blast."
//   Can do  (l.82)  "Kite the pursuing Hammer Warden straight into the Cannon Warden's marked 1.4 L
//                    Quad-Barrel Lob rings, or bait Ingot Bowl toward the Cannon Warden"
//   Never   (l.83)  "Never hurts the rider without a full marked ring or lane; never lets both wardens fire
//                    overlapping unmarked blasts; never heals one warden from the other"
//   Table   (l.74)  the Lob's recovery: "Steps back into his 4 L stance ... while the Hammer Warden keeps
//                    marching"; (l.75) Ingot Bowl, the Hammer Warden's: "Held taut backswing"; its recovery
//                    "0.6 s; or 1.5 s open Crossfire stun if caught in a blast ... Resumes rest march toward
//                    the rider. If stunned by Crossfire, holds the open Opening pose for 1.5 s";
//                    (l.76) Slag-Vent Slam: "Plants both iron boots wide at the centre of the four rings",
//                    "4 Landing rings (1.5 L radius) in a plus shape ahead, behind, left and right at 2.5 L
//                    around Hammer Warden"; (l.77) Molten Crucible, "7 (both wardens)": "both wardens break
//                    into a heavy clanking jog outward at Run speed ... dig their iron heels outside the
//                    ring rim".
//
// WHICH BODY IS WHICH. The role's own body, the fight's first, is the Cannon Warden: the loop is his, he
// keeps his length from the rider (`keeps`) and the Keg Lob is thrown as the kit throws it. The second body
// (bombardier.ts, `twin`: a part that shares the bar) is the Hammer Warden: he walks at the rider, the Fuse
// Roll starts at his feet (`from`) and the four of the Powder Ring stand round him (`rings`). The Great
// Barrel is set by the first body as the kit sets it; it is both wardens' (l.77).
//
// What it gives the role (bombardier.ts, BombardierSeams): `twin`, `keeps`, `from`, `rings`, `blasted`,
// `before`. It lays no hazard and no mark of its own: every ring and lane is the kit's, told as the kit
// tells it. It moves nobody but the second body, through the role's own hand, and writes nothing of the
// knight's.
//
// THE RIM (l.80) is the picture's, read here: `rimsOf` says which warden a ring of the other's reaches and
// whether such a ring is still in its tell (the foot rim). It is no ground mark: it is drawn on the body.
//
// THE SOUNDS (l.85; game-plan/sound/cues.tsv): no cue names Crossfire as its moment. B259 is "the Opening
// pose held by both wardens together ... at Crossfire only the one struck warden staggers": the loop's
// opening's, not this file's. This file says nothing.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE ROLES' TWO WORDS in `twin`'s answer (agent/boss-2 2802558e, asked Dec 4, 2026):
// - `open` (l.76, l.77 "straight to 2.0 s open for both wardens"): said on every tick the second body is asked
//   in the loop's opening. He is asked before the loop's own step of a tick, so he is open one tick after the
//   first body and as many ticks as he.
// - `run` (l.77 "at Run speed"): said on his way out of the Molten Crucible's ring.
//
// THE PLUS INSIDE THE WALL (row O1851; the lead's ruling of Dec 6, 2026, 9:00 PM MT: "PICK YES, a row of its
// own: the Hammer Warden is drawn in before the Slag-Vent Slam by the same rule as O1807, so the plus of four
// rings stands whole inside the ring wall"; ENEMIES-bosses.md l.127 "No attack lands from outside the ring").
// The rule of O1807 (the lead, Dec 6, 2026, 4:52 PM MT; the role's own body: bombardier.ts, `walksIn`): "with
// the ring locked, before the tell he walks toward the rings middle until he stands no farther from it than r
// less the cards away ..., then tells; the loops order stands". Here it is the Hammer Warden's, round whom
// the card lays the plus (l.76): `before` holds the Slam back while he stands too far out, `twin` walks him in.
import { cos, sin } from '../../core/math';
import { enemyById, leftOf } from '../contract/index';
import type { BossFight, Enemy, Json, State, Tick, Vec } from '../contract/index';
import { bombardierKit, bombardierOwn } from './bombardier';
import type { BombardierAttack, BombardierKit, BombardierSeams } from './bombardier';
import { angleTo, dist, laySignOwn, signOwn, unitOf } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const CROSSFIRE_KEY = 'bombardier.la6';

/** The signature's name (views.json, bossSignatures). */
const NAME = 'Crossfire';
/** The word the second body carries as a part of its boss (role.ts, partName): the Hammer Warden. */
export const HAMMER = 'hammer';

export type CrossfireOwn = {
  /**
   * How many times in this fight a blast of one warden has dropped the other into the Crossfire's stagger. A
   * blast that catches a warden who stands open already takes its share and staggers no more (the role's
   * rule, bombardier.ts): the role's own `blasted` counts the shares.
   */
  crossfires: number;
  /** The id of the warden last struck so, and the tick; -1 before the first. */
  struck: number;
  at: Tick;
  /**
   * The Hammer Warden's walk in before a Slag-Vent Slam (`before`): the ticks of walking the Slam still waits
   * for him. Left out while it waits for none: the state of a fight in which he never stood too far out is as
   * it was.
   */
  inward?: number;
};

export function crossfireOwn(fight: BossFight): CrossfireOwn {
  return signOwn<CrossfireOwn>(fight, CROSSFIRE_KEY);
}

/** The Hammer Warden where he stands on the field; null before the role has laid him or when he is gone. */
export function hammerOf(state: State, fight: BossFight): Enemy | null {
  const kept = bombardierOwn(fight).twin;
  const part = kept ? enemyById(state, kept.id) : undefined;
  return part && !part.gone ? part : null;
}

/**
 * How far outside the place a Slag-Vent Slam may be told from the Hammer Warden stands, in L: nought or less
 * where it may be told. The place is the role's own of O1807 (bombardier.ts, `tooFarOut`), read for the body
 * the card lays the plus round (l.76): no farther from the middle of a locked ring than the ring's radius
 * less the card's length to its rings, so that the middle of every ring of the plus lies inside the wall.
 */
function tooFarOut(fight: BossFight, hammer: Enemy, kit: BombardierKit): number {
  const ring = fight.ring;
  if (!ring || !ring.locked) return 0;
  return dist(hammer.pos, ring) - Math.max(0, ring.r - kit.ring.awayL);
}

/** True while the Cannon Warden stands waiting at the Slam's joint (`before`: a stand of no opening, the Slam next). */
function waitsForSlam(fight: BossFight): boolean {
  const loop = bombardierOwn(fight);
  return loop.phase === 'beat' && loop.inter?.part === 'stand' && loop.inter.next === 'ring';
}

/**
 * Whose an attack is, by the land's table: the Keg Lob the Cannon Warden's (l.74, the fight's first body),
 * the Fuse Roll and the Powder Ring the Hammer Warden's (l.75, l.76), the Great Barrel both wardens'
 * (l.77 "7 (both wardens)": null). Before the Hammer Warden stands, every attack is the first body's.
 */
function throwerOf(fight: BossFight, hammer: Enemy | null, attack: BombardierAttack): number | null {
  if (attack === 'barrel') return null;
  if (attack === 'lob' || !hammer) return fight.enemyId;
  return hammer.id;
}

/** A warden's rim light (l.80). */
export type Rim = {
  /** The warden's body. */
  id: number;
  /** True while a ring that reaches him is still in its tell: the broken foot rim shows at his feet. */
  foot: boolean;
};

/**
 * The rim light for the picture (l.80 "Whenever a Landing ring or blast of one warden overlaps the other
 * warden, a bright pale-gold rim light flashes on the overlapping warden's own body, and a broken pale-gold
 * foot rim ... shows at his feet during the tell"): each warden a ring of the OTHER's reaches on this tick,
 * the first body before the second. A ring reaches a warden by the measure a blast catches him by
 * (bombardier.ts, `light`: his hurt circle). A ring of both wardens' (the Great Barrel) and a warden's own
 * light none.
 */
export function rimsOf(state: State, fight: BossFight): Rim[] {
  const first = enemyById(state, fight.enemyId);
  const hammer = hammerOf(state, fight);
  if (!first || first.gone || !hammer) return [];
  const out: Rim[] = [];
  for (const warden of [first, hammer]) {
    let lit = false;
    let foot = false;
    for (const b of bombardierOwn(fight).blasts) {
      const by = throwerOf(fight, hammer, b.attack);
      if (by === null || by === warden.id) continue;
      if (dist(warden.pos, b) > b.r + warden.hurtRadius) continue;
      lit = true;
      if (!b.lit) foot = true;
    }
    if (lit) out.push({ id: warden.id, foot });
  }
  return out;
}

/** Crossfire, for the Bombardier's role: `bombardier(frame, [crossfire()])`. */
export function crossfire(): Signature<BombardierSeams> {
  /**
   * Where the Hammer Warden heads on a tick, and the roles' word for how (`open`: he stands open; `run`: he
   * goes at Run); null: he stands.
   * - Before he stands on the field, and through the walk in: beside the Cannon Warden, "shoulder to
   *   shoulder" (l.66). PICK (l.66 names no side): on his left as he faces the rider, their bodies touching.
   * - Through his own attacks he stands: the tell, the strike and the recovery of the Fuse Roll (l.75 "Held
   *   taut backswing ... knees bent deep"; "Lets the heavy hammer follow through") and of the Powder Ring
   *   (l.76 "Plants both iron boots wide at the centre of the four rings"). Through the loop's opening
   *   he stands open (l.76 "Hammer stays wedged flat on the smoking floor as Hammer Warden drops into the
   *   open Opening pose"; l.76, l.77 "2.0 s open for both wardens").
   * - At the Great Barrel he stands while the Cannon Warden sets it and leaves when the Cannon Warden runs
   *   (l.77 "Hammer Warden taps the crucible rim ... both wardens break into a heavy clanking jog outward";
   *   the role's `way` is chosen on the first tick of the first body's run): straight out of the ring from
   *   the spot through where he stands, at Run (l.77 "at Run speed"), and he stands once he is clear of
   *   it, and from its burst on.
   *   PICK (l.77 "just outside the 3.5 L ring" names no length): clear of the ring by his own body.
   * - While a walk in before the Slag-Vent Slam is under way, the Cannon Warden's (the role's, O1807) or his
   *   own (`before`, O1851), he walks toward the ring's middle where he stands too far out for the plus, and
   *   stands where he does not: he does not march out again at a knight by the wall while the Slam waits.
   *   PICK (the ruling names no last stride): whole strides, as the role's; he stops on the first tick he
   *   stands no farther out than the ruling's length.
   * - Else he walks at the rider (l.64 "plods steadily toward the rider at Walk"; l.74 "while the Hammer
   *   Warden keeps marching").
   *   PICK (l.64 names no place he stops; a part and the mount pass through one another, role.ts addPart):
   *   he walks until his body touches the knight's (`rider_body_radius_L`) and stands there, so that he
   *   never stands on the knight. To undo: the rider's own place.
   */
  function heads(state: State, fight: BossFight, body: Enemy, hammer: Enemy | null, radius: number, bodyOfRider: number, kit: BombardierKit): { at: Vec; word?: 'open' | 'run' } | null {
    const loop = bombardierOwn(fight);
    const rider = state.rider.pos;
    if (!hammer || loop.phase === 'start') {
      const u = unitOf(leftOf(angleTo(body.pos, rider, loop.aim)));
      return { at: { x: body.pos.x + u.x * (body.radius + radius), y: body.pos.y + u.y * (body.radius + radius) } };
    }
    if (loop.phase === 'opening') return { at: hammer.pos, word: 'open' };
    const busy = loop.phase === 'windup' || loop.phase === 'tell' || loop.phase === 'strike' || loop.phase === 'recovery';
    if (busy && (loop.attack === 'roll' || loop.attack === 'ring')) return null;
    if (busy && loop.attack === 'barrel') {
      const barrel = loop.blasts.find((b) => b.attack === 'barrel' && !b.lit);
      if (!barrel || loop.way === null) return null;
      const clear = barrel.r + hammer.hurtRadius + hammer.radius;
      if (dist(hammer.pos, barrel) >= clear) return null;
      const u = unitOf(angleTo(barrel, hammer.pos, angleTo(loop.fled, barrel, loop.aim)));
      return { at: { x: barrel.x + u.x * clear, y: barrel.y + u.y * clear }, word: 'run' };
    }
    if (loop.inward !== undefined || waitsForSlam(fight)) {
      const ring = fight.ring;
      return ring && tooFarOut(fight, hammer, kit) > 0 ? { at: { x: ring.x, y: ring.y } } : null;
    }
    const touch = hammer.radius + bodyOfRider;
    const away = dist(hammer.pos, rider);
    if (away <= touch) return null;
    const u = unitOf(angleTo(rider, hammer.pos, loop.aim));
    return { at: { x: rider.x + u.x * touch, y: rider.y + u.y * touch } };
  }

  return {
    land: 6,
    role: 'Bombardier',
    name: NAME,
    key: CROSSFIRE_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        laySignOwn<CrossfireOwn & Record<string, Json>>(fight, CROSSFIRE_KEY, { crossfires: 0, struck: -1, at: -1 });
      },

      /**
       * The second body (l.63 "Two ... wardens sharing one health bar"): the Hammer Warden, a body of the
       * first's own size (l.63 "2.5x the knight's size per warden").
       */
      twin(state, ctx, fight, body) {
        const hammer = hammerOf(state, fight);
        // A wait the loop left (a Rise again, a stand of another's) is over: its ticks are not kept for a later Slam.
        const own = crossfireOwn(fight);
        if (own.inward !== undefined && !waitsForSlam(fight)) delete own.inward;
        const at = heads(state, fight, body, hammer, body.radius, ctx.data.number('rider_body_radius_L'), bombardierKit(ctx.data, state.meta.level.land));
        if (!at) return null;
        const answer = { name: HAMMER, at: at.at, radiusL: body.radius };
        return at.word === 'open' ? { ...answer, open: true } : at.word === 'run' ? { ...answer, run: true } : answer;
      },

      /** "the Cannon Warden keeps 4 L away (`warden.gunner_keep_L` = 4.0)" (l.64): one keep, a band of no width. */
      keeps(_state, ctx) {
        const keep = ctx.data.number('warden.gunner_keep_L');
        return { fromL: keep, toL: keep };
      },

      /**
       * Ingot Bowl is the Hammer Warden's (l.75 "Drops a glowing white-hot iron ingot ... onto the basalt
       * tiles ahead of his feet ... batting it rolling fast down the 7 L lane"): the lane starts at the
       * front edge of HIS body, as the kit's starts at the front edge of the Bombardier's
       * (ENEMIES-bosses.md l.153), toward the rider.
       */
      from(state, _ctx, fight, _body, attack) {
        if (attack !== 'roll') return null;
        const hammer = hammerOf(state, fight);
        if (!hammer) return null;
        const u = unitOf(angleTo(hammer.pos, state.rider.pos, bombardierOwn(fight).aim));
        return { x: hammer.pos.x + u.x * hammer.hurtRadius, y: hammer.pos.y + u.y * hammer.hurtRadius };
      },

      /**
       * Slag-Vent Slam's four rings stand round the Hammer Warden (l.76 "in a plus shape ahead, behind, left
       * and right at 2.5 L around Hammer Warden; the centre is the boss's own"): the kit's rings as it made
       * them round the first body, each at its own length and of its own size, carried to him and turned so
       * that the kit's ring ahead (its first) lies on HIS aim at the rider.
       */
      rings(state, _ctx, fight, body, attack, _nth, rings) {
        if (attack !== 'ring') return null;
        const hammer = hammerOf(state, fight);
        const ahead = rings[0];
        if (!hammer || !ahead) return null;
        const was = angleTo(body.pos, ahead, bombardierOwn(fight).aim);
        const turn = angleTo(hammer.pos, state.rider.pos, was) - was;
        const c = cos(turn);
        const s = sin(turn);
        return {
          rings: rings.map((k) => {
            const dx = k.x - body.pos.x;
            const dy = k.y - body.pos.y;
            return { x: hammer.pos.x + (dx * c - dy * s) + 0, y: hammer.pos.y + (dx * s + dy * c) + 0, r: k.r };
          }),
        };
      },

      /**
       * "If any blast from one warden hits the other warden ... drops the struck warden into a 1.5 s open
       * stagger (`warden.crossfire_open_s`" (l.81). The share is the role's (one blast, one share).
       * A warden caught by a blast of his own is the kit's (ENEMIES-bosses.md l.362: the kit's own stun), and
       * so is either caught by the Great Barrel, which is both wardens' (l.77) and no warden's on the other:
       * PICK (l.81 "from one warden hits the other warden" names no blast of both). To undo: the Crossfire's
       * seconds for either body the barrel catches.
       */
      blasted(state, ctx, fight, _body, blast) {
        const by = throwerOf(fight, hammerOf(state, fight), blast.attack);
        if (by === null || by === blast.caught) return null;
        const own = crossfireOwn(fight);
        own.crossfires += 1;
        own.struck = blast.caught;
        own.at = state.clock.tick;
        return { openS: ctx.data.number('warden.crossfire_open_s') };
      },

      /**
       * The Hammer Warden's attacks wait for him (l.75 "If stunned by Crossfire, holds the open Opening pose
       * for 1.5 s"; the role's word: an attack thrown from the second body while it stands open is the
       * signature's to hold back): while he stands open under a blast, no Fuse Roll and no Powder Ring
       * begins; the Cannon Warden stands where he is, not open, and is asked again on the next tick.
       *
       * The Slag-Vent Slam waits for his walk in (row O1851, the head of this file): asked while he stands too
       * far out for the plus (`tooFarOut`), the Cannon Warden stands where he is, not open, and is asked again
       * on the next tick, while `twin` walks the Hammer Warden toward the ring's middle; the Slam is told on
       * the first asking he stands no farther out than the ruling's length. The loop's order stands: nothing
       * takes the Slam's place while it waits.
       * PICK (the ruling names no end of a walk that does not arrive; the role's own PICK of O1807 is the
       * ticks of a walk across the whole ring at its Walk, bombardier.ts `walkInTicks`): the Slam waits for
       * as many ticks of his walking; a tick a Freeze holds him is none of them (LR67).
       * PICK (the same; ENEMIES-bosses.md l.144, l.145 "the plain attack ... in the place of" an attack that
       * cannot be made fairly, and "If the plain attack itself would fail the check ..., the boss takes its
       * rest instead"): when the ticks are used and he still stands too far out, the Keg Lob takes the Slam's
       * place (`plain`, the role's own answer for a walk that did not arrive: row O1968; bombardier.ts,
       * `before`), as the role's own walk before a Powder Ring ends (O1807): no ring is laid outside the wall,
       * what follows the Slam follows the Lob and the loop does not stop. To undo: `skip`, the Slam left out
       * and nothing in its place.
       */
      before(state, ctx, fight, _body, attack) {
        if (attack !== 'roll' && attack !== 'ring') return null;
        const kept = bombardierOwn(fight).twin;
        const hammer = hammerOf(state, fight);
        if (!kept || !hammer) return null;
        if (state.clock.tick < kept.openUntil) return { at: null, openS: 0 };
        if (attack !== 'ring') return null;
        const own = crossfireOwn(fight);
        const kit = bombardierKit(ctx.data, state.meta.level.land);
        if (tooFarOut(fight, hammer, kit) <= 0) {
          delete own.inward;
          return null;
        }
        own.inward ??= kit.walkLs > 0 ? ctx.ticks((2 * fight.ring!.r) / kit.walkLs) : 0;
        if (own.inward <= 0) {
          delete own.inward;
          return { plain: true };
        }
        if (state.clock.tick >= hammer.stunUntil) own.inward -= 1;
        return { at: null, openS: 0 };
      },
    },
  };
}
