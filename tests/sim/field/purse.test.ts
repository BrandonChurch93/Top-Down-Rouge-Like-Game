// D8 (the keeper's row O2465; found by the Land 2 team's elites builder, 6:57 PM MT, Dec 9, 2026, on the way
// of row O2397): A KILLED GOLD RUNNER LEFT ITS GEM AND NO PURSE, in every land.
//
// The plan:
//  - game-plan/BALANCE.md l.197, the Plunderer's row: "its gem plus a purse of 50 gold x the land's gold
//    factor if killed, no chest (LR45: gold only meant no chest); nothing if it escapes";
//  - game-plan/BALANCE.md l.398: "Gold runner's purse, if caught | 50 | `purse`";
//  - game-plan/BALANCE-build.md l.127: "`coin` = 1, `pouch` = 10, `purse` = 50 land-1 raw gold ... Credit
//    land/gold multipliers on earning. ... one elite pouch, caught ordinary gold runner purse";
//  - game-plan/ENEMIES-behaviours.md l.488: "Escape pays nothing; a kill drops its ordinary class experience
//    gem and a gold pile, never an upgrade chest"; l.500: "No scheduled elite or giant";
//  - game-plan/LEAD-RULINGS.md, LR45: "Its class's ordinary gem and its gold pile, and no chest."
//
// What a body leaves is the field's `drop` (src/sim/field/index.ts); the enemies hand it every death
// (src/sim/contract/README.md, "who calls whom": `enemies.kill` calls `field.drop(enemy, true)`). The field
// named the gold line `purse` and laid no coin of it.
//
// Held here, a clause a test:
//  (1) a caught Plunderer leaves one coin of the line `purse`, of `purse` raw gold, where it fell, beside
//      its class's gem;
//  (2) the purse, touched, is credited by the land's gold factor and the Gold gain, on its own line, in
//      every land whose roster holds a Plunderer;
//  (3) no purse without the catch (the picks of src/sim/field/index.ts, `drop`): a body the field clearing
//      takes or one that dies of no hit of the rider's (`credit` false) leaves its gem as every body does
//      and no purse; off screen, nothing;
//  (4) no purse of another body: an ordinary body of another role, an elite (its pouch alone), a helper;
//  (5) on the real loop with the real enemies, in each such land on the level of the runner's lesson: the
//      land's gold runner, killed by a hit, leaves one purse; let go as an escape leaves (`silent`), nothing;
//      cleared on screen, its gem and no purse.
// No number of the game is typed: the purse, the gems and the factor are the data's by name.
import { describe, expect, it, vi } from 'vitest';
import { rosters, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { firstRideStart, levelId, stubModules } from '../../../src/sim/contract/index';
import type { DataId, Enemy, RemoveHow } from '../../../src/sim/contract/index';
import { goldLessonLevel, goldRunner } from '../../../src/sim/director/plan-of-level';
import { enemies } from '../../../src/sim/enemies/index';
import { LINE, field, landGoldFactor } from '../../../src/sim/field/index';
import { ZOOM_NONE } from '../../../src/sim/index';
import { createSim } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';
import { body } from '../rider/helpers';
import { RIDE_LIMIT_MS, TEST_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** The role word of the plan's gold runner (BALANCE.md l.197; the rosters' column Behaviour). */
const RUNNER = 'Plunderer';
/** Its health class (BALANCE.md l.197: "Plunderer | Light"). */
const CLASS = 'Light';
/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
const TWO = ONE + ONE;
/** How far from the rider the loop's runner is put, in parts of the view's width: inside the view. */
const VIEW_PART = TWO + TWO;

const TOUCH = settingNumber('pickup_collect_radius_L');
const PURSE = settingNumber('purse');

/** Every land whose roster holds a Plunderer, with the level of his lesson (the data's, not typed). */
const LANDS = rosters
  .filter((land) => land.bodies.some((b) => b.fields['Behaviour']?.raw === RUNNER))
  .map((land) => ({ land: land.number, code: land.code }));

/** On screen and out of the rider's reach: where a body's loot stays lying. */
const onScreen = (f: FieldFixture) => ({ x: f.state.view.w / TWO - TOUCH, y: NONE });
/** Past the view's edge by the view's own width: off screen. */
const offScreen = (f: FieldFixture) => ({ x: f.state.view.w + f.state.view.w, y: NONE });
/** A Plunderer as the enemies hand one: an ordinary body of the role and its class, at a place. */
const runner = (f: FieldFixture, at: { x: number; y: number }, over: Partial<Enemy> = {}): Enemy =>
  body(f, at.x, at.y, { role: RUNNER, hpClass: CLASS, form: 'regular', ...over });
const purses = (state: FieldFixture['state']) => state.field.coins.filter((c) => c.line === LINE.purse);
const xpOf = (e: Enemy) => settingNumber(`xp_${e.hpClass.toLowerCase()}` as SettingName);

describe('the caught gold runner\'s purse (BALANCE.md l.197, l.398; BALANCE-build.md l.127; D8, the row O2465)', () => {
  it('(1) a caught Plunderer leaves one coin of the line purse, of `purse` raw gold, where it fell, beside its class\'s gem', () => {
    const f = fieldFixture();
    const at = onScreen(f);
    field.drop(f.state, f.ctx, runner(f, at), true);
    expect(f.state.field.coins.map((c) => ({ gold: c.gold, line: c.line, pos: c.pos }))).toEqual([{ gold: PURSE, line: LINE.purse, pos: at }]);
    expect(f.state.field.gems.map((g) => ({ xp: g.xp, pos: g.pos }))).toEqual([{ xp: settingNumber('xp_light'), pos: at }]);
    // The plan's order of the three piles (BALANCE-build.md l.127): a purse is worth more than a pouch.
    expect(PURSE).toBeGreaterThan(settingNumber('pouch'));
  });

  it('(2) touched, the purse is credited by the land\'s gold factor and the Gold gain, on its own line, in every land that has a Plunderer', () => {
    expect(LANDS.length).toBeGreaterThan(NONE);
    const factors: number[] = [];
    for (const { land, code } of LANDS) {
      const f = fieldFixture({ level: levelId({ land, level: ONE }) });
      const factor = landGoldFactor(f.state, f.ctx);
      factors.push(factor);
      field.drop(f.state, f.ctx, runner(f, { x: TOUCH, y: NONE }), true);
      expect(purses(f.state).length, code).toBe(ONE);
      tick(f);
      const worth = PURSE * factor * f.state.build.derived.goldMult;
      expect(f.state.gold.collected, code).toBe(worth);
      expect(f.state.gold.lines[LINE.purse], code).toBe(worth);
      expect(f.state.field.coins, code).toEqual([]);
    }
    // The control of the factor: were it one in every such land, the lines above would not ask for it.
    expect(new Set(factors).size).toBeGreaterThan(ONE);
  });

  it('(3) no purse without the catch: taken by a clearing or dead of no hit of the rider\'s, on screen it leaves its gem and no purse, off screen nothing', () => {
    const on = fieldFixture();
    const at = onScreen(on);
    field.drop(on.state, on.ctx, runner(on, at), false);
    expect(on.state.field.coins).toEqual([]);
    expect(on.state.field.gems.map((g) => ({ xp: g.xp, pos: g.pos }))).toEqual([{ xp: settingNumber('xp_light'), pos: at }]);

    const off = fieldFixture();
    field.drop(off.state, off.ctx, runner(off, offScreen(off)), false);
    expect([off.state.field.coins, off.state.field.gems]).toEqual([[], []]);

    // The control: the same body at the same place, caught, leaves its purse.
    const caught = fieldFixture();
    field.drop(caught.state, caught.ctx, runner(caught, onScreen(caught)), true);
    expect(purses(caught.state).length).toBe(ONE);
  });

  it('(4) no purse of another body: an ordinary body of another role, an elite (its pouch alone), a helper (nothing)', () => {
    const other = fieldFixture();
    field.drop(other.state, other.ctx, body(other, onScreen(other).x, NONE, { hpClass: CLASS, form: 'regular' }), true);
    expect(other.state.field.coins).toEqual([]);
    expect(other.state.field.gems.length).toBe(ONE);

    for (const form of ['elite', 'namedElite'] as const) {
      const elite = fieldFixture();
      field.drop(elite.state, elite.ctx, runner(elite, onScreen(elite), { form, hpClass: 'Elite' }), true);
      expect(elite.state.field.coins.map((c) => ({ gold: c.gold, line: c.line })), form).toEqual([{ gold: settingNumber('pouch'), line: LINE.pouch }]);
    }

    const helper = fieldFixture();
    field.drop(helper.state, helper.ctx, runner(helper, onScreen(helper), { form: 'helper' }), true);
    expect([helper.state.field.coins, helper.state.field.gems]).toEqual([[], []]);
  });
});

interface Bed { sim: Sim; e: Enemy }

/**
 * The real loop with the real enemies and the real field on the level of a land that first meets its gold
 * runner, a rider that stands, and one runner made in the rider's view as the enemies make one (as
 * tests/sim/enemies/under-ground-death.test.ts lays its bed). The bed lies at a view of one by name.
 */
function bed(land: number, code: string): Bed {
  const stubs = stubModules();
  const start = firstRideStart();
  const probe = createSim({ ...start, fieldZoomStart: ZOOM_NONE }, ONE, 'computer', { ...stubs, enemies, field });
  const lesson = goldLessonLevel(probe.data, code);
  if (lesson === null) throw new Error(`${code} has no gold runner`);
  const sim = createSim({ ...start, fieldZoomStart: ZOOM_NONE, level: levelId({ land, level: lesson }) }, ONE, 'computer', { ...stubs, enemies, field });
  const made = goldRunner(sim.data, sim.data.level(sim.state.meta.start.level));
  if (made === null) throw new Error(`${code} level ${lesson} has no gold runner`);
  const rider = sim.state.rider.pos;
  const e = enemies.spawn(sim.state, sim.ctx, { body: made.id, form: 'regular', pos: { x: rider.x + sim.state.view.w / VIEW_PART, y: rider.y }, hpMult: ONE, hp: null, slot: -ONE });
  return { sim, e };
}

const lying = (sim: Sim) => ({
  purses: sim.state.field.coins.filter((c) => c.line === LINE.purse).map((c) => ({ gold: c.gold, pos: c.pos })),
  coins: sim.state.field.coins.length,
  gems: sim.state.field.gems.length,
});

describe('the gold runner of each land on the real loop (ENEMIES-behaviours.md l.488: "Escape pays nothing; a kill drops its ordinary class experience gem and a gold pile")', () => {
  it('(5a) killed by a hit, the land\'s gold runner is a true kill that leaves one gem of its class and one purse where it fell', { timeout: RIDE_LIMIT_MS }, () => {
    expect(LANDS.length).toBeGreaterThan(NONE);
    for (const { land, code } of LANDS) {
      const { sim, e } = bed(land, code);
      expect([e.role, e.form, e.gone], code).toEqual([RUNNER, 'regular', false]);
      const was = lying(sim);
      const kills = sim.state.stats.kills;
      const at = { x: e.pos.x, y: e.pos.y };
      const got = enemies.damage(sim.state, sim.ctx, { enemyId: e.id, amount: e.hp, crit: false, weapon: sim.state.meta.start.loadout.starter as DataId });
      expect([got.killed, e.gone, sim.state.stats.kills], code).toEqual([true, true, kills + ONE]);
      const now = lying(sim);
      expect(was.purses, code).toEqual([]);
      expect(now.purses, code).toEqual([{ gold: PURSE, pos: at }]);
      expect(now.coins, code).toBe(was.coins + ONE);
      expect(now.gems, code).toBe(was.gems + ONE);
      expect(sim.state.field.gems[now.gems - ONE]!.xp, code).toBe(xpOf(e));
      expect(sim.state.field.chests, code).toEqual([]);
    }
  });

  it('(5b) let go as an escape leaves, it pays nothing; cleared on screen, it leaves its gem and no purse', { timeout: RIDE_LIMIT_MS }, () => {
    const gone: { how: RemoveHow; gems: number }[] = [{ how: 'silent', gems: NONE }, { how: 'clearedOnScreen', gems: ONE }];
    for (const { land, code } of LANDS) {
      for (const { how, gems } of gone) {
        const { sim, e } = bed(land, code);
        const was = lying(sim);
        enemies.remove(sim.state, sim.ctx, e.id, how);
        const now = lying(sim);
        expect(e.gone, `${code} ${how}`).toBe(true);
        expect(now.purses, `${code} ${how}`).toEqual([]);
        expect(now.coins, `${code} ${how}`).toBe(was.coins);
        expect(now.gems, `${code} ${how}`).toBe(was.gems + gems);
      }
    }
  });
});
