// The recipes of the weapons (ruling O5: the ten evolved forms and the two fusions of the pool): what is
// ready, what a made recipe leaves in the build, the first evolution's tick, the mutation stage by element.
// Every id and number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, fusions, proseNumber, settingNumber, settings } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Fixture } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { BED_VIEW } from './helper';

/** This file's time limit, a named number of milliseconds of its own (the rule of T37, point 1): a bed, not the real loop. */
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const cap = settingNumber('rank_cap');
/** The three stages and the rank of the second, by the data's own names (BALANCE-build.md l.140; recipes.ts l.84 to l.87). */
const CARRIED = proseNumber('mutation_carried_stage');
const RANKED = proseNumber('mutation_ranked_stage');
const FINAL = proseNumber('mutation_final_stage');
const RANKED_AT = proseNumber('mutation_ranked_stage_rank');
/** Every rank under `rank`, the nearest first, down to the first rank a slot can hold: a count, no number of the game. */
const ranksUnder = (rank: number): number[] => Array.from({ length: rank - 1 }, (_, i) => rank - 1 - i);
/** The rank a relic is first held at: the lowest column "Rank <n>" of its own row of the data. */
function firstRankOf(relic: string): number {
  const row = (settings as Record<string, Setting | undefined>)[relic]!.value as Record<string, unknown>;
  const ranks = Object.keys(row).filter((name) => name.startsWith('Rank ')).map((name) => Number(name.slice('Rank '.length)));
  expect(ranks.length).toBeGreaterThan(0);
  return Math.min(...ranks);
}
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const reachable = Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined);

/** A run that carries the given weapons at a rank, and nothing else. */
function carrying(items: string[], rank: number): Fixture {
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
  fx.state.build.weapons = items.map((item) => ({ item, rank, form: 'base' as const, since: fx.state.clock.tick, own: {} }));
  weapons.rebuild(fx.state, fx.ctx);
  fx.ctx.takeEvents();
  return fx;
}

describe('the pool and its recipes', () => {
  it('holds every weapon that has a file, and every fusion that has one has both parents in it', () => {
    expect(pool.length).toBe(Object.keys(WEAPONS).length - reachable.length);
    for (const id of reachable) expect(fusions[id]!.parents.every((p) => pool.includes(p))).toBe(true);
    // Phase 2 (C1, C2): every weapon of the data is in the pool, so a fusion with no file yet has both parents
    // in it too; which fusions those are is held by registry.test.ts, against the data.
    expect(pool).toEqual(catalogue['Armoury and build IDs']!.order.filter((id) => fusions[id] === undefined && factsOf(id) !== undefined));
  });

  for (const id of pool) {
    const f = factsOf(id)!;
    it(`${id}: ready at the rank cap with ${f.relic}, and not before; made, the slot is the evolved form`, () => {
      const under = carrying([id], cap - 1);
      under.state.build.relics = [{ item: f.relic, rank: firstRankOf(f.relic), form: 'base', since: 0, own: {} }];
      expect(weapons.readyRecipes(under.state, under.ctx)).toEqual([]);
      const bare = carrying([id], cap);
      expect(weapons.readyRecipes(bare.state, bare.ctx)).toEqual([]);

      const fx = carrying([id], cap);
      fx.state.build.relics = [{ item: f.relic, rank: firstRankOf(f.relic), form: 'base', since: 0, own: {} }];
      const ready = weapons.readyRecipes(fx.state, fx.ctx);
      expect(ready).toEqual([{ into: f.evolvedId, kind: 'evolve', from: [id, f.relic] }]);
      fx.state.clock.tick = fx.ctx.ticks(cap);
      weapons.applyRecipe(fx.state, fx.ctx, ready[0]!);
      expect(fx.state.build.weapons.map((s) => [s.item, s.form, s.rank])).toEqual([[id, 'evolved', cap]]);
      expect(fx.state.build.relics.map((s) => s.item)).toEqual([f.relic]);
      expect(fx.state.stats.firstEvolutionTick).toBe(fx.state.clock.tick);
      expect(fx.ctx.takeEvents().some((e) => e.type === 'evolved' && e.item === id && e.into === f.evolvedId)).toBe(true);
      expect(weapons.readyRecipes(fx.state, fx.ctx)).toEqual([]);
      // The evolved form fires without a fault.
      weapons.fire(fx.state, fx.ctx);
    });
  }

  for (const id of reachable) {
    const parents = fusions[id]!.parents;
    it(`${id}: ready with both parents at the rank cap; made, it takes the earlier slot and both parents close`, () => {
      const under = carrying([pool.find((p) => !parents.includes(p))!, ...parents], cap);
      under.state.build.weapons.at(-1)!.rank = cap - 1;
      expect(weapons.readyRecipes(under.state, under.ctx)).toEqual([]);

      const other = pool.find((p) => !parents.includes(p))!;
      const fx = carrying([parents[1]!, other, parents[0]!], cap);
      const ready = weapons.readyRecipes(fx.state, fx.ctx);
      expect(ready).toEqual([{ into: id, kind: 'fuse', from: [...parents] }]);
      weapons.applyRecipe(fx.state, fx.ctx, ready[0]!);
      expect(fx.state.build.weapons.map((s) => [s.item, s.form])).toEqual([[id, 'fusion'], [other, 'base']]);
      expect(parents.every((p) => fx.state.build.closed.includes(p))).toBe(true);
      expect(fx.state.stats.firstEvolutionTick).toBe(fx.state.clock.tick);
      expect(fx.ctx.takeEvents().some((e) => e.type === 'fused' && e.into === id)).toBe(true);
      expect(weapons.readyRecipes(fx.state, fx.ctx)).toEqual([]);
      weapons.fire(fx.state, fx.ctx);
    });
  }

  it('a recipe that is not ready is refused, at every rank under the cap', () => {
    const under = ranksUnder(cap);
    expect(under.length).toBeGreaterThan(0);
    for (const rank of under) {
      const fx = carrying([pool[0]!], rank);
      expect(() => weapons.applyRecipe(fx.state, fx.ctx, { into: factsOf(pool[0]!)!.evolvedId, kind: 'evolve', from: [pool[0]!] })).toThrow();
    }
  });
});

