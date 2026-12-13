// THE FOLDER'S OWN HELPERS (tests/sim/boss/lords/helpers.ts) END WHAT THEY BEGIN (Dec 11, 2026, 5:33 AM MT).
// Found by the sweep of seam.ts: under one changed line of the seam the lord never left his entrance, and
// `toPhase` then turned for ever: its hit dealt nothing, its wait for the break's end was over at once, and
// no tick ran. A loop with no tick in it is one the machine's time limit cannot end, so a red became a run
// with no end. The helper now says so in words where a pass of it brings no gate. No number of the game.
import { expect, it, vi } from 'vitest';
import { lordFixture, own, toPhase, warn } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

it('toPhase says in words that no gate was reached, where a lord cannot be hit, and does not turn for ever', () => {
  const f = lordFixture();
  warn(f);
  expect(own(f).step).toBe('warning');
  const next = own(f).phase + 1;
  expect(() => toPhase(f, next)).toThrow('no gate reached');
  expect(own(f).phase).toBe(next - 1);
});
