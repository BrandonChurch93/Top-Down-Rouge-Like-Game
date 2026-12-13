// What a summoning card of an elite raises (views.eliteSummons): the view is what the reader makes of the made
// cards, the rosters and the settings, and the reader stops by name when a line no longer reads so. No number
// and no word of the game is typed here: every fault is made from the made data's own words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readEliteSummons, EliteSummonsError, LABEL, SAYS } from '../lib/elitesummons.mjs';

const view = loadData('views.json').eliteSummons, prov = loadData('provenance/views.json').eliteSummons;
const cards = loadData('enemy-cards.json').cards, cardProv = loadData('provenance/enemy-cards.json').cards;
const rosters = loadData('rosters.json'), settings = loadData('settings.json');
const planLines = recordText(prov.file).split('\n');
const copy = (v) => JSON.parse(JSON.stringify(v));
const made = (o = {}) => readEliteSummons(o.cards ?? cards, o.cardProv ?? cardProv, o.rosters ?? rosters, o.settings ?? settings);
const stops = (o, re) => assert.throws(() => made(o), (e) => e instanceof EliteSummonsError && re.test(e.message));
const at = (heading) => cards.findIndex((c) => c.heading === heading);
/** The cards with the Strike line of one changed. */
const withStrike = (heading, f) => { const c = copy(cards), i = at(heading), was = c[i].fields[LABEL].raw; c[i].fields[LABEL].raw = f(was); assert.notEqual(c[i].fields[LABEL].raw, was, 'the change changes the line'); return { cards: c }; };
const first = view.order[0], one = view.cards[first];
// a card whose line names two gaits (the word "speed" picks one), and one that names one
const twoGaits = view.order.find((h) => new Set((cards[at(h)].fields[LABEL].raw.match(/[A-Z][a-z]+/g) ?? []).filter((w) => `speed_${w.toLowerCase()}` in settings)).size > 1);
const plain = view.order.find((h) => h !== twoGaits);
const otherClass = Object.keys(settings).filter((k) => /^hp_[a-z]+$/.test(k)).map((k) => k.slice(3)).map((w) => w[0].toUpperCase() + w.slice(1)).find((w) => w !== view.cards[plain].childClass);
const otherGait = Object.keys(settings).filter((k) => /^speed_[a-z]+$/.test(k)).map((k) => k.slice(6)).map((w) => w[0].toUpperCase() + w.slice(1)).find((w) => w !== view.cards[plain].childGait);
// a body of the rosters of another land than the first card's
const elsewhere = rosters.lands.find((l) => l.code !== one.land).bodies[0].name;

test('elite summons: the view is what the reader makes; the words are the line\'s own', () => {
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  assert.equal(prov.label, LABEL);
  for (const h of view.order) {
    const line = planLines[prov.cards[h].line - 1];
    assert.ok(line.includes(`${SAYS}${view.cards[h].words})`), h);
    assert.ok(planLines[prov.cards[h].cardLine - 1].includes(h), h);
  }
  assert.ok(twoGaits && plain && otherClass && otherGait, 'the plan holds a line of two gaits and one of one');
  // the counts and the child are the line's: another count and another body of the same land are read
  const mate = rosters.lands.find((l) => l.code === view.cards[plain].land).bodies.map((b) => b.name).find((n) => n !== view.cards[plain].child && n !== view.cards[plain].caster && !n.startsWith(view.cards[plain].child));
  const p = view.cards[plain];
  const changed = made(withStrike(plain, (l) => l.replace(`${SAYS}${p.batchFrom} to ${p.batchTo} ${p.child}`, `${SAYS}${p.batchFrom} to ${p.batchTo + 1} ${mate}`))).value.cards[plain];
  assert.equal(changed.child, mate);
  assert.equal(changed.batchTo, p.batchTo + 1);
  // of two bodies whose names open the words the longer is the child: a body named by the child's name and the word after it
  const tailed = view.order.find((h) => view.cards[h].words.includes(`${view.cards[h].child} `));
  assert.ok(tailed, 'a line holds words after the child');
  {
    const c = view.cards[tailed], after = c.words.slice(c.words.indexOf(`${c.child} `) + c.child.length + 1).split(' ')[0], longer = `${c.child} ${after}`;
    const r = copy(rosters); r.lands.find((l) => l.code === c.land).bodies.push({ name: longer });
    assert.equal(made({ rosters: r }).value.cards[tailed].child, longer);
  }
  // the class and the gait are the line's words: with the words gone the entry holds none
  const bare = made(withStrike(plain, (l) => l.split(p.childClass).join('x').split(p.childGait).join('x'))).value.cards[plain];
  assert.equal(bare.childClass, null);
  assert.equal(bare.childGait, null);
  // of two gaits the one said with "speed" after it; with that word gone, two are left and the build stops
  const t = view.cards[twoGaits];
  assert.ok(cards[at(twoGaits)].fields[LABEL].raw.includes(`${t.childGait} speed`));
  stops(withStrike(twoGaits, (l) => l.split(`${t.childGait} speed`).join(t.childGait)), /leaves more than one gait/);
  // a card that says no clamped batch has no entry; with the words on its line it must read as one
  const quiet = cards.find((c) => c.file === prov.file && typeof c.fields[LABEL]?.raw === 'string' && !c.fields[LABEL].raw.includes(SAYS));
  assert.ok(quiet && !view.order.includes(quiet.heading));
  stops(withStrike(quiet.heading, (l) => `${l} ${SAYS}`), /holds 0 brackets/);
});