// The stages and the second stage's rank are the data's (BALANCE-build.md l.140), read by name above.
describe('the mutation stage by element', () => {
  const id = pool[0]!;
  const f = factsOf(id)!;

  it('is the carried stage at every rank under the second stage\'s rank, the ranked stage at that rank, the last when it evolves, and never falls', () => {
    const under = ranksUnder(RANKED_AT);
    expect(under.length).toBeGreaterThan(0);
    for (const rank of under) expect(carrying([id], rank).state.build.mutation[f.element]).toBe(CARRIED);
    const fx = carrying([id], under[0]!);
    expect(fx.state.build.mutation[f.element]).toBe(CARRIED);
    fx.state.build.weapons[0]!.rank = RANKED_AT;
    weapons.rebuild(fx.state, fx.ctx);
    expect(fx.state.build.mutation[f.element]).toBe(RANKED);
    expect(fx.ctx.takeEvents().some((e) => e.type === 'mutationStage' && e.element === f.element && e.stage === RANKED)).toBe(true);
    fx.state.build.weapons[0]!.rank = cap;
    fx.state.build.relics = [{ item: f.relic, rank: firstRankOf(f.relic), form: 'base', since: 0, own: {} }];
    weapons.applyRecipe(fx.state, fx.ctx, weapons.readyRecipes(fx.state, fx.ctx)[0]!);
    expect(fx.state.build.mutation[f.element]).toBe(FINAL);
    fx.state.build.weapons = [];
    weapons.rebuild(fx.state, fx.ctx);
    expect(fx.state.build.mutation[f.element]).toBe(FINAL);
  });

  for (const fusion of reachable) {
    it(`${fusion}: the fusion brings both parents' elements to the last stage`, () => {
      const parents = fusions[fusion]!.parents;
      const fx = carrying(parents, cap);
      weapons.applyRecipe(fx.state, fx.ctx, weapons.readyRecipes(fx.state, fx.ctx)[0]!);
      for (const p of parents) expect(fx.state.build.mutation[factsOf(p)!.element]).toBe(FINAL);
    });
  }
});
