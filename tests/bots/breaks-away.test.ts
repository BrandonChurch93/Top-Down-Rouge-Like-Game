// A body that walks slower than he rides is on him: he must leave its touch (row O3749 of work/OWED.md, the
// fault F1 of the riders' record RIDERS-CX: "ONCE TOUCHED HE TURNS A QUARTER OR MORE AT EVERY OTHER THOUGHT ...
// and comes 0.08, 0.61 and 1.11 a second from where the first touch found him ... the alpha keeps a mean 0.08 to
// 0.09 from his middle and touches him every 30 ticks till he dies ... A ride straight at 4.12 leaves a body that
// walks 3.2"; the lead's rb52 of Dec 13, 2026, 1:15 PM MT: "YES, THE CURE IS BUILT, the way rows O1941 and O2553
// went: as a NAMED SWITCH of the riders mind, OFF in every ride a file of bots/ makes ... A FAILING TEST FIRST
// for each of F1, F2 and F3, each a made case: no figure of the game turned, no number typed that the data
// holds"). The switch is MindOptions.breaksAway (bots/policy.ts), off when absent and off in every rider a file
// of bots/ makes.
//
// A MADE CASE: open ground, one body on him that can hurt him and walks at him at a share of his own speed. The
// places, the sizes, the share and the lengths of the rides are the test's own scene, in multiples of lengths
// and speeds the data holds; they are not numbers of the game, and no figure of a ride of the game is held here.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STEER_GRID, addEnemy, makeFixture } from '../../src/sim/contract/index';
import type { Enemy, State, Vec } from '../../src/sim/contract/index';
import { ELITE_CLASS, RIDES_WITH, makeMind, steerOf, thoughtSteps } from '../../bots/policy';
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
const SWITCH = 'breaksAway';
/** A rider who reacts to all he sees (the model's way: no draw of his own), the switch as asked; absent: not named at all. */
const mindOf = (breaksAway?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(breaksAway === undefined ? {} : { breaksAway }) });

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The body's pace as a share of his speed: slower than he rides. The test's own. */
const SHARE = 3 / 4;
/** The body's radius as a multiple of his own body's. The test's own. */
const WIDE = 3 / 2;
/** By how many times the time a straight ride needs he must be out of the touch, and how many such times a ride lasts. The test's own. */
const BY = 2;
const LASTS = 6;

/** The body's radius, and the distance of the two middles under which the rules let it hurt him: its radius and his hurt radius. */
const radius = WIDE * bodyR;
const touch = radius + hurtR;

interface Laid {
  name: string;
  /** Whether the body is an elite: a body he rides to fight where nothing lies loose (goalOf). */
  elite: boolean;
  /** How far east of his middle the body's middle lies at the start, in L. */
  off: number;
}
/** The bodies laid on him: one deep on him, one whose touch he is just inside of, and an elite deep on him. */
const LAID: Laid[] = [
  { name: 'a body deep on him', elite: false, off: bodyR / 4 },
  { name: 'a body whose touch he is just inside of', elite: false, off: touch - bodyR / 4 },
  { name: 'an elite deep on him', elite: true, off: bodyR / 4 },
];

/**
 * The scene: the fixture's open ground, the knight with the weapon he starts with, and one body east of his
 * middle. `contact` false: the same body, and it cannot hurt him.
 */
