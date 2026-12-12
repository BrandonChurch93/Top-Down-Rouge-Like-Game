// A STONE THROWN WHILE HE GLIDES, AT A LET-GO, ON THE REAL LOOP (row O1940 of work/OWED.md; named NOT HELD in
// stone-bounce-lift-ride.test.ts: "a stone thrown while he glides"). THE WORDS:
//   kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 2: "The blade and the forward weapons turn
//     with a roll for its ticks and are back on the kept way on the let-go tick";
//   game-plan/GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he keeps it while standing
//     still. Forward weapons use it";
//   game-plan/BALANCE-weapons.md l.703: "Stones launch along the facing in a tight fan, then bounce off foes
//     and off the edges of a fixed 10.0 x 10.0 L box centred on the knight"; l.714: "side of the bounce box;
//     edge bounces are free and unlimited".
// WHY THE GLIDE: after his let-go he goes on for a while, slowing (`rider_stop_s`). The sibling holds the
// stones thrown once he stands, each beside the stone of a twin who never rolled: there the two knights
// stand, and the two boxes stand with them. A stone thrown while he still glides has no such twin by rule:
// rule 4 turns his speed whole to the kept way on the let-go tick ("the glide of his stop after a roll,
// `rider_stop_s` at most, goes the kept way") and says nothing of how much of it a roll has left him, and
// each one's box is "centred on the knight", so it goes with him to his halt. What can be asked of
// such a stone is asked here of itself and of his own place: it leaves by the kept way, and every edge that
// turns it lies where the box about HIM lies on that step, and not where it lay when the stone left his hand.
// THE FAULT A PLAYER MEETS, were it otherwise: his thumb rolls as he lifts it, a stone leaves while he still
// slides, and it flies the way of the roll; or it comes back off the air at a line that stayed behind him
// where he threw it, short of the box he sees his other stones turn at.
// THE RIDES. THE SCOUT of a way rides it and never lets go, and says on which tick his first stones after
// his fill and the longest roll are born. Each LIFT rides the scout's way, rolls a quarter turn or a half
// turn for one step or for the whole look back, and lets go so that this tick falls on a step of his glide:
// on each step from the first after the tick of his let-go to the last of `rider_stop_s`. It stands beside
// two knights: THE STRAIGHT TWIN, who rode the same steps, never rolled and let go on the same step; and THE
// KEPT TWIN, who made the same turn for one step more than the look back and let go on the same step: by
// rule 1 ("the way he had `rider_stop_s` before his last steering sample") the way he keeps is the turn's.
// They are ridden for the Rune Stones as the run gives them, and for their evolved form (l.732, Wyrd Stones:
// three stones in a fan), made on the stage of stone-bounce-lift-ride.test.ts: behind the real weapons'
// `init` the hand lays the build READY and no more, and the real `applyRecipe` makes the form.
// THE FIELD IS EMPTIED BY THE TEST'S HAND, and nothing else of the loop is: the real director's `spawn`
// answers nothing, so no body comes to the field, and every turn of a stone is a turn at an edge of its box
// (a stone that hits a foe turns to a foe, which is no way of the knight's; a ride's luck in what a stone
// meets is asked as no rule).
// HE GLIDES on a tick where the state after it says a speed that is not nought (`rider.vel`), as the sibling
// reads "at a stand"; the steps of the glide on which he stands by then are ridden, counted and said, and are
// no clause here. A TURN STEP and THE WAY AFTER A TURN are read as the sibling reads them, from the
// contract's word `sinceTurn` and the places alone.
// THE EDGE A STONE TURNED AT, read from its places alone: an edge sets a stone "as far inside as it had gone
// out" (src/sim/weapons/rune_stones.ts, `edge`), so on the axis that turned, the edge lies in the middle
// between the place the stone has on the turn step and the place its way before would have brought it to.
// THE BOX'S EDGE ABOUT A PLACE: that place and half the side `w_runestones_box_L` on, the way the stone flew.
// The lead's ruling of Dec 6, 2026, 2:51 AM MT makes each edge "the NEARER TO HIM of the box's edge and the
// window's edge", and his of 4:39 AM MT adds a wall's inner face: a turn on a step where the window's edge
// or a wall's lay nearer than the plan's is no clause of this file (tests/sim/weapons/rune_stones_box.test.ts
// holds those edges), and is counted and said.
// One clause a test:
//   the stage and the rides are whole;
//   rule 2 and l.92: every stone born while he glides leaves by the way of the straight twin's stone of the
//     same tick and place in its throw; THE RED CONTROL: the kept twin's stone of that tick and place leaves
//     another way;
//   l.703, "centred on the knight": every turn of such a stone with a way to read is a turn about an axis,
//     and the edge it turned at is the box's edge about the place he has on that step; THE RED CONTROL: where
//     he has moved along that axis since the stone was born, the box's edge about the place he had then is
//     another line, and every straight twin who glided on for a tick after the throw has so moved along each
//     axis of his way: so the clause is held by a box that goes with him;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the data's own start and a view of 1 BY NAME.
// NOT ASKED: that the lift's stone turns where the straight twin's turns (two glides, two boxes).
// NOT HELD HERE: a stone's way after a turn at a foe; a stone thrown inside the roll
// (stone-roll-ride.test.ts, on its own head); a stone thrown at a stand (the sibling); the window's edge or a
// wall's nearer than the box's; a stone the box's edge has passed, the knight riding off (the weapon's own
// files); a first ride after a carry; a real thumb.
// No number of the game is typed: the times and the box's side are settings, the ways are sums of the
// steer's own grid, the rank is the data's cap, the seed is the bed's first, the weapon is named by its data
// id, the tick of the throw is the scout's own, and every count is of what the rides met.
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
/** The look back of the rule, and the longest glide of his stop (rule 4), in his steps: the addendum's one setting. */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His fill of a ride: twice his time to full ride and to a halt, so every knight of this file rode his way for more than the look back before his roll. */
const FILL = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps the longest roll of this file, its let-go and the last step of a glide take before the throw: the kept twin's roll and the tick of his let-go, and the glide. */
const LEAD = STOP + ONCE + ONCE + STOP;
/** The steps of a ride of this file: the time of the first caption, in which a stone thrown in the glide comes to an edge of its box. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s'));
/** Half the side of the stones' box (BALANCE-weapons.md l.714, "side of the bounce box"; l.703, "centred on the knight"). */
const HALF = settingNumber('w_runestones_box_L') / TWO;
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
/** The steps of a glide a throw is laid on: from the first after the tick of his let-go to the last of `rider_stop_s`. */
const PLACES: readonly number[] = Array.from({ length: STOP }, (_, i) => i + ONCE);
/** The two axes of a place. */
const AXES: readonly number[] = [NONE, ONCE];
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

