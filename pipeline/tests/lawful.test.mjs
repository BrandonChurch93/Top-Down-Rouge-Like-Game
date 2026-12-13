// pipeline/LAWFUL.tsv: the values a setting may not take, by a ruling. The data as made holds every line; the
// build, and so the data's check, refuses a value a line forbids when a line of the overrides lays it. No name
// and no number of the game is typed here: the settings, the rules and their numbers are the table's lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, OVERRIDES, loadData, recordText, tmpDir } from './helpers.mjs';
import { buildData } from '../lib/build.mjs';
import { LAWFUL_HEADER, LAWFUL_RULES, LawfulError, checkLawful, readLawful } from '../lib/lawful.mjs';
import { LAWFUL_CARDS_HEADER, checkLawfulCards, lawfulCardValues, readLawfulCards } from '../lib/lawfulcards.mjs';

const tableName = 'pipeline/LAWFUL.tsv';
const tableText = fs.readFileSync(path.join(ROOT, tableName), 'utf8');
const rows = readLawful(tableText, tableName);
const settings = loadData('settings.json'), prov = loadData('provenance/settings.json');
const REAL = fs.readFileSync(OVERRIDES, 'utf8');
// the values to try against a line: its own number, one under it and one over it
const tries = (r) => [r.bound - 1, r.bound, r.bound + 1];
const refused = (r) => tries(r).filter((v) => !LAWFUL_RULES[r.word](v, r.bound));
const kept = (r) => tries(r).filter((v) => LAWFUL_RULES[r.word](v, r.bound));
const refuses = (f, re) => assert.throws(f, (e) => e instanceof LawfulError && re.test(e.message), String(re));

test('lawful: every line names a setting of the data that holds a number, with its ruling, and the data as made holds the rule', () => {
  assert.ok(rows.length > 0);
  assert.equal(checkLawful(settings, prov, rows, tableName), rows.length);
  for (const r of rows) {
    const s = settings[r.setting];
    assert.ok(s && prov[r.setting], r.setting);
    assert.ok(s.kind === 'number' || (s.kind === 'list' && s.of === 'number'), r.setting);
    for (const v of [s.value].flat()) assert.ok(LAWFUL_RULES[r.word](v, r.bound), `${r.setting} = ${v} must be ${r.rule}`);
    assert.ok(r.why.length > 0 && r.ruled_by.length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(r.date), r.setting);
    assert.ok(refused(r).length > 0 && kept(r).length > 0, r.setting);
  }
});

test('lawful: the build and the data\'s check refuse a value a line forbids, laid by a line of the overrides', () => {
  const dir = tmpDir('lawful');
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const real = REAL.split('\n').map((l) => l.split('\t')[0]);
  let checked = new Set();
  for (const r of rows) {
    const s = settings[r.setting], p = prov[r.setting];
    // a setting has one line: where a line of the real file names it, the tried line stands in that line's place,
    // written against the plan's value of that line's record
    const others = REAL.split('\n').filter((l) => l.split('\t')[0] !== r.setting).join('\n');
    assert.equal(others !== REAL, real.includes(r.setting), r.setting);
    const planRaw = p.overridden ? p.overridden.plan_value : s.raw;
    const list = s.kind === 'list';
    // a number is laid whole; of a list the first place is laid through the build, each other place through the check alone
    const laid = (v, place) => (list ? s.value.map((x, i) => (i === place ? v : x)) : v);
    const named = (v, place) => new RegExp(`${esc(tableName)}:${r.tsvLine}: ${esc(r.setting)} = ${esc(JSON.stringify(laid(v, place)))} is not lawful .*it must be ${esc(r.rule)}`);
    refused(r).forEach((v, i) => {
      const file = path.join(dir, `${r.setting}-${i}.tsv`);
      const text = list ? laid(v, 0).join(', ') : String(v);
      fs.writeFileSync(file, others + [r.setting, p.file, String(p.line), planRaw, text, 'a test of the lawful values', r.date, 'the test'].join('\t') + '\n');
      refuses(() => buildData(ROOT, { overridesFile: file }), named(v, 0));
      for (let place = 1; list && place < s.value.length; place++) {
        const copy = structuredClone(settings);
        copy[r.setting].value = laid(v, place);
        refuses(() => checkLawful(copy, prov, [r], tableName), named(v, place));
      }
      // the check's own door, once for a number and once for a list
      if (i > 0 || checked.has(s.kind)) return;
      checked.add(s.kind);
      const c = spawnSync(process.execPath, [path.join(ROOT, 'pipeline/data.mjs'), '--check', '--overrides', file], { cwd: ROOT, encoding: 'utf8' });
      assert.equal(c.status, 1, c.stdout + c.stderr);
      assert.match(c.stderr, new RegExp(`FAILED: .*${esc(r.setting)} = ${esc(JSON.stringify(laid(v, 0)))} is not lawful`));
    });
  }
  assert.ok(checked.has('number'));
  fs.rmSync(dir, { recursive: true, force: true });
  assert.equal(fs.readFileSync(OVERRIDES, 'utf8'), REAL);
});

