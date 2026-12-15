// THE ROOM OF A ROW'S OWN WORDS BY THE LINES THE PAGE DRAWS (row O3253; tests/ui/binders/pause-name-told.test.ts).
//
// A binder that lays another entry's words in a row gives each line of them the height of its own words by
// src/ui/own-words.ts `growOwnWords`, which counts the lines by `needOf`: the lines a browser makes of the words
// as they are said. The page does not draw those: it draws the lines the breaker tells (src/ui/line-break.ts
// `linesTold`; src/ui/compose.ts hands them to the painter), the record's rules on top of a browser's. Where
// the two count apart the row stood for a line the page never draws.
//
// THE CASE FOUND (the cards' builder, work/reports/land-8.md; MEASURED by the test's probe of Dec 13, 2026,
// 1:04 AM MT): the evolved censer's name, `Thurible of Judgement`, in the computer's file at the first Text size.
// The breaker pairs the last two words of the words with a no-break space before it breaks them (line-break.ts
// `glue`; game-plan/rulings/LR512.md (6)); in the faces' table the name with that space is 447.34 wide and
// holds one line of its box of 448, and with the plain space, as `needOf` reads it, 450.67 and takes two. So
// the name's box was laid 101 high and the page drew one line of 50.5 in it: a row a line too high.
//
// WHAT IS DONE: after `growOwnWords`, each line of a row's own words whose box stands at the browser's count is
// given the height of the lines the page draws; what stands under it in the row moves by the difference and
// the row closes (or opens) by as much. The line's words and their size are not touched, nor the breaker.
//
// PICK (the plan names the lines of a row of the Pause's build, game-plan/SCREENS-run.md l.764, and the glue of
// a line's last two words, game-plan/rulings/LR512.md (6), and is silent on which count a row's box follows
// where the browser's count and the breaker's stand apart): THE BOX FOLLOWS THE LINES THE PAGE DRAWS, for a row
// is as high as its own words (src/ui/binders/pause.ts, the head of `bindBuildList`) and its words are the
// lines a player sees. It holds whichever way the breaker's owner rules the pair: should the breaker tell the
// two lines of the browser's count, nothing is moved here. To undo: take the call of `toldRoom` out of
// src/ui/binders/pause.ts `bindBuildList`.
import { kids } from '../../bind';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, needOf, saidBy } from '../../own-words';
import { sizeAt } from '../../text-size';

const [Y, H] = [1, 3] as const;
/** The carried boxes stand on halves of a unit of the layout: a box of words is its lines' height, up to the next half (own-words.ts `needOf`). */
const HALF = 2;
/** Less than this of a unit is the same place (the files write three decimals at the most). */
const HAIR = 1e-3;

/**
 * Give `line`, a line of the own words of `row`, the height of the lines the page draws of it, where its box
 * stands at the height of the lines a browser makes of them and the breaker tells another count: what begins
 * at the line's foot or under it in the row moves by the difference, and the row's own box closes or opens by
 * as much. What lies beside the line (the row's picture, the line beside it) stays; the binder lays those by
 * the row's height after. Returns the difference, nought where nothing moved: where the line is not shown, the
 * breaker tells nothing of it, the counts are one, or the box does not stand at the browser's count (a room the
 * file keeps over its words is the file's own).
 */
export function toldRoom(row: LayoutElement, line: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>): number {
  if (line.hidden === true || line.box === undefined || line.size === undefined || row.box === undefined) return 0;
  const said = saidBy(line);
  const need = needOf(line, file, said);
  const told = linesTold(line, file, said);
  if (need === null || told === null || told.length === 0 || told.length === need.lines) return 0;
  if (Math.abs(line.box[H]! - need.height) > HAIR) return 0;
  const owed = Math.ceil(told.length * sizeAt(line, file) * (line.line_height ?? LINE_HEIGHT) * HALF - HAIR) / HALF;
  const by = owed - line.box[H]!;
  const foot = line.box[Y]! + line.box[H]!;
  for (const k of kids(row)) {
    if (k === line || k.box === undefined || k.box[Y]! < foot - HAIR) continue;
    k.box = k.box.map((n, i) => (i === Y ? n + by : n));
  }
  line.box = line.box.map((n, i) => (i === H ? n + by : n));
  row.box = row.box.map((n, i) => (i === H ? n + by : n));
  if (told.length > (line.lines ?? 1)) line.lines = told.length;
  return by;
}
