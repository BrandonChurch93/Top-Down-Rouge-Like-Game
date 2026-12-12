// A STONE THROWN INSIDE THE ROLL, ON THE REAL LOOP (row O1940 of work/OWED.md; named NOT HELD in
// stone-bounce-lift-ride.test.ts, "a stone thrown inside the roll", and in roll-strike-ride.test.ts, "a weapon
// other than these two"). THE WORDS:
//   kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 2: "The blade and the forward weapons turn
//     with a roll for its ticks and are back on the kept way on the let-go tick; a weapon that fires inside
//     the roll strikes the roll's way";
//   kit/addenda/051-at-a-let-go-his-picture-goes-back-whole-and-a-tell-is-the-firing.md, rule 6: "A weapon
//     with no tell fires on the tick its first shape is born"; rule 7: "a tell born on a tick of the roll, or
//     with no tell a first shape born on one, takes the roll's way ... nothing is turned after its firing.
//     Every shape born after that firing's cut is back on the kept way";
//   game-plan/BALANCE-weapons.md l.734, the Rune Stones, "Aim: Facing, then bounce"; l.703, "then bounce off
//     foes and off the edges of a fixed 10.0 x 10.0 L box".
// WHY THE STONES: roll-strike-ride.test.ts holds the rule for the run's first weapon, which has a tell, and
// for the Cinder Hatchets, which fly out and are gone. A stone has no tell, a wind-up that shows nothing
// (`w_runestones_windup_s`), and a flight that goes on long after his let-go and TURNS: the one weapon
// whose shape a let-go could still bend after its firing. THE FAULT A PLAYER MEETS, were it otherwise: his
// thumb rolls as he lifts it, a stone leaves on that step, and it swings in the air to the way he kept, or
// comes off the edge of its box by a way it never flew.
// THE RIDES. THE SCOUT of a way rides it and never lets go, and says on which tick his first stones after
// he rode his fill are born. Each LIFT rides the scout's way, rolls a quarter turn or a half turn for one
// step or for the whole look back, with that tick at each place of the roll, and lets go. It stands beside
// two knights: THE STRAIGHT TWIN, who rode the same steps, never rolled and let go on the same step; and
// THE TURNED TWIN, who turned on the same step and rode the turn on to the ride's end. THE LIFTS OF THE
// LET-GO TICK are laid one step on: their stones are born on the tick of the let-go itself, the first tick
// that is no tick of the roll. They are ridden for the Rune Stones as the run gives them, and for their
// evolved form (l.732, Wyrd Stones: three stones in a fan), made on the stage of
// stone-bounce-lift-ride.test.ts: behind the real weapons' `init` the hand lays the build READY and no more,
// and the real `applyRecipe` makes the form.
// THE FIELD IS EMPTIED BY THE TEST'S HAND, and nothing else of the loop is: the real director's `spawn`
// answers nothing, so no body comes to the field, and every turn of a stone is a turn at an edge of its box
// (a stone that hits a foe turns to a foe, which is no way of the knight's; a ride's luck in what a stone
// meets is asked as no rule).
// A TURN STEP, THE WAY AFTER A TURN and when two ways are one are read as stone-bounce-lift-ride.test.ts
// reads them, from the contract's word `sinceTurn` and the places alone.
// One clause a test:
//   rules 6 and 7, "with no tell a first shape born on one, takes the roll's way": every stone of the throw
//     born inside the roll is the turned twin's stone of the same place in its throw as it was first seen,
//     whole, place and word; and THE RED CONTROL: it flies another way than the straight twin's;
//   rule 7, "nothing is turned after its firing": at every step until the first of the two turns, through
//     his let-go and for more than the look back after it, that stone is where the turned twin's is, to the
//     bit; and the first turn it makes with a way to read is a turn about an axis, as an edge turns a
//     stone, and no swing to the way he kept;
//   rule 7, "Every shape born after that firing's cut is back on the kept way": every stone of his next
//     throw flies the way of the straight twin's stone of the same tick and place in its throw, and another
//     way than the turned twin's;
//   rule 2, "are back on the kept way on the let-go tick": a stone born on the tick of his let-go flies
//     the way of the straight twin's, and another way than the turned twin's: so the roll's way ends with
//     the roll's last tick, and the first clause is held by a rule with a border;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the data's own start and a view of 1 BY NAME.
// NOT ASKED: where the stone is once it or the turned twin's has turned (the box is "centred on the knight",
// l.703, and the two knights then stand in two places); its bounces after the first.
// NOT HELD HERE: a stone whose wind-up alone lies in the roll, counted from the wind-up's own first tick
// (the hatchets' clause of roll-strike-ride.test.ts; the stones' wind-up is scaled by their cooldown, and
// its first tick is read from no word of the state); a stone that meets a foe; a roll that is kept; a real
// thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// rank is the data's cap, the seed is the bed's first, the weapon is named by its data id, the tick of the
// throw is the scout's own, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { catalogue, relics, settingNumber, weapons as weaponData } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, Slot, State } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Starter = RunStart['loadout']['starter'];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The weapon of this file, by its data id (BALANCE-weapons.md l.699). */
const STONES: Starter = 'rune_stones';
/** Its evolved form's id, as the data names it. */
const EVOLVED = weaponData[STONES]!.armoury['Evolved ID']!;
/** A form of this file: `into` is the recipe the stage makes, null where the run's own first rank is ridden. */
interface Subject { said: string; into: string | null }
const SUBJECTS: readonly Subject[] = [
  { said: `${String(STONES)} as the run gives them`, into: null },
  { said: `${String(STONES)}, evolved (${EVOLVED})`, into: EVOLVED },
];
/** The weapons of the Armoury, in the catalogue's order. */
const STARTERS = catalogue['Armoury and build IDs']!.order;
/** The rank at which a weapon may be made more (GAME-PLAN-systems.md l.138). */
const RANK_CAP = settingNumber('rank_cap');
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His fill of a ride: twice his time to full ride and to a halt, and the look back, so every lift rode its way for more than the look back before its roll. */
const FILL = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP) + STOP;
/** The steps of a ride of this file: the time of the first caption, in which a stone thrown in the roll comes to an edge of its box and the next throw flies. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s'));
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The two turns of a lift: a quarter turn (a thumb's roll) and a half turn (a stick that swings past its middle). */
const TURNS: readonly (readonly [string, (way: Steer) => Steer])[] = [
  ['a quarter turn', (way) => ({ type: 'steer', x: -way.y, y: way.x })],
  ['a half turn', (way) => ({ type: 'steer', x: -way.x, y: -way.y })],
];
/** The phase of a weapon's shape that shows where its cut will fall (src/sim/contract/types.ts, WeaponShape). */
const TELL = 'tell';
/** The rolls that are not kept: the least, one step, and the most, the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];

/** The relic of the evolution and the least rank of it at which the rule itself says the recipe ready: found once, at the form's first ride. */
let relic: { item: string; rank: number } | null = null;

