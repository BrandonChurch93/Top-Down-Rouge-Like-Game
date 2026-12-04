// The roles' test helpers on a shape with a hole (the contract's HazardShape; LA7-gloaming-glade.md l.53,
// l.54: the strip of clear floor in a mark). The contract's rule of what a reader does with the hole
// (src/sim/contract/types.ts, HazardShape): it tests the hole (touchesHoled) or it says that it fills it
// (wholeOf). Of role-helpers.ts: `inside` asks "does this place hurt" and tests the hole; `awayFrom`,
// `sameCapsule` and `reachAlong` read what the shape is and read it whole.
// Every length here is a share of the test's own shape: no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { shapeBox, shapeHoled } from '../../../src/sim/contract/index';
import type { AnyShape } from '../../../src/sim/contract/index';
import { NEAR, awayFrom, inside, reachAlong, sameCapsule } from './role-helpers';

describe('the roles\' test helpers read a holed shape by the contract\'s two ways', () => {
  const r = 1;
  const disc: AnyShape = { kind: 'circle', x: 0, y: 0, r };
  // A strip across the disc's middle, a quarter of its radius to each side, longer than the disc is wide.
  const half = r / 4;
  const strip = shapeBox(-r - r, 0, r + r, 0, half);
  const holed = shapeHoled(disc, strip);

  it('inside: a place in the hole is not inside; a place of the whole beside the hole is; a place off the whole is not', () => {
    expect(inside(disc, { x: 0, y: 0 })).toBe(true);
    expect(inside(holed, { x: 0, y: 0 })).toBe(false);
    expect(inside(holed, { x: 0, y: half - NEAR })).toBe(false);
    expect(inside(holed, { x: 0, y: half + NEAR })).toBe(true);
    expect(inside(holed, { x: 0, y: -half - NEAR })).toBe(true);
    expect(inside(holed, { x: 0, y: r + NEAR })).toBe(false);
  });

  it('awayFrom reads the whole: the hole is filled, so a place in it is as deep as in the whole shape', () => {
    expect(awayFrom(holed, { x: 0, y: 0 })).toBe(awayFrom(disc, { x: 0, y: 0 }));
    expect(awayFrom(holed, { x: 0, y: r + r })).toBe(awayFrom(disc, { x: 0, y: r + r }));
  });

  it('sameCapsule and reachAlong read the whole of a holed lane', () => {
    const lane = { kind: 'capsule' as const, x0: 0, y0: 0, x1: r + r + r, y1: 0, r: half };
    const capsule: AnyShape = lane;
    const cut = shapeHoled(capsule, shapeBox(r, -r, r, r, half));
    expect(sameCapsule(cut, lane)).toBe(true);
    expect(reachAlong(lane, cut)).toEqual(reachAlong(lane, capsule));
  });
});
