// The reader of the plan's words (pipeline/lib/words.mjs) on made-up tables: the strings under their keys, the
// blanks, the rank cards, the key tables of other files, and what the reader says of every row it does not take.
// No word of the game is typed here: every key, string and blank below is made up for the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMd } from '../lib/md.mjs';
import { readWords, readOtherWords } from '../lib/words.mjs';

const FILE = 'made/TEXT.md';
const text = [
  '# Made words', '',
  '## Blanks', '',
  '| Placeholder | Longest | Filled from |', '|---|---|---|',
  '| `{n}` | `99` | a count |',
  '| `{amount}`, `{sum}` | `9,999` |',
  '| `{bare}` | no code marks | x |',
  '| no name | `12` | x |', '',
  '## Screen', '',
  '| Key | Text | Status | Room | Fills |', '|---|---|---|---|---|',
  '| `zz.made.one` | `One {n}` | PROPOSAL | 100/10/2 | `{n}` |',
  '| `zz.made.two` | `Two` | MEASURED | wide |',
  '| `zz.made.one` | `One again` | PROPOSAL | 100/10/2 | |',
  '| zz.made.bare | `Bare` | PROPOSAL | 100/10/2 | |',
  '| `zz.made.plain` | Plain | PROPOSAL | 100/10/2 | |',
  '| `zz.made.empty` | `` | PROPOSAL | 90.5/9.5/1 | |', '',
  '## Cards', '',
  '| Key | Weapon ID | Rank | Lines |', '|---|---|---|---|',
  '| `zz.card.one` | w1 | 2 | `zz.made.one` n=3 from `made_a`; `zz.made.two` word=fast n=-0.5 from `made_b` and `made_c` |',
  '| `zz.card.two` | w1 | 3 | `zz.made.one` n=3; not a line |',
  '| `zz.card.three` | w1 | third | `zz.made.one` n=3 |',
  '| `zz.card.one` | w2 | 4 | `zz.made.two` |',
  '| `zz.made.two` | w2 | 4 | `zz.made.two` |', '',
  '## Other tables', '',
  '| Key | Meaning |', '|---|---|', '| `zz.made.other` | x |', '',
  '| Word | Text |', '|---|---|', '| `zz.made.none` | `x` |', '',
  '## Late', '',
  '| Key | Text | Status | Room | Fills |', '|---|---|---|---|---|',
  '| `zz.card.one` | `A string under a card\'s key` | PROPOSAL | 100/10/2 | |',
].join('\n');
const lineOf = (t, l) => { const i = t.split('\n').indexOf(l); assert.ok(i >= 0, l); return i + 1; };
const at = (l) => lineOf(text, l);

test('words: on made tables the strings, the blanks and the rank cards are read with their lines, and the first row of a key stands', () => {
  const out = readWords(FILE, parseMd(text));
  assert.deepEqual(out.strings, { 'zz.made.one': 'One {n}', 'zz.made.two': 'Two', 'zz.made.empty': '' });
  assert.deepEqual(out.placeholders, { n: { longest: '99' }, amount: { longest: '9,999' }, sum: { longest: '9,999' } });
  assert.deepEqual(out.rankCards, {
    'zz.card.one': { weaponId: 'w1', rank: 2, lines: [
      { key: 'zz.made.one', fills: { n: 3 }, from: ['made_a'], raw: '`zz.made.one` n=3 from `made_a`' },
      { key: 'zz.made.two', fills: { word: 'fast', n: -0.5 }, from: ['made_b', 'made_c'], raw: '`zz.made.two` word=fast n=-0.5 from `made_b` and `made_c`' },
    ] },
  });
  assert.deepEqual(out.provenance, {
    '{n}': { file: FILE, line: at('| `{n}` | `99` | a count |'), filledFrom: 'a count' },
    '{amount}': { file: FILE, line: at('| `{amount}`, `{sum}` | `9,999` |'), filledFrom: '' },
    '{sum}': { file: FILE, line: at('| `{amount}`, `{sum}` | `9,999` |'), filledFrom: '' },
    'zz.made.one': { file: FILE, line: at('| `zz.made.one` | `One {n}` | PROPOSAL | 100/10/2 | `{n}` |'), section: ['Made words', 'Screen'], status: 'PROPOSAL', room: { widthPt: 100, sizePt: 10, lines: 2 }, fills: '`{n}`' },
    'zz.made.two': { file: FILE, line: at('| `zz.made.two` | `Two` | MEASURED | wide |'), section: ['Made words', 'Screen'], status: 'MEASURED', roomText: 'wide', fills: '' },
    'zz.made.empty': { file: FILE, line: at('| `zz.made.empty` | `` | PROPOSAL | 90.5/9.5/1 | |'), section: ['Made words', 'Screen'], status: 'PROPOSAL', room: { widthPt: 90.5, sizePt: 9.5, lines: 1 }, fills: '' },
    'zz.card.one': { file: FILE, line: at('| `zz.card.one` | w1 | 2 | `zz.made.one` n=3 from `made_a`; `zz.made.two` word=fast n=-0.5 from `made_b` and `made_c` |'), section: ['Made words', 'Cards'] },
  });
});

