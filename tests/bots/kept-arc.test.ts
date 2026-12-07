// The kept arc in the rider's fight rule (the lead's ruling of Dec 7, 2026, 4:11 AM MT: "(1) THE KEPT ARC: while
// a side cut of his first weapon stands in state.shapes (tell or live) he counts the bodies inside that kept arc
// for every heading alike, and counts bodies ahead of a heading only on the steps no cut stands ... behind a
// switch of its own, OFF as the default ... red first, on the policy alone"). The switch is MindOptions.keptArc
// (bots/policy.ts), off when absent. The rule it answers is the game's: a side cut of the Greatsword reads the
// facing once, on the first step of its own wind-up, and keeps it (src/sim/weapons/greatsword.ts on the join of
// round T56); a rider who turns at the pack inside the cut turns nothing. Places, counts and the arc laid here
// are the test's own scene, in multiples of lengths the data holds and of the riders' own weights (OWN); they
// are not numbers of the game.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STEER_GRID, ZOOM_NONE, addEnemy, makeFixture } from '../../src/sim/contract/index';
import type { AnyShape, Enemy, State, Vec, WeaponShape } from '../../src/sim/contract/index';
import { OWN, goalOf, keptArcs, makeMind, steerOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const starter = data.tables.catalogue['Armoury and build IDs']!.order[0]!;

/** A rider who reacts to all he sees, the switch as asked; absent: not named at all. */
const mindOf = (keptArc?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(keptArc === undefined ? {} : { keptArc }) });

