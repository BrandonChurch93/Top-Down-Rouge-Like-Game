// ROW O3546: A FOOD BARREL LEFT FAR BEHIND FOR A TIME GIVES ITS PLACE BACK.
//
// THE RULING (the lead's rf124 (1) of Dec 13, 2026, 1:27 AM MT, by Brandon's yes of 12:09 AM MT that day): "a
// food barrel left far behind for a time gives its place back, so that what a knight leaves behind on level 1
// does not fill the three food places for good ... a standard breakable keeps BALANCE-build.md l.132". And his
// rf125 of 1:38 AM MT, his own reading where the plan settles nothing, the lines this file holds:
//   "(1) NO NEW SETTING ... The barrel takes the plans one far pair BY REFERENCE: the rule reads
//    despawn_far_margin_L and despawn_far_delay_s. One rule, one pair; no number is typed in code.
//    (2) MEASURED FROM the visible screen edge, as l.400 says ... A food breakable that lies more than the
//    margin beyond the visible screen edge, unbroken, continuously for the delay, is silently removed with no
//    rewards. That is a scripted removal in the sense of l.132: its place is released at that step.
//    (3) NOTHING is placed in its stead at once. The next food opportunity places by the plans own schedule
//    (l.122)."
//
// THE PLAN:
//  - game-plan/BALANCE-feel.md l.400: "`despawn_far_margin_L = 4.00 L` beyond the visible screen edge
//    continuously for `despawn_far_delay_s = 4.00 s` (the single far-recycle rule across the plan) ... silently
//    removed with no rewards"; l.404, logical off screen: "an entity's full bounding box lies outside the
//    current logical camera rectangle".
//  - game-plan/BALANCE-build.md l.122: "One opportunity every `food_every_s` = 70 wave s. Odd opportunities
//    place a food breakable; even opportunities mark the next eligible regular in stable order ...
//    `food_field_cap` = 3 reserved+loose"; l.132: "Food due while its limit is full skips that scheduled
//    opportunity. Reserve the slot from spawn to break, death or scripted removal, then transfer the same
//    reservation to the loose pickup or release it on removal"; l.130: "No loot opportunity restarts on leaving
//    view" (a standard breakable's, which this row leaves as it is).
//
// THE FAULT IT IS WRITTEN RED FOR: a food breakable stood to the level's end wherever it was laid, so three of
// them a knight had ridden away from held the three places and every later opportunity was skipped
// (tests/sim/field/food-held-ride.test.ts, clause (9), "THE FINDING", holds it of the bed's kiter).
//
// HOW FAR AND HOW LONG ARE READ HERE, as the enemies' far removal reads the same pair (src/sim/enemies/index.ts,
// cleanUp and pastEdge): the breakable's box (its centre and its radius) lies MORE than the margin past the
// edge of the view; it stands through `delay` world ticks so seen and is off the field on the next.
//
// THE STAGE (clauses (1) to (8)): the real field and rider on the contract's fixture (./helpers.ts), the knight's
// riding away made by moving the view and the knight together. One clause a test, each at the data's own
// start of the view and at a view of 1 BY NAME (ZOOM_NONE): none is a clause of the view.
//   (1) the pair is the plan's one far pair, a margin and a whole count of ticks, and a food breakable is
//       born nearer than the margin;
//   (2) one that lies more than the margin past the edge stands through the delay and is off the field on the
//       next world tick;
//   (3) "silently removed with no rewards": no break is told, no food and no gold is laid;
//   (4) "its place is released at that step": with the limit full of breakables an opportunity is skipped;
//       when they have left, the limit holds nothing, "NOTHING is placed in its stead at once", and the next
//       opportunity of the schedule makes its food;
//   (5) "continuously": one that comes back inside the margin before the delay is full stands, and its time
//       begins anew;
//   (6) "more than the margin": one a hair inside the margin stands however long; a hair beyond, it leaves;
//   (7) "a standard breakable keeps BALANCE-build.md l.132": the standard breakables as far and as long stand
//       where they were laid;
//   (8) the row is not widened (rf125 (6)(b)): a loose food as far and as long lies where it lay.
// THE RIDE (clauses (9) to (12)): the bed's kiter (tests/sim/integration/bed.ts, EveryTickRider), kept alive,
// through the whole first level on the real loop, both seeds of the bed, at both views.
//   (9) no food breakable stands at the end of a world tick with the delay full;
//  (10) every food breakable that left the field unbroken left by this rule, and on one ride at least one did;
//  (11) "does not fill the three food places for good": on one ride at least an opportunity makes its food
//       after a breakable has left so;
//  (12) rf125 (6)(a): no food breakable of these rides is born beyond the margin.
// THE RECKONING OF THE RIDE is the test's own, at the end of each step that moved the world tick with the run
// live (the field's clean-up runs on those alone): far or not by the box and the view of that moment.
//
// NOT HELD HERE: the knight who stands (a breakable he never leaves is never far: ./food-held-ride.test.ts,
// clause (9), holds that it stands); a carrier of food (a body: the enemies' own far removal lifts its
// reservation, ./food-held-ride.test.ts, clause (7)); a level with walls.
//
// No number of the game is typed here: the margin, the delay, the limit and the schedule are read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { RunStart, State, Vec } from '../../../src/sim/index';
import { PICKUP, PROP, field } from '../../../src/sim/field/index';
import { BED_SEEDS, CAP_STEPS, EveryTickRider, level, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): each
// ride is the whole of a level and is made by the first clause that asks for it.
vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

