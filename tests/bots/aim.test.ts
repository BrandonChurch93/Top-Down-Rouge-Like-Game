// The riders' fight rule on a facing of any direction (GAME-PLAN-systems.md l.92: "Facing is the last
// direction ridden; he keeps it while standing still. Forward weapons use it."). Places and counts laid here
// are the test's own scene, in multiples of lengths the data holds and of the riders' own weights (OWN); they
// are not numbers of the game. The fight rule reads no view, and what he SEES does (the window): the beds lie at
// a view of 1 by name (armed()), and one test more rides the scene at every start the data lets a ride choose.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, ZOOM_NONE, addEnemy, fieldZoomChoices, makeFixture } from '../../src/sim/contract/index';
import type { Enemy, State, Vec } from '../../src/sim/contract/index';
import { OWN, facedOn, goalOf, makeMind, steerOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const starter = data.tables.catalogue['Armoury and build IDs']!.order[0]!;

const mindOf = (): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false });
/** A knight with the weapon he starts with, at its first rank, on a field at a view of 1, or at the start named. */
function armed(start: number = ZOOM_NONE): State {
  // The bed lies at a view of 1 by name (the contract's ZOOM_NONE, a row of field_zoom_start_choices): what he
  // sees is the window itself whatever the data's start value is.
  const state = makeFixture({ start: { fieldZoomStart: start } }).state;
  state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
  return state;
}

