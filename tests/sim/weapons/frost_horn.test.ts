// S3 of work/PHASE-1-MAP.md, 3.8, for the Frost Horn (game-plan/BALANCE-weapons.md l.467 to l.509): the
// `One target` and `Crowd` columns of the plan's check for ranks 1 to 5 and the evolved row; the cone on the
// facing, one hit a foe a gust, the wind-up, Chill and the evolved Freeze, Area on the length and not on the
// angle. Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { DEG } from '../../../src/sim/weapons/frame';
import { checkRows, checkTolerance, crowdReads, rowSetting, run, settled, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'frost_horn';
const rows = checkRows(ID);
const cooldown = (r: CheckRow) => rowSetting('w_horn_cooldown_s', r);
const length = (r: CheckRow) => rowSetting('w_horn_length_L', r);
const half = (r: CheckRow) => (rowSetting('w_horn_angle_deg', r) * DEG) / 2;
const damage = (r: CheckRow) => rowSetting('w_horn_damage', r);
const stacks = (r: CheckRow) => rowSetting('w_horn_chill_stacks', r);
const evolved = rows.at(-1)!;

/** `n` still foes in a fan inside the cone, at half its length. */
function fan(fx: WeaponFixture, r: CheckRow, n: number): void {
  for (let i = 0; i < n; i++) {
    const a = -half(r) + ((i + 1) * 2 * half(r)) / (n + 1);
    still(fx, (Math.cos(a) * length(r)) / 2, (Math.sin(a) * length(r)) / 2);
  }
}

function measure(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  fan(fx, r, n);
  return settled(fx, cooldown(r));
}

/** One whole attack, from its start to the tick before the next. */
const attack = (fx: WeaponFixture, r: CheckRow) => run(fx, fx.ctx.ticks(cooldown(r)));
/** The attack up to and with the first tick of its hit span. */
const gust = (fx: WeaponFixture) => run(fx, fx.ctx.ticks(settingNumber('w_horn_windup_s')) + 1);

describe('the Frost Horn against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Frost Horn: the cone, the gust, Area', () => {
  for (const r of rows) {
    it(`${r.label}: a foe in the cone takes one hit a gust, of the row's damage, in the hit span`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, length(r) / 2, 0);
      attack(fx, r);
      expect(fx.hits.map((h) => [h.enemyId, h.amount])).toEqual([[foe.id, damage(r)]]);
      // The gust is live from the wind-up: no hit before it, the hit on its first tick.
      expect(fx.hits[0]!.tick).toBe(fx.ctx.ticks(settingNumber('w_horn_windup_s')));
      expect(fx.state.stats.damageByWeapon[ID]).toBe(damage(r));
    });

    it(`${r.label}: the cone is half its angle each side of the facing, and as long as its row`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const reach = length(r) / 2;
      const inside = [half(r) / 2, -half(r) / 2].map((a) => still(fx, Math.cos(a) * reach, Math.sin(a) * reach));
      // Outside: past each edge by half the cone's half angle, behind the knight, and past the cone's end.
      for (const a of [half(r) * 1.5, -half(r) * 1.5, Math.PI]) still(fx, Math.cos(a) * reach, Math.sin(a) * reach);
      still(fx, length(r) + reach, 0);
      attack(fx, r);
      expect(fx.hits.map((h) => h.enemyId).sort((a, b) => a - b)).toEqual(inside.map((e) => e.id));
    });
  }

  it('turns with the knight: facing left, the gust takes the foe on the left', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.rider.facing = -1;
    still(fx, length(r) / 2, 0);
    const left = still(fx, -length(r) / 2, 0);
    attack(fx, r);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([left.id]);
  });

  it('fires on every cooldown with no foe near, and a foe that comes in after the hit span waits for the next gust', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const span = fx.ctx.ticks(settingNumber('w_horn_windup_s') + settingNumber('w_horn_hit_s'));
    run(fx, span);
    expect(fx.slot.own['attackNo']).toBe(1);
    still(fx, length(r) / 2, 0);
    run(fx, fx.ctx.ticks(cooldown(r)) - span);
    expect(fx.hits.length).toBe(0);
    attack(fx, r);
    expect(fx.slot.own['attackNo']).toBe(2);
    expect(fx.hits.length).toBe(1);
  });

  it('Area scales the cone\'s length and not its angle', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const area = settingNumber('area_mult_cap');
    fx.state.build.derived.areaMult = area;
    // The rider-centred cap of BALANCE-build.md l.36, from its own setting and the view.
    const cap = Math.max(length(r), settingNumber('area_local_short_side_share') * Math.min(fx.state.view.w, fx.state.view.h));
    const grown = Math.min(length(r) * area, cap);
    expect(grown).toBeGreaterThan(length(r));
    const far = still(fx, (length(r) + grown) / 2, 0);
    still(fx, grown + length(r), 0);
    const reach = length(r) / 2;
    still(fx, Math.cos(half(r) * 1.5) * reach, Math.sin(half(r) * 1.5) * reach);
    attack(fx, r);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([far.id]);
  });
});

