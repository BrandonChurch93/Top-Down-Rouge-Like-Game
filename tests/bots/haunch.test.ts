// Row O3326 (the lead's rb33 of Dec 12, 2026, 2:42 AM MT): "a food that the rules leave lying is no goal to a
// knight who misses no health; he rides on to his next goal, and the food is a goal again when he misses
// health." The rule of the field is row O1949 (src/sim/field/index.ts, usePickup: a Roast Haunch in the touch
// of a knight whom the heal gives nothing back is not taken and lies as it lay). MEASURED by the lords'
// builder on the cut 13e37adf at 2:33 AM: the rider at 160 of 160 rode to a haunch and stood 0.28 to 0.48 L
// off it through both Sled-Robber fights of LA5.3 and LA5.7, and the sled got away.
//
// The scenes are the test's own, in multiples of lengths the data holds; they are no numbers of the game. The
// rules are stood in for by the least that matters, as in policy.test.ts: he moves by his steering, and a
// haunch in his touch is taken only where he misses health (O1949).
import { describe, expect, it } from 'vitest';
import { PICKUP_KINDS, STEER_GRID, addEnemy, makeFixture } from '../../src/sim/contract/index';
import type { Enemy, PickupKind, State } from '../../src/sim/contract/index';
import { PICKUP } from '../../src/sim/field/index';
import { decide, goalOf, makeMind, steerOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const mindOf = (): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false });
const fresh = (): State => makeFixture({}).state;
const heal = data.number('food_heal');
const touch = data.number('pickup_collect_radius_L');
const hz = data.stepHz;
const aheadOf = (state: State, mind: Mind) => state.build.derived.mountSpeed * mind.senses.lookS;

