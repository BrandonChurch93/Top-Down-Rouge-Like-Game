// S6 of work/PHASE-1-MAP.md, 3.8: the health of both bosses by the settings of BALANCE.md l.177, l.232, l.946
// (ruling O8: the 5:00 boss is the plan's Giant, the Boss class times giant_hp_share).
// The expected health is computed here from the settings, and for the last boss also read from the plan's
// own worked sum in the row of last_boss_hp_mult_l12.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bossHealth } from '../../../src/sim/boss/kit';
import { bossFixture, enter } from './helpers';
import { ROOT } from './plan-kit';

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
