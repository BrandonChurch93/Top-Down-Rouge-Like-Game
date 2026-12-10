// A WORD OF ONE LINE THAT THE PAGE DRAWS ON MORE (row O2521, my own found row of Dec 9, 2026, the belief behind
// O2507: a tag of the chest's list stood on two lines in a row of one).
//
// THE CAUSE, READ. At a Text size over the first the composer asks the record's breaker for the lines of every
// word that grows, whatever lines its element has, and the painter draws the lines it is told
// (src/ui/line-break.ts `linesTold`). src/ui/binders/g2/row-lines.ts read `given > ONE_LINE ? linesTold(...) :
// [said]` in `bodyOf` and in `linedBody`: a word whose element has one line was never asked of the breaker, and
// its body was told as one line's, whatever the page draws.
//
// THE RULE HELD HERE: every word of one line on a carried file of the screens whose rows are laid by their
// ink (the Pause, the results, the Outfitter), at every Text size over the first, set in the least room a row
// could cut for it (as wide as its longest piece that no line may break): where the breaker tells more lines
// than the element has, neither reading tells a body (as each already says of a word of more lines than one:
// "the body cannot be told"), so that no row is laid by one line of a word drawn on two.
//
// No number of the game is typed: the widths are the measure's own.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { screens as outfitter } from '../../../src/ui/binders/outfitter';
import { screens as pause } from '../../../src/ui/binders/pause';
import { screens as results } from '../../../src/ui/binders/results';
import { bodyOf, linedBody } from '../../../src/ui/binders/g2/row-lines';
import { linesTold } from '../../../src/ui/line-break';
import { saidBy, widestPiece, widths } from '../../../src/ui/own-words';
import type { LayoutElement } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import { carried, G2_READS_FILES_MS } from './g2-kit';

const [X, Y, , H] = [0, 1, 2, 3] as const;
const ONE_LINE = 1;
/** The first Text size, as a file says it. */
const FIRST = Math.min(...textScales());
/** As many faults as the failure's message names, the test's own. */
const NAMED = 'bodyOf'.length;

describe('the body of a word of one line', () => {
  beforeAll(async () => { await widths(); });
  it('is not told where the page draws the word on more lines than its element has', () => {
    const faults: string[] = [];
    let [words, asked] = [0, 0];
    for (const screen of [...pause, ...results, ...outfitter]) {
      for (const c of carried(screen)) {
        if (!(c.file.text_scale > FIRST)) continue;
        for (const el of each(c.file.elements)) {
          if ((el.lines ?? ONE_LINE) !== ONE_LINE || el.box === undefined || el.icon !== undefined) continue;
          if (bodyOf(el, c.file) === null && linedBody(el, c.file) === null) continue;
          words += 1;
          const least = widestPiece(el, c.file);
          if (least === null) continue;
          const cut: LayoutElement = { ...el, box: [el.box[X]!, el.box[Y]!, least, el.box[H]!] };
          const told = linesTold(cut, c.file, saidBy(cut));
          if (told === null || told.length <= ONE_LINE) continue;
          asked += 1;
          for (const [name, body] of [['bodyOf', bodyOf(cut, c.file)], ['linedBody', linedBody(cut, c.file)]] as const) {
            if (body !== null) faults.push(`${screen} ${c.name}: "${el.name}" in a room ${least} wide is drawn on ${told.length} lines and ${name} tells a body of one`);
          }
        }
      }
    }
    console.log(`the body of a word of one line: ${words} words with a body, ${asked} drawn on more lines in their least room, ${faults.length} bodies told of one line`);
    expect(asked).toBeGreaterThan(0);
    expect(faults.length, faults.slice(0, NAMED).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);
});