/**
 * A stone as the ride saw it, a step a place: the tick it was seen after, where it was, what its shape said
 * of its last turn, and `near`: whether the window's edge or a wall's lay nearer to him on that step than
 * the plan's edge, on any side (the lead's rulings of Dec 6, 2026, the head of this file).
 */
interface Flight { id: number; from: number; tick: number[]; x: number[]; y: number[]; since: number[]; near: boolean[] }
/** What a ride of this file met. `at`: his place after each tick of the world; `glides`: the ticks after which his speed was not nought; `bodies`: the most bodies on the field on any step; `unsaid`: the steps of a stone whose shape said no `sinceTurn`. */
interface Met { name: string; letGoAt: number; flights: Flight[]; at: Map<number, readonly [number, number]>; glides: Set<number>; bodies: number; unsaid: number; faults: number; firstFault: string; ridden: number; build: string[]; relics: string[] }

/** One ride on the stage of `subject`: `way` for `ride` steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, subject: Subject, way: Steer, ride: number, turn: Steer | null, roll: number): Met {
  const byId = new Map<number, Flight>();
  const at = new Map<number, readonly [number, number]>();
  const glides = new Set<number>();
  let build: string[] = [];
  let held: string[] = [];
  let bodies = NONE;
  let unsaid = NONE;
  const rider = new LiftRider(way, ride, turn, roll, (state: State) => {
    const he = state.rider.pos;
    const v = state.view;
    const walls = state.field.bounds;
    at.set(state.clock.tick, [he.x, he.y]);
    if (state.rider.vel.x !== NONE || state.rider.vel.y !== NONE) glides.add(state.clock.tick);
    build = state.build.weapons.map((s) => `${s.item} ${s.form} ${s.rank}`);
    held = state.build.relics.map((s) => `${s.item} ${s.rank}`);
    bodies = Math.max(bodies, state.enemies.length);
    for (const s of state.shapes) {
      // A stone in flight: the weapon's circle that says `flight` (WeaponShape).
      if (s.weapon !== STONES || s.flight !== true || s.shape.kind !== 'circle') continue;
      if (!byId.has(s.id)) byId.set(s.id, { id: s.id, from: s.from, tick: [], x: [], y: [], since: [], near: [] });
      const f = byId.get(s.id)!;
      if (s.sinceTurn === undefined) unsaid += ONCE;
      // The window whole (state.view.x, y, w, h) and a wall's inner face with the stone's radius off it, against the plan's edge about him.
      const r = s.shape.r;
      const nearer = (lo: number, hi: number, face0: number | null | undefined, face1: number | null | undefined, mid: number, size: number): boolean =>
        mid - size / TWO > lo || mid + size / TWO < hi || (face0 !== null && face0 !== undefined && face0 + r > lo) || (face1 !== null && face1 !== undefined && face1 - r < hi);
      f.tick.push(state.clock.tick);
      f.x.push(s.shape.x);
      f.y.push(s.shape.y);
      f.since.push(s.sinceTurn ?? NONE);
      f.near.push(nearer(he.x - HALF, he.x + HALF, walls?.x0, walls?.x1, v.x, v.w) || nearer(he.y - HALF, he.y + HALF, walls?.y0, walls?.y1, v.y, v.h));
    }
  });
  const name = `${view}, ${subject.said}, the way ${way.x},${way.y} for ${ride}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y}`} for ${roll}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: STONES } }, capSteps: STEPS, modules: stage(subject) });
  return { name, letGoAt: rider.letGoAt, flights: [...byId.values()], at, glides, bodies, unsaid, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps, build, relics: held };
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

/**
 * AN EDGE A STONE TURNED AT (the head of this file), on one axis of a turn with a way to read: `line`, where
 * the edge lay by the stone's own places; `out`, the side of him it lay on; `size`, the size of what it was
 * read from.
 */
