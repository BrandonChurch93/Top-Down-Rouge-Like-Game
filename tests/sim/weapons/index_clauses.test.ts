// THE CLAUSES OF src/sim/weapons/index.ts (l.12 to l.96: the starter into the build, a weapon's Fire, the shield's
// answer, the tick of step 7, the Phial's Freeze, the gate's end of the Bleed and the Burn), EACH HELD HERE BY A
// TEST OF ITS OWN WHERE NO TEST SEEN HELD IT. Tests alone: no line of src is changed. Found by changing index.ts a
// place at a time (41 changes) and running, one file a call, the light files of tests/sim/weapons that ride the
// module, and four files of other owners that name its calls (tests/sim/contract/weapons-end-dots.test.ts,
// tests/sim/contract/revision1.test.ts, tests/sim/boss/freeze.test.ts, tests/sim/boss/lords/gate-dots.test.ts):
// where a changed line stayed green, its clause had no test seen, and has one here. shapes.ts (10 changes) and
// registry.ts (4 changes) were changed the same way and every change went red by a file that stood: nothing of
// them is said again here.
// The plan and the contract by file and line (the words stand there):
//   game-plan/GAME-PLAN-systems.md l.66 (the level's start: the starter and its rank).
//   src/sim/contract/modules.ts l.524 (init), l.526 (fire), l.539 (block), l.548 (freeze: the contract's
//     revision 1), l.563 (endDots: the contract's row R111; game-plan/ENEMIES-lords.md l.38).
//   game-plan/BALANCE-build.md l.125 (the Stillwater Phial), l.196, l.198 (the ledgers of the mount's lines).
//
// AS BUILT, held as built and named where it is held (each a reading of index.ts or of frame.ts, none of them the
// plan's own words): a starter carried already is not put in twice (l.42); a build that carries another weapon and
// not the starter takes the starter after it (l.42); of two shields the first in slot order answers and the other
// spends nothing (l.31, the words of l.27, l.28); a kill noted before the call of fire is no kill of that call
// (l.50); nothing of a call of fire stands after it where it throws (l.55, l.62); the hard body's slow lasts the
// seconds handed in for it and not the Freeze's (l.77).
// Of these, as the data and the code stand, by reading: a run's build is empty when init is called
// (src/sim/contract/state.ts, makeState; src/sim/loop/sim.ts l.465), so neither case of l.42 is a run's; the one
// weapon with a shield, iron_bulwark, is a parent of the one fusion with a shield, unbroken_charge
// (src/data/weapons.json, Parent IDs), and a fusion closes its parents (recipes.ts l.136), so no run carries both;
// `phial_freeze_s` and `phial_hard_body_slow_s` are the same length in the data.
//
// The beds stand on the view of 1 BY NAME (helper.ts, BED_VIEW; weaponFixture lays it, and the bed made here
// by makeFixture, `fresh`, names it). Every loop is a count of ticks or of a list, or a wait under the helper's bound.
// No number of the game is typed: every time, rank and amount is read from the data, from the plan's check rows or
// from the state.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, weapons as weaponRows } from '../../../src/data/index';
import { firstRideStart, makeFixture } from '../../../src/sim/contract/index';
import type { DataId, EnemiesModule, Enemy, Fixture, RiderHit, SimEvent } from '../../../src/sim/contract/index';
import { addBleed, hit, killsNoted } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponOf } from '../../../src/sim/weapons/registry';
import { BED_VIEW, checkRows, forward, fusionRow, rideStraight, rowSetting, run, runWhile, still, testEnemies, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The starter of a first Ride, the mount beside it, and the starter's first row of the plan's check. */
const START = firstRideStart();
const STARTER = START.loadout.starter;
const FIRST = checkRows(STARTER)[0]!;
/** The key of the starter's settings (w_<key>_<stat>). */
const KEY = weaponOf(STARTER).key;
/** Half a length, a whole, and nothing: the test's own units, no number of the game. */
const HALF = 1 / 2;
const WHOLE = 1;
const NONE = 0;
/** A tick of the weapons' step. */
const A_TICK = 1;

/** A run at tick 0 with the real weapons and no init run: the bed of the tests of `init`. */
const fresh = (starter: DataId = STARTER): Fixture =>
  makeFixture({ start: { fieldZoomStart: BED_VIEW, loadout: { ...START.loadout, starter } }, modules: { weapons }, init: false });

/** A body just ahead of the knight, inside the starter's first cut. */
const ahead = (fx: Fixture): { x: number; y: number } => {
  const reach = rowSetting(`w_${KEY}_radius_L`, FIRST) * HALF;
  return { x: forward(fx).x * reach, y: forward(fx).y * reach };
};

/** A body with the health of one hit of the starter's first row: the first cut that reaches it kills it. */
function weak(fx: Fixture, dx: number, dy: number): Enemy {
  const at = fx.state.rider.pos;
  return fx.modules.enemies.spawn(fx.state, fx.ctx, {
    body: 'still_target', form: 'regular', pos: { x: at.x + dx, y: at.y + dy }, hpMult: WHOLE, hp: rowSetting(`w_${KEY}_damage`, FIRST), slot: -1,
  });
}

/** A Fire of a weapon or of a line, outside the call of fire, on the bed's first slot. */
function fireOf(fx: Fixture, id: DataId): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.state.build.weapons[0]!, own: {}, id, key: id, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** The id of the mount's line of the starter's element (mutation.ts, mutationId; recipes.ts, factsOf). */
const LINE = mutationId(factsOf(STARTER)!.element.toLowerCase());

/**
 * A hit under a line's id, sent outside the call of fire, of half the body's health: with a ledger open it is
 * held to the line's room (frame.ts l.858), and the bed's line has none (weaponFixture takes the lines off: no
 * stage, no share), so nothing is sent; with no ledger open it is sent whole. Returns what was sent, and the
 * event as it is sent with no ledger open.
 */
function lineHit(fx: WeaponFixture, e: Enemy): { sent: [DataId | null | undefined, number][]; whole: [DataId, number][] } {
  const before = fx.hits.length;
  const amount = e.hp * HALF;
  hit(fireOf(fx, LINE), e, amount, { gain: WHOLE });
  return { sent: fx.hits.slice(before).map((h) => [h.weapon, h.amount]), whole: [[LINE, amount]] };
}

describe('index.ts, init: the starter into the build (l.39 to l.46)', () => {
  it('l.41: a starter no weapon file is written for is refused at tick 0, before anything is put in the build', () => {
    // An id of the data that is no weapon's: the loadout's own mount.
    const fx = fresh(START.loadout.mount);
    expect(() => weapons.init(fx.state, fx.ctx)).toThrow();
    expect(fx.state.build.weapons).toEqual([]);
  });

  it('game-plan/GAME-PLAN-systems.md l.66 and l.43: the starter stands alone in the build at the first rank of its table, in its base form, since the tick of the start, with nothing of its own', () => {
    const fx = fresh();
    weapons.init(fx.state, fx.ctx);
    expect(fx.state.build.weapons).toEqual([{ item: STARTER, rank: FIRST.rank, form: FIRST.form, since: fx.state.clock.tick, own: {} }]);
  });

  it('l.42, as built: a starter carried already is not put in twice, and its slot stays as it stood', () => {
    const fx = fresh();
    weapons.init(fx.state, fx.ctx);
    const slot = fx.state.build.weapons[0]!;
    slot.rank = checkRows(STARTER).at(-1)!.rank;
    const stood = structuredClone(fx.state.build.weapons);
    weapons.init(fx.state, fx.ctx);
    expect(fx.state.build.weapons).toEqual(stood);
  });

  it('l.42, as built: a build that carries another weapon and not the starter takes the starter after it', () => {
    const fx = fresh();
    // The first weapon of the data's armoury that is not the starter.
    const other = Object.keys(weaponRows).find((id) => id !== STARTER && factsOf(id) !== undefined)!;
    fx.state.build.weapons = [{ item: other, rank: checkRows(other)[0]!.rank, form: 'base', since: fx.state.clock.tick, own: {} }];
    weapons.init(fx.state, fx.ctx);
    expect(fx.state.build.weapons.map((s) => s.item)).toEqual([other, STARTER]);
  });

  it('l.45: the build is made again at the start: its figures and the stages of the mount\'s lines stand as a rebuild leaves them', () => {
    const fx = fresh();
    const made = structuredClone(fx.state.build);
    weapons.init(fx.state, fx.ctx);
    const after = structuredClone(fx.state.build);
    weapons.rebuild(fx.state, fx.ctx);
    expect(after).toEqual(structuredClone(fx.state.build));
    // And the start is no build as the bare state made it: the starter's line has its first stage.
    expect(after.mutation).not.toEqual(made.mutation);
  });
});

describe('index.ts, block: the shields of the carried weapons (l.30 to l.35)', () => {
  const BULWARK = 'iron_bulwark';
  const CHARGE = 'unbroken_charge';
  const blow = (fx: Fixture): RiderHit => ({ class: 'Hit', raw: fx.state.rider.maxHp, attack: 'contact', from: -1, contact: true });
  const said = (events: SimEvent[]) => events.filter((e) => e.type === 'weaponFired' && e.beat === 'block').map((e) => (e.type === 'weaponFired' ? e.weapon : ''));

  for (const order of [[BULWARK, CHARGE], [CHARGE, BULWARK]] as const) {
    it(`l.31, the words of l.27 and l.28, as built: of ${order[0]} and ${order[1]}, both ready, the first in slot order turns the hit and the other spends nothing`, () => {
      const fx = weaponFixture(BULWARK, checkRows(BULWARK)[0]!.rank);
      const slotOf = (id: string) => id === CHARGE
        ? { item: id, rank: fusionRow(id).rank, form: 'fusion' as const, since: fx.state.clock.tick, own: {} }
        : { item: id, rank: checkRows(id)[0]!.rank, form: 'base' as const, since: fx.state.clock.tick, own: {} };
      fx.state.build.weapons = order.map(slotOf);
      weapons.rebuild(fx.state, fx.ctx);
      // The knight rides straight until the fusion's shield is couched and its clock has come round.
      run(fx, fx.ctx.ticks(settingNumber('f_unbroken_couch_s')) + fx.ctx.ticks(settingNumber('f_unbroken_block_every_s')), rideStraight);
      fx.ctx.takeEvents();
      const second = structuredClone(fx.state.build.weapons[1]!.own);
      expect(weapons.block?.(fx.state, fx.ctx, blow(fx))).toBe(true);
      expect(said(fx.ctx.takeEvents())).toEqual([order[0]]);
      expect(fx.state.build.weapons[1]!.own).toEqual(second);
    });
  }
});

describe('index.ts, fire: what stands open through the call and what stands after it (l.49 to l.66)', () => {
  /** The starter's bed whose enemies tell, at every damage inside a call of fire, how many kills stood noted before it. */
  function watched(): { fx: WeaponFixture; inFire: number[]; outside: { on: boolean } } {
    const hits: Landed[] = [];
    const inFire: number[] = [];
    const outside = { on: false };
    const base = testEnemies(hits);
    const enemies: EnemiesModule = {
      ...base,
      damage(state, ctx, sent) {
        if (!outside.on) inFire.push(killsNoted().length);
        return base.damage(state, ctx, sent);
      },
    };
    const fx = weaponFixture(STARTER, FIRST.rank, FIRST.form, { modules: { enemies } });
    return { fx: { ...fx, hits }, inFire, outside };
  }

  it('l.50, as built: a kill noted before the call of fire is taken at its start: the first damage of the call finds none noted', () => {
    const { fx, inFire, outside } = watched();
    const at = ahead(fx);
    still(fx, at.x, at.y);
    const noted: number[] = [];
    // Before every call of fire a body is killed by a hit outside it, until a cut of the starter lands in one.
    runWhile(fx, () => inFire.length === NONE, () => {
      outside.on = true;
      const victim = weak(fx, -at.x, -at.y);
      hit(fireOf(fx, STARTER), victim, victim.hp, { gain: WHOLE, plain: true });
      outside.on = false;
      noted.push(killsNoted().length);
    });
    // Each kill outside was noted, one at a time: none of them stood from one tick to the next.
    expect(noted.length).toBeGreaterThan(NONE);
    expect(noted.every((n) => n === WHOLE)).toBe(true);
    expect(inFire[0]).toBe(NONE);
  });

  it('l.63: a kill of the call of fire is taken as it ends: none stands noted after the call', () => {
    const fx = weaponFixture(STARTER, FIRST.rank, FIRST.form);
    const at = ahead(fx);
    const victim = weak(fx, at.x, at.y);
    runWhile(fx, () => !victim.gone);
    expect(victim.gone).toBe(true);
    expect(killsNoted()).toEqual([]);
  });

  it('l.64 (game-plan/BALANCE-build.md l.196, l.198): the ledgers of the mount\'s lines are shut as the call of fire ends: a damage event after it is held to none', () => {
    const fx = weaponFixture(STARTER, FIRST.rank, FIRST.form);
    const e = still(fx, -ahead(fx).x, -ahead(fx).y);
    run(fx, A_TICK);
    const after = lineHit(fx, e);
    expect(after.sent).toEqual(after.whole);
  });

  it('l.55, l.62, as built: a call of fire that throws leaves nothing of itself: no kill stands noted and no ledger stands open', () => {
    // A twin finds the tick of the call in which the starter's cut kills the body ahead.
    const twin = weaponFixture(STARTER, FIRST.rank, FIRST.form);
    const there = weak(twin, ahead(twin).x, ahead(twin).y);
    runWhile(twin, () => !there.gone);
    const killedAt = twin.state.clock.tick - A_TICK;

    const fx = weaponFixture(STARTER, FIRST.rank, FIRST.form);
    const victim = weak(fx, ahead(fx).x, ahead(fx).y);
    const e = still(fx, -ahead(fx).x, -ahead(fx).y);
    run(fx, killedAt);
    expect(victim.gone).toBe(false);
    // A second slot whose item no weapon file is written for (the loadout's mount): its tick throws, after the starter's.
    fx.state.build.weapons.push({ item: START.loadout.mount, rank: FIRST.rank, form: 'base', since: fx.state.clock.tick, own: {} });
    expect(() => weapons.fire(fx.state, fx.ctx)).toThrow();
    expect(victim.gone).toBe(true);
    expect(killsNoted()).toEqual([]);
    const after = lineHit(fx, e);
    expect(after.sent).toEqual(after.whole);
  });
});

describe('index.ts, freeze: the Stillwater Phial\'s Freeze on one body (l.75 to l.78)', () => {
  const freezeS = settingNumber('phial_freeze_s');
  const hardSlow = settingNumber('phial_hard_body_slow');
  /** A slow longer than the Freeze by the data's own length of it: the two lengths handed in are not the same. */
  const hardSlowS = freezeS + settingNumber('phial_hard_body_slow_s');

  for (const form of ['giant', 'boss'] as const) {
    it(`l.77, as built: a ${form} takes the slow for the seconds handed in for the slow, not for the Freeze's`, () => {
      const fx = weaponFixture(STARTER, FIRST.rank, FIRST.form);
      const e = still(fx, -ahead(fx).x, -ahead(fx).y, form);
      weapons.freeze?.(fx.state, fx.ctx, e.id, freezeS, hardSlow, hardSlowS, 'phial');
      run(fx, A_TICK);
      expect(e.slowMult).toBe(WHOLE - hardSlow);
      // Past the Freeze's own length the slow still stands.
      run(fx, fx.ctx.ticks(freezeS));
      expect(e.slowMult).toBe(WHOLE - hardSlow);
      run(fx, fx.ctx.ticks(hardSlowS) - fx.ctx.ticks(freezeS));
      expect(e.slowMult).toBe(WHOLE);
    });
  }
});

describe('index.ts, endDots: a lord\'s gate ends the Bleed on the body named (l.81 to l.85)', () => {
  const bleedS = settingNumber('status_bleed_s');
  const basis = rowSetting(`w_${KEY}_damage`, FIRST);
  const bleeds = (e: Enemy): boolean => e.status['bleed'] !== undefined;

  it('l.82: the body named loses its Bleed and the body before it in the list keeps its own', () => {
    const fx = weaponFixture(STARTER, FIRST.rank, FIRST.form);
    const first = still(fx, -ahead(fx).x, -ahead(fx).y);
    const named = still(fx, -ahead(fx).x, -ahead(fx).y);
    for (const e of [first, named]) addBleed(fireOf(fx, STARTER), e, basis, bleedS);
    expect([first, named].map(bleeds)).toEqual([true, true]);
    weapons.endDots?.(fx.state, fx.ctx, named.id);
    expect([first, named].map(bleeds)).toEqual([true, false]);
  });

  it('l.84 (the contract\'s row R111): a body that is gone is passed by: what stood in its bag stands', () => {
    const fx = weaponFixture(STARTER, FIRST.rank, FIRST.form);
    const e = still(fx, -ahead(fx).x, -ahead(fx).y);
    addBleed(fireOf(fx, STARTER), e, basis, bleedS);
    e.gone = true;
    const stood = structuredClone(e.status);
    weapons.endDots?.(fx.state, fx.ctx, e.id);
    expect(e.status).toEqual(stood);
    expect(bleeds(e)).toBe(true);
  });
});