test('elite summons: the reader stops by name when a line, a heading or the rosters no longer read so', () => {
  // the card's place
  { const p = copy(cardProv); delete p[at(first)].fields[LABEL]; stops({ cardProv: p }, /has no line for its/); }
  { const c = copy(cards); c[at(first)].file = `${c[at(first)].file}.x`; stops({ cards: c }, /stand in two files/); }
  { const c = copy(cards); c[at(view.order[1])].heading = first; stops({ cards: c }, /two cards are headed/); }
  // the brackets: twice, of another shape, counts the wrong way round
  stops(withStrike(first, (l) => `${l} ${SAYS}${one.words})`), /holds 2 brackets/);
  stops(withStrike(first, (l) => l.replace(`${one.batchFrom} to ${one.batchTo} `, `${one.batchFrom} or ${one.batchTo} `)), /holds 0 brackets/);
  stops(withStrike(first, (l) => l.replace(`${one.batchFrom} to ${one.batchTo} `, `${one.batchTo + 1} to ${one.batchTo} `)), /the batch runs from/);
  // the child: no body of the rosters, a body of two lands
  stops(withStrike(first, (l) => l.replace(`${one.batchTo} ${one.child}`, `${one.batchTo} x${one.child}`)), /no body of the rosters opens the words/);
  { const r = copy(rosters); r.lands.find((l) => l.code !== one.land).bodies.push({ name: one.child }); stops({ rosters: r }, /is a body of 2 lands/); }
  // the caster: a heading with no comma, a caster no roster names, a caster of another land
  { const c = copy(cards); c[at(first)].heading = one.caster; stops({ cards: c }, /does not read "<card>, <caster>"/); }
  { const c = copy(cards); c[at(first)].heading = `${first} now`; stops({ cards: c }, /is a body of 0 lands of the rosters/); }
  { const c = copy(cards); c[at(first)].heading = `${first.slice(0, first.lastIndexOf(', '))}, ${elsewhere}`; stops({ cards: c }, /the caster .* is of .*, the child .* of /); }
  // two classes; two gaits and none said with speed
  stops(withStrike(plain, (l) => `${l} ${otherClass}`), /names more than one health class/);
  stops(withStrike(plain, (l) => `${l} ${otherGait}`), /leaves more than one gait/);
  // no summoning card at all
  stops({ cards: cards.filter((c) => !view.order.includes(c.heading)) }, /no card's .* line says/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('elite summons: a card whose line stands on no line of the file stops the reader; a batch of one count alone is read', () => {
  { const p = copy(cardProv); p[at(first)].fields[LABEL] = 0; stops({ cardProv: p }, /has no line for its/); }
  const same = made(withStrike(first, (l) => l.replace(`${one.batchFrom} to ${one.batchTo} `, `${one.batchTo} to ${one.batchTo} `))).value.cards[first];
  assert.deepEqual([same.batchFrom, same.batchTo], [one.batchTo, one.batchTo]);
});
