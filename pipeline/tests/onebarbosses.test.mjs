// The bosses that share one bar (views.oneBarBosses): the view is what the reader makes of the plan and the
// made cards of the bosses, and the reader stops by name when the line no longer reads so. No number and no
// word of the game is typed here: every fault is made from the plan's own text and the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readOneBarBosses, OneBarBossesError, HEADING } from '../lib/onebarbosses.mjs';

const view = loadData('views.json').oneBarBosses, prov = loadData('provenance/views.json').oneBarBosses;
const cards = loadData('boss-cards.json');
const planText = recordText(prov.file), planLines = planText.split('\n');
const made = (o = {}) => { const md = parseMd(o.plan ?? planText); return readOneBarBosses({ file: prov.file, lines: md.lines, headings: md.headings }, o.cards ?? cards); };
const copy = (v) => JSON.parse(JSON.stringify(v));
const withLine = (n, f) => planLines.map((l, i) => (i === n - 1 ? f(l) : l)).join('\n');
const stops = (o, re) => assert.throws(() => made(o), (e) => e instanceof OneBarBossesError && re.test(e.message));
const first = view.names[0], firstLand = view.cards[0].land;
// another boss card of the data, not named by the line
const other = Object.entries(cards).flatMap(([land, list]) => list.map((c) => ({ land, name: c.name }))).find((c) => !view.names.includes(c.name));

test('one bar: the view is what the reader makes; a second name in the brackets is read with its own land', () => {
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  assert.equal(view.heading, HEADING);
  assert.ok(planLines[prov.line - 1].includes(view.words));
  assert.equal(planLines[prov.headingLine - 1].replace(/^#+ /, ''), HEADING);
  assert.ok(other, 'the data holds a boss card the line does not name');
  // the names are the line's: with one more written in the brackets, that card is read too, in the written order
  const two = made({ plan: withLine(prov.line, (l) => l.replace(`${first})`, `${first} and the ${other.name})`)) }).value;
  assert.deepEqual(two.names, [...view.names, other.name]);
  assert.deepEqual(two.cards.at(-1), other);
  // the bullet is read under its heading alone: the same bullet once more under a later heading changes nothing
  const lastHead = parseMd(planText).headings.at(-1);
  assert.ok(lastHead.line > prov.line);
  assert.deepEqual(made({ plan: `${planText}\n${planLines[prov.line - 1]}\n` }).value, view);
  // nor does it right under the next heading, nor above its own heading
  const nextHead = parseMd(planText).headings.find((h) => h.line > prov.headingLine);
  assert.ok(nextHead && nextHead.line > prov.line);
  assert.deepEqual(made({ plan: withLine(nextHead.line, (l) => `${l}\n${planLines[prov.line - 1]}`) }).value, view);
  const above = made({ plan: withLine(prov.headingLine, (l) => `${planLines[prov.line - 1]}\n${l}`) });
  assert.deepEqual(above.value, view);
  assert.equal(above.provenance.line, prov.line + 1);
});

test('one bar: the reader stops by name when the line, its heading or the cards no longer read so', () => {
  // the heading gone, or twice
  stops({ plan: withLine(prov.headingLine, (l) => `${l} now`) }, /0 headings read/);
  stops({ plan: `${planText}\n${planLines[prov.headingLine - 1]}\n` }, /2 headings read/);
  // the bullet gone, or twice under the heading
  stops({ plan: withLine(prov.line, () => '') }, /0 bullets under/);
  stops({ plan: withLine(prov.line, (l) => `${l}\n${l}`) }, /2 bullets under/);
  // the words said in another shape: no brackets, no bullet
  stops({ plan: withLine(prov.line, (l) => l.replace(` (the ${first})`, '')) }, /does not read/);
  stops({ plan: withLine(prov.line, (l) => l.replace(/^- /, '')) }, /does not read/);
  // a name no card of the data bears, a name twice, an empty name
  stops({ plan: withLine(prov.line, (l) => l.replace(first, `${first} now`)) }, /0 boss cards of the data are named/);
  stops({ plan: withLine(prov.line, (l) => l.replace(`${first})`, `${first} and the ${first})`)) }, /name one boss twice/);
  stops({ plan: withLine(prov.line, (l) => l.replace(`${first})`, `${first} and the )`)) }, /hold an empty name/);
  // the card gone from the data, or borne by two cards
  const gone = copy(cards); gone[firstLand] = gone[firstLand].filter((c) => c.name !== first);
  stops({ cards: gone }, /0 boss cards of the data are named/);
  const twice = copy(cards); twice[other.land].push(copy(cards[firstLand].find((c) => c.name === first)));
  stops({ cards: twice }, /2 boss cards of the data are named/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026): the plan's own
// bullet on a made-up page of two lines, then of three.
test('one bar: the bullet may be the last line of the file, and a heading that follows is no line under the heading', () => {
  const bullet = planLines[prov.line - 1];
  const lastLine = made({ plan: [`## ${HEADING}`, bullet].join('\n') });
  assert.deepEqual(lastLine.value, view);
  const followed = made({ plan: [`## ${HEADING}`, bullet, `## A heading whose words say they share one bar`].join('\n') });
  assert.deepEqual(followed.value, view);
});
