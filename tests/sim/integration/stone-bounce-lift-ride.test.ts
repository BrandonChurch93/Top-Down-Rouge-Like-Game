// A STONE'S WAY AFTER ITS FIRST BOUNCE, AT A LET-GO, ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md,
// rule 2: "The blade and the forward weapons turn with a roll for its ticks and are back on the kept way on
// the let-go tick"; game-plan/GAME-PLAN-systems.md l.92, "Facing is the last direction ridden; he keeps it
// while standing still. Forward weapons use it"; game-plan/BALANCE-weapons.md l.734, the Rune Stones, "Aim:
// Facing, then bounce"; l.703, "then bounce off foes and off the edges of a fixed 10.0 x 10.0 L box"; row
// O1940 of work/OWED.md, whose line names "a stone's way after its first bounce" NOT HELD after
// forward-lift-ride.test.ts). That file holds the way a stone leaves his hand by, read from its first two
// places, and no further. Here the rest of its flight is held: a stone thrown on the kept way must also TURN
// where the twin's turns and go on as the twin's goes, at its first bounce and at every one after.
// THE FAULT A PLAYER MEETS, were it otherwise: after a thumb's roll at the let-go his stones leave as he
// faces and come back off the edge of their box another way than the stones of a knight who never rolled.
// THE RIDES are forward-lift-ride.test.ts's: each LIFT rides a way, rolls a quarter turn or a half turn for
// rider_stop_s, the most that is not kept, and lets go; beside it its TWIN, who rode the same steps straight
// and let go on the same step. They are ridden for the Rune Stones as the run gives them, and for their
// evolved form (l.732, Wyrd Stones: three stones in a fan), made on the stage of the evolved forms: behind
// the real weapons' `init` the hand lays the build READY and no more (the starter at the data's rank cap,
// the one relic at the least rank at which the real `readyRecipes` says the recipe ready, every relic of the
// data tried in its order), and the real `applyRecipe` makes the form.
// THE FIELD IS EMPTIED BY THE TEST'S HAND, and nothing else of the loop is: the real director's `spawn`
// answers nothing, so no body comes to the field, and every turn of a stone is a turn at an edge of its box.
// Why: a stone that hits a foe turns "to the nearest foe within" its reach (l.718), which is no way of the
// knight's; and a ride's luck in what a stone meets is asked as no rule. A clause of its own asks that the
// stage is whole: no body stood on the field on any step, and every turn went the stone's way before it
// turned about on an axis, as an edge turns it (tests/sim/weapons/rune_stones_way.test.ts, its rule 1).
// A STONE THROWN AT A STAND: one born after his let-go on a step he does not move. Its box is "centred on
// the knight" (l.703), so the box of a stone thrown while he still glides to his halt goes with him, and the
// lift's glide is not the twin's: such a stone is no clause of this file, and is counted and said.
// A TURN, read from the state alone, by the contract's own word (src/sim/contract/types.ts,
// WeaponShape.sinceTurn: "the length of the straight way from the place it last turned (the place it was
// released, where it has never turned) to its place on this tick"): on a straight step the word grows by
// the length the stone moved; A TURN STEP is a step on which it did not, to the rounding of the places and
// the words it was read from. THE WAY AFTER A TURN is the stone's place on the step after the turn step less
// its place on the turn step, where that next step is no turn step itself; else the turn has no way to
// read, and is counted and said. Two ways are one where they lie no further apart than the rounding of the
// places they were written from (as forward-lift-ride.test.ts reads them).
// One clause a test:
//   rule 2 and l.92: every stone thrown at a stand after his let-go turns on the steps of its life the
//     twin's stone of the same tick and place among them turns on, and goes the twin's way after each;
//   THE RED CONTROL, rule 2's other half ("a turn of more than rider_stop_s steps is kept, as built"): where
//     the turn lasted one step more, every stone of the first throw at a stand goes another way after its
//     first turn than the twin's: so the clause above is held by the rule, and not by a box that turns every
//     stone one way;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the data's own start and a view of 1 BY NAME.
// HELD IN A FILE OF ITS OWN: a stone thrown inside the roll (stone-roll-ride.test.ts).
// NOT HELD HERE: a stone's way after a turn at a foe (no way of the knight's); a stone thrown while he
// glides; the window's edge or a wall's nearer than the box's (the rides
// stand where the window holds the whole box; tests/sim/weapons/rune_stones_box.test.ts holds those edges
// for the weapon alone); the least roll (one step: forward-lift-ride.test.ts rides it for the throw); a
// real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// rank is the data's cap, the seed is the bed's first, the weapon is named by its data id, and every count
// is of what the rides met.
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
/** The steps he rides before the turn: twice his time to full ride and to a halt, so he rode his way for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps of a ride of this file: the time of the first caption, in which a stone thrown at a stand comes to an edge of its box. A bound, not a figure of the rule. */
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

