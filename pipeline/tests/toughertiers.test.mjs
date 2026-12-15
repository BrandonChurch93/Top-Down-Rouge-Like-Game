// The two health classes of a tougher tier (views.tougherTiers): the view is what the reader makes of the made
// cards and the settings, and the reader stops by name when a line no longer reads so. No number and no word of
// the game is typed here: every fault is made from the made data's own words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readTougherTiers, TougherTiersError, LABEL, OPENS } from '../lib/toughertiers.mjs';

const view = loadData('views.json').tougherTiers, prov = loadData('provenance/views.json').tougherTiers;
const cards = loadData('enemy-cards.json').cards, cardProv = loadData('provenance/enemy-cards.json').cards;
const settings = loadData('settings.json');
const planLines = recordText(prov.file).split('\n');
const copy = (v) => JSON.parse(JSON.stringify(v));
const made = (o = {}) => readTougherTiers(o.cards ?? cards, o.cardProv ?? cardProv, o.settings ?? settings);
const stops = (o, re) => assert.throws(() => made(o), (e) => e instanceof TougherTiersError && re.test(e.message));
const at = (heading) => cards.findIndex((c) => c.heading === heading);
const lineOf = (heading) => cards[at(heading)].fields[LABEL].raw;
/** The cards with the Changes line of one changed. */
const withLine = (heading, f) => { const c = copy(cards), i = at(heading), was = c[i].fields[LABEL].raw; c[i].fields[LABEL].raw = f(was); assert.notEqual(c[i].fields[LABEL].raw, was, 'the change changes the line'); return { cards: c }; };
const nameOf = (heading) => heading.split(', ')[0];
// a card that says two classes, one that says the tier stays, one that names another card, and the card it names
const moves = view.order.find((h) => view.cards[h].from !== view.cards[h].to && !prov.cards[h].as);
const stays = view.order.find((h) => view.cards[h].from === view.cards[h].to && !prov.cards[h].as);
const asks = view.order.find((h) => prov.cards[h].as);
const meant = prov.cards[asks]?.as;
// a third card that is neither, and a class of the settings no card of the view says
const third = view.order.find((h) => h !== asks && h !== meant);
const classes = Object.keys(settings).filter((k) => /^hp_[a-z]+$/.test(k)).map((k) => k[3].toUpperCase() + k.slice(4));
const unsaid = classes.find((w) => view.order.every((h) => view.cards[h].from !== w && view.cards[h].to !== w));

test('tougher tiers: the view is what the reader makes; the words are the line\'s own', () => {
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  assert.equal(prov.label, LABEL);
  assert.ok(moves && stays && asks && meant && third && unsaid, 'the plan holds a card of each shape, and the settings a class no card says');
  for (const h of view.order) {
    const line = planLines[prov.cards[h].line - 1], c = view.cards[h];
    assert.ok(planLines[prov.cards[h].cardLine - 1].includes(h), h);
    assert.ok(line.includes(OPENS), h);
    if (prov.cards[h].as) { assert.ok(line.includes(` as ${nameOf(prov.cards[h].as)}.`), h); assert.deepEqual(c, view.cards[prov.cards[h].as], h); }
    else assert.ok(line.includes(c.from === c.to ? `${OPENS} stays ${c.from}` : `${OPENS} ${c.from} to ${c.to}`), h);
    assert.ok(classes.includes(c.from) && classes.includes(c.to), h);
  }
  // the classes are the line's: another class of the settings in its place is read, for the card and for the one that names it
  const m1 = view.cards[meant];
  const changed = made(withLine(meant, (l) => l.replace(`${OPENS} ${m1.from} to ${m1.to}`, `${OPENS} ${m1.from} to ${unsaid}`))).value.cards;
  assert.deepEqual(changed[meant], { from: m1.from, to: unsaid });
  assert.deepEqual(changed[asks], { from: m1.from, to: unsaid });
  const s1 = view.cards[stays];
  assert.deepEqual(made(withLine(stays, (l) => l.replace(`${OPENS} stays ${s1.from}`, `${OPENS} stays ${unsaid}`))).value.cards[stays], { from: unsaid, to: unsaid });
  // a card whose line no longer opens so has no entry
  const gone = made(withLine(third, (l) => l.slice(OPENS.length + 1))).value;
  assert.ok(!gone.order.includes(third) && !(third in gone.cards));
  assert.equal(gone.order.length, view.order.length - 1);
});

test('tougher tiers: a line that reads by none of the three stops the build by name', () => {
  const c = view.cards[moves];
  // the two classes gone and no card named
  stops(withLine(moves, (l) => l.replace(`${OPENS} ${c.from} to ${c.to}`, OPENS)), /reads neither/);
  // a word in a class's place that the settings hold no health for
  stops(withLine(moves, (l) => l.replace(`${OPENS} ${c.from} to ${c.to}`, `${OPENS} ${c.from} to ${c.to}${c.to.toLowerCase()}`)), /is no health class of the settings/);
  const s = copy(settings); delete s[`hp_${c.to.toLowerCase()}`];
  stops({ settings: s }, /is no health class of the settings/);
  stops(withLine(stays, (l) => l.replace(`${OPENS} stays ${view.cards[stays].from}`, `${OPENS} stays ${view.cards[stays].from}${view.cards[stays].from.toLowerCase()}`)), /is no health class of the settings/);
});

test('tougher tiers: a card that names another is held to one card that says its own two', () => {
  const name = nameOf(meant);
  // a name no card of a tougher tier opens with
  stops(withLine(asks, (l) => l.replace(` as ${name}.`, ` as ${name}${name.toLowerCase()}.`)), /names 0 cards/);
  // the card named gone from the tougher tiers
  stops(withLine(meant, (l) => l.slice(OPENS.length + 1)), /names 0 cards/);
  // two cards open with the name
  { const c = copy(cards), p = copy(cardProv), i = at(meant); c.push({ ...copy(c[i]), heading: `${name}, ${third.split(', ').slice(1).join(', ')}` }); p.push(copy(p[i])); stops({ cards: c, cardProv: p }, /names 2 cards/); }
  // the card named names another in its turn
  stops(withLine(meant, () => lineOf(asks).replace(` as ${name}.`, ` as ${nameOf(third)}.`)), /which names another in its turn/);
  // a card does not name itself
  stops(withLine(meant, () => lineOf(asks)), /names 0 cards/);
});

test('tougher tiers: a card without its line, cards of two files, two headed alike and no card at all stop the build by name', () => {
  { const p = copy(cardProv); delete p[at(moves)].fields[LABEL]; stops({ cardProv: p }, /has no line for its/); }
  { const c = copy(cards); c[at(moves)].file = `${c[at(moves)].file}x`; stops({ cards: c }, /stand in two files/); }
  { const c = copy(cards), p = copy(cardProv), i = at(moves); c.push(copy(c[i])); p.push(copy(p[i])); stops({ cards: c, cardProv: p }, /two cards are headed/); }
  { const c = copy(cards); for (const card of c) if (card.fields?.[LABEL]?.raw?.startsWith(OPENS)) card.fields[LABEL].raw = card.fields[LABEL].raw.slice(OPENS.length + 1); stops({ cards: c }, /no card's/); }
});
