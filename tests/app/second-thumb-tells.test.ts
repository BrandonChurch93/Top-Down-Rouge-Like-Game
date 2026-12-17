// ON TOUCH A SECOND THUMB AIMS THE FORWARD WEAPONS: THE THIRD TELLER (kit/addenda/064-on-touch-a-second-thumb-
// aims-the-forward-weapons.md, rule 2: "The second thumb is a third teller of the told facing of addendum 036,
// rule 5, beside the mouse and the right stick, and it goes the same road through the contract ... It tells a
// whole direction, a vector of length 1: the bearing from where the thumb landed to where it is. `rider.dir` is
// not moved by it; when the thumb lifts, the way forward is `rider.dir` again, at once ... One told facing
// stands at a time: where a mouse or a right stick tells while a thumb aims, the team picks which wins and
// lists the pick"; the lead's pr482 of Dec 16, 2026, 11:36 AM MT, (6): the thumb tells a direction only).
//
// THE ROAD STANDS (the keeper's row O4436, tests/app/face-bearing.test.ts): the page makes a side and a bearing
// of what it knows (src/app/inputs/face.ts `faceTold`, `faceBearing`), the core sends both when either changes,
// and with no side the told facing is taken away, so that the way forward of the rules is `rider.dir` again.
// This file stands on that piece and holds the one thing more: that what the aim thumb tells
// (src/app/inputs/touch.ts `Thumbs.aim()`, tests/app/second-thumb.test.ts) is a fact of that road, and which
// teller tells where more than one is in hand.
// NOT HELD HERE: the one line of src/app/game.ts (`tellFace`) that hands the thumb's telling and the knight's
// own side to these two functions; it rides a page and is read, not tested.
//
// RED FIRST: before the cure the two functions do not read the thumb: each case of the rule fails on what they
// then say (no side, no bearing, or the stick's), not on a missing word. The made cases say so.
// No number of the game is typed: the grid is the contract's, the dead zone the data's; the rest are lengths
// of the test.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { faceBearing, faceTold } from '../../src/app/inputs/face';
import type { FaceFacts } from '../../src/app/inputs/face';

type Side = 1 | -1;
type Point = { x: number; y: number };
/**
 * The facts of the page with the cure's two more: `thumb`, what the aim thumb tells (a direction of length 1,
 * y down the screen; null while it tells nothing), and `facing`, the knight's own side (rider.facing).
 */
type Facts = FaceFacts & { thumb?: Point | null; facing?: Side };
const side = (f: Facts): Side | undefined => faceTold(f as FaceFacts);
const bearing = (f: Facts): Point | undefined => faceBearing(f as FaceFacts);

const DEAD = settingNumber('gamepad_deadzone');
/** A place of the knight on the ground and a reach from it: any; lengths of the test, not of the game. */
const MOUNT = { x: DEAD, y: -DEAD };
const REACH = 1 + DEAD;
/** The parts of a lean of three to four: a whole triangle, so the bearing on the grid is whole too. */
const THREE = 3, FOUR = 4, FIVE = 5;
const ACROSS = (STEER_GRID * THREE) / FIVE;
const ALONG = (STEER_GRID * FOUR) / FIVE;
/** A hair across: less than half a part of the grid. */
const HAIR = 1 / (STEER_GRID * THREE);
const off = { stickOn: false, aim: null, mouseOn: false, pointer: null, mount: MOUNT } as const;
/** The right stick and the pointer both in hand, both telling the LEFT: the stick leaning level left, the pointer level left of the knight. */
const bothLeft = { stickOn: true, aim: { x: -REACH, y: 0 }, mouseOn: true, pointer: { x: MOUNT.x - REACH, y: MOUNT.y }, mount: MOUNT } as const;

describe('the test\'s own lengths (made cases, green before the cure)', () => {
  it('three and four of five are whole on the grid, and a hair is less than half a part of it', () => {
    expect(Number.isInteger(ACROSS)).toBe(true);
    expect(Number.isInteger(ALONG)).toBe(true);
    expect(HAIR * STEER_GRID).toBeLessThan(1 / 2);
  });
  it('the stick and the pointer of the test tell the left, with no thumb', () => {
    expect(side(bothLeft)).toBe(-1);
    expect(bearing(bothLeft)).toEqual({ x: -STEER_GRID, y: 0 });
    expect(side({ ...bothLeft, stickOn: false })).toBe(-1);
  });
});