/** A stone as the ride saw it, a step a place: where it was, what its shape said of its last turn, and whether he stood on the step it was first seen. */
interface Flight { id: number; from: number; atStand: boolean; x: number[]; y: number[]; since: number[] }
/** What a ride of this file met. `bodies`: the most bodies on the field on any step; `unsaid`: the steps of a stone whose shape said no `sinceTurn`. */
interface Met { name: string; letGoAt: number; flights: Flight[]; bodies: number; unsaid: number; faults: number; firstFault: string; ridden: number; build: string[]; relics: string[] }

/** One ride on the stage of `subject`: `way` for RIDE steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, subject: Subject, way: Steer, turn: Steer | null, roll: number): Met {
  const byId = new Map<number, Flight>();
  let build: string[] = [];
  let held: string[] = [];
  let bodies = NONE;
  let unsaid = NONE;
  const rider = new LiftRider(way, RIDE, turn, roll, (state: State) => {
    build = state.build.weapons.map((s) => `${s.item} ${s.form} ${s.rank}`);
    held = state.build.relics.map((s) => `${s.item} ${s.rank}`);
    bodies = Math.max(bodies, state.enemies.length);
    for (const s of state.shapes) {
      // A stone in flight: the weapon's circle that says `flight` (WeaponShape).
      if (s.weapon !== STONES || s.flight !== true || s.shape.kind !== 'circle') continue;
      if (!byId.has(s.id)) byId.set(s.id, { id: s.id, from: s.from, atStand: state.rider.vel.x === NONE && state.rider.vel.y === NONE, x: [], y: [], since: [] });
      const f = byId.get(s.id)!;
      if (s.sinceTurn === undefined) unsaid += ONCE;
      f.x.push(s.shape.x);
      f.y.push(s.shape.y);
      f.since.push(s.sinceTurn ?? NONE);
    }
  });
  const name = `${view}, ${subject.said}, the way ${way.x},${way.y}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y} for ${roll}`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: STONES } }, capSteps: STEPS, modules: stage(subject) });
  return { name, letGoAt: rider.letGoAt, flights: [...byId.values()], bodies, unsaid, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps, build, relics: held };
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

/** The stones of a ride thrown after its let-go. */
function thrownAfter(m: Met): Flight[] {
  return m.flights.filter((f) => f.from > m.letGoAt);
}
/** The stones of a ride thrown at a stand after its let-go (the head of this file). */
function atStand(m: Met): Flight[] {
  return thrownAfter(m).filter((f) => f.atStand);
}
/** The stones of the first throw at a stand. */
function firstThrow(m: Met): Flight[] {
  const all = atStand(m);
  const at = Math.min(...all.map((f) => f.from));
  return all.filter((f) => f.from === at);
}

/** A lift and its twin: the knight who rolled, and the knight who rode the same steps straight. */
interface Pair { name: string; subject: Subject; lift: Met; twin: Met }

