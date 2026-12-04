// Crank Wind: the signature of the Brigand Quarrelmaster, the Marksman of Borderland Keep (land 1).
// THE RED STAND: the state and its readings, and no seam yet (the plain kit), so each test of the card's
// clauses is red on its own claim before the signature is written.
import type { BossFight, Json } from '../contract/index';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';
import type { MarksmanSeams } from './marksman';

/** The key of fight.own this signature keeps its state under. */
export const CRANK_WIND_KEY = 'marksman.la1';

export type CrankWindOwn = {
  /** The ticks the crank still spins; none when it does not. */
  left: number;
  /** The jams of this fight, counted. */
  jams: number;
  /** The tick the last jam began; -1 before the first. */
  jammed: number;
};

export function crankWindOwn(fight: BossFight): CrankWindOwn {
  return signOwn<CrankWindOwn>(fight, CRANK_WIND_KEY);
}

/** Does the crank spin on this tick? */
export function crankSpins(fight: BossFight): boolean {
  return crankWindOwn(fight).left > 0;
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
    },
  };
}
