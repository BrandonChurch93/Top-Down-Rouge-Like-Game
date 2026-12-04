// The measure of the fit test, tested on itself: its sums are HarfBuzz's own whole lines, it breaks a text
// where a browser does, and a word whose room is made narrower than the word is told as a miss (so a pass of
// tests/ui/fit.test.ts is a finding, not a silence).
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import text from '../../src/data/text.json';
import styles from '../../src/data/ui/styles.json';
import type { LayoutElement } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import widths from '../../src/ui/face-widths.json';
import { clean, judge, lineWidth, wrap } from './fit/measure';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

const rows = (styles as unknown as { styles: Record<string, { font: string; weight: number; tracking_em?: number }> }).styles;
const table = widths as unknown as { missing: string[]; proof: Record<string, { strings: number; worst_em: number; lines: Record<string, number> }> };
const modeOf = (name: string): string => `${rows[name]!.font} ${rows[name]!.weight} ${rows[name]!.tracking_em !== undefined && rows[name]!.tracking_em !== 0 ? 'tracked' : 'plain'}`;
/** A size of one: the widths of the table are in em. */
const EM = 1;
/** The table's widths are rounded at the sixth place (face-widths.py ROUND); a long line adds up some hundred of them. */
const CLOSE = 3;

describe('the measure of the fit test', () => {
  it('holds a width for every way the styles of the data set a word, and the font lacks no character of the text file', () => {
    for (const name of Object.keys(rows)) expect(Object.keys(table.proof), name).toContain(modeOf(name));
    // A mark the face lacks is in no string of the text file: it stands in a layout alone and is a picture, measured by its box (fit.test.ts).
    const said = Object.values((text as unknown as { strings: Record<string, string> }).strings).join('');
    expect(table.missing.filter((ch) => said.includes(ch))).toEqual([]);
  });

  it('adds up to the whole line as HarfBuzz shapes it, for every line the table keeps', () => {
    let lines = 0;
    for (const name of Object.keys(rows)) {
      const tracking = rows[name]!.tracking_em ?? 0;
      for (const [line, whole] of Object.entries(table.proof[modeOf(name)]!.lines)) {
        // The table's whole line is the face's alone; the style's letter spacing is added a letter.
        expect(lineWidth(line, name, EM) - [...line].length * tracking, `${name}: "${line}"`).toBeCloseTo(whole, CLOSE);
        lines += 1;
      }
    }
    expect(lines).toBeGreaterThan(0);
    console.log(`fit-measure: ${lines} whole lines of HarfBuzz added up again from the table, each equal to ${CLOSE} places of an em`);
  });

  it('breaks a text after a space and after a hyphen, and never at a space that does not break', () => {
    const style = Object.keys(rows)[0]!;
    const narrow = lineWidth('m', style, EM);
    expect(wrap('aa bb cc', style, EM, narrow).map((l) => l.line)).toEqual(['aa', 'bb', 'cc']);
    expect(wrap('aa-bb', style, EM, narrow).map((l) => l.line)).toEqual(['aa-', 'bb']);
    expect(wrap('aa\u00a0bb cc', style, EM, narrow).map((l) => l.line)).toEqual(['aa\u00a0bb', 'cc']);
    expect(wrap('aa-\u2060bb', style, EM, narrow).map((l) => l.line)).toEqual(['aa-\u2060bb']);
    expect(clean('  aa \n bb  ')).toBe('aa bb');
    const wide = lineWidth('aa bb cc', style, EM);
    expect(wrap('aa bb cc', style, EM, wide).map((l) => l.line)).toEqual(['aa bb cc']);
  });

  it('tells a miss for every one-line word of the composed screens once its box is as narrow as the word less its own room to spare', () => {
    let tried = 0;
    let missed = 0;
    let tightest = Infinity;
    for (const screen of screenFolders()) {
      for (const { file } of layoutsOf(screen)) {
        for (const { el } of everyElement(file)) {
          if (el.style === undefined || el.size === undefined || el.box === undefined) continue;
          const drawn = el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : el.text;
          if (drawn === undefined || clean(drawn) === '') continue;
          const whole = judge(el, file, drawn);
          if (!whole.fits || whole.allowed > 1) continue;
          tightest = Math.min(tightest, -whole.overX);
          // Take from the box all the room the word leaves, and one line's height of width more: the word is then over.
          const [x, y, w, h] = el.box as [number, number, number, number];
          const narrowed: LayoutElement = { ...el, box: [x, y, w + whole.overX - whole.size, h] };
          tried += 1;
          if (!judge(narrowed, file, drawn).fits) missed += 1;
        }
      }
    }
    expect(tried).toBeGreaterThan(0);
    expect(missed).toBe(tried);
    console.log(`fit-measure: ${tried} one-line words narrowed past their room, ${missed} told as misses; the least room a one-line word has to spare as composed: ${tightest.toFixed(2)} of its layout's units`);
  }, patience('fitMeasureMiss'));
});
