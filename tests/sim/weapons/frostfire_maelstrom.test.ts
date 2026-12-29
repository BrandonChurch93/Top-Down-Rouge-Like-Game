// C3 of work/PHASE-2-MAP.md, 3.1, for the fusion Frostfire Maelstrom (game-plan/BALANCE-weapons.md l.1025 to
// l.1036, l.1112 to l.1116): the `One target` and `Crowd` columns of the plan's check; the ice ring and its
// Freeze by class, the fire ring a delay after it with its push, its Burn and the shatter, Area and its cap,
// attack speed. Every expected number is read from the data, computed from settings, or read from the
// plan's check.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { checkTolerance, crowdReads, fusionRow, readPlan, run, settled, still, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

const ID = 'frostfire_maelstrom';
const r = fusionRow(ID);
const damage = settingNumber('f_frostfire_damage');
const cooldown = settingNumber('f_frostfire_cooldown_s');
const radius = settingNumber('f_frostfire_radius_L');
const delayS = settingNumber('f_frostfire_fire_delay_s');
const shatter = settingNumber('f_frostfire_shatter_mult');
const pushL = settingNumber('f_frostfire_push_L');
const band = settingNumber('w_pyre_ring_band_L');
const from = planWord('w_pyre_ring_from_L');
const freezeS = settingNumber('status_freeze_s');
const resisted = settingNumber('boss_freeze_resistance');

const fixture = () => weaponFixture(ID, r.rank, r.form);
const direct = (fx: WeaponFixture) => fx.hits.filter((h) => h.kind !== 'status');
const of = (hits: Landed[], e: Enemy) => hits.filter((h) => h.enemyId === e.id);
const span = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_pyre_hit_s'));
const delay = (fx: WeaponFixture) => fx.ctx.ticks(delayS);
const period = (fx: WeaponFixture) => fx.ctx.ticks(cooldown);

it('keeps the ice boundary and damage basis when Grimoire and Whetstone arrive before fire', () => {
  const fx = fixture();
  const edge = still(fx, radius - 0.01, 0);
  const outside = still(fx, -radius - 0.01, 0);
  run(fx, delay(fx));
  expect(direct(fx)).toMatchObject([{ enemyId: edge.id, amount: damage }]);

  const { state, modules, ctx } = fx;
  state.build.relics = ['relic_grimoire', 'relic_whetstone'].map(item => ({
    item, rank: 1, form: 'base', since: state.clock.tick, own: {},
  }));
  modules.weapons.rebuild(state, ctx);
  state.build.derived.critChancePct = 0;
  expect(state.build.derived.areaMult).toBeGreaterThan(1);
  expect(state.build.derived.damageMult).toBeGreaterThan(1);
  run(fx, span(fx));
  expect(state.shapes.find(s => s.weapon === ID && s.what === 'fire')?.shape)
    .toMatchObject({ kind: 'ring', rOuter: radius });
  expect(of(direct(fx), outside)).toHaveLength(0);
  expect(of(direct(fx), edge).map(h => h.amount)).toEqual([damage, damage * shatter]);
  expect(edge.status['burn']).toMatchObject({ shots: [{ basis: damage }] });
});

/** `n` still foes in a ring round the knight, at half the rings' last radius. */
function crowd(fx: WeaponFixture, n: number): void {
  for (let i = 0; i < n; i++) {
    const a = (i * TURN) / n;
    still(fx, (cos(a) * radius) / 2, (sin(a) * radius) / 2);
  }
}

function measure(n: number): number {
  const fx = fixture();
  crowd(fx, n);
  return settled(fx, cooldown);
}

/**
 * The pairs of rings from one Freeze of a still ordinary foe to its next: the Freeze and the immunity after
 * it (BALANCE-build.md, status_freeze_s, status_freeze_immunity_s) over the cooldown, in whole pairs.
 */
const pairsAFreeze = Math.ceil((freezeS + settingNumber('status_freeze_immunity_s')) / cooldown);

/** The share of fire hits the plan's check counts as a shatter (check_weapons.py, the fusion's row). */
function modelShatterShare(): number {
  const m = /"Frostfire Maelstrom": \(\([^)]*\),\s*dict\([^)]*shatter_share=([0-9.]+)/.exec(readPlan('model/check_weapons.py'));
  if (!m) throw new Error('check_weapons.py: the Frostfire Maelstrom row names no shatter_share');
  return Number(m[1]);
}

