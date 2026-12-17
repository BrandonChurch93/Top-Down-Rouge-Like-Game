// The rows an addendum of the kit lays into a table of the plan: pipeline/addenda-rows.where.tsv.
//
// Where the build needs a row a table of the plan does not hold, the lead lays it in an addendum of the kit, under
// a heading of its own, as ONE table in the form of the plan's table: its header is the header of that table, cell
// for cell. The first: kit/addenda/064-on-touch-a-second-thumb-aims-the-forward-weapons.md, "## The setting" (the
// lead's addendum of Dec 16, 2026, and his order pr478 of that day, road one).
//
// A row of the where-file names an addendum's file, the heading the table stands under, the plan file whose table
// takes the rows, the row of that table the new rows stand behind, and why. The row behind is named by a word:
// the one row of the plan's table that holds that word in code marks as a cell (a setting's name), never by a
// line number. The column of that cell is the column of the rows' names: a new row bears its own name there, in
// code marks, and the table holds no row of that name yet.
//
// The rows are laid into the plan's tables as the build holds them in hand (pipeline/lib/tables.mjs,
// readPlanTables), before any reader of them, so a row of an addendum is a row of src/data/plan-tables/<file>.json
// like every other: the addendum's own cells, not interpreted. No cell is typed in code, in a test or in a table of
// the pipeline.
//
// Its source: rowLines holds the plan file's line of every row, one for one with the rows. A row of an addendum
// has no line of the plan file: its place in rowLines holds null, so the two stay one for one, and the table's
// `laid` names it: its place among the rows, the addendum's file and line, the heading, and the row of the
// where-file.
//
// The reader stops by name and never falls back: the where-file's header; a row without its five columns; no
// heading; a file that has a row already; an addendum that is not in this clone; a heading that does not stand
// once; no table or more than one under the heading; a table that lays no row; a plan file whose tables the data
// does not carry; a header that no table or more than one table of the plan file bears; a row of another count of
// cells; a row behind that stands in no row or in more than one; a row whose name is not in code marks; a name
// the table holds already (the plan's own row stands: the addendum's row is to be taken out by a newer addendum).
import { parseTsv } from './util.mjs';
import { parseMd } from './md.mjs';

export class AddendumRowError extends Error {}

export const ADDENDA_ROWS_HEADER = ['addendum_file', 'heading', 'plan_file', 'behind', 'why'];

/**
 * Lays the rows into `planTables` (values and provenance, and its count of rows) and says what it laid.
 * @param {(relPath: string) => string | null} read the text of a file of the repo by its path, null when it is not there
 * @param {string} addendaDir the folder of the kit's addenda
 * @param {{ values: object, provenance: object, rows: number }} planTables what readPlanTables returned; changed in place
 * @param {string} planDir the folder of the plan
 * @param {{path: string, text: string}} where pipeline/addenda-rows.where.tsv
 * @returns {{ files: string[], laid: { planFile: string, table: string, row: number, file: string, line: number }[] }}
 */
