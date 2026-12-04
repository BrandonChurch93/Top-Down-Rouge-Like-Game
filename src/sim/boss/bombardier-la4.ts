// Chain Blast: the signature of the Cinder Dung-Roller, the Bombardier of the Scorched Wastes (land 4).
// Its card: game-plan/boss-cards/LA4-scorched-wastes.md l.98 to l.104.
//
//   Sees    (l.99)  "Whenever any of the Dung-Roller's own blasts (Bo1, Bo2, Bo3, Bo4) hits a living Sand
//                    Skitterer helper (cap 3), the Skitterer does not burst instantly. Instead it curls into a
//                    glowing orange Cinder Husk, swelling and hissing while a Landing ring (FX6-6, radius
//                    1.0 L) fills inward around it for `dungroller.chain_tell_s` = 0.9 s."
//   Happens (l.100) "At 0.9 s the ignited Skitterer bursts (0.15 s, Hit). If the Cinder Dung-Roller is inside
//                    that 1.0 L ring, the boss takes `bombardier.self_blast_share` ... and flips onto its
//                    back rim for `dungroller.overturn_open_s` = 2.0 s, open (`open_bonus_boss`, overriding
//                    the kit's 1.5 s self-blast stun). Chain depth is capped at one hop: an ignited
//                    Skitterer's blast turns any other Skitterer it hits into harmless ash rather than
//                    chaining endlessly."
//   Can do  (l.101) "Herd a Sand Skitterer close to the Cinder Dung-Roller ... so a Bo1 lob or Bo2 sphere
//                    ignites the Skitterer right under the boss"
//   Never   (l.102) "Never explodes an ignited Skitterer in less than 0.9 s; never triggers a chain blast
//                    without a full Landing ring; never chains infinitely across helpers."
//   The stronger form (l.104): "Added attack: Magma Boulder (Bo4)": the kit's own slot and barrel; its blast
//                    ignites a Skitterer as the others do (l.99 names Bo4).
//
// What it gives the role (bombardier.ts, BombardierSeams): a helper one of his blasts catches is taken and
// does not die of it (`catches`); when that blast's strike is over, the husks' rings as ground beside the
// loop (`burst`); on every tick the husks' clocks: a husk holds still, bursts on the tick its ring goes
// live, the helpers its ring reaches die, and with him in the ring he flips (`tick`); the flip, with the
// share of a blast of his own (`staggers`, and `staggersInStand` in a stand he stands open in already).
// Its state: the husks, and the tick to which a husk's burst that caught him still flips him.
//
// The husk's hiss (game-plan/sound/cues.tsv l.953, B651) is the tell of that ground, said by the senders
// under the signature's name; its pop (l.954, B652) and the flip (l.489, B177) are said here.
//
// WAITS (asked of the roles' owner, SIGNS A's list of Dec 3, 2026, A2): "hits" is the blast's impact; the
// role takes ground of a signature when the ring's strike is over (`burst`), so the husk's ring begins the
// blast's strike after the hit: never less than the card's tell.
// In a stand he stands open in already (the kit's stun of the keg that lit the husk, an earlier flip) the
// role asks `staggersInStand` (the roles' owner's door, bombardier.ts): the same reckoning, so the husk's
// burst takes the share there too and he stands open the overturn's seconds from the burst, never shorter
// than the stand he stood in (l.100 "overriding the kit's 1.5 s self-blast stun").
// WAITS (the roles' owner's): in the kit's own opening and in a beat neither is asked, so a husk's burst
// that catches him only then takes no share and flips nobody (he stands open there already).
// PICK (the card names no way a husk holds still, and a helper's steps are the enemies' own): the contract's
// own word for a body that "neither moves nor attacks" (Enemy.stunUntil), raised to the tick of its burst.
// That word is the weapons' to write by the contract's line; a door of the role's to hold a helper would
// take its place.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { hypot } from '../../core/math';
import type { BossFight, Ctx, Enemy, Hazard, Json, State, Tick } from '../contract/index';
import { sayMoment } from './beats';
import type { Ground } from './beat';
import type { BombardierAttack, BombardierSeams } from './bombardier';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const CHAIN_BLAST_KEY = 'bombardier.la4';

/** The name on the land card (l.98). */
export const CHAIN_BLAST = 'Chain Blast';

/** The Scorched Wastes. */
const LAND = 4;

