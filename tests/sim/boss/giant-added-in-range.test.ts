// A GIANT TELLS ITS ADDED MOVE AT A RIDER WHO STANDS IN ITS RANGE: every giant of the data (the keeper's row
// O2430: "a ride with the rider in range, and the test that a giant's own move is told there").
//
// THE PLAN: game-plan/ENEMIES-bosses.md, the giants' table (l.610 to l.613: each giant's inherited move and
// its added attack) and the four cards: G1, Warcry Rally (l.627 "When: any range"); G2, Pounce Chain (l.637
// "When: the rider is 2 to 6 L away."); G3, Wall Breaker (l.648 "When: the rider is 3 L or more away."); G4,
// Bulwark Slam (l.658 "the rider is within 4 L"). The manager's addendum 010, rule 4: "On the first tick of
// that place the added attack starts if its card's When holds. If it does not, the giant's inherited move is
// told in that place"; rule 6: "A When's range is measured from the giant's middle to the rider's middle";
// addendum 011, rule 3: too far, the place is a slot in which the giant walks at the rider and tries on.
//
// THE FINDING THIS FILE ANSWERS (STATED by the land teams, their rides of Dec 9, 2026): in the rides of the
// riders' kept-alive test rider a giant told its inherited move in the added move's place and never the added
// move (Land 5's mail of 4:15 PM MT: the Giant Snow Stalker 5 Cut-ins and no Pounce Chain, the Giant Glacial
// Ram 9 Rams and no Wall Breaker; Land 8's of 4:39 PM MT: the Giant Brazen Eye-Wheel, the rider 1.73 to
// 1.90 L away; the Giant Dawn Lancer, 2.21 to 2.29 L). Land 8 named the cause: that rider stood nearer than
// the move's range at every such place. Land 5 held its two giants in range by a test of its own
// (tests/lands/la5/giants-added-move.test.ts at 43b333f9 on agent/land-5). This file holds every giant.
//
// HELD WITH EVERY `npm test`:
//  1. THE FRAME, EVERY GIANT FIGHT OF THE DATA (the boss's fixture; the stub of the rider is put where he is
//     to stand on every tick, on the ring's middle side of the giant): at each distance of the added move's
//     When that is asked (its near end, its middle, its far end; for a When with no far end the near end and
//     the ring's own radius; for "any range" half the ring's radius) the added move is told ONCE in the
//     first loop and ONCE in the second, at the loop's last place.
//  2. ONE RIDE ON THE REAL LOOP: the first fight of the data whose added move has a range, the bed's first
//     seed, ridden from the level's first step on every real module by the bed's every-tick rider
//     (tests/sim/integration/bed.ts, EveryTickRider: a kiter), with no switch of a test: no clock is set, no
//     health is filled, no body is placed. The ride comes to the fight, the giant tells its added move, and
//     on the step its first mark stands the rider is in the range of the card's When. The ride ends there.
//
// THE MEASURE (GIANT_RANGE_RIDES=1; many minutes): the same ride for EVERY fight of the data whose added
// move has a range, on each seed of the bed. One line a ride is printed (`READING ...`). Where the bed's
// rider, who carries no upgrade, died before the fight began, the level is ridden once more from the
// all-upgrades rider's start (bots/riders.ts, riderStart) and that ride is held. A ride that dies before the
// fight from both starts is said NOT RIDDEN and holds nothing; the measure's last clause holds that every
// fight was come to on one seed of the bed at least.
//
// No number of the game is typed: the fights are found in the data by their giant, the ranges are read from
// the kit's cards by name (apart from the module's own read, src/sim/boss/kit.ts), the cards' names are the
// kit's, the cap of a ride's steps is the bed's rule (twice the level's length).
import { describe, expect, it, vi } from 'vitest';
import { riderStart } from '../../../bots/riders';
import { kitCardNumber, kitNumber, levels } from '../../../src/data/index';
import { GIANTS, giantOf, kitOf } from '../../../src/sim/boss/kit';
import type { GiantOf } from '../../../src/sim/boss/kit';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limits for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own; "at least 240,000 for a test that rides the real loop"). No number of
 * the game.
 */
