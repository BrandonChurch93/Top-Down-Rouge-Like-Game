// The reader of a Markdown plan file (pipeline/lib/md.mjs) on made-up text: how a row is cut into cells, which
// lines are headings and tables, the section and the line each is given, and what a fence hides. No value of the
// game is typed here: every heading, cell and word below is made up for the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { splitRow, splitRowPlain, parseMd } from '../lib/md.mjs';

test('md: a row is cut at its pipes, the outer ones taken off; a pipe in a code span or after a backslash does not cut', () => {
  assert.deepEqual(splitRow('| a | b |'), ['a', 'b']);
  assert.deepEqual(splitRow('  | a |  b  |  '), ['a', 'b']);
  // no outer pipe on one side or on either
  assert.deepEqual(splitRow('| a | b'), ['a', 'b']);
  assert.deepEqual(splitRow('a | b |'), ['a', 'b']);
  assert.deepEqual(splitRow('a | bc'), ['a', 'bc']);
  assert.deepEqual(splitRow('| a |  |'), ['a', '']);
  assert.deepEqual(splitRow('||'), ['']);
  assert.deepEqual(splitRow(''), ['']);
  // a code span keeps its pipe, and the span's marks stay
  assert.deepEqual(splitRow('| a | `x|y` | b |'), ['a', '`x|y`', 'b']);
  assert.deepEqual(splitRow('| `x|y|z` and `p|q` | b |'), ['`x|y|z` and `p|q`', 'b']);
  // a pipe after a backslash stays in its cell with its backslash, also as the row's last letters
  assert.deepEqual(splitRow('| a \\| b | c |'), ['a \\| b', 'c']);
  assert.deepEqual(splitRow('| a | b \\|'), ['a', 'b \\|']);
  // a backslash before any other letter is a letter
  assert.deepEqual(splitRow('| a\\b | c\\ |'), ['a\\b', 'c\\']);
  assert.deepEqual(splitRow('| \\a|b |'), ['\\a', 'b']);
  // the plain cut of the check scripts cuts at every pipe
  assert.deepEqual(splitRowPlain('| a | `x|y` | b |'), ['a', '`x', 'y`', 'b']);
  assert.deepEqual(splitRowPlain(' || a | b || '), ['a', 'b']);
});

const text = [
  '| Loose | Table |',           // 1: a table before any heading
  '|---|---|',
  '| l | t |',
  '# Top',                       // 4: a heading right under a table's last row
  'words',
  '## First',                    // 6
  '| A | B |',                   // 7
  '| :--- | ---: |',
  '| 1 | 2 |',
  '| 3 | `4|5` | 6 |',
  '## Second',                   // 11: a heading of the same level takes the place of the one before
  '',
  '| lone line |',               // 13: a line of pipes with no line of bars under it
  'more words',
  'a | b',                       // 15: no pipe opens it, though a line of bars stands under it
  '|---|---|',
  '```',                         // 17
  '## Not a heading',
  '| Not | Table |',
  '|---|---|',
  '```',                         // 21
  '### Third',                   // 22
  '  ```made',                   // 23: a fence may stand in from the edge
  '# Nor this',
  '  ```',
  '#No heading: no space',       // 26
  '####### Seven is no heading',
  '# Other  ',                   // 28
  '| Last | Table |',            // 29
  '|---|---|',
  '| the file ends on this row |', // 31
].join('\n');

test('md: on made text the headings and the tables are read with their lines and sections, and what stands in a fence is not read', () => {
  const md = parseMd(text);
  assert.deepEqual(md.lines, text.split('\n'));
  assert.deepEqual(md.headings, [
    { line: 4, level: 1, text: 'Top' }, { line: 6, level: 2, text: 'First' }, { line: 11, level: 2, text: 'Second' }, { line: 22, level: 3, text: 'Third' }, { line: 28, level: 1, text: 'Other' },
  ]);
  assert.deepEqual(md.tables, [
    { line: 1, section: [], sectionLine: 0, header: ['Loose', 'Table'], rows: [{ line: 3, cells: ['l', 't'], text: '| l | t |' }] },
    { line: 7, section: ['Top', 'First'], sectionLine: 6, header: ['A', 'B'], rows: [{ line: 9, cells: ['1', '2'], text: '| 1 | 2 |' }, { line: 10, cells: ['3', '`4|5`', '6'], text: '| 3 | `4|5` | 6 |' }] },
    { line: 29, section: ['Other'], sectionLine: 28, header: ['Last', 'Table'], rows: [{ line: 31, cells: ['the file ends on this row'], text: '| the file ends on this row |' }] },
  ]);
});

test('md: on made text a table with no row is a table, a deeper heading stands under the shallower, and a shallower one clears all under it', () => {
  const md = parseMd(['## Two', '### Three', '#### Four', '| H |', '|---|', '', '### Three again', '| H |', '|-|', '# One', '', '| H |', '| --- |', '| r |', '', '| not a row: the table ended on the empty line |'].join('\n'));
  assert.deepEqual(md.tables, [
    { line: 4, section: ['Two', 'Three', 'Four'], sectionLine: 3, header: ['H'], rows: [] },
    { line: 8, section: ['Two', 'Three again'], sectionLine: 7, header: ['H'], rows: [] },
    { line: 12, section: ['One'], sectionLine: 10, header: ['H'], rows: [{ line: 14, cells: ['r'], text: '| r |' }] },
  ]);
  assert.deepEqual(md.headings.map((h) => [h.line, h.level, h.text]), [[1, 2, 'Two'], [2, 3, 'Three'], [3, 4, 'Four'], [7, 3, 'Three again'], [10, 1, 'One']]);
  assert.deepEqual(parseMd(''), { lines: [''], headings: [], tables: [] });
  assert.deepEqual(parseMd('| only a line of pipes |'), { lines: ['| only a line of pipes |'], headings: [], tables: [] });
});
