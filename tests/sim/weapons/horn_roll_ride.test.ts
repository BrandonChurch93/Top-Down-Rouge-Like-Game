// THE FROST HORN AND A ROLL OF THE THUMB, ON THE REAL LOOP (row O3387 of work/OWED.md; the lead's ruling el69
// of Dec 12, 2026, 11:05 PM MT).
// THE RULE. kit/addenda/051-at-a-let-go-his-picture-goes-back-whole-and-a-tell-is-the-firing.md, rule 5: "A
// tell is the firing. For rule 2 of addendum 046 a weapon fires on the tick its tell is born. What that firing
// brings, the cut and every shape of it, falls where the tell lay and goes the way he had on the tell's tick,
// though it is born inside a roll or after the let-go."; rule 7: "a tell born on a tick of the roll, or with
// no tell a first shape born on one, takes the roll's way; a tell born before the roll keeps the ride's way;
// nothing is turned after its firing. Every shape born after that firing's cut is back on the kept way."
// THE PLAN. game-plan/BALANCE-weapons.md l.131, the Horn's row of the timing table: "The cone opens on the
// facing, half its angle each side" and "each foe in it once per gust."; and under the table's head "Follows
// the knight" (l.122) the row says "Yes".
// THE LEAD, el69: "THE RULE FOR THE HORN: it takes the way once, on the first tick of its tell, and keeps it
// for the tell and the gust of that attack; its place still follows the knight on every tick (l.131, Follows
// the knight: yes). A plain turn in the wind-up or the hit span turns that gust no more than a roll does."
// And of this file: "It holds: a tell born before a roll, and its gust, keep the way of the ride; a tell born
// in a roll, and its gust, keep the way of the roll past the let-go; every shape born after that gust is back
// on the kept way; the place follows the knight."
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. He rides with the Horn, its cone is shown ahead of him, and his
// thumb rolls as it lifts: the shown cone swings to the side for those steps and the gust blows there, at
// nothing; or the cone shown to the side in the roll swings back as he lets go.
// THE RIDES are those of tests/sim/integration/roll-strike-ride.test.ts, on its bed, the Horn the run's first
// weapon. THE SCOUT of a way rides it and never lets go, and says on which tick the Horn's first tell after
// he rode his fill is born, and its gust. Each LIFT rides the scout's way, rolls a quarter turn or a half
// turn for one step or for the whole look back, and lets go. It stands beside two knights: THE STRAIGHT TWIN,
// who rode the same steps, never rolled and let go on the same step; and THE TURNED TWIN, who turned on the
// same step and rode the turn on to the ride's end (a plain turn, kept).
//   THE LIFTS OF A TELL BEFORE THE ROLL: the tick of the gust at each step of the roll, so the tell was born
//     before the roll and still lies in it.
//   THE LIFTS OF A TELL IN THE ROLL: the tick of the tell at each step of the roll; its gust is born after
//     his let-go.
// THE WAY OF A SHAPE is every field of it that is no place, as written, with its form; ITS PLACE is its `x`
// and `y`, as written. One clause a test, at each view:
//   the rides are whole (the bed's own counts, and that each roll was a real one);
//   rule 7, "a tell born before the roll keeps the ride's way": on every tick it lies, that tell goes the way
//     of its first tick, which is the straight twin's;
//   rule 5, "the cut and every shape of it ... goes the way he had on the tell's tick, though it is born
//     inside a roll": on every tick it blows, that tell's gust goes the way of the tell's first tick;
//   el69, "A plain turn in the wind-up or the hit span turns that gust no more than a roll does": the same
//     two of the turned twin, whose turn is kept;
//   rule 7, "a tell born on a tick of the roll ... takes the roll's way": on its first tick the tell of a
//     lift of the second kind goes the turned twin's way, and another way than the straight twin's;
//   rule 7, "nothing is turned after its firing": on every tick it lies, past his let-go, that tell goes the
//     way of its first tick;
//   rule 5, "or after the let-go": on every tick it blows, that tell's gust goes the way of the tell's first
//     tick;
//   rule 7, "Every shape born after that firing's cut is back on the kept way": every shape of the Horn born
//     after that gust goes, on every tick, the way of the straight twin's shape of the same phase and birth;
//   l.131, "Follows the knight": every shape of the Horn lies at his place on every tick, on every ride;
//   and the bed's guards on every ride.
// RED BY INTENT ON MAIN 02dfdff0 (tests alone, by el69 (4); the cure is the weapons' builder's): the clauses
// of "keeps", "nothing is turned" and the plain turn. The others hold as built, and are THE CONTROL: the
// rolls are real, a tell born in a roll does take the roll's way, and the twins go two ways.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): no clause is of the view; each is ridden at the
// data's own start and at a view of 1 BY NAME (helper.ts, BED_VIEW).
// NOT HELD HERE: which foes a gust strikes (no rule reads the shapes' list: the strike is held on a fixture
// by the Horn's block of tests/sim/weapons/facing_step.test.ts, which turns in the head of the cure, by el69
// (3)); the evolved form (Horn of the Long Winter); the Lance and the Unbroken Charge (row O3378); a real
// thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the seed
// is the bed's first, the ticks of the tell and the gust are the scout's own, and every count is of what the
// rides met.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from '../integration/bed';
import { RIDE_MS } from '../integration/limits';
import { BED_VIEW } from './helper';

