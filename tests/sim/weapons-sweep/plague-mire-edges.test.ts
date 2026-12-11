// THE EDGES OF THE PLAGUE MIRE THAT NO FAST TEST HELD (the lead's wh32 of Dec 10, 2026, 8:51 PM MT: the sweep
// of small changes on the next four files the weapons' builder names; his word of 8:55 PM: plague_mire.ts).
//
// HOW THEY WERE FOUND: every one of the 28 places of src/sim/weapons/plague_mire.ts where one sign may be
// turned (the file has fewer than the 40 a sample takes), each turned alone and ridden against 108 files of
// tests/sim/weapons (every file that rides no long loop bed, and iron_snares_ring.test.ts). A change that
// stood is held here by a clause that is red on the change and green on the rule as it stands. Each clause
// names its place (the line of plague_mire.ts at main caf5e0f3) and the sign that stood.
//
// No number of the game is typed: every amount, time and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rowSetting, still, weaponFixture } from '../weapons/helper';
import type { CheckRow, WeaponFixture } from '../weapons/helper';

const MIRE = 'plague_mire';
const rows = checkRows(MIRE);
/** The Drowned Fen: the evolved row, the one whose pools spread. */
const FEN = rows.at(-1)!;
const cooldown = (r: CheckRow): number => rowSetting('w_mire_cooldown_s', r);
const count = (r: CheckRow): number => rowSetting('w_mire_count', r);
const radius = (r: CheckRow): number => rowSetting('w_mire_radius_L', r);
const lifeS = (r: CheckRow): number => rowSetting('w_mire_life_s', r);
const grid = settingNumber('aim_densest_grid_L');
const spread = settingNumber('w_mire_spread_L_evolved');
const windup = settingNumber('w_mire_windup_s');

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** Step 7 alone for `ticks` ticks, as helper.ts's `run`, with every weaponFired kept (fire_beat.test.ts, `watch`). */
function watch(fx: WeaponFixture, ticks: number, each?: (now: number) => void): Fired[] {
  const fired: Fired[] = [];
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') fired.push(e);
    each?.(fx.state.clock.tick);
    fx.state.clock.tick += 1;
  }
  return fired;
}

describe('a pool the cap closes (plague_mire.ts, `tick`, l.49)', () => {
  it('l.49, `beat(f, \'end\', pools[0]!, false)` turned to `true`: a pool closed to make room for a new one is not the last one: its end is said with `last` false', () => {
    const most = settingNumber('w_mire_max_pools');
    const fx = weaponFixture(MIRE, FEN.rank, FEN.form);
    // A life long enough that only the cap closes a pool (plague_mire.test.ts, "no more than w_mire_max_pools").
    fx.state.build.derived.durationMult = most;
    still(fx, grid, 0);
    const casts = Math.ceil(most / count(FEN)) + 1;
    expect(count(FEN) * casts).toBeGreaterThan(most);
    const span = (casts - 1) * fx.ctx.ticks(cooldown(FEN)) + 1;
    // The premise: no pool lives out its life in the span, so every end here is the cap's.
    expect(fx.ctx.ticks(windup) + fx.ctx.ticks(lifeS(FEN) * most)).toBeGreaterThan(span);
    const ends = watch(fx, span).filter((e) => e.beat === 'end');
    expect(ends.length).toBe(count(FEN) * casts - most);
    expect(ends.map((e) => e.last)).toEqual(ends.map(() => false));
  });
});

describe('the shape the Drowned Fen\'s pool is said to have (plague_mire.ts, `tick`, l.71 and l.72)', () => {
  it('l.71, `radius + (spread * Math.max(age, 0)) / p.life`, its `+` turned to `-`, its `*` to `/`, its `max` to `min`, its `/` to `*`: the pool\'s circle is the row\'s radius while it bubbles, then grows evenly by the row\'s growth over its life', () => {
    const fx = weaponFixture(MIRE, FEN.rank, FEN.form);
    still(fx, grid, 0);
    const opens = fx.ctx.ticks(windup);
    const life = fx.ctx.ticks(lifeS(FEN));
    const seen = { tell: 0, grown: 0 };
    // The first cast alone: until the next cast's pools are laid.
    watch(fx, Math.min(fx.ctx.ticks(cooldown(FEN)), opens + life), (now) => {
      const circles = fx.state.shapes.filter((s) => s.weapon === MIRE);
      expect(circles.length).toBe(count(FEN));
      for (const c of circles) {
        if (c.shape.kind !== 'circle') throw new Error('a pool is a circle');
        const age = now - opens;
        expect(c.phase).toBe(age < 0 ? 'tell' : 'live');
        if (age < 0) {
          expect(c.shape.r).toBe(radius(FEN));
          seen.tell += 1;
        } else {
          expect(c.shape.r).toBeCloseTo(radius(FEN) + (spread * age) / life);
          if (age > 0) seen.grown += 1;
        }
      }
    });
    expect(seen.tell).toBeGreaterThan(0);
    expect(seen.grown).toBeGreaterThan(0);
    expect(spread).toBeGreaterThan(0);
  });

  it.each(rows)('l.72, `until: p.openAt + p.life - 1` turned to `+ 1`, $label: a pool\'s shape stands from its cast to the last tick of its life', (r) => {
    const fx = weaponFixture(MIRE, r.rank, r.form);
    still(fx, grid, 0);
    const cast = fx.state.clock.tick;
    watch(fx, 1);
    const circles = fx.state.shapes.filter((s) => s.weapon === MIRE);
    expect(circles.length).toBe(count(r));
    expect(circles.map((c) => c.from)).toEqual(circles.map(() => cast));
    expect(circles.map((c) => c.until)).toEqual(circles.map(() => cast + fx.ctx.ticks(windup) + fx.ctx.ticks(lifeS(r)) - 1));
  });
});
