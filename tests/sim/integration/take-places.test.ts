// WHERE A TAKE IS SAID: THE PLACE OF THE EVENT pickupCollected, ON THE REAL LOOP.
// WHAT THE CONTRACT SAYS (src/sim/contract/events.ts, the row pickupCollected; the lead's ruling of Dec 9,
// 2026, 2:35 AM MT, on the field builder's sweep, its changes P18, P21 and P28):
//   "`pos` of a gem or of a line of gold taken in play is the knight's place at the take: where he stands
//    when field.collect runs."
//   "`pos` of a pickup (a kind of PICKUP_KINDS) is where the pickup lay."
//   "`pos` of a gem or of a coin that the Clear settles (field.beginClear) is that thing's own place, where
//    it lay."
// WHY THIS FILE: the scene lays the ring of a take at the event's place and does not make it follow the
// knight (src/scenes/level/model.ts, the case pickupCollected; kinds.ts, RINGS_OF_A_TAKE: listed under him).
// No plan line names the place, and no test outside the field's own folder failed when the field said
// another one (MEASURED Dec 9, 2026, 2:21 to 2:24 AM MT: 17 files, the six changes at once).
// THIS TEST IS NOT ABOUT THE VIEW: the ride starts at a view of 1 by name (ZOOM_NONE).
// THE RIDE: the bed's start with the bed's fighter kept alive, the bed's first seed, the real modules, to
// the level's Clear. Two calls of the field are watched and not changed: before field.collect runs, the
// knight's place and the pickups that lie are written down; before field.beginClear runs, the gems and the
// coins that lie. The real call follows each time, with the same state and the same context.
// One clause a test:
//   the ride is whole: it ended by a Clear before its bound, and it met a gem and a line of gold taken in
//     play, a pickup taken, and a gem and a coin settled by the Clear;
//   a gem or a line of gold taken in play is said at the knight's place at the take;
//   a pickup is said where it lay;
//   what the Clear settles is said at each thing's own place.
// NOT HELD HERE: the amount of a take (tests/data/first-level-defeat-in-play.test.ts holds a line of gold's);
// where a dropped pickup is said to lie (itemDropped: no reader of its place stands); a ring's look.
// No number of the game is typed: the places are the state's and the events', the bound is the bed's.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, createSim } from '../../../src/sim/index';
import type { EndRoute, SimEvent, State } from '../../../src/sim/index';
import { PICKUP_KINDS } from '../../../src/sim/contract/types';
import { BED_SEEDS, CAP_STEPS, FightRider, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** The contract's word for a run a Clear ended (src/sim/contract/types.ts, EndRoute): tsc holds it to that list. */
const CLEARED: EndRoute = 'clear';
/** The event's word for a gem (events.ts, pickupCollected: `size` stands on a gem alone). */
const GEM = 'gem';
/** The first of a list, and no thing counted: the test's own. */
const FIRST = 0;
const NONE = 0;
/** One more: a step ridden, a call counted. The test's own. */
const ONE = 1;
/** How many takes gone astray a failure prints: the test's own. */
const SHOWN = 3;
/** A step that comes before every step of a ride: the test's own mark for "the Clear has not begun". */
const NOT_YET = -Infinity;

type Take = Extract<SimEvent, { type: 'pickupCollected' }>;
interface Place { x: number; y: number }
/** A thing that lay, by the word its take is said by: a gem, a line of gold, a pickup's kind. */
interface Lay { kind: string; pos: Place }
/** A take beside what stood when the field was asked. */
interface Said { step: number; kind: string; pos: Place }
interface Ride {
  end: EndRoute | null;
  steps: number;
  /** Gems and lines of gold taken in a step of play, each beside the knight's place when field.collect ran. */
  inPlay: (Said & { knight: Place })[];
  /** Pickups taken, each beside the pickups that lay when field.collect ran. */
  pickups: (Said & { lay: Lay[] })[];
  /** What was said in the step of the Clear, and what lay when field.beginClear ran. */
  settled: Said[];
  lay: Lay[];
  /** Calls of field.beginClear. */
  clears: number;
}

const at = (pos: Place): Place => ({ x: pos.x, y: pos.y });
const same = (a: Place, b: Place): boolean => a.x === b.x && a.y === b.y;
const isPickup = (kind: string): boolean => (PICKUP_KINDS as readonly string[]).includes(kind);
/** One line of a thing and its place, so that two lists can be set side by side in an order of their own. */
const line = (thing: Lay): string => `${thing.kind} ${thing.pos.x} ${thing.pos.y}`;
const sorted = (things: readonly Lay[]): string[] => things.map(line).sort();

let kept: Ride | null = null;
function ride(): Ride {
  if (kept) return kept;
  const modules = buildModules();
  const field = modules.field;
  let knight: Place = { x: NaN, y: NaN };
  let pickupsLay: Lay[] = [];
  let clearLay: Lay[] = [];
  let clearStep = NOT_YET;
  let clears = NONE;
  let step = NONE;
  // The two calls watched: what stands is written down, then the field's own call runs, unchanged.
  const watched: typeof field = {
    ...field,
    collect(state, ctx) {
      knight = at(state.rider.pos);
      pickupsLay = state.field.pickups.map((p) => ({ kind: p.kind, pos: at(p.pos) }));
      field.collect(state, ctx);
    },
    beginClear(state, ctx) {
      clears += ONE;
      clearStep = step;
      clearLay = [...state.field.gems.map((g) => ({ kind: GEM, pos: at(g.pos) })), ...state.field.coins.map((c) => ({ kind: c.line, pos: at(c.pos) }))];
      field.beginClear(state, ctx);
    },
  };
  const sim = createSim({ ...start, fieldZoomStart: ZOOM_NONE, keptAlive: true }, BED_SEEDS[FIRST], 'computer', { ...modules, field: watched });
  const state: State = sim.state;
  const rider = new FightRider();
  const made: Ride = { end: null, steps: NONE, inPlay: [], pickups: [], settled: [], lay: [], clears: NONE };
  for (; state.run.end === null && step < CAP_STEPS; step += ONE) {
    const events = sim.step(rider.inputs(state)).events as SimEvent[];
    for (const e of events) {
      if (e.type !== 'pickupCollected') continue;
      const take: Take = e;
      const said: Said = { step, kind: take.kind, pos: at(take.pos) };
      if (isPickup(take.kind)) made.pickups.push({ ...said, lay: pickupsLay });
      else if (step === clearStep) made.settled.push(said);
      else made.inPlay.push({ ...said, knight });
    }
  }
  made.end = state.run.end === null ? null : state.run.end.route;
  made.steps = step;
  made.lay = clearLay;
  made.clears = clears;
  kept = made;
  return made;
}

describe('where a take is said (events.ts, pickupCollected), on the real loop', () => {
  it('the ride is whole: it ended by a Clear before its bound and met each kind of take', () => {
    const r = ride();
    expect(r.end, `after ${r.steps} steps of ${CAP_STEPS}`).toBe(CLEARED);
    expect(r.clears, 'calls of field.beginClear').toBe(ONE);
    expect(r.inPlay.filter((t) => t.kind === GEM).length, 'gems taken in play').toBeGreaterThan(NONE);
    expect(r.inPlay.filter((t) => t.kind !== GEM).length, 'lines of gold taken in play').toBeGreaterThan(NONE);
    expect(r.pickups.length, 'pickups taken').toBeGreaterThan(NONE);
    expect(r.lay.filter((t) => t.kind === GEM).length, 'gems that lay at the Clear').toBeGreaterThan(NONE);
    expect(r.lay.filter((t) => t.kind !== GEM).length, 'coins that lay at the Clear').toBeGreaterThan(NONE);
  });

  it('a gem or a line of gold taken in play is said at the knight\'s place at the take', () => {
    const r = ride();
    const astray = r.inPlay.filter((t) => !same(t.pos, t.knight));
    expect(astray.slice(FIRST, SHOWN).map((t) => `step ${t.step}: ${line(t)}, the knight at ${t.knight.x} ${t.knight.y}`), `${astray.length} of ${r.inPlay.length} takes`).toEqual([]);
  });

  it('a pickup is said where it lay', () => {
    const r = ride();
    const astray = r.pickups.filter((t) => !t.lay.some((p) => p.kind === t.kind && same(p.pos, t.pos)));
    expect(astray.map((t) => `step ${t.step}: ${line(t)}; there lay ${sorted(t.lay).join(', ')}`), `${astray.length} of ${r.pickups.length} pickups`).toEqual([]);
  });

  it('what the Clear settles is said at each thing\'s own place', () => {
    const r = ride();
    expect(sorted(r.settled)).toEqual(sorted(r.lay));
  });
});