const FIXTURE_TEST_MS = 60_000;
const RIDE_MS = 240_000;
/** A place that may ride a level twice (`held`). */
const TWO_RIDES_MS = 2 * RIDE_MS;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The measure is asked for by GIANT_RANGE_RIDES=1. */
const ASKED = process.env['GIANT_RANGE_RIDES'] === '1';

/** A giant's fight of the data: its level, its place in the level's list, its land, the regular it is made of, its card's name. */
interface Where { level: LevelId; fight: number; land: number; of: GiantOf; card: string }

/** Every giant's fight of the data, in the data's order. */
function giantFights(): Where[] {
  const out: Where[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        if (x.giantOf === undefined) return;
        const of = giantOf(x);
        if (of === null) throw new Error(`the data names a giant made of "${x.giantOf.join(', ')}", which is not built`);
        out.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number, of, card: x.cardName ?? x.who });
      });
    }
  }
  return out;
}

const FIGHTS = giantFights();

/** The added attack of a giant, by the frame's code name (ENEMIES-bosses.md l.610 to l.613, the table's third column). */
const ADDED: Record<GiantOf, 'warcry' | 'pounce' | 'wallbreaker' | 'bulwark'> = { Swarmer: 'warcry', 'Pack Flanker': 'pounce', Charger: 'wallbreaker', Heavy: 'bulwark' };

/** The near end and the far end of an added move's When, middle to middle; null where the card names none. */
function whenOf(of: GiantOf): { from: number | null; to: number | null } {
  if (of === 'Pack Flanker') return { from: kitCardNumber('G2', 'When', 'from_L'), to: kitCardNumber('G2', 'When', 'to_L') };
  if (of === 'Charger') return { from: kitNumber('G3', 'When', 'from_L'), to: null };
  if (of === 'Heavy') return { from: null, to: kitCardNumber('G4', 'When', 'within_L') };
  return { from: null, to: null };
}

/** True where a distance holds the When. */
function holds(of: GiantOf, away: number): boolean {
  const w = whenOf(of);
  return (w.from === null || away >= w.from) && (w.to === null || away <= w.to);
}

/** The When in words, for a line. */
function whenWords(of: GiantOf): string {
  const w = whenOf(of);
  return w.from !== null && w.to !== null ? `${w.from} to ${w.to} L` : w.from !== null ? `${w.from} L or more` : w.to !== null ? `within ${w.to} L` : 'any range';
}

/** The distances a When is asked at in the fixture, each with its name: inside the When, a rounding off its ends. */
function distances(of: GiantOf): [string, (f: BossFixture) => number][] {
  const w = whenOf(of);
  const half = (f: BossFixture): number => f.state.boss!.ring!.r / 2;
  if (w.from !== null && w.to !== null) return [['the near end', () => w.from! + NEAR], ['the middle', () => (w.from! + w.to!) / 2], ['the far end', () => w.to! - NEAR]];
  if (w.from !== null) return [['the near end', () => w.from! + NEAR], ['the ring\'s radius away', (f) => f.state.boss!.ring!.r]];
  if (w.to !== null) return [['the far end', () => w.to! - NEAR], ['half the far end', () => w.to! / 2]];
  return [['half the ring\'s radius away', half]];
}

