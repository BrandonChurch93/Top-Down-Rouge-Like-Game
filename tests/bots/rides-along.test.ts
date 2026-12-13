// A wall slows a heading into it: he must not ride the slower way where a free heading leads the same way
// (row O3749 of work/OWED.md, the fault F3 of the riders' record RIDERS-CX: "he steers into the field's edge
// and slides at a share of his speed"; the lead's rb52 of Dec 13, 2026, 1:15 PM MT: "A FAILING TEST FIRST for
// each of F1, F2 and F3, each a made case: no figure of the game turned, no number typed that the data holds",
// and rb54 of 1:39 PM MT: "ONE NAMED SWITCH FOR EACH OF F1, F2 AND F3 ... each OFF in every ride a file of
// bots/ makes"). The switch is MindOptions.ridesAlong (bots/policy.ts), off when absent and off in every rider
// a file of bots/ makes.
//
// A MADE CASE: a lane between two walls, a little wider than his body; he stands on one wall's face, a body
// that can hurt him comes after him along the lane at a share of his own speed, and a chest lies behind the
// body. The places, the sizes, the share and the length of the ride are the test's own scene, in multiples of
// lengths and speeds the data holds; they are not numbers of the game, and no figure of a ride of the game is
// held here. The ride moves him and the body as the rules move a ground body among solids (the contract's
// moveRound); it has none of the rules' quickening of his mount.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STEER_GRID, addEnemy, makeFixture, moveRound, solidsOf } from '../../src/sim/contract/index';
import type { Enemy, Solid, State, Vec } from '../../src/sim/contract/index';
import { RIDES_WITH, makeMind, ridesTo, steerOf, thoughtSteps } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import * as policy from '../../bots/policy';
import { SLIDE_FREE } from '../../bots/solids';
import type { Stop } from '../../bots/solids';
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
const SWITCH = 'ridesAlong';
/** A rider who reacts to all he sees (the model's way: no draw of his own), the switch as asked; absent: not named at all. */
const mindOf = (ridesAlong?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(ridesAlong === undefined ? {} : { ridesAlong }) });

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The body's pace as a share of his speed: slower than he rides. The test's own. */
const SHARE = 3 / 4;
/** The room the lane leaves beside his body, as a share of his body's radius. The test's own. */
const ROOM = 1 / 2;
/** How far behind him the body begins, and the chest behind it, in look aheads of his. The test's own. */
const BEHIND = 3 / 2;
const CHEST = 3;
/** How many seconds a ride lasts. The test's own. */
const LASTS = 6;

/** The body's radius (his own body's: it fits the lane as he does), and the distance of the two middles under which the rules let it hurt him. */
const radius = bodyR;
const touch = radius + hurtR;

/** His speed and look ahead in the scene, and the body's pace. */
function paces(state: State, mind: Mind): { speed: number; pace: number; reach: number } {
  const speed = state.build.derived.mountSpeed;
  return { speed, pace: SHARE * speed, reach: speed * mind.senses.lookS };
}

/**
 * The scene: the fixture's ground, the knight with the weapon he starts with on the face of a wall that runs
 * along x south of him; with `lane`, a second wall north of him that leaves him ROOM of his body's radius;
 * `wallOff` L more between him and the south wall (0: he is on its face). A body east of him in the lane and
 * a chest east of the body, both on his own line.
 */