/** A Skitterer one of his blasts caught: a Cinder Husk. */
export type Husk = {
  /** The helper, and where it curled up. */
  id: number;
  x: number;
  y: number;
  /** `caught`: taken from the blast. `asked`: its ring was handed to the role on this tick. `told`: its ring is shown. `burst`: its ring is live. */
  state: 'caught' | 'asked' | 'told' | 'burst';
  /** The blast that caught it. */
  attack: BombardierAttack;
  nth: number;
  /** The hazard of its ring (-1 with none), the tick it bursts and the tick its beat is over. */
  hazard: number;
  liveAt: Tick;
  endAt: Tick;
};

export type ChainOwn = {
  husks: Husk[];
  /** A husk's burst caught him: he flips on the role's asking before this tick; 0 with none. */
  flipBy: Tick;
};

export function chainOwn(fight: BossFight): ChainOwn {
  return signOwn<ChainOwn>(fight, CHAIN_BLAST_KEY);
}

/** The ring of a husk, as the role laid it: found by the signature's name and the place. */
function ringOf(state: State, k: Husk): Hazard | null {
  return state.hazards.find((h) => h.attack === CHAIN_BLAST && h.phase !== 'spent' && h.shape.kind === 'circle' && h.shape.x === k.x && h.shape.y === k.y) ?? null;
}

/** The helper of a husk, while it lives. */
function helperOf(state: State, k: Husk): Enemy | null {
  return state.enemies.find((e) => e.id === k.id && !e.gone) ?? null;
}

/**
 * A husk whose ring was asked for: shown where the role laid it. Where the knight had no way out of it the
 * role laid none ("never triggers a chain blast without a full Landing ring", l.102): that Skitterer dies
 * as the kit has a helper die that a blast catches.
 */
function settle(state: State, ctx: Ctx, own: ChainOwn): void {
  for (const k of [...own.husks]) {
    if (k.state !== 'asked') continue;
    const h = ringOf(state, k);
    if (h) {
      k.state = 'told';
      k.hazard = h.id;
      k.liveAt = h.liveAt;
      k.endAt = h.endAt;
      continue;
    }
    own.husks = own.husks.filter((x) => x !== k);
    if (helperOf(state, k)) ctx.modules.enemies.kill(state, ctx, k.id, null);
  }
}

/**
 * The flip a husk's burst that caught him is owed, given once, while that burst is live: the overturn's
 * seconds, with the share of a blast of his own; and the flip is said ("signature or counter moment: Chain
 * Blast", game-plan/sound/cues.tsv l.489, B177).
 */
function flip(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number; blast: true } | null {
  const own = chainOwn(fight);
  if (state.clock.tick >= own.flipBy) return null;
  own.flipBy = 0;
  sayMoment(ctx, body, 'B177');
  return { openS: ctx.data.number('dungroller.overturn_open_s'), blast: true };
}

