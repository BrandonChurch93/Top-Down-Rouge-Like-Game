// A SECOND SNARE OF A DROP AT A LET-GO, ON THE REAL LOOP (row O1940 of the keeper's list, its open clause
// "a second snare of a drop", named NOT HELD by the contract's builder in
// tests/sim/integration/forward-lift-ride.test.ts l.34, "a second snare of a drop (the first rank drops
// one)"; his YES of Dec 10, 2026, 8:48 AM MT: "one test file of your own under tests/sim/rider/, tests
// alone, my bed read-only, a red to me and the weapons' builder before any cure").
//
// THE RULE, kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 2: "The blade and the forward
// weapons turn with a roll for its ticks and are back on the kept way on the let-go tick"; its other half,
// "a turn of more than rider_stop_s steps is kept, as built"; game-plan/GAME-PLAN-systems.md l.92, "Facing is
// the last direction ridden; he keeps it while standing still. Forward weapons use it".
// THE PLAN'S LINES OF THE WEAPON, game-plan/BALANCE-weapons.md: l.637, "Aim: Fixed pattern behind the knight";
// the timing table's l.134, "Ranks: a line straight behind the knight, first snare 0.8 L behind, then every
// 0.9 L"; the ranks' own lines l.632 and l.634, "two snares per drop" and "three snares per drop" (the
// table's column `w_snares_count`).
//
// THE RIDES, the model of forward-lift-ride.test.ts on the bed's first level, the Iron Snares the run's
// starter. THE RANK IS GIVEN AT THE START, by a twin of the weapons' module made here: the real init, then
// the starter's slot set to the rank and the real rebuild (as tests/sim/weapons/real_ride.ts carries a
// weapon from the start); every step after it is of the real modules. The ranks ridden are read from the
// data: the first rank of each count of snares that is more than one. Each LIFT rides a way, rolls a
// quarter turn or a half turn for no more than rider_stop_s, and lets go; beside it its TWIN, who rode the
// same steps straight and let go on the same step. A ride is as long as his steps to the let-go and two
// cooldowns of its rank, so a drop falls after it. A ride is a count of STEPS, and a step with a hand open
// is no tick of the world: a lift and its twin may end on two ticks of the world, and a drop apart
// (MEASURED Dec 10, 2026, in this file's own run: 5 pairs of 192). THE DROPS READ of a pair are those both
// rides came to: the first so many of each, on the same ticks; and a pair that ended on one tick of the
// world dropped as often.
// A SNARE'S WAY, read from the state alone: its place less his on the step it was first seen (he stands by
// then, and he was asked before he moved). The snares of one drop are those born on one tick, in the order
// the state shows them.
// One clause a test:
//   the rides are whole: the rank is the ride's, every lift let go on its twin's step, a drop falls after
//     it in both, and every drop read holds the rank's count of snares, on the twin's ticks;
//   rule 2 and l.92: every snare of a drop born after his let-go, the first and each one after it, lies the
//     way of the twin's snare of the same drop and place in it;
//   l.134 on the kept way: every such snare lies on the line straight behind him along the way he RODE, the
//     first the plan's first length behind him and each one after it the plan's gap farther, no farther off
//     its place than rounding parts two sums of the same lengths;
//   THE RED CONTROL, rule 2's other half: where the turn lasted one step more, every such snare, the first
//     and each one after it, lies another way than the twin's, and on the line straight behind him along the
//     TURN's way: so the clauses above are held by the rule, and not by a drop that reads no way;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// NOT HELD HERE: a rank come by cards inside the ride (it is given at the start); a drop inside the roll; a
// snare laid at a wall or at a locked ring's wall (src/sim/weapons/iron_snares.ts, `laid`: none of these
// rides comes to one, and the third clause would say so); the last drop of the longer ride of a pair that
// ended a drop apart; the Maw of the Pit's ring and the fusions (the contract's builder's, on the row); a
// real thumb, which no test can hold.
// No number of the game is typed: the times and the counts are settings, the lengths of the line are the
// plan's words read from the data, the ways are sums of the steer's own grid, the seed is the bed's first,
// the weapon is named by its data id, and every count is of what the rides met.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, proseNumber, settingNumber, settingNumbers } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from './ride-limit';

