// THE EDGES OF THE RECIPES THAT NO FAST TEST HELD (the lead's wh33 of Dec 10, 2026, 10:39 PM MT: the sweep goes
// on, four weapon files a lot; the weapons' builder's word of Dec 11, 12:01 AM: recipes.ts, his pick "by what
// a player feels").
//
// HOW THEY WERE FOUND: the 40 small changes of src/sim/weapons/recipes.ts, every place where one sign may be
// turned, each ridden alone against 109 files of tests/sim/weapons (every file that rides no long loop bed,
// iron_snares_ring.test.ts and stormward_snares_ring.test.ts). A change that stood is held here by a clause
// that is red on the change and green on the rule as it stands. Each clause names its place (the line of
// recipes.ts at main caf5e0f3) and the sign that stood.
//
// WHAT A PLAYER WOULD FEEL: l.26 turned (the relic of a row found by `!==`) gives EVERY weapon a wrong relic,
// and no fast test saw it, since each lays its evolution with the relic recipes.ts itself names. Held below by
// the plan's second word, the relics' own table.
//
// NAMED AS READ, no clause:
//  - l.18, the two `&&` of the search for the weapon table, each turned to `||`: of the 47 tables of the
//    systems file's part on weapons the first that names a Relic, an Element and a Weapon is the first that
//    names any of the three (measured on the data as it stands: the third table by all three readings).
//  - l.27, `!id || !relic` turned to `&&`: the arm that throws on a row of the weapon table that names no
//    weapon or no relic of the data; every row of the data names both, so the arm is never taken.
//  - l.67, `parents.length > 0` turned to `>= 0`: the edge is a fusion of the catalogue with no parents, and
//    each of the six holds its two (the first clause below holds it as its premise).
//
// No number of the game is typed: every id, rank and tick is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { catalogue, fusions, relics, settingNumber } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Fixture } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { factsOf, readyIn } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { BED_VIEW } from '../weapons/helper';

const cap = settingNumber('rank_cap');
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined && factsOf(id) !== undefined);

/** A run that carries the given weapons at the rank cap, each with its relic at the first rank of the relic's row. */
function carrying(items: string[]): Fixture {
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
  const since = fx.state.clock.tick;
  fx.state.build.weapons = items.map((item) => ({ item, rank: cap, form: 'base' as const, since, own: {} }));
  fx.state.build.relics = items.map((item) => ({ item: factsOf(item)!.relic, rank: 1, form: 'base' as const, since, own: {} }));
  weapons.rebuild(fx.state, fx.ctx);
  fx.ctx.takeEvents();
  return fx;
}

describe('the premise of the change named as read', () => {
  it('every fusion of the catalogue holds parents', () => {
    const ids = catalogue['Armoury and build IDs (Fusion ID)']!.order;
    expect(ids.length).toBeGreaterThan([].length);
    for (const id of ids) expect((fusions[id]?.parents ?? []).length, id).toBeGreaterThan([].length);
  });
});

describe('the relic that evolves a weapon (recipes.ts, `weaponFacts`, l.26)', () => {
  // THE SECOND WORD OF THE PLAN: the weapon table gives each weapon its relic (the column Relic, which
  // recipes.ts reads), and the table of the relics gives each relic its weapons (game-plan/
  // GAME-PLAN-systems.md l.199, "The 12 relics", the column Evolves). The fast tests lay every evolution with
  // the relic recipes.ts itself names for the weapon, so a wrong relic for every weapon stood. Here the relic
  // is read from the relics' own table.
  const armoury = catalogue['Armoury and build IDs']!;
  const plain = (text: string): string => text.toLowerCase().replace(/[^a-z]/g, '');
  const shown = (id: string): string => plain(armoury.items[id]!['Shown name']!.raw);
  /** The relics whose own row of the plan names the weapon under Evolves. */
  const evolvers = (id: string): string[] => relics.order.filter((r) => relics.items[r].cells['Evolves']!.split(',').map(plain).includes(shown(id)));

  it('the plan reaches the case: there are relics, and each weapon of the pool is named under Evolves by one relic and no more', () => {
    expect(relics.order.length).toBeGreaterThan(1);
    expect(pool.length).toBeGreaterThan([].length);
    for (const id of pool) expect(evolvers(id).length, id).toBe(1);
  });

  it.each(pool)('l.26, `plain(i.slice(\'relic_\'.length)) === plain(r[\'Relic\']!.raw)` turned to `!==`, %s: at the rank cap it is ready to evolve with the relic whose row names it, and with no other relic of the plan', (id) => {
    for (const r of relics.order) {
      const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
      const since = fx.state.clock.tick;
      fx.state.build.weapons = [{ item: id, rank: cap, form: 'base', since, own: {} }];
      fx.state.build.relics = [{ item: r, rank: cap, form: 'base', since, own: {} }];
      expect(readyIn(fx.state.build).map((x) => [x.kind, ...x.from]), `${id} with ${r}`).toEqual(evolvers(id).includes(r) ? [['evolve', id, r]] : []);
    }
  });
});

