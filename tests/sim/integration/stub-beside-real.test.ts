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
//
// FIELD.RAISE, FIELD.LOWER AND THE FIELD'S STEP 15: THE BARRIER AS LAID AND THE WORD OF ITS END (THE READ, F1,
// F3 and the stub's half of F4; the real ones: src/sim/field/barriers.ts, raiseBarrier, lowerBarrierTold,
// barriersStepTold; the contract's sentence: modules.ts, FieldModule.lower, "in the tick the field takes a
// barrier off it sends ONE event barrierEnded for it").
//  - THE SAME: every key of the barrier as laid, with every word the ask may say and with none of them; a
//    lowering takes it off, answers true and tells its end once, by the owner's word or as lowered where he
//    says none; a lowering that finds none answers false and tells nothing; step 15 leaves a barrier that
//    stands and tells nothing, and takes it off in the first tick at its `until`, told once as spent.
//  - NAMED (F1): THE ORDER OF THE LIST. The stub lays the newest barrier LAST, the real field FIRST; so of
//    two that end in one step the stub tells the older first and the real field the newer. No file of
//    src/sim/boss reads the order (each keeps the id); six tests of the boss read the order laid. The stub
//    stands as those tests read it until their owners find by id (my working pick, the journal, F1).
//  - NAMED (F3): WHAT LIES UNDER IT. The real field moves a gem under a new barrier to a free place, and a
//    chest not yet opened (the lead's ruling of Dec 8, 2026, 9:43 PM MT; the contract's sentence: modules.ts,
//    FieldModule.raise); the stub moves nothing. A test that reads a thing's place after a raise lays the
//    real field.
//
// THE FIELD'S QUARTER, ITS CLEAR AND THE RUN'S END (the real ones: src/sim/field/index.ts, quarter, beginClear,
// settle, endRun; addGold and place beside them).
//  - THE SAME: a quarter is counted and told; an end by death, End the run, Restart or Leave sets the phase,
//    closes the overlay, writes the record of the end (its route, its tick, the run's level, the kills) and
//    tells `runEnded` with the route; Clear sets the settling and its end, and drops the hands owed; the
//    settling's last step sets Victory with the record of a clear.
//  - NAMED: THE GOLD. The stub banks what was collected as it stands; the real field pays by the plan's table
//    (the share kept, the quarters, the floor of a defeat, the bonus of a clear). The stub credits no gold
//    asked through addGold and lays nothing asked through place. A test that counts gold lays the real field.
//  - NAMED: THE END'S THREE GUARDS, which the real field holds and the stub does not (said, not cured here: a
//    line of the stub is moved only with the wide set behind it). (a) The real end is paid once: a second end
//    writes nothing and tells nothing; the stub writes the second route over the first and tells it again.
//    (b) The real Clear is begun only from live play; the stub begins it from any phase. (c) The real end sets
//    `run.settleUntil` back to nought; the stub leaves the settling's end standing in the state.
//
// CHESTS.DROP AND CHESTS.PAYUNOPENED (THE READ, CH1; the real ones: src/sim/chests/index.ts, drop, payUnopened).
//  - THE SAME: the chest's keys, its number, what dropped it, that it is not opened and not touched, where it
//    lies on open ground, and the word of its drop (`chestDropped`).
//  - NAMED: the stub stores no gold in it and keeps no draw; the real one rolls its count and its gold at
//    the drop and keeps the roll as a draw of the plan (state.draws.chestDrop, by the chest's number). So at the settling the stub pays nothing for a chest never opened and leaves it unopened; the
//    real one pays what it stored and marks it opened. A test that counts a chest's gold lays the real chests.
//  - NAMED, a chest asked onto a solid (row O1990 of work/OWED.md; the contract's FieldModule.freePlace, "whoever
//    puts a thing on the ground asks the field for the nearest place clear of every solid"): the real chests
//    ask the field and lay it clear of the solid, and tell the place it lies at; the stub lays it where it was
//    asked, inside the solid, where the knight cannot touch it. A test of a chest's place lays the real chests
//    and the real field (the chests' own: tests/sim/chests/solids.test.ts, on the laid solids of a real level).
//  - NOT HELD HERE: chests.open and its overlay (the stub draws no chest).
//
// CARDS (THE READ, C1; the real ones: src/sim/cards/index.ts).
//  - THE SAME: atClear leaves no hand owed; openHand takes the oldest hand owed off the queue.
//  - THE SAME: atClear called a second time, in the phase live, changes nothing the first left (row O3526, the lords' frame as a second caller).
//  - NAMED: the stub says a need of nought for the next level and gains nothing; the real one says the plan's
//    need, and experience of that much raises the level, queues a hand and tells `xpGained` and `levelEarned`.
//    The stub's openHand deals no hand and opens no overlay. A boss's death that pays a level is asked on the
//    stub and played on the real cards alone.
//
// THE RIDER (THE READ, R1; the real ones: src/sim/rider/index.ts, steer, hurt, heal, rise).
//  - THE SAME: a steer on the grid is written as asked; a rise takes what its source takes (a charge of the
//    revive, or the run's extra try), is counted and told once with its source.
//  - NAMED: the real rider holds a steer to the grid, the stub writes it as asked. A hit lands on the real
//    knight and takes health, and is told; on the stub nothing lands. A heal mends the real knight and is
//    told; the stub answers nought. A rise gives the real knight the plan's share of his health and a safety;
//    the stub leaves him at nought with none. A test of a hit's landing or of a rise lays the real rider.
//  - NAMED: a rise by the revive with no charge left takes none on the stub and takes one all the same on the
//    real rider, below nought ("the routine refuses nothing": the offer is the check, src/sim/rider/index.ts,
//    rise). No caller asks it so; said, not cured.
//
// RIDER.MOVE AND RIDER.DEATH (the real ones: src/sim/rider/index.ts, move, death).
//  - NAMED: the stub's knight never moves and never dies. With a steer held the real knight leaves his place in
//    a step; at nought the real rider ends the run by death, or lays the prompt of the revive where a charge
//    is left; on the stub the run goes on at nought and nothing is asked. A test that rides the stub rider
//    past the knight's death rides a run the game does not have.
//
// THE WEAPONS (the real ones: src/sim/weapons/index.ts, fire, rebuild, readyRecipes, block).
//  - THE SAME: at the start no recipe is ready, and a hit asked of the block is not blocked.
//  - NAMED: the stub fires nothing and makes no figure of the build again; the real knight's first weapon lays
//    a shape and tells `weaponFired`, and the real weapons write the build's figures back from the build.
//
// FIELD.INIT, FIELD.COLLECT AND FIELD.DROP (the real ones: src/sim/field/index.ts).
//  - NAMED: the stub's field holds no solid at the start, takes no gem the knight stands on and lays nothing
//    for a killed body; the real field lays the solids of the view, takes the gem and tells it, and lays a
//    regular body's gem. A test of a pickup or of a solid lays the real field.
//
// RIDER.REGEN (the real one: src/sim/rider/index.ts, regen).
//  - NAMED: the stub mends nothing by time; the real rider mends a knight below his health in step 11.
//
// DIRECTOR.SPAWN (the real one: src/sim/director/index.ts, spawn).
//  - NAMED: the stub lays nobody; the real director lays the level's first bodies, each told. A stubbed bed is
//    an empty field until a test lays a body by hand.
//
// THE DOORS THAT ANSWER NOTHING ON THE STUB (the overlays' inputs, rider.rewardsClosed, the boss's step and rest,
// the director's withdrawing and going on, weapons.freeze, field.hitProp and clearSolids).
//  - THE SAME: with no overlay open an input moves nothing; with no fight the boss's step and rest move
//    nothing; with no elite the director withdraws nobody; a hit on a prop that does not stand answers false
//    and a clearing where no solid stands clears none.
//  - NAMED: on the stub a prompt once laid is never answered (the real rider closes the revive's and makes the
//    rise); the closing of the rewards gives no safety; the director notes no going on; a freeze holds nobody.
//
// ENEMIES.DAMAGE AND ENEMIES.CLEANUP (the real ones: src/sim/enemies/index.ts, damage, cleanUp).
//  - THE SAME: in step 15 a body that is gone is taken off the list.
//  - NAMED: a hit deals nothing and kills nobody on the stub; on the real enemies it takes health, and a hit
//    of more than the body has kills it and tells `enemyKilled`. A test of a weapon's damage lays the real
//    enemies.
//
// ENEMIES.PUSH AND ENEMIES.MOVE (the real ones: src/sim/enemies/index.ts, push, move).
//  - NAMED: the stub leaves no push on a body and moves nobody; the real enemies leave a body in reach a
//    push to be made (its share by enemies.pushShare, a door the stub does not hold) and the body leaves its
//    place in the step. A test of a push or of a body's way lays the real enemies.
//
// CHESTS.OPEN (the real one: src/sim/chests/index.ts, open).
//  - THE SAME: a touched chest that is opened is marked opened, is touched no more and leaves the touched list.
//  - NAMED: the real chests lay the chest's overlay, count the chest and tell `chestOpened`; the stub lays no
//    overlay, counts none and tells nothing: on the stub the run goes on as if no chest had been touched.
//
// BOSS.WARNING (the real one: src/sim/boss/index.ts, warning, behind the lords' frame).
//  - THE SAME: the fight that was due is due no more, and `bossWarning` is told once with its number.
//  - NAMED: the real boss makes the fight and parks the clock on the warning; the stub makes none: the fight is
//    told killed and written done on the same call (and the clock is held `cleared` where the fight is the
//    level's last). A test of a fight lays the real boss.
//
// CARDS.LEGALRANKS AND CARDS.GRANT (the real ones: src/sim/cards/index.ts).
//  - NAMED: THE STUB'S KNIGHT HOLDS NO WEAPON at the start (the real modules lay his first one; the stubs lay
//    none), the stub names no rank as legal and grants nothing; the real cards name the knight's first weapon
//    at the start and raise it by one at a grant. A test of a build lays the real cards and the real weapons.
//
// THE DOORS (THE READ, F5, E4, W1, R1): every door the real module holds and the stub does not is NAMED below
// with what a caller that reads it guarded sees on the stub; a door of a real module nobody named is red
// here, and so is a door of a stub that its real module does not hold.
// NOT SET SIDE BY SIDE, and why (none promised here): rider.takeHits (a touch needs a body in contact or a
// hazard, which the real enemies make in their own step: tests/sim/integration rides it on the real modules);
// weapons.applyRecipe and the answers of an open hand or chest (no recipe is ready and no hand is owed on a
// fresh bed: the stub lays neither overlay); boss.damage and a fight's own step (the stub makes no fight); a
// prop hit and a solid cleared (the stub's field holds none).
// No number of the game is typed: the lengths are the knight's own body and the share is a setting of the
// plan. This file is not about the view: its beds are laid at a view of 1 by name (ZOOM_NONE).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { BARRIER_ENDS, BARRIER_WHATS, RIDER_PASSING, RULE_STREAMS, STEER_GRID, ZOOM_NONE, buildModules, makeFixture, sharedStatus, solidCircle, solidGap, stubModules } from '../../../src/sim/index';
import type { Barrier, BarrierAsk, BarrierLowerHow, ChestSource, DamageClass, Departure, EndRoute, Enemy, EnemyForm, Fixture, GroundChest, Modules, RemoveHow, RiseSource, SimEvent, Vec } from '../../../src/sim/index';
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

