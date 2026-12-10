// What every hit of the weapons tells a guard (the manager's ruling of Dec 2, 2026, Part 1 point 1; the lead's
// order of 10:47 PM MT; contract 2's names on EnemyHit: kind, from, pierces, and smite for a
// Smite hit, GAME-PLAN-settings.md l.38). One line a weapon: where the hit comes from (the knight's place, a
// place of its own, or none), direct or area (burst and field of BALANCE-weapons.md l.48 to l.58 are area),
// and whether it pierces. A tick of a status is kind status, with no place. Also the body's `burning` key.
// No number of the game is typed here: every place and time is computed from the settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { checkRows, forward, fusionRow, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';

type Sent = Landed;
type Place = 'knight' | 'own' | 'none';
/** A hit as a guard reads it: its kind, where it comes from, whether it pierces. */
type Line = `${'direct' | 'area'}, from ${Place}, ${'pierces' | 'no pierce'}`;

const same = (a: Vec, b: Vec) => a.x === b.x && a.y === b.y;
const away = (a: Vec, b: Vec) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

interface Ride { fx: WeaponFixture; hits: Sent[]; knightAt: Map<number, Vec> }

/** Runs the weapon for `ticks`, the knight standing or riding straight, and keeps where he stood on each tick. */
function ride(fx: WeaponFixture, ticks: number, riding = false): Ride {
  const knightAt = new Map<number, Vec>();
  run(fx, ticks, (f: Fixture) => {
    if (riding) rideStraight(f);
    knightAt.set(f.state.clock.tick, { ...f.state.rider.pos });
  });
  return { fx, hits: fx.hits as Sent[], knightAt };
}

/** The same, the knight riding on alone at the build's mount speed: the bodies stay where they stand. */
function rideOn(fx: WeaponFixture, ticks: number): Ride {
  const knightAt = new Map<number, Vec>();
  run(fx, ticks, (f: Fixture) => {
    const r = f.state.rider;
    const step = f.state.build.derived.mountSpeed * stepSeconds();
    const way = forward(f);
    r.prev = { ...r.pos };
    r.pos.x += step * way.x;
    r.pos.y += step * way.y;
    f.state.view.x += step * way.x;
    f.state.view.y += step * way.y;
    knightAt.set(f.state.clock.tick, { ...r.pos });
  });
  return { fx, hits: fx.hits as Sent[], knightAt };
}

const placeOf = (r: Ride, h: Sent): Place => (h.from === undefined ? 'none' : same(h.from, r.knightAt.get(h.tick)!) ? 'knight' : 'own');
const lineOf = (r: Ride, h: Sent): Line => `${h.kind as 'direct' | 'area'}, from ${placeOf(r, h)}, ${h.pierces === true ? 'pierces' : 'no pierce'}`;
/** The lines of the hits that are not a status's ticks, each once, in order of first sight. */
const lines = (r: Ride, of: (h: Sent) => boolean = () => true) => [...new Set(r.hits.filter((h) => h.kind !== 'status' && of(h)).map((h) => lineOf(r, h)))].sort();

const first = (id: string) => checkRows(id)[0]!;
const evolved = (id: string) => checkRows(id).at(-1)!;
const make = (id: string, r: CheckRow) => weaponFixture(id, r.rank, r.form);
const ticksOf = (fx: WeaponFixture, name: string, r: CheckRow) => fx.ctx.ticks(rowSetting(name, r));
const pierce = (yes: boolean) => (yes ? 'pierces' : 'no pierce');
const reach = settingNumber('aim_reach_nearest_L');

describe('every hit says its kind; a tick of a status is kind status and has no place', () => {
  it('the Greatsword\'s cuts and its Bleed', () => {
    const r = first('greatsword');
    const fx = make('greatsword', r);
    still(fx, rowSetting('w_greatsword_radius_L', r) / 2, 0);
    const got = ride(fx, ticksOf(fx, 'w_greatsword_cooldown_s', r) + fx.ctx.ticks(settingNumber('status_dot_tick_s')));
    expect(got.hits.every((h) => h.kind === 'direct' || h.kind === 'area' || h.kind === 'status')).toBe(true);
    const ticks = got.hits.filter((h) => h.kind === 'status');
    expect(ticks.length).toBeGreaterThan(0);
    for (const h of ticks) {
      expect(h.from).toBeUndefined();
      expect(h.pierces).toBeUndefined();
      expect(h.smite).toBeUndefined();
    }
  });
});

