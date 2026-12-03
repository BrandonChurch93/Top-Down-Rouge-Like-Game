// The behaviours' numbers in their own view (views.behaviourAttacks): each against the plan's own line, read
// here again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readCardNumbers, CardNumberError } from '../lib/elitenumbers.mjs';

const allViews = loadData('views.json'), view = allViews.behaviourAttacks, prov = loadData('provenance/views.json').behaviourAttacks;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json'), measures = loadData('enemy-card-measures.json');
const attackCards = loadData('attack-cards.json');
const wherePath = prov.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const headings = [...new Set(rows.map((r) => r[0]))];
const file = prov.file, plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
const classOf = (h) => { const c = attackCards.cards.find((x) => x.set === 'behaviours' && x.card === h); return c.strikeClass ?? c.strikeClasses?.[0] ?? null; };
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readCardNumbers(o.cards ?? enemyCards, enemyProv, measures, file, classOf, { path: wherePath, text: o.where ?? whereText });
const numbersOf = (line) => [...line.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const line = (r) => r.join('\t');

test('behaviour numbers: the view holds what the reader makes for every card of the where file; every number stands on the plan line its provenance names', () => {
  const r = run();
  assert.deepEqual(r.order, headings);
  assert.deepEqual(r.counts, prov.counts);
  assert.deepEqual(view.order, headings);
  assert.deepEqual(view.names, [...r.names].sort());
  assert.equal(r.counts.numbers, rows.length);
  assert.equal(r.counts.byName + r.counts.byPlace + r.counts.byWords + r.counts.byPattern + r.counts.byCard, rows.length);
  let n = 0, inWords = 0;
  for (const h of headings) {
    assert.deepEqual(clone(r.cards[h]), view.cards[h], h);
    assert.deepEqual(clone(r.provenance[h]), prov.cards[h], h);
    assert.ok(view.cards[h].strikeClass === null || allViews.enemyAttacks.classes.includes(view.cards[h].strikeClass), h);
    for (const [key, value] of Object.entries(view.cards[h].numbers)) {
      const p = prov.cards[h].names[key];
      assert.equal(p.file, file);
      assert.equal(rows[p.where.line - 2][0], h);
      assert.equal(rows[p.where.line - 2][1], key);
      // a number in figures stands on the line; a count the plan writes as a word is said so by the provenance
      const word = /the count word "([A-Za-z]+)"/.exec(p.how)?.[1];
      if (word) { assert.ok(new RegExp(`\\b${word}\\b`).test(plan[p.line - 1]), `${h}: ${key}, the word ${word} is not on ${file} line ${p.line}`); inWords++; }
      else assert.ok(numbersOf(plan[p.line - 1]).includes(value), `${h}: ${key} ${value} is not on ${file} line ${p.line}`);
      n++;
    }
  }
  assert.equal(n, rows.length);
  // The view of the enemy attacks and the view of the named elites stand as they were: none of these cards is theirs.
  for (const h of headings) { assert.ok(!allViews.enemyAttacks.order.includes(h), h); assert.ok(!allViews.eliteAttacks.order.includes(h), h); }
  console.log(`behaviour numbers: ${n} on ${headings.length} cards (${r.counts.byPlace} by place, ${r.counts.byPattern} by the plan's words as a pattern, ${inWords} of them a count in a word, ${r.counts.byCard} as another card's)`);
});

test('behaviour numbers: another card\'s number is the number that card holds, with the plan line of that card\'s field', () => {
  const taken = rows.filter((r) => r[2].includes('|='));
  assert.ok(taken.length > 0);
  for (const [h, key, read] of taken) {
    const [from, name] = read.split('|=');
    assert.equal(view.cards[h].numbers[key], view.cards[from].numbers[name], `${h} ${key}`);
    const p = prov.cards[h].names[key], of = prov.cards[from].names[name];
    assert.equal(p.line, of.line, `${h} ${key}`);
    assert.equal(p.card, of.card ?? from, `${h} ${key}`);
  }
});

test('behaviour numbers: a pattern the field no longer holds, a pattern with a figure, a group that holds no number, a key of no card and a ring of reads each stop the build by name', () => {
  const fails = (where, re, cards) => assert.throws(() => run({ where, cards }), (e) => e instanceof CardNumberError && re.test(e.message), String(re));
  const pattern = rows.find((r) => /^[A-Za-z ]+\/.*\/$/.test(r[2])), taken = rows.find((r) => r[2].includes('|='));
  const [fieldName] = pattern[2].split('/');
  fails(whereText.replace(line(pattern), line([pattern[0], pattern[1], `${fieldName}/words the plan never wrote (\\d+)/`])), /no longer holds the words of the pattern/);
  fails(whereText.replace(line(pattern), line([pattern[0], pattern[1], `${fieldName}/${String(view.cards[pattern[0]].numbers[pattern[1]])} (\\w+)/`])), /holds a figure/);
  fails(whereText.replace(line(pattern), line([pattern[0], pattern[1], `${fieldName}/^([A-Za-z]+)/`])), /hold no number/);
  fails(whereText.replace(line(pattern), line([pattern[0], pattern[1], `${fieldName}/(/`])), /does not compile/);
  const [from] = taken[2].split('|=');
  fails(whereText.replace(line(taken), line([taken[0], taken[1], `${from}|=no_such_key`])), /holds no key no_such_key/);
  fails(whereText.replace(line(taken), line([taken[0], taken[1], `${taken[0]}|=${taken[1]}`])), /read from a key that is read from it in turn/);
  // The plan's words change: the pattern no longer stands, and the build stops; it falls back to nothing.
  const i = enemyCards.cards.findIndex((c) => c.file === file && c.heading === pattern[0]);
  const other = clone(enemyCards);
  other.cards[i].fields[fieldName].raw = 'other words';
  fails(whereText, /no longer holds|holds \d+ measures of the unit/, other);
});
