// THE THREE BARRIERS ON THE STEP AFTER THE DEATH (the keeper's row O3542, its second part; the lead's
// kp125 (4); the boss builder's yes by path of Dec 13, 2026, 1:12 AM MT to this one new file, tests alone).
// game-plan/ENEMIES-bosses.md l.161: "When a boss dies, everything it made is cleared at once." The three
// Breakers that raise a thing a knight cannot ride through, each by its signature:
//   - the Bell-Diver Colossus's disk (src/sim/boss/breaker-la3.ts; boss-cards/LA3-blighted-mire.md);
//   - the Briar Boggart's stone (src/sim/boss/breaker-la7.ts; boss-cards/LA7-gloaming-glade.md);
//   - the Gold-Seam Titan's drums (src/sim/boss/breaker-la8.ts; boss-cards/LA8-gilded-barrows.md).
// Their own tests ask what stands at the END OF THE DEATH STEP (breaker-la3.test.ts "the disk leaves the
// field with the Colossus when it dies", and its like in breaker-la7.test.ts and breaker-la8.test.ts;
// barrier-id-real-field.test.ts on the real field). This file asks the step AFTER it, and each step on for as
// long as a Smash told on the death step would have taken to land: that the rules list no such barrier, the
// Breaker felled in the Smash's tell (nothing raised yet, and nothing may come of the mark it left), in its
// strike, and in its recovery (the barrier standing). First on the boss's fixture, then in the real loop on
// the real field, where the field's own step runs after the death.
// No number of the game is typed: the fights are found in the data by role and land, every length is a
// setting or a value of the card, and a count that is looked for is nothing or one thing.
import { describe, expect, it, vi } from 'vitest';
import { bellsideSinkhole } from '../../../src/sim/boss/breaker-la3';
import { standingStone } from '../../../src/sim/boss/breaker-la7';
import { looseDrum } from '../../../src/sim/boss/breaker-la8';
import type { BossPhase } from '../../../src/sim/boss/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, BarrierWhat, Ctx, Modules, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { bossBody, bossFixture, enter, hit, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/**
 * THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
 * rule 1: at least 240,000 for a test that rides the real loop; the fixture's tests stand under the same).
 * No number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const SEED = BED_SEEDS[0];
const ROLE = 'Breaker';

/** One of the three: the land its signature names, the word of its barrier (types.ts, BARRIER_WHATS), and where the Smash is locked. */
type Sign = {
  name: string;
  land: number;
  what: BarrierWhat;
  /** Where the Breaker and the knight stand at the Smash's lock, by the fight's ring and the Smash's reach. */
  lockAt: (ring: Vec, reach: number) => { breaker: Vec; knight: Vec };
};

const SIGNS: Sign[] = [
  {
    name: 'LA3 Bellside Sinkhole, the Colossus\'s disk',
    land: bellsideSinkhole().land,
    what: 'disk',
    // As breaker-la3.test.ts, `offered`: the Smash's ring on the middle of the fight's ring, the Colossus west of it.
    lockAt: (ring, reach) => ({ breaker: { x: ring.x - reach, y: ring.y }, knight: { x: ring.x, y: ring.y } }),
  },
  {
    name: 'LA7 Standing Stone, the Boggart\'s stone',
    land: standingStone().land,
    what: 'stone',
    // As breaker-la7.test.ts, `smashLocked`: the Boggart on the middle of the ring, the knight on the Landing ring's middle.
    lockAt: (ring, reach) => ({ breaker: { x: ring.x, y: ring.y }, knight: { x: ring.x + reach, y: ring.y } }),
  },
  {
    name: 'LA8 Loose Drum, the Titan\'s drums',
    land: looseDrum().land,
    what: 'drum',
    // As breaker-la8.test.ts, `smashed`: the Titan on the middle of the ring, the knight on the Landing ring's middle.
    lockAt: (ring, reach) => ({ breaker: { x: ring.x, y: ring.y }, knight: { x: ring.x + reach, y: ring.y } }),
  },
];

/** Every barrier the field lists. */
function listed(state: State): Barrier[] {
  return state.field.barriers ?? [];
}

