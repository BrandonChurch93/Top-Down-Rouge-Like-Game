// THE SHARED WORDS ON THE REAL LOOP (OWED O433, O43, O44; the lead's yes of Dec 6, 2026, 10:05 PM MT: "the
// data stays where it lies; NO HASH MOVES"). src/sim/contract/director-words.ts holds the one reading of
// each word the enemies read in the director's own bag. Held here, on the real loop and the real modules:
// on every tick of a ride, at the two calls of the enemies (their walk and their clean-up), each reading
// says what the enemies' own line of today says of the same bag (the lines are copied here as they stand in
// src/sim/enemies/index.ts and hand.ts, so that their owner turns them into calls with no value moved);
// and a ride on modules that ask the readings at every call is the ride that asks none, at every checkpoint
// and at its end, with no fault of the bed (which asks directorWordsStray of every tick).
// What the ride meets is counted and not typed. It is the bed's kiter's ride of the first level from its
// start to the landing of its first ring and the least gap of two events on (ev_ring_first_s, ev_ring_warn_s,
// ev_min_gap_s), so it must meet a lesson's beat with its role and its first tell, a running warning's
// promise and a ring's gap, or a claim is empty; a stampede inside walls it cannot meet (the first level
// has no walls): that one is held by the fixtures of tests/sim/contract/director-words.test.ts.
// The first form of this file (6584e785) rode run_checkpoint_s with a steer held to the right, and met no
// lesson's beat: the first begins a minute in. The ride is lengthened here and its rider is the bed's own;
// no claim is taken out.
// THE SEEDS (row O3211 of work/OWED.md, Dec 11, 2026; floor reader 8's line: "seek through the bed's seeds
// until each is met"): what a ride meets on its way differs with the seed and with the view the data starts
// the run at (the bed's kiter is kept alive by no hand, and a ride that ends before the ring lands reads no
// gap). So the readings are asked on the bed's seeds in the bed's own order, a ride a seed, until each of
// the five things has been met in a ride of them; no fault of the bed and no differing reading are asked of
// EVERY ride so ridden, and each is set beside its own ride that asks none. A thing no seed of the bed
// meets is a red of this file, as before.
// No number is typed: the ride's length is three lengths of the plan, every count is of what the ride met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, crossingAt, lessonOf, promisedBodies, ringGapAt, ticksOf } from '../../../src/sim/index';
import type { Modules, State } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, bedRun } from './bed';
import type { BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** The ride's length in calls: to the landing of the level's first ring (its first time and its warning), and the least gap of two events on. */
const CALLS = ticksOf(settingNumber('ev_ring_first_s') + settingNumber('ev_ring_warn_s') + settingNumber('ev_min_gap_s'));
/** A count that has not begun, and a count's step: no numbers of the game. */
const NONE = 0;
const ONE = 1;

interface Seen { calls: number; lesson: number; role: number; told: number; gap: number; crossing: number; promised: number; differ: string[] }
interface Asked { modules: Modules; seen: Seen }

/** What the enemies' own lines of today read of the director's bag on this tick, as they stand in their files. */
function today(state: State): { lesson: boolean; beat: string; told: boolean; gap: { x: number; y: number } | null; crossing: number | null; promised: number } {
  const bag = state.director.own;
  const tick = state.clock.tick;
  // hand.ts, inLesson; index.ts, capOf
  const lesson = bag['lessonUntil'];
  const inLesson = typeof lesson === 'number' && tick < lesson;
  // index.ts, openBook
  const until = bag['lessonUntil'];
  const role = bag['lessonRole'];
  const beat = typeof until === 'number' && tick < until && typeof role === 'string' ? role : '';
  const told = bag['lessonTold'] !== undefined;
  // index.ts, the body's first tick: the ring's gap and the stampede's crossing
  const gap = bag['gap'] as { tick: number; x: number; y: number } | undefined;
  const crossing = bag['crossing'] as { tick: number; len: number } | undefined;
  // index.ts, promisedBodies
  const warned = bag['pending'];
  let promised = NONE;
  if (Array.isArray(warned)) {
    for (const p of warned) {
      if (typeof p !== 'object' || p === null || Array.isArray(p)) continue;
      const size = p['size'];
      if (typeof size === 'number') promised += size;
    }
  }
  return {
    lesson: inLesson, beat, told,
    gap: gap && gap.tick === tick ? { x: gap.x, y: gap.y } : null,
    crossing: crossing && crossing.tick === tick ? crossing.len : null,
    promised,
  };
}

/** The real modules; with `ask`, the readings are asked before the enemies' walk and before their clean-up, and set beside today's lines. */
function modulesWith(ask: boolean): Asked {
  const real = buildModules();
  const seen: Seen = { calls: NONE, lesson: NONE, role: NONE, told: NONE, gap: NONE, crossing: NONE, promised: NONE, differ: [] };
  if (!ask) return { modules: real, seen };
  const check = (state: State, at: string): void => {
    const tick = state.clock.tick;
    const was = today(state);
    const lesson = lessonOf(state);
    const now = {
      lesson: lesson !== null, beat: lesson === null ? '' : lesson.role, told: lesson === null ? was.told : lesson.told,
      gap: ringGapAt(state, tick), crossing: crossingAt(state, tick), promised: promisedBodies(state),
    };
    seen.calls += ONE;
    if (now.lesson) seen.lesson += ONE;
    if (now.beat !== '') seen.role += ONE;
    if (lesson !== null && lesson.told) seen.told += ONE;
    if (now.gap !== null) seen.gap += ONE;
    if (now.crossing !== null) seen.crossing += ONE;
    if (now.promised > NONE) seen.promised += ONE;
    if (JSON.stringify(now) !== JSON.stringify(was)) seen.differ.push(`tick ${tick}, ${at}: the readings say ${JSON.stringify(now)}, today's lines ${JSON.stringify(was)}`);
  };
  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      move(state, ctx) { check(state, 'the walk'); real.enemies.move(state, ctx); },
      cleanUp(state, ctx) { check(state, 'the clean-up'); real.enemies.cleanUp(state, ctx); },
    },
  };
  return { modules, seen };
}

