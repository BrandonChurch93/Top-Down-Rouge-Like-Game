// THE EDGES OF THE MOUNT'S MUTATION LINES THAT NO FAST TEST HELD (the lead's wh29 of Dec 10, 2026, 5:28 PM MT:
// a sweep of small changes over the weapons' own rules, tests alone).
//
// HOW THEY WERE FOUND: 40 places of src/sim/weapons/mutation.ts, drawn by the seed 20261210 from the 283
// places of the file where one sign may be turned (`<` and `<=`, `>` and `>=`, `+` and `-`, `*` and `/`, `&&`
// and `||`, `===` and `!==`, a `!` taken off, `min` and `max`, `true` and `false`), each turned alone and
// ridden against the 93 fast files of tests/sim/weapons. A change that stood is held here by a clause that
// is red on the change and green on the rule as it stands. Each clause names its place (the line of
// mutation.ts at main caf5e0f3) and the sign that stood.
//
// No number of the game is typed: every expected number is read from the data (the tuples
// mutation_<line>_<stage>, the caps, the statuses), from the build's own power, or from the fixture.
import { describe, expect, it } from 'vitest';
import { catalogue, settingNumber, settings } from '../../../src/data/index';
import { solidCapsule, stepSeconds, stubRider } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, RiderModule, SimEvent } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, power } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { forward, ridden, rideStraight, run, still, weaponFixture } from '../weapons/helper';
import type { Form, WeaponFixture } from '../weapons/helper';

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

const cap = settingNumber('rank_cap');
const tuple = (name: string) => {
  const v = (settings as Record<string, { value: unknown }>)[name]!.value;
  return Array.isArray(v) ? (v as number[]) : [v as number];
};
const shares = tuple('mutation_stage_share');
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const weaponOfLine = (line: string) => pool.find((id) => factsOf(id)!.element.toLowerCase() === line)!;
const elementOf = (line: string) => factsOf(weaponOfLine(line))!.element;
const body = settingNumber('rider_body_radius_L');

/** Every call of the rider's heal, in order: the tick and what was asked. */
interface Heals { calls: { tick: number; asked: number }[] }

/** A rider module whose heal restores health, as the plan's (the stub heals nothing), and keeps what was asked of it. */
function healing(kept: Heals): RiderModule {
  return {
    ...stubRider,
    heal(state, _ctx, amount) {
      kept.calls.push({ tick: state.clock.tick, asked: amount });
      const healed = Math.max(0, Math.min(amount, state.rider.maxHp - state.rider.hp));
      state.rider.hp += healed;
      return healed;
    },
  };
}