/** The barriers of a sign's word, and with them every barrier a boss owns: what the rules may not list after the death. */
function made(state: State, sign: Sign): Barrier[] {
  return listed(state).filter((b) => b.what === sign.what || b.owner === 'boss');
}

// ---------------------------------------------------------------------------------------------------
// On the boss's fixture

/** The Breaker of the sign's land in its ring: the first plain fight of it in the data. */
function breaker(sign: Sign): BossFixture {
  const where = fightOf(ROLE, false, sign.land);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  expect(own(f).kind).toBe('breaker');
  return f;
}

/** From the Breaker's middle to the middle of the Smash's ring (card B2). */
function reach(f: BossFixture): number {
  return f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
}

/** The Smash locked, the Breaker and the knight where the sign puts them: the first tick of its tell. */
function lockSmash(f: BossFixture, sign: Sign): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Smash');
  const ring = f.state.boss!.ring!;
  const place = sign.lockAt({ x: ring.x, y: ring.y }, reach(f));
  const b = bossBody(f);
  b.pos = { ...place.breaker };
  b.prev = { ...place.breaker };
  rideTo(f, place.knight);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
}

/**
 * The steps looked at after the death: as many as a Smash of the first loop takes from its lock to the end
 * of its strike (its tell, the first loop's extra, its strike), so a Smash told on the death step itself
 * would have landed inside them. Lengths of the settings and of card B2.
 */
function stepsAfter(f: BossFixture): number {
  const n = f.data.number;
  return f.ctx.ticks(n('breaker.smash.tell_s') + n('boss_first_loop_extra_tell_s') + planNumber('breaker.smash.strike_s'));
}

/** Fell the Breaker by one hit through the boss module's own door, heavier than all its health. */
function fell(f: BossFixture): void {
  const b = bossBody(f);
  expect(hit(f, b.hp + b.maxHp).killed).toBe(true);
}

/**
 * The Breaker felled in a phase of its Smash; what stood of its sign before the hit, at the end of the death
 * step, and at the end of each step after it.
 */
function felledIn(sign: Sign, phase: BossPhase): { before: number; atDeath: number; after: number[] } {
  const f = breaker(sign);
  lockSmash(f, sign);
  untilPhase(f, phase, 'smash');
  const before = made(f.state, sign).length;
  const steps = stepsAfter(f);
  fell(f);
  const atDeath = made(f.state, sign).length;
  const after: number[] = [];
  for (let i = 0; i < steps; i++) {
    tick(f);
    after.push(made(f.state, sign).length);
  }
  return { before, atDeath, after };
}

const NONE = [].length;
const ONE = [null].length;

describe('row O3542, second part, on the boss\'s fixture: the step after the death the rules list no barrier of the dead Breaker\'s (ENEMIES-bosses.md l.161)', () => {
  for (const sign of SIGNS) {
    it(`${sign.name}: felled in the Smash's recovery, the barrier standing; none is listed on the step after, nor on any step on`, () => {
      const seen = felledIn(sign, 'recovery');
      // It stood when the hit fell: the test asks of a barrier that was there.
      expect(seen.before).toBe(ONE);
      expect(seen.atDeath).toBe(NONE);
      expect(seen.after.length).toBeGreaterThan(NONE);
      // The step after the death step.
      expect(seen.after[0]).toBe(NONE);
      // And each step on, for a Smash's length.
      expect(seen.after.filter((count) => count !== NONE)).toEqual([]);
    });

    it(`${sign.name}: felled in the Smash's strike; none is listed on the step after, nor when the strike would have ended`, () => {
      const seen = felledIn(sign, 'strike');
      expect(seen.atDeath).toBe(NONE);
      expect(seen.after.length).toBeGreaterThan(NONE);
      expect(seen.after[0]).toBe(NONE);
      expect(seen.after.filter((count) => count !== NONE)).toEqual([]);
    });

    it(`${sign.name}: felled in the Smash's tell, its mark on the ground; none is listed on the step after, nor when the Smash would have landed`, () => {
      const seen = felledIn(sign, 'tell');
      // Nothing is raised by a tell.
      expect(seen.before).toBe(NONE);
      expect(seen.atDeath).toBe(NONE);
      expect(seen.after.length).toBeGreaterThan(NONE);
      expect(seen.after[0]).toBe(NONE);
      expect(seen.after.filter((count) => count !== NONE)).toEqual([]);
    });
  }
});

