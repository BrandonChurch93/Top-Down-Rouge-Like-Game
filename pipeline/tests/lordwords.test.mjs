// The words of the lords' cards in their own view (views.lordWords): the code of another card that a lord's
// card writes in its words (the attack that may follow it, "If followed by <code>"), by a key, each against
// the plan's own line, read here again, and the reader stopping by name. Asked by the builder of the lords of
// lands 5 to 8 (his mail of Dec 10, 2026, 6:54 AM MT; the map's rows O2543 and O2544 beside it): the lords'
// files read that code by a pattern typed there. No name and no number of the game is typed here: every
// expected one is read from the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readLordWords, LordWordError } from '../lib/lordwords.mjs';

const allViews = loadData('views.json'), view = allViews.lordWords, prov = loadData('provenance/views.json').lordWords;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json');
const wherePath = prov.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const file = prov.file;
const made = (text = whereText, over = {}) => readLordWords(over.cards ?? enemyCards, enemyProv, file, { path: wherePath, text });
const fails = (text, re, over) => assert.throws(() => made(text, over), (e) => e instanceof LordWordError && re.test(e.message), String(re));
const head = whereText.split('\n')[0], first = rows[0];
const row = (cells) => `${head}\n${cells.join('\t')}\n`;
/** A lord's card by its heading: "<code>. <name>, <lord>". */
const parts = (heading) => /^(\w+)\. .+, (.+)$/.exec(heading);

test('lord words: the view is what the reader makes of the plan; each word stands on its line of the card and is the code of another card of the same lord', () => {
  const m = made();
  assert.deepEqual({ order: m.order, names: m.names, cards: m.cards }, view);
  assert.deepEqual(m.provenance, prov.cards);
  assert.ok(rows.length > 0);
  assert.equal(prov.counts.words, rows.length);
  const plan = recordText(file).split('\n');
  const lordsCards = enemyCards.cards.filter((c) => c.file === file).map((c) => parts(c.heading)).filter(Boolean);
  for (const [card, key] of rows) {
    const word = view.cards[card].words[key], p = prov.cards[card].names[key], own = parts(card);
    assert.equal(typeof word, 'string');
    assert.ok(own, `${card} is a lord's card`);
    assert.notEqual(word, own[1], 'another card');
    assert.equal(lordsCards.filter((c) => c[1] === word && c[2] === own[2]).length, 1, `${word} is the code of one card of ${own[2]}`);
    assert.ok(plan[p.line - 1].includes(word), `${file} line ${p.line} holds ${word}`);
    assert.equal(p.where.file, wherePath);
    console.log(`lord words: ${key} of "${card}" = ${word} (${p.file} line ${p.line}; ${wherePath} line ${p.where.line})`);
  }
  // every card of the lords whose words say what may follow it has its row: the plan's words, read here anew
  const said = enemyCards.cards.filter((c) => c.file === file && Object.values(c.fields).some((f) => /\bif followed by\b/i.test(f.raw))).map((c) => c.heading);
  assert.ok(said.length > 0);
  assert.deepEqual([...new Set(rows.map((r) => r[0]))].sort(), said.sort());
});

test('lord words: the reader stops by name', () => {
  const [card, key, read] = first, fieldName = read.slice(0, read.indexOf('/'));
  fails(`card\tname\tread\n${first.join('\t')}\n`, /the header must be card, key, read/);
  fails(`${head}\n`, /names no word/);
  fails(row([card, key, '']), /three columns are needed/);
  fails(row(['No such card', key, read]), /holds no card "No such card"/);
  fails(row([enemyCards.cards.find((c) => c.file === file && !parts(c.heading)).heading, key, read]), /is no card of a lord/);
  fails(`${whereText}${first.join('\t')}\n`, /has the key .* twice/);
  fails(row([card, key, `${fieldName}.name`]), /is no read by a pattern/);
  fails(row([card, key, `Nowhere${read.slice(read.indexOf('/'))}`]), /has no field Nowhere/);
  fails(row([card, key, `${fieldName}/(/`]), /does not compile/);
  fails(row([card, key, `${fieldName}/no group here/`]), /one group/);
  fails(row([card, key, `${fieldName}/^(.+?) x7/`]), /holds a figure/);
  // the plan's words moved: the card's field no longer reads so
  const withField = (raw) => ({ cards: enemyCards.cards.map((c) => (c.heading === card && c.file === file ? { ...c, fields: { ...c.fields, [fieldName]: { ...c.fields[fieldName], raw } } } : c)) });
  fails(whereText, /no longer holds the words of the pattern/, { cards: withField('Other words.') });
  // the words name what is no card of the same lord, or the card itself
  const raw = enemyCards.cards.find((c) => c.heading === card && c.file === file).fields[fieldName].raw, word = view.cards[card].words[key];
  const other = enemyCards.cards.map((c) => parts(c.heading)).find((c) => c && c[2] !== parts(card)[2]);
  fails(whereText, /is the code of no other card of/, { cards: withField(raw.replace(word, other[1])) });
  fails(whereText, /is the code of no other card of/, { cards: withField(raw.replace(word, parts(card)[1])) });
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('lord words: a row with no card or no key, a card that stands twice in the file, and a read that opens with its stroke, does not end with one or holds no pattern each stop the reader by their own name; the first card of the cards is read like another', () => {
  const [card, key, read] = first, fieldName = read.slice(0, read.indexOf('/'));
  fails(row(['', key, read]), /three columns are needed/);
  fails(row([card, '', read]), /three columns are needed/);
  const at = enemyCards.cards.findIndex((c) => c.file === file && c.heading === card);
  fails(whereText, /holds the card ".*" twice/, { cards: { ...enemyCards, cards: [...enemyCards.cards, enemyCards.cards[at]] } });
  fails(row([card, key, read.slice(read.indexOf('/'))]), /is no read by a pattern/);
  fails(row([card, key, read.slice(0, -1)]), /is no read by a pattern/);
  fails(row([card, key, `${fieldName}//`]), /is no read by a pattern/);
  // the row's card laid first among the cards, its place in the record with it
  const firstOf = (list) => [list[at], ...list.filter((_, j) => j !== at)];
  const cards = firstOf(enemyCards.cards), provs = firstOf(enemyProv.cards);
  const m = readLordWords({ cards }, { cards: provs }, file, { path: wherePath, text: whereText });
  assert.deepEqual({ order: m.order, names: m.names, cards: m.cards }, view);
  assert.deepEqual(m.provenance, prov.cards);
});