/** The way from the giant to the ring's middle; along x where it stands on it. */
function inward(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  return Math.hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

describe('every giant of the data tells its added move at a rider held in its range, once a loop (the frame; ENEMIES-bosses.md l.610 to l.613, l.627, l.637, l.648, l.658)', () => {
  it('the data holds giants of every kind that is built', () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    expect([...new Set(FIGHTS.map((x) => x.of))].sort()).toEqual([...GIANTS].sort());
  });

  /** The loops that are asked: the first, whose tells are longer, and the one after it. */
  const LOOPS = [0, 1];

  for (const where of FIGHTS) {
    for (const [name, away] of distances(where.of)) {
      it(`${where.level}, fight ${where.fight}, the ${where.card} (of the ${where.of}), the rider at ${name} of "${whenWords(where.of)}": the added move is told once in each of the first two loops`, () => {
        const f = bossFixture({ level: where.level });
        enter(f, where.fight);
        expect(own(f).kind).toBe('giant');
        expect(own(f).giant).toBe(where.of);
        const added = ADDED[where.of];
        const told = LOOPS.map(() => 0);
        /** The distances the rider stood at as each tell of the added move began. */
        const stood: number[] = [];
        const limit = f.ctx.ticks(f.data.number('level_length_s'));
        let was = '';
        for (let i = 0; i < limit && own(f).loop < LOOPS.length; i++) {
          const giant = bossBody(f);
          rideTo(f, at(giant.pos, inward(f), away(f)));
          const before = Math.hypot(giant.pos.x - f.state.rider.pos.x, giant.pos.y - f.state.rider.pos.y);
          tick(f);
          const o = own(f);
          const key = `${o.loop}/${o.phase}/${o.attack}`;
          if (key !== was && o.loop < LOOPS.length && o.phase === 'tell' && o.attack === added) {
            told[o.loop]! += 1;
            stood.push(before);
          }
          was = key;
        }
        expect(own(f).loop).toBe(LOOPS.length);
        expect(told).toEqual(LOOPS.map(() => 1));
        // He stood in the card's When as each of them began.
        for (const d of stood) expect(holds(where.of, d), `the rider stood ${d} L away; the When is ${whenWords(where.of)}`).toBe(true);
      });
    }
  }
});

/** What a ride on the real loop came to. */
interface Ridden {
  /** The tick the fight began; below nothing where the ride never came to it. */
  fought: number;
  /** The rider's distance from the giant, middle to middle, on the step the first mark of the added move stood; null with none. */
  away: number | null;
  /** The giant was killed before it told the move. */
  killed: boolean;
  tick: number;
  end: string;
}

/** The fight never began. */
const NEVER = -1;

/** The starts a ride is made from: the bed's own, and the all-upgrades rider's (bots/riders.ts, riderStart; the rider of the stored rides named `all`). */
type From = 'the bed\'s start' | 'the all-upgrades rider\'s start';
const FROMS: readonly From[] = ['the bed\'s start', 'the all-upgrades rider\'s start'];

/**
 * A level ridden from its first step on every real module by the bed's every-tick rider, to the step the
 * first mark of the giant's added move stands in the fight, or the fight's end, or the run's, or the bed's
 * cap of steps. Nothing of the state is written by the test.
 */
function ride(where: Where, seed: number, from: From): Ridden {
  const begin = from === FROMS[0] ? { ...start, level: where.level, firstRun: false } : riderStart('all', { level: where.level, view: start.view, modelWay: false, data });
  const sim = createSim(begin, seed, 'computer', buildModules());
  const state = sim.state;
  const rider = new EveryTickRider(seed);
  const giant = kitOf(sim.data, where.land).giant;
  const name = giant[ADDED[where.of]].name;
  let fought = NEVER;
  let away: number | null = null;
  let killed = false;
  const cap = 2 * ticksOf(sim.data.level(where.level).lengthS);
  for (let steps = 0; steps < cap && state.run.end === null && !killed && away === null; steps++) {
    const events = sim.step(rider.inputs(state)).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) killed = true;
    const fight = state.boss;
    if (fight === null || fight.fight !== where.fight) continue;
    if (fight.stage === 'fight' && fought === NEVER) fought = state.clock.tick;
    const body = state.enemies.find((e) => e.id === fight.enemyId);
    if (!body) continue;
    if (state.hazards.some((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && h.attack === name)) {
      away = Math.hypot(body.pos.x - state.rider.pos.x, body.pos.y - state.rider.pos.y);
    }
  }
  return { fought, away, killed, tick: state.clock.tick, end: JSON.stringify(state.run.end) };
}