const NONE = 0;
const ONE = 1;
/** The most faults one clause prints. */
const SHOWN = 5;
const shown = (faults: readonly string[]): string => `${faults.length} such; the first: ${faults.slice(NONE, SHOWN).join('; ')}`;

/** The plan's one far pair (game-plan/BALANCE-feel.md l.400). */
const MARGIN = settingNumber('despawn_far_margin_L');
const DELAY = ticksOf(settingNumber('despawn_far_delay_s'));
const CAP = settingNumber('food_field_cap');
const FOOD = ticksOf(settingNumber('food_every_s'));
const WAIT = ticksOf(settingNumber('food_carrier_fallback_s'));
const HEAL = settingNumber('food_heal');
/** A hair of a length: the root of the machine's own step of a number, of that length. */
const hair = (size: number): number => size * Math.sqrt(Number.EPSILON);

const VIEWS: readonly (readonly [string, Partial<RunStart>])[] = [
  ['the data\'s own start of the view', {}],
  ['a view of 1, by name (ZOOM_NONE)', { fieldZoomStart: ZOOM_NONE }],
];

type Prop = State['field']['props'][number];
/** How far a thing's box lies past the edge of the view, in L (BALANCE-feel.md l.404; 0 or less: some of it is inside). */
function pastEdge(state: State, pos: Vec, radius: number): number {
  const v = state.view;
  return Math.max(Math.abs(pos.x - v.x) - v.w / 2 - radius, Math.abs(pos.y - v.y) - v.h / 2 - radius);
}
const foodProps = (state: State): Prop[] => state.field.props.filter((p) => p.kind === PROP.food);
const standardProps = (state: State): Prop[] => state.field.props.filter((p) => p.kind === PROP.standard);
const foods = (state: State): State['field']['pickups'] => state.field.pickups.filter((p) => p.kind === PICKUP.food);
/** The field's own bag, the food's part (src/sim/field/index.ts, FieldOwn). */
interface Bag { foodNext: number; foodMarkUntil: number; foodCarriers: number[] }
const bag = (state: State): Bag => state.field.own as unknown as Bag;
/** No mark waits (FieldOwn.foodMarkUntil: "-1 when none waits"), read off a new stage. */
const NO_MARK = bag(fieldFixture().state).foodMarkUntil;
/** Food on the field, reserved and loose (BALANCE-build.md l.122): the loose ones, the breakables, the carriers, a mark that waits. */
function foodOn(state: State): number {
  const own = bag(state);
  return foods(state).length + foodProps(state).length + own.foodCarriers.length + (own.foodMarkUntil === NO_MARK ? NONE : ONE);
}
const idsOf = (list: readonly { id: number }[]): number[] => list.map((p) => p.id);

