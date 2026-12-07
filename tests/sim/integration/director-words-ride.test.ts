// THE SHARED WORDS ON THE REAL LOOP (OWED O433, O43, O44; the lead's yes of Dec 6, 2026, 10:05 PM MT: "the
// data stays where it lies; NO HASH MOVES"). src/sim/contract/director-words.ts holds the one reading of
// each word the enemies read in the director's own bag. Held here, on the real loop and the real modules:
// on every tick of a ride, at the two calls of the enemies (their walk and their clean-up), each reading
// says what the enemies' own line of today says of the same bag (the lines are copied here as they stand in
// src/sim/enemies/index.ts and hand.ts, so that their owner turns them into calls with no value moved);
// and a ride on modules that ask the readings at every call is the ride that asks none, at every checkpoint
// and at its end, with no fault of the bed (which asks directorWordsStray of every tick).
// What the ride meets is counted and not typed: a lesson's beat it must meet, or the first claim is empty;
// a ring, a stampede inside walls and a running warning it may not meet in its length: those three are
// held by the fixtures of tests/sim/contract/director-words.test.ts.
// No number is typed: the ride's length is a length of the plan, every count is of what the ride met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, crossingAt, lessonOf, promisedBodies, ringGapAt, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, State } from '../../../src/sim/index';
import { BED_SEEDS, COMPASS, bedRun } from './bed';
import type { BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** The ride's length in calls: the time between two checkpoints of live play, so the ride holds one at least beside its start's. */
const CALLS = ticksOf(settingNumber('run_checkpoint_s'));
/** His steer: the first way of the bed's compass, to the right. */
const RIGHT = COMPASS[0]!;
/** A count that has not begun, and a count's step: no numbers of the game. */
const NONE = 0;
const ONE = 1;

interface Seen { calls: number; lesson: number; role: number; gap: number; crossing: number; promised: number; differ: string[] }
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
  const seen: Seen = { calls: NONE, lesson: NONE, role: NONE, gap: NONE, crossing: NONE, promised: NONE, differ: [] };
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

/** A ride of CALLS calls on those modules, his steer held to the right from the first call (a steer is sent when it changes). */
function ride(name: string, asked: Asked): BedRun {
  const inputs = (state: State): InputBody[] => (state.rider.steer.x === RIGHT[0] && state.rider.steer.y === RIGHT[1] ? [] : [{ type: 'steer', x: RIGHT[0], y: RIGHT[1] }]);
  return bedRun(name, BED_SEEDS[0], { inputs }, { capSteps: CALLS, modules: asked.modules, keepSaves: true });
}

describe('the shared words on the real loop: the contract\'s readings say what the enemies\' lines of today say, and move no ride', () => {
  it('at every call of the enemies in a ride each reading says what today\'s line says of the same bag, and the ride meets a lesson\'s beat with its role', () => {
    const asked = modulesWith(true);
    const run = ride('the readings asked', asked);
    expect(run.faults).toEqual([]);
    expect(asked.seen.differ).toEqual([]);
    expect(asked.seen.calls, 'calls of the enemies in the ride').toBeGreaterThan(NONE);
    expect(asked.seen.lesson, 'calls at which a lesson\'s beat ran').toBeGreaterThan(NONE);
    expect(asked.seen.role, 'calls at which the beat named its role').toBeGreaterThan(NONE);
  });

  it('a ride that asks the readings at every call is the ride that asks none: every checkpoint, the end and the faults of the bed', () => {
    const plain = ride('no reading asked', modulesWith(false));
    const asked = ride('the readings asked', modulesWith(true));
    expect(plain.faults).toEqual([]);
    expect(asked.faults).toEqual([]);
    expect(asked.steps).toBe(plain.steps);
    expect(plain.saves.length).toBeGreaterThan(NONE);
    expect(asked.saves.map((s) => s.json)).toEqual(plain.saves.map((s) => s.json));
    expect(asked.hash).toBe(plain.hash);
  });
});
