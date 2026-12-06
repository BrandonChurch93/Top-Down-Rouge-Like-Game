// C2 of work/PHASE-2-MAP.md, for Saint's Ray (game-plan/BALANCE-weapons.md l.843 to l.886; timing l.139):
// the `One target`, `Crowd` and `Boss in reach` columns of the plan's check for ranks 1 to 5 and the evolved
// row; the beam on the facing, its clockwise turn, its fixed start, one hit a pass, its length and its
// cap, Smite, the Eye of Dawn's two beams. Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber, weapons as weaponRows } from '../../../src/data/index';
import { rightOf, stepSeconds } from '../../../src/sim/contract/index';
import { TURN, facingAngle } from '../../../src/sim/weapons/frame';
import { checkRows, checkTolerance, crowdReads, forward, ridden, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import type { Enemy } from '../../../src/sim/contract/index';

const ID = 'saints_ray';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_ray_cooldown_s', r);
const damage = (r: CheckRow) => rowSetting('w_ray_damage', r);
const sweep = (r: CheckRow) => rowSetting('w_ray_sweep_s', r);
const length = (r: CheckRow) => rowSetting('w_ray_length_L', r);
const beams = (r: CheckRow) => rowSetting('w_ray_beams', r);
const smites = (r: CheckRow) => rowSetting('w_ray_smite', r) as unknown as boolean;
const windup = settingNumber('w_ray_windup_s');
const smite = 1 + settingNumber('status_smite_bonus');

const bossInReach = (r: CheckRow) => {
  const table = weaponRows[ID]!.tables!.find((t) => t.header.includes('Boss in reach'))!;
  return Number(table.rows[rows.indexOf(r)]!['Boss in reach']!.raw);
};

/** A still body at a share of the beam's length from the knight, at a turn clockwise from the facing. */
function at(fx: WeaponFixture, r: CheckRow, share: number, turn: number, form: Enemy['form'] = 'regular'): Enemy {
  // Clockwise is the way the contract's rightOf turns a facing.
  const a = facingAngle(fx.state) + Math.sign(rightOf(0)) * turn * TURN;
  return still(fx, cos(a) * length(r) * share, sin(a) * length(r) * share, form);
}

/** The damage a second of whole cooldowns on `n` still bodies spread round the knight inside the beam's length. */
function measure(r: CheckRow, n: number, form: Enemy['form'] = 'regular'): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  for (let i = 0; i < n; i++) at(fx, r, 1 / 2, (i + 1 / 2) / n, form);
  const span = fx.ctx.ticks(cooldown(r)) * settingNumber('rank_cap');
  run(fx, span);
  return fx.hits.reduce((s, h) => s + h.amount, 0) / (span * stepSeconds());
}