/** The words of a barrier's end, by name (types.ts, BARRIER_ENDS): the field's own, an owner's silence, an owner's word. */
const [SPENT, LOWERED, SHATTERED] = BARRIER_ENDS;
/** A body's number for an ask's `ownerId`: no body of the bed, a number of the test. */
const AN_OWNER = OFF;

type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;
type Laid = { f: Fixture; ids: number[]; asked: BarrierAsk[] };

/** The words of barriers' ends told since `from`, without the stamp of their tick's place in the list. */
function ends(f: Fixture, from: number): { id: number; how: string; pos: Vec; what?: string }[] {
  return f.ctx.events.slice(from).filter((event): event is Ended => event.type === 'barrierEnded')
    .map((event) => ({ id: event.id, how: event.how, pos: event.pos, ...(event.what === undefined ? {} : { what: event.what }) }));
}

/**
 * The same on a fresh bed: `count` round barriers clear of the knight, each further off than the one before
 * and each with the same `until`; with every word an ask may say where `full`, else with none.
 */
function laid(modules: Modules, count: number, full: boolean): Laid {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const until = f.state.clock.tick + f.ctx.ticks(A_WHILE_S);
  const ids: number[] = [];
  const asked: BarrierAsk[] = [];
  for (let k = ONE; k <= count; k += ONE) {
    const ask: BarrierAsk = { shape: solidCircle(at.x - k * OFF * BODY, at.y, BODY), until, owner: 'boss' };
    if (full) Object.assign(ask, { ownerId: AN_OWNER, passUntilClear: false, stopsShots: true, what: BARRIER_WHATS[NONE] });
    asked.push(ask);
    ids.push(f.modules.field.raise!(f.state, f.ctx, ask));
  }
  return { f, ids, asked };
}

function barrierOf(l: Laid, id: number): Barrier | undefined {
  return (l.f.state.field.barriers ?? []).find((b) => b.id === id);
}

/** A lowering of the first barrier laid, or of a number nobody laid, and what it answered, told and left. */
function lowered(modules: Modules, how: BarrierLowerHow | undefined, known = true): { answer: boolean; told: ReturnType<typeof ends>; left: number; asked: BarrierAsk } {
  const l = laid(modules, ONE, true);
  const from = l.f.ctx.events.length;
  const id = known ? l.ids[NONE]! : l.ids[NONE]! - ONE;
  const answer = how === undefined ? l.f.modules.field.lower!(l.f.state, l.f.ctx, id) : l.f.modules.field.lower!(l.f.state, l.f.ctx, id, how);
  return { answer, told: ends(l.f, from), left: (l.f.state.field.barriers ?? []).length, asked: l.asked[NONE]! };
}

/** Step 15 at the barriers' `until`, or one tick before it, and what it told and left. */
function stepped(modules: Modules, count: number, atUntil: boolean): { told: ReturnType<typeof ends>; left: number; ids: number[] } {
  const l = laid(modules, count, true);
  const from = l.f.ctx.events.length;
  l.f.state.clock.tick = l.asked[NONE]!.until - (atUntil ? NONE : ONE);
  l.f.modules.field.cleanUp(l.f.state, l.f.ctx);
  return { told: ends(l.f, from), left: (l.f.state.field.barriers ?? []).length, ids: l.ids };
}

describe('field.raise, field.lower and step 15, the barrier and the word of its end: the stub beside the real field', () => {
  it('a barrier asked with every word an ask may say holds the same keys with the same values, on both', () => {
    const [stub, real] = BEDS.map((b) => { const l = laid(b.modules(), ONE, true); return { barrier: barrierOf(l, l.ids[NONE]!)!, ask: l.asked[NONE]!, tick: l.f.state.clock.tick }; });
    expect(real!.barrier).toMatchObject({ ...real!.ask, from: real!.tick });
    expect(Object.keys(stub!.barrier).sort()).toEqual(Object.keys(real!.barrier).sort());
    expect(stub!.barrier).toEqual(real!.barrier);
  });

  it('a barrier asked with none of them holds the same keys with the same values, on both', () => {
    const [stub, real] = BEDS.map((b) => { const l = laid(b.modules(), ONE, false); return barrierOf(l, l.ids[NONE]!)!; });
    for (const key of ['ownerId', 'passUntilClear', 'passing', 'stopsShots', 'what']) expect(key in real!, key).toBe(false);
    expect(Object.keys(stub!).sort()).toEqual(Object.keys(real!).sort());
    expect(stub!).toEqual(real!);
  });

  it('a lowering with no word takes it off, answers true and tells its end once as lowered, with what the real field tells', () => {
    const [stub, real] = BEDS.map((b) => lowered(b.modules(), undefined));
    expect(real!.answer).toBe(true);
    expect(real!.left).toBe(NONE);
    expect(real!.told.length).toBe(ONE);
    expect(real!.told[NONE]).toMatchObject({ how: LOWERED, what: real!.asked.what });
    expect({ answer: stub!.answer, left: stub!.left, told: stub!.told }).toEqual({ answer: real!.answer, left: real!.left, told: real!.told });
  });

  it('a lowering with the owner\'s word tells its end by that word, on both', () => {
    const [stub, real] = BEDS.map((b) => lowered(b.modules(), SHATTERED));
    expect(real!.told.map((t) => t.how)).toEqual([SHATTERED]);
    expect({ answer: stub!.answer, left: stub!.left, told: stub!.told }).toEqual({ answer: real!.answer, left: real!.left, told: real!.told });
  });

  it('a lowering that finds none answers false, tells nothing and takes nothing off, on both', () => {
    const [stub, real] = BEDS.map((b) => lowered(b.modules(), undefined, false));
    expect({ answer: real!.answer, left: real!.left, told: real!.told }).toEqual({ answer: false, left: ONE, told: [] });
    expect({ answer: stub!.answer, left: stub!.left, told: stub!.told }).toEqual({ answer: real!.answer, left: real!.left, told: real!.told });
  });

  it('step 15 one tick before its `until`: the barrier stands and nothing is told, on both', () => {
    const [stub, real] = BEDS.map((b) => stepped(b.modules(), ONE, false));
    expect({ left: real!.left, told: real!.told }).toEqual({ left: ONE, told: [] });
    expect({ left: stub!.left, told: stub!.told }).toEqual({ left: real!.left, told: real!.told });
  });

  it('step 15 in the tick of its `until`: the barrier is taken off and its end told once as spent, with what the real field tells', () => {
    const [stub, real] = BEDS.map((b) => stepped(b.modules(), ONE, true));
    expect(real!.left).toBe(NONE);
    expect(real!.told.map((t) => ({ id: t.id, how: t.how }))).toEqual([{ id: real!.ids[NONE]!, how: SPENT }]);
    expect({ left: stub!.left, told: stub!.told }).toEqual({ left: real!.left, told: real!.told });
  });

  it('named (F1), the order of the list: the stub lays the newest barrier last, the real field first', () => {
    const [stub, real] = BEDS.map((b) => { const l = laid(b.modules(), ONE + ONE, true); return { ids: l.ids, list: (l.f.state.field.barriers ?? []).map((x) => x.id) }; });
    expect(stub!.ids).toEqual(real!.ids);
    expect(real!.list).toEqual([...real!.ids].reverse());
    expect(stub!.list).toEqual(stub!.ids);
  });

  it('named (F1): of two that end in one step both tell both once as spent; the stub tells the older first, the real field the newer', () => {
    const [stub, real] = BEDS.map((b) => stepped(b.modules(), ONE + ONE, true));
    expect(real!.left).toBe(NONE);
    expect(stub!.left).toBe(real!.left);
    expect(real!.told.map((t) => t.how)).toEqual([SPENT, SPENT]);
    expect(real!.told.map((t) => t.id)).toEqual([...real!.ids].reverse());
    expect(stub!.told.map((t) => t.id)).toEqual(stub!.ids);
    expect([...stub!.told].reverse()).toEqual(real!.told);
  });

  it('named (F3), what lies under it: the real field moves a gem under a new barrier to a free place; the stub leaves it', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      const at = f.state.rider.pos;
      const place = { x: at.x - OFF * BODY, y: at.y };
      f.state.field.gems.push({ id: ONE, pos: { ...place }, xp: settingNumber('xp_elite'), tier: NONE });
      const shape = solidCircle(place.x, place.y, BODY);
      f.modules.field.raise!(f.state, f.ctx, { shape, until: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), owner: 'boss' });
      const gem = f.state.field.gems[NONE]!;
      return { moved: gem.pos.x !== place.x || gem.pos.y !== place.y, gap: solidGap(shape, gem.pos.x, gem.pos.y) };
    });
    expect(real!.moved).toBe(true);
    expect(real!.gap).toBeGreaterThanOrEqual(NONE);
    expect(stub!.moved).toBe(false);
    expect(stub!.gap).toBeLessThan(NONE);
  });

  it('named (F3), what lies under it: the real field moves a chest not yet opened under a new barrier to a free place; the stub leaves it', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      const at = f.state.rider.pos;
      const chest = f.modules.chests.drop(f.state, f.ctx, { x: at.x - OFF * BODY, y: at.y }, SOURCES[NONE]!);
      const lay = { ...chest.pos };
      const shape = solidCircle(lay.x, lay.y, BODY);
      f.modules.field.raise!(f.state, f.ctx, { shape, until: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), owner: 'boss' });
      const after = f.state.field.chests.find((c) => c.id === chest.id)!;
      return { moved: after.pos.x !== lay.x || after.pos.y !== lay.y, gap: solidGap(shape, after.pos.x, after.pos.y) };
    });
    expect(real!.moved).toBe(true);
    expect(real!.gap).toBeGreaterThanOrEqual(NONE);
    expect(stub!.moved).toBe(false);
    expect(stub!.gap).toBeLessThan(NONE);
  });
});