// ---------------------------------------------------------------------------------------------------
// The stage

/** The next opportunity of the schedule falls due on this tick. */
function nextDue(f: FieldFixture): void {
  f.state.clock.wave = bag(f.state).foodNext * FOOD - ONE;
  tick(f);
}
/** The first opportunity: one food breakable, laid past the edge of the view. */
function firstBarrel(f: FieldFixture): Prop {
  nextDue(f);
  const laid = foodProps(f.state);
  expect(laid.length).toBe(ONE);
  return laid[NONE]!;
}
/**
 * The limit filled with food breakables: an odd opportunity lays one, an even one sets a mark that falls back
 * to one after food_carrier_fallback_s (no regular comes on this stage). Every one is laid by the view as it
 * stands, so none is far.
 */
function fill(f: FieldFixture): Prop[] {
  expect(WAIT).toBeLessThan(FOOD);
  for (let round = NONE; round < CAP + CAP && foodProps(f.state).length < CAP; round++) {
    nextDue(f);
    tick(f, WAIT);
  }
  expect(foodProps(f.state).length).toBe(CAP);
  expect(foodOn(f.state)).toBe(CAP);
  return foodProps(f.state);
}
/** The knight has ridden on: the view and he stand so that the thing's box lies `past` beyond the view's edge. */
function leave(f: FieldFixture, thing: { pos: Vec; radius: number }, past: number): void {
  const v = f.state.view;
  v.x = thing.pos.x + v.w / 2 + thing.radius + past;
  v.y = thing.pos.y;
  f.state.rider.pos = { x: v.x, y: v.y };
}
/** The knight has ridden on so far that everything laid about the view he left lies beyond the margin. */
function leaveAll(f: FieldFixture): void {
  const v = f.state.view;
  const reach = Math.max(NONE, ...f.state.field.props.map((p) => pastEdge(f.state, p.pos, p.radius) + p.radius + p.radius));
  v.x += v.w + reach + MARGIN + MARGIN;
  f.state.rider.pos = { x: v.x, y: v.y };
}
const told = (f: FieldFixture): string[] => f.ctx.takeEvents().map((e) => e.type).filter((type) => type === 'propBroken' || type === 'itemDropped' || type === 'pickupCollected');

