// ROWS O2686 AND O2699, THE SWEEP OF SMALL CHANGES: statusPipFit of status.ts, how a mark is laid over its pips.
// One small change of it stood the fast tests on Dec 11, 2026 and three files ridden on Dec 13 (n 556): a mark that may
// carry no pip was made smaller in the way `under` when asked with a count. The tests asked Chill alone.
// THE LAWS ASKED HERE ARE THE FILE'S OWN WORDS, no look is judged:
//   "The most pips a mark of this look may carry: Chill's ...; no other mark carries one" (statusPipMost);
//   "How the mark itself is laid when it carries `count` pips ... Whole and in its place (1, 0) but for the
//    way `under`" (statusPipFit).
import { describe, expect, it, vi } from 'vitest';
import { STATUS_MARK_LOOKS, STATUS_PIP_LOOKS, STATUS_PIP_WAYS, statusPipFit, statusPipMost } from '../../../src/world/marks/status';
import { READ_LIMIT_MS } from './limits';
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** Counts a caller may hand: one, some, far too many. */
const COUNTS = [1, 2, 40] as const;

describe('a status mark that carries no pip (statusPipFit)', () => {
  const none = STATUS_MARK_LOOKS.filter((look) => statusPipMost(look) === 0);

  it('four of the five marks may carry none', () => {
    expect([...none].sort()).toEqual(STATUS_MARK_LOOKS.filter((look) => look !== 'chill').sort());
  });

  it.each(STATUS_PIP_WAYS)('%s: a mark that may carry no pip is laid whole and in its place, whatever count and pip is asked', (way) => {
    for (const look of none) for (const count of COUNTS) for (const pip of STATUS_PIP_LOOKS) expect(statusPipFit(look, count, way, pip), `${look}, ${count}, ${pip}`).toEqual({ k: 1, dy: 0 });
  });
});
