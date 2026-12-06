// THE LANE'S CHEVRONS BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `lane`): the sheet of
// the lane's travelling chevrons (the lead's order of Dec 5, 2026, 11:58 AM MT: "the lanes travelling
// chevrons as a SHEET FIRST"; his ruling of 3:56 AM MT, point 3: "a dev lay that hands the word by hand").
//
// No builder says which lane the plan gives way A (the level's cards name no way: the pick of MARKS 1), so
// this page's painter stands on the line of every mark (dev/own-mark.ts) and hands the game's own painter
// each lane in its tell with a word of the painter's chevrons (numbers.ts, CHEVRON: the lane's two or the
// train, in the look the lever names or in a look asked by name, for the second sheet: the lead's ruling of
// 12:43 PM MT, "the second sheet lays BOTH beside one another") in the place of its footprint's kind. Both kinds a lane is printed from (`lane`, `stampede`) and the chevrons' word have
// square ends (paint.ts, squareEnded), so the footprint is the same one. The item the scene lists a second
// time for the mark's pale line (`line`) and every other item go to the game's painter as they came: what
// the scene and the screen read of the hazard (its kind for the edge cue) is not touched.
// No file of the game reads this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { CHEVRON, REDUCE_MOTION_BIT, TRACK } from '../numbers';
import { overOwnMark } from './own-mark';

/** The looks a sheet asks by name, and the painter's word of each (numbers.ts, CHEVRON: no word is typed here). */
const LOOKS: Readonly<Record<string, string>> = {
  two: CHEVRON.word,
  'two.open': `${CHEVRON.word}.${CHEVRON.asOpen}`,
  'two.filled': `${CHEVRON.word}.${CHEVRON.asFilled}`,
  train: CHEVRON.train,
  'train.open': `${CHEVRON.train}.${CHEVRON.asOpen}`,
  'train.filled': `${CHEVRON.train}.${CHEVRON.asFilled}`,
  'train.threes': `${CHEVRON.train}.${CHEVRON.asFilled}.${CHEVRON.asThrees}`,
  'train.lead': `${CHEVRON.train}.${CHEVRON.asFilled}.${CHEVRON.asLead}`,
  // Not a chevron: a Bolt line asked to wear its track by name (numbers.ts, TRACK; track.ts), for the sheet of
  // the Bolt's track (the lay `lane`, the lane `fan`): the same hand, the painter's other unasked child.
  track: `${TRACK.word}.${TRACK.asTrack}`,
};

/** The painter's word of a look the page is asked by name; a name it does not hold is a fault of the asker. */
export function chevronWordOf(look: string | undefined): string {
  if (look === undefined) return CHEVRON.word;
  const word = LOOKS[look];
  if (word === undefined) throw new Error(`There is no look of the chevrons named "${look}": ${Object.keys(LOOKS).join(', ')}`);
  return word;
}

let on = false;
let word: string = CHEVRON.word;
let reduced = false;
let built: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  if (on && it.form === 'tell' && !it.line && it.look.startsWith('capsule')) {
    handed++;
    built({ ...it, mark: word, flags: reduced ? it.flags | REDUCE_MOTION_BIT : it.flags } as WorldItem, sink);
    return;
  }
  built(it, sink);
};

/**
 * From now on hand every lane in its tell a word of the chevrons (false: the game as built, way B's band):
 * `look` by its name (chevronWordOf), the lane's two in the lever's look where it is left out. To be called
 * once the door was, and after the page's other views of a mark: the last put stands. `reduce`: each such
 * lane is handed with the row's Reduce Motion bit too (numbers.ts, REDUCE_MOTION_BIT; GAME-PLAN-settings.md
 * l.103), as the scene will hand it while the setting is on: the chevrons stand at the data's steps.
 */
export function chevronsOver(yes: boolean, look?: string, reduce = false): void {
  word = chevronWordOf(yes ? look : undefined);
  reduced = yes && reduce;
  on = yes;
  if (!yes) return;
  const own = overOwnMark(over);
  if (own !== null) built = own;
}

/** How many lanes the page handed with the word since it began. */
export const chevronsHanded = (): number => handed;