/**
 * THE STAGE (the head of this file): the real modules, the field emptied (the real director's `spawn`
 * answers nothing), and for the evolved form the build laid READY behind the real weapons' `init` and the
 * recipe made by the rule's own doors. Nothing else of the loop is changed.
 */
function stage(subject: Subject): Modules {
  const real = buildModules();
  const w = real.weapons;
  const empty: Modules = { ...real, director: { ...real.director, spawn() {} } };
  const { into } = subject;
  if (into === null) return empty;
  return {
    ...empty,
    weapons: {
      ...w,
      init(state, ctx) {
        w.init(state, ctx);
        const slot = (item: string, rank: number): Slot => ({ item, rank, form: 'base', since: state.clock.tick, own: {} });
        state.build.weapons.find((s) => s.item === STONES)!.rank = RANK_CAP;
        const ready = () => w.readyRecipes(state, ctx).find((r) => r.into === into && r.kind === 'evolve');
        if (relic !== null) state.build.relics.push(slot(relic.item, relic.rank));
        else {
          search: for (const item of relics.order) {
            for (let rank = ONCE; rank <= RANK_CAP; rank += ONCE) {
              state.build.relics.push(slot(item, rank));
              if (ready() !== undefined) {
                relic = { item, rank };
                break search;
              }
              state.build.relics.pop();
            }
          }
        }
        const recipe = ready();
        if (recipe === undefined) throw new Error(`the stage of ${subject.said}: the rule says the recipe ${into} is not ready`);
        w.applyRecipe(state, ctx, recipe);
      },
    },
  };
}

