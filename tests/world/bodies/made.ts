// THE SINK'S WORD FOR THE TESTS OF THE BODIES' PAINTERS (src/contracts/world.ts, WorldSink.shapeOf; the lead's ruling
// of Dec 4, 2026, 11:12 PM MT: the flash frames the draw can make stand in no pack). A painter of the bodies asks a
// made flash of the sink as `shapeOf('<part>/<key>', ...)`; a sink without the word is laid no such flash
// (flash-laid.test.ts holds that). The tests that read what a painter lays, in which order, colour and opacity, were
// written when every flash was a stored frame `<part>/flash-<key>` laid by `picture`: `withWord` gives their sink the
// word, and writes a made shape down as that test's own `picture` would a frame of the flash's name, with the
// numbers the painter handed. So each still says what it said: where the flash lies in the order, in what colour,
// how strong. Which call a flash arrives by, and under which frame's name, is held by flash-laid.test.ts.
import type { WorldSink } from '../../../src/contracts/world';
import { FLASH } from '../../../src/world/bodies/flash';

/** The flash frame's name of a plain frame: `<part>/<key>` gives `<part>/flash-<key>` (flash.ts, flashFrom, the other way). */
export const flashNameOf = (plain: string): string => {
  const cut = plain.indexOf('/');
  return `${plain.slice(0, cut + 1)}${FLASH.prefix}${plain.slice(cut + 1)}`;
};

/** The sink with the word: a made shape is handed to the sink's own `picture` under its flash frame's name. */
export function withWord<S extends WorldSink>(sink: S): S {
  return { ...sink, shapeOf: (frame, x, y, sx, sy, rot, colour, alpha, ax, ay, add) => { sink.picture(flashNameOf(frame), x, y, sx, sy, rot, colour, alpha, ax, ay, add); } };
}
