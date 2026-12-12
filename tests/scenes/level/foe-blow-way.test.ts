// THE WAY OF A FOE'S BLOW (row O235; kit/REQUESTS.md R113, the lead's order of Dec 4, 2026, 1:09 PM MT).
// The rules say the place a foe's blow came from on the event itself (src/sim/contract/events.ts, enemyHit,
// `from`: "the middle of the blast or of the body that dealt it on the tick of the hit ... The scene makes
// the spark's way from it (atan2 of `pos` less `from`)"; src/sim/contract/README.md, "The place a foe's blow
// came from": "Who reads it: the scene"). Before this file the scene gave every such spark one way
// (kinds.ts, NO_BLOW_ANGLE), whatever side the blast stood on.
// WHAT THIS FILE HOLDS, on a body of the demo scene and a model of its own, each place read from the body:
//  1. a foe's blow that names its place: the spark's way is the way from that place to the struck place,
//     on every side of the body;
//  2. a foe's blow that names no place keeps the one way of a spark with no way (the event's own word:
//     "Absent when the hit has no place of its own to come from");
//  3. a foe's blow whose place IS the struck place has no side of it: the way of a spark with no way;
//  4. a blow of the knight's is not moved by a place on its event: his way is from where he stands.
// No number of the game is typed: every place is the body's, every way is worked from the places.
import { describe, expect, it } from 'vitest';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { NO_BLOW_ANGLE } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;

type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
/** The event's own word for a hit no weapon of the rider dealt (src/sim/contract/events.ts, enemyHit). */
const BY_ENEMY: NonNullable<Hit['source']> = 'enemy';
/** The sides a blast is laid on round the body: ways alone, no length of the game. */
const SIDES: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

function bed(): { state: State; body: State['enemies'][number] } {
  const state: State = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const body = state.enemies.find((e) => !e.gone && e.hp > 0 && (e.pos.x !== state.rider.pos.x || e.pos.y !== state.rider.pos.y))!;
  return { state, body };
}

/** The way of the spark one hit on the body lists, on a model of its own. */
function sparkWay(state: State, body: State['enemies'][number], over: Partial<Hit>): number {
  const model = new SceneModel();
  model.tick(state, [{ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon: null, amount: body.maxHp, crit: false, pos: { ...body.pos }, ...over }]);
  const sparks = copy(model.list(state, 0)).filter((i) => i.kind === 'spark');
  expect(sparks.length).toBe(1);
  return sparks[0]!.angle;
}

describe('the way of a foe\'s blow (R113, row O235)', () => {
  it('a foe\'s blow that names its place: the spark\'s way is the way from that place to the struck place, on every side of the body', () => {
    const { state, body } = bed();
    expect(body).toBeDefined();
    const ways: number[] = [];
    for (const [ux, uy] of SIDES) {
      // The blast's middle a body's own radius from the struck place, on this side of it.
      const from = { x: body.pos.x - ux * body.radius, y: body.pos.y - uy * body.radius };
      const want = Math.atan2(body.pos.y - from.y, body.pos.x - from.x);
      const got = sparkWay(state, body, { source: BY_ENEMY, from });
      expect(got, `a blast on the side ${ux}, ${uy}`).toBeCloseTo(want);
      ways.push(got);
    }
    // The bed: the sides are sides, each its own way.
    expect(new Set(ways.map((w) => w.toFixed(6))).size).toBe(SIDES.length);
  }, TEST_MS);

  it('a foe\'s blow that names no place keeps the one way of a spark with no way', () => {
    const { state, body } = bed();
    expect(sparkWay(state, body, { source: BY_ENEMY })).toBe(NO_BLOW_ANGLE);
  }, TEST_MS);

  it('a foe\'s blow whose place is the struck place has no side of it: the way of a spark with no way', () => {
    const { state, body } = bed();
    expect(sparkWay(state, body, { source: BY_ENEMY, from: { ...body.pos } })).toBe(NO_BLOW_ANGLE);
  }, TEST_MS);

  it('a blow of the knight\'s is not moved by a place on its event: his way is from where he stands', () => {
    const { state, body } = bed();
    const starter = state.meta.start.loadout.starter;
    const plain = sparkWay(state, body, { weapon: starter });
    // RED CONTROL of the bed: the place laid is on another side of the body than the knight.
    const from = { x: body.pos.x + (body.pos.x - state.rider.pos.x), y: body.pos.y + (body.pos.y - state.rider.pos.y) };
    expect(Math.atan2(body.pos.y - from.y, body.pos.x - from.x)).not.toBeCloseTo(plain);
    expect(sparkWay(state, body, { weapon: starter, from })).toBe(plain);
  }, TEST_MS);
});