describe('the Frost Horn: Chill and Freeze', () => {
  const toFreeze = settingNumber('status_chill_stacks_to_freeze');
  const frozenFor = (fx: WeaponFixture, share = 1) => fx.ctx.ticks(settingNumber('status_freeze_s') * share);

  for (const r of rows.filter((x) => x.form === 'base')) {
    it(`${r.label}: a gust lays the row's Chill stacks, ${stacks(r)}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, length(r) / 2, 0);
      attack(fx, r);
      expect((foe.status['chill'] as unknown[]).length).toBe(stacks(r));
      expect(foe.slowMult).toBe(1 - stacks(r) * settingNumber('status_chill_slow_per_stack'));
    });

    it(`${r.label}: the stacks Freeze when the gusts bring them to ${toFreeze} inside the Chill's time, and not before`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, length(r) / 2, 0);
      // The stacks alive together: every gust whose Chill still stands when a new one lands.
      const together = stacks(r) * (1 + Math.floor(settingNumber('status_chill_s') / cooldown(r)));
      let froze = false;
      run(fx, toFreeze * fx.ctx.ticks(cooldown(r)), () => { froze ||= foe.stunUntil > fx.state.clock.tick; });
      expect(froze).toBe(together >= toFreeze);
    });
  }

  it('Evolved: one gust Freezes an ordinary foe outright for status_freeze_s, and lays no Chill', () => {
    const fx = weaponFixture(ID, evolved.rank, evolved.form);
    const foe = still(fx, length(evolved) / 2, 0);
    gust(fx);
    expect(stacks(evolved)).toBe(0);
    expect(foe.stunUntil).toBe(fx.hits[0]!.tick + frozenFor(fx));
    expect(foe.status['chill'] ?? []).toEqual([]);
  });

  it('Evolved: an elite is held for the resisted share of the Freeze; a boss is slowed and never stopped', () => {
    const fx = weaponFixture(ID, evolved.rank, evolved.form);
    const elite = still(fx, length(evolved) / 2, 0, 'elite');
    const boss = still(fx, length(evolved) / 4, 0, 'boss');
    gust(fx);
    const at = fx.hits[0]!.tick;
    expect(elite.stunUntil).toBe(at + frozenFor(fx, settingNumber('boss_freeze_resistance')));
    expect(boss.stunUntil).toBe(0);
    expect((boss.status['slow'] as { loss: number }).loss).toBe(settingNumber('hard_body_control_slow'));
  });

  it('Evolved: a thawed foe is immune for status_freeze_immunity_s: the next gusts hit and do not stop it', () => {
    const fx = weaponFixture(ID, evolved.rank, evolved.form);
    const foe = still(fx, length(evolved) / 2, 0);
    attack(fx, evolved);
    const thaw = foe.stunUntil;
    const immune = thaw + fx.ctx.ticks(settingNumber('status_freeze_immunity_s'));
    run(fx, immune - fx.state.clock.tick);
    expect(fx.hits.length).toBeGreaterThan(1);
    expect(foe.stunUntil).toBe(thaw);
  });
});
