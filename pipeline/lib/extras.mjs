// Two views that are read from other places than the plan's Markdown prose:
//   relicCardLines    the text keys of a relic's card in the order of the plan's rows (the text file writes the
//                     description first and the tag lines under it; text.json's keys come out by the alphabet);
//   fieldNumberSizes  the sizes of a number in the field, by window family, from the type roles of the layout
//                     library's README that pipeline/field-numbers.where.tsv names.
// Neither holds a value of the game typed here: the where file names a role, never a size.
import { parseTsv, cmp } from './util.mjs';
import { parseMd } from './md.mjs';
import { ViewError } from './views.mjs';

/**
 * The text keys of each relic's card, in the plan's row order.
 * A key belongs to a relic when it has four parts and its second and third, joined, are the relic's setting name
 * (the key "a.relic.fletching.x" is of relic_fletching). The first row of a relic is its description: every relic's
 * first row ends in the same word. The rest are its tag lines.
 * @param {string[]} relicOrder the relics' setting names, in the plan's order
 * @param {Record<string, string>} strings the strings of the text file
 * @param {Record<string, {file: string, line: number}>} textProv
 */
export function readRelicCardLines(relicOrder, strings, textProv) {
  const SEP = '.', PARTS = 4;
  const byRelic = new Map(relicOrder.map((id) => [id, []]));
  for (const key of Object.keys(strings)) {
    const parts = key.split(SEP);
    if (parts.length !== PARTS) continue;
    const rows = byRelic.get(`${parts[1]}_${parts[2]}`);
    if (rows) rows.push({ key, head: parts[0], tail: parts[PARTS - 1], file: textProv[key]?.file, line: textProv[key]?.line });
  }
  const relics = {}, prov = {};
  let file = null, descTail = null, head = null, firstLine = 0;
  for (const id of relicOrder) {
    const rows = byRelic.get(id).sort((a, b) => a.line - b.line);
    if (rows.length < 2) throw new ViewError(`view relicCardLines: the text file holds ${rows.length} row${rows.length === 1 ? '' : 's'} for ${id}; a description and one tag line at least are needed`);
    for (const r of rows) {
      if (!r.file || !(r.line > 0)) throw new ViewError(`view relicCardLines: the key ${r.key} has no plan file and line`);
      file ??= r.file; head ??= r.head;
      if (r.file !== file) throw new ViewError(`view relicCardLines: the rows of the relics stand in two files (${file} and ${r.file}); their order is the order of one file's rows`);
      if (r.head !== head) throw new ViewError(`view relicCardLines: ${r.key} (${r.file}:${r.line}) does not open as the other relics' keys do (${head})`);
    }
    descTail ??= rows[0].tail;
    if (rows[0].tail !== descTail) throw new ViewError(`view relicCardLines: the first row of ${id} (${rows[0].file}:${rows[0].line}, ${rows[0].key}) is not its description; the other relics' first rows end in ${descTail}`);
    relics[id] = { desc: rows[0].key, lines: rows.slice(1).map((r) => r.key) };
    prov[id] = { desc: rows[0].line, lines: rows.slice(1).map((r) => r.line) };
    firstLine ||= rows[0].line;
  }
  return {
    value: { textFile: file, order: [...relicOrder], relics },
    provenance: { file, line: firstLine, how: 'the keys of the text file whose second and third parts are a relic\'s setting name, in the order of the plan\'s rows: the first row of a relic is its description, the rest its tag lines; the line of each stands under relics', relics: prov },
  };
}

// The words of the table's last column: whether a role grows with the player's Text size.
const GROWS = { yes: true, no: false };
const WHERE_HEADER = 'name\tplan_file\trole_column\trole\tgrows_column\tgrows';
const familyOf = (headerCell) => headerCell.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase().replace(/\s+/g, '_');
const unitInBrackets = (headerCell) => /\(([a-z]+)\)\s*$/.exec(headerCell)?.[1] ?? null;

/**
 * The sizes of a number in the field by window family.
 * @param {(relPath: string) => string} readFile reads a file of the planning record (a fault if it cannot be read)
 * @param {string[]} families the window families (the keys of the composed rules' shapes)
 * @param {{path: string, text: string}} where
 */
