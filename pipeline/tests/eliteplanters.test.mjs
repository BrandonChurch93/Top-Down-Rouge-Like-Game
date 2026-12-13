// The named elites whose card plants a breakable part (views.elitePlanters): each by the plan's own words of
// its card, none typed, none left unread.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readElitePlanters, ElitePlanterError } from '../lib/eliteplanters.mjs';

const file = 'game-plan/ENEMIES-elites.md';
const PART = 'breakable support prop';
const card = (heading, fields) => ({ heading, file, fields: Object.fromEntries(Object.entries(fields).map(([k, raw]) => [k, { raw, measures: [], settings: [] }])) });
const cards = { cards: [
  card('15. Warden (LA8 Named Elite 1)', { 'Class words': 'Elite health.' }),
  card('Halberd, Warden', { Tell: 'A red line.' }),
  card('16. Ringer (LA8 Named Elite 2)', { 'Class words': 'Elite health.' }),
  card('Bell-Staff, Ringer', { Tell: `Ringer anchors its staff as a stationary, targetable, non-solid ${PART} (Light health).`, Strike: 'A pulse.' }),
  card('Cadence, Ringer', { Tell: 'Motes.' }),
] };
const prov = { cards: [{ line: 500, fields: { 'Class words': 502 } }, { line: 510, fields: { Tell: 512 } }, { line: 529, fields: { 'Class words': 533 } }, { line: 538, fields: { Tell: 541, Strike: 543 } }, { line: 549, fields: { Tell: 552 } }] };
const HEAD = 'card\tread\n';
const where = (rows) => ({ path: 'w.tsv', text: HEAD + rows.join('\n') + '\n' });
const ROW = 'Bell-Staff, Ringer\tTell/as a stationary, targetable, non-solid (breakable support prop)/';

test('a planter is the caster of a card whose words plant a breakable part: a named elite, with its land, its card and the plan\'s line', () => {
  const r = readElitePlanters(cards, prov, file, where([ROW]));
  assert.deepEqual(r.value.order, ['Ringer']);
  assert.deepEqual(r.value.elites.Ringer, { name: 'Ringer', land: 'LA8', file, card: 'Bell-Staff, Ringer', part: PART });
  assert.equal(r.provenance.Ringer.line, 541);
  assert.equal(r.provenance.Ringer.where.line, 2);
  assert.equal(r.counts.elites, 1);
});

test('a card that plants a part with no row, words that are gone, a caster that is no named elite, a card of no file, a figure in the pattern and an elite twice each stop the read by name', () => {
  const fails = (rows, re, c = cards) => assert.throws(() => readElitePlanters(c, prov, file, where(rows)), (e) => e instanceof ElitePlanterError && re.test(e.message));
  fails([], /names no card/);
  // a second card that writes the words of a part some row read, in another field, and has no row of its own
  const second = { cards: [...cards.cards.slice(0, 4), card('Cadence, Ringer', { Tell: 'Motes.', Strike: `It leaves a second ${PART}.` })] };
  fails([ROW], /Strike of the card "Cadence, Ringer".*no row/, second);
  fails(['Bell-Staff, Ringer\tTell/as a moving (breakable support prop)/'], /no longer holds/);
  fails(['Bell-Staff, Ringer\tTell/1 (breakable support prop)/'], /holds a figure/);
  fails([ROW, 'No Card, Ringer\tTell/(x)/'], /holds no card/);
  fails([ROW, ROW], /twice/);
  const stray = { cards: [...cards.cards.slice(0, 3), card('Bell-Staff, Stranger', { Tell: cards.cards[3].fields.Tell.raw }), cards.cards[4]] };
  fails(['Bell-Staff, Stranger\tTell/non-solid (breakable support prop)/'], /is no named elite/, stray);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('a table with another header, a row with one cell empty, a card that stands twice, a read that is no read by a pattern, a field the card has not, a pattern that does not compile or holds no group each stop the read by its own name', () => {
  const fails = (rows, re, c = cards, w = where(rows)) => assert.throws(() => readElitePlanters(c, prov, file, w), (e) => e instanceof ElitePlanterError && re.test(e.message), String(re));
  const [heading, read] = ROW.split('\t'), field = read.slice(0, read.indexOf('/'));
  fails([ROW], /^w\.tsv: the header must be card, read$/, cards, { path: 'w.tsv', text: `${HEAD.trimEnd()}\tmore\n${ROW}\n` });
  fails([`\t${read}`], /line 2: two columns are needed$/);
  fails([`${heading}\t`], /line 2: two columns are needed$/);
  const twice = { cards: [...cards.cards, cards.cards.find((c) => c.heading === heading)] };
  fails([ROW], new RegExp(`holds the card "${heading}" twice$`), twice);
  // the read: no field before the pattern, no closing mark, no pattern between the marks
  for (const how of [read.slice(field.length), read.slice(0, -1), `${field}//`]) fails([`${heading}\t${how}`], /is no read by a pattern \(Field\/pattern\/\)$/);
  fails([`${heading}\tx${field}/(x)/`], new RegExp(`the card "${heading}" has no field x${field}$`));
  fails([`${heading}\t${field}/(/`], /the pattern of the read ".*" does not compile: /);
  // the shortest read that is a read by a pattern: its fault is the pattern's, which holds no group; and two groups
  fails([`${heading}\t${field}/x/`], /must hold one group, the words of the part$/);
  fails([`${heading}\t${field}/(x)(y)/`], /must hold one group, the words of the part$/);
});

test('a card of another file under the same heading, the row\'s card as the first of the cards and a heading that opens with the mark of its parts are read', () => {
  const [heading] = ROW.split('\t'), want = readElitePlanters(cards, prov, file, where([ROW]));
  const other = { cards: [...cards.cards, { ...cards.cards.find((c) => c.heading === heading), file: `other/${file}` }] };
  assert.deepEqual(readElitePlanters(other, prov, file, where([ROW])), want);
  // the row's card first: the cards and their lines turned together
  const n = cards.cards.findIndex((c) => c.heading === heading), turn = (list) => [list[n], ...list.filter((_, i) => i !== n)];
  assert.deepEqual(readElitePlanters({ cards: turn(cards.cards) }, { cards: turn(prov.cards) }, file, where([ROW])), want);
  // a heading that is the mark and the caster alone
  const caster = want.value.order[0], bare = heading.slice(heading.lastIndexOf(', '));
  assert.equal(bare.slice(', '.length), caster);
  const r = readElitePlanters({ cards: cards.cards.map((c) => (c.heading === heading ? { ...c, heading: bare } : c)) }, prov, file, where([ROW.replace(heading, bare)]));
  assert.deepEqual(r.value.order, [caster]);
  assert.equal(r.value.elites[caster].card, bare);
});
