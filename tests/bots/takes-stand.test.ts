// The stand beside an elite is his goal: he must come to it (row O3749 of work/OWED.md, the fault F2 of the
// riders' record RIDERS-CX: "he takes the stand 1.69 beside a named elite for his goal and stands there ... he
// kept a mean 1.71 and 1.54 from its middle (the stand is 1.69), and in seed 2 he gave no steer at all in 34 of
// the 80"; the lead's rb52 of Dec 13, 2026, 1:15 PM MT: "A FAILING TEST FIRST for each of F1, F2 and F3, each a
// made case: no figure of the game turned, no number typed that the data holds", and rb54 of 1:39 PM MT: "ONE
// NAMED SWITCH FOR EACH OF F1, F2 AND F3 ... each OFF in every ride a file of bots/ makes"). The switch is
// MindOptions.takesStand (bots/policy.ts), off when absent and off in every rider a file of bots/ makes.
//
// A MADE CASE: open ground, one elite that stands where it is and can hurt him, nothing lying loose; he begins
// just outside its touch, nearer it than the stand he has for his goal. The places, the sizes and the length
// of the ride are the test's own scene, in multiples of lengths and speeds the data holds; they are not
// numbers of the game, and no figure of a ride of the game is held here. The stand itself is read from the
// policy (goalOf), not typed.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STEER_GRID, addEnemy, makeFixture } from '../../src/sim/contract/index';
import type { Enemy, State, Vec } from '../../src/sim/contract/index';
import { ELITE_CLASS, RIDES_WITH, goalOf, makeMind, steerOf, thoughtSteps } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const starter = data.tables.catalogue['Armoury and build IDs']!.order[0]!;
const bodyR = data.number('rider_body_radius_L');
const hurtR = data.number('rider_hurt_radius_L');
const hz = data.stepHz;

/** The name of the switch, as bots/policy.ts holds it. */
const SWITCH = 'takesStand';
/** A rider who reacts to all he sees (the model's way: no draw of his own), the switch as asked; absent: not named at all. */
const mindOf = (takesStand?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(takesStand === undefined ? {} : { takesStand }) });

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The body's radius as a multiple of his own body's. The test's own. */
const WIDE = 3 / 2;
/** How far outside the body's touch he begins, as a share of his body's radius. The test's own. */
const OUTSIDE = 1 / 4;
/** How many seconds a ride lasts. The test's own. */
const LASTS = 6;

/** The body's radius, and the distance of the two middles under which the rules let it hurt him: its radius and his hurt radius. */
const radius = WIDE * bodyR;
const touch = radius + hurtR;

/**
 * The scene: the fixture's open ground, the knight with the weapon he starts with, and one body east of his
 * middle that stands where it is, just outside whose touch he begins. `elite` false: the same body, and no elite.
 */
