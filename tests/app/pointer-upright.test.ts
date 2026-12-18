// A pointer straight over or under the knight, where no side was told before (kit/addenda/065-on-a-computer-
// the-pointer-aims-the-forward-weapons-from-the-first-ride.md; the lead's cm349 of Dec 17, 2026: "Once active
// and beyond the dead zone, where x is equal and no previous side exists, use the rider's existing side for
// the pointer only; tell the exact vertical bearing. Do not feed a made-up previous side to other inputs.
// Retain the prior side where supplied; no aim when silent, no new bearing at zero or in the dead zone").
// Held here, at the function (src/app/inputs/face.ts `faceTold`, `faceBearing`): the side AND the bearing,
// north and south; and the bounds of that word: a side told before stands; at his very place nothing; a
// silent pointer nothing; the stick gets no side from it; `faceOfPointer` is as it was.
// NOT held here: that the page hands a pointer only while it tells and holds the last reach within the dead
// zone (src/app/inputs/pointer-voice.ts; tests/app/pointer-voice.test.ts), and the line of src/app/game.ts that
// hands the knight's side (`tellFace`); the page check holds both through the page (tests/app/page-check.mjs).
// No number of the game is typed: the grid is the contract's; the place and the reach are lengths of the test.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { STEER_GRID } from '../../src/sim/contract/index';
import { faceBearing, faceOfPointer, faceTold } from '../../src/app/inputs/face';
import type { FaceFacts } from '../../src/app/inputs/face';

/** A place of the knight on the ground and a reach from it: any; lengths of the test, not of the game. */
const MOUNT = { x: 3, y: -2 };
const REACH = 5;
const SIDES = [1, -1] as const;
/** North is up the screen: y grows down it (src/app/inputs/face.ts `Bearing`). */
const NORTH = { x: MOUNT.x, y: MOUNT.y - REACH };
const SOUTH = { x: MOUNT.x, y: MOUNT.y + REACH };
/** Mouse control at Face, no controller, no thumb, no side told before. */
const face = { stickOn: false, aim: null, mouseOn: true, mount: MOUNT } as const;
const told = (f: FaceFacts) => ({ side: faceTold(f), bearing: faceBearing(f) });

describe('a pointer straight over or under the knight, no side told before (kit/addenda/065; the lead\'s cm349)', () => {
  it('north of him it tells the knight\'s own side and the bearing straight up', () => {
    for (const facing of SIDES) {
      expect([facing, told({ ...face, pointer: NORTH, facing })]).toEqual([facing, { side: facing, bearing: { x: 0, y: -STEER_GRID } }]);
    }
  });

  it('south of him it tells the knight\'s own side and the bearing straight down', () => {
    for (const facing of SIDES) {
      expect([facing, told({ ...face, pointer: SOUTH, facing })]).toEqual([facing, { side: facing, bearing: { x: 0, y: STEER_GRID } }]);
    }
  });

  it('a side told before stands, whatever the knight\'s own side', () => {
    for (const was of SIDES) {
      for (const facing of SIDES) {
        expect([was, facing, told({ ...face, pointer: NORTH, was, facing })]).toEqual([was, facing, { side: was, bearing: { x: 0, y: -STEER_GRID } }]);
        expect([was, facing, told({ ...face, pointer: SOUTH, was, facing })]).toEqual([was, facing, { side: was, bearing: { x: 0, y: STEER_GRID } }]);
      }
    }
  });

  it('to one side of him the pointer\'s own side is told, not the knight\'s', () => {
    for (const facing of SIDES) {
      expect([facing, faceTold({ ...face, pointer: { x: MOUNT.x + REACH, y: MOUNT.y - REACH }, facing })]).toEqual([facing, 1]);
      expect([facing, faceTold({ ...face, pointer: { x: MOUNT.x - REACH, y: MOUNT.y + REACH }, facing })]).toEqual([facing, -1]);
    }
  });

  it('at his very place nothing is told: no side and no bearing', () => {
    for (const facing of SIDES) {
      expect([facing, told({ ...face, pointer: { ...MOUNT }, facing })]).toEqual([facing, { side: undefined, bearing: undefined }]);
    }
  });

  it('a silent pointer (none handed) tells nothing, and Mouse control off Face tells nothing', () => {
    for (const facing of SIDES) {
      expect([facing, told({ ...face, pointer: null, facing })]).toEqual([facing, { side: undefined, bearing: undefined }]);
      expect([facing, told({ ...face, mouseOn: false, pointer: NORTH, facing })]).toEqual([facing, { side: undefined, bearing: undefined }]);
    }
  });

  it('where no side of the knight is handed, none is told, as it was', () => {
    expect(told({ ...face, pointer: NORTH })).toEqual({ side: undefined, bearing: undefined });
    expect(told({ ...face, pointer: SOUTH })).toEqual({ side: undefined, bearing: undefined });
  });

  it('the right stick straight up gets no side from the knight: none told, as it was', () => {
    for (const facing of SIDES) {
      const stick = { stickOn: true, aim: { x: 0, y: -1 }, mouseOn: false, pointer: null, mount: MOUNT, facing } as const;
      expect([facing, told(stick)]).toEqual([facing, { side: undefined, bearing: undefined }]);
    }
  });

  it('the helper of the pointer is as it was: with no side handed it tells none straight over or under him', () => {
    expect(faceOfPointer(NORTH, MOUNT)).toBeUndefined();
    expect(faceOfPointer(SOUTH, MOUNT)).toBeUndefined();
    for (const was of SIDES) expect([was, faceOfPointer(NORTH, MOUNT, was)]).toEqual([was, was]);
  });
});
