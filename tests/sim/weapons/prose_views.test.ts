// The numbers of the weapons that stand only in the plan's words, read through the data's views (data views
// 6; the lead's order of Dec 2, 2026, 7:58 PM MT): the Greatsword's cuts (BALANCE-weapons.md l.124), the
// lance's couched thrust (l.125), the far part of Sunderlance's line (l.209), the Bulwark wave's start
// (l.133), the rank of a mutation's second stage (BALANCE-build.md l.140). Every expected tick, place and
// stage is computed from proseNumber and the settings. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { DEG } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { checkRows, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

/** A body at an angle off the knight's facing (degrees, either side), at a distance. */
function aside(fx: WeaponFixture, away: number, deg: number): Enemy {
  const a = deg * DEG;
  return still(fx, fx.state.rider.facing * Math.cos(a) * away, Math.sin(a) * away);
}

const tickOf = (hits: Landed[], e: Enemy) => hits.filter((h) => h.enemyId === e.id).map((h) => h.tick);

describe('the Greatsword\'s cuts fall on the plan\'s own times (BALANCE-weapons.md l.124)', () => {
  const rows = checkRows('greatsword');
  const base = rows[0]!;
  const evolved = rows.at(-1)!;
  const half = (r: typeof base) => rowSetting('w_greatsword_arc_deg', r) / 2;
  const reach = (r: typeof base) => rowSetting('w_greatsword_radius_L', r) / 2;

  it('cut 1 lands on its side as its window opens, cut 2 on the other side as its own opens, and the two sides are not the same', () => {
    const fx = weaponFixture('greatsword', base.rank, base.form);
    const one = aside(fx, reach(base), half(base));
    const other = aside(fx, reach(base), -half(base));
    run(fx, fx.ctx.ticks(rowSetting('w_greatsword_cooldown_s', base)));
    const ticks = [tickOf(fx.hits, one), tickOf(fx.hits, other)].map((t) => t[0]!).sort((a, b) => a - b);
    // (The hits after a body's first are its Bleed's ticks.)
    expect(ticks).toEqual([fx.ctx.ticks(proseNumber('w_greatsword_cut1_hit_from_s')), fx.ctx.ticks(proseNumber('w_greatsword_cut2_hit_from_s'))]);
    expect(ticks[0]).toBeLessThan(ticks[1]!);
  });

  it('Evolved: the circle lands behind the knight as its window opens, takes a body that comes on its last tick, and none after it', () => {
    const from = (fx: WeaponFixture) => fx.ctx.ticks(proseNumber('w_greatsword_cut3_hit_from_s'));
    const to = (fx: WeaponFixture) => fx.ctx.ticks(proseNumber('w_greatsword_cut3_hit_to_s'));
    // The attack's end is the circle's own, and the cooldown is no shorter: the times are not scaled.
    expect(rowSetting('w_greatsword_cooldown_s', evolved)).toBeGreaterThanOrEqual(proseNumber('w_greatsword_cut3_end_s'));
    const fx = weaponFixture('greatsword', evolved.rank, evolved.form);
    const behind = still(fx, -fx.state.rider.facing * reach(evolved), 0);
    run(fx, to(fx) - 1);
    expect(tickOf(fx.hits, behind)[0]).toBe(from(fx));
    const late = still(fx, -fx.state.rider.facing * reach(evolved), 0);
    run(fx, 1);
    expect(tickOf(fx.hits, late)[0]).toBe(to(fx) - 1);
    const after = still(fx, -fx.state.rider.facing * reach(evolved), 0);
    run(fx, fx.ctx.ticks(rowSetting('w_greatsword_cooldown_s', evolved)) - to(fx));
    expect(tickOf(fx.hits, after)).toEqual([]);
  });
});

