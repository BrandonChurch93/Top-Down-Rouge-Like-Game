// ROW O3928 (the lead's kp178 (2) of Dec 14, 2026, 8:58 AM MT; his rf42 (2) and sc175: "the rules and the
// scene must read the figure from one place"): THE SCENE'S WAIT OF A FIGHT'S CHEST IS THE ONE PLACE'S FIGURE
// (src/sim/field/chest-wait.ts, bossChestWaitTicks), read there and not summed a second time in the scene
// (src/scenes/level/bodies.ts, deadFightLastKeyTicks).
// WHY THIS FORM: a test of equal sums cannot tell a second sum from a reading; on the data as it stands
// both give one number, and they part only on the day one of the two is turned. So the one place is stood
// in for here by a figure no data gives, and the scene's function is asked for THAT figure.
import { describe, expect, it, vi } from 'vitest';
import { TEST_LIMIT_MS } from '../../sim/rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** The stand-in's figure: a count of the test, no number of the game (the control below holds it apart). */
const MARK = vi.hoisted(() => 7919);

vi.mock('../../../src/sim/field/chest-wait', () => ({ bossChestWaitTicks: (): number => MARK }));

import { deadFightLastKeyTicks } from '../../../src/scenes/level/bodies';

describe('the wait of a fight\'s chest has one place (src/sim/field/chest-wait.ts), and the scene reads it', () => {
  it('control: the stand-in\'s figure is not the figure the data gives, so a second sum cannot answer it', async () => {
    const real = await vi.importActual<typeof import('../../../src/sim/field/chest-wait')>('../../../src/sim/field/chest-wait');
    expect(real.bossChestWaitTicks()).not.toBe(MARK);
  });

  it('the scene\'s wait is what the one place says, whatever that is', () => {
    expect(deadFightLastKeyTicks()).toBe(MARK);
  });
});
