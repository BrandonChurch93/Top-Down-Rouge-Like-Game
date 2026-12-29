// Crank Wind: the signature of the Brigand Quarrelmaster, the Marksman of Borderland Keep (land 1).
// Its card: game-plan/boss-cards/LA1-borderland-keep.md l.64 to l.70 (game-plan/ENEMIES-bosses.md l.693: "a
// dash in past the fan as the bolts pass jams the crank").
//
//   Sees    (l.65) "after every Fan Volley the crank handle spins by itself with a fast ratchet clatter and
//                   a glint on the gear, for `quarrel.crank_wind_s` = 1.0 s. While it spins the
//                   Quarrelmaster cannot leap."
//   Happens (l.66) "if the rider comes within 2.5 L while the crank spins, Fall Back cannot fire. The
//                   Quarrelmaster fumbles: it grabs at the spinning crank, the bow tips, and it stands open
//                   for `quarrel.jam_open_s` = 1.5 s (`open_bonus_boss`)."
//   Can do  (l.67) "ride out past the edge of the fan and in at the shooter while the bolts fly, and arrive
//                   inside 2.5 L before the clatter stops."
//   Never   (l.68) "the jam never fires a bolt, and a jam never happens during Tracking Burst, so the rule
//                   is one thing to learn."
//   Stronger form (l.70) "The crank still spins after each Fan Volley, so the signature stays."
//
// What it gives the role (marksman.ts, MarksmanSeams): the word that the Fan Volley's recovery is a stand
// (`recovers`: a rider within the range on the spin's first tick) and the word that it staggers (`staggers`:
// a rider within the range on a later tick of the spin). The role stands open and takes its loop up after.
// The Fall Back is not forbidden by a word of its own: the role asks `staggers` before it asks the Fall
// Back's When on the same tick, by the same length from the same two places, so while the crank spins a
// rider within the range jams it and the Fall Back's When is never reached.
//
// It lays no hazard and no ground mark: the spin and the jam are the body's own, and the picture reads
// them from this signature's state (fight.own['marksman.la1']; `crankSpins`).
//
// Its sounds (l.71; game-plan/sound/cues.tsv): `quarrel_crank_clatter` (B023) is the data's pair with the
// Fan Volley's recovery beat, which the frame says; `quarrel_fumble` (B024) is a moment of the boss, said
// here on the tick of the jam.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS: nothing of the contract.
import type { BossFight, Ctx, Enemy, Json, State } from '../contract/index';
import { sayMoment } from './beats';
import { marksmanKit, marksmanOwn } from './marksman';
import type { MarksmanSeams } from './marksman';
import { dist, entryKeyBegins, laySignOwn, signOwn } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const CRANK_WIND_KEY = 'marksman.la1';

/** The cue of the fumble in the plan's sound list (game-plan/sound/cues.tsv, `quarrel_fumble`): an id, no measure. */
const FUMBLE = 'B024';
/** The pawl's click (game-plan/sound/cues.tsv, `quarrel_click`), as the Quarrelmaster's entry says it: the cue's id, no measure. */
const CLICK = 'B020';

export type CrankWindOwn = {
  /** The ticks the crank still spins, this one counted; none when it does not. */
  left: number;
  /** The jams of this fight, counted. */
  jams: number;
  /** The tick the last jam began; -1 before the first. */
  jammed: number;
};

export function crankWindOwn(fight: BossFight): CrankWindOwn {
  return signOwn<CrankWindOwn>(fight, CRANK_WIND_KEY);
}

/**
 * Where the crank may spin: in the Fan Volley's recovery and in the rest after it.
 * PICK (l.65 "after every Fan Volley the crank handle spins ... for `quarrel.crank_wind_s`" names no end
 * but the time; l.68 "a jam never happens during Tracking Burst"; l.59 the recovery's third pose is "bow
 * lowered with the crank spinning (signature window)"; l.53 in the Reload it is "cranking hard", the crank
 * in its hand): the spin is the recovery's and the rest's. The final fan holds its lowered bow until
 * the spin ends, before the kneeling Reload takes over.
 */
function mayWind(fight: BossFight): boolean {
  const bag = marksmanOwn(fight);
  return (bag.phase === 'recovery' && bag.attack === 'fan') || bag.phase === 'rest';
}

