// The clauses of src/sim/weapons/mutation.ts that no test seen held, found by a probe of hand-made changes of
// that file, one at a time (work/reports/weapons_builder.md). The plan: game-plan/BALANCE-build.md l.138 to
// l.200. Tests alone: mutation.ts is not touched.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW). Every loop is a count of
// ticks or of a list. No number of the game is typed: every time, length and amount is read from the data or
// from the build the game made. A test that lays a thing by hand no build of the game reaches says so.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, fusions, settingNumber, settings, weapons as weaponRows } from '../../../src/data/index';
import { solidCapsule, stepSeconds, stubRider } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, JsonObject, RiderModule, SolidClass, WeaponShape } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { dotGate, mutationId, power, tickMutations } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { forward, ridden, run, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const cap = settingNumber('rank_cap');
const tuple = (name: string): number[] => {
  const v = (settings as Record<string, { value: unknown }>)[name]!.value;
  return Array.isArray(v) ? (v as number[]) : [v as number];
};
const shares = tuple('mutation_stage_share');
const windowS = settingNumber('mutation_damage_window_s');
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
/** The weapons of the pool that have rows of their own, and the fusions the rules build. */
const bases = pool.filter((id) => weaponRows[id] !== undefined);
const fused = Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined);
const weaponOfLine = (line: string) => bases.find((id) => factsOf(id)!.element.toLowerCase() === line)!;
const elementOf = (line: string) => factsOf(weaponOfLine(line))!.element;

/** The test's own factors and shares. No number of the game. */
const TWICE = 2;
const HALF = 1 / 2;
const QUARTER = 1 / 4;
/** The test's own nudge over or under a limit, a share of a length. */
const HAIR = 1 / 16;
/** A way forward off both of the field's axes, of length 1. The test's own. */
const SLANT = { x: 3 / 5, y: 4 / 5 };
/** The decimal places two amounts are held equal to. The test's own. */
const DIGITS = 9;
/** One (a tick, a body, a row), and none. */
const A_TICK = 1;
const NONE = 0;

