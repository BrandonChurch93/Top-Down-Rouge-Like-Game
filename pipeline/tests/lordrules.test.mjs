// The lords' shared numbers of the plan's sentences (views.lordRules): the view against the plan's own lines,
// read here again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readLordRules, LordRuleError } from '../lib/lordrules.mjs';

const view = loadData('views.json').lordRules, prov = loadData('provenance/views.json').lordRules;
const settings = loadData('settings.json');
const lands = loadData('levels.json').lands.length;
const text = recordText(prov.file), lines = text.split('\n');
const run = (change = {}, landCount = lands) => { const md = parseMd(lines.map((l, i) => change[i + 1] ?? l).join('\n')); return readLordRules({ file: prov.file, lines: md.lines }, md.tables, landCount, settings); };
const clone = (v) => JSON.parse(JSON.stringify(v));
const fails = (change, words, landCount) => assert.throws(() => run(change, landCount), (e) => e instanceof LordRuleError && words.test(e.message), String(words));
const written = (n, places) => n.toFixed(places);

test('lord rules: the view is what the reader makes of the plan; every number stands on its own line as the plan writes it', () => {
  const r = run();
  assert.deepEqual(clone(r.value), view);
  assert.deepEqual(clone(r.provenance), prov);
  const gates = lines[prov.gateShares.line - 1];
  for (const name of view.gateShares.order) {
    const g = view.gateShares.shares[name];
    assert.ok(gates.includes('`' + name + '` = ' + g.words), name);
    assert.equal(g.value, g.numerator / g.denominator);
    assert.equal(settings[name], undefined, `${name} is no setting beside the view`);
  }
  for (const key of ['gateKeys_s', 'deathKeys_s']) {
    const line = lines[prov[key].line - 1], k = view[key];
    let at = 0;
    for (const t of k.times_s) { const i = line.indexOf(written(t, 2), at); assert.ok(i >= at, `${key} ${t}`); at = i + 1; }
    assert.ok(k.times_s[k.times_s.length - 1] < settings[k.within].value, key);
  }
  const rest = view.baseRest, sentence = lines[prov.baseRest.line - 1];
  assert.ok(sentence.includes(`${written(rest.start_s, 2)} s less ${written(rest.drop_s, 2)} s`));
  assert.equal(rest.steps, lands - 1);
  assert.equal(rest.byLand_s.length, lands);
  rest.byLand_s.forEach((v, i) => {
    assert.equal(v, rest.start_s - (rest.drop_s * i) / rest.steps, `land ${i + 1}`);
    assert.ok(lines[prov.baseRest.tableLine + 1 + i].includes(`| ${written(rest.shown_s[i], 3)} |`), `land ${i + 1}`);
    assert.equal(written(v, 3), written(rest.shown_s[i], 3), `land ${i + 1}`);
  });
});

test('lord rules: a sentence that no longer reads so, a list of another length than its count word, a rest the table does not show: each stops the read by name', () => {
  const at = (key) => prov[key].line, line = (key) => lines[at(key) - 1];
  fails({ [at('gateShares')]: line('gateShares').replace(' of maximum health remaining', ' of health') }, /0 lines of .* read/);
  fails({ [at('gateKeys_s')]: line('gateKeys_s').replace(/Use the \w+ per-gate keys/, 'Use the two per-gate keys') }, /keys are said and \d+ times are listed/);
  fails({ [at('deathKeys_s')]: line('deathKeys_s').replace(/play its \w+ death keys/, 'play its many death keys') }, /is no count word/);
  fails({ [at('baseRest')]: line('baseRest').replace(/base rest: [\d.]+ s less/, 'base rest: 9.99 s less') }, /the table shows/);
  fails({}, /steps and \d+ lands/, lands + 1);
});
