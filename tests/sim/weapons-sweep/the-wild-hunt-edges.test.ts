// THE EDGES OF THE WILD HUNT THAT NO FAST TEST HELD (the lead's wh31 of Dec 10, 2026, 7:00 PM MT: the sweep
// of small changes, on the next files the weapons' builder names; his word of 7:05 PM: the_wild_hunt.ts fourth).
//
// HOW THEY WERE FOUND: 40 places of src/sim/weapons/the_wild_hunt.ts, drawn by the seed 20261210 from the 75
// places of the file where one sign may be turned, each turned alone and ridden against 107 files of
// tests/sim/weapons (every file that rides no long loop bed). A change that stood is held here by a clause
// that is red on the change and green on the rule as it stands. Each clause names its place (the line of
// the_wild_hunt.ts at main caf5e0f3) and the sign that stood.
//
// No number of the game is typed: every count and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { bound, forward, fusionRow, rowSetting, run, still, weaponFixture } from '../weapons/helper';
import type { WeaponFixture } from '../weapons/helper';

const HUNT = 'the_wild_hunt';

/** An arrow as the weapon keeps it (the_wild_hunt.ts, Arrow): what this clause reads of it. */
interface Arrow { shot: number; extra: boolean; born: number }
const arrowsOf = (fx: WeaponFixture): Arrow[] => (fx.slot.own['arrows'] ?? []) as unknown as Arrow[];
/** The arrows' hits on a body: a hit that pierces (the falcons' dives, the flock's, pierce nothing: storm_falcons.ts). */
const arrowHits = (fx: WeaponFixture, e: Enemy): number => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status' && h.pierces === true).length;

describe('Quiver\'s arrow and the foes of one volley (the_wild_hunt.ts, `fly`, l.136)', () => {
  it('l.136, `q[0] === a.shot && q[1] === e.id` turned to `||`: the cap on Quiver\'s hits is for ONE foe in one volley: the arrow Quiver adds hits every foe on its line once, as the row\'s own arrows do', () => {
    const r = fusionRow(HUNT);
    const fx = weaponFixture(HUNT, r.rank, r.form);
    const own = rowSetting('f_wildhunt_arrows', r);
    const pierce = rowSetting('f_wildhunt_pierce', r);
    const cap = settingNumber('quiver_extra_same_target_cap');
    // Quiver's one arrow, laid by this test's hand.
    expect(fx.state.build.derived.extraCount).toBe(0);
    fx.state.build.derived.extraCount += 1;
    // One foe more than the cap, on one line ahead of the knight, the nearest at half the reach and each of
    // the others an even share of the next quarter farther: an arrow that pierces passes them all.
    const count = cap + 1;
    expect(pierce + 1).toBeGreaterThanOrEqual(count);
    const reach = settingNumber('aim_reach_nearest_L');
    const half = (n: number): number => n / [n, n].length;
    const ahead = forward(fx);
    const line: Enemy[] = [];
    for (let k = 0; k < count; k++) {
      const far = half(reach) + (half(half(reach)) * k) / count;
      line.push(still(fx, ahead.x * far, ahead.y * far));
    }
    expect(settingNumber('w_longbow_range_L')).toBeGreaterThan(half(reach) + half(half(reach)));
    // The first volley, to the tick its last arrow is gone; no second volley is loosed in that time.
    const turn = bound(fx);
    while (arrowsOf(fx).length === 0 && turn()) run(fx, 1);
    const shot = arrowsOf(fx)[0]!.shot;
    expect(arrowsOf(fx).length).toBe(own + 1);
    expect(arrowsOf(fx).filter((a) => a.extra).length).toBe(1);
    while (arrowsOf(fx).length > 0 && turn()) {
      expect(arrowsOf(fx).every((a) => a.shot === shot)).toBe(true);
      run(fx, 1);
    }
    // Every foe of the line was hit once by each arrow of the volley: the row's own and Quiver's.
    expect(line.map((e) => arrowHits(fx, e))).toEqual(line.map(() => own + 1));
  });
});

describe('the volley of a bow whose period is shorter than its animation (the_wild_hunt.ts, `tick`, l.185)', () => {
  it('l.185, `w_longbow_windup_s * scale` turned to `/`: under a rate laid past every build the volley is loosed ticks(w_longbow_windup_s x period / w_longbow_anim_s) after the attack starts, sooner than at the row\'s own rate (BALANCE-weapons.md l.79)', () => {
    const r = fusionRow(HUNT);
    const fx = weaponFixture(HUNT, r.rank, r.form);
    // PICK of this clause (as pyre_nova_anim_scale.test.ts lays it): the rate is laid by hand so that the
    // arrows' cooldown is `cooldown_min_s` (BALANCE-build.md l.35). To undo: delete this clause.
    const least = settingNumber('cooldown_min_s');
    fx.state.build.derived.attackRateMult = rowSetting('f_wildhunt_arrow_cooldown_s', r) / least;
    const anim = settingNumber('w_longbow_anim_s');
    const windS = settingNumber('w_longbow_windup_s');
    // The premise: the period is under the animation's end, and the scaled wind-up is shorter in ticks than the row's own.
    expect(least).toBeLessThan(anim);
    const wind = fx.ctx.ticks((windS * least) / anim);
    expect(wind).toBeLessThan(fx.ctx.ticks(windS));
    const reach = settingNumber('aim_reach_nearest_L');
    const ahead = forward(fx);
    still(fx, (ahead.x * reach) / [reach, reach].length, (ahead.y * reach) / [reach, reach].length);
    const turn = bound(fx);
    while (arrowsOf(fx).length === 0 && turn()) run(fx, 1);
    expect(arrowsOf(fx)[0]!.born - (fx.slot.own['startAt'] as number)).toBe(wind);
  });
});
