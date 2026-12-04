// The proof of src/ui/line-break.ts (the lead's mail of Dec 3, 2026, 12:14 PM MT, step 2): "the record's lines
// of every such string as a fixture made once by a command named in the fixture's head (the record's tool run on
// the layouts, its output committed), every row equal on the page, and a red control."
// The fixture is tests/ui/breaks/record-lines.json; its head names the command. No word and no number of the game
// is typed here: the rows, the counts and the names' counts are the fixture's.
import './fit/limit-files';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { catalogueNames, linesFallen, linesTold } from '../../src/ui/line-break';
import { widths } from '../../src/ui/own-words';
import { views } from '../../src/data/index';

interface Row { screen: string; shape: LayoutFile['shape']; text_scale: number; how: string; el: LayoutElement; text: string; lines: string[]; differs?: boolean; n: number }
interface Fixture {
  command: string;
  record: { file: string; last_commit: string };
  names: { all: number; of_two_words: number; hyphened: number };
  counts: { rows: number; rows_that_differ: number; elements_that_differ: number; screens_that_differ: number };
  rows: Row[];
}
const fixture = JSON.parse(readFileSync(new URL('./breaks/record-lines.json', import.meta.url), 'utf8')) as Fixture;
const told = (row: Row): string[] | null => linesTold(row.el, { shape: row.shape, text_scale: row.text_scale }, row.text);
const where = (row: Row): string => `${row.screen} ${row.shape} x${row.text_scale} ${row.how}: ${row.text}`;

describe('the lines of a word by the record\'s rules (src/ui/line-break.ts)', () => {
  it('says nothing until the table of widths has come, and says it cheaply', async () => {
    vi.resetModules();
    const fresh = await import('../../src/ui/line-break');
    const row = fixture.rows.find((r) => r.lines.length > 1)!;
    expect(fresh.linesTold(row.el, { shape: row.shape, text_scale: row.text_scale }, row.text)).toBeNull();
  });

  it('the fixture is the record\'s: its head names the command and the file it was made from', () => {
    expect(fixture.command).toContain('record-lines.py --fixture');
    expect(fixture.record.file).toContain('dk/measure.py');
    expect(fixture.record.last_commit).toMatch(/^[0-9a-f]{40}$/);
    expect(fixture.rows.length).toBe(fixture.counts.rows);
    expect(fixture.rows.filter((r) => r.differs === true).length).toBe(fixture.counts.rows_that_differ);
    expect(fixture.counts.rows_that_differ).toBeGreaterThan(0);
  });

  it('reads the names the record reads: as many, as many of two words, as many with a hyphen', () => {
    const names = catalogueNames();
    expect(new Set(names).size).toBe(fixture.names.all);
    expect(new Set(names.filter((n) => n.includes(' '))).size).toBe(fixture.names.of_two_words);
    expect(new Set(names.filter((n) => /[A-Za-z]-[A-Za-z]/.test(n))).size).toBe(fixture.names.hyphened);
  });

  it('every row of the fixture: the lines told are the record\'s', async () => {
    await widths();
    const other: string[] = [];
    for (const row of fixture.rows) {
      const got = told(row);
      if (got === null || got.length !== row.lines.length || got.some((l, i) => l !== row.lines[i])) other.push(`${where(row)}\n  record ${JSON.stringify(row.lines)}\n  told   ${JSON.stringify(got)}`);
    }
    expect(other.length, other.slice(0, 12).join('\n')).toBe(0);
  });

  it('the lines told hold the letters of the text, in their order, and nothing else but a separator dot fewer', async () => {
    await widths();
    const letters = (s: string): string => s.replace(/[\s\u2060\u2022\u00b7]+/g, '');
    for (const row of fixture.rows) expect(letters(told(row)!.join(' ')), where(row)).toBe(letters(row.text));
  });

  it('RED CONTROL: a row whose record is changed is told from it, and the breaker alone does not pass the rows that differ', async () => {
    await widths();
    // (a) the check sees one word moved over a line's end
    const row = fixture.rows.find((r) => r.lines.length > 1 && r.lines[0]!.includes(' '))!;
    const first = row.lines[0]!;
    const cut = first.lastIndexOf(' ');
    const moved = [first.slice(0, cut), first.slice(cut + 1) + ' ' + row.lines[1]!, ...row.lines.slice(2)];
    expect(moved.join(' ')).toBe(row.lines.join(' '));
    expect(told(row)).not.toEqual(moved);
    // (b) the breaker alone, with none of the record's rules, does not give the record's lines on rows the page broke otherwise
    const red = fixture.rows.filter((r) => r.differs === true).filter((r) => JSON.stringify(linesFallen(r.el, { shape: r.shape, text_scale: r.text_scale }, r.text)) !== JSON.stringify(r.lines));
    expect(red.length).toBeGreaterThan(0);
  });

  it('a word the file sets on one line is not told (the composer does not wrap it), at no cost of a measure', async () => {
    await widths();
    const row = fixture.rows.find((r) => r.text_scale === Math.min(...fixture.rows.map((q) => q.text_scale)))!;
    const { lines: _lines, ...one } = row.el;
    expect(linesTold(one as LayoutElement, { shape: row.shape, text_scale: row.text_scale }, row.text)).toBeNull();
  });

  it('words with an icon beside them are not told: the record\'s tool does not know that room, the painter does', async () => {
    await widths();
    const row = fixture.rows.find((r) => r.lines.length > 1)!;
    expect(told(row)).not.toBeNull();
    expect(linesTold({ ...row.el, icon: row.el.part ?? row.screen }, { shape: row.shape, text_scale: row.text_scale }, row.text)).toBeNull();
  });

  it('the two lists of the record\'s own code are the data\'s (views.lineBreakRules), and this folder keeps no copy of them', () => {
    expect(views.lineBreakRules.little.length).toBeGreaterThan(0);
    expect(views.lineBreakRules.sentenceKeys.length).toBeGreaterThan(0);
    expect(existsSync(new URL('../../src/ui/line-break-rules.json', import.meta.url))).toBe(false);
    const code = readFileSync(new URL('../../src/ui/line-break.ts', import.meta.url), 'utf8');
    expect(code).toContain('views.lineBreakRules.little');
    expect(code).toContain('views.lineBreakRules.sentenceKeys');
  });
});
