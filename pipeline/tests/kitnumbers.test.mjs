// The numbers of the kit cards in their own view (views.kitNumbers): each against the plan's own line, read
// here again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readKitNumbers, KitNumberError } from '../lib/kitnumbers.mjs';

const allViews = loadData('views.json'), view = allViews.kitNumbers, prov = loadData('provenance/views.json').kitNumbers;
const kit = loadData('kit-cards.json'), kitProv = loadData('provenance/kit-cards.json'), attackCards = loadData('attack-cards.json');
const wherePath = prov.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const codes = [...new Set(rows.map((r) => r[0]))];
const plan = fs.readFileSync(path.join(ROOT, kit.file), 'utf8').split('\n');
const classOf = (code) => { const c = attackCards.cards.find((x) => x.set === 'kit' && x.card === code); return c.strikeClass ?? c.strikeClasses?.[0] ?? null; };
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readKitNumbers(o.kit ?? kit, kitProv, classOf, { path: wherePath, text: o.where ?? whereText });
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const line = (r) => r.join('\t');

test('kit numbers: the view holds what the reader makes; every number stands on the plan line of its field, in figures or in a count word', () => {
  const r = run();
  assert.deepEqual(r.order, codes);
  assert.deepEqual(view.order, codes);
  assert.deepEqual(view.names, [...r.names].sort());
  assert.deepEqual(r.counts, prov.counts);
  assert.equal(r.counts.numbers, rows.length);
  assert.equal(prov.file, kit.file);
  let n = 0, inWords = 0;
  for (const code of codes) {
    assert.ok(kit.cards[code], code);
    assert.deepEqual(clone(r.cards[code]), view.cards[code], code);
    assert.deepEqual(clone(r.provenance[code]), prov.cards[code], code);
    assert.equal(prov.cards[code].line, kitProv[code].line);
    assert.ok(view.cards[code].strikeClass === null || allViews.enemyAttacks.classes.includes(view.cards[code].strikeClass), code);
    for (const [key, value] of Object.entries(view.cards[code].numbers)) {
      const p = prov.cards[code].names[key], row = rows[p.where.line - 2];
      assert.equal(row[0], code); assert.equal(row[1], key); assert.equal(row[2], p.read);
      // the key bears the label of the field it is read from, and the card names no such measure itself
      const dot = key.indexOf('.'), label = key.slice(0, dot), name = key.slice(dot + 1);
      // (a number of the field's note, the words between its label and its colon, is read as "<Label> note")
      assert.ok(p.field === label || (p.field === `${label} note` && kit.cards[code].fields[label].note), `${code} ${key}: read from ${p.field}`);
      assert.equal(p.line, kitProv[code].fields[label], `${code} ${key}`);
      assert.equal(Object.hasOwn(kit.cards[code].fields[label].named, name), false, `${code} ${key}`);
      // the number stands on that line of the plan: in figures, or as the count word the provenance names
      const text = plan[p.line - 1], figures = [...text.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
      const word = /\(the count word "(\w+)"\)/.exec(p.how)?.[1];
      if (word) { assert.equal(WORDS.indexOf(word.toLowerCase()), value, `${code} ${key}`); assert.ok(text.includes(word), `${code} ${key}`); inWords++; }
      else assert.ok(figures.includes(value), `${code} ${key}: ${value} is not on line ${p.line}`);
      assert.equal(/\d/.test(row[2].replace(/\\d/g, '')), false, `${code} ${key}: no number is typed in the read`);
      n++;
    }
  }
  assert.equal(n, rows.length);
  console.log(`kit numbers: ${n} on ${codes.length} kit cards against their plan lines (${inWords} counts in a word); keys ${view.names.length}`);
});

test('kit numbers: the reader stops by name; no number is fallen back to', () => {
  const is = (re) => (e) => e instanceof KitNumberError && re.test(e.message);
  const swap = (i, cells) => [line(['card', 'key', 'read']), ...rows.map((r, j) => line(j === i ? cells(r) : r))].join('\n') + '\n';
  const words = rows.findIndex((r) => r[2].includes('~')), pattern = rows.findIndex((r) => r[2].includes('/'));
  assert.ok(words >= 0 && pattern >= 0);
  // the plan's words gone from the field
  assert.throws(() => run({ where: swap(words, (r) => [r[0], r[1], `${r[2]} and words the plan does not hold`]) }), is(/holds no number after the words/));
  assert.throws(() => run({ where: swap(pattern, (r) => [r[0], r[1], r[2].replace('/', '/words the plan does not hold ')]) }), is(/no longer holds the words of the pattern/));
  // the plan's field reworded
  const reworded = clone(kit), [code, key, read] = rows[words], label = key.slice(0, key.indexOf('.'));
  reworded.cards[code].fields[label].raw = reworded.cards[code].fields[label].raw.replace(read.slice(read.indexOf('~') + 1), 'other words');
  assert.throws(() => run({ kit: reworded }), is(/holds no number after the words/));
  // a card the kit does not hold, a field the card does not hold, a key of another field, a key twice
  assert.throws(() => run({ where: swap(0, (r) => ['No such card', r[1], r[2]]) }), is(/holds no card "No such card"/));
  assert.throws(() => run({ where: swap(words, (r) => [r[0], r[1], `No field${r[2].slice(r[2].indexOf('~'))}`]) }), is(/has no field No field/));
  assert.throws(() => run({ where: swap(words, (r) => [r[0], `Other.${r[1].slice(r[1].indexOf('.') + 1)}`, r[2]]) }), is(/has no field Other/));
  assert.throws(() => run({ where: swap(words, (r) => [r[0], r[1].slice(r[1].indexOf('.') + 1), r[2]]) }), is(/is not a field's label, a point and a name/));
  assert.throws(() => run({ where: whereText + line(rows[0]) + '\n' }), is(/has the key .* twice/));
  // a measure the card names itself has no second home here
  const own = Object.keys(kit.cards[code].fields[label].named)[0];
  assert.ok(own, `the ${label} of ${code} names a measure itself`);
  assert.throws(() => run({ where: swap(words, (r) => [r[0], `${label}.${own}`, r[2]]) }), is(/names .* itself already/));
  // a figure typed into a pattern
  assert.throws(() => run({ where: swap(pattern, (r) => [r[0], r[1], r[2].replace(/\/$/, ' 3/')]) }), is(/holds a figure/));
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('kit numbers: a key that bears another field\'s label, a key with no label before its point, and a fault that is not the reader\'s own', () => {
  const is = (re) => (e) => e instanceof KitNumberError && re.test(e.message);
  const swap = (i, cells) => [line(['card', 'key', 'read']), ...rows.map((r, j) => line(j === i ? cells(r) : r))].join('\n') + '\n';
  const words = rows.findIndex((r) => r[2].includes('~') && Object.keys(kit.cards[r[0]].fields).length > 1);
  assert.ok(words >= 0);
  const [code, key] = rows[words], label = key.slice(0, key.indexOf('.')), name = key.slice(key.indexOf('.') + 1);
  const otherLabel = Object.keys(kit.cards[code].fields).find((l) => l !== label && !Object.hasOwn(kit.cards[code].fields[l].named, name));
  assert.ok(otherLabel);
  assert.throws(() => run({ where: swap(words, (r) => [r[0], `${otherLabel}.${name}`, r[2]]) }), is(/a key bears the label of the field it is read from/));
  assert.throws(() => run({ where: swap(words, (r) => [r[0], `.${name}`, r[2]]) }), is(/is not a field's label, a point and a name/));
  // a fault that is no fault of a row is not renamed and not swallowed
  const thrown = new RangeError('a fault of another kind');
  assert.throws(() => readKitNumbers(kit, kitProv, () => { throw thrown; }, { path: wherePath, text: whereText }), (e) => e === thrown);
});
