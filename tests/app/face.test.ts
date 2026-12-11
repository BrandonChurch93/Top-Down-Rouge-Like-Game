// The facing side the player tells (game-plan/GAME-PLAN-systems.md l.93, D4: "on a computer or controller, the
// mouse or right stick sets the facing for forward weapons only ... When the right stick is let go, facing
// follows the riding direction again"; GAME-PLAN-settings.md l.49 `mouse_control_mode` = `face`, l.51
// `right_stick_facing`, l.279; BALANCE-feel.md l.281 "radial scaled dead zone gamepad_deadzone ... on both
// sticks", l.282 "In `face` mode, keyboard or stick steers while the pointer sets Facing-weapon aim").
// The contract's word (R101, src/sim/contract/inputs.ts): the input `face`, side 1 right and -1 left, logged
// when it changes as `steer`; no side takes the told side away; the page sends it only while one of the two
// options is on. Which side a pointer or a stick tells is the page's: held here.
// No number of the game is typed: the dead zone is the data's, the words of the settings are their rows'.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID, hashState, levelId } from '../../src/sim/contract/index';
import type { Core } from '../../src/app/core';
import { MOUSE_FACE, STICK_FACE, faceOfPointer, faceOfStick, faceTold } from '../../src/app/inputs/face';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { MOUSE_MODE, MOUSE_STEER } from '../../src/app/inputs/mouse';
import { flagWords, settingRow } from '../../src/ui/settings-rows';
import { SEED, makeCore, quietField } from './helpers';

/** A test that rides the real loop: its own limit (the three rules: at least 240,000 ms). */
const RIDES_LOOP_MS = 240_000;
const HALF = 2;
const DEAD = settingNumber('gamepad_deadzone');
/** A place of the knight on the ground and a reach from it: any; lengths of the test, not of the game. */
const MOUNT = { x: DEAD, y: -DEAD };
const REACH = 1 + DEAD;

/** A controller with its two sticks leaning. */
const pad = (left: [number, number], right: [number, number]): PadLike => {
  const most = Math.max(...Object.values(PAD));
  const axes: number[] = [];
  axes[PAD_AXES.leftX] = left[0];
  axes[PAD_AXES.leftY] = left[1];
  axes[PAD_AXES.rightX] = right[0];
  axes[PAD_AXES.rightY] = right[1];
  return { connected: true, axes, buttons: Array.from({ length: most + 1 }, () => ({ pressed: false })) };
};

/** A ride on a field with no foe, at the first level of the data. */
function riding(): Core {
  const core = makeCore('wide', SEED, quietField);
  const land = core.data.tables.levels[0]!;
  core.rideAt(levelId({ land: land.number, level: land.levels[0]!.level }));
  return core;
}
const faces = (core: Core) => core.replay()!.inputs.flatMap((e) => (e.type === 'face' ? [e] : []));

describe('the words of the two options are the settings\' own', () => {
  it('Mouse control has the choice Face beside Steer, and Right-stick facing is a flag', () => {
    const mode = settingRow(MOUSE_MODE)!;
    expect(mode.kind).toBe('choice');
    if (mode.kind !== 'choice') return;
    expect(mode.choices).toContain(MOUSE_FACE);
    expect(mode.choices).toContain(MOUSE_STEER);
    expect(MOUSE_FACE).not.toBe(MOUSE_STEER);
    expect(mode.default).not.toBe(MOUSE_FACE);
    const stick = settingRow(STICK_FACE)!;
    expect(stick.kind).toBe('choice');
    if (stick.kind !== 'choice') return;
    expect(stick.flag).toBe(true);
    // Off by default (D4).
    expect(String(stick.default)).toBe(flagWords()[1]);
  });
});

