// What is promised on a touch window: the three numbers added under window_rule of ui/rules.json against the
// plan's own line, read here again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readWindowPromise, WindowPromiseError } from '../lib/windowpromise.mjs';

const rules = loadData('ui/rules.json'), prov = loadData('provenance/ui.json').rules;
const carried = JSON.parse(fs.readFileSync(path.join(ROOT, prov.file), 'utf8'));
const added = prov.added.values, names = Object.keys(added);
const file = added[names[0]].file, lines = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readWindowPromise(new Map([[file, { lines: o.lines ?? lines }]]), o.file ?? file, o.rules ?? clone(carried));

test('window promise: each number stands in the plan\'s line in the plan\'s words, and the reader makes the made values', () => {
  assert.ok(names.length > 0);
  const fresh = clone(carried), r = run({ rules: fresh });
  assert.deepEqual([...r.names].sort(), [...names].sort());
  assert.deepEqual(clone(r.provenance), added);
  for (const n of names) {
    const p = added[n], key = n.split('.').pop();
    assert.ok(lines[p.line - 1].includes(p.words), n);
    assert.ok(p.words.includes(p.raw), n);
    assert.equal(rules.window_rule[key], Number(p.raw), n);
    assert.equal(fresh.window_rule[key], rules.window_rule[key], n);
  }
  assert.equal(rules[prov.added.note], fresh[r.note]);
  console.log(`window promise: ${names.map((n) => `${n} ${rules.window_rule[n.split('.').pop()]}`).join(', ')} (${file} line ${added[names[0]].line})`);
});

test('window promise: nothing the composed rules hold is changed; only the names and the one note are added', () => {
  const addedKeys = new Set(names.map((n) => n.split('.').pop()));
  for (const [k, v] of Object.entries(carried)) if (k !== 'window_rule') assert.deepEqual(rules[k], v, k);
  for (const [k, v] of Object.entries(carried.window_rule)) assert.deepEqual(rules.window_rule[k], v, k);
  assert.deepEqual(Object.keys(rules).filter((k) => !Object.hasOwn(carried, k)), [prov.added.note]);
  assert.deepEqual(Object.keys(rules.window_rule).filter((k) => !Object.hasOwn(carried.window_rule, k)).sort(), [...addedKeys].sort());
});

test('window promise: a line that no longer reads so, a file that is not read and a name the composed rules hold already each stop the build by name', () => {
  const at = added[names[0]].line - 1, raw = added[names[0]].raw;
  const other = lines.map((l, i) => (i === at ? l.replace(added[names[0]].words, added[names[0]].words.replace(raw, `${raw} or so`)) : l));
  assert.throws(() => run({ lines: other }), (e) => e instanceof WindowPromiseError && /stand 0 times/.test(e.message));
  assert.throws(() => run({ lines: [...lines, lines[at]] }), (e) => e instanceof WindowPromiseError && /stand 2 times/.test(e.message));
  assert.throws(() => run({ file: `${file}.gone` }), (e) => e instanceof WindowPromiseError && /is not read/.test(e.message));
  const held = clone(carried); held.window_rule[names[0].split('.').pop()] = held.window_rule[Object.keys(held.window_rule)[0]];
  assert.throws(() => run({ rules: held }), (e) => e instanceof WindowPromiseError && /already/.test(e.message));
});