/** A stone as the ride saw it, a step a place: the tick it was seen after, where it was, and what its shape said of its last turn. */
interface Flight { id: number; from: number; tick: number[]; x: number[]; y: number[]; since: number[] }
/** What a ride of this file met. `dirs`: his way after each tick of the world, as written; `bodies`: the most bodies on the field on any step; `unsaid`: the steps of a stone whose shape said no `sinceTurn`; `tells`: the sightings of a shape whose phase is the tell. */
interface Met { name: string; letGoAt: number; flights: Flight[]; dirs: Map<number, string>; bodies: number; unsaid: number; tells: number; faults: number; firstFault: string; ridden: number; build: string[]; relics: string[] }

/** One ride on the stage of `subject`: `way` for `ride` steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, subject: Subject, way: Steer, ride: number, turn: Steer | null, roll: number): Met {
  const byId = new Map<number, Flight>();
  const dirs = new Map<number, string>();
  let build: string[] = [];
  let held: string[] = [];
  let bodies = NONE;
  let unsaid = NONE;
  let tells = NONE;
  const rider = new LiftRider(way, ride, turn, roll, (state: State) => {
    dirs.set(state.clock.tick, `${state.rider.dir.x},${state.rider.dir.y}`);
    build = state.build.weapons.map((s) => `${s.item} ${s.form} ${s.rank}`);
    held = state.build.relics.map((s) => `${s.item} ${s.rank}`);
    bodies = Math.max(bodies, state.enemies.length);
    for (const s of state.shapes) {
      if (s.phase === TELL) tells += ONCE;
      // A stone in flight: the weapon's circle that says `flight` (WeaponShape).
      if (s.weapon !== STONES || s.flight !== true || s.shape.kind !== 'circle') continue;
      if (!byId.has(s.id)) byId.set(s.id, { id: s.id, from: s.from, tick: [], x: [], y: [], since: [] });
      const f = byId.get(s.id)!;
      if (s.sinceTurn === undefined) unsaid += ONCE;
      f.tick.push(state.clock.tick);
      f.x.push(s.shape.x);
      f.y.push(s.shape.y);
      f.since.push(s.sinceTurn ?? NONE);
    }
  });
  const name = `${view}, ${subject.said}, the way ${way.x},${way.y} for ${ride}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y}`} for ${roll}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: STONES } }, capSteps: STEPS, modules: stage(subject) });
  return { name, letGoAt: rider.letGoAt, flights: [...byId.values()], dirs, bodies, unsaid, tells, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps, build, relics: held };
}

/** A way of a stone: the difference of two of its places, and the size of the places it was written from. */
interface Way { way: readonly [number, number]; reach: number }
/** A turn of a stone: the step of its life it turned on, and its way after (null: the next step turned again, or the ride ended on it). */
interface Turn { step: number; after: Way | null }

/** The stone's way from its place on step `n` to its place on the next. */
function wayAt(f: Flight, n: number): Way {
  return {
    way: [f.x[n + ONCE]! - f.x[n]!, f.y[n + ONCE]! - f.y[n]!],
    reach: Math.abs(f.x[n]!) + Math.abs(f.y[n]!) + Math.abs(f.x[n + ONCE]!) + Math.abs(f.y[n + ONCE]!),
  };
}
/**
 * How far the word `sinceTurn` on step `n` lies from the word of the step before grown by the length the
 * stone moved, over the most that rounding can part them (the rounding of the two places and the two
 * words): no more than ONCE on a straight step.
 */
