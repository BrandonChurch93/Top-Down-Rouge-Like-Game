// What a key of a composed element stands at when the element does not give it (views.composeDefaults).
// The schema of the composed lists (a file of the planning record) says it in the row of the key in its table
// of keys; pipeline/compose-defaults.where.tsv names the key, the file, the column of the row that says it and
// the words of that cell with <n> where the number stands, and the words of the one other line of the file
// that says the same. The where file holds no number: the number is the row's, held against the other line.
// A row, a cell or a line that no longer reads so stops the build by name; nothing is guessed or typed.
import { parseMd } from './md.mjs';
import { parseTsv } from './util.mjs';

export class ComposeDefaultError extends Error {}

export const WHERE_HEADER = 'key\tplan_file\tcolumn\tcell_reads\talso_said';
// A number as the file writes it, whole: no digit or point of a longer number stands before or after it.
const NUMBER = '(?<![\\d.])(\\d+(?:\\.\\d+)?)(?!\\.?\\d)';
const PLACE = '<n>';
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The words of a where row as a pattern: every word as it stands, a number at <n> (which stands once). */
function patternOf(words, at) {
  const parts = words.split(PLACE);
  if (parts.length !== 2) throw new ComposeDefaultError(`${at}: the words "${words}" must hold ${PLACE} once, where the number stands`);
  return `${escape(parts[0])}${NUMBER}${escape(parts[1])}`;
}

/**
 * @param {(relPath: string) => string} readFile reads a file of the planning record (a fault if it cannot be read)
 * @param {{path: string, text: string}} where
 */
export function readComposeDefaults(readFile, where) {
  const rows = parseTsv(where.text);
  if (rows.header.join('\t') !== WHERE_HEADER) throw new ComposeDefaultError(`${where.path}: the header must be ${WHERE_HEADER.split('\t').join(', ')}`);
  if (!rows.rows.length) throw new ComposeDefaultError(`${where.path}: no row`);
  const defaults = {}, order = [], prov = {}, files = [];
  for (const r of rows.rows) {
    const [key, file, column, cellReads, alsoSaid] = r.cells, at = `${where.path} line ${r.line}`;
    if (r.cells.length !== WHERE_HEADER.split('\t').length || r.cells.some((c) => !c)) throw new ComposeDefaultError(`${at}: five columns are needed`);
    if (/\d/.test([key, column, cellReads, alsoSaid].join(' '))) throw new ComposeDefaultError(`${at}: the row holds a number; a value is never written here`);
    if (Object.hasOwn(defaults, key)) throw new ComposeDefaultError(`${at}: the key ${key} stands twice`);
    const cellPattern = new RegExp(`^${patternOf(cellReads, at)}$`);
    const linePattern = new RegExp(patternOf(alsoSaid, at));
    const text = readFile(file);
    const md = parseMd(text);
    // The row of the key: the one row of a table of the file whose first cell is the key in code marks.
    const hits = md.tables.flatMap((t) => t.rows.filter((row) => row.cells[0] === `\`${key}\``).map((row) => ({ t, row })));
    if (hits.length !== 1) throw new ComposeDefaultError(`${at}: ${file} holds ${hits.length} table rows whose first cell is \`${key}\`; one is needed`);
    const { t, row } = hits[0];
    const columnAt = t.header.indexOf(column);
    if (columnAt < 1 || t.header.lastIndexOf(column) !== columnAt) throw new ComposeDefaultError(`${at}: the table of ${file}:${t.line} has no one column "${column}" after its first (its header: ${t.header.join(', ')})`);
    if (row.cells.length !== t.header.length) throw new ComposeDefaultError(`${file}:${row.line}: the row of \`${key}\` has ${row.cells.length} cells, the table's header ${t.header.length}`);
    const cell = row.cells[columnAt];
    const m = cellPattern.exec(cell);
    if (!m) throw new ComposeDefaultError(`${at}: ${file}:${row.line} no longer reads "${cellReads}" under "${column}" for \`${key}\` (it reads "${cell}")`);
    const value = Number(m[1]);
    // The other line that says it: one line of the file, not the row's, and the same number.
    const said = md.lines.map((line, i) => ({ line, n: i + 1 })).filter((l) => l.n !== row.line && linePattern.test(l.line));
    if (said.length !== 1) throw new ComposeDefaultError(`${at}: ${said.length} lines of ${file} read "${alsoSaid}"${said.length ? ` (lines ${said.map((l) => l.n).join(', ')})` : ''}; one is needed`);
    const other = Number(linePattern.exec(said[0].line)[1]);
    if (other !== value) throw new ComposeDefaultError(`${at}: ${file}:${row.line} gives \`${key}\` ${m[1]}, ${file}:${said[0].n} gives ${other}; the two lines of the file differ`);
    defaults[key] = { value, raw: cell, alsoRaw: said[0].line };
    prov[key] = { file, line: row.line, alsoLine: said[0].n, how: `the cell under "${column}" of the row of \`${key}\` in the table of ${file}:${t.line}, read as "${cellReads}"; held against the one other line of the file that reads "${alsoSaid}" (${at})` };
    order.push(key);
    if (!files.includes(file)) files.push(file);
  }
  return {
    value: { order, defaults },
    provenance: { file: prov[order[0]].file, line: prov[order[0]].line, how: `each key by its row of ${where.path}: the row of the key in the schema's table of keys, and the one other line of the file that says the same; the line of each key stands under keys`, where: where.path, keys: prov },
    files,
  };
}
