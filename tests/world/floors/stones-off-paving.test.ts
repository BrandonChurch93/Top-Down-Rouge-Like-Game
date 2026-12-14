// THE SMALL STONES KEEP OFF THE PAVING (seen Dec 12, 2026, 5:48 AM MT, on a proving still of row O2869's place, the
// first Walled Courtyard of land 1, 5 L from the start; said to the lead at 5:49 AM MT with the pick "a row of its
// own, a failing test first on a red name of its own (a small stone's box touches no lot of paving; it only takes
// stones away, as the pillars' feet do)").
// WHAT WAS SEEN: a scatter of the small stones, each stone painted with grass at its foot, laid OVER the slabs of a
// lot of paving. The lay puts the kinds down from the ground up (look.ts, DECALS: the wear, the paving, the small
// stones, the flowers) and no rule keeps a scatter of stones off a lot: stones that stand in grass stand on stone.
// THE RULE ASKED: no picture of the small stones lies with its box over the box of a piece of a laid lot of paving.
// Box to box, in L, as the lay itself measures a decal against a pillar's foot (layout.ts, byFoot): the stones' box
// is its picture's, at its size, leaned as laid; a piece's box is its picture's where the lot lays it.
// THE FLOWERS WERE NOT ASKED HERE (the pick then: flowers at a slab's edge read as growth). Since the lead's fb74 of
// Dec 12, 2026, 7:38 AM MT they are, by this same rule: tests/world/floors/flowers-off-paving.test.ts.
// A WHOLE GROUP THAT IS A LOT BY ITSELF is read as a piece since that hour too (it was not, a slip of this file).
// RED UNTIL THE CURE: it stood alone on a red name of its own (65731852, 6c7f90cb); it changes no file of src.
// It is not about the view and lays no bed: boxes of the field in L alone. It types no number of the game: the
// Courtyard's side is the data's, the lay is layout.ts's, its own boxes are named below.
// ONE READING FOR BOTH KINDS, AND IT TELLS A READING AGAINST NO PAVING (row O3987 of work/OWED.md; a find of the floors'
// builder's own sweep of his tests' teeth, Dec 14, 2026, by reads): this file typed for itself the pattern of the
// field's paving, the box and the box over box that off-paving.ts holds for the row's other tests; its copy of the
// pattern is given up for FIELD_PAVING and the reading is off-paving.ts's (overPaving, overPavingFaults), the
// flowers' too. THE CONTROL is the last case: a pattern made here that tells no picture.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/settings';
import { decals, feetOf, keepShare, type FloorPart } from '../../../src/world/floors/layout';
import { SUMS_MS } from './limits';
import { overPaving, overPavingFaults, short, type OverPaving } from './off-paving';

const STONES = /^stones_[a-z_]+$/;
// The test's own, none a number of the game: the boxes of the Open Field read (a middle and two sides, in L; the
// places of tufts.test.ts), and how many of the stones that lie over a piece a failure names.
const FIELDS: readonly (readonly [number, number, number, number])[] = [[0, 0, 400, 300], [-812.5, 44.25, 400, 300], [1203.75, -967.5, 400, 300]];
const NAMED = 6;
/** A pattern that tells no picture of any lay: the made control of row O3987. */
const NO_PICTURE = /^no picture is named so$/;

/** The scatters of small stones of a lay read against the paving of the same lay: the field's by off-paving.ts, or what `paving` tells. */
const stonesOverPaving = (parts: readonly FloorPart[], paving?: RegExp): OverPaving => overPaving(parts, parts.filter((p) => STONES.test(short(p.frame))), paving);

describe('the small stones keep off the paving (look.ts, DECALS; layout.ts, lay)', () => {
  it('on the Open Field no scatter of small stones lies with its box over a piece of a lot of paving', { timeout: SUMS_MS }, () => {
    for (const [cx, cy, w, h] of FIELDS) {
      expect(overPavingFaults(stonesOverPaving(decals(cx, cy, w, h, keepShare('high'))), NAMED), `the box about ${cx}, ${cy}, ${w} by ${h} L`).toEqual([]);
    }
  });

  it('nor in the Walled Courtyard, laid about its pillars\' feet as the game lays it', { timeout: SUMS_MS }, () => {
    const half = settingNumber('courtyard_size_L') / 2;
    const bounds = { x0: 0 - half, y0: 0 - half, x1: half, y1: half };
    const feet = feetOf(bounds);
    expect(feet, 'the Courtyard has its pillars\' feet').toBeDefined();
    expect(overPavingFaults(stonesOverPaving(decals(0, 0, 2 * half, 2 * half, keepShare('high'), [], undefined, feet)), NAMED), 'the Courtyard').toEqual([]);
  });

  // WHO NEEDS IT: THE RULE ASKED above names "a piece of a laid lot of paving": a reading that found no piece held the
  // stones against nothing; and the lead's fb74 (2) of Dec 12, 2026, 7:38 AM MT, of the deck's guard: "so that it
  // cannot pass on an empty row". Made here, of no lay: a pattern that tells no picture.
  it('THE CONTROL (row O3987): read against a pattern that tells no picture of paving, the Open Field is a fault and no pass', { timeout: SUMS_MS }, () => {
    const [cx, cy, w, h] = FIELDS[0]!;
    const got = stonesOverPaving(decals(cx, cy, w, h, keepShare('high')), NO_PICTURE);
    expect(got.paving, 'the made pattern tells no picture').toBe(0);
    expect(got.mine, 'the box holds small stones at all').toBeGreaterThan(0);
    expect(overPavingFaults(got, NAMED), 'what the cases ask of a reading held against no paving').toEqual([expect.stringContaining('no picture of paving')]);
  });
});
