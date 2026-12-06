// C2 of work/PHASE-2-MAP.md, for the Rime Glaive (game-plan/BALANCE-weapons.md l.511 to l.555; timing
// l.132): the `One target`, `Crowd` and `Boss in reach` columns of the plan's check for ranks 1 to 5 and
// the evolved row; the throw at the nearest, the out leg and the back leg that homes on the knight, one hit
// a leg, Chill, the Winter's Crescent's second glaive, Quiver, Fletching and Area. Every expected number is
// read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber, settingNumbers, weapons as weaponRows } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { checkRows, checkTolerance, crowdReads, forward, rowSetting, run, runWhile, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import type { Enemy } from '../../../src/sim/contract/index';

const ID = 'rime_glaive';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_glaive_cooldown_s', r);
const damage = (r: CheckRow) => rowSetting('w_glaive_damage', r);
const reach = (r: CheckRow) => rowSetting('w_glaive_throw_L', r);
const speed = (r: CheckRow) => rowSetting('w_glaive_speed_L_s', r);
const count = (r: CheckRow) => rowSetting('w_glaive_count', r);
const chills = (r: CheckRow) => rowSetting('w_glaive_chill', r) as unknown as boolean;
const second = settingNumber('w_glaive_second_throw_L_evolved');
const radius = settingNumber('w_glaive_radius_L');
const windup = settingNumber('w_glaive_windup_s');
const twice = ['out', 'back'].length;

const bossInReach = (r: CheckRow) => {
  const table = weaponRows[ID]!.tables!.find((t) => t.header.includes('Boss in reach'))!;
  return Number(table.rows[rows.indexOf(r)]!['Boss in reach']!.raw);
};

/**
 * Where a body stands `far` L ahead of the knight on his way forward (helper.ts, `forward`: the direction last
 * ridden, to the right at a run's start; GAME-PLAN-systems.md l.92) and `side` L across it: an offset from him.
 * The side his picture shows (rider.facing) is not read: no weapon reads it.
 */
const off = (fx: WeaponFixture, far: number, side = 0): [number, number] => {
  const way = forward(fx);
  return [way.x * far - way.y * side, way.y * far + way.x * side];
};
/** A still body on the facing, a share of the row's throw ahead (a share below 0 is behind), and `side` L to a side. */
function ahead(fx: WeaponFixture, r: CheckRow, share: number, side = 0, form: Enemy['form'] = 'regular'): Enemy {
  return still(fx, ...off(fx, reach(r) * share, side), form);
}

const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);

/**
 * The damage a second of whole cooldowns on `n` still bodies in the glaives' lanes: on the facing inside
 * the throw, and for the evolved row one of them behind inside the second glaive's throw.
 */
function measure(r: CheckRow, n: number, form: Enemy['form'] = 'regular'): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  const behind = count(r) > 1 && n > 1 ? 1 : 0;
  const front = n - behind;
  // The front lane's bodies stand in the near half of the throw, so the nearest of all is in front.
  for (let i = 0; i < front; i++) ahead(fx, r, (i + 1) / (front + 1) / 2, 0, form);
  if (behind > 0) still(fx, ...off(fx, -second * (1 / 2 + 1 / 4)), form);
  const span = fx.ctx.ticks(cooldown(r)) * settingNumber('rank_cap');
  run(fx, span);
  return fx.hits.reduce((s, h) => s + h.amount, 0) / (span * stepSeconds());
}

