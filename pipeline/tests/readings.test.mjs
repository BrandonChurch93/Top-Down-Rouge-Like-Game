// pipeline/lib/readings.mjs: the hand readings of the settings the list cannot place, as rows that are checked.
// The files, the names and the words are made up here: this test reads no line of another owner, so no change of
// the game's code turns it red, and no name, number or word of the game is typed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, STANDS, checkReadings, readReadings } from '../lib/readings.mjs';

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