export function readFieldNumberSizes(readFile, families, where) {
  const rows = parseTsv(where.text);
  if (rows.header.join('\t') !== WHERE_HEADER) throw new ViewError(`${where.path}: the header must be ${WHERE_HEADER.split('\t').join(', ')}`);
  if (!rows.rows.length) throw new ViewError(`${where.path}: no row`);
  const faces = {}, order = [], prov = {};
  let shared = null;
  for (const r of rows.rows) {
    const [name, file, roleColumn, role, growsColumn, grows] = r.cells, at = `${where.path} line ${r.line}`;
    if (r.cells.length !== WHERE_HEADER.split('\t').length || r.cells.some((c) => !c)) throw new ViewError(`${at}: six columns are needed`);
    if (/\d/.test(r.cells.join(' ').replace(file, ''))) throw new ViewError(`${at}: the row holds a number; a size is never written here`);
    if (Object.hasOwn(faces, name)) throw new ViewError(`${at}: the name ${name} stands twice`);
    const md = parseMd(readFile(file));
    const tables = md.tables.filter((t) => t.header[0] === roleColumn && t.header.includes(growsColumn));
    if (tables.length !== 1) throw new ViewError(`${at}: ${file} holds ${tables.length} tables whose first column is "${roleColumn}" with a column "${growsColumn}"; one is needed`);
    const table = tables[0], growsAt = table.header.indexOf(growsColumn);
    const hits = table.rows.filter((row) => row.cells[0] === `\`${role}\``);
    if (hits.length !== 1) throw new ViewError(`${at}: the table of ${file}:${table.line} holds ${hits.length} rows of the role \`${role}\`; one is needed`);
    const row = hits[0];
    if (row.cells.length !== table.header.length) throw new ViewError(`${file}:${row.line}: the row of \`${role}\` has ${row.cells.length} cells, the table's header ${table.header.length}`);
    if (!Object.hasOwn(GROWS, grows)) throw new ViewError(`${at}: the word under grows is ${Object.keys(GROWS).join(' or ')}`);
    if (row.cells[growsAt] !== grows) throw new ViewError(`${at}: ${file}:${row.line} no longer says "${grows}" under "${growsColumn}" for \`${role}\` (it says "${row.cells[growsAt]}")`);
    // The unit: the one the header gives in brackets, else the one the lines above the table give first.
    let unitLine = 0, units = null;
    for (let i = table.line - 2; i >= Math.max(0, table.line - 8) && !units; i--) {
      const m = /\(([a-z]+); [^)]*\b([a-z]+)\)/.exec(md.lines[i]);
      if (m) { units = { first: m[1], other: m[2] }; unitLine = i + 1; }
    }
    if (!units) throw new ViewError(`${file}:${table.line}: no line above the table of type roles gives the unit of its sizes`);
    const sizes = {}, unit = {}, columns = {};
    table.header.forEach((h, i) => {
      if (i === 0 || i === growsAt) return;
      const family = familyOf(h);
      if (!families.includes(family)) throw new ViewError(`${file}:${table.line}: the column "${h}" is no window family of the composed rules (${families.join(', ')})`);
      if (!/^\d+(?:\.\d+)?$/.test(row.cells[i])) throw new ViewError(`${file}:${row.line}: the size of \`${role}\` under "${h}" is not a number ("${row.cells[i]}")`);
      const own = unitInBrackets(h);
      if (own && own !== units.other) throw new ViewError(`${file}:${table.line}: the column "${h}" gives the unit ${own}, the line ${unitLine} gives ${units.other}`);
      sizes[family] = Number(row.cells[i]);
      unit[family] = own ?? units.first;
      columns[family] = h;
    });
    const got = Object.keys(sizes);
    const absent = families.filter((f) => !got.includes(f));
    if (absent.length) throw new ViewError(`${file}:${table.line}: the table of type roles has no column for ${absent.join(', ')}`);
    const frame = JSON.stringify([file, table.line, columns, unit]);
    if (shared && shared.frame !== frame) throw new ViewError(`${at}: the rows of ${where.path} name two tables; one table gives every size`);
    shared ??= { frame, file, line: table.line, families: got, unit, columns, unitLine };
    faces[name] = { role, growsWithTextSize: GROWS[grows], sizes, raw: row.text };
    prov[name] = { file, line: row.line, how: `the row of the type role \`${role}\` (${at}): a size under each window family, and "${grows}" under "${growsColumn}"` };
    order.push(name);
  }
  return {
    value: { file: shared.file, order, families: shared.families, unit: shared.unit, columns: shared.columns, faces },
    provenance: { file: shared.file, line: shared.line, how: `the table of type roles (${where.path}); the unit of a family is the one its column gives in brackets, else the first of line ${shared.unitLine}; the line of each role stands under faces`, unitLine: shared.unitLine, faces: prov },
    file: shared.file,
  };
}
