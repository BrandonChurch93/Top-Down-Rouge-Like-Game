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

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('lord rules: a gate that is a setting already, a share that is the whole, two gates of one share, keys that do not rise, a key at the end of its time, a time that is no number of the data, a table that is gone or of another count of rows, a row of another number or with a rest that is no number, each by its own name; a table of other columns under the sentence is passed over', () => {
  const at = (key) => prov[key].line, line = (key) => lines[at(key) - 1];
  const read = (change, s) => { const md = parseMd(lines.map((l, i) => change[i + 1] ?? l).join('\n')); return readLordRules({ file: prov.file, lines: md.lines }, md.tables, lands, s); };
  const stops = (change, words, s = settings) => assert.throws(() => read(change, s), (e) => e instanceof LordRuleError && words.test(e.message), String(words));
  // the gates
  const [first, second] = view.gateShares.order.map((n) => view.gateShares.shares[n]);
  stops({}, new RegExp(`:${at('gateShares')}: ${second.name} is a setting already; the view must read the setting$`), { ...settings, [second.name]: {} });
  const whole = /Use the (\w+) per-gate keys/.exec(line('gateKeys_s'))[1];
  assert.equal(view.gateKeys_s.times_s.length, first.denominator, 'the count word of the keys is the count of the parts of the whole');
  const wholeWords = first.words.replace(/^\w+/, whole);
  stops({ [at('gateShares')]: line('gateShares').replace(`\`${first.name}\` = ${first.words}`, () => `\`${first.name}\` = ${wholeWords}`) }, new RegExp(`: ${first.name} = ${wholeWords} is no share of the whole$`));
  stops({ [at('gateShares')]: line('gateShares').replace(`\`${first.name}\` = ${first.words}`, () => `\`${first.name}\` = ${second.words}`) }, /: the first gate does not stand above the second$/);
  // the keys: two of one time; the last at the end of its time; the time no number of the data
  for (const key of ['gateKeys_s', 'deathKeys_s']) {
    const k = view[key], [a, b] = k.times_s.map((t) => written(t, 2)), last = k.times_s.at(-1);
    stops({ [at(key)]: line(key).replace(`${a}, ${b}`, () => `${a}, ${a}`) }, /: the keys' times do not rise$/);
    stops({}, new RegExp(`: the last key stands at ${last} s and ${k.within} is `), { ...settings, [k.within]: { ...settings[k.within], value: last } });
    stops({}, new RegExp(`: the data holds no number ${k.within}$`), { ...settings, [k.within]: undefined });
    stops({}, new RegExp(`: the data holds no number ${k.within}$`), { ...settings, [k.within]: { ...settings[k.within], value: String(settings[k.within].value) } });
  }
  // the table of the base rest
  const head = prov.baseRest.tableLine, row = (i) => head + 2 + i, rest = view.baseRest;
  stops({ [head]: lines[head - 1].replace(/\| /g, '| x') }, /: no table with a column ".*" follows the sentence$/);
  stops({ [row(lands - 1)]: `${lines[row(lands - 1) - 1]}\n${lines[row(lands - 1) - 1]}` }, new RegExp(`:${head}: the table has ${lands + 1} rows and the plan ${lands} lands$`));
  stops({ [row(0)]: lines[row(0) - 1].replace(/^\| \d+\. /, '| x. ') }, /: the row does not open with "1\. "$/);
  stops({ [row(1)]: lines[row(1) - 1].replace(/^\| \d+\. /, () => `| ${lands + 1}. `) }, /: the row does not open with "2\. "$/);
  const shown = `| ${written(rest.shown_s[0], 3)} |`;
  assert.ok(lines[row(0) - 1].includes(shown));
  stops({ [row(0)]: lines[row(0) - 1].replace(shown, () => `| x${written(rest.shown_s[0], 3)} |`) }, /: the base rest "x[\d.]+" is no number$/);
  stops({ [at('baseRest')]: line('baseRest').replace(`${written(rest.start_s, 2)} s less`, () => `${written(rest.start_s + rest.drop_s, 2)} s less`) }, new RegExp(`:${row(0)}: the table shows ${written(rest.shown_s[0], 3)} and the sentence of line ${at('baseRest')} gives ${rest.start_s + rest.drop_s} for land 1$`));
  // a table of other columns between the sentence and its own
  const cells = lines[head - 1].split('|').slice(1, 3).map((c) => `x${c.trim()}`);
  const other = [`| ${cells.join(' | ')} |`, `| ${cells.map(() => '---').join(' | ')} |`, `| ${cells.join(' | ')} |`];
  assert.deepEqual(clone(read({ [at('baseRest')]: `${line('baseRest')}\n\n${other.join('\n')}\n` }, settings).value), view);
});
