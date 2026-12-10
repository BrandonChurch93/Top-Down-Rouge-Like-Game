// Two fields of a draw's item (the lead's ruling of Dec 5, 2026, 4:45 AM MT, src/contracts/world.ts lent by
// name; the scene's builder's sentences of 4:46, 6:06 and 6:23 AM MT; the floors' builder's line of 5:00 AM
// MT): `cast`, the printed discs of every live patch of one cast on each item of it, so that a painter lays
// one wash for the cast; and `gates`, a ring's gates as the rules hold them, on the item of the kind arena
// and on the item of the ring's wall. The form alone is held here: the scene fills both and the painters
// read them, each held by its own tests. The one length is a setting of the plan; the ids are counts.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { BossFight } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const R = settingNumber('mark_paint_outset_L');
const FIRST = 1;
const SECOND = FIRST + 1;

/** A live patch's item as the scene lists it, with neither field. */
const patch: WorldItem = {
  kind: 'hazard', id: FIRST, x: 0, y: 0, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1,
  look: 'circle.Heavy', form: 'live', t: 1, value: 0, flags: 0, mark: 'patch',
};
/** A ring's item as the scene lists it, with no gates. */
const ring: WorldItem = {
  kind: 'arena', id: FIRST, x: 0, y: 0, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: 'fight', t: 1, value: 0, flags: 0,
};

/** What a painter of a patch washes: the cast's discs where the item names a cast, else its own disc. */
function washed(item: WorldItem): readonly { readonly x: number; readonly y: number; readonly r: number }[] {
  return item.cast ?? [{ x: item.x, y: item.y, r: item.size }];
}

describe('a patch\'s item: `cast`, the discs of every live patch of its cast', () => {
  it('is optional: a patch that stands alone, or is in its tell, has none and is washed as its own disc', () => {
    expect('cast' in patch).toBe(false);
    expect(patch.cast).toBeUndefined();
    expect(washed(patch)).toEqual([{ x: patch.x, y: patch.y, r: patch.size }]);
  });

  it('is the SAME array on each item of the cast and on its line: a painter that knows the array it last washed lays one wash', () => {
    const discs = [{ x: patch.x, y: patch.y, r: R }, { x: patch.x + R, y: patch.y, r: R }];
    const one: WorldItem = { ...patch, cast: discs };
    const two: WorldItem = { ...patch, id: SECOND, x: discs[FIRST]!.x, cast: discs };
    const line: WorldItem = { ...one, line: true };
    expect(one.cast).toBe(two.cast);
    expect(line.cast).toBe(one.cast);
    expect(washed(one)).toBe(washed(two));
    expect(washed(one).length).toBe([one, two].length);
  });

  it('a disc is a middle and a radius, read and never written (held by tsc)', () => {
    type Disc = NonNullable<WorldItem['cast']>[number];
    const aDisc: Disc extends { readonly x: number; readonly y: number; readonly r: number } ? true : false = true;
    const optional: undefined extends WorldItem['cast'] ? true : false = true;
    expect([aDisc, optional]).toEqual([true, true]);
    const one: WorldItem = { ...patch, cast: [{ x: patch.x, y: patch.y, r: R }] };
    // @ts-expect-error the array is the scene's: a painter reads it and never writes it
    one.cast?.push({ x: patch.x, y: patch.y, r: R });
    // @ts-expect-error a disc is read, never moved
    if (one.cast?.[0]) one.cast[0].r = R;
    expect(one.kind).toBe('hazard');
  });
});

describe('a ring\'s item: `gates`, the ring\'s gates as the rules hold them', () => {
  it('is optional: a ring with no gate says nothing', () => {
    expect('gates' in ring).toBe(false);
    expect(ring.gates).toBeUndefined();
  });

  it('takes the state\'s own array as it stands: BossFight.ring.gates is one without a copy', () => {
    const held: NonNullable<NonNullable<BossFight['ring']>['gates']> = [{ dir: 0, open: false }, { dir: R, open: true }];
    const item: WorldItem = { ...ring, gates: held };
    expect(item.gates).toBe(held);
    expect(item.gates?.map((gate) => gate.open)).toEqual(held.map((gate) => gate.open));
  });

  it('a gate is an angle and whether it is open, read and never written (held by tsc)', () => {
    type Gate = NonNullable<WorldItem['gates']>[number];
    const aGate: Gate extends { readonly dir: number; readonly open: boolean } ? true : false = true;
    const optional: undefined extends WorldItem['gates'] ? true : false = true;
    expect([aGate, optional]).toEqual([true, true]);
    const item: WorldItem = { ...ring, gates: [{ dir: 0, open: false }] };
    // @ts-expect-error the rules open a gate, a painter never does
    if (item.gates?.[0]) item.gates[0].open = true;
    expect(item.kind).toBe('arena');
  });
});
