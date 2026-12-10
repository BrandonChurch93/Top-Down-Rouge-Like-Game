// THE KNIGHT IS THROWN AWAY FROM THE PLACE HIS HIT CAME FROM (the mapper's row O1881, a part of row O199).
// The rules' event riderHit carries `pos` since row O199 (src/sim/contract/events.ts, riderHit: "the place
// the hit came from ... Absent where the hit names none: a reader then reads `from` as before"; the rider
// sends it, src/sim/rider/index.ts). The plan: his flinch is "away from the attacker" (BALANCE-feel.md
// l.252); the kit: his item's `angle` is "the direction away from the attacker, or from the hit's place"
// (kit/REQUESTS.md R9).
// WHAT IS HELD: the knight's item says in `angle` the way from the event's place to his own; where the
// event names no place, or names his own place (src/sim/contract/hits.ts, hitPlace: "A body that stands on
// the place itself has no side of it: the reader then reads the hit as it did with no place"), the way from
// the body that struck, and with no such body the way against his riding.
// No number of the game is typed: the places are shares of his own radius, the test's own.
import { describe, expect, it } from 'vitest';
import { wayForward } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { angleOfWay } from '../../../src/scenes/level/aim';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DAMAGE_CLASSES, isKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const R = riderRadius();
const H = Math.SQRT1_2;
/** The sides a hit comes from, as ways from his place to the hit's: the test's own, none along another. */
const SIDES: readonly (readonly [name: string, way: Vec])[] = [
  ['ahead', { x: 0, y: -1 }], ['behind', { x: 0, y: 1 }], ['the left', { x: -1, y: 0 }], ['the right', { x: 1, y: 0 }],
  ['ahead and left', { x: -H, y: -H }], ['behind and right', { x: H, y: H }],
];
/** How far off the hit's place lies, in his radii: the test's own. */
const FAR = 3;

interface Bed { state: State; model: SceneModel; body: Enemy }
function bed(): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  dev.state.clock.tick++;
  const body = dev.state.enemies.find((e) => !e.gone && (e.pos.x !== dev.state.rider.pos.x || e.pos.y !== dev.state.rider.pos.y));
  if (!body) throw new Error('the demo state holds no body beside the knight');
  return { state: dev.state, model, body };
}

/** The knight's item of the picture at a hit of this tick. */
function hit(b: Bed, more: { from: number; pos?: Vec }): DrawItem {
  const tick = b.state.clock.tick;
  const e: SimEvent = { type: 'riderHit', tick, class: DAMAGE_CLASSES[0]!, raw: 1, taken: 1, attack: 'a hit of the test', ...more };
  b.model.tick(b.state, [e]);
  const knight = b.model.list(b.state, 0).find(isKnight);
  expect(knight).toBeDefined();
  expect(knight!.hitAt).toBe(tick);
  return { ...knight! };
}

const awayFrom = (state: State, at: Vec): number => Math.atan2(state.rider.pos.y - at.y, state.rider.pos.x - at.x);
const against = (state: State): number => {
  const way = wayForward(state);
  return angleOfWay({ x: -way.x, y: -way.y });
};

describe('the knight is thrown away from the place his hit came from (row O1881)', () => {
  it('A HIT NO BODY DEALT THAT NAMES ITS PLACE (a mark, a shot): away from that place, from every side', () => {
    for (const [name, way] of SIDES) {
      const b = bed();
      const at = { x: b.state.rider.pos.x + way.x * R * FAR, y: b.state.rider.pos.y + way.y * R * FAR };
      const knight = hit(b, { from: -1, pos: at });
      expect(knight.angle, `from ${name}`).toBeCloseTo(awayFrom(b.state, at), 12);
      // The same way by the side alone, read by its two parts (an angle of half a turn has two names).
      expect(Math.cos(knight.angle!), `from ${name}`).toBeCloseTo(-way.x, 9);
      expect(Math.sin(knight.angle!), `from ${name}`).toBeCloseTo(-way.y, 9);
    }
  }, TEST_MS);

  it('A HIT OF A BODY THAT STANDS, NAMED WITH ANOTHER PLACE THAN THE BODY\'S (its shot, its lane): away from the place, not from the body', () => {
    for (const [name, way] of SIDES) {
      const b = bed();
      const at = { x: b.state.rider.pos.x + way.x * R * FAR, y: b.state.rider.pos.y + way.y * R * FAR };
      // The body on the other side of him than the place: the two ways differ by half a turn.
      b.body.pos = { x: b.state.rider.pos.x - way.x * R * FAR, y: b.state.rider.pos.y - way.y * R * FAR };
      b.body.prev = { ...b.body.pos };
      const knight = hit(b, { from: b.body.id, pos: at });
      expect(knight.angle, `from ${name}`).toBeCloseTo(awayFrom(b.state, at), 12);
    }
  }, TEST_MS);

  it('A PLACE THAT IS HIS OWN has no side: read as with no place, away from the body that struck, and with none against his riding', () => {
    const b = bed();
    const own = { ...b.state.rider.pos };
    expect(hit(b, { from: -1, pos: own }).angle).toBe(against(b.state));
    b.state.clock.tick++;
    expect(hit(b, { from: b.body.id, pos: own }).angle).toBeCloseTo(awayFrom(b.state, b.body.pos), 12);
  }, TEST_MS);

  it('NO PLACE NAMED: as before, away from the body that struck, and with none against his riding', () => {
    const b = bed();
    expect(hit(b, { from: b.body.id }).angle).toBeCloseTo(awayFrom(b.state, b.body.pos), 12);
    b.state.clock.tick++;
    expect(hit(b, { from: -1 }).angle).toBe(against(b.state));
  }, TEST_MS);
});
