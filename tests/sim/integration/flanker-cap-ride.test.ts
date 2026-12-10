// NO MORE CUT-INS ARE UNDER WAY AT ONCE THAN THE PLAN ALLOWS, ON THE REAL LOOP (row O1940 of work/OWED.md;
// named NOT HELD in the sibling flanker-lock-ride.test.ts: "the count of active Cut-ins").
// WHAT THE PLAN SAYS: game-plan/ENEMIES-behaviours.md l.129, the Cut-in's When: "two active Cut-ins, one if
// this is the first lesson beat"; l.646, the lesson's beat: it "reserves the new role's first display and at
// most one active warning of that new role".
// WHY THIS FILE: the enemies' own tests lay the hounds on a fixture and tell the beat by hand. On the real
// loop the director writes the beat, the level sends the pack among bodies of other kinds, and the count is
// what a player meets: how many hounds crouch or cut at him at once.
// WHAT IS COUNTED, my reading (pick; l.129 says "active" and names no first or last step of it): a Cut-in
// is active from the first step of its wind-up to the last step of its strike, as the body's act tells it
// (Enemy.act: the card by its data id, the state 'tell' or 'strike'). The recovery after the strike is not
// counted. To undo: count the state 'recover' in `under`.
// THE BEAT is read as the rules read it: the contract's lessonOf(state), from the director's words.
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// THE RIDES: the bed's first level, each of the bed's seeds, every module the real one, the knight kept
// alive; once he stands from the first step to the last, once he is the bed's fighter. A ride is a quarter
// of the level long: a bound of the test, no figure of the rule.
// One clause a test:
//   the ride is whole: a beat ran and Cut-ins were under way inside it and outside it; outside it the cap
//     was reached, so the bound has something to bind;
//   l.129, "two active Cut-ins": on no step are more under way than the first number of the plan's words;
//   l.129, "one if this is the first lesson beat": on no step of a running beat more than the second;
//   and the bed's guards find no fault.
// WHAT BINDS ON THIS LEVEL (found by throwaways, each put back at once): two rules of the enemies allow no
// more than the sentence does. The land's count of places (game-plan/BALANCE.md l.331, "`WarningBudget` (2,
// 2, 2, 3, 3, 3, 3, 4 by land)") is two on the first land, and the beat's reserved place (l.646) lets one
// body of the new role begin. With the card's own cap raised by one, or its cap of the beat dropped, every
// test of this file stayed green; with the land's count raised too, the clause of the two went red on every
// ride, and with the beat's place dropped too, the clause of the one. So this file holds the sentence as
// the player meets it on the first land, by whichever rule keeps it.
// NOT HELD HERE: the card's own cap apart from the land's places (a land whose count is three would show
// it); the count of the recoveries; an elite's Cut-in and the Crossing Pair (their own caps); other levels;
// a beat of a later role.
// No number of the game is typed: the caps are the plan's words by the data (cut_ins_active_max), the
// level's length is the data's, the seeds are the bed's, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { proseNumbers } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, lessonOf, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, level, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The card, by its data id (ENEMIES-behaviours.md l.127). */
const CUT_IN = 'Cut-in, Pack Flanker';
/** The plan's words of l.129, in their order: the most active at once, and the most in the first lesson beat. */
const [CAP, CAP_BEAT] = proseNumbers('cut_ins_active_max') as [number, number];
/** The steps of a ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(level.lengthS) / (TWO * TWO));
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The most Cut-ins under way on one step, and the step, among the steps of one kind. */
interface Most { count: number; tick: number; steps: number }

/** A rider of the bed and the watch: on every step, how many Cut-ins are under way, in a beat and out of one. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  readonly inBeat: Most = { count: NONE, tick: NO_TICK, steps: NONE };
  readonly outOfBeat: Most = { count: NONE, tick: NO_TICK, steps: NONE };
  /** The steps on which the cap was met exactly, out of a beat. */
  full = NONE;

  constructor(private readonly rider: BedRider) {}

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      const under = state.enemies.filter((e) => !e.gone && e.form !== 'elite' && e.form !== 'namedElite' && e.act !== undefined && e.act.card === CUT_IN && (e.act.state === 'tell' || e.act.state === 'strike')).length;
      const most = lessonOf(state) !== null ? this.inBeat : this.outOfBeat;
      if (under > NONE) most.steps += ONCE;
      if (under > most.count) { most.count = under; most.tick = tick; }
      if (most === this.outOfBeat && under === CAP) this.full += ONCE;
    }
    return this.rider.inputs(state);
  }
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watcher = new Watcher(make());
  const run = bedRun(`the cap of the Cut-ins, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

describe('the plan\'s words of the cap', () => {
  it('are two numbers, the cap of a beat the lesser, and neither is none', () => {
    expect(proseNumbers('cut_ins_active_max').length).toBe(TWO);
    expect(CAP_BEAT).toBeGreaterThan(NONE);
    expect(CAP).toBeGreaterThan(CAP_BEAT);
  });
});

describe.each(RIDES)('the Cut-ins of the bed\'s first level beside a knight who $how, seed $seed', ({ watcher, run }) => {
  it('the ride is whole: a beat ran and Cut-ins were under way inside it and outside it, and outside it the cap was reached', () => {
    expect(run.steps).toBe(WATCH);
    expect(watcher.inBeat.steps).toBeGreaterThan(NONE);
    expect(watcher.outOfBeat.steps).toBeGreaterThan(NONE);
    expect(watcher.full).toBeGreaterThan(NONE);
  });

  it('l.129, "two active Cut-ins": on no step are more under way than the plan\'s cap', () => {
    const said = watcher.outOfBeat.count <= CAP && watcher.inBeat.count <= CAP ? '' : `${Math.max(watcher.outOfBeat.count, watcher.inBeat.count)} Cut-ins under way at once, the first time on the step ${watcher.outOfBeat.count > CAP ? watcher.outOfBeat.tick : watcher.inBeat.tick}`;
    expect(said).toBe('');
  });

  it('l.129, "one if this is the first lesson beat": on no step of a running beat more than the beat\'s cap', () => {
    const said = watcher.inBeat.count <= CAP_BEAT ? '' : `${watcher.inBeat.count} Cut-ins under way at once in the beat, the first time on the step ${watcher.inBeat.tick}`;
    expect(said).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});
