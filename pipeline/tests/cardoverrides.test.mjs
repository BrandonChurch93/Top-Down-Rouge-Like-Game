// What a boss card sets in place of its kit card (views.cardOverrides): the view against the boss cards, the
// settings, the catalogue and the plan's own lines, and the reader stopping by name. No word of the game is
// typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readCardOverrides, CardOverrideError } from '../lib/cardoverrides.mjs';

const view = loadData('views.json').cardOverrides, prov = loadData('provenance/views.json').cardOverrides;
const cards = loadData('boss-cards.json'), cardsProv = loadData('provenance/boss-cards.json');
const settings = loadData('settings.json');
const groups = loadData('catalogue.json').groups;
const whereText = fs.readFileSync(path.join(ROOT, prov.where), 'utf8');
const words = Object.fromEntries(whereText.split('\n').slice(1).filter((l) => l !== '').map((l) => l.split('\t')));
const planFiles = [...new Set(Object.values(cardsProv).flat().map((p) => p.file))];
const bestiary = () => {
  const shown = new Map();
  for (const [group, g] of Object.entries(groups)) {
    const m = /^Bestiary \/ LA(\d+): /.exec(group);
    if (!m) continue;
    for (const id of g.order) { const key = `${m[1]}|${g.items[id]['Shown name'].raw}`; shown.set(key, shown.has(key) ? null : id); }
  }
  return shown;
};
const run = (change = () => {}) => {
  const a = { where: whereText, cards: structuredClone(cards), prov: structuredClone(cardsProv), plan: new Map(planFiles.map((f) => [f, { lines: recordText(f).split('\n') }])), settings: structuredClone(settings), shown: bestiary() };
  change(a);
  return readCardOverrides({ path: prov.where, text: a.where }, a.cards, a.prov, a.plan, a.settings, (name, land) => a.shown.get(`${land}|${name}`) ?? undefined);
};
const fails = (change, what) => assert.throws(() => run(change), (e) => e instanceof CardOverrideError && what.test(e.message), String(what));
// Every row of every table of attacks that has the cell, with its card, its land and its line of the plan.
const rowsOfThePlan = () => {
  const out = [];
  for (const land of Object.keys(cards)) cards[land].forEach((card, i) => (card.tables ?? []).forEach((table, t) => {
    if (!table.header.includes(words.overrides)) return;
    table.rows.forEach((row, j) => out.push({ land, i, t, j, card, row, file: cardsProv[land][i].tables[t].file, line: cardsProv[land][i].tables[t].rowLines[j] }));
  }));
  return out;
};
// The first row that holds a pair, where the faults are laid.
const firstPair = () => { const p = view.pairs[view.order[0]]; return rowsOfThePlan().find((r) => r.land === p.land && r.card.name === p.shown && r.row[words.attack].raw === p.attack); };
const setCell = (a, r, cell, raw, inPlan = true) => {
  const old = a.cards[r.land][r.i].tables[r.t].rows[r.j][cell].raw;
  a.cards[r.land][r.i].tables[r.t].rows[r.j][cell].raw = raw;
  if (inPlan) { const f = a.plan.get(r.file); f.lines[r.line - 1] = f.lines[r.line - 1].replace(old, raw); }
};

test('card overrides: the view is the reader\'s; every pair of every cell stands in it once, on its own line of the plan', () => {
  const r = run();
  assert.deepEqual(r.value, view);
  assert.deepEqual(r.provenance, prov);
  assert.equal(view.cell, words.overrides);
  assert.equal(view.noneWord, words.none);
  assert.equal(new Set(view.order).size, view.order.length);
  assert.deepEqual(Object.keys(view.pairs).sort(), [...view.order].sort());
  assert.deepEqual(Object.values(view.byBody).flat().sort(), [...view.order].sort());
  const rows = rowsOfThePlan();
  // Every " = " after a name in code marks of a cell of the plan is a pair of the view, and no pair is more.
  const marks = rows.reduce((n, r) => n + (r.row[words.overrides].raw.match(/` = /g) ?? []).length, 0);
  assert.ok(marks > 0);
  assert.equal(view.order.length, marks);
  assert.equal(r.counts.pairs, marks);
  assert.equal(r.counts.rows, rows.length);
  assert.equal(r.counts.rows, r.counts.none + r.counts.cells);
  assert.equal(r.counts.bodies, Object.keys(view.byBody).length);
  const shown = bestiary();
  for (const key of view.order) {
    const p = view.pairs[key], at = prov.pairs[key];
    assert.equal(key, `${p.body}|${p.kitCard}|${p.name}`);
    assert.equal(shown.get(`${Number(/\d+$/.exec(p.land)[0])}|${p.shown}`), p.body, key);
    assert.ok(view.byBody[p.body].includes(key), key);
    const row = rows.find((x) => x.land === p.land && x.card.name === p.shown && x.row[words.attack].raw === p.attack);
    assert.ok(row, key);
    assert.equal(at.file, row.file, key);
    assert.equal(at.line, row.line, key);
    assert.ok(row.row[words['kit card']].raw.startsWith(p.kitCard), key);
    const text = recordText(at.file).split('\n')[at.line - 1];
    assert.ok(text.includes(row.row[words.overrides].raw), key);
    assert.ok(text.includes(`\`${p.name}\` = ${p.value.raw}`), `${key}: the line says the name and the value`);
    if (p.value.kind === 'number') assert.equal(p.value.value, Number(/^[+-]?\d+(?:\.\d+)?/.exec(p.value.raw)[0]), key);
    else assert.equal(p.value.value, p.value.raw, key);
  }
});

