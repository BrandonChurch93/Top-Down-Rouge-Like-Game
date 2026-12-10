// THE CARD OF THE TOLL RETURNS BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `toll`): the
// sheet of the two signs of the Drowned Baron's B5 (the lead's order of Dec 9, 2026, 11:53 PM MT).
//
// The signs are read by the mark's card (WorldItem.card; paint.ts, tollOf). No builder hands a hazard's card
// to its row yet (src/scenes/level/model.ts, hazard: a card is written for bodies alone), so this page's
// painter stands on the line of every mark (dev/own-mark.ts) and hands the game's own painter each row of a
// hazard with the card's code (numbers.ts, TOLL_SIGNS), in every listing of it, as the scene would. Every
// other item goes to the game's painter as it came. No file of the game reads this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { REDUCE_MOTION_BIT, TOLL_SIGNS } from '../numbers';
import { overOwnMark } from './own-mark';

let on = false;
let reduce = false;
let built: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  if (on && it.kind === 'hazard' && it.look.startsWith('sector')) {
    handed++;
    built({ ...it, card: TOLL_SIGNS.card, flags: reduce ? it.flags | REDUCE_MOTION_BIT : it.flags } as WorldItem, sink);
    return;
  }
  built(it, sink);
};

/**
 * From now on hand every sector of a hazard the card of the Toll Returns (false: the game as built, the
 * card unsaid); `reduced`: with Reduce Motion's bit. To be called once the door was, and after the page's
 * other views of a mark: the last put stands.
 */
export function tollOver(yes: boolean, reduced = false): void {
  on = yes;
  reduce = yes && reduced;
  if (!yes) return;
  const own = overOwnMark(over);
  if (own !== null) built = own;
}

/** How many rows the page handed with the card since it began. */
export const tollHanded = (): number => handed;