/** The ends of a run that are no clear, as the contract names them (types.ts, EndRoute). */
const ENDS: readonly Exclude<EndRoute, 'clear'>[] = ['death', 'endRun', 'restart', 'leave'];

type Ending = { phase: string; overlay: boolean; route: string | null; tick: number | null; level: number | null; kills: number | null; banked: number | null; told: string[]; owed: number; settleIn: number };

function ending(f: Fixture, from: number): Ending {
  const end = f.state.run.end;
  return {
    phase: f.state.run.phase, overlay: f.state.run.overlay !== null, route: end?.route ?? null, tick: end === null ? null : end.tick - f.state.clock.tick,
    level: end?.runLevel ?? null, kills: end?.kills ?? null, banked: end?.bankedGold ?? null,
    told: f.ctx.events.slice(from).filter((event): event is Extract<SimEvent, { type: 'runEnded' }> => event.type === 'runEnded').map((event) => event.route),
    owed: f.state.xp.handQueue.length, settleIn: f.state.run.settleUntil - f.state.clock.tick,
  };
}

/** The same on a fresh bed with nothing collected: the run ended by `route`. */
function ended(modules: Modules, route: Exclude<EndRoute, 'clear'>): Ending {
  const f = bed(modules);
  const from = f.ctx.events.length;
  f.modules.field.endRun(f.state, f.ctx, route);
  return ending(f, from);
}

/** The same on a fresh bed with one hand owed: Clear begun, and then, where `through`, the settling's last step. */
function cleared(modules: Modules, through: boolean): Ending {
  const f = bed(modules);
  f.state.xp.handQueue.push({ level: ONE, cost: ONE });
  const from = f.ctx.events.length;
  f.modules.field.beginClear(f.state, f.ctx);
  if (through) {
    f.state.clock.tick = f.state.run.settleUntil;
    f.modules.field.settle(f.state, f.ctx);
  }
  return ending(f, from);
}

const { banked: _noGold, ...NOT_ENDED } = { phase: 'settling', overlay: false, route: null, tick: null, level: null, kills: null, banked: null, told: [] as string[], owed: NONE };

describe('the field\'s quarter, its clear and the run\'s end: the stub beside the real field', () => {
  it('a quarter is counted once and told once with its number, on both', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      const from = f.ctx.events.length;
      f.modules.field.quarter(f.state, f.ctx, ONE);
      return { counted: f.state.gold.quarters, told: f.ctx.events.slice(from).filter((event) => event.type === 'quarterReached') };
    });
    expect(real!.counted).toBe(ONE);
    expect(real!.told.length).toBe(ONE);
    expect(real!.told[NONE]).toMatchObject({ quarter: ONE });
    expect(stub!).toEqual(real!);
  });

  for (const route of ENDS) {
    it(`an end by ${route}: the phase, the closed overlay, the record of the end but its gold, and the word, on both`, () => {
      const [stub, real] = BEDS.map((b) => ended(b.modules(), route));
      const { banked: _realGold, ...realRest } = real!;
      const { banked: _stubGold, ...stubRest } = stub!;
      expect(realRest).toMatchObject({ phase: route === 'death' ? 'defeat' : 'ended', overlay: false, route, tick: NONE, kills: NONE, told: [route] });
      expect(stubRest).toEqual(realRest);
    });
  }

  it('named, the gold of a defeat with nothing collected: the real field banks the plan\'s floor, the stub nought', () => {
    const [stub, real] = BEDS.map((b) => ended(b.modules(), 'death'));
    expect(real!.banked).toBeGreaterThan(NONE);
    expect(stub!.banked).toBe(NONE);
  });

  it('Clear begun: the settling, its end a settle\'s time off, no hand owed and no end yet, on both', () => {
    const [stub, real] = BEDS.map((b) => cleared(b.modules(), false));
    expect(real!).toMatchObject({ ...NOT_ENDED, settleIn: bed(buildModules()).ctx.ticks(A_WHILE_S) });
    expect(stub!).toEqual(real!);
  });

  it('the settling\'s last step: Victory, the record of a clear but its gold, and the word, on both', () => {
    const [stub, real] = BEDS.map((b) => cleared(b.modules(), true));
    const { banked: _realGold, settleIn: _realSettle, ...realRest } = real!;
    const { banked: _stubGold, settleIn: _stubSettle, ...stubRest } = stub!;
    expect(realRest).toMatchObject({ phase: 'victory', overlay: false, route: 'clear', tick: NONE, told: ['clear'] });
    expect(stubRest).toEqual(realRest);
  });

  it('named, the settling\'s end after the end: the real field sets it back to nought, the stub leaves it standing', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      f.modules.field.beginClear(f.state, f.ctx);
      const until = f.state.run.settleUntil;
      f.state.clock.tick = until;
      f.modules.field.settle(f.state, f.ctx);
      return { left: f.state.run.settleUntil, until };
    });
    expect(real!.until).toBeGreaterThan(NONE);
    expect(real!.left).toBe(NONE);
    expect(stub!.left).toBe(stub!.until);
  });

  it('named, a second end: the real field pays once and keeps the first route, the stub writes and tells the second', () => {
    const [first, second] = ENDS;
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      const from = f.ctx.events.length;
      f.modules.field.endRun(f.state, f.ctx, first!);
      f.modules.field.endRun(f.state, f.ctx, second!);
      return ending(f, from);
    });
    expect(second).not.toBe(first);
    expect({ route: real!.route, told: real!.told }).toEqual({ route: first, told: [first] });
    expect({ route: stub!.route, told: stub!.told }).toEqual({ route: second, told: [first, second] });
  });

  it('named, Clear asked of a run that has ended: the real field refuses, the stub begins the settling', () => {
    const [route] = ENDS;
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      f.modules.field.endRun(f.state, f.ctx, route!);
      const before = f.state.run.phase;
      f.modules.field.beginClear(f.state, f.ctx);
      return { before, after: f.state.run.phase };
    });
    expect(real!.after).toBe(real!.before);
    expect(stub!.before).toBe(real!.before);
    expect(stub!.after).toBe('settling');
  });

  it('named, the gold of a clear with nothing collected: the real field banks the plan\'s bonus, the stub nought', () => {
    const [stub, real] = BEDS.map((b) => cleared(b.modules(), true));
    expect(real!.banked).toBeGreaterThan(NONE);
    expect(stub!.banked).toBe(NONE);
  });

  it('named, gold asked through addGold: the real field credits it, the stub credits nothing', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      f.modules.field.addGold(f.state, f.ctx, settingNumber('coin'), 'coin');
      return f.state.gold.collected;
    });
    expect(real!).toBeGreaterThan(NONE);
    expect(stub!).toBe(NONE);
  });

  it('named, a gem asked through place: the real field lays it, the stub lays nothing', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      const at = f.state.rider.pos;
      f.modules.field.place(f.state, f.ctx, { kind: 'gem', pos: { x: at.x + OFF * OFF * BODY, y: at.y }, xp: settingNumber('xp_elite') });
      return f.state.field.gems.length;
    });
    expect(real!).toBe(ONE);
    expect(stub!).toBe(NONE);
  });
});