describe.each(VIEWS)('O3546: a food breakable left far behind for a time gives its place back, on the stage (the lead\'s rf125; BALANCE-feel.md l.400; BALANCE-build.md l.122, l.132); %s', (_at, view) => {
  it('(1) the pair is the plan\'s one far pair, a margin and a whole count of ticks; a food breakable is born nearer than the margin', () => {
    expect(MARGIN).toBeGreaterThan(NONE);
    expect(DELAY).toBeGreaterThan(NONE);
    expect(Number.isInteger(DELAY)).toBe(true);
    const f = fieldFixture(view);
    const barrel = firstBarrel(f);
    expect(pastEdge(f.state, barrel.pos, barrel.radius)).toBeGreaterThan(NONE);
    expect(pastEdge(f.state, barrel.pos, barrel.radius)).toBeLessThanOrEqual(MARGIN);
  });

  it('(2) "more than the margin beyond the visible screen edge, unbroken, continuously for the delay": it stands through the delay and is off the field on the next world tick', () => {
    const f = fieldFixture(view);
    const barrel = firstBarrel(f);
    leave(f, barrel, MARGIN + hair(MARGIN));
    expect(pastEdge(f.state, barrel.pos, barrel.radius)).toBeGreaterThan(MARGIN);
    tick(f, DELAY);
    expect(idsOf(foodProps(f.state))).toEqual([barrel.id]);
    tick(f);
    expect(idsOf(foodProps(f.state))).toEqual([]);
  });

  it('(3) "silently removed with no rewards": no break is told, no food and no gold is laid, and nothing is taken', () => {
    const f = fieldFixture(view);
    const barrel = firstBarrel(f);
    const coins = f.state.field.coins.length;
    const gold = { ...f.state.gold.lines };
    leave(f, barrel, MARGIN + hair(MARGIN));
    f.ctx.takeEvents();
    tick(f, DELAY + ONE);
    expect(idsOf(foodProps(f.state))).toEqual([]);
    expect(told(f)).toEqual([]);
    expect(foods(f.state)).toEqual([]);
    expect(f.state.field.coins.length).toBe(coins);
    expect(f.state.gold.lines).toEqual(gold);
  });

  it('(4) "its place is released at that step ... NOTHING is placed in its stead at once. The next food opportunity places by the plans own schedule": full of breakables the limit skips an opportunity; when they have left it holds nothing until the next opportunity, which makes its food', () => {
    const f = fieldFixture(view);
    fill(f);
    // BALANCE-build.md l.132, "Food due while its limit is full skips that scheduled opportunity": the breakables near.
    nextDue(f);
    expect(foodOn(f.state)).toBe(CAP);
    leaveAll(f);
    for (const p of foodProps(f.state)) expect(pastEdge(f.state, p.pos, p.radius)).toBeGreaterThan(MARGIN);
    tick(f, DELAY);
    expect(foodOn(f.state)).toBe(CAP);
    tick(f);
    expect(foodOn(f.state)).toBe(NONE);
    // Nothing in its stead: to the tick before the next opportunity the field holds no food.
    const due = bag(f.state).foodNext * FOOD;
    expect(f.state.clock.wave).toBeLessThan(due - ONE);
    while (f.state.clock.wave < due - ONE) {
      tick(f);
      if (foodOn(f.state) !== NONE) break;
    }
    expect(foodOn(f.state)).toBe(NONE);
    expect(f.state.clock.wave).toBe(due - ONE);
    tick(f);
    expect(foodOn(f.state)).toBe(ONE);
  });

  it('(5) "continuously": one that comes back inside the margin before the delay is full stands, and its time begins anew', () => {
    const f = fieldFixture(view);
    const barrel = firstBarrel(f);
    leave(f, barrel, MARGIN + hair(MARGIN));
    tick(f, DELAY);
    leave(f, barrel, MARGIN - hair(MARGIN));
    expect(pastEdge(f.state, barrel.pos, barrel.radius)).toBeLessThanOrEqual(MARGIN);
    tick(f);
    leave(f, barrel, MARGIN + hair(MARGIN));
    tick(f, DELAY);
    expect(idsOf(foodProps(f.state))).toEqual([barrel.id]);
    tick(f);
    expect(idsOf(foodProps(f.state))).toEqual([]);
  });

  it('(6) "more than the margin": one a hair inside the margin stands however long; a hair beyond it, it leaves', () => {
    const f = fieldFixture(view);
    const barrel = firstBarrel(f);
    leave(f, barrel, MARGIN - hair(MARGIN));
    expect(pastEdge(f.state, barrel.pos, barrel.radius)).toBeLessThanOrEqual(MARGIN);
    expect(pastEdge(f.state, barrel.pos, barrel.radius)).toBeGreaterThan(NONE);
    tick(f, DELAY + ONE + DELAY + ONE);
    expect(idsOf(foodProps(f.state))).toEqual([barrel.id]);
    leave(f, barrel, MARGIN + hair(MARGIN));
    tick(f, DELAY + ONE);
    expect(idsOf(foodProps(f.state))).toEqual([]);
  });

  it('(7) "a standard breakable keeps BALANCE-build.md l.132": the standard breakables, as far and as long, stand where they were laid when the food breakable has left', () => {
    const f = fieldFixture(view);
    const barrel = firstBarrel(f);
    const standard = standardProps(f.state).map((p) => ({ id: p.id, pos: { ...p.pos } }));
    expect(standard.length).toBeGreaterThan(NONE);
    leaveAll(f);
    for (const p of f.state.field.props) expect(pastEdge(f.state, p.pos, p.radius)).toBeGreaterThan(MARGIN);
    tick(f, DELAY + ONE);
    expect(idsOf(foodProps(f.state))).not.toContain(barrel.id);
    const stand = standardProps(f.state).map((p) => ({ id: p.id, pos: { ...p.pos } }));
    expect(stand.filter((p) => standard.some((s) => s.id === p.id))).toEqual(standard);
  });

  it('(8) the row is not widened: a loose food, as far and as long, lies where it lay when the food breakable has left', () => {
    const f = fieldFixture(view);
    const barrel = firstBarrel(f);
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: barrel.pos.x, y: barrel.pos.y + barrel.radius + barrel.radius }, pickup: PICKUP.food, amount: HEAL });
    const lay = foods(f.state).map((p) => ({ id: p.id, pos: { ...p.pos } }));
    expect(lay.length).toBe(ONE);
    leaveAll(f);
    for (const p of lay) expect(pastEdge(f.state, p.pos, NONE)).toBeGreaterThan(MARGIN);
    tick(f, DELAY + ONE);
    expect(idsOf(foodProps(f.state))).toEqual([]);
    expect(foods(f.state).map((p) => ({ id: p.id, pos: { ...p.pos } }))).toEqual(lay);
  });
});

