// The words of a text drawn in another colour (the record's `hl`: research/round7/compose/SCHEMA.md l.138,
// "words inside the text drawn in another colour (default the gold of numbers), plain treatments only";
// compose.py l.955 to l.956: every place a string of the list stands is drawn in the element's `hl_color`,
// else the styles'). The composer hands the strings and the colour on the word; the painter shows a copy of the
// word in that colour inside each run's band (src/ui/paint.ts, `LitWord`). Here: where the runs are in the drawn lines, and the bands of the word's
// canvas their letters lie in. No picture library is read here, so a test reads this under Node.
import type { Paint } from './compose';
import { NBSP, WJ } from './own-words';

/** The strings of a text that are drawn in another colour, and that colour. */
export interface Lit { words: readonly string[]; color: Paint }

/** A run of a drawn line's letters: from its `from`th up to, not with, its `to`th. */
export interface Run { line: number; from: number; to: number }

/** A string as it is compared: a no-break space is a space, a word joiner is nothing (src/ui/line-break.ts lays both into a line). */
const plain = (s: string): string => s.split(WJ).join('').split(NBSP).join(' ');
const isSpace = (ch: string | undefined): boolean => ch === ' ' || ch === NBSP;

/**
 * The runs of the drawn lines that the strings cover, by line and then by place. Every place a string stands
 * is covered (compose.py l.955 replaces each wherever it is). The lines are read as one text, a line's end a
 * space: a string of two words whose space the lines break at is a run on each line. Strings that meet or lie
 * over one another are one run. A run holds a word joiner that lies between its letters.
 */
export function litRuns(lines: readonly string[], words: readonly string[]): Run[] {
  // The text as compared, and for each of its letters the line and the place it came from; a line's end is a space of no line.
  let text = '';
  const from: { line: number; at: number }[] = [];
  lines.forEach((line, l) => {
    if (l > 0) { text += ' '; from.push({ line: -1, at: 0 }); }
    for (let at = 0; at < line.length; at += 1) {
      const ch = line[at]!;
      if (ch === WJ) continue;
      text += ch === NBSP ? ' ' : ch;
      from.push({ line: l, at });
    }
  });
  const covered = new Array<boolean>(text.length).fill(false);
  for (const word of words) {
    const w = plain(String(word));
    if (w === '') continue;
    for (let i = text.indexOf(w); i >= 0; i = text.indexOf(w, i + w.length)) covered.fill(true, i, i + w.length);
  }
  const runs: Run[] = [];
  let open: Run | null = null;
  for (let i = 0; i < text.length; i += 1) {
    const { line, at } = from[i]!;
    if (!covered[i] || line < 0 || (open !== null && open.line !== line)) { open = null; if (!covered[i] || line < 0) continue; }
    if (open === null) { open = { line, from: at, to: at + 1 }; runs.push(open); } else open.to = at + 1;
  }
  return runs;
}

/** A word as its canvas lays it: its lines, how wide the first letters of a line are, where a line begins, a line's height, the room between letters, the canvas's room about the lines and its whole size. */
export interface LaidLines {
  lines: readonly string[];
  /** The width of the first `upTo` letters of a line. */
  wide: (line: number, upTo: number) => number;
  /** Where a line begins, from the left of the lines' own room (a centred or a right line begins further right). */
  left: (line: number) => number;
  lineHeight: number;
  /** The room between two letters (the word's letter spacing), in the canvas's px. */
  spacing: number;
  /** The canvas's room about the lines, on every side. */
  pad: number;
  width: number;
  height: number;
}

/**
 * The bands of the word's canvas that the runs' letters lie in: a run's line top to foot, from where the run
 * begins to where it ends. A run is cut where no letter is: at the middle of the space before it or after it,
 * else half the letter spacing after the letter before; a run from its line's beginning reaches the canvas's
 * left edge, one to its line's end the right edge, the first line the canvas's top, the last its foot. So a
 * letter's overhang, its soft edge and the canvas's room about the lines are of the letter's own colour.
 */
export function litBands(runs: readonly Run[], laid: LaidLines): { x: number; y: number; width: number; height: number }[] {
  const last = laid.lines.length - 1;
  return runs.map((run) => {
    const line = laid.lines[run.line] ?? '';
    const cut = (at: number): number => laid.pad + laid.left(run.line) + (isSpace(line[at]) ? (laid.wide(run.line, at) + laid.wide(run.line, at + 1)) / 2 : laid.wide(run.line, at) + laid.spacing / 2);
    // Before the run: the space that ends just before it, else the letter spacing after the letter before it.
    const x0 = run.from <= 0 ? 0 : isSpace(line[run.from - 1]) ? cut(run.from - 1) : cut(run.from);
    const x1 = run.to >= line.length ? laid.width : cut(run.to);
    const y0 = run.line <= 0 ? 0 : laid.pad + run.line * laid.lineHeight;
    const y1 = run.line >= last ? laid.height : laid.pad + (run.line + 1) * laid.lineHeight;
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  });
}
