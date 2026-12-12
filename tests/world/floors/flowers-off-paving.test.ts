// THE FLOWERS KEEP OFF THE PAVING AS THE SMALL STONES DO (row O3352 of work/OWED.md; the lead's fb74 of Dec 12, 2026,
// 7:38 AM MT, (1): "THE FLOWERS: YES, your pick: flowers on a slab come off the paving lots by the rule of the
// stones, inside the cure of O3352. My word of fb73 that the flowers stay is withdrawn for the slabs; on grass they
// stay").
// WHAT WAS SEEN: floor reader 8's blind sheet of packet 3 (assets-src/floor-la1/proof/reading-3-fr8.txt, Dec 12, 2026)
// names 8 places where a tuft of flowers lies ON a slab; all 8 are in the lay (the tally beside it). A flower is
// painted with grass at its foot, as a scatter of stones is: on a slab it grows from stone.
// THE RULE ASKED, the stones' (stones-off-paving.test.ts, stones-off-deck.test.ts): no tuft of flowers lies with its
// box over the box of a picture of paving: of a lot's piece or a whole group on the Open Field and in the Walled
// Courtyard, of the deck's own row on a Bridge. Box to box, in L; an upper count, a picture's clear corners count as
// the picture. ON A BRIDGE the guard is the turned one of the lead's (2), as stones-off-deck.test.ts words it: the
// deck's row tries flowers at all, the rule takes each of them off, and the deck holds none. A PICK of the floors'
// builder, put to the lead with its count: one rule for both kinds on a deck (such a kind keeps off the deck as the
// field's lots keep off it); how many of the tufts tried lie over the deck's paving is printed, not asked.
// RED TODAY (the red stage of the cure): it stands on the red name. It is not about the view and lays no bed: boxes
// of the field in L alone. It types no number of the game: the Courtyard's side and the Bridge's width are the
// data's, the lay is layout.ts's, its own boxes are named below.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/settings';
import { decals, feetOf, keepShare, type FloorPart } from '../../../src/world/floors/layout';
import { SUMS_MS } from './limits';
import { FIELD_PAVING, box, key, named, ofKind, onDeck, over, short } from './off-paving';

const KIND = 'flowers';
// The test's own, none a number of the game: the boxes of the Open Field read (a middle and two sides, in L; the
// places of tufts.test.ts), the stretches of the Bridge read (a middle along it and a length, in L), and how many
// tufts a failure names.
const FIELDS: readonly (readonly [number, number, number, number])[] = [[0, 0, 400, 300], [-812.5, 44.25, 400, 300], [1203.75, -967.5, 400, 300]];
const STRETCHES: readonly (readonly [number, number])[] = [[0, 400], [-812.5, 400], [1203.75, 400]];
const NAMED = 6;

/** The tufts of flowers of a lay whose box lies over a picture of the field's paving of the same lay. */
function flowersOverPaving(parts: readonly FloorPart[]): { flowers: number; over: string[] } {
  const flowers = ofKind(parts, KIND);
  const paving = parts.filter((p) => FIELD_PAVING.test(short(p.frame))).map(box);
  const found = flowers.filter((f) => { const b = box(f); return paving.some((q) => over(b, q)); }).map(named);
  return { flowers: flowers.length, over: found };
}

describe('the flowers keep off the paving (look.ts, DECALS; layout.ts, lay)', () => {
  it('on the Open Field no tuft of flowers lies with its box over a picture of a lot of paving', { timeout: SUMS_MS }, () => {
    for (const [cx, cy, w, h] of FIELDS) {
      const got = flowersOverPaving(decals(cx, cy, w, h, keepShare('high')));
      expect(got.flowers, 'the box holds flowers at all').toBeGreaterThan(0);
      expect({ box: [cx, cy, w, h], flowers: got.flowers, over_paving: got.over.length, the_first: got.over.slice(0, NAMED) }).toEqual({ box: [cx, cy, w, h], flowers: got.flowers, over_paving: 0, the_first: [] });
    }
  });

  it('nor in the Walled Courtyard, laid about its pillars\' feet as the game lays it', { timeout: SUMS_MS }, () => {
    const half = settingNumber('courtyard_size_L') / 2;
    const feet = feetOf({ x0: 0 - half, y0: 0 - half, x1: half, y1: half });
    expect(feet, 'the Courtyard has its pillars\' feet').toBeDefined();
    const got = flowersOverPaving(decals(0, 0, 2 * half, 2 * half, keepShare('high'), [], undefined, feet));
    expect(got.flowers, 'the Courtyard holds flowers at all').toBeGreaterThan(0);
    expect({ flowers: got.flowers, over_paving: got.over.length, the_first: got.over.slice(0, NAMED) }).toEqual({ flowers: got.flowers, over_paving: 0, the_first: [] });
  });

  it('nor on a Bridge\'s deck: its row tries flowers at all, the rule takes each of them off, and the deck holds none', { timeout: SUMS_MS }, () => {
    const half = settingNumber('bridge_width_L') / 2;
    for (const [cx, long] of STRETCHES) {
      const got = onDeck(KIND, cx, long, half);
      console.log(`MEASURE flowers-off-paving: the deck, stretch ${cx}, ${long} L: ${got.paving} pictures of paving, ${got.tried.length} flowers tried between the walls, ${got.triedClear.length} of them clear of the paving, ${got.laid.length} laid, ${got.laidOver.length} of the laid over paving`);
      expect(got.paving, 'the deck holds paving at all').toBeGreaterThan(0);
      expect(got.tried.length, 'the row of the deck tries flowers at all').toBeGreaterThan(0);
      const laid = new Set(got.laid.map(key));
      const kept = got.tried.filter((p) => laid.has(key(p)));
      expect({ stretch: [cx, long], tried: got.tried.length, taken: got.tried.length - kept.length, the_first_kept: kept.slice(0, NAMED).map(named) })
        .toEqual({ stretch: [cx, long], tried: got.tried.length, taken: got.tried.length, the_first_kept: [] });
      expect({ stretch: [cx, long], flowers_on_the_deck: got.laid.length, the_first: got.laid.slice(0, NAMED).map(named) }).toEqual({ stretch: [cx, long], flowers_on_the_deck: 0, the_first: [] });
    }
  });
});
