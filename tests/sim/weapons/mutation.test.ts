// The mount's mutation stage effects (game-plan/BALANCE-build.md l.138 to l.196): the power of a line (LR56),
// and each line's stages. Every expected number is read from the data: the tuples mutation_<line>_<stage>
// in their written order, the stage shares, the caps, the check's budgets.
import { describe, expect, it } from 'vitest';
import { catalogue, settingNumber, settings, weapons as weaponRows } from '../../../src/data/index';
import { solidCapsule, stepSeconds, stubRider } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, RiderModule, SolidClass } from '../../../src/sim/contract/index';
import { LINE_SLOT, bossSteps, stepped } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, power } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { forward, rideStraight, run, still, weaponFixture } from './helper';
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
/** The shapes a line said on the last tick that ran (state.shapes, contract 3). */
const shapesOf = (fx: WeaponFixture, name: string) => fx.state.shapes.filter((s) => s.weapon === mutationId(name)).map((s) => s.shape);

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

/** A leap of the Storm line's arc has no width of its own (mutation.ts, the PICK of `bolt`). */
const NO_SIZE = 0;

/** The hits a line itself sent (its direct hits and the ticks of its Bleed and Burn). */
const sent = (fx: WeaponFixture, name: string) => fx.hits.filter((h) => h.weapon === mutationId(name));

/** The knight rides on alone: the bodies stay where they stand. */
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

const tuple = (name: string) => {
  const v = (settings as Record<string, { value: unknown }>)[name]!.value;
  return Array.isArray(v) ? (v as number[]) : [v as number];
};

/** The scene's two axes: along the facing, and across it. */
const ALONG = 0;
const ACROSS = Math.PI / 2;

/** A solid of the test's scene: a capsule about a place given from the knight's, its spine at `angle`. */
function solid(fx: WeaponFixture, cls: SolidClass, dx: number, dy: number, length: number, depth: number, angle: number): void {
  const at = fx.state.rider.pos;
  const solids = fx.state.field.solids ?? [];
  fx.state.field.solids = [...solids, { id: solids.length, class: cls, shape: solidCapsule(at.x + dx, at.y + dy, length, depth, angle) }];
}

/** The Rot marks the Blight line itself laid on a body. */
const marks = (e: Enemy) => ((e.status['rot'] ?? []) as { weapon: string; bonus: number }[]).filter((r) => r.weapon === mutationId('blight'));

/** How many bodies the scene below stands in a row: the scene's own count, no number of the game. */
const ROW = 12;

/** The longest a scene waits for the line's own weapon to land a hit: the plan's ledger window. */
const waitTicks = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('mutation_damage_window_s'));

/** One tick at a time until `done`, no longer than the wait; true when it came. */
function runUntil(fx: WeaponFixture, done: () => boolean): boolean {
  for (let t = waitTicks(fx); t > 0 && !done(); t--) run(fx, 1);
  return done();
}

/**
 * How far from the knight, and no farther than `within`, a still body stands in the path of a line's own
 * weapon: found by a ride of that weapon against a row of bodies, so no size of the weapon is read here.
 */
function struckWithin(name: string, stage: number, within: number): number {
  const fx = line(name, stage);
  for (let i = 1; i <= ROW; i++) still(fx, 0, (-within * i) / ROW);
  const own = () => fx.hits.find((h) => h.weapon !== mutationId(name));
  expect(runUntil(fx, () => own() !== undefined)).toBe(true);
  const struck = fx.state.enemies.find((e) => e.id === own()!.enemyId)!;
  return Math.hypot(struck.pos.x - fx.state.rider.pos.x, struck.pos.y - fx.state.rider.pos.y);
}

/**
 * The scene of the Blight line's spread: a body in the path of the line's own weapon is Rotted by it and
 * then dies to it, inside the fire of a tick, as a kill of the game does; another stands by its corpse. With
 * a class, a solid of that class stands between the corpse and the other.
 */
