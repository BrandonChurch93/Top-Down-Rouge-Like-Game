// S3 of work/PHASE-1-MAP.md, 3.8, for the Fireball: the `One target` and `Crowd` columns of the plan's check
// for ranks 1 to 5 and the evolved row; the densest aim, the hold, the push, Burn. Every expected number is
// read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { checkRows, checkTolerance, crowdReads, rowSetting, run, settled, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'fireball';
const rows = checkRows(ID);
const cooldown = (r: CheckRow) => rowSetting('w_fireball_cooldown_s', r);
const grid = settingNumber('aim_densest_grid_L');

/**
 * `n` foes on one spot of the aim's grid: the first on the spot itself, the others round it inside half a
 * grid step. The spot is the knight's own place, the nearest spot of the search, so that the blast lands on
 * the group's centre (the check's "a foe on the spot is inside all five", WPN l.365).
 */
function group(fx: WeaponFixture, n: number): void {
  for (let i = 0; i < n; i++) {
    const a = (i * TURN) / Math.max(1, n - 1);
    still(fx, i === 0 ? 0 : (Math.cos(a) * grid) / 2, i === 0 ? 0 : (Math.sin(a) * grid) / 2);
  }
}

function measure(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  group(fx, n);
  return settled(fx, cooldown(r));
}

describe('the Fireball against the plan\'s check (check_weapons.py)', () => {
  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Fireball: aim, push, Burn', () => {
  const r = rows[0]!;
  const reach = settingNumber('aim_reach_densest_L');

  it('holds with nothing in reach', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, reach + reach, 0);
    run(fx, fx.ctx.ticks(cooldown(r)) * 2);
    expect(fx.hits.length).toBe(0);
  });

  it('bursts on the denser group, not on the nearer foe', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const lone = still(fx, -reach / 2, 0);
    const a = still(fx, reach / 2, 0);
    const b = still(fx, reach / 2, grid);
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect(new Set(fx.hits.map((h) => h.enemyId))).toEqual(new Set([a.id, b.id]));
    expect(lone.status['push']).toBeUndefined();
  });

  it('a blast asks the row\'s push away from its centre, and none of a giant', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, reach / 2, 0);
    const giant = still(fx, reach / 2, grid / 2, 'giant');
    run(fx, fx.ctx.ticks(cooldown(r)));
    const asked = foe.status['push'] as { x: number; y: number };
    expect(Math.hypot(asked.x, asked.y)).toBeCloseTo(rowSetting('w_fireball_push_L', r));
    expect(giant.status['push']).toBeUndefined();
  });

  for (const row of rows) {
    it(`${row.label}: Burn is laid where the row says, one stack`, () => {
      const fx = weaponFixture(ID, row.rank, row.form);
      const foe = still(fx, 0, 0);
      run(fx, fx.ctx.ticks(cooldown(row)));
      expect(foe.status['burn'] !== undefined).toBe(rowSetting('w_fireball_burn', row) as unknown as boolean);
    });
  }
});
