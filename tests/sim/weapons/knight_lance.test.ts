// S3 of work/PHASE-1-MAP.md, 3.8, for the Knight's Lance: the `One target` and `Crowd` columns of the plan's
// check for ranks 1 to 5 and the evolved row, the jab's pierce, the couch. Every expected number is read
// from the data or from the plan's check.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { BED_VIEW, checkRows, checkTolerance, closerViews, crowdReads, readPlan, rideStraight, rowSetting, run, settled, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'knight_lance';
const rows = checkRows(ID);
const cooldown = (r: CheckRow) => rowSetting('w_lance_cooldown_s', r);

/**
 * The share of attacks the check takes as couched: exp(-couch time / the model's time), read from the
 * script's own line (check_weapons.py, ev_lance): a model assumption, UNKNOWN until play (WPN l.223).
 */
function couchedShare(r: CheckRow): number {
  const m = /u, ub = math\.exp\(-x\["couch_s"\] \/ ([\d.]+)\)/.exec(readPlan('model/check_weapons.py'));
  if (!m) throw new Error('check_weapons.py: ev_lance gives no couched share');
  return Math.exp(-rowSetting('w_lance_couch_s', r) / Number(m[1]));
}

/** `n` foes down the lane, all inside the jab's reach. */
function lane(fx: WeaponFixture, r: CheckRow, n: number): void {
  const reach = rowSetting('w_lance_jab_length_L', r);
  for (let i = 0; i < n; i++) still(fx, ((i + 1) * reach) / (n + 1), 0);
}

/** The check's blend: the knight standing (every attack a jab) and riding straight (every attack couched). */
function blended(r: CheckRow, n: number): number {
  const jab = weaponFixture(ID, r.rank, r.form);
  lane(jab, r, n);
  const couched = weaponFixture(ID, r.rank, r.form);
  lane(couched, r, n);
  const u = couchedShare(r);
  return (1 - u) * settled(jab, cooldown(r)) + u * settled(couched, cooldown(r), rideStraight);
}

describe('the Knight\'s Lance against the plan\'s check (check_weapons.py)', () => {
  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      expect(Math.abs(blended(r, 1) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => blended(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Knight\'s Lance: jab and couch', () => {
  const r = rows[0]!;
  it('a jab hits the first foe in its lane and w_lance_jab_pierce more, nearest first', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const most = 1 + settingNumber('w_lance_jab_pierce');
    lane(fx, r, most + 1);
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect(fx.hits.map((h) => h.enemyId)).toEqual(fx.state.enemies.slice(0, most).map((e) => e.id));
    expect(fx.hits.every((h) => h.amount === rowSetting('w_lance_jab_damage', r))).toBe(true);
  });

  it('riding straight for the couch time makes the next attack a couched thrust that hits every foe in its lane', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    lane(fx, r, 1 + settingNumber('w_lance_jab_pierce') + 1);
    run(fx, fx.ctx.ticks(cooldown(r)), rideStraight);
    const before = fx.hits.length;
    run(fx, fx.ctx.ticks(cooldown(r)), rideStraight);
    const thrust = fx.hits.slice(before);
    expect(thrust.length).toBe(fx.state.enemies.length);
    expect(thrust.every((h) => h.amount === rowSetting('w_lance_couch_damage', r))).toBe(true);
  });

  it('a knight who stands never couches', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    lane(fx, r, 1);
    run(fx, fx.ctx.ticks(cooldown(r)) * settingNumber('rank_cap'));
    expect(fx.hits.every((h) => h.amount === rowSetting('w_lance_jab_damage', r))).toBe(true);
  });

  it('Smite on couched hits from the rank the row says, on a big body only', () => {
    for (const row of rows) {
      const fx = weaponFixture(ID, row.rank, row.form);
      const big = still(fx, rowSetting('w_lance_jab_length_L', row) / 2, 0, 'elite');
      run(fx, fx.ctx.ticks(cooldown(row)) * 2, rideStraight);
      const couched = fx.hits.filter((h) => h.enemyId === big.id).at(-1)!.amount;
      const smite = rowSetting('w_lance_couch_smite', row) as unknown as boolean;
      expect(couched).toBeCloseTo(rowSetting('w_lance_couch_damage', row) * (smite ? 1 + settingNumber('status_smite_bonus') : 1));
    }
  });
});

// The lead's rule of Dec 5, 2026, 7:55 PM MT, (ii): "where a rule itself reads the view ... add ONE test of that
// rule at the closer view". The rule (w_lance_burst_at_evolved, "where the line leaves the view, or 12.0 L";
// knight_lance.ts): Sunderlance's line ends at the edge of the rectangle SHOWN, or at its own length where that
// is nearer. On a ride that starts at a closer view the edge is nearer the knight, and so the line is shorter.
describe('Sunderlance: the line ends where it leaves the view, on the window and at each closer view a ride may start at', () => {
  const r = rows.find((x) => x.form === 'evolved')!;
  const length = rowSetting('w_lance_couch_length_L', r);
  const burst = rowSetting('w_lance_burst_radius_L', r);

  /** The knight rides straight for two attacks at the view `view`: how far his longest lane reached, and the hits on a body `at` L down the lane. */
  function thrust(view: number, at: number): { reached: number; edge: number; hits: number } {
    const fx = weaponFixture(ID, r.rank, r.form, { start: { fieldZoomStart: view } });
    const v = fx.state.view;
    expect(v.w).toBe(v.base.w * view);
    const foe = still(fx, at * fx.state.rider.facing, 0);
    let reached = 0;
    const ticks = fx.ctx.ticks(cooldown(r)) * (1 + 1);
    for (let i = 0; i < ticks; i++) {
      run(fx, 1, rideStraight);
      for (const s of fx.state.shapes) if (s.shape.kind === 'capsule') reached = Math.max(reached, (s.shape.x1 - s.shape.x0) * fx.state.rider.facing);
    }
    return { reached, edge: v.w / 2, hits: fx.hits.filter((h) => h.enemyId === foe.id).length };
  }

  it('the data holds a view closer than the window (the rows the tests below stand on)', () => {
    expect(closerViews().length).toBeGreaterThan(0);
  });

  it('on the window: the line ends at the edge of the view, which is nearer than its own length', () => {
    const whole = thrust(BED_VIEW, length);
    expect(whole.edge).toBeLessThan(length);
    expect(whole.reached).toBeCloseTo(whole.edge);
  });

  for (const z of closerViews()) {
    it(`at the view ${z}: the line ends at the nearer edge; a body past it and past the burst, on the window's line, takes no hit, and on the window it does`, () => {
      const whole = thrust(BED_VIEW, length);
      const close = thrust(z, length);
      expect(close.edge).toBeLessThan(whole.edge);
      expect(close.reached).toBeCloseTo(close.edge);
      // A body past the closer line's end and its burst, on the line of the window.
      const from = close.edge + burst;
      const to = Math.min(whole.edge, length);
      expect(from).toBeLessThan(to);
      const at = (from + to) / 2;
      expect(thrust(z, at).hits).toBe(0);
      expect(thrust(BED_VIEW, at).hits).toBeGreaterThan(0);
      // And a body on the closer line is hit at the closer view.
      expect(thrust(z, close.edge / 2).hits).toBeGreaterThan(0);
    });
  }
});