function spreadScene(cls?: SolidClass): { fx: WeaponFixture; doomed: Enemy; by: Enemy } {
  const [range, spread] = tuple('mutation_blight_blightborn');
  const fx = line('blight', 3);
  const pw = power(fx.state);
  const out = struckWithin('blight', 3, range! * pw.G);
  const doomed = still(fx, 0, -out);
  const by = still(fx, 0, -out - (spread! * pw.G) / 2);
  if (cls !== undefined) solid(fx, cls, 0, -out - (spread! * pw.G) / 4, spread! * pw.G, (spread! * pw.G) / 16, ALONG);
  // Rotted first by a hit of the weapon, then so weak that its next hit kills.
  expect(runUntil(fx, () => fx.hits.some((h) => h.enemyId === doomed.id))).toBe(true);
  doomed.hp = Number.MIN_VALUE;
  expect(runUntil(fx, () => doomed.gone)).toBe(true);
  return { fx, doomed, by };
}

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
    expect(fx.hits.every((h) => !h.weapon?.startsWith('mutation_'))).toBe(true);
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
    expect(shapesOf(fx, 'steel')).toEqual([]);
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    // For the scene (contract 3, W1): the pulse's circle about the knight on the tick it goes off, and with
    // it one capsule a pushed body (R114, below).
    const asked = near.status['push'] as { x: number; y: number };
    const at = fx.state.rider.pos;
    expect(shapesOf(fx, 'steel')).toEqual([
      { kind: 'circle', x: at.x, y: at.y, r: radius! * pw.G },
      { kind: 'capsule', x0: at.x, y0: at.y, x1: near.pos.x + asked.x, y1: near.pos.y + asked.y, r: near.radius },
    ]);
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

  // R114 (the lead's order of Dec 4, 2026, 4:00 PM MT): "on a pulse's tick (the Steel line's pulse) the rules
  // list one capsule a pushed body, weapon mutation_steel: x0,y0 the knight's place; x1,y1 the body's place
  // after its push; r the body's radius; from = until = that tick. A body the rule does not push gets none."
  describe('R114: on the pulse\'s tick, one capsule a pushed body', () => {
    const [, radius, , cooldown] = tuple('mutation_steel_ironclad');
    /** The whole of what the line lists on the last tick that ran: its capsules. */
    const capsules = (fx: WeaponFixture) => fx.state.shapes.filter((s) => s.weapon === mutationId('steel') && s.shape.kind === 'capsule');
    /** A body's size in the scene: the stub gives a body none. The scene's own, no number of the game's rules. */
    const SIZE = settingNumber('rider_body_radius_L') / 2;
    /** A still body with a size, at a share of the pulse's radius from the knight, along the two axes given. */
    function body(fx: WeaponFixture, share: number, ax: number, ay: number, form: Enemy['form'] = 'regular'): Enemy {
      const reach = radius! * power(fx.state).G * share;
      const e = still(fx, ax * reach, ay * reach, form);
      e.radius = SIZE;
      e.hurtRadius = SIZE + SIZE;
      return e;
    }
    /** One quiet tick, then a hit that removed rider health, then the tick of the pulse. */
    function pulse(fx: WeaponFixture): number {
      run(fx, 1);
      fx.state.stats.hitsTaken += 1;
      const tick = fx.state.clock.tick;
      run(fx, 1);
      return tick;
    }
    /** The capsule R114 words for one body, from the push that stands on it. */
    function worded(fx: WeaponFixture, e: Enemy) {
      const asked = e.status['push'] as { x: number; y: number };
      const at = fx.state.rider.pos;
      return { kind: 'capsule', x0: at.x, y0: at.y, x1: e.pos.x + asked.x, y1: e.pos.y + asked.y, r: e.radius };
    }

    it('each pushed body has one: from the knight\'s place to the body\'s place after its push, as wide as the body, under mutation_steel, on that tick alone', () => {
      const fx = line('steel', 3);
      const pushed = [body(fx, 1 / 2, 0, -1), body(fx, 1 / 2, 1, 0), body(fx, 1 / 4, 0, 1)];
      const tick = pulse(fx);
      const listed = capsules(fx);
      expect(listed.length).toBe(pushed.length);
      for (const e of pushed) {
        expect(e.status['push']).toBeDefined();
        const mine = listed.filter((s) => s.shape.kind === 'capsule' && s.shape.x1 === worded(fx, e).x1 && s.shape.y1 === worded(fx, e).y1);
        expect(mine.length).toBe(1);
        expect(mine[0]!.shape).toEqual(worded(fx, e));
        expect(mine[0]!.weapon).toBe(mutationId('steel'));
        expect(mine[0]!.from).toBe(tick);
        expect(mine[0]!.until).toBe(tick);
        // The body's place after its push is not the body's place: the capsule has a length past the body.
        const s = worded(fx, e);
        expect(Math.hypot(s.x1 - s.x0, s.y1 - s.y0)).toBeGreaterThan(Math.hypot(e.pos.x - s.x0, e.pos.y - s.y0));
      }
      // Each has an id of its own.
      expect(new Set(listed.map((s) => s.id)).size).toBe(pushed.length);
    });

    it('it stands for the pulse\'s tick alone: none on the tick before, none on the tick after, none on a hit inside the cooldown', () => {
      const fx = line('steel', 3);
      const e = body(fx, 1 / 2, 0, -1);
      run(fx, 1);
      expect(capsules(fx)).toEqual([]);
      fx.state.stats.hitsTaken += 1;
      run(fx, 1);
      expect(capsules(fx).length).toBe(1);
      delete e.status['push'];
      run(fx, 1);
      expect(capsules(fx)).toEqual([]);
      fx.state.stats.hitsTaken += 1;
      run(fx, 1);
      expect(capsules(fx)).toEqual([]);
      delete e.status['push'];
      run(fx, fx.ctx.ticks(cooldown!));
      fx.state.stats.hitsTaken += 1;
      run(fx, 1);
      expect(capsules(fx).length).toBe(1);
    });

    it('a body the rule does not push gets none: one outside the radius, a giant, a boss, a boss\'s part, one behind a wall', () => {
      const fx = line('steel', 3);
      const reach = radius! * power(fx.state).G;
      const out = body(fx, 2, 0, -1);
      const giant = body(fx, 1 / 2, 1, 0, 'giant');
      const boss = body(fx, 1 / 2, -1, 0, 'boss');
      const part = body(fx, 1 / 4, 1, 0, 'part');
      part.owner = 'boss';
      const walled = body(fx, 1 / 2, 0, 1);
      solid(fx, 'wall', 0, reach / 4, reach, reach / 8, ALONG);
      // The test's own teeth: one body the rule does push, in the same scene.
      const open = body(fx, 1 / 2, 0, -1);
      pulse(fx);
      for (const e of [out, giant, boss, part, walled]) expect(e.status['push']).toBeUndefined();
      expect(capsules(fx).map((s) => s.shape)).toEqual([worded(fx, open)]);
    });

    it('a body whose push the cap of the lines has spent (mutation_cc_cap) gets none', () => {
      const capL = tuple('mutation_cc_cap')[1]!;
      const fx = line('steel', 3);
      const e = body(fx, 1 / 2, 0, -1);
      // The second's whole push is spent on the body by the lines already (mutation.ts, pushOf: its own book).
      e.status['mutPush'] = [[fx.state.clock.tick + 1, capL]];
      pulse(fx);
      expect(e.status['push']).toBeUndefined();
      expect(capsules(fx)).toEqual([]);
    });

    it('a body that takes a share of the push (an elite) has its capsule to the place its own push takes it to', () => {
      const fx = line('steel', 3);
      const elite = body(fx, 1 / 2, 0, -1, 'elite');
      const plain = body(fx, 1 / 2, 0, 1);
      pulse(fx);
      const length = (e: Enemy) => Math.hypot((e.status['push'] as { x: number }).x, (e.status['push'] as { y: number }).y);
      expect(length(elite)).toBeCloseTo(length(plain) * settingNumber('elite_push_root_share'));
      expect(capsules(fx).map((s) => s.shape)).toEqual([worded(fx, elite), worded(fx, plain)]);
    });

    it('the body\'s place after its push is by the push that stands on it when the lines are through: a longer push of the same tick moves the capsule\'s end with it', () => {
      const [period, reach] = tuple('mutation_holy_wings_of_light');
      const fx = line('holy', 2);
      fx.state.build.mutation[factsOf(weaponOfLine('steel'))!.element] = shares.length;
      const pw = power(fx.state);
      const side = settingNumber('rider_body_radius_L') + (reach! * pw.G) / 2;
      expect(side).toBeLessThan(radius! * pw.G);
      const e = still(fx, 0, side);
      e.hpClass = 'Light';
      e.radius = SIZE;
      // The wings sweep on the period's tick; the pulse goes off on the same tick.
      run(fx, fx.ctx.ticks(period!));
      fx.state.stats.hitsTaken += 1;
      run(fx, 1);
      expect(shapesOf(fx, 'holy').length).toBeGreaterThan(0);
      expect(e.status['push']).toBeDefined();
      expect(capsules(fx).map((s) => s.shape)).toEqual([worded(fx, e)]);
    });

    // THE CLIP (BALANCE-build.md l.112, "then clip displacement along the line away from the source against
    // terrain or arena edges"): the body's place after its push is where its owner puts it, so the capsule
    // ends where the clip leaves the body (frame.ts, pushEnd; kept equal to the owner's move on the real loop
    // by steel_pulse_loop.test.ts). The scenes below: one body straight up from the knight, half the pulse's
    // reach away, and what stops it a share of the push further on.
    /** The share of the asked push the scenes leave a body before it is stopped: the scene's own, no number of the game. */
    const ROOM = 1 / 2;
    /** The body of the scenes, and how far an ordinary body is asked to go. */
    function scene(fx: WeaponFixture): { e: Enemy; reach: number; asked: number } {
      const pw = power(fx.state);
      return { e: body(fx, 1 / 2, 0, -1), reach: radius! * pw.G, asked: tuple('mutation_steel_ironclad')[2]! * pw.f };
    }
    /** A solid across the body's way, its near face `gap` past the body's far edge. */
    function beyond(fx: WeaponFixture, cls: SolidClass, at: { reach: number }, gap: number): void {
      solid(fx, cls, 0, -(at.reach / 2 + SIZE + gap + SIZE / 2), at.reach, SIZE, ALONG);
    }
    /** The one capsule of the tick. */
    function theCapsule(fx: WeaponFixture): { x0: number; y0: number; x1: number; y1: number } {
      const listed = capsules(fx).map((c) => c.shape);
      expect(listed.length).toBe(1);
      return listed[0] as { x0: number; y0: number; x1: number; y1: number };
    }

    it('a solid on the body\'s way stops it short: the capsule ends where the body\'s circle first meets the solid', () => {
      const fx = line('steel', 3);
      const at = scene(fx);
      beyond(fx, 'pillar', at, at.asked * ROOM);
      pulse(fx);
      expect(at.e.status['push']).toBeDefined();
      const c = theCapsule(fx);
      expect(c.x1).toBeCloseTo(at.e.pos.x);
      expect(c.y1).toBeCloseTo(at.e.pos.y - at.asked * ROOM);
    });

    it('a body that stands in a solid and is pushed into it goes nowhere: the capsule ends at the body\'s own place', () => {
      const fx = line('steel', 3);
      const at = scene(fx);
      beyond(fx, 'pillar', at, -SIZE / 2);
      pulse(fx);
      expect(at.e.status['push']).toBeDefined();
      const c = theCapsule(fx);
      expect([c.x1, c.y1]).toEqual([at.e.pos.x, at.e.pos.y]);
    });

    it('a solid the body touches and is pushed off does not stop it: the capsule ends at the whole push', () => {
      const fx = line('steel', 3);
      const at = scene(fx);
      // Between the knight and the body, in the body's near edge; a pillar cuts no area of a line.
      solid(fx, 'pillar', 0, -(at.reach / 2 - SIZE), at.reach / 2, SIZE, ALONG);
      pulse(fx);
      expect(theCapsule(fx)).toEqual(worded(fx, at.e));
    });

    /** A fight under way whose ring is about the knight, with room for the body to go `gap` further out. */
    function ring(fx: WeaponFixture, at: { reach: number }, gap: number, locked: boolean): void {
      const now = fx.state.clock.tick;
      const k = fx.state.rider.pos;
      fx.state.boss = {
        fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: now,
        ring: { x: k.x, y: k.y, r: at.reach / 2 + gap + SIZE, locked }, open: false, openUntil: now, own: {},
      };
    }

    it('the wall of a locked ring stops it short: the capsule ends where the body\'s edge meets the wall', () => {
      const fx = line('steel', 3);
      const at = scene(fx);
      ring(fx, at, at.asked * ROOM, true);
      pulse(fx);
      expect(at.e.status['push']).toBeDefined();
      const c = theCapsule(fx);
      expect(c.x1).toBeCloseTo(at.e.pos.x);
      expect(c.y1).toBeCloseTo(at.e.pos.y - at.asked * ROOM);
    });

    it('a ring that is not locked stops nothing: the capsule ends at the whole push', () => {
      const fx = line('steel', 3);
      const at = scene(fx);
      ring(fx, at, at.asked * ROOM, false);
      pulse(fx);
      expect(theCapsule(fx)).toEqual(worded(fx, at.e));
    });

    it('a body in the air is not stopped by a solid that stops no flier: the capsule ends at the whole push', () => {
      const fx = line('steel', 3);
      const at = scene(fx);
      at.e.pose = 'air';
      beyond(fx, 'pillar', at, at.asked * ROOM);
      pulse(fx);
      expect(theCapsule(fx)).toEqual(worded(fx, at.e));
    });

    it('a body in the air is stopped by a wall, as a body on the ground: the capsule ends where its circle meets the wall', () => {
      const fx = line('steel', 3);
      const at = scene(fx);
      at.e.pose = 'air';
      beyond(fx, 'wall', at, at.asked * ROOM);
      pulse(fx);
      expect(at.e.status['push']).toBeDefined();
      const c = theCapsule(fx);
      expect(c.x1).toBeCloseTo(at.e.pos.x);
      expect(c.y1).toBeCloseTo(at.e.pos.y - at.asked * ROOM);
    });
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

  it('contract 3: the arc is shown leap by leap on the tick it strikes, from the knight to the first body and from each body to the next', () => {
    const [period, radius] = tuple('mutation_storm_stormcrest');
    const [jumps, jumpRadius] = tuple('mutation_storm_living_lightning');
    for (const stage of [shares.length - 1, shares.length]) {
      const fx = line('storm', stage);
      const pw = power(fx.state);
      const knight = { ...fx.state.rider.pos };
      still(fx, 0, -(radius! * pw.G) / 2);
      for (let i = 0; i < jumps! + 1; i++) still(fx, 0, -(radius! * pw.G) / 2 - ((i + 1) * jumpRadius! * pw.G) / 2);
      const ids = new Set<number>();
      let leapt = 0;
      // Two periods: two arcs, each on its own tick.
      for (let i = 0; i < fx.ctx.ticks(period!) * 2 + 1; i++) {
        const before = sent(fx, 'storm').length;
        run(fx, 1);
        const tick = fx.state.clock.tick - 1;
        const struck = sent(fx, 'storm').slice(before).map((h) => fx.state.enemies.find((e) => e.id === h.enemyId)!.pos);
        const leaps = fx.state.shapes.filter((s) => s.weapon === mutationId('storm') && s.shape.kind === 'capsule');
        expect(leaps.length).toBe(struck.length);
        leaps.forEach((s, n) => {
          const leaves = n === 0 ? knight : struck[n - 1]!;
          expect({ slot: s.slot, form: s.form, from: s.from, until: s.until, phase: s.phase, flight: s.flight }).toEqual({ slot: LINE_SLOT, form: 'base', from: tick, until: tick, phase: 'live', flight: undefined });
          expect(s.shape).toEqual({ kind: 'capsule', x0: leaves.x, y0: leaves.y, x1: struck[n]!.x, y1: struck[n]!.y, r: NO_SIZE });
          ids.add(s.id);
        });
        leapt += leaps.length;
      }
      // The first hit alone at the stage before the last; the first hit and every jump at the last.
      expect(leapt).toBe((stage === shares.length ? 1 + jumps! : 1) * 2);
      expect(ids.size).toBe(leapt);
    }
  });
});