// Every test here rides the real loop, or reads rides that the first of them rode: its limit is the ride's,
// named (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The weapon, by its data id (BALANCE-weapons.md l.33). */
const SNARES = 'iron_snares';
/** The starters of the Armoury, in the catalogue's order. */
const STARTERS = catalogue['Armoury and build IDs']!.order;
/** The snares of a drop, a rank (the table's column, l.609). */
const COUNTS = settingNumbers('w_snares_count');
/** The drop's cooldown, a rank, in seconds (the same table). */
const COOLDOWNS = settingNumbers('w_snares_cooldown_s');
/** The ranks ridden: the first rank of each count of snares that is more than one. */
const RANKS: readonly number[] = COUNTS.map((count, i) => (count > ONCE && COUNTS.indexOf(count) === i ? i + ONCE : NONE)).filter((rank) => rank !== NONE);
/** The line of a drop (l.134): how far behind him the first snare lies, and how far each one after it lies behind the one before. */
const FIRST_L = proseNumber('w_snares_line_first_L');
const GAP_L = proseNumber('w_snares_line_gap_L');
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the turn: twice his time to full ride and to a halt, so he rode his way for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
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

/** The count of snares of a drop at a rank, and the steps of a ride at it: his steps to the let-go and two cooldowns of the rank (a bound, not a figure of the rule). */
function countAt(rank: number): number {
  return COUNTS[rank - ONCE]!;
}
function stepsAt(rank: number): number {
  return RIDE + STOP + ONCE + TWO * ticksOf(COOLDOWNS[rank - ONCE]!);
}

/**
 * The real modules, the starter's slot at `rank` from the start: the weapons' own init, the rank, the
 * weapons' own rebuild. Nothing else of the weapons is another's than the real one's.
 */
function ranked(rank: number): Modules {
  const real = buildModules();
  return {
    ...real,
    weapons: {
      ...real.weapons,
      init(state, ctx) {
        real.weapons.init(state, ctx);
        for (const slot of state.build.weapons) if (slot.item === SNARES) slot.rank = rank;
        real.weapons.rebuild(state, ctx);
      },
    },
  };
}

/** A snare as the ride first saw it: the tick it was dropped, its place, and his. */
interface Snare { id: number; from: number; x: number; y: number; hx: number; hy: number }
/** What a ride of this file met. `rankSeen`: the starter's rank at his first asking. `endAt`: the world's tick at his last. */
interface Met { name: string; letGoAt: number; snares: Snare[]; rankSeen: number; endAt: number; faults: number; firstFault: string; ridden: number }

/** One ride on the real modules with the Iron Snares at `rank`: `way` for RIDE steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, rank: number, way: Steer, turn: Steer | null, roll: number): Met {
  const byId = new Map<number, Snare>();
  let rankSeen = NONE;
  let endAt = NONE;
  const rider = new LiftRider(way, RIDE, turn, roll, (state: State) => {
    if (rankSeen === NONE) rankSeen = state.build.weapons.find((slot) => slot.item === SNARES)?.rank ?? NONE;
    endAt = state.clock.tick;
    for (const s of state.shapes) {
      if (s.weapon !== SNARES || s.shape.kind !== 'circle' || byId.has(s.id)) continue;
      byId.set(s.id, { id: s.id, from: s.from, x: s.shape.x, y: s.shape.y, hx: state.rider.pos.x, hy: state.rider.pos.y });
    }
  });
  const name = `${view}, rank ${rank}, the way ${way.x},${way.y}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y} for ${roll}`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: SNARES } }, capSteps: stepsAt(rank), modules: ranked(rank) });
  return { name, letGoAt: rider.letGoAt, snares: [...byId.values()], rankSeen, endAt, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** A lift and its twin: the knight who rolled, and the knight who rode the same steps straight. */
interface Pair { name: string; rank: number; way: Steer; turned: Steer; lift: Met; twin: Met }

/** Every lift of a rank at a view whose roll is `roll` steps, each beside its twin. */
function pairsOf(view: string, st: RunStart, rank: number, roll: number): Pair[] {
  const pairs: Pair[] = [];
  for (const way of WAYS) {
    const twin = rideOf(view, st, rank, way, null, roll);
    for (const [, turn] of TURNS) {
      const turned = turn(way);
      const lift = rideOf(view, st, rank, way, turned, roll);
      pairs.push({ name: lift.name, rank, way, turned, lift, twin });
    }
  }
  return pairs;
}

