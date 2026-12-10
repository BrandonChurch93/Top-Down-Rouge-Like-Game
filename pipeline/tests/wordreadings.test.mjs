// pipeline/lib/readings.mjs, read for the WORDS: the hand readings of the keys of the text that no file of the game
// names (pipeline/words-unread.read.tsv), by the reader of the settings' readings with the words' own kinds.
// The files, the keys and the words are made up here: this test reads no line of another owner, so no change of
// the game's code turns it red, and no name, number or word of the game is typed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, STANDS, WORD_KINDS, checkReadings, readReadings } from '../lib/readings.mjs';

const HEAD = 'key\tkind\tfile\tline\twords\tby\tnote';
const tsv = (...rows) => [HEAD, ...rows].join('\n') + '\n';
const tree = (files) => (rel) => { if (!(rel in files)) throw new Error('no such file'); return files[rel]; };
const WORDS = { first: 'key', kinds: WORD_KINDS };

test('word readings: the words have kinds of their own, each of one sort, told in one order; the settings keep theirs', () => {
  assert.ok(WORD_KINDS.length >= 2);
  assert.equal(new Set(WORD_KINDS.map((k) => k.kind)).size, WORD_KINDS.length);
  for (const k of WORD_KINDS) { assert.equal(typeof k.onALine, 'boolean', k.kind); assert.ok(k.title.length > 0, k.kind); }
  // a kind that stands on a file's NOT holding its words stands on no line
  for (const k of WORD_KINDS) if (k.absent) assert.equal(k.onALine, false, k.kind);
  assert.ok(WORD_KINDS.some((k) => k.absent), 'one kind at least reads that a file does not hold the words');
  assert.ok(KINDS.every((k) => !k.absent), 'no kind of the settings reads so: their rows stay as they were');
});

test('word readings: the file of the words has a heading of its own, and a file with the other heading stops by name', () => {
  const absent = WORD_KINDS.find((k) => k.absent).kind, onALine = WORD_KINDS.find((k) => k.onALine).kind;
  const rows = readReadings(tsv(`a.b\t${onALine}\tsrc/x.ts\t3\tshow(key)\tme\tn`, `c.d\t${absent}\tsrc/list.json\t-\t"moment_two"\tme\tn`), 'w.tsv', WORDS);
  assert.deepEqual(rows, [
    { setting: 'a.b', kind: onALine, file: 'src/x.ts', line: 3, words: 'show(key)', by: 'me', note: 'n', at: 2 },
    { setting: 'c.d', kind: absent, file: 'src/list.json', line: null, words: '"moment_two"', by: 'me', note: 'n', at: 3, absent: true },
  ]);
  assert.throws(() => readReadings('setting\tkind\tfile\tline\twords\tby\tnote\n', 'w.tsv', WORDS), /w\.tsv l\.1: the heading reads/);
  assert.throws(() => readReadings(tsv(`\t${onALine}\tsrc/x.ts\t3\twords\tme\tn`), 'w.tsv', WORDS), /w\.tsv l\.2: no key is named/);
  assert.throws(() => readReadings(tsv('a.b\tread\tsrc/x.ts\t3\twords\tme\tn'), 'w.tsv', WORDS), /l\.2: the kind "read" is none of/);
});

test('word readings: a kind that reads a file does NOT hold its words names the file and the words, and no line', () => {
  const absent = WORD_KINDS.find((k) => k.absent).kind;
  assert.throws(() => readReadings(tsv(`a.b\t${absent}\tsrc/list.json\t4\t"moment_two"\tme\tn`), 'w.tsv', WORDS), /l\.2: the kind ".+" reads that a file does not hold the words: the file, "-" for the line, and the words/);
  assert.throws(() => readReadings(tsv(`a.b\t${absent}\t-\t-\t-\tme\tn`), 'w.tsv', WORDS), /l\.2: the kind ".+" reads that a file does not hold the words/);
});

test('word readings: such a reading stands while the file holds the words on no line; "there" with the line when it does; gone when the file is not', () => {
  const absent = WORD_KINDS.find((k) => k.absent).kind;
  const rows = readReadings(tsv(
    `a.b\t${absent}\tsrc/list.json\t-\t"moment_two"\tme\tn`,
    `c.d\t${absent}\tsrc/list.json\t-\t"moment_one"\tme\tn`,
    `e.f\t${absent}\tsrc/none.json\t-\t"moment_one"\tme\tn`,
  ), 'w.tsv', WORDS);
  const r = checkReadings(rows, { names: ['a.b', 'c.d', 'e.f'], read: tree({ 'src/list.json': '{\n "screen": [\n  "moment_one"\n ]\n}\n' }), what: 'key' });
  assert.deepEqual(r.map((x) => [x.setting, x.stands, x.now ?? null]), [['a.b', STANDS.yes, null], ['c.d', STANDS.there, 3], ['e.f', STANDS.gone, null]]);
  assert.match(r[1].why, /src\/list\.json l\.3 holds "\\?"moment_one\\?"" now/);
  assert.match(r[2].why, /src\/none\.json is not in the tree/);
});

test('word readings: a key the text no longer holds is told by the word "key", and stops nothing', () => {
  const onALine = WORD_KINDS.find((k) => k.onALine).kind;
  const rows = readReadings(tsv(`no.more\t${onALine}\tsrc/x.ts\t1\twords\tme\tn`), 'w.tsv', WORDS);
  const r = checkReadings(rows, { names: [], read: tree({ 'src/x.ts': 'words\n' }), what: 'key' });
  assert.equal(r[0].stands, STANDS.noSetting);
  assert.match(r[0].why, /the data holds no key no\.more/);
});
