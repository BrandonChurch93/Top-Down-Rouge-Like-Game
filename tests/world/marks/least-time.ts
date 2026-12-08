// THE LEAST TIME OF PIECES OF WORK, TAKEN IN TURN (MARKS 157: the cure of a time guard of the marks' tests).
// THE FAULT: tests/world/marks/edge-fade-worst.test.ts held the faded laying to a ceiling in milliseconds over
// the square one, each timed nine times ON END, the middle time counting. In a list of 222 files run side by
// side another file's work falls on one laying's nine runs and not on the other's, and the clause was red
// three times with no fault of the laying (MARKS 135 twice, MARKS 156 once; green each time alone).
// THE CURE: the pieces are taken IN TURN, round after round, and the LEAST time of each counts. What runs
// beside a test can only add to a time, so the least of the rounds is the nearest to the work's own; and a
// burst of load falls on both pieces alike. A guard of the tests' own: no law of the game.
/** A clock, in milliseconds. */
export type Clock = () => number;
/**
 * The least time each piece of `works` took, in the clock's milliseconds, over `rounds` rounds: in every round
 * each piece once, in the order handed.
 */
export function leastTimes(works: readonly (() => void)[], rounds: number, clock: Clock = () => performance.now()): number[] {
  // THE WAY BEFORE, kept for the red rev alone: each piece `rounds` times on end, the middle time counting.
  return works.map((work) => {
    const took: number[] = [];
    for (let i = 0; i < rounds; i++) {
      const t = clock();
      work();
      took.push(clock() - t);
    }
    return took.sort((a, b) => a - b)[rounds >> 1]!;
  });
}
