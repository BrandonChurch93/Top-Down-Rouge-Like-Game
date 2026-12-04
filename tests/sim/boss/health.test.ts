// S6 of work/PHASE-1-MAP.md, 3.8: the health of both bosses by the settings of BALANCE.md l.177, l.232, l.946
// (ruling O8: the 5:00 boss is the plan's Giant, the Boss class times giant_hp_share).
// The expected health is computed here from the settings, and for the last boss also read from the plan's
// own worked sum in the row of last_boss_hp_mult_l12.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { bossHealth } from '../../../src/sim/boss/kit';
import { bossTimesS } from '../../../src/data/index';
import { bossFixture, catalogueId, enter } from './helpers';
import { ROOT } from './plan-kit';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

describe('the health of the two bosses of LA1.1', () => {
  /** How much of the level's and the land's growth a boss takes (BALANCE.md l.946). */
  function scaling(f: ReturnType<typeof bossFixture>): number {
    const n = f.data.number;
    const { land, level } = f.state.meta.level;
    const growth = (1 + n('level_hp_step') * (level - 1)) * (1 + n('land_hp_step') * (land - 1));
    return 1 + n('boss_scaling_share') * (growth - 1);
  }

  it('the 5:00 boss is a Giant: hp_boss, its slot of boss_slot_mult, times giant_hp_share', () => {
    const f = bossFixture();
    const n = f.data.number;
    const b = enter(f, 0);
    const expected = n('hp_boss') * scaling(f) * f.data.numbers('boss_slot_mult')[0]! * n('giant_hp_share');
    expect(b.maxHp).toBeCloseTo(expected);
    expect(b.hp).toBe(b.maxHp);
    expect(b.maxHp).toBeLessThan(n('hp_boss') * f.data.numbers('boss_slot_mult')[0]!);
    expect(b.form).toBe('giant');
    expect(bossHealth(f.data, f.state.meta.start.level, 0)).toBe(b.maxHp);
  });

  // kit/addenda/004-the-model-corrected.md, rule 3: "The game's giant is the plan's: the Boss class at its
  // place times giant_hp_share", and land 1's giant fights begin with 5:00 of level 1.
  it('the Giant Boar Raider at 5:00 of LA1.1 has the Boss class of its place times giant_hp_share (addendum 004, rule 3)', () => {
    const f = bossFixture();
    const n = f.data.number;
    const level = f.data.level(f.state.meta.start.level);
    const row = level.fights[0]!;
    // The fight is the plan's giant row of this level: the giant of the Swarmer, by the name of its card.
    expect(row.row.giantOf).toEqual(['Swarmer']);
    expect(row.card.startsWith('Giant ')).toBe(true);
    expect(row.atS).toBe(bossTimesS(level.level)[0]);
    const b = enter(f, 0);
    expect(b.body).toBe(catalogueId(level.land, row.card));
    expect(b.form).toBe('giant');
    expect(b.hpClass).toBe('Boss');
    // The Boss class at its place: the class's health, the level's and the land's growth, the place's slot.
    const bossClassAtItsPlace = n('hp_boss') * scaling(f) * f.data.numbers('boss_slot_mult')[0]!;
    expect(b.maxHp).toBeCloseTo(bossClassAtItsPlace * n('giant_hp_share'));
    // The share is a cut: the giant is weaker than a boss of the same place, and the last boss takes no share.
    expect(n('giant_hp_share')).toBeLessThan(1);
    expect(bossHealth(f.data, f.state.meta.start.level, 1)).toBeCloseTo(n('hp_boss') * scaling(f) * f.data.numbers('boss_slot_mult')[1]! * n('last_boss_hp_mult_l12'));
  });

  it('the 10:00 boss is the last of a two-boss level: hp_boss, its slot, times last_boss_hp_mult_l12, and no giant share', () => {
    const f = bossFixture();
    const n = f.data.number;
    const b = enter(f, 1);
    const expected = n('hp_boss') * scaling(f) * f.data.numbers('boss_slot_mult')[1]! * n('last_boss_hp_mult_l12');
    expect(b.maxHp).toBeCloseTo(expected);
    expect(b.hp).toBe(b.maxHp);
    expect(b.form).toBe('boss');
  });

  it("the last boss's health is the plan's own worked sum (the row of last_boss_hp_mult_l12)", () => {
    const rows = JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'provenance', 'settings.json'), 'utf8')) as Record<string, { columns?: Record<string, string> }>;
    const text = Object.values(rows['last_boss_hp_mult_l12']!.columns ?? {}).join(' ');
    const sum = /= ([\d,]+) before land scaling/.exec(text);
    expect(sum).not.toBeNull();
    const f = bossFixture();
    // LA1.1 is land 1: no land scaling.
    expect(f.state.meta.level.land).toBe(f.data.tables.levels[0]!.number);
    expect(enter(f, 1).maxHp).toBeCloseTo(Number(sum![1]!.replace(/,/g, '')));
  });

  it('the health does not grow with the clock: a fight that starts later starts the same', () => {
    const early = bossFixture();
    const late = bossFixture();
    late.state.clock.wave = late.ctx.ticks(late.data.level(late.state.meta.start.level).fights[0]!.atS);
    late.state.clock.tick = late.state.clock.wave;
    expect(enter(late, 0).maxHp).toBe(enter(early, 0).maxHp);
  });
});
