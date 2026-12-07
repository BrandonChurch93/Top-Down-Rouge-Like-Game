// A WEAPON THAT FIRES INSIDE THE ROLL, ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md,
// rule 2: "While he rides, nothing moves. rider.dir turns on the very tick the steering turns, as before.
// The blade and the forward weapons turn with a roll for its ticks and are back on the kept way on the
// let-go tick; a weapon that fires inside the roll strikes the roll's way"; row O1854 of work/OWED.md).
// tests/sim/integration/let-go-ride.test.ts names this clause NOT HELD HERE: none of its lifts has a shape
// born inside its roll. Here the lift is laid so that one is. THE SCOUT of a way rides it and never lets
// go, and says on which tick his weapon's first tell after he rode his fill is born. Each LIFT rides the
// scout's way, rolls a quarter turn or a half turn for one step or for the whole look back, with that tick
// at each place of the roll, and lets go. It stands beside two knights: THE STRAIGHT TWIN, who rode the
// same steps, never rolled and let go on the same step; and THE TURNED TWIN, who turned on the same step
// and rode the turn on to the ride's end. One clause a test:
//   rule 2, "a weapon that fires inside the roll strikes the roll's way": the lift's tell born inside the
//     roll has the form and the aim of the turned twin's shape of the same id, and not the straight twin's;
//   the same, of the cut that tell shows: the weapon's next shape, born after his let-go, has the form and
//     the aim of the turned twin's, so the cut falls where its tell lay;
//   rule 2, "are back on the kept way on the let-go tick": every shape born after that cut has the form
//     and the aim of the straight twin's shape of the same id;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// THE RED CONTROL is in the two clauses of the roll's way: the straight twin's shape of the same id has
// another aim, so the roll turned what was born in it. The file was green at its first run: it holds the
// rule as built, and cures nothing.
// THE OTHER HALF, by the lead's reading of rule 2 (his mail of Dec 7, 2026, 6:01 AM MT, to be written into
// addendum 051): "the tell is the firing. A cut falls where its tell lay: a tell born before the roll
// keeps the rides way though its cut is born inside the roll; a tell born inside the roll keeps the rolls
// way though its cut is born after the let-go. No fault." Held AS BUILT, green at its first run, by the
// second block: the lifts whose roll holds the tick of the CUT of a tell born before it, each beside its
// straight twin:
//   the cut born inside the roll has the form and the aim of the straight twin's cut of the same id,
//     though on the tick it is born his way is the roll's and not the twin's;
//   and every shape of the ride, to its end, has the form and the aim of the straight twin's.
// NOT HELD: "a weapon with no tell fires on the tick its first shape is born" (the same mail): the run's
// first weapon has a tell.
// NOT HELD HERE: a weapon other than the run's first; a roll that is kept; a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, the tick of the tell is the scout's own, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart } from '../../../src/sim/index';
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
/** His fill of a ride: twice his time to full ride and to a halt, and the look back, so every lift rode its way for more than the look back before its roll. */
const FILL = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP) + STOP;
/** The steps of a ride of this file: half the time of the first caption, in which his weapon strikes after his let-go. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) / TWO;
/** The phase of a weapon's shape that shows where its cut will fall (src/sim/contract/types.ts, WeaponShape). */
const TELL = 'tell';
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

/** A weapon's shape as it was first seen. */
interface Born { id: number; from: number; weapon: string; form: string; phase: string; kind: string; aim: string }
/** What a ride of this file met. */
interface Met { name: string; letGoAt: number; shapes: Born[]; dirs: Map<number, string>; faults: number; firstFault: string; ridden: number }

/** The aim of a shape: every field of it that is no place, as written. */
function aimOf(shape: object): string {
  const { x: _x, y: _y, x0: _x0, y0: _y0, x1: _x1, y1: _y1, ...rest } = shape as Record<string, unknown>;
  return JSON.stringify(rest);
}

