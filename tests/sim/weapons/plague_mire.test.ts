// C1 of work/PHASE-2-MAP.md, 3.1, for the Plague Mire (game-plan/BALANCE-weapons.md l.937 to l.984): the
// `One target` and `Crowd` columns of the plan's check for ranks 1 to 5 and the evolved row; the aim at the
// densest group and the hold, the bubbling, the ticks of a pool's life, Rot, the place rule, the most pools,
// the evolved growth; Area, Duration, attack speed. Every expected number is read from the data or computed
// from settings.
//
// A fault of the plan, shown here and not mended: the check counts a pool as alive for min(1, life /
// cooldown) of the time (check_weapons.py l.418), so a life longer than the cooldown counts for nothing. By
// the rule (l.948, "a foe inside k pools takes k ticks") the pools of one cast and the next overlap for the
// part of the life past the cooldown (rank 4, rank 5, evolved), and a foe takes more than the column says.
// Those rows are held to the number the rule's own settings give, and shown to stand over the column.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Fixture } from '../../../src/sim/contract/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { checkRows, checkTolerance, crowdReads, liftMarks, rowSetting, run, settled, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'plague_mire';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_mire_cooldown_s', r);
const count = (r: CheckRow) => rowSetting('w_mire_count', r);
const damage = (r: CheckRow) => rowSetting('w_mire_damage', r);
const radius = (r: CheckRow) => rowSetting('w_mire_radius_L', r);
const lifeS = (r: CheckRow) => rowSetting('w_mire_life_s', r);
const tickS = settingNumber('w_mire_tick_s');
const grid = settingNumber('aim_densest_grid_L');
const spread = settingNumber('w_mire_spread_L_evolved');

const openAt = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_mire_windup_s'));
const every = (fx: Fixture) => fx.ctx.ticks(tickS);
/** The ticks of one pool's life: the first as it opens, then one a tick time while it lives. */
const ticksOf = (fx: Fixture, r: CheckRow, mult = 1) => Math.ceil(fx.ctx.ticks(lifeS(r) * mult) / every(fx));
const pools = (fx: WeaponFixture) => (fx.slot.own['pools'] ?? []) as { x: number; y: number; openAt: number }[];
/** True when the pools of one cast are closed before the next cast's open: the case the check counts. */
const apart = (r: CheckRow) => lifeS(r) <= cooldown(r);
/** What the rule's own settings give one foe that every pool of every cast covers, a second. */
const ruleOne = (fx: Fixture, r: CheckRow) => (count(r) * damage(r) * ticksOf(fx, r)) / cooldown(r);

/** `n` still foes on one spot of the aim's grid, a grid step from the knight; Rot lifted (the check counts none). */
function measure(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  for (let i = 0; i < n; i++) still(fx, grid, 0);
  return settled(fx, cooldown(r), liftMarks);
}

/** A long count of the fixture takes seconds of the machine, not of the game: these tests' own time limit, in milliseconds. */
const LIMIT = 60_000;

