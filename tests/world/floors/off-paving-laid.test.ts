// WHAT IS LAID OF A KIND THAT KEEPS OFF THE PAVING IS WHAT ITS CELLS TRY FOR, LESS EXACTLY THOSE OVER THE PAVING (row
// O3352 of work/OWED.md; the lead's fb74 of Dec 12, 2026, 7:38 AM MT, (3): "your pick stands, no thicker sowing. The
// bound 0.25 is not moved; where it is now asked of the tries, a second clause holds what is laid, with its number
// in your record").
// WHY: off the paving a kind lays fewer than its row's share of its cells, so the row's share is asked of what the
// cells TRY for (tests/world/floors/floor.test.ts) and no longer holds what the player sees. THIS FILE HOLDS THAT:
// on the Open Field, at the player's highest word, the decals of each such kind are the ones its cells try for
// (off-paving.ts, TRIED_ROW) less those whose box lies over a picture of paving of the same lay: none more is taken,
// none is left on a slab, none moves, none is brought. So a rule that took every stone, or none, is red here. The
// counts are printed and stand in the builder's record.
// THE WALLED COURTYARD IS NOT ASKED HERE: a pillar's foot takes a lot after the stones are settled, and a stone that
// lay over that lot is not brought back (layout.ts, onLot), so there fewer lie than this sum gives;
// stones-off-paving.test.ts and flowers-off-paving.test.ts hold the Courtyard.
// RED TODAY (the red stage of the cure): it stands on the red name. It is not about the view and lays no bed: boxes
// of the field in L alone. It types no number of the game: its own boxes are named below.
import { describe, expect, it } from 'vitest';
import { decals, decalsBy, keepShare } from '../../../src/world/floors/layout';
import { SUMS_MS } from './limits';
import { FIELD_PAVING, OFF_KINDS, TRIED_ROW, box, inside, key, named, ofKind, over, short } from './off-paving';

// The test's own, none a number of the game: the boxes of the Open Field read (a middle and two sides, in L; the
// places of tufts.test.ts), and how many decals a failure names.
const FIELDS: readonly (readonly [number, number, number, number])[] = [[0, 0, 400, 300], [-812.5, 44.25, 400, 300], [1203.75, -967.5, 400, 300]];
const NAMED = 6;
/** A share to three places, for the print. */
const share = (a: number, b: number): string => (a / b).toFixed(3);

describe('what is laid of a kind that keeps off the paving (look.ts, DECALS; layout.ts, lay)', () => {
  for (const name of OFF_KINDS) {
    it(`on the Open Field the ${name} laid are the ones their cells try for, less exactly those over a picture of paving`, { timeout: SUMS_MS }, () => {
      for (const [cx, cy, w, h] of FIELDS) {
        const keep = keepShare('high');
        const lay = decals(cx, cy, w, h, keep);
        const paving = lay.filter((p) => FIELD_PAVING.test(short(p.frame))).map(box);
        expect(paving.length, 'the box holds paving at all').toBeGreaterThan(0);
        // a decal whose box lies wholly in the box: every picture of paving that could lie over it is in the lay
        const whole = (parts: ReturnType<typeof decals>): ReturnType<typeof decals> => ofKind(parts, name).filter((p) => inside(box(p), cx, cy, w, h));
        const tried = whole(decalsBy(TRIED_ROW, cx, cy, w, h, keep));
        const laid = whole(lay);
        const onPaving = tried.filter((p) => { const b = box(p); return paving.some((q) => over(b, q)); });
        const taken = new Set(onPaving.map(key));
        const want = tried.filter((p) => !taken.has(key(p)));
        console.log(`MEASURE off-paving-laid: ${name}, box ${cx}, ${cy}, ${w} by ${h} L: ${tried.length} tried, ${onPaving.length} of them over paving (${share(onPaving.length, tried.length)}), ${laid.length} laid (${share(laid.length, tried.length)} of the tried)`);
        expect(tried.length, 'the cells try for some at all').toBeGreaterThan(0);
        expect(onPaving.length, 'some of them lie over paving: the rule has something to take').toBeGreaterThan(0);
        expect(want.length, 'some of them lie clear of the paving: the rule leaves something').toBeGreaterThan(0);
        const wanted = new Set(want.map(key));
        const laidKeys = new Set(laid.map(key));
        const left = laid.filter((p) => !wanted.has(key(p))).map(named);
        const gone = want.filter((p) => !laidKeys.has(key(p))).map(named);
        expect({ box: [cx, cy, w, h], laid: laid.length, left_on_paving_or_brought: left.length, the_first_left: left.slice(0, NAMED), taken_though_clear: gone.length, the_first_taken: gone.slice(0, NAMED) })
          .toEqual({ box: [cx, cy, w, h], laid: want.length, left_on_paving_or_brought: 0, the_first_left: [], taken_though_clear: 0, the_first_taken: [] });
        // in the row's own order, none moved
        expect(laid.map(key)).toEqual(want.map(key));
      }
    });
  }
});
