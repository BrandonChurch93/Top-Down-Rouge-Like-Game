// A LANE'S TEETH BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `teeth`): the sheet of
// Castellan Vane's V3 Pike Wall (the mapper's row O1474; the lead's ruling of Dec 5, 2026, 3:56 AM MT: "a dev
// lay that hands the word by hand").
//
// No builder says which lane wears teeth, so this page's painter stands on the line of every mark
// (dev/own-mark.ts) and hands the game's own painter each lane in its tell with the word of the painter's
// teeth (numbers.ts, TEETH). The item the scene lists a second time for the mark's pale line (`line`), the
// strike and every other item go to the game's painter as they came. No file of the game reads this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { REDUCE_MOTION_BIT, TEETH } from '../numbers';
import { overOwnMark } from './own-mark';

let on = false;
let reduce = false;
let built: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  if (on && it.form === 'tell' && !it.line && it.look.startsWith('capsule')) {
    handed++;
    built({ ...it, mark: TEETH.word, flags: reduce ? it.flags | REDUCE_MOTION_BIT : it.flags } as WorldItem, sink);
    return;
  }
  built(it, sink);
};

/**
 * From now on hand every lane in its tell the word of the teeth (false: the game as built, the fill alone);
 * `reduced`: with Reduce Motion's bit. To be called once the door was, and after the page's other views of
 * a mark: the last put stands.
 */
export function teethOver(yes: boolean, reduced = false): void {
  on = yes;
  reduce = yes && reduced;
  if (!yes) return;
  const own = overOwnMark(over);
  if (own !== null) built = own;
}

/** How many lanes the page handed with the word since it began. */
export const teethHanded = (): number => handed;