function scene(lane: boolean, wallOff = 0): { state: State; body: Enemy; solids: readonly Solid[] } {
  const state = makeFixture({ data }).state;
  state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
  const p = state.rider.pos;
  const { speed, reach } = paces(state, mindOf());
  // Longer each way than he can ride in the ride.
  const half = 2 * LASTS * speed;
  const walls: Solid[] = [{ id: 1, class: 'wall', shape: { kind: 'capsule', x: p.x, y: p.y - 2 * bodyR - wallOff, hx: half, hy: 0, r: bodyR } }];
  if (lane) walls.push({ id: 2, class: 'wall', shape: { kind: 'capsule', x: p.x, y: p.y + (2 + ROOM) * bodyR, hx: half, hy: 0, r: bodyR } });
  state.field.solids = walls;
  const at = { x: p.x + BEHIND * reach, y: p.y };
  const body = addEnemy(state, {
    body: 'test_body', role: 'test', hpClass: 'test', form: 'regular', owner: 'enemies', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius, hurtRadius: radius, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: true, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
  state.field.chests.push({ id: 1, pos: { x: p.x + CHEST * reach, y: p.y }, source: 'elite', baseGold: 0, opened: false, touched: false });
  return { state, body, solids: solidsOf(state) };
}

/**
 * He rides as the rules move a ground body among the solids: he thinks as often as he does in a ride
 * (thoughtSteps) and holds his steering between; the body walks at his middle at its pace, among the same
 * solids. Gives, tick by tick after the step, how far the two middles are apart; and for each thought the
 * steering he chose and whether the walls slowed it where the lane's free way leads the same way: the way it
 * takes him in his own sums (ridesTo) is a way, shorter than the steering's own, and shorter than a look ahead
 * along the lane measured along it. (A step across the lane's room is slowed too, and no free heading leads
 * its way: it is not counted.)
 */
function ride(state: State, body: Enemy, solids: readonly Solid[], mind: Mind, seconds: number): { away: number[]; steers: Vec[]; slowed: boolean[] } {
  const away: number[] = [];
  const steers: Vec[] = [];
  const slowed: boolean[] = [];
  const { speed, pace, reach } = paces(state, mind);
  for (let i = 0; i < Math.ceil(seconds * hz); i++) {
    const p = state.rider.pos;
    if (state.clock.tick % thoughtSteps(mind) === 0) {
      mind.steer = steerOf(state, mind);
      steers.push(mind.steer);
      const to = ridesTo(state, mind, mind.steer.x, mind.steer.y);
      const way = dist(to, p);
      const short = way > SLIDE_FREE && (Math.hypot(mind.steer.x, mind.steer.y) / STEER_GRID) * reach - way > SLIDE_FREE;
      // The lane's own way is free, east and west: it leads the same way farther where a look ahead along x,
      // measured along the slowed way, is longer than the slowed way.
      slowed.push(short && (Math.abs(to.x - p.x) / way) * reach > way);
    }
    const next = moveRound(solids, p.x, p.y, bodyR, ((mind.steer.x / STEER_GRID) * speed) / hz, ((mind.steer.y / STEER_GRID) * speed) / hz);
    state.rider.prev = { x: p.x, y: p.y };
    state.rider.pos = next;
    body.prev = { x: body.pos.x, y: body.pos.y };
    const gap = dist(next, body.pos);
    if (gap > 0) {
      const walked = Math.min(gap, pace / hz);
      const to = moveRound(solids, body.pos.x, body.pos.y, body.radius, ((next.x - body.pos.x) / gap) * walked, ((next.y - body.pos.y) / gap) * walked);
      body.pos.x = to.x;
      body.pos.y = to.y;
    }
    state.clock.tick++;
    away.push(dist(state.rider.pos, body.pos));
  }
  return { away, steers, slowed };
}

/** How near the body may come before its walk of one look ahead would touch him: the touch and that walk. */
const within = (state: State, mind: Mind): number => touch + paces(state, mind).pace * mind.senses.lookS;

describe('a wall slows a heading into it: he rides the free heading that leads the same way (the switch ridesAlong; the fault F3 of row O3749)', () => {
  it('is off in a mind made with no word of it and in every rider a file of bots/ makes, and no file of bots/ but the policy names it', () => {
    expect(mindOf()).toHaveProperty(SWITCH, false);
    expect(mindOf(true)).toHaveProperty(SWITCH, true);
    expect(RIDES_WITH).toEqual({});
    expect(makeMind({ ...RIDES_WITH, data, seed: 1, score, recipes, modelWay: false, lord: false })).toHaveProperty(SWITCH, false);
    const dir = resolve(__dirname, '../../bots');
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && readFileSync(resolve(dir, f), 'utf8').includes(SWITCH));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  it('the scene is what it says: he is on a wall\'s face in a lane, the body behind him can hurt him, walks slower than he rides, and begins farther off than its walk of one look ahead would touch him from', () => {
    const { state, body, solids } = scene(true);
    const mind = mindOf();
    const { speed, pace, reach } = paces(state, mind);
    const p = state.rider.pos;
    expect(solids).toHaveLength(2);
    // On the face: a heading straight into the south wall takes him nowhere; the lane leaves him room north.
    expect(dist(ridesTo(state, mind, 0, -STEER_GRID), p)).toBeLessThanOrEqual(SLIDE_FREE);
    expect(dist(ridesTo(state, mind, 0, STEER_GRID), p)).toBeCloseTo(ROOM * bodyR, 9);
    // The lane's own way is free: a whole look ahead, either way.
    expect(dist(ridesTo(state, mind, -STEER_GRID, 0), p)).toBeCloseTo(reach, 9);
    expect(dist(ridesTo(state, mind, STEER_GRID, 0), p)).toBeCloseTo(reach, 9);
    expect(body.contact).toBe(true);
    expect(pace).toBeGreaterThan(0);
    expect(pace).toBeLessThan(speed);
    expect(dist(p, body.pos)).toBeGreaterThan(within(state, mind));
    expect(state.field.chests[0]!.pos.x).toBeGreaterThan(body.pos.x);
  }, LOOP_MS);

  it('off: he rides headings the walls slow, and the body, slower than he, comes nearer than its walk of one look ahead would touch him from; named off or not named, the same ride (the fault F3)', () => {
    const rides = [undefined, false].map((named) => {
      const { state, body, solids } = scene(true);
      const mind = mindOf(named);
      return { ...ride(state, body, solids, mind, LASTS), within: within(state, mind) };
    });
    for (const r of rides) {
      expect(r.slowed.filter(Boolean).length).toBeGreaterThan(r.slowed.length / 2);
      expect(Math.min(...r.away)).toBeLessThan(r.within);
    }
    expect(rides[0]).toEqual(rides[1]);
  }, LOOP_MS);

  it('on: no heading he rides is one the walls slow, and the body never comes so near that its walk of one look ahead would touch him', () => {
    const { state, body, solids } = scene(true);
    const mind = mindOf(true);
    const r = ride(state, body, solids, mind, LASTS);
    expect(r.slowed.filter(Boolean).length, `thoughts slowed of ${r.slowed.length}`).toBe(0);
    expect(Math.min(...r.away)).toBeGreaterThan(within(state, mind));
    // He did ride: the stand was not his answer to every thought.
    expect(r.steers.some((s) => s.x !== 0 || s.y !== 0)).toBe(true);
  }, LOOP_MS);

  it('says which headings a wall slows where a free heading leads the same way: on a wall\'s face the two slanted into it, and no other', () => {
    expect(policy).toHaveProperty('slowedBy');
    const slowedBy = (policy as unknown as { slowedBy: (about: readonly Stop[], p: Vec, r: number, reach: number, grid: readonly Vec[]) => boolean[] }).slowedBy;
    const { state, solids } = scene(false);
    const { reach } = paces(state, mindOf());
    const slant = Math.round(STEER_GRID * Math.SQRT1_2);
    // The test's own headings: along the wall, slanted into it, straight into it, and off it.
    const grid: [string, Vec, boolean][] = [
      ['west along it', { x: -STEER_GRID, y: 0 }, false],
      ['east along it', { x: STEER_GRID, y: 0 }, false],
      ['slanted into it, west', { x: -slant, y: -slant }, true],
      ['slanted into it, east', { x: slant, y: -slant }, true],
      ['straight into it', { x: 0, y: -STEER_GRID }, false],
      ['straight off it', { x: 0, y: STEER_GRID }, false],
      ['slanted off it, west', { x: -slant, y: slant }, false],
      ['slanted off it, east', { x: slant, y: slant }, false],
    ];
    const said = slowedBy(solids, state.rider.pos, bodyR, reach, grid.map((g) => g[1]));
    expect(grid.map((g, i) => [g[0], said[i]])).toEqual(grid.map((g) => [g[0], g[2]]));
    // With the free headings along the wall taken out of the list, no free heading leads the slanted ones' way: none is left out.
    const held = grid.filter((g) => g[1].y <= 0 && g[1].x !== 0 && g[1].y !== 0);
    expect(slowedBy(solids, state.rider.pos, bodyR, reach, held.map((g) => g[1]))).toEqual(held.map(() => false));
  }, LOOP_MS);

  it('on: with no solid, and with a wall farther off than a look ahead reaches, he is steered as with it off', () => {
    const bare = () => {
      const state = makeFixture({ data }).state;
      state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
      return state;
    };
    expect(steerOf(bare(), mindOf(true))).toEqual(steerOf(bare(), mindOf()));
    // The wall two look aheads off his body: nothing stops him within the look ahead he judges by.
    const far = () => scene(false, 2 * paces(bare(), mindOf()).reach).state;
    expect(steerOf(far(), mindOf(true))).toEqual(steerOf(far(), mindOf()));
  }, LOOP_MS);
});