describe('Saint\'s Ray against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a boss in reach takes the Boss in reach column, ${bossInReach(r)}${smites(r) ? ', Smite on it' : ''}`, () => {
      expect(Math.abs(measure(r, 1, 'boss') - bossInReach(r))).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('Saint\'s Ray: the beam, its turn, its pass', () => {
  for (const r of rows) {
    it(`${r.label}: fires on every cooldown; the beam appears on the facing at the end of the wind-up and hits a foe there at once`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const ahead = at(fx, r, 1 / 2, 0);
      run(fx, fx.ctx.ticks(cooldown(r)));
      const mine = fx.hits.filter((h) => h.enemyId === ahead.id);
      expect(mine[0]!.tick).toBe(fx.ctx.ticks(windup));
      expect(mine[0]!.amount).toBe(damage(r));
      // One hit a pass a beam: a foe on the facing is passed once by each beam of the cast.
      expect(mine.length).toBe(beams(r));
    });

    it(`${r.label}: the beam turns clockwise, a full circle in ${sweep(r)} s: a foe a quarter turn clockwise is hit a quarter of the sweep in, one three quarters round three quarters in`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const first = at(fx, r, 1 / 2, 1 / 4);
      const last = at(fx, r, 1 / 2, 3 / 4);
      run(fx, fx.ctx.ticks(cooldown(r)));
      const whenHit = (e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id).map((h) => h.tick - fx.ctx.ticks(windup));
      const turn = fx.ctx.ticks(sweep(r));
      // The beam has a width and the body a size: it is met no later than the beam's middle line comes to it,
      // and no sooner than a twelfth of a turn before.
      const near = (tick: number, share: number) => tick <= turn * share && tick >= turn * (share - 1 / 12);
      if (beams(r) === 1) {
        expect(whenHit(first).length).toBe(1);
        expect(near(whenHit(first)[0]!, 1 / 4)).toBe(true);
        expect(near(whenHit(last)[0]!, 3 / 4)).toBe(true);
      } else {
        // Two beams opposite each other: each foe is hit twice a cooldown, half a turn apart.
        expect(whenHit(first).length).toBe(beams(r));
        expect(near(whenHit(first)[0]!, 1 / 4)).toBe(true);
        expect(near(whenHit(first)[1]!, 3 / 4)).toBe(true);
        expect(near(whenHit(last)[0]!, 1 / 4)).toBe(true);
        expect(near(whenHit(last)[1]!, 3 / 4)).toBe(true);
      }
    });

    it(`${r.label}: a foe past the beam's length of ${length(r)} L is not hit; the beam rests after its circle`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const far = at(fx, r, 2, 1 / 2);
      const near = at(fx, r, 1 / 2, 1 / 2);
      run(fx, fx.ctx.ticks(cooldown(r)));
      expect(fx.hits.some((h) => h.enemyId === far.id)).toBe(false);
      expect(fx.hits.filter((h) => h.enemyId === near.id).length).toBe(beams(r));
      // Nothing lands between the end of the circle and the next cast.
      const end = fx.ctx.ticks(windup) + fx.ctx.ticks(sweep(r));
      expect(fx.hits.every((h) => h.tick <= end)).toBe(true);
    });
  }

  it('the start angle is fixed when the beam appears: a knight who turns about does not turn the beam', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const quarter = at(fx, r, 1 / 2, 1 / 4);
    run(fx, fx.ctx.ticks(windup) + 1);
    const was = forward(fx);
    ridden(fx, -was.x, -was.y);
    run(fx, fx.ctx.ticks(cooldown(r)) - fx.ctx.ticks(windup) - 1);
    const mine = fx.hits.filter((h) => h.enemyId === quarter.id);
    expect(mine.length).toBe(1);
    expect(mine[0]!.tick - fx.ctx.ticks(windup)).toBeLessThanOrEqual(fx.ctx.ticks(sweep(r)) / 4);
  });

  it('Smite acts on a boss and not on an ordinary foe', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const boss = at(fx, r, 1 / 2, 1 / 4, 'boss');
      const foe = at(fx, r, 1 / 2, 3 / 4);
      run(fx, fx.ctx.ticks(cooldown(r)));
      expect(fx.hits.find((h) => h.enemyId === foe.id)!.amount).toBe(damage(r));
      expect(fx.hits.find((h) => h.enemyId === boss.id)!.amount).toBe(smites(r) ? damage(r) * smite : damage(r));
    }
  });

  it('Area lengthens the beam, never past w_ray_length_cap_L', () => {
    const r = evolved;
    const cap = settingNumber('w_ray_length_cap_L');
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.areaMult = settingNumber('area_mult_cap');
    // With the most Area the beam would reach past its cap: a foe just inside the cap is hit, one past it is not.
    expect(length(r) * settingNumber('area_mult_cap')).toBeGreaterThan(cap);
    const inside = at(fx, r, (cap + length(r)) / 2 / length(r), 1 / 4);
    const past = at(fx, r, (cap + cap) / length(r), 1 / 4);
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect(fx.hits.some((h) => h.enemyId === inside.id)).toBe(true);
    expect(fx.hits.some((h) => h.enemyId === past.id)).toBe(false);
    // Without Area the foe past the row's own length is not reached.
    const plain = weaponFixture(ID, r.rank, r.form);
    const out = at(plain, r, (cap + length(r)) / 2 / length(r), 1 / 4);
    run(plain, plain.ctx.ticks(cooldown(r)));
    expect(plain.hits.some((h) => h.enemyId === out.id)).toBe(false);
  });
});
