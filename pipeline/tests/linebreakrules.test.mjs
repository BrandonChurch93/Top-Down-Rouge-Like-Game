// The two lists of the line rule (views.lineBreakRules): each against the record's own lines, read here again,
// and each stopping by name when a line no longer reads so. No word and no key is typed here: every expected one
// is read from the record's text, the text file's rows or the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readLineBreakRules, LineBreakRuleError, MEASURE_FILE, STRINGS_FILE, plainWords } from '../lib/linebreakrules.mjs';

const views = loadData('views.json'), prov = loadData('provenance/views.json').lineBreakRules;
const text = loadData('text.json'), textProv = loadData('provenance/text.json');
const files = { [MEASURE_FILE]: recordText(MEASURE_FILE), [STRINGS_FILE]: recordText(STRINGS_FILE) };
const made = (o = {}) => readLineBreakRules((p) => (o.files ?? files)[p], o.strings ?? text.strings, o.prov ?? textProv);
const fails = (o, re) => assert.throws(() => made(o), (e) => e instanceof LineBreakRuleError && re.test(e.message), String(re));
/** The record's files with one line of one of them changed. */
const withLine = (file, n, f) => ({ files: { ...files, [file]: files[file].split('\n').map((l, i) => (i === n - 1 ? f(l) : l)).join('\n') } });
const clone = (v) => JSON.parse(JSON.stringify(v));

test('line break rules: the view is what the reader makes of the record; the little words are the words of the record\'s own line, each once; every sentence key is a key of the text file that the record\'s line names or whose row carries the mark', () => {
  const view = views.lineBreakRules, m = made();
  assert.deepEqual(m.value, view);
  const { sha256: _sha, ...rest } = prov;
  assert.deepEqual(clone(m.provenance), rest);
  const line = files[MEASURE_FILE].split('\n')[prov.little.line - 1];
  assert.ok(line.startsWith('LITTLE = '));
  // every word in single marks on the line, and no other
  assert.deepEqual([...line.matchAll(/'([^']+)'/g)].map((x) => x[1]), prov.little.asWritten);
  assert.deepEqual([...prov.little.asWritten].sort(), view.little);
  assert.equal(new Set(view.little).size, view.little.length);
  const lines = files[STRINGS_FILE].split('\n'), k = prov.sentenceKeys;
  assert.ok(lines[k.markLine - 1].includes(`'${k.mark}'`));
  for (const key of k.named) assert.ok(lines[k.namedLine - 1].includes(`'${key}'`), key);
  assert.ok(view.sentenceKeys.length > 0);
  assert.deepEqual(Object.keys(k.keys).sort(), view.sentenceKeys);
  const marked = new Set();
  for (const key of view.sentenceKeys) {
    assert.ok(Object.hasOwn(text.strings, key), key);
    assert.ok(!text.strings[key].includes('{'), key);
    if ((textProv[key].fills ?? '').includes(k.mark) || k.named.includes(key)) marked.add(plainWords(text.strings[key]));
  }
  // a key that neither carries the mark nor is named has the words of one that does
  for (const key of view.sentenceKeys) assert.ok(marked.has(plainWords(text.strings[key])), key);
  // and no key of the text file that carries the mark is left out, but for a blank to fill
  for (const key of Object.keys(text.strings)) if ((textProv[key].fills ?? '').includes(k.mark)) assert.ok(view.sentenceKeys.includes(key) || k.withBlank.includes(key), key);
  console.log(`line break rules: ${view.little.length} little words, ${view.sentenceKeys.length} sentence keys`);
});

test('line break rules: a key of the same words as a marked one is a sentence key too; a marked key with a blank to fill is none', () => {
  const view = views.lineBreakRules, first = view.sentenceKeys[0];
  const strings = { ...text.strings, 'zz.test.same_words': text.strings[first] }, p = { ...textProv, 'zz.test.same_words': { ...textProv[first], fills: '' } };
  const same = made({ strings, prov: p });
  assert.ok(same.value.sentenceKeys.includes('zz.test.same_words'));
  assert.match(same.provenance.sentenceKeys.keys['zz.test.same_words'].how, /the same words as/);
  const blank = { ...text.strings, 'zz.test.blank': `${text.strings[first]} {n}` }, bp = { ...textProv, 'zz.test.blank': { ...textProv[first] } };
  const b = made({ strings: blank, prov: bp });
  assert.ok(!b.value.sentenceKeys.includes('zz.test.blank'));
  assert.deepEqual(b.provenance.sentenceKeys.withBlank, ['zz.test.blank']);
});

test('line break rules: a line of the record that no longer reads so, a word that is none or stands twice, a named key the text file does not hold and an empty list each stop the build by name', () => {
  const k = prov.sentenceKeys, word = prov.little.asWritten[0];
  fails(withLine(MEASURE_FILE, prov.little.line, (l) => l.replace('LITTLE = ', 'SMALL = ')), /0 lines read "LITTLE = frozenset/);
  fails(withLine(MEASURE_FILE, prov.little.line, (l) => `${l}\n${l}`), /2 lines read "LITTLE = frozenset/);
  fails(withLine(MEASURE_FILE, prov.little.line, (l) => l.replace(`'${word}'`, `'${word}', '${word}'`)), /holds ".*" twice/);
  fails(withLine(MEASURE_FILE, prov.little.line, (l) => l.replace(`'${word}'`, word)), /is no word in single marks/);
  fails(withLine(MEASURE_FILE, prov.little.line, (l) => l.replace(/\(\(.*\)\)/, '(())')), /is no word in single marks|holds no word/);
  fails(withLine(STRINGS_FILE, k.markLine, (l) => l.replace('SENTENCE_LINES_MARK = ', 'THE_MARK = ')), /0 lines read "SENTENCE_LINES_MARK/);
  fails(withLine(STRINGS_FILE, k.namedLine, (l) => l.replace('SENTENCE_LINES = ', 'THE_LINES = ')), /0 lines read "SENTENCE_LINES = /);
  fails(withLine(STRINGS_FILE, k.namedLine, (l) => l.replace(/\{.*\}/, "{'no.such.key': \"words\"}")), /is no key of the text file/);
  fails(withLine(STRINGS_FILE, k.namedLine, (l) => l.replace(/\{.*\}/, '{other words}')), /does not read as 'key': "words" entries alone/);
  // no key marked and none named: the list would be empty
  const bare = Object.fromEntries(Object.entries(textProv).map(([key, p]) => [key, { ...p, fills: '' }]));
  fails({ ...withLine(STRINGS_FILE, k.namedLine, (l) => l.replace(/\{.*\}/, '{}')), prov: bare }, /would be empty/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('line break rules: a comma after the last little word is the record\'s own way and is read; an empty place between two words is not', () => {
  const closed = made(withLine(MEASURE_FILE, prov.little.line, (l) => l.replace(/\)\)(\s*(?:#.*)?)$/, ',))$1')));
  assert.deepEqual(closed.value, views.lineBreakRules);
  const word = prov.little.asWritten[0];
  fails(withLine(MEASURE_FILE, prov.little.line, (l) => l.replace(`'${word}',`, `'${word}', ,`)), /"" of LITTLE is no word in single marks/);
});
