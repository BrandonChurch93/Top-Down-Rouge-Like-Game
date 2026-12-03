// What opens each entry of the store and each mount, read into parts (views.unlocks): the cell "Opened by" of
// the plan's tables of the store and of the mounts, by the id of the row. The cell's words are read by the rows
// of pipeline/unlocks.where.tsv, one kind a row, with place marks: `<land>` a land's code (it must be a land of
// the levels), `<n>` a whole number, `<achievement>` an id of the table of the achievements. After the pattern
// a cell may bear one more part behind a comma: the word of the starter weapons, kept as `starter`, or, on a
// mount, the name of the lord whose first clear opens it (it must be the lord of that land). Beside the locks
// stand the three single purchases with the setting of the charge each gives: the setting whose name is the
// single's own name after its first word, then the last word of the plan's charge settings (`single_revive`
// gives `revive_charges`).
// Nothing is typed here but the names of the two cells; a cell no row reads, or two rows read, stops the build
// by name, as does a land, an achievement or a lord the plan does not hold.
import { parseTsv } from './util.mjs';

export class UnlockError extends Error {}

const HEADER = 'kind\tpattern';
const CELL = 'Opened by';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @param tables the tables of their own (values.tables: store, mounts, achievements, upgradeSingles)
 * @param tablesProv their provenance
 * @param lands the lands of the levels ([{ code, lord: { name } }])
 * @param settings the settings
 * @param where { path, text } of pipeline/unlocks.where.tsv
 */
export function readUnlocks(tables, tablesProv, lands, settings, where) {
  const at = 'view unlocks';
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== HEADER) throw new UnlockError(`${where.path}: the header must be ${HEADER.split('\t').join(', ')}`);
  const kinds = rows.map((r) => {
    const [kind, pattern] = r.cells;
    if (!kind || !pattern) throw new UnlockError(`${where.path}:${r.line}: a row needs a kind and a pattern`);
    if (/\d/.test(pattern)) throw new UnlockError(`${where.path}:${r.line}: a pattern holds no digit`);
    const marks = [...pattern.matchAll(/<(land|n|achievement)>/g)].map((m) => m[1]);
    const source = pattern.split(/<(?:land|n|achievement)>/).map(esc);
    let re = source[0];
    marks.forEach((m, i) => { re += (m === 'land' ? '(LA\\d+)' : m === 'n' ? '(\\d+)' : '([a-z][a-z0-9_]*)') + source[i + 1]; });
    return { kind, pattern, marks, re: new RegExp(`^${re}(?:, (.+))?$`), line: r.line };
  });
  if (new Set(kinds.map((k) => k.kind)).size !== kinds.length) throw new UnlockError(`${where.path}: a kind stands on two rows`);
  for (const name of ['store', 'mounts', 'achievements', 'upgradeSingles']) if (!tables[name]) throw new UnlockError(`${at}: the table ${name} is not made`);
  const landOf = new Map(lands.map((l) => [l.code, l]));
  const starterWords = new Set();
  const locks = {}, order = [], prov = {};
  const read = (table, id, words, lordAllowed) => {
    const where_ = `${at}: ${table} ${id}`;
    const hits = kinds.map((k) => ({ k, m: k.re.exec(words) })).filter((h) => h.m);
    // a cell that is an achievement's id is read by the row of the achievement only when the id is one
    const real = hits.filter((h) => !h.k.marks.includes('achievement') || h.m[1] in tables.achievements.rows);
    if (real.length !== 1) throw new UnlockError(`${where_}: ${real.length} rows of ${where.path} read "${words}"`);
    const { k, m } = real[0];
    const lock = { table, words, kind: k.kind, land: null, level: null, achievement: null, lord: null, starter: false };
    k.marks.forEach((mark, i) => {
      const got = m[i + 1];
      if (mark === 'land') { if (!landOf.has(got)) throw new UnlockError(`${where_}: "${got}" is no land of the levels`); lock.land = got; }
      else if (mark === 'n') lock.level = Number(got);
      else lock.achievement = got;
    });
    const tail = m[k.marks.length + 1];
    if (tail !== undefined) {
      const lord = lock.land ? landOf.get(lock.land).lord?.name : undefined;
      if (lordAllowed && lord !== undefined && tail === lord) lock.lord = lord;
      else if (!lordAllowed && /^[a-z]+$/.test(tail)) { lock.starter = true; starterWords.add(tail); }
      else throw new UnlockError(`${where_}: the part "${tail}" after "${k.pattern}" is neither the lord of the land nor one word of the starters`);
    }
    if (id in locks) throw new UnlockError(`${where_}: the id stands in two tables`);
    locks[id] = lock; order.push(id);
    return k;
  };
  const cellOf = (table, row, id) => {
    const c = row.cells[CELL];
    if (!c || typeof c.raw !== 'string') throw new UnlockError(`${at}: ${table} ${id}: the row has no cell "${CELL}"`);
    return c.raw;
  };
  const byKind = {};
  for (const [table, lordAllowed] of [['store', false], ['mounts', true]]) {
    for (const id of tables[table].order) {
      const k = read(table, id, cellOf(table, tables[table].rows[id], id), lordAllowed);
      byKind[k.kind] = (byKind[k.kind] ?? 0) + 1;
      prov[id] = { file: tablesProv[table].file, line: tablesProv[table].lines[id], whereLine: k.line };
    }
  }
  if (starterWords.size > 1) throw new UnlockError(`${at}: the starters bear ${starterWords.size} words (${[...starterWords].join(', ')})`);
  for (const k of kinds) if (!byKind[k.kind]) throw new UnlockError(`${where.path}:${k.line}: no row of the store or the mounts reads "${k.pattern}"`);

  // The single purchases and the charge each gives.
  const chargeNames = Object.keys(settings).filter((n) => /^[a-z]+(?:_[a-z]+)*_charges$/.test(n));
  const singles = {}, singleProv = {};
  for (const id of tables.upgradeSingles.order) {
    const rest = id.slice(id.indexOf('_') + 1);
    const hits = chargeNames.filter((n) => n.slice(0, n.lastIndexOf('_')) === rest);
    if (hits.length !== 1) throw new UnlockError(`${at}: the single purchase ${id}: ${hits.length} settings are named ${rest} and the word of the charges`);
    const s = settings[hits[0]];
    if (s.kind !== 'number' || typeof s.value !== 'number') throw new UnlockError(`${at}: the setting ${hits[0]} is no number`);
    singles[id] = { chargeSetting: hits[0], charges: s.value };
    singleProv[id] = { file: tablesProv.upgradeSingles.file, line: tablesProv.upgradeSingles.lines[id] };
  }

  const value = { cell: CELL, kinds: kinds.map((k) => k.kind), starterWord: [...starterWords][0] ?? null, order, locks, singles: { order: [...tables.upgradeSingles.order], bySingle: singles } };
  const first = order[0];
  const provenance = {
    file: prov[first].file, line: prov[first].line, where: where.path,
    how: `the cell "${CELL}" of each row of the tables of the store and of the mounts, read into parts by the one row of ${where.path} whose pattern its words bear; a single purchase's charge is the setting named by the single's own name after its first word and the word of the charges`,
    kinds: Object.fromEntries(kinds.map((k) => [k.kind, { file: where.path, line: k.line, pattern: k.pattern }])),
    locks: prov, singles: singleProv,
  };
  return { value, provenance, counts: { locks: order.length, byKind, singles: Object.keys(singles).length } };
}