function bend(f: Flight, n: number): number {
  const moved = Math.hypot(f.x[n]! - f.x[n - ONCE]!, f.y[n]! - f.y[n - ONCE]!);
  const off = Math.abs(f.since[n]! - f.since[n - ONCE]! - moved);
  const size = Math.abs(f.x[n]!) + Math.abs(f.y[n]!) + Math.abs(f.x[n - ONCE]!) + Math.abs(f.y[n - ONCE]!) + f.since[n]! + f.since[n - ONCE]!;
  return off === NONE ? NONE : off / (Number.EPSILON * size);
}
/** Whether step `n` of a stone's life is A TURN STEP (the head of this file). */
function turned(f: Flight, n: number): boolean {
  return n >= ONCE && bend(f, n) > ONCE;
}
/** The turns of a stone, in the order of its life. */
function turnsOf(f: Flight): Turn[] {
  const turns: Turn[] = [];
  for (let n = ONCE; n < f.x.length; n += ONCE) {
    if (!turned(f, n)) continue;
    const next = n + ONCE;
    turns.push({ step: n, after: next < f.x.length && !turned(f, next) ? wayAt(f, n) : null });
  }
  return turns;
}
/** The way a stone goes before its turn on step `n`: over the step before it; null where that step is a turn step itself, or there is none. */
function before(f: Flight, n: number): Way | null {
  const k = n - ONCE;
  return k < ONCE || turned(f, k) ? null : wayAt(f, k - ONCE);
}
/** How far two ways lie apart, over the most that rounding can part them (as forward-lift-ride.test.ts): no more than ONCE where the ways are one. */
function apart(a: Way, b: Way): number {
  const gap = Math.abs(a.way[NONE] - b.way[NONE]) + Math.abs(a.way[ONCE] - b.way[ONCE]);
  return gap === NONE ? NONE : gap / (Number.EPSILON * (a.reach + b.reach));
}
/**
 * Whether `after` is `was` turned about on an axis, as an edge of the box turns a stone: each part as long
 * as it was, and one of them or both the other way.
 */
function aboutAnAxis(was: Way, after: Way): boolean {
  const flips: readonly (readonly [number, number])[] = [[-ONCE, ONCE], [ONCE, -ONCE], [-ONCE, -ONCE]];
  return flips.some(([fx, fy]) => apart({ way: [fx * was.way[NONE], fy * was.way[ONCE]], reach: was.reach }, after) <= ONCE);
}

/** The step of a stone's life it first turned on; the steps it was seen, where it never turned. */
function firstTurn(f: Flight): number {
  for (let n = ONCE; n < f.x.length; n += ONCE) if (turned(f, n)) return n;
  return f.x.length;
}
/** The stones of a ride born on a tick, in the order of their ids: their places in the throw. */
function throwOf(m: Met, at: number): Flight[] {
  return m.flights.filter((f) => f.from === at).sort((a, b) => a.id - b.id);
}
/** The tick of a ride's first throw after a tick; NO_TICK where there is none. */
function throwAfter(m: Met, after: number): number {
  const later = m.flights.filter((f) => f.from > after).map((f) => f.from);
  return later.length === NONE ? NO_TICK : Math.min(...later);
}
/** The way a stone leaves by: from its first place to its second. */
function leaves(f: Flight): Way {
  return wayAt(f, NONE);
}

/** A lift whose stones are born on the tick `at`, beside its two twins. `place`: the step of the roll that tick is; NONE: the tick of the let-go. */
interface Trio { name: string; subject: Subject; at: number; place: number; ride: number; roll: number; lift: Met; straight: Met; turned: Met }

