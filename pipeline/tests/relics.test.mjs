// The relics as a group (relics.json): the view against the plan's tables, and the reader stopping by name.
// Found by a sweep of one-line changes (the lead's pb51, Dec 10, 2026): the build makes the view and no test rode
// the reader alone, so none of its stops was held. No word of the game is typed here: the cases are the made
// data with one thing moved.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { loadData } from './helpers.mjs';
import { readRelics } from '../lib/relics.mjs';
import { ViewError } from '../lib/views.mjs';

const view = loadData('relics.json'), prov = loadData('provenance/relics.json'), settings = loadData('settings.json');
const tablesProv = loadData('provenance/plan-tables.json');
const slug = Object.keys(tablesProv).find((s) => tablesProv[s].file === view.file);
const clone = (v) => JSON.parse(JSON.stringify(v));
const planTables = () => ({ values: { [slug]: clone(loadData(path.join('plan-tables', `${slug}.json`))) }, provenance: { [slug]: clone(tablesProv[slug]) } });
const run = (change = () => {}) => { const a = { tables: planTables(), slug, settings: clone(settings) }; change(a); return readRelics(a.tables, a.slug, a.settings); };
const fails = (change, what) => assert.throws(() => run(change), (e) => e instanceof ViewError && what.test(e.message), String(what));
const theTable = (a) => a.tables.values[slug].tables.find((t) => t.id === `L${prov.line}`);

test('relics: the view is the reader\'s, each relic a setting on its row of the one table', () => {
  assert.ok(slug, 'the tables of the relics\' file');
  const r = run();
  assert.deepEqual(r.values, view);
  assert.deepEqual({ ...r.provenance }, prov);
  assert.ok(view.order.length > 0);
  assert.equal(r.counts.relics, view.order.length);
  for (const id of view.order) assert.ok(Object.hasOwn(settings, id), id);
});

test('relics: the reader stops by name', () => {
  // the tables of the file are not read
  fails((a) => { a.slug = `${slug}-x`; }, /the tables of .*-x are not read$/);
  fails((a) => { delete a.tables.values[slug]; }, /are not read$/);
  // no table holds only rows named as settings: one row of the one table is no setting
  fails((a) => { theTable(a).rows[0][0] += ' x'; }, /^the relics: 0 tables of .* hold only rows named as settings; one is needed$/);
  fails((a) => { const rows = theTable(a).rows; rows[rows.length - 1][0] += ' x'; }, /^the relics: 0 tables /);
  // two tables hold them
  fails((a) => { const t = clone(theTable(a)); t.id += 'x'; a.tables.values[slug].tables.push(t); }, /^the relics: 2 tables /);
  // a table with no row, or with no first word in its header, is none
  fails((a) => { theTable(a).rows = []; }, /^the relics: 0 tables /);
  fails((a) => { theTable(a).header[0] = ''; }, /^the relics: 0 tables /);
  // a relic on two rows
  fails((a) => { const t = theTable(a); t.rows.push(clone(t.rows[0])); a.tables.provenance[slug].tables[t.id].rowLines.push(0); }, new RegExp(`^the relics: ${view.order[0]} stands twice in `));
});

test('relics: a setting with the relics\' first word and no row is said, and stops nothing', () => {
  const id = view.order[view.order.length - 1];
  const r = run((a) => { theTable(a).rows.pop(); });
  assert.deepEqual(r.values.order, view.order.slice(0, -1));
  assert.ok(r.notParsed.some((n) => n.name === id && n.line === prov.line && n.file === view.file), id);
  assert.equal(run().notParsed.filter((n) => view.order.includes(n.name)).length, 0);
});
