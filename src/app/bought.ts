// What the account bought, as the start of a ride holds it (src/sim/contract/types.ts, RunStart): the
// permanent ranks, the three single purchases and the bought card-pool unlocks.
// game-plan/GAME-PLAN-exact-rules.md l.13 (A3): the card pool "includes the starter, the always-open pool,
// bought card-pool unlocks ... Admission is fixed at Ride"; l.75 (E5): BUY "unlocks the item in every new
// run's pool". The ids are the data's own on both sides: the save keeps `ranks` by the ids of the table
// `upgrades` (up_damage ...: the names the rules read a rank by, src/sim/weapons/stats.ts) and
// `unlocks.weapons` by the weapons' ids (src/app/save/account.ts).
import { singleCharge } from '../data/views';
import type { DataId, RunStart } from '../sim/contract/index';
import type { Kept } from '../ui/binders/g2/account';

/**
 * The setting of the charge each of the start's three single purchases gives, as the rules read them when
 * they lay a run's first state (src/sim/contract/state.ts, makeState: `revive_charges`, `extra_reroll_charges`,
 * `chest_redraw_charges`). A single purchase of the account is the one whose own charge is that setting
 * (src/data/views.ts, `singleCharge`: the plan's table of the single purchases).
 */
const CHARGE_OF: Readonly<Record<keyof RunStart['purchases'], string>> = {
  revive: 'revive_charges',
  extraReroll: 'extra_reroll_charges',
  chestRedraw: 'chest_redraw_charges',
};

/** The three things of a start that the account's purchases fill. */
export function boughtOf(account: Pick<Kept, 'ranks' | 'purchases' | 'unlocks'>): Pick<RunStart, 'permanentRanks' | 'purchases' | 'poolUnlocks'> {
  const has = (setting: string): boolean => account.purchases.some((id) => singleCharge(id).chargeSetting === setting);
  return {
    permanentRanks: { ...account.ranks },
    purchases: { revive: has(CHARGE_OF.revive), extraReroll: has(CHARGE_OF.extraReroll), chestRedraw: has(CHARGE_OF.chestRedraw) },
    // PICK (exact-rules l.13, A3, names "bought card-pool unlocks" and the save keeps one list of bought weapons,
    // starters among them): the whole list. A bought starter is in every run's pool already (the weapons table,
    // "Starter"), so naming it changes no pool; a found weapon bought is the unlock of E5.
    poolUnlocks: [...account.unlocks.weapons] as DataId[],
  };
}
