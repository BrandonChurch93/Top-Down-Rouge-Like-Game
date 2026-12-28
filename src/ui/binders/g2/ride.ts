// The ride a screen asks for: the deed `ride` and where it goes, and the ride of a new save. A reducer
// writes nothing and starts nothing: the app takes the deed, builds the RunStart (src/sim/contract/types.ts:
// `level`, `loadout.starter`, `loadout.mount` are the screen's; the rest is the save's) and starts the run.
// Not a binder: src/ui/bound.ts finds only the files of src/ui/binders/ itself. Reads src/data only (the
// Title's binder reads this file: nothing of the rules is loaded for it).
import { catalogue, levels } from '../../../data/index';
import type { Deed, Step } from '../../road';
import { levelName } from './account';
import { DEED } from './deeds';

/** What a ride is asked with. */
export interface Ride { level: string; starter: string; mount: string }
/** The ride's own screen in the composed lists (as src/ui/binders/resume_panel.ts and abandon_confirm.ts name it). */
export const RIDE_SCREEN = 'hud';
/** The prompt a Ride opens where a ride is saved, and the road it is asked on (src/ui/binders/abandon_confirm.ts, AbandonRoad). */
export const ABANDON = { screen: 'abandon_confirm', road: 'ride' } as const;

/**
 * The first ride (game-plan/GAME-PLAN-exact-rules.md l.143, I2: "straight into Borderland Keep's first
 * level with Greatsword and the horse"): the first level of the first land, the first starter and the first
 * mount of the catalogue, as src/sim/contract/fixture.ts firstRideStart reads them (the test holds the two equal).
 */
export function firstRide(): Ride {
  const land = levels[0]!;
  return {
    level: levelName(land.code ?? '', land.levels[0]!.level),
    starter: catalogue['Armoury and build IDs']!.order[0]!,
    mount: catalogue['Stable']!.order[0]!,
  };
}

export const rideDeed = (ride: Ride): Deed => ({ type: DEED.ride, level: ride.level, starter: ride.starter, mount: ride.mount });

/**
 * The step of a Ride pressed. With no ride saved: the deed, then the ride's screen. With a ride saved: the
 * prompt `ABANDON AND RIDE?` opens, `with` its road and the ride asked (game-plan/SCREENS-menus.md l.578:
 * "confirm from Ride starts the requested ride").
 */
export function rideStep<V>(view: V, ride: Ride, saved: boolean, behind?: { loadout: V }): Step<V> {
  if (saved) return { kind: 'open', view, screen: ABANDON.screen, with: { road: ABANDON.road, ride, ...behind } };
  return { kind: 'deed', view, deed: rideDeed(ride), then: { screen: RIDE_SCREEN } };
}
