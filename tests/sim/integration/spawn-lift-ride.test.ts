// A SPAWN PLACE AFTER A LIFT ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, What is
// UNKNOWN: "The readers. STATED by the builder, read in code and not measured on the page: the Pack Flanker
// and the director's heading read his speed, else rider.dir, and so read the kept way from the let-go tick
// on"; row O1940 of work/OWED.md). Half the bodies of the waves come in ahead of the knight (game-plan/
// BALANCE.md l.336 to l.339: spawn_ahead_share of the places fall in the arc of spawn_ahead_arc_deg "ahead
// of where the knight is riding"), and of a knight who stands the director reads the way forward
// (src/sim/director/index.ts, heading). So a thumb that rolls as it lifts would turn where the next foes of
// a standing knight come from. tests/sim/integration/let-go-ride.test.ts holds the way forward of the state
// after a lift and says "no Pack Flanker's step and no spawn place is compared here". Held here where every
// module is the real one, on the bed's first level: the director's own places, read on the step it lays
// each body, of a knight who rolled and let go beside his TWIN who rode the same steps straight. One
// clause a test:
//   the reader: every body the director lays after his let-go comes in on the bearing the twin's body of
//     the same id comes in on, from the middle of the view, after a roll of no more than rider_stop_s;
//   THE RED CONTROL: after a roll of one step more, which is kept (rule 7), bodies of every ride come in
//     on another bearing than the twin's, and others on the twin's: the places drawn ahead of him turn
//     with the way he keeps, the places drawn round the whole ring do not;
//   and the bed's guards on every such ride.
// THE MEASURE: a bearing is read from the view's middle (the director lays a place from there: its
// edgePoint), on the step the body is laid, before any body moves. The bearing and not the place: the two
// knights stand a few steps of the roll apart, and where a solid of the field blocks a place the director
// puts it further out along its own bearing (ENEMIES-behaviours.md l.29, its freeOutward), for the one
// knight and not for the other (counted and said). The two sums differ in their last bits too: NEAR, one
// part of the steer's grid of a whole turn's sine, is the test's own bound, far under any turn of the
// grid's ways and far over a rounding.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): at the data's own start and at a view of 1 BY
// NAME (ZOOM_NONE): the ring of the places is the view's own, so both are ridden.
// NOT ASKED: a body laid while he still rides or inside the roll (rule 2: "While he rides, nothing moves");
// the first test asks that every body of these rides is laid after he has come to rest.
// NOT HELD HERE: a Pack Flanker's own step (the bed's first level lays none in these steps; it is held
// where they have come, in flanker-lift-ride.test.ts); a level with walls, where a place shifts to another
// edge; a place of an event of the director; a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the turn: twice his time to full ride and to a halt. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps of a ride of this file: the time of the first caption, in which the waves lay their first bodies. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s'));
/** The test's own bound of two bearings that are one: one part of the steer's grid, of the sine of the angle between them. */
const NEAR = ONCE / STEER_GRID;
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
/** The roll that is kept: one step more than the look back. */
const KEPT = STOP + ONCE;
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];

/** A body as the director laid it: its place from the view's middle on that step, and whether the knight stood. */
interface Laid { id: number; tick: number; body: string; dx: number; dy: number; atRest: boolean }
/** What a ride of this file met. */
interface Met { name: string; letGoAt: number; laid: Laid[]; faults: number; firstFault: string; ridden: number }

/** The real modules, with every body the director lays in its step 4 handed to `note` before anything else moves. */
function withWatch(note: (laid: Laid) => void): Modules {
  const real = buildModules();
  return {
    ...real,
    director: {
      ...real.director,
      spawn(state, ctx) {
        const first = state.nextId.enemy;
        real.director.spawn(state, ctx);
        const r = state.rider;
        for (const e of state.enemies) {
          if (e.id < first) continue;
          note({ id: e.id, tick: state.clock.tick, body: e.body, dx: e.pos.x - state.view.x, dy: e.pos.y - state.view.y, atRest: r.vel.x === NONE && r.vel.y === NONE });
        }
      },
    },
  };
}

