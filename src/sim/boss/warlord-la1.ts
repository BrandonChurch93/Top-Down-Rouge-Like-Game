// Strike the Standard: the signature of the Skull-Banner Warchief, the Warlord of Borderland Keep (land 1).
// Its card: game-plan/boss-cards/LA1-borderland-keep.md l.147 to l.153.
//
//   Sees    (l.148) "the planted standard is a target with its own small bar under the skull. While it
//                    stands, guards within 3 L of it glow at the rim and take less damage
//                    (`warlord.banner_guard_share`)."
//   Happens (l.149) "when the standard has taken `warchief.standard_topple_share` of the boss's health in
//                    damage ..., it topples. Every guard's glow goes out, and the Warchief breaks off what it
//                    was doing to run and raise it ... While it heaves the pole upright it stands with its
//                    back to the rider for `warchief.raise_open_s` ..., open (`open_bonus_boss`). Then the
//                    standard stands again with a full bar. Once per loop."
//   Can do  (l.150) "hit the standard, not the guards ... Then punish the Warchief's back while it raises
//                    the pole."
//   Never   (l.151) "a toppled standard never falls on the rider, and a guard never gains its glow back
//                    until the standard stands."
//
// What it gives the role (warlord.ts, WarlordSeams): the standard's bar, and the word that a hit topples it.
// The role does the rest: it breaks off, runs to the standard, raises it open, and takes the loop up again.
// Its state is the bar: `taken` of `full`, and the loop the standard last fell in.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE STANDARD'S BODY. The role keeps it (warlord.ts, `tend`; a part of a boss, role.ts): a circle about the
// pole's foot on the ground, the banner's place, with the bar as its health. A weapon aims at it and hits it
// as at any body that is `targetable`. This file names its size, its bar and when a hit counts.
//
// ITS SIZE (kit/addenda/012-sizes-and-lengths.md, rule 1): "Its target circle, the one a weapon's hit is
// tested against, is `warchief.standard_radius_L` about the pole's foot, and
// `warchief.standard_radius_strong_L` for the three-tier standard of the stronger form." Both are read by
// their names; a data set that holds neither name throws at the first look.
// The guards' smaller damage near the banner is the kit's (warlord.ts, `Enemy.takenMult`). The glow is out
// while the role's bag says `toppled`.
import { pickNumber } from '../../data/index';
import type { BossFight, Json } from '../contract/index';
import { sayMoment } from './beats';
import { entryKeyBegins, laySignOwn, signOwn } from './role';
import type { Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const STRIKE_THE_STANDARD_KEY = 'warlord.la1';

/** The banner pole stamped into the ground (game-plan/sound/cues.tsv, warchief_stamp), as the Warchief's entry says it: the cue's id, no measure. */
const STAMP = 'B047';

/** The moment the standard topples, by its cue of the plan's sound list (beats.ts, sayMoment). */
const TOPPLE = 'B051';

/**
 * THE LYING POLE'S REACH (the lead's ruling of Dec 6, 2026, 3:56 PM MT, (3): "The reach is ONE DATUM of the
 * data: the giants painter measures it on his picture and asks the data builder for the row; you read the
 * row, you type no number"). The row is a pick of the data, read by `pickNumber` and not by the settings
 * (the data builder's word of 4:09 PM MT): the length the toppled pole reaches from its foot, in L, at the
 * size `warchief.standard_radius_L`. The giants painter's words of 3:48 and 3:50 PM MT, STATED by him of his
 * picture: a larger standard is drawn larger by its size over that radius, and lying, the pole's foot stands
 * on the rim of the body's circle on the side it fell to. So the far end of the lying pole is, from the
 * standard's place, the body's radius and the reach at the body's size (`standard`, `lieL`).
 * PICK (the painter's words are of the picture, the ruling's "the reach of the lying pole" is one row): the
 * stronger form's reach is the row's at its larger size, `warchief.standard_radius_strong_L` over
 * `warchief.standard_radius_L`, and the body's radius is counted before it. To undo: the row alone, from
 * the standard's place, in both forms.
 */
const LIE_REACH = 'warchief.standard_lie_reach_L';

export type StandardOwn = {
  /** The loop the standard last fell in; -1 before its first fall. */
  fell: number;
};

export function standardOwn(fight: BossFight): StandardOwn {
  return signOwn<StandardOwn>(fight, STRIKE_THE_STANDARD_KEY);
}

/** Strike the Standard, for the Warlord's role: `warlord(frame, [strikeTheStandard()])`. */
export function strikeTheStandard(): Signature<WarlordSeams> {
  return {
    land: 1,
    role: 'Warlord',
    name: 'Strike the Standard',
    key: STRIKE_THE_STANDARD_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: StandardOwn & Record<string, Json> = { fell: -1 };
        laySignOwn(fight, STRIKE_THE_STANDARD_KEY, own);
      },

      /**
       * The stamp of its entry (the map of the shared entry sound, game-plan/sound/coverage.tsv:
       * "Skull-Banner Warchief (LA1) with warchief_stamp at entry key 3 (line 134)"; game-plan/SOUND.md
       * l.150: "A prop that a card's Entry line draws sounds at entry, with its key pose, whether or not the
       * same sound is a tell later"): said once under the cue's own id for this body, on the first tick of
       * the key its row names; both forms'. The same sound tells its Call to Arms later, by the tell's own
       * beat. Nothing is planted and nothing called by it.
       */
      entry(state, ctx, fight, body) {
        if (entryKeyBegins(ctx, STAMP, state.clock.tick, warlordOwn(fight).from)) sayMoment(ctx, body, STAMP);
      },

      /**
       * Sees (l.148): "the planted standard is a target with its own small bar under the skull". The bar is
       * as much as `warchief.standard_topple_share` of the boss's health (l.149).
       * PICK (l.149 "Once per loop" names no fate of a hit on the standard after it was raised in the same
       * loop): the standard that fell in this loop is no target until the next loop; its bar stays full,
       * as it stood up.
       */
      standard(_state, ctx, fight, body) {
        const strong = warlordOwn(fight).strong;
        // Addendum 012, rule 1: the taller standard of the stronger form is the larger target (l.153).
        const radiusL = ctx.data.number(strong ? 'warchief.standard_radius_strong_L' : 'warchief.standard_radius_L');
        return {
          radiusL,
          full: ctx.data.number('warchief.standard_topple_share') * body.maxHp,
          takes: standardOwn(fight).fell !== warlordOwn(fight).loop,
          lieL: radiusL + (pickNumber(LIE_REACH) * radiusL) / ctx.data.number('warchief.standard_radius_L'),
        };
      },

      /** Happens (l.149): when the bar is empty the standard topples, once a loop. */
      struck(_state, ctx, fight, body, _dealt, left) {
        const own = standardOwn(fight);
        const loop = warlordOwn(fight).loop;
        if (left > 0 || own.fell === loop) return null;
        own.fell = loop;
        // "it topples" (l.149; game-plan/sound/cues.tsv, standard_topple, "signature or counter moment:
        // Strike the Standard"): on the tick its bar is empty.
        sayMoment(ctx, body, TOPPLE);
        return { openS: ctx.data.number('warchief.raise_open_s') };
      },
    },
  };
}
