// THE MEMBERS OF A PACK TAKE THE TWO SIDES BY TURNS, IN THE ORDER THEY ARRIVE, ON THE REAL LOOP (row O1940 of
// work/OWED.md, what it keeps open under my name: "the arrival order"; named NOT HELD in the sibling
// flanker-lock-ride.test.ts). THE FAULT IT FOUND IS ROW O2253: the side follows the parity of a body's id
// (src/sim/enemies/index.ts, the PICK at `side: id % 2 === 0 ? 1 : -1`), and every kind of body draws its id
// from one count, so two hounds that arrive one after the other often take one side. The cure is the
// enemies' builder's, ordered by the lead (his mail of Dec 10, 2026, 3:24 PM MT, as row O2253 gives it: "the
// side by a count of the pack's own arrivals, built in the round that stores the rides anew"). Until it is
// on main the clause of l.125 below is held as an expected fail with its row of tests/tools/skips.list.ts;
// the owner of the cure turns it to a plain test in the head that cures it.
// WHAT THE PLAN SAYS: game-plan/ENEMIES-behaviours.md l.125, the Pack Flanker: "Approach that point from a
// `flanker_side_offset_L` 0.85 L on the side assigned at spawn, alternating members by arrival order. With
// the rider still, use its last facing to pick sides"; l.129, the Cut-in's When: "after approaching the
// assigned half of the rider's facing line".
// WHY THIS FILE: the side of a body is its module's own; what a player sees of it is the half of his line a
// hound crouches on. On a fixture a test lays the hounds it wants, one after the other. On the real loop the
// level sends bodies of other kinds between them, and no file held that the hounds still take the sides by
// turns there.
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// THE RIDES: the bed's first level, each of the bed's seeds, every module the real one. The knight, kept
// alive, stands from the first step to the last and is told no side, so his line is the way he faces at the
// start and no step turns it. The watch notes every Pack Flanker on the step it is first in the state, in
// the order the state numbers them, and at every Cut-in's wind-up the half of his line the body crouches
// on. The ride is a quarter of the level long: a bound of the test, no figure of the rule.
// One clause a test:
//   the rides are whole: he never moved and his way forward never turned; Pack Flankers arrived, some of
//     them on one step; every crouch was seen in its wind-up (no strike came whose wind-up the watch missed), on a body the
//     watch saw arrive, off his line;
//     and pairs of hounds that arrived one after the other both crouched;
//   l.125, "alternating members by arrival order": of every two Pack Flankers that arrive one after the
//     other and both crouch, the second crouches on the other half;
//   and the bed's guards find no fault.
// HOW A SIDE IS SEEN: by the half of his line a body is on at the first step of its first wind-up. The
// Cut-in begins only "after approaching the assigned half" (l.129), so that half is the body's side.
// WHAT A PACK IS HERE, my reading (pick; l.125 says "members" and names no pack on the loop): every Pack
// Flanker of the level, in the order the state numbers them as they arrive. To undo, should the cure count
// each arrival of one step as a pack of its own: keep of `neighbours` the pairs of one step.
// NOT HELD HERE: a hound that never crouches; "the side assigned at spawn" over a body's second crouch (no
// body of these rides crouched twice, on a look of mine over the whole level: beside a standing knight a
// hound's first Cut-in is its last); the side while the knight rides (his line is then his heading); the
// 0.85 L of the offset; an elite's pack and the Crossing Pair; other levels; a pack of an event.
// No number of the game is typed: the level's length is the data's, the seeds are the bed's, the card is
// named by its data id, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { NO_TICK, ZOOM_NONE, ticksOf, wayForward } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, bedRun, level, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The role's word of the plan (ENEMIES-behaviours.md l.123). */
const FLANKER = 'Pack Flanker';
/** The card, by its data id (ENEMIES-behaviours.md l.127). */
const CUT_IN = 'Cut-in, Pack Flanker';
/** The steps of a ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(level.lengthS) / (TWO * TWO));
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** One Pack Flanker as the watch saw it: its number, the step it was first in the state, and the half of his line of each of its crouches, the first one first (ONCE or its negative; NONE on the line). */
interface Hound { id: number; tick: number; halves: number[] }

