// The start value of the mouse's control on a computer (kit/addenda/065, written by the lead on Brandon's words of
// Dec 16, 2026 in the build chat; the lead's orders pr553 and pr554 of that night). The addendum lays no setting and
// no word: it turns ONE start value of the plan, and says where such a change is written: "the start value goes into
// the data by ONE line of `pipeline/OVERRIDES.tsv`". It writes that line in the columns of that file, and shows the
// plan's two rows of the setting "As they read with this addendum (the files are not edited)".
// Held here: the line the addendum writes is one line of pipeline/OVERRIDES.tsv, cell for cell; the data holds the
// setting at the line's new value with the plan's value beside it; and the two rows the addendum shows are NOT data:
// the data's tables of the plan hold the plan's own rows as the plan's files write them, and the plan's files hold
// the plan's value still. (No row of pipeline/addenda-rows.where.tsv names this addendum: its tables are read by no
// reader of the data. The line of pipeline/OVERRIDES.tsv is the whole of its data.)
// No name, no value, no file and no line is typed here: the setting, its two values, the plan's file and line are
// read from the addendum's own table; the two rows and their places from the addendum's two sentences; the count of
// the rows from the addendum's own word. The words typed here are no values and are others' own: the names of the
// columns are the words of the header of pipeline/OVERRIDES.tsv; "The plan says this start value in ... rows" and
// "in the form of the table of ... (line ...), its line ..." are the wording of the addendum's own sentences, by
// which the rows are found.
// The code that reads the start value at play is the apps' builder's (src/app/save/setting-rules.ts reads the
// setting of the data, not the cell of the plan's table).
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planTable, planTableNames, settingWord } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import tablesProvenance from '../../src/data/provenance/plan-tables.json';
import { COUNT_WORDS, READS_CARRIED_FILES_MS, held, lines } from './addendum-list';

const OVERRIDES = 'pipeline/OVERRIDES.tsv';
const DIR = 'kit/addenda';
const NUMBER = '065';
const cellsOf = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());
const bare = (cell: string): string => cell.replace(/^`(.*)`$/, '$1');
/** The words a cell writes in code marks, in their order. */
const ticked = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);

type Changed = { plan_value: string; new_value: string; reason: string; date: string; who_asked: string; overridesLine: number };
type At = { file: string; line: number; also?: { file: string; line: number; raw: string }[]; overridden?: Changed };
type Held = { kind: string; raw: string; value: unknown; unit?: string; overridden?: boolean };
type Source = { headerLine: number; rowLines: (number | null)[]; laid?: { row: number }[] };
const prov = settingsProvenance as unknown as Record<string, At | undefined>;
const data = held as unknown as Record<string, Held | undefined>;
const sources = tablesProvenance as unknown as Record<string, { file: string; tables: Record<string, Source> } | undefined>;

/** A table of the addendum: its header, its rows under the rule line, the line of its header. */
type Table = { header: string[]; rows: string[][]; line: number };
/** A row of the plan the addendum shows as it reads with it: the plan's file, the line of its table's header, its own line, and the table shown. */
type Shown = { file: string; headerLine: number; line: number; table: Table | undefined };

/** The lines of pipeline/OVERRIDES.tsv: its header, and every line under it with its number in the file. */
const overrides = (() => {
  const all = lines(OVERRIDES).map((l, i) => ({ cells: l.split('\t'), line: i + 1 })).filter((r) => r.cells.join('') !== '');
  return { header: all[0]!.cells, rows: all.slice(1) };
})();
const col = (name: string): number => overrides.header.indexOf(name);

