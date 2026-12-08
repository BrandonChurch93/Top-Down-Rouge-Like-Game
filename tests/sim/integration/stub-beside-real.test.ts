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
//
// ENEMIES.KILL AND ENEMIES.REMOVE (THE READ, E2 and E3; the real ones: src/sim/enemies/index.ts, kill, remove).
//  - THE SAME: the body is marked gone, a kill leaves it no health, counts in stats.kills and in the minute's
//    kills and tells `enemyKilled` once; a body killed twice is counted once; a removal tells no kill.
//  - NAMED: the stub writes no record of the leaving (state.departed); the real ones write it, a kill with
//    its credit and a removal with none. THE FINDING (the wide run of Dec 7, 2026, 8:17 to 9:22 PM MT, on
//    a stub that wrote it): the boss notes for itself a body that left where none is noted, and its
//    tests/sim/boss/death.test.ts lays the real ones' note over the stub by hand, so a stub that notes too
//    notes twice there. The stub is left as the tests of the boss read it.
//  - NAMED: the stub drops nothing (no gem, no coin, no chest), plays no card of a death and lets no hand
//    go: it holds no hand. A test that needs a death's drop lays the real enemies and the real field.
//  - NAMED: the stub takes a part ('part') off the field as any body; the real enemies leave a part of their
//    own to its holder's hand (their pick, src/sim/enemies/index.ts, kill).
//
// FIELD.RAISE AND THE FIELD'S STEP 15: WHO PASSES A BARRIER (THE READ, F2; the real ones: src/sim/field/
// barriers.ts, raiseBarrier, barriersStep; the contract's sentence: types.ts, Barrier, "a body or the knight
// that overlaps it at the raise passes it until he is once clear of it").
//  - THE SAME: a barrier laid to be passed until clear holds the list of who passes, always (empty where
//    nobody lies in it): the bodies that lie in it in the list's order, then the knight; a body that is gone
//    is not noted; who touches its edge and no more does not lie in it; a barrier not laid so holds no list;
//    in step 15 a body that is gone or once clear of it, and the knight once clear of it, pass it no longer.
//  - NAMED (THE READ, F1 and F3): the order of the list of barriers and what lies under a new one (the gems,
//    the coins, the props, which the real field moves) are not held here.
// No number of the game is typed: the lengths are the knight's own body and the share is a setting of the
// plan. This file is not about the view: its beds are laid at a view of 1 by name (ZOOM_NONE).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { RIDER_PASSING, RULE_STREAMS, ZOOM_NONE, buildModules, makeFixture, solidCircle, stubModules } from '../../../src/sim/index';
import type { Departure, Enemy, EnemyForm, Fixture, Modules, RemoveHow, SimEvent } from '../../../src/sim/index';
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
/** A length of time of the plan, for a barrier's `until`: any setting in seconds serves. */
const A_WHILE_S = settingNumber('victory_settle_s');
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

type Left = { e: Enemy; told: SimEvent[]; kills: number; byMinute: number[]; departed: Departure[]; dropped: number };

/** The same body on a fresh bed, then `leave` asked of the module; what a caller may read after it. */
function left(modules: Modules, form: EnemyForm, leave: (f: Fixture, id: number) => void): Left {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const e = f.modules.enemies.spawn(f.state, f.ctx, { body: aBody(f), form, pos: { x: at.x + OFF * BODY, y: at.y }, hpMult: SHARE, hp: null, slot: NO_SLOT });
  const before = f.ctx.events.length;
  leave(f, e.id);
  return {
    e, told: f.ctx.events.slice(before).filter((event) => event.type === 'enemyKilled'), kills: f.state.stats.kills,
    byMinute: [...f.state.stats.killsByMinute], departed: f.state.departed.map((d) => ({ ...d })),
    dropped: f.state.field.gems.length + f.state.field.coins.length + f.state.field.chests.length,
  };
}

/** A kill no weapon dealt (the contract's kill takes a null), asked `times` over. */
function killed(times: number): (f: Fixture, id: number) => void {
  return (f, id) => {
    for (let k = NONE; k < times; k += ONE) f.modules.enemies.kill(f.state, f.ctx, id, null);
  };
}

