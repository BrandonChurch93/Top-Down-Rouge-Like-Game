// MARKS 228: THE ROOM OF A MARK'S PIPS, held to the number (found by the sweep of status.ts, tests alone).
// WHAT STOOD BEFORE: the pips' tests asked that a mark laid `under` stands AT LEAST the room over its pips, and
// asked nothing of where the pips of the ways `foot` and `under` stand beside one another. Four wrong sums
// passed them all: a band of three radii for two, a mark's share by a product for a quotient, a pitch of three
// radii for two, and a row not about the middle.
// WHAT IS ASKED HERE, of every look of a pip and every count a mark may carry:
//   1. under: the mark's foot stands the room (STATUS_PIP.room) over the pips' outlines, neither less nor more,
//      and its head where it was;
//   2. foot and under: the pips stand on the foot of the mark's box, in one row about the box's middle;
//   3. foot and under: two pips side by side stand the room apart, outline to outline.
// The way `corner` (the working one) has its own places in status-pips.test.ts and is not asked here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STATUS_PIP, STATUS_PIP_LOOKS, statusMarkBox, statusPipFit, statusPipParts, type StatusPipLook } from '../../../src/world/marks/status';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** How near two lengths are one, in the mark's own size. */
const NEAR = 1e-9;
/** The ways whose pips stand in a row about the middle. */
const ROWS = ['foot', 'under'] as const;

/** The most pips a mark of Chill may carry: one fewer than the stacks at which the foe freezes (by name). */
const most = (): number => Math.max(0, settingNumber('status_chill_stacks_to_freeze') - 1);
/** The outlines of Chill's pips (the first half of the parts), from the left. */
function rims(count: number, way: (typeof ROWS)[number], pip: StatusPipLook): ReturnType<typeof statusPipParts> {
  const parts = statusPipParts('chill', count, way, pip);
  return parts.slice(0, parts.length / 2);
}

describe('the room of a mark\'s pips', () => {
  it('a mark may carry two pips or more (else the rows below ask nothing of two side by side)', () => {
    expect(most()).toBeGreaterThanOrEqual(2);
    expect(STATUS_PIP.room).toBeGreaterThan(0);
  });

  it('under: the mark\'s foot stands the room over the pips, neither less nor more, its head where it was', () => {
    const box = statusMarkBox('chill');
    for (const pip of STATUS_PIP_LOOKS) {
      for (let n = 1; n <= most(); n++) {
        const fit = statusPipFit('chill', n, 'under', pip);
        const got = rims(n, 'under', pip);
        expect(got.length, `${pip}, ${n}`).toBe(n);
        const head = Math.min(...got.map((r) => r.y - r.sy));
        const foot = fit.dy + box.y1 * fit.k;
        expect(Math.abs(head - foot - STATUS_PIP.room), `${pip}, ${n}: the room over the pips`).toBeLessThanOrEqual(NEAR);
        expect(Math.abs(fit.dy + box.y0 * fit.k - box.y0), `${pip}, ${n}: the head where it was`).toBeLessThanOrEqual(NEAR);
      }
    }
  });

  it('foot and under: the pips stand on the foot of the box, in one row about its middle', () => {
    const box = statusMarkBox('chill');
    const mid = (box.x0 + box.x1) / 2;
    for (const way of ROWS) {
      for (const pip of STATUS_PIP_LOOKS) {
        for (let n = 1; n <= most(); n++) {
          const got = rims(n, way, pip);
          expect(got.length, `${way}, ${pip}, ${n}`).toBe(n);
          for (let i = 0; i < n; i++) {
            const a = got[i]!;
            const b = got[n - 1 - i]!;
            expect(Math.abs(a.y + a.sy - box.y1), `${way}, ${pip}, ${n}, pip ${i}: on the foot`).toBeLessThanOrEqual(NEAR);
            expect(Math.abs((a.x + b.x) / 2 - mid), `${way}, ${pip}, ${n}, pip ${i}: about the middle`).toBeLessThanOrEqual(NEAR);
          }
        }
      }
    }
  });

  it('foot and under: two pips side by side stand the room apart, outline to outline', () => {
    let pairs = 0;
    for (const way of ROWS) {
      for (const pip of STATUS_PIP_LOOKS) {
        for (let n = 2; n <= most(); n++) {
          const got = rims(n, way, pip);
          for (let i = 0; i + 1 < n; i++) {
            const a = got[i]!;
            const b = got[i + 1]!;
            expect(Math.abs(b.x - b.sx - (a.x + a.sx) - STATUS_PIP.room), `${way}, ${pip}, ${n}, pips ${i} and ${i + 1}`).toBeLessThanOrEqual(NEAR);
            pairs++;
          }
        }
      }
    }
    expect(pairs).toBeGreaterThan(0);
  });
});
