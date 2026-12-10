// The numbers a named elite holds between its cards: each by the plan's words, none typed, none fallen back to.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readEliteBodies, EliteBodyError } from '../lib/elitebodies.mjs';

const file = 'game-plan/ENEMIES-elites.md';
const card = (heading, words) => ({ heading, file, fields: { 'Class words': { raw: words, measures: [], settings: [] } } });
const cards = { cards: [
  card('2. Keeper (LA1 Named Elite 2)', 'Elite health. Retreats along `RitualBand` 2.60 to 4.40 L when both moves are on cooldown.'),
  card('10. Caller (LA5 Named Elite 2)', 'Holds `RitualBand` 3.00 to 5.00 L; retreats at Slow if rider closes inside 2.00 L.'),
  card('Lash, Keeper', 'Hit.'),
] };
const prov = { cards: [{ line: 64, fields: { 'Class words': 67 } }, { line: 328, fields: { 'Class words': 331 } }, { line: 71, fields: { 'Class words': 72 } }] };
const HEAD = 'card\tkey\tread\n';
const where = (rows) => ({ path: 'w.tsv', text: HEAD + rows.join('\n') + '\n' });

test('a named elite is held by the name in its heading, each key by the words of its own section', () => {
  const r = readEliteBodies(cards, prov, file, where([
    '2. Keeper (LA1 Named Elite 2)\tbandFrom_L\tClass words~Retreats along `RitualBand`',
    '2. Keeper (LA1 Named Elite 2)\tbandTo_L\tClass words/Retreats along `RitualBand` [\\d.]+ to ([\\d.]+) L/',
    '10. Caller (LA5 Named Elite 2)\tbandFrom_L\tClass words~Holds `RitualBand`',
    '10. Caller (LA5 Named Elite 2)\tretreatInside_L\tClass words~if rider closes inside',
  ]));
  const typed = { Keeper: { bandFrom_L: '2.60', bandTo_L: '4.40' }, Caller: { bandFrom_L: '3.00', retreatInside_L: '2.00' } };
  assert.deepEqual(r.value.order, ['Keeper', 'Caller']);
  assert.deepEqual(r.value.names, ['bandFrom_L', 'bandTo_L', 'retreatInside_L']);
  for (const [name, keys] of Object.entries(typed)) for (const [k, v] of Object.entries(keys)) assert.equal(r.value.elites[name].numbers[k], Number(v), `${name} ${k}`);
  assert.equal(r.value.elites.Keeper.land, 'LA1');
  assert.equal(r.value.elites.Caller.heading, '10. Caller (LA5 Named Elite 2)');
  assert.equal(r.provenance.Keeper.line, 64);
  assert.equal(r.counts.elites, 2);
  assert.equal(r.counts.numbers, 4);
});

test('words the section no longer holds stop the read by name; so does a card that is no section of an elite', () => {
  assert.throws(() => readEliteBodies(cards, prov, file, where(['2. Keeper (LA1 Named Elite 2)\tbandFrom_L\tClass words~Holds `RitualBand`'])), EliteBodyError);
  assert.throws(() => readEliteBodies(cards, prov, file, where(['Lash, Keeper\tbandFrom_L\tClass words~Hit'])), EliteBodyError);
  assert.throws(() => readEliteBodies(cards, prov, file, where(['3. Nobody (LA1 Named Elite 2)\tbandFrom_L\tClass words~Holds'])), EliteBodyError);
});

// The word of WHEN a band is kept (asked by the elites' builder, Dec 10, 2026): the plan's own word, by a row of
// a second where file; a band the plan keeps on a condition with no row stops the build.
const KEEPER = '2. Keeper (LA1 Named Elite 2)', CALLER = '10. Caller (LA5 Named Elite 2)';
const numbers = where([
  `${KEEPER}\tbandFrom_L\tClass words~Retreats along \`RitualBand\``,
  `${CALLER}\tbandFrom_L\tClass words~Holds \`RitualBand\``,
]);
const WHEN_ROW = `${KEEPER}\tbandWhen\tClass words/\`RitualBand\` [\\d.]+ to [\\d.]+ L when both moves are on (\\w+)\\./`;

test('a word of an elite\'s body is the plan\'s own word at the group of the row\'s pattern, with the plan\'s line; an elite with no row holds none', () => {
  const r = readEliteBodies(cards, prov, file, numbers, where([WHEN_ROW]));
  assert.deepEqual(r.value.wordNames, ['bandWhen']);
  assert.equal(r.value.elites.Keeper.words.bandWhen, /on (\w+)\.$/.exec(cards.cards[0].fields['Class words'].raw)[1]);
  assert.deepEqual(r.value.elites.Caller.words, {});
  assert.equal(r.provenance.Keeper.words.bandWhen.line, 67);
  assert.equal(r.provenance.Keeper.words.bandWhen.where.line, 2);
  assert.equal(r.counts.words, 1);
  // with no second where file the view holds no word and asks for none (the reader's older callers)
  assert.deepEqual(readEliteBodies(cards, prov, file, numbers).value.wordNames, []);
});

test('a band kept on a condition with no row of its word, words that are gone, a figure in the pattern, a group that is no word, an elite of no number and a key twice each stop the read by name', () => {
  const fails = (rows, re) => assert.throws(() => readEliteBodies(cards, prov, file, numbers, where(rows)), (e) => e instanceof EliteBodyError && re.test(e.message));
  fails([], /Keeper.*when/);
  fails([`${KEEPER}\tbandWhen\tClass words/L when both moves are off (\\w+)\\./`], /no longer holds/);
  fails([`${KEEPER}\tbandWhen\tClass words/4.40 L when both moves are on (\\w+)\\./`], /holds a figure/);
  fails([`${KEEPER}\tbandWhen\tClass words/\`RitualBand\` ([\\d.]+) to/`, WHEN_ROW.replace('bandWhen', 'other')], /is no word/);
  fails([WHEN_ROW, 'Lash, Keeper\tbandWhen\tClass words/(Hit)/'], /holds no number of the view/);
  fails([WHEN_ROW, WHEN_ROW], /twice/);
});
