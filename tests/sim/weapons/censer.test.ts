// S3 of work/PHASE-1-MAP.md, 3.8, for the Censer (game-plan/BALANCE-weapons.md l.799 to l.841): the
// `One target`, `Crowd` and `Boss in reach` columns of the plan's check for ranks 1 to 5 and the evolved
// row; the circle that goes with the knight, one hit a foe a tick, Smite, Area, attack speed, and the
// Thurible's heal on a kill under kill_heal_cap_per_s (BALANCE-build.md l.193, l.200), on a boss by D14.
// Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber, weapons as weaponRows } from '../../../src/data/index';
import { stubRider } from '../../../src/sim/contract/index';
import type { Enemy, RiderModule } from '../../../src/sim/contract/index';
import { checkRows, checkTolerance, crowdReads, dataView, dps, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'censer';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const tickS = (r: CheckRow) => rowSetting('w_censer_tick_s', r);
const damage = (r: CheckRow) => rowSetting('w_censer_damage', r);
const radius = (r: CheckRow) => rowSetting('w_censer_radius_L', r);
const smites = (r: CheckRow) => rowSetting('w_censer_smite', r) as unknown as boolean;
const smite = 1 + settingNumber('status_smite_bonus');
const heal = settingNumber('w_censer_heal_per_kill_evolved');
const cap = settingNumber('kill_heal_cap_per_s');
const procShare = settingNumber('boss_kill_proc_every_share');

const bossInReach = (r: CheckRow) => {
  const table = weaponRows[ID]!.tables!.find((t) => t.header.includes('Boss in reach'))!;
  return Number(table.rows[rows.indexOf(r)]!['Boss in reach']!.raw);
};

/** `n` still foes on a ring at half the smoke's radius. */
function ring(fx: WeaponFixture, r: CheckRow, n: number, form: Enemy['form'] = 'regular'): Enemy[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    return still(fx, (Math.cos(a) * radius(r)) / 2, (Math.sin(a) * radius(r)) / 2, form);
  });
}

/** The damage a second of whole ticks of the smoke on `n` foes inside it. */
function measure(r: CheckRow, n: number, form: Enemy['form'] = 'regular'): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  ring(fx, r, n, form);
  return dps(fx, fx.ctx.ticks(tickS(r)) * settingNumber('rank_cap'));
}

/** One whole tick of the smoke, from its hit to the tick before the next. */
const smoke = (fx: WeaponFixture, r: CheckRow) => run(fx, fx.ctx.ticks(tickS(r)));

/** A rider that heals: what is asked, bounded by the health missing. */
const healing: RiderModule = {
  ...stubRider,
  heal(state, _ctx, amount) {
    const healed = Math.max(0, Math.min(amount, state.rider.maxHp - state.rider.hp));
    state.rider.hp += healed;
    return healed;
  },
};

/** A fixture whose rider heals and has lost half his health. */
function wounded(r: CheckRow): { fx: WeaponFixture; from: number } {
  const fx = weaponFixture(ID, r.rank, r.form, { modules: { rider: healing } });
  fx.state.rider.hp = fx.state.rider.maxHp / 2;
  return { fx, from: fx.state.rider.hp };
}

/** A body of a given health inside the smoke. */
function body(fx: WeaponFixture, r: CheckRow, hp: number, form: Enemy['form'] = 'regular'): Enemy {
  const at = fx.state.rider.pos;
  return fx.modules.enemies.spawn(fx.state, fx.ctx, {
    body: 'still_target', form, pos: { x: at.x + radius(r) / 2, y: at.y }, hpMult: 1, hp, slot: -1,
  });
}

