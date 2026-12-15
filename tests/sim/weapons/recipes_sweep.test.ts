// THE SWEEP OF src/sim/weapons/recipes.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the weapons'
// builder's LOT PV; a head over e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests alone: no
// line of src is changed. The file was changed by hand one line at a time (116 changes of l.11 to l.153) and
// each change ridden against the test files that make, read or tell a recipe or a stage; a change every one
// of them let by is held here where an outcome moves by it. tests/sim/weapons/recipes.test.ts, recipes_pure
// and weapons-sweep/recipes-edges hold the plan's clauses of the file and are not said again.
//
// WHAT IS HELD, each a reading of recipes.ts as built, none of them a number:
//   (1) A RECIPE IS ASKED BY ITS NAME AND ITS KIND (recipes.ts l.121): a ready recipe asked under the other
//       kind is refused by both forms, and nothing is made. The tests asked every recipe as `readyIn` gave it.
//   (2) A RECIPE THAT IS NOT READY IS REFUSED IN WORDS THAT NAME IT (l.122, "The recipe ... is not ready";
//       l.142, "refused in applyRecipe's words"), by both forms. The tests read that it threw, not what.
//   (3) THE FUSED ITEM'S SLOT BEGINS WITH NOTHING OF ITS OWN (l.132, `own: {}`): what a parent's slot kept
//       (its next attack, its things on the field) is not the fused item's. The tests fused slots that kept
//       nothing.
//   (4) A PARENT THE CLOSED LIST HOLDS ALREADY IS NOT ADDED AGAIN (l.136). Laid by the test's hand: one parent
//       on the list before the fusion.
//   (5) THE `from` OF A FUSION'S RECIPE IS A LIST OF ITS OWN, NOT THE DATA'S (l.68, `[...parents]`): a caller
//       that writes it does not write the data.
// AND THE PREMISES, said from the data, by which changes of l.18 and l.67 move no outcome:
//   (a) the weapons' table is the first table of its run that has any two of its three columns (l.18);
//   (b) every fusion of the data has parents, and no parent is itself a fusion (l.67).
//
// No number of the game is typed: every id, rank and tick is read from the data or from the bed.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, firstRun, fusions, settingNumber } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Fixture, Recipe } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { applyRecipe, factsOf, readyIn, recipeAfter } from '../../../src/sim/weapons/recipes';
import { BED_VIEW } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const cap = settingNumber('rank_cap');
/** The weapons of the data that evolve: the ids of the armoury's order that have facts and are no fusion (recipes.test.ts, the pool). */
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => fusions[id] === undefined && factsOf(id) !== undefined);
/** The fusions of the data, in the catalogue's order (recipes.ts l.64). */
const fused = catalogue['Armoury and build IDs (Fusion ID)']!.order;
/** The three columns recipes.ts l.18 knows the weapons' table by. */
const COLUMNS = ['Relic', 'Element', 'Weapon'];

/** A run that carries the given weapons at the rank cap and nothing else; no stage is reached, no event waits. */
function carrying(items: readonly string[]): Fixture {
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
  fx.state.build.weapons = items.map((item) => ({ item, rank: cap, form: 'base' as const, since: fx.state.clock.tick, own: {} }));
  fx.state.build.mutation = {};
  fx.ctx.takeEvents();
  return fx;
}

/** A run that carries a weapon of the pool at the cap and its relic: its evolution is ready. The relic at the cap too, so it is held. */
function evolving(id: string): Fixture {
  const fx = carrying([id]);
  fx.state.build.relics = [{ item: factsOf(id)!.relic, rank: cap, form: 'base', since: fx.state.clock.tick, own: {} }];
  return fx;
}

describe('recipes.ts, the sweep: the premises, from the data', () => {
  it('l.18: the weapons\' table is the first table of its run that has any two of its three columns', () => {
    const tables = firstRun['weapons']!.tables;
    const table = tables.find((t) => COLUMNS.every((c) => t.header.includes(c)));
    expect(table).toBeDefined();
    for (const out of COLUMNS) {
      const two = COLUMNS.filter((c) => c !== out);
      expect(tables.find((t) => two.every((c) => t.header.includes(c)))).toBe(table);
    }
  });

  it('l.67: every fusion of the data has parents, and no parent is itself a fusion', () => {
    expect(fused.length).toBeGreaterThan(0);
    for (const id of fused) {
      const parents = fusions[id]?.parents ?? [];
      expect(parents.length).toBeGreaterThan(0);
      for (const p of parents) expect(fusions[p]).toBeUndefined();
    }
  });
});

