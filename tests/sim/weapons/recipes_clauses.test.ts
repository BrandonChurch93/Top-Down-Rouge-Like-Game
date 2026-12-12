// THE RECIPES, CLAUSE BY CLAUSE (src/sim/weapons/recipes.ts; game-plan/GAME-PLAN-exact-rules.md l.51, D3,
// and l.53, D4; game-plan/GAME-PLAN-systems.md l.138).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "take the next of them in that
// order"): 105 hand-written changes of recipes.ts, one at a time, were run against the four tests of this
// folder that hold the recipes (recipes.test.ts, recipes_pure.test.ts, mutation.test.ts, relic_held.test.ts),
// then against nine files outside this folder that call them (the chests', the cards', the contract's state,
// the stub beside the real, the rider's mutation in the scene), then against 16 other quick files of this
// folder and of the cards that make a recipe on their way. Each case below holds a clause that every one of
// them left green. What the file does not hold, and why, stands in work/reports/weapons_helper.md.
//
// No number of the game is typed here: every id and number is read from the data. The test's own numbers
// (the rank a relic is first carried at, a wait in seconds) are named and are no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, fusions, settingNumber } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Build, Fixture, Recipe, Slot } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { applyRecipe, factsOf, readyIn, readyRecipes, recipeAfter } from '../../../src/sim/weapons/recipes';
import { BED_VIEW } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const cap = settingNumber('rank_cap');
const armoury = catalogue['Armoury and build IDs']!;
const fusionOrder = catalogue['Armoury and build IDs (Fusion ID)']!.order.filter((id) => fusions[id] !== undefined);
/** The rank a relic is first carried at: a count, as recipes_pure.test.ts makes its cases. */
const FIRST_RANK = 1;
/** The test's own: seconds between two recipes of one ride. No number of the game. */
const WAIT_S = 1;

type Form = Slot['form'];
const relicOf = (id: string) => factsOf(id)!.relic;
/** The Evolved ID of a weapon as the armoury's table writes it, read here by the table itself. */
const evolvedOf = (id: string) => armoury.items[id]!['Evolved ID']!.raw;

/** A run that carries the given weapons at the rank cap, each in the form named, with the relics named. */
function carrying(items: (readonly [string, Form])[], relics: string[] = []): Fixture {
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
  const since = fx.state.clock.tick;
  fx.state.build.weapons = items.map(([item, form]) => ({ item, rank: cap, form, since, own: {} }));
  fx.state.build.relics = [...new Set(relics)].map((item) => ({ item, rank: FIRST_RANK, form: 'base' as const, since, own: {} }));
  weapons.rebuild(fx.state, fx.ctx);
  fx.ctx.takeEvents();
  return fx;
}
const base = (ids: readonly string[]) => ids.map((id) => [id, 'base'] as const);
const build = (fx: Fixture): Build => structuredClone(fx.state.build);
const evolutions = (list: Recipe[]) => list.filter((r) => r.kind === 'evolve');
const unions = (list: Recipe[]) => list.filter((r) => r.kind === 'fuse');

describe('the recipes that are ready (D3)', () => {
  it('an evolution gives the Evolved ID the armoury writes beside its weapon, and says so when it is made', () => {
    for (const id of armoury.order) {
      const fx = carrying(base([id]), [relicOf(id)]);
      const ready = readyIn(build(fx));
      expect(ready).toEqual([{ into: evolvedOf(id), kind: 'evolve', from: [id, relicOf(id)] }]);
      expect(evolvedOf(id)).not.toBe(id);
      expect(recipeAfter(build(fx), fx.state.clock.tick, ready[0]!).events).toEqual([{ type: 'evolved', item: id, into: evolvedOf(id) }]);
    }
  });

  it('"Use list order from the catalogue": the evolutions in the armoury\'s weapon order, whatever the order of the slots', () => {
    const backwards = [...armoury.order].reverse();
    const fx = carrying(base(backwards), armoury.order.map(relicOf));
    expect(fx.state.build.weapons.map((s) => s.item)).toEqual(backwards);
    expect(evolutions(readyIn(build(fx))).map((r) => r.from[0])).toEqual(armoury.order);
  });

  it('"Use list order from the catalogue": the fusions in the armoury\'s fusion order, whatever the order of the slots', () => {
    expect(fusionOrder.length).toBeGreaterThan(1);
    for (const slots of [armoury.order, [...armoury.order].reverse()]) {
      const fx = carrying(base(slots));
      expect(unions(readyIn(build(fx))).map((r) => r.into)).toEqual(fusionOrder);
    }
  });

  it('"an evolved parent counts": a fusion is ready with one parent evolved, and with both', () => {
    for (const id of fusionOrder) {
      const [a, b] = fusions[id]!.parents as [string, string];
      const wanted = [{ into: id, kind: 'fuse', from: [a, b] }];
      expect(readyIn(build(carrying([[a, 'evolved'], [b, 'base']])))).toEqual(wanted);
      expect(readyIn(build(carrying([[a, 'base'], [b, 'evolved']])))).toEqual(wanted);
      expect(readyIn(build(carrying([[a, 'evolved'], [b, 'evolved']])))).toEqual(wanted);
    }
  });

  it('a recipe handed out is the caller\'s own: writing its list changes no later answer', () => {
    const id = fusionOrder[0]!;
    const fx = carrying(base(fusions[id]!.parents));
    const was = structuredClone(readyIn(build(fx)));
    const mine = readyIn(build(fx))[0]!;
    try { mine.from.reverse(); } catch { /* a list that cannot be written is no fault */ }
    expect(readyIn(build(fx))).toEqual(was);
  });
});

