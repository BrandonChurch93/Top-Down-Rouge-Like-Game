// THE SMALL STONES KEEP OFF A BRIDGE'S DECK'S PAVING TOO (row O3352 of work/OWED.md, the keeper's word of Dec 12,
// 2026, 6:15 AM MT; the lead's fb73 (2) of 6:11 AM MT: "THE SMALL STONES ON THE PAVING ... YES, your pick: a row of
// its own ... the stones only taken away ... the flowers stay").
// WHAT IT ASKS: tests/world/floors/stones-off-paving.test.ts holds the Open Field and the Walled Courtyard. A Bridge
// lays its deck by a row of its own (look.ts, DECK: the paving in courses between the two walls, layout.ts, decals),
// and the small stones lie there "as on the field" (layout.ts, decals: a kind not named in DECK). Each scatter is
// painted with grass at its foot; on the slabs of a paved way it is the same fault.
// THE READING, A PICK (the lead ruled the field's paving; the deck was NOT READ when he ruled, and it is put to him):
// on a deck no scatter of small stones lies with its box over the box of a picture of the deck's paving. Box over
// box, as the lay holds a pillar's foot: an upper count, a picture's clear corners count as the picture.
// RED TODAY. It stands alone on a red name. It is not about the view and lays no bed: stretches of the Bridge in L.
// It types no number of the game: the Bridge's width is the data's (bridge_width_L), its stretches are named below.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/settings';
import { PART, decals, keepShare, type FloorPart } from '../../../src/world/floors/layout';
import { SUMS_MS } from './limits';

const short = (frame: string): string => frame.slice(PART.length + 1);
const STONES = /^stones_[a-z_]+$/;
const PAVING = /^paving_/;
/** A picture's box as laid, in L: its two sides turned by its lean. */
const box = (p: FloorPart): { x: number; y: number; wide: number; high: number } => {
  const w = Math.abs(p.sx), h = Math.abs(p.sy), cos = Math.abs(Math.cos(p.rot)), sin = Math.abs(Math.sin(p.rot));
  return { x: p.x, y: p.y, wide: w * cos + h * sin, high: w * sin + h * cos };
};
const over = (a: ReturnType<typeof box>, b: ReturnType<typeof box>): boolean => Math.abs(a.x - b.x) < (a.wide + b.wide) / 2 && Math.abs(a.y - b.y) < (a.high + b.high) / 2;
// The test's own, none a number of the game: the stretches of the Bridge read (a middle along it and a length, in
// L; the places of tufts.test.ts), and how many of the stones over a picture of paving a failure names.
const STRETCHES: readonly (readonly [number, number])[] = [[0, 400], [-812.5, 400], [1203.75, 400]];
const NAMED = 6;

describe('the small stones keep off a Bridge\'s deck\'s paving (look.ts, DECK; layout.ts, decals)', () => {
  const half = settingNumber('bridge_width_L') / 2;
  const deck = { y0: -half, y1: half };

  it('between the two walls no scatter of small stones lies with its box over a picture of the deck\'s paving', { timeout: SUMS_MS }, () => {
    for (const [cx, long] of STRETCHES) {
      const parts = decals(cx, 0, long, 2 * half, keepShare('high'), [], deck);
      const paving = parts.filter((p) => PAVING.test(short(p.frame))).map(box);
      expect(paving.length, 'the deck holds paving at all').toBeGreaterThan(0);
      // a scatter whose middle lies between the walls: the stones of the deck
      const stones = parts.filter((p) => STONES.test(short(p.frame)) && p.y >= deck.y0 && p.y <= deck.y1);
      expect(stones.length, 'the deck holds small stones at all').toBeGreaterThan(0);
      const found = stones.filter((s) => { const b = box(s); return paving.some((q) => over(b, q)); }).map((s) => `${short(s.frame)} at ${s.x.toFixed(2)}, ${s.y.toFixed(2)} L`);
      expect({ stretch: [cx, long], stones_on_the_deck: stones.length, over_paving: found.length, the_first: found.slice(0, NAMED) }).toEqual({ stretch: [cx, long], stones_on_the_deck: stones.length, over_paving: 0, the_first: [] });
    }
  });
});
