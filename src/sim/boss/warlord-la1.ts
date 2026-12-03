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
// WAITS:
// - The standard as a body a weapon can hit (the frame and the data: a catalogue id and a size for it; "The
//   taller standard is a larger target", l.153, names no size either). Until then its hits come only through
//   the role's `hit` with a body that is not the Warlord's own.
// - The guards' smaller damage near the banner is the kit's and waits for CONTRACT 3 (warlord.ts). The glow
//   is out while the role's bag says `toppled`.
import type { BossFight, Json } from '../contract/index';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const STRIKE_THE_STANDARD_KEY = 'warlord.la1';

export type StandardOwn = {
  /** The damage the standard has taken since it last stood up, and the damage that topples it. */
  taken: number;
  full: number;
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
      /** Sees (l.148): the standard's own bar, as much as `warchief.standard_topple_share` of the boss's health. */
      begin(_state, ctx, fight, body) {
        const own: StandardOwn & Record<string, Json> = {
          taken: 0,
          full: ctx.data.number('warchief.standard_topple_share') * body.maxHp,
          fell: -1,
        };
        laySignOwn(fight, STRIKE_THE_STANDARD_KEY, own);
      },

      /**
       * Happens (l.149): the bar fills with the damage dealt; full, the standard topples, once a loop.
       * PICK (l.149 "Once per loop" names no fate of a hit on the standard after it was raised in the same
       * loop): the standard that fell in this loop takes no damage until the next loop; its bar stays full
       * of health, as it stood up.
       */
      struck(_state, ctx, fight, _body, dealt) {
        const own = standardOwn(fight);
        const loop = warlordOwn(fight).loop;
        if (own.fell === loop) return null;
        own.taken = Math.min(own.full, own.taken + Math.max(0, dealt));
        if (own.taken < own.full) return null;
        own.fell = loop;
        return { openS: ctx.data.number('warchief.raise_open_s') };
      },

      /** "Then the standard stands again with a full bar" (l.149). */
      raised(_state, _ctx, fight) {
        standardOwn(fight).taken = 0;
      },
    },
  };
}
