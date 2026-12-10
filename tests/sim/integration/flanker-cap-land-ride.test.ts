// THE CUT-IN'S OWN CAP, WHERE THE LAND LEAVES ROOM FOR MORE, ON THE REAL LOOP (row O1940 of work/OWED.md;
// named NOT HELD in the sibling flanker-cap-ride.test.ts: "the card's own cap apart from the land's places
// (a land whose count is three would show it)").
// WHAT THE PLAN SAYS: game-plan/ENEMIES-behaviours.md l.129, the Cut-in's When: "two active Cut-ins, one if
// this is the first lesson beat". game-plan/BALANCE.md l.331: "`WarningBudget` (2, 2, 2, 3, 3, 3, 3, 4 by
// land)".
// WHY THIS FILE: on the first land the land's count of places is the card's own cap, and the sibling file
// holds the sentence there by whichever rule keeps it. On the first land whose count of places is greater
// than the card's cap, a third hound has a place of the land to crouch in, and the card's cap alone keeps
// it from doing so.
// WHAT IS COUNTED, my reading (pick; the sibling's, with the lead's yes of Dec 9, 2026, 5:57 AM MT): a
// Cut-in is active from the first step of its wind-up to the last step of its strike, as the body's act
// tells it; the recovery is not counted.
// THE BEAT is read as the rules read it: the contract's lessonOf(state), from the director's words.
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// WHICH LEVEL: the first land of the data whose count of places is greater than the card's cap, on the
// level the land's roster first meets its Pack Flanker.
// THE RIDES: that level, each of the bed's seeds, every module the real one, the knight kept alive, no
// save's first run; once he stands from the first step to the last, once he is the bed's fighter. A ride
// is a quarter of the level long: a bound of the test, no figure of the rule.
// One clause a test:
//   the land leaves room: its count of places is greater than the card's cap;
//   the ride is whole: a beat ran and Cut-ins were under way inside it and outside it; outside it the cap
//     was reached, so the bound has something to bind;
//   l.129, "two active Cut-ins": on no step are more under way than the first number of the plan's words;
//   l.129, "one if this is the first lesson beat": on no step of a running beat more than the second;
//   and the bed's guards find no fault.
// WHAT BINDS ON THIS LEVEL (found by throwaways, each put back at once): with the card's own cap raised by
// one and nothing else, the clause of the two went red on every ride, three under way: here the card's cap
// alone keeps the sentence. With its cap of the beat dropped and nothing else, every test stayed green; with
// the beat's reserved place (l.646) dropped too, the clause of the one went red on every ride: in the beat
// either rule keeps it, as on the first land.
// NOT HELD HERE: the recoveries; an elite's Cut-in and the Crossing Pair; the land whose count is four;
// which role the beat of this level teaches (the rules read any running beat as the first lesson beat).
// No number of the game is typed: the caps and the lands' counts are the plan's words by the data, the
// level is found in the rosters, its length is the data's, the seeds are the bed's.
import { describe, expect, it } from 'vitest';
import { proseNumbers, rosters } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, lessonOf, levelId, ticksOf } from '../../../src/sim/index';
import type { InputBody, LevelId, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The card, by its data id (ENEMIES-behaviours.md l.127), and the behaviour's word of the rosters. */
const CUT_IN = 'Cut-in, Pack Flanker';
const PACK_FLANKER = 'Pack Flanker';
/** The plan's words of l.129, in their order: the most active at once, and the most in the first lesson beat. */
const [CAP, CAP_BEAT] = proseNumbers('cut_ins_active_max') as [number, number];
/** The lands' counts of places, in the lands' order (BALANCE.md l.331). */
const PLACES = proseNumbers('WarningBudget');

/** The first land whose count of places is greater than the card's cap, on the level its Pack Flanker is first met; null where none is. */
function roomyLevel(): { id: LevelId; land: number; places: number; body: string } | null {
  for (const land of rosters) {
    const places = PLACES[land.number - ONCE];
    if (places === undefined || places <= CAP) continue;
    for (const body of land.bodies) {
      const met = body.fields['First met']?.level;
      if (body.fields['Behaviour']?.raw === PACK_FLANKER && met !== undefined) return { id: levelId({ land: land.number, level: met }), land: land.number, places, body: body.name };
    }
  }
  return null;
}

const AT = roomyLevel();
if (AT === null) throw new Error('no land of the data has more places than the Cut-in\'s cap and a Pack Flanker with a level it is first met on');
const LEVEL = data.level(AT.id);
/** The steps of a ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(LEVEL.lengthS) / (TWO * TWO));
/** The bed's start on that level at a view of 1 by name, the knight kept alive, no save's first run. */
const START: RunStart = { ...start, level: AT.id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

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
  const run = bedRun(`the Cut-in's own cap on ${AT.id}, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

describe(`the land of ${AT.id}, where ${AT.body} is first met`, () => {
  it('leaves room: its count of places is greater than the card\'s cap', () => {
    expect(AT.places).toBeGreaterThan(CAP);
    expect(CAP).toBeGreaterThan(CAP_BEAT);
  });
});

describe.each(RIDES)(`the Cut-ins of ${AT.id} beside a knight who $how, seed $seed`, ({ watcher, run }) => {
  it('the ride is whole: a beat ran and Cut-ins were under way inside it and outside it, and outside it the cap was reached', () => {
    expect(run.steps).toBe(WATCH);
    expect(watcher.inBeat.steps).toBeGreaterThan(NONE);
    expect(watcher.outOfBeat.steps).toBeGreaterThan(NONE);
    expect(watcher.full).toBeGreaterThan(NONE);
  });

  it('l.129, "two active Cut-ins": on no step are more under way than the plan\'s cap', () => {
    const over = watcher.outOfBeat.count > CAP ? watcher.outOfBeat : watcher.inBeat.count > CAP ? watcher.inBeat : null;
    const said = over === null ? '' : `${over.count} Cut-ins under way at once, the first time on the step ${over.tick}`;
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
