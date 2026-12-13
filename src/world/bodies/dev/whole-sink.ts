// A SINK OF THE DEV PAGE MADE FROM ANOTHER, WITH ALL THE OTHER CAN DO.
// The page hands a body's painter sinks of its own, made by spreading the one the scene gave (dev.ts: handing,
// flashAs). The scene's sink of the draw holds its functions as its own fields; the sink the scene measures a body's
// top into (src/scenes/level/measure.ts, drawnTopOver) holds them by its kind, and a spread takes none of those.
import type { WorldSink } from '../../../contracts/world';

/**
 * The fields of `sink` as a sink of the page's own, with `add`, `picture` and, where it has the word, `shapeOf`
 * handed on to `sink` itself: what a measuring sink keeps (its top) it keeps in itself.
 */
export function wholeSink(sink: WorldSink): WorldSink {
  const made: WorldSink = {
    ...sink,
    add: (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => { sink.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot) => { sink.picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot); },
  };
  if (sink.shapeOf === undefined) return made;
  return { ...made, shapeOf: (frame, x, y, sx, sy, rot, colour, alpha, ax, ay, add) => { sink.shapeOf!(frame, x, y, sx, sy, rot, colour, alpha, ax, ay, add); } };
}