describe('a mutation\'s marks and controls under the shared clip f (BLD l.171, l.172)', () => {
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

  // frame.ts, showStatuses, PICK (BALANCE-build.md l.89, "Flag of this hit, not a debuff"): `smite` is shown
  // on the tick a hit on the body took the Smite bonus, and on that tick only. The flash's hit takes it as a
  // weapon's does, so the body shows it as under a weapon's.
  it('stage 3: a big body the flash strikes with Smite shows `smite` on the tick of that strike, as on every tick a hit on it took Smite and on no other; a plain body the flash strikes shows none', () => {
    const [period] = tuple('mutation_holy_radiant_glory');
    const fx = line('holy', 3);
    const far = fx.state.view.h / 2 - settingNumber('aim_view_margin_L');
    const elite = still(fx, 0, far, 'elite');
    const plain = still(fx, 0, -far);
    const flashed: number[] = [];
    const byAWeapon: number[] = [];
    const shown: number[] = [];
    const plainFlashed: number[] = [];
    const plainShown: number[] = [];
    const span = fx.ctx.ticks(period!) + 1;
    for (let i = 0; i < span; i++) {
      const before = fx.hits.length;
      const tick = fx.state.clock.tick;
      run(fx, 1);
      const now = fx.hits.slice(before);
      if (now.some((h) => h.enemyId === elite.id && h.smite === true && h.weapon === mutationId('holy'))) flashed.push(tick);
      if (now.some((h) => h.enemyId === elite.id && h.smite === true && h.weapon !== mutationId('holy'))) byAWeapon.push(tick);
      if (now.some((h) => h.enemyId === plain.id && h.weapon === mutationId('holy'))) plainFlashed.push(tick);
      if (elite.shown?.includes('smite')) shown.push(tick);
      if (plain.shown?.includes('smite')) plainShown.push(tick);
    }
    expect(flashed.length).toBeGreaterThan(0);
    expect(plainFlashed.length).toBeGreaterThan(0);
    // The teeth: on the tick of the flash no weapon's hit took Smite on the body, so what is shown there is the flash's.
    expect(flashed.filter((tick) => byAWeapon.includes(tick))).toEqual([]);
    expect(shown).toEqual([...new Set([...flashed, ...byAWeapon])].sort((a, b) => a - b));
    expect(plainShown).toEqual([]);
  });

  // The lead's ruling of Dec 4, 2026, 4:28 PM MT: no Smite on a part that is a thing, "FOR EVERY SUCH PART
  // (the staff an elite plants, the Warchief's standard, the slab of land 6, the clapper of land 3)". A part
  // takes Smite only as a body of the fight's one bar (frame.ts, `smites`), where it is its boss.
  it('stage 3: the flash lands plain on a part that is a thing, the enemies\' and the boss\'s: no bonus and no flag; on a part that is a body of the fight\'s one bar, Smite as on its boss', () => {
    const [period, , hp] = tuple('mutation_holy_radiant_glory');
    const plain = [1, undefined] as const;
    const smote = [1 + settingNumber('status_smite_bonus'), true] as const;
    for (const [owner, word, bar, [mult, flag]] of [['enemies', 'Light', false, plain], ['boss', '', false, plain], ['boss', '', true, smote]] as const) {
      const fx = line('holy', 3);
      const pw = power(fx.state);
      const far = fx.state.view.h / 2 - settingNumber('aim_view_margin_L');
      const part = still(fx, 0, far, 'part');
      part.owner = owner;
      part.hpClass = word;
      const now = fx.state.clock.tick;
      if (bar) {
        fx.state.boss = {
          fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: part.id, stage: 'fight', warningUntil: now, ring: null,
          open: false, openUntil: now, own: {}, enemyIds: [part.id],
        };
      }
      run(fx, fx.ctx.ticks(period!) + 1);
      const flash = sent(fx, 'holy');
      expect(flash.map((h) => h.enemyId)).toEqual([part.id]);
      expect(flash[0]!.amount).toBeCloseTo(hp! * pw.P * mult);
      expect(flash[0]!.smite).toBe(flag);
    }
  });

  it('contract 3: the flash is shown on each body it strikes, on the tick of the strike alone, as wide as the body is to a hit', () => {
    const [period, most] = tuple('mutation_holy_radiant_glory');
    const fx = line('holy', shares.length);
    const far = fx.state.view.h / 2 - settingNumber('aim_view_margin_L');
    const size = settingNumber('rider_body_radius_L');
    const elite = still(fx, 0, far, 'elite');
    // A body with a size of its own, and more plain bodies than a flash strikes, each at its own place.
    elite.hurtRadius = size;
    for (let i = 0; i < most! + 1; i++) still(fx, i * size, -far);
    const ids = new Set<number>();
    let flashed = 0;
    // Two periods: two flashes, each on its own tick.
    for (let i = 0; i < fx.ctx.ticks(period!) * 2 + 1; i++) {
      const before = sent(fx, 'holy').length;
      run(fx, 1);
      const tick = fx.state.clock.tick - 1;
      const struck = sent(fx, 'holy').slice(before).map((h) => fx.state.enemies.find((e) => e.id === h.enemyId)!);
      const marks = fx.state.shapes.filter((s) => s.weapon === mutationId('holy') && s.shape.kind === 'circle');
      expect(marks.map((s) => s.shape)).toEqual(struck.map((e) => ({ kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.hurtRadius })));
      for (const s of marks) {
        expect({ slot: s.slot, form: s.form, from: s.from, until: s.until, phase: s.phase, flight: s.flight }).toEqual({ slot: LINE_SLOT, form: 'base', from: tick, until: tick, phase: 'live', flight: undefined });
        ids.add(s.id);
      }
      if (struck.length > 0) expect(struck[0]!.id).toBe(elite.id);
      flashed += marks.length;
    }
    expect(flashed).toBe(most! * 2);
    expect(ids.size).toBe(flashed);
  });
});

