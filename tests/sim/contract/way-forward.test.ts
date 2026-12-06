// THE WAY FORWARD as one function of the contract (T51, row 1; kit/addenda/036, rules 2 and 5: "the
// contract's builder lays one function of the way forward for every reader, and the two copies go"). It
// is the direction the forward weapons take and the scene's quiet mark points: `rider.dir`, in any
// direction; while the option of game-plan/GAME-PLAN-systems.md l.93 tells a side (`rider.faceTold`) it is
// that side, level; and `rider.dir` again at once when the told side is taken away. No number of the game
// is typed: the steers are the grid's own, the lengths the core's.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { STEER_GRID, hashState, makeFixture, riderDirStrays, setFaceTold, wayForward } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');

/** A steer of the grid as the rider's step makes a direction of it: its two parts over its length. */
function ridden(x: number, y: number): Vec {
  const len = hypot(x, y);
  return { x: x / len, y: y / len };
}

/** Steers of the grid: the four ways, the diagonals, and two that are no round share of the grid. */
const STEERS: readonly (readonly [number, number])[] = [
  [STEER_GRID, 0], [-STEER_GRID, 0], [0, STEER_GRID], [0, -STEER_GRID],
  [STEER_GRID, STEER_GRID], [-STEER_GRID, STEER_GRID], [STEER_GRID - 1, 1], [-1, -(STEER_GRID - 1)],
];

/** The two sides an input `face` may tell, as `facing` names them. */
const SIDES = [1, -1] as const;

describe('the way forward: one function for every reader (addendum 036, rules 2 and 5)', () => {
  it('with no side told it is the last direction ridden, in any direction: at a run\'s start right, then each steer of the grid as written', () => {
    const { state } = makeFixture({ init: false });
    expect(state.rider.faceTold).toBeUndefined();
    expect(wayForward(state)).toEqual(state.rider.dir);
    for (const [x, y] of STEERS) {
      state.rider.dir = ridden(x, y);
      expect(wayForward(state)).toEqual(ridden(x, y));
    }
  });

  it('it is kept at a standstill and is not the side his picture shows: `facing` and a steer of nought move nothing of it', () => {
    const { state } = makeFixture({ init: false });
    const up = ridden(0, -STEER_GRID);
    state.rider.dir = up;
    state.rider.steer = { x: 0, y: 0 };
    for (const side of SIDES) {
      state.rider.facing = side;
      expect(wayForward(state)).toEqual(up);
    }
  });

  it('while a side is told it is that side, level, whatever way he rode; and `rider.dir` is not moved by it', () => {
    const { state } = makeFixture({ init: false });
    for (const [x, y] of STEERS) {
      state.rider.dir = ridden(x, y);
      for (const side of SIDES) {
        setFaceTold(state, side);
        expect([x, y, wayForward(state)]).toEqual([x, y, { x: side, y: 0 }]);
        expect(state.rider.dir).toEqual(ridden(x, y));
      }
      setFaceTold(state);
    }
  });

  it('when the told side is taken away it is `rider.dir` again, at once', () => {
    const { state } = makeFixture({ init: false });
    const aslant = ridden(-STEER_GRID, STEER_GRID);
    state.rider.dir = aslant;
    setFaceTold(state, SIDES[0]);
    expect(wayForward(state)).not.toEqual(aslant);
    setFaceTold(state);
    expect(wayForward(state)).toEqual(aslant);
  });

  it('it is always of length 1, and a pair of its own: a reader that turns what it got moves nothing of the state', () => {
    const { state } = makeFixture({ init: false });
    for (const [x, y] of STEERS) {
      state.rider.dir = ridden(x, y);
      for (const told of [undefined, ...SIDES]) {
        setFaceTold(state, told);
        const before = hashState(state);
        const got = wayForward(state);
        expect(riderDirStrays(state)).toBe(false);
        expect(hypot(got.x, got.y)).toBe(told === undefined ? hypot(state.rider.dir.x, state.rider.dir.y) : hypot(told, 0));
        expect(got).not.toBe(state.rider.dir);
        got.x += got.x;
        got.y += got.y;
        expect(hashState(state)).toBe(before);
        expect(state.rider.dir).toEqual(ridden(x, y));
      }
    }
  });

  it('the sentence beside the function says the addendum\'s rules, the plan\'s two lines and its readers', () => {
    const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/state.ts'), 'utf8');
    const at = text.indexOf('export function wayForward(');
    expect(at, 'wayForward in src/sim/contract/state.ts').toBeGreaterThan(-1);
    const said = text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
    for (const bound of [
      'kit/addenda/036',
      'game-plan/GAME-PLAN-systems.md l.92',
      'l.93',
      'While a side is told, the way forward is that side, level',
      'when the told side is taken away, the way forward is `rider.dir` again, at once',
      'the forward weapons',
      'the scene\'s quiet mark',
      'A pair of its own on every asking',
    ]) expect(said, bound).toContain(bound);
  });

  it('the plan\'s two lines say what the function says', () => {
    // The plan's own two lines are read here; the addendum (kit/addenda/036, rules 2 and 5) is the lead's file.
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/GAME-PLAN-systems.md'), 'utf8');
    expect(plan).toContain('Facing is the last direction ridden; he keeps it while standing still. Forward weapons use it.');
    expect(plan).toContain('sets the facing for forward weapons only');
    expect(plan).toContain('facing follows the riding direction again');
  });
});
