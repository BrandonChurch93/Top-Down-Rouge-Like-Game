// The named elites' numbers under the view of the enemy attacks: each against the plan's own line, read here
// again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readEliteNumbers, EliteNumberError } from '../lib/elitenumbers.mjs';

const view = loadData('views.json').enemyAttacks, prov = loadData('provenance/views.json').enemyAttacks;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json'), measures = loadData('enemy-card-measures.json');
const attackCards = loadData('attack-cards.json');
const wherePath = prov.eliteNumbers.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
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
  assert.deepEqual(r.counts, prov.eliteNumbers.counts);
  assert.equal(r.counts.numbers, rows.length);
  let n = 0;
  for (const h of headings) {
    assert.deepEqual(clone(r.cards[h]), view.cards[h], h);
    assert.deepEqual(clone(r.provenance[h]), prov.cards[h], h);
    assert.ok(view.order.includes(h), h);
    assert.ok(view.cards[h].strikeClass === null || view.classes.includes(view.cards[h].strikeClass), h);
    for (const [key, value] of Object.entries(view.cards[h].numbers)) {
      const p = prov.cards[h].names[key];
      assert.ok(numbersOf(plan[p.line - 1]).includes(value), `${h}: ${key} ${value} is not on ${file} line ${p.line}`);
      assert.ok(view.names.includes(key), key);
      n++;
    }
  }
  assert.equal(n, rows.length);
  // The cards the view held before stand as they were: none of them is a card of the where file.
  for (const h of view.order.filter((x) => !headings.includes(x))) assert.ok(!prov.cards[h].names[Object.keys(view.cards[h].numbers)[0]].read, h);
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
