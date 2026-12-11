// What opens each entry of the store and each mount (views.unlocks): the view against the plan's own cells, and
// the reader stopping by name. No word of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readUnlocks, UnlockError } from '../lib/unlocks.mjs';

const views = loadData('views.json'), viewsProv = loadData('provenance/views.json');
const view = views.unlocks, prov = viewsProv.unlocks;
const tables = loadData('tables.json').tables, tablesProv = loadData('provenance/tables.json');
const lands = loadData('levels.json').lands;
const settings = loadData('settings.json');
const whereText = fs.readFileSync(path.join(ROOT, prov.where), 'utf8');
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (change = () => {}) => {
  const a = { tables: clone(tables), lands: clone(lands), settings: clone(settings), where: whereText };
  change(a);
  return readUnlocks(a.tables, tablesProv, a.lands, a.settings, { path: prov.where, text: a.where });
};
const fails = (change, what) => assert.throws(() => run(change), (e) => e instanceof UnlockError && what.test(e.message), String(what));
const firstOf = (kind) => view.order.find((id) => view.locks[id].kind === kind);

test('unlocks: the view is the reader\'s, one lock a row of the store and of the mounts, in the plan\'s order', () => {
  const r = run();
  assert.deepEqual(r.value, view);
  assert.deepEqual(r.provenance, prov);
  assert.deepEqual(view.order, [...tables.store.order, ...tables.mounts.order]);
  assert.ok(view.order.length > 0);
});

test('unlocks: each lock\'s words are the cell of its row on the line the record names, and its parts stand in them', () => {
  const landOf = new Map(lands.map((l) => [l.code, l]));
  for (const id of view.order) {
    const e = view.locks[id], p = prov.locks[id];
    assert.equal(e.words, tables[e.table].rows[id].cells[view.cell].raw, id);
    assert.ok(recordText(p.file).split('\n')[p.line - 1].includes(e.words), `${p.file}:${p.line}`);
    assert.ok(view.kinds.includes(e.kind), id);
    if (e.land !== null) { assert.ok(landOf.has(e.land), id); assert.ok(e.words.includes(e.land), id); }
    if (e.level !== null) assert.ok(e.words.includes(String(e.level)), id);
    if (e.achievement !== null) { assert.equal(e.words, e.achievement, id); assert.ok(e.achievement in tables.achievements.rows, id); }
    if (e.lord !== null) { assert.equal(e.lord, landOf.get(e.land).lord.name, id); assert.ok(e.words.endsWith(e.lord), id); }
    if (e.starter) assert.ok(e.words.endsWith(view.starterWord), id);
  }
  // every kind of the where file reads at least one row, and each is the pattern of its line
  const whereLines = whereText.split('\n');
  for (const k of view.kinds) {
    assert.ok(firstOf(k), k);
    assert.ok(whereLines[prov.kinds[k].line - 1].startsWith(k + '\t'), k);
  }
});

test('unlocks: each single purchase gives the charge of the setting named after it', () => {
  assert.deepEqual(view.singles.order, tables.upgradeSingles.order);
  for (const id of view.singles.order) {
    const s = view.singles.bySingle[id];
    assert.equal(s.charges, settings[s.chargeSetting].value, id);
    assert.ok(id.endsWith(s.chargeSetting.slice(0, s.chargeSetting.lastIndexOf('_'))), id);
    assert.equal(prov.singles[id].line, tablesProv.upgradeSingles.lines[id], id);
  }
});

