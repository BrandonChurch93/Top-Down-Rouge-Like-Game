// A FIRST RIDE AFTER A CARRY THAT IS LONGER THAN THE LOOK BACK, ON THE REAL LOOP (row O1940 of work/OWED.md;
// named NOT HELD in the sibling carry-ride.test.ts, whose flicks are one step and the look back whole: "the
// two ends of what the let-go's rule takes from a ride"). THE WORDS, of
// kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md:
//   rule 1: "On the tick the steering falls silent after a ride, `rider.dir` is set to the way he had
//     `rider_stop_s` before his last steering sample";
//   rule 3: "Kept as built: ... the first ride after a carry. Nothing is looked back at across a carry";
//   rule 7: "a flick of `rider_stop_s` or less straight out of a ride is lost, and he keeps the way of the
//     ride".
// WHY: in the sibling the carry is what keeps the flick, and the knight who was never carried loses it.
// Past the look back the two rules meet: the look back of rule 1 no longer reaches the arch, so the way he
// keeps is the flick's by rule 1 with a carry and without one. A rider that kept the first ride after a
// carry by some other road than rule 1 (a mark it forgets, a count that runs on from the arch) could keep
// the short flick and lose the longer one. Held here where every module is the real one, on the bed's first
// level, the door asked in the loop's step 6 as a boss's role asks it, each carried knight beside three:
// his TWIN, who rode the flick's way from the first, was carried on the same step to the same place and
// flicked the same; the knight who was NEVER CARRIED, who rode on the steps the others were in the arch and
// flicked on the same steps; and THE BORDER, the knight never carried whose flick is the look back whole
// and no step more. One clause a test:
//   the contract's word of the door (src/sim/contract/modules.ts, RiderModule.carry): while the carry
//     stands his heading, his speed and his side stand as at the ask, though his thumb has turned;
//   rule 3: from the first step he steers after the carry, through his let-go and while he stands, his way
//     is the twin's to the bit;
//   the plan's l.92 (game-plan/GAME-PLAN-systems.md): every weapon's shape born after his let-go has the
//     form and the aim of the twin's shape of the same id;
//   rule 4: from that step on his velocity is the twin's to the bit;
//   the readers: when he stands again the contract's wayForward of the state is the twin's;
//   game-plan/BALANCE-feel.md l.519, facing_flip_deadzone: from a flick with a part sideways on, the side
//     his picture shows is the twin's;
//   rule 1 past the look back: the knight who was never carried keeps the flick's way too: from the let-go
//     on his way is the carried knight's at every step, and the way forward he stands with is his;
//   THE RED CONTROL, rule 7 at its border: the knight never carried whose flick is the look back whole
//     keeps the way of the ride, and no carried knight stands his way: so the flicks of this file begin on
//     the first step past what rule 7 takes, and the clause above is held by a rule with a border;
//   and the bed's guards on every such ride.
// THE DOOR OF THIS FILE is the sibling's: a stand-in asker and no boss, laid over the real boss's step, that
// asks the real rider's door once, on the last step of the ride, with the card's own times
// (courtier.arch_pass_s, courtier.arch_arrival_grace_s) and the place the run began at.
// THE FLICKS: the look back and one step more, the first that rule 7 does not take; and the look back twice.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// NOT ASKED: the side after a flick straight up or down (the rider's marked choice, held by his
// tests/sim/rider/face-told.test.ts; counted and said here); the aim of the weapon of the knight never
// carried beside the carried knight's (the two stand in two places).
// NOT HELD HERE: the flicks of the look back and less (the sibling's); the Marksman's own arch on her own
// level; rule 6 (the told side); a second carry; a real thumb.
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
const SOURCE = 'the carry of carry-long-ride.test.ts';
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
/** The lengths of a flick: the look back and one step more, the first that rule 7 does not take, and the look back twice. */
const FLICKS: readonly number[] = [STOP + ONCE, TWO * STOP];
/** The flick of the border: the look back whole, the longest that rule 7 takes. */
const BORDER = STOP;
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

/** A carried knight beside his three: the twin who rode the flick's way from the first, the knight who was never carried, and the border: never carried, his flick the look back whole. */
interface Trio { name: string; flick: Steer; carried: Met; twin: Met; never: Met; border: Met }

