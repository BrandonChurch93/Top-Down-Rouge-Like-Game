// The fixture of tests/tools/pre-push.test.ts: one small file for the step before a push (tools/pre-push.mjs)
// to ride. It is green in every run of the tests. Only where tests/tools/pre-push.test.ts starts the step on
// this folder with a word in DUSK_PRE_PUSH_FIXTURE does it go red (`red`) or play a test that an unfit host
// skips (`host`), so that the step's refusals are measured on a true run and not on a report written by hand.
import { describe, expect, it, vi } from 'vitest';

/** The time limit of the tests of this file, in milliseconds, named here and not left on the runner's own. */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ASKED = process.env.DUSK_PRE_PUSH_FIXTURE ?? '';

describe('the fixture of the step before a push', () => {
  it('passes unless it is asked for a red', () => {
    expect(ASKED === 'red' ? 'asked for a red' : 'green').toBe('green');
  });

  (ASKED === 'host' ? it.skip : it)('rides on every host (skipped where the fixture is asked to play an unfit host)', () => {
    expect(ASKED).not.toBe('host');
  });
});
