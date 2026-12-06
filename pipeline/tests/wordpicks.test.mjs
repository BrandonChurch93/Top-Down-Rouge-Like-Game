// pipeline/words.picks.tsv: the words no line of the plan gives, laid by a ruling as marked picks (the lead's
// rulings of Dec 4, 2026, 2:58 PM and 5:51 PM MT). Each row is a string of text.json beside the plan's, with the
// row as its source. No key and no word of the game is typed here: both are the table's rows.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { WORD_PICKS_HEADER, WordPickError, readWordPicks } from '../lib/wordpicks.mjs';

const tableName = 'pipeline/words.picks.tsv';
const tableText = fs.readFileSync(path.join(ROOT, tableName), 'utf8');
const text = loadData('text.json'), prov = loadData('provenance/text.json');
const views = loadData('views.json'), viewsProv = loadData('provenance/views.json');
const picked = Object.keys(prov).filter((k) => prov[k].source === 'pick');
const planStrings = Object.fromEntries(Object.entries(text.strings).filter(([k]) => !picked.includes(k)));
// the plan's own blanks, as the data holds them: the text file's table of blanks, each with its longest value, its file and line
const planBlanks = Object.fromEntries(Object.entries(text.placeholders).map(([n, v]) => [n, { longest: v.longest, file: prov[`{${n}}`].file, line: prov[`{${n}}`].line }]));
const refuses = (f, re) => assert.throws(f, (e) => e instanceof WordPickError && re.test(e.message), String(re));

test('word picks: every row of the table is a string of the data with the row as its source, marked a pick, and no key of the plan', () => {
  const r = readWordPicks({ path: tableName, text: tableText }, planStrings, new Set(Object.keys(text.rankCards)), planBlanks);
  assert.ok(r.order.length > 0, 'a row');
  assert.deepEqual([...picked].sort(), [...r.order].sort());
  const lines = tableText.split('\n');
  for (const key of r.order) {
    assert.equal(text.strings[key], r.strings[key], key);
    assert.deepEqual(prov[key], r.provenance[key], key);
    const p = prov[key], cells = lines[p.line - 1].split('\t');
    assert.equal(p.file, tableName, key);
    assert.deepEqual([cells[0], cells[1]], [key, text.strings[key]], key);
    assert.equal(p.fills, cells[2], key);
    assert.ok(p.status.startsWith('PICK') && p.pick.startsWith('PICK: ') && p.pick === cells[3], key);
    assert.ok(!Object.hasOwn(planStrings, key), key);
    // a blank of a pick's words is the plan's own: a row of the text file's table of blanks, named by the row's cell fills
    const blanks = [...text.strings[key].matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]);
    assert.deepEqual(p.blanks ?? [], blanks.map((n) => ({ name: n, longest: planBlanks[n].longest, file: planBlanks[n].file, line: planBlanks[n].line })), key);
    for (const n of blanks) assert.ok(cells[2].includes('`{' + n + '}`'), `${key}: the cell fills names {${n}}`);
  }
  // every other string of the data is the plan's, as before
  for (const k of Object.keys(planStrings)) assert.ok(prov[k].file !== tableName && prov[k].source !== 'pick', k);
});

test('word picks: a row whose cell fills holds the record\'s mark of the sentence lines is a sentence key of the line rule, by its row', () => {
  const rule = viewsProv.lineBreakRules.sentenceKeys, lines = tableText.split('\n');
  const marked = picked.filter((k) => prov[k].fills.includes(rule.mark));
  for (const key of marked) {
    assert.ok(views.lineBreakRules.sentenceKeys.includes(key), key);
    assert.deepEqual([rule.keys[key].file, rule.keys[key].line], [tableName, prov[key].line], key);
    assert.ok(lines[prov[key].line - 1].split('\t')[2].includes(rule.mark), key);
  }
  // and no other pick is one: a sentence key that is a pick carries the mark in its own row
  for (const key of picked.filter((k) => !marked.includes(k))) assert.ok(!views.lineBreakRules.sentenceKeys.includes(key) || rule.keys[key].how.startsWith('the same words as '), key);
  // the mark is the record's own words, read from the record's line and never typed here
  assert.equal(rule.file, 'research/round7/compose/dk/strings.py');
  assert.ok(rule.markLine > 0 && rule.mark.length > 0);
});