describe('one line a weapon: where its hit comes from, direct or area, the pierce', () => {
  for (const r of [first('greatsword'), evolved('greatsword')]) {
    it(`Greatsword, ${r.label} (sweep): a cut from the knight's place, direct, no pierce`, () => {
      const fx = make('greatsword', r);
      still(fx, rowSetting('w_greatsword_radius_L', r) / 2, 0);
      still(fx, -rowSetting('w_greatsword_radius_L', r) / 2, 0);
      expect(lines(ride(fx, ticksOf(fx, 'w_greatsword_cooldown_s', r)))).toEqual(['direct, from knight, no pierce']);
    });
  }

  it('Knight\'s Lance (line): a jab from the knight\'s place, direct, piercing by w_lance_jab_pierce; a couched thrust pierces all', () => {
    const r = first('knight_lance');
    const jab = make('knight_lance', r);
    still(jab, rowSetting('w_lance_jab_length_L', r) / 2, 0);
    expect(lines(ride(jab, ticksOf(jab, 'w_lance_cooldown_s', r)))).toEqual([`direct, from knight, ${pierce(settingNumber('w_lance_jab_pierce') > 0)}`]);
    const couched = make('knight_lance', r);
    const foe = still(couched, rowSetting('w_lance_couch_length_L', r) / 2, 0);
    const got = ride(couched, ticksOf(couched, 'w_lance_couch_s', r) + ticksOf(couched, 'w_lance_cooldown_s', r) + ticksOf(couched, 'w_lance_cooldown_s', r), true);
    const thrusts = got.hits.filter((h) => h.enemyId === foe.id && h.amount === rowSetting('w_lance_couch_damage', r));
    expect(thrusts.length).toBeGreaterThan(0);
    expect([...new Set(thrusts.map((h) => lineOf(got, h)))]).toEqual(['direct, from knight, pierces']);
  });

  it('Knight\'s Lance, evolved: the light burst at the line\'s end is an area hit from its own centre', () => {
    const r = evolved('knight_lance');
    const fx = make('knight_lance', r);
    const v = fx.state.view;
    const end = Math.min(rowSetting('w_lance_couch_length_L', r), v.x + v.w / 2 - fx.state.rider.pos.x);
    const foe = still(fx, end, 0);
    const got = ride(fx, ticksOf(fx, 'w_lance_couch_s', r) + ticksOf(fx, 'w_lance_cooldown_s', r) + ticksOf(fx, 'w_lance_cooldown_s', r), true);
    expect(lines(got)).toEqual(['area, from own, no pierce', 'direct, from knight, pierces']);
    const burst = got.hits.find((h) => h.kind === 'area')!;
    expect(away(burst.from!, got.knightAt.get(burst.tick)!)).toBeCloseTo(end);
    expect(burst.enemyId).toBe(foe.id);
    // The couched hit of the evolved row carries Smite on a body Smite acts on only: a regular takes none.
    expect(got.hits.some((h) => h.smite !== undefined)).toBe(false);
  });

  for (const r of [first('spiked_flail'), evolved('spiked_flail')]) {
    it(`Spiked Flail, ${r.label} (orbit): from the ball's place, direct, no pierce`, () => {
      const fx = make('spiked_flail', r);
      const chain = rowSetting('w_flail_chain_L', r);
      still(fx, 0, chain);
      const got = ride(fx, ticksOf(fx, 'w_flail_period_s', r));
      expect(lines(got)).toEqual(['direct, from own, no pierce']);
      // The ball is on its chain.
      for (const h of got.hits.filter((x) => x.kind === 'direct')) expect(away(h.from!, got.knightAt.get(h.tick)!)).toBeCloseTo(chain);
    });
  }

  it('Longbow (single): from the arrow\'s place, on the side it flies in from; it pierces when the row or Fletching gives a pierce', () => {
    for (const r of checkRows('longbow')) {
      for (const fletching of [false, true]) {
        const fx = make('longbow', r);
        // The relic's pierce, as the build would hold it at its cap (stats.ts, extraPierce).
        if (fletching) fx.state.build.derived.extraPierce = settingNumber('extra_pierce_cap');
        const foe = still(fx, reach / 2, 0);
        const got = ride(fx, ticksOf(fx, 'w_longbow_cooldown_s', r) + ticksOf(fx, 'w_longbow_cooldown_s', r));
        const count = rowSetting('w_longbow_pierce', r) + fx.state.build.derived.extraPierce;
        expect(lines(got)).toEqual([`direct, from own, ${pierce(count > 0)}`]);
        for (const h of got.hits.filter((x) => x.kind === 'direct')) {
          // Between the knight and the body, short of the body.
          expect(h.from!.x).toBeGreaterThan(got.knightAt.get(h.tick)!.x);
          expect(h.from!.x).toBeLessThan(foe.pos.x);
          expect(h.from!.y).toBe(foe.pos.y);
        }
      }
    }
    // The lead's pick: a relic's pierce counts. Fletching alone makes a row without a pierce pierce.
    expect(settingNumber('extra_pierce_cap')).toBeGreaterThan(0);
  });

  for (const r of [first('fireball'), evolved('fireball')]) {
    it(`Fireball, ${r.label} (burst): an area hit from the blast's centre`, () => {
      const fx = make('fireball', r);
      const foe = still(fx, settingNumber('aim_reach_densest_L') / 2, 0);
      const got = ride(fx, ticksOf(fx, 'w_fireball_cooldown_s', r) + ticksOf(fx, 'w_fireball_cooldown_s', r));
      expect(lines(got)).toEqual(['area, from own, no pierce']);
      for (const h of got.hits.filter((x) => x.kind === 'area')) expect(away(h.from!, foe.pos)).toBeLessThanOrEqual(rowSetting('w_fireball_radius_L', r) + settingNumber('aim_densest_grid_L'));
    });
  }

  it('Thunder Bell (single): a bolt from the sky is direct and has no place; evolved, a jump comes from the body it leaves, a return has no place', () => {
    const r = first('thunder_bell');
    const fx = make('thunder_bell', r);
    still(fx, reach / 2, 0);
    expect(lines(ride(fx, ticksOf(fx, 'w_bell_cooldown_s', r) + ticksOf(fx, 'w_bell_cooldown_s', r)))).toEqual(['direct, from none, no pierce']);

    const e = evolved('thunder_bell');
    const two = make('thunder_bell', e);
    const near = still(two, reach / 2, 0);
    const far = still(two, reach / 2 + rowSetting('w_bell_chain_range_L', e) / 2, 0);
    const got = ride(two, ticksOf(two, 'w_bell_cooldown_s', e) + ticksOf(two, 'w_bell_cooldown_s', e));
    expect(lines(got)).toEqual(['direct, from none, no pierce', 'direct, from own, no pierce']);
    const jumps = got.hits.filter((h) => h.from !== undefined);
    expect(jumps.length).toBeGreaterThan(0);
    for (const h of jumps) expect(same(h.from!, h.enemyId === far.id ? near.pos : far.pos)).toBe(true);

    // Alone, the unused jump returns to the bolt's target: a made amount with no place.
    const lone = make('thunder_bell', e);
    still(lone, reach / 2, 0);
    expect(lines(ride(lone, ticksOf(lone, 'w_bell_cooldown_s', e) + ticksOf(lone, 'w_bell_cooldown_s', e)))).toEqual(['direct, from none, no pierce']);
  });

  for (const r of [first('frost_horn'), evolved('frost_horn')]) {
    it(`Frost Horn, ${r.label} (sweep): a gust from the knight's place, direct, no pierce`, () => {
      const fx = make('frost_horn', r);
      still(fx, rowSetting('w_horn_length_L', r) / 2, 0);
      expect(lines(ride(fx, ticksOf(fx, 'w_horn_cooldown_s', r) + ticksOf(fx, 'w_horn_cooldown_s', r)))).toEqual(['direct, from knight, no pierce']);
    });
  }

  for (const r of [first('censer'), evolved('censer')]) {
    it(`Censer, ${r.label} (field): an area hit, its centre the knight's place`, () => {
      const fx = make('censer', r);
      still(fx, rowSetting('w_censer_radius_L', r) / 2, 0);
      expect(lines(ride(fx, ticksOf(fx, 'w_censer_tick_s', r) + ticksOf(fx, 'w_censer_tick_s', r)))).toEqual(['area, from knight, no pierce']);
    });
  }

  for (const r of [first('iron_bulwark'), evolved('iron_bulwark')]) {
    it(`Iron Bulwark, ${r.label} (burst): an area hit, the wave's centre the knight's place`, () => {
      const fx = make('iron_bulwark', r);
      still(fx, rowSetting('w_bulwark_radius_L', r) / 2, 0);
      expect(lines(ride(fx, ticksOf(fx, 'w_bulwark_pulse_s', r) + ticksOf(fx, 'w_bulwark_pulse_s', r)))).toEqual(['area, from knight, no pierce']);
    });
  }

  for (const r of [first('blight_curse'), evolved('blight_curse')]) {
    it(`Blight Curse, ${r.label} (chain): a curse is direct and has no place, on its strike, its jumps and its returns`, () => {
      const fx = make('blight_curse', r);
      still(fx, reach / 2, 0);
      still(fx, reach / 2 + settingNumber('w_curse_jump_range_L') / 2, 0);
      const got = ride(fx, ticksOf(fx, 'w_curse_cooldown_s', r) + ticksOf(fx, 'w_curse_cooldown_s', r));
      expect(new Set(got.hits.map((h) => h.enemyId)).size).toBeGreaterThan(1);
      expect(lines(got)).toEqual(['direct, from none, no pierce']);
    });
  }

  it('Comet Flail (fusion): the comet is direct from the ball\'s place; its fireball\'s blast an area hit from the blast\'s centre', () => {
    const r = fusionRow('comet_flail');
    const fx = make('comet_flail', r);
    const chain = settingNumber('f_comet_chain_L');
    still(fx, 0, chain);
    const period = fx.ctx.ticks(settingNumber('f_comet_period_s'));
    const got = ride(fx, period + period + period);
    expect(lines(got)).toEqual(['area, from own, no pierce', 'direct, from own, no pierce']);
    expect(lines(got, (h) => h.amount === settingNumber('f_comet_comet_damage'))).toEqual(['direct, from own, no pierce']);
  });

  it('Unbroken Charge (fusion): a jab and a couched thrust from the knight\'s place, direct, piercing; the wave an area hit from the knight\'s place', () => {
    const r = fusionRow('unbroken_charge');
    const cooldown = settingNumber('f_unbroken_cooldown_s');
    const jab = make('unbroken_charge', r);
    still(jab, rowSetting('w_lance_jab_length_L', evolved('knight_lance')) / 2, 0);
    const stood = ride(jab, jab.ctx.ticks(cooldown) + jab.ctx.ticks(cooldown));
    expect(lines(stood)).toEqual(['area, from knight, no pierce', `direct, from knight, ${pierce(settingNumber('w_lance_jab_pierce') > 0)}`].sort());
    const couched = make('unbroken_charge', r);
    still(couched, settingNumber('f_unbroken_wave_radius_L') / 2, 0, 'elite');
    const rode = ride(couched, couched.ctx.ticks(settingNumber('f_unbroken_couch_s')) + couched.ctx.ticks(cooldown) + couched.ctx.ticks(cooldown), true);
    expect(lines(rode, (h) => h.amount !== settingNumber('f_unbroken_jab_damage'))).toEqual(['area, from knight, no pierce', 'direct, from knight, pierces']);
    // The couched hit carries Smite (BALANCE-weapons.md l.1099): on an elite the hit says so, and the wave does not.
    const smote = rode.hits.filter((h) => h.smite === true);
    expect(smote.length).toBeGreaterThan(0);
    expect(smote.every((h) => h.kind === 'direct' && h.pierces === true)).toBe(true);
    expect(rode.hits.filter((h) => h.kind === 'area').every((h) => h.smite === undefined)).toBe(true);
  });
});

