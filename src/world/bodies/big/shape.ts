// A KEY'S SHAPE IN ONE COLOUR (the lead's order of Dec 4, 2026, 11:12 PM MT, ruled 11:18 PM MT): what the big
// bodies' painters lay for the white of a hit, for the tint of a reduced hit and for the lines of the veteran
// ring. It was a stored picture, the part's `flash-<key>` frame: the key's own shape in white (build.py and each
// derive.py: `flash/<key>.png`, the key's alpha and nothing else), tinted at the draw. The contract's sink makes
// that shape at the draw from the key's own frame (src/contracts/world.ts, WorldSink.shapeOf: "the frame's own
// alpha in the colour ... laid where and as `picture` lays the frame"), so the sheets need not hold a second
// picture of every key. tests/world/bodies/big/flash.test.ts holds the rule to every file and the lays call for call.
//
// THE RULE HERE: where the sink has the word, the key's own frame is asked by its own name and numbers; where it
// has not (a sink that measures), the stored frame by `picture`, if the book still holds one; else nothing.
import type { WorldSink } from '../../../contracts/world';
import type { FrameBook } from '../regular';

/** What a part's frame of a key's white shape is named by: `<part>/flash-<key>`, in the packs that still hold it. */
export const STORED_SHAPE = 'flash-';

/** A frame's size in L and its anchor, as the book answers them. */
type Frame = NonNullable<ReturnType<FrameBook>>;

/**
 * The shape of the key `key` of the part `part` in the colour `colour` at the strength `alpha`, about (x, y) and
 * turned by `rot`. `plain` is the key's own frame as the book answered it; `sizeOf` gives the two lengths a frame
 * is laid at (its size in L by the body's scale, the mirror of its facing and its squash), asked of the frame that
 * is laid, so that either way lays its own frame by its own numbers.
 */
export function layShape(sink: WorldSink, frames: FrameBook, part: string, key: string, plain: Frame, sizeOf: (f: Frame) => readonly [number, number], x: number, y: number, rot: number, colour: number, alpha: number): void {
  if (sink.shapeOf !== undefined) {
    const [w, h] = sizeOf(plain);
    sink.shapeOf(`${part}/${key}`, x, y, w, h, rot, colour, alpha, plain.ax, plain.ay);
    return;
  }
  const name = `${part}/${STORED_SHAPE}${key}`, stored = frames(name);
  if (!stored) return;
  const [w, h] = sizeOf(stored);
  sink.picture(name, x, y, w, h, rot, colour, alpha, stored.ax, stored.ay);
}
