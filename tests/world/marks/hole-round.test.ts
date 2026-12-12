// THE ENDS OF A ROUND PIECE: NO SIZE, NO WIDTH, A HAIR'S WIDTH, MORE THAN A WHOLE TURN (hole.ts, round; the
// keeper's rows O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts, group 19).
// The sweep left six changed copies of three lines that no test of the list failed on:
// - l.377, "if (!(r > 0) || !(half > 0)) return false": four copies go on with a round piece of no size or
//   of no width and ask the cutter about slices of no ground. A cutter that answers yes to them has the
//   piece counted as cut, and it is not laid as it came;
// - l.389, "const span = whole ? TURN : half * 2": a piece asked with a half of more than a half turn is the
//   whole circle; the copy lays it round more than once;
// - l.390, "Math.max(1, ...)": a cone a hair wide is one slice; the copy counts none, says the cutter does
//   not meet it, and a hair that lies wholly in the hole is laid as it came.
// Through `cut` a cone's half is held between 0 and a half turn; through `bandsOf` it comes as the caller
// says it. Whether a caller of the game says such a piece: NOT READ; the lines are held as the file has them.
import { describe, expect, it, vi } from 'vitest';
import { bandsOf, cut, cutSink, lessOf, type Cutter, type Poly } from '../../../src/world/marks/hole';
import type { WorldSink } from '../../../src/contracts/world';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const TOL = 1e-4;
const COLOUR = 0x2468ac;

type Piece = { shape: string; sx: number; sy: number };

/** A cutter of the test's own that says yes to every shape and takes all of it; what it was asked. */
function greedy(): { cutter: Cutter; asked: Poly[] } {
  const asked: Poly[] = [];
  const cutter: Cutter = {
    meets: (p: Poly) => {
      asked.push([...p]);
      return true;
    },
    parts: () => [],
  };
  return { cutter, asked };
}

/** A round piece about 2, 3 through `cut`: what cut says and what was laid (a piece not met is laid as it came, by cut itself). */
function piece(cutter: Cutter, shape: 'disc' | 'sector', size: number, half = 0): { done: boolean; laid: Piece[] } {
  const laid: Piece[] = [];
  const lay: Lay = (s, _x, _y, sx, sy) => {
    laid.push({ shape: s, sx, sy });
  };
  const done = shape === 'disc' ? cut(lay, cutter, TOL, 'disc', 2, 3, size, size, 0) : cut(lay, cutter, TOL, 'sector', 2, 3, size, size, 0, half, 0);
  return { done, laid };
}

describe('hole.ts, round: a piece of no size or of no width', () => {
  it('the test\'s ground: a cone with a size and a width is asked of the cutter, and a cutter that takes all leaves nothing', () => {
    const { cutter, asked } = greedy();
    const got = piece(cutter, 'sector', 1, 0.5);
    expect(asked.length).toBeGreaterThan(0);
    expect(got.done).toBe(true);
    expect(got.laid).toEqual([]);
  });

  it('a disc of no size is not asked of the cutter: it is laid as it came', () => {
    const { cutter, asked } = greedy();
    const got = piece(cutter, 'disc', 0);
    expect(asked).toEqual([]);
    expect(got.done).toBe(false);
    expect(got.laid).toEqual([{ shape: 'disc', sx: 0, sy: 0 }]);
  });

  it('a cone of no width is not asked of the cutter: it is laid as it came', () => {
    const { cutter, asked } = greedy();
    const got = piece(cutter, 'sector', 1, 0);
    expect(asked).toEqual([]);
    expect(got.done).toBe(false);
    expect(got.laid).toEqual([{ shape: 'sector', sx: 1, sy: 1 }]);
  });

  it('a cone of no size and no width is not asked of the cutter either', () => {
    const { cutter, asked } = greedy();
    const got = piece(cutter, 'sector', 0, 0);
    expect(asked).toEqual([]);
    expect(got.done).toBe(false);
    expect(got.laid).toEqual([{ shape: 'sector', sx: 0, sy: 0 }]);
  });
});

describe('hole.ts, round: a cone a hair wide', () => {
  /** A cone about the middle towards x, 1 L long, a ten thousand millionth of a turn's part to each side, cut by a line that takes where y is at most `c`. */
  const hair = (c: number): { done: boolean; laid: Piece[] } => {
    const laid: Piece[] = [];
    const lay: Lay = (s, _x, _y, sx, sy) => {
      laid.push({ shape: s, sx, sy });
    };
    // No length off the circle is asked (0): a slice is then an eighth of a half turn, the widest.
    const done = cut(lay, lessOf([[0, 1, c]]), 0, 'sector', 0, 0, 1, 1, 0, 1e-10, 0);
    return { done, laid };
  };

  it('wholly in what the line takes, it is cut and nothing of it is laid', () => {
    const got = hair(5);
    expect(got.done).toBe(true);
    expect(got.laid).toEqual([]);
  });

  it('the test\'s ground: wholly out of what the line takes, it is not met and is laid as it came', () => {
    const got = hair(-5);
    expect(got.done).toBe(false);
    expect(got.laid).toEqual([{ shape: 'sector', sx: 1, sy: 1 }]);
  });
});

describe('hole.ts, round through bandsOf: a half of more than a half turn', () => {
  /** Rings about 3, -2 at 0.2, 0.6 and 1 L, laid through a sink that cuts all from x = 3.3 on; every word laid. */
  const rings = (half: number): { met: boolean; words: unknown[][] } => {
    const words: unknown[][] = [];
    const sink = {
      add(...w: unknown[]): void {
        words.push(w);
      },
    } as unknown as WorldSink;
    const bands = bandsOf(cutSink(sink, lessOf([[-1, 0, -3.3]]), 0.01, 0.02, 0.05), COLOUR, 1);
    if (!bands) throw new Error('a sink that cuts gave no way to lay the rings');
    return { met: bands(3, -2, 0, half, [0.2, 0.6, 1]), words };
  };

  it('is the whole circle: laid word for word as with the half turn itself', () => {
    const turn = rings(Math.PI);
    expect(turn.met).toBe(true);
    expect(turn.words.length).toBeGreaterThan(0);
    for (const half of [3.5, 4, 7]) {
      const more = rings(half);
      expect(more.met, `half ${half}`).toBe(true);
      expect(more.words, `half ${half}`).toEqual(turn.words);
    }
  });
});