describe('Frostfire Maelstrom against the plan\'s check (check_weapons.py)', () => {
  it(`a still target takes the One target column, ${r.one}, inside the check's own tolerance`, () => {
    expect(Math.abs(measure(1) - r.one) / r.one).toBeLessThanOrEqual(checkTolerance());
  });

  it('a still ordinary foe shatters on one pair of rings in each Freeze and its immunity; the check counts its own share', () => {
    const fx = fixture();
    const foe = still(fx, radius / 2, 0);
    const pairs = pairsAFreeze + pairsAFreeze;
    run(fx, pairs * period(fx));
    const fire = of(direct(fx), foe).filter((_, i) => i % (1 + 1) === 1);
    expect(fire.length).toBe(pairs);
    const shattered = fire.filter((h) => h.amount === damage * shatter);
    expect(shattered.length).toBe(pairs / pairsAFreeze);
    for (const h of fire.filter((x) => !shattered.includes(x))) expect(h.amount).toBe(damage);
    // The model's share is its own count (an assumption of the check): the still foe's is 1 in pairsAFreeze.
    // It is shown beside the run, not asked of it; the column above is held to the check's tolerance.
    expect(modelShatterShare()).toBeLessThanOrEqual(1 / pairsAFreeze);
  });

  it(`a crowd takes the Crowd column, ${r.crowd}`, () => {
    expect(crowdReads(r, measure).off).toBeLessThanOrEqual(checkTolerance());
  });
});

describe('Frostfire Maelstrom: the two rings', () => {
  it('the ice ring grows from the tick the cooldown starts, the fire ring the row\'s delay after it: the near foe first, the foe at the last radius last, none past it, each once a ring', () => {
    const fx = fixture();
    const near = still(fx, from / 2, 0);
    const mid = still(fx, 0, radius / 2);
    const edge = still(fx, 0, -radius);
    const out = still(fx, -(radius + band), 0);
    run(fx, delay(fx) + span(fx));
    const hits = direct(fx);
    for (const e of [near, mid, edge]) {
      const mine = of(hits, e);
      expect(mine.length).toBe(1 + 1);
      // The fire ring meets each foe the delay after the ice ring did.
      expect(mine[1]!.tick - mine[0]!.tick).toBe(delay(fx));
    }
    expect(of(hits, near)[0]!.tick).toBe(0);
    expect(of(hits, mid)[0]!.tick).toBeGreaterThan(0);
    expect(of(hits, edge)[0]!.tick).toBe(span(fx) - 1);
    for (const h of hits) expect(h.kind).toBe('area');
    expect(fx.hits.some((h) => h.enemyId === out.id)).toBe(false);
    run(fx, 1);
    expect(fx.slot.own['rings']).toEqual([]);
  });

  it('the rings are bands: a body that comes in behind one is not hit', () => {
    const fx = fixture();
    const foe = still(fx, radius + radius, 0);
    run(fx, delay(fx) + span(fx) - 1);
    expect(radius - band).toBeGreaterThan(from);
    foe.pos.x = fx.state.rider.pos.x + (radius - band) / 2;
    run(fx, 1);
    expect(fx.hits.length).toBe(0);
  });

  it('the rings\' centre goes with the knight', () => {
    const fx = fixture();
    const foe = still(fx, radius + radius + radius / 2, 0);
    run(fx, 1);
    fx.state.rider.pos.x += radius + radius;
    run(fx, span(fx));
    expect(direct(fx).map((h) => h.enemyId)).toEqual([foe.id]);
  });

  it('the ice ring deals the row\'s damage and Freezes an ordinary foe outright: no push, no Burn', () => {
    const fx = fixture();
    const foe = still(fx, radius / 2, 0);
    run(fx, delay(fx));
    const ice = direct(fx);
    expect(ice.map((h) => h.enemyId)).toEqual([foe.id]);
    expect(ice[0]!.amount).toBe(damage);
    const until = ice[0]!.tick + fx.ctx.ticks(freezeS);
    expect(foe.status['frozenUntil']).toBe(until);
    expect(foe.stunUntil).toBe(until);
    expect(foe.status['push']).toBeUndefined();
    expect(foe.status['burning']).toBeUndefined();
  });

  it('the fire ring pushes away from the knight, leaves Burn, and shatters a foe still Frozen: the row\'s multiple on that hit, and the Burn on the ring\'s own damage', () => {
    const fx = fixture();
    const foe = still(fx, radius / 2, 0);
    run(fx, delay(fx));
    // To the end of the tick the fire ring meets the foe: the delay after the ice ring did.
    run(fx, direct(fx)[0]!.tick + 1);
    const [ice, fire] = direct(fx);
    expect(fire!.tick - ice!.tick).toBe(delay(fx));
    // Still Frozen as the fire ring comes: the Freeze outlasts the delay.
    expect(fx.ctx.ticks(freezeS)).toBeGreaterThan(fire!.tick - ice!.tick);
    expect(fire!.amount).toBe(damage * shatter);
    const asked = foe.status['push'] as { x: number; y: number };
    expect(asked.x).toBeCloseTo(pushL);
    expect(asked.y).toBeCloseTo(0);
    expect(foe.status['burning']).toBe(true);
    const burn = foe.status['burn'] as unknown as { shots: { basis: number }[] };
    expect(burn.shots.map((s) => s.basis)).toEqual([damage]);
    // The shatter does not thaw the foe.
    expect(foe.status['frozenUntil']).toBe(ice!.tick + fx.ctx.ticks(freezeS));
  });

  it('the next pair of rings meets the foe inside its Freeze immunity: no Freeze, no shatter', () => {
    const fx = fixture();
    const foe = still(fx, radius / 2, 0);
    expect(pairsAFreeze).toBeGreaterThan(1);
    run(fx, period(fx) + delay(fx) + span(fx));
    const hits = direct(fx);
    expect(hits.length).toBe(1 + 1 + 1 + 1);
    expect(hits.at(-1)!.amount).toBe(damage);
    expect(foe.status['frozenUntil']).toBeUndefined();
  });

  for (const form of ['elite', 'giant', 'boss'] as const) {
    it(`a ${form} takes the Freeze for boss_freeze_resistance of its length, so the fire ring shatters it only while that stands; ${form === 'elite' ? 'the push is the class share' : 'no push'}`, () => {
      const fx = fixture();
      const body = still(fx, radius / 2, 0, form);
      run(fx, delay(fx) + span(fx));
      const [ice, fire] = direct(fx);
      const until = ice!.tick + fx.ctx.ticks(freezeS * resisted);
      const stands = until > fire!.tick;
      expect(fire!.amount).toBe(stands ? damage * shatter : damage);
      // The check counts no shatter on a boss (check_weapons.py, "no shatter on a boss").
      if (form === 'boss') expect(stands).toBe(false);
      const asked = body.status['push'] as { x: number; y: number } | undefined;
      if (form === 'elite') expect(asked!.x).toBeCloseTo(pushL * settingNumber('elite_push_root_share'));
      else expect(asked).toBeUndefined();
    });
  }
});

