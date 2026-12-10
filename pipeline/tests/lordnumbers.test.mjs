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

test('lord numbers: the view holds what the reader makes for every card of the where file; every number stands on the plan line its provenance names', () => {
  const r = run();
  assert.equal(wherePath, 'pipeline/lord-numbers.where.tsv');
  assert.ok(rows.length > 0);
  assert.deepEqual(r.order, headings);
  assert.deepEqual(r.counts, prov.counts);
  assert.deepEqual(view.order, headings);
  assert.deepEqual(view.names, [...r.names].sort());
  assert.equal(r.counts.numbers, rows.length);
  let n = 0, attacks = 0;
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
      assert.ok(numbersOf(plan[p.line - 1]).includes(value), `${h}: ${key} ${value} is not on ${file} line ${p.line}`);
      assert.ok(view.names.includes(key), key);
      n++;
    }
  }
  assert.equal(n, rows.length);
  assert.ok(attacks > 0 && attacks <= lordCards.size);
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
