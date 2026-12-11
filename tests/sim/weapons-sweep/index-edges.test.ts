// THE EDGES OF THE WEAPONS' DOORS THAT NO FAST TEST HELD (the lead's wh33 of Dec 10, 2026, 10:39 PM MT: the
// sweep goes on until every weapons file is swept; the last lot, by the weapons' builder's word of Dec 11,
// 1:25 AM: index.ts, shape_hits.ts, registry.ts).
//
// HOW THEY WERE FOUND: the 9 small changes of src/sim/weapons/index.ts, every place where one sign may be
// turned, each ridden alone against 109 files of tests/sim/weapons (every file that rides no long loop bed,
// iron_snares_ring.test.ts and stormward_snares_ring.test.ts). A change that stood is held here by a clause
// that is red on the change and green on the rule as it stands. Each clause names its place (the line of
// index.ts at main caf5e0f3) and the sign that stood.
//
// WHAT A PLAYER WOULD FEEL: l.42 with its `!` taken away begins EVERY run with no weapon at all. No fast
// file of tests/sim/weapons saw it: each lays its own weapon over whatever `init` left (helper.ts,
// weaponFixture). Whether a file outside tests/sim/weapons sees it was not ridden.
//
// NAMED AS READ, no clause: none. Both changes that stood are held. (registry.ts, the lot's third file, has
// one place, l.56, and a fast test catches it: no file of clauses for it.)
//
// No number of the game is typed: every id, rank and tick is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { catalogue } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Fixture } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { BED_VIEW, checkRows } from '../weapons/helper';

const NONE = [].length;
const armoury = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);

/** A run at its first tick with the real weapons; `init` false leaves every module's beginning undone. */
const bed = (init: boolean): Fixture => makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons }, init });
const starterOf = (fx: Fixture): string => fx.state.meta.start.loadout.starter;
/** The first rank of a weapon, by the first row of its own table (the plan's "at rank 1", GAME-PLAN-systems.md l.66). */
const firstRank = (id: string): number => checkRows(id)[NONE]!.rank;

describe('the starter weapon into the build as a run begins (index.ts, `init`, l.42)', () => {
  it('l.42, `!` taken away: a run that begins with no weapon carries the starter of its loadout, alone, at its first rank, in its base form, from the first tick', () => {
    // The premise: before the weapons begin, the build holds no weapon.
    const bare = bed(false);
    expect(bare.state.build.weapons.length).toBe(NONE);
    const fx = bed(true);
    const starter = starterOf(fx);
    expect(armoury).toContain(starter);
    expect(fx.state.build.weapons.map((s) => ({ item: s.item, rank: s.rank, form: s.form, since: s.since })))
      .toEqual([{ item: starter, rank: firstRank(starter), form: 'base', since: bare.state.clock.tick }]);
  });

  it('l.42, `!` taken away and `===` turned to `!==`: a build that carries the starter already is given no second one when the weapons begin again', () => {
    const fx = bed(true);
    const starter = starterOf(fx);
    // The premise: the run began with its starter alone.
    expect(fx.state.build.weapons.map((s) => s.item)).toEqual([starter]);
    weapons.init(fx.state, fx.ctx);
    expect(fx.state.build.weapons.map((s) => s.item)).toEqual([starter]);
  });

  it('l.42, `!` taken away and `===` turned to `!==`: a build that carries another weapon and no starter is given the starter beside it, after it in slot order', () => {
    const fx = bed(false);
    const starter = starterOf(fx);
    const other = armoury.find((id) => id !== starter)!;
    expect(other).toBeDefined();
    fx.state.build.weapons.push({ item: other, rank: firstRank(other), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.init(fx.state, fx.ctx);
    expect(fx.state.build.weapons.map((s) => s.item)).toEqual([other, starter]);
    expect(fx.state.build.weapons.at(-1)!.rank).toBe(firstRank(starter));
  });
});