describe('Blight', () => {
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
    expect(shapesOf(fx, 'blight')).toEqual([]);
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    // For the scene (contract 3, W1): the puff's circle about the knight on the tick it goes off.
    expect(shapesOf(fx, 'blight')).toEqual([{ kind: 'circle', x: fx.state.rider.pos.x, y: fx.state.rider.pos.y, r: reach }]);
    expect(near.filter((e) => marks(e).length > 0).map((e) => e.id)).toEqual(near.slice(0, most).map((e) => e.id));
  });

  it('stage 3: the death of a Rotted body near the knight marks the nearest living round its corpse, at the raised bonus', () => {
    const [, , , , raised] = tuple('mutation_blight_blightborn');
    const { fx, by } = spreadScene();
    expect(marks(by).map((r) => r.bonus)).toEqual([rot * power(fx.state).f * raised!]);
  });

  /**
   * The scene of a body counted by health steps (a boss, a giant as a boss) under the line's last stage: it
   * stands in the path of the line's own weapon and is Rotted by a hit of it; another stands by it, inside
   * the spread. Its health is then made of ROW of that hit to a step of boss_kill_proc_every_share, and set
   * a little over a step's edge: over the first step (`dies` false: the weapon's next hit takes it past one
   * step and it lives) or over nothing (`dies` true: the next hit kills it, inside its last step).
   */
  function steppedScene(form: 'boss' | 'giant', dies: boolean): { fx: WeaponFixture; big: Enemy; by: Enemy } {
    const [range, spread] = tuple('mutation_blight_blightborn');
    const share = settingNumber('boss_kill_proc_every_share');
    const fx = line('blight', 3);
    const pw = power(fx.state);
    const out = struckWithin('blight', 3, range! * pw.G);
    const big = still(fx, 0, -out, form);
    const by = still(fx, 0, -out - (spread! * pw.G) / 2);
    expect(stepped(big)).toBe(true);
    const first = () => fx.hits.find((h) => h.enemyId === big.id && h.weapon !== mutationId('blight'));
    expect(runUntil(fx, () => first() !== undefined)).toBe(true);
    const step = first()!.amount * ROW;
    big.maxHp = step / share;
    big.hp = (dies ? 0 : big.maxHp - step) + step / ROW / ROW;
    return { fx, big, by };
  }

  for (const form of ['boss', 'giant'] as const) {
    // The manager's BUILD-53 point 9: the spread goes off at a true death alone.
    it(`stage 3: a Rotted ${form} that loses a step of its health and lives spreads no Rot (BALANCE-build.md l.163, "On death of a truly Rotted enemy", "No direct burst or kill-equivalent proc")`, () => {
      const { fx, big, by } = steppedScene(form, false);
      const before = bossSteps(big);
      expect(runUntil(fx, () => bossSteps(big) > before)).toBe(true);
      expect(big.gone).toBe(false);
      expect(marks(by)).toEqual([]);
    });

    it(`stage 3: a Rotted ${form}'s own death spreads once, as any Rotted body's`, () => {
      const [, , , , raised] = tuple('mutation_blight_blightborn');
      const { fx, big, by } = steppedScene(form, true);
      expect(runUntil(fx, () => big.gone)).toBe(true);
      expect(marks(by).map((r) => r.bonus)).toEqual([rot * power(fx.state).f * raised!]);
    });
  }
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

