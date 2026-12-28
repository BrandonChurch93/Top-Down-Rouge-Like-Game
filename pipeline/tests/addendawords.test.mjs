// The words of the kit's addenda (pipeline/lib/addendawords.mjs): each against the addendum's own row, read here
// again by the plan's own reader of a table of words, and the reader stopping by name. No key and no word of the
// game is typed here: both are the rows of the addenda's tables. The made files below hold words of no game.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sourcePath } from '../lib/source-path.mjs';
import { ROOT, CONFIG, loadData } from './helpers.mjs';
import { ADDENDA_WORDS_HEADER, WORDS_TABLE_HEADER, AddendumWordError, readAddendaWords } from '../lib/addendawords.mjs';
import { splitRow } from '../lib/md.mjs';

const whereName = 'pipeline/addenda-words.where.tsv';
const whereText = fs.readFileSync(path.join(ROOT, whereName), 'utf8');
const text = loadData('text.json'), prov = loadData('provenance/text.json'), manifest = loadData('MANIFEST.json');
const dir = 'kit/addenda';
const read = (p) => (fs.existsSync(path.join(ROOT, sourcePath(p))) ? fs.readFileSync(path.join(ROOT, sourcePath(p)), 'utf8') : null);
const laid = Object.keys(prov).filter((k) => !k.startsWith('{') && prov[k].source === 'addendum');
const picked = Object.keys(prov).filter((k) => prov[k].source === 'pick');
const others = Object.fromEntries(Object.entries(text.strings).filter(([k]) => !laid.includes(k) && !picked.includes(k)));
const picks = Object.fromEntries(picked.map((k) => [k, text.strings[k]]));
const refuses = (f, re) => assert.throws(f, (e) => e instanceof AddendumWordError && re.test(e.message), String(re));

