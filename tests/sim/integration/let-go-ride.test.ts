// ADDENDUM 046 ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md; row O1854 of
// work/OWED.md, marked for the first ten minutes of level 1: "a player lets go of the steer in the first
// seconds of every ride"). The rule is the rider's and his own files hold it (tests/sim/rider/let-go.test.ts,
// lift-measure.test.ts) on a fixture whose one module is the rider. What no file held is the other half of
// the plan's line, game-plan/GAME-PLAN-systems.md l.92, "Facing is the last direction ridden; he keeps it
// while standing still. Forward weapons use it", where every module is the real one: that after a thumb's
// roll the knight's own weapon strikes the way he rode and not the way of the roll. And the addendum names
// UNKNOWN "The readers. STATED by the builder, read in code and not measured on the page: the Pack Flanker
// and the director's heading read his speed, else `rider.dir`": what those two read is held here (his
// velocity, and the contract's wayForward of the state); that they read nothing else is STATED, read in
// src/sim/enemies/index.ts (riderLine) and src/sim/director/index.ts (heading), and not asked of them here.
// Held here on the bed's first level, each ride beside its TWIN, the knight who rode the same way for the
// same steps, never rolled, and let go on the same step. One clause a test:
//   rule 1, "On the tick the steering falls silent after a ride, rider.dir is set to the way he had
//     rider_stop_s before his last steering sample. From that tick on he keeps it while he stands": from his
//     let-go on, at every step, his way is the twin's to the bit;
//   rule 2, "rider.dir turns on the very tick the steering turns, as before": inside the roll his way is the
//     roll's and not the twin's, so the roll was a real one;
//   rule 2 and l.92, "The blade and the forward weapons ... are back on the kept way on the let-go tick":
//     every weapon's shape born after his let-go has the form and the aim of the twin's shape of the same
//     id, to the bit;
//   rule 4, "He comes to rest along the way he keeps ... So no reader hears two ways": from his let-go on
//     his velocity is the twin's to the bit;
//   The readers, "read his speed, else rider.dir, and so read the kept way from the let-go tick on": from
//     his let-go on the contract's wayForward of the state is the twin's to the bit, and is the turn's way
//     where the turn was kept;
//   rule 5, "The side his picture shows goes back with the way": from his let-go on his side is the twin's,
//     on every ride with a part sideways;
//   THE RED CONTROL, the rider's clause (b), "a turn of more than rider_stop_s steps is kept, as built": the
//     knight whose turn lasted one step more keeps the turn's way, and his weapon strikes there and not
//     where the twin's does: so the clauses above are held by the rule and not by a weapon that reads no way;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// NOT REACHED BY THE BUILT RULE and so not asked here (the addendum, What is UNKNOWN): the side of a knight
// who rode straight up or down and rolled sideways; the test counts such lifts and says them.
// NOT HELD HERE, each held in a file of this folder: rule 2's "a weapon that fires inside the roll strikes
// the roll's way" (roll-strike-ride.test.ts); rule 3, a tap from a standstill (tap-ride.test.ts,
// tap-deadzone-ride.test.ts) and the first ride after a carry (carry-ride.test.ts); rule 6, the told side
// (told-lift-ride.test.ts); the director's own places after a lift (spawn-lift-ride.test.ts); a Pack
// Flanker's own step (flanker-lift-ride.test.ts).
// NOT HELD in any: a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf, wayForward } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import * as bed from './bed';
import { BED_SEEDS, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
/** The bed's rider of this file, taken by name so that the file runs where he is not yet. */
type Lift = BedRider & { letGoAt: number };
const LiftRider = (bed as unknown as { LiftRider: new (way: Steer, ride: number, turn: Steer | null, roll: number, seen?: (state: State) => void) => Lift }).LiftRider;

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the turn: twice his time to full ride and to a halt, so he rode his way for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps of a ride of this file: half the time of the first caption, in which his weapon strikes after his let-go. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) / TWO;
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The two turns of a lift: a quarter turn (a thumb's roll) and a half turn (a stick that swings past its middle). */
const TURNS: readonly (readonly [string, (way: Steer) => Steer])[] = [
  ['a quarter turn', (way) => ({ type: 'steer', x: -way.y, y: way.x })],
  ['a half turn', (way) => ({ type: 'steer', x: -way.x, y: -way.y })],
];
/** The rolls that are not kept: the least, one step, and the most, the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];

/** What one step of a ride showed, read before the step that follows it. */
interface Seen { tick: number; dir: string; vel: string; facing: number; fwd: string }
/** A weapon's shape as it was first seen. */
interface Born { id: number; from: number; weapon: string; form: string; kind: string; aim: string }
/** What a ride of this file met. */
interface Met { name: string; letGoAt: number; steps: Seen[]; shapes: Born[]; faults: number; firstFault: string; hits: number }

/** The aim of a shape: every field of it that is no place, as written. */
function aimOf(shape: object): string {
  const { x: _x, y: _y, x0: _x0, y0: _y0, x1: _x1, y1: _y1, ...rest } = shape as Record<string, unknown>;
  return JSON.stringify(rest);
}

/** One ride on the real modules: `way` for RIDE steps, `turn` for `roll` more, a let-go, and he stands. */
function rideOf(view: string, st: RunStart, way: Steer, turn: Steer | null, roll: number): Met {
  const steps: Seen[] = [];
  const shapes: Born[] = [];
  let newest = NONE;
  const rider = new LiftRider(way, RIDE, turn, roll, (state) => {
    const r = state.rider;
    const fwd = wayForward(state);
    steps.push({ tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, facing: r.facing, fwd: `${fwd.x},${fwd.y}` });
    for (const s of state.shapes) {
      if (s.id <= newest) continue;
      newest = s.id;
      shapes.push({ id: s.id, from: s.from, weapon: s.weapon, form: `${s.form} ${s.phase}`, kind: s.shape.kind, aim: aimOf(s.shape) });
    }
  });
  const name = `${view}, the way ${way.x},${way.y}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y} for ${roll}`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: st, capSteps: STEPS });
  return { name, letGoAt: rider.letGoAt, steps, shapes, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', hits: run.facts.rider.hits };
}

