// Crossfire: the signature of the Twin Forge-Wardens, the Bombardier of the Ashen Citadel (land 6).
// Its card: game-plan/boss-cards/LA6-ashen-citadel.md l.79 to l.85.
//
// RED FIRST: the maker with its names and its state, and no seam yet. tests/sim/boss/bombardier-la6.test.ts
// holds the card's clauses; the build follows in the next rev.
import { enemyById } from '../contract/index';
import type { BossFight, Enemy, Json, State, Tick } from '../contract/index';
import { bombardierOwn } from './bombardier';
import type { BombardierSeams } from './bombardier';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const CROSSFIRE_KEY = 'bombardier.la6';

/** The signature's name (views.json, bossSignatures). */
const NAME = 'Crossfire';
/** The word the second body carries as a part of its boss (role.ts, partName): the Hammer Warden. */
export const HAMMER = 'hammer';

export type CrossfireOwn = {
  /** How many times a blast of one warden has caught the other in this fight. */
  crossfires: number;
  /** The id of the warden last struck so, and the tick; -1 before the first. */
  struck: number;
  at: Tick;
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

/** A warden's rim light (l.80). */
export type Rim = {
  /** The warden's body. */
  id: number;
  /** True while a ring that reaches him is still in its tell: the broken foot rim shows at his feet. */
  foot: boolean;
};

/** The rim light for the picture (l.80). RED FIRST: none yet. */
export function rimsOf(_state: State, _fight: BossFight): Rim[] {
  return [];
}

/** Crossfire, for the Bombardier's role: `bombardier(frame, [crossfire()])`. */
export function crossfire(): Signature<BombardierSeams> {
  return {
    land: 6,
    role: 'Bombardier',
    name: NAME,
    key: CROSSFIRE_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        laySignOwn<CrossfireOwn & Record<string, Json>>(fight, CROSSFIRE_KEY, { crossfires: 0, struck: -1, at: -1 });
      },
    },
  };
}
