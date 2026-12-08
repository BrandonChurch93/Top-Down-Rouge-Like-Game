// THE STUB BESIDE THE REAL MODULE: the same call on the contract's stub (src/sim/contract/stubs.ts) and on
// the real module, and what a caller may read of the answer set side by side (the lead's order of Dec 7,
// 2026, 1:43 PM MT, THE READ, and his yes of 5:01 PM MT: "the test file of the stub beside the real module,
// enemies.spawn first, red first where it differs"; work/INTEGRATION.md, THE READ, the general pick).
// THE FAULT IT HOLDS OFF: a test of one module rides the others as stubs; where a stub answers otherwise than
// the real module, a fault is green on the stub and wrong in the game (the sign of a barrier's id was one:
// tests/sim/integration/barrier-id-sign.test.ts). So each field of an answer is either THE SAME on both or
// NAMED in this file with its reason, and a field nobody named is red here.
//
// ENEMIES.SPAWN (THE READ, E1; the real one: src/sim/enemies/index.ts, spawn).
//  - THE SAME: the body's number, name, form and owner, where it is, its clocks and its flags, who summoned
//    it, and the word of its birth (`enemySpawned`).
//  - NAMED, the stub does not fill them, for it reads no body of the data: role, hpClass, radius,
//    hurtRadius, contactClass, hp and maxHp (the stub gives the multiplier as the health), ai. The real one
//    reads them through the enemies' own reading of a roster body (src/sim/enemies/bodies.ts, bodyDef), which
//    the contract cannot hold. A test that needs a body's size or health lays the real enemies.
//  - NAMED: the stub bears a name the data does not hold (the tests of every module spawn the body `none`
//    on it); the real one throws. The stub moves no body to a free place and draws no stream.
// No number of the game is typed: the lengths are the knight's own body and the share is a setting of the
// plan. This file is not about the view: its beds are laid at a view of 1 by name (ZOOM_NONE).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { RULE_STREAMS, ZOOM_NONE, buildModules, makeFixture, stubModules } from '../../../src/sim/index';
import type { Enemy, EnemyForm, Fixture, Modules, SimEvent } from '../../../src/sim/index';
import { readLimit } from './limits';

readLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The slot of a body that fills none (SpawnRequest.slot). */
const NO_SLOT = -ONE;
/** How many of the knight's breadths off him the body is asked. */
const OFF = 6;
/** A length to lay things by: the knight's own body. */
const BODY = settingNumber('rider_body_radius_L');
/** A share of the plan for the ask's multiplier, so that the multiplier and a health are told apart. */
const SHARE = settingNumber('revive_health');
/** The name the tests of every module ask of the stub, which the data does not hold. */
const NO_BODY = 'none';

/** The two, by name. */
const STUB = 'the stub';
const REAL = 'the real enemies';
const BEDS: readonly { name: string; modules: () => Modules }[] = [
  { name: STUB, modules: stubModules },
  { name: REAL, modules: buildModules },
];

function bed(modules: Modules): Fixture {
  return makeFixture({ modules, start: { fieldZoomStart: ZOOM_NONE } });
}

/** A body the data holds: the first of the catalogue that a land's roster names. */
function aBody(f: Fixture): string {
  for (const group of Object.values(f.data.tables.catalogue)) {
    for (const id of group.order) {
      const item = group.items[id]!;
      const land = f.data.tables.rosters.find((l) => l.code === item['Land']?.raw);
      if (land?.bodies.some((b) => b.name === item['Shown name']?.raw)) return id;
    }
  }
  throw new Error('The catalogue holds no body of a roster');
}

/** The draws of every stream of the rules so far, together. */
function drawn(f: Fixture): number {
  return RULE_STREAMS.reduce((sum, name) => sum + f.ctx.stream(name).draws, NONE);
}

type Born = { e: Enemy; told: SimEvent[]; draws: number };

/** The same ask on a fresh bed: a body of the data, `form`, to the knight's right, summoned by `parent` where one is given. */
function born(modules: Modules, form: EnemyForm, parent?: number, body?: string): Born {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const before = f.ctx.events.length;
  const drawsBefore = drawn(f);
  const request = { body: body ?? aBody(f), form, pos: { x: at.x + OFF * BODY, y: at.y }, hpMult: SHARE, hp: null, slot: NO_SLOT };
  const e = f.modules.enemies.spawn(f.state, f.ctx, parent === undefined ? request : { ...request, parent });
  const draws = drawn(f) - drawsBefore;
  return { e, told: f.ctx.events.slice(before).filter((event) => event.type === 'enemySpawned'), draws };
}