interface Edge { axis: number; line: number; out: number; size: number }
/** The edges of the turn on step `n` of a stone's life: one for each axis whose part of the way went the other way. */
function edgesOf(f: Flight, n: number, was: Way, after: Way): Edge[] {
  const edges: Edge[] = [];
  for (const axis of AXES) {
    const old = was.way[axis]!;
    if (old === NONE || Math.sign(after.way[axis]!) === Math.sign(old)) continue;
    const places = axis === NONE ? f.x : f.y;
    // The place its way before would have brought it to, and the place it has: the edge lies in their middle.
    const gone = places[n - ONCE]! + old;
    edges.push({ axis, line: (gone + places[n]!) / TWO, out: Math.sign(old), size: Math.abs(places[n - ONCE]!) + Math.abs(old) + Math.abs(places[n]!) + was.reach });
  }
  return edges;
}
/** How far an edge lies from the box's edge about a place, over the most that rounding can part them: no more than ONCE where they are one line. */
function offBox(e: Edge, about: readonly [number, number]): number {
  const gap = Math.abs(e.line - (about[e.axis]! + e.out * HALF));
  return gap === NONE ? NONE : gap / (Number.EPSILON * (e.size + Math.abs(about[e.axis]!) + HALF));
}

/** A lift whose stones are born on the tick `at`, on step `place` of his glide, beside its two twins. */
interface Trio { name: string; subject: Subject; way: Steer; at: number; place: number; ride: number; roll: number; lift: Met; straight: Met; kept: Met }

