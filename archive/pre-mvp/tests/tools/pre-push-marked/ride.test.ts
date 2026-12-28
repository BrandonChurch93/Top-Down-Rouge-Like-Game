// The third fixture of tests/tools/pre-push.test.ts: one small file in a folder of its own, for the step
// before a push (tools/pre-push.mjs) to ride. It is green in every run of the tests, with two tests that
// pass. Only where tests/tools/pre-push.test.ts starts the step with the word `marked` in
// DUSK_PRE_PUSH_FIXTURE is its second test marked `it.fails` and fails as marked, so that the step's line
// is measured on a true run that holds a test failed as marked, and not on a report written by hand (the
// lead's yes by mail of Dec 10, 2026, 4:58 PM MT: "the verdicts line names the expected fails apart from
// the passed").
import { describe, expect, it, vi } from 'vitest';

/** The time limit of the tests of this file, in milliseconds, named here and not left on the runner's own. */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ASKED = process.env.DUSK_PRE_PUSH_FIXTURE ?? '';

describe('the third fixture of the step before a push', () => {
  it('passes whatever it is asked', () => {
    expect(typeof ASKED).toBe('string');
  });

  (ASKED === 'marked' ? it.fails : it)('passes, and fails as marked where the fixture is asked for a test marked to fail', () => {
    expect(ASKED).not.toBe('marked');
  });
});