// BUILD-57, question 5: no override leaves a body met in play with a health of 0 or less. The names are the
// plan's own: the settings its class table gives in code marks for a class and its health, and the settings of
// the three factors every enemy's health is multiplied by.
test('lawful: every setting the plan\'s class table names for a body\'s health refuses 0 or less, and each of the three factors of an enemy\'s health has a line', () => {
  const file = 'game-plan/BALANCE.md';
  const lines = recordText(file).split('\n');
  const one = (re, what) => {
    const at = lines.flatMap((l, i) => (re.test(l) ? [i] : []));
    assert.equal(at.length, 1, `${file}: ${what} stands ${at.length} times`);
    return at[0];
  };
  const names = (text) => [...text.matchAll(/`([a-z0-9_.]+)`/g)].map((m) => m[1]).filter((n) => settings[n]);
  const lineOf = (n, word) => rows.filter((r) => r.setting === n && (!word || r.word === word));
  // the class table: a class and its health, the first two cells of a row
  let i = one(/^\| Class \| Health \|/, 'the head of the class table') + 2;
  const classes = [];
  for (; lines[i]?.startsWith('|'); i++) classes.push(...names(lines[i].split('|').slice(1, 3).join('|')));
  assert.ok(classes.length > 0, 'the class table names no setting');
  for (const n of new Set(classes)) {
    const l = lineOf(n, 'above');
    assert.ok(l.length === 1 && l[0].bound === 0, `${n} (${file}, the class table): ${tableName} holds no line "above 0" for it`);
  }
  // the three factors: the bullets under the sentence that says so
  i = one(/health is the base number times three factors/, 'the sentence of the three factors') + 1;
  while (lines[i] === '') i++;
  const factors = [];
  for (; lines[i]?.startsWith('- '); i++) factors.push(...names(lines[i]));
  assert.ok(factors.length > 0, 'the three factors name no setting');
  for (const n of new Set(factors)) assert.ok(lineOf(n).length > 0, `${n} (${file}, the three factors): ${tableName} holds no line for it`);
});