/** A ride of CALLS calls on those modules: the bed's kiter, a new one each ride, on a seed of the bed. */
function ride(name: string, asked: Asked, seed: number): BedRun {
  return bedRun(`${name}, seed ${seed}`, seed, new EveryTickRider(seed), { capSteps: CALLS, modules: asked.modules, keepSaves: true });
}

/** The five things a ride of this file must meet, each by its count in what was seen and by its name in a claim. */
type Thing = 'lesson' | 'role' | 'told' | 'promised' | 'gap';
const THINGS: [Thing, string][] = [
  ['lesson', 'calls at which a lesson\'s beat ran'],
  ['role', 'calls at which the beat named its role'],
  ['told', 'calls at which the beat\'s first tell had been seen'],
  ['promised', 'calls at which a running warning had promised bodies'],
  ['gap', 'calls on the tick a ring landed, its gap read'],
];

/**
 * The rides that ask the readings, ridden once for both claims of this file: the bed's seeds in the bed's own
 * order, a ride a seed, until each of the five things has been met in a ride of them (or the bed has no seed left).
 */
interface Sought { seed: number; asked: Asked; run: BedRun }
let theAsked: Sought[] | null = null;
function askedRides(): Sought[] {
  if (theAsked === null) {
    theAsked = [];
    for (const seed of BED_SEEDS) {
      const asked = modulesWith(true);
      theAsked.push({ seed, asked, run: ride('the readings asked', asked, seed) });
      if (THINGS.every(([thing]) => theAsked!.some((r) => r.asked.seen[thing] > NONE))) break;
    }
  }
  return theAsked;
}

describe('the shared words on the real loop: the contract\'s readings say what the enemies\' lines of today say, and move no ride', () => {
  it('at every call of the enemies in a ride each reading says what today\'s line says of the same bag, and the ride meets a lesson\'s beat with its role and its tell, a warning\'s promise and a ring\'s gap', () => {
    const rides = askedRides();
    // Of every ride so ridden: no fault of the bed, no reading that differs, and the enemies were called.
    for (const { seed, asked, run } of rides) {
      console.log(`  the readings asked, seed ${seed}: a ride of ${run.steps} steps of ${CALLS}, ${asked.seen.calls} calls of the enemies; ${THINGS.map(([thing, name]) => `${name}: ${asked.seen[thing]}`).join('; ')}`);
      expect(run.faults, `seed ${seed}`).toEqual([]);
      expect(asked.seen.differ, `seed ${seed}`).toEqual([]);
      expect(asked.seen.calls, `seed ${seed}: calls of the enemies in the ride`).toBeGreaterThan(NONE);
    }
    // Of the rides together: each of the five things was met in a ride of them.
    for (const [thing, name] of THINGS) {
      expect(rides.reduce((n, r) => n + r.asked.seen[thing], NONE), `${name}, in ${rides.length} of the bed's ${BED_SEEDS.length} seeds`).toBeGreaterThan(NONE);
    }
  });

  it('a ride that asks the readings at every call is the ride that asks none: every checkpoint, the end and the faults of the bed', () => {
    // Each ride that asked the readings beside its own seed's ride that asks none.
    for (const { seed, run: asked } of askedRides()) {
      const plain = ride('no reading asked', modulesWith(false), seed);
      expect(plain.faults, `seed ${seed}`).toEqual([]);
      expect(asked.faults, `seed ${seed}`).toEqual([]);
      expect(asked.steps, `seed ${seed}`).toBe(plain.steps);
      expect(plain.saves.length, `seed ${seed}`).toBeGreaterThan(NONE);
      expect(asked.saves.map((s) => s.json), `seed ${seed}`).toEqual(plain.saves.map((s) => s.json));
      expect(asked.hash, `seed ${seed}`).toBe(plain.hash);
    }
  });
});