/** The time limit of every test and hook of this file, which rides the real loop (the lead's rule (1) of Dec 4, 2026, 1:22 AM MT): the bed's own named limit of a ride. */
const FILE_MS = RIDE_MS;
vi.setConfig({ testTimeout: FILE_MS, hookTimeout: FILE_MS });

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The weapon of this file, by its data id. */
const HORN: RunStart['loadout']['starter'] = 'frost_horn';
/** The starters of the Armoury, in the catalogue's order. */
const STARTERS = catalogue['Armoury and build IDs']!.order;
/** The phases of a weapon's shape (src/sim/contract/types.ts, WeaponShape): the show before it can hit, and the hit. */
const TELL = 'tell';
const LIVE = 'live';
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His fill of a ride: twice his time to full ride and to a halt, and the look back, so every lift rode its way for more than the look back before its roll. */
const FILL = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP) + STOP;
/** The steps of a ride of this file: the time of the first caption, in which the Horn blows again after the lift's gust. A bound, not a figure of the rule. */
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
/** The rolls that are not kept: the least, one step, and the most, the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The steps of the rolls of a way and a turn: one lift of a kind for each. */
const PLACES = ROLLS.reduce((sum, roll) => sum + roll, NONE);
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: BED_VIEW }],
];

/** A shape of the Horn as it stood on a tick: its way and its place. */
interface Stood { way: string; place: string }
/** A shape of the Horn through a ride: its phase, the tick it was born on, and how it stood on every tick it was seen. */
interface Shape { phase: string; from: number; stood: Map<number, Stood> }
/** What a ride of this file met. `shapes`: the Horn's, by phase and birth. `him`, `dirs`: his place and his way after each tick of the world, as written. */
interface Met { name: string; letGoAt: number; shapes: Map<string, Shape>; him: Map<number, string>; dirs: Map<number, string>; faults: number; firstFault: string; ridden: number }

/** The name of a shape of the Horn within a ride: its phase and the tick it was born on (one Horn: one tell and one gust an attack). */
function nameOf(phase: string, from: number): string {
  return `${phase} of tick ${from}`;
}

/** One ride on the real modules, the Horn his first weapon: `way` for `ride` steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, way: Steer, ride: number, turn: Steer | null, roll: number): Met {
  const shapes = new Map<string, Shape>();
  const him = new Map<number, string>();
  const dirs = new Map<number, string>();
  const rider = new LiftRider(way, ride, turn, roll, (state) => {
    const tick = state.clock.tick;
    him.set(tick, `${state.rider.pos.x},${state.rider.pos.y}`);
    dirs.set(tick, `${state.rider.dir.x},${state.rider.dir.y}`);
    for (const s of state.shapes) {
      if (s.weapon !== HORN) continue;
      const { x, y, ...rest } = s.shape as typeof s.shape & { x: number; y: number };
      const name = nameOf(s.phase, s.from);
      if (!shapes.has(name)) shapes.set(name, { phase: s.phase, from: s.from, stood: new Map() });
      shapes.get(name)!.stood.set(tick, { way: `${s.form} ${JSON.stringify(rest)}`, place: `${x},${y}` });
    }
  });
  const name = `${view}, the way ${way.x},${way.y} for ${ride}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y}`} for ${roll}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: HORN } }, capSteps: STEPS });
  return { name, letGoAt: rider.letGoAt, shapes, him, dirs, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** A lift beside its two twins. `tellAt`, `gustAt`: the ticks the scout's tell and its gust are born on. */
