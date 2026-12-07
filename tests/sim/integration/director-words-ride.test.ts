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

/** A ride of CALLS calls on those modules: the bed's kiter, a new one each ride, on the bed's first seed. */
function ride(name: string, asked: Asked): BedRun {
  return bedRun(name, BED_SEEDS[0], new EveryTickRider(BED_SEEDS[0]), { capSteps: CALLS, modules: asked.modules, keepSaves: true });
}

/** The ride that asks the readings, ridden once for both claims of this file. */
let theAsked: { asked: Asked; run: BedRun } | null = null;
function askedRide(): { asked: Asked; run: BedRun } {
  if (theAsked === null) {
    const asked = modulesWith(true);
    theAsked = { asked, run: ride('the readings asked', asked) };
  }
  return theAsked;
}

describe('the shared words on the real loop: the contract\'s readings say what the enemies\' lines of today say, and move no ride', () => {
  it('at every call of the enemies in a ride each reading says what today\'s line says of the same bag, and the ride meets a lesson\'s beat with its role and its tell, a warning\'s promise and a ring\'s gap', () => {
    const { asked, run } = askedRide();
    expect(run.faults).toEqual([]);
    expect(asked.seen.differ).toEqual([]);
    expect(asked.seen.calls, 'calls of the enemies in the ride').toBeGreaterThan(NONE);
    expect(asked.seen.lesson, 'calls at which a lesson\'s beat ran').toBeGreaterThan(NONE);
    expect(asked.seen.role, 'calls at which the beat named its role').toBeGreaterThan(NONE);
    expect(asked.seen.told, 'calls at which the beat\'s first tell had been seen').toBeGreaterThan(NONE);
    expect(asked.seen.promised, 'calls at which a running warning had promised bodies').toBeGreaterThan(NONE);
    expect(asked.seen.gap, 'calls on the tick a ring landed, its gap read').toBeGreaterThan(NONE);
  });

  it('a ride that asks the readings at every call is the ride that asks none: every checkpoint, the end and the faults of the bed', () => {
    const plain = ride('no reading asked', modulesWith(false));
    const asked = askedRide().run;
    expect(plain.faults).toEqual([]);
    expect(asked.faults).toEqual([]);
    expect(asked.steps).toBe(plain.steps);
    expect(plain.saves.length).toBeGreaterThan(NONE);
    expect(asked.saves.map((s) => s.json)).toEqual(plain.saves.map((s) => s.json));
    expect(asked.hash).toBe(plain.hash);
  });
});
