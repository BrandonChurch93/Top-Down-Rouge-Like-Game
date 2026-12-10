// THE STAMPEDE'S LANE IN ITS TELL IS THE RECTANGLE OF ITS MARK (row O778, its last stand-in; lent to the
// weapons' helper by the enemies' builder with his yes, Dec 10, 2026, 9:58 AM MT: "the hazard's shape is the
// same rectangle as its mark, corner to corner, drawn in at a wall as today").
// THE PLAN: game-plan/ENEMIES-behaviours.md l.117 (the lane a rectangle, "straight from entry edge to the
// opposite edge"); the contract's BoxShape (src/sim/contract/types.ts: "a lane as the plan draws it; a
// capsule's ends are round").
// AS MAIN 57b00891 STOOD (src/sim/director/index.ts l.793): the hazard of the warning was a capsule, its
// mark the box of the same two ends and half width. The capsule holds that box whole and reaches round past
// each end by its half width: a place past the lane's end, inside the round cap, read as the lane's on the
// hazard and lay outside the rectangle the mark shows.
// HELD HERE:
//  - on an Open Field the hazard of a stampede's warning is a box; it is its mark's box, number by number; its
//    half width is half of stampede_lane_wide_L; its long side lies along the bearing the event drew; its
//    middle line goes through the place the rider stood at the warning;
//  - a place in each of its four corners is the lane's, and a place past either end, nearer to that end than
//    the lane's half width, is not (the round cap that is gone);
//  - beside a wall the box is drawn in as the lane was: no corner of it lies past the wall, and it is its
//    mark's box still.
// A box is read by its numbers with toBeCloseTo (toEqual splits +0 from -0). Every number is the data's or
// the state's; none is typed.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { bodyInBox } from '../../../src/sim/contract/index';
import type { Bounds, BoxShape, Hazard, State } from '../../../src/sim/contract/index';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

/** How near to a corner, and how far past an end, a place is asked: parts of the lane's half width, counts of this test's own. */
const PARTS = 4;
/** The seeds tried beside a wall (a turn at a wall may wait for a bearing that fits): a count of this test's own. */
const SEEDS = 12;
/** The rounding of a sum of floats, no number of the game. */
const ROUND = 1e-9;
const HALF_WIDE = proseNumber('stampede_lane_wide_L') / 2;
const BRIDGE = settingNumber('bridge_width_L') / 2;
const RIDER_R = settingNumber('rider_body_radius_L');

interface Own { next: Record<string, number>; pending: { kind: string; angle: number; x: number; y: number; at: number; marks: number[] }[] }
const ownOf = (state: State): Own => state.director.own as unknown as Own;

interface Told { lane: Hazard; angle: number; at: { x: number; y: number } }
/**
 * A bed one step in on which only the stampede is due, now; ridden until its warning stands, or for the
 * seconds of the warning and one more. The lane's hazard as it was laid (a copy), the bearing drawn and the
 * place the lane goes through; null where no warning came (beside a wall, a bearing that does not fit).
 */
