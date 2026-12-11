// The lists of bodies an elite's card names in its words (views.eliteNames): the bodies a card lists in a
// bracket (the Pack Snarl's "Weald regular (...)"), by a key, each against the plan's own line, read here again,
// and the reader stopping by name. Asked by the elites' builder (his mail of Dec 10, 2026, 8:26 AM MT; the
// remainder of the map's row O2449): the elites' file bears the three names typed. No name and no number of
// the game is typed here: every expected one is read from the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readEliteNames, EliteNameError, PARTS } from '../lib/elitenames.mjs';

const allViews = loadData('views.json'), view = allViews.eliteNames, prov = loadData('provenance/views.json').eliteNames;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json'), rosters = loadData('rosters.json');
const wherePath = prov.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const file = prov.file;
const made = (text = whereText, over = {}) => readEliteNames(over.cards ?? enemyCards, enemyProv, file, over.rosters ?? rosters, over.children ?? allViews.rosterChildren, { path: wherePath, text });
const fails = (text, re, over) => assert.throws(() => made(text, over), (e) => e instanceof EliteNameError && re.test(e.message), String(re));
const head = whereText.split('\n')[0], first = rows[0];
const row = (cells) => `${head}\n${cells.join('\t')}\n`;
const landOf = (name) => rosters.lands.filter((l) => l.bodies.some((b) => b.name === name)).map((l) => l.code);

test('elite names: the view is what the reader makes of the plan; each list stands whole in its brackets on the card\'s line, each name a body of the caster\'s land or the child of one', () => {
  const m = made();
  assert.deepEqual({ order: m.order, names: m.names, cards: m.cards }, view);
  assert.deepEqual(m.provenance, prov.cards);
  assert.ok(rows.length > 0);
  assert.equal(prov.counts.lists, rows.length);
  const plan = recordText(file).split('\n');
  for (const [card, key] of rows) {
    const list = view.cards[card].lists[key], p = prov.cards[card].names[key], entry = view.cards[card];
    assert.ok(Array.isArray(list) && list.length > 0);
    assert.equal(new Set(list).size, list.length, 'no name twice');
    assert.ok(plan[p.line - 1].includes(`(${list.join(', ')})`), `${file} line ${p.line} holds the list in its brackets`);
    assert.deepEqual(landOf(entry.caster), [entry.land], 'the caster is a body of one land');
    for (const name of list) {
      const parent = Object.values(allViews.rosterChildren.bodies).find((b) => b.child === name);
      const land = rosters.lands.find((l) => l.code === entry.land);
      assert.ok(land.bodies.some((b) => b.name === name) || (parent && parent.land === land.number), `${name} is a body of ${entry.land} or the child of one`);
    }
    assert.equal(p.where.file, wherePath);
    console.log(`elite names: ${key} of "${card}" = ${list.join(', ')} (${p.file} line ${p.line}; ${wherePath} line ${p.where.line})`);
  }
});

test('elite names: the reader stops by name', () => {
  const [card, key, read] = first, fieldName = read.slice(0, read.indexOf('/'));
  fails(`card\tname\tread\n${first.join('\t')}\n`, /the header must be card, key, read/);
  fails(`${head}\n`, /names no list/);
  fails(row([card, key, '']), /three columns are needed/);
  fails(row(['No such card', key, read]), /holds no card "No such card"/);
  fails(`${whereText}${first.join('\t')}\n`, /has the key .* twice/);
  fails(row([card, key, `${fieldName}.name`]), /is no read by a pattern/);
  fails(row([card, key, `Nowhere${read.slice(read.indexOf('/'))}`]), /has no field Nowhere/);
  fails(row([card, key, `${fieldName}/(/`]), /does not compile/);
  fails(row([card, key, `${fieldName}/no group here/`]), /one group/);
  fails(row([card, key, `${fieldName}/^(.+?) x7/`]), /holds a figure/);
  // the plan's words moved: the card's field no longer reads so
  const withField = (raw) => ({ cards: { ...enemyCards, cards: enemyCards.cards.map((c) => (c.heading === card && c.file === file ? { ...c, fields: { ...c.fields, [fieldName]: { ...c.fields[fieldName], raw } } } : c)) } });
  fails(whereText, /no longer holds the words of the pattern/, withField('Other words.'));
  // a name of the list that is no body of the caster's land and no child of one; a name twice
  const raw = enemyCards.cards.find((c) => c.heading === card && c.file === file).fields[fieldName].raw, list = view.cards[card].lists[key];
  const stranger = rosters.lands.find((l) => l.code !== view.cards[card].land).bodies.map((b) => b.name).find((n) => landOf(n).length === 1);
  fails(whereText, /is no body of .* and no child of one/, withField(raw.replace(list[0], stranger)));
  fails(whereText, /names .* twice/, withField(raw.replace(list[0], list[1])));
  // a card whose caster the rosters do not hold (the same card under a heading that ends in no body's name)
  const renamed = `${card.slice(0, card.lastIndexOf(', '))}, No such body`;
  fails(row([renamed, key, read]), /is a body of 0 lands of the rosters/, { cards: { ...enemyCards, cards: enemyCards.cards.map((c) => (c.heading === card && c.file === file ? { ...c, heading: renamed } : c)) } });
  // the words at the group are not whole in brackets
  fails(row([card, key, `${fieldName}/^(.+?) \\(/`]), /do not stand whole in brackets/);
});

