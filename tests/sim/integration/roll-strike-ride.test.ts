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
// A WEAPON WITH NO TELL (kit/addenda/051-at-a-let-go-his-picture-goes-back-whole-and-a-tell-is-the-firing.md,
// rule 6: "A weapon with no tell fires on the tick its first shape is born"; rule 7: "a tell born on a tick
// of the roll, or with no tell a first shape born on one, takes the roll's way ... nothing is turned after
// its firing. Every shape born after that firing's cut is back on the kept way"; the addendum names rule 6
// held by no test). The run's first weapon has a tell, so the third block rides another starter of the
// Armoury: the Cinder Hatchets, whose shapes are born with no tell before them and whose fan is "centred
// on the facing" (game-plan/BALANCE-weapons.md l.129). Its scout says on which tick his first volley after
// his fill is born; each lift has that tick at each place of its roll, beside its two twins. One clause a
// test, each AS BUILT and green at its first run:
//   rule 6 with rule 7, "with no tell a first shape born on one, takes the roll's way": every hatchet of the
//     volley born inside the roll is the turned twin's hatchet of the same id as it was first seen, whole,
//     place and way, and flies another way than the straight twin's;
//   rule 7, "nothing is turned after its firing": at every step that hatchet and the turned twin's both
//     fly, through his let-go and after it, it is the turned twin's, whole;
//   rule 7, "Every shape born after that firing's cut is back on the kept way": every hatchet born after
//     his let-go flies the way of the straight twin's hatchet of the same tick and the same place in its
//     volley (not of the same id: the ids of a ride are shared with the fire the hatchets lay, which is
//     born where foes are);
//   rule 6 by its other end, "fires on the tick its first shape is born" and on no tick before it: the
//     hatchets have a wind-up (`w_hatchets_windup_s`) and show nothing in it. On THE LIFTS OF THE WIND-UP
//     the roll holds the tick the wind-up begins on and his let-go comes before the volley is born: that
//     volley flies the straight twin's way and another way than the turned twin's;
//   and the bed's guards on every such ride.
// THE RED CONTROL of the third block is in its first clause, as in the first block, and in the last
// clause's turned twin.
// NOT HELD HERE: a weapon other than these two (the Rune Stones: stone-roll-ride.test.ts); a roll that is
// kept; a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, the tick of the tell is the scout's own, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { catalogue, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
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

/** The weapon of the third block, by its data id: a starter of the Armoury whose shapes are born with no tell (the first test asks both). */
const HATCHETS: RunStart['loadout']['starter'] = 'cinder_hatchets';
/** The starters of the Armoury, in the catalogue's order. */
const STARTERS = catalogue['Armoury and build IDs']!.order;

/** The hatchets' wind-up, in his steps: an attack that begins on a tick throws its volley this many ticks later (the first test asks it of every scout). */
const WIND = ticksOf(settingNumber('w_hatchets_windup_s'));

/** A hatchet as it was seen on a step: whole, as written, and the way it flew on that step (its end less its start). */
interface Flown { tick: number; whole: string; way: readonly [number, number]; reach: number }
/** A hatchet of a ride: its id, the tick it was born on, and every step it was seen on. */
interface Hatchet { id: number; from: number; seen: Flown[] }
/** What a ride of the third block met. `tells`: the shapes of the weapon seen in a tell. */
interface Thrown { name: string; letGoAt: number; hatchets: Hatchet[]; tells: number; faults: number; firstFault: string; ridden: number }

/** One ride of the hatchets on the real modules: `way` for `ride` steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function throwOf(view: string, st: RunStart, way: Steer, ride: number, turn: Steer | null, roll: number): Thrown {
  const byId = new Map<number, Hatchet>();
  let tells = NONE;
  const rider = new LiftRider(way, ride, turn, roll, (state: State) => {
    for (const s of state.shapes) {
      if (s.weapon !== HATCHETS) continue;
      if (s.phase === TELL) tells += ONCE;
      if (s.shape.kind !== 'capsule') continue;
      const { x0, y0, x1, y1 } = s.shape;
      if (!byId.has(s.id)) byId.set(s.id, { id: s.id, from: s.from, seen: [] });
      byId.get(s.id)!.seen.push({ tick: state.clock.tick, whole: JSON.stringify(s.shape), way: [x1 - x0, y1 - y0], reach: Math.abs(x0) + Math.abs(y0) + Math.abs(x1) + Math.abs(y1) });
    }
  });
  const name = `${view}, the hatchets, the way ${way.x},${way.y} for ${ride}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y}`} for ${roll}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: HATCHETS } }, capSteps: STEPS });
  return { name, letGoAt: rider.letGoAt, hatchets: [...byId.values()], tells, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** The hatchets of a ride born on a tick: one volley. */
