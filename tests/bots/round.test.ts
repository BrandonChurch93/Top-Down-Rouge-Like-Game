// A goal past a locked ring's wall, or too near it for his look ahead (the lead's orders of Dec 4, 2026,
// 5:34 AM MT, "the goal he never takes", and 8:04 AM MT, "why he stood 360 ticks in the third fight of level 7
// of land 7, seed 2"). Two measures: the weapons' helper's (work/reports/weapons_helper.md: a chest near the
// wall of a Runner's ring held him beside it for the whole fight) and the riders' (work/reports/
// riders_builder.md: the point he rides for round a boss lay past the wall, and he stood a body's width from
// the boss till its next strike). Places and sizes laid here are the test's own scene, in multiples of
// lengths the data holds; they are not numbers of the game.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, addEnemy, makeFixture } from '../../src/sim/contract/index';
import type { Enemy, State } from '../../src/sim/contract/index';
import { goalOf, makeMind, steerOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;

const mindOf = (): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false });
const fresh = (): State => makeFixture({}).state;
const reachOf = (state: State, mind: Mind) => state.build.derived.mountSpeed * mind.senses.lookS;

const r = data.number('boss_arena_radius_L');
const bodyR = data.number('rider_body_radius_L');
const touch = data.number('pickup_collect_radius_L');
const hz = data.stepHz;
/** The line the rules hold the rider at inside a locked ring. */
const line = r - bodyR;