describe('recipes.ts, the sweep: a recipe is asked by its name and its kind (recipes.ts l.121, l.122)', () => {
  it.each(pool)('%s, ready to evolve, asked as a fusion of that name: refused by both forms, nothing made, nothing told', (id) => {
    const fx = evolving(id);
    const ready = readyIn(fx.state.build);
    expect(ready).toEqual([{ into: factsOf(id)!.evolvedId, kind: 'evolve', from: [id, factsOf(id)!.relic] }]);
    const asked: Recipe = { ...ready[0]!, kind: 'fuse' };
    const before = structuredClone(fx.state.build);
    expect(() => recipeAfter(fx.state.build, fx.state.clock.tick, asked)).toThrow();
    expect(() => applyRecipe(fx.state, fx.ctx, asked)).toThrow();
    expect(fx.state.build).toEqual(before);
    expect(fx.ctx.takeEvents()).toEqual([]);
  });

  it.each(fused)('%s, ready to fuse, asked as an evolution of that name: refused by both forms, nothing made, nothing told', (id) => {
    const fx = carrying(fusions[id]!.parents);
    const ready = readyIn(fx.state.build);
    expect(ready).toEqual([{ into: id, kind: 'fuse', from: [...fusions[id]!.parents] }]);
    const asked: Recipe = { ...ready[0]!, kind: 'evolve' };
    const before = structuredClone(fx.state.build);
    expect(() => recipeAfter(fx.state.build, fx.state.clock.tick, asked)).toThrow();
    expect(() => applyRecipe(fx.state, fx.ctx, asked)).toThrow();
    expect(fx.state.build).toEqual(before);
    expect(fx.ctx.takeEvents()).toEqual([]);
  });

  it.each(pool)('%s, nothing carried: its evolution is refused by both forms in words that name it', (id) => {
    const fx = carrying([]);
    const asked: Recipe = { into: factsOf(id)!.evolvedId, kind: 'evolve', from: [id, factsOf(id)!.relic] };
    expect(readyIn(fx.state.build)).toEqual([]);
    expect(() => recipeAfter(fx.state.build, fx.state.clock.tick, asked)).toThrow(asked.into);
    expect(() => applyRecipe(fx.state, fx.ctx, asked)).toThrow(asked.into);
  });
});

describe('recipes.ts, the sweep: a fusion made (recipes.ts l.68, l.129 to l.137)', () => {
  it.each(fused)('%s: the `from` of its recipe is a list of its own with the data\'s parents in it, not the data\'s list', (id) => {
    const parents = fusions[id]!.parents;
    const ready = readyIn(carrying(parents).state.build);
    expect(ready.length).toBeGreaterThan(0);
    expect(ready[0]!.from).toEqual(parents);
    expect(ready[0]!.from).not.toBe(parents);
  });

  it.each(fused)('%s: both parents\' slots keep things of their own; made by either form, the fused item\'s slot keeps nothing', (id) => {
    const parents = fusions[id]!.parents;
    const fx = carrying(parents);
    // Laid by the test's hand: each parent's slot keeps something (the tick, under a name of the test's own).
    for (const s of fx.state.build.weapons) s.own = { kept: fx.state.clock.tick };
    const ready = readyIn(fx.state.build)[0]!;
    const pure = recipeAfter(fx.state.build, fx.state.clock.tick, ready);
    expect(pure.build.weapons.map((s) => [s.item, s.own])).toEqual([[id, {}]]);
    applyRecipe(fx.state, fx.ctx, ready);
    expect(fx.state.build.weapons.map((s) => [s.item, s.own])).toEqual([[id, {}]]);
  });

  it.each(fused)('%s: one parent stands on the closed list before; made by either form, the list holds each parent, and none twice', (id) => {
    const parents = fusions[id]!.parents;
    const fx = carrying(parents);
    // Laid by the test's hand: the first parent closed already.
    fx.state.build.closed = [parents[0]!];
    const ready = readyIn(fx.state.build)[0]!;
    const pure = recipeAfter(fx.state.build, fx.state.clock.tick, ready).build.closed;
    applyRecipe(fx.state, fx.ctx, ready);
    for (const closed of [pure, fx.state.build.closed]) {
      expect(parents.every((p) => closed.includes(p))).toBe(true);
      expect(new Set(closed).size).toBe(closed.length);
    }
  });
});