test('unlocks: the reader stops by name', () => {
  const lord = firstOf(view.kinds.find((k) => view.order.some((id) => view.locks[id].kind === k && view.locks[id].lord !== null)));
  const mount = view.order.find((id) => view.locks[id].lord !== null);
  const found = view.order.find((id) => view.locks[id].land !== null);
  const ach = view.order.find((id) => view.locks[id].achievement !== null);
  const starter = view.order.find((id) => view.locks[id].starter);
  const cell = (a, id) => a.tables[view.locks[id].table].rows[id].cells[view.cell];
  assert.ok(lord && mount && found && ach && starter);
  // a cell no row reads
  fails((a) => { cell(a, found).raw = cell(a, found).raw.split(' ').reverse().join(' '); }, /0 rows of .* read/);
  // an id the achievements do not hold
  fails((a) => { delete a.tables.achievements.rows[view.locks[ach].achievement]; }, /0 rows of .* read/);
  // a land the levels do not hold
  fails((a) => { a.lands = a.lands.filter((l) => l.code !== view.locks[found].land); }, /is no land of the levels/);
  // a lord that is not the land's
  fails((a) => { a.lands.find((l) => l.code === view.locks[mount].land).lord.name += ' the Second'; }, /neither the lord of the land nor one word of the starters/);
  // a tail on a row of the store that is more than one word
  fails((a) => { cell(a, starter).raw += ' twice'; }, /neither the lord of the land nor one word of the starters/);
  // a row without the cell
  fails((a) => { delete cell(a, found).raw; }, /has no cell/);
  // a kind on two rows, a pattern with a digit, a pattern no row reads, a wrong header
  const rows = whereText.split('\n').filter((l) => l !== '');
  fails((a) => { a.where = [...rows, rows[1]].join('\n') + '\n'; }, /a kind stands on two rows/);
  fails((a) => { a.where = [...rows, rows[1].replace(/\t/, String(rows.length) + '\t') + String(rows.length)].join('\n') + '\n'; }, /a pattern holds no digit/);
  fails((a) => { a.where = [...rows, rows[1].replace(/\t/, 'x\t') + ' never'].join('\n') + '\n'; }, /no row of the store or the mounts reads/);
  fails((a) => { a.where = rows.slice(1).join('\n') + '\n'; }, /the header must be/);
  // a single purchase without its charge setting, and a charge that is no number
  const single = view.singles.order[0], setting = view.singles.bySingle[single].chargeSetting;
  fails((a) => { delete a.settings[setting]; }, /0 settings are named/);
  fails((a) => { a.settings[setting].kind = 'word'; }, /is no number/);
  // a table that is not made
  fails((a) => { delete a.tables.mounts; }, /the table mounts is not made/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('unlocks: the count of each kind is told; a row of the where file with no kind or no pattern, an id in two tables and starters of two words each stop the reader by their own name', () => {
  const byKind = {};
  for (const id of view.order) byKind[view.locks[id].kind] = (byKind[view.locks[id].kind] ?? 0) + 1;
  assert.deepEqual(run().counts.byKind, byKind);
  const rows = whereText.split('\n').filter((l) => l !== '');
  const [kind, pattern] = rows[1].split('\t');
  fails((a) => { a.where = [rows[0], `${kind}\t`, ...rows.slice(2)].join('\n') + '\n'; }, /a row needs a kind and a pattern/);
  fails((a) => { a.where = [rows[0], `\t${pattern}`, ...rows.slice(2)].join('\n') + '\n'; }, /a row needs a kind and a pattern/);
  // a row of the store with no word after its pattern, laid among the mounts under its own id
  const plain = view.order.find((id) => view.locks[id].table === 'store' && !view.locks[id].starter && view.locks[id].land === null && view.locks[id].achievement === null)
    ?? view.order.find((id) => view.locks[id].table === 'store' && !view.locks[id].starter);
  assert.ok(plain);
  fails((a) => { a.tables.mounts.order.push(plain); a.tables.mounts.rows[plain] = a.tables.store.rows[plain]; }, /the id stands in two tables/);
  const starters = view.order.filter((id) => view.locks[id].starter);
  assert.ok(starters.length > 1, 'two starters');
  fails((a) => { const c = a.tables.store.rows[starters[1]].cells[view.cell]; c.raw = c.raw.replace(new RegExp(`${view.starterWord}$`), 'otherword'); }, /the starters bear 2 words/);
});