function told(seed: number, walls?: (bed: Bed) => Bounds): Told | null {
  const bed = makeBed({ seed });
  bed.steps(1);
  const own = ownOf(bed.state);
  const never = bed.sim.data.level(bed.state.meta.start.level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
  if (walls) bed.state.field.bounds = walls(bed);
  own.next['stampede'] = bed.state.clock.wave / bed.sim.data.stepHz;
  const limit = bed.sim.data.stepHz * (1 + Math.ceil(settingNumber('ev_stampede_warn_s')));
  for (let i = 0; i < limit; i++) {
    bed.steps(1);
    const p = own.pending.find((x) => x.kind === 'stampede');
    if (!p) continue;
    const lane = bed.state.hazards.find((h) => p.marks.includes(h.id));
    if (!lane) continue;
    return { lane: JSON.parse(JSON.stringify(lane)) as Hazard, angle: p.angle, at: { x: p.x, y: p.y } };
  }
  return null;
}

/** The box of a lane's hazard; the test fails by name where it is none. */
function boxOf(lane: Hazard): BoxShape {
  expect(lane.shape.kind, 'the shape of the stampede\'s lane').toBe('box');
  if (lane.shape.kind !== 'box') throw new Error(`the stampede's lane is a ${lane.shape.kind}, no box`);
  return lane.shape;
}
/** The unit vector along a box's long side, and the one across it. */
function axes(box: BoxShape): { along: { x: number; y: number }; across: { x: number; y: number }; half: number } {
  const half = Math.sqrt(box.hx * box.hx + box.hy * box.hy);
  return { along: { x: box.hx / half, y: box.hy / half }, across: { x: (0 - box.hy) / half, y: box.hx / half }, half };
}
/** A box and its mark's box, number by number. */
function sameAsMark(lane: Hazard, box: BoxShape): void {
  expect(lane.mark?.kind).toBe('stampede');
  const mark = lane.mark!.shape as BoxShape;
  expect(mark.kind).toBe('box');
  for (const k of ['x', 'y', 'hx', 'hy', 'w'] as const) expect(box[k], k).toBeCloseTo(mark[k]);
}

describe('O778: the stampede\'s lane in its tell is its mark\'s rectangle, on an Open Field', () => {
  it('the hazard is a box, its mark\'s own, as wide as stampede_lane_wide_L, along the bearing drawn, through the place the rider stood', () => {
    const t = told(1)!;
    expect(t).not.toBeNull();
    const box = boxOf(t.lane);
    sameAsMark(t.lane, box);
    expect(box.w).toBeCloseTo(HALF_WIDE);
    const { along, across, half } = axes(box);
    expect(half).toBeGreaterThan(box.w);
    // Along the bearing, either way round.
    expect(Math.abs(along.x * Math.cos(t.angle) + along.y * Math.sin(t.angle))).toBeCloseTo(1);
    // The middle line goes through the place of the warning.
    expect((t.at.x - box.x) * across.x + (t.at.y - box.y) * across.y).toBeCloseTo(0);
    // It never hurts: a mark of a warning alone.
    expect(t.lane.raw).toBe(0);
    expect(t.lane.endAt).toBe(t.lane.liveAt);
  }, RIDE_LIMIT_MS);

  it('a place in each corner of the rectangle is the lane\'s; a place past either end, nearer than the half width, is not', () => {
    const t = told(1)!;
    const box = boxOf(t.lane);
    const { along, across, half } = axes(box);
    const hair = box.w / PARTS;
    for (const end of [1, 0 - 1]) {
      for (const side of [1, 0 - 1]) {
        const x = box.x + end * along.x * (half - hair) + side * across.x * (box.w - hair);
        const y = box.y + end * along.y * (half - hair) + side * across.y * (box.w - hair);
        expect(bodyInBox(box, x, y, 0), `the corner ${end}, ${side}`).toBe(true);
      }
      // Past the end on the middle line, inside what was the capsule's round cap.
      const px = box.x + end * along.x * (half + hair);
      const py = box.y + end * along.y * (half + hair);
      expect(bodyInBox(box, px, py, 0), `past the end ${end}`).toBe(false);
    }
  }, RIDE_LIMIT_MS);
});

describe('O778: beside a wall the rectangle is drawn in as the lane was', () => {
  it('a Bridge\'s south parapet at the rider\'s side: the hazard is a box, its mark\'s own, and no corner of it lies past a wall', () => {
    let warned = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const walls: Bounds[] = [];
      const t = told(seed, (bed) => {
        const rider = bed.state.rider.pos;
        walls.push({ x0: null, y0: rider.y + RIDER_R - BRIDGE - BRIDGE, x1: null, y1: rider.y + RIDER_R });
        return walls[0]!;
      });
      if (t === null) continue;
      const b = walls[0]!;
      warned += 1;
      const box = boxOf(t.lane);
      sameAsMark(t.lane, box);
      expect(box.w).toBeCloseTo(HALF_WIDE);
      const { along, across, half } = axes(box);
      for (const end of [1, 0 - 1]) for (const side of [1, 0 - 1]) {
        const y = box.y + end * along.y * half + side * across.y * box.w;
        expect(y, `seed ${seed}`).toBeLessThanOrEqual(b.y1! + ROUND);
        expect(y, `seed ${seed}`).toBeGreaterThanOrEqual(b.y0! - ROUND);
      }
    }
    expect(warned).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);
});
