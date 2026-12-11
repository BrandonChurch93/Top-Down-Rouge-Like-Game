// A ROW OF CHIPS THAT PANS RESTS WITH A CUT CHIP AT ITS EDGE (row O2679 of work/OWED.md, floor reader 7's find).
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.334, LR247 (19): "The Bestiary land row is one row of chips. Where the
// nine do not fit, the row scrolls sideways with the cut chip showing at the edge, and the chosen chip is brought
// into view." research/round7/compose/KNOWN-ITEMS.md l.210: "a chip row that scrolls rests with its last chip in
// view, cut by the fade through its word".
//
// WHAT STOOD: the carried files lay the chips by their words at one gap, and where the row's window ends is
// chance. In the computer's Bestiary at Text size 125 the window's edge fell in the gap after the sixth chip (the
// seventh began one unit past it): six whole chips and none cut; the other eleven of the screen's twelve (four
// windows, three Text sizes) show one cut chip. The files stay byte for byte the carry's, so the binder lays it.
//
// PICK (LR247 (19) names the cut chip and no measure of it; the carried files show as little as 4 units of it,
// the sideways phone at Text size 125): where the row at rest cuts no chip and more of it lies past the edge, every
// gap of the row closes by the same whole number of the file's units, the least that brings the next chip one
// unit into the window. The chips keep their widths and their words; the gaps stay equal, and whole, so no plate
// is laid between two pixels where the file laid none. A row whose gaps cannot give that much is left as it is.
// To undo: return 0 before the move.
import { kids } from './bind';
import type { LayoutElement, LayoutFile } from './layouts';

const [X, W] = [0, 2];
/** One unit of a file: the least a gap closes by, and how far in the next chip begins at the least. */
const UNIT = 1;
/** How many chips stand before the first gap. */
const FIRST = 1;
/** What a sum of floats may lose. */
const HAIR = 1e-6;

/** How far every gap of the row closed, in the file's units: nought where the row rests with a cut chip already, does not pan, or cannot be closed so. */
export function restCut(row: LayoutElement | null | undefined, file: Pick<LayoutFile, 'shape' | 'text_scale'>): number {
  void file;
  if (row === null || row === undefined || row.box === undefined || row.content_w === undefined) return 0;
  const edge = row.box[W]!;
  if (row.content_w <= edge + HAIR) return 0;
  const chips = kids(row).filter((k) => k.role === 'chip' && k.box !== undefined).sort((a, b) => a.box![X]! - b.box![X]!);
  // A chip the window's far edge cuts: begun before it, ended past it. The row rests as the plan says.
  if (chips.some((c) => c.box![X]! < edge - HAIR && c.box![X]! + c.box![W]! > edge + HAIR)) return 0;
  // The next chip: the first that begins at the edge or past it; the gaps before it are as many as the chips before it.
  const next = chips.findIndex((c) => c.box![X]! >= edge - HAIR);
  if (next <= 0) return 0;
  const by = Math.ceil((chips[next]!.box![X]! - edge + UNIT) / next / UNIT - HAIR) * UNIT;
  const least = Math.min(...chips.slice(FIRST).map((c, i) => c.box![X]! - chips[i]!.box![X]! - chips[i]!.box![W]!));
  // The gaps stay gaps: one that would close to nothing is not closed.
  if (by <= 0 || by > least - HAIR) return 0;
  chips.forEach((chip, i) => { chip.box = chip.box!.map((n, at) => (at === X ? n - by * i : n)); });
  row.content_w -= by * (chips.length - FIRST);
  return by;
}
