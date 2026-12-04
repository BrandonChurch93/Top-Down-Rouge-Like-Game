// The lines of words that stand beside an icon (src/ui/line-break.ts `linesTold`, its `taken`). The record's
// tool does not know the room an icon leaves (compose.py l.1391) and hands a browser the words as they are;
// the page's canvas wrapped them so, and a name was broken over two lines (MEASURED Dec 4, 2026: teach_captions
// teach_first_hand, sideways phone at 150%). The lead's ruling of Dec 4, 2026, 6:22 AM MT: the breaker is told
// the room an icon leaves. Here the breaker's own clauses, on the rows of the record's fixture; the composed
// screens in the four windows are read by tests/ui/breaks/page-lines.mjs. No word and no number of the game is
// typed: the rows are the fixture's, an icon's width here is the word's own size (a square as high as a letter).
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesTold } from '../../src/ui/line-break';
import { widths } from '../../src/ui/own-words';
import { READS_FILES_MS } from './fit/patience';

interface Row { screen: string; shape: LayoutFile['shape']; text_scale: number; how: string; el: LayoutElement; text: string; lines: string[] }
const rows = (JSON.parse(readFileSync(new URL('./breaks/record-lines.json', import.meta.url), 'utf8')) as { rows: Row[] }).rows.filter((row) => row.lines.length > 1 && row.el.box !== undefined);
const fileOf = (row: Row): Pick<LayoutFile, 'shape' | 'text_scale'> => ({ shape: row.shape, text_scale: row.text_scale });
/** The row's element with an icon beside its words: the icon's name is the row's own part or screen, no name of the kit is needed by the breaker. */
const withIcon = (row: Row): LayoutElement => ({ ...row.el, icon: row.el.part ?? row.screen });
/** The row's element in a box narrower by `by`. */
const narrower = (row: Row, by: number): LayoutElement => ({ ...row.el, box: [row.el.box![0]!, row.el.box![1]!, row.el.box![2]! - by, row.el.box![3]!] });
const where = (row: Row): string => `${row.screen} ${row.shape} x${row.text_scale}: ${row.text}`;

describe('the lines of words beside an icon (src/ui/line-break.ts, `taken`)', () => {
  it('an icon that takes nothing of the room (it stands over the words): the lines are those of the words alone', async () => {
    await widths();
    const off = rows.filter((row) => JSON.stringify(linesTold(withIcon(row), fileOf(row), row.text, 0)) !== JSON.stringify(linesTold(row.el, fileOf(row), row.text)));
    expect(off.map(where)).toEqual([]);
    expect(rows.length).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('an icon that takes a width of the room: the lines are those of the words alone in a box narrower by that width', async () => {
    await widths();
    const off = rows.filter((row) => JSON.stringify(linesTold(withIcon(row), fileOf(row), row.text, row.el.size!)) !== JSON.stringify(linesTold(narrower(row, row.el.size!), fileOf(row), row.text)));
    expect(off.map(where)).toEqual([]);
  }, READS_FILES_MS);

  it('RED CONTROL: the width taken is read: some row breaks otherwise beside an icon as wide as half its box than beside none', async () => {
    await widths();
    const moved = rows.filter((row) => JSON.stringify(linesTold(withIcon(row), fileOf(row), row.text, row.el.box![2]! / 2)) !== JSON.stringify(linesTold(row.el, fileOf(row), row.text)));
    expect(moved.length).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('the room an icon takes not told: the words are not told, as before (the painter wraps them)', async () => {
    await widths();
    expect(rows.filter((row) => linesTold(withIcon(row), fileOf(row), row.text) !== null).map(where)).toEqual([]);
  }, READS_FILES_MS);
});