describe('the Smite flag of a hit (GAME-PLAN-settings.md l.38; BALANCE-build.md l.89)', () => {
  it('a row that marks its hit with Smite sets the flag on a body Smite acts on, and on no other', () => {
    const r = evolved('censer');
    expect(rowSetting('w_censer_damage', r)).toBeGreaterThan(0);
    const fx = make('censer', r);
    const radius = rowSetting('w_censer_radius_L', r);
    const regular = still(fx, radius / 2, 0);
    const big: Enemy[] = (['elite', 'namedElite', 'giant', 'boss'] as const).map((form) => still(fx, 0, radius / 2, form));
    const got = ride(fx, ticksOf(fx, 'w_censer_tick_s', r) + ticksOf(fx, 'w_censer_tick_s', r));
    const smites = got.hits.some((h) => h.smite === true);
    // The row's own word: where the evolved Censer carries Smite every big body's hit is flagged and raised.
    const flagged = new Set(got.hits.filter((h) => h.smite === true).map((h) => h.enemyId));
    expect(flagged.has(regular.id)).toBe(false);
    if (smites) {
      expect(flagged).toEqual(new Set(big.map((e) => e.id)));
      const raised = rowSetting('w_censer_damage', r) * (1 + settingNumber('status_smite_bonus'));
      for (const h of got.hits.filter((x) => x.smite === true)) expect(h.amount).toBeCloseTo(raised);
      for (const h of got.hits.filter((x) => x.enemyId === regular.id)) expect(h.amount).toBeCloseTo(rowSetting('w_censer_damage', r));
    }
    expect(smites).toBe(true);
  });
});

