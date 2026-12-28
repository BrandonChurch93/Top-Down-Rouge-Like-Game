// The rows of the kit's addenda in the plan's tables (pipeline/lib/addendarows.mjs): each against the addendum's
// own row, read here again from its file, and the reader stopping by name. No cell of the game is typed here: the
// cells are the rows of the addenda's tables. The made files below hold rows of no game.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sourcePath } from '../lib/source-path.mjs';
import { ROOT, CONFIG, loadData } from './helpers.mjs';
import { ADDENDA_ROWS_HEADER, AddendumRowError, readAddendaRows } from '../lib/addendarows.mjs';
import { parseMd, splitRow } from '../lib/md.mjs';
import { readPlanTables } from '../lib/tables.mjs';

const whereName = 'pipeline/addenda-rows.where.tsv';
const whereText = fs.readFileSync(path.join(ROOT, whereName), 'utf8');
const prov = loadData('provenance/plan-tables.json'), manifest = loadData('MANIFEST.json');
const dir = 'kit/addenda';
const planDir = path.dirname(CONFIG.plan.door);
const read = (p) => (fs.existsSync(path.join(ROOT, sourcePath(p))) ? fs.readFileSync(path.join(ROOT, sourcePath(p)), 'utf8') : null);
const refuses = (f, re) => assert.throws(f, (e) => e instanceof AddendumRowError && re.test(e.message), String(re));

