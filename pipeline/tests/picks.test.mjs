// The values no line of the plan gives (views.picks): the view against its where file and the plan's lines it
// names, and the reader stopping by name. No word of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readPicks, PickError } from '../lib/picks.mjs';

const view = loadData('views.json').picks, prov = loadData('provenance/views.json').picks;
const prose = loadData('views.json').prose, settings = loadData('settings.json');
const whereText = fs.readFileSync(path.join(ROOT, prov.file), 'utf8');
const planFiles = [...new Set(Object.values(prov.values).flatMap((p) => p.plan.map((s) => s.file)))];
const plan = () => new Map(planFiles.map((f) => [f, { lines: recordText(f).split('\n') }]));
const taken = () => new Set([...Object.keys(settings), ...Object.keys(prose)]);
const run = (change = () => {}) => {
  const a = { where: whereText, plan: plan(), taken: taken() };
  change(a);
  return readPicks({ path: prov.file, text: a.where }, a.plan, a.taken);
};
const fails = (change, what) => assert.throws(() => run(change), (e) => e instanceof PickError && what.test(e.message), String(what));
const rows = whereText.split('\n').filter((l) => l !== '');

test('picks: the view is the reader\'s; each value stands on its row with its source, and is no setting and no value of the prose', () => {
  const r = run();
  assert.deepEqual(r.value, view);
  assert.deepEqual(r.provenance, prov);
  assert.ok(view.order.length > 0);
  const whereLines = whereText.split('\n');
  for (const name of view.order) {
    const e = view.values[name], p = prov.values[name];
    const cells = whereLines[p.line - 1].split('\t');
    assert.equal(cells[0], name);
    assert.equal(cells[1], e.value);
    assert.equal(cells[cells.length - 1], e.source);
    assert.ok(e.source.startsWith('PICK: '), name);
    assert.ok(!(name in settings) && !(name in prose), name);
    // the words of the plan the value completes stand on the lines the record names
    assert.ok(p.plan.length > 0, name);
    for (const s of p.plan) assert.ok(recordText(s.file).split('\n')[s.line - 1].includes(s.words), `${s.file}:${s.line}`);
  }
});

test('picks: the reader stops by name', () => {
  const name = view.order[0], served = prov.values[name].plan[0];
  // the plan's line no longer reads so, or reads so twice
  fails((a) => { const l = a.plan.get(served.file).lines; l[served.line - 1] = l[served.line - 1].replace(served.words, ''); }, /stand on 0 lines/);
  fails((a) => { a.plan.get(served.file).lines.push(served.words); }, /stand on 2 lines/);
  // a name already given, a name on two rows, a source without the mark, a row short of a cell, a wrong header, no row
  fails((a) => { a.taken.add(name); }, /is already a setting or a value of the prose/);
  fails((a) => { a.where = [...rows, rows[1]].join('\n') + '\n'; }, /stands on two rows/);
  fails((a) => { a.where = [rows[0], rows[1].replace('\tPICK: ', '\t')].join('\n') + '\n'; }, /must open "PICK: "/);
  fails((a) => { a.where = [rows[0], rows[1].split('\t').slice(0, -1).join('\t')].join('\n') + '\n'; }, /a row needs/);
  fails((a) => { a.where = rows.slice(1).join('\n') + '\n'; }, /the header must be/);
  fails((a) => { a.where = rows[0] + '\n'; }, /holds no row/);
  fails((a) => { a.plan = new Map(); }, /0 files of the plan are named/);
});