// The lead's ruling of Dec 4, 2026, 2:02 PM MT: a share of a body's health that is no body's health is held too
// (a standard's bar, a blast of its own, a spill at every part lost). The names are the plan's own: the
// settings named a share whose own line of the plan says of whose health it is a share.
test('lawful: every setting named a share that the plan\'s own line gives as a share of a body\'s health has a line', () => {
  const OF_A_BODYS_HEALTH = /\bof (?:its|the [^|.;]*?'s) health\b/i;
  const found = [];
  for (const [n, s] of Object.entries(settings)) {
    const p = prov[n];
    if (!/share/.test(n) || !p?.file || !(s.kind === 'number' || (s.kind === 'list' && s.of === 'number'))) continue;
    const text = recordText(p.file).split('\n')[p.line - 1] ?? '';
    if (OF_A_BODYS_HEALTH.test(text)) found.push([n, p]);
  }
  assert.ok(found.length > 0, 'no line of the plan gives a share of a body\'s health');
  for (const [n, p] of found) assert.ok(rows.some((r) => r.setting === n), `${n} (${p.file}:${p.line}, a share of a body's health): ${tableName} holds no line for it`);
});

test('lawful: a value is held or refused by each word of a rule; a list is held number by number; the faults of a line are named', () => {
  const head = LAWFUL_HEADER.join('\t') + '\n';
  const line = (o = {}) => [o.setting ?? 'a_setting', o.rule ?? 'above 0', o.why ?? 'why', o.by ?? 'who', o.date ?? 'a date'].join('\t') + '\n';
  const data = (value, kind = 'number') => [{ a_setting: { kind, parsed: true, raw: String(value), value, ...(kind === 'list' ? { of: 'number' } : {}) } }, { a_setting: { file: 'a file', line: 1 } }];
  const held = (rule, value, kind) => checkLawful(...data(value, kind), readLawful(head + line({ rule })));
  for (const [rule, yes, no] of [['above 2', 2.5, 2], ['at least 2', 2, 1.5], ['under 2', 1.5, 2], ['at most 2', 2, 2.5], ['above -1', -0.5, -1], ['a whole number at least 2', 2, 2.5], ['a whole number at least 2', 3, 1]]) {
    assert.equal(held(rule, yes), 1, rule);
    refuses(() => held(rule, no), /is not lawful \(a file:1\): it must be /);
    assert.equal(held(rule, [yes, yes], 'list'), 1, rule);
    refuses(() => held(rule, [yes, no], 'list'), /is not lawful/);
  }
  // a value laid by a line of the overrides is named with the plan's value and the line
  const [s, p] = data(0);
  p.a_setting.overridden = { plan_value: '1', new_value: '0', overridesLine: 5 };
  refuses(() => checkLawful(s, p, readLawful(head + line())), /laid by pipeline\/OVERRIDES\.tsv:5 over the plan's 1, a file:1/);
  // the faults of the table and of a line
  refuses(() => readLawful(head.replace('rule', 'rules') + line()), /the header must be exactly/);
  refuses(() => readLawful(head + line({ rule: 'over 0' })), /is none of/);
  refuses(() => readLawful(head + line({ rule: 'above' })), /is none of/);
  refuses(() => readLawful(head + line({ why: '' })), /the column why is empty/);
  refuses(() => readLawful(head + line().replace(/\t[^\t]*\n$/, '\n')), /columns/);
  refuses(() => readLawful(head + line() + line()), /has two lines with the rule/);
  assert.equal(readLawful(head + line() + line({ rule: 'under 3' })).length, 2);
  refuses(() => checkLawful(...data(1), readLawful(head + line({ setting: 'another' }))), /is gone from the data/);
  refuses(() => checkLawful(...data('a word', 'word'), readLawful(head + line())), /holds no number/);
  refuses(() => checkLawful(...data([], 'list'), readLawful(head + line())), /holds no number/);
});

// The roles' builder's list of the counts its roles use as loop bounds (its mail of Dec 4, 2026, 4:01 PM MT; the
// mapper's O1269): a count is a whole number. The rule's word is the table's own; no setting is typed here.
test('lawful: a line that asks a whole number refuses a half, through the check for every such line and through the build for the first', () => {
  const whole = rows.filter((r) => /whole/.test(r.word));
  assert.ok(whole.length > 0, 'a line of a whole number');
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const r of whole) {
    const s = settings[r.setting];
    assert.ok(s.kind === 'number' && Number.isInteger(s.value), r.setting);
    const copy = structuredClone(settings);
    copy[r.setting].value = s.value + 1 / 2;
    refuses(() => checkLawful(copy, prov, [r], tableName), new RegExp(`${esc(r.setting)} = ${esc(String(s.value + 1 / 2))} is not lawful .*it must be ${esc(r.rule)}`));
  }
  const r = whole.find((x) => !REAL.split('\n').some((l) => l.split('\t')[0] === x.setting)), s = settings[r.setting], p = prov[r.setting];
  const dir = tmpDir('lawful-whole'), file = path.join(dir, 'half.tsv');
  fs.writeFileSync(file, REAL + [r.setting, p.file, String(p.line), s.raw, String(s.value + 1 / 2), 'a test of the lawful values', r.date, 'the test'].join('\t') + '\n');
  refuses(() => buildData(ROOT, { overridesFile: file }), new RegExp(`${esc(r.setting)} = ${esc(String(s.value + 1 / 2))} is not lawful`));
  fs.rmSync(dir, { recursive: true, force: true });
});

// pipeline/LAWFUL.cards.tsv: the same rules for a number of a kit card (a card, its field and the number's name),
// which is no setting and which no line of the overrides reaches: the plan's own value is held, so a change of
// the plan that breaks a rule stops the build by name. The cards, fields and names are the table's lines.
test('lawful: every line of the kit cards\' table names a number a kit card holds, the data as made holds the rule, and a value a line forbids is refused by name', () => {
  const cardsName = 'pipeline/LAWFUL.cards.tsv';
  const cardRows = readLawfulCards(fs.readFileSync(path.join(ROOT, cardsName), 'utf8'), cardsName);
  const kit = loadData('kit-cards.json'), numbers = loadData('views.json').kitNumbers;
  assert.ok(cardRows.length > 0);
  assert.equal(checkLawfulCards(kit, numbers, cardRows, cardsName), cardRows.length);
  for (const r of cardRows) {
    const at = `${r.card} ${r.field} ${r.name}`;
    const got = lawfulCardValues(kit, numbers, r);
    assert.ok(got.length > 0, at);
    for (const g of got) assert.ok(Number.isFinite(g.value) && LAWFUL_RULES[r.word](g.value, r.bound), `${at} = ${g.value} must be ${r.rule}`);
    assert.ok(r.why.length > 0 && r.ruled_by.length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(r.date), at);
    assert.ok(refused(r).length > 0 && kept(r).length > 0, at);
    // each value the rule refuses, laid in the place the number stands in, is refused by the line's own name
    for (const v of refused(r)) {
      const k = structuredClone(kit), n = structuredClone(numbers);
      if (n.cards[r.card]?.numbers[`${r.field}.${r.name}`] !== undefined) n.cards[r.card].numbers[`${r.field}.${r.name}`] = v;
      else k.cards[r.card].fields[r.field].named[r.name] = v;
      refuses(() => checkLawfulCards(k, n, [r], cardsName), new RegExp(`LAWFUL\\.cards\\.tsv:${r.tsvLine}: the kit card ${r.card}, ${r.field}, ${r.name} = ${String(v).replace('.', '\\.')} is not lawful .*it must be ${r.rule}`));
    }
    // a number that is gone stops the build by name
    const k = structuredClone(kit), n = structuredClone(numbers);
    if (n.cards[r.card]) delete n.cards[r.card].numbers[`${r.field}.${r.name}`];
    delete k.cards[r.card].fields[r.field].named[r.name];
    refuses(() => checkLawfulCards(k, n, [r], cardsName), /holds no number of that name/);
  }
  // the faults of the table
  const head = LAWFUL_CARDS_HEADER.join('\t') + '\n', one = cardRows[0];
  const line = (o = {}) => [o.card ?? one.card, o.field ?? one.field, o.name ?? one.name, o.rule ?? one.rule, 'why', 'who', 'a date'].join('\t') + '\n';
  refuses(() => readLawfulCards(head.replace('rule', 'rules') + line()), /the header must be exactly/);
  refuses(() => readLawfulCards(head + line({ rule: 'over 0' })), /is none of/);
  refuses(() => readLawfulCards(head + line() + line()), /has two lines with the rule/);
  refuses(() => checkLawfulCards(kit, numbers, readLawfulCards(head + line({ card: one.card + one.card }))), /the plan holds no kit card/);
  refuses(() => checkLawfulCards(kit, numbers, readLawfulCards(head + line({ field: one.field + one.field }))), /has no field/);
});

// The same table against made-up cards (the names and numbers here are of no card of the game): a row that
// lacks a column, bears one too many, or leaves one empty stops the reader by the column's own name; a number
// that is no number, or is past every number, is refused under every rule, though a rule alone would let it by.
test('lawful: a row of the kit cards\' table with a column lost, added or empty stops the reader by name; what is no number or without end is refused under every rule', () => {
  const head = LAWFUL_CARDS_HEADER.join('\t') + '\n', cells = ['Zz9', 'Made', 'thing', 'at least 1', 'why', 'who', 'a date'];
  assert.deepEqual(readLawfulCards(head + cells.join('\t') + '\n'), [{ card: 'Zz9', field: 'Made', name: 'thing', rule: 'at least 1', why: 'why', ruled_by: 'who', date: 'a date', word: 'at least', bound: 1, tsvLine: 2 }]);
  refuses(() => readLawfulCards(head + cells.slice(0, -1).join('\t') + '\n', 'made.tsv'), new RegExp(`^made\\.tsv:2: ${cells.length - 1} columns, ${cells.length} wanted$`));
  refuses(() => readLawfulCards(head + [...cells, 'more'].join('\t') + '\n', 'made.tsv'), new RegExp(`^made\\.tsv:2: ${cells.length + 1} columns, ${cells.length} wanted$`));
  LAWFUL_CARDS_HEADER.forEach((h, i) => refuses(() => readLawfulCards(head + cells.map((c, j) => (j === i ? '' : c)).join('\t') + '\n', 'made.tsv'), new RegExp(`^made\\.tsv:2: the column ${h} is empty$`)));
  // every rule, with the number kept in each of the two places in turn
  for (const word of Object.keys(LAWFUL_RULES)) {
    const [r] = readLawfulCards(head + cells.map((c, j) => (j === 3 ? `${word} 1` : c)).join('\t') + '\n', 'made.tsv');
    const ok = [0, 1, 2].find((v) => LAWFUL_RULES[word](v, r.bound));
    for (const place of ['view', 'named']) {
      const lay = (v) => [{ file: 'made.md', cards: { Zz9: { fields: { Made: { named: place === 'named' ? { thing: v } : {} } } } } }, { cards: place === 'view' ? { Zz9: { numbers: { 'Made.thing': v } } } : {} }];
      assert.equal(checkLawfulCards(...lay(ok), [r], 'made.tsv'), 1, `${word}, ${place}`);
      for (const v of [Infinity, -Infinity, NaN, String(ok), null, [ok]]) {
        refuses(() => checkLawfulCards(...lay(v), [r], 'made.tsv'), new RegExp(`^made\\.tsv:2: the kit card Zz9, Made, thing = .* is not lawful \\(made\\.md, the ${place === 'view' ? 'view kitNumbers' : 'card\'s named measures'}\\): it must be ${word} 1\\. why \\(who, a date\\)$`));
      }
    }
  }
});

// The settings' table against made-up settings (no name or number here is of the game): a line is of a number
// or of a list of numbers and of nothing else, and a setting with no record of where it stands is gone.
test('lawful: a setting that is no number and no list of numbers, in its kind or in what it holds, holds no number by name; one with no record of its place is gone by name', () => {
  const head = LAWFUL_HEADER.join('\t') + '\n';
  const [r] = readLawful(head + LAWFUL_HEADER.map((h) => (h === 'setting' ? 'made_thing' : h === 'rule' ? 'at least 1' : h)).join('\t') + '\n', 'made.tsv');
  const prov = { made_thing: { file: 'made.md', line: 3 } };
  const held = (s, p = prov) => checkLawful({ made_thing: { parsed: true, ...s } }, p, [r], 'made.tsv');
  assert.equal(held({ kind: 'number', value: 1 }), 1);
  assert.equal(held({ kind: 'list', of: 'number', value: [1, 2] }), 1);
  const none = (s, kind = s.kind) => refuses(() => held(s), new RegExp(`^made\\.tsv:2: the setting made_thing holds no number \\(kind ${kind}\\); the rule "at least 1" is of a number or of a list of numbers$`));
  none({ kind: 'number', value: '1' });
  none({ kind: 'number', value: [1] });
  none({ kind: 'text', value: 1 });
  none({ kind: 'text', of: 'number', value: [1] });
  none({ kind: 'list', of: 'text', value: [1, 2] });
  none({ kind: 'list', of: 'number', value: 1 });
  none({ kind: 'list', of: 'number', value: [1, '2'] });
  none({ kind: 'list', of: 'number', value: ['1', 2] });
  none({ kind: 'list', of: 'number', value: [] });
  none({ kind: 'number', value: 1, parsed: false });
  // gone: the setting, or the record of its place, or both
  const gone = /^made\.tsv:2: the setting made_thing is gone from the data \(no setting of that name is read from the plan\)$/;
  refuses(() => held({ kind: 'number', value: 1 }, {}), gone);
  refuses(() => checkLawful({}, prov, [r], 'made.tsv'), gone);
  refuses(() => checkLawful({}, {}, [r], 'made.tsv'), gone);
  // a number of a list that breaks the rule is told with the whole list and the place
  refuses(() => held({ kind: 'list', of: 'number', value: [1, 0] }), /^made\.tsv:2: made_thing = \[1,0\] is not lawful \(made\.md:3\): it must be at least 1\. why \(ruled_by, date\)$/);
});