describe('the rules that were stand-ins until T21 (BLD l.194, l.198, l.200)', () => {
  const elementOf = (name: string) => factsOf(weaponOfLine(name))!.element;
  /** The health written in a line's ledger (the bag is kept in the weapons' own that is no slot's: contract 3, W2). */
  const written = (fx: WeaponFixture, name: string): number => {
    let sum = 0;
    const bag = fx.state.build.own[`mutation_${name}`] as { ledger?: [number, number][] } | undefined;
    for (const r of bag?.ledger ?? []) sum += r[1];
    return sum;
  };
  /** The Greatsword's first hit on a still body in its reach, in a run that shows Steel and one line more at a stage. */
  const firstHit = (other: string, stage: number, mark: (body: Enemy, fx: WeaponFixture) => void) => {
    const fx = line('steel', 1);
    fx.state.build.mutation[elementOf(other)] = stage;
    const body = still(fx, list('w_greatsword_radius_L')[0]! / 2, 0);
    mark(body, fx);
    run(fx, fx.ctx.ticks(list('w_greatsword_cooldown_s')[0]!));
    const own = fx.hits.filter((h) => h.weapon === weaponOfLine('steel'));
    let sum = 0;
    for (const h of own) sum += h.amount;
    // `amount` is the first hit; `sum` is every event of the weapon in the run (the hit and its Bleed's ticks).
    return { fx, body, amount: own[0]!.amount, sum };
  };

  it('the test stands on the Greatsword as Steel\'s weapon', () => {
    expect(weaponOfLine('steel')).toBe('greatsword');
  });

  it('a line\'s Shock on a weapon\'s hit: the gain is the line\'s, written in its ledger; the charge is spent', () => {
    const bonus = settingNumber('status_shock_bonus');
    const plain = firstHit('storm', 1, () => undefined);
    const share = power(plain.fx.state).f;
    const charged = firstHit('storm', 1, (body) => {
      body.status['shock'] = { until: Number.MAX_SAFE_INTEGER, from: 0, share, weapon: mutationId('storm') };
    });
    expect(charged.amount).toBeCloseTo(plain.amount * (1 + bonus * share));
    expect(written(charged.fx, 'storm')).toBeCloseTo(plain.amount * bonus * share);
    expect(written(plain.fx, 'storm')).toBe(0);
    // A weapon's own charge of the same strength is written in no ledger.
    const weapons = firstHit('storm', 1, (body) => {
      body.status['shock'] = { until: Number.MAX_SAFE_INTEGER, from: 0, share };
    });
    expect(weapons.amount).toBeCloseTo(charged.amount);
    expect(written(weapons.fx, 'storm')).toBe(0);
  });

  it('no room in the line\'s ledger: the bonus alone is clipped, the underlying hit lands, the Shock is spent', () => {
    const plain = firstHit('storm', 1, () => undefined);
    const window = settingNumber('mutation_damage_window_s');
    const full = firstHit('storm', 1, (body, fx) => {
      const pw = power(fx.state);
      body.status['shock'] = { until: Number.MAX_SAFE_INTEGER, from: 0, share: pw.f, weapon: mutationId('storm') };
      // The line's whole allowance of the window is written as dealt on this tick.
      fx.state.build.own['mutation_storm'] = { ledger: [[fx.state.clock.tick, pw.D * shares[0]! * pw.f * window]] };
    });
    expect(full.amount).toBeCloseTo(plain.amount);
    expect(full.body.status['shock']).toBeUndefined();
  });

  it('a line\'s Rot over a weapon\'s Rot: the line is charged only what it adds above the weapon\'s mark', () => {
    const rot = settingNumber('status_rot_damage_taken');
    const until = Number.MAX_SAFE_INTEGER;
    const plain = firstHit('blight', shares.length, () => undefined);
    const raised = rot * power(plain.fx.state).f * tuple('mutation_blight_blightborn').at(-1)!;
    expect(raised).toBeGreaterThan(rot);
    const weaponsMark = firstHit('blight', shares.length, (body) => {
      body.status['rot'] = [{ until, bonus: rot, weapon: 'spiked_flail' }];
    });
    expect(weaponsMark.amount).toBeCloseTo(plain.amount * (1 + rot));
    expect(written(weaponsMark.fx, 'blight')).toBe(0);
    const both = firstHit('blight', shares.length, (body) => {
      body.status['rot'] = [{ until, bonus: rot, weapon: 'spiked_flail' }, { until, bonus: raised, weapon: mutationId('blight') }];
    });
    expect(both.amount).toBeCloseTo(plain.amount * (1 + raised));
    // Rot raises the Bleed's ticks as it raises the hit: the line is charged its part of every event.
    expect(both.sum).toBeCloseTo(plain.sum * (1 + raised));
    expect(written(both.fx, 'blight')).toBeCloseTo(plain.sum * (raised - rot));
    const alone = firstHit('blight', shares.length, (body) => {
      body.status['rot'] = [{ until, bonus: raised, weapon: mutationId('blight') }];
    });
    expect(alone.amount).toBeCloseTo(plain.amount * (1 + raised));
    expect(written(alone.fx, 'blight')).toBeCloseTo(plain.sum * raised);
  });

  it('the push of the lines on one body is a sum over a rolling second, held to mutation_cc_cap\'s push', () => {
    const [period, reach, , wingsL] = tuple('mutation_holy_wings_of_light');
    const [, , pulseL] = tuple('mutation_steel_ironclad');
    const capL = tuple('mutation_cc_cap')[1]!;
    const fx = line('holy', 2);
    fx.state.build.mutation[elementOf('steel')] = shares.length;
    const pw = power(fx.state);
    const body = settingNumber('rider_body_radius_L');
    const foe = still(fx, 0, body + (reach! * pw.G) / 2);
    foe.hpClass = 'Light';
    const length = () => {
      const asked = foe.status['push'] as { x: number; y: number } | undefined;
      return asked ? Math.hypot(asked.x, asked.y) : 0;
    };
    // The wings sweep the body on the period's tick.
    run(fx, fx.ctx.ticks(period!) + 1);
    expect(length()).toBeCloseTo(wingsL! * pw.f);
    delete foe.status['push'];
    // Inside the same second a hit on the knight lets out Ironclad's pulse: the body takes what the cap has left.
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    expect(pulseL! * pw.f + wingsL! * pw.f).toBeGreaterThan(capL);
    expect(length()).toBeCloseTo(capL - wingsL! * pw.f);
    // A body the wings did not sweep takes the pulse whole.
    const other = line('holy', 2);
    other.state.build.mutation[elementOf('steel')] = shares.length;
    const big = still(other, 0, body + (reach! * pw.G) / 2);
    run(other, other.ctx.ticks(period!) + 1);
    expect(big.status['push']).toBeUndefined();
    other.state.stats.hitsTaken += 1;
    run(other, 1);
    const asked = big.status['push'] as { x: number; y: number };
    expect(Math.hypot(asked.x, asked.y)).toBeCloseTo(Math.min(pulseL! * pw.f, capL));
  });

  it('Halo is paid before the Thurible on a shared kill: with less health missing than Halo asks, the Thurible heals nothing', () => {
    const paid: [string, number][] = [];
    const noting: RiderModule = {
      ...healing,
      heal(state, ctx, amount, source) {
        const healed = healing.heal(state, ctx, amount, source);
        paid.push([String(source), healed]);
        return healed;
      },
    };
    const make = () => {
      const fx = weaponFixture('censer', cap, 'evolved', { modules: { rider: noting } });
      weapons.rebuild(fx.state, fx.ctx);
      fx.state.build.derived.critChancePct = 0;
      expect(Object.entries(fx.state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toEqual([['holy', shares.length]]);
      return fx;
    };
    const kill = (fx: WeaponFixture) => {
      still(fx, 0, 0).hp = Number.MIN_VALUE;
      run(fx, fx.ctx.ticks(settingNumber('w_censer_tick_s_evolved')) + 1);
      expect(fx.state.enemies.every((e) => e.gone)).toBe(true);
    };
    // Health missing for both: Halo's heal comes first, the Thurible's after it.
    const wide = make();
    wide.state.rider.hp = wide.state.rider.maxHp / 2;
    kill(wide);
    expect(paid.map((p) => p[0])).toEqual([mutationId('holy'), 'censer']);
    expect(paid.every((p) => p[1] > 0)).toBe(true);
    // Less missing than Halo alone gives: Halo takes it all.
    paid.length = 0;
    const narrow = make();
    const ask = Math.min(tuple('mutation_holy_halo')[0]! * power(narrow.state).P, settingNumber('mutation_heal_cap_per_s'));
    narrow.state.rider.hp = narrow.state.rider.maxHp - ask / 2;
    kill(narrow);
    expect(paid.map((p) => p[0])).toEqual([mutationId('holy')]);
    expect(paid[0]![1]).toBeCloseTo(ask / 2);
    expect(narrow.state.rider.hp).toBeCloseTo(narrow.state.rider.maxHp);
  });
});

// O19 (game-plan/BALANCE-build.md l.142, "area effects clip against impassable terrain, travel does not go
// through walls"; the lead's order of Dec 3, 2026, 8:30 PM MT: by the contract's ONE reading of a clip, the
// line of no width from the area's own point to the body's place against the solids of class 'wall' alone).
// Each test lays its scene twice: with a wall, and with a pillar of the same shape at the same place, which
// by that reading cuts nothing; so no test passes on a scene in which the body was never reached.
describe('the walls cut the areas of the lines (O19)', () => {
  const BOTH: SolidClass[] = ['wall', 'pillar'];

  it('Steel stage 3: the pulse pushes no body behind a wall', () => {
    const [, radius] = tuple('mutation_steel_ironclad');
    const pushed = BOTH.map((cls) => {
      const fx = line('steel', 3);
      const reach = radius! * power(fx.state).G;
      const foe = still(fx, 0, -reach / 2);
      solid(fx, cls, 0, -reach / 4, reach, reach / 8, ALONG);
      run(fx, 1);
      fx.state.stats.hitsTaken += 1;
      run(fx, 1);
      return foe.status['push'] !== undefined;
    });
    expect(pushed).toEqual([false, true]);
  });

  it('a wall that does not stand between the knight and the body cuts nothing', () => {
    const [, radius] = tuple('mutation_steel_ironclad');
    const fx = line('steel', 3);
    const reach = radius! * power(fx.state).G;
    const foe = still(fx, 0, -reach / 2);
    solid(fx, 'wall', 0, reach / 4, reach, reach / 8, ALONG);
    run(fx, 1);
    fx.state.stats.hitsTaken += 1;
    run(fx, 1);
    expect(foe.status['push']).toBeDefined();
  });

  it('Fire: a body within the trail\'s width behind a wall takes no tick and no Burn of the trail', () => {
    const [stampS, tickS] = tuple('mutation_fire_trail_cadence');
    const [width, life] = tuple('mutation_fire_ember_hooves');
    const burnt = BOTH.map((cls) => {
      const fx = line('fire', 1);
      const half = (width! * power(fx.state).G) / 2;
      // Two stamps to reach the body, then one tick of the trail's clock: read while the pieces by it stand.
      const ticks = fx.ctx.ticks(stampS!) * 2 + fx.ctx.ticks(tickS!) + 1;
      expect(ticks).toBeLessThan(fx.ctx.ticks(stampS!) * 2 + fx.ctx.ticks(life!));
      const ridden = fx.state.build.derived.mountSpeed * stepSeconds() * ticks;
      // Beside the trail's spine, two stamps on from the start: inside the swept pieces, off their middle.
      const foe = still(fx, (ridden * fx.ctx.ticks(stampS!) * 2) / ticks, -half / 2);
      solid(fx, cls, 0, -half / 4, ridden * 4, half / 8, ALONG);
      run(fx, ticks, rideAlone);
      return [sent(fx, 'fire').length > 0, foe.status['mutFireIn'] === true];
    });
    expect(burnt).toEqual([[false, false], [true, true]]);
  });

  it('Storm stage 1: the sparks lay no Shock on a body behind a wall', () => {
    const [, gallopS, sparkRadius] = tuple('mutation_storm_static_charge');
    const shocked = BOTH.map((cls) => {
      const fx = line('storm', 1);
      const reach = sparkRadius! * power(fx.state).G;
      const ticks = fx.ctx.ticks(gallopS!) + 2;
      const ridden = fx.state.build.derived.mountSpeed * stepSeconds() * ticks;
      // rideStraight carries the body along with the knight; the wall stands, and is long enough for the ride.
      const foe = still(fx, 0, -reach / 2);
      solid(fx, cls, 0, -reach / 4, (ridden + reach) * 4, reach / 8, ALONG);
      run(fx, ticks, rideStraight);
      return foe.status['shock'] !== undefined;
    });
    expect(shocked).toEqual([false, true]);
  });

  it('Storm stage 2: the arc passes by the nearest body behind a wall and hits the nearest it can reach', () => {
    const [period, radius] = tuple('mutation_storm_stormcrest');
    const hit = BOTH.map((cls) => {
      const fx = line('storm', 2);
      const reach = radius! * power(fx.state).G;
      const hid = still(fx, 0, -reach / 2);
      const open = still(fx, 0, (reach * 3) / 4);
      solid(fx, cls, 0, -reach / 4, reach, reach / 8, ALONG);
      run(fx, fx.ctx.ticks(period!) + 1);
      return sent(fx, 'storm').map((h) => (h.enemyId === hid.id ? 'hid' : h.enemyId === open.id ? 'open' : 'other'));
    });
    expect(hit).toEqual([['open'], ['hid']]);
  });

  it('Storm stage 3: a jump passes by the closest body behind a wall from the body it leaves', () => {
    const [period, radius] = tuple('mutation_storm_stormcrest');
    const [jumps, jumpRadius] = tuple('mutation_storm_living_lightning');
    const order = BOTH.map((cls) => {
      const fx = line('storm', 3);
      const pw = power(fx.state);
      const reach = radius! * pw.G;
      const jump = jumpRadius! * pw.G;
      const first = still(fx, 0, -reach / 2);
      // The closest to the first body, past a wall from it and from the body beside; the body beside is open.
      const hid = still(fx, 0, -reach / 2 - jump / 2);
      const beside = still(fx, (jump * 3) / 4, -reach / 2);
      solid(fx, cls, 0, -reach / 2 - jump / 4, jump * 2, jump / 8, ALONG);
      run(fx, fx.ctx.ticks(period!) + 1);
      const names = new Map([[first.id, 'first'], [hid.id, 'hid'], [beside.id, 'beside']]);
      return sent(fx, 'storm').map((h) => names.get(h.enemyId));
    });
    expect(jumps!).toBeGreaterThanOrEqual(order[1]!.length - 1);
    expect(order).toEqual([['first', 'beside'], ['first', 'hid', 'beside']]);
  });

  it('Frost: the breath lays no Chill on a body in its cone behind a wall', () => {
    const [period, length, , stacks] = tuple('mutation_frost_frost_breath');
    const chilled = BOTH.map((cls) => {
      const fx = line('frost', 1);
      const reach = length! * power(fx.state).G;
      const ahead = still(fx, reach / 2, 0, 'elite');
      solid(fx, cls, reach / 4, 0, reach, reach / 8, ACROSS);
      // As the stage's own test: the line's weapon reaches the body too, and its Chill is lifted each tick.
      const lift = () => { delete ahead.status['chill']; delete ahead.status['frozenUntil']; delete ahead.status['freezeImmuneUntil']; };
      run(fx, fx.ctx.ticks(period!), lift);
      lift();
      run(fx, 1, () => undefined);
      return ((ahead.status['chill'] ?? []) as number[]).length;
    });
    // The two scenes are one ride but for the breath: the wall takes away the breath's stacks and no other.
    expect(chilled[1]! - chilled[0]!).toBe(stacks!);
  });

  it('Holy stage 2: a wing sweeps no small body behind a wall', () => {
    const [period, reach, width] = tuple('mutation_holy_wings_of_light');
    const swept = BOTH.map((cls) => {
      const fx = line('holy', 2);
      const pw = power(fx.state);
      const out = settingNumber('rider_body_radius_L') + (reach! * pw.G) / 2;
      const foe = still(fx, 0, out);
      foe.hpClass = 'Light';
      solid(fx, cls, 0, out / 2, width! * pw.G * 2, out / 8, ALONG);
      run(fx, fx.ctx.ticks(period!));
      delete foe.status['push'];
      run(fx, 1);
      return foe.status['push'] !== undefined;
    });
    expect(swept).toEqual([false, true]);
  });

  it('Blight stage 2: the puff marks no body behind a wall, and the nearest it can reach in its stead', () => {
    const [, radius, most] = tuple('mutation_blight_plague_hide');
    const marked = BOTH.map((cls) => {
      const fx = line('blight', 2);
      const reach = radius! * power(fx.state).G;
      const body = settingNumber('rider_body_radius_L');
      // The nearest of all, on the far side of a wall; as many again as the puff marks, open, each farther.
      const near = body + (reach - body) / (most! + 2);
      const hid = still(fx, 0, near);
      const open: Enemy[] = [];
      for (let i = 0; i < most!; i++) open.push(still(fx, 0, -(body + ((reach - body) * (i + 2)) / (most! + 2))));
      solid(fx, cls, 0, near / 2, reach, near / 8, ALONG);
      run(fx, 1);
      fx.state.stats.hitsTaken += 1;
      run(fx, 1);
      return [marks(hid).length > 0, open.filter((e) => marks(e).length > 0).length];
    });
    expect(marked).toEqual([[false, most!], [true, most! - 1]]);
  });

  it('Blight stage 3: the spread marks no body behind a wall from the corpse', () => {
    expect(BOTH.map((cls) => marks(spreadScene(cls).by).length > 0)).toEqual([false, true]);
  });
});