test('words: on made tables every row not taken is said with its line and why, and a key that stands twice is listed, among the strings, among the cards, or one of each', () => {
  const out = readWords(FILE, parseMd(text));
  const note = (name, l, why) => ({ name, file: FILE, line: at(l), why });
  assert.deepEqual(out.notParsed, [
    note('`{bare}`', '| `{bare}` | no code marks | x |', 'a placeholder row that is not `{name}` | `longest value`'),
    note('no name', '| no name | `12` | x |', 'a placeholder row that is not `{name}` | `longest value`'),
    note('zz.made.bare', '| zz.made.bare | `Bare` | PROPOSAL | 100/10/2 | |', 'the first cell is not one key in code marks'),
    note('zz.made.plain', '| `zz.made.plain` | Plain | PROPOSAL | 100/10/2 | |', 'the Text cell is not one string in code marks'),
    note('zz.card.two', '| `zz.card.two` | w1 | 3 | `zz.made.one` n=3; not a line |', 'a rank card row whose lines are not `key` fills from `setting`'),
    note('zz.card.three', '| `zz.card.three` | w1 | third | `zz.made.one` n=3 |', 'a rank card row whose lines are not `key` fills from `setting`'),
    note('zz.made.other', '| `zz.made.other` | x |', 'a key table with the columns Key | Meaning'),
  ]);
  assert.deepEqual(out.double, [
    { key: 'zz.made.one', file: FILE, line: at('| `zz.made.one` | `One again` | PROPOSAL | 100/10/2 | |') },
    { key: 'zz.card.one', file: FILE, line: at('| `zz.card.one` | w2 | 4 | `zz.made.two` |') },
    { key: 'zz.made.two', file: FILE, line: at('| `zz.made.two` | w2 | 4 | `zz.made.two` |') },
    { key: 'zz.card.one', file: FILE, line: at('| `zz.card.one` | `A string under a card\'s key` | PROPOSAL | 100/10/2 | |') },
  ]);
  assert.deepEqual(readWords(FILE, parseMd('# No table\n')), { strings: {}, rankCards: {}, placeholders: {}, provenance: {}, notParsed: [], double: [] });
});

test('words: on made tables of another file only a table of Key and Words or of New text key and Proposed words is read; a key the text file holds is not taken, and is listed where its words differ', () => {
  const OTHER = 'made/OTHER.md';
  const table = (a, b, key) => [`| ${a} | ${b} | Where |`, '|---|---|---|', `| \`zz.other.${key}\` | \`Words of ${key}\` | on the ${key} |`, ''];
  const other = [
    '# Other words', '',
    ...table('Key', 'Words', 'one'), ...table('New text key', 'Proposed words', 'two'),
    ...table('Key', 'Proposed words', 'three'), ...table('New text key', 'Words', 'four'), ...table('Key', 'Text', 'five'), ...table('Name', 'Words', 'six'), ...table('New text key', 'Text', 'seven'), ...table('Name', 'Proposed words', 'eight'), ...table('Name', 'Text', 'nine'),
    '| Key | Words |', '|---|---|',
    '| `zz.made.one` | `One {n}` |',
    '| `zz.made.two` | `Two of another file` |',
    '| zz.other.bare | `Bare` |',
    '| `zz.other.plain` | Plain |',
    '| `zz.other.short` | `Short` |',
  ].join('\n');
  const out = readOtherWords(OTHER, parseMd(other), { 'zz.made.one': 'One {n}', 'zz.made.two': 'Two' });
  const l = (x) => lineOf(other, x);
  assert.deepEqual(out.strings, { 'zz.other.one': 'Words of one', 'zz.other.two': 'Words of two', 'zz.other.short': 'Short' });
  assert.deepEqual(out.provenance, {
    'zz.other.one': { file: OTHER, line: l('| `zz.other.one` | `Words of one` | on the one |'), section: ['Other words'], where: 'on the one' },
    'zz.other.two': { file: OTHER, line: l('| `zz.other.two` | `Words of two` | on the two |'), section: ['Other words'], where: 'on the two' },
    'zz.other.short': { file: OTHER, line: l('| `zz.other.short` | `Short` |'), section: ['Other words'], where: '' },
  });
  assert.deepEqual(out.notParsed, [
    { name: 'zz.other.bare', file: OTHER, line: l('| zz.other.bare | `Bare` |'), why: 'not `key` | `words`' },
    { name: '`zz.other.plain`', file: OTHER, line: l('| `zz.other.plain` | Plain |'), why: 'not `key` | `words`' },
  ]);
  assert.deepEqual(out.differ, [{ key: 'zz.made.two', file: OTHER, line: l('| `zz.made.two` | `Two of another file` |'), here: 'Two of another file', textFile: 'Two' }]);
});
