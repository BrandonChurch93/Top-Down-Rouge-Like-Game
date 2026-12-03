// The tables of their own: the statuses, the pickups, the mutation lines and stages, the mounts, the upgrades,
// the store rows with their prices, the achievements and the lessons. Each is one table of the plan (or
// several of one kind, laid end to end), found by the rows of pipeline/tables.where.tsv: its plan file, the
// heading it stands under and the first cell of its header. Nothing of the game is typed here: a row's id is
// the plan's own (an ID cell, a name in code marks) or is made from the plan's words by a rule the where
// file names, and every cell keeps the plan's own text. A table that is not found once, a row that joins
// nothing, a text key that the text file lacks: each is a named fault, never a smaller table.
import { cell } from './firstrun.mjs';
import { parseTsv, cmp } from './util.mjs';

export class TableError extends Error {}

const HEADER = ['table', 'part', 'plan_file', 'heading', 'first_column', 'id', 'only', 'text_keys', 'settings_of', 'bullets_of', 'stage_columns', 'stage_id'];

/** The words of a cell before its first bracket, comma, colon or slash, as an id: small letters and digits, "_" between. */
export const slugOf = (text) => text.replace(/`/g, '').split(/ \(|,|:| \/ /)[0].trim().toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

const ID_RULES = {
  // the first cell is the plan's ID
  cell: (c) => (/^[A-Za-z][A-Za-z0-9_.]*$/.test(c) ? c : null),
  // the first name in code marks of the first cell
  code: (c) => /`([A-Za-z][A-Za-z0-9_.]*)`/.exec(c)?.[1] ?? null,
  // the first cell's words before a bracket, a comma, a colon or a slash
  slug: (c) => slugOf(c) || null,
  // the first word of the first cell, in small letters
  word: (c) => /^[A-Za-z]+/.exec(c.replace(/`/g, ''))?.[0].toLowerCase() ?? null,
  // the land's code the first cell opens with
  land: (c) => /^LA\d+(?![0-9A-Za-z])/.exec(c)?.[0] ?? null,
};
export const ID_RULE_WORDS = {
  cell: 'the first cell is the plan\'s own ID',
  code: 'the first name in code marks of the first cell',
  slug: 'the words of the first cell before a bracket, a comma, a colon or a slash, in small letters with "_" between',
  word: 'the first word of the first cell, in small letters',
  land: 'the land\'s code the first cell opens with',
};

/**
 * @param {Map<string, {lines: string[], headings: any[], tables: any[]}>} byPath the plan's Markdown files
 * @param {string} planDir
 * @param {Record<string, unknown>} settings the settings of the data (a name in code marks that is one of them is listed on its row)
 * @param {Record<string, string>} strings the strings of the data by key
 * @param {{path: string, text: string}} where pipeline/tables.where.tsv
 */