describe('the Censer against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a boss inside takes the Boss in reach column, ${bossInReach(r)}`, () => {
      expect(Math.abs(measure(r, 1, 'boss') - bossInReach(r))).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Censer: the smoke, its tick, Smite, Area', () => {
  for (const r of rows) {
    it(`${r.label}: always on; every ${tickS(r)} s each foe inside takes one hit of ${damage(r)}, a foe outside none`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const inside = ring(fx, r, settingNumber('rank_cap'));
      const outside = still(fx, radius(r) + radius(r), 0);
      const ticks = settingNumber('rank_cap');
      run(fx, fx.ctx.ticks(tickS(r)) * ticks);
      expect(fx.hits.length).toBe(inside.length * ticks);
      expect(fx.hits.some((h) => h.enemyId === outside.id)).toBe(false);
      fx.hits.forEach((h, i) => {
        expect(h.enemyId).toBe(inside[i % inside.length]!.id);
        expect(h.tick).toBe(Math.floor(i / inside.length) * fx.ctx.ticks(tickS(r)));
        expect(h.amount).toBe(damage(r));
      });
    });

    it(`${r.label}: ${smites(r) ? 'every tick carries Smite on a big body and none on a small one' : 'carries no Smite'}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const small = still(fx, radius(r) / 2, 0);
      const big = still(fx, -radius(r) / 2, 0, 'elite');
      smoke(fx, r);
      expect(fx.hits.find((h) => h.enemyId === small.id)!.amount).toBe(damage(r));
      expect(fx.hits.find((h) => h.enemyId === big.id)!.amount).toBe(smites(r) ? damage(r) * smite : damage(r));
    });
  }

  const r = rows[0]!;

  it('the smoke goes with the knight', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, radius(r) + radius(r), 0);
    smoke(fx, r);
    expect(fx.hits.length).toBe(0);
    fx.state.rider.pos.x = foe.pos.x;
    smoke(fx, r);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([foe.id]);
  });

  it('Area scales the radius', () => {
    // A test about the view: on the view the data starts a ride at (helper.ts, dataView).
    const fx = weaponFixture(ID, r.rank, r.form, { start: { fieldZoomStart: dataView() } });
    const area = settingNumber('area_mult_cap');
    fx.state.build.derived.areaMult = area;
    // The rider-centred cap of BALANCE-build.md l.36, from its own setting and the window at 1.00x (shapes.ts,
    // radial: state.view.base, not the rectangle shown).
    const most = Math.max(radius(r), settingNumber('area_local_short_side_share') * Math.min(fx.state.view.base.w, fx.state.view.base.h));
    const grown = Math.min(radius(r) * area, most);
    expect(grown).toBeGreaterThan(radius(r));
    const far = still(fx, (radius(r) + grown) / 2, 0);
    still(fx, grown + radius(r), 0);
    smoke(fx, r);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([far.id]);
  });

  it('attack speed shortens the tick', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const rate = 1 + settingNumber('up_attack_speed');
    fx.state.build.derived.attackRateMult = rate;
    still(fx, radius(r) / 2, 0);
    const period = fx.ctx.ticks(tickS(r) / rate);
    expect(period).toBeLessThan(fx.ctx.ticks(tickS(r)));
    run(fx, period + 1);
    expect(fx.hits.map((h) => h.tick)).toEqual([0, period]);
  });

  it('Projectile count does nothing', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.extraCount = settingNumber('extra_projectile_cap');
    still(fx, radius(r) / 2, 0);
    smoke(fx, r);
    expect(fx.hits.map((h) => h.amount)).toEqual([damage(r)]);
  });
});

describe('the Thurible of Judgement: the heal on a kill', () => {
  const r = evolved;
  const one = Math.min(heal, cap);
  const second = (fx: WeaponFixture) => fx.data.stepHz;

  it('a kill by a tick heals the row\'s amount, held to kill_heal_cap_per_s in a rolling second', () => {
    const { fx, from } = wounded(r);
    const period = fx.ctx.ticks(tickS(r));
    // Two ticks stand inside one second; the third is a second and more after the first.
    expect(period).toBeLessThan(second(fx));
    expect(period + period).toBeGreaterThanOrEqual(second(fx));
    // Two foes die on the first tick: together they heal no more than the cap.
    body(fx, r, damage(r));
    body(fx, r, damage(r));
    smoke(fx, r);
    expect(fx.hits.length).toBe(2);
    expect(fx.state.rider.hp).toBeCloseTo(from + one);
    // A kill on the next tick, inside the same second: the cap is spent.
    body(fx, r, damage(r));
    smoke(fx, r);
    expect(fx.state.rider.hp).toBeCloseTo(from + one);
    // A kill a second and more after the first heal: the cap is whole again.
    body(fx, r, damage(r));
    smoke(fx, r);
    expect(fx.state.rider.hp).toBeCloseTo(from + one + one);
  });

  it('no span gives more than the cap times its seconds, with a kill on every tick', () => {
    const { fx, from } = wounded(r);
    const seconds = settingNumber('rank_cap');
    run(fx, second(fx) * seconds, () => { body(fx, r, damage(r)); });
    const gained = fx.state.rider.hp - from;
    expect(gained).toBeGreaterThan(0);
    expect(gained).toBeLessThanOrEqual(cap * seconds + Number.EPSILON);
  });

  it('a hit that does not kill heals nothing; a rider at full health takes none and banks none', () => {
    const { fx, from } = wounded(r);
    still(fx, radius(r) / 2, 0);
    smoke(fx, r);
    expect(fx.state.rider.hp).toBe(from);
    const full = weaponFixture(ID, r.rank, r.form, { modules: { rider: healing } });
    body(full, r, damage(r));
    smoke(full, r);
    expect(full.state.rider.hp).toBe(full.state.rider.maxHp);
    expect(full.slot.own['paid']).toEqual([]);
  });

  for (const base of rows.filter((x) => x.form === 'base')) {
    it(`${base.label}: a kill heals nothing`, () => {
      const { fx, from } = wounded(base);
      body(fx, base, damage(base));
      smoke(fx, base);
      expect(fx.hits.length).toBe(1);
      expect(fx.state.rider.hp).toBe(from);
    });
  }

  for (const form of ['boss', 'giant'] as const) {
    it(`on a ${form} the kill effect goes off as the smoke takes it past each boss_kill_proc_every_share of its health (D14; a giant as a boss, ENEMIES-bosses.md l.601)`, () => {
      const { fx, from } = wounded(r);
      // A boss of which one tick takes 2 / rank_cap of one step: the third tick is the first past a step.
      const perTick = 2 / settingNumber('rank_cap');
      const boss = body(fx, r, (damage(r) * smite) / (procShare * perTick), form);
      const before = Math.ceil(1 / perTick) - 1;
      for (let i = 0; i < before; i++) smoke(fx, r);
      expect(boss.hp).toBeLessThan(boss.maxHp);
      expect(fx.state.rider.hp).toBe(from);
      smoke(fx, r);
      expect(fx.state.rider.hp).toBeCloseTo(from + one);
      // A small body of the same health, hit as often, heals nothing: it has not died.
      const other = wounded(r);
      body(other.fx, r, boss.maxHp);
      for (let i = 0; i <= before; i++) smoke(other.fx, r);
      expect(other.fx.state.rider.hp).toBe(other.from);
    });

    it(`a ${form}'s death is the last of its steps, and all of them together stay under the cap`, () => {
      const { fx, from } = wounded(r);
      body(fx, r, damage(r), form);
      smoke(fx, r);
      expect(fx.state.enemies.every((e) => e.gone)).toBe(true);
      expect(fx.state.rider.hp).toBeCloseTo(from + one);
    });
  }
});
