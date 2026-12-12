// THE EDGES OF A LANE'S AND A BOLT LINE'S PARTS (src/sim/boss/role.ts: bandOn, laneTold, boltOn, boltTold,
// flownPart), found by the sweep the lead asked for (br176 of Dec 10, 2026, 3:28 PM MT: "a sweep of small
// changes over your own src against its fast tests: name each change no test catches and write the missing
// test, tests alone").
//
// The sweep: every small change of one sign of role.ts from bandOn to laneBox, one at a time, against the
// fast tests that read role.ts. Six of eighty-four stood with every fast test green. Five are held here; the
// sixth (boltOn, `deep >= wide` read as `deep > wide`) changes nothing: at a part exactly as long as the line
// is wide both branches give the one circle (named in the record, work/reports/boss_roles_builder.md).
//
// What is held:
//   1. A LANE OF NO LENGTH has a bearing all the same, the one role.ts names (along x): its band, and the
//      lane as told, is the line across it at its one point, half the lane's width to each side, with no
//      width of its own, every figure a number (the change: 0 / 0, no number, in the box that is hashed);
//   2. A BOLT LINE OF NO LENGTH likewise: the capsule across it at its one point, with no radius;
//   3. A PART OF A BOLT LINE SHORTER THAN THE LINE IS WIDE (ENEMIES-bosses.md l.156, "a shot covers its whole
//      line"; GAME-PLAN-settings.md l.146, "A Bolt line's footprint is the path swept by the shot's disk"; the
//      role's PICK at boltOn: "a shorter part lies across the line with half its length as its radius"): the
//      capsule lies across the line, reaches the line's half width to each side and half the part's length
//      before and behind its middle (the change: a disc of the part's length alone, so that a shot's first
//      and last ticks hurt less than the line's width);
//   4. the same of a shot's first tick (flownPart from the line's start).
// Every figure here is a figure of the test (a lane of its own on a slant whose unit is whole in tenths); no
// number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { bandOn, boltOn, boltTold, flownPart, laneTold } from '../../../src/sim/boss/role';
import type { LaneLine } from '../../../src/sim/boss/role';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT; none stands on vitest's own). No number of the game.
 */
const PURE_MS = 60_000;
vi.setConfig({ testTimeout: PURE_MS });

/** A length under which two lengths are one to this file's reading: a slack of the test. */
const HAIR = 1e-9;
const NONE = 0;
const TWICE = 2;
/** The test's own lane: from a place of its own, six to the side and eight up, ten long (a unit whole in tenths). */
const START = { x: 3, y: -2 };
const RUN = { x: 6, y: 8 };
const LONG = 10;
const UNIT = { x: RUN.x / LONG, y: RUN.y / LONG };
const LANE: LaneLine = { x0: START.x, y0: START.y, x1: START.x + RUN.x, y1: START.y + RUN.y, length: LONG };
/** A lane of no length, at the same start. */
const POINT: LaneLine = { x0: START.x, y0: START.y, x1: START.x, y1: START.y, length: NONE };
/** The test's own width of a lane or a line. */
const WIDE = 2;
const HALF = WIDE / TWICE;
/** A part's two ends along the test's lane, shorter than the lane is wide. */
const BACK = 4;
const FRONT = 5;

const numbers = (shape: object): boolean => Object.values(shape).every((v) => typeof v !== 'number' || Number.isFinite(v));
const far = (ax: number, ay: number, bx: number, by: number): number => Math.sqrt((ax - bx) ** TWICE + (ay - by) ** TWICE);