test('addenda words: every row of the table under the heading of a row is a string of the data, with the addendum\'s file and line', () => {
  const r = readAddendaWords(read, dir, others, new Set(Object.keys(text.rankCards)), picks, { path: whereName, text: whereText });
  assert.ok(r.order.length > 0, 'a word');
  assert.deepEqual([...laid].sort(), [...r.order].sort());
  const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
  let seen = 0;
  for (const [file, heading] of rows) {
    const lines = read(`${dir}/${file}`).split('\n');
    const start = lines.findIndex((l) => l.trim() === heading);
    assert.ok(start >= 0, `${file}: ${heading}`);
    for (let i = start + 1; i < lines.length && !/^#{1,6} /.test(lines[i]); i++) {
      if (!lines[i].startsWith('| `')) continue;
      const cells = splitRow(lines[i]);
      const key = /^`([^`]+)`$/.exec(cells[0])[1], words = /^`(.*)`$/.exec(cells[1])[1];
      // a row a newer addendum set anew: the data holds the newer row, and the manifest lists this one
      if (prov[key].file !== `${dir}/${file}`) {
        assert.equal(manifest.counts.addendaWordsSetAnew.filter((a) => a.key === key && a.file === `${dir}/${file}` && a.line === i + 1).length, 1, `${file} line ${i + 1}: ${key}`);
        continue;
      }
      seen++;
      assert.equal(text.strings[key], words, key);
      assert.deepEqual(prov[key], r.provenance[key], key);
      const room = /^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\/(\d+)$/.exec(cells[3]);
      assert.ok(room, `${key}: the Room ${cells[3]}`);
      assert.deepEqual({ file: prov[key].file, line: prov[key].line, source: prov[key].source, heading: prov[key].heading, status: prov[key].status, room: prov[key].room, fills: prov[key].fills },
        { file: `${dir}/${file}`, line: i + 1, source: 'addendum', heading, status: cells[2], room: { widthPt: Number(room[1]), sizePt: Number(room[2]), lines: Number(room[3]) }, fills: cells[4] }, key);
      assert.ok(Object.hasOwn(manifest.sources, prov[key].file), `${prov[key].file} is a source of the manifest`);
      assert.ok(!Object.hasOwn(others, key) && !Object.hasOwn(picks, key), key);
    }
  }
  assert.equal(seen, laid.length);
  assert.equal(manifest.counts.stringsFromAddenda, laid.length);
  assert.deepEqual(manifest.counts.addendaWordsRead, rows.map((x) => `${dir}/${x[0]}`));
  assert.deepEqual(manifest.counts.addendaWordsSetAnew, r.setAnew);
  // every other string of the data is the plan's or a pick's, as before
  for (const k of Object.keys(others)) assert.ok(prov[k].source !== 'addendum' && !String(prov[k].file).startsWith(`${dir}/`), k);
});

// Made files: words of no game.
const head = ADDENDA_WORDS_HEADER.join('\t') + '\n';
const tableHead = `| ${WORDS_TABLE_HEADER.join(' | ')} |\n|---|---|---|---|---|\n`;
const wordRow = (o = {}) => `| ${o.key ?? '`zz.test.words`'} | ${o.words ?? '`Some words`'} | ${o.status ?? 'PROPOSAL'} | ${o.room ?? '300/11/2'} | ${o.fills ?? 'Where the words stand'} |\n`;
const addendum = (body, title = 'a made addendum') => `# Addendum: ${title}\n\n## The words\n\nOne line.\n\n${body}\n## The rules\n\n1. A rule.\n`;
const made = (files, where, known = {}, cards = new Set(), picksOf = {}) => readAddendaWords((p) => files[p] ?? null, 'k', known, cards, picksOf, { path: 'w.tsv', text: where });
const one = { 'k/001-a.md': addendum(tableHead + wordRow()) };
const whereOne = head + '001-a.md\t## The words\twhy\n';

test('addenda words: a table in the text file\'s form under the heading is read by the plan\'s own reader, with its room, its fills and its line', () => {
  const r = made(one, whereOne);
  assert.deepEqual(r.strings, { 'zz.test.words': 'Some words' });
  assert.deepEqual(r.provenance['zz.test.words'], {
    file: 'k/001-a.md', line: 9, section: ['Addendum: a made addendum', 'The words'], status: 'PROPOSAL', room: { widthPt: 300, sizePt: 11, lines: 2 }, fills: 'Where the words stand',
    source: 'addendum', heading: '## The words', where: { file: 'w.tsv', line: 2 },
  });
  assert.deepEqual([r.order, r.files, r.setAnew], [['zz.test.words'], ['k/001-a.md'], []]);
  // two rows, a blank kept as the plan writes one
  const two = made({ 'k/001-a.md': addendum(tableHead + wordRow() + wordRow({ key: '`zz.test.more`', words: '`More of {thing}`' })) }, whereOne);
  assert.deepEqual(two.strings, { 'zz.test.words': 'Some words', 'zz.test.more': 'More of {thing}' });
  // a where-file with no row lays nothing
  assert.deepEqual(made({}, head).order, []);
});

test('addenda words: a newer addendum that names an older one sets its word anew, and the data takes the newer row', () => {
  const files = { ...one, 'k/002-b.md': addendum('Addendum 001 said otherwise; see addendum 001.\n\n' + tableHead + wordRow({ words: '`Other words`', room: '310/11/1' }), 'newer') };
  const r = made(files, whereOne + '002-b.md\t## The words\twhy\n');
  assert.deepEqual(r.strings, { 'zz.test.words': 'Other words' });
  assert.deepEqual([r.provenance['zz.test.words'].file, r.provenance['zz.test.words'].line, r.provenance['zz.test.words'].room.widthPt, r.provenance['zz.test.words'].where.line], ['k/002-b.md', 11, 310, 3]);
  assert.deepEqual(r.setAnew, [{ key: 'zz.test.words', file: 'k/001-a.md', line: 9, by: { file: 'k/002-b.md', line: 11 } }]);
  // the rows the other way about: the older file is not newer
  refuses(() => made(files, head + '002-b.md\t## The words\twhy\n001-a.md\t## The words\twhy\n'), /is not newer than/);
  // newer, and does not name the older
  refuses(() => made({ ...one, 'k/002-b.md': addendum(tableHead + wordRow({ words: '`Other words`' })) }, whereOne + '002-b.md\t## The words\twhy\n'), /does not name addendum 001/);
});

test('addenda words: the reader stops by name when the where-file, a file, a heading, a table or a row no longer reads so', () => {
  refuses(() => made(one, whereOne.replace('heading', 'head')), /the header must be/);
  refuses(() => made(one, head + '001-a.md\t## The words\n'), /three columns are needed/);
  refuses(() => made(one, head + '001-a.md\tThe words\twhy\n'), /is no heading/);
  refuses(() => made(one, whereOne + '001-a.md\t## The rules\twhy\n'), /has a row already/);
  refuses(() => made({}, whereOne), /is not in this clone/);
  refuses(() => made(one, head + '001-a.md\t## The word\twhy\n'), /stands 0 times/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + wordRow()) + '\n## The words\n' }, whereOne), /stands 2 times/);
  refuses(() => made({ 'k/001-a.md': addendum('No table here.\n') }, whereOne), /0 tables stand under/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + wordRow() + '\nAnd a second.\n\n' + tableHead + wordRow({ key: '`zz.test.more`' })) }, whereOne), /2 tables stand under/);
  // a table under another heading is not the heading's
  refuses(() => made({ 'k/001-a.md': addendum('') + '\n' + tableHead + wordRow() }, whereOne), /0 tables stand under/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead.replace('Text', 'Words') + wordRow()) }, whereOne), /must have the columns Key \| Text \| Status \| Room \| Fills/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead) }, whereOne), /lays no word/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + '| `zz.test.words` | `Some words` | PROPOSAL | 300/11/2 |\n') }, whereOne), /needs 5 cells/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + wordRow({ key: 'zz.test.words' })) }, whereOne), /the first cell is not one key in code marks/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + wordRow({ words: 'Some words' })) }, whereOne), /the Text cell is not one string in code marks/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + wordRow({ words: '``' })) }, whereOne), /the Text of zz\.test\.words is empty/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + wordRow({ room: 'wide' })) }, whereOne), /the Room of zz\.test\.words is "wide"; a word of an addendum needs its room as width\/size\/lines/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + wordRow({ room: '' })) }, whereOne), /needs its room as width\/size\/lines/);
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + wordRow() + wordRow({ words: '`Again`' })) }, whereOne), /stands twice in the table/);
});

