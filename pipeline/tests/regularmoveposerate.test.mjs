// The poses a second of a regular's walk, by its gait (views.regularMovePoseRate): the view against the plan's
// own line, and the reader stopping by name. No number and no gait is typed here: both come from the plan's cell.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readRegularMovePoseRate, RegularMovePoseRateError } from '../lib/regularmoveposerate.mjs';

const views = loadData('views.json'), provAll = loadData('provenance/views.json');
const view = views.regularMovePoseRate, prov = provAll.regularMovePoseRate;
const wherePath = 'pipeline/regular-move-pose-rate.where.tsv';
const whereText = fs.existsSync(path.join(ROOT, wherePath)) ? fs.readFileSync(path.join(ROOT, wherePath), 'utf8') : '';
const planDir = prov ? path.posix.dirname(prov.file) : '';
const linesOf = (file) => { try { return recordText(file).split('\n'); } catch { return undefined; } };
const run = (change = (a) => a) => {
  const a = change({ where: whereText, planDir, linesOf });
  return readRegularMovePoseRate({ path: wherePath, text: a.where }, a.planDir, a.linesOf);
};
const stops = (change, re) => assert.throws(() => run(change), (e) => e instanceof RegularMovePoseRateError && re.test(e.message), String(re));
// the plan's line of the view, changed by f, every other line as it stands
const withLine = (f) => (a) => ({ ...a, linesOf: (file) => { const ls = a.linesOf(file); return ls && file === prov.file ? ls.map((l, i) => (i === prov.line - 1 ? f(l) : l)) : ls; } });
const editRow = (f) => (a) => ({ ...a, where: a.where.split('\n').map((l, i) => (i === 1 ? f(l.split('\t')).join('\t') : l)).join('\n') });

test('regularMovePoseRate: the made view is the reader\'s over the plan; the name stands in code marks on the one line, a rate before each gait', () => {
  assert.ok(view && prov, 'the data holds no view regularMovePoseRate');
  assert.ok(whereText, `${wherePath} is not there`);
  const r = run();
  assert.deepEqual(r.value, view);
  assert.deepEqual(r.provenance, prov);
  const lines = linesOf(prov.file), line = lines[prov.line - 1];
  assert.equal(lines.filter((l) => l.includes('`' + view.name + '`')).length, 1, 'the name stands on one line of the file');
  assert.ok(line.includes(prov.words), 'the words of the record stand on the line');
  assert.ok(line.startsWith(`| ${view.row} |`), 'the row of the record is the row of the line');
  assert.equal(prov.row, view.row); assert.equal(prov.column, view.column);
  assert.equal(whereText.split('\n')[1].split('\t')[0], view.name);
  assert.ok(view.order.length > 1);
  assert.deepEqual(Object.keys(view.perS).sort(), [...view.order].sort());
  // the words read back from the view are the words of the record
  const said = '`' + view.name + '` ' + view.order.map((g, i) => (i === 0 ? `${view.perS[g]} ${view.unit} ${g}` : `${view.perS[g]} ${g}`)).join(', ') + '.';
  assert.equal(said, prov.words);
});

test('regularMovePoseRate: the reader stops by name', () => {
  assert.ok(view && prov && whereText, 'the view or its where table is not there');
  const marked = '`' + view.name + '`', first = view.order[0], second = view.order[1];
  stops((a) => ({ ...a, where: a.where.replace(/^[^\n]*/, 'name\tfile') }), /the header must be/);
  stops((a) => ({ ...a, where: a.where + a.where.split('\n')[1] + '\n' }), /2 rows; one is needed/);
  stops(editRow((c) => [c[0], c[1], '']), /a row needs/);
  stops(editRow((c) => [c[0].replace(/_per_s$/, ''), c[1], c[2]]), /does not end with/);
  stops(editRow((c) => [c[0], 'A-FILE-THE-PLAN-DOES-NOT-HOLD.md', c[2]]), /the plan holds no file/);
  // the name gone from the plan, the name on a second line, the line no row of a table
  stops(withLine((l) => l.replace(marked, 'the pose rate')), /stands on 0 lines; one is needed/);
  stops((a) => ({ ...a, linesOf: (file) => { const ls = a.linesOf(file); return ls && file === prov.file ? [...ls, `a line more names ${marked}`] : ls; } }), /stands on 2 lines; one is needed/);
  stops(withLine((l) => l.replace(/^\|/, '')), /is no row of a table/);
  stops(withLine((l) => `| ${marked} ${l.slice(1)}`), /stands under no heading of a table with as many cells/);
  // the cell no longer reads so: the unit gone, the unit none a second, a gait without its rate, the full stop gone
  stops(withLine((l) => l.replace(` ${view.unit} `, ' ')), /the cell no longer reads/);
  stops(withLine((l) => l.replace(` ${view.unit} `, ` ${view.unit.replace('/s', '/min')} `)), /the cell no longer reads/);
  stops(withLine((l) => l.replace(`${view.perS[second]} ${second}`, second)), /the cell no longer reads/);
  stops(withLine((l) => l.replace(prov.words, prov.words.slice(0, -1) + ';')), /the cell no longer reads/);
  // one gait alone, a gait twice, a rate of nothing
  stops(withLine((l) => l.replace(prov.words, prov.words.slice(0, prov.words.indexOf(',')) + '.')), /names 1 gait; two or more are needed/);
  stops(withLine((l) => l.replace(` ${second},`, ` ${first},`).replace(` ${second}.`, ` ${first}.`)), /stands twice/);
  stops(withLine((l) => l.replace(`${marked} ${view.perS[first]} `, `${marked} 0 `)), /is not above 0/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('regularMovePoseRate: the row is read as the last of its table and in a table that opens the file; a row of one cell more, a table with no rule and a name in the first cell each stop the reader; two gaits are enough', () => {
  const marked = '`' + view.name + '`';
  const all = linesOf(prov.file);
  let top = prov.line - 1;
  while (top > 0 && all[top - 1].startsWith('|')) top--;
  const lines = (f) => (a) => ({ ...a, linesOf: (file) => (file === prov.file ? f(a.linesOf(file)) : a.linesOf(file)) });
  // the last row of its table: an empty line laid after it
  assert.deepEqual(run(lines((ls) => [...ls.slice(0, prov.line), '', ...ls.slice(prov.line)])).value, view);
  // the table opens the file: its heading, its rule and the row alone
  assert.deepEqual(run(lines((ls) => [ls[top], ls[top + 1], ls[prov.line - 1]])).value, view);
  const under = /stands under no heading of a table with as many cells/;
  stops(withLine((l) => `${l} one cell more |`), under);
  stops(lines((ls) => ls.map((l, i) => (i === top + 1 ? l.replace(/-/g, 'x') : l))), under);
  stops(withLine((l) => { const c = l.split('|'), at = c.findIndex((x) => x.includes(marked)); [c[1], c[at]] = [c[at], c[1]]; return c.join('|'); }), under);
  // two gaits alone are read
  assert.ok(view.order.length > 2);
  const two = prov.words.split(',').slice(0, 2).join(',') + '.';
  assert.deepEqual(run(withLine((l) => l.replace(prov.words, two))).value.order, view.order.slice(0, 2));
});
