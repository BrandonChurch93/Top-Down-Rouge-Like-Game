// pipeline/lib/readings.mjs: the hand readings of the settings the list cannot place, as rows that are checked.
// The files, the names and the words are made up here: this test reads no line of another owner, so no change of
// the game's code turns it red, and no name, number or word of the game is typed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, WORD_KINDS, STANDS, checkReadings, readReadings } from '../lib/readings.mjs';

const HEAD = 'setting\tkind\tfile\tline\twords\tby\tnote';
const tsv = (...rows) => [HEAD, ...rows].join('\n') + '\n';
const tree = (files) => (rel) => { if (!(rel in files)) throw new Error('no such file'); return files[rel]; };

test('readings: a row is a setting, a kind, a file, a line, the words of the line, who read it and a note', () => {
  const rows = readReadings(tsv('a_b\tread\tsrc/x.ts\t3\tconst a = data.number(name)\tthe data builder\tby the end of the name', '# a comment', '', 'c_d\tunbuilt\t-\t-\t-\tthe painter\tnot drawn'));
  assert.deepEqual(rows, [
    { setting: 'a_b', kind: 'read', file: 'src/x.ts', line: 3, words: 'const a = data.number(name)', by: 'the data builder', note: 'by the end of the name', at: 2 },
    { setting: 'c_d', kind: 'unbuilt', file: null, line: null, words: null, by: 'the painter', note: 'not drawn', at: 5 },
  ]);
});

test('readings: a row that cannot be read stops by the name of the file and the number of the line', () => {
  assert.throws(() => readReadings('setting\tkind\n'), /settings-unread\.read\.tsv l\.1: the heading reads/);
  assert.throws(() => readReadings(tsv('a_b\tread\tsrc/x.ts\t3\twords\tme'), 't.tsv'), /t\.tsv l\.2: 6 cells where 7 stand in the heading/);
  assert.throws(() => readReadings(tsv('a_b\tguessed\tsrc/x.ts\t3\twords\tme\tnote')), /l\.2: the kind "guessed" is none of/);
  assert.throws(() => readReadings(tsv('a_b\tread\tsrc/x.ts\tthree\twords\tme\tnote')), /l\.2: the line "three" is no whole number from 1 on/);
  assert.throws(() => readReadings(tsv('a_b\tread\tsrc/x.ts\t3\twords\tme\tnote', 'a_b\tother\tsrc/y.ts\t4\twords\tme\tnote')), /l\.3: a_b has a row already at l\.2/);
  assert.throws(() => readReadings(tsv('a_b\tread\tsrc/x.ts\t3\twords\t\tnote')), /l\.2: no one is named who read it/);
  // a kind that stands on a line names its file, its line and its words; a kind of a thing that is not there names none
  assert.throws(() => readReadings(tsv('a_b\tread\t-\t-\t-\tme\tnote')), /l\.2: the kind "read" stands on a line: a file, a line and the words of the line/);
  assert.throws(() => readReadings(tsv('a_b\tunbuilt\tsrc/x.ts\t3\twords\tme\tnote')), /l\.2: the kind "unbuilt" names no line/);
});

test('readings: every kind is one of the two sorts, and the kinds are told in one order', () => {
  assert.ok(KINDS.length >= 2);
  for (const k of KINDS) assert.equal(typeof k.onALine, 'boolean', k.kind);
  assert.equal(new Set(KINDS.map((k) => k.kind)).size, KINDS.length);
  assert.ok(KINDS.every((k) => k.title.length > 0));
});

test('readings: a reading stands while its line holds its words; moved when the words stand on another line; gone when on none', () => {
  const rows = readReadings(tsv(
    'a_b\tread\tsrc/x.ts\t2\tdata.number(name)\tme\tn',
    'c_d\tother\tsrc/x.ts\t1\tdata.number(name)\tme\tn',
    'e_f\ttyped\tsrc/x.ts\t3\tconst HALF = 0.5;\tme\tn',
    'g_h\toutside\tplan/B.md\t1\tModel only\tme\tn',
    'i_j\tunbuilt\t-\t-\t-\tme\tn',
    'k_l\tread\tsrc/x.ts\t9\tnever there\tme\tn',
  ));
  const read = tree({ 'src/x.ts': 'line one\n  const a = data.number(name);\nline three\n', 'plan/B.md': '| `g_h` | 1 | Model only: a share |\n' });
  const r = checkReadings(rows, { names: ['a_b', 'c_d', 'e_f', 'g_h', 'i_j', 'k_l'], read });
  assert.deepEqual(r.map((x) => [x.setting, x.stands, x.now ?? null]), [
    ['a_b', STANDS.yes, null],
    ['c_d', STANDS.moved, 2],
    ['e_f', STANDS.gone, null],
    ['g_h', STANDS.yes, null],
    ['i_j', STANDS.yes, null],
    ['k_l', STANDS.gone, null],
  ]);
  assert.match(r[2].why, /src\/x\.ts holds "const HALF = 0\.5;" on no line/);
  assert.match(r[1].why, /src\/x\.ts l\.1 no longer reads so; the words stand at l\.2/);
});

test('readings: of words that stand on several lines the nearest to the row\'s line is told', () => {
  const rows = readReadings(tsv('a_b\tread\tsrc/x.ts\t5\tsame words\tme\tn'));
  const read = tree({ 'src/x.ts': 'same words\n-\n-\n-\n-\nsame words\n-\n-\nsame words\n' });
  assert.equal(checkReadings(rows, { names: ['a_b'], read })[0].now, 6);
});