/** The drops of a ride born after its let-go: the snares of one tick together, in the order the state showed them, the drops in the order of their ticks. */
function dropsAfter(m: Met): Snare[][] {
  const drops = new Map<number, Snare[]>();
  for (const s of m.snares) {
    if (s.from <= m.letGoAt) continue;
    if (!drops.has(s.from)) drops.set(s.from, []);
    drops.get(s.from)!.push(s);
  }
  return [...drops.keys()].sort((a, b) => a - b).map((tick) => drops.get(tick)!);
}

/** The drops of a pair that both rides came to: the first so many of the lift's and of the twin's, a drop beside a drop. */
function dropsOf(p: Pair): (readonly [Snare[], Snare[]])[] {
  const mine = dropsAfter(p.lift);
  const his = dropsAfter(p.twin);
  return mine.slice(NONE, Math.min(mine.length, his.length)).map((drop, d) => [drop, his[d]!] as const);
}

/** The size of the places a snare's way was written from: its own and his. */
function reachOf(s: Snare): number {
  return Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.hx) + Math.abs(s.hy);
}

/**
 * How far the ways of two snares lie apart, over the most that rounding can part them: a way here is the
 * difference of two written places, so two knights who drop the same way from two places write ways that
 * differ by no more than the rounding of those places, Number.EPSILON of their size (as
 * forward-lift-ride.test.ts reads it). No more than ONCE where the ways are one.
 */
function apart(a: Snare, b: Snare): number {
  const gap = Math.abs(a.x - a.hx - (b.x - b.hx)) + Math.abs(a.y - a.hy - (b.y - b.hy));
  return gap === NONE ? NONE : gap / (Number.EPSILON * (reachOf(a) + reachOf(b)));
}

/**
 * How far a snare lies from the plan's place of the `k`th of a drop (the first is the nought) on the line
 * straight behind a knight who faces `way`, over the most that rounding can part two sums of the same
 * lengths: the place is his less the way's share of the length behind him, so two such sums differ by no
 * more than the rounding of the places and of that length, Number.EPSILON of their size. No more than ONCE
 * where the snare lies on its place.
 */
function offLine(s: Snare, way: Steer, k: number): number {
  const long = Math.sqrt(way.x * way.x + way.y * way.y);
  const back = FIRST_L + k * GAP_L;
  const x = s.hx - (way.x / long) * back;
  const y = s.hy - (way.y / long) * back;
  const gap = Math.abs(s.x - x) + Math.abs(s.y - y);
  return gap === NONE ? NONE : gap / (Number.EPSILON * (reachOf(s) + TWO * back));
}

/** The rides: the lifts that are not kept, and those of one step more. Ridden once, at the first asking. */
interface Rides { notKept: Pair[]; kept: Pair[] }
let ridden: Rides | null = null;
function rides(): Rides {
  if (ridden === null) {
    ridden = {
      notKept: RANKS.flatMap((rank) => VIEWS.flatMap(([view, st]) => ROLLS.flatMap((roll) => pairsOf(view, st, rank, roll)))),
      kept: RANKS.flatMap((rank) => VIEWS.flatMap(([view, st]) => pairsOf(view, st, rank, STOP + ONCE))),
    };
  }
  return ridden;
}

