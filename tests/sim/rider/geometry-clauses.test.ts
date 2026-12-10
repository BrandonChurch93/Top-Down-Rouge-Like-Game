// THE TOUCH TESTS OF STEP 10: the clauses the sweep of Dec 9, 2026 found with no test (the lead's order rf10
// of 6:02 AM MT, OWED O2269; work/reports/rider_field_builder.md, batch T). One clause, one test, each seen
// red on its own throwaway change of src/sim/rider/geometry.ts; the file itself is not moved. The plan's
// line: game-plan/BALANCE-feel.md l.412 (LR86, the swept-collision build requirement); the two readings of
// a shot against him (src/sim/rider/geometry.ts, capsuleTouchesRider: "a touch by either is a touch").
// The sizes are the test's, made of rider_hurt_radius_L; none is a number of the game.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Shape } from '../../../src/sim/contract/index';
import { capsuleTouchesRider, shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const R = settingNumber('rider_hurt_radius_L');
const TWO = 1 + 1;
const THREE = TWO + 1;
const FOUR = TWO + TWO;

describe('a shot against a rider who moves: the two readings (BALANCE-feel.md l.412)', () => {
  it('T07: a lane that lies still touches a rider who ends his step on it, however far he came in that step', () => {
    // The lane lies along the x axis; he ends on its middle and came from far beside it. The lane has not
    // moved, so the two motions taken together are no reading of it: the lane as it lies is.
    const long = FOUR * FOUR * R;
    const prev = { x: long / TWO, y: -long };
    const pos = { x: long / TWO, y: 0 };
    expect(capsuleTouchesRider(0, 0, long, 0, 0, prev, pos, R)).toBe(true);
    const lane: Shape = { kind: 'capsule', x0: 0, y0: 0, x1: long, y1: 0, r: 0 };
    expect(shapeTouchesRider(lane, prev, pos, R)).toBe(true);
    // The bed: the same step ending a lane's length past it touches nothing.
    expect(capsuleTouchesRider(0, 0, long, 0, 0, { x: long / TWO, y: -long - long }, { x: long / TWO, y: -long }, R)).toBe(false);
  });

  it('T09: a shot and a rider that cross between two ticks: the shot\'s path is read from his start to his end, not from his end to his start', () => {
    // He rides along the x axis; the shot starts under his start and ends far over his end, so that as he
    // saw it it came straight up through him, a third of the way into the tick.
    const u = R + R;
    const prev = { x: 0, y: 0 };
    const pos = { x: FOUR * u, y: 0 };
    const from = { x: prev.x, y: prev.y - THREE * u };
    const to = { x: pos.x, y: pos.y + THREE * THREE * u };
    expect(capsuleTouchesRider(from.x, from.y, to.x, to.y, 0, prev, pos, R)).toBe(true);
    // The bed: the shot's path as it lies comes nowhere near where he ends, and the same shot against the
    // same ride ridden the other way (the two ends of his step changed) passes him by.
    expect(capsuleTouchesRider(from.x, from.y, to.x, to.y, 0, pos, pos, R)).toBe(false);
    expect(capsuleTouchesRider(from.x, from.y, to.x, to.y, 0, pos, prev, R)).toBe(false);
  });
});
