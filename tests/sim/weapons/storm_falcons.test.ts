// C2 of work/PHASE-2-MAP.md, for the Storm Falcons (game-plan/BALANCE-weapons.md l.751 to l.797; timing
// l.137): the `One target`, `Crowd` and `Boss in reach` columns of the plan's check for ranks 1 to 5 and the
// evolved row; the hold, the dives spread across the dive cooldown, the Strongest aim, the most falcons a
// foe takes a round, the strike circle, Shock, the Storm Eagles' lightning, Quiver, Area and Attack speed.
// Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber, settingNumbers, weapons as weaponRows } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { checkRows, checkTolerance, crowdReads, forward, liftMarks, rowSetting, run, runWhile, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import type { Enemy } from '../../../src/sim/contract/index';

const ID = 'storm_falcons';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const period = (r: CheckRow) => rowSetting('w_falcons_dive_s', r);
const damage = (r: CheckRow) => rowSetting('w_falcons_damage', r);
const count = (r: CheckRow) => rowSetting('w_falcons_count', r);
const shocks = (r: CheckRow) => rowSetting('w_falcons_shock', r) as unknown as boolean;
const bolt = (r: CheckRow) => (r.form === 'evolved' ? settingNumber('w_falcons_bolt_share_evolved') : 0);
const boltRadius = settingNumber('w_falcons_bolt_radius_L_evolved');
const orbit = settingNumber('w_falcons_orbit_L');
const strike = settingNumber('w_falcons_strike_radius_L');
const most = settingNumber('w_falcons_max_per_target');
const windup = settingNumber('w_falcons_windup_s');
const speed = settingNumber('w_falcons_dive_speed_L_s');
const reach = settingNumber('aim_reach_strongest_L');
const shock = 1 + settingNumber('status_shock_bonus');
const rounds = settingNumber('rank_cap');

const bossInReach = (r: CheckRow) => {
  const table = weaponRows[ID]!.tables!.find((t) => t.header.includes('Boss in reach'))!;
  return Number(table.rows[rows.indexOf(r)]!['Boss in reach']!.raw);
};

const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
/** A still body beside the knight, inside the falcons' circle, `side` L off the facing's line. */
/**
 * Where a body stands `far` L ahead of the knight on his way forward (helper.ts, `forward`: the direction last
 * ridden, to the right at a run's start; GAME-PLAN-systems.md l.92) and `side` L across it: an offset from him.
 * The side his picture shows (rider.facing) is not read: no weapon reads it.
 */
const off = (fx: WeaponFixture, far: number, side = 0): [number, number] => {
  const way = forward(fx);
  return [way.x * far - way.y * side, way.y * far + way.x * side];
};
const close = (fx: WeaponFixture, side = 0, form: Enemy['form'] = 'regular') => still(fx, ...off(fx, orbit / 2, side), form);
/** The ticks on which a dive started: the weapon counts each as an attack. */
function starts(fx: WeaponFixture, ticks: number, each?: () => void): number[] {
  const list: number[] = [];
  let seen = 0;
  for (let i = 0; i < ticks; i++) {
    each?.();
    run(fx, 1, liftMarks);
    const now = (fx.slot.own['attackNo'] as number | undefined) ?? 0;
    if (now > seen) list.push(fx.state.clock.tick - 1);
    seen = now;
  }
  return list;
}

/** The damage a second of whole rounds on `n` still bodies packed inside one strike circle. */
function measure(r: CheckRow, n: number, form: Enemy['form'] = 'regular'): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  for (let i = 0; i < n; i++) close(fx, (i * strike) / 2, form);
  const span = fx.ctx.ticks(period(r)) * rounds;
  // The check's columns count no Shock (BALANCE-weapons.md l.57): the marks are lifted before each tick.
  run(fx, span, liftMarks);
  return fx.hits.reduce((s, h) => s + h.amount, 0) / (span * stepSeconds());
}

