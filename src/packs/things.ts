// A pack's things elsewhere in the game (game-plan/PACKS.md sections 8 and 9). Not owned, they are seen on
// the pack pages only; owned, each stands with its kind, after the base things. No count, total, achievement
// or lock of the base game counts one. A save may name one as worn: where its pack is not owned the base
// thing is worn, and the save keeps the choice.
// These are the rules as pure functions over the pack list; the screens that list things (the Store, the
// Outfitter, the Loadout, the Stable, the Codex) call them where `packs` is on.
import type { PackList } from './list';
import { inOrder } from './list';

/** Every thing a pack of the list gives. */
export const packThings = (list: PackList): Set<string> => new Set(inOrder(list).flatMap((p) => [...p.gives]));

/** The things of a kind without the packs': what every count, total, achievement and lock of the base game is taken over. */
export function baseThings(things: readonly string[], list: PackList): string[] {
  const packs = packThings(list);
  return things.filter((t) => !packs.has(t));
}

/** The things of a kind as a screen outside the pack pages lists them: the base things, then the owned packs' things. A thing of a pack that is not owned is not there. */
export function listedThings(things: readonly string[], list: PackList, owned: readonly string[]): string[] {
  const packs = packThings(list);
  const have = new Set(owned);
  return [...things.filter((t) => !packs.has(t)), ...things.filter((t) => packs.has(t) && have.has(t))];
}

/** Whether the Store may sell a thing for gold: never a pack thing. */
export const storeSells = (thing: string, list: PackList): boolean => !packThings(list).has(thing);

/** What is worn for a choice the save names: the choice, or the base thing where the choice is a thing of a pack that is not owned. The save's choice is not touched. */
export function wears(choice: string, base: string, list: PackList, owned: readonly string[]): string {
  return packThings(list).has(choice) && !owned.includes(choice) ? base : choice;
}
