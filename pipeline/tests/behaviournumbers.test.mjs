// The behaviours' numbers in their own view (views.behaviourAttacks): each against the plan's own line, read
// here again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readCardNumbers, CardNumberError } from '../lib/elitenumbers.mjs';
import { withBehaviourLines, BehaviourLineError, BEHAVIOUR_FIELD } from '../lib/behaviourlines.mjs';
import { parseMd } from '../lib/md.mjs';

const allViews = loadData('views.json'), view = allViews.behaviourAttacks, prov = loadData('provenance/views.json').behaviourAttacks;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json'), measures = loadData('enemy-card-measures.json');
const attackCards = loadData('attack-cards.json');
const wherePath = prov.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const headings = [...new Set(rows.map((r) => r[0]))];
const file = prov.file, plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
const classOf = (h) => { const c = attackCards.cards.find((x) => x.set === 'behaviours' && x.card === h); return c.strikeClass ?? c.strikeClasses?.[0] ?? null; };
const clone = (v) => JSON.parse(JSON.stringify(v));
// The cards as the build hands them to the reader: each with its behaviour's own line as the field "Behaviour".
const lined = (text = plan.join('\n'), cards = enemyCards) => { const md = parseMd(text); return withBehaviourLines(cards, enemyProv, { lines: md.lines, headings: md.headings }, file); };
const run = (o = {}) => { const own = lined(o.plan, o.cards ?? enemyCards); return readCardNumbers(own.cards, own.prov, measures, file, classOf, { path: wherePath, text: o.where ?? whereText }); };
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
      // a number in figures stands on the line; a count the plan writes as a word ("one active"), or a place in
      // an order ("a second allowed"), is said so by the provenance, and that word stands on the line
      const word = /the (?:count|order) word "([A-Za-z]+)"/.exec(p.how)?.[1];
      if (word) { assert.ok(new RegExp(`\\b${word}\\b`).test(plan[p.line - 1]), `${h}: ${key}, the word ${word} is not on ${file} line ${p.line}`); inWords++; }
      else assert.ok(numbersOf(plan[p.line - 1]).includes(value), `${h}: ${key} ${value} is not on ${file} line ${p.line}`);
      n++;
    }
  }
  assert.equal(n, rows.length);
  // The view of the enemy attacks and the view of the named elites stand as they were: none of these cards is theirs.
  for (const h of headings) { assert.ok(!allViews.enemyAttacks.order.includes(h), h); assert.ok(!allViews.eliteAttacks.order.includes(h), h); }
  console.log(`behaviour numbers: ${n} on ${headings.length} cards (${r.counts.byPlace} by place, ${r.counts.byPattern} by the plan's words as a pattern, ${inWords} of them a count or a place in a word, ${r.counts.byCard} as another card's)`);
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

test('behaviour numbers: a measure of a behaviour\'s own line is read as a field of its cards, from the one line of words under the behaviour\'s heading', () => {
  const own = lined();
  assert.deepEqual(prov.behaviourField, { name: BEHAVIOUR_FIELD, how: prov.behaviourField.how, lines: own.lines });
  const read = rows.filter((r) => !r[2].includes('|') && r[2].split(/[.#~/]/)[0] === BEHAVIOUR_FIELD);
  assert.ok(read.length > 0);
  const md = parseMd(plan.join('\n'));
  for (const [h, key] of read) {
    const p = prov.cards[h].names[key], i = enemyCards.cards.findIndex((c) => c.file === file && c.heading === h);
    const card = enemyCards.cards[i], name = card.section[card.section.length - 1];
    assert.equal(p.field, BEHAVIOUR_FIELD);
    // no field of the card as src/data holds it: the line is the behaviour's, above the card
    assert.ok(!Object.hasOwn(card.fields, BEHAVIOUR_FIELD), h);
    assert.ok(p.line < enemyProv.cards[i].line, `${h} ${key}`);
    // it is the one line of words between the behaviour's heading and the next heading
    const at = md.headings.findLastIndex((x) => x.line < enemyProv.cards[i].line && x.text === name);
    const words = plan.map((l, n) => [l, n + 1]).filter(([l, n]) => n > md.headings[at].line && n < md.headings[at + 1].line && l.trim() !== '');
    assert.deepEqual(words.map(([, n]) => n), [p.line], `${h} ${key}`);
    assert.deepEqual(own.lines[name], { line: p.line, heading: md.headings[at].line, cards: enemyCards.cards.filter((c) => c.file === file && c.section[c.section.length - 1] === name).map((c) => c.heading) });
    assert.ok(numbersOf(plan[p.line - 1]).includes(view.cards[h].numbers[key]), `${h} ${key}`);
  }
  // The build stops by name: the line gone, a second line of words under the heading, the words before the number gone.
  const [h, key, how] = read[0], p = prov.cards[h].names[key], words = how.slice(how.indexOf('~') + 1);
  const stops = (text, re) => assert.throws(() => run({ plan: text }), (e) => e instanceof CardNumberError && re.test(e.message), String(re));
  const with_ = (f) => { const l = [...plan]; f(l); return l.join('\n'); };
  stops(with_((l) => { l[p.line - 1] = ''; }), /has no field Behaviour/);
  stops(with_((l) => { l.splice(p.line, 0, '', 'A second line of words.'); }), /has no field Behaviour/);
  if (how.includes('~')) stops(with_((l) => { l[p.line - 1] = l[p.line - 1].replace(words, 'other words'); }), /holds no number after the words/);
  // a card that has a field of that name itself is refused
  const other = clone(enemyCards), i = other.cards.findIndex((c) => c.file === file && c.heading === h);
  other.cards[i].fields[BEHAVIOUR_FIELD] = { raw: 'words', measures: [], settings: [] };
  assert.throws(() => lined(undefined, other), (e) => e instanceof BehaviourLineError && /has a field Behaviour of its own/.test(e.message));
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026), on a made-up plan of
// three lines so that each edge stands alone: no word of the game is in it.
test('behaviour lines: the heading above the card and not the card\'s own, the first heading of the file, a line that is the file\'s last, and a card of another file', () => {
  const own = (text, cards, lines) => { const md = parseMd(text); return withBehaviourLines({ cards }, { cards: lines.map((line) => ({ file, line, fields: {} })) }, { lines: md.lines, headings: md.headings }, file); };
  const card = (over = {}) => ({ heading: 'A made-up behaviour', file, section: ['A made-up behaviour'], fields: {}, ...over });
  // the behaviour's heading is the file's first heading; its card bears the same words as its heading, one line lower
  const text = ['### A made-up behaviour', 'One line of words.', '#### A made-up behaviour', 'The card\'s own words.', '### Another'].join('\n');
  const r = own(text, [card()], [3]);
  assert.equal(r.cards.cards[0].fields[BEHAVIOUR_FIELD].raw, 'One line of words.');
  assert.equal(r.prov.cards[0].fields[BEHAVIOUR_FIELD], 2);
  assert.deepEqual(r.lines, { 'A made-up behaviour': { line: 2, heading: 1, cards: ['A made-up behaviour'] } });
  // the behaviour's one line is the last line of the file, and no heading follows
  const last = own(['### A made-up behaviour', 'One line of words.'].join('\n'), [card()], [3]);
  assert.equal(last.cards.cards[0].fields[BEHAVIOUR_FIELD].raw, 'One line of words.');
  // a card of another file takes no line, whatever its section says
  const other = own(text, [card({ file: `${file}.other` })], [3]);
  assert.ok(!Object.hasOwn(other.cards.cards[0].fields, BEHAVIOUR_FIELD));
  assert.deepEqual(other.lines, {});
});