test('card overrides: a pair names a setting or does not, and stands in its place only where the kit gives the name another value', () => {
  let inPlace = 0, ofSettings = 0;
  for (const key of view.order) {
    const p = view.pairs[key], s = Object.hasOwn(settings, p.name) ? settings[p.name] : null;
    assert.equal(p.isSetting, s !== null, key);
    assert.equal(p.inPlaceOfSetting, s !== null && (s.kind !== p.value.kind || s.value !== p.value.value), key);
    if (p.isSetting) ofSettings++;
    if (p.inPlaceOfSetting) {
      inPlace++;
      // The setting keeps the kit's value, on a line of the plan that is not the card's.
      assert.notDeepEqual([settings[p.name].kind, settings[p.name].value], [p.value.kind, p.value.value], key);
      const sp = loadData('provenance/settings.json')[p.name];
      assert.ok(sp.file !== prov.pairs[key].file || sp.line !== prov.pairs[key].line, key);
    }
  }
  const r = run();
  assert.equal(r.counts.ofSettings, ofSettings);
  assert.equal(r.counts.inPlaceOfSetting, inPlace);
  assert.ok(inPlace > 0, 'a card gives a kit\'s name another value');
  assert.ok(ofSettings > inPlace, 'a card repeats numbers of its own');
  assert.ok(view.order.some((k) => view.pairs[k].value.kind === 'word' && !view.pairs[k].isSetting), 'a card sets a word for a name the kit gives no value');
  // A setting moved to the card's value is no longer overridden.
  const key = view.order.find((k) => view.pairs[k].inPlaceOfSetting && view.pairs[k].value.kind === 'number');
  const moved = run((a) => { a.settings[view.pairs[key].name] = { ...a.settings[view.pairs[key].name], value: view.pairs[key].value.value }; });
  assert.equal(moved.value.pairs[key].inPlaceOfSetting, false);
  assert.equal(moved.counts.inPlaceOfSetting, inPlace - 1);
});

test('card overrides: the reader stops by name when a cell, a kit card, a body or a line no longer reads so', () => {
  const r = firstPair(), raw = r.row[words.overrides].raw, name = view.pairs[view.order[0]].name;
  fails((a) => { a.where = a.where.replace('what\twords', 'what\tword'); }, /the header must be/);
  fails((a) => { a.where = a.where.split('\n').filter((l) => !l.startsWith('none\t')).join('\n'); }, /no row says the words of none/);
  fails((a) => { a.where += 'more\twords\n'; }, /is none of/);
  fails((a) => setCell(a, r, words.overrides, 'words of no pair'), /holds no `name` = value/);
  fails((a) => setCell(a, r, words.overrides, `${words.none}; ${raw}`), /says "none" and holds a `name` = value/);
  fails((a) => setCell(a, r, words.overrides, `${raw}; \`${name}\` = more`), /stands twice/);
  fails((a) => setCell(a, r, words.overrides, `\`${name}\` = ; words`), /is given no value/);
  fails((a) => setCell(a, r, words.overrides, `${raw} and more`, false), /the line no longer holds the cell/);
  fails((a) => setCell(a, r, words['kit card'], `the ${r.row[words['kit card']].raw}`), /opens with no code of a kit card/);
  fails((a) => { a.shown.clear(); }, /is not one body of the Bestiary/);
  fails((a) => { a.prov[r.land][r.i].tables[r.t].rowLines.pop(); }, /rows stand on/);
  fails((a) => { a.plan.delete(r.file); }, /names no file of the plan/);
  fails((a) => { for (const x of rowsOfThePlan()) if (x.row[words.overrides].raw.includes('`')) setCell(a, x, words.overrides, words.none); }, /no boss card holds a pair/);
  // A cell that opens with the empty word, a capital or words after it, gives no pair and is no fault.
  const none = run((a) => setCell(a, r, words.overrides, `${words.none[0].toUpperCase()}${words.none.slice(1)}. Words after it`));
  assert.ok(!Object.values(none.value.pairs).some((p) => p.land === r.land && p.shown === r.card.name && p.attack === r.row[words.attack].raw));
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('card overrides: a row of the where file with no first cell or no second or told twice, a table with no column of the attack or the kit card, and a row with no cell each stop the reader by their own name', () => {
  const r = firstPair(), rows = whereText.split('\n').filter((l) => l !== '');
  const [what, said] = rows[1].split('\t');
  fails((a) => { a.where = [rows[0], `\t${said}`, ...rows.slice(2)].join('\n') + '\n'; }, /a row needs/);
  fails((a) => { a.where = [rows[0], `${what}\t`, ...rows.slice(2)].join('\n') + '\n'; }, /a row needs/);
  fails((a) => { a.where = [...rows, rows[1]].join('\n') + '\n'; }, new RegExp(`${what} stands on two rows`));
  for (const w of ['attack', 'kit card']) {
    fails((a) => { const t = a.cards[r.land][r.i].tables[r.t]; t.header = t.header.filter((h) => h !== words[w]); }, new RegExp(`has "${words.overrides}" and no "${words[w]}"`));
  }
  fails((a) => { delete a.cards[r.land][r.i].tables[r.t].rows[r.j][words.overrides]; }, new RegExp(`line ${r.line}: the row holds no cell "${words.overrides}"`));
});
