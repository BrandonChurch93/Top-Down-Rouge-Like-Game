// What a stat tag of a relic's card is filled with (views.relicTagFills): the view is what the reader makes of
// the plan's lines, the text and the settings, and the reader stops by name when a cell no longer reads so.
// No number and no word of the game is typed here: every fault is made from the plan's own text and the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readRelicTagFills, RelicTagFillsError, COLUMN, HOW } from '../lib/relictagfills.mjs';

const views = loadData('views.json'), view = views.relicTagFills, prov = loadData('provenance/views.json').relicTagFills;
const cardLines = views.relicCardLines, strings = loadData('text.json').strings, textProv = loadData('provenance/text.json'), settings = loadData('settings.json');
const planLines = recordText(prov.file).split('\n');
const copy = (v) => JSON.parse(JSON.stringify(v));
const made = (o = {}) => readRelicTagFills(o.cardLines ?? cardLines, o.strings ?? strings, o.textProv ?? textProv, o.lines ?? planLines, o.settings ?? settings);
const stops = (o, re) => assert.throws(() => made(o), (e) => e instanceof RelicTagFillsError && re.test(e.message));
const lineOf = (key) => prov.tags[key].line;
const cellsOfLine = (line) => line.split('|').slice(1, -1).map((c) => c.trim());
const withLine = (n, f) => planLines.map((l, i) => (i === n - 1 ? f(l) : l));
/** The plan with the cell of a tag changed, and the text's own record of the cell changed with it. */
const withCell = (key, f) => {
  const raw = view.tags[key].raw, to = f(raw), p = copy(textProv);
  assert.notEqual(to, raw, `the change of ${key} changes its cell`);
  p[key].fills = to;
  return { lines: withLine(lineOf(key), (l) => { assert.ok(l.includes(raw)); return l.replace(raw, to); }), textProv: p };
};
const keys = Object.keys(view.tags);
const stepKey = keys.find((k) => view.tags[k].how === HOW.step && view.tags[k].steps.every((s) => s !== 0));
const ranked = keys.find((k) => view.tags[k].how === HOW.step && view.tags[k].steps.some((s) => s === 0));
const second = keys.find((k) => view.tags[k].how === HOW.step && view.tags[k].part > 0);
const changeKey = keys.find((k) => view.tags[k].how === HOW.change);
const namedKey = keys.find((k) => view.tags[k].how === HOW.named);

test('relic tag fills: the view is what the reader makes; each of the three ways of a cell is held, and a setting of several values', () => {
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  assert.equal(prov.column, COLUMN);
  for (const k of [stepKey, ranked, second, changeKey, namedKey]) assert.ok(k, 'the plan holds a tag of each way');
  assert.deepEqual(keys.slice().sort(), cardLines.order.flatMap((id) => cardLines.relics[id].lines).sort());
  // the figure is the cell's: with the setting's values doubled and the cell's figure doubled, the steps double
  const s = copy(settings), name = view.tags[stepKey].setting;
  assert.ok(keys.filter((k) => view.tags[k].setting === name).length === 1, 'the setting of the first step tag fills one tag');
  for (const c of Object.keys(s[name].raw)) s[name].raw[c] = String(Number(s[name].raw[c]) * 2);
  const figure = view.tags[stepKey].steps[0];
  const twice = made({ settings: s, ...withCell(stepKey, (c) => c.replace(`= ${figure} `, `= ${figure * 2} `)) }).value.tags[stepKey];
  assert.deepEqual(twice.steps, view.tags[stepKey].steps.map((v) => v * 2));
  // the ranks are the cell's: the tag of some ranks, said of every rank, fits no part
  stops(withCell(ranked, (c) => c.replace(/ at ranks [^a]*and \d+/, '')), /0 parts of .* step as the cell says/);
});

