// A PACK FLANKER'S OWN STEP AFTER A LET-GO, ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md,
// What is UNKNOWN: "The readers. STATED by the builder, read in code and not measured on the page: the Pack
// Flanker and the director's heading read his speed, else `rider.dir`, and so read the kept way from the
// let-go tick on"; row O1940 of work/OWED.md, its open clause "a Pack Flanker's own step"). The sibling
// let-go-ride.test.ts holds what the reader READS (the contract's wayForward of the state is the twin's);
// this file holds what the reader DOES with it, where every module is the real one.
// THE PLAN'S LINE, game-plan/ENEMIES-behaviours.md l.125: "Use the rider's velocity over `flanker_lead_time_s`
// ..., with lead capped ... Approach that point from a `flanker_side_offset_L` ... on the side assigned at
// spawn ... With the rider still, use its last facing to pick sides". A knight who stands has no velocity,
// so "that point" is the knight himself, and a Pack Flanker's place to head for is the one
// flanker_side_offset_L off him, square to the line of his way forward, on the body's side. There are two
// such places a line, one a side. A step that heads STRAIGHT for one of them is a step of that rule; a step
// round a solid, round another body, or of an attack heads elsewhere and says nothing here.
// THE RIDES, on the bed's first level at a view of 1 BY NAME (ZOOM_NONE: no clause here is of the view; the
// lead's rule of Dec 5, 2026, 7:56 PM MT). The knight stands (he is kept alive) until two Pack Flankers
// have come on the screen: the plan sends none in the first minute of the first level. Then he rides a way
// for longer than the look back, rolls a quarter turn, lets go, and stands; the Pack Flankers' steps are
// read from the step he first stands still. A quarter turn, because the line of a half turn is the line of
// the ride: its two places are the same two.
// THE ROLL IS COUNTED IN STEPS OF THE WORLD, as the rule counts it (rule 1, "the way he had rider_stop_s
// before his last steering sample"): from the tick of his first sample of the turn to the tick of his
// let-go. This knight sends nothing under a hand, and the call that closes a hand steps the world once on
// the steer he holds; so a hand that opens inside his roll makes the roll one step longer than his samples,
// and a roll of rider_stop_s samples is then a turn of one step more, kept as built. Such a ride is read
// by the steps the world took, with the kept turns; the test counts them and says them. (The app's thumb
// under a hand is another rider's: hand-lift-ride.test.ts.)
// One clause a test:
//   the rides are whole: each started on the scout's step, let go, came to rest, and Pack Flankers stepped
//     under the watch; every roll of one sample was not kept and every roll of rider_stop_s and one was;
//   the readers, after a roll of no more than rider_stop_s (rule 1, "From that tick on he keeps it while he
//     stands"): Pack Flankers step straight for a side of the line of the way he RODE, and not one step in
//     any ride heads straight for a side of the roll's line (rule 4: "So no reader hears two ways");
//   l.125, "Approach that point": of the steps that moved, more head straight for a side of that line than
//     head anywhere else;
//   l.125, "on the side assigned at spawn": no Pack Flanker heads for one side at one step and for the
//     other at another (a step straight at the knight himself is a step at him and of no side: a body in
//     line with the two places heads for the far one as it heads for him);
//   THE RED CONTROL, the rider's clause (b), "a turn of more than rider_stop_s steps is kept, as built":
//     after a turn of one step more the Pack Flankers step straight for a side of the TURN's line and not
//     one for a side of the ride's: so the clause above is held by the rule, not by a body that reads no way;
//   and the bed's guards on every such ride.
// NOT HELD HERE: the lead point of a knight who still glides (the steps between his let-go and his rest are
// not read); "alternating members by arrival order"; the Cut-in's lock (held in flanker-lock-ride.test.ts);
// the director's heading (held in spawn-lift-ride.test.ts). NOT HELD in any file: a real thumb.
// No number of the game is typed: the times and the offset are the plan's, read from the data; the ways are
// sums of the steer's own grid; the seed is the bed's first; every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The two sides of a line. */
const SIDES: readonly number[] = [ONCE, -ONCE];
/** The role's word of the plan (ENEMIES-behaviours.md l.123). */
const FLANKER = 'Pack Flanker';
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the turn: twice his time to full ride and to a halt, so he rode his way for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps the Pack Flankers are watched after his let-go: the time of the first caption. A bound, not a figure of the rule. */
const WATCH = ticksOf(settingNumber('teach_ride_caption_s'));
/** How far off the knight a Pack Flanker's place lies, square to his line (l.125). */
const OFFSET = proseNumber('flanker_side_offset_L');
/** The room of a float's sum: the root of the least step of a number near one. A step heads straight for a place where the sine of the angle between them is under it. */
const ROOM = Math.sqrt(Number.EPSILON);
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** A quarter turn of a way: a thumb's roll. */
function quarter(way: Steer): Steer {
  return { type: 'steer', x: -way.y + NONE, y: way.x };
}
/** The samples of a roll: the least, one; the most that is not kept, the whole look back; and one more, which is kept. */
const ROLLS: readonly number[] = [ONCE, STOP, STOP + ONCE];
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };
/** The scout's word when he has seen what he came for. */
const SEEN_TWO = 'the scout has seen two Pack Flankers on the screen';