export function readOwnTables(byPath, planDir, settings, strings, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new TableError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  const tables = {}, prov = {}, order = [], counts = { tables: 0, rows: 0, joinedRows: 0, stages: 0, textKeys: 0 };
  const settingsIn = (text) => [...new Set([...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((n) => Object.hasOwn(settings, n)))];
  const landsIn = (text) => [...new Set([...text.matchAll(/(?<![A-Za-z0-9])LA\d+(?![0-9A-Za-z])/g)].map((m) => m[0]))];
  const sectionOf = (md, heading, at) => {
    const found = md.headings.map((h, i) => ({ h, i })).filter(({ h }) => h.text === heading);
    if (found.length !== 1) throw new TableError(`${at}: ${found.length} headings read "${heading}"; one is needed`);
    const { h, i } = found[0];
    let end = md.lines.length;
    for (let j = i + 1; j < md.headings.length; j++) if (md.headings[j].level <= h.level) { end = md.headings[j].line - 1; break; }
    return { line: h.line, endLine: end };
  };
  const keysOf = (patterns, id, name, at) => {
    const out = [];
    for (const p of patterns) {
      const [pattern, must] = p.split('=');
      const key = pattern.replace(/<id>/g, id);
      if (!Object.hasOwn(strings, key)) throw new TableError(`${at}: the text file holds no key ${key} (the pattern ${pattern} of the row ${id})`);
      if (must === 'name' && strings[key] !== name) throw new TableError(`${at}: the string of ${key} is ${JSON.stringify(strings[key])} and the plan's row names ${JSON.stringify(name)}; the two are one name`);
      if (must && must !== 'name') throw new TableError(`${at}: "${p}" asks a check this reader does not know (=name is the one)`);
      out.push(key); counts.textKeys++;
    }
    return out;
  };

  for (const r of tsv.rows) {
    const at = `${where.path} line ${r.line}`;
    const c = Object.fromEntries(HEADER.map((h, i) => [h, r.cells[i] ?? '']));
    if (!c.table || !c.part || !c.plan_file || !c.heading || !c.first_column || !c.id) throw new TableError(`${at}: table, part, plan_file, heading, first_column and id are needed`);
    if (/\d/.test([c.heading, c.first_column, c.only, c.text_keys, c.settings_of, c.bullets_of, c.stage_columns, c.stage_id].join(' ').replace(/`[^`]*`/g, '').replace(/\([^)]*\)/g, '').replace(/(^| )\d+[a-z]?\. /g, ' ').replace(/\b[A-Za-z]+\d+\b/g, ''))) {
      throw new TableError(`${at}: the row holds a number outside a heading's own number, brackets or code marks; a number of the plan is never typed here`);
    }
    const rule = ID_RULES[c.id];
    if (!rule) throw new TableError(`${at}: the id rule "${c.id}" is not one of ${Object.keys(ID_RULES).join(', ')}`);
    const file = `${planDir}/${c.plan_file}`, md = byPath.get(file);
    if (!md) throw new TableError(`${at}: the plan file ${file} is not read`);
    const wild = c.heading.endsWith('/*');
    const found = md.tables.filter((t) => t.header[0] === c.first_column && (wild ? t.section[t.section.length - 2] === c.heading.slice(0, -2) : t.section[t.section.length - 1] === c.heading));
    if (wild ? found.length === 0 : found.length !== 1) throw new TableError(`${at}: ${found.length} tables of ${file} stand under "${c.heading}" with a header that opens with "${c.first_column}"; ${wild ? 'one or more are' : 'one is'} needed`);
    const header = found[0].header;
    for (const t of found) if (t.header.join('\t') !== header.join('\t')) throw new TableError(`${at}: the tables under "${c.heading}" do not have one header (${file} line ${t.line})`);

    // the rows of the plan's table(s), each with its id by the rule
    const stageCols = c.stage_columns ? header.map((h, i) => ({ h, i, n: new RegExp(`^${c.stage_columns.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('<n>', '(\\d+)')}$`).exec(h)?.[1] })).filter((x) => x.n) : [];
    if (c.stage_columns && !stageCols.length) throw new TableError(`${at}: no column of the header reads "${c.stage_columns}"`);
    const textKeys = c.text_keys ? c.text_keys.split(', ') : [];
    const read = [], other = [];
    for (const t of found) {
      for (const row of t.rows) {
        const first = row.cells[0] ?? '';
        if (c.only && !first.startsWith(c.only)) continue;
        const id = rule(first);
        const cells = {};
        header.forEach((h, i) => { if (i > 0 && !stageCols.some((s) => s.i === i)) cells[h] = cell(row.cells[i] ?? ''); });
        const rec = { name: first.replace(/^`([^`]*)`$/, '$1'), cells, settings: settingsIn(row.text), lands: landsIn(row.text) };
        if (wild) rec.group = t.section[t.section.length - 1];
        if (id === null) { other.push({ rec, line: row.line }); continue; }
        if (stageCols.length) {
          rec.stages = stageCols.map((s) => {
            const raw = row.cells[s.i] ?? '';
            const cut = raw.indexOf(': ');
            if (cut < 0) throw new TableError(`${at}: ${file} line ${row.line}, column "${s.h}": the cell is not "<name>: <words>"`);
            const name = raw.slice(0, cut), words = raw.slice(cut + 2);
            const stageId = c.stage_id ? c.stage_id.replace('<row>', id).replace('<stage>', slugOf(name)) : `${id}_${s.n}`;
            counts.stages++;
            return { stage: Number(s.n), id: stageId, name, words, textKeys: keysOf(textKeys, stageId, name, `${at}: ${file} line ${row.line}`) };
          });
        } else {
          rec.textKeys = keysOf(textKeys, id, rec.name, `${at}: ${file} line ${row.line}`);
        }
        read.push({ id, rec, line: row.line });
      }
    }
    if (!read.length) throw new TableError(`${at}: the table of ${file} under "${c.heading}" gives no row with an id by the rule "${c.id}"`);
    const twice = read.map((x) => x.id).filter((id, i, all) => all.indexOf(id) !== i);
    if (twice.length) throw new TableError(`${at}: the id ${twice[0]} stands twice in the table of ${file} under "${c.heading}"`);
    const here = { file, heading: found[0].section.slice(1, wild ? -1 : undefined), header, idRule: ID_RULE_WORDS[c.id] };
    const hereProv = { where: { file: where.path, line: r.line }, file, headerLines: found.map((t) => t.line), lines: Object.fromEntries(read.map((x) => [x.id, x.line])) };

    if (c.part === 'rows') {
      if (Object.hasOwn(tables, c.table)) throw new TableError(`${at}: the table ${c.table} has two rows of the part "rows"`);
      const t = { ...here, order: read.map((x) => x.id), rows: Object.fromEntries(read.map((x) => [x.id, x.rec])) };
      if (wild) t.groups = found.map((x) => x.section[x.section.length - 1]);
      if (other.length) { t.otherRows = other.map((x) => x.rec); hereProv.otherLines = other.map((x) => x.line); }
      if (c.settings_of) {
        const s = sectionOf(md, c.settings_of, at);
        t.sectionSettings = settingsIn(md.lines.slice(s.line - 1, s.endLine).join('\n'));
        hereProv.sectionSettings = { file, heading: c.settings_of, line: s.line, endLine: s.endLine };
      }
      if (c.bullets_of) {
        const s = sectionOf(md, c.bullets_of, at);
        const bullets = [];
        for (let n = s.line; n <= s.endLine; n++) { const m = /^- (.*)$/.exec(md.lines[n - 1]); if (m) bullets.push({ words: m[1], line: n }); }
        if (!bullets.length) throw new TableError(`${at}: no bullet stands under "${c.bullets_of}"`);
        t.bullets = bullets.map((b) => b.words);
        hereProv.bullets = { file, heading: c.bullets_of, lines: bullets.map((b) => b.line) };
      }
      tables[c.table] = t; prov[c.table] = hereProv; order.push(c.table);
      counts.tables++; counts.rows += read.length;
      continue;
    }
    // a second table of the plan about the same things: every row joins one row of the first, and every row of the first is joined
    const t = tables[c.table];
    if (!t) throw new TableError(`${at}: the part "${c.part}" stands before the rows of ${c.table}`);
    if (c.only || c.settings_of || c.bullets_of || c.stage_columns || c.text_keys) throw new TableError(`${at}: a joined part reads its cells only`);
    const keyOf = new Map();
    for (const id of t.order) for (const k of new Set([id, slugOf(t.rows[id].name), slugOf(t.rows[id].cells['Shown name']?.raw ?? ''), ID_RULES[c.id](t.rows[id].name)])) {
      if (!k) continue;
      if (keyOf.has(k) && keyOf.get(k) !== id) keyOf.set(k, null); else keyOf.set(k, id);
    }
    const joined = new Set(), lines = {};
    for (const x of read) {
      const id = keyOf.get(x.id);
      if (!id) throw new TableError(`${at}: the row "${x.rec.name}" (${file} line ${x.line}) joins no one row of ${c.table}`);
      if (joined.has(id)) throw new TableError(`${at}: two rows of ${file} join the row ${id} of ${c.table}`);
      joined.add(id); lines[id] = x.line;
      const row = t.rows[id];
      (row.parts ??= {})[c.part] = { name: x.rec.name, cells: x.rec.cells };
      row.settings = [...new Set([...row.settings, ...x.rec.settings])];
      row.lands = [...new Set([...row.lands, ...x.rec.lands])];
      counts.joinedRows++;
    }
    const left = t.order.filter((id) => !joined.has(id));
    if (left.length) throw new TableError(`${at}: the row${left.length === 1 ? '' : 's'} ${left.join(', ')} of ${c.table} ${left.length === 1 ? 'has' : 'have'} no row in the table of ${file} under "${c.heading}"`);
    (t.parts ??= {})[c.part] = { ...here };
    (prov[c.table].parts ??= {})[c.part] = { ...hereProv, lines };
  }
  const byTable = Object.fromEntries(order.map((n) => [n, tables[n].order.length]));
  return { values: { order, tables }, provenance: prov, counts: { ...counts, byTable }, names: order.slice().sort(cmp) };
}