describe('the lance\'s two attacks fall on the plan\'s own times (BALANCE-weapons.md l.125)', () => {
  const r = checkRows('knight_lance')[0]!;
  const cooldown = (fx: WeaponFixture) => fx.ctx.ticks(rowSetting('w_lance_cooldown_s', r));
  const ahead = (fx: WeaponFixture) => still(fx, (fx.state.rider.facing * rowSetting('w_lance_jab_length_L', r)) / 2, 0);

  it('the jab lands as its window opens: the row\'s wind-up, which is the plan\'s "hit from"', () => {
    const fx = weaponFixture('knight_lance', r.rank, r.form);
    const foe = ahead(fx);
    run(fx, cooldown(fx));
    expect(tickOf(fx.hits, foe)).toEqual([fx.ctx.ticks(proseNumber('w_lance_jab_hit_from_s'))]);
    expect(proseNumber('w_lance_jab_hit_from_s')).toBe(settingNumber('w_lance_windup_s'));
  });

  it('the couched thrust lands as its own window opens, earlier than a jab would, and a body that comes on its last tick is taken', () => {
    const fx = weaponFixture('knight_lance', r.rank, r.form);
    const foe = ahead(fx);
    // The couch time is no longer than a cooldown: the second attack is couched.
    expect(rowSetting('w_lance_couch_s', r)).toBeLessThanOrEqual(rowSetting('w_lance_cooldown_s', r));
    run(fx, cooldown(fx), rideStraight);
    const start = fx.state.clock.tick;
    const from = fx.ctx.ticks(proseNumber('w_lance_couched_hit_from_s'));
    const to = fx.ctx.ticks(proseNumber('w_lance_couched_hit_to_s'));
    run(fx, to - 1, rideStraight);
    expect(fx.slot.own['couched']).toBe(true);
    expect(tickOf(fx.hits, foe).at(-1)).toBe(start + from);
    expect(from).toBeLessThan(fx.ctx.ticks(settingNumber('w_lance_windup_s')));
    const late = ahead(fx);
    run(fx, 1, rideStraight);
    expect(tickOf(fx.hits, late)).toEqual([start + to - 1]);
    const after = ahead(fx);
    run(fx, cooldown(fx) - to, rideStraight);
    expect(tickOf(fx.hits, after)).toEqual([]);
  });
});

describe('Sunderlance: the far part of the line starts where the plan says (BALANCE-weapons.md l.209)', () => {
  const r = checkRows('knight_lance').at(-1)!;

  it('a body just inside w_lance_far_past_L_evolved takes the whole couched damage, a body just past it the far share', () => {
    const fx = weaponFixture('knight_lance', r.rank, r.form);
    const edge = proseNumber('w_lance_far_past_L_evolved');
    const step = settingNumber('enemy_fodder_body_radius_L');
    const near = still(fx, fx.state.rider.facing * (edge - step), 0);
    const far = still(fx, fx.state.rider.facing * (edge + step), 0);
    const cooldown = fx.ctx.ticks(rowSetting('w_lance_cooldown_s', r));
    run(fx, cooldown + cooldown, rideStraight);
    const couched = rowSetting('w_lance_couch_damage', r);
    expect(fx.hits.filter((h) => h.enemyId === near.id).at(-1)!.amount).toBeCloseTo(couched);
    expect(fx.hits.filter((h) => h.enemyId === far.id).at(-1)!.amount).toBeCloseTo(couched * settingNumber('w_lance_far_share_evolved'));
  });
});

describe('the Bulwark\'s wave starts at the plan\'s own radius (BALANCE-weapons.md l.133)', () => {
  const r = checkRows('iron_bulwark')[0]!;
  const radius = rowSetting('w_bulwark_radius_L', r);
  const start = proseNumber('w_bulwark_wave_from_L');

  it('the row\'s wind-up and hit span are the two times of the plan\'s words', () => {
    expect(settingNumber('w_bulwark_windup_s')).toBe(proseNumber('w_bulwark_wave_grows_from_s'));
    expect(settingNumber('w_bulwark_windup_s') + settingNumber('w_bulwark_hit_s')).toBeCloseTo(proseNumber('w_bulwark_wave_grows_to_s'));
  });

  it('a body inside the start radius is hit on the wave\'s first tick; a body half way from there to the edge when half the span is gone; a body at the edge on the last tick', () => {
    const fx = weaponFixture('iron_bulwark', r.rank, r.form);
    const from = fx.ctx.ticks(settingNumber('w_bulwark_windup_s'));
    const span = fx.ctx.ticks(settingNumber('w_bulwark_hit_s'));
    const inside = still(fx, start, 0);
    const mid = still(fx, 0, (start + radius) / 2);
    const edge = still(fx, -radius, 0);
    run(fx, from + span);
    expect(start).toBeLessThan(radius);
    expect(tickOf(fx.hits, inside)).toEqual([from]);
    expect(tickOf(fx.hits, mid)).toEqual([from + Math.ceil(span / 2) - 1]);
    expect(tickOf(fx.hits, edge)).toEqual([from + span - 1]);
  });
});

describe('a mutation\'s second stage comes at the plan\'s own rank (BALANCE-build.md l.140)', () => {
  const id = 'greatsword';
  const element = factsOf(id)!.element;
  const stageAt = (rank: number, form: 'base' | 'evolved') => {
    const fx = weaponFixture(id, rank, form);
    weapons.rebuild(fx.state, fx.ctx);
    return fx.state.build.mutation[element];
  };

  it('carried below that rank: the carried stage; at that rank: the ranked stage; evolved: the final stage', () => {
    const rank = proseNumber('mutation_ranked_stage_rank');
    expect(stageAt(rank - 1, 'base')).toBe(proseNumber('mutation_carried_stage'));
    expect(stageAt(rank, 'base')).toBe(proseNumber('mutation_ranked_stage'));
    expect(stageAt(settingNumber('rank_cap'), 'evolved')).toBe(proseNumber('mutation_final_stage'));
  });
});