interface Lift { name: string; tellAt: number; gustAt: number; ride: number; roll: number; lift: Met; straight: Met; turned: Met }
/** The rides of a view: its scouts, the lifts of a tell born before the roll, and the lifts of a tell born in it. */
interface Rides { scouts: Met[]; before: Lift[]; inside: Lift[] }

/** The way of a shape of a ride on the tick it was born, '' where the ride has no such shape. */
function firstWay(m: Met, phase: string, from: number): string {
  return m.shapes.get(nameOf(phase, from))?.stood.get(from)?.way ?? '';
}

/** The ticks on which a shape of a ride goes another way than `way`, each as the ride's name and the tick; the one line `no such shape` where the ride has none. */
function strays(m: Met, phase: string, from: number, way: string): string[] {
  const shape = m.shapes.get(nameOf(phase, from));
  if (shape === undefined) return [`${m.name}: no ${nameOf(phase, from)}`];
  return [...shape.stood].filter(([, stood]) => stood.way !== way).map(([tick]) => `${m.name}: the ${nameOf(phase, from)} on tick ${tick}`);
}

/** The ticks a shape of a ride was seen on, none where the ride has no such shape. */
function seenOn(m: Met, phase: string, from: number): number[] {
  return [...(m.shapes.get(nameOf(phase, from))?.stood.keys() ?? [])];
}

/** Every lift of a view: for each way, turn and roll, the gust's tick at each step of the roll, and the tell's tick at each. */
function ridesOf(view: string, st: RunStart): Rides {
  const out: Rides = { scouts: [], before: [], inside: [] };
  for (const way of WAYS) {
    // The scout never lets go: he rides the way to the ride's end.
    const scout = rideOf(view, st, way, STEPS, null, NONE);
    out.scouts.push(scout);
    const born = [...scout.shapes.values()].sort((a, b) => a.from - b.from);
    const tell = born.find((s) => s.phase === TELL && s.from > FILL);
    const gust = tell === undefined ? undefined : born.find((s) => s.phase === LIVE && s.from > tell.from);
    if (tell === undefined || gust === undefined) continue;
    const straights = new Map<string, Met>();
    for (const [, turnOf] of TURNS) {
      const turn = turnOf(way);
      const turneds = new Map<number, Met>();
      // The roll's steps are the world's ticks ride + 1 to ride + roll: the gust's tick at each of them, then the tell's.
      for (const [into, at] of [[out.before, gust.from], [out.inside, tell.from]] as const) {
        for (const roll of ROLLS) {
          for (let place = ONCE; place <= roll; place += ONCE) {
            const ride = at - place;
            const key = `${ride} ${roll}`;
            if (!straights.has(key)) straights.set(key, rideOf(view, st, way, ride, null, roll));
            if (!turneds.has(ride)) turneds.set(ride, rideOf(view, st, way, ride, turn, STEPS));
            const lift = rideOf(view, st, way, ride, turn, roll);
            into.push({ name: `${lift.name}, the tick ${at} on step ${place} of the roll`, tellAt: tell.from, gustAt: gust.from, ride, roll, lift, straight: straights.get(key)!, turned: turneds.get(ride)! });
          }
        }
      }
    }
  }
  return out;
}

/** The rides of each view, ridden once at the first asking. */
const ridden = new Map<string, Rides>();
function rides(view: string, st: RunStart): Rides {
  if (!ridden.has(view)) ridden.set(view, ridesOf(view, st));
  return ridden.get(view)!;
}

/** A list of strays as a test asks it: how many, and the first. */
function asked(list: readonly string[]): [number, string] {
  return [list.length, list[NONE] ?? ''];
}

