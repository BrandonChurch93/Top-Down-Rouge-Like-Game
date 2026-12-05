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
// HOW (`EntryHow`), the sheet's own:
//   'plain'  the three whole arcs: the entry mark as the game's row lays it today (a giant's);
//   'notch'  with LR162's arrival notch, asked by hand (paint.ts, entryNotched), at the fixture's bearings:
//            the item's angle nought, as the scene hands it;
//   'in'     THE OFFER, a sheet's alone: each mark turned by its angle so that its notch faces the ring's
//            middle, the way the helper steps;
//   'out'    the same, the notch facing out through the wall, where the helper comes from;
//   'in-plain', 'out-plain'  the mark turned as 'in' and as 'out' with NO notch: the sheet's measure reads a
//            turned notch as what differs between the two (dev/entry-sheet.py).
// THE SECOND SHEET (the lead's rulings of Dec 5, 2026, 7:30 and 7:36 AM MT; numbers.ts, PICK 53): the item
// names the RING (`x2`, `y2` its middle, `size2` its wall) and keeps the rules' point on the wall as its
// place, so the painter draws the mark one of its own drawn radii inward and turns it in itself:
//   'second'        the BROAD line with the notch;
//   'second-plain'  the BROAD line with no notch;
//   'inward'        today's line with the notch, drawn inward (what the broad line is set beside);
//   'inward-plain'  today's line, no notch, drawn inward: what the game's own row lays today of an item
//                   that names the ring.
// No file of the game reads this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import type { State } from '../../../sim/contract/index';
import { CUE } from '../numbers';
import { ENTRY_LOOK, entryNotched } from '../paint';
import { marksOf } from './entry-lay';
import { overOwnArena } from './own-arena';

export type EntryHow = 'plain' | 'notch' | 'in' | 'out' | 'in-plain' | 'out-plain' | 'second' | 'second-plain' | 'inward' | 'inward-plain';

let state: State | null = null;
let how: EntryHow = 'plain';
let own: WorldPainter | null = null;
let handed = 0;

/** The bearing of the notch's middle on a mark that is not turned (numbers.ts, CUE and NOTCH: the first arc's middle). */
const NOTCH_AT = ((CUE.firstDeg + CUE.arcDeg / 2) * Math.PI) / 180;

const over: WorldPainter = (it, sink) => {
  if (own === null) return;
  own(it, sink);
  if (state === null) return;
  const laid = marksOf(state);
  if (!laid) return;
  const size = settingNumber('rider_body_radius_L');
  laid.marks.forEach((m, k) => {
    const inward = Math.atan2(laid.ring.y - m.y, laid.ring.x - m.x);
    const angle = how === 'in' || how === 'in-plain' ? inward - NOTCH_AT : how === 'out' || how === 'out-plain' ? inward + Math.PI - NOTCH_AT : 0;
    handed++;
    // The second sheet's: the ring is named and the painter draws inward and turns in by itself.
    const ringed = how === 'second' || how === 'second-plain' || how === 'inward' || how === 'inward-plain';
    entryNotched({
      kind: 'warning', id: k, x: m.x, y: m.y, x2: ringed ? laid.ring.x : 0, y2: ringed ? laid.ring.y : 0, size, size2: ringed ? laid.ring.r : 0,
      angle: ringed ? 0 : angle, arc: 0, facing: 1,
      look: ENTRY_LOOK, form: laid.live ? 'live' : 'tell', t: laid.t, value: 0, flags: 0,
    } as unknown as WorldItem, sink, how === 'notch' || how === 'in' || how === 'out' || how === 'second' || how === 'inward', how === 'second' || how === 'second-plain');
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
