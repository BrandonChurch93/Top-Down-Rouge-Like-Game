// THE ELITES' TWO READERS THAT FILLED A HAZARD'S HOLE (the keeper's row O2022; the contract's flip of
// Hazard.shape to HazardShape, a shape that may have a box-shaped hole, src/sim/contract/shapes.ts: `wholeOf`,
// "for a reader that wants the shape's reach ..., or that takes the hole for no shelter").
//
// 1. `placeOf` (src/sim/enemies/elites/play.ts): where a mark's beat is heard, the middle of the mark. IT STAYS
//    FILLED: "the hole moves no middle". No card of this hand lays a holed shape today, but Hazard.shape is the
//    contract's field and a hazard's shape may be rewritten holed while it stands; the beat's place is then the
//    whole shape's middle and no number that is none. Held below with a shape that has a hole.
// 2. `shown` (the same file): whether a tell lies whole in the window. IT IS TURNED: it is asked only of shapes
//    this hand makes itself before they are hazards (`paintedOf`, a Troll's pool, a felled veteran's ring), and
//    a card's `make` gives an AnyShape, so it now TAKES an AnyShape and fills nothing: tsc holds that no holed
//    shape reaches it (npm test's tsc --noEmit), and there is no run of it with a hole to test.
//
// Every place below is made of the card's own numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { isHoled, shapeHoled, wholeOf } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { beatsOf, half, makeEliteBed, runOut, start } from './bed';
import type { Beat } from './bed';

/**
 * The time limit of one test of this file, in the machine's milliseconds: a limit of the test's own and no
 * number of the game (the lead's rule of Dec 4, 2026: none stands on vitest's own). PICK (no line of the plan;
 * the bed is no real loop and reads no pack): the least the rule names for a reader.
 */
const LIMIT_MS = 60_000;

const JUDICATOR = 'Judicator of the Gate';
const CROSS = 'Judgement Halberd-Cross, Judicator of the Gate';
const STRIKE = 'strike';

/** One run of the plain Cross; with `holed`, every mark of it is given a hole round its own middle on the tick it is laid. */
function crossed(holed: boolean): { strikes: Beat[]; middles: Map<number, { x: number; y: number }>; holedAtStrike: number } {
  const n = (key: string): number => eliteNumber(CROSS, key);
  const bed = makeEliteBed(JUDICATOR, false, false);
  bed.rider(half(n('range_L')), half(n('range_L')));
  const at = start(bed, CROSS);
  const middles = new Map<number, { x: number; y: number }>();
  for (const h of bed.hazards()) {
    const whole = wholeOf(h.shape);
    // The Cross's arms are the contract's box: its middle is its own (x, y).
    expect(whole.kind, 'an arm of the Cross is a box').toBe('box');
    if (whole.kind !== 'box') continue;
    middles.set(h.id, { x: whole.x, y: whole.y });
    // The hole: a box round the arm's own middle, half the arm each way, turned as the arm is.
    if (holed) h.shape = shapeHoled(whole, { kind: 'box', x: whole.x, y: whole.y, hx: half(whole.hx), hy: half(whole.hy), w: whole.w });
  }
  expect(middles.size, 'the Cross laid its arms on its first tick').toBe(bed.cards[at]!.acts[0]!.marks.length);
  let holedAtStrike = 0;
  const counted = new Set<number>();
  runOut(bed, at, () => {
    for (const b of beatsOf(bed)) {
      if (b.beat !== STRIKE || counted.has(b.hazard)) continue;
      counted.add(b.hazard);
      const h = bed.hazards().find((x) => x.id === b.hazard);
      if (h !== undefined && isHoled(h.shape)) holedAtStrike += 1;
    }
  });
  return { strikes: beatsOf(bed).filter((b) => b.beat === STRIKE), middles, holedAtStrike };
}

describe('the elites\' readers of a hazard\'s shape and a shape with a hole (the keeper\'s row O2022)', () => {
  it('a mark whose shape was given a hole says its strike where the whole mark\'s middle is, as the same mark without a hole does', () => {
    const plain = crossed(false);
    const holed = crossed(true);
    expect(plain.strikes.length, 'the plain Cross said its strikes').toBeGreaterThan(0);
    expect(holed.strikes.length, 'the strikes of the Cross whose arms have holes').toBe(plain.strikes.length);
    // The hole stood on each arm when its strike was said: the hand did not write the shape anew.
    expect(holed.holedAtStrike, 'the arms that had their hole on the tick their strike was said').toBe(holed.strikes.length);
    for (const [i, b] of holed.strikes.entries()) {
      const middle = holed.middles.get(b.hazard);
      expect(middle, `the strike of hazard ${b.hazard} is of an arm of the Cross`).toBeDefined();
      expect(b.pos.x, `the strike of hazard ${b.hazard}: its place, x`).toBeCloseTo(middle!.x);
      expect(b.pos.y, `the strike of hazard ${b.hazard}: its place, y`).toBeCloseTo(middle!.y);
      // And it is the place the same arm says without a hole.
      expect(b.pos, `strike ${i}: against the plain Cross`).toEqual(plain.strikes[i]!.pos);
    }
  }, LIMIT_MS);
});