describe('the Plague Mire against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
    expect(rows.some(apart)).toBe(true);
    expect(rows.some((r) => !apart(r))).toBe(true);
  });

  for (const r of rows) {
    const fx = weaponFixture(ID, r.rank, r.form);
    if (apart(r)) {
      it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
        expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit);
        expect(Math.abs(ruleOne(fx, r) - r.one)).toBeLessThanOrEqual(r.unit);
      });
      it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
        expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
      }, LIMIT);
    } else {
      it(`${r.label}: a still target takes what the rule's settings give, over the One target column, ${r.one} (a fault of the plan: the check counts no overlap of two casts' pools)`, () => {
        expect(measure(r, 1)).toBeCloseTo(ruleOne(fx, r));
        expect(ruleOne(fx, r)).toBeGreaterThan(r.one + r.unit);
        // The column is the rule's number with the pool's life cut to the cooldown.
        expect(Math.abs((ruleOne(fx, r) * Math.ceil(fx.ctx.ticks(cooldown(r)) / every(fx))) / ticksOf(fx, r) - r.one)).toBeLessThanOrEqual(r.unit);
      });
      it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}, times the same overlap (the same fault)`, () => {
        const over = ruleOne(fx, r) / r.one;
        const { read } = crowdReads(r, (n) => measure(r, n));
        expect(Math.abs(read / over - r.crowd) / r.crowd).toBeLessThanOrEqual(checkTolerance());
      }, LIMIT);
    }
  }
});

describe('the Plague Mire: the aim, the pool, Rot', () => {
  for (const r of rows) {
    it(`${r.label}: a pool bubbles for the wind-up, then ticks every tick time for its life: each tick the row's hit and Rot`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, grid, 0);
      run(fx, openAt(fx));
      expect(fx.hits.length).toBe(0);
      expect(pools(fx).length).toBe(count(r));
      run(fx, 1);
      // Every pool of the cast lies on the one group (the place rule's "if none, the densest again").
      expect(fx.hits.length).toBe(count(r));
      const rot = foe.status['rot'] as { until: number }[];
      expect(rot.length).toBe(1);
      expect(rot[0]!.until).toBe(openAt(fx) + fx.ctx.ticks(settingNumber('status_rot_s')));
      // To the tick before the next cast's pools open: the whole of this cast's ticks but those past it.
      run(fx, fx.ctx.ticks(cooldown(r)) - 1, liftMarks);
      const whole = Math.min(ticksOf(fx, r), Math.ceil(fx.ctx.ticks(cooldown(r)) / every(fx)));
      expect(fx.hits.length).toBe(count(r) * whole);
      for (const h of fx.hits) {
        expect(h.kind).toBe('area');
        expect(h.amount).toBe(damage(r));
        expect((h.tick - openAt(fx)) % every(fx)).toBe(0);
      }
    });
  }

  const r = rows[0]!;

  it('holds with no foe in the aim\'s reach, and casts when one comes', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, settingNumber('aim_reach_densest_L') + radius(r) + grid, 0);
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect(pools(fx).length).toBe(0);
    expect(fx.slot.own['attackNo']).toBeUndefined();
    foe.pos.x = fx.state.rider.pos.x + grid;
    run(fx, openAt(fx) + 1);
    expect(fx.hits.length).toBe(1);
  });

  it('the pool opens under the densest group, and stays on the ground when the knight rides on', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const far = radius(r) + radius(r) + grid;
    still(fx, -far, 0);
    const group = [still(fx, far, 0), still(fx, far, 0)];
    run(fx, 1);
    const at = { x: pools(fx)[0]!.x, y: pools(fx)[0]!.y };
    // The spot of the grid that holds the two, the nearest such to the knight.
    expect(Math.abs(at.x - group[0]!.pos.x)).toBeLessThanOrEqual(radius(r));
    expect(at.y).toBe(group[0]!.pos.y);
    fx.state.rider.pos.x -= far;
    fx.state.view.x -= far;
    run(fx, openAt(fx));
    expect(pools(fx)[0]!.x).toBe(at.x);
    expect(fx.hits.map((h) => h.enemyId)).toEqual(group.map((e) => e.id));
  });

  it('a body that leaves the pool takes no more ticks; one that comes in takes the next', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const stays = still(fx, grid, 0);
    const leaves = still(fx, grid, 0);
    const comes = still(fx, grid, radius(r) + radius(r));
    run(fx, openAt(fx) + 1);
    leaves.pos.y += radius(r) + radius(r);
    comes.pos.y = fx.state.rider.pos.y;
    run(fx, every(fx));
    expect(fx.hits.map((h) => h.enemyId)).toEqual([stays.id, leaves.id, stays.id, comes.id]);
  });
});

