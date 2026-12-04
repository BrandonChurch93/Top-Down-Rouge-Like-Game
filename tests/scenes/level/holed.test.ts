// A shape with a hole (src/sim/contract/types.ts, HoledShape and HazardShape; LA7-gloaming-glade.md l.53,
// l.54) through the scene's readers of Hazard.shape, before the flip of the field as after it (the contract
// owner's mail of Dec 4, 2026, 1:55 AM MT: "Every mend compiles before the flip as after it").
// What is held here is the scene's PICK of model.ts, hazard(): the picture's item has no word for a hole, so
// a holed mark is listed as its whole, the hole filled, by the contract's own word wholeOf ("Filling the
// hole is wrong toward danger only"). A lane, a kept lane and a cut's middle fill it too (the same mail: "a
// centre, a lane, a cull fills"). When the item gains the word, the test of the whole item turns red and is
// the place to write the hole in.
// Every shape here is laid off the knight in counts of his hurt radius. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, shapeBox, shapeHoled, ticksOf, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { isShot, keptLane, laneOf } from '../../../src/scenes/level/footprint';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The unit of every length here: the rider's hurt radius. */
const U = settingNumber('rider_hurt_radius_L');
const SPAN = ticksOf(LIFE_S.number);
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const HOLED_TEST_MS = 60_000;

interface Bed { state: State; model: SceneModel; x: number; y: number }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  return { state, model: new SceneModel(), x: state.rider.pos.x + U * 24, y: state.rider.pos.y };
}

/** The whole shapes a hole is cut out of, about a middle: one of every kind the contract has. */
function wholes(x: number, y: number): AnyShape[] {
  return [
    { kind: 'circle', x, y, r: U * 6 },
    { kind: 'ring', x, y, rInner: U * 4, rOuter: U * 8 },
    { kind: 'sector', x, y, rInner: U, rOuter: U * 8, dir: 0, halfAngle: Math.atan2(1, 1) },
    { kind: 'capsule', x0: x - U * 6, y0: y, x1: x + U * 6, y1: y, r: U * 2 },
    shapeBox(x - U * 6, y - U * 6, x + U * 6, y + U * 6, U * 2),
  ];
}
/** The hole: a strip from the middle outward, as the plan's one hole lies (LA7-gloaming-glade.md l.53). */
const holeAt = (x: number, y: number) => shapeBox(x, y, x + U * 9, y, U);

/**
 * A hazard laid with the shape as it is handed. Until the field is flipped to HazardShape the holed shape
 * is handed through a cast; after the flip the cast says nothing.
 */
function lay(b: Bed, shape: HazardShape, phase: Hazard['phase']): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, {
    ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase,
    shape: shape as unknown as Hazard['shape'],
    liveAt: phase === 'tell' ? tick + SPAN : tick, endAt: tick + SPAN * 2, once: false, own: {},
  });
}

/** The rows of a hazard in the model's picture, its id taken off (two hazards never share one). */
function rowsOf(b: Bed, h: Hazard): Omit<DrawItem, 'id'>[] {
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, 0))
    .filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'shot'))
    .map(({ id: _id, ...rest }) => rest);
}

describe('a shape with a hole through the scene\'s readers of a hazard\'s shape', () => {
  it('is its whole to a lane and to a kept lane: the same lane as the whole shape gives, and none where the whole is no lane', () => {
    const b = bed();
    for (const whole of wholes(b.x, b.y)) {
      const holed = shapeHoled(whole, holeAt(b.x, b.y));
      expect(wholeOf(holed), whole.kind).toBe(whole);
      expect(laneOf(holed), whole.kind).toEqual(laneOf(whole));
      const lane = laneOf(shapeBox(b.x - U * 12, b.y, b.x + U * 12, b.y, U * 2))!;
      expect(keptLane(lane, holed), whole.kind).toEqual(keptLane(lane, whole));
      expect(keptLane(lane, holed, { x: b.x - U * 3, y: b.y, r: U }), whole.kind).toEqual(keptLane(lane, whole, { x: b.x - U * 3, y: b.y, r: U }));
    }
    // RED CONTROL: the lanes compared are lanes, and a kept lane is shorter than the lane it is kept of.
    const lane = laneOf(shapeBox(b.x - U * 12, b.y, b.x + U * 12, b.y, U * 2))!;
    const kept = keptLane(lane, shapeHoled({ kind: 'circle', x: b.x, y: b.y, r: U }, holeAt(b.x, b.y)));
    expect(Math.hypot(kept.x1 - kept.x0, kept.y1 - kept.y0)).toBeLessThan(Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0));
    expect(laneOf(shapeHoled({ kind: 'circle', x: b.x, y: b.y, r: U }, holeAt(b.x, b.y)))).toBeNull();
  }, HOLED_TEST_MS);

  it('is listed as its whole, the hole filled (PICK): the item of every kind, telling and live, equals the item of the whole shape', () => {
    for (const phase of ['tell', 'live'] as const) {
      for (let k = 0; k < wholes(0, 0).length; k++) {
        const withHole = bed();
        const without = bed();
        const whole = wholes(without.x, without.y)[k]!;
        const filled = rowsOf(without, lay(without, whole, phase));
        const holed = rowsOf(withHole, lay(withHole, shapeHoled(wholes(withHole.x, withHole.y)[k]!, holeAt(withHole.x, withHole.y)), phase));
        const where = `${whole.kind}, ${phase}`;
        expect(filled.length, where).toBeGreaterThan(0);
        expect(holed, where).toEqual(filled);
      }
    }
  }, HOLED_TEST_MS);

  it('is no missile, whatever its whole: a live capsule spent by its first hit is a shot, the same with a hole is ground', () => {
    const b = bed();
    const capsule = wholes(b.x, b.y).find((s) => s.kind === 'capsule')!;
    const shot = lay(b, capsule, 'live');
    shot.once = true;
    const holed = lay(b, shapeHoled(capsule, holeAt(b.x, b.y)), 'live');
    holed.once = true;
    // RED CONTROL: with no hole it is a missile, and is listed as one.
    expect(isShot(shot)).toBe(true);
    expect(rowsOf(b, shot).map((it) => it.kind)).toEqual(['shot']);
    expect(isShot(holed)).toBe(false);
    expect(rowsOf(b, holed).map((it) => it.kind)).toEqual(['hazard']);
  }, HOLED_TEST_MS);
});