describe('the Storm Falcons against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(rounds + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a boss in reach takes the Boss in reach column, ${bossInReach(r)}`, () => {
      expect(Math.abs(measure(r, 1, 'boss') - bossInReach(r))).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Storm Falcons: the hold, the dives, the aim', () => {
  for (const r of rows) {
    it(`${r.label}: holds with nothing in reach and dives on the first tick a foe is; the dive rises ${windup} s, flies, and strikes`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const far = still(fx, ...off(fx, reach + strike + strike));
      expect(starts(fx, fx.ctx.ticks(period(r))).length).toBe(0);
      expect(of(fx, far).length).toBe(0);
      const entered = fx.state.clock.tick;
      const foe = close(fx);
      expect(starts(fx, fx.ctx.ticks(period(r)))[0]).toBe(entered);
      const first = of(fx, foe)[0]!;
      expect(first.amount).toBe(damage(r));
      // No sooner than the rise; no later than a flight from the far side of the circle.
      expect(first.tick).toBeGreaterThanOrEqual(entered + fx.ctx.ticks(windup));
      expect(first.tick).toBeLessThanOrEqual(entered + fx.ctx.ticks(windup) + Math.ceil(((orbit + orbit) / speed) / stepSeconds()));
      // A flying body's hit: from the falcon's place, with no pierce.
      expect(first.from).toBeDefined();
      expect(first.pierces ?? false).toBe(false);
    });

    it(`${r.label}: each of the ${count(r)} falcon(s) dives once every ${period(r)} s, the dives spread evenly across it`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = close(fx);
      const p = fx.ctx.ticks(period(r));
      const at = starts(fx, p * rounds);
      const want: number[] = [];
      for (let round = 0; round < rounds; round++) for (let k = 0; k < count(r); k++) want.push(round * p + Math.floor((k * p) / count(r)));
      expect(at).toEqual(want);
      // Every dive lands on the one target: it is the only one, so it takes every falcon of the round.
      expect(of(fx, foe).filter((h) => h.amount === damage(r)).length).toBe(rounds * count(r));
    });

    it(`${r.label}: a foe inside the strike circle of ${strike} L round the target is hit too; one outside it is not`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const target = close(fx);
      const beside = close(fx, strike / 2);
      const out = close(fx, boltRadius + strike);
      // The target is the strongest: the others have less health left.
      beside.hp = target.hp / 2;
      out.hp = target.hp / 2 / 2;
      run(fx, fx.ctx.ticks(period(r)) / count(r) - 1, liftMarks);
      expect(of(fx, target).filter((h) => h.amount === damage(r)).length).toBe(1);
      expect(of(fx, beside).filter((h) => h.amount === damage(r)).length).toBe(1);
      expect(of(fx, out).length).toBe(0);
    });

    it(`${r.label}: ${shocks(r) ? 'a dive lays a Shock charge and the next dive on that body spends it' : 'no Shock'}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = close(fx);
      runWhile(fx, () => fx.hits.length === 0);
      expect(foe.status['shock'] !== undefined).toBe(shocks(r));
      // A dive's own lightning does not spend the dive's charge.
      expect(fx.hits.map((h) => h.amount)).toEqual(bolt(r) > 0 ? [damage(r), damage(r) * bolt(r)] : [damage(r)]);
      run(fx, fx.ctx.ticks(period(r)));
      const second = of(fx, foe).filter((h) => h.tick > fx.hits[0]!.tick)[0]!;
      expect(second.amount).toBeCloseTo(shocks(r) ? damage(r) * shock : damage(r));
    });
  }

  it('Strongest: an elite, a giant or a boss is chosen before any ordinary foe, whatever their health', () => {
    for (const form of ['elite', 'giant', 'boss'] as const) {
      const r = rows[0]!;
      const fx = weaponFixture(ID, r.rank, r.form);
      const ordinary = close(fx);
      const big = still(fx, ...off(fx, -(reach / 2)), form);
      big.hp = ordinary.hp / 2;
      run(fx, fx.ctx.ticks(period(r)) * rounds);
      expect(of(fx, big).length).toBe(rounds);
      expect(of(fx, ordinary).length).toBe(0);
    }
  });

  it('Strongest: of the ordinary foes the one with the most health left; ties to the nearer', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const weak = close(fx);
    const strong = still(fx, ...off(fx, -(reach / 2)));
    weak.hp = strong.hp / 2;
    run(fx, fx.ctx.ticks(period(r)) * rounds);
    expect(of(fx, strong).length).toBe(rounds);
    expect(of(fx, weak).length).toBe(0);

    // A tie of health goes to the nearer, though the farther is the older: the first dive (the next finds the
    // body just hit the weaker).
    const tie = weaponFixture(ID, r.rank, r.form);
    const farther = still(tie, ...off(tie, -(reach / 2)));
    const nearer = close(tie);
    run(tie, tie.ctx.ticks(period(r)));
    expect(of(tie, nearer).length).toBe(1);
    expect(of(tie, farther).length).toBe(0);
  });

  for (const r of rows.filter((x) => count(x) > most)) {
    it(`${r.label}: an ordinary foe takes at most ${most} falcons a round when another is in reach; a big one takes them all`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const strong = close(fx);
      // The other stands as near on the knight's other side, past the strike and the lightning of the first.
      const other = still(fx, ...off(fx, -orbit / 2));
      expect(orbit).toBeGreaterThan(boltRadius);
      other.hp = strong.hp / 2;
      run(fx, fx.ctx.ticks(period(r)) * rounds, liftMarks);
      const dives = (e: Enemy) => of(fx, e).filter((h) => h.amount === damage(r)).length;
      expect(dives(strong)).toBe(rounds * most);
      expect(dives(other)).toBe(rounds * (count(r) - most));

      const withElite = weaponFixture(ID, r.rank, r.form);
      const elite = close(withElite, 0, 'elite');
      const ordinary = still(withElite, ...off(withElite, -orbit / 2));
      run(withElite, withElite.ctx.ticks(period(r)) * rounds, liftMarks);
      expect(of(withElite, elite).filter((h) => h.amount === damage(r)).length).toBe(rounds * count(r));
      expect(of(withElite, ordinary).length).toBe(0);
    });
  }

  it('a dive follows a target that moves, and strikes where a target that is gone last stood', () => {
    for (const r of rows) {
      const moving = weaponFixture(ID, r.rank, r.form);
      const runner = still(moving, ...off(moving, reach / 2));
      const stood = runner.pos.y;
      while (moving.hits.length === 0 && moving.state.clock.tick < moving.ctx.ticks(period(r))) {
        runner.pos.y += moving.state.build.derived.mountSpeed * stepSeconds();
        run(moving, 1);
      }
      // Hit where it is now, well away from where it stood when the dive began.
      expect(of(moving, runner)[0]!.amount).toBe(damage(r));
      expect(runner.pos.y - stood).toBeGreaterThan(strike + strike);

      const fx = weaponFixture(ID, r.rank, r.form);
      const target = close(fx);
      const beside = close(fx, strike / 2);
      beside.hp = target.hp / 2;
      run(fx, 1);
      target.gone = true;
      // No new dive is counted here: the one in the air lands on the place its target stood.
      run(fx, fx.ctx.ticks(windup) + Math.ceil(((orbit + orbit) / speed) / stepSeconds()));
      expect(of(fx, target).length).toBe(0);
      expect(of(fx, beside).filter((h) => h.amount === damage(r)).length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('the Storm Eagles: lightning', () => {
  const r = evolved;

  it(`each dive calls lightning for w_falcons_bolt_share_evolved of the dive's damage on every foe within ${boltRadius} L of the target`, () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const target = close(fx);
    const near = close(fx, (strike + boltRadius) / 2);
    const out = close(fx, boltRadius + strike);
    near.hp = target.hp / 2;
    out.hp = target.hp / 2 / 2;
    run(fx, fx.ctx.ticks(period(r)) / count(r) - 1);
    expect(of(fx, target).map((h) => h.amount)).toEqual([damage(r), damage(r) * bolt(r)]);
    expect(of(fx, near).map((h) => h.amount)).toEqual([damage(r) * bolt(r)]);
    expect(of(fx, out).length).toBe(0);
    // The dive comes from the falcon's place; the lightning has no place on the ground.
    expect(of(fx, target)[0]!.from).toBeDefined();
    expect(of(fx, target)[1]!.from).toBeUndefined();
    expect(of(fx, near)[0]!.from).toBeUndefined();
    // The lightning lays the row's Shock on a foe it alone hits.
    expect(near.status['shock'] !== undefined).toBe(true);
  });

  it('the base rows call none', () => {
    for (const base of rows.filter((x) => x.form === 'base')) {
      const fx = weaponFixture(ID, base.rank, base.form);
      const target = close(fx);
      const near = close(fx, (strike + boltRadius) / 2);
      near.hp = target.hp / 2;
      run(fx, fx.ctx.ticks(period(base)) / count(base) - 1, liftMarks);
      expect(of(fx, target).map((h) => h.amount)).toEqual([damage(base)]);
      expect(of(fx, near).length).toBe(0);
    }
  });
});

