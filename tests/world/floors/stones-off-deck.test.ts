// THE SMALL STONES KEEP OFF A BRIDGE'S DECK'S PAVING TOO, AND SO THE DECK HOLDS NONE (row O3352 of work/OWED.md, the
// keeper's word of Dec 12, 2026, 6:15 AM MT; the lead's fb73 (2) of 6:11 AM MT: "THE SMALL STONES ON THE PAVING ...
// YES, your pick: a row of its own ... the stones only taken away"; the lead's fb74 of 7:38 AM MT, (2), on the
// deck, which was NOT READ when he first ruled and was put to him: "YES, land it. The guard is TURNED, NOT DROPPED:
// reworded to the deck holds none, as you pick, and it also asks that the row of the deck tries small stones at all
// and that the rule takes each of them off, so that it cannot pass on an empty row").
// WHAT IT ASKS: tests/world/floors/stones-off-paving.test.ts holds the Open Field and the Walled Courtyard. A Bridge
// lays its deck by a row of its own (look.ts, DECK: the paving in courses between the two walls, layout.ts, decals),
// and the small stones lay there "as on the field" (layout.ts, decals: a kind not named in DECK). Each scatter is
// painted with grass at its foot; on the slabs of a paved way it is the same fault. On each stretch read:
//   (1) the row of the deck TRIES small stones at all: its cells between the two walls, read on the row as its cells
//       try it (off-paving.ts, TRIED_ROW);
//   (2) the rule takes EACH of them off: not one of those the row tries is in the game's lay, so it is the rule
//       that empties the deck and not an empty row;
//   (3) THE DECK HOLDS NONE: the game lays no scatter of small stones between the two walls.
// WHY NONE, AND NOT "none over a picture": the deck is paved in courses, each over the one before (look.ts, DECK), and
// of the scatters its row tries nearly every one lies box over a picture of that paving (MEASURED Dec 12, 2026, on
// the first stretch: 264 of 265; the one clear lies in a gap of the courses, off the nearest picture's box by
// less than 0.01 L). A PICK of the floors' builder, put to the lead with that count: on a Bridge such a kind keeps off the
// deck as the field's lots keep off it, one rule and no scatter left in a gap of a paved way. The count over the
// paving is printed, not asked. A scatter is read where its box lies wholly in the stretch.
// THE GUARD AS IT STOOD until fb74 ("the deck holds small stones at all", more than none) is turned into (1) and (3).
// RED UNTIL THE CURE at (2) and (3), on the red name at 6c7f90cb. It is not about the view and lays no bed: stretches of the Bridge
// in L. It types no number of the game: the Bridge's width is the data's (bridge_width_L), its stretches are named below.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/settings';
import { SUMS_MS } from './limits';
import { key, named, onDeck } from './off-paving';

const KIND = 'stones';
// The test's own, none a number of the game: the stretches of the Bridge read (a middle along it and a length, in
// L; the places of tufts.test.ts), and how many of the stones a failure names.
const STRETCHES: readonly (readonly [number, number])[] = [[0, 400], [-812.5, 400], [1203.75, 400]];
const NAMED = 6;

describe('the small stones keep off a Bridge\'s deck\'s paving, and the deck holds none (look.ts, DECK; layout.ts, decals)', () => {
  it('between the two walls the row tries small stones at all, the rule takes each of them off, and the deck holds none', { timeout: SUMS_MS }, () => {
    const half = settingNumber('bridge_width_L') / 2;
    for (const [cx, long] of STRETCHES) {
      const got = onDeck(KIND, cx, long, half);
      console.log(`MEASURE stones-off-deck: stretch ${cx}, ${long} L: ${got.paving} pictures of paving, ${got.tried.length} scatters of small stones tried between the walls, ${got.triedClear.length} of them clear of the paving, ${got.laid.length} laid, ${got.laidOver.length} of the laid over paving`);
      expect(got.paving, 'the deck holds paving at all').toBeGreaterThan(0);
      expect(got.tried.length, 'the row of the deck tries small stones at all').toBeGreaterThan(0);
      const laid = new Set(got.laid.map(key));
      const kept = got.tried.filter((p) => laid.has(key(p)));
      expect({ stretch: [cx, long], tried: got.tried.length, taken: got.tried.length - kept.length, the_first_kept: kept.slice(0, NAMED).map(named) })
        .toEqual({ stretch: [cx, long], tried: got.tried.length, taken: got.tried.length, the_first_kept: [] });
      expect({ stretch: [cx, long], stones_on_the_deck: got.laid.length, the_first: got.laid.slice(0, NAMED).map(named) }).toEqual({ stretch: [cx, long], stones_on_the_deck: 0, the_first: [] });
    }
  });
});
