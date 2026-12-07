// THE DOORS ASK THE WEAPONS' PURE FORMS ALONE (the lead's row of Dec 6, 2026, 5:44 PM MT: "The stand-in kept in
// cardTold and chests/after.ts ...: a row, YES, ... red first"). The weapons' builder gave pure forms of his
// three functions (src/sim/weapons/recipes.ts: readyIn, mutationAfter, recipeAfter: "they write nothing they
// were given and emit nothing"); the hand's door (src/sim/cards/told.ts: cardTold, slotReady) and the fusion
// strip's (src/sim/chests/after.ts: weaponsAfter) are read-only doors and ask those, never the emitting forms
// (readyRecipes, updateMutation, applyRecipe) on a copy of the state with a context that only collects.
//
// How it is held: in this file the three emitting forms REFUSE (they throw), and the doors must still answer,
// and answer what the plan says of each made build (game-plan/BALANCE-build.md l.140, the stages; exact-rules
// D3, ready; D4, the row after a change). What each answer is held to against the rules' own run stands in
// told.test.ts and tests/sim/chests/after.test.ts, where the emitting forms are whole.
//
// No number of the game is typed: the stages are the data's (proseNumber), the cap its setting, the weapons,
// their elements, relics and fusions the data's rows, chosen by what they are.
import { describe, expect, it, vi } from 'vitest';
import { fusions, proseNumber } from '../../../src/data/index';
import type { DataId, State } from '../../../src/sim/contract/index';
import { fallbackCard, itemCard } from '../../../src/sim/cards/hand';
import { WEAPON_IDS, partnerRelic } from '../../../src/sim/cards/pool';
import * as door from '../../../src/sim/cards/told';
import { cardTold, slotReady } from '../../../src/sim/cards/told';
import * as strip from '../../../src/sim/chests/after';
import { weaponsAfter } from '../../../src/sim/chests/after';
import { applyRecipe, factsOf, readyIn, readyRecipes, updateMutation } from '../../../src/sim/weapons/recipes';
import { CARRIED_FILE_MS, cap, carry, firstRank, rig, stageTold } from './helpers';

/** Every test of this file reads the plan's carried tables: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

/** The emitting forms refuse in this file; every other word of the weapons' file is its own. */
vi.mock('../../../src/sim/weapons/recipes', async (original) => {
  const real = await original<typeof import('../../../src/sim/weapons/recipes')>();
  const refuse = (name: string) => (): never => {
    throw new Error(`${name} was asked: a read-only door asks the weapons' pure forms alone (tests/sim/cards/pure-doors.test.ts)`);
  };
  return { ...real, readyRecipes: refuse('readyRecipes'), updateMutation: refuse('updateMutation'), applyRecipe: refuse('applyRecipe') };
});

const CARRIED = proseNumber('mutation_carried_stage');
const RANKED = proseNumber('mutation_ranked_stage');
const RANKED_AT = proseNumber('mutation_ranked_stage_rank');
/** One rank: a step, no number of the game. */
const ONE = firstRank() / firstRank();

const card = (state: State, item: DataId) => itemCard(state, item, false, false);
const elementOf = (weapon: DataId) => factsOf(weapon)!.element;
/** The weapons the weapon table gives an element, in the catalogue's order. */
const BASES = WEAPON_IDS.filter((id) => factsOf(id) !== undefined);
/** A weapon, and another of another element. */
const FIRST = BASES[0]!;
const OTHER = BASES.find((id) => elementOf(id) !== elementOf(FIRST))!;
/** A fusion of two base weapons of the table, its parents, and a weapon that is neither. */
const FUSION = Object.keys(fusions).find((id) => new Set(fusions[id]!.parents).size > ONE && fusions[id]!.parents.every((p) => BASES.includes(p)))!;
const [A, B] = fusions[FUSION]!.parents as [DataId, DataId];
const THIRD = BASES.find((id) => id !== A && id !== B)!;

/** A build laid by hand on a fixture; its stages are NOT settled, as a door must settle them itself. */
function laid(lay: (state: State) => void) {
  const r = rig();
  lay(r.state);
  return r;
}

describe('the stand-in is gone: the emitting forms refuse here, and the doors hold no half of it', () => {
  it('the three emitting forms of the weapons refuse in this file, and the pure forms answer', () => {
    const r = laid((s) => { carry(s, FIRST, firstRank()); });
    expect(() => readyRecipes(r.state, r.ctx)).toThrow();
    expect(() => updateMutation(r.state, r.ctx)).toThrow();
    expect(() => applyRecipe(r.state, r.ctx, { into: FUSION, kind: 'fuse', from: [A, B] })).toThrow();
    expect(readyIn(r.state.build)).toEqual([]);
  });

  it('neither door gives a copier of the state or a context that only collects', () => {
    expect(Object.keys(door)).not.toContain('copyOf');
    expect(Object.keys(door)).not.toContain('collecting');
    expect(Object.keys(strip)).toEqual(['weaponsAfter']);
  });
});

