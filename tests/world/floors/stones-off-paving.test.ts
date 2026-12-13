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
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/settings';
import { PART, decals, feetOf, keepShare, type FloorPart } from '../../../src/world/floors/layout';
import { SUMS_MS } from './limits';

const short = (frame: string): string => frame.slice(PART.length + 1);
const STONES = /^stones_[a-z_]+$/;
/** A picture of paving as the field lays it: a piece of a lot, a joint between two pieces of a lot (assets-src/floor-la1/pieces.py, A SHORT FACE; row O2869), or a whole group that is a lot by itself. */
const PIECE = /^paving_[a-z](_p\d+|_j\d+_\d+)?$/;
/** A picture's box as laid, in L: its two sides turned by its lean (the lay's own sum for a decal's box, layout.ts spotOf). */
const box = (p: FloorPart): { x: number; y: number; wide: number; high: number } => {
  const w = Math.abs(p.sx), h = Math.abs(p.sy), cos = Math.abs(Math.cos(p.rot)), sin = Math.abs(Math.sin(p.rot));
  return { x: p.x, y: p.y, wide: w * cos + h * sin, high: w * sin + h * cos };
};
const over = (a: ReturnType<typeof box>, b: ReturnType<typeof box>): boolean => Math.abs(a.x - b.x) < (a.wide + b.wide) / 2 && Math.abs(a.y - b.y) < (a.high + b.high) / 2;
// The test's own, none a number of the game: the boxes of the Open Field read (a middle and two sides, in L; the
// places of tufts.test.ts), and how many of the stones that lie over a piece a failure names.
const FIELDS: readonly (readonly [number, number, number, number])[] = [[0, 0, 400, 300], [-812.5, 44.25, 400, 300], [1203.75, -967.5, 400, 300]];
const NAMED = 6;

/** The scatters of small stones of a lay whose box lies over a piece of paving of the same lay. */
function stonesOverPaving(parts: readonly FloorPart[]): { stones: number; over: string[] } {
  const stones = parts.filter((p) => STONES.test(short(p.frame)));
  const pieces = parts.filter((p) => PIECE.test(short(p.frame))).map(box);
  const found: string[] = [];
  for (const s of stones) {
    const b = box(s);
    if (pieces.some((q) => over(b, q))) found.push(`${short(s.frame)} at ${s.x.toFixed(2)}, ${s.y.toFixed(2)} L`);
  }
  return { stones: stones.length, over: found };
}

describe('the small stones keep off the paving (look.ts, DECALS; layout.ts, lay)', () => {
  it('on the Open Field no scatter of small stones lies with its box over a piece of a lot of paving', { timeout: SUMS_MS }, () => {
    for (const [cx, cy, w, h] of FIELDS) {
      const got = stonesOverPaving(decals(cx, cy, w, h, keepShare('high')));
      expect(got.stones, 'the box holds small stones at all').toBeGreaterThan(0);
      expect({ box: [cx, cy, w, h], stones: got.stones, over_paving: got.over.length, the_first: got.over.slice(0, NAMED) }).toEqual({ box: [cx, cy, w, h], stones: got.stones, over_paving: 0, the_first: [] });
    }
  });

  it('nor in the Walled Courtyard, laid about its pillars\' feet as the game lays it', { timeout: SUMS_MS }, () => {
    const half = settingNumber('courtyard_size_L') / 2;
    const bounds = { x0: 0 - half, y0: 0 - half, x1: half, y1: half };
    const feet = feetOf(bounds);
    expect(feet, 'the Courtyard has its pillars\' feet').toBeDefined();
    const got = stonesOverPaving(decals(0, 0, 2 * half, 2 * half, keepShare('high'), [], undefined, feet));
    expect(got.stones, 'the Courtyard holds small stones at all').toBeGreaterThan(0);
    expect({ stones: got.stones, over_paving: got.over.length, the_first: got.over.slice(0, NAMED) }).toEqual({ stones: got.stones, over_paving: 0, the_first: [] });
  });
});