/** A foe to chase: a body that hurts no one by its touch, so that nothing but his goal steers him. */
function foe(state: State, x: number, y: number): Enemy {
  return addEnemy(state, {
    body: 'test_body', role: 'test', hpClass: 'test', form: 'regular', owner: 'enemies', pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: data.number('rider_body_radius_L'), hurtRadius: data.number('rider_body_radius_L'), hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
}

/** The scene: a thing of `kind` lying a look ahead off on a line off the headings' grid, a foe in sight the other way. */
function scene(kind: PickupKind): { state: State; mind: Mind; at: { x: number; y: number }; foe: Enemy } {
  const state = fresh();
  const mind = mindOf();
  const far = aheadOf(state, mind);
  const at = { x: far * Math.cos(1), y: far * Math.sin(1) };
  state.field.pickups.push({ id: 1, pos: at, kind, amount: kind === PICKUP.food ? heal : 0 });
  // Inside the sight he rides to a body by (goalOf, the goal of last resort), and farther off than the thing.
  const sight = Math.min(state.view.w, state.view.h) / 2;
  expect(sight / 2).toBeGreaterThan(far);
  return { state, mind, at, foe: foe(state, -sight / 2, 0) };
}

/** One step of the stand-in rules: he moves by his steering; the foe rides off at a quarter of his speed (it stays in his sight while he fetches the haunch); a thing in his touch is taken as O1949 says. */
function step(state: State, mind: Mind, body: Enemy, tick: number): void {
  state.clock.tick = tick;
  decide(state, mind);
  const speed = state.build.derived.mountSpeed;
  const p = state.rider.pos;
  p.x += ((mind.steer.x / STEER_GRID) * speed) / hz;
  p.y += ((mind.steer.y / STEER_GRID) * speed) / hz;
  body.prev = { ...body.pos };
  body.vel = { x: -speed / 4, y: 0 };
  body.pos = { x: body.pos.x - speed / 4 / hz, y: body.pos.y };
  const r = state.rider;
  state.field.pickups = state.field.pickups.filter((t) => {
    if (Math.hypot(t.pos.x - p.x, t.pos.y - p.y) > touch) return true;
    if (t.kind !== PICKUP.food) return false;
    const healed = Math.min(t.amount, r.maxHp - r.hp);
    if (healed <= 0) return true;
    r.hp += healed;
    return false;
  });
}

describe('a Roast Haunch that the rules leave lying (row O3326)', () => {
  it('is no goal to a knight who misses no health: his goal is the foe; it is his goal when he misses health, and none again when he is whole', () => {
    const { state, mind, at, foe: body } = scene(PICKUP.food);
    expect(state.rider.hp).toBe(state.rider.maxHp);
    expect(goalOf(state, mind)).toEqual(body.pos);
    // The least a knight can miss.
    state.rider.hp = state.rider.maxHp - 1;
    expect(goalOf(state, mind)).toEqual(at);
    state.rider.hp = state.rider.maxHp;
    expect(goalOf(state, mind)).toEqual(body.pos);
  }, LOOP_MS);

  it('the control: a horn, a keg and a phial are taken whatever his health, and stay his goal at full health', () => {
    for (const kind of PICKUP_KINDS) {
      if (kind === PICKUP.food) continue;
      const { state, mind, at } = scene(kind);
      expect(state.rider.hp).toBe(state.rider.maxHp);
      expect(goalOf(state, mind), kind).toEqual(at);
    }
  }, LOOP_MS);

  it('pulls no heading of a knight who misses no health: with a haunch alone beside him he stands, and rides to it when he misses health', () => {
    const state = fresh();
    const mind = mindOf();
    const far = aheadOf(state, mind) / 2;
    state.field.pickups.push({ id: 1, pos: { x: far * Math.cos(1), y: far * Math.sin(1) }, kind: PICKUP.food, amount: heal });
    expect(goalOf(state, mind)).toBeNull();
    expect(steerOf(state, mind)).toEqual({ x: 0, y: 0 });
    state.rider.hp = state.rider.maxHp - 1;
    const steer = steerOf(state, mindOf());
    expect(steer.x).toBeGreaterThan(0);
    expect(steer.y).toBeGreaterThan(0);
  }, LOOP_MS);

  it('a rider at full health, a haunch lying, a foe to chase: he does not stand on the food, he rides the foe down', () => {
    const { state, mind, at, foe: body } = scene(PICKUP.food);
    const ahead = aheadOf(state, mind);
    const p = state.rider.pos;
    const began = Math.hypot(p.x - body.pos.x, p.y - body.pos.y);
    // The time to close on a foe that rides off at a quarter of his speed, twice over, and a second.
    const limit = ((2 * began) / (state.build.derived.mountSpeed * 0.75)) * hz + hz;
    let nearFood = 0;
    for (let i = 0; i < limit; i++) {
      step(state, mind, body, i);
      // The stand the lords' builder measured: 0.28 to 0.48 L off the haunch, inside twice the touch.
      if (Math.hypot(p.x - at.x, p.y - at.y) < 2 * touch) nearFood++;
    }
    expect(nearFood, 'ticks within twice the touch of the haunch').toBe(0);
    expect(state.field.pickups, 'the haunch lies as it lay').toHaveLength(1);
    expect(Math.hypot(p.x - body.pos.x, p.y - body.pos.y), 'his distance from the foe at the end').toBeLessThan(ahead);
  }, LOOP_MS);

  it('the control: the same ride by a knight who misses health takes the haunch first, is mended by it, and rides the foe down after', () => {
    const { state, mind, foe: body } = scene(PICKUP.food);
    const ahead = aheadOf(state, mind);
    const p = state.rider.pos;
    state.rider.hp = state.rider.maxHp - 1;
    const began = Math.hypot(p.x - body.pos.x, p.y - body.pos.y);
    // The same time, and the way to the haunch and back at his speed.
    const limit = ((2 * began) / (state.build.derived.mountSpeed * 0.75)) * hz + hz + ((2 * ahead) / state.build.derived.mountSpeed) * hz;
    let takenAt = -1;
    for (let i = 0; i < limit; i++) {
      step(state, mind, body, i);
      if (takenAt < 0 && state.field.pickups.length === 0) takenAt = i;
    }
    expect(takenAt, 'the tick the haunch was taken at').toBeGreaterThanOrEqual(0);
    expect(takenAt).toBeLessThan(((2 * ahead) / state.build.derived.mountSpeed) * hz);
    expect(state.rider.hp).toBe(state.rider.maxHp);
    expect(Math.hypot(p.x - body.pos.x, p.y - body.pos.y), 'his distance from the foe at the end').toBeLessThan(ahead);
  }, LOOP_MS);
});