describe('the Rime Glaive against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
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

describe('the Rime Glaive: the throw, the two legs', () => {
  for (const r of rows) {
    it(`${r.label}: holds with nothing in reach; thrown at the end of the wind-up at the nearest; a lone foe takes the out pass and the back pass`, () => {
      const empty = weaponFixture(ID, r.rank, r.form);
      const far = still(empty, ...off(empty, settingNumber('aim_reach_nearest_L') + radius + radius));
      run(empty, empty.ctx.ticks(cooldown(r)));
      expect(of(empty, far).length).toBe(0);
      expect(empty.slot.own['glaives'] ?? []).toEqual([]);

      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = ahead(fx, r, 1 / 2);
      run(fx, fx.ctx.ticks(cooldown(r)));
      const mine = of(fx, foe);
      expect(mine.length).toBe(twice);
      expect(mine.every((h) => h.amount === damage(r))).toBe(true);
      // The out pass: no sooner than the wind-up, no later than the glaive's middle comes to the foe.
      const throwAt = fx.ctx.ticks(windup);
      const toFoe = (reach(r) / 2 / speed(r)) / stepSeconds();
      expect(mine[0]!.tick).toBeGreaterThanOrEqual(throwAt);
      expect(mine[0]!.tick).toBeLessThanOrEqual(throwAt + Math.ceil(toFoe));
      // The back pass: after the turn at the throw's end.
      const toTurn = (reach(r) / speed(r)) / stepSeconds();
      expect(mine[1]!.tick).toBeGreaterThanOrEqual(throwAt + Math.floor(toTurn));
      // The glaive is home and gone before the next throw (l.529).
      expect(fx.slot.own['glaives']).toEqual([]);
      // A flying body's hit: it pierces a guard and comes from the glaive's place, between the knight and the foe.
      expect(mine[0]!.pierces).toBe(true);
      expect(Math.abs(mine[0]!.from!.x - fx.state.rider.pos.x)).toBeLessThanOrEqual(Math.abs(foe.pos.x - fx.state.rider.pos.x));
    });

    it(`${r.label}: it flies its throw of ${reach(r)} L and no farther; every foe it passes is hit once a leg`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const near = ahead(fx, r, 1 / 4);
      const mid = ahead(fx, r, 1 / 2);
      const end = ahead(fx, r, 1);
      const past = ahead(fx, r, 1 + 1 / 4);
      const beside = ahead(fx, r, 1 / 2, radius + radius);
      run(fx, fx.ctx.ticks(cooldown(r)));
      for (const e of [near, mid, end]) expect(of(fx, e).length).toBe(twice);
      expect(of(fx, past).length).toBe(0);
      expect(of(fx, beside).length).toBe(0);
    });

    it(`${r.label}: ${chills(r) ? 'every hit lays a stack of Chill' : 'no Chill'}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = ahead(fx, r, 1 / 2);
      runWhile(fx, () => fx.hits.length === 0);
      const stacks = ((foe.status['chill'] as unknown[] | undefined) ?? []).length;
      expect(stacks).toBe(chills(r) ? fx.hits.length : 0);
    });

    it(`${r.label}: a foe behind the knight is ${count(r) > 1 ? `hit by the second glaive inside its throw of ${second} L and not past it` : 'not hit'}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const front = ahead(fx, r, 1 / 4);
      const back = still(fx, ...off(fx, -second * (1 / 2)));
      const farBack = still(fx, ...off(fx, -(second + (reach(r) - second) / 2 + radius)));
      run(fx, fx.ctx.ticks(cooldown(r)));
      expect(of(fx, front).length).toBe(twice);
      expect(of(fx, back).length).toBe(count(r) > 1 ? twice : 0);
      expect(of(fx, farBack).length).toBe(0);
    });
  }

  it('the back leg homes on the knight where he is: a foe between the turn and his new place is hit on the way back only', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const aimed = ahead(fx, r, 1 / 2);
      // The knight rides a throw's length to his side once the glaive is in the air; the way back from the
      // turn to him passes midway between the two.
      const onWayBack = ahead(fx, r, 1 / 2, reach(r) / 2);
      run(fx, fx.ctx.ticks(windup) + 1);
      fx.state.rider.pos.y += reach(r);
      run(fx, fx.ctx.ticks(cooldown(r)) - fx.ctx.ticks(windup) - 1);
      expect(of(fx, aimed).length).toBe(1);
      expect(of(fx, onWayBack).length).toBe(1);
      expect(of(fx, onWayBack)[0]!.tick).toBeGreaterThan(of(fx, aimed)[0]!.tick);
      // Home: no glaive of the row is left in the air.
      expect(fx.slot.own['glaives']).toEqual([]);
    }
  });
});

describe('the Rime Glaive and the build', () => {
  const quiver = (fx: WeaponFixture, extra: number) => {
    const share = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;
    fx.state.build.derived.extraCount = extra;
    fx.state.build.derived.more['quiverHitShare'] = share;
    return share;
  };

  it('Quiver: an extra glaive flies at the next nearest, at Quiver\'s share, and hits a foe once a throw', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const share = quiver(fx, 1);
      const nearest = ahead(fx, r, 1 / 4);
      // The next nearest stands to the knight's side, off both lanes of the row's own glaives.
      const next = still(fx, 0, reach(r) / 2);
      run(fx, fx.ctx.ticks(cooldown(r)));
      expect(of(fx, nearest).map((h) => h.amount)).toEqual([damage(r), damage(r)]);
      expect(of(fx, next).length).toBe(settingNumber('quiver_extra_same_target_cap'));
      expect(of(fx, next)[0]!.amount).toBeCloseTo(damage(r) * share);
    }
  });

  it('Quiver on a lone foe: the spare glaives fly at it too, and together add quiver_extra_same_target_cap hits a throw', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const share = quiver(fx, settingNumber('extra_projectile_cap'));
      const foe = ahead(fx, r, 1 / 2);
      run(fx, fx.ctx.ticks(cooldown(r)));
      const mine = of(fx, foe).map((h) => h.amount).sort((a, b) => a - b);
      expect(mine.length).toBe(twice + settingNumber('quiver_extra_same_target_cap'));
      expect(mine[0]).toBeCloseTo(damage(r) * share);
      expect(mine.at(-1)).toBe(damage(r));
      // Every glaive of the throw flew: the row's and Quiver's.
      expect(fx.slot.own['glaives']).toEqual([]);
    }
  });

  it('Fletching: a faster glaive flies the same throw and is home sooner', () => {
    for (const r of rows) {
      const last = (mult: number) => {
        const fx = weaponFixture(ID, r.rank, r.form);
        fx.state.build.derived.flightSpeedMult = mult;
        const foe = ahead(fx, r, 1 / 2);
        const past = ahead(fx, r, 1 + 1 / 4);
        run(fx, fx.ctx.ticks(cooldown(r)));
        expect(of(fx, foe).length).toBe(twice);
        expect(of(fx, past).length).toBe(0);
        return of(fx, foe).at(-1)!.tick;
      };
      expect(last(settingNumber('projectile_speed_mult_cap'))).toBeLessThan(last(1));
    }
  });

  it('Area: a larger glaive reaches a foe beside its path; the throw is no longer', () => {
    for (const r of rows) {
      const area = settingNumber('area_mult_cap');
      const hitBeside = (mult: number) => {
        const fx = weaponFixture(ID, r.rank, r.form);
        fx.state.build.derived.areaMult = mult;
        ahead(fx, r, 1 / 4);
        const beside = ahead(fx, r, 1 / 2, radius * (1 + area) / 2);
        const past = ahead(fx, r, 1 + 1 / 4);
        run(fx, fx.ctx.ticks(cooldown(r)));
        expect(of(fx, past).length).toBe(0);
        return of(fx, beside).length;
      };
      expect(hitBeside(1)).toBe(0);
      expect(hitBeside(area)).toBe(twice);
    }
  });
});
