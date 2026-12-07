// THE CRANK THAT STILL SPINS, AS THE FIGHT'S BAG SAYS IT (the lead's row of Dec 7, 2026, 6:56 AM MT, on the
// giants' painter's ask: "fill it from the rules own count, crankWindOwn(fight).left where crankSpins(fight)
// is true, absent otherwise (src/sim/boss/marksman-la1.ts), read from fight.own by name as your fox-trail.ts
// reads its own"; card game-plan/boss-cards/LA1-borderland-keep.md l.65, the Crank Wind: "after every Fan
// Volley the crank handle spins by itself ... for `quarrel.crank_wind_s`"). The word is the contract's:
// src/contracts/world.ts, WorldItem.spin, on the item of the fight's living body.
//
// THE ONE READING OF fight.own HERE, by name, ordered by name in that mail: under the signature's own key
// (src/sim/boss/marksman-la1.ts, CRANK_WIND_KEY, CrankWindOwn) the count `left`, and, through the rules' own
// `crankSpins`, the phase and the attack of the Marksman's loop under its key (src/sim/boss/marksman.ts,
// MARKSMAN_KEY). The two questions are the rules' own functions, asked as the rules ask them: the scene
// keeps no second reading of when a crank may spin. No rule reads what the scene makes of it, and the
// scene writes nothing. A fight with no such bag (another role, another land's Marksman) or a bag of
// another form says nothing and stops nothing. A need of the contract stands (the report): the spin as a
// thing of the state.
import { MARKSMAN_KEY } from '../../sim/boss/marksman';
import { CRANK_WIND_KEY, crankSpins, crankWindOwn } from '../../sim/boss/marksman-la1';
import type { BossFight, Json } from '../../sim/contract/index';

type Bag = { readonly [key: string]: Json };
const bagOf = (value: Json | undefined): Bag | null => (value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null);

/**
 * The ticks the fight's crank still spins on this tick, this one counted: the rules' own count where the
 * rules say it spins; undefined where it does not (no fight, a fight that keeps no Crank Wind, a bag of
 * another form, a crank at rest, a spin that something else has ended).
 * What is looked at before the rules' two functions are asked: that the signature's bag is a bag whose
 * `left` is a number, and that the loop's bag is a bag (the rules' `crankSpins` reads its phase).
 */
export function crankSpinOf(fight: BossFight | null): number | undefined {
  if (fight === null) return undefined;
  const sign = bagOf(fight.own[CRANK_WIND_KEY]);
  if (sign === null || typeof sign['left'] !== 'number') return undefined;
  if (bagOf(fight.own[MARKSMAN_KEY]) === null) return undefined;
  return crankSpins(fight) ? crankWindOwn(fight).left : undefined;
}