/** The Pack Flankers of a state that live. */
function flankers(state: State): State['enemies'] {
  return state.enemies.filter((e) => e.role === FLANKER && !e.gone);
}

/**
 * The knight who stands until two Pack Flankers have come on the screen and no overlay is open, and then
 * lifts as the bed's LiftRider does: at his askings with no overlay open he sends `way` for RIDE of them,
 * its quarter turn for `roll` more, a steer of nought at the next, and nothing ever after. He answers a
 * hand, a chest and the prompt as the other riders of the bed do (the bed's StandRider answers them), and
 * sends nothing else under one. `startAt`, `turnAt` and `letGoAt` are the world's ticks he was asked on at
 * his first sample of the ride, his first of the turn and his nought, NO_TICK until then. `seen`, where it
 * is given, is handed the state at every asking, before anything is answered. The SCOUT (no `way`) gives up
 * in so many words where the others start to ride, and the bed ends his ride: his calls are their bound.
 */
class LateLift implements BedRider {
  private readonly stand = new StandRider();
  private asked = NONE;
  startAt: number = NO_TICK;
  turnAt: number = NO_TICK;
  letGoAt: number = NO_TICK;

  constructor(private readonly way: Steer | null, private readonly roll: number = NONE, private readonly seen: ((state: State) => void) | null = null) {}

  inputs(state: State): InputBody[] {
    this.seen?.(state);
    if (state.run.overlay !== null) return this.stand.inputs(state);
    if (this.startAt === NO_TICK) {
      if (flankers(state).filter((e) => e.onScreenTick !== NO_TICK).length < TWO) return [];
      this.startAt = state.clock.tick;
      if (this.way === null) throw new Error(SEEN_TWO);
    }
    if (this.way === null) return [];
    this.asked += ONCE;
    if (this.asked <= RIDE) return [this.way];
    if (this.asked <= RIDE + this.roll) {
      if (this.turnAt === NO_TICK) this.turnAt = state.clock.tick;
      return [quarter(this.way)];
    }
    if (this.asked > RIDE + this.roll + ONCE) return [];
    this.letGoAt = state.clock.tick;
    return [{ type: 'steer', x: NONE, y: NONE }];
  }
}

/** The unit of a steer. */
function unit(s: Steer): { x: number; y: number } {
  const len = hypot(s.x, s.y);
  return { x: s.x / len, y: s.y / len };
}

/** True where a step `d` from `p` heads straight for the place `g`. */
function headsFor(p: { x: number; y: number }, d: { x: number; y: number }, g: { x: number; y: number }): boolean {
  const tx = g.x - p.x;
  const ty = g.y - p.y;
  const far = hypot(tx, ty);
  const len = hypot(d.x, d.y);
  if (far === NONE || len === NONE) return false;
  return Math.abs(d.x * ty - d.y * tx) / (far * len) < ROOM && d.x * tx + d.y * ty > NONE;
}

/**
 * The side of the line of `way` through the knight at `at` whose place a step `d` from `p` heads straight
 * for; NONE where it heads for neither, and where it heads straight at the knight himself (a step at him:
 * a body in line with the two places heads for the far one as it heads for him). Where it heads for both
 * (a body beyond one, in line with the two), the nearer.
 */
function sideOf(at: { x: number; y: number }, way: { x: number; y: number }, p: { x: number; y: number }, d: { x: number; y: number }): number {
  if (headsFor(p, d, at)) return NONE;
  const hit = SIDES
    .map((side) => ({ side, g: { x: at.x - way.y * OFFSET * side, y: at.y + way.x * OFFSET * side } }))
    .filter(({ g }) => headsFor(p, d, g))
    .sort((a, b) => hypot(a.g.x - p.x, a.g.y - p.y) - hypot(b.g.x - p.x, b.g.y - p.y));
  return hit[NONE]?.side ?? NONE;
}

