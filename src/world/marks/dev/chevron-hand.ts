// THE LANE'S CHEVRONS BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `lane`): the sheet of
// the lane's travelling chevrons (the lead's order of Dec 5, 2026, 11:58 AM MT: "the lanes travelling
// chevrons as a SHEET FIRST"; his ruling of 3:56 AM MT, point 3: "a dev lay that hands the word by hand").
//
// No builder says which lane the plan gives way A (the level's cards name no way: the pick of MARKS 1), so
// this page's painter stands on the line of every mark (dev/own-mark.ts) and hands the game's own painter
// each lane in its tell with the painter's word of the chevrons (numbers.ts, CHEVRON.word) in the place of
// its footprint's kind. Both kinds a lane is printed from (`lane`, `stampede`) and the chevrons' word have
// square ends (paint.ts, squareEnded), so the footprint is the same one. The item the scene lists a second
// time for the mark's pale line (`line`) and every other item go to the game's painter as they came: what
// the scene and the screen read of the hazard (its kind for the edge cue) is not touched.
// No file of the game reads this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { CHEVRON } from '../numbers';
import { overOwnMark } from './own-mark';

let on = false;
let built: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  if (on && it.form === 'tell' && !it.line && it.look.startsWith('capsule')) {
    handed++;
    built({ ...it, mark: CHEVRON.word } as WorldItem, sink);
    return;
  }
  built(it, sink);
};

/**
 * From now on hand every lane in its tell the chevrons' word (false: the game as built, way B's band). To be
 * called once the door was, and after the page's other views of a mark: the last put stands.
 */
export function chevronsOver(yes: boolean): void {
  on = yes;
  if (!yes) return;
  const own = overOwnMark(over);
  if (own !== null) built = own;
}

/** How many lanes the page handed with the word since it began. */
export const chevronsHanded = (): number => handed;
