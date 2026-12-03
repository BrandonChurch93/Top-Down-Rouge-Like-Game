// S3 of work/PHASE-1-MAP.md, 3.8, for the Spiked Flail: the `One target` and `Crowd` columns of the plan's
// check for ranks 1 to 5 and the evolved row; one hit a pass; Rot. Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { checkRows, checkTolerance, crowdReads, liftMarks, rowSetting, run, settled, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'spiked_flail';
const rows = checkRows(ID);
const period = (r: CheckRow) => rowSetting('w_flail_period_s', r);

/** `n` foes on the ball's circle, evenly round the knight. */
function ring(fx: WeaponFixture, r: CheckRow, n: number): void {
  const chain = rowSetting('w_flail_chain_L', r);
  for (let i = 0; i < n; i++) still(fx, Math.cos(((i + 1) * TURN) / (n + 1)) * chain, Math.sin(((i + 1) * TURN) / (n + 1)) * chain);
}

function measure(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  ring(fx, r, n);
  return settled(fx, period(r), liftMarks);
}

describe('the Spiked Flail against the plan\'s check (check_weapons.py)', () => {
  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Spiked Flail: passes and Rot', () => {
  for (const r of rows) {
    it(`${r.label}: one circle hits a foe on the chain once for each ball`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      ring(fx, r, 1);
      // A circle counted from after the first: the ball starts where the weapon was taken.
      run(fx, fx.ctx.ticks(period(r)), liftMarks);
      const before = fx.hits.length;
      run(fx, fx.ctx.ticks(period(r)), liftMarks);
      expect(fx.hits.length - before).toBe(rowSetting('w_flail_balls', r));
    });
  }

  it('a hit lays Rot, and the next hit on the marked foe is raised by it', () => {
    for (const r of [rows[0]!, rows.at(-1)!]) {
      const fx = weaponFixture(ID, r.rank, r.form);
      ring(fx, r, 1);
      run(fx, fx.ctx.ticks(period(r)) * 2);
      const bonus = r.form === 'evolved' ? settingNumber('w_flail_rot_bonus_evolved') : settingNumber('status_rot_damage_taken');
      expect(fx.hits[0]!.amount).toBe(rowSetting('w_flail_damage', r));
      expect(fx.hits.at(-1)!.amount).toBeCloseTo(rowSetting('w_flail_damage', r) * (1 + bonus));
    }
  });
});
