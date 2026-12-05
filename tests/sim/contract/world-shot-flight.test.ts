// Two fields of a shot's item (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's reading list of
// 8:30 AM MT and the effects' painter's ask by the mapper's row O1398; src/contracts/world.ts lent for
// them): `from`, the bow's mouth, the place the missile left its maker, and `flown`, the length of the way
// behind its head in this picture; and the sentence of a status item's `form`. The form alone is held
// here: the scene fills both (from the rules' Hazard.mouth and Hazard.flown where the maker writes them,
// from its own memory until then) and the effects' painter reads them, each held by its own tests. The one
// length is a setting of the plan.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Hazard } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const R = settingNumber('mark_paint_outset_L');

/** A missile's item as the scene lists it, with neither field. */
const shot: WorldItem = {
  kind: 'shot', id: 1, x: R, y: 0, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: '', t: 1, value: 0, flags: 0,
};

/** What a painter of a tail draws back to: the mouth where the item names it, else the missile's own place. */
function tailEnd(item: WorldItem): { readonly x: number; readonly y: number } {
  return item.from ?? { x: item.x, y: item.y };
}

describe('a shot\'s item: `from`, the bow\'s mouth, and `flown`, the way behind it', () => {
  it('both are optional: a missile the scene has seen at no tick has neither and is drawn as it was', () => {
    expect('from' in shot).toBe(false);
    expect('flown' in shot).toBe(false);
    expect(shot.from).toBeUndefined();
    expect(shot.flown).toBeUndefined();
    expect(tailEnd(shot)).toEqual({ x: shot.x, y: shot.y });
  });

  it('the mouth is a place in L and the way a length in L: a painter reads both off the item', () => {
    const flying: WorldItem = { ...shot, from: { x: 0, y: 0 }, flown: R };
    expect(tailEnd(flying)).toBe(flying.from);
    expect(flying.flown).toBe(flying.x - flying.from!.x);
  });

  it('the mouth is read and never written, and both take the rules\' own words as they stand (held by tsc)', () => {
    const optional: [undefined extends WorldItem['from'] ? true : false, undefined extends WorldItem['flown'] ? true : false] = [true, true];
    const mouthFits: NonNullable<Hazard['mouth']> extends NonNullable<WorldItem['from']> ? true : false = true;
    const flownFits: NonNullable<Hazard['flown']> extends NonNullable<WorldItem['flown']> ? true : false = true;
    expect([...optional, mouthFits, flownFits]).toEqual([true, true, true, true]);
    const flying: WorldItem = { ...shot, from: { x: 0, y: 0 }, flown: R };
    // @ts-expect-error the place is the scene's: a painter reads it and never writes it
    flying.from!.x = R;
    expect(flying.from!.x).toBe(R);
  });
});