/** Every lift of a form at a view: for each way, turn and roll, the throw's tick on each step of the glide. */
function triosOf(view: string, st: RunStart, subject: Subject): { trios: Trio[]; scouts: Met[] } {
  const trios: Trio[] = [];
  const scouts: Met[] = [];
  for (const way of WAYS) {
    // The scout never lets go: he rides the way to the ride's end.
    const scout = rideOf(view, st, subject, way, STEPS, null, NONE);
    scouts.push(scout);
    const at = throwAfter(scout, FILL + LEAD);
    if (at === NO_TICK) continue;
    for (const place of PLACES) {
      // A roll's steps are the world's ticks ride + 1 to ride + roll, ride + roll + 1 is the tick of the let-go, and the throw is `place` ticks on.
      const last = at - place - ONCE;
      const straight = rideOf(view, st, subject, way, last, null, NONE);
      for (const [, turnOf] of TURNS) {
        const turn = turnOf(way);
        const kept = rideOf(view, st, subject, way, last - KEPT, turn, KEPT);
        for (const roll of ROLLS) {
          const ride = last - roll;
          const lift = rideOf(view, st, subject, way, ride, turn, roll);
          trios.push({ name: `${lift.name}, the throw of tick ${at} on step ${place} of his glide`, subject, way, at, place, ride, roll, lift, straight, kept });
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
/** Whether a knight glides on the tick his stones of `at` are born (the head of this file). */
function glides(m: Met, at: number): boolean {
  return m.glides.has(at);
}

describe('addendum 046, rules 2 and 4, and the plan\'s box "centred on the knight", on the real loop with the field emptied: a stone thrown while he glides leaves by the kept way and turns at the box about him', () => {
  it('the stage and the rides are whole: the weapon is a starter of the Armoury, the rule made the evolved form, no body stood on the field, every scout threw after his fill, every knight let go on his twins\' step and threw on the scout\'s tick, and on the first step of the glide every one of them still glides, the straight twin for a tick more', () => {
    const { trios: TRIOS, scouts: SCOUTS } = rides();
    expect(STARTERS).toContain(STONES);
    expect(SCOUTS.length).toBe(SUBJECTS.length * VIEWS.length * WAYS.length);
    for (const scout of SCOUTS) {
      expect(scout.letGoAt, scout.name).toBe(NO_TICK);
      expect(throwAfter(scout, FILL + LEAD), scout.name).not.toBe(NO_TICK);
    }
    expect(TRIOS.length).toBe(SUBJECTS.length * VIEWS.length * WAYS.length * TURNS.length * ROLLS.length * PLACES.length);
    for (const { name, subject, at, place, ride, roll, lift, straight, kept } of TRIOS) {
      for (const m of [lift, straight, kept]) {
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
        // Every stone of the ride is first seen on the asking after the tick it was born on: the weapon shows nothing before it.
        expect(m.flights.filter((f) => f.tick[NONE] !== f.from).length, m.name).toBe(NONE);
        // The three let go on one step, `place` steps and the tick of the let-go before the throw.
        expect(m.letGoAt, m.name).toBe(ride + roll);
        expect(at - m.letGoAt, m.name).toBe(place + ONCE);
      }
      // Each rode his way for his fill before he rolled.
      expect(ride - (KEPT - roll), name).toBeGreaterThanOrEqual(FILL);
      // The three throw on the same ticks, as many stones each.
      expect(throwOf(lift, at).length, name).toBeGreaterThanOrEqual(ONCE);
      expect(lift.flights.map((f) => f.from), name).toEqual(straight.flights.map((f) => f.from));
      expect(lift.flights.map((f) => f.from), name).toEqual(kept.flights.map((f) => f.from));
    }
    // The first step after the tick of the let-go: every knight of this file still glides there, and the straight twin on the tick after it too.
    for (const { name, at, lift, straight, kept } of TRIOS.filter((t) => t.place === PLACES[NONE])) {
      expect([glides(lift, at), glides(straight, at), glides(kept, at), glides(straight, at + ONCE)], name).toEqual([true, true, true, true]);
    }
    const by = PLACES.map((place) => {
      const of = TRIOS.filter((t) => t.place === place);
      return `step ${place}: ${of.filter((t) => glides(t.lift, t.at)).length} of ${of.length} lifts, ${of.filter((t) => glides(t.straight, t.at)).length} straight twins, ${of.filter((t) => glides(t.kept, t.at)).length} kept twins`;
    });
    const all = new Set(TRIOS.flatMap((t) => [t.lift, t.straight, t.kept]));
    console.log(`  a stone thrown while he glides: ${TRIOS.length} lifts (${SUBJECTS.length} forms, ${VIEWS.length} views, ${WAYS.length} ways, ${TURNS.length} turns, rolls of ${ROLLS.join(' and ')} steps, ${PLACES.length} steps of the glide), each beside its straight twin and its kept twin: ${all.size} rides and ${SCOUTS.length} scouts; the throw's ticks: ${[...new Set(TRIOS.map((t) => t.at))].join(', ')}; the evolved form made by the rule with ${relic?.item} at rank ${relic?.rank}; who glides on the tick of the throw:\n    ${by.join('\n    ')}`);
  });

  it('rule 2 and the plan\'s l.92: every stone born while he glides leaves by the way of the straight twin\'s stone of the same tick and place in its throw; THE RED CONTROL: the kept twin\'s stone of that tick and place leaves another way', () => {
    let stones = NONE;
    let most = NONE;
    let least = Infinity;
    let lifts = NONE;
    for (const { name, at, lift, straight, kept } of rides().trios) {
      if (!glides(lift, at)) continue;
      lifts += ONCE;
      const mine = throwOf(lift, at);
      const his = throwOf(straight, at);
      const other = throwOf(kept, at);
      expect([his.length, other.length], name).toEqual([mine.length, mine.length]);
      mine.forEach((f, i) => {
        const gap = apart(leaves(f), leaves(his[i]!));
        expect(gap, `${name}, the stone ${i}`).toBeLessThanOrEqual(ONCE);
        most = Math.max(most, gap);
        // The kept twin glides on that tick too, and his stone leaves by the turn's way.
        expect(glides(kept, at), name).toBe(true);
        const off = apart(leaves(other[i]!), leaves(his[i]!));
        expect(off, `${name}, the stone ${i} of the kept twin`).toBeGreaterThan(ONCE);
        least = Math.min(least, off);
        stones += ONCE;
      });
    }
    expect(stones).toBeGreaterThanOrEqual(lifts);
    expect(lifts).toBeGreaterThanOrEqual(SUBJECTS.length * VIEWS.length * WAYS.length * TURNS.length * ROLLS.length);
    console.log(`  the kept way in the glide: ${stones} stones of ${lifts} lifts born while he glides leave by the straight twin's way (the widest gap ${most} of what rounding can part); the least a kept twin's lies from it is ${least.toExponential(TWO)} times that`);
  });

  it('the plan\'s l.703, "centred on the knight": every turn of a stone born while he glides, with a way to read, is a turn about an axis at the box\'s edge about the place he has on that step; THE RED CONTROL: where he has moved along that axis since the stone was born, the box\'s edge about the place he had then is another line, and every straight twin who glided on has so moved along each axis of his way', () => {
    let read = NONE;
    let unread = NONE;
    let nearer = NONE;
    let never = NONE;
    let edges = NONE;
    let most = NONE;
    let moved = NONE;
    let least = Infinity;
    let farthest = NONE;
    const seen = new Set<Met>();
    let twins = NONE;
    for (const { name, way, at, lift, straight } of rides().trios) {
      for (const m of [lift, straight]) {
        if (!glides(m, at) || seen.has(m)) continue;
        seen.add(m);
        throwOf(m, at).forEach((f, i) => {
          const born = m.at.get(f.from)!;
          const turns = turnsOf(f);
          if (turns.length === NONE) never += ONCE;
          for (const t of turns) {
            const was = before(f, t.step);
            if (t.after === null || was === null) {
              unread += ONCE;
              continue;
            }
            if (f.near[t.step]!) {
              nearer += ONCE;
              continue;
            }
            const said = `${m.name}, the throw of tick ${at}, the stone ${i}, its turn on step ${t.step} (${name})`;
            // No swing in the air: the turn keeps the length of each part of its way, as an edge of the box turns a stone.
            expect(aboutAnAxis(was, t.after), said).toBe(true);
            read += ONCE;
            const he = m.at.get(f.tick[t.step]!)!;
            const found = edgesOf(f, t.step, was, t.after);
            expect(found.length, said).toBeGreaterThanOrEqual(ONCE);
            for (const e of found) {
              const gap = offBox(e, he);
              expect(gap, `${said}, the axis ${e.axis}`).toBeLessThanOrEqual(ONCE);
              most = Math.max(most, gap);
              edges += ONCE;
              // THE RED CONTROL: the box that stayed where the stone left his hand.
              const went = Math.abs(he[e.axis]! - born[e.axis]!);
              // The straight twin who glides on the tick after the throw goes his way on: along each axis his way has a part of.
              if (m === straight && glides(m, f.from + ONCE) && (e.axis === NONE ? way.x : way.y) !== NONE) {
                expect(went, `${said}, the axis ${e.axis}: the straight twin moved along it`).toBeGreaterThan(NONE);
                twins += ONCE;
              }
              if (went === NONE) continue;
              const off = offBox(e, born);
              expect(off, `${said}, the axis ${e.axis}, about the place he threw it from`).toBeGreaterThan(ONCE);
              least = Math.min(least, off);
              farthest = Math.max(farthest, went);
              moved += ONCE;
            }
          }
        });
      }
    }
    expect(read).toBeGreaterThan(unread + nearer + never);
    expect(moved).toBeGreaterThanOrEqual(twins);
    expect(twins).toBeGreaterThanOrEqual(ONCE);
    console.log(`  the box goes with him: ${read} turns of stones born in a glide read in ${seen.size} rides, each about an axis; ${edges} edges, each the box's about his place on that step (the widest gap ${most} of what rounding can part); ${moved} of them after he had moved along the axis since the throw (${farthest} L at the most; ${twins} of a straight twin who glided on), and the box about the place he threw from lies ${least.toExponential(TWO)} times that off at the least; ${unread} turns with no way to read, ${nearer} where the window's edge or a wall's lay nearer, ${never} stones never turned in the ride`);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { trios: TRIOS, scouts: SCOUTS } = rides();
    for (const scout of SCOUTS) expect([scout.faults, scout.firstFault], scout.name).toEqual([NONE, '']);
    for (const { name, lift, straight, kept } of TRIOS) {
      for (const m of [lift, straight, kept]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