function boss(state: State, x: number, y: number): Enemy {
  const e = addEnemy(state, {
    body: 'test_boss', role: 'test', hpClass: 'test', form: 'regular', owner: 'boss', pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: 2 * bodyR, hurtRadius: 2 * bodyR, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: true, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
  state.boss = { fight: 0, last: false, card: 'test', enemyId: e.id, stage: 'fight', warningUntil: 0, ring: { x: 0, y: 0, r, locked: true }, open: false, openUntil: 0, own: {} };
  return e;
}

/**
 * He rides as the rules move him: his steering at his speed, held at the ring's wall, a chest opened at the
 * touch. Gives, of the ticks ridden, how many his goal lay past the wall's line and the longest he stayed on
 * one place.
 */
function ride(state: State, mind: Mind, seconds: number): { past: number; longest: number; ticks: number } {
  let past = 0;
  let longest = 0;
  let stay = 0;
  const ticks = Math.ceil(seconds * hz);
  for (let i = 0; i < ticks; i++) {
    const goal = goalOf(state, mind);
    if (goal && Math.hypot(goal.x, goal.y) >= line) past++;
    const steer = steerOf(state, mind);
    mind.steer = steer;
    const p = state.rider.pos;
    const was = { x: p.x, y: p.y };
    p.x += ((steer.x / STEER_GRID) * state.build.derived.mountSpeed) / hz;
    p.y += ((steer.y / STEER_GRID) * state.build.derived.mountSpeed) / hz;
    const d = Math.hypot(p.x, p.y);
    if (d > line) {
      p.x *= line / d;
      p.y *= line / d;
    }
    stay = p.x === was.x && p.y === was.y ? stay + 1 : 0;
    longest = Math.max(longest, stay);
    for (const c of state.field.chests) if (Math.hypot(c.pos.x - p.x, c.pos.y - p.y) <= touch) c.opened = true;
  }
  return { past, longest, ticks };
}

/** The time to ride the ring across, twice over. */
const seconds = Math.ceil((4 * r) / fresh().build.derived.mountSpeed);

describe('a goal at a locked ring\'s wall', () => {
  it('holds no chest as his goal that his look ahead cannot come to, and rides to the boss; the chest is his when the ring opens', () => {
    // The plan's ring locked, a boss standing at its west wall, a chest half a touch inside the line the rules
    // hold the rider at, on the east side. He starts at the ring's middle.
    const scene = (chestAt: number) => {
      const state = fresh();
      const mind = mindOf();
      const b = boss(state, -(line - 2 * bodyR), 0);
      state.field.chests.push({ id: 1, pos: { x: chestAt, y: 0 }, source: 'elite', baseGold: 0, opened: false, touched: false });
      return { state, mind, b };
    };
    const wall = scene(line - touch / 2);
    const ahead = reachOf(wall.state, wall.mind);
    const chest = wall.state.field.chests[0]!;
    // It lies inside the wall's line, and nearer that line than a look ahead less the touch.
    expect(Math.hypot(chest.pos.x, chest.pos.y)).toBeLessThan(line);
    expect(Math.hypot(chest.pos.x, chest.pos.y)).toBeGreaterThan(line - (ahead - touch));
    expect(goalOf(wall.state, wall.mind)).not.toEqual(chest.pos);
    ride(wall.state, wall.mind, seconds);
    // He has left the chest's side for the boss: he is nearer the boss than one look ahead from the chest could be.
    const p = wall.state.rider.pos;
    expect(Math.hypot(p.x - wall.b.pos.x, p.y - wall.b.pos.y)).toBeLessThan(Math.hypot(chest.pos.x - wall.b.pos.x, chest.pos.y - wall.b.pos.y) - ahead);
    expect(chest.opened).toBe(false);

    // The control: a chest he can come to (a look ahead from the wall's line) is his goal, and he opens it.
    const open = scene(line - ahead);
    expect(goalOf(open.state, open.mind)).toEqual(open.state.field.chests[0]!.pos);
    ride(open.state, open.mind, seconds);
    expect(open.state.field.chests[0]!.opened).toBe(true);

    // The ring open again (the fight over), the chest at the wall is his goal as before.
    wall.state.boss!.ring!.locked = false;
    expect(goalOf(wall.state, wall.mind)).toEqual(chest.pos);
  }, LOOP_MS);

  it('rides for no place past the wall round a boss that stands at it, and does not stand beside the boss', () => {
    // The boss a look ahead inside the wall's line on the west side; he starts beside it, half a look ahead
    // off its body along the wall.
    const state = fresh();
    const mind = mindOf();
    const ahead = reachOf(state, mind);
    const b = boss(state, -(line - ahead), 0);
    state.rider.pos = { x: b.pos.x, y: b.radius + bodyR + ahead / 2 };
    expect(Math.hypot(state.rider.pos.x, state.rider.pos.y)).toBeLessThan(line);
    // The point a quarter turn on from where he starts lies past the wall (the old goal), by the scene's own lengths.
    const stand = b.radius + bodyR + ahead;
    expect(Math.hypot(b.pos.x - stand * Math.SQRT1_2, stand * Math.SQRT1_2)).toBeGreaterThan(line);
    const rode = ride(state, mind, seconds);
    expect(rode.past).toBe(0);
    // He never stays on one place for as long as his look ahead.
    expect(rode.longest).toBeLessThan(mind.senses.lookS * hz);
    // And he has kept off the boss: he is no nearer its body than half a look ahead.
    const p = state.rider.pos;
    expect(Math.hypot(p.x - b.pos.x, p.y - b.pos.y) - b.radius - bodyR).toBeGreaterThanOrEqual(ahead / 2);
  }, LOOP_MS);

  it('rides round a boss at the ring\'s middle as before: a quarter turn on, the same way all the ride (the control)', () => {
    const state = fresh();
    const mind = mindOf();
    const b = boss(state, 0, 0);
    const ahead = reachOf(state, mind);
    const stand = b.radius + bodyR + ahead;
    // The scene's own lengths leave the circle he rides inside the wall.
    expect(stand).toBeLessThan(line);
    state.rider.pos = { x: stand, y: 0 };
    const goal = goalOf(state, mind)!;
    expect(goal.x).toBeCloseTo(stand * Math.SQRT1_2);
    expect(goal.y).toBeCloseTo(stand * Math.SQRT1_2);
    // Each tick his goal is the point a quarter turn on from where he is, on that circle.
    const hz2 = Math.ceil(seconds * hz);
    for (let i = 0; i < hz2; i++) {
      const p = state.rider.pos;
      const g = goalOf(state, mind)!;
      expect(Math.hypot(g.x, g.y)).toBeCloseTo(stand);
      // On his left as he looks out from the boss (the cross product of the two arms).
      expect(p.x * g.y - p.y * g.x).toBeGreaterThan(0);
      ride(state, mind, 1 / hz);
    }
  }, LOOP_MS);
});