/** What both give alike. */
const SAME: readonly (keyof Enemy)[] = [
  'id', 'body', 'form', 'owner', 'pos', 'prev', 'vel', 'spawnTick', 'onScreenTick', 'targetable', 'contact', 'slowMult', 'stunUntil',
  'carriesGold', 'gone', 'status', 'parent',
];

/** What the stub does not fill as the real one does, each with its reason. */
const NAMED: Readonly<Partial<Record<keyof Enemy, string>>> = {
  role: 'the stub reads no body of the data: it says none',
  hpClass: 'the stub reads no body of the data: it says none',
  radius: 'the stub reads no body of the data: a body of no size',
  hurtRadius: 'the stub reads no body of the data: a body of no size',
  contactClass: 'the stub reads no body of the data: the lightest class',
  hp: 'the stub reads no body of the data: the ask\'s multiplier stands as the health',
  maxHp: 'the stub reads no body of the data: the ask\'s multiplier stands as the health',
  ai: 'the stub\'s body thinks nothing; the real one keeps its own bag',
};

describe('enemies.spawn: the stub beside the real module', () => {
  it('the same ask of a helper gives on both the same number, name, form, owner, place, clocks and flags', () => {
    const [stub, real] = BEDS.map((b) => born(b.modules(), 'helper'));
    for (const key of SAME) expect({ key, value: stub!.e[key] }).toEqual({ key, value: real!.e[key] });
  });

  it('every field of the body is the same on both or named here with its reason', () => {
    const [stub, real] = BEDS.map((b) => born(b.modules(), 'helper'));
    const keys = [...new Set([...Object.keys(stub!.e), ...Object.keys(real!.e)])];
    expect(keys.filter((key) => !SAME.includes(key as keyof Enemy) && !(key in NAMED))).toEqual([]);
    expect(SAME.filter((key) => key in NAMED)).toEqual([]);
  });

  it('what is named: the stub says no role, no class and no size and gives the multiplier as the health; the real one fills them from the data', () => {
    const [stub, real] = BEDS.map((b) => born(b.modules(), 'helper'));
    expect({ role: stub!.e.role, hpClass: stub!.e.hpClass, radius: stub!.e.radius, hurtRadius: stub!.e.hurtRadius, hp: stub!.e.hp, maxHp: stub!.e.maxHp, ai: stub!.e.ai })
      .toEqual({ role: '', hpClass: '', radius: NONE, hurtRadius: NONE, hp: SHARE, maxHp: SHARE, ai: {} });
    expect(real!.e.role.length).toBeGreaterThan(NONE);
    expect(real!.e.hpClass.length).toBeGreaterThan(NONE);
    expect(real!.e.radius).toBeGreaterThan(NONE);
    expect(real!.e.hurtRadius).toBeGreaterThan(NONE);
    expect(real!.e.hp).toBe(real!.e.maxHp);
    expect(Object.keys(real!.e.ai).length).toBeGreaterThan(NONE);
  });

  it('who summoned it: the stub copies the ask\'s `parent` onto the body as the real one does', () => {
    const [stub, real] = BEDS.map((b) => born(b.modules(), 'helper', ONE));
    expect(real!.e.parent).toBe(ONE);
    expect(stub!.e.parent).toBe(real!.e.parent);
  });

  it('with no summoner asked the body holds none, on both', () => {
    const [stub, real] = BEDS.map((b) => born(b.modules(), 'helper'));
    expect('parent' in real!.e).toBe(false);
    expect('parent' in stub!.e).toBe(false);
  });

  it('the word of its birth: the stub tells `enemySpawned` once, with what the real one tells', () => {
    const [stub, real] = BEDS.map((b) => born(b.modules(), 'helper'));
    expect(real!.told.length).toBe(ONE);
    expect(stub!.told).toEqual(real!.told);
  });

  it('named: a name the data does not hold is borne by the stub and thrown by the real one', () => {
    const [stub, real] = BEDS.map((b) => b.modules());
    expect(born(stub!, 'helper', undefined, NO_BODY).e.body).toBe(NO_BODY);
    expect(() => born(real!, 'helper', undefined, NO_BODY)).toThrow();
  });

  it('named: the stub draws no stream, for a body of the waves too; the real one draws for it', () => {
    const [stub, real] = BEDS.map((b) => born(b.modules(), 'regular'));
    expect(stub!.draws).toBe(NONE);
    expect(real!.draws).toBeGreaterThan(NONE);
  });
});