describe('the body\'s `burning` key (CONTRACT 2, SharedStatus.burning; BALANCE-build.md l.92)', () => {
  it('stands while a Burn stands on the body and is taken off with the last Burn', () => {
    // The first row of the check whose blast lays Burn.
    const r = checkRows('fireball').find((x) => rowSetting('w_fireball_burn', x) as unknown === true)!;
    const fx = make('fireball', r);
    const foe = still(fx, settingNumber('aim_reach_densest_L') / 2, 0);
    expect(foe.status['burning']).toBeUndefined();
    let seen = 0;
    run(fx, ticksOf(fx, 'w_fireball_cooldown_s', r) + ticksOf(fx, 'w_fireball_cooldown_s', r), () => {
      expect(foe.status['burning'] === true).toBe(foe.status['burn'] !== undefined);
      if (foe.status['burning'] === true) seen += 1;
    });
    expect(seen).toBeGreaterThan(0);
    // The weapon is put down: the Burn runs out, and the key goes with it.
    fx.state.build.weapons = [];
    weapons.rebuild(fx.state, fx.ctx);
    run(fx, fx.ctx.ticks(settingNumber('status_burn_s')) + 1);
    expect(foe.status['burn']).toBeUndefined();
    expect('burning' in foe.status).toBe(false);
  });
});

