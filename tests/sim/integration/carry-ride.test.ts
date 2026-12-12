// THE FIRST RIDE AFTER A CARRY ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule
// 3: "Kept as built: a tap from a standstill turns him to the tap; the first ride of a run; the first ride
// after a carry. Nothing is looked back at across a carry"; row O1940 of work/OWED.md). The let-go's rule
// looks back rider_stop_s, and its known cost is the flick straight out of a ride (rule 7). A knight who
// rides into the arch of game-plan/boss-cards/LA7-gloaming-glade.md (l.82 to l.84) comes out somewhere else,
// a quarter of a second later, with his thumb where it then is: what he rode before the arch is no way he
// means there, and a short ride out of the arch must turn him and his blade. The rider's own file holds it on
// a fixture whose one module is the rider (tests/sim/rider/let-go.test.ts, clause (h)); the three files of
// the let-go in this folder name it NOT HELD. Held here where every module is the real one, on the bed's
// first level, with the door asked in the loop's step 6 as a boss's role asks it (src/sim/contract/modules.ts,
// RiderModule.carry: "for a boss's role in step 6 (boss.move)"), each carried knight beside two more:
// his TWIN, who rode the flick's way from the first, was carried on the same step to the same place and
// flicked the same; and the knight who was NEVER CARRIED, who rode on the steps the others were in the arch
// and flicked on the same steps. One clause a test:
//   the contract's word of the door (modules.ts, RiderModule.carry): "in step 5 nothing of his steering runs
//     ...: it writes prev = pos (from) and no more, so his heading, his speed, vel and his facing stand as
//     they were at the ask", though his thumb has turned in the arch;
//   rule 3, "the first ride after a carry": from the first step he steers after it, through his let-go and
//     while he stands, his way is the twin's to the bit;
//   the plan's l.92 (game-plan/GAME-PLAN-systems.md), "Facing is the last direction ridden; he keeps it
//     while standing still. Forward weapons use it": every weapon's shape born after his let-go has the form
//     and the aim of the twin's shape of the same id;
//   rule 4, "He comes to rest along the way he keeps": from that step on his velocity is the twin's to the
//     bit;
//   the readers (the addendum, What is UNKNOWN: "the Pack Flanker and the director's heading read his
//     speed, else rider.dir"): when he stands again the contract's wayForward of the state is the twin's;
//   game-plan/BALANCE-feel.md l.519, facing_flip_deadzone: from a flick with a part sideways on, the side
//     his picture shows is the twin's;
//   rule 7, "a flick of rider_stop_s or less straight out of a ride is lost, and he keeps the way of the
//     ride", and THE RED CONTROL: the knight who was never carried keeps the ride's way and his weapon
//     strikes there; no carried knight stands his way, and no carried knight's weapon strikes as his does:
//     so the clauses above are held by the carry and not by a knight who would have stood so anyway;
//   and the bed's guards on every such ride.
// THE DOOR OF THIS FILE is a stand-in asker and no boss: laid over the real boss's step, it asks the real
// rider's door once, on the last step of the ride, with the card's own times (courtier.arch_pass_s, the wait;
// courtier.arch_arrival_grace_s, the safety after it) and the place the run began at. Nothing else of the
// card is here: no arch, no mark, no body.
// THE FLICKS: the least, one step, and the whole look back, rider_stop_s: the two ends of what the let-go's
// rule takes from a ride (rule 7).
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// NOT ASKED: the side after a flick straight up or down (he keeps the side he has: the rider's marked
// choice, held by his tests/sim/rider/face-told.test.ts; counted and said here).
// HELD IN A FILE OF ITS OWN: a first ride after a carry longer than the look back (carry-long-ride.test.ts).
// NOT HELD HERE: the Marksman's own arch on her own level (the role's files hold what she asks); rule 6
// (the told side); a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, ticksOf, wayForward } from '../../../src/sim/index';
import type { Ctx, InputBody, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The asker of this file is no body of the field. */
const NOBODY = -ONCE;
/** The name the carry of this file bears. */
const SOURCE = 'the carry of carry-ride.test.ts';
/** The look back of the let-go's rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the door is asked: twice his time to full ride and to a halt. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps the carry stands, as the Marksman's role counts them (src/sim/boss/marksman-la7.ts: one at the least). */
const PASS = Math.max(ONCE, ticksOf(settingNumber('courtier.arch_pass_s')));
/** The steps nothing can hurt him after he comes out, the card's own. */
const GRACE = ticksOf(settingNumber('courtier.arch_arrival_grace_s'));
/** The steps of a ride of this file: half the time of the first caption, in which his weapon strikes after the let-go. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) / TWO;
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The two flicks of a ride's way: a quarter turn off it, and straight back. */
const TURNS: readonly (readonly [string, (way: Steer) => Steer])[] = [
  ['a quarter turn', (way) => ({ type: 'steer', x: -way.y, y: way.x })],
  ['a half turn', (way) => ({ type: 'steer', x: -way.x, y: -way.y })],
];
/** The lengths of a flick: the least, one step, and the whole look back. */
const FLICKS: readonly number[] = [ONCE, STOP];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;

/** What one step of a ride showed, read before the step that follows it. */
interface Seen { tick: number; dir: string; vel: string; facing: number; fwd: string; pos: string; carried: boolean }
/** A weapon's shape as it was first seen. */
interface Born { id: number; from: number; weapon: string; form: string; kind: string; aim: string }
/** What a ride of this file met. */
interface Met {
  name: string;
  letGoAt: number;
  /** The tick of the asking before the first step he steers after the arch's steps. */
  outAt: number;
  /** The place the run began at, where the door puts him. */
  home: string;
  /** How often the door took the ask, and how often it said no. */
  laid: number;
  refused: number;
  steps: Seen[];
  shapes: Born[];
  faults: number;
  firstFault: string;
  ridden: number;
}

/** The aim of a shape: every field of it that is no place, as written. */
function aimOf(shape: object): string {
  const { x: _x, y: _y, x0: _x0, y0: _y0, x1: _x1, y1: _y1, ...rest } = shape as Record<string, unknown>;
  return JSON.stringify(rest);
}

/** The real modules, with `ask` called in step 6 after the real boss's own step: where a role asks the door. */
function withAsker(ask: (state: State, ctx: Ctx) => void): Modules {
  const real = buildModules();
  return {
    ...real,
    boss: {
      ...real.boss,
      move(state, ctx) {
        real.boss.move(state, ctx);
        ask(state, ctx);
      },
    },
  };
}

/**
 * One ride on the real modules: `way` for RIDE steps; the door asked in step 6 of the last of them (where
 * `carried`); PASS steps in the arch, in which his thumb goes to `flick`; `flick` for `flicks` steps more; a
 * let-go; and he stands. Where `flick` is null he holds `way` throughout: the twin. Where he is not
 * `carried` he rides `way` on through the arch's steps and flicks on the steps the others do.
 */
function rideOf(view: string, st: RunStart, way: Steer, flick: Steer | null, flicks: number, carried: boolean): Met {
  const steps: Seen[] = [];
  const shapes: Born[] = [];
  let newest = NONE;
  let asked = NONE;
  let due = false;
  let laid = NONE;
  let refused = NONE;
  let home: { x: number; y: number } | null = null;
  const seen = (state: State): void => {
    const r = state.rider;
    home ??= { x: r.pos.x, y: r.pos.y };
    // The rider's own count: an asking under an open overlay is none of his ride.
    if (state.run.overlay === null) {
      asked += ONCE;
      due = carried && asked === RIDE;
    }
    const fwd = wayForward(state);
    steps.push({ tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, facing: r.facing, fwd: `${fwd.x},${fwd.y}`, pos: `${r.pos.x},${r.pos.y}`, carried: r.carry !== undefined });
    for (const s of state.shapes) {
      if (s.id <= newest) continue;
      newest = s.id;
      shapes.push({ id: s.id, from: s.from, weapon: s.weapon, form: `${s.form} ${s.phase}`, kind: s.shape.kind, aim: aimOf(s.shape) });
    }
  };
  const modules = withAsker((state, ctx) => {
    if (!due || home === null) return;
    due = false;
    const at = state.clock.tick + PASS;
    const took = ctx.modules.rider.carry?.(state, ctx, { to: { x: home.x, y: home.y }, at, safeUntil: at + GRACE, by: NOBODY, source: SOURCE });
    if (took === true) laid += ONCE;
    else refused += ONCE;
  });
  const rider = carried ? new LiftRider(way, RIDE, flick, PASS + flicks, seen) : new LiftRider(way, RIDE + PASS, flick, flicks, seen);
  const name = `${view}, the way ${way.x},${way.y}, ${carried ? 'carried' : 'never carried'}, ${flick === null ? 'no turn' : `a flick to ${flick.x},${flick.y} for ${flicks}`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: st, capSteps: STEPS, modules });
  const out = steps[RIDE + PASS];
  const began = home as { x: number; y: number } | null;
  return {
    name, letGoAt: rider.letGoAt, outAt: out === undefined ? NO_TICK : out.tick, home: began === null ? '' : `${began.x},${began.y}`,
    laid, refused, steps, shapes, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps,
  };
}

/** A carried knight beside his two: the twin who rode the flick's way from the first, and the knight who was never carried. */
interface Trio { name: string; flick: Steer; carried: Met; twin: Met; never: Met }

/** Every carried flick of a view of `flicks` steps, each beside its two. */
function triosOf(view: string, st: RunStart, flicks: number): Trio[] {
  const twins = new Map(WAYS.map((way) => [`${way.x},${way.y}`, rideOf(view, st, way, null, flicks, true)] as const));
  const trios: Trio[] = [];
  for (const way of WAYS) {
    for (const [, turned] of TURNS) {
      const flick = turned(way);
      const carried = rideOf(view, st, way, flick, flicks, true);
      const never = rideOf(view, st, way, flick, flicks, false);
      trios.push({ name: carried.name, flick, carried, twin: twins.get(`${flick.x},${flick.y}`)!, never });
    }
  }
  return trios;
}

/** The steps of a ride from the first he steers after the arch: the step after the asking `outAt`, and all after. */
function fromOut(m: Met): Seen[] {
  return m.steps.filter((s) => s.tick > m.outAt);
}

/** The steps of a ride after the flick's let-go. */
function after(m: Met): Seen[] {
  return m.steps.filter((s) => s.tick > m.letGoAt);
}

/** The shapes of a ride born after the flick's let-go. */
function bornAfter(m: Met): Born[] {
  return m.shapes.filter((s) => s.from > m.letGoAt);
}

/** The rides of this file, ridden once at the first asking. */
let ridden: Trio[] | null = null;
function rides(): Trio[] {
  ridden ??= VIEWS.flatMap(([view, st]) => FLICKS.flatMap((flicks) => triosOf(view, st, flicks)));
  return ridden;
}

describe('addendum 046, rule 3, on the real loop: the first ride after a carry, however short, turns the knight and his weapon', () => {
  it('the rides are whole: the door took every ask once, he stood in the arch its steps and came out where the run began, let go on his two knights\' step, and a weapon struck after it', () => {
    const TRIOS = rides();
    expect(TRIOS.length).toBe(VIEWS.length * FLICKS.length * WAYS.length * TURNS.length);
    for (const { name, carried, twin, never } of TRIOS) {
      for (const m of [carried, twin, never]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.steps.length, m.name).toBe(STEPS);
        expect(m.letGoAt, m.name).not.toBe(NO_TICK);
        expect(m.outAt, m.name).not.toBe(NO_TICK);
        expect(m.letGoAt, m.name).toBeGreaterThan(m.outAt);
      }
      for (const m of [carried, twin]) {
        expect([m.laid, m.refused], m.name).toEqual([ONCE, NONE]);
        // In the arch at the askings of its steps, and at no other.
        expect(m.steps.map((s, i) => (s.carried ? i : NO_TICK)).filter((i) => i !== NO_TICK), m.name).toEqual(Array.from({ length: PASS }, (_, i) => RIDE + i));
        // He had ridden off, and comes out where the run began.
        expect(m.steps[RIDE + PASS - ONCE]!.pos, m.name).not.toBe(m.home);
        expect(m.steps[RIDE + PASS]!.pos, m.name).toBe(m.home);
      }
      expect([never.laid, never.refused], never.name).toEqual([NONE, NONE]);
      expect(never.steps.filter((s) => s.carried).length, never.name).toBe(NONE);
      expect([twin.outAt, twin.letGoAt], name).toEqual([carried.outAt, carried.letGoAt]);
      expect([never.outAt, never.letGoAt], name).toEqual([carried.outAt, carried.letGoAt]);
      expect(after(carried).length, name).toBeGreaterThan(STOP);
      expect(after(carried).map((s) => s.tick), name).toEqual(after(twin).map((s) => s.tick));
      expect(bornAfter(twin).length, name).toBeGreaterThanOrEqual(TWO);
      // The flick had a way to turn him from: as he comes out his way is not the twin's.
      expect(carried.steps[RIDE + PASS]!.dir, name).not.toBe(twin.steps[RIDE + PASS]!.dir);
    }
    const struck = TRIOS.map((t) => bornAfter(t.twin).length);
    console.log(`  the first ride after a carry on the real loop: ${TRIOS.length} flicks of ${FLICKS.join(' and ')} steps at ${VIEWS.length} views, each beside its twin and the knight who was never carried; he rides ${RIDE} steps, the arch is ${PASS}, the ride is ${STEPS} steps; shapes born after the let-go: ${Math.min(...struck)} to ${Math.max(...struck)} a ride`);
  });

  it('the contract\'s word of the door: while the carry stands nothing of his steering runs: his way, his speed and his side stand as at the ask though his thumb has turned, and he stays where he was taken from', () => {
    for (const { name, carried } of rides()) {
      const ask = carried.steps[RIDE]!;
      // He was carried out of a ride, and his thumb turned in the arch: the way he is asked at is not the flick's.
      expect(ask.vel, name).not.toBe(AT_REST);
      const arch = carried.steps.slice(RIDE, RIDE + PASS + ONCE);
      expect(arch.map((s) => [s.dir, s.vel, s.facing]), name).toEqual(arch.map(() => [ask.dir, ask.vel, ask.facing]));
      expect(arch.filter((s) => s.carried).map((s) => s.pos), name).toEqual(Array.from({ length: PASS }, () => ask.pos));
    }
  });

  it('rule 3: from the first step he steers after the carry, through his let-go and while he stands, his way is the way of the twin who rode the flick\'s way from the first, to the bit', () => {
    for (const { name, carried, twin } of rides()) expect(fromOut(carried).map((s) => `${s.tick}: ${s.dir}`), name).toEqual(fromOut(twin).map((s) => `${s.tick}: ${s.dir}`));
  });

  it('the plan\'s l.92: every weapon\'s shape born after his let-go has the form and the aim of the twin\'s shape of the same id', () => {
    for (const { name, carried, twin } of rides()) expect(bornAfter(carried), name).toEqual(bornAfter(twin));
  });

  it('rule 4: from the first step he steers after the carry his velocity is the twin\'s to the bit, so he comes to rest along the way he keeps', () => {
    for (const { name, carried, twin } of rides()) expect(fromOut(carried).map((s) => `${s.tick}: ${s.vel}`), name).toEqual(fromOut(twin).map((s) => `${s.tick}: ${s.vel}`));
  });

  it('the readers: when he stands again the way forward that the Pack Flanker\'s line and the director\'s heading read of a standing knight is the twin\'s', () => {
    for (const { name, carried, twin } of rides()) {
      const last = after(carried).length - ONCE;
      expect(after(carried)[last]!.vel, name).toBe(AT_REST);
      expect(after(twin)[last]!.vel, name).toBe(AT_REST);
      expect(after(carried)[last]!.fwd, name).toBe(after(twin)[last]!.fwd);
    }
  });

  it('facing_flip_deadzone: from a flick with a part sideways on, the side his picture shows is the twin\'s', () => {
    const TRIOS = rides();
    const sideways = TRIOS.filter((t) => t.flick.x !== NONE);
    const straight = TRIOS.filter((t) => t.flick.x === NONE);
    expect(sideways.length).toBeGreaterThan(straight.length);
    for (const { name, carried, twin } of sideways) expect(fromOut(carried).map((s) => s.facing), name).toEqual(fromOut(twin).map((s) => s.facing));
    // NOT ASKED (the rider's marked choice, held by his own file): after a flick straight up or down he keeps the side he has.
    const kept = straight.filter((t) => fromOut(t.carried).every((s) => s.facing === t.carried.steps[RIDE]!.facing));
    console.log(`  the side at the first ride after a carry: the twin's in all ${sideways.length} flicks with a part sideways; of the ${straight.length} flicks straight up or down, ${kept.length} keep the side he was carried with (the rider's choice, not asked here)`);
  });

  it('rule 7 and THE RED CONTROL: the knight who was never carried keeps the ride\'s way and his weapon strikes there; no carried knight stands his way, and no carried knight\'s weapon strikes as his does', () => {
    const TRIOS = rides();
    let lost = NONE;
    for (const { name, carried, never } of TRIOS) {
      // The flick straight out of a ride is lost: from his let-go on he stands the way he rode before it.
      expect(after(never).map((s) => s.dir), name).toEqual(after(never).map(() => never.steps[RIDE]!.dir));
      const last = after(carried).length - ONCE;
      if (after(carried)[last]!.dir === after(never)[last]!.dir) lost += ONCE;
      const mine = bornAfter(carried);
      const his = bornAfter(never);
      expect(mine.map((s) => s.id), name).toEqual(his.map((s) => s.id));
      // Not shape for shape: after a quarter turn that also turns his side, a cut on his other hand may lie
      // where a cut of the other's lies. The two strike two ways, so the lists part.
      expect(mine.map((s) => s.aim), name).not.toEqual(his.map((s) => s.aim));
    }
    console.log(`  the carry is what keeps the flick: ${lost} of ${TRIOS.length} carried knights stand the way of the knight who was never carried`);
    expect(lost).toBe(NONE);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    for (const { name, carried, twin, never } of rides()) {
      for (const m of [carried, twin, never]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
