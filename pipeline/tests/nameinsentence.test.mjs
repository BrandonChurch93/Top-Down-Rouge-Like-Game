// The name of a thing gold buys inside a sentence: the row of the plan the rule stands on is read again here, the
// made module holds the function the reader makes, the rule does what its words say, and the reader stops by
// name. No name of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { BLANK, WORDS, NameInSentenceError, nameInSentence, readNameInSentence } from '../lib/nameinsentence.mjs';

const prov = loadData('provenance/text.json');
const row = prov[`{${BLANK}}`];

test('name in a sentence: the words stand on the row\'s own line of the plan, and the made module holds the function as the reader makes it', () => {
  const r = readNameInSentence(prov);
  assert.equal(r.file, row.file);
  assert.equal(r.line, row.line);
  const line = fs.readFileSync(path.join(ROOT, r.file), 'utf8').split('\n')[r.line - 1];
  assert.ok(line.startsWith(`| \`{${BLANK}}\` |`), `${r.file} line ${r.line} is the row of the blank`);
  assert.ok(line.includes(WORDS), `${r.file} line ${r.line} holds the words`);
  const made = fs.readFileSync(path.join(ROOT, 'src/data/views.ts'), 'utf8');
  assert.equal(made.split(r.ts).length, 2, 'src/data/views.ts holds the function once, letter for letter');
  assert.ok(r.ts.includes(`${r.file} line ${r.line}`), 'the function\'s comment names the file and the line');
  console.log(`name in a sentence: the rule stands on ${r.file} line ${r.line}`);
});

test('name in a sentence: of each word the first letter a capital and the others small; an apostrophe ends no word', () => {
  assert.equal(nameInSentence('ABC'), 'Abc');
  assert.equal(nameInSentence('ABC DEF'), 'Abc Def');
  assert.equal(nameInSentence("ABC'D EFG"), "Abc'd Efg");
  assert.equal(nameInSentence('abc def'), 'Abc Def');
  assert.equal(nameInSentence("Abc'd Efg"), "Abc'd Efg");
  assert.equal(nameInSentence(''), '');
});

test('name in a sentence: the reader stops by name where the row is gone or no longer says the words', () => {
  assert.throws(() => readNameInSentence({}), NameInSentenceError);
  assert.throws(() => readNameInSentence(undefined), NameInSentenceError);
  assert.throws(() => readNameInSentence({ [`{${BLANK}}`]: { ...row, filledFrom: row.filledFrom.replace(WORDS, WORDS.toUpperCase()) } }), (e) => e instanceof NameInSentenceError && e.message.includes(`${row.file} line ${row.line}`));
  assert.throws(() => readNameInSentence({ [`{${BLANK}}`]: { file: row.file, line: row.line } }), NameInSentenceError);
});
