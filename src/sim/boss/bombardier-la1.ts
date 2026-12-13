// Hold Still: the signature of the Powder-Badger, the Bombardier of Borderland Keep (land 1).
// Its card: game-plan/boss-cards/LA1-borderland-keep.md l.92 to l.99 (game-plan/ENEMIES-bosses.md l.694:
// "stop dead through a Keg Lob tell and it loses the rider and burns its paw").
//
//   Sees    (l.93) "the Badger aims Keg Lob by sound ... a small ring of hoof-dust puffs under the horse
//                   with every stride. When the horse stops, the puffs stop and the Badger's ears swing
//                   about, hunting."
//   Happens (l.94) "if the rider has stood still for the last `badger.still_s` = 0.6 s before a throw's
//                   ring would appear, the Badger loses him. No ring is drawn and no keg flies. It holds the
//                   lit keg, sniffing, until the fuse burns its paw: it yelps, drops the keg, and the fuse
//                   sputters out with a puff of smoke and no blast. It shakes its singed paw, open for
//                   `badger.singed_paw_open_s` = 1.5 s (`open_bonus_boss`), and the rest of that Keg Lob is
//                   cancelled."
//   Can do  (l.95) "dodge the first keg's ring, then let go of the controls so the horse stops ..., outside
//                   every live ring. Stand still through the next throw's tell and punish the yelp."
//   Never   (l.96) "a dropped keg never bursts, the play works only on Keg Lob, and a ring already drawn
//                   always lands."
//   Stronger form (l.99) "Hold Still still works on its Keg Lob."
//
// What it gives the role (bombardier.ts, BombardierSeams), by the throw that is lost:
// - The first throw, with no ring drawn yet: the word that it staggers (`staggers`), on the tick the keg
//   would be thrown. The role breaks the Keg Lob off and stands open.
// - A later throw, with rings drawn: no ring for that throw (`rings` answers none), by which the role cancels
//   it and those after it and lets the rings drawn burst (the kit's own way with a later mark that fails,
//   ENEMIES-bosses.md l.159 "it and the ones after it are cancelled and the recovery starts"); then the word
//   that the Keg Lob's recovery is a stand (`recovers`). `staggers` is not used there: it would clear the
//   rings drawn, and "a ring already drawn always lands".
//
// It lays no hazard and no ground mark: a dropped keg is no blast. The picture reads the hoof-dust, the
// hunting ears and the sniffing from this signature's state (fight.own['bombardier.la1']).
//
// Its sounds (l.100; game-plan/sound/cues.tsv), each a moment of the boss said here: `badger_sniff` (B033)
// on the tick it loses him, `badger_yelp` (B034) and `fuse_sputter` (B540) on the tick it drops the keg.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS: nothing of the contract.
import type { BossFight, Ctx, Enemy, Json, State } from '../contract/index';
import { sayMoment } from './beats';
import { bombardierOwn } from './bombardier';
import type { BombardierSeams } from './bombardier';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const HOLD_STILL_KEY = 'bombardier.la1';

/** The cues of the plan's sound list (game-plan/sound/cues.tsv: `badger_sniff`, `badger_yelp`, `fuse_sputter`): ids, no measures. */
const SNIFF = 'B033';
const YELP = 'B034';
const SPUTTER = 'B540';
/**
 * The word of the hunt (the keeper's row O3560; kit/REQUESTS.md R163, "The Badger's item says the state
 * lost."; src/world/bodies/big/badger.ts, LOST, the clip `hunt`): the bag's pose while it has lost the rider
 * and sniffs for him, the lit keg in its paw. A word, no measure.
 */
const LOST = 'lost';

export type HoldStillOwn = {
  /** Where the rider was on the last tick. */
  x: number;
  y: number;
  /** The ticks he has stood there: none while he rides (the hoof-dust puffs), more while he stands (the ears hunt). */
  still: number;
  /** The tick the Badger lost him at a throw whose yelp is still to come (it sniffs); -1 while it has not. */
  lost: number;
  /** The kegs dropped in this fight, counted. */
  drops: number;
  /** The tick the last keg was dropped; -1 before the first. */
  dropped: number;
};

export function holdStillOwn(fight: BossFight): HoldStillOwn {
  return signOwn<HoldStillOwn>(fight, HOLD_STILL_KEY);
}

/**
 * The same state for one who asks of ANY fight (the picture, for the hoof-dust of l.93): null where the fight
 * keeps no Hold Still (another boss's fight, or the role with no signature handed in), where `holdStillOwn`
 * throws. A reader alone: it lays nothing under the key and writes nothing
 * (tests/sim/boss/hold-still-reader.test.ts). The lead's order of Dec 7, 2026, 2:41 PM MT.
 */
export function holdStillKept(fight: BossFight): HoldStillOwn | null {
  const own = fight.own[HOLD_STILL_KEY];
  return own === undefined ? null : (own as unknown as HoldStillOwn);
}

