// The values no line of the plan gives (views.picks): the view against its where file and the plan's lines it
// names, and the reader stopping by name. No word of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readPicks, PickError } from '../lib/picks.mjs';

const view = loadData('views.json').picks, prov = loadData('provenance/views.json').picks;
const prose = loadData('views.json').prose, settings = loadData('settings.json');
const settingsProv = loadData('provenance/settings.json');
const clone = (v) => JSON.parse(JSON.stringify(v));
const whereText = fs.readFileSync(path.join(ROOT, prov.file), 'utf8');
const planFiles = [...new Set(Object.values(prov.values).flatMap((p) => p.plan.map((s) => s.file)))];
const plan = () => new Map(planFiles.map((f) => [f, { lines: recordText(f).split('\n') }]));
const taken = () => new Set([...Object.keys(settings), ...Object.keys(prose)]);
const run = (change = () => {}) => {
  const a = { where: whereText, plan: plan(), taken: taken(), record: { settings: clone(settings), provenance: clone(settingsProv) } };
  change(a);
  return readPicks({ path: prov.file, text: a.where }, a.plan, a.taken, a.record);
};
const fails = (change, what) => assert.throws(() => run(change), (e) => e instanceof PickError && what.test(e.message), String(what));
const rows = whereText.split('\n').filter((l) => l !== '');

test('picks: the view is the reader\'s; each value stands on its row with its source, and is no setting and no value of the prose', () => {
  const r = run();
  assert.deepEqual(r.value, view);
  assert.deepEqual(r.provenance, prov);
  assert.ok(view.order.length > 0);
  const whereLines = whereText.split('\n');
  for (const name of view.order) {
    const e = view.values[name], p = prov.values[name];
    const cells = whereLines[p.line - 1].split('\t');
    assert.equal(cells[0], name);
    // a word stands on its row; a number the plan lends stands on the plan's line the row reads (the test below)
    // a number laid by an order stands on its row as its figures (the test of it below)
    if (p.read) assert.equal(cells[1], `=plan value of ${e.planValueOf}`); else { assert.equal(cells[1], e.value); assert.equal('number' in e, Boolean(p.laid), name); }
    assert.equal(cells[cells.length - 1], e.source);
    assert.ok(e.source.startsWith('PICK: '), name);
    assert.ok(!(name in settings) && !(name in prose), name);
    // the words of the plan the value completes stand on the lines the record names
    assert.ok(p.plan.length > 0, name);
    for (const s of p.plan) assert.ok(recordText(s.file).split('\n')[s.line - 1].includes(s.words), `${s.file}:${s.line}`);
  }
});

test('picks: the reader stops by name', () => {
  const name = view.order[0], served = prov.values[name].plan[0];
  // the plan's line no longer reads so, or reads so twice
  fails((a) => { const l = a.plan.get(served.file).lines; l[served.line - 1] = l[served.line - 1].replace(served.words, ''); }, /stand on 0 lines/);
  fails((a) => { a.plan.get(served.file).lines.push(served.words); }, /stand on 2 lines/);
  // a name already given, a name on two rows, a source without the mark, a row short of a cell, a wrong header, no row
  fails((a) => { a.taken.add(name); }, /is already a setting or a value of the prose/);
  fails((a) => { a.where = [...rows, rows[1]].join('\n') + '\n'; }, /stands on two rows/);
  fails((a) => { a.where = [rows[0], rows[1].replace('\tPICK: ', '\t')].join('\n') + '\n'; }, /must open "PICK: "/);
  fails((a) => { a.where = [rows[0], rows[1].split('\t').slice(0, -1).join('\t')].join('\n') + '\n'; }, /a row needs/);
  fails((a) => { a.where = rows.slice(1).join('\n') + '\n'; }, /the header must be/);
  fails((a) => { a.where = rows[0] + '\n'; }, /holds no row/);
  fails((a) => { a.plan = new Map(); }, /0 files of the plan are named/);
});

test('picks: a pick named as a colour holds a colour as the plan writes one; the reader stops by name', () => {
  const colourOf = (n) => settings[n]?.kind === 'colour';
  const ending = (n) => n.slice(n.lastIndexOf('_'));
  const endings = new Set(Object.keys(settings).filter(colourOf).map(ending));
  assert.equal(endings.size, 1);
  const colours = view.order.filter((n) => endings.has(ending(n)));
  assert.ok(colours.length > 0);
  const written = (v) => v.replace(/[0-9A-F]/g, 'F');
  const shapes = new Set(Object.keys(settings).filter(colourOf).map((n) => written(settings[n].raw)));
  for (const name of colours) {
    assert.ok(shapes.has(written(view.values[name].value)), name);
    // another value under the same name: small letters, a figure short, a word
    const row = rows.find((l) => l.startsWith(name + '\t')), cells = row.split('\t');
    const withValue = (v) => (a) => { a.where = [rows[0], [cells[0], v, ...cells.slice(2)].join('\t')].join('\n') + '\n'; };
    fails(withValue(cells[1].toLowerCase() === cells[1] ? cells[1].slice(0, -1) + 'g' : cells[1].toLowerCase()), /is named as a colour and .* is no colour/);
    fails(withValue(cells[1].slice(0, -1)), /is named as a colour and .* is no colour/);
    fails(withValue(view.values[view.order.find((n) => !endings.has(ending(n)) && !prov.values[n].read && !prov.values[n].laid)].value), /is named as a colour and .* is no colour/);
  }
});