function scene(laid: Laid, contact = true): { state: State; body: Enemy } {
  const state = makeFixture({ data }).state;
  state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
  const p = state.rider.pos;
  const at = { x: p.x + laid.off, y: p.y };
  const body = addEnemy(state, {
    body: 'test_body', role: 'test', hpClass: laid.elite ? ELITE_CLASS : 'test', form: 'regular', owner: 'enemies', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius, hurtRadius: radius, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
  return { state, body };
}

/** His speed in the scene, the body's pace, and the seconds a straight ride from the body's middle needs to leave its touch. */
function paces(state: State): { speed: number; pace: number; straightS: number } {
  const speed = state.build.derived.mountSpeed;
  const pace = SHARE * speed;
  return { speed, pace, straightS: touch / (speed - pace) };
}

/**
 * He rides as the rules move him in open ground: he thinks as often as he does in a ride (thoughtSteps) and
 * holds his steering between; the body walks at his middle at its pace and stands on it where it reaches it.
 * Gives, tick by tick after the step, how far the two middles are apart, and each steering he chose.
 */
function ride(state: State, body: Enemy, mind: Mind, seconds: number): { away: number[]; steers: Vec[] } {
  const away: number[] = [];
  const steers: Vec[] = [];
  const { speed, pace } = paces(state);
  for (let i = 0; i < Math.ceil(seconds * hz); i++) {
    if (state.clock.tick % thoughtSteps(mind) === 0) {
      mind.steer = steerOf(state, mind);
      steers.push(mind.steer);
    }
    const p = state.rider.pos;
    state.rider.prev = { x: p.x, y: p.y };
    p.x += ((mind.steer.x / STEER_GRID) * speed) / hz;
    p.y += ((mind.steer.y / STEER_GRID) * speed) / hz;
    body.prev = { x: body.pos.x, y: body.pos.y };
    const gap = dist(p, body.pos);
    if (gap > 0) {
      const walked = Math.min(gap, pace / hz);
      body.pos.x += ((p.x - body.pos.x) / gap) * walked;
      body.pos.y += ((p.y - body.pos.y) / gap) * walked;
    }
    state.clock.tick++;
    away.push(dist(p, body.pos));
  }
  return { away, steers };
}

describe('a body that walks slower than he rides is on him: he leaves its touch (the switch breaksAway; the fault F1 of row O3749)', () => {
  it('is off in a mind made with no word of it and in every rider a file of bots/ makes, and no file of bots/ but the policy names it', () => {
    expect(mindOf()).toHaveProperty(SWITCH, false);
    expect(mindOf(true)).toHaveProperty(SWITCH, true);
    expect(RIDES_WITH).toEqual({});
    expect(makeMind({ ...RIDES_WITH, data, seed: 1, score, recipes, modelWay: false, lord: false })).toHaveProperty(SWITCH, false);
    const dir = resolve(__dirname, '../../bots');
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && readFileSync(resolve(dir, f), 'utf8').includes(SWITCH));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  for (const laid of LAID) {
    it(`the scene of ${laid.name} is what it says: the body can hurt him, he is inside its touch, and it walks slower than he rides`, () => {
      const { state, body } = scene(laid);
      const { speed, pace, straightS } = paces(state);
      expect(body.contact).toBe(true);
      expect(dist(state.rider.pos, body.pos)).toBeLessThan(touch);
      expect(pace).toBeGreaterThan(0);
      expect(pace).toBeLessThan(speed);
      expect(straightS).toBeGreaterThan(0);
      expect(Number.isFinite(straightS)).toBe(true);
    }, LOOP_MS);

    it(`off, ${laid.name}: he never leaves its touch, named off or not named, and the two ride the same way (the fault F1)`, () => {
      const rides = [undefined, false].map((named) => {
        const { state, body } = scene(laid);
        return ride(state, body, mindOf(named), LASTS * paces(state).straightS);
      });
      for (const r of rides) expect(r.away.every((d) => d < touch)).toBe(true);
      expect(rides[0]).toEqual(rides[1]);
    }, LOOP_MS);

    it(`on, ${laid.name}: he is out of its touch by ${BY} times the time a straight ride needs, and it does not touch him again`, () => {
      const { state, body } = scene(laid);
      const { straightS } = paces(state);
      const { away } = ride(state, body, mindOf(true), LASTS * straightS);
      const from = Math.ceil(BY * straightS * hz);
      expect(away.length).toBeGreaterThan(from);
      const touched = away.slice(from).filter((d) => d < touch).length;
      expect(touched, `ticks inside the touch after tick ${from} of ${away.length}`).toBe(0);
    }, LOOP_MS);
  }

  it('on: with no body, with a body on him that cannot hurt him, and with a body too far to come to him in a look ahead, he is steered as with it off', () => {
    const bare = () => {
      const state = makeFixture({ data }).state;
      state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
      return state;
    };
    expect(steerOf(bare(), mindOf(true))).toEqual(steerOf(bare(), mindOf()));
    for (const laid of LAID) {
      const a = scene(laid, false);
      const b = scene(laid, false);
      const seconds = LASTS * paces(a.state).straightS;
      expect(ride(a.state, a.body, mindOf(true), seconds), laid.name).toEqual(ride(b.state, b.body, mindOf(), seconds));
    }
    // Too far: farther than the two bodies' widths and what he and it together cover in one look ahead.
    const { speed, pace } = paces(bare());
    const far: Laid = { name: 'a body far off', elite: false, off: radius + bodyR + 2 * (speed + pace) * mindOf().senses.lookS };
    expect(steerOf(scene(far).state, mindOf(true))).toEqual(steerOf(scene(far).state, mindOf()));
  }, LOOP_MS);
});