/** Has the rider stood still for the last `badger.still_s` (l.94)? */
function stoodStill(ctx: Ctx, fight: BossFight): boolean {
  return holdStillOwn(fight).still >= ctx.ticks(ctx.data.number('badger.still_s'));
}

/** It loses him (l.94): the sniff is said, and the tick is kept until the keg is dropped. */
function lose(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
  holdStillOwn(fight).lost = state.clock.tick;
  sayMoment(ctx, body, SNIFF);
}

/**
 * The keg is dropped (l.94): the yelp and the sputter are said, and the role stands open for
 * `badger.singed_paw_open_s`. No mark is laid: "a dropped keg never bursts" (l.96).
 * PICK (cues.tsv B540 "after the yelp (key 3): the dropped keg lands and its fuse goes out" names no time
 * between the two): the sputter is said on the tick of the yelp; the sound layer may hold it back.
 */
function drop(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number } {
  const own = holdStillOwn(fight);
  own.lost = -1;
  own.drops += 1;
  own.dropped = state.clock.tick;
  sayMoment(ctx, body, YELP, SPUTTER);
  return { openS: ctx.data.number('badger.singed_paw_open_s') };
}

/** Hold Still, for the Bombardier's role: `bombardier(frame, [holdStill()])`. */
export function holdStill(): Signature<BombardierSeams> {
  return {
    land: 1,
    role: 'Bombardier',
    name: 'Hold Still',
    key: HOLD_STILL_KEY,
    seams: {
      begin(state, _ctx, fight) {
        const own: HoldStillOwn & Record<string, Json> = { x: state.rider.pos.x, y: state.rider.pos.y, still: 0, lost: -1, drops: 0, dropped: -1 };
        laySignOwn(fight, HOLD_STILL_KEY, own);
      },

      /**
       * Sees (l.93): the ticks the horse has stood are counted, every tick of the fight.
       * PICK (l.94 "has stood still" names no measure of standing; l.95 "with no input he stands still",
       * GAME-PLAN-systems.md D2): he has stood on a tick when his place is the place he had on the tick
       * before, to the last digit.
       * A loss whose Keg Lob was broken off by another hand (a Rise again, the kit's self-blast) is
       * forgotten: no yelp is owed for it.
       */
      tick(state, _ctx, fight) {
        const own = holdStillOwn(fight);
        const rider = state.rider.pos;
        if (rider.x === own.x && rider.y === own.y) own.still += 1;
        else {
          own.still = 0;
          own.x = rider.x + 0;
          own.y = rider.y + 0;
        }
        const bag = bombardierOwn(fight);
        if (own.lost >= 0 && !(bag.attack === 'lob' && (bag.phase === 'tell' || bag.phase === 'strike'))) own.lost = -1;
      },

      /**
       * Happens (l.94), the first throw: on the tick the wind-up ends and the first keg would be thrown, a
       * rider who has stood `badger.still_s` is lost. Nothing is drawn yet, so it drops the keg at once.
       * PICK (l.94 "It holds the lit keg, sniffing, until the fuse burns its paw" names no time of the
       * sniffing): the keg is dropped when the rings drawn before it have burst (`recovers`), which is at
       * once where none is drawn. The other reading, a held time of its own before the yelp (the keg's
       * tell), needs a seam the role does not give: a stand that opens after a time.
       */
      staggers(state, ctx, fight, body) {
        const bag = bombardierOwn(fight);
        if (bag.phase !== 'windup' || bag.attack !== 'lob' || state.clock.tick < bag.until) return null;
        if (!stoodStill(ctx, fight)) return null;
        lose(state, ctx, fight, body);
        return drop(state, ctx, fight, body);
      },

      /**
       * Happens (l.94), a later throw of a Keg Lob: "No ring is drawn and no keg flies", and "the rest of
       * that Keg Lob is cancelled". Never (l.96): "the play works only on Keg Lob" (no other attack's rings
       * are touched), "a ring already drawn always lands" (the rings before this throw are left as they are).
       */
      rings(state, ctx, fight, body, attack, nth) {
        if (attack !== 'lob' || nth <= 0 || !stoodStill(ctx, fight)) return null;
        lose(state, ctx, fight, body);
        return { rings: [] };
      },

      /** The rings drawn before the lost throw have burst and the Keg Lob's recovery would begin: it drops the keg. */
      recovers(state, ctx, fight, body, attack) {
        if (attack !== 'lob' || holdStillOwn(fight).lost < 0) return null;
        return drop(state, ctx, fight, body);
      },

      /** Sees (l.93, l.94), the word of the hunt (BombardierSeams.pose): from the tick it loses him until the keg drops. */
      pose(_state, fight) {
        return holdStillOwn(fight).lost >= 0 ? LOST : null;
      },
    },
  };
}
