// THE SINGLE PICTURES THE INTERFACE SHOWS OR IS ABOUT TO SHOW IN A RIDE, AS THE RULES' STATE NAMES THEM (the
// lead's order of Dec 7, 2026, 4:28 AM MT: "item pictures are sent to the card at the hand that shows them, not
// at the hold ... the sends are spread, at most one picture a frame, and are done before the cards rise ... a
// picture is let go when the hand closes, unless the knight holds the thing it shows (a held weapon, passive
// or mount picture that the interface shows during the ride stays)"; src/ui/paint.ts, `Kit.shows`).
//
// WHAT IT IS. One pure function of the state: the addresses of what the open hand or chest names, in the order
// it shows them, and after them of what the knight holds. The page tells it to the kit once a picture drawn,
// so a hand's pictures are named from the hand's first step, before a card of it has risen (the cards are not
// laid until their first step: src/ui/binders/hand-parts.ts, `lit`), and the kit sends one a picture drawn.
//
// IT LAYS NO RULE OF A SCREEN A SECOND TIME. It reads the doors the binders read: a card's partners
// (`partnerItems`, src/ui/card-lines.ts), the form a slot is shown by (`shownItem`, src/ui/item-art.ts), the
// picture of a card that is no item's (`supplyOf`), what a change is made from (`changeOf`,
// src/ui/binders/evolve_fuse_choice.ts). It may name MORE than a screen shows (a chest's place is named with
// the form it would become and what that is made from): more costs a sending and no more. It may not be
// trusted to name ALL: what a picture draws and was not named is sent by the kit in that picture all the same
// (`Kit.beat`: never an empty well) and counted (`Kit.handed`, `drawnFirst`), which the played check reads
// (tests/ui/hand-pictures-played.test.ts).
//
// PICK (the order names "a held weapon, passive or mount picture"; the plan's line of picture memory,
// game-plan/STORES.md l.175): what the knight holds is every slot of the build, weapons and relics, by the
// form it is shown by. The mount's own pictures are no pictures of the ride's list and are not named here:
// the kit sends at a hand only what is of the list. Easiest to undo: one line below.
import type { State } from '../sim/contract/index';
import { changeOf } from './binders/evolve_fuse_choice';
import { partnerItems } from './card-lines';
import { itemAddress, shownItem, supplyOf } from './item-art';

/** The form of a weapon that has evolved (src/sim/contract/types.ts, `Slot.form`). */
const EVOLVED = 'evolved';

/** An item a chest names, the form it would become, and what each is made from. */
function withMakings(item: string): string[] {
  const evolved = shownItem({ item, form: EVOLVED });
  return [item, evolved].flatMap((id) => [id, ...(changeOf(id)?.from ?? [])]);
}

/** The addresses of the single pictures the interface shows or is about to show: the open hand's or chest's first, in its order, then what the knight holds; each once. */
export function comingPictures(state: Pick<State, 'run' | 'build'>): string[] {
  const overlay = state.run.overlay;
  const ids: string[] = [];
  if (overlay?.kind === 'hand') {
    for (const card of overlay.cards) {
      if (card.kind === 'heal' || card.kind === 'gold') ids.push(supplyOf(card.kind));
      else if (card.item !== null) ids.push(card.item, ...partnerItems(card.kind, card.item));
    }
  }
  if (overlay?.kind === 'chest') {
    for (const item of [...overlay.places.map((place) => place.item), ...overlay.choices]) if (item !== null) ids.push(...withMakings(item));
  }
  for (const slot of [...state.build.weapons, ...state.build.relics]) ids.push(shownItem(slot));
  return [...new Set(ids.map(itemAddress))];
}