/** The stages by their number (BALANCE-build.md l.138, l.140). */
const FIRST = 1;
const SECOND = 2;
const LAST = shares.length;
/** The stages by their order: 1 carried at rank 1, 2 at the middle rank, 3 evolved (BALANCE-build.md l.140). */
const AT: [number, Form][] = [[1, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];

/** A run that carries the line's weapon at the rank and form of a stage: the build shows that line alone. */
function line(name: string, stage: number): WeaponFixture {
  const [rank, form] = AT[stage - 1]!;
  const fx = weaponFixture(weaponOfLine(name), rank, form);
  // The fixture takes the lines off; made again, the build shows the line of the weapon it carries, alone.
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  expect(Object.entries(fx.state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toEqual([[name, stage]]);
  return fx;
}

/** Every other line of the pool is put at its last stage: the shares pass the cap and f falls under 1. */
function crowded(fx: WeaponFixture): number {
  for (const id of bases) fx.state.build.mutation[factsOf(id)!.element] ??= LAST;
  const f = power(fx.state).f;
  expect(f).toBeLessThan(1);
  return f;
}

/** The hits a line itself sent. */
const sent = (fx: WeaponFixture, name: string) => fx.hits.filter((h) => h.weapon === mutationId(name));
/** The shapes a line said on the last tick that ran (state.shapes, contract 3). */
const shown = (fx: WeaponFixture, name: string): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === mutationId(name));
/** The beats a line said since the events were last taken. */
const beats = (fx: WeaponFixture, name: string) => fx.ctx.takeEvents().filter((e) => e.type === 'weaponFired' && e.weapon === mutationId(name));

/** The knight rides on alone by `step` a tick along his way forward: the bodies stay where they stand. */
function rideBy(step: number): (fx: Fixture) => void {
  return (fx) => {
    const r = fx.state.rider;
    const way = forward(fx);
    r.prev = { ...r.pos };
    r.pos.x += step * way.x;
    r.pos.y += step * way.y;
    fx.state.view.x += step * way.x;
    fx.state.view.y += step * way.y;
  };
}
/** He rides at the build's own speed. */
const rideAlone = (fx: Fixture): void => rideBy(fx.state.build.derived.mountSpeed * stepSeconds())(fx);
/** He stands: the place he was at a tick ago is the place he is at. */
const stand = (fx: Fixture): void => {
  fx.state.rider.prev = { ...fx.state.rider.pos };
};

/** A solid of the test's scene: a capsule about a place given from the knight's, its spine at `angle`. */
function solid(fx: WeaponFixture, cls: SolidClass, dx: number, dy: number, length: number, depth: number, angle: number): void {
  const at = fx.state.rider.pos;
  const solids = fx.state.field.solids ?? [];
  fx.state.field.solids = [...solids, { id: solids.length, class: cls, shape: solidCapsule(at.x + dx, at.y + dy, length, depth, angle) }];
}

/** A hit that removed rider health since the last tick, as the rider counts it (mutation.ts l.639). */
const hurt = (fx: WeaponFixture): void => {
  fx.state.stats.hitsTaken += 1;
};
/** The length of the push that stands on a body, none when none stands. */
function pushed(e: Enemy): number {
  const asked = e.status['push'] as { x: number; y: number } | undefined;
  return asked ? Math.hypot(asked.x, asked.y) : NONE;
}

/** The rows of the plan's check that carry `One target` and `Crowd`, and the budget that follows `Crowd`. */
type Row = Record<string, { raw: string }>;
interface Table { header: string[]; rows: Row[] }
const isCheck = (t: { header: string[] }) => t.header.includes('One target') && t.header.includes('Crowd');
/** The data names a repeated heading by its column, counted from 1: the `Budget` after `Crowd`. */
/** From a heading's place in a list counted from 0 to the column after it counted from 1. The test's own. */
const AFTER = 2;
const budgetOf = (t: Table, r: Row): number => Number(r[`Budget (column ${t.header.indexOf('Crowd') + AFTER})`]!.raw);
const checkOf = (id: string): Table => weaponRows[id]!.tables!.find(isCheck)! as unknown as Table;
const fusionCheck = (): Table => Object.values(fusions).flatMap((x) => x.tables ?? []).find(isCheck)! as unknown as Table;
const fusionBudget = (id: string): number => {
  const t = fusionCheck();
  return budgetOf(t, t.rows.find((x) => x['Fusion']!.raw === fusions[id]!.armoury['Shown name'])!);
};
/** D as LR56 gives it for one carried row (BALANCE-build.md l.169). */
const whole = (fx: WeaponFixture, budget: number): number => budget * fx.state.build.derived.damageMult * fx.state.build.derived.attackRateMult;

/** The rows a ledger of the weapons' own bag holds (mutation.ts l.166, l.187). */
const rowsOf = (fx: WeaponFixture, bag: string): unknown[] => (((fx.state.build.own[bag] ?? {}) as JsonObject)['ledger'] ?? []) as unknown[];

describe('mutation.ts l.55 to l.67: the crowd budget of a carried row (BALANCE-build.md l.169)', () => {
  it('the premise: every weapon of the pool at every row, and every fusion, has a crowd budget over none', () => {
    expect(bases.length).toBeGreaterThan(NONE);
    expect(fused.length).toBeGreaterThan(NONE);
    for (const id of bases) for (const r of checkOf(id).rows) expect(budgetOf(checkOf(id), r), id).toBeGreaterThan(NONE);
    for (const id of fused) expect(fusionBudget(id), id).toBeGreaterThan(NONE);
  });

  it('l.65: an evolved weapon is read at its Evolved row, "for an evolution include the evolved damage and target factors"', () => {
    let differ = NONE;
    for (const id of bases) {
      const t = checkOf(id);
      const fx = weaponFixture(id, cap, 'evolved');
      expect(t.rows.at(-1)!['Row']!.raw, id).toBe('Evolved');
      expect(power(fx.state).D, id).toBe(whole(fx, budgetOf(t, t.rows.at(-1)!)));
      if (budgetOf(t, t.rows.at(-1)!) !== budgetOf(t, t.rows[cap - 1]!)) differ += 1;
    }
    // The premise of the test: the Evolved row is not the last rank's row.
    expect(differ).toBeGreaterThan(NONE);
  });

  it('l.56, l.63: a fusion is read at its own row of the fusions\' check, by its shown name: "for a fusion use its listed crowd budget as one weapon"', () => {
    const budgets = new Set<number>();
    for (const id of fused) {
      const fx = weaponFixture(id, cap, 'fusion');
      expect(power(fx.state).D, id).toBe(whole(fx, fusionBudget(id)));
      budgets.add(fusionBudget(id));
    }
    // The premise of the test: the fusions' rows do not all say one budget.
    expect(budgets.size).toBeGreaterThan(A_TICK);
  });

  // AS BUILT, a build no card of the game makes (rank_cap): a rank over the last rank row.
  it('l.65: a rank over the last rank row is read at the last rank row, never at the Evolved row and never at none', () => {
    const id = bases[0]!;
    const t = checkOf(id);
    const last = t.rows.length - A_TICK;
    expect(budgetOf(t, t.rows[last - A_TICK]!)).not.toBe(budgetOf(t, t.rows[last]!));
    // How far over the last rank row: the test's own.
    const RANKS_OVER = [1, 2];
    for (const over of RANKS_OVER) {
      const fx = weaponFixture(id, last, 'base');
      fx.slot.rank = last + over;
      expect(power(fx.state).D, `rank ${last + over}`).toBe(whole(fx, budgetOf(t, t.rows[last - A_TICK]!)));
    }
  });
});

describe('mutation.ts l.76 to l.87: the power of the lines (LR56, BALANCE-build.md l.169 to l.172)', () => {
  it('l.79: D takes "the actual additive outgoing damage multiplier" and the attack rate, each', () => {
    const id = bases[0]!;
    const plain = power(weaponFixture(id, A_TICK).state).D;
    const more = weaponFixture(id, A_TICK);
    more.state.build.derived.damageMult *= TWICE;
    expect(power(more.state).D).toBe(plain * TWICE);
    const faster = weaponFixture(id, A_TICK);
    faster.state.build.derived.attackRateMult *= TWICE;
    expect(power(faster.state).D).toBe(plain * TWICE);
  });

  it('l.79: D is the sum over "the currently carried weapon cards"', () => {
    const [one, other] = [bases[0]!, bases[1]!];
    const fx = weaponFixture(one, A_TICK);
    fx.state.build.weapons.push({ item: other, rank: A_TICK, form: 'base', since: fx.state.clock.tick, own: {} });
    expect(power(fx.state).D).toBe(whole(fx, budgetOf(checkOf(one), checkOf(one).rows[0]!)) + whole(fx, budgetOf(checkOf(other), checkOf(other).rows[0]!)));
  });

  it('l.84: P is D over the reference TIMES f, where the shares of the shown lines pass the cap', () => {
    const fx = line('steel', FIRST);
    const f = crowded(fx);
    const pw = power(fx.state);
    expect(pw.P).toBe((pw.D / settingNumber('mutation_dps_reference')) * f);
  });

  it('l.86: G is the root of P between the bounds, and the lower bound under it', () => {
    const [lo, hi] = tuple('mutation_reach_mult_bounds');
    const id = bases[0]!;
    // The build's damage is laid by hand so that the root of P falls where the test asks: a quarter of the
    // way from the lower bound to the upper, and half the lower bound.
    const laid = (root: number) => {
      const fx = weaponFixture(id, A_TICK);
      weapons.rebuild(fx.state, fx.ctx);
      const pw = power(fx.state);
      expect(pw.f).toBe(1);
      fx.state.build.derived.damageMult *= (root * root) / pw.P;
      return power(fx.state);
    };
    const between = lo! + (hi! - lo!) * QUARTER;
    const mid = laid(between);
    expect(mid.P).not.toBeCloseTo(between, DIGITS);
    expect(mid.G).toBeCloseTo(between, DIGITS);
    const low = laid(lo! * HALF);
    expect(Math.sqrt(low.P)).toBeLessThan(lo!);
    expect(low.G).toBe(lo);
  });
});

describe('mutation.ts l.165 to l.189, l.220 to l.235: the ledgers (BALANCE-build.md l.196)', () => {
  const allowance = (fx: WeaponFixture, stage: number) => {
    const pw = power(fx.state);
    return { own: pw.D * shares[stage - 1]! * pw.f * windowS, all: pw.D * settingNumber('mutation_damage_cap') * windowS };
  };
  const gate = (fx: WeaponFixture) => dotGate(fx.state, fx.ctx);

  it('l.181: "The line allowance in HP is D x stage share x f x mutation_damage_window_s", f under 1', () => {
    const fx = line('steel', SECOND);
    crowded(fx);
    const { own, all } = allowance(fx, SECOND);
    expect(own).toBeLessThan(all);
    expect(gate(fx).room(mutationId('steel'))).toBe(own);
  });

  it('l.171: "the nonnegative minimum": an allowance that fell under what is written leaves no room, never less than none ("do not refund recorded damage")', () => {
    const fx = line('steel', SECOND);
    const id = mutationId('steel');
    const before = gate(fx).room(id);
    expect(before).toBeGreaterThan(NONE);
    gate(fx).paid(id, before);
    expect(gate(fx).room(id)).toBe(NONE);
    // Other lines are shown: f falls, and the line's allowance with it, under what it has dealt.
    crowded(fx);
    expect(allowance(fx, SECOND).own).toBeLessThan(before);
    expect(gate(fx).room(id)).toBe(NONE);
  });

  it('l.181, l.228: health of the same event that the build\'s ledger owes already is taken from the build\'s room, and never under none', () => {
    const fx = line('steel', SECOND);
    const { own, all } = allowance(fx, SECOND);
    expect(all).toBeGreaterThan(own);
    // What is owed leaves half the line's own room in the build's ledger.
    const held = all - own * HALF;
    expect(gate(fx).room(mutationId('steel'), held)).toBe(all - held);
    expect(gate(fx).room(mutationId('steel'), all * TWICE)).toBe(NONE);
  });

  it('l.181, l.188: what one line dealt is written in the build\'s ledger: "the global allowance" holds another line by it', () => {
    const fx = line('steel', SECOND);
    fx.state.build.mutation[elementOf('fire')] = A_TICK;
    expect(power(fx.state).f).toBe(1);
    const steel = allowance(fx, SECOND);
    const fire = allowance(fx, FIRST);
    gate(fx).paid(mutationId('steel'), steel.own);
    // The fire line's own ledger is whole; what is owed leaves half its room in the build's ledger.
    const held = steel.all - steel.own - fire.own * HALF;
    expect(held).toBeGreaterThan(NONE);
    expect(gate(fx).room(mutationId('fire'), held)).toBe(steel.all - steel.own - held);
    expect(gate(fx).room(mutationId('fire'))).toBe(fire.own);
  });

  it('l.186: health of none dealt writes no row, in the line\'s ledger or the build\'s', () => {
    const fx = line('steel', SECOND);
    gate(fx).paid(mutationId('steel'), NONE);
    expect(rowsOf(fx, 'mutation_steel')).toEqual([]);
    expect(rowsOf(fx, 'mutationAll')).toEqual([]);
  });

  // AS BUILT, a build no run of the game has (a run begins with a weapon): no weapon carried.
  it('l.232: with no weapon carried, health dealt under a line\'s id writes no row', () => {
    const fx = line('steel', SECOND);
    const dealt = gate(fx).room(mutationId('steel'));
    fx.state.build.weapons = [];
    gate(fx).paid(mutationId('steel'), dealt);
    expect(rowsOf(fx, 'mutation_steel')).toEqual([]);
    expect(rowsOf(fx, 'mutationAll')).toEqual([]);
  });

  // GUARD (the keeper's row O3573, G2; the sweep's change 39 of l.168 turned no test red): the room is the
  // same with the old rows left in the bag, so no test of the room sees them; the bag is what a save keeps
  // (contract 3, W2: state.build.own). No fault of the game is shown by it: a plain guard.
  it('l.168: a row older than the window leaves the stored ledger when the room is next read, the line\'s and the build\'s', () => {
    const fx = line('steel', SECOND);
    const id = mutationId('steel');
    const full = gate(fx).room(id);
    gate(fx).paid(id, full * HALF);
    expect(rowsOf(fx, 'mutation_steel')).not.toEqual([]);
    expect(rowsOf(fx, 'mutationAll')).not.toEqual([]);
    // A tick short of the window the row still counts; at the window it is gone from the room and from the bag.
    run(fx, fx.ctx.ticks(windowS) - A_TICK);
    expect(gate(fx).room(id)).toBeLessThan(full);
    expect(rowsOf(fx, 'mutation_steel')).not.toEqual([]);
    expect(rowsOf(fx, 'mutationAll')).not.toEqual([]);
    run(fx, A_TICK);
    expect(gate(fx).room(id)).toBe(full);
    expect(rowsOf(fx, 'mutation_steel')).toEqual([]);
    expect(rowsOf(fx, 'mutationAll')).toEqual([]);
  });
});

const body = settingNumber('rider_body_radius_L');
/** A body that touches the mount's body, ahead of him. */
const touching = (fx: WeaponFixture): Enemy => {
  const way = forward(fx);
  return still(fx, way.x * body * HALF, way.y * body * HALF);
};
/** A body at a distance from the knight along his way forward (`ahead`) and across it (`side`). */
function placed(fx: WeaponFixture, ahead: number, side = NONE, form: Enemy['form'] = 'regular'): Enemy {
  const way = forward(fx);
  return still(fx, way.x * ahead - way.y * side, way.y * ahead + way.x * side, form);
}
/** The knight's speed as the lines read it is laid at `speed` exactly: he came here along his way forward. */
function cameAt(fx: Fixture, speed: number): void {
  const r = fx.state.rider;
  const way = forward(fx);
  const d = speed * stepSeconds();
  r.prev = { x: r.pos.x - way.x * d, y: r.pos.y - way.y * d };
}
/** The speed the lines read of the knight's last step (mutation.ts l.286). */
const speedRead = (fx: Fixture): number => Math.hypot(fx.state.rider.pos.x - fx.state.rider.prev.x, fx.state.rider.pos.y - fx.state.rider.prev.y) / stepSeconds();
/** A second in ticks: the unit of the caps that are "per rolling 1.00 s" (BALANCE-build.md l.193, l.194). */
const second = (fx: Fixture): number => fx.ctx.data.stepHz;

describe('mutation.ts l.199 to l.211: a line\'s direct hit', () => {
  it('l.204: it rolls no crit of its own', () => {
    const fx = line('steel', SECOND);
    touching(fx);
    run(fx, A_TICK);
    const hits = sent(fx, 'steel');
    expect(hits.length).toBeGreaterThan(NONE);
    expect(hits.map((h) => h.crit)).toEqual(hits.map(() => false));
  });

  // GUARD (the keeper's row O3573, G3; the sweep's change 49 of l.199 turned no test red): no test laid a body
  // that Smite marks under a line that is not Holy. No fault of the game is shown by it: a plain guard.
  it('l.199: a line that asks no Smite sends none: on a body Smite marks, the Steel line\'s hit carries no smite and the amount a regular body takes', () => {
    expect(settingNumber('status_smite_bonus')).toBeGreaterThan(NONE);
    const [plain, big] = (['regular', 'elite'] as const).map((form) => {
      const fx = line('steel', SECOND);
      placed(fx, body * HALF, NONE, form);
      run(fx, A_TICK);
      const hits = sent(fx, 'steel');
      expect(hits.length).toBeGreaterThan(NONE);
      expect(hits.map((h) => h.smite ?? false)).toEqual(hits.map(() => false));
      return hits.map((h) => h.amount);
    });
    expect(big).toEqual(plain);
  });
});

describe('mutation.ts l.299 to l.331: the Steel line (BALANCE-build.md l.146 to l.148)', () => {
  const [minSpeed, , , ] = tuple('mutation_steel_forged_plate');
  const [, radius, pushL, cooldown] = tuple('mutation_steel_ironclad');
  type Bleed = { until: number; born: number; weapon: string };
  const bleeds = (e: Enemy) => ((e.status['bleed'] ?? []) as unknown as Bleed[]).filter((b) => b.weapon === mutationId('steel'));

  it('l.302: "while riding at or above the threshold": at the threshold itself the contact lays the Bleed, a hair under it none', () => {
    const at = line('steel', FIRST);
    const foe = touching(at);
    cameAt(at, minSpeed!);
    expect(speedRead(at)).toBe(minSpeed);
    run(at, A_TICK);
    expect(bleeds(foe).length).toBe(A_TICK);
    const under = line('steel', FIRST);
    const spared = touching(under);
    cameAt(under, minSpeed! * (1 - HAIR));
    run(under, A_TICK);
    expect(bleeds(spared).length).toBe(NONE);
  });

  it('l.314: the Bleed is "one standard Bleed": it lasts status_bleed_s', () => {
    const fx = line('steel', FIRST);
    const foe = touching(fx);
    cameAt(fx, minSpeed! * TWICE);
    run(fx, A_TICK);
    const [bleed] = bleeds(foe);
    expect(bleed!.until - bleed!.born).toBe(fx.ctx.ticks(settingNumber('status_bleed_s')));
  });

  it('l.310: one beat on a tick the contact acts, however many bodies it touches', () => {
    const fx = line('steel', SECOND);
    touching(fx);
    touching(fx);
    fx.ctx.takeEvents();
    run(fx, A_TICK);
    expect(sent(fx, 'steel').length).toBe(TWICE);
    expect(beats(fx, 'steel').length).toBe(A_TICK);
  });

  for (const stage of [FIRST, SECOND]) {
    it(`l.317: stage ${stage} has no pulse: a hit that removes rider health pushes no body and shows no circle`, () => {
      const fx = line('steel', stage);
      const near = placed(fx, (radius! * power(fx.state).G) * HALF);
      run(fx, A_TICK);
      hurt(fx);
      run(fx, A_TICK);
      expect(pushed(near)).toBe(NONE);
      expect(shown(fx, 'steel').filter((s) => s.shape.kind === 'circle')).toEqual([]);
    });
  }

  // GUARD (the keeper's row O3573, G6; the sweep's change 106 of l.322 turned no test red): no test counted
  // the line's beats on the tick of a pulse with no body in touch. No fault of the game is shown by it: a
  // plain guard.
  it('l.322: the pulse says the line\'s beat once on its tick, with no body in touch; a tick with no hit taken says none', () => {
    const fx = line('steel', LAST);
    const near = placed(fx, (radius! * power(fx.state).G) * HALF);
    expect(Math.hypot(near.pos.x - fx.state.rider.pos.x, near.pos.y - fx.state.rider.pos.y)).toBeGreaterThan(body + near.hurtRadius);
    run(fx, A_TICK);
    expect(beats(fx, 'steel').length).toBe(NONE);
    hurt(fx);
    run(fx, A_TICK);
    expect(pushed(near)).toBeGreaterThan(NONE);
    expect(beats(fx, 'steel').length).toBe(A_TICK);
  });

  // GUARD (the keeper's row O3584, G7; the sweep's change 112 of l.358 turned no test red, and the row O3573
  // classed it on a reading): the capsule of a pushed body is said when every line is through, of the push
  // that stands on the body then. LAID BY HAND, a thing no build of the game reaches: nothing of the game takes
  // a push off a body within the tick of the lines, so the bed's own pushShare takes the first body's push off
  // it when the second body is asked. The premise: the same bed left alone shows a capsule a body.
  it('l.358: a body the pulse pushed whose push no longer stands when the lines are through gets no capsule; the body beside it keeps its own', () => {
    /** The whole of a push, as a share: no number of the game. */
    const WHOLE = 1;
    const [plain, taken] = [false, true].map((takes) => {
      const fx = line('steel', LAST);
      const d = (radius! * power(fx.state).G) * HALF;
      const [first, second] = [placed(fx, d), placed(fx, NONE, d)];
      run(fx, A_TICK);
      const asked: number[] = [];
      fx.modules.enemies.pushShare = (_state, _ctx, e) => {
        if (takes && asked.length === A_TICK) delete first!.status['push'];
        asked.push(e.id);
        return WHOLE;
      };
      hurt(fx);
      // Ridden inside an expect: a tick that throws on the push that is gone is red here.
      expect(() => run(fx, A_TICK)).not.toThrow();
      expect(asked).toEqual([first!.id, second!.id]);
      expect(pushed(first!) > NONE).toBe(!takes);
      expect(pushed(second!)).toBeGreaterThan(NONE);
      const ends = shown(fx, 'steel').flatMap((s) => (s.shape.kind === 'capsule' ? [{ x: s.shape.x1, y: s.shape.y1 }] : []));
      // Each capsule ends where its body's push puts it: on this bed no solid and no ring clips a push.
      // Near is a hair of the bodies' own distance from the knight.
      const endOf = (e: Enemy) => {
        const push = (e.status['push'] ?? { x: NONE, y: NONE }) as { x: number; y: number };
        return ends.filter((p) => Math.hypot(p.x - e.pos.x - push.x, p.y - e.pos.y - push.y) < HAIR * d).length;
      };
      return [ends.length, endOf(first!), endOf(second!)];
    });
    expect(plain).toEqual([TWICE, A_TICK, A_TICK]);
    expect(taken).toEqual([A_TICK, NONE, A_TICK]);
  });

  it('l.320: the pulse comes again on the tick its cooldown ends and not a tick before', () => {
    const fx = line('steel', LAST);
    const near = placed(fx, (radius! * power(fx.state).G) * HALF);
    run(fx, A_TICK);
    hurt(fx);
    run(fx, A_TICK);
    expect(pushed(near)).toBeGreaterThan(NONE);
    delete near.status['push'];
    // The ticks between: the last of them is the tick before the cooldown ends.
    run(fx, fx.ctx.ticks(cooldown!) - TWICE);
    hurt(fx);
    run(fx, A_TICK);
    expect(pushed(near)).toBe(NONE);
    hurt(fx);
    run(fx, A_TICK);
    expect(pushed(near)).toBeGreaterThan(NONE);
  });

  it('l.326: the pulse\'s radius takes G: a body between the row\'s radius and the radius times G is pushed where G is over 1', () => {
    const fx = line('steel', LAST);
    const G = power(fx.state).G;
    expect(G).not.toBe(1);
    const between = placed(fx, radius! * (1 + G) * HALF);
    expect(between.hurtRadius).toBeLessThan(Math.abs(radius! * (G - 1)) * HALF);
    run(fx, A_TICK);
    hurt(fx);
    run(fx, A_TICK);
    expect(pushed(between) > NONE).toBe(G > 1);
  });

  it('l.279: the pulse\'s push takes f: "Multiply a mutation push request ... by f before class resistance"', () => {
    const fx = line('steel', LAST);
    const f = crowded(fx);
    const near = placed(fx, (radius! * power(fx.state).G) * HALF);
    run(fx, A_TICK);
    hurt(fx);
    run(fx, A_TICK);
    expect(pushL! * f).toBeLessThan(tuple('mutation_cc_cap')[1]!);
    expect(pushed(near)).toBeCloseTo(pushL! * f, DIGITS);
  });
});

// mutation.ts l.262 hands the cap's slow and the cap's Freeze to the frame (addChill, freeze), which take the
// lesser of the status times f and the cap. As the data stands the lesser is never the cap, and no test can
// tell the cap from none; the two premises below go red on the day the data makes the cap the lesser.
describe('mutation.ts l.262: the caps of a line\'s control (BALANCE-build.md l.172, l.194), the premises', () => {
  const [slowMax, , freezeMaxS] = tuple('mutation_cc_cap');
  it('a stack\'s slow, at f of 1 its most, does not pass the cap\'s slow', () => {
    expect(settingNumber('status_chill_slow_per_stack')).toBeLessThanOrEqual(slowMax!);
  });
  it('the Freeze of the status, at f of 1 its longest, does not pass the cap\'s Freeze', () => {
    expect(settingNumber('status_freeze_s')).toBeLessThanOrEqual(freezeMaxS!);
  });
});

describe('mutation.ts l.273 to l.284: the push of the lines on one body, "a 1 s rolling window" (BALANCE-build.md l.194, l.198)', () => {
  const [period, reach, , wingsL] = tuple('mutation_holy_wings_of_light');
  const [, radius, pulseL] = tuple('mutation_steel_ironclad');
  const capL = tuple('mutation_cc_cap')[1]!;

  /** The wings' line at its stage 2 with the Steel line at its last: the pulse spends the cap, then the wings sweep. */
  function swept(before: (fx: WeaponFixture) => number): { fx: WeaponFixture; foe: Enemy; f: number } {
    const fx = line('holy', SECOND);
    fx.state.build.mutation[elementOf('steel')] = LAST;
    const pw = power(fx.state);
    // The premise: the pulse alone spends the whole cap, and the body stands in the wing's box and the pulse's circle.
    expect(pulseL! * pw.f).toBeGreaterThanOrEqual(capL);
    expect(body + (reach! * pw.G) * HALF).toBeLessThan(radius! * pw.G);
    const foe = placed(fx, NONE, body + (reach! * pw.G) * HALF);
    foe.hpClass = 'Light';
    // The wings first sweep one period after the line's first tick (mutation.ts l.238).
    const wings = fx.state.clock.tick + fx.ctx.ticks(period!);
    const pulse = wings - before(fx);
    run(fx, pulse - fx.state.clock.tick);
    hurt(fx);
    run(fx, A_TICK);
    expect(pushed(foe)).toBeCloseTo(capL, DIGITS);
    delete foe.status['push'];
    run(fx, wings - fx.state.clock.tick);
    expect(pushed(foe)).toBe(NONE);
    run(fx, A_TICK);
    return { fx, foe, f: pw.f };
  }

  it('l.274, l.276: a push granted less than a second before still counts: the wings find the cap spent', () => {
    const { foe } = swept((fx) => second(fx) - A_TICK);
    expect(pushed(foe)).toBe(NONE);
  });

  it('l.276: a push granted a whole second before counts no longer: the wings sweep whole', () => {
    const { foe, f } = swept((fx) => second(fx));
    expect(pushed(foe)).toBeCloseTo(wingsL! * f, DIGITS);
  });

  // GUARD (the keeper's row O3573, G5; the sweep's change 87 of l.280 turned no test red): a row of nought
  // counts for nothing in the sum, so no test of a push sees it; the list is what the body keeps (its
  // status). No fault of the game is shown by it: a plain guard. The change 88 of l.281 is not held here:
  // by l.273 to l.284 a list with no row left and a grant of nought needs a request or a cap of nought.
  it('l.280: a request that finds the cap spent writes no row: the body\'s list holds the pulse\'s grant alone, and no row of nought', () => {
    const { fx, foe } = swept((bed) => second(bed) - A_TICK);
    expect(pushed(foe)).toBe(NONE);
    const rows = foe.status['mutPush'] as unknown as [number, number][];
    expect(rows.map((r) => r[1])).toEqual([capL]);
    expect(rows.map((r) => fx.state.clock.tick - r[0] <= second(fx))).toEqual([true]);
  });

  // GUARD (the keeper's row O3584; the sweep's change 88 of l.281 turned no test red, and the row O3573 classed
  // it on a reading): by l.273 to l.284 a body is left with no row only where a request is granted nothing
  // and no row stands on it, and the data's cap is over nought (the premise). LAID BY HAND, a thing no build
  // of the game reaches: the cap's push is laid at nought in memory for the one tick of the pulse and put back.
  it('l.281: a request granted nothing on a body with no row leaves no list on the body, and no push', () => {
    const [slow, , freezeS] = tuple('mutation_cc_cap');
    expect(capL).toBeGreaterThan(NONE);
    const fx = line('steel', LAST);
    const near = placed(fx, (radius! * power(fx.state).G) * HALF);
    run(fx, A_TICK);
    hurt(fx);
    fx.ctx.takeEvents();
    const row = (settings as Record<string, { value: unknown }>)['mutation_cc_cap']!;
    const kept = row.value;
    row.value = [slow!, NONE, freezeS!];
    try {
      run(fx, A_TICK);
    } finally {
      row.value = kept;
    }
    expect(tuple('mutation_cc_cap')[1]).toBe(capL);
    // The pulse came on that tick (its beat) with the body in its circle.
    expect(beats(fx, 'steel').length).toBe(A_TICK);
    expect(pushed(near)).toBe(NONE);
    expect('mutPush' in near.status).toBe(false);
  });
});

describe('mutation.ts l.370 to l.411: the Fire line\'s trail (BALANCE-build.md l.149 to l.151, l.165)', () => {
  const [stampS, tickS, minSpeed, burnRearm] = tuple('mutation_fire_trail_cadence');
  const stages = ['mutation_fire_ember_hooves', 'mutation_fire_blazing_hooves', 'mutation_fire_scorched_earth'];
  type Capsule = Extract<WeaponShape['shape'], { kind: 'capsule' }>;
  const pieces = (fx: WeaponFixture) => shown(fx, 'fire').filter((s) => s.shape.kind === 'capsule').sort((a, b) => a.from - b.from);
  const spine = (s: WeaponShape) => s.shape as Capsule;
  type Shot = { until: number; weapon: string };
  /** The tick the line's own Burn on a body ends, none when it has none. */
  const burnEnds = (e: Enemy): number => ((e.status['burn'] as unknown as { shots: Shot[] } | undefined)?.shots ?? []).find((x) => x.weapon === mutationId('fire'))?.until ?? NONE;
  /** How many stamps a ride of the test lays. The test's own. */
  const STAMPS = 4;

  it('l.379: "while travel speed meets the threshold": at the threshold itself a piece is laid, a hair under it none', () => {
    const at = line('fire', FIRST);
    cameAt(at, minSpeed!);
    expect(speedRead(at)).toBe(minSpeed);
    run(at, A_TICK);
    expect(pieces(at).length).toBe(A_TICK);
    const under = line('fire', FIRST);
    cameAt(under, minSpeed! * (1 - HAIR));
    run(under, A_TICK);
    expect(pieces(under).length).toBe(NONE);
  });

  it('l.381: a stamp is laid each stamp time of valid travel, with the line\'s beat', () => {
    const fx = line('fire', FIRST);
    fx.ctx.takeEvents();
    run(fx, fx.ctx.ticks(stampS!) * STAMPS, rideAlone);
    expect(beats(fx, 'fire').length).toBe(STAMPS);
  });

  it('l.383: a piece is as wide as the row\'s "full trail width" times G', () => {
    const [width] = tuple(stages[0]!);
    const fx = line('fire', FIRST);
    const G = power(fx.state).G;
    expect(G).not.toBe(1);
    run(fx, A_TICK, rideAlone);
    expect(pieces(fx).map((s) => spine(s).r)).toEqual([(width! * G) * HALF]);
  });

  it('l.377, l.392: a piece stands for its life and no tick longer, and says its last tick', () => {
    const [, life] = tuple(stages[0]!);
    const fx = line('fire', FIRST);
    const laid = fx.state.clock.tick;
    run(fx, A_TICK, rideAlone);
    const last = laid + fx.ctx.ticks(life!) - A_TICK;
    expect(pieces(fx).map((s) => [s.from, s.until])).toEqual([[laid, last]]);
    // He stands: no further stamp. The ticks up to the piece's last.
    run(fx, last - laid, stand);
    expect(fx.state.clock.tick - A_TICK).toBe(last);
    expect(pieces(fx).map((s) => [s.from, s.until])).toEqual([[laid, last]]);
    run(fx, A_TICK, stand);
    expect(pieces(fx)).toEqual([]);
  });

  /** A ride of two stamps, a tick stood, the knight put elsewhere by the test's hand, and a tick ridden again. */
  function stopped(): { fx: WeaponFixture; again: number } {
    const fx = line('fire', FIRST);
    run(fx, fx.ctx.ticks(stampS!) + A_TICK, rideAlone);
    expect(pieces(fx).length).toBe(TWICE);
    run(fx, A_TICK, stand);
    const way = forward(fx);
    const r = fx.state.rider;
    const far = fx.state.build.derived.mountSpeed;
    r.pos = { x: r.pos.x - way.y * far, y: r.pos.y + way.x * far };
    const again = fx.state.clock.tick;
    run(fx, A_TICK, rideAlone);
    return { fx, again };
  }

  it('l.389: "First stamp at start of valid travel": the tick he rides again after a stop lays a stamp, whatever the last stamp\'s clock says', () => {
    const { fx, again } = stopped();
    expect(again).toBeLessThan(fx.ctx.ticks(stampS!) * TWICE);
    expect(pieces(fx).at(-1)!.from).toBe(again);
  });

  it('l.388: "no leap across a stop": the first piece after a stop is a point at the hoof, not a capsule from the last stamp before it', () => {
    const { fx, again } = stopped();
    const first = pieces(fx).find((s) => s.from >= again)!;
    const at = fx.state.rider.pos;
    expect(spine(first)).toMatchObject({ x0: at.x, y0: at.y, x1: at.x, y1: at.y });
  });

  it('l.395, l.404: a body that stands on the trail takes its hit once a tick time, on the trail\'s one clock', () => {
    const fx = line('fire', LAST);
    const foe = still(fx, NONE, NONE);
    run(fx, A_TICK, rideAlone);
    run(fx, fx.ctx.ticks(tickS!) * STAMPS, stand);
    const ticks = sent(fx, 'fire').filter((h) => h.enemyId === foe.id && h.kind === 'area').map((h) => h.tick);
    expect(ticks.length).toBeGreaterThanOrEqual(TWICE);
    expect(ticks.slice(A_TICK).map((t, i) => t - ticks[i]!)).toEqual(ticks.slice(A_TICK).map(() => fx.ctx.ticks(tickS!)));
  });

  // GUARD (the keeper's row O3573, G8; the sweep's change 129 of l.404 turned no test red): no test laid a
  // build whose power is nought on the trail. AS BUILT, a build no run of the game has (the build's damage
  // at nought). No fault of the game is shown by it: a plain guard.
  it('l.404: with the build\'s damage at nought the trail sends no hit of its own, and no amount that is not a number; at the build\'s own damage the same bed sends them', () => {
    const [own, nought] = [false, true].map((none) => {
      const fx = line('fire', LAST);
      still(fx, NONE, NONE);
      if (none) fx.state.build.derived.damageMult = NONE;
      expect(power(fx.state).P === NONE).toBe(none);
      run(fx, A_TICK, rideAlone);
      run(fx, fx.ctx.ticks(tickS!) * STAMPS, stand);
      expect(fx.hits.map((h) => Number.isFinite(h.amount))).toEqual(fx.hits.map(() => true));
      return sent(fx, 'fire').filter((h) => h.kind === 'area').length;
    });
    expect(own).toBeGreaterThanOrEqual(TWICE);
    expect(nought).toBe(NONE);
  });

  it('l.397, l.404: "using the newest intersecting piece": a body in two pieces is hit from the newer end of the newer one', () => {
    const fx = line('fire', FIRST);
    const foe = still(fx, NONE, NONE);
    run(fx, fx.ctx.ticks(stampS!) + A_TICK, rideAlone);
    const [older, newer] = pieces(fx);
    expect(pieces(fx).length).toBe(TWICE);
    const inside = (s: WeaponShape) => Math.hypot(foe.pos.x - spine(s).x0, foe.pos.y - spine(s).y0) < spine(s).r;
    expect([inside(older!), inside(newer!)]).toEqual([true, true]);
    expect([spine(newer!).x1, spine(newer!).y1]).not.toEqual([spine(newer!).x0, spine(newer!).y0]);
    run(fx, fx.ctx.ticks(tickS!), stand);
    const hit = sent(fx, 'fire').find((h) => h.enemyId === foe.id && h.kind === 'area')!;
    expect(hit.from).toEqual({ x: spine(newer!).x1, y: spine(newer!).y1 });
  });

  /** The last stage: one stamp under a body, then the knight stands. The Burn of the first entry is laid. */
  function entered(): { fx: WeaponFixture; foe: Enemy; first: number; off: () => void; on: () => void } {
    const [width, life] = tuple(stages[LAST - 1]!);
    const fx = line('fire', LAST);
    const foe = still(fx, NONE, NONE);
    const home = { ...foe.pos };
    const way = forward(fx);
    const out = width! * power(fx.state).G * TWICE;
    // The premise: the piece outlasts the Burn's rearm and a few ticks more.
    expect(fx.ctx.ticks(life!)).toBeGreaterThan(fx.ctx.ticks(burnRearm!) + STAMPS * TWICE);
    run(fx, A_TICK, rideAlone);
    const first = burnEnds(foe);
    expect(first).toBe(fx.state.clock.tick - A_TICK + fx.ctx.ticks(settingNumber('status_burn_s')));
    return {
      fx, foe, first,
      off: () => { foe.pos = { x: home.x - way.y * out, y: home.y + way.x * out }; },
      on: () => { foe.pos = { ...home }; },
    };
  }

  it('l.148: a piece is cut from the point of its spine nearest the body: a wall between the body and the piece\'s newer end alone cuts nothing, one between the body and that point cuts', () => {
    const inside = [false, true].map((between) => {
      const fx = line('fire', FIRST);
      run(fx, fx.ctx.ticks(stampS!) + A_TICK, rideAlone);
      const [older, newer] = pieces(fx);
      const c = spine(newer!);
      const at = fx.state.rider.pos;
      const way = forward(fx);
      // The body beside the middle of the newer piece, inside its width; the point of the spine nearest it is that middle.
      const mid = { x: (c.x0 + c.x1) * HALF, y: (c.y0 + c.y1) * HALF };
      const side = c.r * HALF;
      const foe = still(fx, mid.x - way.y * side - at.x, mid.y + way.x * side - at.y);
      expect(Math.hypot(foe.pos.x - spine(older!).x0, foe.pos.y - spine(older!).y0)).toBeGreaterThan(spine(older!).r);
      const to = { x: c.x1 - foe.pos.x, y: c.y1 - foe.pos.y };
      const far = Math.hypot(to.x, to.y);
      // A short wall: across the line from the body to the newer end at its middle, or across the line from
      // the body to the spine's nearest point at its middle.
      if (between) solid(fx, 'wall', (mid.x + foe.pos.x) * HALF - at.x, (mid.y + foe.pos.y) * HALF - at.y, far * QUARTER, far * QUARTER * HAIR, Math.atan2(way.y, way.x));
      else solid(fx, 'wall', foe.pos.x + to.x * HALF - at.x, foe.pos.y + to.y * HALF - at.y, far * QUARTER, far * QUARTER * HAIR, Math.atan2(to.y, to.x) + Math.PI * HALF);
      run(fx, A_TICK, stand);
      return foe.status['mutFireIn'] === true;
    });
    expect(inside).toEqual([true, false]);
  });

  // GUARD (the keeper's row O3573, G1; the sweep of the contract builder of Dec 13, 2026: the changes 28, 29,
  // 30, 32 and 33 of l.144 to l.147 turned no test red). The test above rides from the field's middle along
  // one of its axes at a speed that makes a piece of length 1, the body beside the spine's middle and a wall
  // as long as the piece: there each of the five changes finds a point that the same wall cuts. Here the ride
  // starts far to the side of the field's middle, goes on a slant at a speed between the threshold and the
  // build's own, the body stands beside the spine three quarters of its way along, and the wall is an eighth
  // of the piece long: only the line to the nearest point of the spine meets it. No fault of the game is
  // shown by it: a plain guard.
  it('l.144 to l.147, on a slant and far from the field\'s middle: a wall an eighth of the piece long between the body and the point of the spine nearest it cuts; the same wall a quarter of the piece back along the spine cuts nothing', () => {
    const inside = [false, true].map((between) => {
      const fx = line('fire', FIRST);
      ridden(fx, SLANT.x, SLANT.y);
      const step = (minSpeed! + fx.state.build.derived.mountSpeed) * HALF * stepSeconds();
      const stamp = fx.ctx.ticks(stampS!);
      // Far to the side of the way: four lengths of a piece off the field's middle.
      const far = step * stamp * TWICE * TWICE;
      for (const place of [fx.state.rider.pos, fx.state.rider.prev, fx.state.view]) {
        place.x -= SLANT.y * far;
        place.y += SLANT.x * far;
      }
      run(fx, stamp + A_TICK, rideBy(step));
      const [older, newer] = pieces(fx);
      const c = spine(newer!);
      const at = fx.state.rider.pos;
      const way = forward(fx);
      const along = { x: c.x1 - c.x0, y: c.y1 - c.y0 };
      const long = Math.hypot(along.x, along.y);
      // The premise: the piece lies on the slant, off both axes, its length is not 1, and it is far from the middle.
      expect(Math.abs(along.x)).toBeGreaterThan(long * QUARTER);
      expect(Math.abs(along.y)).toBeGreaterThan(long * QUARTER);
      expect(Math.abs(long * long - 1)).toBeGreaterThan(HAIR);
      expect(Math.hypot(c.x0, c.y0)).toBeGreaterThan(long * TWICE);
      // The point of the spine three quarters along, and the body beside it, a hair inside the piece's width.
      const near = { x: c.x0 + along.x * (HALF + QUARTER), y: c.y0 + along.y * (HALF + QUARTER) };
      const side = c.r * (1 - HAIR);
      const foe = still(fx, near.x - way.y * side - at.x, near.y + way.x * side - at.y);
      // The premise: the body stands in the newer piece alone.
      const o = spine(older!);
      expect(Math.hypot(foe.pos.x - o.x1, foe.pos.y - o.y1)).toBeGreaterThan(o.r);
      expect(Math.hypot(foe.pos.x - o.x0, foe.pos.y - o.y0)).toBeGreaterThan(o.r);
      // The wall: along the spine, half way between the body and the nearest point; or a quarter of the piece back.
      const back = between ? NONE : long * QUARTER;
      const mid = { x: (near.x + foe.pos.x) * HALF - way.x * back, y: (near.y + foe.pos.y) * HALF - way.y * back };
      solid(fx, 'wall', mid.x - at.x, mid.y - at.y, long * HALF * QUARTER, long * HALF * QUARTER * HAIR, Math.atan2(way.y, way.x));
      run(fx, A_TICK, stand);
      return foe.status['mutFireIn'] === true;
    });
    expect(inside).toEqual([true, false]);
  });

  it('l.406: "a target standing on a trail does not renew Burn each tick": past the rearm the Burn of the first entry stands as laid', () => {
    const { fx, foe, first } = entered();
    run(fx, fx.ctx.ticks(burnRearm!) + STAMPS, stand);
    expect(pieces(fx).length).toBe(A_TICK);
    expect(burnEnds(foe)).toBe(first);
  });

  it('l.408: "Only first entry or re-entry after the rearm applies Burn": an entry again inside the rearm lays none', () => {
    const { fx, foe, first, off, on } = entered();
    off();
    run(fx, A_TICK, stand);
    on();
    run(fx, A_TICK, stand);
    expect(fx.state.clock.tick).toBeLessThan(first);
    expect(burnEnds(foe)).toBe(first);
  });

  it('l.400: "A clean exit and an eligible later entry are needed to renew it": an entry again past the rearm renews the Burn', () => {
    const { fx, foe, first, off, on } = entered();
    off();
    run(fx, fx.ctx.ticks(burnRearm!), stand);
    on();
    const again = fx.state.clock.tick;
    run(fx, A_TICK, stand);
    expect(pieces(fx).length).toBe(A_TICK);
    expect(burnEnds(foe)).toBe(again + fx.ctx.ticks(settingNumber('status_burn_s')));
    expect(burnEnds(foe)).toBeGreaterThan(first);
  });
});

describe('mutation.ts l.428 to l.477: the Storm line (BALANCE-build.md l.152 to l.154)', () => {
  const [minSpeed, gallopS, sparkRadius, scanS, rearm] = tuple('mutation_storm_static_charge');
  const [period, radius] = tuple('mutation_storm_stormcrest');
  type Shock = { from: number };
  /** The tick the Shock that stands on a body was laid, undefined with none. */
  const shockAt = (e: Enemy): number | undefined => (e.status['shock'] as unknown as Shock | undefined)?.from;
  /** The forward speed the line reads of the knight's last step (mutation.ts l.436). */
  const forwardRead = (fx: Fixture): number => {
    const r = fx.state.rider;
    const way = forward(fx);
    return ((r.pos.x - r.prev.x) * way.x + (r.pos.y - r.prev.y) * way.y) / stepSeconds();
  };
  /** He rides and every body rides with him, each where it stood from him. */
  function carried(fx: Fixture): void {
    const before = { ...fx.state.rider.pos };
    rideAlone(fx);
    const r = fx.state.rider;
    for (const e of fx.state.enemies) e.pos = { x: e.pos.x + r.pos.x - before.x, y: e.pos.y + r.pos.y - before.y };
  }
  /** The ticks of a gallop before its first scan (the first tick ridden begins it). */
  const build = (fx: Fixture): number => fx.ctx.ticks(gallopS!);
  /** A body inside the spark's circle. */
  const near = (fx: WeaponFixture): Enemy => placed(fx, NONE, sparkRadius! * power(fx.state).G * HALF);

  it('l.437: "A ... drop below threshold restarts gallop buildup": forward travel at the threshold itself is a gallop, a hair under it none', () => {
    const laid = (speed: number): [WeaponFixture, Enemy] => {
      const fx = line('storm', FIRST);
      const foe = near(fx);
      run(fx, build(fx) + A_TICK, (x) => cameAt(x, speed));
      return [fx, foe];
    };
    const [at, foe] = laid(minSpeed!);
    expect(forwardRead(at)).toBe(minSpeed);
    expect(shockAt(foe)).toBeDefined();
    const [, spared] = laid(minSpeed! * (1 - HAIR));
    expect(shockAt(spared)).toBeUndefined();
  });

  it('l.439: the first sparks come on the tick the gallop is as old as the row asks, not a tick later', () => {
    const fx = line('storm', FIRST);
    const foe = near(fx);
    const from = fx.state.clock.tick;
    run(fx, build(fx), carried);
    expect(shockAt(foe)).toBeUndefined();
    run(fx, A_TICK, carried);
    expect(shockAt(foe)).toBe(from + build(fx));
  });

  // GUARD (the keeper's row O3573, G9; the sweep's change 136 of l.436 turned no test red): every gallop of
  // the tests went along one of the field's axes, where one of the two terms is nought. No fault of the game
  // is shown by it: a plain guard.
  it('l.436: forward travel is read along the way ridden: a gallop on a slant, off both of the field\'s axes, sparks on the tick the row asks', () => {
    const fx = line('storm', FIRST);
    ridden(fx, SLANT.x, SLANT.y);
    expect([forward(fx).x, forward(fx).y]).toEqual([SLANT.x, SLANT.y]);
    const foe = near(fx);
    const from = fx.state.clock.tick;
    run(fx, build(fx), carried);
    expect(forwardRead(fx)).toBeGreaterThanOrEqual(minSpeed!);
    expect(shockAt(foe)).toBeUndefined();
    run(fx, A_TICK, carried);
    expect(shockAt(foe)).toBe(from + build(fx));
  });

  // GUARD (the keeper's row O3573, G10; the sweep's change 142 of l.439 turned no test red): every gallop of
  // the tests began on the fixture's first tick, where the gallop's start is nought. No fault of the game is
  // shown by it: a plain guard.
  it('l.439: a gallop is counted from its own start: begun after he stood longer than the row asks, it sparks no sooner than one begun at once', () => {
    const fx = line('storm', FIRST);
    const foe = near(fx);
    run(fx, build(fx) + A_TICK, stand);
    const from = fx.state.clock.tick;
    expect(from).toBeGreaterThan(build(fx));
    run(fx, build(fx), carried);
    expect(shockAt(foe)).toBeUndefined();
    run(fx, A_TICK, carried);
    expect(shockAt(foe)).toBe(from + build(fx));
  });

  // GUARD (the keeper's row O3573, G11; the sweep's change 158 of l.458 turned no test red): no test let the
  // arc come due with no body in its reach. No fault of the game is shown by it: a plain guard.
  it('l.458: an arc that comes due with no body in its reach says nothing, sends nothing and shows nothing', () => {
    const fx = line('storm', SECOND);
    fx.ctx.takeEvents();
    // The watch is ridden inside an expect: a tick that throws on the empty reach is red here, and not as a
    // throw of the test (the lead's bb120 (3): a control counts where it comes red at the expect aimed at).
    expect(() => run(fx, fx.ctx.ticks(period!) + A_TICK, stand)).not.toThrow();
    expect(fx.state.enemies).toEqual([]);
    expect(beats(fx, 'storm')).toEqual([]);
    expect(sent(fx, 'storm')).toEqual([]);
    expect(shown(fx, 'storm')).toEqual([]);
    // The premise: on the same watch a body in reach takes the arc.
    const struck = line('storm', SECOND);
    placed(struck, NONE, radius! * power(struck.state).G * HALF);
    run(struck, struck.ctx.ticks(period!) + A_TICK, stand);
    expect(sent(struck, 'storm').length).toBeGreaterThan(NONE);
  });

  it('l.440, l.441: the sparks are a scan each scan period: a body that comes into the circle between two scans waits for the next', () => {
    const fx = line('storm', FIRST);
    near(fx);
    run(fx, build(fx) + A_TICK, carried);
    const scan = fx.state.clock.tick - A_TICK;
    const late = near(fx);
    run(fx, fx.ctx.ticks(scanS!) - A_TICK, carried);
    expect(shockAt(late)).toBeUndefined();
    run(fx, A_TICK, carried);
    expect(shockAt(late)).toBe(scan + fx.ctx.ticks(scanS!));
  });

  it('l.444: a body the sparks marked is not marked again before its own rearm is over, and is on the first scan after it', () => {
    const fx = line('storm', FIRST);
    const foe = near(fx);
    run(fx, build(fx) + A_TICK, carried);
    const first = fx.state.clock.tick - A_TICK;
    expect(shockAt(foe)).toBe(first);
    // The scans come each scan period from the first: the first of them at or past the rearm's end.
    const next = first + Math.ceil(fx.ctx.ticks(rearm!) / fx.ctx.ticks(scanS!)) * fx.ctx.ticks(scanS!);
    const laid = new Set<number>();
    for (let t = fx.state.clock.tick; t < next; t++) {
      run(fx, A_TICK, carried);
      const at = shockAt(foe);
      if (at !== undefined) laid.add(at);
    }
    expect([...laid].every((at) => at === first)).toBe(true);
    run(fx, A_TICK, carried);
    expect(shockAt(foe)).toBe(next);
  });

  it('l.446: one beat on a scan that sparks, however many bodies it marks', () => {
    const fx = line('storm', FIRST);
    const [one, other] = [near(fx), near(fx)];
    run(fx, build(fx), carried);
    fx.ctx.takeEvents();
    run(fx, A_TICK, carried);
    expect([shockAt(one), shockAt(other)]).toEqual([fx.state.clock.tick - A_TICK, fx.state.clock.tick - A_TICK]);
    expect(beats(fx, 'storm').length).toBe(A_TICK);
  });

  it('l.444, l.451: the sparks\' circle takes G: a body between the row\'s radius and the radius times G is marked where G is over 1, and the circle is shown as wide', () => {
    const fx = line('storm', FIRST);
    const G = power(fx.state).G;
    expect(G).not.toBe(1);
    const between = placed(fx, NONE, sparkRadius! * (1 + G) * HALF);
    expect(between.hurtRadius).toBeLessThan(Math.abs(sparkRadius! * (G - 1)) * HALF);
    const inner = near(fx);
    run(fx, build(fx) + A_TICK, carried);
    expect(shockAt(inner)).toBeDefined();
    expect(shockAt(between) !== undefined).toBe(G > 1);
    const circles = shown(fx, 'storm').filter((s) => s.shape.kind === 'circle').map((s) => (s.shape as { r: number }).r);
    expect(circles).toEqual([sparkRadius! * G]);
  });

  it('l.453: stage 1 has no arc: a body in the arc\'s radius takes no hit of the line after the arc\'s period', () => {
    const fx = line('storm', FIRST);
    placed(fx, NONE, radius! * power(fx.state).G * HALF);
    run(fx, fx.ctx.ticks(period!) + A_TICK, stand);
    expect(sent(fx, 'storm')).toEqual([]);
    const fx2 = line('storm', SECOND);
    placed(fx2, NONE, radius! * power(fx2.state).G * HALF);
    run(fx2, fx2.ctx.ticks(period!) + A_TICK, stand);
    expect(sent(fx2, 'storm').length).toBe(A_TICK);
  });

  it('l.457: the arc\'s radius takes G: a body between the row\'s radius and the radius times G is struck where G is over 1', () => {
    const fx = line('storm', SECOND);
    const G = power(fx.state).G;
    expect(G).not.toBe(1);
    const between = placed(fx, NONE, radius! * (1 + G) * HALF);
    expect(between.hurtRadius).toBeLessThan(Math.abs(radius! * (G - 1)) * HALF);
    run(fx, fx.ctx.ticks(period!) + A_TICK, stand);
    expect(sent(fx, 'storm').length > NONE).toBe(G > 1);
  });

  it('l.459: the arc\'s beat is said at the place of the body it strikes first', () => {
    const fx = line('storm', SECOND);
    const foe = placed(fx, NONE, radius! * power(fx.state).G * HALF);
    run(fx, fx.ctx.ticks(period!), stand);
    fx.ctx.takeEvents();
    run(fx, A_TICK, stand);
    expect(sent(fx, 'storm').length).toBe(A_TICK);
    expect(beats(fx, 'storm').map((e) => (e as { pos: { x: number; y: number } }).pos)).toEqual([{ x: foe.pos.x, y: foe.pos.y }]);
  });
});

describe('mutation.ts l.297, l.479 to l.497: the Frost line\'s breath (BALANCE-build.md l.140, l.155 to l.157)', () => {
  const rows = ['mutation_frost_frost_breath', 'mutation_frost_rime_horns', 'mutation_frost_winter_crown'];
  const need = settingNumber('status_chill_stacks_to_freeze');
  /** The stacks of Chill that stand on a body. */
  const chill = (e: Enemy): number => ((e.status['chill'] ?? []) as number[]).length;
  /** How many breaths a test waits for. The test's own. */
  const BREATHS = 3;
  /** The line's own weapon is held from its first shot on: what lands on a body is the breath's alone. */
  function breathing(stage: number): WeaponFixture {
    const fx = line('frost', stage);
    fx.slot.own['nextAt'] = Number.MAX_SAFE_INTEGER;
    return fx;
  }
  /** The ticks to the first breath and through it, he standing; no hit of any weapon fell in them. */
  function breathed(fx: WeaponFixture, stage: number): void {
    run(fx, fx.ctx.ticks(tuple(rows[stage - 1]!)[0]!) + A_TICK, stand);
    expect(fx.hits).toEqual([]);
  }
  /** A body at `d` from the knight, `off` radians aside of his way forward. */
  const aside = (fx: WeaponFixture, d: number, off: number, form: Enemy['form'] = 'regular'): Enemy => placed(fx, d * Math.cos(off), d * Math.sin(off), form);
  /** Degrees to radians: the geometry's own, no number of the game. */
  const DEG = Math.PI / 180;

  it('l.481: "every" period one breath, the first a period after the line is first carried', () => {
    const [period] = tuple(rows[0]!);
    const fx = breathing(FIRST);
    fx.ctx.takeEvents();
    run(fx, fx.ctx.ticks(period!), stand);
    expect(beats(fx, 'frost').length).toBe(NONE);
    run(fx, fx.ctx.ticks(period!) * (BREATHS - A_TICK) + A_TICK, stand);
    expect(beats(fx, 'frost').length).toBe(BREATHS);
  });

  it('l.485: the row\'s angle is the whole cone: a body past half of it to a side takes no Chill, one inside half of it does', () => {
    const [, length, angle] = tuple(rows[0]!);
    const fx = breathing(FIRST);
    const d = length! * power(fx.state).G * (1 - HAIR);
    const half = angle! * DEG * HALF;
    const out = aside(fx, d, half * (1 + HALF));
    // The premise: the body's own circle does not reach the cone's edge.
    expect(out.hurtRadius).toBeLessThan(d * Math.sin(half * HALF));
    const inside = aside(fx, d, -half * HALF);
    breathed(fx, FIRST);
    expect(chill(inside)).toBeGreaterThan(NONE);
    expect(chill(out)).toBe(NONE);
  });

  it('l.487, l.489: the cone\'s length takes G: a body between the row\'s length and the length times G is Chilled where G is over 1, and the cone is shown as long', () => {
    const [period, length] = tuple(rows[0]!);
    const fx = breathing(FIRST);
    const G = power(fx.state).G;
    expect(G).not.toBe(1);
    const between = aside(fx, length! * (1 + G) * HALF, NONE);
    const mid = aside(fx, length! * Math.min(1, G) * HALF, NONE);
    // The premise: the body's circle lies between the two lengths, apart from both.
    const gap = Math.abs(length! * (G - 1)) * HALF;
    run(fx, fx.ctx.ticks(period!), stand);
    run(fx, A_TICK, stand);
    const cones = shown(fx, 'frost').filter((s) => s.shape.kind === 'sector').map((s) => (s.shape as { rOuter: number }).rOuter);
    expect(cones).toEqual([length! * G]);
    expect(chill(mid)).toBeGreaterThan(NONE);
    if (between.hurtRadius < gap) expect(chill(between) > NONE).toBe(G > 1);
    // A body wider than the gap between the two lengths is reached by both: said, not passed over in silence.
    else expect(between.hurtRadius).toBeGreaterThanOrEqual(gap);
  });

  for (const stage of [FIRST, SECOND]) {
    it(`l.491: stage ${stage} has no direct Freeze: a small body in the cone takes the row's Chill and is not held`, () => {
      const [, length, , stacks] = tuple(rows[stage - 1]!);
      expect(stacks).toBeLessThan(need);
      const fx = breathing(stage);
      const foe = aside(fx, length! * power(fx.state).G * HALF, NONE);
      foe.hpClass = 'Fodder';
      breathed(fx, stage);
      expect(foe.stunUntil).toBeLessThan(fx.state.clock.tick);
      expect(chill(foe)).toBe(stacks);
    });
  }

  for (const form of ['helper', 'child'] as const) {
    it(`l.297: "A small foe is an ordinary Fodder or Light body, including such a helper": a ${form} of the Fodder class in the last stage's cone is Frozen outright`, () => {
      const [, length] = tuple(rows[LAST - 1]!);
      const fx = breathing(LAST);
      const foe = aside(fx, length! * power(fx.state).G * HALF, NONE, form);
      foe.hpClass = 'Fodder';
      breathed(fx, LAST);
      expect(foe.stunUntil).toBeGreaterThan(fx.state.clock.tick);
      expect(chill(foe)).toBe(NONE);
    });
  }

  // GUARD (the keeper's row O3573, G12; the sweep's change 185 of l.494 turned no test red): no test laid a
  // small body that a Freeze cannot take in the last stage's cone. No fault of the game is shown by it: a
  // plain guard. The change 186 of l.494 is not held here: a body that froze takes no Chill by the frame's
  // own rule (frame.ts l.1300), so the line is held twice.
  it('l.494: "an immune one ... takes the Chill stacks": a small body still immune to Freeze in the last stage\'s cone is not held and takes Chill', () => {
    const [, length] = tuple(rows[LAST - 1]!);
    const fx = breathing(LAST);
    const foe = aside(fx, length! * power(fx.state).G * HALF, NONE);
    foe.hpClass = 'Fodder';
    // Laid by hand in the body's bag: an immunity that outlasts the watch (frame.ts l.1247).
    foe.status['freezeImmuneUntil'] = Number.MAX_SAFE_INTEGER;
    breathed(fx, LAST);
    expect(foe.stunUntil).toBeLessThan(fx.state.clock.tick);
    expect(chill(foe)).toBeGreaterThan(NONE);
  });
});

describe('mutation.ts l.536 to l.583: the Holy line\'s wings and flash (BALANCE-build.md l.158 to l.160)', () => {
  const [period, reach, width, pushL, most] = tuple('mutation_holy_wings_of_light');
  const [gloryS] = tuple('mutation_holy_radiant_glory');
  /** How many sweeps a test waits for. The test's own. */
  const SWEEPS = 3;
  /** The line's own weapon is held from its first act on: what moves a body is the wings' alone. */
  function winged(stage: number): WeaponFixture {
    const fx = line('holy', stage);
    fx.slot.own['nextAt'] = Number.MAX_SAFE_INTEGER;
    return fx;
  }
  /** A small body on a flank: `out` from the line of his way (over none: the side a quarter turn on from it), `along` it. */
  function flanker(fx: WeaponFixture, out: number, along = NONE): Enemy {
    const e = placed(fx, along, out);
    e.hpClass = 'Light';
    return e;
  }
  /** The ticks to the first sweep and through it, he standing; no hit of any weapon fell in them. */
  function swept(fx: WeaponFixture): void {
    run(fx, fx.ctx.ticks(period!) + A_TICK, stand);
    expect(fx.hits).toEqual([]);
  }
  /** The wings' boxes said on the last tick. */
  type Box = Extract<WeaponShape['shape'], { kind: 'box' }>;
  const wings = (fx: WeaponFixture) => shown(fx, 'holy').filter((s) => s.show === true);
  /** The reach of a wing from the line of his way: from his body's edge on (mutation.ts l.550). */
  const long = (fx: WeaponFixture): number => body + reach! * power(fx.state).G;

  it('l.539: stage 1 has no wings: a small body on his flank is not moved after the wings\' period, and no wing is shown', () => {
    const fx = winged(FIRST);
    const foe = flanker(fx, long(fx) * HALF);
    swept(fx);
    expect(pushed(foe)).toBe(NONE);
    expect(wings(fx)).toEqual([]);
    const next = winged(SECOND);
    const moved = flanker(next, long(next) * HALF);
    swept(next);
    expect(pushed(moved)).toBeGreaterThan(NONE);
    expect(wings(next).length).toBe(TWICE);
  });

  it('l.541: "Every" period one sweep, the first a period after the line reaches the stage', () => {
    const fx = winged(SECOND);
    fx.ctx.takeEvents();
    run(fx, fx.ctx.ticks(period!), stand);
    expect(beats(fx, 'holy').length).toBe(NONE);
    run(fx, fx.ctx.ticks(period!) * (SWEEPS - A_TICK) + A_TICK, stand);
    expect(beats(fx, 'holy').length).toBe(SWEEPS);
  });

  it('l.548: the wing said first is the one on the side a quarter turn on from his way forward', () => {
    const fx = winged(SECOND);
    swept(fx);
    const way = forward(fx);
    const at = fx.state.rider.pos;
    const [first] = wings(fx);
    // A box is said by its middle and its half length from it (the contract's shapeBox): its far end.
    const box = first!.shape as Box;
    const side = (box.x + box.hx - at.x) * -way.y + (box.y + box.hy - at.y) * way.x;
    expect(side).toBeCloseTo(long(fx), DIGITS);
  });

  it('l.554: the row\'s width is the whole box front to back: a small body past half of it along his way is not moved, one inside half of it is', () => {
    const fx = winged(SECOND);
    const G = power(fx.state).G;
    const past = flanker(fx, long(fx) * HALF, width! * G * (HALF + QUARTER));
    const inside = flanker(fx, long(fx) * HALF, -width! * G * QUARTER);
    swept(fx);
    expect(pushed(inside)).toBeGreaterThan(NONE);
    expect(pushed(past)).toBe(NONE);
  });

  // GUARD (the keeper's row O3573, G14; the sweep's change 211 of l.552 turned no test red): every sweep of
  // the tests was on a way along one of the field's axes, where one of the two terms is nought. No fault of
  // the game is shown by it: a plain guard.
  it('l.552: front to back is read along the way ridden: on a slant a small body at the wing\'s far end beside him is moved, one past half the width along his way is not', () => {
    const moved = [false, true].map((past) => {
      const fx = winged(SECOND);
      ridden(fx, SLANT.x, SLANT.y);
      expect([forward(fx).x, forward(fx).y]).toEqual([SLANT.x, SLANT.y]);
      const half = width! * power(fx.state).G * HALF;
      const foe = past ? flanker(fx, long(fx) * HAIR, half * (1 + HAIR)) : flanker(fx, long(fx) * (1 - HAIR));
      swept(fx);
      return pushed(foe) > NONE;
    });
    expect(moved).toEqual([true, false]);
  });

  // GUARD (the keeper's row O3573, G15; the sweep's changes 214 of l.554 and 216 of l.560 turned no test
  // red): no test stood a body between the row's half width and that half times G, and none read the width
  // of the box said. No fault of the game is shown by it: a plain guard.
  it('l.554: the box\'s width takes G: a small body between half the row\'s width and half of it times G along his way is moved where G is over 1', () => {
    const fx = winged(SECOND);
    const G = power(fx.state).G;
    expect(G).not.toBe(1);
    const between = flanker(fx, long(fx) * HALF, width! * (1 + G) * QUARTER);
    swept(fx);
    expect(pushed(between) > NONE).toBe(G > 1);
  });

  it('l.560: each wing is said as wide front to back as it sweeps: half the row\'s width times G to a side of its middle line', () => {
    const fx = winged(SECOND);
    const G = power(fx.state).G;
    swept(fx);
    expect(wings(fx).map((s) => (s.shape as Box).w)).toEqual([(width! * G) / TWICE, (width! * G) / TWICE]);
  });

  it('l.554: a wing ends at its reach from his body\'s edge: a small body a hair past it is not moved, one a hair inside it is', () => {
    const fx = winged(SECOND);
    const past = flanker(fx, long(fx) * (1 + HAIR));
    const inside = flanker(fx, -long(fx) * (1 - HAIR));
    swept(fx);
    expect(pushed(inside)).toBeGreaterThan(NONE);
    expect(pushed(past)).toBe(NONE);
  });

  it('l.558: "nearest" first: of more small bodies in a wing than it moves, laid farthest first, the nearest are moved', () => {
    const fx = winged(SECOND);
    const flank: Enemy[] = [];
    // The farthest is the oldest body: an order by age alone would move it.
    for (let i = most!; i >= NONE; i--) flank.push(flanker(fx, body + (long(fx) - body) * (i + A_TICK) / (most! + TWICE)));
    swept(fx);
    expect(flank.filter((e) => pushed(e) > NONE).map((e) => e.id)).toEqual(flank.slice(A_TICK).map((e) => e.id));
  });

  it('l.558: "sweep outward": a body ahead of him in the wing is moved straight across his way, not away from him', () => {
    const fx = winged(SECOND);
    const G = power(fx.state).G;
    const foe = flanker(fx, long(fx) * HALF, width! * G * QUARTER);
    swept(fx);
    const way = forward(fx);
    const asked = foe.status['push'] as unknown as { x: number; y: number };
    expect(asked.x * way.x + asked.y * way.y).toBeCloseTo(NONE, DIGITS);
    expect(asked.x * -way.y + asked.y * way.x).toBeCloseTo(pushL! * power(fx.state).f, DIGITS);
  });

  it('l.564: stage 2 has no flash: a body in view takes no hit of the line after the flash\'s period', () => {
    const fx = winged(SECOND);
    placed(fx, NONE, long(fx) * TWICE, 'elite');
    run(fx, fx.ctx.ticks(gloryS!) + A_TICK, stand);
    expect(sent(fx, 'holy')).toEqual([]);
    const last = winged(LAST);
    placed(last, NONE, long(last) * TWICE, 'elite');
    run(last, last.ctx.ticks(gloryS!) + A_TICK, stand);
    expect(sent(last, 'holy').length).toBe(A_TICK);
  });

  // GUARD (the keeper's row O3573, G4; the sweep's changes 53 and 54 of l.203 turned no test red): the frame
  // itself sends no hit of nought of a line (frame.ts l.877), so the hit is held twice; what l.203 holds alone
  // is the Smite a body shows of a flash that sent nothing. AS BUILT, a build no run of the game has (the
  // build's damage at nought). No fault of the game is shown by it: a plain guard.
  it('l.203: an amount of nought sends no hit and shows no Smite: with the build\'s damage at nought the flash\'s body shows none; at the build\'s own damage it shows it on the tick of the flash', () => {
    const shows = [false, true].map((nought) => {
      const fx = winged(LAST);
      const big = placed(fx, NONE, long(fx) * TWICE, 'elite');
      if (nought) fx.state.build.derived.damageMult = NONE;
      expect(power(fx.state).P === NONE).toBe(nought);
      let shown = NONE;
      const span = fx.ctx.ticks(gloryS!) + A_TICK;
      for (let i = 0; i < span; i++) {
        run(fx, A_TICK, stand);
        if (big.shown?.includes('smite')) shown += 1;
      }
      return [shown, sent(fx, 'holy').length];
    });
    expect(shows).toEqual([[A_TICK, A_TICK], [NONE, NONE]]);
  });

  it('l.569: a flash with no body in view says no beat: over the flash\'s period the line\'s beats are the sweeps\' alone', () => {
    const fx = winged(LAST);
    fx.ctx.takeEvents();
    run(fx, fx.ctx.ticks(gloryS!) + A_TICK, stand);
    expect(fx.state.enemies).toEqual([]);
    expect(beats(fx, 'holy').length).toBe(Math.floor(fx.ctx.ticks(gloryS!) / fx.ctx.ticks(period!)));
  });
});

/** How many bodies a search for a weapon's reach stands in a row. The test's own. */
const ROW = 12;
/** The longest a scene waits for its bed's own weapon: the plan's ledger window. */
const waitTicks = (fx: WeaponFixture): number => fx.ctx.ticks(windowS);
/** One tick at a time, he standing, until `done`, no longer than the wait; true when it came. */
function until(fx: WeaponFixture, done: () => boolean): boolean {
  for (let t = waitTicks(fx); t > NONE && !done(); t--) run(fx, A_TICK, stand);
  return done();
}
const isLine = (id: string | null): boolean => id !== null && id.startsWith(mutationId(''));
/**
 * How far from the knight, clear of his body, the bed's own weapon lands a hit: read off a bed of its own
 * with a row of bodies ahead of him out to a quarter of the view's height. `make` makes the bed anew each time.
 */
function where(make: () => WeaponFixture): number {
  const fx = make();
  const from = body * (1 + HAIR);
  const to = fx.state.view.h * QUARTER;
  for (let i = NONE; i < ROW; i++) placed(fx, from + ((to - from) * i) / ROW);
  const own = () => fx.hits.find((h) => !isLine(h.weapon));
  expect(until(fx, () => own() !== undefined)).toBe(true);
  const struck = fx.state.enemies.find((e) => e.id === own()!.enemyId)!;
  return Math.hypot(struck.pos.x - fx.state.rider.pos.x, struck.pos.y - fx.state.rider.pos.y);
}
/** The bodies are left so weak that the next hit kills, and the bed runs to the tick the last of them dies: that tick. */
function slay(fx: WeaponFixture, doomed: Enemy[]): number {
  for (const e of doomed) e.hp = Number.MIN_VALUE;
  expect(until(fx, () => doomed.every((e) => e.gone))).toBe(true);
  return fx.state.clock.tick - A_TICK;
}

describe('mutation.ts l.505 to l.522, l.643: Halo (BALANCE-build.md l.160, l.200)', () => {
  const halo = tuple('mutation_holy_halo')[0]!;
  const capPerS = settingNumber('mutation_heal_cap_per_s');
  interface Ask { source: string; asked: number; healed: number; tick: number }
  /** A rider whose heal restores `share` of what is asked, no more than is missing, and notes each ask. */
  function healer(share = 1): { rider: RiderModule; asks: Ask[] } {
    const asks: Ask[] = [];
    const rider: RiderModule = {
      ...stubRider,
      heal(state, _ctx, amount, source) {
        const healed = Math.max(NONE, Math.min(amount * share, state.rider.maxHp - state.rider.hp));
        state.rider.hp += healed;
        asks.push({ source: String(source), asked: amount, healed, tick: state.clock.tick });
        return healed;
      },
    };
    return { rider, asks };
  }
  /** A bed of a line's weapon at stage 1 under that rider, half his health missing. */
  function bed(name: string, rider: RiderModule): WeaponFixture {
    const [rank, form] = AT[NONE]!;
    const fx = weaponFixture(weaponOfLine(name), rank, form, { modules: { rider } });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    fx.state.rider.hp = fx.state.rider.maxHp * HALF;
    return fx;
  }
  /** The rows of Halo's own ledger (mutation.ts l.512, l.521). */
  const heals = (fx: WeaponFixture): unknown => ((fx.state.build.own['mutation_holy'] ?? {}) as JsonObject)['heals'];

  it('l.516: a kill asks Halo\'s health times P, where that is under the cap', () => {
    const h = healer();
    const make = () => {
      const fx = bed('holy', h.rider);
      crowded(fx);
      return fx;
    };
    const d = where(make);
    const fx = make();
    const P = power(fx.state).P;
    // The premise: P is no 1 and the cap is not what is read.
    expect(P).not.toBe(1);
    expect(halo * P).toBeLessThan(capPerS);
    slay(fx, [placed(fx, d)]);
    expect(h.asks.map((a) => [a.source, a.asked])).toEqual([[mutationId('holy'), halo * P]]);
  });

  // GUARD (the keeper's row O3573, G13; the sweep's changes 201, 202 and 203 of l.530 turned no test red):
  // no test let a weapon that heals on a kill kill while another line is shown and the Holy line is not.
  // AS BUILT, a build no run of the game has: the lines are laid by hand, the weapon of the Holy line evolved
  // and the Steel line alone shown. No fault of the game is shown by it: a plain guard.
  /** The one weapon whose evolved row heals on a kill (censer.ts l.20 to l.21), by its data id. */
  const HEALS_ON_A_KILL = 'censer';
  const stageOfBuild = (fx: WeaponFixture, name: string): number => fx.state.build.mutation[elementOf(name)] ?? NONE;
  it('l.530: "Nothing happens while the Holy line is not shown": with another line shown alone, the kill of a weapon that heals asks its own heal and none of Halo\'s', () => {
    const asked = [true, false].map((holy) => {
      const h = healer();
      const make = () => {
        const [rank, form] = AT[LAST - A_TICK]!;
        const fx = weaponFixture(HEALS_ON_A_KILL, rank, form, { modules: { rider: h.rider } });
        weapons.rebuild(fx.state, fx.ctx);
        // The premise: the weapon is of the Holy line, and the build shows that line.
        expect(factsOf(HEALS_ON_A_KILL)!.element).toBe(elementOf('holy'));
        expect(stageOfBuild(fx, 'holy')).toBeGreaterThan(NONE);
        fx.state.build.derived.critChancePct = 0;
        fx.state.rider.hp = fx.state.rider.maxHp * HALF;
        if (!holy) fx.state.build.mutation = { [elementOf('steel')]: FIRST };
        expect(power(fx.state).f).toBeGreaterThan(NONE);
        return fx;
      };
      const d = where(make);
      const fx = make();
      const from = h.asks.length;
      slay(fx, [placed(fx, d)]);
      const sources = h.asks.slice(from).map((a) => a.source);
      return [sources.filter((x) => x === mutationId('holy')).length > NONE, sources.filter((x) => x !== mutationId('holy')).length > NONE];
    });
    // The Holy line shown: Halo and the weapon's own heal are asked. Not shown: the weapon's own alone.
    expect(asked).toEqual([[true, true], [false, true]]);
  });

  it('l.513: every kill of a tick is paid: the second of two on one tick asks what the cap has left', () => {
    const h = healer();
    const make = () => {
      const fx = bed('holy', h.rider);
      crowded(fx);
      return fx;
    };
    const d = where(make);
    const fx = make();
    const P = power(fx.state).P;
    expect(halo * P).toBeLessThan(capPerS);
    expect(halo * P * TWICE).toBeGreaterThan(capPerS);
    const at = slay(fx, [placed(fx, d), placed(fx, d)]);
    expect(h.asks.map((a) => a.tick)).toEqual([at, at]);
    expect(h.asks[NONE]!.asked).toBe(halo * P);
    expect(h.asks[A_TICK]!.asked).toBeCloseTo(capPerS - halo * P, DIGITS);
  });

  it('l.511, l.512, l.517: "per rolling 1.00 s": a heal a second old is out of the cap\'s sum, one a tick younger is in it, and with the cap spent no heal is asked', () => {
    const dry = healer();
    const d = where(() => bed('holy', dry.rider));
    const first = bed('holy', dry.rider);
    const at = slay(first, [placed(first, d)]);
    const whole = Math.min(halo * power(first.state).P, capPerS);
    expect(dry.asks.map((a) => [a.tick, a.asked])).toEqual([[at, whole]]);
    // Laid by hand in Halo's own ledger: the whole cap, healed a second before that kill, and a tick later.
    for (const [age, asked] of [[second(first), [whole]], [second(first) - A_TICK, []]] as const) {
      const h = healer();
      const fx = bed('holy', h.rider);
      fx.state.build.own['mutation_holy'] = { heals: [[at - age, capPerS]] };
      expect(slay(fx, [placed(fx, d)])).toBe(at);
      expect(h.asks.map((a) => a.asked)).toEqual(asked);
    }
  });

  it('l.516: Halo asks no more than the health that is missing', () => {
    const h = healer();
    const d = where(() => bed('holy', h.rider));
    const fx = bed('holy', h.rider);
    const missing = Math.min(halo * power(fx.state).P, capPerS) * HALF;
    fx.state.rider.hp = fx.state.rider.maxHp - missing;
    slay(fx, [placed(fx, d)]);
    expect(h.asks.length).toBe(A_TICK);
    expect(h.asks[NONE]!.asked).toBeCloseTo(missing, DIGITS);
  });

  it('l.508: a rider with no health left is asked no heal', () => {
    const h = healer();
    const d = where(() => bed('holy', h.rider));
    const fx = bed('holy', h.rider);
    fx.state.rider.hp = NONE;
    slay(fx, [placed(fx, d)]);
    expect(h.asks).toEqual([]);
  });

  it('l.519: "Only health restored": the ledger holds what the rider restored, not what was asked', () => {
    const h = healer(HALF);
    const d = where(() => bed('holy', h.rider));
    const fx = bed('holy', h.rider);
    const at = slay(fx, [placed(fx, d)]);
    const asked = Math.min(halo * power(fx.state).P, capPerS);
    expect(h.asks.map((a) => [a.asked, a.healed])).toEqual([[asked, asked * HALF]]);
    expect(heals(fx)).toEqual([[at, asked * HALF]]);
  });

  it('l.643: a build that shows no Holy line heals nothing on a kill', () => {
    const h = healer();
    const d = where(() => bed('steel', h.rider));
    const fx = bed('steel', h.rider);
    expect(fx.state.build.mutation[elementOf('holy')] ?? NONE).toBe(NONE);
    slay(fx, [placed(fx, d)]);
    expect(h.asks).toEqual([]);
  });
});

describe('mutation.ts l.585 to l.622, l.634 to l.641: the Blight line (BALANCE-build.md l.161 to l.163)', () => {
  const rot = settingNumber('status_rot_damage_taken');
  const [touchRearm] = tuple('mutation_blight_blight_veins');
  const [cooldown, puffRadius] = tuple('mutation_blight_plague_hide');
  const [range, spread, most, spreadRearm] = tuple('mutation_blight_blightborn');
  type Mark = { until: number; bonus: number; weapon: string };
  const rots = (e: Enemy): Mark[] => (e.status['rot'] ?? []) as unknown as Mark[];
  /** The marks the line itself laid on a body. */
  const marks = (e: Enemy): Mark[] => rots(e).filter((r) => r.weapon === mutationId('blight'));
  /** The circles the line showed on the last tick: the puff's, the spread's. */
  const circles = (fx: WeaponFixture) => shown(fx, 'blight').filter((s) => s.show === true && s.shape.kind === 'circle').map((s) => s.shape);

  it('l.589: the mark\'s bonus is the status bonus times f, f under 1', () => {
    const fx = line('blight', FIRST);
    const f = crowded(fx);
    const foe = touching(fx);
    run(fx, A_TICK, stand);
    expect(marks(foe).map((r) => r.bonus)).toEqual([rot * f]);
  });

  it('l.590: the mark lasts status_rot_s', () => {
    const fx = line('blight', FIRST);
    const foe = touching(fx);
    const at = fx.state.clock.tick;
    run(fx, A_TICK, stand);
    expect(marks(foe).map((r) => r.until - at)).toEqual([fx.ctx.ticks(settingNumber('status_rot_s'))]);
  });

  it('l.593: a body that stays in touch is marked anew once a rearm, not each tick', () => {
    const fx = line('blight', FIRST);
    const foe = touching(fx);
    const at = fx.state.clock.tick;
    const lasts = fx.ctx.ticks(settingNumber('status_rot_s'));
    run(fx, fx.ctx.ticks(touchRearm!), stand);
    expect(marks(foe).map((r) => r.until)).toEqual([at + lasts]);
    run(fx, A_TICK, stand);
    expect(marks(foe).map((r) => r.until)).toEqual([at + fx.ctx.ticks(touchRearm!) + lasts]);
  });

  it('l.595: one beat on a tick the touch marks, however many bodies it marks', () => {
    const fx = line('blight', FIRST);
    const both = [touching(fx), touching(fx)];
    fx.ctx.takeEvents();
    run(fx, A_TICK, stand);
    expect(both.map((e) => marks(e).length)).toEqual([A_TICK, A_TICK]);
    expect(beats(fx, 'blight').length).toBe(A_TICK);
  });

  /** A bed at a stage with a body inside the puff, clear of the mount's body; one tick has run. */
  function hide(stage: number, before?: (fx: WeaponFixture) => void): { fx: WeaponFixture; foe: Enemy } {
    const fx = line('blight', stage);
    const reach = puffRadius! * power(fx.state).G;
    const foe = placed(fx, body + (reach - body) * HALF);
    before?.(fx);
    run(fx, A_TICK, stand);
    return { fx, foe };
  }

  it('l.599: stage 1 has no puff: a hit that removes rider health marks no body about him and shows no circle', () => {
    for (const [stage, marked] of [[FIRST, NONE], [SECOND, A_TICK]] as const) {
      const { fx, foe } = hide(stage);
      hurt(fx);
      run(fx, A_TICK, stand);
      expect(marks(foe).length).toBe(marked);
      expect(circles(fx).length).toBe(marked);
    }
  });

  // GUARD (the keeper's row O3573, G16; the sweep's change 234 of l.603 turned no test red): no test counted
  // the beat of the puff. No fault of the game is shown by it: a plain guard.
  it('l.603: the puff says the line\'s beat once on its tick, with no body in its reach; a tick with no hit taken says none', () => {
    const fx = line('blight', SECOND);
    run(fx, A_TICK, stand);
    fx.ctx.takeEvents();
    run(fx, A_TICK, stand);
    expect(beats(fx, 'blight').length).toBe(NONE);
    hurt(fx);
    run(fx, A_TICK, stand);
    expect(circles(fx).length).toBe(A_TICK);
    expect(beats(fx, 'blight').length).toBe(A_TICK);
  });

  it('l.602: under hits on every tick the puff goes off once a cooldown: on the first hit and on the tick the cooldown is over', () => {
    const { fx } = hide(SECOND);
    const first = fx.state.clock.tick;
    const puffs: number[] = [];
    for (let t = NONE; t <= fx.ctx.ticks(cooldown!); t++) {
      hurt(fx);
      run(fx, A_TICK, stand);
      if (circles(fx).length > NONE) puffs.push(fx.state.clock.tick - A_TICK);
    }
    expect(puffs).toEqual([first, first + fx.ctx.ticks(cooldown!)]);
  });

  it('l.639: "since the last tick": the hits the rider had taken before the lines first acted let out no puff', () => {
    const { fx, foe } = hide(SECOND, hurt);
    expect(marks(foe)).toEqual([]);
    expect(circles(fx)).toEqual([]);
  });

  // AS BUILT, a build no run of the game has (a run begins with a weapon): no weapon carried.
  it('l.634: with no weapon carried the lines do nothing: a body in touch takes no mark', () => {
    const fx = line('blight', FIRST);
    const foe = touching(fx);
    const carried = fx.state.build.weapons;
    fx.state.build.weapons = [];
    tickMutations(fx.state, fx.ctx);
    expect(marks(foe)).toEqual([]);
    fx.state.build.weapons = carried;
    tickMutations(fx.state, fx.ctx);
    expect(marks(foe).length).toBe(A_TICK);
  });

  /** A bed of the line's own weapon at a stage. */
  const own = (stage: number) => (): WeaponFixture => line('blight', stage);
  /** A bed of the pool's Blight weapon that lays its pools far out, in its last form: the line at its last stage. */
  const far = (): WeaponFixture => {
    const fx = weaponFixture('plague_mire', cap, 'evolved');
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    expect(Object.entries(fx.state.build.mutation)).toEqual([[elementOf('blight'), LAST]]);
    return fx;
  };
  /**
   * The scene of a death: a body `d` from the knight (where the bed's weapon lands its hits, when none is
   * given) is hit by the weapon and Rotted by it; the test then lays what stands by and has it killed.
   */
  function rotting(make: () => WeaponFixture, d?: number): { fx: WeaponFixture; doomed: Enemy; out: number; G: number } {
    const out = d ?? where(make);
    const fx = make();
    const doomed = placed(fx, out);
    expect(until(fx, () => fx.hits.some((h) => h.enemyId === doomed.id && !isLine(h.weapon)))).toBe(true);
    expect(rots(doomed).some((r) => r.until > fx.state.clock.tick)).toBe(true);
    return { fx, doomed, out, G: power(fx.state).G };
  }
  /** A body `r` beyond the doomed one, on the line from the knight through it. */
  const beyond = (fx: WeaponFixture, out: number, r: number): Enemy => placed(fx, out + r);

  it('l.609: stage 2 has no spread: the death of a Rotted body by him marks no body about the corpse', () => {
    for (const [stage, marked] of [[SECOND, NONE], [LAST, A_TICK]] as const) {
      const { fx, doomed, out, G } = rotting(own(stage));
      const by = beyond(fx, out, spread! * G * HALF);
      slay(fx, [doomed]);
      expect(marks(by).length).toBe(marked);
      expect(circles(fx).length).toBe(marked);
    }
  });

  // GUARD (the keeper's row O3573, G17; the sweep's change 245 of l.617 turned no test red): no test counted
  // the beat of the spread. No fault of the game is shown by it: a plain guard.
  it('l.617: the spread says the line\'s beat once on its tick, with no body about the place; stage 2, with no spread, says none', () => {
    for (const [stage, said] of [[SECOND, NONE], [LAST, A_TICK]] as const) {
      const { fx, doomed } = rotting(own(stage));
      fx.ctx.takeEvents();
      slay(fx, [doomed]);
      expect(circles(fx).length).toBe(said);
      expect(beats(fx, 'blight').length).toBe(said);
    }
  });

  it('l.615: "a truly Rotted enemy": the death of a body no Rot stood on spreads nothing', () => {
    // A bed of another line's weapon; the Blight line is shown at its last stage as by a second weapon carried.
    const make = (): WeaponFixture => {
      const fx = line('steel', FIRST);
      fx.state.build.mutation[elementOf('blight')] = LAST;
      return fx;
    };
    const out = where(make);
    const fx = make();
    const doomed = placed(fx, out);
    const by = beyond(fx, out, spread! * power(fx.state).G * HALF);
    slay(fx, [doomed]);
    expect(rots(doomed)).toEqual([]);
    expect(marks(by)).toEqual([]);
    expect(circles(fx)).toEqual([]);
  });

  it('l.615: "within" the row\'s range of the knight, the range taking G: a death between the range and the range times G spreads where G is over 1, one past the range times G does not', () => {
    const G = power(far().state).G;
    expect(G).toBeGreaterThan(1);
    for (const [d, marked] of [[range! * (1 + G) * HALF, A_TICK], [range! * G * (1 + HAIR), NONE]] as const) {
      const { fx, doomed, out } = rotting(far, d);
      const by = beyond(fx, out, spread! * G * HALF);
      slay(fx, [doomed]);
      expect(marks(by).length).toBe(marked);
    }
  });

  it('l.615: two Rotted deaths on one tick spread once', () => {
    const { fx, doomed, out } = rotting(own(LAST));
    const twin = placed(fx, out);
    expect(until(fx, () => rots(twin).some((r) => r.until > fx.state.clock.tick))).toBe(true);
    for (const e of [doomed, twin]) e.hp = Number.MIN_VALUE;
    // The premise: on the tick the first of them died the other died too.
    expect(until(fx, () => doomed.gone || twin.gone)).toBe(true);
    expect([doomed.gone, twin.gone]).toEqual([true, true]);
    expect(circles(fx).length).toBe(A_TICK);
  });

  it('l.615, l.616: the spread\'s rearm is the row\'s: none while it runs, one on the tick it is over', () => {
    const first = rotting(own(LAST));
    const at = slay(first.fx, [first.doomed]);
    expect(((first.fx.state.build.own['mutation_blight'] ?? {}) as JsonObject)['spreadAt']).toBe(at + first.fx.ctx.ticks(spreadRearm!));
    // Laid by hand in the line's own bag: a rearm that is over a tick after that death, and one over on it.
    for (const [over, marked] of [[at + A_TICK, NONE], [at, A_TICK]] as const) {
      const { fx, doomed, out, G } = rotting(own(LAST), first.out);
      const by = beyond(fx, out, spread! * G * HALF);
      (fx.state.build.own['mutation_blight'] as JsonObject)['spreadAt'] = over;
      expect(slay(fx, [doomed])).toBe(at);
      expect(marks(by).length).toBe(marked);
    }
  });

  it('l.618, l.620: the spread\'s radius takes G and is about the corpse: a body between the row\'s radius and the radius times G from it is marked where G is over 1, and the circle is shown there as wide', () => {
    const { fx, doomed, out, G } = rotting(own(LAST));
    expect(G).not.toBe(1);
    const by = beyond(fx, out, spread! * (1 + G) * HALF);
    const corpse = { ...doomed.pos };
    slay(fx, [doomed]);
    expect(marks(by).length > NONE).toBe(G > 1);
    expect(circles(fx)).toEqual([{ kind: 'circle', x: corpse.x, y: corpse.y, r: spread! * G }]);
  });

  it('l.618: the spread marks no more bodies than the row says, the nearest to the corpse first', () => {
    const { fx, doomed, out, G } = rotting(own(LAST));
    const about: Enemy[] = [];
    // The farthest is the oldest body: an order by age alone would mark it.
    for (let i = most!; i >= NONE; i--) about.push(beyond(fx, out, (spread! * G * (i + A_TICK)) / (most! + TWICE)));
    slay(fx, [doomed]);
    expect(about.filter((e) => marks(e).length > NONE).map((e) => e.id)).toEqual(about.slice(A_TICK).map((e) => e.id));
  });
});