for (const [view, st] of VIEWS) {
  describe(`row O3387, addendum 051, rules 5 and 7, and el69: the Frost Horn takes the way once, on the first tick of its tell (${view})`, () => {
    it('the rides are whole: every scout met a tell after his fill, its gust and a tell more; every lift let go on its step; each roll was a real one', () => {
      expect(STARTERS).toContain(HORN);
      const { scouts, before, inside } = rides(view, st);
      expect(scouts.length).toBe(WAYS.length);
      for (const scout of scouts) {
        expect(scout.letGoAt, scout.name).toBe(NO_TICK);
        expect(scout.ridden, scout.name).toBe(STEPS);
      }
      expect(before.length).toBe(WAYS.length * TURNS.length * PLACES);
      expect(inside.length).toBe(WAYS.length * TURNS.length * PLACES);
      for (const { name, tellAt, gustAt, ride, roll, lift, straight, turned } of [...before, ...inside]) {
        for (const m of [lift, straight, turned]) {
          expect(m.ridden, m.name).toBe(STEPS);
          // The attack of the scout is the attack of this ride: its tell and its gust are born on the scout's ticks, and the Horn tells again after that gust.
          expect(seenOn(m, TELL, tellAt)[NONE], m.name).toBe(tellAt);
          expect(seenOn(m, LIVE, gustAt)[NONE], m.name).toBe(gustAt);
          expect([...m.shapes.values()].some((s) => s.phase === TELL && s.from > gustAt), m.name).toBe(true);
        }
        expect(ride, name).toBeGreaterThanOrEqual(FILL - STOP);
        expect(lift.letGoAt, name).toBe(ride + roll);
        expect(straight.letGoAt, name).toBe(lift.letGoAt);
        expect(turned.letGoAt, name).toBe(NO_TICK);
      }
      for (const { name, tellAt, gustAt, ride, lift, straight } of before) {
        // The tell before the roll: no later than the ride's last step. Its gust inside the roll, on a tick his way was the roll's and not the twin's.
        expect(tellAt, name).toBeLessThanOrEqual(ride);
        expect(gustAt, name).toBeGreaterThan(ride);
        expect(gustAt, name).toBeLessThanOrEqual(lift.letGoAt);
        expect(lift.dirs.get(gustAt), name).toBeDefined();
        expect(lift.dirs.get(gustAt), name).not.toBe(straight.dirs.get(gustAt));
      }
      for (const { name, tellAt, gustAt, ride, lift, straight } of inside) {
        // The tell inside the roll, on a tick his way was the roll's and not the twin's. Its gust after his let-go.
        expect(tellAt, name).toBeGreaterThan(ride);
        expect(tellAt, name).toBeLessThanOrEqual(lift.letGoAt);
        expect(gustAt, name).toBeGreaterThan(lift.letGoAt);
        expect(lift.dirs.get(tellAt), name).toBeDefined();
        expect(lift.dirs.get(tellAt), name).not.toBe(straight.dirs.get(tellAt));
      }
      const all = [...before, ...inside];
      const ticks = [...new Set(all.map((l) => `${l.tellAt} and ${l.gustAt}`))];
      const stood = (phase: string, at: (l: Lift) => number): number => all.reduce((sum, l) => sum + seenOn(l.lift, phase, at(l)).length, NONE);
      console.log(`  the Frost Horn and a roll, ${view}: ${before.length} lifts of a tell before the roll and ${inside.length} of a tell in it (${WAYS.length} ways, ${TURNS.length} turns, rolls of ${ROLLS.join(' and ')} steps), each beside a straight and a turned twin; the tell and the gust born on ticks ${ticks.join('; ')}; the lifts' tells seen on ${stood(TELL, (l) => l.tellAt)} ticks and their gusts on ${stood(LIVE, (l) => l.gustAt)}`);
    });

    it('rule 7, "a tell born before the roll keeps the ride\'s way": on every tick it lies, that tell goes the way of its first tick, the straight twin\'s', () => {
      const found: string[] = [];
      for (const { name, tellAt, lift, straight } of rides(view, st).before) {
        const way = firstWay(lift, TELL, tellAt);
        expect(way, name).not.toBe('');
        expect(way, name).toBe(firstWay(straight, TELL, tellAt));
        found.push(...strays(lift, TELL, tellAt, way));
      }
      expect(asked(found)).toEqual([NONE, '']);
    });

    it('rule 5, "though it is born inside a roll": on every tick it blows, the gust of a tell born before the roll goes the way of that tell\'s first tick', () => {
      const found: string[] = [];
      for (const { tellAt, gustAt, lift } of rides(view, st).before) found.push(...strays(lift, LIVE, gustAt, firstWay(lift, TELL, tellAt)));
      expect(asked(found)).toEqual([NONE, '']);
    });

    it('el69, "A plain turn in the wind-up or the hit span turns that gust no more than a roll does": the turned twin\'s tell born before his turn, and its gust, go the way of that tell\'s first tick on every tick', () => {
      const found: string[] = [];
      const twins = new Set<Met>();
      for (const { name, tellAt, gustAt, straight, turned } of rides(view, st).before) {
        if (twins.has(turned)) continue;
        twins.add(turned);
        const way = firstWay(turned, TELL, tellAt);
        expect(way, name).not.toBe('');
        expect(way, name).toBe(firstWay(straight, TELL, tellAt));
        found.push(...strays(turned, TELL, tellAt, way), ...strays(turned, LIVE, gustAt, way));
      }
      expect(asked(found)).toEqual([NONE, '']);
    });

    it('rule 7, "a tell born on a tick of the roll ... takes the roll\'s way": on its first tick it goes the turned twin\'s way, and another way than the straight twin\'s', () => {
      for (const { name, tellAt, lift, straight, turned } of rides(view, st).inside) {
        const way = firstWay(lift, TELL, tellAt);
        expect(way, name).not.toBe('');
        expect(way, name).toBe(firstWay(turned, TELL, tellAt));
        expect(way, name).not.toBe(firstWay(straight, TELL, tellAt));
      }
    });

    it('rule 7, "nothing is turned after its firing": on every tick it lies, past his let-go, a tell born in the roll goes the way of its first tick', () => {
      const found: string[] = [];
      for (const { tellAt, lift } of rides(view, st).inside) found.push(...strays(lift, TELL, tellAt, firstWay(lift, TELL, tellAt)));
      expect(asked(found)).toEqual([NONE, '']);
    });

    it('rule 5, "or after the let-go": on every tick it blows, the gust of a tell born in the roll goes the way of that tell\'s first tick', () => {
      const found: string[] = [];
      for (const { tellAt, gustAt, lift } of rides(view, st).inside) found.push(...strays(lift, LIVE, gustAt, firstWay(lift, TELL, tellAt)));
      expect(asked(found)).toEqual([NONE, '']);
    });

    it('rule 7, "Every shape born after that firing\'s cut is back on the kept way": every shape of the Horn born after that gust goes, on every tick, the way of the straight twin\'s shape of the same phase and birth', () => {
      const { before, inside } = rides(view, st);
      const found: string[] = [];
      let later = NONE;
      for (const { name, gustAt, lift, straight } of [...before, ...inside]) {
        const mine = [...lift.shapes.values()].filter((s) => s.from > gustAt);
        expect(mine.length, name).toBeGreaterThanOrEqual(ONCE);
        later += mine.length;
        for (const shape of mine) {
          const his = straight.shapes.get(nameOf(shape.phase, shape.from));
          for (const [tick, stood] of shape.stood) {
            if (stood.way !== his?.stood.get(tick)?.way) found.push(`${name}: the ${nameOf(shape.phase, shape.from)} on tick ${tick}`);
          }
        }
      }
      expect(asked(found)).toEqual([NONE, '']);
      console.log(`  back on the kept way, ${view}: ${later} shapes of the Horn born after the lifts' gusts, each beside the straight twin's`);
    });

    it('BALANCE-weapons.md l.131, "Follows the knight": every shape of the Horn lies at his place on every tick, on every ride', () => {
      const { scouts, before, inside } = rides(view, st);
      const all = new Set<Met>(scouts);
      for (const { lift, straight, turned } of [...before, ...inside]) for (const m of [lift, straight, turned]) all.add(m);
      const found: string[] = [];
      let seen = NONE;
      for (const m of all) {
        for (const shape of m.shapes.values()) {
          for (const [tick, stood] of shape.stood) {
            seen += ONCE;
            if (stood.place !== m.him.get(tick)) found.push(`${m.name}: the ${nameOf(shape.phase, shape.from)} on tick ${tick}`);
          }
        }
      }
      expect(seen).toBeGreaterThan(NONE);
      expect(asked(found)).toEqual([NONE, '']);
      console.log(`  the place follows the knight, ${view}: ${all.size} rides, the Horn's shapes seen on ${seen} ticks`);
    });

    it('the bed\'s guards find no fault on any of these rides', () => {
      const { scouts, before, inside } = rides(view, st);
      for (const m of scouts) expect([m.name, m.faults, m.firstFault], m.name).toEqual([m.name, NONE, '']);
      for (const { name, lift, straight, turned } of [...before, ...inside]) {
        for (const m of [lift, straight, turned]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
      }
    });
  });
}