test('word picks: the reader stops by name', () => {
  const head = WORD_PICKS_HEADER.join('\t') + '\n';
  const row = (o = {}) => [o.key ?? 'zz.test.words', o.words ?? 'Some words.', o.fills ?? 'Where the words stand', o.source ?? 'PICK: a test'].join('\t') + '\n';
  const made = (t, known = {}, cards = new Set()) => readWordPicks({ path: 'a.tsv', text: t }, known, cards);
  assert.deepEqual(made(head + row()).strings, { 'zz.test.words': 'Some words.' });
  assert.deepEqual(made(head).order, []);
  refuses(() => made(head.replace('words', 'word') + row()), /the header must be/);
  refuses(() => made(head + row().replace(/\t[^\t]*\n$/, '\n')), /a row needs/);
  refuses(() => made(head + row({ words: '' })), /a row needs/);
  refuses(() => made(head + row({ fills: '' })), /a row needs/);
  assert.equal(made(head + row({ fills: 'Under `zz.test.other`' })).provenance['zz.test.words'].fills, 'Under `zz.test.other`');
  refuses(() => made(head + row({ key: 'Words' })), /is no text key/);
  refuses(() => made(head + row({ key: 'words' })), /is no text key/);
  refuses(() => made(head + row() + row()), /stands on two rows/);
  refuses(() => made(head + row({ source: 'a test' })), /must open "PICK: "/);
  // a blank: only the plan's own (a row of the text file's table of blanks), in its plain form, named by the cell fills
  const blanks = { share: { longest: '100', file: 'plan/text.md', line: 7 } };
  const withBlanks = (t) => readWordPicks({ path: 'a.tsv', text: t }, {}, new Set(), blanks);
  refuses(() => made(head + row({ words: 'A {blank} word' })), /holds the blank \{blank\}, which no row of the plan's table of blanks names/);
  refuses(() => withBlanks(head + row({ words: 'A {blank} word', fills: 'Where; `{blank}`: a thing' })), /holds the blank \{blank\}, which no row of the plan's table of blanks names/);
  refuses(() => withBlanks(head + row({ words: 'Done {share}%' })), /the cell fills of zz\.test\.words does not say what fills \{share\}/);
  refuses(() => withBlanks(head + row({ words: 'Done {share, plural, one {# part} other {# parts}}', fills: 'Where; `{share}`: a share' })), /a curly bracket of zz\.test\.words that is not a plain blank/);
  refuses(() => withBlanks(head + row({ words: 'Done {share%', fills: 'Where; `{share}`: a share' })), /a curly bracket of zz\.test\.words that is not a plain blank/);
  refuses(() => withBlanks(head + row({ words: 'Done share}%', fills: 'Where; `{share}`: a share' })), /a curly bracket of zz\.test\.words that is not a plain blank/);
  const filled = withBlanks(head + row({ words: 'Done {share}%', fills: 'Where; `{share}`: a share' }));
  assert.equal(filled.strings['zz.test.words'], 'Done {share}%');
  assert.deepEqual(filled.provenance['zz.test.words'].blanks, [{ name: 'share', longest: '100', file: 'plan/text.md', line: 7 }]);
  assert.equal(Object.hasOwn(made(head + row()).provenance['zz.test.words'], 'blanks'), false);
  refuses(() => made(head + row({ words: '`Words`' })), /code mark/);
  // a pick does not outlive the plan's own word: a key the plan holds now is refused, same words or other
  refuses(() => made(head + row(), { 'zz.test.words': 'Some words.' }), /the plan holds the key zz\.test\.words now/);
  refuses(() => made(head + row(), { 'zz.test.words': 'Other words.' }), /the plan holds the key zz\.test\.words now/);
  refuses(() => made(head + row(), {}, new Set(['zz.test.words'])), /the plan holds the key zz\.test\.words now/);
});
