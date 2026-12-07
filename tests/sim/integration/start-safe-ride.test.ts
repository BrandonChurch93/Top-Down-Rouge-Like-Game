// ADDENDUM 042 ON THE REAL LOOP (kit/addenda/042-no-hurt-before-the-first-steer.md; row O1770 of work/OWED.md,
// marked for the first ten minutes of level 1). The rule is the rider's and his own file holds its eight
// rules (tests/sim/rider/start-safe.test.ts), "the real rider and the real field in the loop of the rules,
// every other module a stub", with hits the test lays. What no file held: the same rule where every module
// is the real one and the hits are the level's own, the first wave of the first level as a player meets it.
// Held here, one clause a test, on the bed's first level:
//   rule 1 and rule 3, "the knight takes no hurt from the level's first step until the first step on which
//     the input carries a move that is not zero, or until `teach_ride_caption_s` seconds of the level's own
//     steps are out": a knight who never steers loses no health and is sent and counted no hit on any step
//     under the time;
//   rule 3, "It does not start `safety_after_hit_s`": no safety of a hit and no clock of a touch is started
//     under the time;
//   rule 3, "when the window ends, the next hit lands as any first hit": his first hit comes on a step at or
//     after the time, takes health, is counted once and starts the hit's own safety;
//   rule 4, "The clock, the waves and the foes' steps are not slowed or held": bodies of the wave are
//     spawned under the time in every ride;
//   THE RED CONTROL, rule 1's other end: the knight who takes hold on the level's first step by the least
//     move of the grid and lets go on the next is hurt under the time, in rides whose still knight is not:
//     the first wave does reach him in those seconds, so the clauses above are held by the window and not by
//     an empty field;
//   and the bed's own guards on a ride the bed never rode, a knight who never steers, to his end.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT: every test holds at field_zoom_start 0.75 and at
// 1.00): the clauses are ridden at the data's own start (no row carried: the setting stands), at a view of 1
// BY NAME (ZOOM_NONE) and at every other row of the data's list `field_zoom_start_choices`. The red control
// is asked at the closest row of that list, whatever the setting holds: at a wider view the wave may come
// too late to touch him under the time, and the test says for each view how many rides it did.
// No number of the game is typed: the time is the setting `teach_ride_caption_s`, the views are rows of the
// data, the seeds are the bed's first and those that follow it, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart } from '../../../src/sim/index';
import { CHOICES, CLOSER } from '../contract/field-zoom-data';
import { BED_SEEDS, StandRider, bedRun, level, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** The count of world ticks the start's safety stands at most: the hit of the tick of this number may land. */
const WINDOW = ticksOf(settingNumber('teach_ride_caption_s'));
/** The bound of a ride of this file, in calls of step(): the level's own length. A knight no foe has hit by then is said so. */
const BOUND = ticksOf(level.lengthS);
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** The rides of each view: the bed's first seed and the eleven that follow it, a count of the test. */
const RIDES = 12;
const SEEDS: readonly number[] = Array.from({ length: RIDES }, (_, k) => BED_SEEDS[NONE] + k);
/** The least move of the steer's grid, to the right: one part of STEER_GRID. */
const LEAST: InputBody & { type: 'steer' } = { type: 'steer', x: STEER_GRID / STEER_GRID, y: NONE };

/** The views: the data's own start, a view of 1 by name, and every other row a ride may carry. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', start],
  ['a view of 1', { ...start, fieldZoomStart: ZOOM_NONE }],
  ...CHOICES.filter((row) => row !== ZOOM_NONE).map((row) => [`the list's row ${row}`, { ...start, fieldZoomStart: row }] as const),
];
const CLOSEST = `the list's row ${CLOSER}`;

/** What a ride of this file met. */
interface Met {
  view: string;
  seed: number;
  /** Each thing under the time that the addendum forbids, with its tick. */
  hurt: string[];
  /** Each timer of a hit found started under the time, with its tick. */
  timers: string[];
  /** The bodies spawned under the time. */
  spawned: number;
  /** The tick of his first steer that moved him, as the stats hold it at the end of the time. */
  firstSteer: number;
  /** His first hit after the time, where the ride was ridden on to it: its tick, what it took, his health and the count of hits after it, and whether the hit's own safety stands. */
  first: { tick: number; taken: number; hp: number; maxHp: number; counted: number; safe: boolean } | null;
}

/**
 * One ride on the real modules: under the time every step is read; `on` rides the knight on from there to
 * his first hit, or to the bound. `hold` is the steer of the knight who takes hold on the first step.
 */
function rideOf(view: string, st: RunStart, seed: number, hold: (InputBody & { type: 'steer' }) | null, on: boolean): Met {
  const sim = createSim(st, seed, 'computer', buildModules());
  const state = sim.state;
  const r = state.rider;
  const rider = new StandRider(hold);
  const met: Met = { view, seed, hurt: [], timers: [], spawned: NONE, firstSteer: NO_TICK, first: null };
  const safetyAtRest = r.safetyUntil;
  const touchAtRest = r.contactUntil;
  let hp = r.hp;
  let steps = NONE;
  // Under the time: the ticks before WINDOW. A hand that opens holds the world's tick, not the bound.
  while (state.run.end === null && steps < BOUND && state.clock.tick < WINDOW - ONCE) {
    const report = sim.step(rider.inputs(state));
    steps += ONCE;
    const tick = state.clock.tick;
    for (const e of report.events) {
      if (e.type === 'riderHit') met.hurt.push(`tick ${tick}: a hit sent (${e.attack}, ${e.taken} taken)`);
      if (e.type === 'enemySpawned') met.spawned += ONCE;
    }
    if (r.hp < hp) met.hurt.push(`tick ${tick}: health fell from ${hp} to ${r.hp}`);
    hp = r.hp;
    if (state.stats.hitsTaken !== NONE) met.hurt.push(`tick ${tick}: ${state.stats.hitsTaken} hits counted`);
    if (state.stats.lostByMinute.some((lost) => lost !== NONE)) met.hurt.push(`tick ${tick}: health counted lost`);
    if (r.safetyUntil !== safetyAtRest) met.timers.push(`tick ${tick}: the hit's safety stands to ${r.safetyUntil}`);
    if (r.contactUntil !== touchAtRest) met.timers.push(`tick ${tick}: the touch's clock stands to ${r.contactUntil}`);
  }
  met.firstSteer = state.stats.firstSteerTick;
  // On from the time, to his first hit.
  while (on && state.run.end === null && steps < BOUND && met.first === null) {
    const report = sim.step(rider.inputs(state));
    steps += ONCE;
    for (const e of report.events) {
      if (e.type === 'riderHit' && met.first === null) {
        met.first = { tick: state.clock.tick, taken: e.taken, hp: r.hp, maxHp: r.maxHp, counted: state.stats.hitsTaken, safe: r.safetyUntil > state.clock.tick };
      }
    }
  }
  return met;
}

/** The rides, made once: the knight who never steers, ridden on to his first hit, and the one who takes hold and lets go. */
let made: { still: Met[]; held: Met[] } | null = null;
function rides(): { still: Met[]; held: Met[] } {
  if (made !== null) return made;
  const still: Met[] = [];
  const held: Met[] = [];
  for (const [view, st] of VIEWS) {
    for (const seed of SEEDS) {
      still.push(rideOf(view, st, seed, null, true));
      held.push(rideOf(view, st, seed, LEAST, false));
    }
  }
  made = { still, held };
  return made;
}
const named = (m: Met): string => `${m.view}, seed ${m.seed}`;

describe('addendum 042 on the real loop, every module the real one: the first wave of the first level against a knight who never steers', () => {
  it('the rides are what the clauses ask: the still knight never steered, and the knight who took hold steered on the level\'s first step', () => {
    const { still, held } = rides();
    expect(still.length).toBe(VIEWS.length * RIDES);
    expect(still.filter((m) => m.firstSteer !== NO_TICK).map(named)).toEqual([]);
    expect(held.filter((m) => m.firstSteer !== ONCE).map(named)).toEqual([]);
  });

  it('rules 1 and 3: under the time he loses no health and no hit is sent or counted, at every view and on every seed', () => {
    expect(rides().still.flatMap((m) => m.hurt.map((line) => `${named(m)}: ${line}`))).toEqual([]);
  });

  it('rule 3: no safety of a hit and no clock of a touch is started under the time', () => {
    expect(rides().still.flatMap((m) => m.timers.map((line) => `${named(m)}: ${line}`))).toEqual([]);
  });

  it('rule 3: when the time is out the next hit lands as any first hit: at or after the time, with health taken, counted once, the hit\'s own safety started', () => {
    const { still } = rides();
    expect(still.filter((m) => m.first === null).map((m) => `${named(m)}: no hit in ${BOUND} steps`)).toEqual([]);
    for (const m of still) {
      const first = m.first!;
      expect(first.tick, named(m)).toBeGreaterThanOrEqual(WINDOW);
      expect(first.taken, named(m)).toBeGreaterThan(NONE);
      expect(first.hp, named(m)).toBeLessThan(first.maxHp);
      expect(first.counted, named(m)).toBe(ONCE);
      expect(first.safe, named(m)).toBe(true);
    }
  });

  it('rule 4: the waves are not held: bodies are spawned under the time in every ride', () => {
    expect(rides().still.filter((m) => m.spawned === NONE).map(named)).toEqual([]);
  });

  it('THE RED CONTROL: at the closest start of the data\'s list the knight who took hold on the first step and let go is hurt under the time, on seeds whose still knight is not', () => {
    const { still, held } = rides();
    const lines: string[] = [];
    for (const [view] of VIEWS) {
      const hurt = held.filter((m) => m.view === view && m.hurt.length > NONE);
      const firsts = still.filter((m) => m.view === view && m.first !== null).map((m) => m.first!.tick);
      const onTheTime = firsts.filter((tick) => tick === WINDOW).length;
      lines.push(`  ${view}: of ${RIDES} rides the knight who took hold is hurt under the time (${WINDOW} ticks) in ${hurt.length}, the still knight in ${still.filter((m) => m.view === view && m.hurt.length > NONE).length}; the still knight's first hit from tick ${Math.min(...firsts)} to tick ${Math.max(...firsts)}, on the very tick the time is out in ${onTheTime}`);
    }
    console.log(`addendum 042 on the real loop:\n${lines.join('\n')}`);
    const told = held.filter((m) => m.view === CLOSEST && m.hurt.length > NONE);
    expect(told.length).toBeGreaterThanOrEqual(ONCE);
    for (const m of told) expect(still.find((s) => s.view === m.view && s.seed === m.seed)!.hurt, named(m)).toEqual([]);
  });
});

describe('the bed\'s guards on a knight who never steers, to his end', () => {
  for (const [view, st] of VIEWS.slice(NONE, ONCE + ONCE)) {
    for (const seed of BED_SEEDS) {
      it(`${view}, seed ${seed}: no guard of the contract finds a fault, and the ride ends by a named end`, () => {
        const run = bedRun(`a knight who never steers, ${view}, seed ${seed}`, seed, new StandRider(), { start: st });
        console.log(`  a knight who never steers, ${view}, seed ${seed}: ${run.steps} steps, the end ${run.facts.loop.end} at tick ${run.facts.loop.endTick}, ${run.facts.rider.hits} hits, ${run.facts.enemies.killed} bodies killed, ${run.faultCount} faults`);
        expect(run.faults).toEqual([]);
        expect(run.faultCount).toBe(NONE);
        expect(run.minusZero).toBeNull();
        expect(run.capped).toBe(false);
      });
    }
  }
});