/** The stages by their order: 1 carried at rank 1, 2 at the middle rank, 3 evolved (as tests/sim/weapons/mutation.test.ts). */
const AT: [number, Form][] = [[1, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];

/** A run that carries the line's weapon at the rank and form of a stage, and shows that line alone. */
function line(name: string, stage: number, kept: Heals = { calls: [] }): WeaponFixture {
  const [rank, form] = AT[stage - 1]!;
  const fx = weaponFixture(weaponOfLine(name), rank, form, { modules: { rider: healing(kept) } });
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  expect(Object.entries(fx.state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toEqual([[name, stage]]);
  return fx;
}

/** Every other line of the pool at its last stage: the shares pass the cap and f falls under 1. */
function crowded(fx: WeaponFixture): number {
  for (const id of pool) fx.state.build.mutation[factsOf(id)!.element] ??= shares.length;
  const f = power(fx.state).f;
  expect(f).toBeLessThan(1);
  return f;
}

/** The shapes a line said on the last tick that ran (state.shapes, contract 3). */
const shapesOf = (fx: WeaponFixture, name: string) => fx.state.shapes.filter((s) => s.weapon === mutationId(name)).map((s) => s.shape);

/** The hits a line itself sent. */
const sent = (fx: WeaponFixture, name: string) => fx.hits.filter((h) => h.weapon === mutationId(name));

/** One tick of step 7, as helper.ts's `run`, with the `fire` beats a line said on it. */
function beatsOfTick(fx: WeaponFixture, name: string): Fired[] {
  fx.ctx.takeEvents();
  weapons.fire(fx.state, fx.ctx);
  const fired = fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === mutationId(name) && e.beat === 'fire');
  fx.state.clock.tick += 1;
  return fired;
}

/** The knight rides on alone along his way forward: the bodies stay where they stand. */
function rideAlone(fx: Fixture): void {
  const r = fx.state.rider;
  const step = fx.state.build.derived.mountSpeed * stepSeconds();
  const way = forward(fx);
  r.prev = { ...r.pos };
  r.pos.x += step * way.x;
  r.pos.y += step * way.y;
  fx.state.view.x += step * way.x;
  fx.state.view.y += step * way.y;
}

/** The longest a scene waits for a weapon's own hit: the plan's ledger window. */
const waitTicks = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('mutation_damage_window_s'));

/** One tick at a time until `done`, no longer than the wait; true when it came. */
function runUntil(fx: WeaponFixture, done: () => boolean): boolean {
  for (let t = waitTicks(fx); t > 0 && !done(); t--) run(fx, 1);
  return done();
}

/** The length of the push that stands on a body, 0 for none. */
function pushOn(e: Enemy): number {
  const asked = e.status['push'] as { x: number; y: number } | undefined;
  return asked ? Math.hypot(asked.x, asked.y) : 0;
}

/** The Rot marks the Blight line itself laid on a body. */
const marks = (e: Enemy) => ((e.status['rot'] ?? []) as { weapon: string; bonus: number }[]).filter((r) => r.weapon === mutationId('blight'));

describe('Steel: the contact and the pulse', () => {
  it('l.311 (`told = true` to false): two bodies that touch on one tick are one beat of the line, not one each', () => {
    const fx = line('steel', 2);
    still(fx, 0, -body / 2);
    still(fx, 0, body / 2);
    const fired = beatsOfTick(fx, 'steel');
    expect(sent(fx, 'steel').length).toBe(fx.state.enemies.length);
    expect(fired.length).toBe(1);
  });

  it('l.320 (`+` to `-`): inside the cooldown no hit on the knight lets the pulse out, on its last tick as on its first; on the tick it ends the pulse goes off again', () => {
    const [, radius, , cooldown] = tuple('mutation_steel_ironclad');
    const fx = line('steel', 3);
    const circle = () => shapesOf(fx, 'steel').filter((s) => s.kind === 'circle');
    const hurt = () => {
      fx.state.stats.hitsTaken += 1;
      return beatsOfTick(fx, 'steel');
    };
    // The line counts the knight's hits from the first tick it runs: one tick before the first hit.
    run(fx, 1);
    // No body stands by: the pulse is its circle and its beat, and nothing else of the line speaks.
    expect(hurt().length).toBe(1);
    expect(circle()).toEqual([{ kind: 'circle', x: fx.state.rider.pos.x, y: fx.state.rider.pos.y, r: radius! * power(fx.state).G }]);
    const inside = fx.ctx.ticks(cooldown!) - 1;
    for (let i = 0; i < inside; i++) {
      expect(hurt().length).toBe(0);
      expect(circle()).toEqual([]);
    }
    expect(hurt().length).toBe(1);
    expect(circle().length).toBe(1);
  });

  it('l.326 (`*` to `/`): the pulse reaches as far as its circle is said, the radius times G: a body on that edge is pushed', () => {
    const [, radius] = tuple('mutation_steel_ironclad');
    const fx = line('steel', 3);
    const reach = radius! * power(fx.state).G;
    const onEdge = still(fx, 0, -reach);
    run(fx, 1);
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    expect(shapesOf(fx, 'steel')[0]).toEqual({ kind: 'circle', x: fx.state.rider.pos.x, y: fx.state.rider.pos.y, r: reach });
    expect(pushOn(onEdge)).toBeGreaterThan(0);
  });
});

describe('the push of the lines on one body: the rolling second (BLD l.194)', () => {
  it('l.276 (`>` to `>=`): a push a whole second old is out of the sum: the pulse a second after the wings is whole', () => {
    const [period, reach, , wingsL] = tuple('mutation_holy_wings_of_light');
    const [, , pulseL] = tuple('mutation_steel_ironclad');
    const capL = tuple('mutation_cc_cap')[1]!;
    const fx = line('holy', 2);
    fx.state.build.mutation[elementOf('steel')] = shares.length;
    const pw = power(fx.state);
    const foe = still(fx, 0, body + (reach! * pw.G) / 2);
    foe.hpClass = 'Light';
    // The wings sweep the body on the period's tick.
    run(fx, fx.ctx.ticks(period!) + 1);
    const swept = fx.state.clock.tick - 1;
    expect(pushOn(foe)).toBeCloseTo(wingsL! * pw.f);
    // The scene asks something of the sum: with the wings' push in it the pulse would be clipped.
    expect(pulseL! * pw.f + wingsL! * pw.f).toBeGreaterThan(capL);
    const second = fx.ctx.data.stepHz;
    run(fx, second - 1, () => { delete foe.status['push']; });
    delete foe.status['push'];
    expect(fx.state.clock.tick).toBe(swept + second);
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    expect(pushOn(foe)).toBeCloseTo(Math.min(pulseL! * pw.f, capL));
  });
});

describe('Fire: the trail and the walls', () => {
  it('l.147 (`-` to `+`): a piece of the trail is cut from a body at the nearest point of its spine, on a ride up the field as on one along it', () => {
    const [stampS] = tuple('mutation_fire_trail_cadence');
    const [width] = tuple('mutation_fire_ember_hooves');
    const fx = line('fire', 1);
    // He rides up the field: the pieces' spines run along y, away from the place the run began at.
    ridden(fx, 0, 1);
    const half = (width! * power(fx.state).G) / 2;
    const stamp = fx.ctx.ticks(stampS!);
    const step = fx.state.build.derived.mountSpeed * stepSeconds();
    // The second swept piece: from the second stamp's place to the third's.
    const y0 = (stamp + 1) * step;
    const y1 = (2 * stamp + 1) * step;
    const mid = (y0 + y1) / 2;
    // Beside the middle of that piece, inside its width; a short wall stands between the body and the spine's
    // nearest point alone: the lines from the piece's two ends to the body pass it by.
    const foe = still(fx, half / 2, mid);
    const solids = fx.state.field.solids ?? [];
    fx.state.field.solids = [...solids, { id: solids.length, class: 'wall', shape: solidCapsule(half / 4, mid, (y1 - y0) / 4, half / 8, Math.PI / 2) }];
    const open = line('fire', 1);
    ridden(open, 0, 1);
    const free = still(open, half / 2, mid);
    const ticks = 2 * stamp + 1;
    run(fx, ticks, rideAlone);
    run(open, ticks, rideAlone);
    // With no wall the body is on the trail: the scene is a body the trail reaches.
    expect(free.status['mutFireIn']).toBe(true);
    expect(foe.status['mutFireIn']).toBeUndefined();
  });
});

describe('Storm: the gallop', () => {
  it('l.439 (`>=` to `>`): the sparks first fly on the tick the gallop has lasted its time, not a tick later', () => {
    const [, gallopS, sparkRadius] = tuple('mutation_storm_static_charge');
    const fx = line('storm', 1);
    const foe = still(fx, 0, (-sparkRadius! * power(fx.state).G) / 2);
    // The gallop begins on the first tick ridden; it has lasted gallopS that many ticks after.
    run(fx, fx.ctx.ticks(gallopS!), rideStraight);
    expect(foe.status['shock']).toBeUndefined();
    run(fx, 1, rideStraight);
    expect(foe.status['shock']).toBeDefined();
  });
});

describe('Frost: the Winter Crown and the small bodies', () => {
  const [period, length, , stacks] = tuple('mutation_frost_winter_crown');

  /** A small body in the cone of the last stage, the line's own weapon held off, on the tick before the breath. */
  function beforeBreath(form: Enemy['form']): { fx: WeaponFixture; foe: Enemy } {
    const fx = line('frost', 3);
    const foe = still(fx, 0, 0, form);
    foe.pos.x += (length! * power(fx.state).G) / 2;
    foe.hpClass = 'Fodder';
    const lift = () => { delete foe.status['chill']; delete foe.status['frozenUntil']; delete foe.status['freezeImmuneUntil']; foe.stunUntil = 0; };
    run(fx, fx.ctx.ticks(period!), lift);
    lift();
    fx.slot.own['nextAt'] = fx.state.clock.tick + fx.ctx.ticks(period!);
    return { fx, foe };
  }

  it('l.297 (`===` to `!==`): a body another body summoned (a child) of a small class is a small foe: the breath Freezes it outright', () => {
    const { fx, foe } = beforeBreath('child');
    run(fx, 1);
    expect(foe.stunUntil).toBeGreaterThan(fx.state.clock.tick);
  });

  it('l.494 (`>` to `>=`): a small body the Freeze cannot take (immune) takes the breath\'s Chill stacks, as every other body', () => {
    const { fx, foe } = beforeBreath('regular');
    const toFreeze = settingNumber('status_chill_stacks_to_freeze');
    foe.status['freezeImmuneUntil'] = fx.state.clock.tick + fx.ctx.ticks(settingNumber('status_freeze_immunity_s'));
    run(fx, 1);
    expect(foe.stunUntil).toBe(0);
    // During immunity a body holds one stack fewer than a Freeze needs at the most (frame.ts, addChill).
    expect((foe.status['chill'] as number[]).length).toBe(Math.min(stacks!, toFreeze - 1));
  });
});

describe('Holy: Halo', () => {
  const capPerS = settingNumber('mutation_heal_cap_per_s');
  const haloHp = tuple('mutation_holy_halo')[0]!;

  /** A body at the knight's place that dies to the first hit it takes. */
  const doomed = (fx: WeaponFixture): Enemy => {
    const e = still(fx, 0, 0);
    e.hp = Number.MIN_VALUE;
    return e;
  };

  it('l.508 (`||` to `&&`): a knight with no health left is not healed by a kill', () => {
    const kept: Heals = { calls: [] };
    const fx = line('holy', 1, kept);
    fx.state.rider.hp = 0;
    const e = doomed(fx);
    expect(runUntil(fx, () => e.gone)).toBe(true);
    run(fx, 1);
    expect(kept.calls).toEqual([]);
    expect(fx.state.rider.hp).toBe(0);
  });

  it('l.513 (`<` to `<=`): one kill is one heal of what Halo asks, where the cap and the missing health have room for more', () => {
    const kept: Heals = { calls: [] };
    const fx = line('holy', 1, kept);
    // The build's damage is laid so that Halo asks half the cap of a second: the cap has room for a second heal.
    fx.state.build.derived.damageMult *= capPerS / 2 / (haloHp * power(fx.state).P);
    const ask = haloHp * power(fx.state).P;
    expect(ask).toBeCloseTo(capPerS / 2);
    fx.state.rider.hp = fx.state.rider.maxHp / 2;
    const e = doomed(fx);
    expect(runUntil(fx, () => e.gone)).toBe(true);
    run(fx, 1);
    expect(kept.calls.map((c) => c.asked)).toEqual([ask]);
  });

  it('l.512 (`>` to `>=`): a heal a whole second old is out of the cap\'s sum: a kill a second after a kill that took the whole cap heals again', () => {
    const kept: Heals = { calls: [] };
    const fx = line('holy', 1, kept);
    expect(haloHp * power(fx.state).P).toBeGreaterThanOrEqual(capPerS);
    fx.state.rider.hp = fx.state.rider.maxHp / 2;
    const first = doomed(fx);
    expect(runUntil(fx, () => first.gone)).toBe(true);
    expect(kept.calls.map((c) => c.asked)).toEqual([capPerS]);
    const paid = kept.calls[0]!.tick;
    // How long after its attack began the weapon's hit fell: the same for the next attack on a body at the same place.
    const lag = paid - (fx.slot.own['startAt'] as number);
    const second = Math.round(1 / stepSeconds());
    // The weapon's next attack is laid so that its hit falls a whole second after the first heal.
    fx.slot.own['nextAt'] = paid + second - lag;
    run(fx, paid + second - lag - fx.state.clock.tick);
    const next = doomed(fx);
    expect(runUntil(fx, () => next.gone)).toBe(true);
    expect(kept.calls.map((c) => [c.tick, c.asked])).toEqual([[paid, capPerS], [paid + second, capPerS]]);
  });

  it('l.643 (`>` to `>=`): a build that shows no Holy line is not healed by a kill', () => {
    const kept: Heals = { calls: [] };
    const fx = line('steel', 1, kept);
    fx.state.rider.hp = fx.state.rider.maxHp / 2;
    const e = doomed(fx);
    expect(runUntil(fx, () => e.gone)).toBe(true);
    run(fx, 1);
    expect(kept.calls).toEqual([]);
  });
});

describe('Holy: the wings and the flash', () => {
  const [period, reach, , wingsL] = tuple('mutation_holy_wings_of_light');

  it('l.552 (`-` to `+`): a wing\'s box is laid from the knight\'s own place: away from the place the run began at, a body on his flank is swept as there', () => {
    const fx = line('holy', 2);
    const pw = power(fx.state);
    // Away from the run's first place by the view's own width, along his way.
    const r = fx.state.rider;
    const off = fx.state.view.w;
    r.pos.x += off;
    r.prev = { ...r.pos };
    fx.state.view.x += off;
    const foe = still(fx, 0, body + (reach! * pw.G) / 2);
    foe.hpClass = 'Light';
    run(fx, fx.ctx.ticks(period!) + 1);
    expect(pushOn(foe)).toBeCloseTo(wingsL! * pw.f);
  });

  it('l.554 (`<=` to `<`): a wing reaches as far as its box is said: a small body on the box\'s far edge is swept', () => {
    const fx = line('holy', 2);
    const pw = power(fx.state);
    const long = body + reach! * pw.G;
    const foe = still(fx, 0, long);
    foe.hpClass = 'Light';
    run(fx, fx.ctx.ticks(period!) + 1);
    expect(pushOn(foe)).toBeCloseTo(wingsL! * pw.f);
  });

  it('l.569 (`>` to `>=`): the flash that finds no body in view says no beat', () => {
    const [gloryS] = tuple('mutation_holy_radiant_glory');
    const fx = line('holy', 3);
    // The stage's wings beat on their own clock: the tick read is one the wings do not act on.
    expect(fx.ctx.ticks(gloryS!) % fx.ctx.ticks(period!)).not.toBe(0);
    run(fx, fx.ctx.ticks(gloryS!));
    expect(beatsOfTick(fx, 'holy')).toEqual([]);
    // With a body in view the same tick is the flash's beat.
    const other = line('holy', 3);
    still(other, 0, body);
    run(other, other.ctx.ticks(gloryS!));
    expect(beatsOfTick(other, 'holy').length).toBe(1);
  });
});

describe('Blight: the mark under the shared clip', () => {
  it('l.589 (`*` to `/`): with the shares past the cap the touch\'s mark is the status bonus TIMES f, under the whole bonus', () => {
    const rot = settingNumber('status_rot_damage_taken');
    const fx = line('blight', 1);
    const f = crowded(fx);
    const foe = still(fx, 0, -body / 2);
    run(fx, 1);
    expect(marks(foe).map((r) => r.bonus)).toEqual([rot * f]);
    expect(rot * f).toBeLessThan(rot);
  });
});

describe('Blight: the spread about a Rotted body that dies (BLD l.163)', () => {
  const [range, spread] = tuple('mutation_blight_blightborn');

  /**
   * A body dies Rotted to the line's own weapon between the range over G and the range times G from the
   * knight, another stands by its corpse inside the spread. The body is as wide to a hit as it stands far, so
   * the weapon reaches it wherever its own reach lies: no size of the weapon is read here.
   */
  function farDeath(): { fx: WeaponFixture; doomed: Enemy; by: Enemy; G: number } {
    const fx = line('blight', 3);
    const G = power(fx.state).G;
    // The scene asks something of G: the two lengths are not one.
    expect(range! / G).toBeLessThan(range! * G);
    const out = (range! / G + range! * G) / 2;
    const doomed = still(fx, 0, -out);
    doomed.hurtRadius = out;
    const by = still(fx, 0, -out - (spread! * G) / 2);
    // Rotted first by a hit of the weapon, then so weak that its next hit kills.
    expect(runUntil(fx, () => fx.hits.some((h) => h.enemyId === doomed.id))).toBe(true);
    doomed.hp = Number.MIN_VALUE;
    expect(runUntil(fx, () => doomed.gone)).toBe(true);
    return { fx, doomed, by, G };
  }

  it('l.615 (`*` to `/`): the death spreads as far from the knight as the range times G', () => {
    const { by } = farDeath();
    expect(marks(by).length).toBe(1);
  });

  it('l.620 (`*` to `/`): the spread is said as the circle it marks in, the spread\'s radius times G about the corpse, on the tick of the death', () => {
    const { fx, doomed, G } = farDeath();
    expect(shapesOf(fx, 'blight')).toContainEqual({ kind: 'circle', x: doomed.pos.x, y: doomed.pos.y, r: spread! * G });
  });
});
