// The named elites' numbers under the view of the enemy attacks: each against the plan's own line, read here
// again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readEliteNumbers, EliteNumberError } from '../lib/elitenumbers.mjs';

const allViews = loadData('views.json'), view = allViews.eliteAttacks, prov = loadData('provenance/views.json').eliteAttacks;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json'), measures = loadData('enemy-card-measures.json');
const attackCards = loadData('attack-cards.json');
const wherePath = prov.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const headings = [...new Set(rows.map((r) => r[0]))];
const file = prov.cards[headings[0]].file, plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
const classOf = (h) => { const c = attackCards.cards.find((x) => x.set === 'elites' && x.card === h); return c.strikeClass ?? c.strikeClasses?.[0] ?? null; };
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readEliteNumbers(o.cards ?? enemyCards, enemyProv, measures, file, classOf, { path: wherePath, text: o.where ?? whereText });
const numbersOf = (line) => [...line.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

test('elite numbers: the view holds what the reader makes for every card of the where file; every number stands on the plan line its provenance names', () => {
  const r = run();
  assert.deepEqual(r.order, headings);
  assert.deepEqual(r.counts, prov.counts);
  assert.deepEqual(view.order, headings);
  assert.deepEqual(view.names, [...r.names].sort());
  assert.equal(r.counts.numbers, rows.length);
  let n = 0;
  for (const h of headings) {
    assert.deepEqual(clone(r.cards[h]), view.cards[h], h);
    assert.deepEqual(clone(r.provenance[h]), prov.cards[h], h);
    assert.ok(view.cards[h].strikeClass === null || allViews.enemyAttacks.classes.includes(view.cards[h].strikeClass), h);
    for (const [key, value] of Object.entries(view.cards[h].numbers)) {
      const p = prov.cards[h].names[key];
      assert.ok(numbersOf(plan[p.line - 1]).includes(value), `${h}: ${key} ${value} is not on ${file} line ${p.line}`);
      assert.ok(view.names.includes(key), key);
      n++;
    }
  }
  assert.equal(n, rows.length);
  // The view of the enemy attacks stands as it was: none of these cards is a card of it.
  for (const h of headings) assert.ok(!allViews.enemyAttacks.order.includes(h), h);
  console.log(`elite numbers: ${n} on ${headings.length} cards (${r.counts.byName} by a named measure, ${r.counts.byPlace} by place, ${r.counts.byWords} by the plan's words)`);
});

test('elite numbers: a card the plan does not hold, a key twice, words the field no longer holds, a place past the field\'s measures and a read of no kind each stop the build by name', () => {
  const fails = (where, re) => assert.throws(() => run({ where }), (e) => e instanceof EliteNumberError && re.test(e.message), String(re));
  const line = (r) => r.join('\t');
  fails(`${whereText}${line(['No such card of the plan', rows[0][1], rows[0][2]])}\n`, /holds no card/);
  fails(`${whereText}${line(rows[0])}\n`, /twice/);
  const words = rows.find((r) => r[2].includes('~')), place = rows.find((r) => r[2].includes('#'));
  fails(whereText.replace(line(words), line([words[0], words[1], `${words[2]} that the plan never wrote`])), /holds no number after the words/);
  fails(whereText.replace(line(place), line([place[0], place[1], place[2].replace(/\d+$/, String(rows.length))])), /so none at place/);
  fails(whereText.replace(line(rows[0]), line([rows[0][0], rows[0][1], 'Tell'])), /is of no kind/);
  // The plan's words change: the number after the words is gone, and the build stops; it falls back to nothing.
  const i = enemyCards.cards.findIndex((c) => c.file === file && c.heading === words[0]);
  const other = clone(enemyCards), [fieldName, tail] = words[2].split('~');
  other.cards[i].fields[fieldName].raw = other.cards[i].fields[fieldName].raw.split(tail).join('other words');
  assert.throws(() => run({ cards: other }), (e) => e instanceof EliteNumberError && /holds no number after the words/.test(e.message));
});

// Made here, and no value of the game: two cards of a made-up plan file with every kind of read, a card the
// file holds twice, a card of no row and a card of another file. The figures are made up as the words are.
const MADE_FILE = 'made-up/CARDS.md', MADE_WHERE = 'made-up/cards.where.tsv', MADE_HEADER = 'card\tkey\tread';
const MADE_TELL = 'It waits 2 s, then 3.5 L far, in the second of III parts and the first of I; four times, zero more, 7 s.';
const MADE_CARDS = { cards: [
  { heading: 'Alpha', file: MADE_FILE, fields: { Tell: { raw: MADE_TELL, measures: [{ unit: 's', value: 2 }, { unit: 'L', value: 3.5 }, { unit: 's', value: 7 }] } } },
  { heading: 'Beta', file: MADE_FILE, fields: { Strike: { raw: 'Hits for 9, twice.', measures: [] } } },
  { heading: 'Twin', file: MADE_FILE, fields: {} }, { heading: 'Twin', file: MADE_FILE, fields: {} },
  { heading: 'Gamma', file: MADE_FILE, fields: {} },
  { heading: 'Far', file: 'made-up/OTHER.md', fields: {} },
] };
const MADE_PROV = { cards: [{ line: 10, fields: { Tell: 11 } }, { line: 20, fields: { Strike: 22 } }, { line: 30, fields: {} }, { line: 40, fields: {} }, { line: 50, fields: {} }, { line: 5, fields: {} }] };
const MADE_MEASURES = { Alpha: { Tell: { named: { wait_s: 2, word: 'made here', endless: Infinity } } } };
const MADE_ROWS = [
  ['Alpha', 'by_name', 'Tell.wait_s'], ['Alpha', 'by_place', 'Tell#s1'], ['Alpha', 'by_words', 'Tell~then'], ['Alpha', 'by_opening_words', 'Tell~It'],
  ['Alpha', 'by_figures', 'Tell/waits ([\\d.]+) s/'], ['Alpha', 'by_count', 'Tell/; (\\w+) times/'], ['Alpha', 'by_no_count', 'Tell/, (\\w+) more/'],
  ['Alpha', 'by_order', 'Tell/the (\\w+) of [A-Z]+ parts/'], ['Alpha', 'by_first', 'Tell/and the (\\w+) of/'], ['Alpha', 'by_numeral', 'Tell/of (\\w+) parts/'], ['Alpha', 'by_one', 'Tell/of (\\w+);/'],
  ['Beta', 'from_other', 'Alpha|Tell~then'], ['Beta', 'by_key', 'Alpha|=later'], ['Alpha', 'later', 'Beta|=k'], ['Beta', 'k', 'Strike~for'],
];
const madeClass = (h) => (h === 'Alpha' ? 'Made' : null);
const runMade = (rows = MADE_ROWS, header = MADE_HEADER) => readEliteNumbers(MADE_CARDS, MADE_PROV, MADE_MEASURES, MADE_FILE, madeClass, { path: MADE_WHERE, text: `${[header, ...rows.map((r) => r.join('\t'))].join('\n')}\n` });
const madeLine = (key, rows = MADE_ROWS) => rows.findIndex((r) => r[1] === key) + 2;
const madeStops = (row, message) => assert.throws(() => runMade([...MADE_ROWS, row]), (e) => {
  assert.ok(e instanceof EliteNumberError, `${row.join(' | ')}: ${e.stack}`);
  assert.equal(e.message, `${MADE_WHERE} line ${MADE_ROWS.length + 2}: ${message}`);
  return true;
}, row.join(' | '));

test('elite numbers: made-up cards read by name, by place, by words, by a pattern, from another card and by another card\'s key, each to its number, its line and its how', () => {
  const r = runMade(), tell = MADE_CARDS.cards[0].fields.Tell, strike = MADE_CARDS.cards[1].fields.Strike;
  const after = (raw, words) => Number(/-?\d+(?:\.\d+)?/.exec(raw.slice(raw.indexOf(words) + words.length))[0]);
  const seconds = tell.measures.filter((m) => m.unit === 's');
  const alpha = {
    by_name: MADE_MEASURES.Alpha.Tell.named.wait_s, by_place: seconds[1].value, by_words: after(MADE_TELL, 'then'), by_opening_words: after(MADE_TELL, 'It'),
    by_figures: after(MADE_TELL, 'waits'), by_count: 'zero one two three four'.split(' ').indexOf('four'), by_no_count: 0,
    by_order: 'first second'.split(' ').indexOf('second') + 1, by_first: 1, by_numeral: 'I II III'.split(' ').indexOf('III') + 1, by_one: 1, later: after(strike.raw, 'for'),
  };
  const beta = { from_other: after(MADE_TELL, 'then'), by_key: after(strike.raw, 'for'), k: after(strike.raw, 'for') };
  assert.deepEqual(r.cards, { Alpha: { heading: 'Alpha', file: MADE_FILE, numbers: alpha, strikeClass: 'Made' }, Beta: { heading: 'Beta', file: MADE_FILE, numbers: beta, strikeClass: null } });
  assert.deepEqual(Object.keys(r.cards.Alpha.numbers), MADE_ROWS.filter((x) => x[0] === 'Alpha').map((x) => x[1]), 'the keys stand in the order of the rows');
  assert.deepEqual(r.order, ['Alpha', 'Beta']);
  assert.deepEqual(r.names, MADE_ROWS.map((x) => x[1]).sort(), 'a key read from another card\'s key is a name as any other');
  const kindOf = (x) => (x[2].includes('|=') ? 'byCard' : x[2].includes('/') ? 'byPattern' : x[2].includes('~') ? 'byWords' : x[2].includes('#') ? 'byPlace' : 'byName');
  const count = (k) => MADE_ROWS.filter((x) => kindOf(x) === k).length;
  assert.deepEqual(r.counts, { cards: 2, numbers: MADE_ROWS.length, byName: count('byName'), byPlace: count('byPlace'), byWords: count('byWords'), byPattern: count('byPattern'), byCard: count('byCard') });
  // Where no row reads by a pattern or by another card's key, the counts hold neither name.
  const plain = MADE_ROWS.filter((x) => x[0] === 'Alpha' && ['byName', 'byPlace', 'byWords'].includes(kindOf(x)));
  assert.deepEqual(runMade(plain).counts, { cards: 1, numbers: plain.length, byName: 1, byPlace: 1, byWords: plain.length - 2 });
  // The provenance: the card's line, and for each key the field, its line, the read, the row and the how.
  const whereOf = (key) => ({ file: MADE_WHERE, line: madeLine(key) }), readOf = (key) => MADE_ROWS.find((x) => x[1] === key)[2];
  const own = (key, field, line, how, card) => ({ field, file: MADE_FILE, line, how, read: readOf(key), ...(card ? { card } : {}), where: whereOf(key) });
  const group = (key, kind) => `the plan's words at the group of the pattern /${readOf(key).slice('Tell/'.length, -1)}/${kind}`;
  const tellLine = MADE_PROV.cards[0].fields.Tell, strikeLine = MADE_PROV.cards[1].fields.Strike, forWords = 'the first number after the plan\'s words "for"';
  assert.deepEqual(r.provenance, {
    Alpha: { file: MADE_FILE, line: MADE_PROV.cards[0].line, names: {
      by_name: own('by_name', 'Tell', tellLine, 'the field\'s named measure wait_s'),
      by_place: own('by_place', 'Tell', tellLine, 'by place: the measure at place 1 (from nought) of the unit s in the field'),
      by_words: own('by_words', 'Tell', tellLine, 'the first number after the plan\'s words "then"'),
      by_opening_words: own('by_opening_words', 'Tell', tellLine, 'the first number after the plan\'s words "It"'),
      by_figures: own('by_figures', 'Tell', tellLine, group('by_figures', '')),
      by_count: own('by_count', 'Tell', tellLine, group('by_count', ' (the count word "four")')),
      by_no_count: own('by_no_count', 'Tell', tellLine, group('by_no_count', ' (the count word "zero")')),
      by_order: own('by_order', 'Tell', tellLine, group('by_order', ' (the order word "second")')),
      by_first: own('by_first', 'Tell', tellLine, group('by_first', ' (the order word "first")')),
      by_numeral: own('by_numeral', 'Tell', tellLine, group('by_numeral', ' (the numeral "III")')),
      by_one: own('by_one', 'Tell', tellLine, group('by_one', ' (the numeral "I")')),
      later: own('later', 'Strike', strikeLine, `as k of the card "Beta": ${forWords}`, 'Beta'),
    } },
    Beta: { file: MADE_FILE, line: MADE_PROV.cards[1].line, names: {
      from_other: own('from_other', 'Tell', tellLine, 'the first number after the plan\'s words "then"', 'Alpha'),
      k: own('k', 'Strike', strikeLine, forWords),
      by_key: own('by_key', 'Strike', strikeLine, `as later of the card "Beta": as k of the card "Beta": ${forWords}`, 'Beta'),
    } },
  });
});

test('elite numbers: on made-up cards every stop of the reader says its own words, with the row, the card, the key and the read', () => {
  assert.throws(() => runMade(MADE_ROWS, 'cards\tkey\tread'), (e) => {
    assert.ok(e instanceof EliteNumberError, e.stack);
    assert.equal(e.message, `${MADE_WHERE}: the header must be card, key, read`);
    return true;
  });
  // The card of the row: one the file holds twice, one it does not hold, one only another file holds.
  madeStops(['Twin', 'x', 'Tell.wait_s'], `${MADE_FILE} holds the card "Twin" twice`);
  madeStops(['Delta', 'x', 'Tell.wait_s'], `${MADE_FILE} holds no card "Delta"`);
  madeStops(['Far', 'x', 'Tell.wait_s'], `${MADE_FILE} holds no card "Far"`);
  // Each of the three columns, empty alone.
  for (const short of [['', 'x', 'Tell.wait_s'], ['Alpha', '', 'Tell.wait_s'], ['Alpha', 'x', '']]) madeStops(short, 'three columns are needed');
  madeStops(['Alpha', 'by_name', 'Tell.wait_s'], 'Alpha has the key by_name twice');
  // The other card of a read: none before the bar, and a key with no card or a card with no key.
  madeStops(['Alpha', 'x', '|Tell.wait_s'], `${MADE_FILE} holds no card ""`);
  madeStops(['Beta', 'x', '=k'], 'the read "=k" names no other card and key ("Other heading|=key")');
  madeStops(['Beta', 'x', 'Alpha|='], 'the read "Alpha|=" names no other card and key ("Other heading|=key")');
  const noKind = (read) => `the read "${read}" is of no kind (Field.name, Field#unit<i>, Field~words, Field/pattern/ or Other heading|=key)`;
  madeStops(['Alpha', 'x', '.wait_s'], noKind('.wait_s'));
  madeStops(['Alpha', 'x', 'Tell'], noKind('Tell'));
  madeStops(['Alpha', 'x', 'Nope.wait_s'], 'the card "Alpha" has no field Nope');
  madeStops(['Alpha', 'x', 'Tell~made here'], 'the Tell of "Alpha" holds no number after the words "made here" any more (the key x of Alpha)');
  // A read by a pattern: not closed, empty, not compiling, holding a figure, not found, and found with no number.
  const noPattern = (read) => `the read "${read}" is no read by a pattern (Field/pattern/)`;
  madeStops(['Alpha', 'x', 'Tell/waits (\\w+)'], noPattern('Tell/waits (\\w+)'));
  madeStops(['Alpha', 'x', 'Tell//'], noPattern('Tell//'));
  madeStops(['Alpha', 'x', 'Tell/w/'], 'the Tell of "Alpha" no longer holds the words of the pattern /w/ (the key x of Alpha)');
  let why; try { new RegExp('('); } catch (e) { why = e.message; }
  madeStops(['Alpha', 'x', 'Tell/(/'], `the pattern of the read "Tell/(/" does not compile: ${why}`);
  madeStops(['Alpha', 'x', 'Tell/waits (2) s/'], 'the pattern of the read "Tell/waits (2) s/" holds a figure; a number of the plan is never typed here');
  madeStops(['Alpha', 'x', 'Tell/made (here)/'], 'the Tell of "Alpha" no longer holds the words of the pattern /made (here)/ (the key x of Alpha)');
  madeStops(['Alpha', 'x', 'Tell/(waits)/'], 'the words of the pattern /(waits)/ in the Tell of "Alpha" hold no number: "waits" (the key x of Alpha)');
  // A read by place: no place named, and a place past the measures of the unit.
  madeStops(['Alpha', 'x', 'Tell#s'], 'the read "Tell#s" is no read by place');
  const seconds = MADE_CARDS.cards[0].fields.Tell.measures.filter((m) => m.unit === 's').length;
  madeStops(['Alpha', 'x', `Tell#s${seconds}`], `the Tell of "Alpha" holds ${seconds} measures of the unit s, so none at place ${seconds} (the key x of Alpha)`);
  // A read by name: no such name, a name that holds words, and one that holds no finite number.
  madeStops(['Alpha', 'x', 'Tell.nope'], 'the Tell of "Alpha" names no nope (the key x of Alpha)');
  madeStops(['Alpha', 'x', 'Tell.word'], 'the key x of Alpha does not read as one number');
  madeStops(['Alpha', 'x', 'Tell.endless'], 'the key x of Alpha does not read as one number');
  // Another card's key: a card of no row, a key of no row, and two keys read each from the other.
  madeStops(['Beta', 'x', 'Gamma|=k'], `the card "Gamma" holds no key k in ${MADE_WHERE} (the key x of Beta)`);
  madeStops(['Beta', 'x', 'Alpha|=nope'], `the card "Alpha" holds no key nope in ${MADE_WHERE} (the key x of Beta)`);
  assert.throws(() => runMade([...MADE_ROWS, ['Alpha', 'a', 'Beta|=b'], ['Beta', 'b', 'Alpha|=a']]), (e) => {
    assert.ok(e instanceof EliteNumberError, e.stack);
    assert.equal(e.message, `${MADE_WHERE} line ${MADE_ROWS.length + 2}: the key a of Alpha is read from a key that is read from it in turn`);
    return true;
  });
});
