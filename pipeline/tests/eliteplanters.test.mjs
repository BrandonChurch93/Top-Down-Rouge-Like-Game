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