/** What a ride of this file met. */
interface Met {
  name: string;
  /** The samples of the turn he sent, and the steps the world took from his first of them to his let-go. */
  roll: number;
  rolled: number;
  startAt: number;
  letGoAt: number;
  /** The first tick he stood still after his let-go, NO_TICK where he never did. */
  restAt: number;
  /** The Pack Flankers' steps read while he stood: all, those that did not move, those straight for a side of the ride's line, of the turn's line, and the rest. */
  steps: number;
  still: number;
  forRide: number;
  forTurn: number;
  other: number;
  /** The bodies that headed for a side of a line, and those that headed for both sides of one in the ride. */
  bodies: number;
  bothSides: number;
  faults: number;
  firstFault: string;
}

/** One ride on the real modules: he stands for the Pack Flankers, rides `way`, turns a quarter for `roll` steps, lets go, and stands. */
function rideOf(way: Steer, roll: number, cap: number): Met {
  const w = unit(way);
  const t = unit(quarter(way));
  const name = `the way ${way.x},${way.y}, a quarter turn of ${roll}`;
  const met: Met = { name, roll, rolled: NONE, startAt: NO_TICK, letGoAt: NO_TICK, restAt: NO_TICK, steps: NONE, still: NONE, forRide: NONE, forTurn: NONE, other: NONE, bodies: NONE, bothSides: NONE, faults: NONE, firstFault: '' };
  const sides = new Map<number, Set<string>>();
  let before: { tick: number; at: { x: number; y: number }; stands: boolean; places: Map<number, { x: number; y: number }> } | null = null;
  const rider: LateLift = new LateLift(way, roll, (state) => {
    const was = before;
    const tick = state.clock.tick;
    // A step of the world between the two askings, the knight standing still at the first of them, after his let-go.
    if (was !== null && rider.letGoAt !== NO_TICK && was.tick > rider.letGoAt && tick === was.tick + ONCE && was.stands) {
      if (met.restAt === NO_TICK) met.restAt = was.tick;
      for (const e of state.enemies) {
        const p = e.role === FLANKER ? was.places.get(e.id) : undefined;
        if (p === undefined) continue;
        met.steps += ONCE;
        const d = { x: e.pos.x - p.x, y: e.pos.y - p.y };
        if (d.x === NONE && d.y === NONE) {
          met.still += ONCE;
          continue;
        }
        const ride = sideOf(was.at, w, p, d);
        const turned = sideOf(was.at, t, p, d);
        if (ride !== NONE) met.forRide += ONCE;
        if (turned !== NONE) met.forTurn += ONCE;
        if (ride === NONE && turned === NONE) met.other += ONCE;
        const said = sides.get(e.id) ?? new Set<string>();
        if (ride !== NONE) said.add(`ride ${ride}`);
        if (turned !== NONE) said.add(`turn ${turned}`);
        if (said.size > NONE) sides.set(e.id, said);
      }
    }
    const r = state.rider;
    before = { tick, at: { x: r.pos.x, y: r.pos.y }, stands: r.vel.x === NONE && r.vel.y === NONE, places: new Map(flankers(state).map((e) => [e.id, { x: e.pos.x, y: e.pos.y }])) };
  });
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: START, capSteps: cap });
  met.startAt = rider.startAt;
  met.letGoAt = rider.letGoAt;
  met.rolled = rider.letGoAt - rider.turnAt;
  met.bodies = sides.size;
  met.bothSides = [...sides.values()].filter((said) => said.size > ONCE).length;
  met.faults = run.faultCount;
  met.firstFault = run.faults[NONE] ?? '';
  return met;
}

/** The rides of this file, ridden once at the first asking: the scout, and every lift, parted by the steps the world took in its roll: no more than the look back (not kept), or more (kept). */
interface Rides { scoutAt: number; scoutFaults: string[]; cap: number; all: Met[]; notKept: Met[]; kept: Met[] }
let ridden: Rides | null = null;
function rides(): Rides {
  if (ridden !== null) return ridden;
  const scout = new LateLift(null);
  const scouted = bedRun('the scout of the Pack Flankers', BED_SEEDS[NONE], scout, { start: START });
  // The scout's calls, and after them the ride, the longest turn, the let-go, and the watch.
  const cap = scouted.steps + RIDE + STOP + ONCE + ONCE + WATCH;
  const all = ROLLS.flatMap((roll) => WAYS.map((way) => rideOf(way, roll, cap)));
  ridden = { scoutAt: scout.startAt, scoutFaults: scouted.faults, cap, all, notKept: all.filter((m) => m.rolled <= STOP), kept: all.filter((m) => m.rolled > STOP) };
  return ridden;
}