describe('the recipe that is made is the one asked for (recipes.ts, `makeRecipe`, l.121)', () => {
  /** Two weapons of the pool whose relics are two, in the pool's order: both evolutions are ready. */
  const first = pool[[].length]!;
  const second = pool.find((id) => factsOf(id)!.relic !== factsOf(first)!.relic)!;

  it('l.121, `r.into === recipe.into && r.kind === recipe.kind` turned to `||`: of two evolutions ready, the second asked for is the one made, and the first weapon stays as it was', () => {
    const fx = carrying([first, second]);
    const ready = weapons.readyRecipes(fx.state, fx.ctx);
    expect(ready.map((r) => [r.kind, r.from[[].length]])).toEqual([['evolve', first], ['evolve', second]]);
    weapons.applyRecipe(fx.state, fx.ctx, ready[1]!);
    expect(fx.state.build.weapons.map((s) => [s.item, s.form])).toEqual([[first, 'base'], [second, 'evolved']]);
    expect(fx.ctx.takeEvents().filter((e) => e.type === 'evolved').map((e) => (e.type === 'evolved' ? [e.item, e.into] : []))).toEqual([[second, factsOf(second)!.evolvedId]]);
    // The first is ready still, and alone.
    expect(weapons.readyRecipes(fx.state, fx.ctx).map((r) => r.from[[].length])).toEqual([first]);
  });

  it('l.121, the same change: an evolution that is not ready is refused though another evolution is, and nothing of the build is changed', () => {
    const fx = carrying([first, second]);
    // The second weapon's relic is laid down: its evolution is ready no longer.
    fx.state.build.relics = fx.state.build.relics.filter((r) => r.item !== factsOf(second)!.relic);
    expect(weapons.readyRecipes(fx.state, fx.ctx).map((r) => r.from[[].length])).toEqual([first]);
    const before = structuredClone(fx.state.build.weapons);
    expect(() => weapons.applyRecipe(fx.state, fx.ctx, { into: factsOf(second)!.evolvedId, kind: 'evolve', from: [second, factsOf(second)!.relic] })).toThrow();
    expect(fx.state.build.weapons).toEqual(before);
  });
});

describe('the tick of the first evolution (recipes.ts, `applyRecipe`, l.153)', () => {
  it('l.153, `state.stats.firstEvolutionTick < 0` turned to `<= 0`: a first evolution made on the tick nought is the first for the rest of the run, and a later one does not take its place', () => {
    // Two weapons of the pool whose relics are two, so both evolutions are ready.
    const first = pool[[].length]!;
    const second = pool.find((id) => factsOf(id)!.relic !== factsOf(first)!.relic)!;
    const fx = carrying([first, second]);
    // The premise: the mark of no evolution yet is below nought, and the bed starts on the tick nought.
    expect(fx.state.stats.firstEvolutionTick).toBeLessThan([].length);
    expect(fx.state.clock.tick).toBe([].length);
    const ready = weapons.readyRecipes(fx.state, fx.ctx);
    expect(ready.map((r) => r.kind)).toEqual(['evolve', 'evolve']);
    weapons.applyRecipe(fx.state, fx.ctx, ready[[].length]!);
    expect(fx.state.stats.firstEvolutionTick).toBe([].length);
    // A later tick: the second evolution.
    fx.state.clock.tick = fx.ctx.ticks(cap);
    expect(fx.state.clock.tick).toBeGreaterThan([].length);
    const later = weapons.readyRecipes(fx.state, fx.ctx);
    expect(later.length).toBe(1);
    weapons.applyRecipe(fx.state, fx.ctx, later[[].length]!);
    expect(fx.state.build.weapons.map((s) => s.form)).toEqual(['evolved', 'evolved']);
    expect(fx.state.stats.firstEvolutionTick).toBe([].length);
  });
});