describe('the edges of a lane\'s and a Bolt line\'s parts (role.ts, bandOn and boltOn; ENEMIES-bosses.md l.155, l.156; GAME-PLAN-settings.md l.146)', () => {
  it('1. a lane of no length: its band and the lane as told are the line across its point, along x by the role\'s word, with no width, every figure a number', () => {
    for (const box of [bandOn(POINT, WIDE, NONE, NONE), bandOn(POINT, WIDE, -WIDE, WIDE), laneTold(POINT, WIDE)]) {
      expect(numbers(box), JSON.stringify(box)).toBe(true);
      expect(box.kind).toBe('box');
      expect(far(box.x, box.y, START.x, START.y), 'its middle is the lane\'s one point').toBeLessThan(HAIR);
      expect(Math.abs(box.hx), 'across a lane that lies along x').toBeLessThan(HAIR);
      expect(Math.abs(Math.abs(box.hy) - HALF), 'half the lane\'s width to each side').toBeLessThan(HAIR);
      expect(box.w, 'no width of its own').toBe(NONE);
    }
  });

  it('2. a Bolt line of no length: the capsule across its point, along x by the role\'s word, with no radius, every figure a number', () => {
    for (const shape of [boltOn(POINT, WIDE, NONE, NONE), boltTold(POINT, WIDE), flownPart(POINT, WIDE, NONE, NONE)]) {
      expect(numbers(shape), JSON.stringify(shape)).toBe(true);
      if (shape.kind !== 'capsule') throw new Error(`a Bolt line's part is a capsule, not a ${shape.kind}`);
      expect(shape.r, 'no radius').toBe(NONE);
      expect(far((shape.x0 + shape.x1) / TWICE, (shape.y0 + shape.y1) / TWICE, START.x, START.y), 'its middle is the line\'s one point').toBeLessThan(HAIR);
      expect(Math.abs(shape.x1 - shape.x0), 'across a line that lies along x').toBeLessThan(HAIR);
      expect(Math.abs(Math.abs(shape.y1 - shape.y0) - WIDE), 'the line\'s width from end to end').toBeLessThan(HAIR);
    }
  });

  /** A capsule's reach: its middle's place along the lane, half its length along it, and its reach to a side of it. */
  const reachOf = (shape: ReturnType<typeof boltOn>) => {
    if (shape.kind !== 'capsule') throw new Error(`a Bolt line's part is a capsule, not a ${shape.kind}`);
    const along = (x: number, y: number): number => (x - LANE.x0) * UNIT.x + (y - LANE.y0) * UNIT.y;
    const aside = (x: number, y: number): number => (y - LANE.y0) * UNIT.x - (x - LANE.x0) * UNIT.y;
    const a0 = along(shape.x0, shape.y0);
    const a1 = along(shape.x1, shape.y1);
    const b0 = aside(shape.x0, shape.y0);
    const b1 = aside(shape.x1, shape.y1);
    return { back: Math.min(a0, a1) - shape.r, front: Math.max(a0, a1) + shape.r, left: Math.min(b0, b1) - shape.r, right: Math.max(b0, b1) + shape.r, r: shape.r, skew: Math.abs(a1 - a0) };
  };

  it('3. a part of a Bolt line shorter than the line is wide: it lies across the line, the line\'s half width to each side, the part\'s two ends before and behind', () => {
    expect(FRONT - BACK, 'the part is shorter than the line is wide').toBeLessThan(WIDE);
    const reach = reachOf(boltOn(LANE, WIDE, BACK, FRONT));
    expect(Math.abs(reach.r - (FRONT - BACK) / TWICE), 'half the part\'s length as its radius').toBeLessThan(HAIR);
    expect(reach.skew, 'across the line').toBeLessThan(HAIR);
    expect(Math.abs(reach.back - BACK), 'its back on the part\'s back').toBeLessThan(HAIR);
    expect(Math.abs(reach.front - FRONT), 'its front on the part\'s front').toBeLessThan(HAIR);
    expect(Math.abs(reach.left + HALF), 'the line\'s half width to the one side').toBeLessThan(HAIR);
    expect(Math.abs(reach.right - HALF), 'the line\'s half width to the other').toBeLessThan(HAIR);
  });

  it('4. a shot\'s first tick on its line (flownPart from the start, nothing flown): as wide as its line, from the line\'s start to half its width on', () => {
    const reach = reachOf(flownPart(LANE, WIDE, NONE, NONE));
    expect(Math.abs(reach.back - NONE), 'nothing of it behind the line\'s start').toBeLessThan(HAIR);
    expect(Math.abs(reach.front - HALF), 'half its width before it').toBeLessThan(HAIR);
    expect(Math.abs(reach.left + HALF), 'the line\'s half width to the one side').toBeLessThan(HAIR);
    expect(Math.abs(reach.right - HALF), 'the line\'s half width to the other').toBeLessThan(HAIR);
  });
});