export function readAddendaRows(read, addendaDir, planTables, planDir, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== ADDENDA_ROWS_HEADER.join('\t')) throw new AddendumRowError(`${where.path}: the header must be ${ADDENDA_ROWS_HEADER.join(', ')}`);
  const files = [], all = [];
  for (const r of tsv.rows) {
    const [addendumFile, heading, planFile, behind, why] = r.cells;
    const at = `${where.path} line ${r.line}`;
    if (!addendumFile || !heading || !planFile || !behind || !why) throw new AddendumRowError(`${at}: five columns are needed`);
    if (!/^#{1,6} \S/.test(heading)) throw new AddendumRowError(`${at}: "${heading}" is no heading`);
    const file = `${addendaDir}/${addendumFile}`;
    if (files.includes(file)) throw new AddendumRowError(`${at}: ${file} has a row already`);
    const text = read(file);
    if (text === null) throw new AddendumRowError(`${at}: the addendum ${file} is not in this clone`);
    files.push(file);
    const md = parseMd(text);
    const heads = md.lines.map((l, i) => (l.trim() === heading ? i + 1 : -1)).filter((i) => i > 0);
    if (heads.length !== 1) throw new AddendumRowError(`${at}: the heading "${heading}" stands ${heads.length} times in ${file}; once is needed`);
    const next = md.headings.find((h) => h.line > heads[0]);
    const tables = md.tables.filter((t) => t.line > heads[0] && (!next || t.line < next.line));
    if (tables.length !== 1) throw new AddendumRowError(`${at}: ${tables.length} tables stand under "${heading}" of ${file}; one is needed`);
    const table = tables[0];
    if (table.rows.length === 0) throw new AddendumRowError(`${at}: the table under "${heading}" of ${file} lays no row`);
    // the one table of the plan file that bears the same header, cell for cell
    const planPath = `${planDir}/${planFile}`;
    const slug = Object.keys(planTables.values).find((s) => planTables.values[s].file === planPath);
    if (slug === undefined) throw new AddendumRowError(`${at}: ${planPath} is no file of the plan whose tables the data carries`);
    const plan = planTables.values[slug];
    const same = plan.tables.filter((t) => t.header.length === table.header.length && t.header.every((c, i) => c === table.header[i]));
    if (same.length !== 1) throw new AddendumRowError(`${file} line ${table.line}: the header of the table under "${heading}" is the header of ${same.length} tables of ${planPath}; of one is needed: ${table.header.join(' | ')}`);
    const target = same[0], source = planTables.provenance[slug].tables[target.id];
    for (const row of table.rows) if (row.cells.length !== target.header.length) throw new AddendumRowError(`${file} line ${row.line}: a row of the table ${target.id} of ${planPath} needs ${target.header.length} cells (${target.header.join(' | ')}); it has ${row.cells.length}`);
    // the row behind: the one row of that table with the word in code marks as a cell; its column is the names'
    const mark = `\`${behind}\``;
    const places = target.rows.map((cells, i) => ({ i, column: cells.indexOf(mark) })).filter((p) => p.column >= 0);
    if (places.length !== 1) throw new AddendumRowError(`${at}: ${mark} is a cell of ${places.length} rows of the table ${target.id} of ${planPath}; of one is needed`);
    const { i: behindRow, column } = places[0];
    const names = new Set(target.rows.map((cells) => cells[column]));
    for (const row of table.rows) {
      const name = row.cells[column];
      if (!/^`[^`]+`$/.test(name)) throw new AddendumRowError(`${file} line ${row.line}: the cell under "${target.header[column]}" is "${name}"; a row laid behind ${mark} bears its name there in code marks`);
      if (names.has(name)) throw new AddendumRowError(`${file} line ${row.line}: the table ${target.id} of ${planPath} holds a row of ${name} already; the row that stands is not laid over: this row is taken out by a newer addendum`);
      names.add(name);
    }
    // laid: the cells as the addendum writes them; the place in rowLines kept, with no line of the plan file
    const first = behindRow + 1, count = table.rows.length;
    target.rows.splice(first, 0, ...table.rows.map((row) => row.cells));
    source.rowLines.splice(first, 0, ...table.rows.map(() => null));
    for (const older of source.laid ?? []) if (older.row >= first) older.row += count;
    for (const older of all) if (older.planFile === planPath && older.table === target.id && older.row >= first) older.row += count;
    source.laid = [...(source.laid ?? []), ...table.rows.map((row, k) => ({ row: first + k, file, line: row.line, heading, where: { file: where.path, line: r.line } }))].sort((a, b) => a.row - b.row);
    for (const [k, row] of table.rows.entries()) all.push({ planFile: planPath, table: target.id, row: first + k, file, line: row.line });
    planTables.rows += count;
  }
  return { files, laid: all };
}
