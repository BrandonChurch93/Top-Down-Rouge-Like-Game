// A shape with a hole (src/sim/contract/types.ts, HoledShape and HazardShape; LA7-gloaming-glade.md l.53,
// l.54) through the scene's readers of Hazard.shape, before the flip of the field as after it (the contract
// owner's mail of Dec 4, 2026, 1:55 AM MT: "Every mend compiles before the flip as after it").
// A lane, a kept lane and a cut's middle fill the hole (the same mail: "a centre, a lane, a cull fills").
// The picture's item says the hole beside its whole (kit/REQUESTS.md R81; the lead's ruling of Dec 4, 2026,
// 3:17 AM MT: "an optional `hole` on the hazard's WorldItem: the box of the rules' HoledShape in the item's
// own frame, said the way the file says a hazard's box; absent = the mark is whole ... you fill it in
// model.ts hazard() and your stand-in reads it"; the contract owner's word of 3:37 AM: on the kinds hazard
// and warning, x, y, x2, y2, size, size2 and angle as footprint.ts laneOf says a box). The item's own places
// and sizes stay the whole's. The stand-in lays the hole's sides as a pale line, never the danger's colour
// (LA7-gloaming-glade.md l.53), and still fills inside them (table.ts, holeEdge, a PICK).
// Every shape here is laid off the knight in counts of his hurt radius. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HAZARD_EFFECTS, addHazard, shapeBox, shapeHoled, ticksOf, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { isShot, keptLane, laneOf } from '../../../src/scenes/level/footprint';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR, LIFE_S } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The unit of every length here: the rider's hurt radius. */
const U = settingNumber('rider_hurt_radius_L');
const SPAN = ticksOf(LIFE_S.number);
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const HOLED_TEST_MS = 60_000;

interface Bed { state: State; model: SceneModel; x: number; y: number }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  return { state, model: modelLessEdges(), x: state.rider.pos.x + U * 24, y: state.rider.pos.y };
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

/** The rows of a hazard in the model's picture, its id taken off (two hazards never share one); the hole is copied, since the model uses it again. */
function rowsOf(b: Bed, h: Hazard): Omit<DrawItem, 'id'>[] {
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, 0))
    .filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'shot'))
    .map(({ id: _id, ...rest }) => ({ ...rest, hole: rest.hole ? { ...rest.hole } : undefined }));
}
/** A row with its hole taken off: what is left is the whole's. */
const unholed = (rows: Omit<DrawItem, 'id'>[]): Omit<DrawItem, 'id' | 'hole'>[] => rows.map(({ hole: _hole, ...rest }) => rest);
/** A box in the item's words, as the contract says a hole (footprint.ts, laneOf: its two ends, its half width, its half length, its way). */
function said(box: ReturnType<typeof shapeBox>): NonNullable<DrawItem['hole']> {
  const lane = laneOf(box)!;
  return { x: lane.x0, y: lane.y0, x2: lane.x1, y2: lane.y1, size: lane.r, size2: lane.half ?? 0, angle: lane.way ?? 0 };
}
/** The parts the stand-in lays for a row. */
function partsOf(row: Omit<DrawItem, 'id'>, id: number): ReturnType<typeof recorder>['parts'] {
  const rec = recorder();
  rowOf(row.kind).parts({ ...row, id }, rec.sink);
  return rec.parts;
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

  it('is listed as its whole with the hole said beside it (R81): the item of every kind, telling and live, equals the whole shape\'s item, and its hole is the rules\' box in the item\'s words; a whole shape\'s item says none', () => {
    for (const phase of ['tell', 'live'] as const) {
      for (let k = 0; k < wholes(0, 0).length; k++) {
        const withHole = bed();
        const without = bed();
        const whole = wholes(without.x, without.y)[k]!;
        const filled = rowsOf(without, lay(without, whole, phase));
        const holed = rowsOf(withHole, lay(withHole, shapeHoled(wholes(withHole.x, withHole.y)[k]!, holeAt(withHole.x, withHole.y)), phase));
        const where = `${whole.kind}, ${phase}`;
        expect(filled.length, where).toBeGreaterThan(0);
        expect(unholed(holed), where).toEqual(unholed(filled));
        for (const row of filled) expect(row.hole, where).toBeUndefined();
        for (const row of holed) expect(row.hole, where).toEqual(said(holeAt(withHole.x, withHole.y)));
        // RED CONTROL: the hole said is a strip with a length and a width, off the item's own place.
        expect(said(holeAt(withHole.x, withHole.y)).size2, where).toBeGreaterThan(0);
        expect(said(holeAt(withHole.x, withHole.y)).size, where).toBeGreaterThan(0);
      }
    }
  }, HOLED_TEST_MS);

  it('says the hole on a warning as on a hazard: a hazard with an effect, of every effect; a hole with no length is said at its middle with no size; a mark whose shape is whole again says none', () => {
    for (const effect of HAZARD_EFFECTS) {
      const b = bed();
      const h = lay(b, shapeHoled(wholes(b.x, b.y)[0]!, holeAt(b.x, b.y)), 'tell');
      h.effect = effect;
      const rows = rowsOf(b, h);
      expect(rows.map((it) => it.kind), effect).toEqual(['warning']);
      expect(rows[0]!.hole, effect).toEqual(said(holeAt(b.x, b.y)));
    }
    const b = bed();
    const none = shapeBox(b.x, b.y, b.x, b.y, U);
    const h = lay(b, shapeHoled(wholes(b.x, b.y)[0]!, none), 'live');
    expect(rowsOf(b, h)[0]!.hole).toEqual({ x: b.x, y: b.y, x2: b.x, y2: b.y, size: 0, size2: 0, angle: 0 });
    // The same model, the same hazard, its shape whole again: the item it uses again says no hole.
    h.shape = wholes(b.x, b.y)[0]! as Hazard['shape'];
    b.state.clock.tick += 1;
    expect(rowsOf(b, h)[0]!.hole).toBeUndefined();
  }, HOLED_TEST_MS);

  it('the stand-in reads the hole: over the whole mark\'s own parts it lays the hole\'s sides, pale and never in the mark\'s colour; a hole with no length lays nothing more', () => {
    for (const phase of ['tell', 'live'] as const) {
      for (let k = 0; k < wholes(0, 0).length; k++) {
        const b = bed();
        const whole = wholes(b.x, b.y)[k]!;
        const h = lay(b, shapeHoled(whole, holeAt(b.x, b.y)), phase);
        const row = rowsOf(b, h)[0]!;
        const where = `${whole.kind}, ${phase}`;
        const plain = partsOf({ ...row, hole: undefined }, h.id);
        const withHole = partsOf(row, h.id);
        expect(plain.length, where).toBeGreaterThan(0);
        // The whole mark's parts first, as they are with no hole; then the hole's sides.
        expect(withHole.slice(0, plain.length), where).toEqual(plain);
        const sides = withHole.slice(plain.length);
        expect(sides.length, where).toBeGreaterThan(0);
        const danger = new Set(plain.map((p) => p.colour));
        for (const side of sides) {
          expect(side.colour, where).toBe(COLOUR.warning);
          expect(danger.has(side.colour), where).toBe(false);
        }
        // No length: nothing more than the whole's parts.
        expect(partsOf({ ...row, hole: { ...row.hole!, size: 0, size2: 0 } }, h.id), where).toEqual(plain);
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
