// The catalogue's reader (pipeline/lib/catalogue.mjs) on a made-up catalogue and a made-up weapons file: which
// tables are groups, which row of a table stands, which group is the store, which heading is a weapon's own, and
// what the reader says of every row it does not take. No value of the game is typed here: every table, ID, name
// and number below is made up for the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMd } from '../lib/md.mjs';
import { readCatalogue } from '../lib/catalogue.mjs';

const CAT = 'made/GAME-PLAN-catalogue.md', WEP = 'made/BALANCE-weapons.md';
const catalogue = [
  '# Made catalogue', '',
  '## Words', '', '| Word | Meaning |', '|---|---|', '| a | b |', '',
  '## Shelf', '', '| ID | Price |', '|---|---|', '| s1 | 5 |', '|  | 6 |', '| s1 | 7 |', '',
  '## Other', '', '| Other ID | Price |', '|---|---|', '| w1 | 3 |', '',
  '## Store', '', '| ID | Price |', '|---|---|', '| w1 | 10 |', '| w2 | 20 |', '',
  '## Store', '', '| Thing ID | Price |', '|---|---|', '| t1 | 1 |', '',
  '## Armoury', '', '| Base ID | Name | Note |', '|---|---|---|', '| w1 | Stick | plain |', '| w2 | Stone | plain |', '| w3 | Sling |', '',
  '| Fusion ID | Name | Parents |', '|---|---|---|', '| f1 | Stickstone | w1, w2 |', '| f2 | Slingstone | w3, w9 |', '| f3 | Bare |', '',
].join('\n');
const weapons = [
  '# Made weapons', '',
  '## About', '', 'words of `made_a`', '',
  '### Weapon 1. Stick', '', 'not this: a heading of the third level', '',
  '### Stone', '', 'nor this: the name alone', '',
  '## Weapon 7. Stick', '', 'the stick of `made_a` and `made_none`', '', '| Level | Hit |', '|---|---|', '| 1 | 2 |', '',
  '### Stickstone row', '', 'of `made_b`', '',
  '## Weapon 8. Stones', '', 'not the stone: another name', '',
  '## Stickstone row', '', 'not the fusion: a heading of the second level', '',
  '### Slingstone (made)', '', 'the fusion by its name and a bracket', '',
].join('\n');
const read = (cat = catalogue, wep = weapons) => readCatalogue(new Map([[CAT, parseMd(cat)], [WEP, parseMd(wep)]]), 'made', { made_a: {}, made_b: {} });
const note = (name, line, why, raw) => ({ what: 'catalogue', name, file: CAT, line, ...(raw === undefined ? {} : { raw }), why });
const lineOf = (text, l) => text.split('\n').indexOf(l) + 1;

test('catalogue: on a made catalogue only a table whose first column is an ID is a group; the first row of an ID stands and every row not taken is said', () => {
  const out = read();
  // the table of words is no group; a second table under one heading is keyed with its ID column
  assert.deepEqual(Object.keys(out.values.groups), ['Shelf', 'Other', 'Store', 'Store (Thing ID)', 'Armoury', 'Armoury (Fusion ID)']);
  assert.deepEqual(Object.keys(out.provenance), Object.keys(out.values.groups));
  const shelf = out.values.groups.Shelf;
  assert.deepEqual([shelf.idColumn, shelf.header, shelf.order, Object.keys(shelf.items), shelf.items.s1.Price.raw], ['ID', ['ID', 'Price'], ['s1'], ['s1'], '5']);
  assert.deepEqual(out.provenance.Shelf, { file: CAT, headerLine: lineOf(catalogue, '| ID | Price |'), lines: { s1: lineOf(catalogue, '| s1 | 5 |') } });
  // a short row keeps its header's columns, the missing cell empty
  assert.deepEqual(out.values.groups.Armoury.items.w3, { Name: { raw: 'Sling' }, Note: { raw: '' } });
  assert.deepEqual(out.notParsed.slice(0, 2), [
    note('Shelf: (no ID)', lineOf(catalogue, '|  | 6 |'), 'a row with no ID'),
    note('Shelf: s1', lineOf(catalogue, '| s1 | 7 |'), 'the ID stands twice in its table; the first stands'),
  ]);
  assert.deepEqual(out.counts, { groups: 6, items: 11, weapons: 3, weaponsWithASection: 1, fusions: 3, fusionsWithASection: 2, tables: 1, rows: 1, cells: 2, cellsWithAValue: 2 });
});

