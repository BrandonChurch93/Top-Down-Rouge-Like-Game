// THE EDGES OF THE CENSER THAT NO FAST TEST HELD (the lead's wh32 of Dec 10, 2026, 8:51 PM MT: the sweep of
// small changes on the next four files the weapons' builder names; his word of 8:55 PM: censer.ts first).
//
// HOW THEY WERE FOUND: every one of the 16 places of src/sim/weapons/censer.ts where one sign may be turned
// (the file has fewer than the 40 a sample takes), each turned alone and ridden against 108 files of
// tests/sim/weapons (every file that rides no long loop bed, and iron_snares_ring.test.ts). A change that
// stood is held here by a clause that is red on the change and green on the rule as it stands. Each clause
// names its place (the line of censer.ts at main caf5e0f3) and the sign that stood.
//
// No number of the game is typed: every amount, time and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubRider } from '../../../src/sim/contract/index';
import type { Enemy, RiderModule } from '../../../src/sim/contract/index';
import { bound, checkRows, rowSetting, run, weaponFixture } from '../weapons/helper';
import type { CheckRow, WeaponFixture } from '../weapons/helper';

const CENSER = 'censer';
const rows = checkRows(CENSER);
/** The Thurible of Judgement: the evolved row, the one that heals on a kill (censer.test.ts reads it so). */
const THURIBLE = rows.at(-1)!;
const FIRST = rows[0]!;
const damage = (r: CheckRow): number => rowSetting('w_censer_damage', r);
const radius = (r: CheckRow): number => rowSetting('w_censer_radius_L', r);
const heal = settingNumber('w_censer_heal_per_kill_evolved');
const cap = settingNumber('kill_heal_cap_per_s');
const half = (n: number): number => n / [n, n].length;

/** A rider that heals: what is asked, bounded by the health missing (censer.test.ts, `healing`). */
const healing: RiderModule = {
  ...stubRider,
  heal(state, _ctx, amount) {
    const healed = Math.max(0, Math.min(amount, state.rider.maxHp - state.rider.hp));
    state.rider.hp += healed;
    return healed;
  },
};

/** A body of a given health inside the smoke, half its radius up the field's width from the knight. */
function body(fx: WeaponFixture, r: CheckRow, hp: number): Enemy {
  const at = fx.state.rider.pos;
  return fx.modules.enemies.spawn(fx.state, fx.ctx, { body: 'still_target', form: 'regular', pos: { x: at.x + half(radius(r)), y: at.y }, hpMult: 1, hp, slot: -1 });
}
/** One whole tick of the smoke, from its hit to the tick before the next. */
const smoke = (fx: WeaponFixture, r: CheckRow): void => run(fx, fx.ctx.ticks(rowSetting('w_censer_tick_s', r)));

describe('the rolling second of the Thurible\'s heal (censer.ts, `healFor`, l.26)', () => {
  it('l.26, `p[0] > f.now - window` turned to `>=`: a heal paid exactly one second before a kill is out of the rolling second: the cap is whole again and the kill heals', () => {
    const fx = weaponFixture(CENSER, THURIBLE.rank, THURIBLE.form, { modules: { rider: healing } });
    fx.state.rider.hp = half(fx.state.rider.maxHp);
    const second = fx.data.stepHz;
    // The smoke is ridden until its next hit stands a second and more after the bed's first tick.
    const period = fx.ctx.ticks(rowSetting('w_censer_tick_s', THURIBLE));
    const turn = bound(fx);
    while (fx.state.clock.tick < second && turn()) smoke(fx, THURIBLE);
    const now = fx.state.clock.tick;
    expect(now % period).toBe(0);
    // The scene, laid by this test's hand: the whole cap was paid exactly one second before this tick.
    fx.slot.own['paid'] = [[now - second, cap]];
    const from = fx.state.rider.hp;
    body(fx, THURIBLE, damage(THURIBLE));
    run(fx, 1);
    expect(fx.hits.length).toBe(1);
    expect(fx.state.rider.hp).toBeCloseTo(from + Math.min(heal, cap));
    expect(fx.state.rider.hp).toBeGreaterThan(from);
  });
});

describe('nothing is banked (censer.ts, `healFor`, l.33)', () => {
  it('l.33, `healed > 0` turned to `>= 0`: a kill whose heal restores nothing (the rider\'s module gives none) leaves the rolling second empty', () => {
    const fx = weaponFixture(CENSER, THURIBLE.rank, THURIBLE.form);
    fx.state.rider.hp = half(fx.state.rider.maxHp);
    const from = fx.state.rider.hp;
    body(fx, THURIBLE, damage(THURIBLE));
    smoke(fx, THURIBLE);
    expect(fx.hits.length).toBe(1);
    // The bed's own rider heals nothing: the premise.
    expect(fx.state.rider.hp).toBe(from);
    expect(fx.slot.own['paid']).toEqual([]);
  });
});

describe('the order of the smoke\'s hits (censer.ts, `tick`, l.51)', () => {
  it('l.51, `a.id - b.id` turned to `+`: the bodies in the smoke are hit in the order of their ids, however the field lists them', () => {
    const fx = weaponFixture(CENSER, FIRST.rank, FIRST.form);
    const three = [body(fx, FIRST, Number.MAX_SAFE_INTEGER), body(fx, FIRST, Number.MAX_SAFE_INTEGER), body(fx, FIRST, Number.MAX_SAFE_INTEGER)];
    const ids = three.map((e) => e.id);
    expect(ids).toEqual([...ids].sort((p, q) => p - q));
    // The field's list turned about by this test's hand: the youngest body first.
    fx.state.enemies.reverse();
    expect(fx.state.enemies.map((e) => e.id)).toEqual([...ids].reverse());
    run(fx, 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual(ids);
  });
});

describe('a tick with no kill effect (censer.ts, `tick`, l.67)', () => {
  it.each([FIRST, THURIBLE])('l.67, `kills > 0` turned to `>= 0`, $label: a tick of the smoke whose hits kill nothing pays no heal and opens no rolling second', (r) => {
    const fx = weaponFixture(CENSER, r.rank, r.form, { modules: { rider: healing } });
    fx.state.rider.hp = half(fx.state.rider.maxHp);
    const from = fx.state.rider.hp;
    body(fx, r, Number.MAX_SAFE_INTEGER);
    smoke(fx, r);
    expect(fx.hits.length).toBe(1);
    expect(fx.state.rider.hp).toBe(from);
    expect(fx.slot.own['paid']).toBeUndefined();
  });
});
