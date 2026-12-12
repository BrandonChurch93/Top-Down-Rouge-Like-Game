// WHAT A RIDE'S SETTLEMENT MOVED: THE DEEDS WHOSE COUNT ROSE AND THE LOOKS IT PAID (the keeper's row O1789).
//
// game-plan/GAME-PLAN-systems.md l.531: "Each count shows on the achievement's row, on its reward's Store or
// Outfitter tile, and as a line on Results when it moves, so the player always knows how far he is."
// game-plan/GAME-PLAN-text.md l.317, l.318: `Look won: {look}`, "Achievement reward granted at settlement";
// `{achievement}: {done} of {count}`, "a line on Results when a count moves".
//
// The Results read it of the ride's view (`settledOf`), where the app lays it at the one settlement of an ended
// ride (src/app/core.ts `settle`, by the app builder's yes of Dec 11, 2026, 9:48 PM MT): the account as it stood
// before the settlement's writes and as it stands after them, told apart here. No file of src/ui reads the
// account of a ride, and no file of src/app is read here: the two takes are plain records.
//
// Not a binder: src/ui/bound.ts finds only the files of src/ui/binders/ itself. No number of the game is here.
import { dataTableIds } from '../../../data/tables';
import type { RunUi } from '../../flow';

/** What the account keeps that a settlement may move: each deed's count, and the looks held. */
export interface Kept { deeds: Record<string, number>; looks: string[] }
/** A deed whose count rose at the settlement, with the count the account now holds. */
export interface MovedDeed { deed: string; done: number }
/** What a settlement moved: the deeds whose count rose, in the data's own order of them, and the looks it paid, in the account's. */
export interface Settled { deeds: MovedDeed[]; looks: string[] }
/** The account's part a take reads (src/app/save/account.ts: `records.achievements`, `unlocks.cosmetics`). */
export interface AccountKept { records: { achievements: Readonly<Record<string, number>> }; unlocks: { cosmetics: readonly string[] } }

/** A take of the account: a copy, so the settlement's own writes do not move it. */
export const keptOf = (account: AccountKept): Kept => ({ deeds: { ...account.records.achievements }, looks: [...account.unlocks.cosmetics] });

/**
 * What stands in `after` and not in `before`: a deed whose count is higher (one the account held none of counts
 * from nothing), a look the account did not hold. The deeds stand in the order of the data's own table of them
 * (src/data/tables.json, `achievements`); a deed the table does not hold stands after them, as the account
 * names it.
 */
export function settledBetween(before: Kept, after: Kept): Settled {
  const none = Number(false);
  const order = dataTableIds('achievements') as string[];
  const place = (deed: string): number => (order.includes(deed) ? order.indexOf(deed) : order.length);
  const deeds = Object.keys(after.deeds)
    .filter((deed) => after.deeds[deed]! > (before.deeds[deed] ?? none))
    .map((deed, i) => ({ deed, done: after.deeds[deed]!, i }))
    .sort((a, b) => place(a.deed) - place(b.deed) || a.i - b.i)
    .map(({ deed, done }) => ({ deed, done }));
  return { deeds, looks: after.looks.filter((look) => !before.looks.includes(look)) };
}

/** The ride's view with the fact the app lays on it (src/app/core.ts, RunUiFacts): null or absent where no settlement of this ride moved a thing, or none was made. */
export type SettledUi = RunUi & { settled?: Settled | null };
/** What the settlement of the ride on hand moved, as the app told it; null where it told nothing. */
export const settledOf = (ui: RunUi): Settled | null => (ui as SettledUi).settled ?? null;