/** Every lift of a form at a view whose roll is `roll` steps, each beside its twin. */
function pairsOf(view: string, st: RunStart, subject: Subject, roll: number): Pair[] {
  const pairs: Pair[] = [];
  for (const way of WAYS) {
    const twin = rideOf(view, st, subject, way, null, roll);
    for (const [, turn] of TURNS) {
      const lift = rideOf(view, st, subject, way, turn(way), roll);
      pairs.push({ name: lift.name, subject, lift, twin });
    }
  }
  return pairs;
}

/** The rides: the lifts that are not kept, and those of one step more. */
interface Rides { notKept: Pair[]; kept: Pair[] }
/** The rides, ridden once at the first asking. */
let ridden: Rides | null = null;
function rides(): Rides {
  ridden ??= {
    notKept: SUBJECTS.flatMap((subject) => VIEWS.flatMap(([view, st]) => pairsOf(view, st, subject, STOP))),
    kept: SUBJECTS.flatMap((subject) => VIEWS.flatMap(([view, st]) => pairsOf(view, st, subject, STOP + ONCE))),
  };
  return ridden;
}

describe('addendum 046, rule 2, on the real loop with the field emptied: a stone thrown after a let-go bounces as the twin\'s', () => {
  it('the stage is whole: the weapon is a starter of the Armoury, the rule made the evolved form, no body stood on the field, and every stone said its `sinceTurn` on every step', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = rides();
    expect(STARTERS).toContain(STONES);
    expect(NOT_KEPT.length).toBe(SUBJECTS.length * VIEWS.length * WAYS.length * TURNS.length);
    expect(KEPT.length).toBe(SUBJECTS.length * VIEWS.length * WAYS.length * TURNS.length);
    for (const { subject, lift, twin } of [...NOT_KEPT, ...KEPT]) for (const m of [lift, twin]) {
      expect(m.ridden, m.name).toBe(STEPS);
      expect(m.bodies, m.name).toBe(NONE);
      expect(m.unsaid, m.name).toBe(NONE);
      // The made form, as a recipe of the rule writes it: an evolved weapon keeps its id; its one relic is the one the rule asked.
      if (subject.into !== null) {
        expect(m.build, m.name).toEqual([`${String(STONES)} evolved ${RANK_CAP}`]);
        expect(m.relics, m.name).toEqual([`${relic?.item} ${relic?.rank}`]);
      } else {
        expect(m.build.length, m.name).toBe(ONCE);
        expect(m.build[NONE]!.startsWith(`${String(STONES)} base `), m.name).toBe(true);
        expect(m.relics, m.name).toEqual([]);
      }
    }
    const all = new Set([...NOT_KEPT, ...KEPT].flatMap((p) => [p.lift, p.twin]));
    console.log(`  a stone's bounce at a let-go: the evolved form made by the rule with ${relic?.item} at rank ${relic?.rank}; no body on the field on any step of ${all.size} rides`);
  });

  it('the rides are whole: every lift let go on its twin\'s step and threw at a stand on the twin\'s ticks; every stone of the first such throw turned, with a way to read; and every turn went the stone\'s way before it turned about on an axis', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = rides();
    let straightMost = NONE;
    let turnLeast = Infinity;
    let turnsRead = NONE;
    let noWay = NONE;
    let noBefore = NONE;
    let gliding = NONE;
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT]) {
      expect(lift.letGoAt, name).not.toBe(NO_TICK);
      expect(lift.letGoAt, name).toBe(twin.letGoAt);
      // The two threw at a stand as often, on the same ticks.
      expect(atStand(lift).map((f) => f.from), name).toEqual(atStand(twin).map((f) => f.from));
      for (const m of [lift, twin]) {
        gliding += thrownAfter(m).length - atStand(m).length;
        const first = firstThrow(m);
        expect(first.length, m.name).toBeGreaterThanOrEqual(ONCE);
        for (const f of first) {
          const turns = turnsOf(f);
          expect([f.id, turns.length >= ONCE, turns[NONE]?.after !== null], m.name).toEqual([f.id, true, true]);
        }
        for (const f of atStand(m)) {
          for (let n = ONCE; n < f.x.length; n += ONCE) {
            const b = bend(f, n);
            if (b > ONCE) turnLeast = Math.min(turnLeast, b);
            else straightMost = Math.max(straightMost, b);
          }
          for (const t of turnsOf(f)) {
            if (t.after === null) {
              noWay += ONCE;
              continue;
            }
            const was = before(f, t.step);
            if (was === null) {
              noBefore += ONCE;
              continue;
            }
            turnsRead += ONCE;
            // An edge's turn (the head of this file): so no turn of these rides was a turn at a body.
            expect([f.id, t.step, aboutAnAxis(was, t.after)], m.name).toEqual([f.id, t.step, true]);
          }
        }
      }
    }
    const met = SUBJECTS.map((subject) => {
      const of = NOT_KEPT.filter((p) => p.subject === subject);
      const stones = of.map((p) => atStand(p.lift).length);
      const turns = of.map((p) => atStand(p.lift).reduce((n, f) => n + turnsOf(f).length, NONE));
      return `${subject.said}: ${Math.min(...stones)} to ${Math.max(...stones)} stones a lift, ${Math.min(...turns)} to ${Math.max(...turns)} turns a lift`;
    });
    console.log(`  a stone's bounce at a let-go: ${NOT_KEPT.length} lifts of ${STOP} steps and ${KEPT.length} of ${STOP + ONCE} at ${VIEWS.length} views, each beside its twin; stones thrown at a stand after a let-go:\n    ${met.join('\n    ')}\n    turns read with the way before and after: ${turnsRead}; turns with no way to read after, said and not held: ${noWay}; with none to read before: ${noBefore}; stones thrown while he glides, said and not held: ${gliding}\n    the reading of a turn: the widest a straight step lay off its word is ${straightMost} of what rounding allows, the least a turn step lay off it is ${turnLeast}`);
  });

  it('rule 2 and the plan\'s l.92: every stone thrown at a stand after his let-go turns on the steps of its life the twin\'s stone of the same tick and place among them turns on, and goes the twin\'s way after each turn', () => {
    let most = NONE;
    let held = NONE;
    for (const { name, lift, twin } of rides().notKept) {
      const his = atStand(twin);
      atStand(lift).forEach((f, i) => {
        const mine = turnsOf(f);
        const theirs = turnsOf(his[i]!);
        const said = `${name}, the stone ${f.id} of tick ${f.from}`;
        expect(mine.map((t) => [t.step, t.after === null]), said).toEqual(theirs.map((t) => [t.step, t.after === null]));
        mine.forEach((t, k) => {
          const other = theirs[k]!.after;
          if (t.after === null || other === null) return;
          const gap = apart(t.after, other);
          most = Math.max(most, gap);
          held += ONCE;
          expect(gap, `${said}, its turn on step ${t.step}`).toBeLessThanOrEqual(ONCE);
        });
      });
    }
    console.log(`  a stone's bounce at a let-go: ${held} turns of the lifts held beside the twin's; the widest gap to the twin's way after a turn is ${most} of what rounding allows`);
  });

  it('THE RED CONTROL: a turn of one step more than rider_stop_s is kept, and every stone of the first throw at a stand goes another way after its first turn than the twin\'s', () => {
    for (const { name, lift, twin } of rides().kept) {
      const his = firstThrow(twin);
      const mine = firstThrow(lift);
      expect(mine.length, name).toBe(his.length);
      mine.forEach((f, i) => {
        const after = turnsOf(f)[NONE]!.after!;
        const other = turnsOf(his[i]!)[NONE]!.after!;
        expect(apart(after, other), `${name}, the stone ${f.id} of tick ${f.from}`).toBeGreaterThan(ONCE);
      });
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