/** A leaving that is no kill. */
function removed(how: RemoveHow): (f: Fixture, id: number) => void {
  return (f, id) => f.modules.enemies.remove(f.state, f.ctx, id, how);
}

describe('enemies.kill: the stub beside the real module', () => {
  it('the word of its death: the stub tells `enemyKilled` once, with what the real one tells', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'helper', killed(ONE)));
    expect(real!.told.length).toBe(ONE);
    expect(stub!.told).toEqual(real!.told);
  });

  it('the kill is counted in stats.kills on both', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'helper', killed(ONE)));
    expect(real!.kills).toBe(ONE);
    expect(stub!.kills).toBe(real!.kills);
  });

  it('the kill is counted in its minute on both', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'helper', killed(ONE)));
    expect(real!.byMinute.length).toBeGreaterThan(NONE);
    expect(stub!.byMinute).toEqual(real!.byMinute);
  });

  it('named: the real kill writes the record of the leaving with its credit; the stub writes none', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'helper', killed(ONE)));
    expect(real!.departed.length).toBe(ONE);
    expect(real!.departed[NONE]!.credit).toBe(true);
    expect(stub!.departed).toEqual([]);
  });

  it('the body is gone and has no health left, on both', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'helper', killed(ONE)));
    expect({ gone: real!.e.gone, hp: real!.e.hp }).toEqual({ gone: true, hp: NONE });
    expect({ gone: stub!.e.gone, hp: stub!.e.hp }).toEqual({ gone: real!.e.gone, hp: real!.e.hp });
  });

  it('a body killed twice is counted and told once, on both', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'helper', killed(ONE + ONE)));
    expect({ kills: real!.kills, told: real!.told.length }).toEqual({ kills: ONE, told: ONE });
    expect({ kills: stub!.kills, told: stub!.told.length }).toEqual({ kills: real!.kills, told: real!.told.length });
  });

  it('named: the stub drops nothing for a body of the waves; the real one drops with the real field', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'regular', killed(ONE)));
    expect(stub!.dropped).toBe(NONE);
    expect(real!.dropped).toBeGreaterThan(NONE);
  });

  it('named: a kill asked of a part takes it off on the stub; the real enemies leave a part of their own to its holder', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'part', killed(ONE)));
    expect({ gone: stub!.e.gone, kills: stub!.kills }).toEqual({ gone: true, kills: ONE });
    expect({ gone: real!.e.gone, kills: real!.kills }).toEqual({ gone: false, kills: NONE });
  });
});

describe('enemies.remove: the stub beside the real module', () => {
  it('named: the real removal writes the record of the leaving with no credit; the stub writes none', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'helper', removed('faded')));
    expect(real!.departed.length).toBe(ONE);
    expect(real!.departed[NONE]!.credit).toBe(false);
    expect(stub!.departed).toEqual([]);
  });

  it('a removal tells no kill and counts none, on both', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'helper', removed('faded')));
    expect({ told: real!.told.length, kills: real!.kills }).toEqual({ told: NONE, kills: NONE });
    expect({ told: stub!.told.length, kills: stub!.kills }).toEqual({ told: real!.told.length, kills: real!.kills });
  });

  it('the body is gone, on both', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), 'helper', removed('faded')));
    expect(real!.e.gone).toBe(true);
    expect(stub!.e.gone).toBe(real!.e.gone);
  });
});

/** Where a barrier is asked: a round one over the knight and a body beside him, one that touches the knight's edge and no more, one clear of all. */
type Where = 'over' | 'edge' | 'clear';
/** What is done between the raise and the reading. */
type Then = 'nothing' | 'step' | 'knightLeavesThenStep' | 'bodyGoesThenStep';

type Passed = { has: boolean; passing: readonly number[]; body: number };

/**
 * The same on a fresh bed: a helper to the knight's right, gone before the raise where `gone` says so; a
 * round barrier asked `where`, with `pass` as its passUntilClear (absent where undefined); then `then`.
 */