describe('the mount\'s mutations (the lead\'s pick: the place and the kind of the line\'s own body, else none)', () => {
  it('a line\'s hits say their kind, and a status tick of a line is kind status', () => {
    const cap = settingNumber('rank_cap');
    const seen = new Map<string, Set<string>>();
    // One weapon of each line of the pool; the line's name is the weapon's element in the catalogue.
    for (const id of ['greatsword', 'fireball', 'thunder_bell', 'censer']) {
      const line = factsOf(id)!.element.toLowerCase();
      const fx = weaponFixture(id, cap, 'evolved');
      weapons.rebuild(fx.state, fx.ctx);
      fx.state.build.derived.critChancePct = 0;
      // Bodies the mount rides through, and one a way off for the lines that reach.
      const body = settingNumber('rider_body_radius_L');
      still(fx, body, 0, 'elite');
      still(fx, body + body, 0);
      still(fx, reach / 2, 0);
      // The Fire line's trail lies behind the mount: there the knight rides on alone, over the bodies.
      const alone = line === 'fire';
      const ticks = fx.ctx.ticks(settingNumber('status_burn_s')) * cap;
      const got = alone ? rideOn(fx, ticks) : ride(fx, ticks, true);
      const own = got.hits.filter((h) => h.weapon === mutationId(line));
      expect(own.every((h) => h.kind !== undefined)).toBe(true);
      seen.set(line, new Set(own.filter((h) => h.kind !== 'status').map((h) => lineOf(got, h))));
    }
    expect([...seen.get('steel')!]).toEqual(['direct, from knight, no pierce']);
    // The trail's hit comes from the piece's newer end, which is the knight's place on the tick it is laid.
    expect([...seen.get('fire')!]).toContain('area, from own, no pierce');
    expect([...seen.get('fire')!].every((l) => l.startsWith('area') && l.endsWith('no pierce'))).toBe(true);
    expect([...seen.get('storm')!].sort()).toEqual(['direct, from knight, no pierce', 'direct, from own, no pierce']);
    expect([...seen.get('holy')!]).toEqual(['direct, from none, no pierce']);
  });
});
