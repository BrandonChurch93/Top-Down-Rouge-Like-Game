// THE ENTRY MARKS BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `entry`): the sheet of the
// entry marks of Call to Arms and Rookery Call (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "a dev
// lay that hands the word by hand").
//
// The scene lists the entry marks of a GIANT's Warcry Rally alone (src/scenes/level/model.ts, wallMarks: the
// boss module's own bag, the keys `marks`, `attack` 'warcry', `hazard`); the Warlord's and the Skylord's
// stand in their roles' bags under the roles' keys, which the scene does not read. So this page stands on
// the line of the arena's painter (the arena is listed once a picture, on the ground and under every mark
// of danger and every body) and right after the game's own painter of it hands the marks' painter one item
// more for each mark of the state, made by hand as the scene's wallMarks makes a giant's: the row `warning`,
// the look `entry`, `x` and `y` the mark's place on the ring wall, `size` the rider's body radius by its name
// (kinds.ts, riderRadius), `form` the call's phase, `t` the share of its tell run. Every other item goes as
// it came.
//
// HOW (`EntryHow`), the page's own. The marks are three whole arcs (the arrival notch of sheets 7 and 9 is
// taken out: the lead's ruling of Dec 5, 2026, 8:19 AM MT; the pages that laid it stood last in 3df22434):
//   'plain'   the item names no ring: drawn on the rules' point on the wall, the angle nought, as the game's
//             row lays a giant's today;
//   'inward'  the item names the RING (`x2`, `y2` its middle, `size2` its wall) and keeps the rules' point
//             on the wall as its place: the painter draws the mark one of its own drawn radii inward and
//             turns it in itself (the lead's ruling of 7:36 AM MT; numbers.ts, PICK 53). TODAY'S LINE: what
//             the game lays once the scene names the ring;
//   'broad'   the same with the BROAD line, which is kept in the code and OFF (ENTRY_BROAD.inGame): what the
//             one flag would show.
// No file of the game reads this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import type { State } from '../../../sim/contract/index';
import { ENTRY_LOOK, entryByHand } from '../paint';
import { marksOf } from './entry-lay';
import { overOwnArena } from './own-arena';

export type EntryHow = 'plain' | 'inward' | 'broad';

let state: State | null = null;
let how: EntryHow = 'plain';
let own: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (own === null) return;
  own(it, sink);
  if (state === null) return;
  const laid = marksOf(state);
  if (!laid) return;
  const size = settingNumber('rider_body_radius_L');
  // The ring is named and the painter draws inward and turns in by itself.
  const ringed = how !== 'plain';
  laid.marks.forEach((m, k) => {
    handed++;
    entryByHand({
      kind: 'warning', id: k, x: m.x, y: m.y, x2: ringed ? laid.ring.x : 0, y2: ringed ? laid.ring.y : 0, size, size2: ringed ? laid.ring.r : 0,
      angle: 0, arc: 0, facing: 1,
      look: ENTRY_LOOK, form: laid.live ? 'live' : 'tell', t: laid.t, value: 0, flags: 0,
    } as unknown as WorldItem, sink, how === 'broad');
  });
};

/** From now on hand the entry marks of `state` after its arena (`null`: the game as built). To be called once the door was. */
export function entryOver(to: State | null, as: EntryHow = 'plain'): void {
  state = to;
  how = as;
  // One view stands on the arena's line at a time (dev/own-arena.ts): put only where the marks are asked.
  if (to === null) return;
  const stands = overOwnArena(over);
  if (stands !== null) own = stands;
}

/** How many entry marks the page handed since it began. */
export const entriesHanded = (): number => handed;