test('addenda words: the reader stops by name when the plan, a rank card or a marked pick holds the key', () => {
  refuses(() => made(one, whereOne, { 'zz.test.words': 'The plan\'s words' }), /the plan holds the key zz\.test\.words; the plan's own word stands/);
  refuses(() => made(one, whereOne, {}, new Set(['zz.test.words'])), /the plan holds the key zz\.test\.words/);
  refuses(() => made(one, whereOne, {}, new Set(), { 'zz.test.words': 'A pick' }), /is laid as a marked pick/);
  // and on the data as it stands: a key of the plan laid by a made addendum
  const planKey = Object.keys(others)[0];
  refuses(() => made({ 'k/001-a.md': addendum(tableHead + wordRow({ key: `\`${planKey}\`` })) }, whereOne, others), /the plan holds the key/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('addenda words: a row with no file or no heading, an older file that bears no number and a second file of the same number each stop the reader by their own name', () => {
  refuses(() => made(one, head + '\t## The words\twhy\n'), /three columns are needed/);
  refuses(() => made(one, head + '001-a.md\t\twhy\n'), /three columns are needed/);
  const again = addendum('Addendum 001 said otherwise; see addendum 001.\n\n' + tableHead + wordRow({ words: '`Other words`' }), 'newer');
  // the older file bears no number: nothing is newer than it
  refuses(() => made({ 'k/a.md': addendum(tableHead + wordRow()), 'k/002-b.md': again }, head + 'a.md\t## The words\twhy\n002-b.md\t## The words\twhy\n'), /is not newer than k\/a\.md/);
  // two files of one number: neither is the newer, though the second names the number
  refuses(() => made({ ...one, 'k/001-b.md': again }, whereOne + '001-b.md\t## The words\twhy\n'), /is not newer than k\/001-a\.md/);
});