test('addenda rows: every row of the table under the heading of a row is a row of the data\'s table of that header, behind the row the where-file names, with the addendum\'s file and line', () => {
  const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
  assert.ok(rows.length > 0, 'a row of the where-file');
  let seen = 0;
  for (const [n, [file, heading, planFile, behind]] of rows.entries()) {
    const lines = read(`${dir}/${file}`).split('\n');
    const start = lines.findIndex((l) => l.trim() === heading);
    assert.ok(start >= 0, `${file}: ${heading}`);
    const under = [];
    for (let i = start + 1; i < lines.length && !/^#{1,6} /.test(lines[i]); i++) if (lines[i].startsWith('|')) under.push({ line: i + 1, cells: splitRow(lines[i]) });
    assert.ok(under.length > 2, `${file}: a header, its rule and a row under ${heading}`);
    const header = under[0].cells, laid = under.slice(2);
    const slug = Object.keys(prov).find((s) => prov[s].file === `${planDir}/${planFile}`);
    assert.ok(slug, `${planFile} is a file of the data's plan tables`);
    const data = loadData(`plan-tables/${slug}.json`);
    const tables = data.tables.filter((t) => JSON.stringify(t.header) === JSON.stringify(header));
    assert.equal(tables.length, 1, `${planFile}: one table of the header of ${file}`);
    const table = tables[0], source = prov[slug].tables[table.id];
    assert.equal(source.rowLines.length, table.rows.length, `${table.id}: the rows and their lines one for one`);
    const at = table.rows.findIndex((cells) => cells.includes(`\`${behind}\``));
    assert.ok(at >= 0, `${table.id}: the row of ${behind}`);
    // the row behind is the plan's own, at its line of the plan file
    assert.equal(typeof source.rowLines[at], 'number', `${table.id}: the row of ${behind} is a row of the plan file`);
    assert.deepEqual(splitRow(read(`${planDir}/${planFile}`).split('\n')[source.rowLines[at] - 1]), table.rows[at]);
    for (const [k, row] of laid.entries()) {
      seen++;
      assert.deepEqual(table.rows[at + 1 + k], row.cells, `${file} line ${row.line}`);
      assert.equal(source.rowLines[at + 1 + k], null, `${file} line ${row.line}: no line of the plan file`);
      assert.deepEqual(source.laid.filter((l) => l.row === at + 1 + k), [{ row: at + 1 + k, file: `${dir}/${file}`, line: row.line, heading, where: { file: whereName, line: n + 2 } }]);
      assert.ok(Object.hasOwn(manifest.sources, `${dir}/${file}`), `${dir}/${file} is a source of the manifest`);
    }
  }
  // every row of the data's tables with no line of the plan file is one of these, and no other table says `laid`
  let empty = 0, said = 0;
  for (const s of Object.keys(prov)) for (const t of Object.values(prov[s].tables)) { empty += t.rowLines.filter((l) => l === null).length; said += (t.laid ?? []).length; }
  assert.deepEqual([empty, said], [seen, seen]);
  assert.equal(manifest.counts.planTableRowsFromAddenda, seen);
  assert.deepEqual(manifest.counts.addendaRowsRead, rows.map((x) => `${dir}/${x[0]}`));
});

// Made files: rows of no game.
const head = ADDENDA_ROWS_HEADER.join('\t') + '\n';
const tableHead = '| Group | Name | Word |\n|---|---|---|\n';
const planRow = (name, group = 'One') => `| ${group} | A name | \`${name}\` |\n`;
const plan = (body = tableHead + planRow('zz_first') + planRow('zz_second') + planRow('zz_third')) => `# A made plan file\n\n## Its table\n\n${body}\n## Another\n\n| Other | Head |\n|---|---|\n| a | \`zz_first\` |\n`;
const addendum = (body, title = 'a made addendum') => `# Addendum: ${title}\n\n## The row\n\nOne line.\n\n${body}\n## The rules\n\n1. A rule.\n`;
const tablesOf = (text = plan()) => readPlanTables([{ path: 'p/made.md', md: parseMd(text) }], 'p');
const made = (files, where, tables = tablesOf()) => ({ tables, got: readAddendaRows((p) => files[p] ?? null, 'k', tables, 'p', { path: 'w.tsv', text: where }) });
const one = { 'k/001-a.md': addendum(tableHead + planRow('zz_new', 'Two')) };
const whereOne = head + '001-a.md\t## The row\tmade.md\tzz_second\twhy\n';

test('addenda rows: a table of the plan table\'s header under the heading lays its rows behind the row named, the plan\'s rows and their lines as they were', () => {
  const before = tablesOf();
  const { tables, got } = made(one, whereOne);
  const t = tables.values.made.tables[0], was = before.values.made.tables[0], source = tables.provenance.made.tables[t.id], lines = before.provenance.made.tables[t.id].rowLines;
  assert.deepEqual(t.rows, [was.rows[0], was.rows[1], ['Two', 'A name', '`zz_new`'], was.rows[2]]);
  assert.deepEqual(source.rowLines, [lines[0], lines[1], null, lines[2]]);
  assert.deepEqual(source.laid, [{ row: 2, file: 'k/001-a.md', line: 9, heading: '## The row', where: { file: 'w.tsv', line: 2 } }]);
  assert.deepEqual(got, { files: ['k/001-a.md'], laid: [{ planFile: 'p/made.md', table: t.id, row: 2, file: 'k/001-a.md', line: 9 }] });
  assert.equal(tables.rows, before.rows + 1);
  assert.equal(tables.count, before.count);
  // the other table of the file is as it was
  assert.deepEqual(tables.values.made.tables[1], before.values.made.tables[1]);
  assert.deepEqual(tables.provenance.made.tables[tables.values.made.tables[1].id], before.provenance.made.tables[before.values.made.tables[1].id]);
  // two rows of one addendum stand in their order; a second addendum behind the first row moves the places said before
  const two = made({ 'k/001-a.md': addendum(tableHead + planRow('zz_new') + planRow('zz_newer')), 'k/002-b.md': addendum(tableHead + planRow('zz_early')) }, whereOne + '002-b.md\t## The row\tmade.md\tzz_first\twhy\n');
  assert.deepEqual(two.tables.values.made.tables[0].rows.map((c) => c[2]), ['`zz_first`', '`zz_early`', '`zz_second`', '`zz_new`', '`zz_newer`', '`zz_third`']);
  assert.deepEqual(two.tables.provenance.made.tables[t.id].laid.map((l) => [l.row, l.file, l.line]), [[1, 'k/002-b.md', 9], [3, 'k/001-a.md', 9], [4, 'k/001-a.md', 10]]);
  assert.deepEqual(two.got.laid.map((l) => [l.row, l.file]), [[3, 'k/001-a.md'], [4, 'k/001-a.md'], [1, 'k/002-b.md']]);
  assert.deepEqual(two.tables.provenance.made.tables[t.id].rowLines.map((l) => l === null), [false, true, false, true, true, false]);
  // a row laid by an addendum may be the row behind for a later one
  const chain = made({ ...one, 'k/002-b.md': addendum(tableHead + planRow('zz_after')) }, whereOne + '002-b.md\t## The row\tmade.md\tzz_new\twhy\n');
  assert.deepEqual(chain.tables.values.made.tables[0].rows.map((c) => c[2]), ['`zz_first`', '`zz_second`', '`zz_new`', '`zz_after`', '`zz_third`']);
  // a where-file with no row lays nothing
  const none = made({}, head);
  assert.deepEqual([none.got, none.tables], [{ files: [], laid: [] }, before]);
});

test('addenda rows: the reader stops by name when the where-file, a file, a heading, a table or a row no longer reads so', () => {
  refuses(() => made(one, whereOne.replace('heading', 'head')), /the header must be/);
  refuses(() => made(one, head + '001-a.md\t## The row\tmade.md\tzz_second\n'), /five columns are needed/);
  refuses(() => made(one, head + '001-a.md\tThe row\tmade.md\tzz_second\twhy\n'), /is no heading/);
  refuses(() => made(one, whereOne + '001-a.md\t## The rules\tmade.md\tzz_second\twhy\n'), /has a row already/);
  refuses(() => made({}, whereOne), /is not in this clone/);
  refuses(() => made(one, head + '001-a.md\t## The rows\tmade.md\tzz_second\twhy\n'), /stands 0 times/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + planRow('zz_new')) + '\n## The row\n\nAgain.\n' }, whereOne), /stands 2 times/);
  refuses(() => made({ 'k/001-a.md': addendum('No table.\n') }, whereOne), /0 tables stand under/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + planRow('zz_new') + '\nAnd one more.\n\n' + tableHead + planRow('zz_newer')) }, whereOne), /2 tables stand under/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead) }, whereOne), /lays no row/);
  refuses(() => made(one, head + '001-a.md\t## The row\tother.md\tzz_second\twhy\n'), /is no file of the plan whose tables the data carries/);
  // a header no table of the plan file bears, and one that two bear
  refuses(() => made({ 'k/001-a.md': addendum('| Group | Name | Words |\n|---|---|---|\n' + planRow('zz_new')) }, whereOne), /is the header of 0 tables/);
  refuses(() => made(one, whereOne, tablesOf(plan() + '\n## A third\n\n' + tableHead + planRow('zz_far'))), /is the header of 2 tables/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + '| Two | `zz_new` |\n') }, whereOne), /needs 3 cells/);
  // the row behind: in no row, and in two
  refuses(() => made(one, head + '001-a.md\t## The row\tmade.md\tzz_none\twhy\n'), /is a cell of 0 rows/);
  refuses(() => made(one, whereOne, tablesOf(plan(tableHead + planRow('zz_first') + planRow('zz_second') + planRow('zz_second')))), /is a cell of 2 rows/);
  // a name that is not in code marks, one the plan's table holds, one laid twice
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + '| Two | A name | zz_new |\n') }, whereOne), /bears its name there in code marks/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + planRow('zz_third')) }, whereOne), /holds a row of `zz_third` already/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + planRow('zz_new') + planRow('zz_new')) }, whereOne), /holds a row of `zz_new` already/);
  refuses(() => made({ ...one, 'k/002-b.md': addendum(tableHead + planRow('zz_new')) }, whereOne + '002-b.md\t## The row\tmade.md\tzz_first\twhy\n'), /holds a row of `zz_new` already/);
});
