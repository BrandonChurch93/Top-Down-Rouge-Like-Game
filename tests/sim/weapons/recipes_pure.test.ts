// THE PURE FORMS OF THE RECIPES (the lead's ask of Dec 5, 2026, 9:46 AM MT, for the cards' read-only door:
// "PURE FORMS of the two (the build in, the build and the events out, no emit), with the emitting forms made
// of them so nothing of a ride moves; red first by a test that the pure form and the emitting form give the
// same build and the same events on your made cases"). The two are updateMutation and applyRecipe of
// src/sim/weapons/recipes.ts; readyRecipes has its pure form beside them, since a door that asks "is an
// evolution ready after this pick" asks it of a build and not of a state.
// The made cases are those of recipes.test.ts: every weapon of the pool carried, ranked and evolved, every
// fusion that has a file. Every id and number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, fusions, proseNumber, settingNumber } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Build, Fixture, Recipe, SimEvent, SimEventBody } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { applyRecipe, factsOf, mutationAfter, readyIn, readyRecipes, recipeAfter, updateMutation } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { BED_VIEW } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const cap = settingNumber('rank_cap');
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const reachable = Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined);
/** The ranks of the three stages' made cases: the first rank, the rank of the second stage, the cap. */
/** The rank a weapon or a relic is first carried at: a count, as recipes.test.ts makes its cases. */
const FIRST_RANK = 1;
const RANKS = [FIRST_RANK, proseNumber('mutation_ranked_stage_rank'), cap];
/** The stage each of the three made cases reaches, by the data (BALANCE-build.md l.140). */
const STAGES = [proseNumber('mutation_carried_stage'), proseNumber('mutation_ranked_stage'), proseNumber('mutation_final_stage')];

/**
 * A run that carries the given weapons at a rank, and nothing else. `stages` true: the mutation stages are
 * reached and told first (weapons.rebuild), as recipes.test.ts makes its cases. `stages` false: no stage is
 * reached yet, the starter's neither (the fixture's start told its element's first stage), so the two forms
 * of the stages have every stage of the case to reach.
 */
function carrying(items: string[], rank: number, stages: boolean): Fixture {
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
  fx.state.build.weapons = items.map((item) => ({ item, rank, form: 'base' as const, since: fx.state.clock.tick, own: {} }));
  if (stages) weapons.rebuild(fx.state, fx.ctx);
  else fx.state.build.mutation = {};
  fx.ctx.takeEvents();
  return fx;
}

/** Frozen through and through: a write to it throws, so a form that changes the build it is given goes red. */
function frozen<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    for (const inner of Object.values(value)) frozen(inner);
    Object.freeze(value);
  }
  return value;
}

/** The build of a state as a pure form is given it: a copy, frozen. */
const given = (fx: Fixture): Build => frozen(structuredClone(fx.state.build));
/** The events a pure form gives, as emit stamps them on the state's tick. */
const stamped = (events: SimEventBody[], fx: Fixture): SimEvent[] => events.map((e) => ({ ...e, tick: fx.state.clock.tick }));

describe('mutationAfter, the pure form of updateMutation', () => {
  for (const id of pool) {
    for (const [at, rank] of RANKS.entries()) {
      it(`${id} at rank ${rank}: the same build and the same events as the emitting form, and the build given is not changed`, () => {
        const fx = carrying([id], rank, false);
        // The last of the three is the evolved form.
        if (at === RANKS.length - 1) fx.state.build.weapons[0]!.form = 'evolved';
        const before = given(fx);
        const kept = structuredClone(before);
        const after = mutationAfter(before);
        updateMutation(fx.state, fx.ctx);
        const told = fx.ctx.takeEvents();
        expect(told.length).toBeGreaterThan(0);
        expect(stamped(after.events, fx)).toEqual(told);
        expect(after.build).toEqual(fx.state.build);
        expect(before).toEqual(kept);
        expect(after.build.mutation[factsOf(id)!.element]).toBe(STAGES[at]);
        // A stage that stands is not told again, by either form.
        const again = mutationAfter(frozen(structuredClone(fx.state.build)));
        updateMutation(fx.state, fx.ctx);
        expect(again.events).toEqual([]);
        expect(fx.ctx.takeEvents()).toEqual([]);
        expect(again.build).toEqual(fx.state.build);
      });
    }
  }

  for (const id of reachable) {
    it(`${id}, a fusion carried: both parents' elements, the same by both forms`, () => {
      const fx = carrying([], cap, false);
      fx.state.build.weapons = [{ item: id, rank: cap, form: 'fusion', since: fx.state.clock.tick, own: {} }];
      const before = given(fx);
      const after = mutationAfter(before);
      updateMutation(fx.state, fx.ctx);
      const told = fx.ctx.takeEvents();
      expect(told.length).toBeGreaterThan(0);
      expect(stamped(after.events, fx)).toEqual(told);
      expect(after.build).toEqual(fx.state.build);
    });
  }
});