// ---------------------------------------------------------------------------------------------------
// In the real loop, on the real field

type Seen = {
  where: string;
  /** Every barrier of the Breaker's that was raised before its death, by id. */
  raised: number[];
  /** The tick it was felled; -1 if the ride ended before. */
  fell: number;
  /** What the rules listed of the sign at the end of the death step. */
  atDeath: number;
  /** And at the end of each step of the clock after it. */
  after: number[];
};

/**
 * The fight of the sign's Breaker in the real loop (buildModules, no stub), as barrier-id-real-field.test.ts
 * rides it: the bed's kiter rides, the knight's health is written full on every step, and the Breaker is
 * felled through the boss module's own door on the step after its first barrier stands. Then the loop goes
 * on for a Smash's first-loop tell, and what the rules list of the sign is read at the end of each step.
 */
function rideReal(sign: Sign): Seen {
  const where = fightOf(ROLE, false, sign.land);
  const row = data.level(where.level);
  const who = where.fight;
  const real = buildModules();
  let felling = false;
  const modules: Modules = {
    ...real,
    boss: {
      ...real.boss,
      move(state: State, ctx: Ctx) {
        real.boss.move(state, ctx);
        if (!felling) return;
        const fight = state.boss;
        const body = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
        if (body) real.boss.damage(state, ctx, body, { enemyId: body.id, amount: body.maxHp + body.maxHp, weapon: null, source: 'enemy', crit: false });
      },
    },
  };
  const sim = createSim({ ...start, level: where.level, firstRun: false }, SEED, 'computer', modules);
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - ONE;
  const rider = new EveryTickRider(SEED);
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS) / [null, null].length;
  // The steps looked at after the death: a Smash's tell of the first loop, lengths of the settings.
  const on = ticksOf(data.number('breaker.smash.tell_s') + data.number('boss_first_loop_extra_tell_s'));
  const seen: Seen = { where: where.level, raised: [], fell: -1, atDeath: -1, after: [] };
  let boss = -1;
  let ridden = NONE;
  for (let turns = NONE; state.run.end === null && ridden < cap && turns < cap * SIGNS.length; turns++) {
    state.rider.hp = state.rider.maxHp;
    const tickBefore = state.clock.tick;
    const events = sim.step(rider.inputs(state)).events;
    if (state.clock.tick === tickBefore) continue;
    ridden += ONE;
    if (seen.fell >= NONE) {
      seen.after.push(made(state, sign).length);
      if (seen.after.length >= on) break;
      continue;
    }
    const fight = state.boss;
    if (fight !== null && fight.fight === who) boss = fight.enemyId;
    for (const b of listed(state)) {
      if (b.owner === 'boss' && b.ownerId === boss && !seen.raised.includes(b.id)) seen.raised.push(b.id);
    }
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) {
      felling = false;
      seen.fell = state.clock.tick;
      seen.atDeath = made(state, sign).length;
      continue;
    }
    if (seen.raised.length >= ONE) felling = true;
  }
  return seen;
}

describe('row O3542, second part, in the real loop on the real field: a player would see no disk, stone or drum of a dead Breaker on the step after its death, nor after', () => {
  for (const sign of SIGNS) {
    it(`${sign.name}: raised, the Breaker felled while it stands, and none is listed on the step after nor on the steps on`, () => {
      const seen = rideReal(sign);
      console.log(`STEP AFTER THE DEATH, ${sign.name}, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.atDeath} listed at the end of that step, ${seen.after.filter((count) => count !== NONE).length} of the ${seen.after.length} steps after it listed one`);
      // A barrier of its own was raised, and it was felled while that stood.
      expect(seen.raised.length).toBe(ONE);
      expect(seen.fell).toBeGreaterThan(NONE);
      expect(seen.atDeath).toBe(NONE);
      expect(seen.after.length).toBeGreaterThan(NONE);
      // The step after the death step.
      expect(seen.after[0]).toBe(NONE);
      // And each step on.
      expect(seen.after.filter((count) => count !== NONE)).toEqual([]);
    });
  }
});