// ---------------------------------------------------------------------------------------------------
// The ride

/** The number of the level's last food opportunity: the whole `food_every_s` in its length. */
const LAST = Math.floor(level.lengthS / settingNumber('food_every_s'));

interface FarRide {
  steps: number;
  end: string | null;
  /** The food breakables laid, each with how far its box lay past the edge at the end of its first tick. */
  born: { id: number; tick: number; past: number }[];
  /** Those that left the field unbroken: the tick, and the ticks since it was first seen far (null: not seen far). */
  left: { id: number; tick: number; far: number | null }[];
  /** Those that broke (a food was laid, or a break told, on the tick they left). */
  broke: number[];
  /** A food breakable that stood at the end of a live world tick with the delay full. */
  late: string[];
  /** The opportunities that made a food (the limit's count rose on the tick the schedule's number moved), by tick. */
  made: number[];
}
const RIDDEN = new Map<string, FarRide>();
/** The bed's kiter through the first level, kept alive, watched tick by tick; ridden once a view and a seed. */
function farRide(at: string, view: Partial<RunStart>, seed: number): FarRide {
  const key = `${at}: ${seed}`;
  const had = RIDDEN.get(key);
  if (had !== undefined) return had;
  const sim = createSim({ ...start, ...view, keptAlive: true }, seed, 'computer', buildModules());
  const state = sim.state;
  const rider = new EveryTickRider(seed);
  const out: FarRide = { steps: NONE, end: null, born: [], left: [], broke: [], late: [], made: [] };
  /** The world tick each standing food breakable was first seen far on, without a tick seen near since. */
  const since = new Map<number, number>();
  let stood: Prop[] = [];
  while (state.run.end === null && out.steps < CAP_STEPS && state.clock.wave < LAST * FOOD + ONE) {
    const tickBefore = state.clock.tick;
    const next = bag(state).foodNext;
    const on = foodOn(state);
    const lying = idsOf(foods(state));
    const step = sim.step(rider.inputs(state));
    out.steps += ONE;
    const now = foodProps(state);
    const here = idsOf(now);
    for (const p of stood) {
      if (here.includes(p.id)) continue;
      const broken = step.events.some((e) => e.type === 'propBroken' && e.pos.x === p.pos.x && e.pos.y === p.pos.y) || foods(state).some((q) => !lying.includes(q.id));
      if (broken) out.broke.push(p.id);
      else {
        const far = since.get(p.id);
        out.left.push({ id: p.id, tick: state.clock.tick, far: far === undefined ? null : state.clock.tick - far });
      }
      since.delete(p.id);
    }
    for (const p of now) {
      if (!stood.some((q) => q.id === p.id)) out.born.push({ id: p.id, tick: state.clock.tick, past: pastEdge(state, p.pos, p.radius) });
    }
    if (bag(state).foodNext > next && foodOn(state) > on) out.made.push(state.clock.tick);
    // The field's clean-up runs at the end of a world tick with the run live: the reckoning is made there alone.
    if (state.clock.tick > tickBefore && state.run.phase === 'live') {
      for (const p of now) {
        if (pastEdge(state, p.pos, p.radius) > MARGIN) {
          if (!since.has(p.id)) since.set(p.id, state.clock.tick);
          const far = state.clock.tick - since.get(p.id)!;
          if (far >= DELAY) out.late.push(`seed ${seed}: the breakable ${p.id} stands at world tick ${state.clock.tick}, ${far} ticks after it was first seen far`);
        } else since.delete(p.id);
      }
    }
    stood = now.map((p) => ({ ...p, pos: { ...p.pos } }));
  }
  out.end = state.run.end === null ? null : state.run.end.route;
  RIDDEN.set(key, out);
  return out;
}