/** Does the crank spin on this tick? What the picture reads. */
export function crankSpins(fight: BossFight): boolean {
  return crankWindOwn(fight).left > 0 && mayWind(fight);
}

/**
 * "within 2.5 L" (l.66).
 * PICK (l.66 writes the length as a number of its own and the settings name none for it; l.65 "While it
 * spins the Quarrelmaster cannot leap" ties it to the Fall Back, whose When is the same length, card M3
 * "the rider comes within 2.5 L", ENEMIES-bosses.md l.335): it is read as the Fall Back's own When, the one
 * place the data names it, from its body's middle to the rider's as the role reads that When.
 */
function within(state: State, ctx: Ctx, body: Enemy): boolean {
  return dist(body.pos, state.rider.pos) <= marksmanKit(ctx.data, state.meta.level.land).fallback.withinL;
}

/** The jam (l.66): the spin is over, the fumble is said, and the role stands open for `quarrel.jam_open_s`. */
function jam(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number } {
  const own = crankWindOwn(fight);
  own.left = 0;
  own.jams += 1;
  own.jammed = state.clock.tick;
  sayMoment(ctx, body, FUMBLE);
  return { openS: ctx.data.number('quarrel.jam_open_s') };
}

/** Crank Wind, for the Marksman's role: `marksman(frame, [crankWind()])`. */
export function crankWind(): Signature<MarksmanSeams> {
  return {
    land: 1,
    role: 'Marksman',
    name: 'Crank Wind',
    key: CRANK_WIND_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: CrankWindOwn & Record<string, Json> = { left: 0, jams: 0, jammed: -1 };
        laySignOwn(fight, CRANK_WIND_KEY, own);
      },

      /**
       * The click of his entry (the map of the shared entry sound, game-plan/sound/coverage.tsv: "Brigand
       * Quarrelmaster (LA1) [its own] with quarrel_click at entry key 4 (line 51)"; game-plan/SOUND.md l.150:
       * "A prop that a card's Entry line draws sounds at entry, with its key pose, whether or not the same
       * sound is a tell later"): said once, on the first tick of its key, both forms'. The sound alone: no
       * bolt is nocked by it, no crank spins, nothing is laid.
       */
      entry(state, ctx, fight, body) {
        if (entryKeyBegins(ctx, CLICK, state.clock.tick, marksmanOwn(fight).from)) sayMoment(ctx, body, CLICK);
      },

      /** A spin that something else has ended (`mayWind`) is counted no further: the state says what is. */
      tick(_state, _ctx, fight) {
        const own = crankWindOwn(fight);
        if (own.left > 0 && !mayWind(fight)) own.left = 0;
      },

      /**
       * Sees (l.65): the Fan Volley's recovery would begin, so the crank spins for `quarrel.crank_wind_s`.
       * Happens (l.66): a rider already within the range on that tick jams it at once, in the recovery's
       * place.
       * PICK (l.65 "after every Fan Volley" names no tick the spin begins at; l.59 puts it in the recovery's
       * poses; cues.tsv B023 "recovery of every M1 Fan Volley, the Crank Wind window"): the spin begins on
       * the first tick of the recovery, and that tick is its first.
       */
      recovers(state, ctx, fight, body, attack) {
        if (attack !== 'fan') return null;
        if (within(state, ctx, body)) return jam(state, ctx, fight, body);
        const left = ctx.ticks(ctx.data.number('quarrel.crank_wind_s'));
        crankWindOwn(fight).left = left;
        return { beforeReloadTicks: left };
      },

      /**
       * Happens (l.66), on the later ticks of the spin: a rider within the range jams it. Never (l.68): it
       * fires no bolt (the stand lays nothing) and it is asked for nothing in a Tracking Burst (`mayWind`).
       * PICK (the card names no clock for the spin under a Freeze; lead ruling LR67, role.ts `held`: a
       * Freeze holds its recovery and its rest, and their clocks stand): the spin is counted on the ticks
       * the role is not held, as the recovery and the rest it lies in are.
       */
      staggers(state, ctx, fight, body) {
        const own = crankWindOwn(fight);
        if (own.left <= 0) return null;
        if (!mayWind(fight)) {
          own.left = 0;
          return null;
        }
        own.left -= 1;
        if (own.left <= 0 || !within(state, ctx, body)) return null;
        return jam(state, ctx, fight, body);
      },
    },
  };
}