function scene(elite = true): { state: State; body: Enemy } {
  const state = makeFixture({ data }).state;
  state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
  const p = state.rider.pos;
  const at = { x: p.x + touch + OUTSIDE * bodyR, y: p.y };
  const body = addEnemy(state, {
    body: 'test_body', role: 'test', hpClass: elite ? ELITE_CLASS : 'test', form: 'regular', owner: 'enemies', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius, hurtRadius: radius, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: true, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
  return { state, body };
}

/** The reach of the weapon he starts with, as steerOf reads it for his goal. */
const strikeOf = (state: State, mind: Mind): number => {
  const first = state.build.weapons[0]!;
  return (mind.strikeOf(first.item)[first.rank - 1] ?? 0) * state.build.derived.areaMult;
};
/** His goal in the scene, by the policy (asked of a copy of his mind, which the asking does not turn). */
const goalIn = (state: State, mind: Mind): Vec | null => goalOf(state, { ...mind }, strikeOf(state, mind));
/** The way he rides between two thoughts: within it of the stand he is at it. */
const thought = (state: State, mind: Mind): number => (state.build.derived.mountSpeed / hz) * thoughtSteps(mind);

/**
 * He rides as the rules move him in open ground: he thinks as often as he does in a ride (thoughtSteps) and
 * holds his steering between; the body stands. Gives, tick by tick after the step, how far he is from the
 * body's middle and from his goal, and each steering he chose.
 */
function ride(state: State, body: Enemy, mind: Mind, seconds: number): { away: number[]; toGoal: number[]; steers: Vec[] } {
  const away: number[] = [];
  const toGoal: number[] = [];
  const steers: Vec[] = [];
  const speed = state.build.derived.mountSpeed;
  for (let i = 0; i < Math.ceil(seconds * hz); i++) {
    if (state.clock.tick % thoughtSteps(mind) === 0) {
      mind.steer = steerOf(state, mind);
      steers.push(mind.steer);
    }
    const p = state.rider.pos;
    state.rider.prev = { x: p.x, y: p.y };
    p.x += ((mind.steer.x / STEER_GRID) * speed) / hz;
    p.y += ((mind.steer.y / STEER_GRID) * speed) / hz;
    state.clock.tick++;
    away.push(dist(p, body.pos));
    toGoal.push(dist(p, goalIn(state, mind)!));
  }
  return { away, toGoal, steers };
}

describe('the stand beside an elite is his goal: he comes to it (the switch takesStand; the fault F2 of row O3749)', () => {
  it('is off in a mind made with no word of it and in every rider a file of bots/ makes, and no file of bots/ but the policy names it', () => {
    expect(mindOf()).toHaveProperty(SWITCH, false);
    expect(mindOf(true)).toHaveProperty(SWITCH, true);
    expect(RIDES_WITH).toEqual({});
    expect(makeMind({ ...RIDES_WITH, data, seed: 1, score, recipes, modelWay: false, lord: false })).toHaveProperty(SWITCH, false);
    const dir = resolve(__dirname, '../../bots');
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && readFileSync(resolve(dir, f), 'utf8').includes(SWITCH));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  it('the scene is what it says: his goal is a stand on his side of the elite, outside its touch and inside his weapon\'s reach, and he begins outside the touch, nearer the elite than the stand, more than a thought\'s ride and less than half a look ahead from it', () => {
    const { state, body } = scene();
    const mind = mindOf();
    const p = state.rider.pos;
    const goal = goalIn(state, mind)!;
    const stand = dist(goal, body.pos);
    expect(body.contact).toBe(true);
    expect(body.hpClass).toBe(ELITE_CLASS);
    expect([state.field.chests, state.field.pickups, state.field.gems, state.field.coins].map((l) => l.length)).toEqual([0, 0, 0, 0]);
    // The stand lies on the line from the elite through him, beyond him.
    expect(goal.y).toBeCloseTo(p.y, 9);
    expect(goal.x).toBeLessThan(p.x);
    expect(stand).toBeGreaterThan(touch);
    expect(stand).toBeLessThan(strikeOf(state, mind) + body.radius);
    expect(dist(p, body.pos)).toBeGreaterThan(touch);
    expect(dist(p, body.pos)).toBeLessThan(stand);
    expect(dist(p, goal)).toBeGreaterThan(thought(state, mind));
    expect(dist(p, goal)).toBeLessThan((state.build.derived.mountSpeed * mind.senses.lookS) / 2);
    // No elite: his goal is the body itself, no stand.
    const plain = scene(false);
    expect(goalIn(plain.state, mindOf())).toEqual(plain.body.pos);
  }, LOOP_MS);

  it('off: he never comes to the stand: at the end he is more than a thought\'s ride from it, on the elite\'s side of it; named off or not named, the same ride (the fault F2)', () => {
    const rides = [undefined, false].map((named) => {
      const { state, body } = scene();
      const mind = mindOf(named);
      const r = ride(state, body, mind, LASTS);
      return { ...r, thought: thought(state, mind), stand: dist(goalIn(state, mind)!, body.pos) };
    });
    for (const r of rides) {
      expect(r.toGoal.at(-1)!).toBeGreaterThan(r.thought);
      expect(r.away.at(-1)!).toBeLessThan(r.stand);
    }
    expect(rides[0]).toEqual(rides[1]);
  }, LOOP_MS);

  it('on: he comes to within a thought\'s ride of the stand and is there through the last second, and the elite never touches him', () => {
    const { state, body } = scene();
    const mind = mindOf(true);
    expect(Math.ceil(LASTS * hz), `ticks the ride is asked for, by the test's own figures before he rides: more than its last second`).toBeGreaterThan(hz);
    const r = ride(state, body, mind, LASTS);
    const far = r.toGoal.slice(-hz).filter((d) => d >= thought(state, mind)).length;
    expect(far, `ticks of the last second a thought's ride or more from the stand`).toBe(0);
    expect(r.away.every((d) => d > touch)).toBe(true);
  }, LOOP_MS);

  it('on: with no body, and with a body that is no elite, he is steered as with it off', () => {
    const bare = () => {
      const state = makeFixture({ data }).state;
      state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
      return state;
    };
    expect(steerOf(bare(), mindOf(true))).toEqual(steerOf(bare(), mindOf()));
    const a = scene(false);
    const b = scene(false);
    expect(ride(a.state, a.body, mindOf(true), LASTS)).toEqual(ride(b.state, b.body, mindOf(), LASTS));
  }, LOOP_MS);

  it('on: with a chest lying, his goal is the chest and no stand, and he is steered as with it off', () => {
    const laid = () => {
      const s = scene();
      const p = s.state.rider.pos;
      // Behind him, off the elite: farther than the stand is.
      s.state.field.chests.push({ id: 1, pos: { x: p.x - s.state.build.derived.mountSpeed * mindOf().senses.lookS, y: p.y }, source: 'elite', baseGold: 0, opened: false, touched: false });
      return s;
    };
    const a = laid();
    const b = laid();
    expect(goalIn(a.state, mindOf(true))).toBe(a.state.field.chests[0]!.pos);
    expect(ride(a.state, a.body, mindOf(true), LASTS)).toEqual(ride(b.state, b.body, mindOf(), LASTS));
  }, LOOP_MS);
});