/** A lift and its twin: the knight who rolled, and the knight who rode the same steps straight. */
interface Pair { name: string; way: Steer; lift: Met; twin: Met }

/** Every lift of a view whose roll is `roll` steps, each beside its twin. */
function pairsOf(view: string, st: RunStart, roll: number): Pair[] {
  const pairs: Pair[] = [];
  for (const way of WAYS) {
    const twin = rideOf(view, st, way, null, roll);
    for (const [, turned] of TURNS) {
      const lift = rideOf(view, st, way, turned(way), roll);
      pairs.push({ name: lift.name, way, lift, twin });
    }
  }
  return pairs;
}

/** The steps of a ride from its let-go on: the step after the one he was asked on, and all after. */
function after(m: Met): Seen[] {
  return m.steps.filter((s) => s.tick > m.letGoAt);
}

/** The shapes of a ride born after its let-go. */
function bornAfter(m: Met): Born[] {
  return m.shapes.filter((s) => s.from > m.letGoAt);
}

/** The rides of this file, ridden once at the first asking: the lifts that are not kept, and those of one step more. */
let ridden: { notKept: Pair[]; kept: Pair[] } | null = null;
function rides(): { notKept: Pair[]; kept: Pair[] } {
  ridden ??= {
    notKept: VIEWS.flatMap(([view, st]) => ROLLS.flatMap((roll) => pairsOf(view, st, roll))),
    kept: VIEWS.flatMap(([view, st]) => pairsOf(view, st, STOP + ONCE)),
  };
  return ridden;
}