test('elite names: a card of the file that lists bodies in brackets and has no row stops the build', () => {
  const [card, key, read] = first, fieldName = read.slice(0, read.indexOf('/'));
  const list = view.cards[card].lists[key];
  // the same brackets laid on another card of the same file: no row reads them
  const other = enemyCards.cards.find((c) => c.file === file && c.heading !== card && c.fields[fieldName]);
  const cards = { ...enemyCards, cards: enemyCards.cards.map((c) => (c === other ? { ...c, fields: { ...c.fields, [fieldName]: { ...c.fields[fieldName], raw: `${c.fields[fieldName].raw} (${list.join(', ')})` } } } : c)) };
  fails(whereText, /lists bodies in brackets .* and no row .* reads them/, { cards });
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026): each case below goes
// red when its line of the reader is changed. No name of the game is typed: every one is read from the made data.
test('elite names: the edges of a row (an empty card or key, a read with no pattern closed, an empty pattern, no field before the mark)', () => {
  const [card, key, read] = first, fieldName = read.slice(0, read.indexOf('/'));
  fails(row(['', key, read]), /three columns are needed/);
  fails(row([card, '', read]), /three columns are needed/);
  fails(row([card, key, read.slice(0, -1)]), /is no read by a pattern/);
  fails(row([card, key, `${fieldName}//`]), /is no read by a pattern/);
  fails(row([card, key, read.slice(read.indexOf('/'))]), /is no read by a pattern/);
});

test('elite names: the card may be the first of the cards; a card that stands twice in the file is named; a heading that opens with the parting words still gives its caster', () => {
  const [card] = first;
  const i = enemyCards.cards.findIndex((c) => c.heading === card && c.file === file);
  const moved = (list) => [list[i], ...list.slice(0, i), ...list.slice(i + 1)];
  const firstCards = { ...enemyCards, cards: moved(enemyCards.cards) }, firstProv = { ...enemyProv, cards: moved(enemyProv.cards) };
  const m = readEliteNames(firstCards, firstProv, file, rosters, allViews.rosterChildren, { path: wherePath, text: whereText });
  assert.deepEqual({ order: m.order, names: m.names, cards: m.cards }, view);
  assert.deepEqual(m.provenance, prov.cards);
  fails(whereText, /holds the card .* twice/, { cards: { ...enemyCards, cards: [...enemyCards.cards, enemyCards.cards[i]] } });
  const caster = view.cards[card].caster, bare = `, ${caster}`;
  const renamed = { ...enemyCards, cards: enemyCards.cards.map((c, j) => (j === i ? { ...c, heading: bare } : c)) };
  const read = made(whereText.replace(`${card}\t`, `${bare}\t`), { cards: renamed });
  assert.equal(read.cards[bare].caster, caster);
  assert.deepEqual(read.cards[bare].lists, view.cards[card].lists);
});

test('elite names: brackets that need no row (a card of another file, one name alone, a name beside words that are no body) do not stop the build', () => {
  const [card, key, read] = first, fieldName = read.slice(0, read.indexOf('/'));
  const list = view.cards[card].lists[key];
  const other = enemyCards.cards.find((c) => c.file === file && c.heading !== card && c.fields[fieldName]);
  const withWords = (words, over = {}) => ({ cards: { ...enemyCards, cards: enemyCards.cards.map((c) => (c === other ? { ...c, ...over, fields: { ...c.fields, [fieldName]: { ...c.fields[fieldName], raw: `${c.fields[fieldName].raw} (${words})` } } } : c)) } });
  const same = (over) => assert.deepEqual(made(whereText, over).cards, view.cards);
  const elsewhere = enemyCards.cards.find((c) => c.file !== file).file;
  same(withWords(list.join(PARTS), { file: elsewhere }));
  same(withWords(list[0]));
  same(withWords(`${list[0]}${PARTS}${wherePath}`));
});
