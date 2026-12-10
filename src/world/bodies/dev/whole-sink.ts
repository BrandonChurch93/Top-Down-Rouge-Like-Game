// A SINK OF THE DEV PAGE MADE FROM ANOTHER, WITH ALL THE OTHER CAN DO.
// The page hands a body's painter sinks of its own, made by spreading the one the scene gave (dev.ts: handing,
// flashAs). The scene's sink of the draw holds its functions as its own fields; the sink the scene measures a body's
// top into (src/scenes/level/measure.ts, drawnTopOver) holds them by its kind, and a spread takes none of those.
import type { WorldSink } from '../../../contracts/world';

/** The fields of `sink` as a sink of the page's own. */
export function wholeSink(sink: WorldSink): WorldSink {
  return { ...sink };
}
