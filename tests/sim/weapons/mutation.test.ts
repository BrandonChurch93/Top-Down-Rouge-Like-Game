// The mount's mutation stage effects (game-plan/BALANCE-build.md l.138 to l.196): the power of a line (LR56),
// and each line's stages. Every expected number is read from the data: the tuples mutation_<line>_<stage>
// in their written order, the stage shares, the caps, the check's budgets.
import { describe, expect, it } from 'vitest';
import { catalogue, settingNumber, settings, weapons as weaponRows } from '../../../src/data/index';
import { stepSeconds, stubRider } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, RiderModule } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, power } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { rideStraight, run, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';

const cap = settingNumber('rank_cap');
const list = (name: string) => (settings as Record<string, { value: unknown }>)[name]!.value as number[];
const shares = list('mutation_stage_share');
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const weaponOfLine = (line: string) => pool.find((id) => factsOf(id)!.element.toLowerCase() === line)!;

/** A rider module whose heal restores health, as the plan's: the stub heals nothing. */
const healing: RiderModule = {
  ...stubRider,
  heal(state, _ctx, amount) {
    const healed = Math.max(0, Math.min(amount, state.rider.maxHp - state.rider.hp));
    state.rider.hp += healed;
    return healed;
  },
};

/** The stages by their order: 1 carried at rank 1, 2 at the middle rank, 3 evolved. */
const AT: [number, Form][] = [[1, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];

/** A run that carries the line's weapon at the rank and form of a stage, far from every foe of the test's weapon. */
function line(name: string, stage: number): WeaponFixture {
  const [rank, form] = AT[stage - 1]!;
  const fx = weaponFixture(weaponOfLine(name), rank, form, { modules: { rider: healing } });
  // The fixture takes the lines off; made again, the build shows the line of the weapon it carries, alone.
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  expect(Object.entries(fx.state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toEqual([[name, stage]]);
  return fx;
}

/**
 * Every other line of the pool is put at its last stage, so that the shares pass the cap and f falls under 1.
 * The line under test keeps its stage.
 */
function crowded(fx: WeaponFixture): number {
  for (const id of pool) fx.state.build.mutation[factsOf(id)!.element] ??= shares.length;
  const f = power(fx.state).f;
  expect(f).toBeLessThan(1);
  return f;
}

/** The hits a line itself sent (its direct hits and the ticks of its Bleed and Burn). */
const sent = (fx: WeaponFixture, name: string) => fx.hits.filter((h) => h.weapon === mutationId(name));

/** The knight rides on alone: the bodies stay where they stand. */
function rideAlone(fx: Fixture): void {
  const r = fx.state.rider;
  const step = fx.state.build.derived.mountSpeed * stepSeconds() * r.facing;
  r.prev = { ...r.pos };
  r.pos.x += step;
  fx.state.view.x += step;
}

const tuple = (name: string) => {
  const v = (settings as Record<string, { value: unknown }>)[name]!.value;
  return Array.isArray(v) ? (v as number[]) : [v as number];
};

describe('the power of the mutations (LR56)', () => {
  it('D is the carried row\'s crowd budget of the plan\'s check; one stage-1 line is not clipped; P is D over the reference', () => {
    const id = pool[0]!;
    const fx = weaponFixture(id, 1);
    weapons.rebuild(fx.state, fx.ctx);
    const table = weaponRows[id]!.tables!.find((t) => t.header.includes('One target') && t.header.includes('Crowd'))!;
    const budget = Number(Object.entries(table.rows[0]!).find(([k]) => k.startsWith('Budget (column'))![1].raw);
    const pw = power(fx.state);
    expect(pw.D).toBe(budget);
    expect(pw.f).toBe(1);
    expect(pw.P).toBe(budget / settingNumber('mutation_dps_reference'));
  });

  it('every line at its last stage: all are scaled together by mutation_damage_cap over the sum of their shares', () => {
    const fx = weaponFixture(pool[0]!, 1);
    const lines = [...new Set(pool.map((id) => factsOf(id)!.element))];
    for (const element of lines) fx.state.build.mutation[element] = shares.length;
    expect(power(fx.state).f).toBeCloseTo(settingNumber('mutation_damage_cap') / (lines.length * shares.at(-1)!));
  });

  it('no line shown: nothing acts', () => {
    const fx = weaponFixture(pool[0]!, 1);
    fx.state.build.mutation = {};
    still(fx, 0, 0);
    run(fx, fx.ctx.ticks(cap), rideStraight);
    expect(fx.hits.every((h) => !h.weapon.startsWith('mutation_'))).toBe(true);
  });
});

describe('Steel', () => {
  const [minSpeed, rearm, bleedBasis, stacks] = tuple('mutation_steel_forged_plate');

  it('stage 1: riding at the ram speed into a body lays the Bleed and no direct hit; standing lays nothing', () => {
    const fx = line('steel', 1);
    expect(fx.state.build.derived.mountSpeed).toBeGreaterThanOrEqual(minSpeed!);
    // Behind the knight's facing reach, touching his body.
    const foe = still(fx, 0, settingNumber('rider_body_radius_L') / 2);
    run(fx, 1, rideStraight);
    const bleed = foe.status['bleed'] as { basis: number; weapon: string }[];
    const mine = bleed.filter((b) => b.weapon === mutationId('steel'));
    expect(mine.length).toBe(stacks);
    expect(mine[0]!.basis).toBeCloseTo(bleedBasis! * power(fx.state).P);
    expect(sent(fx, 'steel').length).toBe(0);

    const standing = line('steel', 1);
    const other = still(standing, 0, settingNumber('rider_body_radius_L') / 2);
    run(standing, standing.ctx.ticks(rearm!));
    expect(((other.status['bleed'] ?? []) as { weapon: string }[]).some((b) => b.weapon === mutationId('steel'))).toBe(false);
  });

  for (const stage of [2, 3]) {
    it(`stage ${stage}: a touching body takes the contact hit once a rearm, standing or riding`, () => {
      const fx = line('steel', stage);
      const hp = tuple(stage === 2 ? 'mutation_steel_war_barding' : 'mutation_steel_ironclad')[0]!;
      still(fx, 0, -settingNumber('rider_body_radius_L') / 2);
      const rearmTicks = fx.ctx.ticks(tuple('mutation_steel_war_barding')[1]!);
      run(fx, rearmTicks);
      expect(sent(fx, 'steel').length).toBe(1);
      expect(sent(fx, 'steel')[0]!.amount).toBeCloseTo(hp * power(fx.state).P);
      run(fx, 1);
      expect(sent(fx, 'steel').length).toBe(2);
    });
  }

  it('stage 3: a hit that removes rider health lets out the pulse: a push asked of every body in its radius, once a cooldown', () => {
    const fx = line('steel', 3);
    const [, radius, pushL, cooldown] = tuple('mutation_steel_ironclad');
    const pw = power(fx.state);
    const near = still(fx, 0, -(radius! * pw.G) / 2);
    const far = still(fx, 0, -(radius! * pw.G) * 2);
    run(fx, 1);
    expect(near.status['push']).toBeUndefined();
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    const asked = near.status['push'] as { x: number; y: number };
    expect(Math.hypot(asked.x, asked.y)).toBeCloseTo(pushL! * pw.f);
    expect(far.status['push']).toBeUndefined();
    delete near.status['push'];
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    expect(near.status['push']).toBeUndefined();
    run(fx, fx.ctx.ticks(cooldown!));
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    expect(near.status['push']).toBeDefined();
  });
});

describe('Fire', () => {
  const [, tickS, , ] = tuple('mutation_fire_trail_cadence');
  const names = ['mutation_fire_ember_hooves', 'mutation_fire_blazing_hooves', 'mutation_fire_scorched_earth'];
  for (const stage of [1, 2, 3]) {
    it(`stage ${stage}: a body on the trail takes the stage's tick and one Burn of its basis; the trail ends with its life`, () => {
      const [, life, hp, burnBasis] = tuple(names[stage - 1]!);
      const fx = line('fire', stage);
      const pw = power(fx.state);
      const foe = still(fx, 0, 0);
      run(fx, fx.ctx.ticks(tickS!) + 1, rideAlone);
      const ticks = sent(fx, 'fire').filter((h) => Math.abs(h.amount - hp! * pw.P) < Number.EPSILON * hp! * pw.P * cap);
      expect(ticks.length).toBeGreaterThanOrEqual(1);
      const burn = (foe.status['burn'] as unknown as { shots: { basis: number; weapon: string }[] }).shots[0]!;
      expect(burn.weapon).toBe(mutationId('fire'));
      expect(burn.basis).toBeCloseTo(burnBasis! * pw.P);
      // Long after the trail's life the line sends nothing more. (The weapon's own weaker Burn, laid on the
      // way, pays on to its own timer after the line's: BALANCE-build.md l.86; it is not the line's.)
      run(fx, fx.ctx.ticks(life!) + fx.ctx.ticks(settingNumber('status_burn_s')) + 1, rideAlone);
      const before = sent(fx, 'fire').length;
      run(fx, fx.ctx.ticks(tickS!) * 2, rideAlone);
      expect(sent(fx, 'fire').length).toBe(before);
    });
  }

  it('a knight who stands lays no trail', () => {
    const fx = line('fire', 1);
    still(fx, 0, 0);
    run(fx, fx.ctx.ticks(tickS!) * 2);
    expect(sent(fx, 'fire').length).toBe(0);
  });
});

describe('Storm', () => {
  const [, gallopS, sparkRadius] = tuple('mutation_storm_static_charge');
  const side = (fx: WeaponFixture, share: number) => still(fx, 0, -sparkRadius! * power(fx.state).G * share);

  it('stage 1: a gallop lays Shock on the bodies in the spark radius, with no damage; standing lays none', () => {
    const fx = line('storm', 1);
    const foe = side(fx, 1 / 2);
    run(fx, fx.ctx.ticks(gallopS!) + 2, rideStraight);
    expect(foe.status['shock']).toBeDefined();
    expect(sent(fx, 'storm').length).toBe(0);
    const standing = line('storm', 1);
    const other = side(standing, 1 / 2);
    run(standing, standing.ctx.ticks(gallopS!) + 2);
    expect(other.status['shock']).toBeUndefined();
  });

  it('stage 2: the arc hits the nearest body in its radius each period; stage 3: it then jumps to the closest unvisited', () => {
    const [period, radius, hp] = tuple('mutation_storm_stormcrest');
    const [jumps, jumpRadius, jumpHp] = tuple('mutation_storm_living_lightning');
    const two = line('storm', 2);
    const pw = power(two.state);
    const a = still(two, 0, -(radius! * pw.G) / 2);
    still(two, 0, -(radius! * pw.G) * 2);
    run(two, two.ctx.ticks(period!) + 1);
    expect(sent(two, 'storm').map((h) => [h.enemyId, h.amount])).toEqual([[a.id, hp! * pw.P]]);

    const three = line('storm', 3);
    const p3 = power(three.state);
    const first = still(three, 0, -(radius! * p3.G) / 2);
    const chain: Enemy[] = [];
    for (let i = 0; i < jumps! + 1; i++) chain.push(still(three, 0, -(radius! * p3.G) / 2 - ((i + 1) * jumpRadius! * p3.G) / 2));
    run(three, three.ctx.ticks(period!) + 1);
    expect(sent(three, 'storm').map((h) => h.enemyId)).toEqual([first.id, ...chain.slice(0, jumps).map((e) => e.id)]);
    expect(sent(three, 'storm').slice(1).every((h) => Math.abs(h.amount - jumpHp! * p3.P) <= Number.EPSILON * jumpHp! * p3.P)).toBe(true);
  });
});

describe('a mutation\'s marks and controls under the shared clip f (BLD l.170, l.171)', () => {
  it('Storm: the gallop\'s Shock pays the status bonus times f, and a weapon\'s hit on it takes that much more', () => {
    const [, gallopS, sparkRadius] = tuple('mutation_storm_static_charge');
    const fx = line('storm', 1);
    const f = crowded(fx);
    const foe = still(fx, 0, -(sparkRadius! * power(fx.state).G) / 2);
    run(fx, fx.ctx.ticks(gallopS!) + 2, rideStraight);
    expect((foe.status['shock'] as { share?: number }).share).toBeCloseTo(f);
    // A weapon's hit on a body that holds such a charge, beside the same hit on a body that holds none.
    const amountOn = (share: number | null) => {
      const sword = weaponFixture(weaponOfLine('steel'), 1);
      const body = still(sword, list('w_greatsword_radius_L')[0]! / 2, 0);
      if (share !== null) body.status['shock'] = { until: Number.MAX_SAFE_INTEGER, from: 0, share };
      run(sword, sword.ctx.ticks(list('w_greatsword_cooldown_s')[0]!));
      return sword.hits[0]!.amount;
    };
    expect(amountOn(f)).toBeCloseTo(amountOn(null) * (1 + settingNumber('status_shock_bonus') * f));
  });

  it('Frost: a Chill stack of the breath slows by the stack\'s slow times f', () => {
    const [period, length, , stacks] = tuple('mutation_frost_frost_breath');
    const fx = line('frost', 1);
    const f = crowded(fx);
    const foe = still(fx, (length! * power(fx.state).G) / 2, 0, 'elite');
    const lift = () => { delete foe.status['chill']; delete foe.status['chillShare']; delete foe.status['frozenUntil']; delete foe.status['freezeImmuneUntil']; };
    run(fx, fx.ctx.ticks(period!), lift);
    lift();
    // The tick of the breath, then one more for the statuses to be read into the body's slow.
    run(fx, 2);
    expect(foe.slowMult).toBeCloseTo(1 - stacks! * settingNumber('status_chill_slow_per_stack') * f);
  });

  it('Frost: the Winter Crown\'s Freeze lasts the status\'s time times f, never more than mutation_cc_cap\'s Freeze', () => {
    const [period, length] = tuple('mutation_frost_winter_crown');
    const freezeS = settingNumber('status_freeze_s');
    const most = list('mutation_cc_cap')[2]!;
    for (const crowd of [false, true]) {
      const fx = line('frost', 3);
      const f = crowd ? crowded(fx) : power(fx.state).f;
      const foe = still(fx, 0, 0);
      foe.pos.x += (length! * power(fx.state).G) / 2;
      foe.hpClass = 'Fodder';
      const lift = () => { delete foe.status['chill']; delete foe.status['frozenUntil']; delete foe.status['freezeImmuneUntil']; foe.stunUntil = 0; };
      run(fx, fx.ctx.ticks(period!), lift);
      lift();
      fx.slot.own['nextAt'] = fx.state.clock.tick + fx.ctx.ticks(period!);
      const at = fx.state.clock.tick;
      run(fx, 1);
      expect(foe.stunUntil - at).toBe(fx.ctx.ticks(Math.min(freezeS * f, most)));
    }
  });
});

describe('Frost', () => {
  const names = ['mutation_frost_frost_breath', 'mutation_frost_rime_horns', 'mutation_frost_winter_crown'];
  for (const stage of [1, 2, 3]) {
    it(`stage ${stage}: after one period the breath lays the stage's Chill on a body in its cone, none behind, and no damage`, () => {
      const [period, length, , stacks] = tuple(names[stage - 1]!);
      const fx = line('frost', stage);
      const reach = length! * power(fx.state).G;
      // Past the reach of the line's own weapon (the Longbow's arrows fly to it; its Chill is lifted each tick).
      const ahead = still(fx, reach / 2, 0, 'elite');
      const behind = still(fx, -reach / 2, 0, 'elite');
      const lift = () => { for (const e of fx.state.enemies) { delete e.status['chill']; delete e.status['frozenUntil']; delete e.status['freezeImmuneUntil']; } };
      run(fx, fx.ctx.ticks(period!), lift);
      lift();
      run(fx, 1, () => undefined);
      const chill = (e: Enemy) => ((e.status['chill'] ?? []) as number[]).length;
      expect(chill(behind)).toBe(0);
      expect(sent(fx, 'frost').length).toBe(0);
      const need = settingNumber('status_chill_stacks_to_freeze');
      // Fewer stacks than a Freeze needs stand as stacks; as many are consumed by the Freeze.
      if (stacks! < need) expect(chill(ahead)).toBeGreaterThanOrEqual(stacks!);
      else expect(ahead.status['freezeImmuneUntil']).toBeDefined();
    });
  }

  it('stage 3: a small body in the cone is Frozen outright', () => {
    const [period, length] = tuple('mutation_frost_winter_crown');
    const fx = line('frost', 3);
    const foe = still(fx, 0, 0);
    foe.pos.x += (length! * power(fx.state).G) / 2;
    foe.hpClass = 'Fodder';
    const lift = () => { delete foe.status['chill']; delete foe.status['frozenUntil']; delete foe.status['freezeImmuneUntil']; foe.stunUntil = 0; };
    run(fx, fx.ctx.ticks(period!), lift);
    lift();
    fx.slot.own['nextAt'] = fx.state.clock.tick + fx.ctx.ticks(period!);
    run(fx, 1);
    expect(foe.stunUntil).toBeGreaterThan(fx.state.clock.tick);
  });
});

describe('Holy', () => {
  it('stage 1: a kill heals Halo\'s health times P, never more than mutation_heal_cap_per_s in a second', () => {
    const fx = line('holy', 1);
    const capPerS = settingNumber('mutation_heal_cap_per_s');
    const ask = tuple('mutation_holy_halo')[0]! * power(fx.state).P;
    fx.state.rider.hp = fx.state.rider.maxHp / 2;
    const before = fx.state.rider.hp;
    // Bodies that die to the first hit they take, inside the line's own weapon's reach.
    for (let i = 0; i < cap; i++) still(fx, 0, 0).hp = Number.MIN_VALUE;
    const second = Math.round(1 / stepSeconds());
    const health: number[] = [];
    run(fx, fx.ctx.ticks(cap), () => health.push(fx.state.rider.hp));
    health.push(fx.state.rider.hp);
    expect(fx.state.enemies.every((e) => e.gone)).toBe(true);
    expect(fx.state.rider.hp - before).toBeGreaterThan(0);
    // No rolling second gives more than the cap, and no kill more than Halo asks.
    for (let i = 0; i < health.length; i++) {
      const gained = health[Math.min(i + second, health.length - 1)]! - health[i]!;
      expect(gained).toBeLessThanOrEqual(Math.min(capPerS, ask * cap) + Number.EPSILON);
    }
  });

  it('stage 2: the wings sweep the nearest small bodies of each flank outward, and deal nothing', () => {
    const [period, reach, , pushL, most] = tuple('mutation_holy_wings_of_light');
    const fx = line('holy', 2);
    const pw = power(fx.state);
    const body = settingNumber('rider_body_radius_L');
    const flank: Enemy[] = [];
    for (let i = 0; i < most! + 1; i++) flank.push(still(fx, 0, body + (reach! * pw.G * (i + 1)) / (most! + 2)));
    for (const e of flank) e.hpClass = 'Light';
    const big = still(fx, 0, -(body + (reach! * pw.G) / 2));
    run(fx, fx.ctx.ticks(period!));
    for (const e of fx.state.enemies) delete e.status['push'];
    run(fx, 1);
    const pushed = flank.filter((e) => e.status['push'] !== undefined);
    expect(pushed.map((e) => e.id)).toEqual(flank.slice(0, most).map((e) => e.id));
    const asked = pushed[0]!.status['push'] as { x: number; y: number };
    expect(asked.y).toBeCloseTo(pushL! * pw.f);
    expect(big.status['push']).toBeUndefined();
    expect(sent(fx, 'holy').length).toBe(0);
  });

  it('stage 3: the flash hits the strongest visible bodies, each once, with Smite on a big one', () => {
    const [period, most, hp] = tuple('mutation_holy_radiant_glory');
    const fx = line('holy', 3);
    const pw = power(fx.state);
    const far = fx.state.view.h / 2 - settingNumber('aim_view_margin_L');
    const elite = still(fx, 0, far, 'elite');
    const others: Enemy[] = [];
    for (let i = 0; i < most!; i++) others.push(still(fx, 0, -far));
    others[0]!.hp -= 1;
    run(fx, fx.ctx.ticks(period!) + 1);
    const flash = sent(fx, 'holy');
    expect(flash.map((h) => h.enemyId)).toEqual([elite.id, ...others.slice(1).map((e) => e.id)]);
    expect(flash[0]!.amount).toBeCloseTo(hp! * pw.P * (1 + settingNumber('status_smite_bonus')));
    expect(flash[1]!.amount).toBeCloseTo(hp! * pw.P);
  });
});

describe('Blight', () => {
  const marks = (e: Enemy) => ((e.status['rot'] ?? []) as { weapon: string; bonus: number }[]).filter((r) => r.weapon === mutationId('blight'));
  const rot = settingNumber('status_rot_damage_taken');

  it('stage 1: a touching body takes one Rot mark of the status bonus times f, at any speed', () => {
    const fx = line('blight', 1);
    const foe = still(fx, 0, -settingNumber('rider_body_radius_L') / 2);
    run(fx, 1);
    expect(marks(foe).map((r) => r.bonus)).toEqual([rot * power(fx.state).f]);
  });

  it('stage 2: a hit that removes rider health marks the nearest bodies in the puff, as many as the row says', () => {
    const [, radius, most] = tuple('mutation_blight_plague_hide');
    const fx = line('blight', 2);
    const reach = radius! * power(fx.state).G;
    const body = settingNumber('rider_body_radius_L');
    const near: Enemy[] = [];
    for (let i = 0; i < most! + 1; i++) near.push(still(fx, 0, -(body + ((reach - body) * (i + 1)) / (most! + 2))));
    run(fx, 1);
    expect(near.every((e) => marks(e).length === 0)).toBe(true);
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    expect(near.filter((e) => marks(e).length > 0).map((e) => e.id)).toEqual(near.slice(0, most).map((e) => e.id));
  });

  it('stage 3: the death of a Rotted body near the knight marks the nearest living round its corpse, at the raised bonus', () => {
    const [range, spread, , , raised] = tuple('mutation_blight_blightborn');
    const fx = line('blight', 3);
    const pw = power(fx.state);
    const body = settingNumber('rider_body_radius_L');
    // A body touching the knight is marked, then dies to the line's own weapon; one stands by its corpse.
    const doomed = still(fx, 0, -body / 2);
    const by = still(fx, 0, -(body + (Math.min(range!, spread!) * pw.G) / 2));
    run(fx, 1);
    expect(marks(doomed).length).toBe(1);
    expect(marks(by).length).toBe(0);
    doomed.hp = Number.MIN_VALUE;
    weapons.fire(fx.state, fx.ctx);
    // Whatever killed it this tick (a hit of the line's weapon, were it in reach) is not the test's matter:
    // the test kills it by the line's own next contact tick of Rot's bearer, a status tick or a hit.
    if (!doomed.gone) {
      fx.modules.enemies.damage(fx.state, fx.ctx, { enemyId: doomed.id, amount: 1, weapon: weaponOfLine('blight'), crit: false });
    }
    expect(doomed.gone).toBe(true);
    expect(marks(by).map((r) => r.bonus).every((b) => b === rot * pw.f * raised!)).toBe(true);
  });
});

describe('the ledger of a line', () => {
  it('in mutation_damage_window_s a line deals no more than D x its stage share x f x the window', () => {
    const fx = line('steel', 2);
    const pw = power(fx.state);
    const window = settingNumber('mutation_damage_window_s');
    const allowance = pw.D * shares[1]! * pw.f * window;
    const hp = tuple('mutation_steel_war_barding')[0]! * pw.P;
    // More touching bodies than the allowance pays for.
    const many = Math.ceil(allowance / hp / window) * 2;
    for (let i = 0; i < many; i++) still(fx, 0, -settingNumber('rider_body_radius_L') / 2);
    run(fx, fx.ctx.ticks(window));
    let sum = 0;
    for (const h of sent(fx, 'steel')) sum += h.amount;
    expect(sum).toBeLessThanOrEqual(allowance + Number.EPSILON * allowance);
    expect(sum).toBeGreaterThan(allowance / 2);
  });

  it('the ticks of a line\'s Bleed are written in its ledger too: no window of them passes the allowance', () => {
    const [, , bleedBasis] = tuple('mutation_steel_forged_plate');
    const fx = line('steel', 1);
    const pw = power(fx.state);
    const window = settingNumber('mutation_damage_window_s');
    const allowance = pw.D * shares[0]! * pw.f * window;
    // More bleeding bodies than the allowance pays for: each one's Bleed alone, by its basis and the status's share.
    const one = bleedBasis! * pw.P * settingNumber('status_bleed_dps_share');
    const many = Math.ceil(allowance / window / one) * 2;
    for (let i = 0; i < many; i++) still(fx, 0, -settingNumber('rider_body_radius_L') / 2);
    const span = fx.ctx.ticks(window);
    run(fx, span * 2, rideStraight);
    const ticks = sent(fx, 'steel');
    expect(ticks.length).toBeGreaterThan(0);
    let most = 0;
    for (const from of ticks) {
      let sum = 0;
      for (const h of ticks) if (h.tick >= from.tick && h.tick < from.tick + span) sum += h.amount;
      most = Math.max(most, sum);
    }
    expect(most).toBeLessThanOrEqual(allowance * (1 + Number.EPSILON * ticks.length));
    expect(most).toBeGreaterThan(allowance / 2);
  });
});