/** What may drop a chest, as the contract names them (types.ts, ChestSource). */
const SOURCES: readonly ChestSource[] = ['elite', 'boss', 'war'];

type Dropped = { chest: GroundChest; asked: Vec; told: SimEvent[]; kept: number[]; paid: number; openedAfter: boolean };

/** The same on a fresh bed: a chest of `source` dropped to the knight's right, and then the settling's call. */
function dropped(modules: Modules, source: ChestSource): Dropped {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const asked = { x: at.x + OFF * BODY, y: at.y };
  const from = f.ctx.events.length;
  const chest = f.modules.chests.drop(f.state, f.ctx, { ...asked }, source);
  const kept = f.state.draws.chestDrop.map((draw) => draw.object);
  const told = f.ctx.events.slice(from).filter((event) => event.type === 'chestDropped');
  const copy = structuredClone(chest);
  const paid = f.modules.chests.payUnopened(f.state, f.ctx);
  return { chest: copy, asked, told, kept, paid, openedAfter: f.state.field.chests.find((c) => c.id === chest.id)!.opened };
}

type OnSolid = { asked: Vec; pos: Vec; gap: number; told: Vec[] };

/** The same on a fresh bed: a barrier raised to the knight's left, as wide as his body, and a chest of `source` asked onto its middle. */
function droppedOnSolid(modules: Modules, source: ChestSource): OnSolid {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const asked = { x: at.x - OFF * BODY, y: at.y };
  const shape = solidCircle(asked.x, asked.y, BODY);
  f.modules.field.raise!(f.state, f.ctx, { shape, until: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), owner: 'boss' });
  const from = f.ctx.events.length;
  const chest = f.modules.chests.drop(f.state, f.ctx, { ...asked }, source);
  const told = f.ctx.events.slice(from).filter((event): event is Extract<SimEvent, { type: 'chestDropped' }> => event.type === 'chestDropped').map((event) => ({ ...event.pos }));
  return { asked, pos: { ...chest.pos }, gap: solidGap(shape, chest.pos.x, chest.pos.y), told };
}

describe('chests.drop and chests.payUnopened: the stub beside the real chests', () => {
  for (const source of SOURCES) {
    it(`a chest of ${source}: the same keys, number, source and flags, where it was asked, on both`, () => {
      const [stub, real] = BEDS.map((b) => dropped(b.modules(), source));
      expect(real!.chest).toMatchObject({ source, pos: real!.asked, opened: false, touched: false });
      expect(Object.keys(stub!.chest).sort()).toEqual(Object.keys(real!.chest).sort());
      const { baseGold: _stubGold, ...stubRest } = stub!.chest;
      const { baseGold: _realGold, ...realRest } = real!.chest;
      expect(stubRest).toEqual(realRest);
    });

    it(`a chest of ${source}: the word of its drop is told once, with what the real chests tell`, () => {
      const [stub, real] = BEDS.map((b) => dropped(b.modules(), source));
      expect(real!.told.length).toBe(ONE);
      expect(real!.told[NONE]).toMatchObject({ id: real!.chest.id, source, pos: real!.chest.pos });
      expect(stub!.told).toEqual(real!.told);
    });

    it(`named, a chest of ${source}: the stub stores no gold and keeps no draw; the real one stores some and keeps its roll by the chest's number`, () => {
      const [stub, real] = BEDS.map((b) => dropped(b.modules(), source));
      expect(real!.chest.baseGold).toBeGreaterThan(NONE);
      expect(real!.kept).toEqual([real!.chest.id]);
      expect(stub!.chest.baseGold).toBe(NONE);
      expect(stub!.kept).toEqual([]);
    });

    it(`named, a chest of ${source} asked onto a solid: the real chests lay it clear of the solid and tell that place; the stub lays it where it was asked, inside the solid`, () => {
      const [stub, real] = BEDS.map((b) => droppedOnSolid(b.modules(), source));
      expect(real!.pos).not.toEqual(real!.asked);
      expect(real!.gap).toBeGreaterThanOrEqual(NONE);
      expect(real!.told).toEqual([real!.pos]);
      expect(stub!.pos).toEqual(stub!.asked);
      expect(stub!.gap).toBeLessThan(NONE);
      expect(stub!.told).toEqual([stub!.pos]);
    });

    it(`named, a chest of ${source} never opened: the stub pays nothing and leaves it unopened; the real one pays what it stored and marks it opened`, () => {
      const [stub, real] = BEDS.map((b) => dropped(b.modules(), source));
      expect(real!.paid).toBe(real!.chest.baseGold);
      expect(real!.openedAfter).toBe(true);
      expect(stub!.paid).toBe(NONE);
      expect(stub!.openedAfter).toBe(false);
    });
  }
});

type Gained = { need: number; level: number; current: number; owed: { level: number; cost: number }[]; told: string[] };

/** The same on a fresh bed: the need for the next level as it stands, then `amount` of experience from the field. */
function gained(modules: Modules, amount: number): Gained {
  const f = bed(modules);
  const need = f.modules.cards.xpForNextLevel(f.state, f.ctx);
  const before = f.state.xp.level;
  const from = f.ctx.events.length;
  f.modules.cards.gainXp(f.state, f.ctx, amount, 'gem');
  return {
    need, level: f.state.xp.level - before, current: f.state.xp.current, owed: f.state.xp.handQueue.map((h) => ({ level: h.level - before, cost: h.cost })),
    told: f.ctx.events.slice(from).map((event) => event.type).filter((type) => type === 'xpGained' || type === 'levelEarned'),
  };
}

/** The same on a fresh bed: two hands owed, laid by hand, and then the call; what is owed after it, the overlay and the word. */
function hands(modules: Modules, call: 'atClear' | 'openHand'): { owed: number; overlay: string | null; told: number } {
  const f = bed(modules);
  f.state.xp.handQueue.push({ level: ONE, cost: ONE }, { level: ONE + ONE, cost: ONE });
  const from = f.ctx.events.length;
  if (call === 'atClear') f.modules.cards.atClear!(f.state, f.ctx);
  else f.modules.cards.openHand(f.state, f.ctx);
  return { owed: f.state.xp.handQueue.length, overlay: f.state.run.overlay?.kind ?? null, told: f.ctx.events.slice(from).filter((event) => event.type === 'handOpened').length };
}

describe('cards: the stub beside the real cards', () => {
  it('named, the need for the next level: the stub says nought, the real one the plan\'s need', () => {
    const [stub, real] = BEDS.map((b) => gained(b.modules(), NONE));
    expect(real!.need).toBeGreaterThan(NONE);
    expect(stub!.need).toBe(NONE);
  });

  it('named, experience of the real need: the real cards raise the level by one, queue its hand and tell both words; the stub gains nothing and tells nothing', () => {
    const need = gained(buildModules(), NONE).need;
    const [stub, real] = BEDS.map((b) => gained(b.modules(), need));
    expect({ level: real!.level, current: real!.current, owed: real!.owed, told: real!.told }).toEqual({ level: ONE, current: NONE, owed: [{ level: ONE, cost: need }], told: ['xpGained', 'levelEarned'] });
    expect({ level: stub!.level, current: stub!.current, owed: stub!.owed, told: stub!.told }).toEqual({ level: NONE, current: NONE, owed: [], told: [] });
  });

  it('atClear leaves no hand owed, opens nothing and tells nothing, on both', () => {
    const [stub, real] = BEDS.map((b) => hands(b.modules(), 'atClear'));
    expect(real!).toEqual({ owed: NONE, overlay: null, told: NONE });
    expect(stub!).toEqual(real!);
  });

  it('atClear called a second time changes nothing the first left, in the phase live, on both (row O3526; the lead\'s ct141 of Dec 12, 2026)', () => {
    for (const b of BEDS) {
      const f = bed(b.modules());
      f.state.xp.handQueue.push({ level: ONE, cost: ONE }, { level: ONE + ONE, cost: ONE });
      expect(f.state.run.phase, b.name).toBe('live');
      const before = JSON.stringify(f.state);
      f.modules.cards.atClear!(f.state, f.ctx);
      const first = JSON.stringify(f.state);
      const told = f.ctx.events.length;
      // The control: the first call did leave something.
      expect(first, b.name).not.toBe(before);
      f.modules.cards.atClear!(f.state, f.ctx);
      expect(JSON.stringify(f.state), b.name).toBe(first);
      expect(f.ctx.events.length, b.name).toBe(told);
    }
  });

  it('openHand takes the oldest hand owed off the queue, on both; named: the real cards deal it and open the overlay, the stub deals none', () => {
    const [stub, real] = BEDS.map((b) => hands(b.modules(), 'openHand'));
    expect(real!).toEqual({ owed: ONE, overlay: 'hand', told: ONE });
    expect(stub!).toEqual({ owed: real!.owed, overlay: null, told: NONE });
  });
});

