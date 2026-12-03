// S3 of work/PHASE-1-MAP.md, 3.8, for the starter Greatsword: on a still target and on a crowd it reads the
// `One target` and `Crowd` columns of the plan's check for ranks 1 to 5 and the evolved row; a foe takes at
// most one side cut in one attack (LR82). Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber, settingNumbers, settings } from '../../../src/data/index';
import { DEG, LEFT } from '../../../src/sim/weapons/frame';
import { checkRows, checkTolerance, dps, impliedCrowd, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'greatsword';
const rows = checkRows(ID);
const rowOf = (name: 'w_greatsword_cooldown_s' | 'w_greatsword_arc_deg' | 'w_greatsword_radius_L' | 'w_greatsword_damage', r: CheckRow) =>
  r.form === 'evolved' ? settingNumber(`${name}_evolved`) : settingNumbers(name)[r.rank - 1]!;

/** The cuts one foe can take in one attack: one side cut (LR82), and the circle where the row has it. */
const circleOf = (r: CheckRow) => (r.form === 'evolved' && settings['w_greatsword_circle_cut_evolved'].value === true ? 1 : 0);

/**
 * How near the One target column is read. The check counts Bleed as an unbroken flow (check_weapons.py
 * l.87); the rules pay it in ticks of status_dot_tick_s for each stack (BALANCE-build.md l.85), so a stack
 * replaced at the full count loses the part of a tick it had not reached. The bound is one tick of each cut
 * of an attack, a period, and one unit of the last digit the check prints.
 */
function near(r: CheckRow): number {
  const tick = settingNumber('status_bleed_dps_share') * rowOf('w_greatsword_damage', r) * settingNumber('status_dot_tick_s');
  return r.unit + ((1 + circleOf(r)) * tick) / rowOf('w_greatsword_cooldown_s', r);
}

/** Whole attacks enough for the Bleed to stand at its steady count, and as many again to measure. */
function settled(fx: WeaponFixture, r: CheckRow): number {
  const period = fx.ctx.ticks(rowOf('w_greatsword_cooldown_s', r));
  const dot = fx.ctx.ticks(settingNumber('status_dot_tick_s'));
  run(fx, period * dot);
  return dps(fx, period * dot);
}

/** `n` still foes in a fan over the two side cuts, at half the reach. */
function fan(fx: WeaponFixture, r: CheckRow, n: number): void {
  const reach = rowOf('w_greatsword_radius_L', r) / 2;
  const half = (rowOf('w_greatsword_arc_deg', r) - settingNumber('w_greatsword_overlap_deg') / 2) * DEG;
  for (let i = 0; i < n; i++) {
    const a = -half + ((i + 1) * 2 * half) / (n + 1);
    still(fx, Math.cos(a) * reach, Math.sin(a) * reach);
  }
}

describe('the Greatsword against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.map((r) => r.rank)).toEqual([...settingNumbers('w_greatsword_damage').map((_, i) => i + 1), settingNumber('rank_cap')]);
    expect(rows.at(-1)!.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      still(fx, rowOf('w_greatsword_radius_L', r) / 2, 0);
      expect(Math.abs(settled(fx, r) - r.one)).toBeLessThanOrEqual(near(r));
    });

    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      // PICK (game-plan/model/check_weapons.py l.82 to l.91): the model's crowd is no whole count of foes.
      // The crowd the row implies is Crowd over One target; the two whole crowds either side of it are run
      // and read between, and held to the check's own tolerance.
      const { low, high, share } = impliedCrowd(r);
      const got = [low, high].map((n) => {
        const fx = weaponFixture(ID, r.rank, r.form);
        fan(fx, r, n);
        return settled(fx, r);
      });
      const read = got[0]! + (got[1]! - got[0]!) * share;
      expect(Math.abs(read - r.crowd) / r.crowd).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Greatsword\'s side cut (LR82)', () => {
  for (const r of rows) {
    it(`${r.label}: a foe in reach of both side cuts takes one side cut in one attack`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // Dead ahead: inside the overlap of the two cuts.
      const foe = still(fx, rowOf('w_greatsword_radius_L', r) / 2, 0);
      run(fx, fx.ctx.ticks(rowOf('w_greatsword_cooldown_s', r)));
      const direct = fx.hits.filter((h) => h.enemyId === foe.id && h.amount === rowOf('w_greatsword_damage', r));
      // One side cut; the evolved form's circle is a hit of its own.
      const circle = circleOf(r);
      expect(direct.length).toBe(1 + circle);
      expect(fx.state.stats.damageByWeapon[ID]).toBeGreaterThan(0);
    });
  }

  it('the left cut comes first, then the right: a foe on each side is hit in that order', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const reach = rowOf('w_greatsword_radius_L', r) / 2;
    const side = (rowOf('w_greatsword_arc_deg', r) / 2) * DEG;
    // The knight faces +x on a ground whose y grows down the screen: his left hand is the side of the
    // lesser y, a turn against the clock (BALANCE-weapons.md l.120, l.124; ground.test.ts measures it).
    const a = still(fx, Math.cos(side * LEFT) * reach, Math.sin(side * LEFT) * reach);
    const b = still(fx, Math.cos(-side * LEFT) * reach, Math.sin(-side * LEFT) * reach);
    expect(a.pos.y).toBeLessThan(b.pos.y);
    run(fx, fx.ctx.ticks(rowOf('w_greatsword_cooldown_s', r)));
    const first = fx.hits.filter((h) => h.amount === rowOf('w_greatsword_damage', r));
    expect(first.length).toBe(settingNumber('w_greatsword_cuts'));
    expect(first.map((h) => h.enemyId)).toEqual([a.id, b.id]);
    expect(first[0]!.tick).toBeLessThan(first[1]!.tick);
    // Each landed cut lays its Bleed.
    expect((a.status['bleed'] as unknown[]).length).toBe(settingNumber('w_greatsword_bleed_stacks_per_hit'));
  });
});