describe('addendum 046 on the real loop: a Pack Flanker\'s own step after the knight\'s let-go', () => {
  it('the rides are whole: the scout saw two Pack Flankers; each lift started on his step, let go, came to rest, and Pack Flankers stepped under the watch; a roll of one sample was not kept and one of the look back and one was', () => {
    const { scoutAt, scoutFaults, cap, all: ALL, notKept: NOT_KEPT, kept: KEPT } = rides();
    expect(scoutAt).not.toBe(NO_TICK);
    // The scout's one fault is his own word: he gave up on purpose, and the bed ended his ride there.
    expect(scoutFaults.length).toBe(ONCE);
    expect(scoutFaults[NONE]).toContain(SEEN_TWO);
    expect(ALL.length).toBe(ROLLS.length * WAYS.length);
    for (const m of ALL) {
      expect(m.startAt, m.name).toBe(scoutAt);
      expect(m.letGoAt, m.name).toBeGreaterThan(scoutAt);
      expect(m.rolled, m.name).toBeGreaterThanOrEqual(m.roll);
      expect(m.restAt, m.name).toBeGreaterThan(m.letGoAt);
      expect(m.steps - m.still, m.name).toBeGreaterThan(NONE);
    }
    for (const m of ALL.filter((r) => r.roll === ONCE)) expect(NOT_KEPT, m.name).toContain(m);
    for (const m of ALL.filter((r) => r.roll > STOP)) expect(KEPT, m.name).toContain(m);
    const sum = (list: Met[], of: (m: Met) => number): number => list.reduce((a, m) => a + of(m), NONE);
    const longer = ALL.filter((m) => m.rolled > m.roll);
    console.log(`  a Pack Flanker's step after a let-go: the scout saw two on the screen at tick ${scoutAt}; ${ALL.length} lifts of ${ROLLS.join(', ')} samples, each of at most ${cap} calls, watched ${WATCH} steps; ${longer.length} whose roll the world stepped longer than its samples (a hand inside it): ${longer.map((m) => `${m.name}, ${m.rolled} steps`).join('; ') || 'none'}`);
    for (const [word, list] of [['not kept', NOT_KEPT], ['kept', KEPT]] as const) console.log(`    ${word}, ${list.length} rides: ${sum(list, (m) => m.steps)} steps of Pack Flankers, ${sum(list, (m) => m.still)} still, ${sum(list, (m) => m.forRide)} straight for a side of the ride's line, ${sum(list, (m) => m.forTurn)} of the turn's, ${sum(list, (m) => m.other)} elsewhere; ${sum(list, (m) => m.bodies)} bodies that headed for a side`);
  });

  it('the readers: after a roll of no more than rider_stop_s the Pack Flankers step straight for a side of the line of the way he rode, and not one step heads for a side of the roll\'s line', () => {
    for (const m of rides().notKept) {
      expect(m.forRide, m.name).toBeGreaterThan(NONE);
      expect(m.forTurn, m.name).toBe(NONE);
    }
  });

  it('l.125, "Approach that point": of the steps that moved, more head straight for a side of his line than head anywhere else', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = rides();
    for (const m of NOT_KEPT) expect(m.forRide, m.name).toBeGreaterThan(m.other);
    for (const m of KEPT) expect(m.forTurn, m.name).toBeGreaterThan(m.other);
  });

  it('l.125, "on the side assigned at spawn": no Pack Flanker heads for one side at one step and for the other at another', () => {
    for (const m of rides().all) {
      expect(m.bodies, m.name).toBeGreaterThan(NONE);
      expect(m.bothSides, m.name).toBe(NONE);
    }
  });

  it('THE RED CONTROL: after a turn of more than rider_stop_s the Pack Flankers step straight for a side of the turn\'s line, and not one for a side of the ride\'s', () => {
    for (const m of rides().kept) {
      expect(m.forTurn, m.name).toBeGreaterThan(NONE);
      expect(m.forRide, m.name).toBe(NONE);
    }
  });

  it('the bed\'s guards find no fault on any such ride', () => {
    for (const m of rides().all) expect(`${m.faults} ${m.firstFault}`, m.name).toBe(`${NONE} `);
  });
});
