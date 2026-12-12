// The words of the land rules' own cards in their own view (views.landRuleWords): a body's name a card writes in
// its words (the body that comes in files, the Formation's When), by a key, each against the plan's own line,
// read here again, and the reader stopping by name. Asked by the enemies' owner (his mail of Dec 10, 2026,
// 4:04 AM MT; the map's row O2540 beside it): the director read that name by a pattern typed in its own file.
// No name and no number of the game is typed here: every expected one is read from the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readLandRuleWords, LandRuleWordError } from '../lib/landrulewords.mjs';

const allViews = loadData('views.json'), view = allViews.landRuleWords, prov = loadData('provenance/views.json').landRuleWords;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json');
const bodies = loadData('rosters.json').lands.flatMap((l) => l.bodies.map((b) => b.name));
// The land rules' own cards: the cards of the plan's file named "<rule>, ..." by a rule of views.landRuleCarriers.
const ruleCards = enemyCards.cards.filter((c) => c.file === prov.file && allViews.landRuleCarriers.order.some((rule) => c.heading.startsWith(`${rule}, `))).map((c) => c.heading);
const wherePath = prov.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const file = prov.file;
const made = (text = whereText, over = {}) => readLandRuleWords(over.cards ?? enemyCards, enemyProv, file, over.ruleCards ?? ruleCards, over.bodies ?? bodies, { path: wherePath, text });
const fails = (text, re, over) => assert.throws(() => made(text, over), (e) => e instanceof LandRuleWordError && re.test(e.message), String(re));
const head = whereText.split('\n')[0], first = rows[0];
const row = (cells) => `${head}\n${cells.join('\t')}\n`;

test('land rule words: the view is what the reader makes of the plan; each word stands on its line of the card and is a body of the rosters', () => {
  const m = made();
  assert.deepEqual({ order: m.order, names: m.names, cards: m.cards }, view);
  assert.deepEqual(m.provenance, prov.cards);
  assert.ok(rows.length > 0);
  for (const card of allViews.landRuleAttacks.order) assert.ok(ruleCards.includes(card), `${card} is a card of a land rule`);
  assert.equal(prov.counts.words, rows.length);
  const plan = recordText(file).split('\n');
  for (const [card, key] of rows) {
    const word = view.cards[card].words[key], p = prov.cards[card].names[key];
    assert.equal(typeof word, 'string');
    assert.ok(bodies.includes(word), `${word} is a body of the rosters`);
    assert.ok(plan[p.line - 1].includes(word), `${file} line ${p.line} holds ${word}`);
    assert.ok(ruleCards.includes(card));
    assert.equal(p.where.file, wherePath);
    console.log(`land rule words: ${key} of "${card}" = ${word} (${p.file} line ${p.line}; ${wherePath} line ${p.where.line})`);
  }
});

test('land rule words: the reader stops by name', () => {
  const [card, key, read] = first, fieldName = read.slice(0, read.indexOf('/'));
  fails(`card\tname\tread\n${first.join('\t')}\n`, /the header must be card, key, read/);
  fails(`${head}\n`, /names no word/);
  fails(row([card, key, '']), /three columns are needed/);
  fails(row(['No such card', key, read]), /holds no card "No such card"/);
  fails(whereText, /is no card of the land rules/, { ruleCards: ruleCards.filter((c) => c !== card) });
  fails(`${whereText}${first.join('\t')}\n`, /has the key .* twice/);
  fails(row([card, key, `${fieldName}.name`]), /is no read by a pattern/);
  fails(row([card, key, `Nowhere${read.slice(read.indexOf('/'))}`]), /has no field Nowhere/);
  fails(row([card, key, `${fieldName}/(/`]), /does not compile/);
  fails(row([card, key, `${fieldName}/no group here/`]), /one group/);
  fails(row([card, key, `${fieldName}/^(.+?) x7/`]), /holds a figure/);
  // the plan's words moved: the card's field no longer reads so
  const moved = { cards: enemyCards.cards.map((c) => (c.heading === card && c.file === file ? { ...c, fields: { ...c.fields, [fieldName]: { ...c.fields[fieldName], raw: 'Other words.' } } } : c)) };
  fails(whereText, /no longer holds the words of the pattern/, { cards: moved });
  // the words name what is no body of the rosters
  fails(whereText, /is no body of the rosters/, { bodies: bodies.filter((b) => b !== view.cards[card].words[key]) });
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('land rule words: a row with no card or no key, a card that stands twice in the file, and a read that opens with its stroke, does not end with one or holds no pattern each stop the reader by their own name; the first card of the cards is read like another', () => {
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
  const m = readLandRuleWords({ cards }, { cards: provs }, file, ruleCards, bodies, { path: wherePath, text: whereText });
  assert.deepEqual({ order: m.order, names: m.names, cards: m.cards }, view);
  assert.deepEqual(m.provenance, prov.cards);
});
