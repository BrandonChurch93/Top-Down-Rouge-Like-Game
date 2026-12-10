// The lords' measures by name (views.lordNumbers; the mapper's rows O375 and O397): what the reader makes of
// pipeline/lord-numbers.where.tsv against the made data, each number on the plan line its provenance names,
// and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readEliteNumbers, EliteNumberError } from '../lib/elitenumbers.mjs';

const allViews = loadData('views.json'), view = allViews.lordNumbers, prov = loadData('provenance/views.json').lordNumbers;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json'), measures = loadData('enemy-card-measures.json');
const attackCards = loadData('attack-cards.json');
const wherePath = prov.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const headings = [...new Set(rows.map((r) => r[0]))];
const file = prov.file, plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
const lordCards = new Map(attackCards.cards.filter((x) => x.set === 'lords').map((c) => [c.card, c.strikeClass ?? c.strikeClasses?.[0] ?? null]));
const classOf = (h) => lordCards.get(h) ?? null;
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readEliteNumbers(o.cards ?? enemyCards, enemyProv, measures, file, classOf, { path: wherePath, text: o.where ?? whereText });
const numbersOf = (line) => [...line.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

// The words of a count (from nought), of a place in an order and of a numeral (from one): lists of words, no number of the game.
const COUNTS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const ORDERS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
test('lord numbers: the view holds what the reader makes for every card of the where file; every number stands on the plan line its provenance names', () => {
  const r = run();
  assert.equal(wherePath, 'pipeline/lord-numbers.where.tsv');
  assert.ok(rows.length > 0);
  assert.deepEqual(r.order, headings);
  assert.deepEqual(r.counts, prov.counts);
  assert.deepEqual(view.order, headings);
  assert.deepEqual(view.names, [...r.names].sort());
  assert.equal(r.counts.numbers, rows.length);
  let n = 0, attacks = 0, inWords = 0;
  for (const h of headings) {
    assert.deepEqual(clone(r.cards[h]), view.cards[h], h);
    assert.deepEqual(clone(r.provenance[h]), prov.cards[h], h);
    // a lord's card bears the class the attack cards give it; a shared card above them is no attack and bears none
    assert.equal(view.cards[h].strikeClass, lordCards.has(h) ? lordCards.get(h) : null, h);
    if (lordCards.has(h)) attacks++;
    assert.equal(plan[prov.cards[h].line - 1].replace(/^#+ /, ''), h);
    for (const [key, value] of Object.entries(view.cards[h].numbers)) {
      const p = prov.cards[h].names[key];
      assert.equal(p.file, file);
      // a number in figures stands on the line; one the card writes in a word (a count, a place in an order, a
      // phase's numeral) is the word the row's pattern finds on that line, read again by the lists of this file
      const said = /^[^/]+\/(.*)\/$/.exec(p.read)?.[1], word = said === undefined ? undefined : new RegExp(said).exec(plan[p.line - 1].replace(/^- \*\*[^*]+\*\*: /, ''))?.[1];
      const inAWord = word === undefined ? NaN : COUNTS.includes(word.toLowerCase()) ? COUNTS.indexOf(word.toLowerCase()) : ORDERS.includes(word.toLowerCase()) ? ORDERS.indexOf(word.toLowerCase()) + 1 : NUMERALS.includes(word) ? NUMERALS.indexOf(word) + 1 : NaN;
      if (Number.isFinite(inAWord)) { assert.equal(value, inAWord, `${h}: ${key} ${value} is not the word "${word}" of ${file} line ${p.line}`); inWords++; }
      else assert.ok(numbersOf(plan[p.line - 1]).includes(value), `${h}: ${key} ${value} is not on ${file} line ${p.line}`);
      assert.ok(view.names.includes(key), key);
      n++;
    }
  }
  assert.equal(n, rows.length);
  assert.ok(attacks > 0 && attacks <= lordCards.size);
  // the rows read by a pattern are the ones the cards write in a word, and there are some
  assert.ok(inWords > 0 && inWords <= (r.counts.byPattern ?? 0));
  console.log(`lord numbers: ${n} on ${headings.length} cards, ${attacks} of them among the ${lordCards.size} attack cards of the lords (${r.counts.byName} by a named measure, ${r.counts.byPlace} by place, ${r.counts.byWords} by the plan's words)`);
});

test('lord numbers: a card the lords\' file does not hold, a key twice, a place past the field\'s measures, a field the card has not and a read of no kind each stop the build by name; a measure gone from the plan stops it too', () => {
  const fails = (where, re) => assert.throws(() => run({ where }), (e) => e instanceof EliteNumberError && re.test(e.message), String(re));
  const line = (r) => r.join('\t');
  fails(`${whereText}${line(['No such card of the plan', rows[0][1], rows[0][2]])}\n`, /holds no card/);
  // a card of another file of the plan is no card of the lords' file
  const elsewhere = enemyCards.cards.find((c) => c.file !== file && !enemyCards.cards.some((x) => x.file === file && x.heading === c.heading));
  fails(`${whereText}${line([elsewhere.heading, rows[0][1], rows[0][2]])}\n`, /holds no card/);
  fails(`${whereText}${line(rows[0])}\n`, /twice/);
  const place = rows.find((r) => r[2].includes('#'));
  fails(whereText.replace(line(place), line([place[0], place[1], place[2].replace(/\d+$/, String(rows.length))])), /so none at place/);
  fails(whereText.replace(line(place), line([place[0], place[1], `No such field${place[2].slice(place[2].indexOf('#'))}`])), /has no field/);
  fails(whereText.replace(line(rows[0]), line([rows[0][0], rows[0][1], 'Tell'])), /is of no kind/);
  // The plan's words change: the field holds one measure fewer, and the row of its last place stops the build;
  // it falls back to nothing.
  const [fieldName, tail] = place[2].split('#'), unit = /^[A-Za-z]+/.exec(tail)[0];
  const i = enemyCards.cards.findIndex((c) => c.file === file && c.heading === place[0]);
  const ofUnit = enemyCards.cards[i].fields[fieldName].measures.filter((m) => m.unit === unit);
  const last = rows.filter((r) => r[0] === place[0] && r[2].startsWith(`${fieldName}#${unit}`)).map((r) => Number(/\d+$/.exec(r[2])[0])).sort((a, b) => b - a)[0];
  const other = clone(enemyCards);
  let kept = 0;
  other.cards[i].fields[fieldName].measures = other.cards[i].fields[fieldName].measures.filter((m) => m.unit !== unit || kept++ < last);
  assert.ok(ofUnit.length > last);
  assert.throws(() => run({ cards: other }), (e) => e instanceof EliteNumberError && /so none at place/.test(e.message));
});

test('lord numbers: a count, a place in an order and a phase the card writes in a word are read by the row\'s pattern; words that are gone or hold no number stop the build by name, and nothing is fallen back to', () => {
  const byPattern = rows.filter((r) => /^[^/#~.]+\//.test(r[2]));
  assert.ok(byPattern.length > 0);
  const kinds = new Set();
  for (const [h, key, read] of byPattern) {
    const p = prov.cards[h].names[key];
    const kind = /\(the (count word|order word|numeral) "/.exec(p.how)?.[1] ?? 'figures';
    kinds.add(kind);
    const fieldName = read.slice(0, read.indexOf('/')), source = read.slice(read.indexOf('/') + 1, -1);
    const i = enemyCards.cards.findIndex((c) => c.file === file && c.heading === h);
    const raw = enemyCards.cards[i].fields[fieldName].raw, found = new RegExp(source).exec(raw);
    assert.ok(found, `${h}: ${key}`);
    // the word is gone from the card: the row stops the build and names the card and the key
    const gone = clone(enemyCards);
    gone.cards[i].fields[fieldName].raw = raw.replace(found[0], '');
    if (!new RegExp(source).test(gone.cards[i].fields[fieldName].raw)) assert.throws(() => run({ cards: gone }), (e) => e instanceof EliteNumberError && /no longer holds the words/.test(e.message) && e.message.includes(h), `${h}: ${key}`);
    // the word is no number: the row stops the build and says the word
    if (kind !== 'figures') {
      const other = clone(enemyCards);
      other.cards[i].fields[fieldName].raw = raw.replace(found[0], found[0].replace(found[1], 'Some'));
      assert.throws(() => run({ cards: other }), (e) => e instanceof EliteNumberError && /hold no number: "Some"/.test(e.message), `${h}: ${key}`);
    }
  }
  // the lords' cards write all three in words
  assert.deepEqual([...kinds].sort(), ['count word', 'numeral', 'order word']);
  // a numeral in small letters and an order word past the list are no numbers
  const numeral = byPattern.find(([h, key]) => /the numeral/.test(prov.cards[h].names[key].how));
  const i = enemyCards.cards.findIndex((c) => c.file === file && c.heading === numeral[0]);
  const fieldName = numeral[2].slice(0, numeral[2].indexOf('/')), source = numeral[2].slice(numeral[2].indexOf('/') + 1, -1);
  const small = clone(enemyCards), raw = small.cards[i].fields[fieldName].raw, found = new RegExp(source).exec(raw);
  small.cards[i].fields[fieldName].raw = raw.replace(found[0], found[0].replace(found[1], found[1].toLowerCase()));
  assert.throws(() => run({ cards: small }), (e) => e instanceof EliteNumberError && /hold no number/.test(e.message));
});