/** Every carried flick of a view of `flicks` steps, each beside its three. */
function triosOf(view: string, st: RunStart, flicks: number): Trio[] {
  const twins = new Map(WAYS.map((way) => [`${way.x},${way.y}`, rideOf(view, st, way, null, flicks, true)] as const));
  const trios: Trio[] = [];
  for (const way of WAYS) {
    for (const [, turned] of TURNS) {
      const flick = turned(way);
      const carried = rideOf(view, st, way, flick, flicks, true);
      const never = rideOf(view, st, way, flick, flicks, false);
      const border = rideOf(view, st, way, flick, BORDER, false);
      trios.push({ name: carried.name, flick, carried, twin: twins.get(`${flick.x},${flick.y}`)!, never, border });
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

describe('addendum 046, rules 1, 3 and 7, on the real loop: a first ride after a carry that is longer than the look back turns the knight and his weapon, as it turns the knight who was never carried', () => {
  it('the rides are whole: the door took every ask once, he stood in the arch its steps and came out where the run began, let go on his two knights\' step, a weapon struck after it, and every flick is longer than the look back', () => {
    const TRIOS = rides();
    expect(TRIOS.length).toBe(VIEWS.length * FLICKS.length * WAYS.length * TURNS.length);
    for (const flicks of FLICKS) expect(flicks).toBeGreaterThan(STOP);
    expect(Math.min(...FLICKS)).toBe(BORDER + ONCE);
    for (const { name, carried, twin, never, border } of TRIOS) {
      // The border: never carried, whole, and let go before the others by the steps his flick is shorter.
      expect([border.ridden, border.steps.length, border.laid, border.refused], border.name).toEqual([STEPS, STEPS, NONE, NONE]);
      expect(border.steps.filter((s) => s.carried).length, border.name).toBe(NONE);
      expect(border.letGoAt, border.name).not.toBe(NO_TICK);
      expect(border.letGoAt, border.name).toBeLessThan(never.letGoAt);
      expect(after(border).length, border.name).toBeGreaterThan(STOP);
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
    console.log(`  a first ride after a carry, longer than the look back of ${STOP} steps, on the real loop: ${TRIOS.length} flicks of ${FLICKS.join(' and ')} steps at ${VIEWS.length} views, each beside its twin, the knight who was never carried and the border; he rides ${RIDE} steps, the arch is ${PASS}, the ride is ${STEPS} steps; shapes born after the let-go: ${Math.min(...struck)} to ${Math.max(...struck)} a ride`);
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

  it('rule 1 past the look back: the knight who was never carried keeps the flick\'s way too: from the let-go on his way is the carried knight\'s at every step, and the way forward he stands with is his', () => {
    const TRIOS = rides();
    for (const { name, carried, never } of TRIOS) {
      expect(after(never).map((s) => `${s.tick}: ${s.dir}`), name).toEqual(after(carried).map((s) => `${s.tick}: ${s.dir}`));
      // The flick turned him: the way he stands is not the way he rode before it.
      expect(after(never).filter((s) => s.dir === never.steps[RIDE]!.dir).length, name).toBe(NONE);
      const last = after(never).length - ONCE;
      expect(after(never)[last]!.vel, name).toBe(AT_REST);
      expect(after(never)[last]!.fwd, name).toBe(after(carried)[last]!.fwd);
    }
    console.log(`  past the look back the carry keeps nothing more: all ${TRIOS.length} knights who were never carried stand the way of the carried knight`);
  });

  it('THE RED CONTROL, rule 7 at its border: the knight never carried whose flick is the look back whole keeps the way of the ride, and no carried knight stands his way', () => {
    const TRIOS = rides();
    let lost = NONE;
    for (const { name, carried, border } of TRIOS) {
      // His flick is lost: from his let-go on he stands the way he rode before it.
      expect(after(border).map((s) => s.dir), name).toEqual(after(border).map(() => border.steps[RIDE]!.dir));
      const mine = after(carried);
      const his = after(border);
      if (mine[mine.length - ONCE]!.dir === his[his.length - ONCE]!.dir) lost += ONCE;
    }
    console.log(`  the border of rule 7: a flick of ${BORDER} steps straight out of a ride is lost in all ${TRIOS.length}, a flick of ${BORDER + ONCE} in none; ${lost} of ${TRIOS.length} carried knights stand the way of the border's knight`);
    expect(lost).toBe(NONE);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    for (const { name, carried, twin, never, border } of rides()) {
      for (const m of [carried, twin, never, border]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
