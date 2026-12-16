// The row of the setting of the second thumb's aim in the plan's table of the settings (kit/addenda/064, written by
// the lead on Brandon's yes of Dec 16, 2026, 9:56 AM MT; the lead's order pr478 of that day, road one). The addendum
// lays one setting the plan does not hold and writes its row "in the form of the table" of the plan's settings file;
// the Settings screen is made of the rows of that table as the data carries them
// (src/data/plan-tables/GAME-PLAN-settings.json), so a setting with no row there has no row on the screen. The data
// holds the addendum's row as a row of that table, by the addendum's row of pipeline/addenda-rows.where.tsv;
// pipeline/tests/addendarows.test.mjs holds every such row and the reader's stops. Held here is what addendum 064's
// own words say of its one.
// No name, no cell and no number is typed here: the row is read from the addendum's table, the plan's file, the line
// of its table and the lines of the four rows from the addendum's own sentence, and the setting's value from the
// data. The words typed here are no values and are others' own: the two names of columns are the words of the header
// of the plan's settings table; "in the form of the table of" and "beside the ... rows of the touch control" are the
// wording of the addendum's own sentence under its heading, by which the file and the lines are found.
// WHAT HOLDS WHAT: case 1 holds the DATA's table against the addendum's row. Case 2 holds the row's PLACE against
// the addendum's sentence ("beside" names no side: either side is held; the side taken is the where-file's, a PICK
// said there). Case 3 holds the row against the setting the data holds, and the plan's own rows as the plan's.
// The code that reads the row is the apps' builder's (the Settings screen).
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import settingsTables from '../../src/data/plan-tables/GAME-PLAN-settings.json';
import tablesProvenance from '../../src/data/provenance/plan-tables.json';
import { COUNT_WORDS, READS_CARRIED_FILES_MS, held, lines } from './addendum-list';

const WHERE = 'pipeline/addenda-rows.where.tsv';
const DIR = 'kit/addenda';
const NUMBER = '064';
/** The columns of the plan's settings table this file reads a row by, as the table's own header writes them. */
const NAME = 'Setting name', DEFAULT = 'Default';
const cellsOf = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());
const bare = (cell: string): string => cell.replace(/^`(.*)`$/, '$1');
type Laid = { row: number; file: string; line: number; heading: string; where: { file: string; line: number } };
type Source = { headerLine: number; rowLines: (number | null)[]; laid?: Laid[] };
const data = settingsTables as unknown as { file: string; tables: { id: string; header: string[]; rows: string[][] }[] };
const sources = tablesProvenance as unknown as Record<string, { file: string; tables: Record<string, Source> } | undefined>;