describe('the Plague Mire: the place rule, the most pools, the growth, the stats', () => {
  const two = rows.find((r) => count(r) > 1)!;
  const share = planWord('w_mire_place_gap_radii');

  it('the second pool opens on the next densest spot at least the rule\'s share of the radius from the first', () => {
    const fx = weaponFixture(ID, two.rank, two.form);
    const far = Math.ceil((share * radius(two) + radius(two)) / grid) * grid;
    const big = [still(fx, grid, 0), still(fx, grid, 0)];
    const small = still(fx, grid, far);
    run(fx, openAt(fx) + 1);
    expect(pools(fx).length).toBe(count(two));
    const a = pools(fx)[0]!;
    const b = pools(fx)[1]!;
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(share * radius(two));
    // The first on the two, the second on the one: each body is in one pool.
    expect(fx.hits.map((h) => h.enemyId).sort((x, y) => x - y)).toEqual([...big.map((e) => e.id), small.id].sort((x, y) => x - y));
  });

  it('with no such spot the pools open on the densest again, and a foe inside k pools takes k ticks', () => {
    const fx = weaponFixture(ID, two.rank, two.form);
    const foe = still(fx, grid, 0);
    run(fx, openAt(fx) + 1);
    const a = pools(fx)[0]!;
    const b = pools(fx)[1]!;
    expect([b.x, b.y]).toEqual([a.x, a.y]);
    expect(fx.hits.map((h) => h.enemyId)).toEqual(Array.from({ length: count(two) }, () => foe.id));
  });

  it('no more than w_mire_max_pools lie open: the oldest closes for a new one', () => {
    const r = evolved;
    const most = settingNumber('w_mire_max_pools');
    const fx = weaponFixture(ID, r.rank, r.form);
    // A life long enough that only the cap closes a pool.
    fx.state.build.derived.durationMult = most;
    still(fx, grid, 0);
    const casts = Math.ceil(most / count(r)) + 1;
    expect(count(r) * casts).toBeGreaterThan(most);
    let seen = 0;
    run(fx, (casts - 1) * fx.ctx.ticks(cooldown(r)) + 1, () => {
      seen = Math.max(seen, pools(fx).length);
    });
    expect(seen).toBe(most);
    expect(pools(fx).length).toBe(most);
    // The first cast's pools are the ones closed.
    expect(pools(fx).some((p) => p.openAt === openAt(fx))).toBe(false);
  });

  it('Drowned Fen: a pool spreads evenly over its life, by the row\'s growth', () => {
    const r = evolved;
    const fx = weaponFixture(ID, r.rank, r.form);
    // The aim sees the group alone: the window is drawn in to the knight, the lone body stands outside it.
    fx.state.view.w = 0;
    fx.state.view.h = 0;
    still(fx, 0, 0);
    still(fx, 0, 0);
    const lone = still(fx, radius(r) + spread / 2, 0);
    expect(radius(r) + spread / 2).toBeGreaterThan(settingNumber('aim_view_margin_L'));
    run(fx, fx.ctx.ticks(cooldown(r)));
    const mine = fx.hits.filter((h) => h.enemyId === lone.id);
    expect(mine.length).toBeGreaterThan(0);
    // It is reached when the pool has grown half its growth: at half its life, and no sooner.
    expect(mine[0]!.tick).toBe(openAt(fx) + Math.ceil(fx.ctx.ticks(lifeS(r)) / 2 / every(fx)) * every(fx));
    // The rows below it do not grow.
    const base = rows.at(-1 - 1)!;
    const plain = weaponFixture(ID, base.rank, base.form);
    plain.state.view.w = 0;
    plain.state.view.h = 0;
    still(plain, 0, 0);
    const out = still(plain, radius(base) + spread / 2, 0);
    run(plain, plain.ctx.ticks(cooldown(base)));
    expect(plain.hits.some((h) => h.enemyId === out.id)).toBe(false);
  });

  it('Area scales the radius; Duration lengthens the life; attack speed shortens the cast\'s cooldown only', () => {
    const r = rows[0]!;
    const area = settingNumber('area_mult_cap');
    const reached = (mult: number): boolean => {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = mult;
      fx.state.view.w = 0;
      fx.state.view.h = 0;
      still(fx, 0, 0);
      const wide = still(fx, (radius(r) + radius(r) * area) / 2, 0);
      expect((radius(r) + radius(r) * area) / 2).toBeGreaterThan(settingNumber('aim_view_margin_L'));
      run(fx, openAt(fx) + 1);
      return fx.hits.some((h) => h.enemyId === wide.id);
    };
    expect(reached(1)).toBe(false);
    expect(reached(area)).toBe(true);

    const long = weaponFixture(ID, r.rank, r.form);
    const more = settingNumber('weapon_duration_mult_cap');
    long.state.build.derived.durationMult = more;
    // No second cast: the one pool's ticks are counted alone.
    long.state.build.derived.attackRateMult = 1 / more;
    still(long, grid, 0);
    run(long, long.ctx.ticks(cooldown(r) * more), liftMarks);
    expect(ticksOf(long, r, more)).toBeGreaterThan(ticksOf(long, r));
    expect(long.hits.length).toBe(ticksOf(long, r, more));

    const fast = weaponFixture(ID, r.rank, r.form);
    const rate = 1 + settingNumber('up_attack_speed');
    fast.state.build.derived.attackRateMult = rate;
    still(fast, grid, 0);
    const period = fast.ctx.ticks(cooldown(r) / rate);
    expect(period).toBeLessThan(fast.ctx.ticks(cooldown(r)));
    run(fast, period + 1, liftMarks);
    expect(fast.slot.own['attackNo']).toBe(1 + 1);
    // The bubbling and the tick time are the row's own.
    expect(fast.hits[0]!.tick).toBe(openAt(fast));
    expect(fast.hits[1]!.tick - fast.hits[0]!.tick).toBe(every(fast));
  });
});