test('readings: a file that is not in the tree and a setting the data no longer holds are told, and stop nothing', () => {
  const rows = readReadings(tsv('a_b\tread\tsrc/gone.ts\t2\twords\tme\tn', 'no_more\tread\tsrc/x.ts\t1\twords\tme\tn'));
  const r = checkReadings(rows, { names: ['a_b'], read: tree({ 'src/x.ts': 'words\n' }) });
  assert.equal(r[0].stands, STANDS.gone);
  assert.match(r[0].why, /src\/gone\.ts is not in the tree/);
  assert.equal(r[1].stands, STANDS.noSetting);
  assert.match(r[1].why, /the data holds no setting no_more/);
});

// The whole words of a stop, by the made-up file's name and the line's number.
const stopsAt = (text, line, message, opts) => assert.throws(() => readReadings(text, 't.tsv', opts), (e) => { assert.equal(e.message, `t.tsv l.${line}: ${message}`); return true; }, message);

test('readings: a row that names nothing, and a kind that stands on a line with its file or its words left out, each stops', () => {
  stopsAt(tsv('\tread\tsrc/x.ts\t3\twords\tme\tnote'), 2, 'no setting is named');
  // each of the four alone: no file, "-" for the file, no words, "-" for the words; the line is a good one in each
  const onALine = 'the kind "read" stands on a line: a file, a line and the words of the line';
  for (const [file, words] of [['', 'words'], ['-', 'words'], ['src/x.ts', ''], ['src/x.ts', '-']]) stopsAt(tsv(`a_b\tread\t${file}\t3\t${words}\tme\tnote`), 2, onALine);
  // a kind that names no line: one of the three cells alone is not "-"
  const noLine = 'the kind "unbuilt" names no line: "-" for the file, the line and the words';
  for (const cells of [['src/x.ts', '-', '-'], ['-', '3', '-'], ['-', '-', 'words']]) stopsAt(tsv(`a_b\tunbuilt\t${cells.join('\t')}\tme\tnote`), 2, noLine);
});

test('readings: a kind that reads that a file does not hold the words names the file and the words and no line', () => {
  const absent = WORD_KINDS.find((k) => k.absent), other = WORD_KINDS.find((k) => !k.absent && !k.onALine);
  assert.ok(absent && other && absent.onALine === false);
  const opts = { first: 'key', kinds: WORD_KINDS }, head = 'key\tkind\tfile\tline\twords\tby\tnote';
  const text = (...rows) => [head, ...rows].join('\n') + '\n', row = (file, line, words, key = 'a.b') => `${key}\t${absent.kind}\t${file}\t${line}\t${words}\tme\tnote`;
  assert.deepEqual(readReadings(text('# made here', row('src/x.ts', '-', 'made words'), `c.d\t${other.kind}\t-\t-\t-\tme\tnote`), 't.tsv', opts), [
    { setting: 'a.b', kind: absent.kind, file: 'src/x.ts', line: null, words: 'made words', by: 'me', note: 'note', at: 3, absent: true },
    { setting: 'c.d', kind: other.kind, file: null, line: null, words: null, by: 'me', note: 'note', at: 4 },
  ]);
  stopsAt(text('', row('src/x.ts', '-', 'made words'), row('src/y.ts', '-', 'other words')), 4, 'a.b has a row already at l.3', opts);
  stopsAt(text(row('', '-', 'made words', '')), 2, 'no key is named', opts);
  // each alone: no file, "-" for the file, a line, no words, "-" for the words
  const reads = `the kind "${absent.kind}" reads that a file does not hold the words: the file, "-" for the line, and the words`;
  for (const [file, line, words] of [['', '-', 'w'], ['-', '-', 'w'], ['src/x.ts', '3', 'w'], ['src/x.ts', '-', ''], ['src/x.ts', '-', '-']]) stopsAt(text(row(file, line, words)), 2, reads, opts);
  // Checked: it stands while no line of the file holds the words, and is told as there, with the line, when one does.
  const rows = readReadings(text(row('src/x.ts', '-', 'made words'), row('src/y.ts', '-', 'made words', 'c.d'), row('src/gone.ts', '-', 'made words', 'e.f')), 't.tsv', opts);
  const r = checkReadings(rows, { names: ['a.b', 'c.d', 'e.f'], read: tree({ 'src/x.ts': 'one\ntwo\nthree\n', 'src/y.ts': 'one\ntwo\nthe made words\nmade words again\n' }), what: 'key' });
  assert.deepEqual(r.map((x) => [x.setting, x.stands, x.now ?? null, x.why]), [
    ['a.b', STANDS.yes, null, ''],
    ['c.d', STANDS.there, 3, 'src/y.ts l.3 holds "made words" now'],
    ['e.f', STANDS.gone, null, 'src/gone.ts is not in the tree'],
  ]);
  assert.equal(checkReadings(rows, { names: [], read: tree({}), what: 'key' })[0].why, 'the data holds no key a.b');
});

test('readings: of two lines as near, the first is told; and the nearer is the nearer by the lines\' own numbers', () => {
  const rows = readReadings(tsv('a_b\tread\tsrc/x.ts\t5\tsame words\tme\tn', 'c_d\tread\tsrc/y.ts\t5\tsame words\tme\tn'));
  const read = tree({ 'src/x.ts': '-\n-\nsame words\n-\n-\n-\nsame words\n', 'src/y.ts': '-\n-\n-\nsame words\n-\n-\nsame words\n' });
  const r = checkReadings(rows, { names: ['a_b', 'c_d'], read });
  assert.deepEqual(r.map((x) => [x.stands, x.now, x.why]), [
    [STANDS.moved, 3, 'src/x.ts l.5 no longer reads so; the words stand at l.3'],
    [STANDS.moved, 4, 'src/y.ts l.5 no longer reads so; the words stand at l.4'],
  ]);
});
