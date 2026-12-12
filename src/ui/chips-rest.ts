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
// THE MEASURE (research/round7/compose/KNOWN-ITEMS.md l.210, "cut by the fade through its word"; seen on the built
// page: a chip with four or five units inside the window shows a player nothing, the row's fade lying over it).
// PICK of what "through its word" is, no line of the plan giving a figure: the word of the cut chip has begun
// where the fade begins or before it, and has not ended before the window's edge. The word stands in the middle
// of its plate and is as wide as src/ui/own-words.ts `wordWidth` measures it. Where a word has no measure (the
// table of widths not come yet: the app lays the screen again when it has), the row rests by LR247 (19)'s own
// words alone, with a chip cut by the edge, so that what stands until the table comes is nearest the file.
//
// PICK of the move (LR247 (19) names none): where the row at rest does not stand so, every gap of the row moves
// by the same whole number of the file's units, closer or wider, the least that makes it so; of two as small,
// the closer. A gap closes to no less than one unit and widens by no more than the least gap, so a gap stays a
// gap and at most doubles. The chips keep their widths and their words; the gaps stay equal, and whole, so no
// plate is laid between two pixels where the file laid none; the window and its fade stay. A row that no such
// move brings to rest so is left as its file lays it (three windows at Text size 125 today, on the phones: one
// or two gaps stand before the edge; tests/ui/chips-rest.test.ts names them in its run).
// To undo: return 0 before the move.
import { kids } from './bind';
import type { LayoutElement, LayoutFile } from './layouts';

import { wordWidth } from './own-words';

const [X, W] = [0, 2];
/** Where a row's `fade` names its far side (./layouts.ts: left, right). */
const FAR = 1;
/** One unit of a file: the least a gap is, and the step of a move. */
const UNIT = 1;
/** What a sum of floats may lose. */
const HAIR = 1e-6;

/** By how much every gap of the row moved, in the file's units (under nought: closer): nought where the row rests so already, does not pan, or no move of its gaps gives it. */
export function restCut(row: LayoutElement | null | undefined, file: Pick<LayoutFile, 'shape' | 'text_scale'>): number {
  if (row === null || row === undefined || row.box === undefined || row.content_w === undefined) return 0;
  const edge = row.box[W]!;
  if (row.content_w <= edge + HAIR) return 0;
  const chips = kids(row).filter((k) => k.role === 'chip' && k.box !== undefined).sort((a, b) => a.box![X]! - b.box![X]!);
  if (chips.length <= UNIT) return 0;
  const fadeFrom = edge - (row.fade?.[FAR] ?? 0);
  const words = chips.map((chip) => wordWidth(chip, file));
  // With every gap moved by `by`: is a chip cut by the edge, and its word, where it has a measure, begun where the fade begins or before and not ended before the edge?
  const rests = (by: number): boolean => chips.some((chip, i) => {
    const from = chip.box![X]! + by * i;
    if (from >= edge - HAIR || from + chip.box![W]! <= edge + HAIR) return false;
    if (words.includes(null)) return true;
    const word = from + (chip.box![W]! - words[i]!) / 2;
    return word <= fadeFrom + HAIR && word + words[i]! >= edge - HAIR;
  });
  if (rests(0)) return 0;
  const least = Math.floor(Math.min(...chips.slice(UNIT).map((c, i) => c.box![X]! - chips[i]!.box![X]! - chips[i]!.box![W]!)) + HAIR);
  for (let far = UNIT; far <= least; far += UNIT) {
    // The closer first; a gap closes to no less than one unit.
    const by = [-far, far].find((move) => least + move >= UNIT && rests(move));
    if (by === undefined) continue;
    chips.forEach((chip, i) => { chip.box = chip.box!.map((n, at) => (at === X ? n + by * i : n)); });
    row.content_w += by * (chips.length - UNIT);
    return by;
  }
  return 0;
}
