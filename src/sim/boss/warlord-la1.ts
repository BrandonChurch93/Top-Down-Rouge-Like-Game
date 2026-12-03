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
// WAITS:
// - The names of the two sizes in the data (`warchief.standard_radius_L`, `warchief.standard_radius_strong_L`):
//   read by name where the data holds them, else the two PICKs below.
// - The form `'part'` (CONTRACT 3, the mapper's B15) and the frame's hand for it (a part's health is lowered
//   and the body never removed). Until then: role.ts, PART_FORM.
// - The guards' smaller damage near the banner is the kit's and waits for CONTRACT 3 (warlord.ts). The glow
//   is out while the role's bag says `toppled`.
import type { BossFight, Json } from '../contract/index';
import { laySignOwn, namedOrNull, signOwn } from './role';
import type { Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const STRIKE_THE_STANDARD_KEY = 'warlord.la1';

/**
 * PICK (the manager's ruling BUILD-21, Dec 3, 2026, 2:27 AM MT; boss-cards/LA1-borderland-keep.md l.148 "the
 * planted standard is a target with its own small bar under the skull" names no size): the planted
 * standard's target circle, the one a weapon's hit is tested against (BALANCE-weapons.md l.86), is 0.50 L
 * about the pole's foot on the ground (BALANCE-feel.md l.186, l.228). Its name: `warchief.standard_radius_L`.
 */
const STANDARD_RADIUS_L = 0.5;

/**
 * PICK (the manager's ruling BUILD-21, Dec 3, 2026, 2:27 AM MT; boss-cards/LA1-borderland-keep.md l.153 "The
 * taller standard is a larger target" names no size): the three-tier standard of the stronger form is
 * 0.60 L. Its name: `warchief.standard_radius_strong_L`.
 */
const STANDARD_RADIUS_STRONG_L = 0.6;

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
       * Sees (l.148): "the planted standard is a target with its own small bar under the skull". The bar is
       * as much as `warchief.standard_topple_share` of the boss's health (l.149).
       * PICK (l.149 "Once per loop" names no fate of a hit on the standard after it was raised in the same
       * loop): the standard that fell in this loop is no target until the next loop; its bar stays full,
       * as it stood up.
       */
      standard(_state, ctx, fight, body) {
        const strong = warlordOwn(fight).strong;
        const radiusL = strong
          ? namedOrNull(ctx.data, 'warchief.standard_radius_strong_L') ?? STANDARD_RADIUS_STRONG_L
          : namedOrNull(ctx.data, 'warchief.standard_radius_L') ?? STANDARD_RADIUS_L;
        return {
          radiusL,
          full: ctx.data.number('warchief.standard_topple_share') * body.maxHp,
          takes: standardOwn(fight).fell !== warlordOwn(fight).loop,
        };
      },

      /** Happens (l.149): when the bar is empty the standard topples, once a loop. */
      struck(_state, ctx, fight, _body, _dealt, left) {
        const own = standardOwn(fight);
        const loop = warlordOwn(fight).loop;
        if (left > 0 || own.fell === loop) return null;
        own.fell = loop;
        return { openS: ctx.data.number('warchief.raise_open_s') };
      },
    },
  };
}