/** One ride on the real modules: `way` for `ride` steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, way: Steer, ride: number, turn: Steer | null, roll: number): Met {
  const shapes: Born[] = [];
  // His way after each tick of the world, as written.
  const dirs = new Map<number, string>();
  let newest = NONE;
  const rider = new LiftRider(way, ride, turn, roll, (state) => {
    dirs.set(state.clock.tick, `${state.rider.dir.x},${state.rider.dir.y}`);
    for (const s of state.shapes) {
      if (s.id <= newest) continue;
      newest = s.id;
      shapes.push({ id: s.id, from: s.from, weapon: s.weapon, form: s.form, phase: s.phase, kind: s.shape.kind, aim: aimOf(s.shape) });
    }
  });
  const name = `${view}, the way ${way.x},${way.y} for ${ride}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y}`} for ${roll}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: st, capSteps: STEPS });
  return { name, letGoAt: rider.letGoAt, shapes, dirs, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** A lift whose roll holds the tick of a tell, beside its two twins. */
interface Trio { name: string; tellAt: number; tellId: number; ride: number; roll: number; lift: Met; straight: Met; turned: Met }

/** A lift whose roll holds the tick of the cut of a tell born before the roll, beside its straight twin. */
interface Pair { name: string; tellAt: number; tellId: number; cutAt: number; ride: number; roll: number; lift: Met; straight: Met }

/** Every lift of a view: for each way, turn and roll, the tell's tick at each place of the roll, and the tick of its cut at each. */
function triosOf(view: string, st: RunStart): { trios: Trio[]; pairs: Pair[]; scouts: Met[] } {
  const trios: Trio[] = [];
  const pairs: Pair[] = [];
  const scouts: Met[] = [];
  for (const way of WAYS) {
    // The scout never lets go: he rides the way to the ride's end.
    const scout = rideOf(view, st, way, STEPS, null, NONE);
    scouts.push(scout);
    const tell = scout.shapes.find((s) => s.phase === TELL && s.from > FILL);
    if (tell === undefined) continue;
    const straights = new Map<string, Met>();
    for (const [, turnOf] of TURNS) {
      const turn = turnOf(way);
      const turneds = new Map<number, Met>();
      for (const roll of ROLLS) {
        // The roll's steps are the world's ticks ride + 1 to ride + roll: the tell's tick at each of them.
        for (let place = ONCE; place <= roll; place += ONCE) {
          const ride = tell.from - place;
          const key = `${ride} ${roll}`;
          if (!straights.has(key)) straights.set(key, rideOf(view, st, way, ride, null, roll));
          if (!turneds.has(ride)) turneds.set(ride, rideOf(view, st, way, ride, turn, STEPS));
          const lift = rideOf(view, st, way, ride, turn, roll);
          trios.push({ name: `${lift.name}, the tell of tick ${tell.from} on step ${place} of the roll`, tellAt: tell.from, tellId: tell.id, ride, roll, lift, straight: straights.get(key)!, turned: turneds.get(ride)! });
        }
      }
      // The other half: the tick of that tell's cut at each place of the roll.
      const cut = tellAndCut(scout, tell.id).cut;
      if (cut === undefined) continue;
      for (const roll of ROLLS) {
        for (let place = ONCE; place <= roll; place += ONCE) {
          const ride = cut.from - place;
          const key = `${ride} ${roll}`;
          if (!straights.has(key)) straights.set(key, rideOf(view, st, way, ride, null, roll));
          const lift = rideOf(view, st, way, ride, turn, roll);
          pairs.push({ name: `${lift.name}, the cut of tick ${cut.from} on step ${place} of the roll`, tellAt: tell.from, tellId: tell.id, cutAt: cut.from, ride, roll, lift, straight: straights.get(key)! });
        }
      }
    }
  }
  return { trios, pairs, scouts };
}

/** The shape of a ride with an id, and the weapon's next shape after it: the tell and the cut it shows. */
function tellAndCut(m: Met, id: number): { tell: Born | undefined; cut: Born | undefined } {
  const tell = m.shapes.find((s) => s.id === id);
  const cut = tell === undefined ? undefined : m.shapes.find((s) => s.id > id && s.weapon === tell.weapon);
  return { tell, cut };
}

