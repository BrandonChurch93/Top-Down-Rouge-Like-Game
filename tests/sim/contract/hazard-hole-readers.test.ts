// O1300, THE FIRST STEP OF THE FLIP (the lead's order of Dec 6, 2026, 5:12 PM MT: "Take Hazard.shape to
// HazardShape ... red first, additive"). Before `Hazard.shape` is a HazardShape, the contract's own readers
// of a hazard's shape take the wider type, so that the one word of the flip prints no line of the contract's
// (the README, "CONTRACT 3C: a shape with a hole", THE FLIP). Held here: a reader of pieces.ts handed a shape
// with a hole reads the WHOLE shape, the hole filled (the second way of the README: a reach, a bound). A
// hazard with no hole reads as it did. No number is typed: the sizes and the time are settings of the plan.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, makeFixture, pieceEndsOf, piecePathOf, pieceStrays, shapeBox, shapeHoled } from '../../../src/sim/contract/index';
import type { AnyShape, BoxShape, Fixture, Hazard, HazardShape } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
/** The pieces of this file's drawn thing, a count of this file: a first, a middle and a last. */
const PIECES = ['first', 'middle', 'last'] as const;

/** The whole shape of the `i`th piece: a box of one body's length, laid end to end along x from the rider's place. */
function whole(f: Fixture, i: number): BoxShape {
  const at = f.state.rider.pos;
  const from = at.x + BODY * i;
  return shapeBox(from, at.y, from + BODY, at.y, BODY);
}

/** A strip across the middle of a box, half as wide as the box is long: a hole that lies inside it. */
function stripOf(box: BoxShape): BoxShape {
  return shapeBox(box.x, box.y - box.w, box.x, box.y + box.w, Math.abs(box.hx) / PIECES.length);
}

/**
 * Writes a shape with a hole on a hazard. Until the flip `Hazard.shape` is an AnyShape and the write needs
 * the wider view of the hazard; after it this is a plain write.
 */
function carry(hazard: Hazard, shape: HazardShape): Hazard {
  (hazard as { shape: HazardShape }).shape = shape;
  return hazard;
}

/** A drawn thing of this file's pieces in their tell, first piece first, each shape as `shapeOf` makes it of the piece's whole box. */
function thing(f: Fixture, shapeOf: (box: BoxShape, i: number) => HazardShape): Hazard[] {
  const made = PIECES.map((_, i) => {
    const box = whole(f, i);
    const h = addHazard(f.state, {
      ownerId: -1, owner: 'boss', attack: 'quake', class: 'Hit', phase: 'tell',
      shape: box, liveAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S) + f.ctx.ticks(A_WHILE_S),
      once: false, own: {},
    });
    return carry(h, shapeOf(box, i));
  });
  const first = made[0]!;
  for (const p of made) if (p !== first) p.pieceOf = first.id;
  return made;
}

describe('O1300, step one: the contract\'s readers of a hazard\'s shape take a shape with a hole', () => {
  it('by type: pieceEndsOf takes a HazardShape (every AnyShape is one, so no caller is refused)', () => {
    const takesHoled: [HazardShape] extends [Parameters<typeof pieceEndsOf>[0]] ? true : false = true;
    const takesAny: [AnyShape] extends [Parameters<typeof pieceEndsOf>[0]] ? true : false = true;
    expect([takesHoled, takesAny]).toEqual([true, true]);
  });

  it('pieceEndsOf of a shape with a hole says the two ends of the whole shape, and null where the whole has none', () => {
    const f = makeFixture();
    const box = whole(f, PIECES.indexOf('first'));
    const ends = pieceEndsOf(box);
    expect(ends).not.toBeNull();
    expect(pieceEndsOf(shapeHoled(box, stripOf(box)))).toEqual(ends);
    const round: AnyShape = { kind: 'circle', x: box.x, y: box.y, r: box.w };
    expect(pieceEndsOf(round)).toBeNull();
    expect(pieceEndsOf(shapeHoled(round, stripOf(box)))).toBeNull();
  });

  it('piecePathOf says of pieces with a hole the path it says of their whole shapes', () => {
    const plain = piecePathOf(thing(makeFixture(), (box) => box));
    expect(plain).not.toBeNull();
    expect(piecePathOf(thing(makeFixture(), (box) => shapeHoled(box, stripOf(box))))).toEqual(plain);
  });

  it('pieceStrays holds the joints of pieces with a hole by their whole shapes: none where they meet, a line where one stands off', () => {
    const f = makeFixture();
    expect(pieceStrays(thing(f, (box) => shapeHoled(box, stripOf(box))))).toEqual([]);
    const g = makeFixture();
    const last = PIECES.indexOf('last');
    /** The last piece laid one place on, where a piece after the last would lie: its first end is a body's length from the middle piece's last end. */
    const off = thing(g, (box, i) => shapeHoled(i === last ? whole(g, PIECES.length) : box, stripOf(box)));
    const faults = pieceStrays(off);
    expect(faults).not.toEqual([]);
    for (const line of faults) {
      expect(line).toContain(`hazard ${off[last]!.id} (${off[last]!.attack}) begins`);
      expect(line).toContain('in their tell the joints meet');
    }
  });
});