describe('addendum 046 on the real loop: after a roll of no more than rider_stop_s the knight and his weapon keep the way he rode', () => {
  it('the rides are whole: every lift let go on its twin\'s step, was watched after it, and his weapon struck after it', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = rides();
    expect(NOT_KEPT.length).toBe(VIEWS.length * ROLLS.length * WAYS.length * TURNS.length);
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT]) {
      expect(lift.letGoAt, name).not.toBe(NO_TICK);
      expect(lift.letGoAt, name).toBe(twin.letGoAt);
      expect(after(lift).length, name).toBeGreaterThan(STOP);
      expect(after(lift).map((s) => s.tick), name).toEqual(after(twin).map((s) => s.tick));
      expect(bornAfter(twin).length, name).toBeGreaterThanOrEqual(TWO);
    }
    const struck = NOT_KEPT.map((p) => bornAfter(p.twin).length);
    console.log(`  the let-go on the real loop: ${NOT_KEPT.length} lifts of ${ROLLS.join(' and ')} steps and ${KEPT.length} of ${STOP + ONCE} at ${VIEWS.length} views, each beside its twin; he rides ${RIDE} steps, the ride is ${STEPS} steps; shapes born after a let-go: ${Math.min(...struck)} to ${Math.max(...struck)}; hits on a knight in those steps: ${[...NOT_KEPT, ...KEPT].reduce((n, p) => n + p.lift.hits, NONE)}`);
  });

  it('rule 1: from his let-go on, at every step, his way is the way of the twin who never rolled, to the bit', () => {
    const NOT_KEPT = rides().notKept;
    for (const { name, lift, twin } of NOT_KEPT) expect(after(lift).map((s) => `${s.tick}: ${s.dir}`), name).toEqual(after(twin).map((s) => `${s.tick}: ${s.dir}`));
  });

  it('rule 2: inside the roll his way is the roll\'s and not the twin\'s', () => {
    const NOT_KEPT = rides().notKept;
    for (const { name, lift, twin } of NOT_KEPT) {
      const at = lift.steps.findIndex((s) => s.tick === lift.letGoAt);
      expect(at, name).toBeGreaterThan(NONE);
      expect(lift.steps[at]!.dir, name).not.toBe(twin.steps[at]!.dir);
    }
  });

  it('rule 2 and the plan\'s l.92: every weapon\'s shape born after his let-go has the form and the aim of the twin\'s shape of the same id', () => {
    const NOT_KEPT = rides().notKept;
    for (const { name, lift, twin } of NOT_KEPT) {
      expect(bornAfter(lift), name).toEqual(bornAfter(twin));
    }
  });

  it('rule 4: from his let-go on his velocity is the twin\'s to the bit, so he comes to rest along the way he keeps', () => {
    const NOT_KEPT = rides().notKept;
    for (const { name, lift, twin } of NOT_KEPT) expect(after(lift).map((s) => `${s.tick}: ${s.vel}`), name).toEqual(after(twin).map((s) => `${s.tick}: ${s.vel}`));
  });

  it('the readers: from his let-go on the way forward that the Pack Flanker\'s line and the director\'s heading read of a standing knight is the twin\'s, and the turn\'s where the turn was kept', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = rides();
    for (const { name, lift, twin } of NOT_KEPT) expect(after(lift).map((s) => `${s.tick}: ${s.fwd}`), name).toEqual(after(twin).map((s) => `${s.tick}: ${s.fwd}`));
    // He stands at the end of the ride, so the two read the way forward there and not his speed.
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT]) {
      const last = after(lift).length - ONCE;
      expect(after(lift)[last]!.vel, name).toBe(`${NONE},${NONE}`);
      expect(after(twin)[last]!.vel, name).toBe(`${NONE},${NONE}`);
    }
    for (const { name, lift, twin } of KEPT) {
      const last = after(lift).length - ONCE;
      expect(after(lift)[last]!.fwd, name).not.toBe(after(twin)[last]!.fwd);
    }
  });

  it('rule 5: from his let-go on the side his picture shows is the twin\'s', () => {
    const NOT_KEPT = rides().notKept;
    // NOT REACHED BY THE BUILT RULE, as the addendum says of it (What is UNKNOWN: "a ride straight up or down
    // since he last stood whose last steps pass facing_flip_deadzone: the picture still flips, the way is
    // kept. Left until it is seen; a cure needs a word of the contract"): such rides are counted and said,
    // and nothing is asked of them here.
    const sideways = NOT_KEPT.filter((p) => p.way.x !== NONE);
    const straight = NOT_KEPT.filter((p) => p.way.x === NONE);
    expect(sideways.length).toBeGreaterThan(straight.length);
    for (const { name, lift, twin } of sideways) expect(after(lift).map((s) => s.facing), name).toEqual(after(twin).map((s) => s.facing));
    const flipped = straight.filter((p) => after(p.lift).some((s, i) => s.facing !== after(p.twin)[i]!.facing));
    console.log(`  the side at a let-go: the twin's in all ${sideways.length} lifts of a ride with a part sideways; of the ${straight.length} lifts of a ride straight up or down, ${flipped.length} keep the roll's side (not reached by the built rule, said in the addendum)`);
  });

  it('THE RED CONTROL: a turn of one step more than rider_stop_s is kept, and his weapon strikes the turn\'s way and not the twin\'s', () => {
    const KEPT = rides().kept;
    expect(KEPT.length).toBe(VIEWS.length * WAYS.length * TURNS.length);
    for (const { name, lift, twin } of KEPT) {
      const last = after(lift).length - ONCE;
      expect(after(lift)[last]!.dir, name).not.toBe(after(twin)[last]!.dir);
      const mine = bornAfter(lift);
      const his = bornAfter(twin);
      expect(mine.map((s) => s.id), name).toEqual(his.map((s) => s.id));
      // Not shape for shape: after a quarter turn that also turns his side, a cut on his other hand may lie
      // where a cut of the twin's lies. The two strike two ways, so the lists part.
      expect(mine.map((s) => s.aim), name).not.toEqual(his.map((s) => s.aim));
    }
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = rides();
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT]) {
      expect([name, lift.faults, lift.firstFault], name).toEqual([name, NONE, '']);
      expect([name, twin.faults, twin.firstFault], name).toEqual([name, NONE, '']);
    }
  });
});
