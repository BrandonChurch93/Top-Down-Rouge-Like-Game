// How many bodies a land's Summoner raises in one cast, and which (views.rosterRaises): each against the body's
// own line of the plan, and each stopping by name when a line no longer reads so. No name and no count is typed
// here: every expected one is read from the plan's text and from the made data, and every fault is made from
// the made rosters.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadData, recordText } from './helpers.mjs';
import { readRosterRaises, RosterRaiseError, ROSTER_RAISES_HEADER } from '../lib/rosterraises.mjs';
import { parseTsv } from '../lib/util.mjs';
import { NUMBER_WORDS } from '../lib/views.mjs';

const views = loadData('views.json');
const prov = loadData('provenance/views.json');
const rosters = loadData('rosters.json');
const rostersProv = loadData('provenance/rosters.json');
const wherePath = 'pipeline/roster-raises.where.tsv';
const whereText = fs.readFileSync(path.join(import.meta.dirname, '..', '..', wherePath), 'utf8');
const words = Object.fromEntries(parseTsv(whereText).rows.map((r) => [r.cells[0], r.cells[1]]));
const made = (r = rosters, w = whereText, counts = views.summonerRaiseCount) => readRosterRaises({ path: wherePath, text: w }, r, rostersProv, counts);
const copy = () => JSON.parse(JSON.stringify(rosters));
const find = (r, name) => r.lands.flatMap((l) => l.bodies).find((b) => b.name === name);
const behaviour = (b) => b.fields.Behaviour.raw;

test('roster raises: the view is what the reader makes of the rosters; every Summoner of the rosters stands in it on its own attack line, which holds the words; the count is the word that opens them, and the body raised is the swarm body of its own land', () => {
  const view = views.rosterRaises, p = prov.rosterRaises;
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, p);
  assert.deepEqual(parseTsv(whereText).header, ROSTER_RAISES_HEADER);
  // every body of the rosters whose behaviour is the caster's, and no other, in the rosters' order
  const casters = rosters.lands.flatMap((l) => l.bodies).filter((b) => behaviour(b) === words.caster).map((b) => b.name);
  assert.ok(casters.length >= 1);
  assert.deepEqual(view.order, casters);
  assert.deepEqual(Object.keys(view.bodies).sort(), [...casters].sort());
  for (const name of view.order) {
    const c = view.bodies[name], at = p.bodies[name];
    const lines = recordText(at.file).split('\n');
    const land = rosters.lands.find((l) => l.number === c.land);
    assert.ok(land.bodies.some((b) => b.name === name), name);
    assert.equal(c.body, name);
    assert.ok(lines[at.line - 1].startsWith(`- ${words.line}: `), name);
    assert.ok(lines[at.line - 1].includes(c.words), name);
    // the count is the number word that opens the words, and one of the two the behaviour's card allows
    assert.equal(NUMBER_WORDS[c.words.split(' ')[0].toLowerCase()], c.count, name);
    assert.ok([views.summonerRaiseCount.count, views.summonerRaiseCount.whereTheRosterNamesIt].includes(c.count), name);
    assert.equal(c.named, c.count === views.summonerRaiseCount.whereTheRosterNamesIt, name);
    // the body raised is the one body of the land with the raised behaviour, and the words end with its name
    const swarm = land.bodies.filter((b) => behaviour(b) === words.raised);
    assert.equal(swarm.length, 1, name);
    assert.equal(c.raised, swarm[0].name, name);
    assert.ok(c.words.endsWith(c.raised) || c.words.endsWith(c.raised + 's'), name);
    const heading = lines.slice(0, at.line - 1).reverse().find((l) => /^#{1,6} /.test(l));
    assert.ok(heading.endsWith(name), `${name}: ${heading}`);
  }
  assert.equal(p.where, wherePath);
});

test('roster raises: both counts of the behaviour\'s card stand among the rosters\' Summoners', () => {
  const counts = new Set(views.rosterRaises.order.map((n) => views.rosterRaises.bodies[n].count));
  assert.ok(counts.has(views.summonerRaiseCount.count));
  assert.ok(counts.has(views.summonerRaiseCount.whereTheRosterNamesIt));
});

test('roster raises: a table of other columns, a row twice or missing, a Summoner whose line names no count of its land\'s swarm body or two, a count the card does not allow, a land with no swarm body or two, and rosters with no Summoner each stop the reader by name', () => {
  const view = views.rosterRaises;
  const fails = (run, re) => assert.throws(run, (e) => e instanceof RosterRaiseError && re.test(e.message), String(re));
  const changed = (change, re) => fails(() => { const r = copy(); change(r); made(r); }, re);
  const first = view.order[0], c = view.bodies[first];
  const attack = (r, name = first) => find(r, name).lines[words.line];
  fails(() => made(rosters, whereText.replace('what\twords\twhy', 'what\twords')), /the header must be/);
  fails(() => made(rosters, whereText + `caster\t${words.caster}\tagain\n`), /stands twice/);
  fails(() => made(rosters, whereText.split('\n').filter((l) => !l.startsWith('raised\t')).join('\n')), /holds no row "raised"/);
  fails(() => made(rosters, whereText.replace(`raised\t${words.raised}\t`, 'raised\tNo Such Behaviour\t')), /no body of the behaviour/);
  changed((r) => { attack(r).raw = attack(r).raw.replace(c.words, 'its thralls'); }, /names no count of/);
  changed((r) => { attack(r).raw += ` Then ${c.words} more.`; }, /2 times/);
  const word = c.words.split(' ')[0];
  const stranger = Object.keys(NUMBER_WORDS).find((w) => Number.isInteger(NUMBER_WORDS[w]) && ![views.summonerRaiseCount.count, views.summonerRaiseCount.whereTheRosterNamesIt].includes(NUMBER_WORDS[w]));
  changed((r) => { attack(r).raw = attack(r).raw.replace(c.words, c.words.replace(word, stranger)); }, /the card allows/);
  changed((r) => { const l = r.lands.find((x) => x.number === c.land); const b = l.bodies.find((x) => behaviour(x) !== words.caster && behaviour(x) !== words.raised); b.fields.Behaviour.raw = words.raised; }, /2 bodies of the behaviour/);
  changed((r) => { for (const l of r.lands) for (const b of l.bodies) if (behaviour(b) === words.caster) b.fields.Behaviour.raw = 'Other'; }, /the view of the raises would be empty/);
  fails(() => made(rosters, whereText, { ...views.summonerRaiseCount, whereTheRosterNamesIt: views.summonerRaiseCount.count }), /the card allows/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('roster raises: a row the table does not know, a row with no words, a card of one count alone and a body in two lands each stop the reader by their own name', () => {
  const view = views.rosterRaises;
  const fails = (run, re) => assert.throws(run, (e) => e instanceof RosterRaiseError && re.test(e.message), String(re));
  fails(() => made(rosters, whereText + `stranger\t${words.caster}\ta row of no name the reader knows\n`), /"stranger" is no row of this table/);
  fails(() => made(rosters, whereText.replace(`raised\t${words.raised}\t`, 'raised\t\t')), /the row "raised" gives no words/);
  fails(() => made(rosters, whereText, { ...views.summonerRaiseCount, whereTheRosterNamesIt: views.summonerRaiseCount.count }), /the card allows one count alone/);
  const [first, second] = view.order;
  assert.ok(second, 'the rosters hold two bodies that raise');
  fails(() => { const r = copy(); find(r, second).name = first; made(r); }, /stands in two lands \(the other: land /);
});