/** The addendum as its one row of the where-file names it, and what its sentence under the heading says of the plan. */
const addendum = () => {
  const where = existsSync(new URL(`../../${WHERE}`, import.meta.url)) ? lines(WHERE) : [];
  const rows = where.map((l, i) => ({ cells: l.split('\t'), line: i + 1 })).filter((r) => (r.cells[0] ?? '').startsWith(`${NUMBER}-`));
  const none = { rows, file: '', heading: '', planFile: '', behind: '', header: [] as string[], laid: [] as { cells: string[]; line: number }[], said: null as RegExpExecArray | null };
  if (rows.length !== 1) return none;
  const file = `${DIR}/${rows[0]!.cells[0]}`, heading = rows[0]!.cells[1]!;
  const text = lines(file), start = text.findIndex((l) => l.trim() === heading);
  if (start < 0) return none;
  const end = text.findIndex((l, i) => i > start && /^#{1,6} /.test(l));
  const under = text.slice(start + 1, end < 0 ? text.length : end).map((l, i) => ({ text: l, line: start + 2 + i }));
  const table = under.filter((l) => l.text.startsWith('|'));
  const said = under.map((l) => /in the form of the table of `([^`]+)` \(line (\d+)\), beside the ([a-z]+) rows of the touch control \(lines (\d+) to (\d+)\)/.exec(l.text)).find((m) => m !== null) ?? null;
  return { rows, file, heading, planFile: rows[0]!.cells[2] ?? '', behind: rows[0]!.cells[3] ?? '', header: table.length === 0 ? [] : cellsOf(table[0]!.text), laid: table.slice(2).map((l) => ({ cells: cellsOf(l.text), line: l.line })), said };
};

describe('the row of the setting of the second thumb\'s aim in the table of the settings (addendum 064)', () => {
  const a = addendum();
  /** The table of the data the addendum's sentence names: of the file it names, with its header at the line it names. */
  const slug = a.said === null ? undefined : Object.keys(sources).find((s) => sources[s]!.file === a.said![1]);
  const source = slug === undefined ? undefined : Object.values(sources[slug]!.tables).find((t) => t.headerLine === Number(a.said![2]));
  const id = slug === undefined || source === undefined ? undefined : Object.keys(sources[slug]!.tables).find((k) => sources[slug]!.tables[k] === source);
  const table = data.tables.find((t) => t.id === id);
  const column = (word: string): number => (table === undefined ? -1 : table.header.indexOf(word));
  const placeOf = (row: { cells: string[] }): number[] => (table === undefined ? [] : table.rows.map((cells, i) => (cells[column(NAME)] === row.cells[column(NAME)] ? i : -1)).filter((i) => i >= 0));

  it('holds the row the addendum writes as a row of the data\'s table of the settings, cell for cell, from the addendum\'s file and line', () => {
    expect(a.rows, `the one row of ${WHERE} that names addendum ${NUMBER}`).toHaveLength(1);
    expect(a.said, `${a.file}: the sentence under ${a.heading} that names the plan's table`).not.toBeNull();
    expect(a.said![1], 'the file the where-file names is the file the sentence names').toBe(`${data.file.slice(0, data.file.lastIndexOf('/'))}/${a.planFile}`);
    expect(data.file).toBe(a.said![1]);
    expect(table, `the table of ${a.said![1]} with its header at line ${a.said![2]}`).toBeDefined();
    expect(table!.header).toEqual(a.header);
    expect(column(NAME)).toBeGreaterThanOrEqual(0);
    expect(a.laid.length).toBeGreaterThan(0);
    for (const row of a.laid) {
      const at = placeOf(row);
      expect(at, `${row.cells[column(NAME)]}: one row of the table ${id}`).toHaveLength(1);
      expect(table!.rows[at[0]!]).toEqual(row.cells);
      expect(source!.rowLines[at[0]!], 'no line of the plan\'s file').toBeNull();
      expect((source!.laid ?? []).filter((l) => l.row === at[0])).toEqual([{ row: at[0], file: a.file, line: row.line, heading: a.heading, where: { file: WHERE, line: a.rows[0]!.line } }]);
    }
    expect(source!.laid ?? []).toHaveLength(a.laid.length);
  }, READS_CARRIED_FILES_MS);

  it('stands beside the rows of the touch control the addendum names by their lines, straight behind the row the where-file names', () => {
    expect(a.rows).toHaveLength(1);
    expect(a.said).not.toBeNull();
    expect(table).toBeDefined();
    const from = Number(a.said![4]), to = Number(a.said![5]);
    const touch = source!.rowLines.map((l, i) => (l !== null && l >= from && l <= to ? i : -1)).filter((i) => i >= 0);
    expect(touch, `the rows of lines ${from} to ${to}`).toHaveLength(COUNT_WORDS.indexOf(a.said![3]!) + 1);
    expect(touch.length).toBeGreaterThan(0);
    expect(a.laid.length).toBeGreaterThan(0);
    const places = a.laid.flatMap((row) => placeOf(row)).sort((x, y) => x - y);
    expect(places).toHaveLength(a.laid.length);
    const first = touch[0]!, last = touch[touch.length - 1]!;
    // one run of rows, with no row of the plan between it and the four
    expect(places.map((p, i) => p - places[0]! - i).every((d) => d === 0)).toBe(true);
    expect([first - a.laid.length, last + 1], 'straight before the first of them or straight behind the last').toContain(places[0]);
    expect(table!.rows[places[0]! - 1]?.[column(NAME)], `the row before it is the row ${WHERE} names`).toBe(`\`${a.behind}\``);
  }, READS_CARRIED_FILES_MS);

  it('bears the setting the data holds from the same addendum, with that setting\'s value as its default; every other row of the table is the plan\'s own, at its line', () => {
    expect(a.rows).toHaveLength(1);
    expect(table).toBeDefined();
    expect(column(DEFAULT)).toBeGreaterThanOrEqual(0);
    expect(a.laid.length).toBeGreaterThan(0);
    const plan = lines(data.file);
    for (const row of a.laid) {
      const name = bare(row.cells[column(NAME)]!);
      expect(row.cells[column(NAME)], 'the name in code marks').toBe(`\`${name}\``);
      expect(held[name], `${name}: a setting of the data`).toBeDefined();
      expect(held[name]!.raw).toBe(bare(row.cells[column(DEFAULT)]!));
      expect(plan.filter((l) => l.startsWith('|') && cellsOf(l).includes(row.cells[column(NAME)]!)), `${data.file}: no row of ${name}`).toHaveLength(0);
    }
    expect(source!.rowLines).toHaveLength(table!.rows.length);
    const own = source!.rowLines.filter((l): l is number => l !== null);
    expect(own).toHaveLength(table!.rows.length - a.laid.length);
    expect(own.every((l, i) => i === 0 || l > own[i - 1]!)).toBe(true);
    source!.rowLines.forEach((l, i) => { if (l !== null) expect(cellsOf(plan[l - 1]!)[column(NAME)], `line ${l}`).toBe(table!.rows[i]![column(NAME)]); });
  }, READS_CARRIED_FILES_MS);
});
