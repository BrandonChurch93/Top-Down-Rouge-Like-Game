// The cure's line, for a SHEET alone (the lead's order of Dec 4, 2026, 3:55 PM MT: "THE CURE (the rim stroked
// again above the bodies as a thin line, the fill staying under): NOT built yet. A SHEET first, nothing
// built"; "at most two widths of the line"). Nothing of the game reads this file: a dev page lays it
// (dev/rim-over.ts), and the game's own marks stand as built.
//
// A danger mark's rim is its last two strokes (paint.ts, paintDanger): the dark outer edge and the pale
// inner edge. `rim` lays them a second time, exactly as the mark's painter laid them, with the same card,
// the same widths and the same colours, so the line on the sheet is no new shape and no new number.
// The two lines of the sheet, both the mark's own (PICK: the order names no width; GAME-PLAN-settings.md
// section 3 names the two edges and no third):
//   pale   the pale inner edge alone: the thinner line.
//   whole  the dark outer edge and the pale inner edge: the rim whole, the wider line.
// A holed mark (hole.ts) gets no line here: none is on the sheet, and its sides would want the hole's cut.
// A look the marks have no shape for gets none either. To undo: delete this file and dev/rim-over.ts.
import type { WorldItem, WorldSink } from '../../../contracts/world';
import { holeOf } from '../hole';
import { flashes, paintNumbers } from '../numbers';
import { cardOf, strikesNow, widths } from '../paint';
import { stroke, type Card, type Lay } from '../shapes';

export const RIM_LINES = ['pale', 'whole'] as const;
export type RimLine = (typeof RIM_LINES)[number];

/** The rim of the danger mark of `it`, laid again: never throws, and lays nothing where it has no shape. */
export function rim(it: WorldItem, sink: WorldSink, line: RimLine): void {
  let card: Card;
  try {
    if (holeOf(it)) return;
    card = cardOf(it);
  } catch {
    return;
  }
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const w = widths(n, sink.pointL, true, sink.pixelL);
  const lay = (colour: number): Lay => (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, colour, 1, p0, p1);
  if (line === 'whole') stroke(lay(strikesNow(it, sink) && flashes(sink.flashing) ? n.palette.bright : n.edge), card, n.outsetL, w.dark);
  stroke(lay(n.palette.bright), card, n.outsetL - w.dark, w.pale);
}