describe('the side a pointer tells: the side of the knight it lies on, on the ground', () => {
  it('right of him 1, left of him -1, at any height and any distance', () => {
    for (const dy of [0, REACH, -REACH]) {
      for (const dx of [Number.EPSILON, DEAD, REACH, REACH / Number.EPSILON]) {
        expect(faceOfPointer({ x: MOUNT.x + dx, y: MOUNT.y + dy }, MOUNT)).toBe(1);
        expect(faceOfPointer({ x: MOUNT.x - dx, y: MOUNT.y + dy }, MOUNT)).toBe(-1);
        // The side that stood changes nothing where the pointer has a side.
        expect(faceOfPointer({ x: MOUNT.x + dx, y: MOUNT.y + dy }, MOUNT, -1)).toBe(1);
        expect(faceOfPointer({ x: MOUNT.x - dx, y: MOUNT.y + dy }, MOUNT, 1)).toBe(-1);
      }
    }
  });
  it('straight over or under him it tells the side that stood, and none where none stood', () => {
    for (const dy of [0, REACH, -REACH]) {
      const p = { x: MOUNT.x, y: MOUNT.y + dy };
      expect(faceOfPointer(p, MOUNT, 1)).toBe(1);
      expect(faceOfPointer(p, MOUNT, -1)).toBe(-1);
      expect(faceOfPointer(p, MOUNT)).toBeUndefined();
    }
  });
});

describe('the side the right stick tells: past the controller\'s dead zone, the side it leans to', () => {
  it('the reader gives the right stick beside the left one: nothing inside the dead zone (radial), the lean past it', () => {
    const reader = new PadReader();
    // Inside, on every way: the length is what counts, not one axis.
    for (const [x, y] of [[DEAD / HALF, 0], [0, -DEAD / HALF], [DEAD * Math.SQRT1_2 * Math.SQRT1_2, DEAD * Math.SQRT1_2 * Math.SQRT1_2]] as const) {
      expect(reader.read(pad([0, 0], [x, y]), true, false).aim).toEqual({ x: 0, y: 0 });
    }
    const out = reader.read(pad([0, 0], [-REACH / HALF, DEAD]), true, false);
    // Both sticks by the one rule (row O3153, clause (f)): the aim is what the left stick steers of the same lean.
    const same = new PadReader().read(pad([-REACH / HALF, DEAD], [0, 0]), true, false).steer;
    expect(out.aim).toEqual({ x: same.x / STEER_GRID, y: same.y / STEER_GRID });
    expect(Math.sign(out.aim.x)).toBe(-1);
    expect(Math.sign(out.aim.y)).toBe(1);
    // The right stick steers nothing, and the left one aims nothing.
    expect(out.steer).toEqual({ x: 0, y: 0 });
    const left = reader.read(pad([1, 0], [0, 0]), true, false);
    expect(left.aim).toEqual({ x: 0, y: 0 });
    expect(left.steer.x).toBeGreaterThan(0);
    // A controller with no right stick at all aims nothing.
    expect(reader.read({ connected: true, axes: [0, 0], buttons: [] }, true, false).aim).toEqual({ x: 0, y: 0 });
  });
  it('let go it tells none; leaning it tells the side of its lean; straight up or down the side that stood', () => {
    expect(faceOfStick({ x: 0, y: 0 })).toBeUndefined();
    expect(faceOfStick({ x: 0, y: 0 }, 1)).toBeUndefined();
    expect(faceOfStick({ x: REACH / HALF, y: 0 })).toBe(1);
    expect(faceOfStick({ x: -DEAD, y: 1 }, 1)).toBe(-1);
    expect(faceOfStick({ x: 0, y: -1 }, -1)).toBe(-1);
    expect(faceOfStick({ x: 0, y: 1 }, 1)).toBe(1);
    expect(faceOfStick({ x: 0, y: 1 })).toBeUndefined();
  });
});