/** Every lift of a form at a view: for each way, turn and roll, the throw's tick at each place of the roll, and on the tick of the let-go. */
function triosOf(view: string, st: RunStart, subject: Subject): { trios: Trio[]; scouts: Met[] } {
  const trios: Trio[] = [];
  const scouts: Met[] = [];
  for (const way of WAYS) {
    // The scout never lets go: he rides the way to the ride's end.
    const scout = rideOf(view, st, subject, way, STEPS, null, NONE);
    scouts.push(scout);
    const at = throwAfter(scout, FILL);
    if (at === NO_TICK) continue;
    const straights = new Map<string, Met>();
    for (const [, turnOf] of TURNS) {
      const turn = turnOf(way);
      const turneds = new Map<number, Met>();
      for (const roll of ROLLS) {
        // The roll's steps are the world's ticks ride + 1 to ride + roll, and ride + roll + 1 is the tick of the let-go: the place NONE.
        for (let place = NONE; place <= roll; place += ONCE) {
          const ride = place === NONE ? at - roll - ONCE : at - place;
          const key = `${ride} ${roll}`;
          if (!straights.has(key)) straights.set(key, rideOf(view, st, subject, way, ride, null, roll));
          if (!turneds.has(ride)) turneds.set(ride, rideOf(view, st, subject, way, ride, turn, STEPS));
          const lift = rideOf(view, st, subject, way, ride, turn, roll);
          const where = place === NONE ? 'on the tick of the let-go' : `on step ${place} of the roll`;
          trios.push({ name: `${lift.name}, the throw of tick ${at} ${where}`, subject, at, place, ride, roll, lift, straight: straights.get(key)!, turned: turneds.get(ride)! });
        }
      }
    }
  }
  return { trios, scouts };
}

/** The rides of this file, ridden once at the first asking. */
let ridden: { trios: Trio[]; scouts: Met[] } | null = null;
function rides(): { trios: Trio[]; scouts: Met[] } {
  if (ridden === null) {
    const each = SUBJECTS.flatMap((subject) => VIEWS.map(([view, st]) => triosOf(view, st, subject)));
    ridden = { trios: each.flatMap((e) => e.trios), scouts: each.flatMap((e) => e.scouts) };
  }
  return ridden;
}
/** The lifts whose stones are born inside the roll. */
function inRoll(): Trio[] {
  return rides().trios.filter((t) => t.place !== NONE);
}
/** The lifts whose stones are born on the tick of the let-go. */
function onLetGo(): Trio[] {
  return rides().trios.filter((t) => t.place === NONE);
}

