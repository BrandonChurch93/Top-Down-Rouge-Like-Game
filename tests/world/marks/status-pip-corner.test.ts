// ROWS O2686 AND O2699, THE SWEEP OF SMALL CHANGES: statusPipParts of status.ts, where Chill's stack pips lie.
// Eight small changes of that function stood the fast tests on Dec 11, 2026 (the list of the sweep, n 583 to
// n 622). Read against the tests made since, three are caught by tests/world/marks/status-pip-room.test.ts and
// five are the same in effect (the record, MARKS of Dec 13, 2026). What no test asked is WHERE the pips of the
// way `corner` lie, the working way. THE LAWS ASKED HERE ARE THE FILE'S OWN WORDS, no look is judged:
//   "`corner`: the pips in the box's lower corners, from the left";
//   "From the left corner to the right, the most a mark may carry spread evenly between them";
//   "A pip never leaves the mark's own painted box (statusMarkBox) ... nothing reaches under the row's foot".
// NOT ASKED: "spread evenly". The plan gives Chill two pips (three stacks Freeze), and two have no between.
import { describe, expect, it, vi } from 'vitest';
import { STATUS_MARK, STATUS_PIP_WAYS, statusMarkBox, statusPipMost, statusPipParts, type StatusPart } from '../../../src/world/marks/status';
import { READ_LIMIT_MS } from './limits';
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** How many digits after the point two lengths in shares of a mark's size are one: the box's own sums, no more. */
const DIGITS = 12;
/** The outlines of the pips a mark of Chill carries in a way, in the order laid: a pip's whole round. */
const rounds = (count: number, way: (typeof STATUS_PIP_WAYS)[number]): StatusPart[] => statusPipParts('chill', count, way).filter((p) => p.colour === STATUS_MARK.outline);

describe('where the stack pips of Chill lie in its mark (statusPipParts)', () => {
  const box = statusMarkBox('chill');
  const most = statusPipMost('chill');

  it('the plan gives Chill a pip to carry', () => {
    expect(most).toBeGreaterThanOrEqual(1);
  });

  it('corner, the most: the first pip stands in the left corner, the last in the right', () => {
    const all = rounds(most, 'corner');
    expect(all.length).toBe(most);
    expect(all[0]!.x - all[0]!.sx, 'the first, its left').toBeCloseTo(box.x0, DIGITS);
    if (most > 1) expect(all[most - 1]!.x + all[most - 1]!.sx, 'the last, its right').toBeCloseTo(box.x1, DIGITS);
  });

  it('corner, fewer than the most: from the left, each pip where the same pip of the most stands', () => {
    const all = rounds(most, 'corner');
    for (let n = 1; n <= most; n++) expect(rounds(n, 'corner').map((p) => p.x), `${n} stacks`).toEqual(all.slice(0, n).map((p) => p.x));
  });

  it.each(STATUS_PIP_WAYS)('%s: every pip stands on the foot of the mark\'s painted box', (way) => {
    for (let n = 1; n <= most; n++) for (const p of rounds(n, way)) expect(p.y + p.sy, `${n} stacks`).toBeCloseTo(box.y1, DIGITS);
  });
});
