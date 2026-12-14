// S3 of work/PHASE-1-MAP.md, 3.8, for the Longbow: the `One target` and `Crowd` columns of the plan's check
// for ranks 1 to 5 and the evolved row; the aim at the nearest, the hold, pierce, Chill and Freeze, Quiver
// and Fletching. Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { settingColumns, settingNumber, settingNumbers } from '../../../src/data/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, checkTolerance, crowdReads, rowSetting, run, settled, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'longbow';
const rows = checkRows(ID);
const cooldown = (r: CheckRow) => rowSetting('w_longbow_cooldown_s', r);
const reach = settingNumber('aim_reach_nearest_L');

/** `n` foes in one line from the knight, inside the aim's reach. */
function line(fx: WeaponFixture, n: number): void {
  for (let i = 0; i < n; i++) still(fx, ((i + 1) * reach) / (n + 1), 0);
}

function measure(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  line(fx, n);
  return settled(fx, cooldown(r));
}

describe('the Longbow against the plan\'s check (check_weapons.py)', () => {
  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Longbow: aim, pierce, statuses, relics', () => {
  const r = rows[0]!;
  // One shot and its flight: the ticks before the next shot starts.
  const attack = (fx: WeaponFixture, row: CheckRow) => run(fx, fx.ctx.ticks(cooldown(row)));

  it('holds with nothing in reach, and looses when a foe comes into reach', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, reach + reach, 0);
    attack(fx, r);
    expect(fx.hits.length).toBe(0);
    foe.pos.x = fx.state.rider.pos.x + reach / 2;
    attack(fx, r);
    expect(fx.hits.length).toBeGreaterThan(0);
  });

  // Row O3675: the bed above stands its foe past the arrow's flight, so it cannot tell a bow that holds from one
  // that looses short. Here the foe stands past the reach and inside the flight, half way between the two lengths
  // of the data (game-plan/BALANCE-weapons.md l.312, l.68: the reach is measured centre to centre).
  it('holds with a foe past the reach and inside the arrow\'s flight', () => {
    const flight = settingNumber('w_longbow_range_L');
    expect(flight).toBeGreaterThan(reach);
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, (reach + flight) / 2, 0);
    attack(fx, r);
    attack(fx, r);
    expect(fx.hits.length).toBe(0);
  });

  it('aims at the nearer foe, and of two as near at the older', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, 0, reach / 2);
    fx.state.clock.tick += 1;
    const near = still(fx, reach / 4, 0);
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect(fx.hits[0]!.enemyId).toBe(near.id);

    const tie = weaponFixture(ID, r.rank, r.form);
    const older = still(tie, -reach / 2, 0);
    tie.state.clock.tick += 1;
    still(tie, reach / 2, 0);
    tie.state.enemies.reverse();
    run(tie, tie.ctx.ticks(cooldown(r)));
    expect(tie.hits[0]!.enemyId).toBe(older.id);
  });

  for (const row of rows) {
    it(`${row.label}: one arrow hits one foe and as many more as its pierce`, () => {
      const fx = weaponFixture(ID, row.rank, row.form);
      const pierce = rowSetting('w_longbow_pierce', row);
      line(fx, 1 + pierce + 1);
      // One shot, all its arrows down the one line.
      attack(fx, row);
      const perArrow = fx.hits.length / rowSetting('w_longbow_count', row);
      expect(perArrow).toBe(1 + pierce);
    });
  }

  it('a hit lays the row\'s Chill; the evolved form\'s hit freezes outright', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, reach / 2, 0);
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect((foe.status['chill'] as unknown[]).length).toBe(rowSetting('w_longbow_chill_stacks', r));
    expect(foe.slowMult).toBeCloseTo(1 - rowSetting('w_longbow_chill_stacks', r) * settingNumber('status_chill_slow_per_stack'));

    const e = rows.at(-1)!;
    const winter = weaponFixture(ID, e.rank, e.form);
    const cold = still(winter, reach / 2, 0);
    run(winter, winter.ctx.ticks(cooldown(e)));
    const firstHit = winter.hits[0]!.tick;
    expect(cold.stunUntil).toBe(firstHit + winter.ctx.ticks(settingNumber('status_freeze_s')));
  });

  it('Quiver adds arrows at its share, one Quiver hit a foe a shot; Fletching adds pierce', () => {
    const cap = settingNumber('rank_cap');
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.relics = ['relic_quiver', 'relic_fletching'].map((item) => ({ item, rank: cap, form: 'base' as const, since: 0, own: {} }));
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    const extraPierce = (settingColumns('relic_fletching')[`Rank ${cap}`] as number[])[1]!;
    const n = 1 + rowSetting('w_longbow_pierce', r) + extraPierce;
    line(fx, n);
    attack(fx, r);
    const full = rowSetting('w_longbow_damage', r);
    const share = settingNumbers('quiver_extra_hit_share')[cap - 1]! / 100;
    // The row's arrow hits n foes at the full hit; of Quiver's arrows, one hit a foe.
    expect(fx.hits.filter((h) => h.amount === full).length).toBe(n);
    expect(fx.hits.filter((h) => h.amount !== full).every((h) => Math.abs(h.amount - full * share) < Number.EPSILON * full)).toBe(true);
    expect(fx.hits.filter((h) => h.amount !== full).length).toBe(n * settingNumber('quiver_extra_same_target_cap'));
  });
});