describe('addenda 046, rule 2, and 051, rules 6 and 7, on the real loop with the field emptied: a stone thrown inside the roll flies the roll\'s way and is turned by nothing but its box', () => {
  it('the stage and the rides are whole: the weapon is a starter of the Armoury with no tell, the rule made the evolved form, no body stood on the field, every scout threw after his fill, and every lift\'s throw of that tick was born where it is said, with one more after his let-go', () => {
    const { trios: TRIOS, scouts: SCOUTS } = rides();
    expect(STARTERS).toContain(STONES);
    expect(SCOUTS.length).toBe(SUBJECTS.length * VIEWS.length * WAYS.length);
    for (const scout of SCOUTS) {
      expect(scout.letGoAt, scout.name).toBe(NO_TICK);
      expect(scout.tells, scout.name).toBe(NONE);
      expect(throwAfter(scout, FILL), scout.name).not.toBe(NO_TICK);
    }
    // The places of a throw in the rolls of a way and a turn: one for each step of each roll, and one more a roll for the tick of the let-go.
    const places = ROLLS.reduce((sum, roll) => sum + roll + ONCE, NONE);
    expect(TRIOS.length).toBe(SUBJECTS.length * VIEWS.length * WAYS.length * TURNS.length * places);
    expect(onLetGo().length).toBe(SUBJECTS.length * VIEWS.length * WAYS.length * TURNS.length * ROLLS.length);
    for (const { name, subject, at, place, ride, roll, lift, straight, turned: rodeOn } of TRIOS) {
      for (const m of [lift, straight, rodeOn]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.bodies, m.name).toBe(NONE);
        expect(m.unsaid, m.name).toBe(NONE);
        expect(m.tells, m.name).toBe(NONE);
        // The made form, as a recipe of the rule writes it: an evolved weapon keeps its id; its one relic is the one the rule asked.
        if (subject.into !== null) {
          expect(m.build, m.name).toEqual([`${String(STONES)} evolved ${RANK_CAP}`]);
          expect(m.relics, m.name).toEqual([`${relic?.item} ${relic?.rank}`]);
        } else {
          expect(m.build.length, m.name).toBe(ONCE);
          expect(m.build[NONE]!.startsWith(`${String(STONES)} base `), m.name).toBe(true);
          expect(m.relics, m.name).toEqual([]);
        }
        // Every stone of the ride is first seen on the asking after the tick it was born on: the weapon shows nothing before it.
        expect(m.flights.filter((f) => f.tick[NONE] !== f.from).length, m.name).toBe(NONE);
      }
      expect(ride, name).toBeGreaterThanOrEqual(FILL - STOP);
      expect(lift.letGoAt, name).toBe(ride + roll);
      expect(straight.letGoAt, name).toBe(lift.letGoAt);
      expect(rodeOn.letGoAt, name).toBe(NO_TICK);
      // The three throw on the same ticks, as many stones each.
      expect(throwOf(lift, at).length, name).toBeGreaterThanOrEqual(ONCE);
      expect(lift.flights.map((f) => f.from), name).toEqual(straight.flights.map((f) => f.from));
      expect(lift.flights.map((f) => f.from), name).toEqual(rodeOn.flights.map((f) => f.from));
      if (place === NONE) {
        // On the tick of the let-go: the first tick after the roll's last, where his way is the straight twin's again.
        expect(at, name).toBe(lift.letGoAt + ONCE);
        expect(lift.dirs.get(at), name).toBe(straight.dirs.get(at));
        expect(lift.dirs.get(at), name).not.toBe(rodeOn.dirs.get(at));
      } else {
        // Inside the roll: after the ride's last step, and no later than the roll's last; his way then is the roll's.
        expect(at, name).toBeGreaterThan(ride);
        expect(at, name).toBeLessThanOrEqual(lift.letGoAt);
        expect(lift.dirs.get(at), name).toBe(rodeOn.dirs.get(at));
        expect(lift.dirs.get(at), name).not.toBe(straight.dirs.get(at));
        // One throw more after his let-go.
        expect(throwAfter(lift, lift.letGoAt), name).not.toBe(NO_TICK);
      }
    }
    const ticks = [...new Set(TRIOS.map((t) => t.at))];
    const stones = [...new Set(TRIOS.map((t) => throwOf(t.lift, t.at).length))];
    const all = new Set(TRIOS.flatMap((t) => [t.lift, t.straight, t.turned]));
    console.log(`  a stone thrown inside the roll: ${inRoll().length} lifts with the throw on every step of the roll and ${onLetGo().length} with it on the tick of the let-go, at ${VIEWS.length} views and ${SUBJECTS.length} forms (${WAYS.length} ways, ${TURNS.length} turns, rolls of ${ROLLS.join(' and ')} steps), each beside its two twins; the throw's tick ${ticks.join(', ')}; stones a throw ${stones.join(', ')}; his fill ${FILL} steps, the ride ${STEPS}; the evolved form made by the rule with ${relic?.item} at rank ${relic?.rank}; no body on the field on any step of ${all.size} rides and ${SCOUTS.length} scouts`);
  });

  it('rules 6 and 7, "with no tell a first shape born on one, takes the roll\'s way": every stone of the throw born inside the roll is the turned twin\'s as it was first seen, whole; THE RED CONTROL: it flies another way than the straight twin\'s', () => {
    let stones = NONE;
    let least = Infinity;
    for (const { name, at, lift, straight, turned: rodeOn } of inRoll()) {
      const mine = throwOf(lift, at);
      const his = throwOf(rodeOn, at);
      const other = throwOf(straight, at);
      mine.forEach((f, i) => {
        const first = (g: Flight) => [g.tick[NONE], g.x[NONE], g.y[NONE], g.since[NONE]];
        expect(first(f), name).toEqual(first(his[i]!));
        expect(apart(leaves(f), leaves(his[i]!)), name).toBeLessThanOrEqual(ONCE);
        const off = apart(leaves(f), leaves(other[i]!));
        expect(off, name).toBeGreaterThan(ONCE);
        least = Math.min(least, off);
        stones += ONCE;
      });
    }
    console.log(`  the roll's way: ${stones} stones born inside a roll are the turned twin's at first sight; the least any lies from the straight twin's way is ${least.toExponential(TWO)} times what rounding can part`);
  });

  it('rule 7, "nothing is turned after its firing": until the first of the two turns, through his let-go and for more than the look back after it, that stone is where the turned twin\'s is, to the bit; and its first turn with a way to read is a turn about an axis, as an edge turns it', () => {
    let read = NONE;
    let unread = NONE;
    let never = NONE;
    let straightLeast = Infinity;
    for (const { name, at, lift, turned: rodeOn } of inRoll()) {
      const his = throwOf(rodeOn, at);
      throwOf(lift, at).forEach((f, i) => {
        const g = his[i]!;
        const upTo = Math.min(firstTurn(f), firstTurn(g));
        const flown = (h: Flight) => h.tick.slice(NONE, upTo).map((t, n) => `${t}: ${h.x[n]},${h.y[n]}`);
        expect(flown(f), name).toEqual(flown(g));
        // The steps it flew as the turned twin's after his let-go: more than the look back.
        const afterLetGo = f.tick.slice(NONE, upTo).filter((t) => t > lift.letGoAt + ONCE).length;
        expect(afterLetGo, name).toBeGreaterThan(STOP);
        straightLeast = Math.min(straightLeast, afterLetGo);
        const turn = turnsOf(f)[NONE];
        if (turn === undefined) {
          never += ONCE;
          return;
        }
        const was = before(f, turn.step);
        if (turn.after === null || was === null) {
          unread += ONCE;
          return;
        }
        // No swing in the air: the first turn keeps the length of each part of its way, as an edge of the box turns a stone.
        expect(aboutAnAxis(was, turn.after), `${name}, the stone ${i}, the turn on step ${turn.step}`).toBe(true);
        read += ONCE;
      });
    }
    expect(read).toBeGreaterThan(unread + never);
    console.log(`  nothing is turned after the firing: every stone born inside a roll flew where the turned twin's flew for ${straightLeast} steps at the least after the let-go; ${read} first turns read, each about an axis; ${unread} with no way to read, ${never} stones never turned in the ride`);
  });

  it('rule 7, "Every shape born after that firing\'s cut is back on the kept way": every stone of his next throw flies the way of the straight twin\'s stone of the same tick and place in its throw, and another way than the turned twin\'s', () => {
    let stones = NONE;
    for (const { name, lift, straight, turned: rodeOn } of inRoll()) {
      const next = throwAfter(lift, lift.letGoAt);
      const mine = throwOf(lift, next);
      const his = throwOf(straight, next);
      const other = throwOf(rodeOn, next);
      expect(mine.length, name).toBeGreaterThanOrEqual(ONCE);
      expect([his.length, other.length], name).toEqual([mine.length, mine.length]);
      mine.forEach((f, i) => {
        expect(apart(leaves(f), leaves(his[i]!)), name).toBeLessThanOrEqual(ONCE);
        expect(apart(leaves(f), leaves(other[i]!)), name).toBeGreaterThan(ONCE);
        stones += ONCE;
      });
    }
    console.log(`  back on the kept way: ${stones} stones of the next throw fly the straight twin's way`);
  });

  it('rule 2, "are back on the kept way on the let-go tick": a stone born on the tick of his let-go flies the way of the straight twin\'s, and another way than the turned twin\'s', () => {
    let stones = NONE;
    for (const { name, at, lift, straight, turned: rodeOn } of onLetGo()) {
      const mine = throwOf(lift, at);
      const his = throwOf(straight, at);
      const other = throwOf(rodeOn, at);
      mine.forEach((f, i) => {
        expect(apart(leaves(f), leaves(his[i]!)), name).toBeLessThanOrEqual(ONCE);
        expect(apart(leaves(f), leaves(other[i]!)), name).toBeGreaterThan(ONCE);
        stones += ONCE;
      });
    }
    expect(stones).toBeGreaterThanOrEqual(onLetGo().length);
    console.log(`  the border of the roll: ${stones} stones born on the tick of a let-go fly the straight twin's way, in ${onLetGo().length} lifts`);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { trios: TRIOS, scouts: SCOUTS } = rides();
    for (const scout of SCOUTS) expect([scout.faults, scout.firstFault], scout.name).toEqual([NONE, '']);
    for (const { name, lift, straight, turned: rodeOn } of TRIOS) {
      for (const m of [lift, straight, rodeOn]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