/** The shapes of a ride born after the cut of the tell with an id. */
function afterCut(m: Met, id: number): Born[] {
  const { cut } = tellAndCut(m, id);
  return cut === undefined ? [] : m.shapes.filter((s) => s.id > cut.id);
}

/** The rides of this file, ridden once at the first asking. */
let ridden: { trios: Trio[]; pairs: Pair[]; scouts: Met[] } | null = null;
function rides(): { trios: Trio[]; pairs: Pair[]; scouts: Met[] } {
  if (ridden === null) {
    const each = VIEWS.map(([view, st]) => triosOf(view, st));
    ridden = { trios: each.flatMap((e) => e.trios), pairs: each.flatMap((e) => e.pairs), scouts: each.flatMap((e) => e.scouts) };
  }
  return ridden;
}

describe('addendum 046, rule 2, on the real loop: a weapon that fires inside the roll strikes the roll\'s way, and the next is back on the kept way', () => {
  it('the rides are whole: every scout met a tell after his fill, and every lift\'s tell of that tick was born inside its roll, with its cut and a shape more after his let-go', () => {
    const { trios: TRIOS, scouts: SCOUTS } = rides();
    expect(SCOUTS.length).toBe(VIEWS.length * WAYS.length);
    for (const scout of SCOUTS) {
      expect(scout.letGoAt, scout.name).toBe(NO_TICK);
      expect(scout.shapes.some((s) => s.phase === TELL && s.from > FILL), scout.name).toBe(true);
    }
    // The places of a tell in the rolls of a way and a turn: one for each step of each roll.
    const places = ROLLS.reduce((sum, roll) => sum + roll, NONE);
    expect(TRIOS.length).toBe(VIEWS.length * WAYS.length * TURNS.length * places);
    for (const { name, tellAt, tellId, ride, roll, lift, straight, turned } of TRIOS) {
      for (const m of [lift, straight, turned]) expect(m.ridden, m.name).toBe(STEPS);
      expect(ride, name).toBeGreaterThanOrEqual(FILL - STOP);
      expect(lift.letGoAt, name).toBe(ride + roll);
      expect(straight.letGoAt, name).toBe(lift.letGoAt);
      expect(turned.letGoAt, name).toBe(NO_TICK);
      const mine = tellAndCut(lift, tellId);
      expect([mine.tell?.phase, mine.tell?.from], name).toEqual([TELL, tellAt]);
      // Inside the roll: after the ride's last step, and no later than the roll's last.
      expect(tellAt, name).toBeGreaterThan(ride);
      expect(tellAt, name).toBeLessThanOrEqual(lift.letGoAt);
      // Its cut is born after his let-go, and at least one shape more after the cut.
      expect(mine.cut?.from ?? NO_TICK, name).toBeGreaterThan(lift.letGoAt);
      expect(afterCut(lift, tellId).length, name).toBeGreaterThanOrEqual(ONCE);
      expect(lift.shapes.map((s) => `${s.id} ${s.from}`), name).toEqual(straight.shapes.map((s) => `${s.id} ${s.from}`));
      expect(lift.shapes.map((s) => `${s.id} ${s.from}`), name).toEqual(turned.shapes.map((s) => `${s.id} ${s.from}`));
    }
    const ticks = [...new Set(TRIOS.map((t) => t.tellAt))];
    const more = TRIOS.map((t) => afterCut(t.lift, t.tellId).length);
    console.log(`  a weapon that fires inside the roll: ${TRIOS.length} lifts at ${VIEWS.length} views (${WAYS.length} ways, ${TURNS.length} turns, rolls of ${ROLLS.join(' and ')} steps, the tell on every step of the roll), each beside its two twins; the tell's tick ${ticks.join(', ')}; his fill ${FILL} steps, the ride ${STEPS}; shapes born after the cut ${Math.min(...more)} to ${Math.max(...more)} a ride`);
  });

  it('rule 2: the tell born inside the roll has the form and the aim of the turned twin\'s shape of the same id, and not the aim of the straight twin\'s', () => {
    for (const { name, tellId, lift, straight, turned } of rides().trios) {
      const mine = tellAndCut(lift, tellId).tell;
      expect(mine, name).toEqual(tellAndCut(turned, tellId).tell);
      expect(mine?.aim, name).not.toBe(tellAndCut(straight, tellId).tell?.aim);
    }
  });

  it('rule 2: the cut that tell shows, born after his let-go, has the form and the aim of the turned twin\'s, and not the aim of the straight twin\'s', () => {
    for (const { name, tellId, lift, straight, turned } of rides().trios) {
      const mine = tellAndCut(lift, tellId).cut;
      expect(mine, name).toEqual(tellAndCut(turned, tellId).cut);
      expect(mine?.aim, name).not.toBe(tellAndCut(straight, tellId).cut?.aim);
    }
  });

  it('rule 2: every shape born after that cut is back on the kept way: it has the form and the aim of the straight twin\'s shape of the same id', () => {
    for (const { name, tellId, lift, straight } of rides().trios) expect(afterCut(lift, tellId), name).toEqual(afterCut(straight, tellId));
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { trios: TRIOS, scouts: SCOUTS } = rides();
    for (const m of SCOUTS) expect([m.name, m.faults, m.firstFault], m.name).toEqual([m.name, NONE, '']);
    for (const { name, lift, straight, turned } of TRIOS) {
      for (const m of [lift, straight, turned]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});

describe('the lead\'s reading of rule 2 (Dec 7, 2026, 6:01 AM MT): a cut falls where its tell lay, so a tell born before the roll keeps the ride\'s way though its cut is born inside the roll', () => {
  it('the rides are whole: every lift\'s tell was born before its roll and that tell\'s cut inside it, where his way was the roll\'s and not the straight twin\'s', () => {
    const PAIRS = rides().pairs;
    const places = ROLLS.reduce((sum, roll) => sum + roll, NONE);
    expect(PAIRS.length).toBe(VIEWS.length * WAYS.length * TURNS.length * places);
    for (const { name, tellAt, tellId, cutAt, ride, roll, lift, straight } of PAIRS) {
      for (const m of [lift, straight]) expect(m.ridden, m.name).toBe(STEPS);
      expect(lift.letGoAt, name).toBe(ride + roll);
      expect(straight.letGoAt, name).toBe(lift.letGoAt);
      const mine = tellAndCut(lift, tellId);
      expect([mine.tell?.phase, mine.tell?.from, mine.cut?.from], name).toEqual([TELL, tellAt, cutAt]);
      // The tell before the roll: no later than the ride's last step. The cut inside it.
      expect(tellAt, name).toBeLessThanOrEqual(ride);
      expect(cutAt, name).toBeGreaterThan(ride);
      expect(cutAt, name).toBeLessThanOrEqual(lift.letGoAt);
      // The roll was a real one on the tick the cut was born.
      expect(lift.dirs.get(cutAt), name).toBeDefined();
      expect(lift.dirs.get(cutAt), name).not.toBe(straight.dirs.get(cutAt));
      expect(lift.shapes.map((s) => `${s.id} ${s.from}`), name).toEqual(straight.shapes.map((s) => `${s.id} ${s.from}`));
    }
    const ticks = [...new Set(PAIRS.map((p) => p.cutAt))];
    console.log(`  a cut born inside the roll of a tell born before it: ${PAIRS.length} lifts at ${VIEWS.length} views, each beside its straight twin; the cut's tick ${ticks.join(', ')}`);
  });

  it('the cut born inside the roll has the form and the aim of the straight twin\'s cut of the same id: it falls where its tell lay', () => {
    for (const { name, tellId, lift, straight } of rides().pairs) {
      const mine = tellAndCut(lift, tellId);
      const his = tellAndCut(straight, tellId);
      expect(mine.tell, name).toEqual(his.tell);
      expect(mine.cut, name).toEqual(his.cut);
    }
  });

  it('every shape of such a ride, to its end, has the form and the aim of the straight twin\'s shape of the same id', () => {
    for (const { name, lift, straight } of rides().pairs) expect(lift.shapes, name).toEqual(straight.shapes);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    for (const { name, lift, straight } of rides().pairs) {
      for (const m of [lift, straight]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
