// THE PAGE TELLS A WHOLE DIRECTION FOR THE POINTER AND THE RIGHT STICK (kit/addenda/036-forward-weapons-strike-
// the-way-he-rides.md, rule 5: "the told facing becomes a direction (the pointer's bearing from the knight, the
// right stick's own bearing), as the plan's words \"sets the facing\" ask, by the contract's builder, the app's
// builder and the rider's"; game-plan/GAME-PLAN-systems.md l.93; the keeper's row O4436; the lead's pr472 and
// pr475 of Dec 16, 2026: the page's half of that row comes first, and the second thumb of addendum 064 stands
// on it). The rules hold the direction since T51 (src/sim/contract/inputs.ts, the input `face`: beside its side
// a bearing `x`, `y`, whole numbers on the grid of STEER_GRID, y down the screen; "A bearing with no side tells
// nothing"; src/sim/contract/state.ts `setFaceTold`, `wayForward`; tests/sim/loop/face-dir.test.ts). The page
// told a side alone (tests/app/face.test.ts holds the side, and is not turned by this file).
// Held here: the bearing the page makes of a pointer and of a stick, which of the two it tells, that it is
// brought to the nearest whole number of the grid, that it never lies on the other side than the side told
// with it, and that the app sends it beside the side when either changes, so that the way forward of the
// rules is that direction.
// NOT held here: the one line of src/app/game.ts (`tellFace`) that hands the bearing to the core; it rides a
// page and is read, not tested.
// No number of the game is typed: the grid is the contract's, the dead zone the data's; the places and leans
// are lengths of the test.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID, levelId, wayForward } from '../../src/sim/contract/index';
import type { Core } from '../../src/app/core';
import * as face from '../../src/app/inputs/face';
import type { FaceFacts } from '../../src/app/inputs/face';
import { SEED, makeCore, quietField } from './helpers';

/** A test that rides the real loop: its own limit (the three rules: at least 240,000 ms). */
const RIDES_LOOP_MS = 240_000;
const DEAD = settingNumber('gamepad_deadzone');
/** A place of the knight on the ground and a reach from it: any; lengths of the test, not of the game. */
const MOUNT = { x: DEAD, y: -DEAD };
const REACH = 1 + DEAD;
/** The parts of a lean of three to four: a whole triangle, so the bearing on the grid is whole too. */
const [THREE, FOUR, FIVE] = [3, 4, 5];
const ACROSS = (STEER_GRID * THREE) / FIVE;
const ALONG = (STEER_GRID * FOUR) / FIVE;
/** How near the rules' direction is asked: the places of toBeCloseTo. */
const NEAR = 9;

/** A bearing on the grid as the page is to make it (src/app/inputs/face.ts `faceBearing`, new with the cure). */
interface Bearing { x: number; y: number }
const bearing = (f: FaceFacts): Bearing | undefined => {
  const make = (face as unknown as { faceBearing?: (f: FaceFacts) => Bearing | undefined }).faceBearing;
  expect(typeof make, 'src/app/inputs/face.ts exports faceBearing').toBe('function');
  return make!(f);
};
/** The core's word with the bearing beside the side (src/app/core.ts `face`, two words more with the cure). */
const tell = (core: Core, side?: 1 | -1, x?: number, y?: number): void => (core.face as unknown as (side?: 1 | -1, x?: number, y?: number) => void)(side, x, y);

/** A ride on a field with no foe, at the first level of the data. */
function riding(): Core {
  const core = makeCore('wide', SEED, quietField);
  const land = core.data.tables.levels[0]!;
  core.rideAt(levelId({ land: land.number, level: land.levels[0]!.level }));
  return core;
}
const faces = (core: Core) => core.replay()!.inputs.flatMap((e) => (e.type === 'face' ? [e] : [])).map((e) => {
  const { tick: _tick, ...body } = e;
  return body;
});
const at = (dx: number, dy: number) => ({ x: MOUNT.x + dx * REACH, y: MOUNT.y + dy * REACH });
const off = { stickOn: false, aim: null, mouseOn: false, pointer: null, mount: MOUNT } as const;

describe('the test\'s own triangle (a made case, green before the cure)', () => {
  it('three and four of five are whole on the grid: the grid divides by five', () => {
    expect(Number.isInteger(ACROSS)).toBe(true);
    expect(Number.isInteger(ALONG)).toBe(true);
  });
});