describe('what the page tells of the two: only while an option is on', () => {
  const right = { x: MOUNT.x + REACH, y: MOUNT.y };
  const leftAim = { x: -1, y: 0 };
  it('both options off: none, whatever the pointer and the stick do', () => {
    expect(faceTold({ stickOn: false, aim: leftAim, mouseOn: false, pointer: right, mount: MOUNT })).toBeUndefined();
    expect(faceTold({ stickOn: false, aim: leftAim, mouseOn: false, pointer: right, mount: MOUNT, was: 1 })).toBeUndefined();
  });
  it('Mouse control at Face: the pointer\'s side; no pointer in the window, none', () => {
    expect(faceTold({ stickOn: false, aim: leftAim, mouseOn: true, pointer: right, mount: MOUNT })).toBe(1);
    expect(faceTold({ stickOn: false, aim: null, mouseOn: true, pointer: null, mount: MOUNT, was: 1 })).toBeUndefined();
  });
  it('Right-stick facing on: the stick\'s side; let go, or no controller, none', () => {
    expect(faceTold({ stickOn: true, aim: leftAim, mouseOn: false, pointer: right, mount: MOUNT })).toBe(-1);
    expect(faceTold({ stickOn: true, aim: { x: 0, y: 0 }, mouseOn: false, pointer: right, mount: MOUNT, was: -1 })).toBeUndefined();
    expect(faceTold({ stickOn: true, aim: null, mouseOn: false, pointer: right, mount: MOUNT, was: -1 })).toBeUndefined();
  });
  it('both on: the stick while it leans, the pointer when it is let go', () => {
    expect(faceTold({ stickOn: true, aim: leftAim, mouseOn: true, pointer: right, mount: MOUNT })).toBe(-1);
    expect(faceTold({ stickOn: true, aim: { x: 0, y: 0 }, mouseOn: true, pointer: right, mount: MOUNT, was: -1 })).toBe(1);
  });
});

describe('the app sends the side as the input `face`, when it changes', () => {
  it('a ride that is told none holds no such input and no told side', () => {
    const core = riding();
    for (let n = 0; n < core.data.stepHz; n++) core.step();
    expect(faces(core)).toEqual([]);
    expect('faceTold' in core.state()!.rider).toBe(false);
  }, RIDES_LOOP_MS);

  it('a side told goes in at the next step, once; another side once; taken away with no side; the rules hold what stands', () => {
    const core = riding();
    core.step();
    core.face(1);
    core.step();
    const at = core.state()!.clock.tick;
    expect(core.state()!.rider.faceTold).toBe(1);
    for (let n = 0; n < core.data.stepHz; n++) { core.face(1); core.step(); }
    expect(faces(core).map(({ tick: _t, ...body }) => body)).toEqual([{ type: 'face', side: 1 }]);
    expect(faces(core)[0]!.tick).toBeLessThan(at);
    core.face(-1);
    core.step();
    expect(core.state()!.rider.faceTold).toBe(-1);
    core.face();
    core.step();
    expect('faceTold' in core.state()!.rider).toBe(false);
    core.face();
    core.step();
    const all = faces(core).map(({ tick: _t, ...body }) => body);
    expect(all).toEqual([{ type: 'face', side: 1 }, { type: 'face', side: -1 }, { type: 'face' }]);
    // The taking away carries no key `side`.
    expect('side' in all.at(-1)!).toBe(false);
  }, RIDES_LOOP_MS);

  it('a side that stands when a new ride begins is told to the new ride at its first step', () => {
    const core = riding();
    core.face(-1);
    core.step();
    const land = core.data.tables.levels[0]!;
    core.rideAt(levelId({ land: land.number, level: land.levels[0]!.level }));
    expect('faceTold' in core.state()!.rider).toBe(false);
    core.step();
    expect(core.state()!.rider.faceTold).toBe(-1);
    expect(faces(core).length).toBe(1);
  }, RIDES_LOOP_MS);

  it('the page out of sight: the told side goes with the held input', () => {
    const core = riding();
    core.face(1);
    core.step();
    expect(core.state()!.rider.faceTold).toBe(1);
    core.away();
    expect('faceTold' in core.state()!.rider).toBe(false);
    expect(faces(core).map(({ tick: _t, ...body }) => body)).toEqual([{ type: 'face', side: 1 }, { type: 'face' }]);
  }, RIDES_LOOP_MS);

  it('the told side is in the ride\'s state: two rides alike but for it differ in their hash while it stands, and agree again when it is taken away', () => {
    const told = riding();
    const plain = riding();
    // The side he faces already: nothing but the told side itself is unlike between the two.
    told.face(told.state()!.rider.facing);
    told.step(); plain.step();
    expect(hashState(told.state()!)).not.toBe(hashState(plain.state()!));
    told.face();
    told.step(); plain.step();
    expect('faceTold' in told.state()!.rider).toBe(false);
    expect(hashState(told.state()!)).toBe(hashState(plain.state()!));
  }, RIDES_LOOP_MS);
});