/** The standing knight and the watch: what arrived, in order, and where each crouched. */
class Watcher implements BedRider {
  private readonly stand = new StandRider();
  private readonly byId = new Map<number, Hound>();
  /** The wind-ups seen, each by its body and its first step; and by its body and the step that ends it, for the strike that follows. */
  private readonly crouches = new Set<string>();
  private readonly ends = new Set<string>();
  private readonly strikes = new Set<string>();
  private lastTick: number = NO_TICK;
  private place: readonly [number, number] | null = null;
  private line: readonly [number, number] | null = null;
  readonly hounds: Hound[] = [];
  /** Crouches on a body the watch never saw arrive; strikes of a Cut-in whose wind-up the watch never saw. */
  strangers = NONE;
  late = NONE;
  /** Steps on which he was not where he began, or his way forward was not the first one. */
  moved = NONE;
  turned = NONE;

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      const him = state.rider;
      const line = wayForward(state);
      this.place ??= [him.pos.x, him.pos.y];
      this.line ??= [line.x, line.y];
      if (him.pos.x !== this.place[NONE] || him.pos.y !== this.place[ONCE]) this.moved += ONCE;
      if (line.x !== this.line[NONE] || line.y !== this.line[ONCE]) this.turned += ONCE;
      const fresh = state.enemies.filter((e) => e.role === FLANKER && !this.byId.has(e.id)).sort((a, b) => a.id - b.id);
      for (const e of fresh) {
        const hound: Hound = { id: e.id, tick, halves: [] };
        this.byId.set(e.id, hound);
        this.hounds.push(hound);
      }
      for (const e of state.enemies) {
        const act = e.act;
        if (e.role !== FLANKER || e.gone || act === undefined || act.card !== CUT_IN || act.state === 'move') continue;
        const key = `${e.id} ${act.since}`;
        if (act.state !== 'tell') {
          // A strike begins on the step its wind-up ends: one whose wind-up was never seen is counted, once.
          if (act.state === 'strike' && !this.ends.has(key) && !this.strikes.has(key)) this.late += ONCE;
          this.strikes.add(key);
          continue;
        }
        if (this.crouches.has(key)) continue;
        this.crouches.add(key);
        this.ends.add(`${e.id} ${act.until}`);
        const hound = this.byId.get(e.id);
        if (hound === undefined) { this.strangers += ONCE; continue; }
        const across = (e.pos.y - him.pos.y) * line.x - (e.pos.x - him.pos.x) * line.y;
        hound.halves.push(Math.sign(across));
      }
    }
    return this.stand.inputs(state);
  }
}

/** The pairs of hounds that arrived one after the other and both crouched: each with the half of the first crouch of either. */
function neighbours(hounds: readonly Hound[]): { first: Hound; second: Hound }[] {
  const pairs: { first: Hound; second: Hound }[] = [];
  for (let i = ONCE; i < hounds.length; i += ONCE) {
    const first = hounds[i - ONCE]!;
    const second = hounds[i]!;
    if (first.halves.length > NONE && second.halves.length > NONE) pairs.push({ first, second });
  }
  return pairs;
}

/** The rides: one of each seed of the bed. */
const RIDES = BED_SEEDS.map((seed) => {
  const watcher = new Watcher();
  const run = bedRun(`the sides of a pack, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  const pairs = neighbours(watcher.hounds);
  const same = pairs.filter(({ first, second }) => first.halves[NONE] === second.halves[NONE]);
  // What the ride met, printed: an expected fail says nothing of its own.
  console.log(`SIDES seed ${seed}: ${watcher.hounds.length} Pack Flankers arrived, ${pairs.length} pairs of neighbours both crouched, ${same.length} of them on one half`);
  return { seed, watcher, run, hounds: watcher.hounds, pairs, same };
});

describe.each(RIDES)('the Pack Flankers of the bed\'s first level beside a knight who stands, seed $seed', ({ watcher, run, hounds, pairs, same }) => {

  it('the ride is whole: he never moved and his way forward never turned, Pack Flankers arrived and some of them on one step, every crouch was seen in its wind-up on a body the watch saw arrive and off his line, and neighbours of the arrival order both crouched', () => {
    expect(run.steps).toBe(WATCH);
    expect(watcher.moved).toBe(NONE);
    expect(watcher.turned).toBe(NONE);
    expect(hounds.length).toBeGreaterThan(TWO);
    expect(hounds.some((h, i) => i > NONE && hounds[i - ONCE]!.tick === h.tick)).toBe(true);
    expect(watcher.strangers).toBe(NONE);
    expect(watcher.late).toBe(NONE);
    expect(hounds.flatMap((h) => h.halves).filter((half) => half === NONE)).toEqual([]);
    expect(pairs.length).toBeGreaterThan(TWO);
  });

  // TURNED (Dec 11, 2026, the enemies' builder, by R47 and R53 and the lead's en75 (1), on the join of this file's
  // head 8cec5c74 with the head that holds the cure, 7f986ea2, src/sim/enemies/index.ts: a pack's sides by the
  // count of its own arrivals): the clause is a plain test, its words as the contract builder wrote them (his
  // yes), and its row is out of tests/tools/skips.list.ts. MEASURED on that join before the turn: both marks
  // reported "Expect test to fail"; of 88 and of 74 pairs of neighbours, 0 crouched on one half.
  it('EXPECTED FAIL O2253 (the lead\'s order of Dec 10, 2026, 3:24 PM MT, as the row gives it; the cure is the enemies\' builder\'s, in src/sim/enemies/index.ts, the side of a body at its spawn): l.125, "alternating members by arrival order": of every two Pack Flankers that arrive one after the other and both crouch, the second crouches on the other half', () => {
    const said = same.length === NONE ? '' : `${same.length} of ${pairs.length} pairs of neighbours crouch on one half; the first: the bodies ${same[NONE]!.first.id} and ${same[NONE]!.second.id}, arrived on the steps ${same[NONE]!.first.tick} and ${same[NONE]!.second.tick}`;
    expect(said).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});