describe('036 rule 5, the pointer: its bearing from the knight on the ground, on the grid of the steer', () => {
  it('level right and level left: the whole grid across, nothing along; at any distance the same', () => {
    expect(bearing({ ...off, mouseOn: true, pointer: at(1, 0) })).toEqual({ x: STEER_GRID, y: 0 });
    expect(bearing({ ...off, mouseOn: true, pointer: at(-1, 0) })).toEqual({ x: -STEER_GRID, y: 0 });
    expect(bearing({ ...off, mouseOn: true, pointer: at(FIVE, 0) })).toEqual({ x: STEER_GRID, y: 0 });
  });
  it('between the sides: three across and four down the screen is that direction, of the grid\'s length', () => {
    expect(bearing({ ...off, mouseOn: true, pointer: at(THREE, FOUR) })).toEqual({ x: ACROSS, y: ALONG });
    expect(bearing({ ...off, mouseOn: true, pointer: at(-THREE, -FOUR) })).toEqual({ x: -ACROSS, y: -ALONG });
  });
  it('straight over or under him: the bearing is straight up or down beside the side that stood; none where no side stood', () => {
    expect(bearing({ ...off, mouseOn: true, pointer: at(0, -1), was: 1 })).toEqual({ x: 0, y: -STEER_GRID });
    expect(bearing({ ...off, mouseOn: true, pointer: at(0, 1), was: -1 })).toEqual({ x: 0, y: STEER_GRID });
    expect(bearing({ ...off, mouseOn: true, pointer: at(0, -1) })).toBeUndefined();
  });
  it('a bearing that is not whole on the grid is brought to the nearest whole number, each part by itself', () => {
    const half = Math.round(STEER_GRID * Math.SQRT1_2);
    expect(bearing({ ...off, mouseOn: true, pointer: at(1, 1) })).toEqual({ x: half, y: half });
    expect(bearing({ ...off, mouseOn: true, pointer: at(-1, 1) })).toEqual({ x: -half, y: half });
    expect(bearing({ ...off, stickOn: true, aim: { x: 1, y: -1 } })).toEqual({ x: half, y: -half });
    // A part past the half: one to three, where the nearest whole number and a cutting off are not the same.
    const root = Math.sqrt(1 + THREE * THREE);
    const [one, three] = [Math.round(STEER_GRID / root), Math.round((STEER_GRID * THREE) / root)];
    expect(three).toBeGreaterThan(Math.trunc((STEER_GRID * THREE) / root));
    expect(bearing({ ...off, mouseOn: true, pointer: at(1, THREE) })).toEqual({ x: one, y: three });
    expect(bearing({ ...off, stickOn: true, aim: { x: -1 / FIVE, y: -THREE / FIVE } })).toEqual({ x: -one, y: -three });
  });
  it('no pointer in the window, or the option off: none', () => {
    expect(bearing({ ...off, mouseOn: true, pointer: null, was: 1 })).toBeUndefined();
    expect(bearing({ ...off, mouseOn: false, pointer: at(1, 0), was: 1 })).toBeUndefined();
  });
});

describe('036 rule 5, the right stick: its own bearing, whatever the strength of its lean', () => {
  it('a lean of any strength past the dead zone tells its direction at the grid\'s length', () => {
    expect(bearing({ ...off, stickOn: true, aim: { x: 1, y: 0 } })).toEqual({ x: STEER_GRID, y: 0 });
    expect(bearing({ ...off, stickOn: true, aim: { x: THREE / FIVE / FIVE, y: FOUR / FIVE / FIVE } })).toEqual({ x: ACROSS, y: ALONG });
    expect(bearing({ ...off, stickOn: true, aim: { x: 0, y: -1 }, was: -1 })).toEqual({ x: 0, y: -STEER_GRID });
  });
  it('let go, no controller, or the option off: none', () => {
    expect(bearing({ ...off, stickOn: true, aim: { x: 0, y: 0 }, was: 1 })).toBeUndefined();
    expect(bearing({ ...off, stickOn: true, aim: null, was: 1 })).toBeUndefined();
    expect(bearing({ ...off, stickOn: false, aim: { x: 1, y: 0 }, was: 1 })).toBeUndefined();
  });
  it('both options on: the stick\'s bearing while it leans, the pointer\'s when it is let go (the side\'s own pick)', () => {
    expect(bearing({ ...off, stickOn: true, aim: { x: -1, y: 0 }, mouseOn: true, pointer: at(THREE, FOUR) })).toEqual({ x: -STEER_GRID, y: 0 });
    expect(bearing({ ...off, stickOn: true, aim: { x: 0, y: 0 }, mouseOn: true, pointer: at(THREE, FOUR) })).toEqual({ x: ACROSS, y: ALONG });
  });
});

