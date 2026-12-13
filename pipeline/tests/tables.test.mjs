// The plan's tables as the plan's own cells (plan-tables/): which files the reader takes, which it leaves out by
// name and which hold no table. Found by a sweep of one-line changes (the lead's pb51, Dec 10, 2026): the build
// reads neither the list of the files left out nor a file with no table, so no test of the made data held them.
// No word of the game is typed here: the paths are the made data's own sources, the tables are made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { CONFIG, loadData } from './helpers.mjs';
import { readPlanTables } from '../lib/tables.mjs';

const planDir = path.dirname(CONFIG.plan.door);
const made = loadData('provenance/plan-tables.json');
const sources = Object.keys(loadData('MANIFEST.json').sources).filter((p) => p.startsWith(`${planDir}/`) && p.endsWith('.md'));
const table = (line) => ({ line, section: 's', header: ['a', 'b'], rows: [{ line: line + 2, cells: ['c', 'd'] }, { line: line + 3, cells: ['e', 'f'] }] });

test('tables: every file of the plan with a table is taken or left out by name, never both; the files left out are listed', () => {
  assert.ok(sources.length > 0);
  const mds = sources.map((p) => ({ path: p, md: { tables: [table(1), table(9)] } }));
  const r = readPlanTables(mds, planDir);
  const taken = Object.values(r.values).map((v) => v.file);
  // each file once, on one side
  assert.deepEqual([...taken, ...r.leftOut].sort(), [...sources].sort());
  assert.ok(r.leftOut.length > 0, 'a file left out by name');
  // the made data holds no table of a file left out, and every file it holds a table of is taken here under the same name
  const madeFiles = new Set(Object.values(made).map((v) => v.file));
  for (const p of r.leftOut) assert.ok(!madeFiles.has(p), p);
  for (const [slug, v] of Object.entries(made)) assert.equal(r.values[slug]?.file, v.file, slug);
  // the counts are of the tables and rows taken, not of those left out
  assert.equal(r.count, taken.length * 2);
  assert.equal(r.rows, taken.length * 4);
  for (const slug of Object.keys(r.values)) {
    assert.deepEqual(r.values[slug].tables.map((t) => t.id), Object.keys(r.provenance[slug].tables));
    assert.deepEqual(r.provenance[slug].tables[r.values[slug].tables[0].id], { headerLine: 1, rowLines: [3, 4] });
    assert.deepEqual(r.values[slug].tables[1].rows, [['c', 'd'], ['e', 'f']]);
  }
});

test('tables: a file with no table gives no file of the data, and is not said left out', () => {
  const [slug, v] = Object.entries(made)[0];
  const r = readPlanTables([{ path: v.file, md: { tables: [] } }], planDir);
  assert.deepEqual(r, { values: {}, provenance: {}, count: 0, rows: 0, leftOut: [] });
  // the same file with a table is taken under the name the made data gives it
  assert.deepEqual(Object.keys(readPlanTables([{ path: v.file, md: { tables: [table(1)] } }], planDir).values), [slug]);
});
