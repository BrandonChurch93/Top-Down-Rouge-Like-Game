// The cure's line, on a dev page alone until R123 stands (the lead's order of Dec 4, 2026, 3:55 PM MT: "THE
// CURE (the rim stroked again above the bodies as a thin line, the fill staying under)"; its ruling of
// 4:34 PM MT: "THE PALE LINE ALONE, the mark's own pale edge at its own width ..., drawn once more above
// the bodies ...; NEVER THE WHOLE RIM; NEVER ACROSS THE MARK'S OWN MAKER"; "no line at all is laid on a
// mark's tick where the mark lies whole inside its maker's box"). Nothing of the game reads this file: a
// dev page lays it (dev/rim-over.ts), and the game's own marks stand as built.
//
// A danger mark's rim is its last two strokes (paint.ts, paintDanger): the dark outer edge and the pale
// inner edge. `rim` lays them a second time, exactly as the mark's painter laid them, with the same card,
// the same widths and the same colours, so the line is no new shape and no new number.
// The two lines, both the mark's own (GAME-PLAN-settings.md section 3 names the two edges and no third):
//   pale   the pale inner edge alone: the line the lead ruled.
//   whole  the dark outer edge and the pale inner edge: the rim whole, kept for the sheets that set the
//          two side by side (the ruling: "NEVER THE WHOLE RIM" in the game).
// THE MAKER'S BOX (the lead's yes of 4:56 PM MT to my pick; the contract's names of 4:57 PM MT, R123: the
// sink's `laidBox?(id)`, "the box about every picture the view has laid SO FAR in this picture for the
// enemy item with that id"): the line is laid less that box, by the cut of a holed mark (hole.ts,
// holedSink: no new geometry; the round rim of a cut piece lies off its circle by the holed mark's own
// share of the pale edge, numbers.ts STRIP.rimOff). A mark that lies whole inside the box is cut whole: no
// line at all, so the hoop about a body's feet on the first tick of its strike never shows.
// A holed mark (hole.ts) gets no line here (the ruling of 4:45 PM MT: "not listed again: ... a holed mark").
// A look the marks have no shape for gets none either. To undo: delete this file and dev/rim-over.ts.
import type { WorldItem, WorldSink } from '../../../contracts/world';
import { holeOf, holedSink, type Hole } from '../hole';
import { STRIP, flashes, paintNumbers } from '../numbers';
import { cardOf, darkWide, strikesNow, widths } from '../paint';
import { stroke, type Card, type Lay } from '../shapes';

export const RIM_LINES = ['pale', 'whole'] as const;
export type RimLine = (typeof RIM_LINES)[number];

/** A box on the ground in L, its lesser corner and its greater: the contract's LaidBox (R123). */
export interface Box { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number }

/** The box as a hole to cut by, or null where it is no box: no width, no height, a number that is none. */
function holeOfBox(box: Box | null): Hole | null {
  if (!box) return null;
  const half = (box.x1 - box.x0) / 2;
  const wide = (box.y1 - box.y0) / 2;
  const x = box.x0 + half;
  const y = box.y0 + wide;
  if (!(half > 0) || !(wide > 0) || !Number.isFinite(half) || !Number.isFinite(wide) || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x, y, ux: 1, uy: 0, half, wide };
}

/**
 * The rim of the danger mark of `it`, laid again: never throws, and lays nothing where it has no shape.
 * `box`: its maker's box, which the line never enters; null where it has none. Answers whether any part
 * was laid.
 */
export function rim(it: WorldItem, sink: WorldSink, line: RimLine, box: Box | null = null): boolean {
  let laid = false;
  try {
    if (holeOf(it)) return false;
    const card: Card = cardOf(it);
    const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
    const w = widths(n, sink.pointL, true, sink.pixelL);
    const hole = holeOfBox(box);
    let into = sink;
    if (hole) {
      // What reaches the picture is counted at the picture's own sink: a piece cut whole lays nothing.
      const counted = Object.create(sink) as { -readonly [K in keyof WorldSink]: WorldSink[K] };
      counted.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => { laid = true; sink.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1); };
      const lap = sink.pixelL !== undefined && sink.pixelL > 0 ? sink.pixelL * STRIP.lap : 0;
      into = holedSink(counted, hole, w.pale * STRIP.rimOff, lap, lap * STRIP.lapMost);
    }
    const lay = (colour: number): Lay => (shape, x, y, sx, sy, rot, p0, p1) => {
      if (!hole) laid = true;
      into.add(shape, x, y, sx, sy, rot, colour, 1, p0, p1);
    };
    if (line === 'whole') stroke(lay(strikesNow(it, sink) && flashes(sink.flashing) ? n.palette.bright : n.edge), card, n.outsetL, darkWide(w));
    stroke(lay(n.palette.bright), card, n.outsetL - w.dark, w.pale);
  } catch {
    // A throw must never stop the picture: what was laid before it stays.
  }
  return laid;
}