/** The ways a knight may rise, as the contract names them (types.ts, RiseSource). */
const RISES: readonly RiseSource[] = ['revive', 'extraTry'];
/** The lightest class of a hit, as the contract names it (types.ts, DamageClass). */
const LIGHTEST: DamageClass = 'Graze';
/** No enemy struck (modules.ts, RiderHit.from). */
const NOBODY = -ONE;

/** The same on a fresh bed: a steer of (x, y) through the rider's door, and what stands in the state after it. */
function steered(modules: Modules, x: number, y: number): Vec {
  const f = bed(modules);
  f.modules.rider.steer(f.state, f.ctx, { type: 'steer', tick: f.state.clock.tick, x, y });
  return { ...f.state.rider.steer };
}

/** A bed on which the knight has steered and ridden one step, so that the start's safety is over (addendum 042). */
function ridden(modules: Modules): Fixture {
  const f = bed(modules);
  f.modules.rider.steer(f.state, f.ctx, { type: 'steer', tick: f.state.clock.tick, x: STEER_GRID, y: NONE });
  f.state.clock.tick += ONE;
  f.modules.rider.move(f.state, f.ctx);
  return f;
}

/** The same on such a bed: a hit of a share of his own health, no touch, from nobody; what it answered, took and told. */
function hurtOnce(modules: Modules): { landed: boolean; taken: number; lost: number; told: number } {
  const f = ridden(modules);
  const before = f.state.rider.hp;
  const from = f.ctx.events.length;
  const answer = f.modules.rider.hurt(f.state, f.ctx, { class: LIGHTEST, raw: f.state.rider.maxHp * SHARE, attack: 'a test', from: NOBODY, contact: false });
  return { landed: answer.landed, taken: answer.taken, lost: before - f.state.rider.hp, told: f.ctx.events.slice(from).filter((event) => event.type === 'riderHit').length };
}

/** The same on such a bed: the knight at a share of his health, healed by all he lacks; what it answered, mended and told. */
function healedOnce(modules: Modules): { lacked: number; answer: number; mended: number; told: number } {
  const f = ridden(modules);
  const r = f.state.rider;
  r.hp = r.maxHp * SHARE;
  const lacked = r.maxHp - r.hp;
  const from = f.ctx.events.length;
  const answer = f.modules.rider.heal(f.state, f.ctx, lacked, 'a test');
  return { lacked, answer, mended: r.hp - r.maxHp * SHARE, told: f.ctx.events.slice(from).filter((event) => event.type === 'riderHealed').length };
}

type Risen = { charges: number; tryUsed: boolean; rises: number; told: SimEvent[]; share: number; safe: boolean };

/** The same on such a bed: the knight at nought with one charge of the revive, risen by `source`. */
function risen(modules: Modules, source: RiseSource): Risen {
  const f = ridden(modules);
  const r = f.state.rider;
  r.hp = NONE;
  r.reviveLeft = ONE;
  const rises = f.state.stats.rises;
  const from = f.ctx.events.length;
  f.modules.rider.rise!(f.state, f.ctx, source);
  return {
    charges: r.reviveLeft, tryUsed: f.state.run.extraTryUsed, rises: f.state.stats.rises - rises,
    told: f.ctx.events.slice(from).filter((event) => event.type === 'revived'), share: r.hp / r.maxHp, safe: r.safetyUntil > f.state.clock.tick,
  };
}

describe('the rider: the stub beside the real rider', () => {
  it('a steer on the grid is written as asked, on both', () => {
    const [stub, real] = BEDS.map((b) => steered(b.modules(), STEER_GRID, -STEER_GRID));
    expect(real!).toEqual({ x: STEER_GRID, y: -STEER_GRID });
    expect(stub!).toEqual(real!);
  });

  it('named, a steer past the grid: the real rider holds it to the grid, the stub writes it as asked', () => {
    const past = STEER_GRID + STEER_GRID;
    const [stub, real] = BEDS.map((b) => steered(b.modules(), past, -past));
    expect(real!).toEqual({ x: STEER_GRID, y: -STEER_GRID });
    expect(stub!).toEqual({ x: past, y: -past });
  });

  it('named, a hit: it lands on the real knight, takes health and is told once; on the stub nothing lands, nothing is taken and nothing told', () => {
    const [stub, real] = BEDS.map((b) => hurtOnce(b.modules()));
    expect(real!.landed).toBe(true);
    expect(real!.taken).toBeGreaterThan(NONE);
    expect(real!.lost).toBe(real!.taken);
    expect(real!.told).toBe(ONE);
    expect(stub!).toEqual({ landed: false, taken: NONE, lost: NONE, told: NONE });
  });

  it('named, a heal: the real knight is mended by what he lacked and it is told once; the stub answers nought and mends nothing', () => {
    const [stub, real] = BEDS.map((b) => healedOnce(b.modules()));
    expect(real!.lacked).toBeGreaterThan(NONE);
    expect({ answer: real!.answer, mended: real!.mended, told: real!.told }).toEqual({ answer: real!.lacked, mended: real!.lacked, told: ONE });
    expect({ answer: stub!.answer, mended: stub!.mended, told: stub!.told }).toEqual({ answer: NONE, mended: NONE, told: NONE });
  });

  for (const source of RISES) {
    it(`a rise by ${source} takes what its source takes, is counted once and told once with its source, on both`, () => {
      const [stub, real] = BEDS.map((b) => risen(b.modules(), source));
      expect({ charges: real!.charges, tryUsed: real!.tryUsed }).toEqual(source === 'revive' ? { charges: NONE, tryUsed: false } : { charges: ONE, tryUsed: true });
      expect(real!.rises).toBe(ONE);
      expect(real!.told.length).toBe(ONE);
      expect(real!.told[NONE]).toMatchObject({ source });
      expect({ charges: stub!.charges, tryUsed: stub!.tryUsed, rises: stub!.rises, told: stub!.told }).toEqual({ charges: real!.charges, tryUsed: real!.tryUsed, rises: real!.rises, told: real!.told });
    });

    it(`named, a rise by ${source} with no charge left: the stub takes none; the real rider takes what its source takes all the same`, () => {
      const [stub, real] = BEDS.map((b) => {
        const f = ridden(b.modules());
        f.state.rider.hp = NONE;
        f.state.rider.reviveLeft = NONE;
        f.modules.rider.rise!(f.state, f.ctx, source);
        return f.state.rider.reviveLeft;
      });
      expect(real!).toBe(source === 'revive' ? -ONE : NONE);
      expect(stub!).toBe(NONE);
    });

    it(`named, a rise by ${source}: the real knight stands at the plan's share of his health with a safety; the stub leaves him at nought with none`, () => {
      const [stub, real] = BEDS.map((b) => risen(b.modules(), source));
      expect(real!.share).toBe(settingNumber('revive_health'));
      expect(real!.safe).toBe(true);
      expect({ share: stub!.share, safe: stub!.safe }).toEqual({ share: NONE, safe: false });
    });
  }
});

/** The same on a fresh bed: the knight at nought with `charges` of the revive, and step 12 asked once. */
function fallen(modules: Modules, charges: number): { phase: string; overlay: string | null; route: string | null; prompted: number } {
  const f = ridden(modules);
  f.state.rider.hp = NONE;
  f.state.rider.reviveLeft = charges;
  const from = f.ctx.events.length;
  f.modules.rider.death(f.state, f.ctx);
  return {
    phase: f.state.run.phase, overlay: f.state.run.overlay?.kind ?? null, route: f.state.run.end?.route ?? null,
    prompted: f.ctx.events.slice(from).filter((event) => event.type === 'revivePrompt').length,
  };
}

describe('rider.move and rider.death: the stub beside the real rider', () => {
  it('named, a step with a steer held: the real knight leaves his place, the stub\'s knight stands', () => {
    const [stub, real] = BEDS.map((b) => {
      const start = { ...bed(b.modules()).state.rider.pos };
      const now = ridden(b.modules()).state.rider.pos;
      return now.x !== start.x || now.y !== start.y;
    });
    expect(real!).toBe(true);
    expect(stub!).toBe(false);
  });

  it('named, the knight at nought with no charge of the revive: the real rider ends the run by death; on the stub the run goes on', () => {
    const [stub, real] = BEDS.map((b) => fallen(b.modules(), NONE));
    expect(real!).toEqual({ phase: 'defeat', overlay: null, route: 'death', prompted: NONE });
    expect(stub!).toEqual({ phase: 'live', overlay: null, route: null, prompted: NONE });
  });

  it('named, the knight at nought with a charge of the revive: the real rider lays the prompt and tells it once; on the stub nothing is asked', () => {
    const [stub, real] = BEDS.map((b) => fallen(b.modules(), ONE));
    expect(real!).toEqual({ phase: 'live', overlay: 'revive', route: null, prompted: ONE });
    expect(stub!).toEqual({ phase: 'live', overlay: null, route: null, prompted: NONE });
  });
});

