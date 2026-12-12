// The reader of the plan's two sound lists (pipeline/lib/sound.mjs) on a made-up list: no id, name or number
// here is of the game. A row is kept under its id with its line; a column is of numbers only when every cell
// of it that is not empty is a plain number and one at least is not empty; a row with no id, with an id that
// stood before, or with cells too few or too many is left out and told by its line and its fault.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readSoundTsv } from '../lib/sound.mjs';

const HEAD = ['id', 'name', 'loud', 'half', 'none', 'mixed'];
const lay = (rows) => [HEAD, ...rows].map((r) => r.join('\t')).join('\n') + '\n';

test('sound lists: a made-up list is read row by row under its ids, in the list\'s order, each with its line; the columns of numbers are numbers and an empty cell of one is null', () => {
  const r = readSoundTsv('made/list.tsv', lay([
    ['b_two', 'Second', '3', '0.5', '', '7'],
    ['a_one', 'First', '', '-2', '', 'seven'],
    ['c_three', '', '+4.25', '', '', ''],
  ]));
  assert.deepEqual(r.order, ['b_two', 'a_one', 'c_three']);
  assert.deepEqual(r.columns, HEAD);
  assert.deepEqual(r.numericColumns, ['loud', 'half']);
  assert.deepEqual(r.rows, {
    b_two: { name: 'Second', loud: 3, half: 0.5, none: '', mixed: '7' },
    a_one: { name: 'First', loud: null, half: -2, none: '', mixed: 'seven' },
    c_three: { name: '', loud: 4.25, half: null, none: '', mixed: '' },
  });
  assert.deepEqual(Object.keys(r.rows), r.order);
  assert.deepEqual(r.provenance, { b_two: { file: 'made/list.tsv', line: 2 }, a_one: { file: 'made/list.tsv', line: 3 }, c_three: { file: 'made/list.tsv', line: 4 } });
  assert.deepEqual(r.problems, []);
  // a number written any other way makes its column a column of words
  for (const odd of ['1e3', '1.', '.5', '1,5', ' 1', '0x1']) {
    const one = readSoundTsv('made/list.tsv', lay([['a_one', 'First', odd, '1', '', '']]));
    assert.deepEqual(one.numericColumns, ['half'], odd);
    assert.equal(one.rows.a_one.loud, odd);
  }
});

test('sound lists: a row with no id, an id that stood before, or cells too few or too many is left out and told by its line and its fault; the rows about it are kept', () => {
  const r = readSoundTsv('made/list.tsv', lay([
    ['a_one', 'First', '1', '1', '', 'x'],
    ['', 'No id', '2', '2', '', 'x'],
    ['a_one', 'Again', '3', '3', '', 'x'],
    ['short', 'Too few', '4', '4', ''],
    ['long', 'Too many', '5', '5', '', 'x', 'more'],
    ['', 'No id and too few'],
    ['a_one', 'Again and too few', '6'],
    ['b_two', 'Second', '7', '7', '', 'x'],
  ]));
  const at = (line, name, why) => ({ name, file: 'made/list.tsv', line, why });
  assert.deepEqual(r.problems, [
    at(3, '(no id)', 'no id'),
    at(4, 'a_one', 'the id is there twice'),
    at(5, 'short', `${HEAD.length - 1} cells, ${HEAD.length} wanted`),
    at(6, 'long', `${HEAD.length + 1} cells, ${HEAD.length} wanted`),
    at(7, '(no id)', 'no id'),
    at(8, 'a_one', 'the id is there twice'),
  ]);
  assert.deepEqual(r.order, ['a_one', 'b_two']);
  assert.deepEqual(r.rows, { a_one: { name: 'First', loud: 1, half: 1, none: '', mixed: 'x' }, b_two: { name: 'Second', loud: 7, half: 7, none: '', mixed: 'x' } });
  assert.deepEqual(r.provenance, { a_one: { file: 'made/list.tsv', line: 2 }, b_two: { file: 'made/list.tsv', line: 9 } });
  // a list of the heading alone holds no row, no column of numbers and no fault
  assert.deepEqual(readSoundTsv('made/list.tsv', lay([])), { rows: {}, order: [], columns: HEAD, numericColumns: [], provenance: {}, problems: [] });
});