describe('addendum 046, rule 2, on the real loop: a second snare of a drop is laid on the kept way after a let-go', () => {
  it('the rides are whole: the weapon is a starter of the Armoury, the rank is the ride\'s, every lift let go on its twin\'s step, a drop falls after it in both, and every drop read holds the rank\'s count of snares, on the twin\'s ticks', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = rides();
    expect(STARTERS).toContain(SNARES);
    expect(RANKS.length).toBeGreaterThanOrEqual(ONCE);
    for (const rank of RANKS) expect(countAt(rank), `rank ${rank}`).toBeGreaterThan(ONCE);
    expect(NOT_KEPT.length).toBe(RANKS.length * VIEWS.length * ROLLS.length * WAYS.length * TURNS.length);
    expect(KEPT.length).toBe(RANKS.length * VIEWS.length * WAYS.length * TURNS.length);
    let apartAtEnd = NONE;
    let otherEnd = NONE;
    for (const pair of [...NOT_KEPT, ...KEPT]) {
      const { name, rank, lift, twin } = pair;
      for (const m of [lift, twin]) {
        expect(m.ridden, m.name).toBe(stepsAt(rank));
        expect(m.rankSeen, m.name).toBe(rank);
      }
      expect(lift.letGoAt, name).not.toBe(NO_TICK);
      expect(lift.letGoAt, name).toBe(twin.letGoAt);
      const read = dropsOf(pair);
      expect(read.length, name).toBeGreaterThanOrEqual(ONCE);
      // A pair that ended on one tick of the world dropped as often; one that did not may end a drop apart.
      if (lift.endAt === twin.endAt) expect(dropsAfter(lift).length, name).toBe(dropsAfter(twin).length);
      else otherEnd += ONCE;
      if (dropsAfter(lift).length !== dropsAfter(twin).length) apartAtEnd += ONCE;
      for (const [mine, his] of read) {
        // The two dropped on the same tick, the rank's count each.
        expect(mine[NONE]!.from, name).toBe(his[NONE]!.from);
        expect([mine.length, his.length], `${name}, the drop of tick ${mine[NONE]!.from}`).toEqual([countAt(rank), countAt(rank)]);
      }
    }
    const met = RANKS.map((rank) => {
      const counts = NOT_KEPT.filter((p) => p.rank === rank).map((p) => dropsOf(p).length);
      return `rank ${rank}, ${countAt(rank)} a drop, ${stepsAt(rank)} steps a ride, ${Math.min(...counts)} to ${Math.max(...counts)} drops read after a let-go`;
    });
    console.log(`  a second snare of a drop at a let-go: ${NOT_KEPT.length} lifts of ${ROLLS.join(' and ')} steps and ${KEPT.length} of ${STOP + ONCE} at ${VIEWS.length} views, each beside its twin; ${met.join('; ')}; ${otherEnd} pairs ended on two ticks of the world, ${apartAtEnd} of them a drop apart`);
  });

  it('rule 2 and the plan\'s l.92: every snare of a drop born after his let-go, the first and each one after it, lies the way of the twin\'s snare of the same drop and place in it', () => {
    let most = NONE;
    let later = NONE;
    for (const pair of rides().notKept) {
      for (const [mine, his] of dropsOf(pair)) {
        mine.forEach((s, k) => {
          const gap = apart(s, his[k]!);
          most = Math.max(most, gap);
          if (k > NONE) later += ONCE;
          expect(gap, `${pair.name}, the snare ${k} of the drop of tick ${s.from}`).toBeLessThanOrEqual(ONCE);
        });
      }
    }
    expect(later).toBeGreaterThanOrEqual(ONCE);
    console.log(`  a second snare of a drop: ${later} snares after the first of their drop were read; the widest gap to the twin's way is ${most} of what rounding allows`);
  });

  it('the plan\'s l.134 on the kept way: every such snare lies on the line straight behind him along the way he rode, the first the plan\'s first length behind him and each one after it the plan\'s gap farther', () => {
    let most = NONE;
    for (const pair of rides().notKept) {
      for (const [mine] of dropsOf(pair)) {
        mine.forEach((s, k) => {
          const off = offLine(s, pair.way, k);
          most = Math.max(most, off);
          expect(off, `${pair.name}, the snare ${k} of the drop of tick ${s.from}`).toBeLessThanOrEqual(ONCE);
        });
      }
    }
    console.log(`  the line straight behind him along the way he rode: the farthest snare lies ${most} of what rounding allows off its place`);
  });

  it('THE RED CONTROL: a turn of one step more than rider_stop_s is kept, and every snare of a drop born after his let-go, the first and each one after it, lies another way than the twin\'s, on the line straight behind him along the turn\'s way', () => {
    let later = NONE;
    for (const pair of rides().kept) {
      for (const [mine, his] of dropsOf(pair)) {
        mine.forEach((s, k) => {
          if (k > NONE) later += ONCE;
          expect(apart(s, his[k]!), `${pair.name}, the snare ${k} of the drop of tick ${s.from}`).toBeGreaterThan(ONCE);
          expect(offLine(s, pair.turned, k), `${pair.name}, the snare ${k} of the drop of tick ${s.from}`).toBeLessThanOrEqual(ONCE);
          expect(offLine(s, pair.way, k), `${pair.name}, the snare ${k} of the drop of tick ${s.from}`).toBeGreaterThan(ONCE);
        });
      }
    }
    expect(later).toBeGreaterThanOrEqual(ONCE);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = rides();
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT]) {
      expect([name, lift.faults, lift.firstFault], name).toEqual([name, NONE, '']);
      expect([name, twin.faults, twin.firstFault], name).toEqual([name, NONE, '']);
    }
  });
});