describe('064 rule 2: the second thumb is a third teller of the told facing, and tells a whole direction', () => {
  it('a thumb that aims tells its side and, beside it, its bearing at the grid\'s length; neither option of the mouse or the right stick need be on', () => {
    expect(side({ ...off, thumb: { x: 1, y: 0 } })).toBe(1);
    expect(bearing({ ...off, thumb: { x: 1, y: 0 } })).toEqual({ x: STEER_GRID, y: 0 });
    expect(side({ ...off, thumb: { x: -1, y: 0 } })).toBe(-1);
    expect(bearing({ ...off, thumb: { x: -1, y: 0 } })).toEqual({ x: -STEER_GRID, y: 0 });
    expect(side({ ...off, thumb: { x: THREE / FIVE, y: FOUR / FIVE } })).toBe(1);
    expect(bearing({ ...off, thumb: { x: THREE / FIVE, y: FOUR / FIVE } })).toEqual({ x: ACROSS, y: ALONG });
    expect(side({ ...off, thumb: { x: -FOUR / FIVE, y: -THREE / FIVE } })).toBe(-1);
    expect(bearing({ ...off, thumb: { x: -FOUR / FIVE, y: -THREE / FIVE } })).toEqual({ x: -ALONG, y: -ACROSS });
  });
  it('a bearing that is not whole on the grid is brought to the nearest whole number, each part by itself', () => {
    const len = Math.sqrt(1 + 2 * 2);
    const got = bearing({ ...off, thumb: { x: 1 / len, y: -2 / len } });
    expect(got).toEqual({ x: Math.round(STEER_GRID / len), y: -Math.round((2 * STEER_GRID) / len) });
    expect(Number.isInteger(STEER_GRID / len)).toBe(false);
  });
  it('the thumb lifted, or telling nothing yet: no side and no bearing of it, so the told facing is taken away and the way forward is rider.dir again', () => {
    const aiming = { ...off, thumb: { x: 1, y: 0 }, was: 1, facing: 1 } as const;
    expect(side(aiming)).toBe(1);
    expect(side({ ...aiming, thumb: null })).toBeUndefined();
    expect(bearing({ ...aiming, thumb: null })).toBeUndefined();
  });
  it('with no thumb the stick and the pointer tell as they did: the fact left out, or null, is one', () => {
    expect(side({ ...bothLeft, thumb: null })).toBe(side(bothLeft));
    expect(bearing({ ...bothLeft, thumb: null })).toEqual(bearing(bothLeft));
    // And the thumb is read: with it the telling is another (the clause that is red before the cure).
    expect(side({ ...bothLeft, thumb: { x: 1, y: 0 } })).not.toBe(side(bothLeft));
  });
});

describe('064 rule 2, the picks the rule leaves to the team', () => {
  it('PICK (which teller wins "where a mouse or a right stick tells while a thumb aims"): the thumb while it aims; the stick, then the pointer, as they were while it does not', () => {
    const thumb = { x: THREE / FIVE, y: -FOUR / FIVE };
    expect(side({ ...bothLeft, thumb })).toBe(1);
    expect(bearing({ ...bothLeft, thumb })).toEqual({ x: ACROSS, y: -ALONG });
    expect(side({ ...bothLeft, stickOn: false, thumb })).toBe(1);
    expect(bearing({ ...bothLeft, stickOn: false, thumb })).toEqual({ x: ACROSS, y: -ALONG });
  });
  it('PICK (the side beside a bearing straight up or down; the contract: "A bearing with no side tells nothing"): the side that stood; where none stood, the knight\'s own side, so that the bearing is told', () => {
    const up = { x: 0, y: -1 };
    for (const stood of [1, -1] as const) {
      expect(side({ ...off, thumb: up, was: stood, facing: stood === 1 ? -1 : 1 })).toBe(stood);
      expect(bearing({ ...off, thumb: up, was: stood, facing: stood === 1 ? -1 : 1 })).toEqual({ x: 0, y: -STEER_GRID });
      expect(side({ ...off, thumb: up, facing: stood })).toBe(stood);
      expect(bearing({ ...off, thumb: up, facing: stood })).toEqual({ x: 0, y: -STEER_GRID });
      expect(bearing({ ...off, thumb: { x: 0, y: 1 }, facing: stood })).toEqual({ x: 0, y: STEER_GRID });
    }
  });
  it('the bearing never lies on the other side than the side told with it: a hair across is nought across (nought, not less than nought), beside that side', () => {
    for (const to of [1, -1] as const) {
      const thumb = { x: to * HAIR, y: -1 };
      expect(side({ ...off, thumb, was: to === 1 ? -1 : 1 })).toBe(to);
      expect(bearing({ ...off, thumb, was: to === 1 ? -1 : 1 })).toEqual({ x: 0, y: -STEER_GRID });
    }
  });
});
