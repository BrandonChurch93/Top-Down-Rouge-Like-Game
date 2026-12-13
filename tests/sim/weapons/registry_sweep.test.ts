// LOT SG (the keeper's order of Dec 12, 2026, 1:22 AM MT), the sweep of src/sim/weapons/registry.ts: the one
// change of it no test caught that a rule stands on. The throw of `weaponOf` (registry.ts l.54 to l.58) is the
// pool's word that it is never cut silently ("Throws on an item no file is written for: a pool is never cut
// silently", l.53): a throw that does not say WHICH item names nothing to the one who meets it, and
// tests/sim/weapons/registry.test.ts asks only that it throws.
import { describe, expect, it } from 'vitest';
import { fusions, weapons } from '../../../src/data/index';
import { WEAPONS, weaponOf } from '../../../src/sim/weapons/registry';

/** An id no row of the data bears and no file of the pool is written for (the premise is asked below). */
const NO_SUCH = 'no_such_weapon';

describe('registry.ts l.56: the throw of weaponOf names the item it was asked for', () => {
  it('an id of no row and of no file throws, and the message holds that id', () => {
    expect(Object.keys(weapons)).not.toContain(NO_SUCH);
    expect(Object.keys(fusions)).not.toContain(NO_SUCH);
    expect(Object.keys(WEAPONS)).not.toContain(NO_SUCH);
    expect(() => weaponOf(NO_SUCH)).toThrow(NO_SUCH);
  });
});