/** Chain Blast, for the Bombardier's role: `bombardier(frame, [chainBlast()])`. */
export function chainBlast(): Signature<BombardierSeams> {
  return {
    land: LAND,
    role: 'Bombardier',
    name: CHAIN_BLAST,
    key: CHAIN_BLAST_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: ChainOwn & Record<string, Json> = { husks: [], flipBy: 0 };
        laySignOwn(fight, CHAIN_BLAST_KEY, own);
      },

      /**
       * Sees (l.99): "Whenever any of the Dung-Roller's own blasts (Bo1, Bo2, Bo3, Bo4) hits a living Sand
       * Skitterer helper ..., the Skitterer does not burst instantly. Instead it curls into a ... Cinder
       * Husk": the helper is taken and does not die of this blast; it holds still where it is (the file's
       * head) at least the card's tell.
       * PICK (l.102 "Never explodes an ignited Skitterer in less than 0.9 s"; the card names no case of a
       * husk a later blast of his catches): it stays the husk it is, on its own ring's clock.
       */
      catches(state, ctx, fight, _body, helper, blast) {
        const own = chainOwn(fight);
        if (own.husks.some((k) => k.id === helper.id)) return true;
        const tick = state.clock.tick;
        own.husks.push({ id: helper.id, x: helper.pos.x, y: helper.pos.y, state: 'caught', attack: blast.attack, nth: blast.nth, hazard: -1, liveAt: 0, endAt: 0 });
        helper.stunUntil = Math.max(helper.stunUntil, tick + ctx.ticks(ctx.data.number('dungroller.chain_tell_s')));
        return true;
      },

      /**
       * Sees (l.99): "a Landing ring (FX6-6, radius 1.0 L) fills inward around it for
       * `dungroller.chain_tell_s` = 0.9 s"; Happens (l.100): "the ignited Skitterer bursts (0.15 s, Hit)":
       * told of a ring whose strike is over (WAITS, the file's head), the husks that blast caught get their
       * rings, as ground beside the loop (`dungroller.chain_radius_L`, `dungroller.chain_beat_s`, Hit, once).
       * The role adds the first loop's extra tell and checks the rings for a way out.
       */
      burst(state, ctx, fight, _body, blast) {
        const own = chainOwn(fight);
        settle(state, ctx, own);
        const caught = own.husks.filter((k) => k.state === 'caught' && k.attack === blast.attack && k.nth === blast.nth);
        if (caught.length === 0) return null;
        for (const k of caught) k.state = 'asked';
        const rings: Ground = {
          name: CHAIN_BLAST,
          class: 'Hit',
          tellS: ctx.data.number('dungroller.chain_tell_s'),
          lifeS: ctx.data.number('dungroller.chain_beat_s'),
          once: true,
          marks: caught.map((k) => ({ kind: 'circle' as const, x: k.x, y: k.y, r: ctx.data.number('dungroller.chain_radius_L') })),
        };
        return rings;
      },

      /**
       * Each tick, of every husk whose ring is shown.
       * It holds still to its burst (the file's head). On the tick its ring goes live it bursts: its pop is
       * said ("the Cinder Husk bursts at 0.9 s", game-plan/sound/cues.tsv l.954, B652), the Skitterer dies,
       * and "an ignited Skitterer's blast turns any other Skitterer it hits into harmless ash rather than
       * chaining endlessly" (l.100): a helper whose hurt circle the ring reaches dies as a body dies with
       * no weapon and is no husk (the role's own measure and call of a helper a blast catches,
       * bombardier.ts). "If the Cinder Dung-Roller is inside that 1.0 L ring" (l.100): the ring reaches his
       * hurt circle on that tick (the role's own measure of a blast that catches him), and he flips on the
       * role's asking while the burst is live.
       * PICK (l.100 "any other Skitterer it hits"; the card names no case of another husk in the ring): a
       * husk already ignited is no "other Skitterer" to turn to ash: it keeps its own ring and its clock.
       * PICK (the card names no case of a ring taken off before it bursts, a Rise again): no chain blast
       * without its ring (l.102): that Skitterer dies as the kit has a caught helper die.
       * PICK (the card names no case of a husk the knight kills): its ring stands and bursts as it was told.
       */
      tick(state, ctx, fight, body) {
        const own = chainOwn(fight);
        const tick = state.clock.tick;
        settle(state, ctx, own);
        for (const k of [...own.husks]) {
          if (k.state === 'burst') {
            if (tick >= k.endAt) own.husks = own.husks.filter((x) => x !== k);
            continue;
          }
          if (k.state !== 'told') continue;
          const helper = helperOf(state, k);
          if (tick < k.liveAt) {
            if (ringOf(state, k)) {
              if (helper && helper.stunUntil < k.liveAt) helper.stunUntil = k.liveAt;
              continue;
            }
            own.husks = own.husks.filter((x) => x !== k);
            if (helper) ctx.modules.enemies.kill(state, ctx, k.id, null);
            continue;
          }
          k.state = 'burst';
          sayMoment(ctx, body, 'B652');
          if (helper) ctx.modules.enemies.kill(state, ctx, k.id, null);
          const r = ctx.data.number('dungroller.chain_radius_L');
          for (const e of [...state.enemies]) {
            if (e.form !== 'helper' || e.gone || own.husks.some((x) => x.id === e.id) || hypot(e.pos.x - k.x, e.pos.y - k.y) > r + e.hurtRadius) continue;
            ctx.modules.enemies.kill(state, ctx, e.id, null);
          }
          if (!body.gone && hypot(body.pos.x - k.x, body.pos.y - k.y) <= r + body.hurtRadius) own.flipBy = k.endAt;
        }
      },

      /**
       * Happens (l.100): "the boss takes `bombardier.self_blast_share` ... and flips onto its back rim for
       * `dungroller.overturn_open_s` = 2.0 s, open (..., overriding the kit's 1.5 s self-blast stun)": he
       * stands open, with the share of a blast of his own first (`flip`).
       */
      staggers(state, ctx, fight, body) {
        return flip(state, ctx, fight, body);
      },

      /** The same, asked while he stands open in a stand already (the file's head): the one reckoning. */
      staggersInStand(state, ctx, fight, body) {
        return flip(state, ctx, fight, body);
      },
    },
  };
}