describe('036 rule 5, the pointer and the stick alike: the bearing never lies on the other side than the side told with it', () => {
  it('a bearing with a part across lies on the side told with it', () => {
    for (const f of [{ ...off, mouseOn: true, pointer: at(THREE, FOUR) }, { ...off, mouseOn: true, pointer: at(-FOUR, THREE) }, { ...off, stickOn: true, aim: { x: -1, y: 1 } }]) {
      const side = face.faceTold(f)!;
      expect(Math.sign(bearing(f)!.x)).toBe(side);
    }
  });
  it('straight between the two: nothing across, beside the side that stood', () => {
    for (const f of [{ ...off, mouseOn: true, pointer: at(0, 1), was: -1 as const }, { ...off, stickOn: true, aim: { x: 0, y: -1 }, was: 1 as const }]) {
      expect(face.faceTold(f)).toBe(f.was);
      expect(bearing(f)!.x).toBe(0);
    }
  });
  it('a hair to one side, less than half a part of the grid: nothing across (nought, not less than nought), beside that side', () => {
    const hair = { ...off, mouseOn: true, pointer: at(-1, -FOUR * STEER_GRID) };
    expect(face.faceTold(hair)).toBe(-1);
    expect(bearing(hair)).toEqual({ x: 0, y: -STEER_GRID });
  });
});

describe('036 rule 5: the app sends the bearing beside the side, when either changes', () => {
  it('a side told with a bearing goes in once, and the way forward of the rules is that direction', () => {
    const core = riding();
    core.step();
    tell(core, 1, ACROSS, ALONG);
    core.step();
    for (let n = 0; n < core.data.stepHz; n++) { tell(core, 1, ACROSS, ALONG); core.step(); }
    expect(faces(core)).toStrictEqual([{ type: 'face', side: 1, x: ACROSS, y: ALONG }]);
    const rider = core.state()!.rider;
    expect(rider.faceTold).toBe(1);
    expect(rider.faceToldDir!.x).toBeCloseTo(THREE / FIVE, NEAR);
    expect(rider.faceToldDir!.y).toBeCloseTo(FOUR / FIVE, NEAR);
    expect(wayForward(core.state()!)).toEqual({ x: rider.faceToldDir!.x, y: rider.faceToldDir!.y });
  }, RIDES_LOOP_MS);

  it('the same side with another bearing is sent anew; taken away, the bearing goes with the side', () => {
    const core = riding();
    core.step();
    tell(core, 1, ACROSS, ALONG);
    core.step();
    tell(core, 1, 0, -STEER_GRID);
    core.step();
    expect(core.state()!.rider.faceToldDir).toEqual({ x: 0, y: -1 });
    tell(core, 1, 0, -STEER_GRID);
    core.step();
    tell(core);
    core.step();
    expect('faceTold' in core.state()!.rider).toBe(false);
    expect('faceToldDir' in core.state()!.rider).toBe(false);
    expect(faces(core)).toStrictEqual([{ type: 'face', side: 1, x: ACROSS, y: ALONG }, { type: 'face', side: 1, x: 0, y: -STEER_GRID }, { type: 'face' }]);
  }, RIDES_LOOP_MS);

  it('the other side with the same bearing is sent anew', () => {
    const core = riding();
    core.step();
    tell(core, 1, 0, -STEER_GRID);
    core.step();
    tell(core, -1, 0, -STEER_GRID);
    core.step();
    expect(core.state()!.rider.faceTold).toBe(-1);
    expect(core.state()!.rider.faceToldDir).toEqual({ x: 0, y: -1 });
    expect(faces(core)).toStrictEqual([{ type: 'face', side: 1, x: 0, y: -STEER_GRID }, { type: 'face', side: -1, x: 0, y: -STEER_GRID }]);
  }, RIDES_LOOP_MS);

  it('a part that is no finite number: the side goes in alone, once (the door of the core asks what the contract asks; green before the cure)', () => {
    const core = riding();
    core.step();
    for (const [x, y] of [[Number.NaN, ALONG], [ACROSS, Number.POSITIVE_INFINITY], [Number.NaN, Number.NaN]] as const) {
      tell(core, 1, x, y);
      core.step();
      tell(core, 1, x, y);
      core.step();
    }
    expect(faces(core)).toStrictEqual([{ type: 'face', side: 1 }]);
    expect(core.state()!.rider.faceTold).toBe(1);
    expect('faceToldDir' in core.state()!.rider).toBe(false);
  }, RIDES_LOOP_MS);

  it('the guard: a side told with no bearing goes in as it did, a side alone', () => {
    const core = riding();
    core.step();
    tell(core, -1);
    core.step();
    expect(faces(core)).toStrictEqual([{ type: 'face', side: -1 }]);
    expect('faceToldDir' in core.state()!.rider).toBe(false);
  }, RIDES_LOOP_MS);
});
