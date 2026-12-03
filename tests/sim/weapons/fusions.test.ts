// S3 of work/PHASE-1-MAP.md, 3.8, for the two fusions whose parents are in the pool: Unbroken Charge and
// Comet Flail read the `One target` and `Crowd` columns of the plan's check (check_weapons.py, ev_fusion);
// the wave, the block, the fireball of each circle. Every expected number is read from the data or from the
// plan's check.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, checkTolerance, crowdReads, fusionRow, liftMarks, readPlan, rideStraight, rowSetting, run, settled, still, weaponFixture } from './helper';
import type { RiderHit } from '../../../src/sim/contract/index';
import type { WeaponFixture } from './helper';

/** A hit that would take health: its class and its damage are of no weight to a shield (any one enemy hit). */
const blow = (fx: WeaponFixture): RiderHit => ({ class: 'Hit', raw: fx.state.rider.maxHp, attack: 'contact', from: -1, contact: true });

describe('Unbroken Charge against the plan\'s check (check_weapons.py)', () => {
  const ID = 'unbroken_charge';
  const r = fusionRow(ID);
  const cooldown = settingNumber('f_unbroken_cooldown_s');
  const lanceLast = checkRows('knight_lance').filter((x) => x.form === 'base').at(-1)!;
  const jabReach = rowSetting('w_lance_jab_length_L', lanceLast);
  const model = readPlan('model/check_weapons.py');
  const block = model.slice(model.indexOf('if name == "Unbroken Charge":'));

  /** A number of the model's own lines for this fusion: an assumption of the check, UNKNOWN until play. */
  function modelNumber(pattern: RegExp): number {
    const m = pattern.exec(block);
    if (!m) throw new Error(`check_weapons.py: Unbroken Charge has no ${pattern}`);
    return Number(m[1]);
  }
  /** The share of attacks the check takes as couched. */
  const u = Math.exp(-settingNumber('f_unbroken_couch_s') / modelNumber(/u, ub = math\.exp\(-x\["couch_s"\] \/ ([\d.]+)\)/));
  /** The share of couched hits on a lone foe that land inside the wave. */
  const waveShare = modelNumber(/lone_wave = \(1 - u\) \* 1\.0 \+ u \* ([\d.]+)/);

  /** `n` foes down the lane, all inside the jab's reach (and so inside the wave). */
  function lane(fx: WeaponFixture, n: number): void {
    for (let i = 0; i < n; i++) still(fx, ((i + 1) * jabReach) / (n + 1), 0);
  }
  function standing(n: number): number {
    const fx = weaponFixture(ID, r.rank, r.form);
    lane(fx, n);
    return settled(fx, cooldown);
  }
  function riding(place: (fx: WeaponFixture) => void): number {
    const fx = weaponFixture(ID, r.rank, r.form);
    place(fx);
    return settled(fx, cooldown, rideStraight);
  }
  /** A lone foe in the couched lane past the wave, before the far part. */
  const pastWave = (fx: WeaponFixture) => still(fx, (settingNumber('f_unbroken_wave_radius_L') + rowSetting('w_lance_couch_length_L', lanceLast)) / 2, 0);

  it(`a still target takes the One target column, ${r.one}`, () => {
    const couched = waveShare * riding((fx) => lane(fx, 1)) + (1 - waveShare) * riding(pastWave);
    expect(Math.abs((1 - u) * standing(1) + u * couched - r.one)).toBeLessThanOrEqual(r.unit);
  });

  it(`a crowd takes the Crowd column, ${r.crowd}`, () => {
    const blended = (n: number) => (1 - u) * standing(n) + u * riding((fx) => lane(fx, n));
    expect(crowdReads(r, blended).off).toBeLessThanOrEqual(checkTolerance());
  });

  it('one wave an attack that hits, however many foes it hits; none from an attack that hits nothing', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const pierce = 1 + settingNumber('w_lance_jab_pierce');
    lane(fx, pierce);
    run(fx, fx.ctx.ticks(cooldown));
    const wave = fx.hits.filter((h) => h.amount === settingNumber('f_unbroken_wave_damage'));
    expect(wave.length).toBe(pierce);
    expect(new Set(wave.map((h) => h.enemyId)).size).toBe(pierce);
    expect(fx.state.enemies.every((e) => e.status['push'] !== undefined)).toBe(true);

    const empty = weaponFixture(ID, r.rank, r.form);
    // Behind the knight, inside the wave: the lance does not reach it, so no wave goes out.
    still(empty, -jabReach / 2, 0);
    run(empty, empty.ctx.ticks(cooldown));
    expect(empty.hits.length).toBe(0);
  });

  it('a couched thrust carries Smite on a big body and the far share past the Lance\'s reach', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const near = rowSetting('w_lance_couch_length_L', lanceLast);
    const elite = still(fx, jabReach / 2, 0, 'elite');
    const far = still(fx, (near + settingNumber('f_unbroken_couch_length_L')) / 2, 0);
    run(fx, fx.ctx.ticks(cooldown) * 2, rideStraight);
    const couch = settingNumber('f_unbroken_couch_damage');
    expect(fx.hits.some((h) => h.enemyId === elite.id && h.amount === couch * (1 + settingNumber('status_smite_bonus')))).toBe(true);
    expect(fx.hits.some((h) => h.enemyId === far.id && h.amount === couch * settingNumber('f_unbroken_far_share'))).toBe(true);
  });

  it('weapons.block (the contract\'s revision 1): the shield blocks one hit every f_unbroken_block_every_s while couched, none standing', () => {
    const standingKnight = weaponFixture(ID, r.rank, r.form);
    run(standingKnight, standingKnight.ctx.ticks(cooldown));
    expect(weapons.block?.(standingKnight.state, standingKnight.ctx, blow(standingKnight))).toBe(false);

    const fx = weaponFixture(ID, r.rank, r.form);
    run(fx, fx.ctx.ticks(settingNumber('f_unbroken_couch_s')) + 1, rideStraight);
    expect(weapons.block?.(fx.state, fx.ctx, blow(fx))).toBe(true);
    expect(weapons.block?.(fx.state, fx.ctx, blow(fx))).toBe(false);
    run(fx, fx.ctx.ticks(settingNumber('f_unbroken_block_every_s')), rideStraight);
    expect(weapons.block?.(fx.state, fx.ctx, blow(fx))).toBe(true);
  });
});

