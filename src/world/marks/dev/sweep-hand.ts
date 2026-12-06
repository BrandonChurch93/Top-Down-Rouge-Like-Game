// A SWEPT CONE'S EDGE BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `sweep`): the sheet of
// Castellan Vane's two swept cones (the mapper's row O1474; the lead's ruling of Dec 5, 2026, 3:56 AM MT,
// point 3: "a dev lay that hands the word by hand").
//
// No builder says which cone is swept, nor which way (the rules know it: src/sim/boss/lords/vane.ts; no word
// of it reaches the scene), so this page's painter stands on the line of every mark (dev/own-mark.ts) and
// hands the game's own painter each cone in its tell with the word of the painter's sweep (numbers.ts,
// SWEEP: with the state's growing angle or against it, in the look the lever names or in a look asked by
// name). The item the scene lists a second time for the mark's pale line (`line`) and every other item go to
// the game's painter as they came. No file of the game reads this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { SWEEP } from '../numbers';
import { overOwnMark } from './own-mark';

/** The looks a sheet asks by name. */
export type SweepLook = 'bare' | 'filled';

let word: string | null = null;
let built: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  if (word !== null && it.form === 'tell' && !it.line && it.look.startsWith('sector')) {
    handed++;
    built({ ...it, mark: word } as WorldItem, sink);
    return;
  }
  built(it, sink);
};

/**
 * From now on hand every cone in its tell the word of the sweep (`turn` null: the game as built, the
 * crescent): `turn` 1 with the state's growing angle, -1 against it; `look` by its name, the lever's where
 * it is left out. To be called once the door was, and after the page's other views of a mark.
 */
export function sweepsOver(turn: 1 | -1 | null, look?: SweepLook): void {
  if (turn === null) {
    word = null;
    return;
  }
  const parts: string[] = [SWEEP.word];
  if (turn === -1) parts.push(SWEEP.asAgainst);
  if (look === 'bare') parts.push(SWEEP.asBare);
  else if (look === 'filled') parts.push(SWEEP.asFilled);
  else if (look !== undefined) throw new Error(`There is no look of the sweep named "${String(look)}": bare, filled`);
  word = parts.join('.');
  const own = overOwnMark(over);
  if (own !== null) built = own;
}

/** How many cones the page handed with the word since it began. */
export const sweepsHanded = (): number => handed;
