// The second fixture of tests/tools/pre-push.test.ts: one small file in a folder of its own, for the step
// before a push (tools/pre-push.mjs) to ride AFTER the first fixture (tests/tools/pre-push-fixture/). It is
// green in every run of the tests. Only where tests/tools/pre-push.test.ts starts the step with the word
// `second` in DUSK_PRE_PUSH_FIXTURE does it go red, while the first fixture stays green: the case of the
// lead's order of Dec 6, 2026, 6:06 PM MT, a second folder red beside a first folder green.
import { describe, expect, it, vi } from 'vitest';

/** The time limit of the tests of this file, in milliseconds, named here and not left on the runner's own. */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ASKED = process.env.DUSK_PRE_PUSH_FIXTURE ?? '';

describe('the second fixture of the step before a push', () => {
  it('passes unless the second folder is asked for a red', () => {
    expect(ASKED === 'second' ? 'asked for a red' : 'green').toBe('green');
  });
});