function passed(modules: Modules, where: Where, pass: boolean | undefined, then: Then = 'nothing', gone = false): Passed {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const e = f.modules.enemies.spawn(f.state, f.ctx, { body: aBody(f), form: 'helper', pos: { x: at.x + OFF * BODY, y: at.y }, hpMult: SHARE, hp: null, slot: NO_SLOT });
  e.gone = gone;
  const far = OFF * OFF * BODY;
  const shape = where === 'over' ? solidCircle(at.x, at.y, (OFF + OFF) * BODY)
    : where === 'edge' ? solidCircle(at.x - (BODY + BODY), at.y, BODY)
    : solidCircle(at.x - far, at.y, BODY);
  const until = f.state.clock.tick + f.ctx.ticks(A_WHILE_S);
  const id = f.modules.field.raise!(f.state, f.ctx, { shape, until, owner: 'boss', ...(pass === undefined ? {} : { passUntilClear: pass }) });
  if (then === 'knightLeavesThenStep') f.state.rider.pos = { x: at.x, y: at.y + far };
  if (then === 'bodyGoesThenStep') e.gone = true;
  if (then !== 'nothing') f.modules.field.cleanUp(f.state, f.ctx);
  const barrier = (f.state.field.barriers ?? []).find((b) => b.id === id)!;
  return { has: 'passing' in barrier, passing: barrier.passing ?? [], body: e.id };
}

describe('field.raise and step 15, who passes a barrier: the stub beside the real field', () => {
  it('a barrier laid to be passed over a body and the knight notes the body, then the knight, on both', () => {
    const [stub, real] = BEDS.map((b) => passed(b.modules(), 'over', true));
    expect(real!.passing).toEqual([real!.body, RIDER_PASSING]);
    expect(stub!.passing).toEqual(real!.passing);
  });

  it('a barrier laid to be passed where nobody lies holds an empty list, on both', () => {
    const [stub, real] = BEDS.map((b) => passed(b.modules(), 'clear', true));
    expect({ has: real!.has, passing: real!.passing }).toEqual({ has: true, passing: [] });
    expect({ has: stub!.has, passing: stub!.passing }).toEqual({ has: real!.has, passing: real!.passing });
  });

  it('a barrier asked with no word of passing holds no list, on both', () => {
    const [stub, real] = BEDS.map((b) => passed(b.modules(), 'over', undefined));
    expect(real!.has).toBe(false);
    expect(stub!.has).toBe(real!.has);
  });

  it('a barrier asked not to be passed holds no list, on both', () => {
    const [stub, real] = BEDS.map((b) => passed(b.modules(), 'over', false));
    expect(real!.has).toBe(false);
    expect(stub!.has).toBe(real!.has);
  });

  it('a knight who touches its edge and no more does not pass it, on both', () => {
    const [stub, real] = BEDS.map((b) => passed(b.modules(), 'edge', true));
    expect({ has: real!.has, passing: real!.passing }).toEqual({ has: true, passing: [] });
    expect({ has: stub!.has, passing: stub!.passing }).toEqual({ has: real!.has, passing: real!.passing });
  });

  it('a body that is gone at the raise is not noted, on both', () => {
    const [stub, real] = BEDS.map((b) => passed(b.modules(), 'over', true, 'nothing', true));
    expect(real!.passing).toEqual([RIDER_PASSING]);
    expect(stub!.passing).toEqual(real!.passing);
  });

  it('step 15: who still lies in it passes it still, on both', () => {
    const [stub, real] = BEDS.map((b) => passed(b.modules(), 'over', true, 'step'));
    expect(real!.passing).toEqual([real!.body, RIDER_PASSING]);
    expect(stub!.passing).toEqual(real!.passing);
  });

  it('step 15: the knight once clear of it passes it no longer, on both', () => {
    const [stub, real] = BEDS.map((b) => passed(b.modules(), 'over', true, 'knightLeavesThenStep'));
    expect(real!.passing).toEqual([real!.body]);
    expect(stub!.passing).toEqual(real!.passing);
  });

  it('step 15: a body that is gone passes it no longer, on both', () => {
    const [stub, real] = BEDS.map((b) => passed(b.modules(), 'over', true, 'bodyGoesThenStep'));
    expect(real!.passing).toEqual([RIDER_PASSING]);
    expect(stub!.passing).toEqual(real!.passing);
  });
});