/** Steps a test of this file waits at the most for a thing to come: a settling's length, a bound and no number of the game's play. */
const WAIT_STEPS = (f: Fixture): number => f.ctx.ticks(A_WHILE_S);

/** The same on a fresh bed: the weapons' step asked tick by tick until a shape is laid, the wait's bound at the most. */
function fired(modules: Modules): { shapes: number; told: number; ready: number } {
  const f = bed(modules);
  const ready = f.modules.weapons.readyRecipes(f.state, f.ctx).length;
  const from = f.ctx.events.length;
  const bound = WAIT_STEPS(f);
  for (let step = NONE; step < bound && f.state.shapes.length === NONE; step += ONE) {
    f.state.clock.tick += ONE;
    f.modules.weapons.fire(f.state, f.ctx);
  }
  return { shapes: f.state.shapes.length, told: f.ctx.events.slice(from).filter((event) => event.type === 'weaponFired').length, ready };
}

/** The same on a fresh bed: the knight's reach for pickups set to nought by hand, and the weapons asked to make the build's figures again. */
function rebuilt(modules: Modules): { before: number; after: number } {
  const f = bed(modules);
  const before = f.state.build.derived.pickupRadius;
  f.state.build.derived.pickupRadius = NONE;
  f.modules.weapons.rebuild(f.state, f.ctx);
  return { before, after: f.state.build.derived.pickupRadius };
}

describe('the weapons: the stub beside the real weapons', () => {
  it('at the start no recipe is ready, on both', () => {
    const [stub, real] = BEDS.map((b) => fired(b.modules()));
    expect(real!.ready).toBe(NONE);
    expect(stub!.ready).toBe(real!.ready);
  });

  it('named, the weapons\' step: the real knight\'s first weapon lays a shape and tells it within a settling\'s length; the stub fires nothing', () => {
    const [stub, real] = BEDS.map((b) => fired(b.modules()));
    expect(real!.shapes).toBeGreaterThan(NONE);
    expect(real!.told).toBeGreaterThan(NONE);
    expect({ shapes: stub!.shapes, told: stub!.told }).toEqual({ shapes: NONE, told: NONE });
  });

  it('named, the build\'s figures made again: the real weapons write the knight\'s reach back from the build; the stub leaves what stands', () => {
    const [stub, real] = BEDS.map((b) => rebuilt(b.modules()));
    expect(real!.before).toBeGreaterThan(NONE);
    expect(real!.after).toBe(real!.before);
    expect(stub!.before).toBe(real!.before);
    expect(stub!.after).toBe(NONE);
  });

  it('a hit asked of the block at the start, the knight holding no blocker: not blocked, on both', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = ridden(b.modules());
      return f.modules.weapons.block?.(f.state, f.ctx, { class: LIGHTEST, raw: f.state.rider.maxHp * SHARE, attack: 'a test', from: NOBODY, contact: false }) ?? null;
    });
    expect(real!).toBe(false);
    expect(stub!).toBe(real!);
  });
});

/** A regular body as the real enemies make one, to the knight's right: made on a real bed, to be laid by hand on either. */
function aRegular(): Enemy {
  const made = bed(buildModules());
  const near = made.state.rider.pos;
  return structuredClone(made.modules.enemies.spawn(made.state, made.ctx, { body: aBody(made), form: 'regular', pos: { x: near.x + OFF * BODY, y: near.y }, hpMult: SHARE, hp: null, slot: NO_SLOT }));
}

/** A gem as the real field lays one: made on a real bed, to be laid by hand on either. */
function aGem(): { id: number; pos: Vec; xp: number; tier: number } {
  const f = bed(buildModules());
  const at = f.state.rider.pos;
  f.modules.field.place(f.state, f.ctx, { kind: 'gem', pos: { x: at.x + OFF * OFF * BODY, y: at.y }, xp: settingNumber('xp_elite') });
  return structuredClone(f.state.field.gems[NONE]!);
}

/** The same on a fresh bed: that gem laid by hand where the knight stands, and step 9 asked once. */
function gathered(modules: Modules): { left: number; told: number } {
  const f = bed(modules);
  f.state.field.gems.push({ ...aGem(), pos: { ...f.state.rider.pos } });
  const from = f.ctx.events.length;
  f.modules.field.collect(f.state, f.ctx);
  return { left: f.state.field.gems.length, told: f.ctx.events.slice(from).filter((event) => event.type === 'pickupCollected').length };
}

/** The same on a fresh bed: a regular body as the real enemies make it, laid by hand in the list, and the field asked for what it leaves at a kill. */
function leftBehind(modules: Modules): number {
  const body = aRegular();
  const f = bed(modules);
  f.state.enemies.push(body);
  f.modules.field.drop(f.state, f.ctx, body, true);
  return f.state.field.gems.length;
}

describe('field.init, field.collect and field.drop: the stub beside the real field', () => {
  it('named, the field at the start: the real field lays the solids of the view; the stub\'s field holds none', () => {
    const [stub, real] = BEDS.map((b) => (bed(b.modules()).state.field.solids ?? []).length);
    expect(real!).toBeGreaterThan(NONE);
    expect(stub!).toBe(NONE);
  });

  it('named, a gem where the knight stands: the real field takes it and tells it once; the stub takes nothing', () => {
    const [stub, real] = BEDS.map((b) => gathered(b.modules()));
    expect(real!).toEqual({ left: NONE, told: ONE });
    expect(stub!).toEqual({ left: ONE, told: NONE });
  });

  it('named, what a killed regular body leaves: the real field lays its gem; the stub lays nothing', () => {
    const [stub, real] = BEDS.map((b) => leftBehind(b.modules()));
    expect(real!).toBe(ONE);
    expect(stub!).toBe(NONE);
  });
});

/** The same on a fresh bed: the knight at a share of his health with a mending by time above nought, and step 11 asked once. */
function mended(modules: Modules): number {
  const f = bed(modules);
  const r = f.state.rider;
  r.hp = r.maxHp * SHARE;
  const before = r.hp;
  // A figure of this file and no number of the game: any mending above nought, set where the build's figures stand.
  f.state.build.derived.regenPerS = ONE;
  f.modules.rider.regen(f.state, f.ctx);
  return r.hp - before;
}

describe('rider.regen: the stub beside the real rider', () => {
  it('named, a knight below his health with a mending by time: the real rider mends him in the step; the stub mends nothing', () => {
    const [stub, real] = BEDS.map((b) => mended(b.modules()));
    expect(real!).toBeGreaterThan(NONE);
    expect(stub!).toBe(NONE);
  });
});

/** The same on a fresh bed: the director's step asked tick by tick, the world's clock and the waves' going on together, until a body stands, the wait's bound at the most. */
function peopled(modules: Modules): { bodies: number; told: number } {
  const f = bed(modules);
  const from = f.ctx.events.length;
  const bound = WAIT_STEPS(f);
  for (let step = NONE; step < bound && f.state.enemies.length === NONE; step += ONE) {
    f.state.clock.tick += ONE;
    f.state.clock.wave += ONE;
    f.modules.director.spawn(f.state, f.ctx);
  }
  return { bodies: f.state.enemies.length, told: f.ctx.events.slice(from).filter((event) => event.type === 'enemySpawned').length };
}

describe('director.spawn: the stub beside the real director', () => {
  it('named, the director\'s step: the real director lays the level\'s first bodies within a settling\'s length and each is told; the stub lays nobody', () => {
    const [stub, real] = BEDS.map((b) => peopled(b.modules()));
    expect(real!.bodies).toBeGreaterThan(NONE);
    expect(real!.told).toBe(real!.bodies);
    expect(stub!).toEqual({ bodies: NONE, told: NONE });
  });
});

/** Whether `act` leaves the whole state and the list of what was told as they stood. */
function unmoved(f: Fixture, act: () => void): boolean {
  const state = JSON.stringify(f.state);
  const told = f.ctx.events.length;
  act();
  return JSON.stringify(f.state) === state && f.ctx.events.length === told;
}

/** The same on a fresh bed: the prompt of the revive laid by hand over a knight at nought with one charge, and Rise again answered. */
function answered(modules: Modules): { overlay: string | null; rises: number; charges: number } {
  const f = ridden(modules);
  f.state.rider.hp = NONE;
  f.state.rider.reviveLeft = ONE;
  f.state.run.overlay = { kind: 'revive', inputFrom: f.state.run.gateTick };
  f.modules.rider.overlayInput(f.state, f.ctx, { type: 'prompt', prompt: 'revive', rise: true, tick: f.state.run.gateTick });
  return { overlay: f.state.run.overlay?.kind ?? null, rises: f.state.stats.rises, charges: f.state.rider.reviveLeft };
}

/** The same on a fresh bed: a regular body of the real enemies' making laid by hand in the list and frozen through the weapons' door. */
function frozen(modules: Modules): boolean {
  const f = bed(modules);
  const body = aRegular();
  f.state.enemies.push(body);
  return unmoved(f, () => f.modules.weapons.freeze?.(f.state, f.ctx, body.id, A_WHILE_S, SHARE, A_WHILE_S, 'a test'));
}

