// pipeline/lib/wordsunread.mjs: which keys of the text no file of the game names, and how the others are named.
// The files are made up here: this test reads no line of another owner, so no change of the game's code turns it
// red. The keys are made up too; no key and no word of the game is typed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOW, howRead, patternsOf, standsWhole } from '../lib/wordsunread.mjs';

const code = (path, text) => ({ path, text, kind: 'code' });
const carried = (path, text) => ({ path, text, kind: 'carried' });
const data = (path, text) => ({ path, text, kind: 'data' });

test('words unread: a key stands whole only between ends that are no part of a key', () => {
  assert.equal(standsWhole("words('a.b.c')", 'a.b.c'), true);
  assert.equal(standsWhole("words('a.b.c_more')", 'a.b.c'), false, 'a longer last part is another key');
  assert.equal(standsWhole("words('a.b.c.d')", 'a.b.c'), false, 'a key that goes on is another key');
  assert.equal(standsWhole("words('x.a.b.c')", 'a.b.c'), false, 'a key that began earlier is another key');
  assert.equal(standsWhole('See a.b.c.', 'a.b.c'), true, 'a full stop at the end of a sentence ends the key');
  assert.equal(standsWhole('a.b.c_more and a.b.c', 'a.b.c'), true, 'a later whole standing counts');
});

test('words unread: the patterns of a file are its literals that end with a dot and its templates with a hole', () => {
  const p = patternsOf("const A = 'menu.choice.'; const k = `card.kind.${id}.name`; const z = `${a}.b`; const one = 'menu.';");
  assert.deepEqual(p, [{ start: 'menu.choice.', end: '' }, { start: 'card.kind.', end: '.name' }]);
  // a start of one part alone names too much to be a reading, unless an end stands with it
  assert.deepEqual(patternsOf('const k = `bestiary.${id}.lore`;'), [{ start: 'bestiary.', end: '.lore' }]);
  assert.deepEqual(patternsOf('const k = "run.result." + name;'), [{ start: 'run.result.', end: '' }]);
});

test('words unread: each key gets the first way it is named, in the order whole in code, whole in a carried file, by a pattern, through the data, not named', () => {
  const keys = ['a.b.whole', 'a.b.laid', 'a.c.one.name', 'a.d.viewed', 'a.e.nobody', 'a.b.both'];
  const files = [
    code('src/x.ts', "words('a.b.whole'); const k = `a.c.${id}.name`; words('a.b.both');"),
    carried('src/ui/layout.json', '{"key": "a.b.laid", "other": "a.b.both"}'),
    data('src/data/views.json', '{"line": "a.d.viewed"}'),
  ];
  const r = howRead(keys, files);
  assert.deepEqual(Object.fromEntries(keys.map((k) => [k, r[k].how])), {
    'a.b.whole': HOW.code, 'a.b.laid': HOW.carried, 'a.c.one.name': HOW.pattern, 'a.d.viewed': HOW.data, 'a.e.nobody': HOW.none, 'a.b.both': HOW.code,
  });
  assert.deepEqual(r['a.b.whole'].where, ['src/x.ts']);
  assert.deepEqual(r['a.c.one.name'].where, ['src/x.ts']);
  assert.equal(r['a.c.one.name'].by, 'a.c.<...>.name');
  assert.deepEqual(r['a.e.nobody'].where, []);
});

test('words unread: a pattern of a file of the data is a reading through the data, not by the game\'s code', () => {
  const r = howRead(['a.b.c.lore'], [data('src/data/views.ts', 'const k = `a.b.${id}.lore`;')]);
  assert.equal(r['a.b.c.lore'].how, HOW.data);
});

test('words unread: a file of a kind the reader does not know stops by name', () => {
  assert.throws(() => howRead(['a.b.c'], [{ path: 'src/x.ts', text: '', kind: 'other' }]), /src\/x\.ts: the kind "other" is none of code, carried, data/);
});

test('words unread: a key whose words of two words or more stand in a file of the data is carried on through the data', () => {
  const words = { 'a.b.lore': 'A long line of "words", told once.', 'a.b.short': 'Fire', 'a.b.gone': 'Words that stand nowhere.' };
  const files = [data('src/data/views.json', JSON.stringify({ entries: [{ lore: words['a.b.lore'], element: 'Fire' }] }))];
  const r = howRead(Object.keys(words), files, words);
  assert.equal(r['a.b.lore'].how, HOW.data);
  assert.equal(r['a.b.lore'].by, 'its words');
  assert.deepEqual(r['a.b.lore'].where, ['src/data/views.json']);
  assert.equal(r['a.b.short'].how, HOW.none, 'one word alone may stand anywhere: it proves nothing');
  assert.equal(r['a.b.gone'].how, HOW.none);
  // without the words the reader says none, as before
  assert.equal(howRead(['a.b.lore'], files)['a.b.lore'].how, HOW.none);
});
