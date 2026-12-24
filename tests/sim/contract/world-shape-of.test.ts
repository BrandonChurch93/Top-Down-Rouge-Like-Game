// `WorldSink.shapeOf` (the scene's builder's ask of Dec 4, 2026, 6:50 PM MT for the flash made at the draw,
// its pick on its own sink on agent/scene-flash 8edd9c24; the lead's ruling of 6:52 PM MT: "WorldSink takes
// the scene's own name and form: shapeOf?, optional, after picture, the numbers picture's own in its order,
// the seventh the colour as wash names it"). A frame's own alpha in one colour, laid where and as `picture`
// lays the frame. The form alone is held here: the scene builds the sink's side and the painters call it,
// each held by its own tests. The one length used is the plan's own outset; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { PictureBend, WorldSink } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const SIZE = settingNumber('mark_paint_outset_L');
const FRAME = 'a-part/a-key';
const WHITE = 0xffffff;

/** A sink as every sink without the word is written: the two calls every sink owes. */
const bare: WorldSink = { add: () => {}, picture: () => {} };

/** What a stand-in sink was asked to lay, in the order asked. */
type Laid = ['picture' | 'shapeOf', ...unknown[]];

/** A stand-in sink that can make a frame's shape: it writes down what it is asked. */
function making(laid: Laid[]): WorldSink {
  return {
    ...bare,
    picture: (...numbers) => { laid.push(['picture', ...numbers]); },
    shapeOf: (...numbers) => { laid.push(['shapeOf', ...numbers]); },
  };
}

/**
 * A painter's guarded laying of a flash: the frame's shape made at the draw where the sink can make it,
 * else its stored flash frame by `picture`, as before the word.
 */
function flash(sink: WorldSink, stored: string): 'made' | 'stored' {
  if (sink.shapeOf) {
    sink.shapeOf(FRAME, 0, 0, SIZE, SIZE, 0, WHITE, 1, undefined, undefined, true);
    return 'made';
  }
  sink.picture(stored, 0, 0, SIZE, SIZE, 0, WHITE, 1, undefined, undefined, true);
  return 'stored';
}

describe('WorldSink.shapeOf: a frame\'s own alpha in one colour, laid where and as `picture` lays the frame', () => {
  it('is optional: a sink without it is a sink still, and a painter that keeps a stored frame lays it by `picture`', () => {
    expect('shapeOf' in bare).toBe(false);
    const laid: Laid[] = [];
    const counted: WorldSink = { ...bare, picture: (...numbers) => { laid.push(['picture', ...numbers]); } };
    expect(flash(counted, `${FRAME}.flash`)).toBe('stored');
    expect(laid.map((l) => l[0])).toEqual(['picture']);
    expect(laid[0]![1]).toBe(`${FRAME}.flash`);
  });

  it('takes the numbers of `picture` in the order of `picture`, the seventh the colour', () => {
    const laid: Laid[] = [];
    const sink = making(laid);
    expect(flash(sink, `${FRAME}.flash`)).toBe('made');
    sink.picture(FRAME, 0, 0, SIZE, SIZE, 0, WHITE, 1, undefined, undefined, true);
    // the same frame, place, size, turn, colour, strength, anchor and `add`, number for number
    expect(laid.map((l) => l[0])).toEqual(['shapeOf', 'picture']);
    expect(laid[0]!.slice(1)).toEqual(laid[1]!.slice(1));
  });

  it('is `picture`\'s own list of numbers, without the foot\'s cut that came after it, and gives nothing back (held by tsc)', () => {
    type Call = NonNullable<WorldSink['shapeOf']>;
    // Both calls can bend, but only picture can cut the foot: a flash is laid whole.
    type Frame = [
      frame: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number,
      ax?: number, ay?: number, add?: boolean,
    ];
    type Actual = [Parameters<WorldSink['picture']>, Parameters<Call>];
    type Expected = [[...Frame, cutFoot?: number, bend?: PictureBend], [...Frame, bend?: PictureBend]];
    const asPicture: Actual extends Expected ? true : false = true;
    const pictureAs: Expected extends Actual ? true : false = true;
    const nothing: ReturnType<Call> extends void ? true : false = true;
    const optional: undefined extends WorldSink['shapeOf'] ? true : false = true;
    expect([asPicture, pictureAs, nothing, optional]).toEqual([true, true, true, true]);
    // @ts-expect-error the frame is named as `picture` names it, by its name in the register, not by a number
    const wrong: WorldSink = { ...bare, shapeOf: (frame: number) => { void frame; } };
    expect(typeof wrong.shapeOf).toBe('function');
  });
});
