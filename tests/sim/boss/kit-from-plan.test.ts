// The tests' own reading of the plan's lines (plan-kit.ts) and the data's views say the same: a value the
// rules read from the data (src/sim/boss/kit.ts) is held here to its line of game-plan/.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber, proseNumber } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { bossFixture } from './helpers';
import { readKitFromPlan } from './plan-kit';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

describe('the lines of game-plan/ the boss tests read themselves', () => {
  const fromPlan = readKitFromPlan();

  it('each value names its plan file and line', () => {
    const names = Object.keys(fromPlan.values);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const v = fromPlan.values[name]!;
      expect(v.file.startsWith('game-plan/')).toBe(true);
      expect(Number.isInteger(v.line) && v.line > 0).toBe(true);
      expect(Number.isFinite(v.value)).toBe(true);
    }
  });

  it('the data\'s views of the Quake gap\'s turn step and of card G1\'s helper cap are what their lines say', () => {
    expect(proseNumber('breaker.quake.gap_turn_step_deg')).toBe(fromPlan.values['breaker.quake.gap_turn_step_deg']!.value);
    expect(kitCardNumber('G1', 'When', 'cap')).toBe(fromPlan.values['giant.warcry.helper_cap']!.value);
    // The card's line names the count twice ("calls up to 6 ... (cap 6)"): both are the cap.
    expect(fromPlan.values['giant.warcry.helper_calls']!.value).toBe(fromPlan.values['giant.warcry.helper_cap']!.value);
  });

  it('the skid of card B4, which the plan gives no name, is read by the kit as its line says', () => {
    expect(kitOf(bossFixture().data, 1).breaker.twin.recoveryS).toBe(fromPlan.values['breaker.twin.skid_s']!.value);
  });
});