/** The addendum as its file writes it: the one table in the columns of pipeline/OVERRIDES.tsv, and the rows of the plan it shows. */
const addendum = () => {
  const dir = new URL(`../../${sourcePath(DIR)}/`, import.meta.url);
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.startsWith(`${NUMBER}-`)) : [];
  const none = { files, file: '', laid: [] as Table[], shown: [] as Shown[], count: null as RegExpExecArray | null };
  if (files.length !== 1) return none;
  const file = `${DIR}/${files[0]}`, text = lines(file);
  const tables: Table[] = [];
  text.forEach((l, i) => {
    if (!l.startsWith('|')) return;
    if (i > 0 && text[i - 1]!.startsWith('|')) tables[tables.length - 1]!.rows.push(cellsOf(l));
    else tables.push({ header: cellsOf(l), rows: [], line: i + 1 });
  });
  // the first line under a header is the rule line of the table
  for (const t of tables) t.rows.shift();
  const laid = tables.filter((t) => t.header.join('\t') === overrides.header.join('\t'));
  const shown = text.flatMap((l, i): Shown[] => {
    const m = /in the form of the table of `([^`]+)` \(line (\d+)\), its line (\d+)/.exec(l);
    return m === null ? [] : [{ file: m[1]!, headerLine: Number(m[2]), line: Number(m[3]), table: tables.find((t) => t.line > i + 1) }];
  });
  const count = text.map((l) => /The plan says this start value in ([a-z]+) rows/.exec(l)).find((m) => m !== null) ?? null;
  return { files, file, laid, shown, count };
};

describe('the start value of the mouse\'s control on a computer (addendum 065)', () => {
  const a = addendum();
  /** The line the addendum writes, its cells bare of code marks; and the line of pipeline/OVERRIDES.tsv of the same setting. */
  const written = a.laid.length === 1 && a.laid[0]!.rows.length === 1 ? a.laid[0]!.rows[0]!.map(bare) : undefined;
  const here = written === undefined ? [] : overrides.rows.filter((r) => r.cells[col('setting')] === written[col('setting')]);
  const line = here.length === 1 ? here[0]! : undefined;
  const cell = (name: string): string => line!.cells[col(name)]!;

  it('holds the one line the addendum writes in the columns of pipeline/OVERRIDES.tsv as one line of that file, cell for cell', () => {
    expect(a.files, `the one file of ${DIR} whose name opens with ${NUMBER}-`).toHaveLength(1);
    expect(a.laid, `${a.file}: the one table with the header of ${OVERRIDES}`).toHaveLength(1);
    expect(a.laid[0]!.rows, 'the one line of that table').toHaveLength(1);
    expect(written!).toHaveLength(overrides.header.length);
    expect(here, `${OVERRIDES}: the one line of the setting ${written![col('setting')]}`).toHaveLength(1);
    expect(line!.cells).toEqual(written);
    // the line names the addendum by its own file
    expect(cell('reason')).toContain(a.file);
  }, READS_CARRIED_FILES_MS);

  it('holds the setting at the line\'s new value, a word, with the plan\'s value and the line\'s own words beside it', () => {
    expect(line, `the one line of ${OVERRIDES} the addendum writes`).toBeDefined();
    const name = cell('setting'), s = data[name], at = prov[name];
    expect(s, `${name}: a setting of the data`).toBeDefined();
    expect(at, name).toBeDefined();
    expect([at!.file, at!.line]).toEqual([cell('plan_file'), Number(cell('plan_line'))]);
    expect(cell('new_value')).not.toBe(cell('plan_value'));
    expect(s!.overridden).toBe(true);
    expect(s!.raw).toBe(cell('new_value'));
    expect(s!.value).toBe(cell('new_value'));
    expect(settingWord(name as SettingName)).toBe(cell('new_value'));
    expect(at!.overridden).toEqual({ plan_value: cell('plan_value'), new_value: cell('new_value'), reason: cell('reason'), date: cell('date'), who_asked: cell('who_asked'), overridesLine: line!.line });
  }, READS_CARRIED_FILES_MS);

  it('turns one of the plan\'s own choices for another, and leaves the rows of the plan the plan\'s: the rows the addendum shows are no data', () => {
    expect(line, `the one line of ${OVERRIDES} the addendum writes`).toBeDefined();
    const name = cell('setting'), at = prov[name];
    expect(at, name).toBeDefined();
    expect(a.count, `${a.file}: the sentence that says in how many rows the plan says the start value`).not.toBeNull();
    expect(a.shown).toHaveLength(COUNT_WORDS.indexOf(a.count![1]!) + 1);
    expect(a.shown.length).toBeGreaterThan(0);
    // the places the addendum names are the places the data read the setting from: its own, and the ones beside it
    const places = [{ file: at!.file, line: at!.line }, ...(at!.also ?? []).map((o) => ({ file: o.file, line: o.line }))];
    const byPlace = (x: { file: string; line: number }, y: { file: string; line: number }): number => (x.file === y.file ? x.line - y.line : x.file < y.file ? -1 : 1);
    expect(a.shown.map((s) => ({ file: s.file, line: s.line })).sort(byPlace)).toEqual(places.sort(byPlace));
    for (const o of at!.also ?? []) expect(o.raw, `${o.file}:${o.line}`).toBe(cell('plan_value'));
    const choices: string[][] = [];
    for (const s of a.shown) {
      const where = `${s.file}:${s.line}`;
      expect(s.table, `${where}: the row the addendum shows`).toBeDefined();
      expect(s.table!.rows, where).toHaveLength(1);
      const slug = planTableNames.find((n) => planTable(n).file === s.file);
      expect(slug, `${s.file}: a file of the plan whose tables the data holds`).toBeDefined();
      const ofFile = sources[slug!]!.tables;
      const id = Object.keys(ofFile).find((k) => ofFile[k]!.headerLine === s.headerLine);
      expect(id, `${s.file}: the table with its header at line ${s.headerLine}`).toBeDefined();
      const source = ofFile[id!]!, table = planTable(slug!).tables.find((t) => t.id === id);
      expect(table, where).toBeDefined();
      expect(table!.header, where).toEqual(s.table!.header);
      const row = source.rowLines.indexOf(s.line);
      expect(row, `${where}: a row of the table ${id}`).toBeGreaterThanOrEqual(0);
      // the plan's file is not edited, and the data's row is the plan's own: the plan's value, laid by no addendum
      const plan = cellsOf(lines(s.file)[s.line - 1]!);
      expect(plan, where).toContain(`\`${name}\``);
      expect(table!.rows[row], where).toEqual(plan);
      expect((source.laid ?? []).filter((l) => l.row === row), where).toHaveLength(0);
      // the row the addendum shows is the plan's row but for one cell: the plan's value there, the new value shown
      const shown = s.table!.rows[0]!;
      expect(shown, where).toHaveLength(plan.length);
      const differ = plan.map((c, i) => (c === shown[i] ? -1 : i)).filter((i) => i >= 0);
      expect(differ, where).toHaveLength(1);
      expect([plan[differ[0]!], shown[differ[0]!]], where).toEqual([cell('plan_value'), cell('new_value')]);
      choices.push(...plan.map(ticked));
    }
    // the plan writes the choices of the setting in code marks: the plan's value and the new one are two of them
    expect(choices.some((c) => c.includes(cell('plan_value')) && c.includes(cell('new_value')))).toBe(true);
  }, READS_CARRIED_FILES_MS);
});