/** A body that cannot touch him: it weighs on no place, and only his fight rule and his goal see it. */
function body(state: State, at: Vec): Enemy {
  return addEnemy(state, {
    body: 'test_body', role: 'test', hpClass: 'test', form: 'regular', owner: 'enemies', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius: data.number('rider_body_radius_L'), hurtRadius: data.number('rider_body_radius_L'), hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
}

/** A place or a steering turned by so many quarter turns about the knight (he stands at the field's middle). "+ 0": no -0. */
const QUARTERS = [0, 1, 2, 3] as const;
function turned(v: Vec, quarters: number): Vec {
  let at = { x: v.x, y: v.y };
  for (let i = 0; i < quarters; i++) at = { x: -at.y + 0, y: at.x + 0 };
  return at;
}

/**
 * The scene: a lone body stands one look ahead off to one side of him, the nearest, and so his goal; a pack
 * stands on the line a quarter turn from it, half his weapon's reach past the place one look ahead takes him
 * to. The pack is as many bodies as outweigh the goal on any two headings (twice the goal's pull over one look
 * ahead, in fight pulls), and one more: his fight rule alone decides where he rides.
 */
function scene(quarters: number, start: number = ZOOM_NONE): { state: State; mind: Mind; pack: Vec; lone: Vec; strike: number; reach: number } {
  const state = armed(start);
  const mind = mindOf();
  const first = state.build.weapons[0]!;
  const strike = mind.strikeOf(first.item)[first.rank - 1]! * state.build.derived.areaMult;
  const reach = state.build.derived.mountSpeed * mind.senses.lookS;
  const lone = turned({ x: 0, y: reach }, quarters);
  const pack = turned({ x: reach + strike / 2, y: 0 }, quarters);
  body(state, lone);
  const count = Math.ceil((2 * OWN.goalPull * reach) / OWN.fightPull) + 1;
  for (let i = 0; i < count; i++) body(state, pack);
  return { state, mind, pack, lone, strike, reach };
}

describe('the fight rule on a facing of any direction (SYS l.92)', () => {
  it('turns his forward weapons at a pack wherever it stands: beside him, above him and below him alike', () => {
    for (const quarters of QUARTERS) {
      const { state, mind, pack, lone, strike, reach } = scene(quarters);
      // The scene is what it says: the lone body is his goal, and he has not ridden yet.
      expect(goalOf(state, mind, strike)).toEqual(lone);
      expect(state.rider.steer).toEqual({ x: 0, y: 0 });
      const steer = steerOf(state, mind);
      const to = { x: state.rider.pos.x + (steer.x / STEER_GRID) * reach, y: state.rider.pos.y + (steer.y / STEER_GRID) * reach };
      // He rides, and the pack lies before him on the direction he rides in, inside his weapon's reach.
      expect(Math.hypot(steer.x, steer.y), `quarter turns ${quarters}`).toBeGreaterThan(0);
      expect((pack.x - to.x) * steer.x + (pack.y - to.y) * steer.y, `quarter turns ${quarters}: the pack before him`).toBeGreaterThan(0);
      expect(Math.hypot(pack.x - to.x, pack.y - to.y), `quarter turns ${quarters}: inside the reach`).toBeLessThan(strike + data.number('rider_body_radius_L'));
    }
  }, LOOP_MS);

  it('turns at the pack as well at every start the data lets a ride choose (field_zoom_start_choices), the closest among them', () => {
    const starts = fieldZoomChoices(data);
    expect(starts.length).toBeGreaterThan(0);
    expect(Math.min(...starts)).toBeLessThan(ZOOM_NONE);
    for (const start of starts) {
      for (const quarters of QUARTERS) {
        const { state, mind, pack, strike, reach } = scene(quarters, start);
        expect(state.view.zoom).toBe(start);
        const steer = steerOf(state, mind);
        const to = { x: state.rider.pos.x + (steer.x / STEER_GRID) * reach, y: state.rider.pos.y + (steer.y / STEER_GRID) * reach };
        expect((pack.x - to.x) * steer.x + (pack.y - to.y) * steer.y, `start ${start}, quarter turns ${quarters}: the pack before him`).toBeGreaterThan(0);
        expect(Math.hypot(pack.x - to.x, pack.y - to.y), `start ${start}, quarter turns ${quarters}: inside the reach`).toBeLessThan(strike + data.number('rider_body_radius_L'));
      }
    }
  }, LOOP_MS);

  it('rides the same scene the same way on every side: the steering of the scene turned is the steering turned', () => {
    const base = scene(0);
    const first = steerOf(base.state, base.mind);
    for (const quarters of QUARTERS) {
      const { state, mind } = scene(quarters);
      expect(steerOf(state, mind), `quarter turns ${quarters}`).toEqual(turned(first, quarters));
    }
  }, LOOP_MS);

  it('faces along the heading he judges, of length 1; at a standstill the direction last ridden; before any ride the side he starts on; a told side as told', () => {
    const state = armed();
    const mind = mindOf();
    // Before any ride: the side the knight starts on, along the field's width.
    expect(facedOn(state, 0, 0)).toEqual({ x: state.rider.facing, y: 0 });
    // A heading judged: its own direction, of length 1, on any angle.
    for (const [sx, sy] of [[STEER_GRID, 0], [0, STEER_GRID], [0, -STEER_GRID], [-STEER_GRID, STEER_GRID], [STEER_GRID / 2, 0]] as const) {
      const d = facedOn(state, sx, sy);
      expect(Math.hypot(d.x, d.y)).toBeCloseTo(1);
      expect(d.x * sy - d.y * sx).toBeCloseTo(0);
      expect(d.x * sx + d.y * sy).toBeGreaterThan(0);
    }
    // The direction the state tells is the one last ridden (the contract's Rider.dir, written by the rider's
    // step): he keeps it when he stands still.
    state.rider.steer = { x: 0, y: -STEER_GRID };
    state.rider.dir = { x: 0, y: -1 };
    steerOf(state, mind);
    state.rider.steer = { x: 0, y: 0 };
    steerOf(state, mind);
    expect(facedOn(state, 0, 0)).toEqual({ x: 0, y: -1 });
    // A side the player tells stands over both (the contract's Rider.faceTold, R101).
    state.rider.faceTold = -1;
    expect(facedOn(state, STEER_GRID, 0)).toEqual({ x: -1, y: 0 });
    expect(facedOn(state, 0, 0)).toEqual({ x: -1, y: 0 });
  }, LOOP_MS);

  it('at a standstill faces the direction the state tells (rider.dir), not the stick held while a carry moved him', () => {
    // A carry's step turns no heading (the rider's step returns before it reads the steering), and the stick is
    // read all the same: the state's steering then points one way and the direction his weapons take another.
    const state = armed();
    const mind = mindOf();
    state.rider.dir = { x: 0, y: -1 };
    state.rider.steer = { x: STEER_GRID, y: 0 };
    steerOf(state, mind);
    state.rider.steer = { x: 0, y: 0 };
    steerOf(state, mind);
    expect(facedOn(state, 0, 0)).toEqual(state.rider.dir);
    // What he is handed is his own copy: a judge that writes it moves nothing of the state.
    facedOn(state, 0, 0).x = STEER_GRID;
    expect(state.rider.dir).toEqual({ x: 0, y: -1 });
    // While the carry moves him a heading turns nothing either: the direction the state tells stands over it.
    state.rider.carry = { to: { ...state.rider.pos }, from: { ...state.rider.pos }, at: state.clock.tick, safeUntil: state.clock.tick, by: body(state, state.rider.pos).id, source: 'test' };
    expect(facedOn(state, STEER_GRID, 0)).toEqual(state.rider.dir);
    delete state.rider.carry;
    expect(facedOn(state, STEER_GRID, 0)).toEqual({ x: 1, y: 0 });
  }, LOOP_MS);

  it('counts a pack behind the heading for nothing: he does not ride from a pack to fight it', () => {
    // The pack stands half a reach behind the place one look ahead to his right takes him to, a little above
    // his line; nothing else stands. Riding right he would have it at his back.
    const state = armed();
    const mind = mindOf();
    const first = state.build.weapons[0]!;
    const strike = mind.strikeOf(first.item)[first.rank - 1]! * state.build.derived.areaMult;
    const reach = state.build.derived.mountSpeed * mind.senses.lookS;
    const pack = { x: reach - strike / 2, y: -strike / 2 };
    for (let i = 0; i < Math.ceil((2 * OWN.goalPull * reach) / OWN.fightPull) + 1; i++) body(state, pack);
    const steer = steerOf(state, mind);
    const to = { x: state.rider.pos.x + (steer.x / STEER_GRID) * reach, y: state.rider.pos.y + (steer.y / STEER_GRID) * reach };
    const d = facedOn(state, steer.x, steer.y);
    expect((pack.x - to.x) * d.x + (pack.y - to.y) * d.y).toBeGreaterThan(0);
    expect(Math.hypot(pack.x - to.x, pack.y - to.y)).toBeLessThan(strike + data.number('rider_body_radius_L'));
  }, LOOP_MS);
});