describe('Comet Flail against the plan\'s check (check_weapons.py)', () => {
  const ID = 'comet_flail';
  const r = fusionRow(ID);
  const period = settingNumber('f_comet_period_s');
  const chain = settingNumber('f_comet_chain_L');
  const grid = settingNumber('aim_densest_grid_L');

  /** `n` foes on the comet's circle, side by side on an arc of two grid steps: one group for the fireball. */
  function group(fx: WeaponFixture, n: number): void {
    for (let i = 0; i < n; i++) {
      const a = TURN / 2 + (i * (grid + grid)) / n / chain;
      still(fx, Math.cos(a) * chain, Math.sin(a) * chain);
    }
  }
  function measure(n: number): number {
    const fx = weaponFixture(ID, r.rank, r.form);
    group(fx, n);
    return settled(fx, period, liftMarks);
  }

  it(`a still target takes the One target column, ${r.one}`, () => {
    expect(Math.abs(measure(1) - r.one)).toBeLessThanOrEqual(r.unit);
  });

  it(`a crowd takes the Crowd column, ${r.crowd}`, () => {
    expect(crowdReads(r, measure).off).toBeLessThanOrEqual(checkTolerance());
  });

  it('the comet lays Burn and Rot; each full circle hurls one fireball that pushes', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    group(fx, 1);
    const foe = fx.state.enemies[0]!;
    run(fx, fx.ctx.ticks(period) * 2);
    expect(foe.status['burn']).toBeDefined();
    expect(foe.status['rot']).toBeDefined();
    // The fireballs counted with Rot lifted, so that a blast is told by the row's damage.
    const counted = weaponFixture(ID, r.rank, r.form);
    group(counted, 1);
    const circles = settingNumber('rank_cap');
    run(counted, counted.ctx.ticks(period) * circles + counted.ctx.ticks(settingNumber('w_fireball_windup_s') + settingNumber('w_fireball_lob_s')) + 1, liftMarks);
    expect(counted.hits.filter((h) => h.amount === settingNumber('f_comet_blast_damage')).length).toBe(circles);
    const asked = foe.status['push'] as { x: number; y: number };
    expect(Math.hypot(asked.x, asked.y)).toBeGreaterThan(0);
  });

  it('a foe off the chain and in reach takes the fireball alone; out of reach nothing is hurled', () => {
    const reach = settingNumber('aim_reach_densest_L');
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, 0, reach - grid);
    run(fx, fx.ctx.ticks(period) * 2);
    expect(fx.hits.some((h) => h.amount === settingNumber('f_comet_blast_damage'))).toBe(true);
    expect(fx.hits.some((h) => h.amount === settingNumber('f_comet_comet_damage'))).toBe(false);

    const none = weaponFixture(ID, r.rank, r.form);
    still(none, 0, reach + reach);
    run(none, none.ctx.ticks(period) * 2);
    expect(none.hits.length).toBe(0);
  });
});