describe('the doors that answer nothing on the stub: the stub beside the real modules', () => {
  it('with no overlay open, a confirm handed to the rider, the cards and the chests moves nothing, on both', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      const input = { type: 'confirm', tick: f.state.run.gateTick } as const;
      return unmoved(f, () => {
        f.modules.rider.overlayInput(f.state, f.ctx, input);
        f.modules.cards.overlayInput(f.state, f.ctx, input);
        f.modules.chests.overlayInput(f.state, f.ctx, input);
      });
    });
    expect(real!).toBe(true);
    expect(stub!).toBe(real!);
  });

  it('named, the prompt of the revive answered with Rise again: the real rider closes it and makes the rise; on the stub the prompt stands and no rise is made', () => {
    const [stub, real] = BEDS.map((b) => answered(b.modules()));
    expect(real!).toEqual({ overlay: null, rises: ONE, charges: NONE });
    expect(stub!).toEqual({ overlay: 'revive', rises: NONE, charges: ONE });
  });

  it('named, the rewards closed: the real rider gives the knight a safety; the stub gives none', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = ridden(b.modules());
      f.state.rider.safetyUntil = f.state.clock.tick;
      f.modules.rider.rewardsClosed(f.state, f.ctx);
      return f.state.rider.safetyUntil - f.state.clock.tick;
    });
    expect(real!).toBeGreaterThan(NONE);
    expect(stub!).toBe(NONE);
  });

  it('with no fight standing, the boss\'s step and its rest move nothing, on both', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      return unmoved(f, () => {
        f.modules.boss.move(f.state, f.ctx);
        f.modules.boss.rest?.(f.state, f.ctx, A_WHILE_S);
      });
    });
    expect(real!).toBe(true);
    expect(stub!).toBe(real!);
  });

  it('with no elite on the field, the director\'s withdrawing moves nothing, on both', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      return unmoved(f, () => f.modules.director.withdrawElites(f.state, f.ctx));
    });
    expect(real!).toBe(true);
    expect(stub!).toBe(real!);
  });

  it('named, the director told to go on after a fight: the real director notes when its spawns go on; the stub notes nothing', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      return unmoved(f, () => f.modules.director.resume(f.state, f.ctx));
    });
    expect(real!).toBe(false);
    expect(stub!).toBe(true);
  });

  it('named, a body frozen through the weapons\' door: the real weapons hold it; the stub leaves it as it was', () => {
    const [stub, real] = BEDS.map((b) => frozen(b.modules()));
    expect(real!).toBe(false);
    expect(stub!).toBe(true);
  });

  it('a hit on a prop that does not stand answers false, and a clearing where no solid stands clears none, on both', () => {
    const [stub, real] = BEDS.map((b) => {
      const f = bed(b.modules());
      const at = f.state.rider.pos;
      return { hit: f.modules.field.hitProp?.(f.state, f.ctx, NOBODY, 'a test') ?? null, cleared: f.modules.field.clearSolids?.(f.state, f.ctx, at.x, at.y, BODY).length ?? null };
    });
    expect(real!).toEqual({ hit: false, cleared: NONE });
    expect(stub!).toEqual(real!);
  });
});

/** The same on a fresh bed: a body of the data to the knight's right, hit for `times` its own health by no weapon. */
function struck(modules: Modules, times: number): { dealt: number; killed: boolean; lost: number; gone: boolean; told: number; listed: boolean } {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const e = f.modules.enemies.spawn(f.state, f.ctx, { body: aBody(f), form: 'helper', pos: { x: at.x + OFF * BODY, y: at.y }, hpMult: SHARE, hp: null, slot: NO_SLOT });
  const before = e.hp;
  const from = f.ctx.events.length;
  const answer = f.modules.enemies.damage(f.state, f.ctx, { enemyId: e.id, amount: before * times, weapon: null, crit: false });
  const told = f.ctx.events.slice(from).filter((event) => event.type === 'enemyKilled').length;
  const gone = e.gone;
  e.gone = true;
  f.modules.enemies.cleanUp(f.state, f.ctx);
  return { dealt: answer.dealt, killed: answer.killed, lost: before - e.hp, gone, told, listed: f.state.enemies.some((x) => x.id === e.id) };
}

describe('enemies.damage and enemies.cleanUp: the stub beside the real enemies', () => {
  it('named, a hit of a share of its health: the real body loses what was dealt and lives; on the stub nothing is dealt', () => {
    const [stub, real] = BEDS.map((b) => struck(b.modules(), SHARE));
    expect(real!.dealt).toBeGreaterThan(NONE);
    expect({ lost: real!.lost, killed: real!.killed, gone: real!.gone, told: real!.told }).toEqual({ lost: real!.dealt, killed: false, gone: false, told: NONE });
    expect({ dealt: stub!.dealt, lost: stub!.lost, killed: stub!.killed, gone: stub!.gone, told: stub!.told }).toEqual({ dealt: NONE, lost: NONE, killed: false, gone: false, told: NONE });
  });

  it('named, a hit of more than it has: the real body is killed, gone and told once; on the stub it stands', () => {
    const [stub, real] = BEDS.map((b) => struck(b.modules(), OFF));
    expect({ killed: real!.killed, gone: real!.gone, told: real!.told }).toEqual({ killed: true, gone: true, told: ONE });
    expect({ killed: stub!.killed, gone: stub!.gone, told: stub!.told }).toEqual({ killed: false, gone: false, told: NONE });
  });

  it('step 15: a body that is gone is taken off the list, on both', () => {
    const [stub, real] = BEDS.map((b) => struck(b.modules(), SHARE));
    expect(real!.listed).toBe(false);
    expect(stub!.listed).toBe(real!.listed);
  });
});

/** The same on a fresh bed: a body of the data to the knight's right, pushed from the knight's place, then moved one step. */
function pushed(modules: Modules): { share: number | null; push: boolean; moved: boolean } {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const reach = OFF * OFF * BODY;
  const e = f.modules.enemies.spawn(f.state, f.ctx, { body: aBody(f), form: 'helper', pos: { x: at.x + OFF * BODY, y: at.y }, hpMult: SHARE, hp: null, slot: NO_SLOT });
  const share = f.modules.enemies.pushShare?.(f.state, f.ctx, e) ?? null;
  f.modules.enemies.push?.(f.state, f.ctx, at, reach, BODY);
  const push = sharedStatus(e).push !== undefined;
  const stood = { ...e.pos };
  f.modules.enemies.move(f.state, f.ctx);
  return { share, push, moved: e.pos.x !== stood.x || e.pos.y !== stood.y };
}

describe('enemies.push and enemies.move: the stub beside the real enemies', () => {
  it('named, a push over a body in reach: the real enemies leave it a push to be made, the stub leaves none', () => {
    const [stub, real] = BEDS.map((b) => pushed(b.modules()));
    expect(real!.share).toBeGreaterThan(NONE);
    expect(real!.push).toBe(true);
    expect({ share: stub!.share, push: stub!.push }).toEqual({ share: null, push: false });
  });

  it('named, the step of the bodies: a pushed body of the real enemies leaves its place, the stub moves nobody', () => {
    const [stub, real] = BEDS.map((b) => pushed(b.modules()));
    expect(real!.moved).toBe(true);
    expect(stub!.moved).toBe(false);
  });
});

/** The same on a fresh bed: a chest of `source` dropped by the knight, marked touched, and opened through the chests' door. */
function opened(modules: Modules, source: ChestSource): { opened: boolean; touched: boolean; listed: boolean; overlay: string | null; counted: number; told: number } {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const chest = f.modules.chests.drop(f.state, f.ctx, { x: at.x + OFF * BODY, y: at.y }, source);
  chest.touched = true;
  f.state.field.touchedChests.push(chest.id);
  const from = f.ctx.events.length;
  f.modules.chests.open(f.state, f.ctx, chest.id);
  return {
    opened: chest.opened, touched: chest.touched, listed: f.state.field.touchedChests.includes(chest.id), overlay: f.state.run.overlay?.kind ?? null,
    counted: f.state.stats.chests, told: f.ctx.events.slice(from).filter((event) => event.type === 'chestOpened').length,
  };
}

describe('chests.open: the stub beside the real chests', () => {
  for (const source of SOURCES) {
    it(`a touched chest of ${source}, opened: marked opened, no longer touched and off the touched list, on both`, () => {
      const [stub, real] = BEDS.map((b) => opened(b.modules(), source));
      expect({ opened: real!.opened, touched: real!.touched, listed: real!.listed }).toEqual({ opened: true, touched: false, listed: false });
      expect({ opened: stub!.opened, touched: stub!.touched, listed: stub!.listed }).toEqual({ opened: real!.opened, touched: real!.touched, listed: real!.listed });
    });

    it(`named, a chest of ${source} opened: the real chests lay the chest's overlay, count it and tell it once; the stub lays none, counts none and tells nothing`, () => {
      const [stub, real] = BEDS.map((b) => opened(b.modules(), source));
      expect({ overlay: real!.overlay, counted: real!.counted, told: real!.told }).toEqual({ overlay: 'chest', counted: ONE, told: ONE });
      expect({ overlay: stub!.overlay, counted: stub!.counted, told: stub!.told }).toEqual({ overlay: null, counted: NONE, told: NONE });
    });
  }
});

