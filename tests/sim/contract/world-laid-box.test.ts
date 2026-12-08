// `WorldSink.laidBox` (R123; the lead's rulings of Dec 4, 2026, 4:36 and 4:57 PM MT and its order of 4:56 PM
// MT): "On the SINK, after the habit of inMark: laidBox?(id), optional: the box in L on the ground about
// every picture the view has laid so far in this picture for the body of the row enemy with that id (the
// sink's pictures alone, not the coded shadow), null where none was laid; absent = cannot say, and the
// marks' painter then lays NO line for an item with a maker's id." The form alone is held here: the scene
// builds the view's side and the marks' painter asks it, each held by its own tests. The one length used is
// the plan's own outset; the ids are counts of this file, no number of the game.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const OUTSET = settingNumber('mark_paint_outset_L');
const BODY = 1;
const OTHER = BODY + 1;

/** A sink as every sink without the word is written: the two calls every sink owes. */
const bare: WorldSink = { add: () => {}, picture: () => {} };

/** A stand-in sink that says it: one body's pictures laid, a square about the origin of half side `half`. */
function saying(half: number): WorldSink {
  const box: LaidBox = { x0: -half, y0: -half, x1: half, y1: half };
  return { ...bare, laidBox: (id) => (id === BODY ? box : null) };
}

/**
 * The one rule the order gives the marks' painter for an item listed with `line`: where the sink cannot say
 * and the item has a maker, no line. What it does with a box or with null is its own.
 */
function mayLayLine(sink: WorldSink, item: { readonly maker?: WorldItem['maker'] }): boolean {
  return item.maker === undefined || sink.laidBox !== undefined;
}

describe('WorldSink.laidBox: the box about the pictures laid so far for one body', () => {
  it('is optional: a sink without it is a sink still, and no line is laid then for an item with a maker', () => {
    expect('laidBox' in bare).toBe(false);
    expect(bare.laidBox?.(BODY)).toBeUndefined();
    expect(mayLayLine(bare, { maker: BODY })).toBe(false);
    // an item with no maker (a field's mark; a boss's too, before the word of Dec 6, 2026, 10:03 PM MT): the sink is not asked
    expect(mayLayLine(bare, {})).toBe(true);
  });

  it('answers a box in L by its lesser corner and its greater, and null where none was laid', () => {
    const sink = saying(OUTSET);
    const box = sink.laidBox?.(BODY);
    expect(box).toEqual({ x0: -OUTSET, y0: -OUTSET, x1: OUTSET, y1: OUTSET });
    expect(box !== null && box !== undefined && box.x0 <= box.x1 && box.y0 <= box.y1).toBe(true);
    expect(sink.laidBox?.(OTHER)).toBeNull();
    // a sink that says it may be asked for any id: the painter is not held back, laid or not
    expect(mayLayLine(sink, { maker: BODY })).toBe(true);
    expect(mayLayLine(sink, { maker: OTHER })).toBe(true);
  });

  it('is one id in and a box or null out (held by tsc)', () => {
    type Call = NonNullable<WorldSink['laidBox']>;
    const one: Parameters<Call> extends [number] ? true : false = true;
    const boxOrNull: ReturnType<Call> extends LaidBox | null ? true : false = true;
    const nullToo: null extends ReturnType<Call> ? true : false = true;
    const optional: undefined extends WorldSink['laidBox'] ? true : false = true;
    expect([one, boxOrNull, nullToo, optional]).toEqual([true, true, true, true]);
    // @ts-expect-error the answer is a box or null, never a yes or no
    const wrong: WorldSink = { ...bare, laidBox: () => true };
    expect(typeof wrong.laidBox).toBe('function');
    const box: LaidBox = { x0: 0, y0: 0, x1: OUTSET, y1: OUTSET };
    // @ts-expect-error a painter reads the box and writes nothing of it
    box.x1 = 0;
    expect(box.x1).toBe(0);
  });
});