describe('the Storm Falcons and the build', () => {
  it('Quiver adds falcons to the round, at Quiver\'s share; on a lone body they add quiver_extra_same_target_cap hits a round and call no lightning', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const extra = settingNumber('extra_projectile_cap');
      const share = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;
      fx.state.build.derived.extraCount = extra;
      fx.state.build.derived.more['quiverHitShare'] = share;
      const foe = close(fx);
      const p = fx.ctx.ticks(period(r));
      const all = count(r) + extra;
      const at = starts(fx, p * rounds);
      const want: number[] = [];
      for (let round = 0; round < rounds; round++) for (let k = 0; k < all; k++) want.push(round * p + Math.floor((k * p) / all));
      expect(at).toEqual(want);
      const mine = of(fx, foe);
      expect(mine.filter((h) => h.amount === damage(r)).length).toBe(rounds * count(r));
      expect(mine.filter((h) => Math.abs(h.amount - damage(r) * share) <= damage(r) / PERCENT / PERCENT).length).toBe(rounds * settingNumber('quiver_extra_same_target_cap'));
      // The lightning is the row's falcons' alone.
      expect(mine.length).toBe(rounds * (count(r) * (bolt(r) > 0 ? 1 + 1 : 1) + settingNumber('quiver_extra_same_target_cap')));
    }
  });

  it('Area sizes the strike circle and the lightning', () => {
    const area = settingNumber('area_mult_cap');
    for (const r of rows) {
      const beside = (mult: number, side: number) => {
        const fx = weaponFixture(ID, r.rank, r.form);
        fx.state.build.derived.areaMult = mult;
        const target = close(fx);
        const foe = close(fx, side);
        foe.hp = target.hp / 2;
        run(fx, fx.ctx.ticks(period(r)) / count(r) - 1, liftMarks);
        return of(fx, foe).map((h) => h.amount);
      };
      const justOut = (strike * (1 + area)) / 2;
      expect(beside(1, justOut).includes(damage(r))).toBe(false);
      expect(beside(area, justOut).includes(damage(r))).toBe(true);
      if (bolt(r) > 0) {
        const pastBolt = (boltRadius * (1 + area)) / 2;
        expect(beside(1, pastBolt).length).toBe(0);
        expect(beside(area, pastBolt)).toEqual([damage(r) * bolt(r)]);
      }
    }
  });

  it('Attack speed shortens the dive cooldown', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const rate = 1 + settingNumber('up_attack_speed');
      fx.state.build.derived.attackRateMult = rate;
      close(fx);
      const p = fx.ctx.ticks(period(r) / rate);
      expect(p).toBeLessThan(fx.ctx.ticks(period(r)));
      expect(starts(fx, p * rounds).length).toBe(rounds * count(r));
    }
  });
});