/** The same on a fresh bed: the level's first fight is due and the boss's warning is asked once. */
function warned(modules: Modules): { due: number | null; told: number[]; killed: number; done: boolean; held: string; fight: boolean } {
  const f = bed(modules);
  f.state.due.bossWarning = NONE;
  const from = f.ctx.events.length;
  f.modules.boss.warning(f.state, f.ctx);
  const since = f.ctx.events.slice(from);
  return {
    due: f.state.due.bossWarning,
    told: since.filter((event): event is Extract<SimEvent, { type: 'bossWarning' }> => event.type === 'bossWarning').map((event) => event.fight),
    killed: since.filter((event) => event.type === 'bossKilled').length,
    done: f.state.fightsDone.includes(NONE), held: f.state.clock.held, fight: f.state.boss !== null,
  };
}

describe('boss.warning: the stub beside the real boss', () => {
  it('a fight that is due: it is due no more and its warning is told once with its number, on both', () => {
    const [stub, real] = BEDS.map((b) => warned(b.modules()));
    expect({ due: real!.due, told: real!.told }).toEqual({ due: null, told: [NONE] });
    expect({ due: stub!.due, told: stub!.told }).toEqual({ due: real!.due, told: real!.told });
  });

  it('named, what stands after the warning is asked: the real boss holds a fight and parks the clock on the warning; the stub holds none, and the fight is killed and done at once', () => {
    const [stub, real] = BEDS.map((b) => warned(b.modules()));
    expect({ fight: real!.fight, held: real!.held, killed: real!.killed, done: real!.done }).toEqual({ fight: true, held: 'warning', killed: NONE, done: false });
    expect({ fight: stub!.fight, killed: stub!.killed, done: stub!.done }).toEqual({ fight: false, killed: ONE, done: true });
    expect(stub!.held).not.toBe('warning');
  });
});

/** The weapon the real knight holds at the start: the real modules lay it, the stub's lay none. */
function firstWeapon(): string {
  return bed(buildModules()).state.build.weapons[NONE]!.item;
}

/** The same on a fresh bed: the weapons held, whether the cards name `item` as a rank that may be given, and its rank before and after a grant of it. */
function ranked(modules: Modules, item: string): { held: number; named: boolean; names: number; before: number | null; after: number | null } {
  const f = bed(modules);
  const rank = (): number | null => f.state.build.weapons.find((slot) => slot.item === item)?.rank ?? null;
  const held = f.state.build.weapons.length;
  const legal = f.modules.cards.legalRanks(f.state, f.ctx);
  const before = rank();
  f.modules.cards.grant(f.state, f.ctx, item);
  return { held, named: legal.includes(item), names: legal.length, before, after: rank() };
}

describe('cards.legalRanks and cards.grant: the stub beside the real cards', () => {
  it('named, the start: the real knight holds a weapon and the real cards name it as a rank that may be given; the stub\'s knight holds none and the stub names none', () => {
    const [stub, real] = BEDS.map((b) => ranked(b.modules(), firstWeapon()));
    expect(real!.held).toBeGreaterThan(NONE);
    expect(real!.named).toBe(true);
    expect({ held: stub!.held, named: stub!.named, names: stub!.names }).toEqual({ held: NONE, named: false, names: NONE });
  });

  it('named, a rank of that weapon granted: the real cards raise it by one; on the stub nothing is laid in the build', () => {
    const [stub, real] = BEDS.map((b) => ranked(b.modules(), firstWeapon()));
    expect(real!.after! - real!.before!).toBe(ONE);
    expect({ before: stub!.before, after: stub!.after }).toEqual({ before: null, after: null });
  });
});

/**
 * `resumed` (src/sim/contract/modules.ts, Resumable; the row O158): the door of a take-up from the store.
 * The loop's `resumeRide` reads it guarded and passes over a module without it: the stub lays nothing anew.
 */
const NOT_TAKEN_UP = 'the loop\'s resumeRide reads it guarded: the stub lays nothing anew at a take-up, every word stands as saved (src/sim/contract/modules.ts, Resumable.resumed; the row O158)';

/**
 * The doors a real module holds and the stub does not, each with what its caller sees on the stub. A door
 * read guarded (`modules.x.door?.(...)`) is silent where it is absent: the caller rides its "none" side
 * alone, and a fault on the other side is green on the stub.
 */
const ABSENT: Readonly<Record<keyof Modules, Readonly<Record<string, string>>>> = {
  rider: {
    settleCamera: 'the loop calls it in the settling: on the stub the camera stands',
    shoveWay: 'the boss\'s way-out check: on the stub no way is told (tests/sim/boss/helpers.ts lays the real one over it)',
    wayOut: 'a hand that asks the knight\'s way out goes on as before the door was there',
    tellWayOut: 'no count of the ways out is kept',
    carryFree: 'the asker takes every place as free (THE READ, R1)',
    carry: 'no carry is made: a test of a carry lays the real rider (THE READ, R1)',
    resumed: NOT_TAKEN_UP,
  },
  field: {
    solidsWindow: 'the loop calls it for the view: the stub lays no solid',
    solidsNear: 'a reader finds no solid near (THE READ, F5)',
    gatesNear: 'a reader finds no gate near (THE READ, F5)',
    freePlace: 'the asker keeps the place it asked: a thing is laid in a solid unseen (THE READ, F5)',
    freePlaceAlong: 'the asker keeps the place it asked (THE READ, F5)',
    walls: 'the field\'s own, no door of the contract: its tests read it',
    bounds: 'the field\'s own, no door of the contract: its tests read it',
    gates: 'the field\'s own, no door of the contract: its tests read it',
    resumed: NOT_TAKEN_UP,
  },
  weapons: {
    endDots: 'the lords\' gate ends no Bleed and no Burn on the stub (THE READ, W1)',
    rot: 'the field asks it for the Powder Keg\'s hit alone: on the stub the asker rides its own stand-in, no Rot on any body (src/sim/contract/modules.ts, WeaponsModule.rot; the row O2883)',
    shapeHits: 'a reader of a weapon\'s shape takes its own reading of which shape is a box',
    resumed: NOT_TAKEN_UP,
  },
  enemies: {
    promisedBirths: 'the director counts no promised birth',
    pushShare: 'the weapons\' frame takes its own share of a push',
    landRuleAim: 'no land rule has a say: the boss rides "no rule stands" alone (THE READ, E4)',
    landRuleStart: 'no land rule has a say (THE READ, E4)',
    landRuleCarry: 'no land rule has a say (THE READ, E4)',
    landRuleEnded: 'no land rule has a say (THE READ, E4)',
    landRuleCalled: 'no land rule has a say (THE READ, E4): the boss tells it of a giant\'s helpers where the door is there, and tells no one where it is not (src/sim/contract/modules.ts, EnemiesModule.landRuleCalled; the row O2391)',
    toldBlows: 'no body of the stub tells a blow: absent is an empty list (src/sim/contract/modules.ts, EnemiesModule.toldBlows; tests/sim/contract/enemies-told-blows.test.ts holds it)',
    resumed: NOT_TAKEN_UP,
  },
  director: {
    resumed: NOT_TAKEN_UP,
  },
  boss: {
    committed: 'the fight says nothing on the stub: `committedNow` of state.ts reads the hazards alone (src/sim/contract/modules.ts, BossModule.committed; the lead\'s rulings ct77 and ct81)',
    resumed: NOT_TAKEN_UP,
  },
  cards: {},
  chests: {},
};

/** The names of the doors of a module: its keys that are functions. */
/**
 * The doors the stub holds and a real module does not hold YET, each with who owes it: a word laid in the
 * contract ahead of its builder. A row comes out in the head that follows the builder's (it does no harm
 * while it stands: the clause asks only that no other door of the stub is missing from the real module).
 */
const OWED: Readonly<Partial<Record<keyof Modules, Readonly<Record<string, string>>>>> = {
  boss: {
    falling: 'the bosses\' builder builds it over this head (his mail of Dec 11, 2026, 1:08 AM MT, on the lead\'s bb64; the keeper\'s row O3029): until then the real loop opens hands as it did',
  },
};

function doors(module: object): string[] {
  return Object.entries(module).filter(([, door]) => typeof door === 'function').map(([name]) => name).sort();
}

describe('the doors: the stub beside the real modules', () => {
  const stubs = stubModules();
  const reals = buildModules();
  const names = Object.keys(ABSENT) as (keyof Modules)[];

  it('the list names every module of the registry, and no other', () => {
    expect([...names].sort()).toEqual(Object.keys(reals).sort());
    expect(Object.keys(stubs).sort()).toEqual(Object.keys(reals).sort());
  });

  for (const name of names) {
    it(`${name}: every door of the real module that the stub does not hold is named here with its reason, and none is named that the stub holds`, () => {
      const held = doors(stubs[name]);
      const absent = doors(reals[name]).filter((door) => !held.includes(door));
      expect(Object.keys(ABSENT[name]).sort()).toEqual(absent);
      for (const reason of Object.values(ABSENT[name])) expect(reason.length).toBeGreaterThan(NONE);
    });

    it(`${name}: every door of the stub is a door of the real module`, () => {
      const real = doors(reals[name]);
      expect(doors(stubs[name]).filter((door) => !real.includes(door) && OWED[name]?.[door] === undefined)).toEqual([]);
    });
  }
});