/** A body that cannot touch him: it weighs on no place, and only his fight rule and his goal see it. */
function body(state: State, at: Vec): Enemy {
  return addEnemy(state, {
    body: 'test_body', role: 'test', hpClass: 'test', form: 'regular', owner: 'enemies', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius: data.number('rider_body_radius_L'), hurtRadius: data.number('rider_body_radius_L'), hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
}

/** A quarter of a whole turn: the half angle of the arc laid here, and the turn between the scene's two lines. */
const QUARTER = Math.PI / 2;

/** One shape of a weapon as the weapons write it into the state (WeaponShape), standing on this tick. */
function shown(state: State, shape: AnyShape, over: Partial<WeaponShape> = {}): WeaponShape {
  const made: WeaponShape = { id: state.shapes.length, slot: 0, weapon: starter, form: 'base', from: state.clock.tick, until: state.clock.tick + data.stepHz, phase: 'live', shape, ...over };
  state.shapes.push(made);
  return made;
}

/**
 * The scene of tests/bots/aim.test.ts: a lone body one look ahead off above him, the nearest, and so his goal; a
 * pack on the line a quarter turn from it, half his weapon's reach past the place one look ahead takes him to,
 * of as many bodies as outweigh the goal on any two headings and one more. `pack` false: the lone body alone.
 */
function scene(mind: Mind, pack = true): { state: State; lone: Vec; packAt: Vec; strike: number; reach: number } {
  const state = makeFixture({ start: { fieldZoomStart: ZOOM_NONE } }).state;
  state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
  const first = state.build.weapons[0]!;
  const strike = mind.strikeOf(first.item)[first.rank - 1]! * state.build.derived.areaMult;
  const reach = state.build.derived.mountSpeed * mind.senses.lookS;
  const p = state.rider.pos;
  const lone = { x: p.x, y: p.y + reach };
  const packAt = { x: p.x + reach + strike / 2, y: p.y };
  body(state, lone);
  const count = Math.ceil((2 * OWN.goalPull * reach) / OWN.fightPull) + 1;
  if (pack) for (let i = 0; i < count; i++) body(state, packAt);
  return { state, lone, packAt, strike, reach };
}

/** A side cut as it stands round him: an arc of his weapon's reach about his place, on the side away from the pack. */
function cut(state: State, strike: number, phase: 'tell' | 'live'): WeaponShape {
  const p = state.rider.pos;
  return shown(state, { kind: 'sector', x: p.x, y: p.y, rInner: 0, rOuter: strike, dir: 2 * QUARTER, halfAngle: QUARTER / 2 }, { phase });
}

/** Whether the pack lies before the place the steering takes him to, inside his weapon's reach: he rides to fight it. */
function fights(state: State, steer: Vec, packAt: Vec, strike: number, reach: number): boolean {
  const to = { x: state.rider.pos.x + (steer.x / STEER_GRID) * reach, y: state.rider.pos.y + (steer.y / STEER_GRID) * reach };
  return (packAt.x - to.x) * steer.x + (packAt.y - to.y) * steer.y > 0 && Math.hypot(packAt.x - to.x, packAt.y - to.y) < strike + data.number('rider_body_radius_L');
}

describe('the kept arc: while a side cut of his first weapon stands he turns at no pack (the switch keptArc)', () => {
  it('is off when it is not named, and no file of bots/ but the policy names it', () => {
    expect(mindOf().keptArc).toBe(false);
    const dir = resolve(__dirname, '../../bots');
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && readFileSync(resolve(dir, f), 'utf8').includes('keptArc'));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  it('the scene is what it says: the lone body is his goal, and with no cut standing he rides to fight the pack', () => {
    for (const named of [undefined, false, true]) {
      const mind = mindOf(named);
      const { state, lone, packAt, strike, reach } = scene(mind);
      expect(goalOf(state, mind, strike)).toEqual(lone);
      expect(state.shapes).toEqual([]);
      expect(fights(state, steerOf(state, mind), packAt, strike, reach), `named ${named}`).toBe(true);
    }
  }, LOOP_MS);

  it('off: a cut that stands moves nothing of his steering, as a tell and as a live cut', () => {
    for (const named of [undefined, false]) {
      for (const phase of ['tell', 'live'] as const) {
        const mind = mindOf(named);
        const { state, strike } = scene(mind);
        const before = steerOf(state, mind);
        cut(state, strike, phase);
        expect(steerOf(state, mindOf(named)), `named ${named}, ${phase}`).toEqual(before);
      }
    }
  }, LOOP_MS);

  it('on: while a side cut stands, as a tell or live, the pack turns him no more: he rides as he does with no pack', () => {
    for (const phase of ['tell', 'live'] as const) {
      const mind = mindOf(true);
      const { state, packAt, strike, reach } = scene(mind);
      cut(state, strike, phase);
      const steer = steerOf(state, mind);
      expect(fights(state, steer, packAt, strike, reach), phase).toBe(false);
      const alone = scene(mindOf(true), false);
      cut(alone.state, alone.strike, phase);
      expect(steer, phase).toEqual(steerOf(alone.state, mindOf(true)));
      // And with no pack the cut moves nothing: what is left is his goal's pull.
      expect(steer, phase).toEqual(steerOf(scene(mindOf(false), false).state, mindOf(false)));
    }
  }, LOOP_MS);

  it('on: the step the cut is over he counts the bodies ahead of a heading again', () => {
    const mind = mindOf(true);
    const { state, packAt, strike, reach } = scene(mind);
    const made = cut(state, strike, 'live');
    expect(fights(state, steerOf(state, mind), packAt, strike, reach)).toBe(false);
    state.shapes.splice(state.shapes.indexOf(made), 1);
    expect(fights(state, steerOf(state, mindOf(true)), packAt, strike, reach)).toBe(true);
  }, LOOP_MS);

  it('a kept arc is an arc of his first weapon that stands as a tell or live: no other slot\'s, no show of one step, no shot in flight, no round shape', () => {
    const { state, strike } = scene(mindOf(true));
    const p = state.rider.pos;
    const arc: AnyShape = { kind: 'sector', x: p.x, y: p.y, rInner: 0, rOuter: strike, dir: 0, halfAngle: QUARTER / 2 };
    expect(keptArcs(state)).toEqual([]);
    const tell = shown(state, arc, { phase: 'tell' });
    const live = shown(state, { ...arc, dir: QUARTER }, { phase: 'live' });
    shown(state, arc, { phase: 'armed' });
    shown(state, arc, { slot: 1 });
    shown(state, arc, { show: true });
    shown(state, arc, { flight: true });
    shown(state, { kind: 'circle', x: p.x, y: p.y, r: strike });
    expect(keptArcs(state)).toEqual([tell.shape, live.shape]);
  }, LOOP_MS);
});