/**
 * A ride is held: it came to the fight, the added move was told, the rider in the range of its When. The
 * bed's start is ridden first; where its rider died before the fight began (the bed's rider is no player's
 * and carries no upgrade), the level is ridden once more from the all-upgrades rider's start, and that ride
 * is the one held. Each ride prints its line. `unmet`: what a fight that neither ride came to is: a fault
 * of the test, or no ride of the giant (false is answered, and nothing is held of it).
 */
function held(where: Where, seed: number, unmet: 'a fault' | 'no ride'): boolean {
  let r = ride(where, seed, FROMS[0]!);
  said(where, seed, FROMS[0]!, r);
  if (r.fought === NEVER) {
    r = ride(where, seed, FROMS[1]!);
    said(where, seed, FROMS[1]!, r);
  }
  if (r.fought === NEVER && unmet === 'no ride') return false;
  expect(r.fought, `the ride never came to the fight; it ended ${r.end} at tick ${r.tick}`).toBeGreaterThan(NEVER);
  expect(r.away, `no mark of the added move stood in the fight; the ride ended ${r.end} at tick ${r.tick}, the giant ${r.killed ? 'killed' : 'alive'}`).not.toBeNull();
  expect(holds(where.of, r.away!), `the rider stood ${r.away} L from the giant; the When is ${whenWords(where.of)}`).toBe(true);
  return true;
}

/** A ride's line. */
function said(where: Where, seed: number, from: From, r: Ridden): void {
  const added = ADDED[where.of];
  console.log(`READING ${where.level}, fight ${where.fight}, the ${where.card} (of the ${where.of}), seed ${seed}, ${from}: `
    + (r.fought === NEVER ? `the ride never came to the fight; it ended ${r.end} at tick ${r.tick}`
      : r.away === null ? `no mark of ${added} stood; the fight began at tick ${r.fought}, the ride ended ${r.end} at tick ${r.tick}, the giant ${r.killed ? 'killed' : 'alive'}`
        : `${added} first told at tick ${r.tick}, ${r.tick - r.fought} ticks into the fight, the rider ${r.away} L away (When: ${whenWords(where.of)})`));
}

/** The fights whose added move has a range: a near end or a far end. */
const RANGED = FIGHTS.filter((x) => whenOf(x.of).from !== null || whenOf(x.of).to !== null);

describe('ONE RIDE on the real loop: the first fight of the data whose added move has a range, the bed\'s first seed', () => {
  it('the ride comes to the fight, the giant tells its added move, and the rider stands in the range of its When on that step', () => {
    expect(RANGED.length).toBeGreaterThan(0);
    expect(held(RANGED[0]!, BED_SEEDS[0], 'a fault')).toBe(true);
  }, TWO_RIDES_MS);
});

describe.runIf(ASKED)('MEASURE (GIANT_RANGE_RIDES=1): every fight of the data whose added move has a range, each seed of the bed, on the real loop', () => {
  /** The rides that came to their fight, by the fight. */
  const met = new Map<Where, number>();
  for (const where of RANGED) {
    it.each(BED_SEEDS)(`${where.level}, fight ${where.fight}, the ${where.card} (of the ${where.of}), seed %i: where a ride comes to the fight, its added move is told, the rider in the range of its When`, (seed) => {
      if (held(where, seed, 'no ride')) met.set(where, (met.get(where) ?? 0) + 1);
      else console.log(`READING ${where.level}, fight ${where.fight}, seed ${seed}: NOT RIDDEN, the rider died before the fight from both starts; nothing is held of this ride`);
    }, TWO_RIDES_MS);
  }

  it('every such fight was come to on a seed of the bed at least, and the count of the rides is said', () => {
    const rides = RANGED.length * BED_SEEDS.length;
    const came = [...met.values()].reduce((a, b) => a + b, 0);
    console.log(`READING the measure: ${RANGED.length} fights, ${rides} rides asked, ${came} came to their fight and told the added move in range, ${rides - came} not ridden`);
    for (const where of RANGED) expect(met.get(where) ?? 0, `${where.level}, fight ${where.fight}: no ride came to it`).toBeGreaterThan(0);
  });
});