/** One ride on the real modules: `way` for RIDE steps, `turn` for `roll` more, a let-go, and he stands. */
function rideOf(view: string, st: RunStart, way: Steer, turn: Steer | null, roll: number): Met {
  const laid: Laid[] = [];
  const rider = new LiftRider(way, RIDE, turn, roll);
  const name = `${view}, the way ${way.x},${way.y}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y}`} for ${roll}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: st, capSteps: STEPS, modules: withWatch((l) => laid.push(l)) });
  return { name, letGoAt: rider.letGoAt, laid, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** A lift and its twin: the knight who rolled, and the knight who rode the same steps straight. */
interface Pair { name: string; lift: Met; twin: Met }

/** Every lift of a view whose roll is `roll` steps, each beside its twin. */
function pairsOf(view: string, st: RunStart, roll: number): Pair[] {
  const pairs: Pair[] = [];
  for (const way of WAYS) {
    const twin = rideOf(view, st, way, null, roll);
    for (const [, turned] of TURNS) {
      const lift = rideOf(view, st, way, turned(way), roll);
      pairs.push({ name: lift.name, lift, twin });
    }
  }
  return pairs;
}

/** True where the two bodies came in on one bearing from the view's middle: the same side, and no sine between them. */
function onOne(a: Laid, b: Laid): boolean {
  const both = hypot(a.dx, a.dy) * hypot(b.dx, b.dy);
  return a.dx * b.dx + a.dy * b.dy > NONE && Math.abs(a.dx * b.dy - a.dy * b.dx) < NEAR * both;
}

/** True where the two bodies came in equally far out along it too. */
function asFar(a: Laid, b: Laid): boolean {
  return Math.abs(hypot(a.dx, a.dy) - hypot(b.dx, b.dy)) < NEAR;
}

/** How many bodies both rides of a pair laid. */
function shared(a: Met, b: Met): number {
  return Math.min(a.laid.length, b.laid.length);
}

/** The rides of this file, ridden once at the first asking: the lifts that are not kept, and those of one step more. */
let ridden: { notKept: Pair[]; kept: Pair[] } | null = null;
function rides(): { notKept: Pair[]; kept: Pair[] } {
  ridden ??= {
    notKept: VIEWS.flatMap(([view, st]) => ROLLS.flatMap((roll) => pairsOf(view, st, roll))),
    kept: VIEWS.flatMap(([view, st]) => pairsOf(view, st, KEPT)),
  };
  return ridden;
}

describe('addendum 046 on the real loop: after a roll of no more than rider_stop_s the director lays the next bodies where it lays the twin\'s', () => {
  it('the rides are whole: the director laid the same bodies for the lift and the twin, on the same steps where the roll is not kept, every one after he had let go and come to rest', () => {
    const { notKept: NOT_KEPT, kept: KEPT_ROLLS } = rides();
    expect(NOT_KEPT.length).toBe(VIEWS.length * ROLLS.length * WAYS.length * TURNS.length);
    expect(KEPT_ROLLS.length).toBe(VIEWS.length * WAYS.length * TURNS.length);
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT_ROLLS]) {
      for (const m of [lift, twin]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.letGoAt, m.name).not.toBe(NO_TICK);
        expect(m.laid.length, m.name).toBeGreaterThanOrEqual(TWO);
        // After the let-go and the halt: the director reads the way forward of a knight who stands.
        expect(m.laid.filter((l) => l.tick > m.letGoAt + STOP && l.atRest).length, m.name).toBe(m.laid.length);
      }
      expect(lift.letGoAt, name).toBe(twin.letGoAt);
      // Body for body, as far as both rides came: after a kept roll a place may wait for a later step (not asked).
      const both = shared(lift, twin);
      expect(both, name).toBeGreaterThanOrEqual(TWO);
      expect(lift.laid.slice(NONE, both).map((l) => `${l.id} ${l.body}`), name).toEqual(twin.laid.slice(NONE, both).map((l) => `${l.id} ${l.body}`));
    }
    // A lift that is not kept moves no step of the director's.
    for (const { name, lift, twin } of NOT_KEPT) expect(lift.laid.map((l) => `${l.id} ${l.tick}`), name).toEqual(twin.laid.map((l) => `${l.id} ${l.tick}`));
    const counts = NOT_KEPT.map((p) => p.twin.laid.length);
    console.log(`  a spawn place after a lift on the real loop: ${NOT_KEPT.length} lifts of ${ROLLS.join(' and ')} steps and ${KEPT_ROLLS.length} of ${KEPT} at ${VIEWS.length} views, each beside its twin; he rides ${RIDE} steps, the ride is ${STEPS} steps; bodies laid after the let-go: ${Math.min(...counts)} to ${Math.max(...counts)} a ride`);
  });

  it('the reader: every body the director lays after his let-go comes in on the bearing the twin\'s body of the same id comes in on, from the middle of the view', () => {
    const NOT_KEPT = rides().notKept;
    let further = NONE;
    let all = NONE;
    for (const { name, lift, twin } of NOT_KEPT) {
      const off = lift.laid.flatMap((l, i) => (onOne(l, twin.laid[i]!) ? [] : [`${l.id} at ${l.dx},${l.dy}, the twin's at ${twin.laid[i]!.dx},${twin.laid[i]!.dy}`]));
      expect(off, name).toEqual([]);
      further += lift.laid.filter((l, i) => !asFar(l, twin.laid[i]!)).length;
      all += lift.laid.length;
    }
    console.log(`  the bearing is the twin's for all ${all} bodies of the ${NOT_KEPT.length} lifts; ${further} of them came in nearer or further out along it than the twin's (a solid of the field under the place: the director's own step outward, not asked)`);
  });

  it('THE RED CONTROL: after a roll of one step more, which is kept, bodies of every ride come in on another bearing than the twin\'s, and others on the twin\'s', () => {
    const KEPT_ROLLS = rides().kept;
    let moved = NONE;
    let all = NONE;
    for (const { name, lift, twin } of KEPT_ROLLS) {
      const both = shared(lift, twin);
      const elsewhere = lift.laid.slice(NONE, both).filter((l, i) => !onOne(l, twin.laid[i]!)).length;
      expect(elsewhere, name).toBeGreaterThanOrEqual(ONCE);
      expect(elsewhere, name).toBeLessThan(both);
      moved += elsewhere;
      all += both;
    }
    console.log(`  a kept roll turns the places ahead of him: ${moved} of ${all} bodies of the ${KEPT_ROLLS.length} kept rolls came in on another bearing than the twin's (the plan's share ahead: ${settingNumber('spawn_ahead_share')})`);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { notKept: NOT_KEPT, kept: KEPT_ROLLS } = rides();
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT_ROLLS]) {
      for (const m of [lift, twin]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