test('picks: a number the plan lends is the plan\'s own value of the setting its row names, read from the plan\'s line and never typed; the reader stops by name', () => {
  const lent = view.order.filter((n) => prov.values[n].read);
  assert.ok(lent.length > 0);
  const numbersOf = (line) => [...line.matchAll(/\d+(?:\.\d+)?/g)].map((m) => m[0]);
  for (const name of lent) {
    const e = view.values[name], p = prov.values[name], of = e.planValueOf, sp = settingsProv[of];
    assert.equal(p.read.setting, of);
    assert.deepEqual([p.read.file, p.read.line], [sp.file, sp.line], name);
    // the row's words stand on the setting's own line, and that line of the plan holds the figures
    assert.ok(p.plan.some((s) => s.file === sp.file && s.line === sp.line), name);
    const planLine = recordText(sp.file).split('\n')[sp.line - 1];
    assert.ok(planLine.includes('`' + of + '`'), name);
    assert.ok(numbersOf(planLine).includes(e.value), `${name}: ${e.value} is not on ${sp.file} line ${sp.line}`);
    assert.equal(e.number, Number(e.value));
    assert.equal(e.unit, settings[of].unit ?? null);
    // the plan's value: the record of the override where a row changed the setting, the setting's own figures where none did
    assert.equal(p.read.overridden, Boolean(sp.overridden));
    assert.equal(e.value, sp.overridden ? sp.overridden.plan_value : settings[of].raw);
    // no figure stands in the row's value cell
    const cells = whereText.split('\n')[p.line - 1].split('\t');
    assert.ok(!/\d/.test(cells[1]), name);
    // with no row of the overrides on the setting, the pick is the setting's own number; with one, it stays the plan's
    const plain = run((a) => { delete a.record.provenance[of].overridden; a.record.settings[of].raw = e.value; a.record.settings[of].value = e.number; });
    assert.deepEqual(plain.value.values[name], e);
    assert.equal(plain.provenance.values[name].read.overridden, false);
    const changed = run((a) => { a.record.provenance[of].overridden = { plan_value: e.value, new_value: '7' }; a.record.settings[of].raw = '7'; a.record.settings[of].value = 7; });
    assert.deepEqual(changed.value.values[name], e);
    assert.equal(changed.provenance.values[name].read.overridden, true);
    // the stops
    const row = whereText.split('\n')[p.line - 1], put = (cell) => (a) => { const c = row.split('\t'); c[1] = cell; a.where = whereText.replace(row, c.join('\t')); };
    fails((a) => { delete a.record.settings[of]; }, /the settings hold no /);
    fails((a) => { a.record.settings[of].kind = 'word'; }, /is no number/);
    fails((a) => { a.record.provenance[of].overridden = { new_value: '7' }; }, /holds no plan_value/);
    fails((a) => { delete a.record.provenance[of].overridden; a.record.settings[of].raw = 'a tenth'; }, /is not one plain number/);
    fails((a) => { a.record.provenance[of].line += 1; }, /none of the words .* stands on the line of /);
    fails(put('=the plan'), /is no read known here/);
    fails(put('=plan value of '), /is no read known here/);
    fails(put('=plan value of no_such_setting'), /the settings hold no no_such_setting/);
  }
  console.log(`picks: ${view.order.length} (${lent.length} a number the plan lends: ${lent.map((n) => `${n} = ${view.values[n].value} ${view.values[n].unit ?? ''}, the plan's value of ${view.values[n].planValueOf}`).join('; ')})`);
});

test('picks: a number laid by an order is the figures of its own row, one plain number above 0; the reader stops by name', () => {
  const laid = view.order.filter((n) => prov.values[n].laid);
  assert.ok(laid.length > 0);
  for (const name of laid) {
    const e = view.values[name], p = prov.values[name];
    const row = whereText.split('\n')[p.line - 1], cells = row.split('\t');
    assert.equal(cells[1], e.value);
    assert.match(e.value, /^\d+(?:\.\d+)?$/);
    assert.equal(e.number, Number(e.value));
    assert.ok(e.number > 0);
    assert.equal(e.unit, null);
    assert.ok(!('planValueOf' in e) && !p.read, name);
    assert.ok(p.laid.how);
    const put = (cell) => (a) => { const c = row.split('\t'); c[1] = cell; a.where = whereText.replace(row, c.join('\t')); };
    // a figure with a letter, a sign or a second full stop beside it is no word and no number
    for (const cell of [`${e.value}x`, `-${e.value}`, `+${e.value}`, `${e.value}.`, `.${e.value}`, `${e.value} times`, `about ${e.value}`]) fails(put(cell), /holds a figure and is no one plain number/);
    fails(put(e.value.replace(/[1-9]/g, '0')), /is not above 0/);
    // under a colour's name the figures are no colour
    // (a unit's capital stands only at a name's end, so the colour's name is made of the name without it)
    fails((a) => { a.where = whereText.replace(row, [`${name.replace(/_[A-Z]+$/, '')}_rgb`, ...cells.slice(1)].join('\t')); }, /is named as a colour and .* is no colour/);
    if (/_[A-Z]+$/.test(name)) fails((a) => { a.where = whereText.replace(row, [`${name}_rgb`, ...cells.slice(1)].join('\t')); }, /is no name/);
    // the words of the plan it completes must stand, as for every pick
    const served = p.plan[0];
    fails((a) => { const l = a.plan.get(served.file).lines; l[served.line - 1] = l[served.line - 1].replace(served.words, ''); }, /stand on 0 lines/);
    // another plain number on the row is that number
    const other = String(e.number + 1);
    assert.equal(run(put(other)).value.values[name].number, Number(other));
  }
  // a word with no figure stays a word
  const word = view.order.find((n) => !prov.values[n].read && !prov.values[n].laid && !/\d/.test(view.values[n].value));
  assert.ok(word && !('number' in view.values[word]));
  console.log(`picks: ${laid.length} a number laid by an order: ${laid.map((n) => `${n} = ${view.values[n].value}`).join('; ')}`);
});

// The giants' painter's ask of Dec 6, 2026, 3:59 PM MT, by the lead's ruling of 3:56 PM ("ask the data builder for
// the one row with that figure; the rules read the row"): a measure in lengths is named as the plan names its own
// (a capital letter of a unit at the name's end, as the settings of the data bear it).
test('picks: a name is written as the plan writes a setting\'s name, with a unit\'s capital letter at its end where it has one; the reader stops by name on another', () => {
  // the ends the settings' own names bear in capitals with that unit written in their value
  const ends = [...new Set(Object.entries(settings).map(([k, v]) => [/_([A-Z]+)$/.exec(k)?.[1], v.unitInValue]).filter(([e, u]) => e && e === u).map(([e]) => e))];
  assert.ok(ends.length > 0);
  const laid = view.order.filter((n) => prov.values[n].laid);
  assert.ok(laid.length > 0);
  const row = whereText.split('\n')[prov.values[laid[0]].line - 1], cells = row.split('\t');
  const named = (name) => (a) => { a.where = whereText.replace(row, [name, ...cells.slice(1)].join('\t')); };
  for (const end of ends) {
    const name = `${cells[0]}_x.y_${end}`;
    assert.equal(run(named(name)).value.values[name].number, Number(cells[1]), name);
  }
  for (const name of [`${ends[0]}${cells[0]}`, `${cells[0]} x`, `${cells[0]}-x`, `_${cells[0]}`, `.${cells[0]}`, `1${cells[0]}`]) fails(named(name), /is no name/);
  // the made picks: a name that ends as a setting in a unit ends is a number
  const inUnit = view.order.filter((n) => ends.some((e) => n.endsWith(`_${e}`)));
  assert.ok(inUnit.length > 0, 'a pick named in a unit');
  for (const n of inUnit) assert.equal(typeof view.values[n].number, 'number', n);
  console.log(`picks: ${inUnit.length} named in a unit as the plan names a setting: ${inUnit.map((n) => `${n} = ${view.values[n].value}`).join('; ')}`);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('picks: a row with any one cell empty is no row; of the words a read names, one on the setting\'s line is enough', () => {
  const header = rows[0].split('\t');
  // each cell empty in turn, the others full: the reader names the row, not what the empty cell would break later
  for (let i = 0; i < header.length; i++) {
    const cells = rows[1].split('\t');
    cells[i] = '';
    fails((a) => { a.where = [rows[0], cells.join('\t')].join('\n') + '\n'; }, /:2: a row needs /);
  }
  // a read that names two places of the plan, one of them the setting's own line: it stands, and both are served
  const name = view.order.find((n) => prov.values[n].read);
  assert.ok(name, 'a pick that reads the plan\'s value');
  const p = prov.values[name], row = whereText.split('\n')[p.line - 1], cells = row.split('\t');
  const lines = recordText(p.plan[0].file).split('\n');
  const other = lines.findIndex((l, i) => l.trim() !== '' && !l.includes('\t') && !l.includes(' || ') && i + 1 !== p.read.line && lines.filter((x) => x.includes(l)).length === 1);
  assert.ok(other >= 0, 'another line of the plan\'s file that stands once');
  for (const words of [[cells[3], lines[other]], [lines[other], cells[3]]]) {
    const r = run((a) => { a.where = whereText.replace(row, [...cells.slice(0, 3), words.join(' || '), ...cells.slice(4)].join('\t')); });
    assert.deepEqual(r.value.values[name], view.values[name]);
    assert.deepEqual(r.provenance.values[name].plan.map((s) => s.line).sort(), [...new Set([...p.plan.map((s) => s.line), other + 1])].sort());
  }
  // and none of them on it stops the read by name
  fails((a) => { a.where = whereText.replace(row, [...cells.slice(0, 3), lines[other], ...cells.slice(4)].join('\t')); }, /none of the words .* stands on the line of /);
});
