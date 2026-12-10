// The rules' reach in the rider's cost of a mark (row O1941 of work/OWED.md, the riders' builder's own row
// RIDERS-BD-ii: "AT THE RIM OF A BOSS THAT LAYS MARKS ABOUT ITSELF THE TEST RIDER'S CHEAPEST PLACE IS INSIDE ONE
// MARK. He keeps his own width about a mark (the data's rider_hurt_radius_L plus rider_body_radius_L;
// bots/policy.ts, placeCost, margin), the rules hurt him by the hurt radius alone": a pocket free by the rules'
// reach that lies inside his own width of TWO marks costs him more than a place inside ONE). The switch is
// MindOptions.rulesReach (bots/policy.ts), off when absent: on, a place no mark reaches by the rules keeps a
// share of what his own width charges it. Places and sizes laid here are the test's own scene, in multiples
// of lengths the data holds; they are not numbers of the game.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { addHazard, makeFixture, shapeBox } from '../../src/sim/contract/index';
import type { AnyShape, Hazard, State } from '../../src/sim/contract/index';
import { makeMind, ridesTo, shapeDistance, steerOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
/** A rider who reacts to all he sees (the model's way: no draw of his own), the switch as asked; absent: not named at all. */
const mindOf = (rulesReach?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(rulesReach === undefined ? {} : { rulesReach }) });

/** The reach the rules hurt him by, and his body's radius: his own width about a mark is their sum. */
const hurtR = data.number('rider_hurt_radius_L');
const bodyR = data.number('rider_body_radius_L');

/**
 * A pocket between two marks: two wide bands that lie along his east and west way, one north of him and one
 * south, each far longer and deeper than his look ahead. The gap between them is free by the rules' reach
 * (its middle line is a little more than his hurt radius from either band) and lies inside his own width of both.
 */
function pocket(): { state: State; marks: AnyShape[] } {
  const state = makeFixture({}).state;
  const p = state.rider.pos;
  const reach = state.build.derived.mountSpeed * mindOf().senses.lookS;
  const half = hurtR + bodyR / 4;
  const deep = 2 * reach;
  const long = 4 * reach;
  const marks: AnyShape[] = [
    shapeBox(p.x - long, p.y + half + deep, p.x + long, p.y + half + deep, deep),
    shapeBox(p.x - long, p.y - half - deep, p.x + long, p.y - half - deep, deep),
  ];
  for (const shape of marks) {
    addHazard(state, { ownerId: 0, owner: 'enemies', attack: 'test_band', class: 'Hit', phase: 'live', shape, liveAt: state.clock.tick, endAt: state.clock.tick + 4 * data.stepHz, once: false, own: {} } as Omit<Hazard, 'id'>);
  }
  return { state, marks };
}
/** How far the place his steering takes him to in one look ahead, by his own sums (ridesTo), lies from the nearest of the marks. */
function clearOf(scene: ReturnType<typeof pocket>, mind: Mind): number {
  const steer = steerOf(scene.state, mind);
  const at = ridesTo(scene.state, mind, steer.x, steer.y);
  return Math.min(...scene.marks.map((m) => shapeDistance(m, at.x, at.y)));
}

describe('the rules\' reach: a place no mark reaches by the rules costs a share of what his own width charges (the switch rulesReach)', () => {
  it('is off when it is not named, and no file of bots/ but the policy names it', () => {
    expect(mindOf().rulesReach).toBe(false);
    const dir = resolve(__dirname, '../../bots');
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && readFileSync(resolve(dir, f), 'utf8').includes('rulesReach'));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  it('the scene: he stands where the rules reach him from neither mark and his own width reaches both', () => {
    const scene = pocket();
    const p = scene.state.rider.pos;
    for (const m of scene.marks) {
      expect(shapeDistance(m, p.x, p.y)).toBeGreaterThanOrEqual(hurtR);
      expect(shapeDistance(m, p.x, p.y)).toBeLessThan(hurtR + bodyR);
    }
  }, LOOP_MS);

  it('off: he leaves the pocket for a place inside one mark, where the rules hit him (the fault of row O1941)', () => {
    for (const named of [undefined, false]) expect(clearOf(pocket(), mindOf(named))).toBeLessThan(hurtR);
  }, LOOP_MS);

  it('on: he keeps to the pocket, where the rules reach him from neither mark', () => {
    expect(clearOf(pocket(), mindOf(true))).toBeGreaterThanOrEqual(hurtR);
  }, LOOP_MS);

  it('on: a field with one mark, or none, is steered as with it off', () => {
    const one = (mind: Mind) => {
      const scene = pocket();
      scene.state.hazards.pop();
      return steerOf(scene.state, mind);
    };
    expect(one(mindOf(true))).toEqual(one(mindOf()));
    expect(steerOf(makeFixture({}).state, mindOf(true))).toEqual(steerOf(makeFixture({}).state, mindOf()));
  }, LOOP_MS);
});
