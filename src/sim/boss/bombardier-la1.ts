// Hold Still: the signature of the Powder-Badger, the Bombardier of Borderland Keep (land 1).
// THE RED STAND: the state and its readings, and no seam yet (the plain kit), so each test of the card's
// clauses is red on its own claim before the signature is written.
import type { BossFight, Json } from '../contract/index';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';
import type { BombardierSeams } from './bombardier';

/** The key of fight.own this signature keeps its state under. */
export const HOLD_STILL_KEY = 'bombardier.la1';

export type HoldStillOwn = {
  /** Where the rider was on the last tick. */
  x: number;
  y: number;
  /** The ticks he has stood there. */
  still: number;
  /** The tick the Badger lost him at a throw whose yelp is still to come; -1 while it has not. */
  lost: number;
  /** The kegs dropped in this fight, counted. */
  drops: number;
  /** The tick the last keg was dropped; -1 before the first. */
  dropped: number;
};

export function holdStillOwn(fight: BossFight): HoldStillOwn {
  return signOwn<HoldStillOwn>(fight, HOLD_STILL_KEY);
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
    },
  };
}