describe('Frostfire Maelstrom: the stats, as the Pyre Nova (BALANCE-weapons.md l.1239)', () => {
  it('Area scales the rings\' last radius; the Pyre\'s cap stands over it and the cap of Area does not reach it', () => {
    const cap = settingNumber('w_pyre_radius_cap_L');
    const area = settingNumber('area_mult_cap');
    // The fusion's radius at the cap of Area stays under the Pyre's own cap: the cap never bites here.
    expect(radius * area).toBeLessThanOrEqual(cap);
    const fx = fixture();
    fx.state.build.derived.areaMult = area;
    // A window wide enough that the radial hold of every rider-centred attack (shapes.ts) does not bite first.
    const side = (radius * area) / settingNumber('area_local_short_side_share');
    fx.state.view.base = { ...fx.state.view.base, w: side, h: side };
    const inside = still(fx, (radius + radius * area) / 2, 0);
    const past = still(fx, 0, radius * area + band);
    run(fx, period(fx));
    expect(direct(fx).map((h) => h.enemyId)).toEqual([inside.id, inside.id]);
    expect(fx.hits.some((h) => h.enemyId === past.id)).toBe(false);
  });

  it('attack speed shortens the cooldown', () => {
    const fx = fixture();
    const rate = 1 + settingNumber('up_attack_speed');
    fx.state.build.derived.attackRateMult = rate;
    const shorter = fx.ctx.ticks(cooldown / rate);
    expect(shorter).toBeLessThan(period(fx));
    run(fx, shorter + 1);
    expect(fx.slot.own['attackNo']).toBe(1 + 1);
  });

  it('Projectile count, Duration, Projectile speed and pierce change nothing', () => {
    const plain = fixture();
    still(plain, radius / 2, 0);
    run(plain, period(plain));
    const fx = fixture();
    still(fx, radius / 2, 0);
    const d = fx.state.build.derived;
    d.extraCount += 1;
    d.extraPierce += 1;
    d.durationMult += 1;
    d.flightSpeedMult += 1;
    run(fx, period(fx));
    expect(fx.hits.map((h) => [h.tick, h.amount])).toEqual(plain.hits.map((h) => [h.tick, h.amount]));
  });
});