test('relic tag fills: the reader stops by name when a cell, its table, the text or a setting no longer reads so', () => {
  // the key's place
  { const p = copy(textProv); delete p[stepKey].line; stops({ textProv: p }, /has no plan file and line/); }
  { const p = copy(textProv); p[stepKey].file = `${p[stepKey].file}.x`; stops({ textProv: p }, /stand in two files/); }
  // the table: the column gone or twice, a row cut from its header, a line that opens with another key
  stops({ lines: withLine(prov.line, (l) => l.replace(`| ${COLUMN} |`, `| ${COLUMN} now |`)) }, /holds no column/);
  stops({ lines: withLine(prov.line, (l) => l.replace(`| ${COLUMN} |`, `| ${COLUMN} | ${COLUMN} |`)) }, /holds more than one column/);
  stops({ lines: withLine(lineOf(changeKey), (l) => `\n${l}`) }, /holds no column|stand in two tables/);
  // a second table with its own header and column, under the first
  {
    const at = lineOf(changeKey), added = ['', planLines[prov.line - 1], planLines[prov.line]];
    const lines = [...planLines.slice(0, at - 1), ...added, ...planLines.slice(at - 1)], p = copy(textProv);
    for (const k of keys) if (lineOf(k) >= at) p[k].line += added.length;
    stops({ lines, textProv: p }, /stand in two tables/);
  }
  stops({ lines: withLine(lineOf(stepKey), (l) => l.replace(`\`${stepKey}\``, `\`${stepKey}x\``)) }, /does not open with the key/);
  // the text's own record of the cell differs from the line
  { const p = copy(textProv); p[stepKey].fills = `${p[stepKey].fills} now`; stops({ textProv: p }, /the two differ/); }
  // no string
  { const t = copy(strings); delete t[stepKey]; stops({ strings: t }, /holds no string/); }
  // a cell of another shape
  stops(withCell(stepKey, (c) => c.replace(' step, ', ' steps, ')), /it is none of/);
  stops(withCell(stepKey, (c) => c.replace(' at start values', '')), /it is none of/);
  stops(withCell(changeKey, (c) => c.replace('(new / old - 1)', '(new / old)')), /it is none of/);
  stops(withCell(namedKey, (c) => `${c} and more`), /it is none of/);
  // a setting the data does not hold
  stops(withCell(stepKey, (c) => c.replace(`\`${view.tags[stepKey].setting}\``, `\`${view.tags[stepKey].setting}_x\``)), /holds no setting/);
  // the blank
  stops(withCell(stepKey, (c) => c.replace(`, ${view.tags[stepKey].blank} = `, `, ${view.tags[stepKey].blank}x = `)), /the cell fills the blank/);
  { const t = copy(strings); t[namedKey] = `${t[namedKey]} ${strings[stepKey]}`; stops({ strings: t }, /names a setting alone and the string/); }
  { const t = copy(strings); t[stepKey] = strings[namedKey]; stops({ strings: t }, /holds no blank/); }
  // a step of a setting that is no value a rank; ranks of unequal counts; a rank it does not hold
  stops(withCell(stepKey, (c) => c.replace(`\`${view.tags[stepKey].setting}\``, `\`${view.tags[changeKey].setting}\``)), /is no value a rank/);
  { const s = copy(settings), n = view.tags[second].setting, c = Object.keys(s[n].raw)[0]; s[n].raw[c] = s[n].raw[c].split('/')[0]; stops({ settings: s }, /do not hold the same count of values/); }
  stops(withCell(ranked, (c) => c.replace(/and \d+ at start/, `and ${view.ranks + 1} at start`)), /names a rank .* does not hold/);
  // no part steps as the cell says; two do
  stops(withCell(stepKey, (c) => c.replace(` = ${view.tags[stepKey].steps[0]} `, ` = ${view.tags[stepKey].steps[0] + 1} `)), /0 parts of .* step as the cell says/);
  {
    // the first tag of a setting of several values, by the plan's rows: with every part of the setting made its part, two fit
    const n = view.tags[second].setting, firstOf = keys.filter((k) => view.tags[k].setting === n).sort((x, y) => lineOf(x) - lineOf(y))[0], at = view.tags[firstOf].part;
    const s = copy(settings);
    for (const c of Object.keys(s[n].raw)) { const p = s[n].raw[c].split('/').map((x) => x.trim()); assert.equal(p.length, 2); s[n].raw[c] = p.map(() => p[at]).join(' / '); }
    stops({ settings: s }, /2 parts of .* step as the cell says/);
  }
  // a setting whose kind is another, though its values read as the kind asked would
  { const s = copy(settings), n = view.tags[stepKey].setting; s[n].kind = settings[view.tags[changeKey].setting].kind; stops({ settings: s }, /is no value a rank/); }
  { const s = copy(settings), n = view.tags[changeKey].setting; s[n].kind = settings[view.tags[stepKey].setting].kind; stops({ settings: s }, /is no list of numbers/); }
  // a change of a setting that is no list; a rank twice; a rank with no change; figures the list does not give
  stops(withCell(changeKey, (c) => c.replace(`\`${view.tags[changeKey].setting}\``, `\`${view.tags[stepKey].setting}\``)), /is no list of numbers/);
  stops(withCell(changeKey, (c) => c.replace(/at rank (\d+), (\S+) at rank \d+/, 'at rank $1, $2 at rank $1')), /names one rank twice/);
  stops(withCell(changeKey, (c) => c.replace(/at rank \d+,/, 'at rank 1,')), /holds no change for/);
  stops(withCell(changeKey, (c) => c.replace(/at rank \d+,/, `at rank ${view.ranks + 1},`)), /holds no change for/);
  stops(withCell(changeKey, (c) => c.replace(/= (\d+) at rank/, (_, d) => `= ${Number(d) + 1} at rank`)), /the two differ/);
  { const s = copy(settings), n = view.tags[changeKey].setting; s[n].value = s[n].value.map((v, i) => (i === 0 ? v : v * 2)); stops({ settings: s }, /the two differ/); }
  // the ranks of two tags differ
  { const s = copy(settings), n = view.tags[changeKey].setting; s[n].value = [...s[n].value, s[n].value.at(-1)]; stops({ settings: s }, /ranks, the tags before it/); }
  // no tag line at all
  stops({ cardLines: { order: [], relics: {} } }, /have no tag line/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('relic tag fills: a key at line 0, the column as the first of its table, a step setting with no ranks, a change setting that is no list or holds one entry that is no number stop the read by name; a change at the last rank and values written with no figure before the point are read', () => {
  { const p = copy(textProv); p[stepKey].line = 0; stops({ textProv: p }, /has no plan file and line$/); }
  // the column as the first cell of the header is a column (the cell it then reads is the key's own, not the text's record)
  const first = cellsOfLine(planLines[prov.line - 1])[0];
  stops({ lines: withLine(prov.line, (l) => l.replace(`| ${COLUMN} |`, `| ${COLUMN} now |`).replace(`| ${first} |`, `| ${COLUMN} |`)) }, /the two differ$/);
  stops({ lines: withLine(prov.line, (l) => l.replace(`| ${first} |`, `| ${COLUMN} |`)) }, /holds more than one column/);
  // a step: the setting's ranks gone, or one string in their place
  { const s = copy(settings), n = view.tags[stepKey].setting; s[n].raw = null; stops({ settings: s }, /is no value a rank/); }
  { const s = copy(settings), n = view.tags[stepKey].setting; s[n].raw = String(Object.values(s[n].raw)[0]); stops({ settings: s }, /is no value a rank/); }
  // a change: the setting's value no list, or a list with one entry that is no number
  { const s = copy(settings), n = view.tags[changeKey].setting; s[n].value = s[n].value[0]; stops({ settings: s }, /is no list of numbers/); }
  { const s = copy(settings), n = view.tags[changeKey].setting; s[n].value[0] = String(s[n].value[0]); stops({ settings: s }, /is no list of numbers/); }
  // a change at the last rank alone: the list level but for its last entry, which rises as the plan's own change does
  {
    const s = copy(settings), n = view.tags[changeKey].setting, list = settings[n].value, at = view.tags[changeKey].steps.findIndex((v) => v !== 0), figure = view.tags[changeKey].steps[at];
    s[n].value = list.map((_, i) => (i === list.length - 1 ? list[at] : list[at - 1]));
    const last = made({ settings: s, ...withCell(changeKey, (c) => c.replace(/= .* \(`/, () => `= ${figure} at rank ${list.length} (\``)) }).value.tags[changeKey];
    assert.deepEqual(last.steps, list.map((_, i) => (i === list.length - 1 ? figure : 0)));
  }
  // values under one, written with no figure before the point
  {
    const s = copy(settings), n = view.tags[stepKey].setting, columns = Object.keys(s[n].raw), figure = view.tags[stepKey].steps[0];
    const scale = 10 ** String(Math.ceil(figure * columns.length)).length;
    columns.forEach((c, i) => { s[n].raw[c] = String(((i + 1) * figure) / scale).replace(/^0\./, '.'); });
    assert.ok(columns.every((c) => s[n].raw[c].startsWith('.')), 'every value opens with the point');
    const small = made({ settings: s, ...withCell(stepKey, (c) => c.replace(`= ${figure} `, `= ${figure / scale} `)) }).value.tags[stepKey];
    assert.deepEqual(small.steps, view.tags[stepKey].steps.map(() => figure / scale));
  }
});