describe('recipeAfter, the pure form of applyRecipe, and readyIn, the pure form of readyRecipes', () => {
  /** One made case: the pure forms on the build given, the emitting forms on the state, and both compared. */
  function both(fx: Fixture): { recipe: Recipe; after: Build } {
    fx.state.clock.tick = fx.ctx.ticks(cap);
    const before = given(fx);
    const kept = structuredClone(before);
    const ready = readyRecipes(fx.state, fx.ctx);
    expect(ready.length).toBeGreaterThan(0);
    expect(readyIn(before)).toEqual(ready);
    const recipe = ready[0]!;
    const after = recipeAfter(before, fx.state.clock.tick, recipe);
    applyRecipe(fx.state, fx.ctx, recipe);
    const told = fx.ctx.takeEvents();
    expect(told.length).toBeGreaterThan(0);
    expect(stamped(after.events, fx)).toEqual(told);
    expect(after.build).toEqual(fx.state.build);
    expect(before).toEqual(kept);
    expect(readyIn(after.build)).toEqual(readyRecipes(fx.state, fx.ctx));
    return { recipe, after: after.build };
  }

  for (const id of pool) {
    it(`${id}, evolved: the same build and the same events as the emitting form, and the build given is not changed`, () => {
      const fx = carrying([id], cap, true);
      fx.state.build.relics = [{ item: factsOf(id)!.relic, rank: FIRST_RANK, form: 'base', since: 0, own: {} }];
      const { recipe, after } = both(fx);
      expect(recipe.kind).toBe('evolve');
      expect(after.weapons.map((s) => [s.item, s.form])).toEqual([[id, 'evolved']]);
    });
  }

  for (const id of reachable) {
    it(`${id}, fused: the same build and the same events as the emitting form, and the build given is not changed`, () => {
      const parents = fusions[id]!.parents;
      const other = pool.find((p) => !parents.includes(p))!;
      const fx = carrying([parents[1]!, other, parents[0]!], cap, true);
      const { recipe, after } = both(fx);
      expect(recipe.kind).toBe('fuse');
      expect(after.weapons.map((s) => [s.item, s.form])).toEqual([[id, 'fusion'], [other, 'base']]);
      // A fusion's slot joins the build on the tick given.
      expect(after.weapons[0]!.since).toBe(fx.state.clock.tick);
    });
  }

  it('a recipe that is not ready is refused by both forms, in the same words', () => {
    const fx = carrying([pool[0]!], FIRST_RANK, true);
    const recipe: Recipe = { into: factsOf(pool[0]!)!.evolvedId, kind: 'evolve', from: [pool[0]!] };
    let said = '';
    try { applyRecipe(fx.state, fx.ctx, recipe); } catch (error) { said = (error as Error).message; }
    expect(said).not.toBe('');
    expect(() => recipeAfter(given(fx), fx.state.clock.tick, recipe)).toThrow(said);
    expect(readyIn(given(fx))).toEqual([]);
  });

  it('the first evolution\'s tick is the state\'s and stays with the emitting form', () => {
    const id = pool[0]!;
    const fx = carrying([id], cap, true);
    fx.state.build.relics = [{ item: factsOf(id)!.relic, rank: FIRST_RANK, form: 'base', since: 0, own: {} }];
    const unset = fx.state.stats.firstEvolutionTick;
    fx.state.clock.tick = fx.ctx.ticks(cap);
    recipeAfter(given(fx), fx.state.clock.tick, readyRecipes(fx.state, fx.ctx)[0]!);
    expect(fx.state.stats.firstEvolutionTick).toBe(unset);
    applyRecipe(fx.state, fx.ctx, readyRecipes(fx.state, fx.ctx)[0]!);
    expect(fx.state.stats.firstEvolutionTick).toBe(fx.state.clock.tick);
  });
});

describe('a pick as the door asks it: the recipe made, then the stages, by the pure forms and by the module', () => {
  /** The events of the two rules among those a module's call told. */
  const ofTheTwo = (events: SimEvent[]): SimEvent[] => events.filter((e) => e.type === 'evolved' || e.type === 'fused' || e.type === 'mutationStage');

  for (const id of [...pool, ...reachable]) {
    it(`${id}: recipeAfter then mutationAfter leave the slots, the closed list and the stages of weapons.applyRecipe, and tell the same`, () => {
      const parents = fusions[id]?.parents;
      const fx = parents === undefined ? carrying([id], cap, true) : carrying([...parents], cap, true);
      if (parents === undefined) fx.state.build.relics = [{ item: factsOf(id)!.relic, rank: FIRST_RANK, form: 'base', since: 0, own: {} }];
      fx.state.clock.tick = fx.ctx.ticks(cap);
      const before = given(fx);
      const recipe = readyIn(before)[0]!;
      const made = recipeAfter(before, fx.state.clock.tick, recipe);
      const staged = mutationAfter(frozen(made.build));
      weapons.applyRecipe(fx.state, fx.ctx, recipe);
      expect(stamped([...made.events, ...staged.events], fx)).toEqual(ofTheTwo(fx.ctx.takeEvents()));
      expect(staged.events.length).toBeGreaterThan(0);
      expect(staged.build.weapons).toEqual(fx.state.build.weapons);
      expect(staged.build.relics).toEqual(fx.state.build.relics);
      expect(staged.build.closed).toEqual(fx.state.build.closed);
      expect(staged.build.mutation).toEqual(fx.state.build.mutation);
    });
  }
});