function volleyOf(m: Thrown, at: number): Hatchet[] {
  return m.hatchets.filter((h) => h.from === at);
}

/** A lift whose roll holds the tick of a volley, beside its two twins. */
interface Volley { name: string; at: number; ride: number; roll: number; lift: Thrown; straight: Thrown; turned: Thrown }

/** Every lift of the hatchets at a view: for each way, turn and roll, the volley's tick at each place of the roll; and the tick its wind-up begins on at each. */
function volleysOf(view: string, st: RunStart): { volleys: Volley[]; waits: Volley[]; scouts: Thrown[] } {
  const volleys: Volley[] = [];
  const waits: Volley[] = [];
  const scouts: Thrown[] = [];
  for (const way of WAYS) {
    const scout = throwOf(view, st, way, STEPS, null, NONE);
    scouts.push(scout);
    const first = scout.hatchets.find((h) => h.from > FILL);
    if (first === undefined) continue;
    const at = first.from;
    const straights = new Map<string, Thrown>();
    for (const [, turnOf] of TURNS) {
      const turn = turnOf(way);
      const turneds = new Map<number, Thrown>();
      for (const roll of ROLLS) {
        for (let place = ONCE; place <= roll; place += ONCE) {
          const ride = at - place;
          const key = `${ride} ${roll}`;
          if (!straights.has(key)) straights.set(key, throwOf(view, st, way, ride, null, roll));
          if (!turneds.has(ride)) turneds.set(ride, throwOf(view, st, way, ride, turn, STEPS));
          const lift = throwOf(view, st, way, ride, turn, roll);
          volleys.push({ name: `${lift.name}, the volley of tick ${at} on step ${place} of the roll`, at, ride, roll, lift, straight: straights.get(key)!, turned: turneds.get(ride)! });
        }
      }
      // The lifts of the wind-up: the tick the wind-up of that volley begins on, at each place of the roll.
      for (const roll of ROLLS) {
        for (let place = ONCE; place <= roll; place += ONCE) {
          const ride = at - WIND - place;
          const key = `${ride} ${roll}`;
          if (!straights.has(key)) straights.set(key, throwOf(view, st, way, ride, null, roll));
          if (!turneds.has(ride)) turneds.set(ride, throwOf(view, st, way, ride, turn, STEPS));
          const lift = throwOf(view, st, way, ride, turn, roll);
          waits.push({ name: `${lift.name}, the wind-up of the volley of tick ${at} begun on step ${place} of the roll`, at, ride, roll, lift, straight: straights.get(key)!, turned: turneds.get(ride)! });
        }
      }
    }
  }
  return { volleys, waits, scouts };
}

/** The rides of the third block, ridden once at the first asking. */
let thrown: { volleys: Volley[]; waits: Volley[]; scouts: Thrown[] } | null = null;
function throws(): { volleys: Volley[]; waits: Volley[]; scouts: Thrown[] } {
  if (thrown === null) {
    const each = VIEWS.map(([view, st]) => volleysOf(view, st));
    thrown = { volleys: each.flatMap((e) => e.volleys), waits: each.flatMap((e) => e.waits), scouts: each.flatMap((e) => e.scouts) };
  }
  return thrown;
}

/**
 * How far the ways of two hatchets on a step lie apart, over the most that rounding can part them: a way
 * here is the difference of two written places, so two knights who throw the same way from two places
 * write ways that differ by no more than the rounding of those places, Number.EPSILON of their size.
 * No more than ONCE where the ways are one.
 */
function apart(a: Flown, b: Flown): number {
  const gap = Math.abs(a.way[NONE] - b.way[NONE]) + Math.abs(a.way[ONCE] - b.way[ONCE]);
  return gap / (Number.EPSILON * (a.reach + b.reach));
}

