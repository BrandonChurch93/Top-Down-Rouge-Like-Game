// THE DOOR OF THE FUSION'S STRIP (the lead's ruling of Dec 5, 2026, 9:46 AM MT): the weapons as they stand once
// a ready change is made, given by the rules, so that the screen works out no rule (src/ui/binders/fusion.ts
// worked it out by itself). The plan's words: exact-rules D4 ("The fused item takes the earlier parent slot;
// the other slot is emptied"; an evolution "replaces the weapon in its own slot").
//
// Held to the weapons' own applyRecipe, run by the test on a state of its own. No number of the game is typed:
// the cap is the data's setting, the fusion and its parents the data's rows.
import { describe, expect, it, vi } from 'vitest';
import { fusions } from '../../../src/data/index';
import { hashState } from '../../../src/sim/contract/index';
import type { DataId, State } from '../../../src/sim/contract/index';
import { WEAPON_IDS, partnerRelic } from '../../../src/sim/cards/pool';
import { weaponsAfter } from '../../../src/sim/chests/after';
import { applyRecipe, factsOf, readyRecipes } from '../../../src/sim/weapons/recipes';
import { cap, carry, firstRank, rig } from '../cards/helpers';
import { CARRIED_FILE_MS } from '../cards/helpers';

/** Every test of this file reads the plan's carried tables: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const BASES = WEAPON_IDS.filter((id) => factsOf(id) !== undefined);
/** A fusion of two base weapons of the table, its parents, and a weapon that is neither. */
const FUSION = Object.keys(fusions).find((id) => new Set(fusions[id]!.parents).size > firstRank() && fusions[id]!.parents.every((p) => BASES.includes(p)))!;
const [A, B] = fusions[FUSION]!.parents as [DataId, DataId];
const THIRD = BASES.find((id) => id !== A && id !== B)!;

/** What the rules make of the build when the recipe is applied, on a state of its own. */
function applied(lay: (state: State) => void, into: DataId) {
  const r = rig();
  lay(r.state);
  applyRecipe(r.state, r.ctx, readyRecipes(r.state, r.ctx).find((x) => x.into === into)!);
  return r.state.build.weapons;
}

describe('weaponsAfter: the weapons once a ready change is made (exact-rules D4)', () => {
  it.each([
    ['the later parent first in the row', [B, THIRD, A], [FUSION, THIRD]],
    ['the earlier parent first in the row', [A, THIRD, B], [FUSION, THIRD]],
    ['the parents side by side, a weapon before them', [THIRD, A, B], [THIRD, FUSION]],
  ] as [string, DataId[], DataId[]][])('a fusion, %s: the fused item stands in the earlier parent\'s slot and the other slot is gone', (_name, row, left) => {
    const lay = (s: State) => { for (const item of row) carry(s, item, cap()); };
    const r = rig();
    lay(r.state);
    const after = weaponsAfter(r.state, FUSION);
    expect(after).toEqual(applied(lay, FUSION));
    expect(after.map((s) => s.item)).toEqual(left);
    expect(after.find((s) => s.item === FUSION)!.form).toBe('fusion');
  });

  it('an evolution: the weapon keeps its slot, evolved', () => {
    const lay = (s: State) => { carry(s, THIRD, cap()); carry(s, A, cap()); carry(s, partnerRelic(A), firstRank()); };
    const r = rig();
    lay(r.state);
    const into = factsOf(A)!.evolvedId;
    const after = weaponsAfter(r.state, into);
    expect(after).toEqual(applied(lay, into));
    expect(after.map((s) => [s.item, s.form])).toEqual([[THIRD, 'base'], [A, 'evolved']]);
  });

  it('a change that is not ready (made already, or never ready) gives the weapons as they stand', () => {
    const r = rig();
    carry(r.state, FUSION, cap(), 'fusion');
    carry(r.state, THIRD, firstRank());
    expect(weaponsAfter(r.state, FUSION)).toEqual(r.state.build.weapons);
    expect(weaponsAfter(r.state, factsOf(THIRD)!.evolvedId)).toEqual(r.state.build.weapons);
  });

  it('moves nothing: the state hashes the same, holds the same, and no event is sent', () => {
    const r = rig();
    for (const item of [B, THIRD, A]) carry(r.state, item, cap());
    const before = hashState(r.state);
    const whole = structuredClone(r.state);
    const after = weaponsAfter(r.state, FUSION);
    after.length = 0;
    expect(hashState(r.state)).toBe(before);
    expect(r.state).toEqual(whole);
    expect(r.ctx.events).toEqual([]);
  });
});