describe('a recipe made (D4)', () => {
  it('with two recipes ready, the one asked for is the one made', () => {
    const [first, second] = armoury.order as [string, string];
    const fx = carrying(base([first, second]), [relicOf(first), relicOf(second)]);
    const ready = readyIn(build(fx));
    expect(ready.map((r) => r.from[0])).toEqual([first, second]);
    const after = recipeAfter(build(fx), fx.state.clock.tick, ready[1]!);
    expect(after.build.weapons.map((s) => [s.item, s.form])).toEqual([[first, 'base'], [second, 'evolved']]);
    expect(after.events).toEqual([{ type: 'evolved', item: second, into: evolvedOf(second) }]);
  });

  // AS BUILT (modules.ts, Recipe: a recipe is its result AND its kind): a result asked under the other kind
  // is no recipe that is ready.
  it('a ready result asked for under the other kind is refused, and nothing is made', () => {
    const id = armoury.order[0]!;
    const fx = carrying(base([id]), [relicOf(id)]);
    const ready = readyRecipes(fx.state, fx.ctx);
    expect(ready.map((r) => r.kind)).toEqual(['evolve']);
    const was = build(fx);
    expect(() => recipeAfter(build(fx), fx.state.clock.tick, { ...ready[0]!, kind: 'fuse' })).toThrow();
    expect(() => applyRecipe(fx.state, fx.ctx, { ...ready[0]!, kind: 'fuse' })).toThrow();
    expect(fx.state.build).toEqual(was);
  });

  it('the fused item is a new slot: it keeps nothing its earlier parent had laid by', () => {
    const id = fusionOrder[0]!;
    const parents = fusions[id]!.parents;
    const fx = carrying(base(parents));
    for (const slot of fx.state.build.weapons) slot.own = { kept: [slot.item] };
    const after = recipeAfter(build(fx), fx.state.clock.tick, readyIn(build(fx))[0]!);
    expect(after.build.weapons.map((s) => [s.item, s.form, s.own])).toEqual([[id, 'fusion', {}]]);
  });

  it('a parent that was closed before the fusion stands once in the closed list after it', () => {
    const id = fusionOrder[0]!;
    const parents = fusions[id]!.parents;
    const fx = carrying(base(parents));
    fx.state.build.closed = [parents[0]!];
    const after = recipeAfter(build(fx), fx.state.clock.tick, readyIn(build(fx))[0]!);
    expect([...after.build.closed].sort()).toEqual([...parents].sort());
  });

  it('a fusion is told with the parents its recipe named, in the recipe\'s order, whatever the order of the slots', () => {
    for (const id of fusionOrder) {
      const parents = fusions[id]!.parents;
      for (const slots of [parents, [...parents].reverse()]) {
        const fx = carrying(base(slots));
        const recipe = readyIn(build(fx))[0]!;
        expect(recipe.from).toEqual(parents);
        expect(recipeAfter(build(fx), fx.state.clock.tick, recipe).events).toEqual([{ type: 'fused', parents: recipe.from, into: id }]);
      }
    }
  });

  it('the first evolution\'s tick is the first recipe\'s: a later recipe of the ride does not move it', () => {
    const [first, second] = armoury.order as [string, string];
    const fx = carrying(base([first, second]), [relicOf(first), relicOf(second)]);
    const unset = fx.state.stats.firstEvolutionTick;
    const made = fx.state.clock.tick;
    expect(made).toBeGreaterThan(unset);
    applyRecipe(fx.state, fx.ctx, readyRecipes(fx.state, fx.ctx)[0]!);
    expect(fx.state.stats.firstEvolutionTick).toBe(made);
    fx.state.clock.tick = made + fx.ctx.ticks(WAIT_S);
    applyRecipe(fx.state, fx.ctx, readyRecipes(fx.state, fx.ctx)[0]!);
    expect(fx.state.build.weapons.map((s) => s.form)).toEqual(['evolved', 'evolved']);
    expect(fx.state.stats.firstEvolutionTick).toBe(made);
  });
});
