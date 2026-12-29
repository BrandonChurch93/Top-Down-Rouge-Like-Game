// Trample the Buds: the signature of the Spore Duchess, the Bombardier of the Gloaming Glade (land 7).
// Its card: game-plan/boss-cards/LA7-gloaming-glade.md l.108 to l.115.
//
//   Sees    (l.109) "a Cap Lob ring that bursts without catching the knight leaves a bud at its centre: a
//                    small ochre knob with a thin dotted plum-grey circle of radius `duchess.trample_L` =
//                    0.6 L round it; the bud itself swells in three steps over `duchess.bud_grow_s` = 2.0 s
//                    and the circle does not fill. The circle is a growth mark, never the danger colour, and
//                    it never hurts."
//   Happens (l.110) "a bud the knight rides over while it grows is crushed in a harmless puff. A bud left
//                    alone grows into a Cap-Blight Toadstool (the land's Sapper, its own card and moves),
//                    counted in the Bombardier's helper cap; at the cap, a bud withers instead. If every bud
//                    one Cap Lob left is crushed (at least two), her spores fail: ... she wilts for
//                    `duchess.wilt_open_s` = 2.0 s, open (`open_bonus_boss`), in place of the next rest."
//   Can do  (l.111) "dodge each cap, then turn back and ride over the buds in the rings you just left."
//   Never   (l.112) "a bud never grows under the knight, a crushed bud never hurts, and only Cap Lob makes
//                    buds, so the rule is one thing to learn."
//
// What it gives the role (bombardier.ts, BombardierSeams): it hears each ring's end (`burst`) and each Cap
// Lob's first ring (`locked`); on every tick it grows, crushes and counts its buds (`tick`); and at the
// joint of a rest it plays the wilt in the rest's place (`beat`, `beatTick`). It lays no hazard, changes no
// ring and moves nobody. A bud that grows is a helper the frame brings in (role.ts, Frame.helper), under
// the role's own cap (the roles' agent's word of Dec 3, 2026: the helpers alive are counted against
// bombardierKit(...).helperCap, and the maker takes the frame).
//
// The buds and their circles are no marks of the contract (a neutral thing, "never the danger colour"): the
// picture reads them from this file's state (`budsOf`).
//
// The sounds (l.115; game-plan/sound/cues.tsv): `bud_creak_grow` (B302, "from the burst of a Cap Lob ring
// that missed, while the bud swells"), `bud_crush_puff` (B303), `duchess_wilt_sigh` (B305, "the wilt"):
// moments of the boss, said here on the tick a bud is born, a bud is crushed, the wilt begins.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE LEAST COUNT OF BUDS:
// - The data's name for "(at least two)" (l.110) is `duchess.wilt_buds_min` (DV31; src/data/settings.json
//   holds it). It is read `namedOrNull`: on a data set that names none the wilt is off, and no stand-in is
//   typed.
import { hypot } from '../../core/math';
import type { BossFight, Ctx, Json, State, Tick } from '../contract/index';
import { keyedMoment, sayMoment } from './beats';
import { bombardierKit, bombardierOwn } from './bombardier';
import type { BombardierSeams } from './bombardier';
import { laySignOwn, namedOrNull, signOwn } from './role';
import type { Frame, Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const TRAMPLE_KEY = 'bombardier.la7';

/** The signature's name: the name of the wilt among the role's beats. */
const NAME = 'Trample the Buds';
/** The behaviour of the body a bud grows into: "the land's Sapper" (l.110), the roster's own word. */
const SAPPER = 'Sapper';
/** The name the data is asked for the least count of buds by (THE LEAST COUNT OF BUDS, above). */
const LEAST = 'duchess.wilt_buds_min';
/** The cues of the plan's sound list (game-plan/sound/cues.tsv): ids, no measures. */
const CREAK = 'B302';
const PUFF = 'B303';
const SIGH = 'B305';

/** A bud that grows. */
export type Bud = {
  x: number;
  y: number;
  /** The radius of its dotted circle: `duchess.trample_L`. */
  r: number;
  /** The tick it was born (its ring's strike was over) and the tick its growing is over. */
  born: Tick;
  grows: Tick;
  /** The Cap Lob that left it, counted from the fight's first, and its ring's number in it. */
  lob: number;
  nth: number;
};

export type TrampleOwn = {
  buds: Bud[];
  /** The Cap Lobs whose first ring has locked, counted. */
  lobs: number;
  /** The Cap Lobs not judged yet: how many buds each left and how many of them were crushed. */
  open: { lob: number; left: number; crushed: number }[];
  /** True from the tick every bud of a Cap Lob was crushed to the wilt: the next rest is hers. */
  owed: boolean;
  /** The buds crushed, grown into a Sapper and withered in this fight, counted. */
  crushed: number;
  grew: number;
  withered: number;
  /** The wilts of this fight, counted, and the tick the last began; -1 before the first. */
  wilts: number;
  wilted: Tick;
};

export function trampleOwn(fight: BossFight): TrampleOwn {
  return signOwn<TrampleOwn>(fight, TRAMPLE_KEY);
}

/**
 * The buds for the picture (l.109): where each is, its circle's radius, and the share of its growing that
 * is done, from nothing to whole ("swells in three steps": the steps are the picture's).
 */
export function budsOf(fight: BossFight, tick: Tick): { x: number; y: number; r: number; grown: number }[] {
  return trampleOwn(fight).buds.map((b) => ({ x: b.x, y: b.y, r: b.r, grown: b.grows > b.born ? (tick - b.born) / (b.grows - b.born) : 0 }));
}

/** Trample the Buds, for the Bombardier's role: `bombardier(frame, [trampleTheBuds(frame)])`. */
export function trampleTheBuds(frame: Frame): Signature<BombardierSeams> {
  /** The helpers alive, as the role counts them against its cap (bombardier.ts, liveHelpers). */
  function alive(state: State): number {
    let live = 0;
    for (const e of state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
    return live;
  }

  /** Is a ring of a Cap Lob still to come or to burst? */
  function lobbing(state: State, ctx: Ctx, fight: BossFight): boolean {
    const bag = bombardierOwn(fight);
    if (bag.blasts.some((b) => b.attack === 'lob')) return true;
    if (bag.attack !== 'lob' || bag.lob.cancelled) return false;
    if (bag.phase !== 'windup' && bag.phase !== 'tell' && bag.phase !== 'strike') return false;
    return bag.lob.thrown < bombardierKit(ctx.data, state.meta.level.land).lob.count;
  }

  /**
   * The Cap Lobs whose buds are all gone are judged: "If every bud one Cap Lob left is crushed (at least
   * two), her spores fail" (l.110). The last Cap Lob is judged when no ring of it is to come.
   */
  function judge(state: State, ctx: Ctx, fight: BossFight): void {
    const own = trampleOwn(fight);
    const least = namedOrNull(ctx.data, LEAST);
    const waits = lobbing(state, ctx, fight);
    own.open = own.open.filter((t) => {
      if (own.buds.some((b) => b.lob === t.lob) || (t.lob === own.lobs && waits)) return true;
      if (least !== null && t.left >= least && t.crushed === t.left) own.owed = true;
      return false;
    });
  }

  return {
    land: 7,
    role: 'Bombardier',
    name: NAME,
    key: TRAMPLE_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: TrampleOwn & Record<string, Json> = { buds: [], lobs: 0, open: [], owed: false, crushed: 0, grew: 0, withered: 0, wilts: 0, wilted: -1 };
        laySignOwn(fight, TRAMPLE_KEY, own);
      },

      /** A Cap Lob's first ring has locked: its buds are counted together. */
      locked(_state, _ctx, fight, _body, attack, nth) {
        if (attack !== 'lob' || nth > 0) return;
        const own = trampleOwn(fight);
        own.lobs += 1;
        own.open.push({ lob: own.lobs, left: 0, crushed: 0 });
      },

      /**
       * Sees (l.109): a Cap Lob ring's strike is over and it did not catch the knight: a bud at its middle.
       * Never (l.112) "only Cap Lob makes buds": a ring of another attack leaves none.
       */
      burst(state, ctx, fight, body, blast) {
        if (blast.attack !== 'lob' || blast.hit) return null;
        const own = trampleOwn(fight);
        const tally = own.open.find((t) => t.lob === own.lobs);
        if (!tally) return null;
        const born = state.clock.tick;
        own.buds.push({
          x: blast.x, y: blast.y, r: ctx.data.number('duchess.trample_L'),
          born, grows: born + ctx.ticks(ctx.data.number('duchess.bud_grow_s')), lob: tally.lob, nth: blast.nth,
        });
        tally.left += 1;
        sayMoment(ctx, body, CREAK);
        return null;
      },

      /**
       * Happens (l.110), on every tick: a bud the knight rides over is crushed; a bud whose seconds are over
       * grows into the land's Sapper where the cap has room, and withers where it has none.
       * PICK (l.110 "rides over" names no measure; l.109 gives the bud "a thin dotted ... circle of radius
       * `duchess.trample_L`"): the knight rides over a bud when his middle is inside its circle, the rim
       * counted.
       * Never (l.112) "a bud never grows under the knight": the crushing is judged first, so a bud he stands
       * on at the tick its seconds are over is crushed.
       * PICK (l.110 "at the cap, a bud withers instead" names no other end): a bud also withers where the
       * frame has no body or no place for it (Frame.helper answers null).
       */
      tick(state, ctx, fight, body) {
        const own = trampleOwn(fight);
        if (own.buds.length > 0) {
          const rider = state.rider.pos;
          const tick = state.clock.tick;
          const cap = bombardierKit(ctx.data, state.meta.level.land).helperCap;
          const stay: Bud[] = [];
          for (const b of own.buds) {
            const tally = own.open.find((t) => t.lob === b.lob);
            if (hypot(rider.x - b.x, rider.y - b.y) <= b.r) {
              own.crushed += 1;
              if (tally) tally.crushed += 1;
              // Several buds can go under one hoof. Keep each centre, not the rider's
              // later position; the bud itself is gone before the scene gets the tick.
              if (keyedMoment(body.body, PUFF)) ctx.emit({
                type: 'bossBeat', id: body.id, body: body.body, moment: PUFF,
                crushedBud: { x: b.x, y: b.y, r: b.r },
              });
            } else if (tick < b.grows) {
              stay.push(b);
            } else if (alive(state) < cap && frame.helper(state, ctx, fight, SAPPER, { x: b.x, y: b.y })) {
              own.grew += 1;
            } else {
              own.withered += 1;
            }
          }
          own.buds = stay;
        }
        if (own.open.length > 0) judge(state, ctx, fight);
      },

      /**
       * Happens (l.110): "she wilts for `duchess.wilt_open_s` ..., open ..., in place of the next rest": at
       * the joint of a rest, with every bud of a Cap Lob crushed, the wilt is played in the rest's place. It
       * has no mark; `beatTick` makes it the open stand on its first tick.
       */
      beat(state, ctx, fight, body, joint) {
        const own = trampleOwn(fight);
        if (!own.owed || joint.next !== 'rest') return null;
        own.owed = false;
        own.wilts += 1;
        own.wilted = state.clock.tick;
        sayMoment(ctx, body, SIGH);
        const openS = ctx.data.number('duchess.wilt_open_s');
        return {
          name: NAME, marks: [], clearOf: null, tellS: 0, strikeS: 0, recoveryS: openS, openS,
          instead: true, by: body.id, face: null, helpers: null,
        };
      },

      /** The wilt is a stand, open, for what is left of its seconds from the tick it began. */
      beatTick(state, ctx, fight, _body, now) {
        const own = trampleOwn(fight);
        if (now.name !== NAME || now.began !== own.wilted) return null;
        const left = ctx.data.number('duchess.wilt_open_s') - (state.clock.tick - own.wilted) / ctx.data.stepHz;
        return { openS: left > 0 ? left : 0, coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
