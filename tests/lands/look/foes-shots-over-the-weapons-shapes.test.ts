// A FOE'S SHOT THAT CAN HURT THE KNIGHT IS LISTED AFTER EVERY SHAPE OF HIS WEAPONS, ON THE REAL LOOP: A MEASURE
// AND NO LOOK (row O3480 of work/OWED.md, the scene's builder's; drafted by the look sample's keeper before the
// cure and given to the scene's builder, who laid it here over the cure as a GUARD; no line of src is touched
// by this file).
//
// THE RULE: kit/addenda/054-what-is-drawn-under-the-knight-and-what-over-him.md, rule 22: "A shot that can
// hurt him lies over every shape of his weapons too.", by the lead's scene227 of Dec 12, 2026, 9:12 PM MT, (i),
// as the addendum quotes it: "RULED: a shot that can hurt the knight is listed after every weapon shape and is
// drawn over them". AS IT WAS BUILT BEFORE THE CURE, by the same mail there, A FAULT: the scene's list laid the shots first
// (src/scenes/level/model.ts, "Shots over the rider.", `this.shots`) and the over layer of his weapons' shapes
// after them (the same file, `this.shapes(..., SHAPE_LAYER.over)`, under the PICK that said "over the bodies,
// the knight and the shots"), so a shot was drawn UNDER those shapes. THE CURE (fba54a5d7847f9300474667dcfba8febbf44949b,
// then 67f190fde446e990f691524fa31dca6548116b21) lists the shots after them.
//
// PICK: a shot that can hurt him is every item of the kind `shot` in the scene's list. It rests on the lead's
// scene227 (i), quoted above, which names no kind of that list. The scene lays one for a hazard of the rules
// that is a missile (footprint.ts, isShot), an enemy's or a boss's and no other's (src/sim/contract/types.ts,
// Hazard.owner); his own weapons are items of the kind `shape`. To undo: another kind read at l.139 below.
//
// PICK: THE RIDES, since no line of the plan names a ride for a row of the list (to undo: other rides in RIDES):
// the plan's rider of no upgrades, not kept alive, as new-save-ride.ts beside this file makes him, on the real
// modules, each ride from its level's first tick to the run's end or, where it has none, to twice the level's
// own length in the data. A ride on the first level of the first land is a new save's first Ride; a ride on
// another level is the same rider there and is NOT a new save's.
// WHAT MY PROBE MET (this file's own first ride of Dec 13, 2026, on the tree 02dfdff035c829feb1a1b9021385ca3a125d15e6,
// said in its log; STATED until this file is ridden where it lands): on the first level, ridden whole to its
// clear on the bed's second seed, the rules laid NO shot at all, so a new save's first Ride did not meet this
// fault there; on the level after it, on both seeds, four attacks laid shots (the Brigand Crossbowman's Single
// Bolt and Fan Shot, the Brigand Quarrelmaster's Fan Volley and Tracking Burst, by the hazards' own words) and
// the first clause was RED on each ride: the starter's sector, among others, was listed after them.
// RED BEFORE THE CURE, GREEN OVER IT: the first clause is a plain test and no expected failure. It lies over the
// cure, so it is a guard; what turns each clause red is said in the scene's builder's record (the controls).
// Held, one clause a test, on every tick of the world of each ride, in the scene's own list (model.ts,
// SceneModel, as the game's page ticks and reads it; every listing, a shape's second one too):
//   RULE 22: no shape of his weapons is listed after a shot;
//   the shot stays over him: no shot is listed before the knight;
//   the meeting, where the ride is named to meet it: a shot and a shape of his weapons that lies over him
//     stand in one list, so the first clause is not held by a ride that never laid the two together.
//   NO TICK LEFT OUT (row O3961), held in the first clause: the walk below finds a list's knight first and
//     judges nothing of a list that has none, the first clause's shots and shapes neither; so the first
//     clause holds too that no list read was without him, and "any tick" is then true of it.
// PRINTED AND NOT JUDGED: every shot the ride's rules laid, by its attack's name and its card's code as the
// hazard says them and by the role of the body that made it; when first; how often with a shape over it.
// NOT HELD: anything painted; a picture; an eye; a page or a window of the game (the view is the fixture's
// square); a place between two ticks other than the tick itself; any other seed; the falling block, the
// scene's own marks and the edges of the danger marks, which this rule does not name.
// No number of the game is typed: the levels are the data's by their place, the lengths are read from the
// data, the seeds are the bed's and the next, and every count is of what the ride met.
import { beforeAll, describe, expect, it } from 'vitest';
import { decide } from '../../../bots/policy';
import { riderStart } from '../../../bots/riders';
import { levels } from '../../../src/data/index';
import { isShot } from '../../../src/scenes/level/footprint';
import { isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { levelId, ticksOf } from '../../../src/sim/index';
import type { Hazard, RunStart, State } from '../../../src/sim/index';
import { thingOf } from '../../../src/sim/contract/pieces';
import { READ_MS, RIDE_MS, SEEDS, START, clockOf, data, planRide, planRiderStart } from './new-save-ride';

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The place a picture is asked at: the tick itself. */
const AT_THE_TICK = 0;

/** The first land of the data and its levels in their order. */
const FIRST_LAND = levels[NONE]!;
/** The seeds: the bed's second, and the seed after the bed's last. */
const SECOND_SEED = SEEDS[ONE]!;
const NEXT_SEED = SEEDS[SEEDS.length - ONE]! + ONE;

/** The start of the plan's rider of no upgrades on the level that stands at `place` among the first land's. */
function startOn(place: number): RunStart {
  const level = levelId({ land: FIRST_LAND.number, level: FIRST_LAND.levels[place]!.level });
  return riderStart('none', { level, view: START.view, modelWay: false, data });
}

/** A ride of this file: its name, its level's place, its seed, whether it is a new save's, and whether it is named to meet a shot beside a shape. */
interface Plan { name: string; place: number; seed: number; newSave: boolean; meets: boolean }
const RIDES: readonly Plan[] = [
  { name: 'a new save\'s first Ride, the first level whole, the bed\'s second seed', place: NONE, seed: SECOND_SEED, newSave: true, meets: false },
  { name: 'a new save\'s first Ride, the first level whole, the seed after the bed\'s', place: NONE, seed: NEXT_SEED, newSave: true, meets: false },
  { name: 'NOT a new save\'s: the same rider on the level after the first, the bed\'s second seed', place: ONE, seed: SECOND_SEED, newSave: false, meets: true },
  { name: 'NOT a new save\'s: the same rider on the level after the first, the seed after the bed\'s', place: ONE, seed: NEXT_SEED, newSave: false, meets: true },
];

/** What a ride's lists held of the shots of one attack. */
interface Shot {
  /** The world's tick it was first listed on. */
  first: number;
  /** Its listings, one a tick and a thing. */
  listed: number;
  /** Of them: those with a shape of his weapons listed after it (drawn over it), and those listed before the knight. */
  shapeOver: number;
  underKnight: number;
  /** Of them: those in a list that held a shape of his weapons over the knight at all, before the shot or after it. */
  besideShape: number;
  /** The looks of the shapes listed after it. */
  looks: Set<string>;
}
interface Met {
  /** The ticks of the world a list was read on, those with no knight in it, and the tick and the end the ride was left on. */
  ticks: number;
  noKnight: number;
  tick: number;
  end: string | null;
  /** The missiles of the rules that no item of the kind `shot` stood for. */
  notListed: number;
  /** By the attack's name, its card's code and its maker's role. */
  by: Map<string, Shot>;
}

/** The words a shot is printed under: its attack's name, its card's code and the role of the body that made it. */
function nameOf(h: Hazard, state: State): string {
  const maker = state.enemies.find((e) => e.id === h.ownerId);
  return `"${h.attack}" (card ${h.card ?? 'not said'}; ${h.owner}; ${maker === undefined ? 'no body' : `role ${maker.role}, body ${String(maker.body)}`})`;
}

function ride(plan: Plan): Met {
  const met: Met = { ticks: NONE, noKnight: NONE, tick: NONE, end: null, notListed: NONE, by: new Map() };
  const start = startOn(plan.place);
  const length = ticksOf(data.level(start.level).lengthS);
  const { sim, mind } = planRide(plan.seed, start);
  const state = sim.state;
  const model = new SceneModel();
  while (state.run.end === null && state.clock.tick < length + length) {
    const report = sim.step(decide(state, mind));
    if (!report.worldTick) continue;
    model.tick(state, report.events);
    const list = model.list(state, AT_THE_TICK);
    met.ticks += ONE;
    const knight = list.findIndex(isKnight);
    if (knight < NONE) { met.noKnight += ONE; continue; }
    // Where each shot stands in the list, by the number of its thing; and every shape of his weapons.
    const shots = new Map<number, number>();
    const shapes: number[] = [];
    list.forEach((item, i) => {
      if (item.kind === 'shot') shots.set(item.id, i);
      else if (item.kind === 'shape') shapes.push(i);
    });
    if (shots.size === NONE) continue;
    const overHim = shapes.filter((i) => i > knight).length;
    const done = new Set<number>();
    for (const h of state.hazards) {
      if (!isShot(h)) continue;
      const at = shots.get(h.id) ?? shots.get(thingOf(h));
      if (at === undefined) { met.notListed += ONE; continue; }
      if (done.has(at)) continue;
      done.add(at);
      const key = nameOf(h, state);
      let shot = met.by.get(key);
      if (shot === undefined) {
        shot = { first: state.clock.tick, listed: NONE, shapeOver: NONE, underKnight: NONE, besideShape: NONE, looks: new Set() };
        met.by.set(key, shot);
      }
      shot.listed += ONE;
      const after = shapes.filter((i) => i > at);
      if (after.length > NONE) shot.shapeOver += ONE;
      for (const i of after) shot.looks.add(`${String(list[i]!.look)} ${String(list[i]!.shape)}`);
      if (at < knight) shot.underKnight += ONE;
      if (overHim > NONE) shot.besideShape += ONE;
    }
  }
  met.tick = state.clock.tick;
  met.end = state.run.end === null ? null : state.run.end.route;
  return met;
}

/** A sum over the shots of a ride. */
function sum(met: Met, of: (shot: Shot) => number): number {
  let all = NONE;
  for (const shot of met.by.values()) all += of(shot);
  return all;
}

describe('a foe\'s shot that can hurt the knight is listed after every shape of his weapons, on the real loop (row O3480; addendum 054, rule 22)', () => {
  it('the rider is the plan\'s own; the first ride is a new save\'s first Ride and every other differs from it by its level alone', () => {
    expect(planRiderStart()).toEqual(START);
    expect(START.firstRun).toBe(true);
    expect(START.keptAlive).toBeUndefined();
    expect(startOn(NONE)).toEqual(START);
    expect(RIDES.filter((r) => r.newSave).every((r) => r.place === NONE)).toBe(true);
    expect(RIDES.filter((r) => !r.newSave).every((r) => startOn(r.place).level !== START.level)).toBe(true);
    expect(RIDES.some((r) => r.meets)).toBe(true);
  }, READ_MS);

  for (const plan of RIDES) {
    describe(`${plan.name} (seed ${plan.seed})`, () => {
      let met: Met;
      beforeAll(() => {
        met = ride(plan);
        const lines = [...met.by].sort(([a], [b]) => (a < b ? -ONE : ONE)).map(([key, s]) => `  ${key}: first on the world's tick ${s.first} (${clockOf(s.first)}); listed ${s.listed} times; with a shape of his weapons listed AFTER it ${s.shapeOver} times${s.looks.size > NONE ? ` (${[...s.looks].sort().join(', ')})` : ''}; in a list with a shape over him ${s.besideShape} times; listed before the knight ${s.underKnight} times.`);
        console.log([
          `${plan.name}, seed ${plan.seed}, level ${String(startOn(plan.place).level)}: left on the world's tick ${met.tick} (${clockOf(met.tick)}), the run's end ${String(met.end)}; lists read ${met.ticks}, with no knight ${met.noKnight}; missiles of the rules that no shot stood for ${met.notListed}; attacks that laid a shot ${met.by.size}.`,
          ...(lines.length > NONE ? lines : ['  NO SHOT was listed on this ride.']),
        ].join('\n'));
      }, RIDE_MS);

      it('RULE 22: no shape of his weapons is listed after a shot, on any tick of the ride', () => {
        const over = [...met.by].filter(([, s]) => s.shapeOver > NONE).map(([key, s]) => `${key}: ${s.shapeOver} of ${s.listed}`);
        expect(over, 'shots with a shape of his weapons listed after them').toEqual([]);
        // (row O3961) The walk leaves a list with no knight unjudged: none was read, so no tick is left out.
        expect(met.noKnight, 'lists read with no knight in them, which the walk leaves unjudged').toBe(NONE);
      }, READ_MS);

      it('the shot stays over him: no shot is listed before the knight, and every missile of the rules is listed', () => {
        expect(sum(met, (s) => s.underKnight)).toBe(NONE);
        expect(met.notListed).toBe(NONE);
      }, READ_MS);

      if (plan.meets) {
        it('the meeting: a shot and a shape of his weapons that lies over him stand in one list on this ride', () => {
          expect(sum(met, (s) => s.besideShape)).toBeGreaterThan(NONE);
        }, READ_MS);
      }
    });
  }
});