describe('cardTold and slotReady answer of the pure forms alone', () => {
  it('the first weapon of an element shows the carried stage of that element; the stage of the weapon carried already is not said the pick\'s', () => {
    const r = laid((s) => { carry(s, FIRST, firstRank()); });
    expect(r.state.build.mutation).toEqual({});
    expect(cardTold(r.state, card(r.state, OTHER))).toEqual({ mount: stageTold(elementOf(OTHER), CARRIED), ready: false });
  });

  it('the rank the second stage stands at shows the ranked stage; a rank that reaches none shows none', () => {
    const r = laid((s) => { carry(s, OTHER, RANKED_AT - ONE); });
    expect(cardTold(r.state, card(r.state, OTHER))).toEqual({ mount: stageTold(elementOf(OTHER), RANKED), ready: false });
    const at = laid((s) => { carry(s, OTHER, RANKED_AT); });
    expect(RANKED_AT + ONE).toBeLessThanOrEqual(cap());
    expect(cardTold(at.state, card(at.state, OTHER))).toEqual({ mount: null, ready: false });
  });

  it('the weapon\'s last rank, its relic carried, leaves it ready; without the relic it does not; a fallback tells nothing', () => {
    const r = laid((s) => { carry(s, OTHER, cap() - ONE); carry(s, partnerRelic(OTHER), firstRank()); });
    expect(cardTold(r.state, card(r.state, OTHER)).ready).toBe(true);
    const bare = laid((s) => { carry(s, OTHER, cap() - ONE); });
    expect(cardTold(bare.state, card(bare.state, OTHER)).ready).toBe(false);
    for (const kind of ['heal', 'gold'] as const) expect(cardTold(r.state, fallbackCard(kind))).toEqual({ mount: null, ready: false });
  });

  it('the slot of a base weapon at the cap whose relic is carried is ready; short of the cap it is not', () => {
    const relic = partnerRelic(OTHER);
    expect(slotReady(laid((s) => { carry(s, OTHER, cap()); carry(s, relic, firstRank()); }).state, OTHER)).toBe(true);
    expect(slotReady(laid((s) => { carry(s, OTHER, cap() - ONE); carry(s, relic, firstRank()); }).state, OTHER)).toBe(false);
  });

  it('the questions move nothing of the state and send nothing', () => {
    const r = laid((s) => { carry(s, FIRST, firstRank()); carry(s, OTHER, cap() - ONE); carry(s, partnerRelic(OTHER), firstRank()); });
    const whole = structuredClone(r.state);
    for (const item of [OTHER, FIRST, partnerRelic(FIRST)]) cardTold(r.state, card(r.state, item));
    for (const item of [FIRST, OTHER]) slotReady(r.state, item);
    expect(r.state).toEqual(whole);
    expect(r.ctx.events).toEqual([]);
  });
});

describe('weaponsAfter answers of the pure forms alone (exact-rules D4)', () => {
  it('a fusion: the fused item stands in the earlier parent\'s slot, at that slot\'s rank, joined on the state\'s tick, and the other slot is gone', () => {
    const r = laid((s) => { for (const item of [B, THIRD, A]) carry(s, item, cap()); });
    const row = structuredClone(r.state.build.weapons);
    expect(weaponsAfter(r.state, FUSION)).toEqual([{ item: FUSION, rank: cap(), form: 'fusion', since: r.state.clock.tick, own: {} }, row[row.findIndex((slot) => slot.item === THIRD)]]);
  });

  it('an evolution: the weapon keeps its slot, evolved', () => {
    const r = laid((s) => { carry(s, THIRD, cap()); carry(s, A, cap()); carry(s, partnerRelic(A), firstRank()); });
    expect(weaponsAfter(r.state, factsOf(A)!.evolvedId).map((slot) => [slot.item, slot.form])).toEqual([[THIRD, 'base'], [A, 'evolved']]);
  });

  it('a change that is not ready gives the row as it stands, a copy of the caller\'s own; nothing of the state moves', () => {
    const r = laid((s) => { carry(s, FUSION, cap(), 'fusion'); carry(s, THIRD, firstRank()); });
    const whole = structuredClone(r.state);
    const after = weaponsAfter(r.state, FUSION);
    expect(after).toEqual(r.state.build.weapons);
    expect(after).not.toBe(r.state.build.weapons);
    after.forEach((slot, i) => expect(slot).not.toBe(r.state.build.weapons[i]));
    const made = laid((s) => { for (const item of [B, THIRD, A]) carry(s, item, cap()); });
    const before = structuredClone(made.state);
    weaponsAfter(made.state, FUSION).length = 0;
    expect(made.state).toEqual(before);
    expect(r.state).toEqual(whole);
    expect([...r.ctx.events, ...made.ctx.events]).toEqual([]);
  });
});
