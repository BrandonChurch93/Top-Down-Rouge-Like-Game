// The warning's clearing and what outlives a body (game-plan/ENEMIES-bosses.md l.60, "At 1.0 s: the field
// clears"; l.72, "Enemy shots and harmful ground marks still on screen vanish, and marks not yet released are
// dropped"; ENEMIES-behaviours.md l.269, "Shooter death does not cancel a warned released glob or a warned
// pool. A boss boundary cancels both"). The three that outlive their body's leaving (MEASURED Dec 3, 2026,
// 10:39 PM MT): the Venom Toad's loosed glob with its pool, the Lingering Bile ring, the Cinder Fall pulse.
// Every number is read from the data: the warning's length (a setting), the clearing's moment (the plan's
// prose), the cards' measures.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { BossFight, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { BILE_CARRIERS, BILE_CLAIM, BILE_POOL, PULSE, bileMeasures, cinderMeasures, claimBile, leaveBile, CINDER_CARRIERS } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { makeFixture } from '../../../src/sim/contract/index';
import { boss } from '../../../src/sim/boss/index';
import { enemies } from '../../../src/sim/enemies/index';
import { makeBed } from './driver';
import type { Bed } from './driver';

const BOLT = 'Single Bolt, Skirmisher';
const ACID = 'Acid Glob and Puddle, LA3 Venom Toad';
const SHOT = 'skirmisher.shot';
const RESERVE = 'skirmisher.reserve';
const POOL = 'skirmisher.pool';
const TOAD_HANDS = [SHOT, RESERVE, POOL];

const of = (bed: Bed, hands: readonly string[]): Hazard[] => bed.state.hazards.filter((h) => hands.includes(h.own['hand'] as string) && h.phase !== 'spent');
const kill = (bed: Bed, e: Enemy): void => bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
const near = (bed: Bed, d: number): Vec => ({ x: bed.state.rider.pos.x + d, y: bed.state.rider.pos.y });

/** A middle boss's warning that begins on this tick, as the boss writes it; the tick its field clears. */
function warn(bed: Bed, more: Partial<BossFight> = {}): number {
  const tick = bed.state.clock.tick;
  bed.state.boss = {
    fight: 0, last: false, card: '', enemyId: -1, stage: 'warning', warningUntil: tick + bed.ctx.ticks(settingNumber('boss_warning_s')),
    ring: null, open: false, openUntil: 0, own: {}, ...more,
  };
  return tick + bed.ctx.ticks(proseNumber('boss_warning_field_clears_at_s'));
}

/** One tick as the loop orders it at the clearing: the enemies' move, the boss's (the doubles' `clear`), the clean-up. */
function tick(bed: Bed, clear: () => void = () => undefined): void {
  bed.state.clock.tick += 1;
  bed.ctx.modules.enemies.move(bed.state, bed.ctx);
  clear();
  bed.ctx.modules.enemies.cleanUp(bed.state, bed.ctx);
  bed.events.push(...bed.ctx.takeEvents());
}

/** The boss's own clearing of the bodies: each ordinary one leaves, as src/sim/boss/index.ts clearField asks. */
function takeBodies(bed: Bed): void {
  for (const e of [...bed.state.enemies]) if (!e.gone) bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'clearedOnScreen');
}

/** A warning begun and ridden to the last ticks before its clearing: what a test lays then is in its tell at it. */
function warned(bed: Bed, more: Partial<BossFight> = {}): number {
  const clearAt = warn(bed, more);
  while (bed.state.clock.tick < clearAt - bed.ctx.ticks(proseNumber('boss_warning_field_clears_at_s')) / 2) tick(bed);
  return clearAt;
}

/** Ridden to the tick before the clearing, the three still there; then the clearing's tick. */
function toClearing(bed: Bed, clearAt: number, still: () => number): void {
  while (bed.state.clock.tick < clearAt - 1) tick(bed);
  expect(still(), 'before the clearing it stands').toBeGreaterThan(0);
  tick(bed, () => takeBodies(bed));
}