test('catalogue: on a made catalogue a weapon takes its own heading of the second level and the row of the store, a fusion its own of the third; what has no heading or no parent is said', () => {
  const out = read(), { weapons: ws, fusions } = out.weapons.values, prov = out.weapons.provenance;
  // the store is the group by plain ID that holds a base ID: not the first group by ID, not the group by another ID that holds one
  assert.deepEqual(Object.keys(ws), ['w1', 'w2', 'w3']);
  assert.deepEqual(ws.w1.armoury, { 'Base ID': 'w1', Name: 'Stick', Note: 'plain' });
  assert.deepEqual([ws.w1.number, ws.w1.store.Price.raw, ws.w1.headings, ws.w1.settings, ws.w1.tables.length], [7, '10', ['Weapon 7. Stick'], ['made_a', 'made_b'], 1]);
  assert.deepEqual(prov.weapons.w1.sections, [{ heading: 'Weapon 7. Stick', line: lineOf(weapons, '## Weapon 7. Stick'), endLine: lineOf(weapons, '## Weapon 8. Stones') - 1 }]);
  assert.deepEqual(prov.weapons.w1.armoury, { file: CAT, line: lineOf(catalogue, '| w1 | Stick | plain |') });
  // no heading of its own: the row of the armoury and of the store, no number, no section
  assert.deepEqual(ws.w2, { armoury: { 'Base ID': 'w2', Name: 'Stone', Note: 'plain' }, store: { Price: { raw: '20', kind: 'number', value: 20 } } });
  assert.deepEqual(ws.w3, { armoury: { 'Base ID': 'w3', Name: 'Sling', Note: '' } });
  assert.deepEqual(prov.weapons.w3, { armoury: { file: CAT, line: lineOf(catalogue, '| w3 | Sling |') } });
  assert.deepEqual(fusions.f1, { armoury: { 'Fusion ID': 'f1', Name: 'Stickstone', Parents: 'w1, w2' }, parents: ['w1', 'w2'], headings: ['Stickstone row'], settings: ['made_b'], tables: [] });
  assert.deepEqual([fusions.f2.parents, fusions.f2.headings], [['w3', 'w9'], ['Slingstone (made)']]);
  assert.deepEqual(fusions.f3, { armoury: { 'Fusion ID': 'f3', Name: 'Bare', Parents: '' }, parents: [''] });
  assert.deepEqual(prov.fusions.f1.sections, [{ heading: 'Stickstone row', line: lineOf(weapons, '### Stickstone row'), endLine: lineOf(weapons, '## Weapon 8. Stones') - 1 }]);
  const f = (id) => lineOf(catalogue, catalogue.split('\n').find((l) => l.startsWith(`| ${id} |`)));
  assert.deepEqual(out.notParsed.slice(2), [
    note('weapon w2', lineOf(catalogue, '| w2 | Stone | plain |'), `no heading "Weapon <n>. Stone" in ${WEP}`, 'Stone'),
    note('weapon w3', lineOf(catalogue, '| w3 | Sling |'), `no heading "Weapon <n>. Sling" in ${WEP}`, 'Sling'),
    note('fusion f2: parent w9', f('f2'), 'the parent is not a base ID of the armoury table'),
    note('fusion f3', f('f3'), `no heading "Bare row" in ${WEP}`, 'Bare'),
    note('fusion f3: parent ', f('f3'), 'the parent is not a base ID of the armoury table'),
  ]);
});

test('catalogue: on a made catalogue with no table of base IDs the reader says so, makes no weapon and gives no fusion a parent', () => {
  const none = catalogue.replace('| Base ID |', '| Base |');
  const out = read(none), f = (id) => lineOf(none, none.split('\n').find((l) => l.startsWith(`| ${id} |`)));
  assert.deepEqual(out.weapons.values.weapons, {});
  assert.deepEqual(Object.keys(out.weapons.values.fusions), ['f1', 'f2', 'f3']);
  assert.deepEqual(Object.keys(out.values.groups), ['Shelf', 'Other', 'Store', 'Store (Thing ID)', 'Armoury']);
  assert.deepEqual(out.notParsed.slice(2), [
    note('the table of base IDs', 1, 'no table whose first column is Base ID'),
    note('fusion f1: parent w1', f('f1'), 'the parent is not a base ID of the armoury table'),
    note('fusion f1: parent w2', f('f1'), 'the parent is not a base ID of the armoury table'),
    note('fusion f2: parent w3', f('f2'), 'the parent is not a base ID of the armoury table'),
    note('fusion f2: parent w9', f('f2'), 'the parent is not a base ID of the armoury table'),
    note('fusion f3', f('f3'), `no heading "Bare row" in ${WEP}`, 'Bare'),
    note('fusion f3: parent ', f('f3'), 'the parent is not a base ID of the armoury table'),
  ]);
  assert.deepEqual(out.counts, { groups: 5, items: 8, weapons: 0, weaponsWithASection: 0, fusions: 3, fusionsWithASection: 2, tables: 0, rows: 0, cells: 0, cellsWithAValue: 0 });
});
