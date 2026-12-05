// `WorldSink.markOver` (the lead's order of Dec 4, 2026, 3:33 PM MT, on its ruling of 3:14 PM MT for the
// ice's allowance; the mapper's row O1258): "an optional call markOver?(x0, y0, x1, y1): boolean: whether a
// box of the ground, in L, touches an enemy danger mark of this picture AS PAINTED (R87's shape: the card's
// shape grown by mark_paint_outset_L; every item of the kind hazard from its tell until it is gone; NOT a
// drawn missile, NOT a warning). Absent: the caller cannot say and falls back." The form alone is held
// here: the scene builds the sink's side and the bodies' builder asks it, each held by its own tests. The
// one length used is the plan's own outset; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldSink } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const OUTSET = settingNumber('mark_paint_outset_L');

/** A sink as every sink without the word is written: the two calls every sink owes. */
const bare: WorldSink = { add: () => {}, picture: () => {} };

/** A stand-in sink that says it: one square of paint about the origin, of half side `half`. */
function saying(half: number): WorldSink {
  return { ...bare, markOver: (x0, y0, x1, y1) => x0 <= half && x1 >= -half && y0 <= half && y1 >= -half };
}

/** A caller's guarded reading: true or false where the sink says, undefined where it cannot say. */
function over(sink: WorldSink, x0: number, y0: number, x1: number, y1: number): boolean | undefined {
  return sink.markOver?.(x0, y0, x1, y1);
}

describe('WorldSink.markOver: whether a box of the ground touches a danger mark as painted', () => {
  it('is optional: a sink without it is a sink still, and its caller reads that it cannot say, not a no', () => {
    expect('markOver' in bare).toBe(false);
    expect(over(bare, -OUTSET, -OUTSET, OUTSET, OUTSET)).toBeUndefined();
    expect(over(bare, -OUTSET, -OUTSET, OUTSET, OUTSET)).not.toBe(false);
  });

  it('takes the box by its lesser corner and its greater, in L, and answers true or false', () => {
    const sink = saying(OUTSET);
    // a box that lies over the paint, one that reaches into it from outside, one clear of it
    expect(over(sink, -OUTSET, -OUTSET, OUTSET, OUTSET)).toBe(true);
    expect(over(sink, OUTSET / 2, OUTSET / 2, OUTSET + OUTSET, OUTSET + OUTSET)).toBe(true);
    expect(over(sink, OUTSET + OUTSET, OUTSET + OUTSET, OUTSET + OUTSET + OUTSET, OUTSET + OUTSET + OUTSET)).toBe(false);
    // no caller breaks: a painter that never asks lays through the same sink as before
    let laid = 0;
    const counted: WorldSink = { ...sink, add: () => { laid++; } };
    counted.add('box', 0, 0, OUTSET, OUTSET, 0, 0, 1);
    expect(laid).toBeGreaterThan(0);
  });

  it('is four numbers in and a boolean out (held by tsc)', () => {
    type Call = NonNullable<WorldSink['markOver']>;
    const four: Parameters<Call> extends [number, number, number, number] ? true : false = true;
    const yesNo: ReturnType<Call> extends boolean ? true : false = true;
    const optional: undefined extends WorldSink['markOver'] ? true : false = true;
    expect([four, yesNo, optional]).toEqual([true, true, true]);
    // @ts-expect-error the answer is a boolean, not a share of the box
    const wrong: WorldSink = { ...bare, markOver: () => OUTSET };
    expect(typeof wrong.markOver).toBe('function');
  });
});
