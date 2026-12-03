// The two sentences of every Bestiary entry (views.bestiaryWords): the view against the plan's own lines, and
// the reader stopping by name. No word of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readBestiaryWords, BestiaryWordError } from '../lib/bestiarywords.mjs';

const view = loadData('views.json').bestiaryWords, prov = loadData('provenance/views.json').bestiaryWords;
const catalogue = loadData('catalogue.json'), rosters = loadData('rosters.json'), rostersProv = loadData('provenance/rosters.json');
const text = loadData('text.json'), textProv = loadData('provenance/text.json'), levels = loadData('levels.json');
const lordsFile = prov.entries[view.order.find((id) => view.entries[id].from === 'lords')].file;
const lordLines = recordText(lordsFile).split('\n'), textLines = recordText(prov.file).split('\n');
const balanceLines = recordText(prov.healthCaps.Boss.file).split('\n');
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (change = () => {}) => {
  const a = { groups: clone(catalogue.groups), rosters: clone(rosters), strings: clone(text.strings), lords: [...lordLines], text: [...textLines], lands: clone(levels.lands), balance: [...balanceLines] };
  change(a);
  return readBestiaryWords(a.groups, a.rosters, rostersProv, a.strings, textProv, { file: lordsFile, lines: a.lords }, a.lands, { file: prov.file, lines: a.text }, { file: prov.healthCaps.Boss.file, lines: a.balance });
};
const fails = (change, words) => assert.throws(() => run(change), (e) => e instanceof BestiaryWordError && words.test(e.message), String(words));
const files = new Map();
const lineOf = (file, line) => { if (!files.has(file)) files.set(file, recordText(file).split('\n')); return files.get(file)[line - 1]; };

test('bestiary words: the view is what the reader makes; every entry stands on its plan line, in one place', () => {
  const r = run();
  assert.deepEqual(clone(r.value), view);
  assert.deepEqual(clone(r.provenance), prov);
  const ids = Object.keys(catalogue.groups).filter((g) => /^Bestiary \/ LA\d+: /.test(g)).flatMap((g) => catalogue.groups[g].order);
  assert.deepEqual(view.order, ids);
  const from = {};
  for (const id of view.order) {
    const e = view.entries[id], p = prov.entries[id];
    assert.ok(lineOf(p.file, p.line).includes(e.lore), `${id}: its words stand on ${p.file} line ${p.line}`);
    assert.ok(e.lore.trim().length > 0, id);
    if (e.from === 'text') { assert.equal(p.key, `bestiary.${id}.lore`); assert.equal(text.strings[p.key], e.lore); }
    if (e.from === 'lords') assert.equal(e.kind, 'Lord');
    from[e.from] = (from[e.from] ?? 0) + 1;
  }
  assert.equal(from.lords, levels.lands.length);
  // the lords' class words: the row's own three lines, three words in capitals
  const row = textLines[prov.lordClassCaps.line - 1];
  assert.equal(view.lordClassCaps.order.length, 3);
  for (const k of view.lordClassCaps.order) { const w = view.lordClassCaps.words[k]; assert.ok(row.includes('`' + k + '`') && row.includes('`' + w + '`'), k); assert.equal(w, w.toUpperCase()); assert.ok(k in text.strings, k); }
  console.log(`bestiary words: ${view.order.length} entries (${Object.entries(from).map(([k, n]) => `${n} from ${k}`).join(', ')}); the lords' class words on ${view.lordClassCaps.order.length} lines`);
});

test('bestiary words: the reader stops by name; no word is fallen back to', () => {
  const ofText = view.order.find((id) => view.entries[id].from === 'text'), ofRoster = view.order.find((id) => view.entries[id].from === 'rosters');
  const lord = view.order.find((id) => view.entries[id].from === 'lords'), lordLine = prov.entries[lord].line;
  fails((a) => { delete a.strings[`bestiary.${ofText}.lore`]; }, /in 0 places \(none\)/);
  fails((a) => { a.strings[`bestiary.${ofRoster}.lore`] = a.strings[`bestiary.${ofText}.lore`]; }, /in 2 places \(rosters, text\)/);
  fails((a) => { a.strings['bestiary.enemy_of_no_land.lore'] = a.strings[`bestiary.${ofText}.lore`]; }, /words for no body of the Bestiary/);
  fails((a) => { a.lords[lordLine - 1] = a.lords[lordLine - 1].split(/(?<=[.!?]) (?=[A-Z])/)[0]; }, /are 1 sentence\(s\)/);
  fails((a) => { a.lords[lordLine - 1] = `- ${a.lords[lordLine - 1]}`; }, /no plain lines stand under/);
  fails((a) => { a.lands[0].lord.name = `${a.lands[0].lord.name} the Second`; }, /does not stand once/);
  fails((a) => { const i = prov.lordClassCaps.line - 1; a.text[i] = a.text[i].replace('For the eight lords that gives', 'The lords have'); }, /no longer names its three capitals lines/);
});

test('bestiary words: the health word of a boss, a giant and a lord is its class row in capitals; a row gone stops the reader by name', () => {
  const kinds = Object.keys(view.healthCaps);
  assert.ok(kinds.length > 0);
  for (const kind of kinds) {
    const p = prov.healthCaps[kind], row = lineOf(p.file, p.line);
    assert.ok(row.startsWith(`| ${kind} (`), `${kind}: ${p.file} line ${p.line} is its row`);
    assert.equal(view.healthCaps[kind], view.healthCaps[kind].toUpperCase());
    assert.ok(row.toUpperCase().includes(view.healthCaps[kind]), `${kind}: its word stands on its row`);
  }
  for (const id of view.order) {
    const e = view.entries[id], kind = e.kind.split(':')[0];
    assert.equal(e.healthCaps, view.healthCaps[kind], id);
  }
  assert.equal(view.healthCaps.Lord, view.lordClassCaps.words[view.lordClassCaps.order[0]]);
  for (const kind of kinds) fails((a) => { a.balance[prov.healthCaps[kind].line - 1] = '| gone |'; }, /stands 0 times/);
  fails((a) => { a.balance.push(a.balance[prov.healthCaps.Giant.line - 1]); }, /stands 2 times/);
});
