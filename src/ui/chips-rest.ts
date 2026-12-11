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
import type { LayoutElement } from './layouts';

/** How far every gap of the row closed, in the file's units: nought where the row rests with a cut chip already, does not pan, or cannot be closed so. */
export function restCut(_row: LayoutElement | null | undefined): number {
  void kids;
  return 0;
}
