// MARKS 157: THE MEASURE OF A TIME GUARD (tests/world/marks/least-time.ts), held on a clock of the test's own.
// The guard of tests/world/marks/edge-fade-worst.test.ts was red three times in a list run side by side and
// green alone each time (MARKS 135 twice; MARKS 156: faded 5.14 ms against a bound of 3.81). The way before
// timed each laying nine times on end and took the middle: a burst of another file's work that falls on one
// laying's runs is counted as that laying's own. Here the burst is made by hand, on a clock that only the
// test moves, so the clause is the same on every machine.
import { describe, expect, it, vi } from 'vitest';
import { leastTimes } from './least-time';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 30000;
/** What each of the two pieces of work costs on the test's clock, in its milliseconds. */
const COSTS = [1, 3] as const;
/** The rounds timed, as the guard times them. */
const ROUNDS = 9;
/** What a burst of load adds to every call it falls on, in the clock's milliseconds. */
const BURST_MS = 5;

/** Two pieces of work on a clock that only they move; a burst adds to the calls `from` to `from + calls`. */
function bench(burst: { from: number; calls: number } = { from: 0, calls: 0 }): { clock: () => number; works: (() => void)[]; order: number[] } {
  let t = 0;
  const order: number[] = [];
  const works = COSTS.map((cost, i) => () => {
    const call = order.length;
    order.push(i);
    t += cost + (call >= burst.from && call < burst.from + burst.calls ? BURST_MS : 0);
  });
  return { clock: () => t, works, order };
}

describe('the least time of pieces of work taken in turn (MARKS 157)', () => {
  it('with nothing beside them the time of each piece is its own', { timeout: LIMIT_MS }, () => {
    const b = bench();
    expect(leastTimes(b.works, ROUNDS, b.clock)).toEqual([...COSTS]);
    expect(b.order.length).toBe(COSTS.length * ROUNDS);
  });

  it('the pieces are taken in turn: in every round each piece once, in the order handed', { timeout: LIMIT_MS }, () => {
    const b = bench();
    leastTimes(b.works, ROUNDS, b.clock);
    const turn: number[] = [];
    for (let r = 0; r < ROUNDS; r++) for (let i = 0; i < COSTS.length; i++) turn.push(i);
    expect(b.order).toEqual(turn);
  });

  it('a burst of load as long as one piece\'s nine runs on end, wherever it begins, reaches the time of neither piece', { timeout: LIMIT_MS }, () => {
    for (let from = 0; from < COSTS.length * ROUNDS; from++) {
      const b = bench({ from, calls: ROUNDS });
      expect(leastTimes(b.works, ROUNDS, b.clock), `a burst from call ${from}`).toEqual([...COSTS]);
    }
  });

  it('a burst over every round but the first, or but the last, leaves the times whole; over every round it is counted (the measure\'s limit, said)', { timeout: LIMIT_MS }, () => {
    const butLast = bench({ from: 0, calls: COSTS.length * (ROUNDS - 1) });
    expect(leastTimes(butLast.works, ROUNDS, butLast.clock)).toEqual([...COSTS]);
    const butFirst = bench({ from: COSTS.length, calls: COSTS.length * ROUNDS });
    expect(leastTimes(butFirst.works, ROUNDS, butFirst.clock)).toEqual([...COSTS]);
    const all = bench({ from: 0, calls: COSTS.length * ROUNDS });
    expect(leastTimes(all.works, ROUNDS, all.clock)).toEqual(COSTS.map((c) => c + BURST_MS));
  });
});