/** A Venom Toad that has loosed its glob; `atTell` is called on the first tick of its wind-up. */
function toad(bed: Bed, atTell: () => void = () => undefined): Enemy {
  const e = bed.put(bodyId(bed.data, 'LA3', 'Venom Toad'), 'regular', near(bed, (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2));
  const most = bed.ctx.ticks(num(BOLT, 'tell_s')) * 4;
  for (let n = 0; n < most && keysOf(e).st !== 'tell'; n++) bed.step();
  expect(keysOf(e).st, 'the Toad winds up').toBe('tell');
  atTell();
  for (let n = 0; n < most && of(bed, [SHOT]).length === 0; n++) bed.step();
  expect(of(bed, [SHOT]).length, 'the glob is loosed').toBe(1);
  return e;
}

/** A Marsh Leech's warned Lingering Bile ring, laid where it stands. */
function bile(bed: Bed): Hazard {
  const e = bed.put(bodyId(bed.data, 'LA3', BILE_CARRIERS[0]!), 'regular', near(bed, bileMeasures().radius * 4));
  expect(claimBile(bed.state, bed.ctx, e)).not.toBeNull();
  const ring = leaveBile(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { ...e.pos }, 0, false);
  expect(ring, 'the ring is warned').not.toBeNull();
  return ring!;
}

/** A Cinder Fall pulse in its tell, left by a carrier killed where it stood. */
function cinder(bed: Bed): Hazard {
  const e = bed.put(bodyId(bed.data, 'LA6', CINDER_CARRIERS[0]!), 'regular', near(bed, -cinderMeasures().radius * 4));
  kill(bed, e);
  const pulse = bed.state.hazards.find((h) => h.own['hand'] === PULSE && h.ownerId === e.id);
  expect(pulse, 'the pulse is warned').toBeDefined();
  return pulse!;
}

describe('the warning\'s clearing drops what outlives its body (ENEMIES-bosses.md l.72)', () => {
  it('the Toad\'s glob in flight and its reservation go on the clearing\'s tick: no pool comes after, and the glob says no end', () => {
    const bed = makeBed();
    // The warning begins as the Toad winds up: its wind-up is shorter than the wait for the clearing, and its
    // glob's flight carries past it.
    let clearAt = 0;
    toad(bed, () => { clearAt = warn(bed); });
    expect(bed.state.clock.tick).toBeLessThan(clearAt);
    bed.events.length = 0;
    toClearing(bed, clearAt, () => of(bed, [SHOT]).length);
    expect(bed.state.clock.tick).toBe(clearAt);
    expect(bed.state.hazards.filter((h) => TOAD_HANDS.includes(h.own['hand'] as string))).toEqual([]);
    // Through the glob's flight, the pool's tell and its live window: nothing of the Toad's comes back.
    const through = bed.ctx.ticks(num(BOLT, 'shotTravel_s') + num(ACID, 'poolTell_s') + num(ACID, 'poolLive_s'));
    for (let n = 0; n < through; n++) {
      tick(bed);
      // No pool and no site of one at rest: the reservation went with the glob.
      expect(bed.state.hazards).toEqual([]);
    }
    expect(bed.events.filter((ev) => ev.type === 'hazardEnded')).toEqual([]);
  });

  it('the Toad\'s warned pool goes, its Toad long fallen (ENEMIES-behaviours.md l.269, "A boss boundary cancels both")', () => {
    const bed = makeBed();
    const e = toad(bed);
    kill(bed, e);
    for (let n = 0; n < bed.ctx.ticks(num(BOLT, 'shotTravel_s')) * 2 && of(bed, [POOL]).length === 0; n++) bed.step();
    expect(of(bed, [POOL]).map((h) => h.phase), 'the pool is warned').toEqual(['tell']);
    const clearAt = warn(bed);
    // The pool's window carries past the clearing: it would hurt after it.
    expect(of(bed, [POOL])[0]!.endAt).toBeGreaterThan(clearAt);
    toClearing(bed, clearAt, () => of(bed, [POOL]).length);
    expect(bed.state.hazards.filter((h) => TOAD_HANDS.includes(h.own['hand'] as string))).toEqual([]);
  });

  it('a warned Lingering Bile ring goes', () => {
    const bed = makeBed();
    const clearAt = warned(bed);
    const ring = bile(bed);
    expect(ring.endAt).toBeGreaterThan(clearAt);
    toClearing(bed, clearAt, () => of(bed, [BILE_POOL]).length);
    expect(bed.state.hazards.filter((h) => h.own['hand'] === BILE_POOL)).toEqual([]);
  });

  it('a claim of a Lingering Bile deposit goes with the field: no deposit is owed past the boundary', () => {
    const bed = makeBed();
    const clearAt = warned(bed);
    const e = bed.put(bodyId(bed.data, 'LA3', BILE_CARRIERS[0]!), 'regular', near(bed, bileMeasures().radius * 4));
    // The Leech is held where it stands: a claim it made in an attack of its own would end with that attack.
    e.slowMult = 0;
    expect(claimBile(bed.state, bed.ctx, e)).not.toBeNull();
    while (bed.state.clock.tick < clearAt - 1) tick(bed);
    expect(of(bed, [BILE_CLAIM]).length).toBe(1);
    // A claim goes with its body; here the body is one the clearing does not take (an elite that stands).
    tick(bed);
    expect(e.gone).toBe(false);
    expect(of(bed, [BILE_CLAIM])).toEqual([]);
  });

  it('a Cinder Fall pulse in its tell goes and never strikes', () => {
    const bed = makeBed();
    const clearAt = warned(bed);
    const pulse = cinder(bed);
    expect(pulse.liveAt).toBeGreaterThan(clearAt);
    toClearing(bed, clearAt, () => of(bed, [PULSE]).length);
    expect(bed.state.hazards.filter((h) => h.own['hand'] === PULSE)).toEqual([]);
  });

  it('a Splitter\'s brood that has not risen goes: no child rises into the warning or the fight (ENEMIES-behaviours.md l.697)', () => {
    const births = (b: Bed): Hazard[] => b.state.hazards.filter((h) => h.own['hand'] === 'splitter.birth' || h.own['hand'] === 'splitter.seed');
    for (const [form, cleared] of [['regular', true], ['regular', false], ['elite', true], ['elite', false]] as const) {
      const bed = makeBed();
      const clearAt = warned(bed);
      const e = bed.put(bodyId(bed.data, 'LA2', 'Bramble Pod'), form, near(bed, bileMeasures().radius * 4));
      kill(bed, e);
      expect(births(bed).length, 'the brood is laid').toBeGreaterThan(0);
      // An elite's second group waits at its corpse (the Backlog Brood's wait).
      expect(births(bed).some((h) => h.own['hand'] === 'splitter.seed'), form).toBe(form === 'elite');
      // The last of its circles would bear its child after the clearing.
      const last = Math.max(...births(bed).map((h) => h.endAt));
      expect(last).toBeGreaterThan(clearAt);
      // With no boss at all the brood rises: the ride's other half, so that the first proves something.
      if (!cleared) bed.state.boss = null;
      bed.events.length = 0;
      while (bed.state.clock.tick < clearAt) tick(bed);
      if (cleared) expect(births(bed)).toEqual([]);
      while (bed.state.clock.tick <= last) tick(bed);
      const born = bed.events.filter((ev) => ev.type === 'enemySpawned').length;
      if (cleared) expect(born).toBe(0);
      else expect(born).toBeGreaterThan(0);
    }
  });

  it('a Sapper\'s blast that goes live on the clearing\'s tick is spent in that move, and a dead Sapper\'s pop goes (ENEMIES-behaviours.md l.697)', () => {
    const LIT = 'Lit Fuse, Sapper';
    const blasts = (b: Bed): Hazard[] => b.state.hazards.filter((h) => h.own['hand'] === 'sapper.blast');
    const pops = (b: Bed): Hazard[] => b.state.hazards.filter((h) => h.own['hand'] === 'sapper.dead' && h.phase !== 'spent');
    const wait = (b: Bed): number => b.ctx.ticks(proseNumber('boss_warning_field_clears_at_s'));
    const bed = makeBed();
    const e = bed.put(bodyId(bed.data, 'LA1', 'Siege Sapper'), 'regular', near(bed, num(LIT, 'range_L') / 2));
    for (let n = 0; n < bed.ctx.ticks(num(LIT, 'tell_s')) && blasts(bed).length === 0; n++) bed.step();
    const [ring] = blasts(bed);
    expect(ring, 'the fuse is lit').toBeDefined();
    // The fuse burns longer than the wait for the clearing: the warning begins so that the two fall on one tick.
    expect(ring!.liveAt - bed.state.clock.tick).toBeGreaterThanOrEqual(wait(bed));
    while (bed.state.clock.tick < ring!.liveAt - wait(bed)) bed.step();
    const clearAt = warn(bed);
    expect(clearAt).toBe(ring!.liveAt);
    while (bed.state.clock.tick < clearAt - 1) tick(bed);
    expect(ring!.phase).toBe('tell');
    tick(bed, () => {
      expect(ring!.phase).toBe('spent');
      takeBodies(bed);
    });
    expect(e.gone).toBe(true);
    expect(blasts(bed)).toEqual([]);

    // A Sapper killed before the clearing leaves its pop, which waits with no body: it goes too.
    const late = makeBed();
    const clearLate = warned(late);
    const dead = late.put(bodyId(late.data, 'LA1', 'Siege Sapper'), 'regular', near(late, num(LIT, 'range_L') * 4));
    dead.slowMult = 0;
    while (late.state.clock.tick < clearLate - 1) tick(late);
    kill(late, dead);
    expect(pops(late).length, 'the pop is laid').toBe(1);
    expect(pops(late)[0]!.endAt).toBeGreaterThan(clearLate);
    tick(late);
    expect(late.state.clock.tick).toBe(clearLate);
    expect(pops(late)).toEqual([]);
  });

  it('neither mark hurts on the clearing\'s own tick: each is spent in the enemies\' move, before the boss takes the bodies', () => {
    const bed = makeBed();
    const clearAt = warned(bed);
    const marks = [bile(bed), cinder(bed)];
    while (bed.state.clock.tick < clearAt - 1) tick(bed);
    expect(marks.map((h) => h.phase)).toEqual(['tell', 'tell']);
    tick(bed, () => expect(marks.map((h) => h.phase)).toEqual(['spent', 'spent']));
  });

  it('a mark off the screen goes as one on it (the lead\'s reading of l.69 and l.72)', () => {
    const bed = makeBed();
    const clearAt = warned(bed);
    const marks = [bile(bed), cinder(bed)];
    for (const h of marks) if (h.shape.kind === 'circle') h.shape = { ...h.shape, x: bed.state.rider.pos.x + bed.state.view.w * 2 };
    toClearing(bed, clearAt, () => of(bed, [BILE_POOL, PULSE]).length);
    expect(of(bed, [BILE_POOL, PULSE])).toEqual([]);
  });

  // The contract's key of Dec 4, 2026 (BossFight.clearAt, agent/contract-t39; ENEMIES-bosses.md l.67): "Written by
  // the boss module where the fight is made, beside `warningUntil`, and never moved after ... Absent = not
  // told: the reader counts back as before." The cast stands until the key is in this tree's contract.
  it.each(['later', 'sooner'] as const)('where the fight tells the tick its field clears, the clearing is on that tick and not on the tick counted back from the warning\'s end (%s)', (when) => {
    const bed = makeBed();
    const part = Math.floor(bed.ctx.ticks(proseNumber('boss_warning_field_clears_at_s')) / 4);
    expect(part).toBeGreaterThan(1);
    const counted = warned(bed);
    const told = when === 'later' ? counted + part : counted - part;
    (bed.state.boss as BossFight & { clearAt?: number }).clearAt = told;
    const ring = bile(bed);
    expect(ring.endAt).toBeGreaterThan(Math.max(told, counted));
    while (bed.state.clock.tick < told - 1) tick(bed);
    expect(ring.phase, 'it stands on the tick before the tick told').not.toBe('spent');
    tick(bed, () => takeBodies(bed));
    expect(bed.state.clock.tick).toBe(told);
    expect(bed.state.hazards.filter((h) => h.own['hand'] === BILE_POOL)).toEqual([]);
  });

  it('nothing goes in a fight, or with no boss at all', () => {
    for (const stage of ['fight', null] as const) {
      const bed = makeBed();
      const clearAt = warned(bed);
      const marks = [bile(bed), cinder(bed)];
      if (stage === null) bed.state.boss = null;
      else bed.state.boss!.stage = stage;
      while (bed.state.clock.tick < clearAt + 1) tick(bed);
      expect(marks.map((h) => h.phase), String(stage)).toEqual(['tell', 'tell']);
    }
  });

  it('a lord\'s warning is not this clearing\'s: his body stands from its first tick, and his frame clears the field itself', () => {
    const bed = makeBed();
    const lord = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', near(bed, bed.state.view.w));
    lord.slowMult = 0;
    const clearAt = warned(bed, { enemyId: lord.id });
    const marks = [bile(bed), cinder(bed)];
    while (bed.state.clock.tick < clearAt + 1) tick(bed);
    expect(marks.map((h) => h.phase)).toEqual(['tell', 'tell']);
  });

  it('the tick is the boss\'s own: with the real boss, the marks stand on the tick before its `fieldCleared` and are spent in the move of that tick', () => {
    const f = makeFixture({ modules: { enemies, boss } });
    const bed = { ...f, calls: { drops: [], chests: [], bossHits: [] }, events: [], step: () => undefined, put: (body, form, pos) => enemies.spawn(f.state, f.ctx, { body, form, pos, hpMult: 1, hp: null, slot: -1 }) } as Bed;
    // Step 14 with the level's first warning due, as the loop asks it.
    f.state.due.bossWarning = 0;
    boss.warning(f.state, f.ctx);
    expect(f.state.boss?.stage).toBe('warning');
    expect(f.state.boss?.enemyId).toBe(-1);
    let marks: Hazard[] = [];
    let cleared = -1;
    const lay = f.state.clock.tick + f.ctx.ticks(proseNumber('boss_warning_field_clears_at_s')) / 2;
    // A limit of the test, no number of the game: the warning's whole length.
    const most = f.state.boss!.warningUntil;
    while (cleared < 0 && f.state.clock.tick < most) {
      if (f.state.clock.tick === Math.floor(lay)) marks = [bile(bed), cinder(bed)];
      const before = marks.map((h) => h.phase);
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      const inMove = marks.map((h) => h.phase);
      boss.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      if (f.ctx.takeEvents().some((ev) => ev.type === 'fieldCleared')) {
        cleared = f.state.clock.tick;
        expect(before).toEqual(['tell', 'tell']);
        expect(inMove).toEqual(['spent', 'spent']);
      } else if (marks.length > 0) expect(inMove).toEqual(['tell', 'tell']);
    }
    expect(cleared).toBeGreaterThan(Math.floor(lay));
  });
});