describe('addendum 051, rules 6 and 7, on the real loop: a weapon with no tell fires on the tick its first shape is born', () => {
  it('the rides are whole: the weapon is a starter of the Armoury and shows no tell, every scout threw a volley after his fill, and every lift\'s volley of that tick was born inside its roll, with one more after his let-go', () => {
    const { volleys: VOLLEYS, scouts: SCOUTS } = throws();
    expect(STARTERS).toContain(HATCHETS);
    expect(HATCHETS).not.toBe(start.loadout.starter);
    expect(SCOUTS.length).toBe(VIEWS.length * WAYS.length);
    for (const scout of SCOUTS) {
      expect(scout.letGoAt, scout.name).toBe(NO_TICK);
      expect(scout.tells, scout.name).toBe(NONE);
      expect(scout.hatchets.some((h) => h.from > FILL), scout.name).toBe(true);
      // The wind-up: his first attack begins on the run's first step, and its volley is born WIND ticks later.
      expect(scout.hatchets[NONE]!.from - ONCE, scout.name).toBe(WIND);
    }
    const places = ROLLS.reduce((sum, roll) => sum + roll, NONE);
    expect(VOLLEYS.length).toBe(VIEWS.length * WAYS.length * TURNS.length * places);
    for (const { name, at, ride, roll, lift, straight, turned } of VOLLEYS) {
      for (const m of [lift, straight, turned]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.tells, m.name).toBe(NONE);
      }
      expect(ride, name).toBeGreaterThanOrEqual(FILL - STOP);
      expect(lift.letGoAt, name).toBe(ride + roll);
      expect(straight.letGoAt, name).toBe(lift.letGoAt);
      expect(turned.letGoAt, name).toBe(NO_TICK);
      // Inside the roll: after the ride's last step, and no later than the roll's last.
      expect(at, name).toBeGreaterThan(ride);
      expect(at, name).toBeLessThanOrEqual(lift.letGoAt);
      expect(volleyOf(lift, at).length, name).toBeGreaterThanOrEqual(ONCE);
      // The three threw as many hatchets on the same ticks, and at least one volley after his let-go.
      expect(lift.hatchets.map((h) => h.from), name).toEqual(straight.hatchets.map((h) => h.from));
      expect(lift.hatchets.map((h) => h.from), name).toEqual(turned.hatchets.map((h) => h.from));
      expect(lift.hatchets.filter((h) => h.from > lift.letGoAt).length, name).toBeGreaterThanOrEqual(ONCE);
    }
    const ticks = [...new Set(VOLLEYS.map((v) => v.at))];
    const fan = [...new Set(VOLLEYS.map((v) => volleyOf(v.lift, v.at).length))];
    const later = VOLLEYS.map((v) => v.lift.hatchets.filter((h) => h.from > v.lift.letGoAt).length);
    console.log(`  a weapon with no tell inside the roll: ${VOLLEYS.length} lifts of ${String(HATCHETS)} at ${VIEWS.length} views (${WAYS.length} ways, ${TURNS.length} turns, rolls of ${ROLLS.join(' and ')} steps, the volley on every step of the roll), each beside its two twins; the volley's tick ${ticks.join(', ')}, its hatchets ${fan.join(', ')}; hatchets born after a let-go: ${Math.min(...later)} to ${Math.max(...later)}; no shape of it in a tell on any ride`);
  });

  it('rules 6 and 7: every hatchet of the volley born inside the roll is the turned twin\'s as it was first seen, whole, and flies another way than the straight twin\'s', () => {
    for (const { name, at, lift, straight, turned } of throws().volleys) {
      const mine = volleyOf(lift, at);
      const his = volleyOf(turned, at);
      const kept = volleyOf(straight, at);
      expect(mine.map((h) => [h.id, h.seen[NONE]!.tick, h.seen[NONE]!.whole]), name).toEqual(his.map((h) => [h.id, h.seen[NONE]!.tick, h.seen[NONE]!.whole]));
      mine.forEach((h, i) => expect(apart(h.seen[NONE]!, kept[i]!.seen[NONE]!), `${name}, hatchet ${h.id}`).toBeGreaterThan(ONCE));
    }
  });

  it('rule 7, nothing is turned after its firing: at every step that hatchet and the turned twin\'s both fly, through his let-go and after it, it is the turned twin\'s, whole', () => {
    let afterLetGo = NONE;
    for (const { name, at, lift, turned } of throws().volleys) {
      const his = volleyOf(turned, at);
      volleyOf(lift, at).forEach((h, i) => {
        const both = Math.min(h.seen.length, his[i]!.seen.length);
        expect(both, `${name}, hatchet ${h.id}`).toBeGreaterThan(ONCE);
        expect(h.seen.slice(NONE, both).map((f) => [f.tick, f.whole]), `${name}, hatchet ${h.id}`).toEqual(his[i]!.seen.slice(NONE, both).map((f) => [f.tick, f.whole]));
        afterLetGo += h.seen.slice(NONE, both).filter((f) => f.tick > lift.letGoAt).length;
      });
    }
    // Not held of nothing: steps after a let-go were among them.
    expect(afterLetGo).toBeGreaterThan(NONE);
  });

  it('rule 7: every hatchet born after his let-go is back on the kept way: it flies the way of the straight twin\'s hatchet of the same tick and place in its volley', () => {
    let most = NONE;
    for (const { name, lift, straight } of throws().volleys) {
      const mine = lift.hatchets.filter((h) => h.from > lift.letGoAt);
      const his = straight.hatchets.filter((h) => h.from > straight.letGoAt);
      expect(mine.map((h) => h.from), name).toEqual(his.map((h) => h.from));
      mine.forEach((h, i) => {
        const gap = apart(h.seen[NONE]!, his[i]!.seen[NONE]!);
        most = Math.max(most, gap);
        expect(gap, `${name}, hatchet ${h.id}`).toBeLessThanOrEqual(ONCE);
      });
    }
    console.log(`  hatchets born after a let-go: the widest gap to the straight twin's way is ${most} of what rounding allows`);
  });

  it('rule 6 by its other end: a wind-up that begins inside the roll throws after his let-go, and that volley flies the straight twin\'s way and another way than the turned twin\'s', () => {
    const WAITS = throws().waits;
    const places = ROLLS.reduce((sum, roll) => sum + roll, NONE);
    expect(WAITS.length).toBe(VIEWS.length * WAYS.length * TURNS.length * places);
    for (const { name, at, ride, roll, lift, straight, turned } of WAITS) {
      for (const m of [lift, straight, turned]) expect([m.ridden, m.tells], m.name).toEqual([STEPS, NONE]);
      expect(ride, name).toBeGreaterThanOrEqual(FILL - STOP);
      expect([lift.letGoAt, straight.letGoAt, turned.letGoAt], name).toEqual([ride + roll, ride + roll, NO_TICK]);
      // The wind-up begins inside the roll, and the volley is born after his let-go.
      expect(at - WIND, name).toBeGreaterThan(ride);
      expect(at - WIND, name).toBeLessThanOrEqual(lift.letGoAt);
      expect(at, name).toBeGreaterThan(lift.letGoAt);
      const mine = volleyOf(lift, at);
      const kept = volleyOf(straight, at);
      const rolled = volleyOf(turned, at);
      expect(mine.length, name).toBeGreaterThanOrEqual(ONCE);
      expect([kept.length, rolled.length], name).toEqual([mine.length, mine.length]);
      mine.forEach((h, i) => {
        expect(apart(h.seen[NONE]!, kept[i]!.seen[NONE]!), `${name}, hatchet ${h.id}`).toBeLessThanOrEqual(ONCE);
        expect(apart(h.seen[NONE]!, rolled[i]!.seen[NONE]!), `${name}, hatchet ${h.id}`).toBeGreaterThan(ONCE);
      });
    }
    console.log(`  a wind-up begun inside the roll: ${WAITS.length} lifts at ${VIEWS.length} views, each beside its two twins; the wind-up ${WIND} steps`);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { volleys: VOLLEYS, waits: WAITS, scouts: SCOUTS } = throws();
    for (const m of SCOUTS) expect([m.name, m.faults, m.firstFault], m.name).toEqual([m.name, NONE, '']);
    for (const { name, lift, straight, turned } of [...VOLLEYS, ...WAITS]) {
      for (const m of [lift, straight, turned]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