describe.each(VIEWS)('O3546: what the bed\'s kiter leaves behind on the first level gives its place back, on the real loop (the lead\'s rf124 (1), rf125); %s', (at, view) => {
  const rides = (): { seed: number; r: FarRide }[] => BED_SEEDS.map((seed) => ({ seed, r: farRide(at, view, seed) }));

  it('(9) no food breakable stands at the end of a world tick with the delay full; the modules are the real ones and each ride lays a food breakable', () => {
    expect(realModules()).toEqual(realModules(buildModules()));
    const late = rides().flatMap(({ r }) => r.late);
    expect(late, shown(late)).toEqual([]);
    for (const { r } of rides()) expect(r.born.length).toBeGreaterThan(NONE);
  });

  it('(10) every food breakable that left the field unbroken left by this rule, the delay full and no sooner; on one ride at least one did', () => {
    const faults = rides().flatMap(({ seed, r }) => r.left.filter((l) => l.far !== DELAY).map((l) => `seed ${seed}: the breakable ${l.id} left unbroken at world tick ${l.tick}, ${l.far === null ? 'never seen far' : `${l.far} ticks after it was first seen far`}`));
    expect(faults, shown(faults)).toEqual([]);
    expect(rides().reduce((sum, { r }) => sum + r.left.length, NONE), 'no food breakable left the field unbroken on any ride').toBeGreaterThan(NONE);
  });

  it('(11) "does not fill the three food places for good": on one ride at least an opportunity makes its food after a breakable has left so', () => {
    const after = rides().flatMap(({ seed, r }) => {
      const first = Math.min(...r.left.map((l) => l.tick));
      return r.made.filter((tick) => tick > first).map((tick) => `seed ${seed}: ${tick}`);
    });
    expect(after.length, 'no opportunity made a food after a breakable had left').toBeGreaterThan(NONE);
  });

  it('(12) rf125 (6)(a): no food breakable of these rides is born beyond the margin', () => {
    const faults = rides().flatMap(({ seed, r }) => r.born.filter((b) => b.past > MARGIN).map((b) => `seed ${seed}: the breakable ${b.id} is born ${b.past} L past the edge at world tick ${b.tick}`));
    expect(faults, shown(faults)).toEqual([]);
  });
});
