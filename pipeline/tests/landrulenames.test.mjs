// The text key of the name of a land's rule, by land (views.landRuleNames): against the row of the plan's table
// of blanks it is read from, read here again, and stopping by name when the row no longer reads so. No name and
// no number of the game is typed here: every expected one is read from the plan's text or the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readLandRuleNames, LandRuleNameError } from '../lib/landrulenames.mjs';

const view = loadData('views.json').landRuleNames, prov = loadData('provenance/views.json').landRuleNames;
const text = loadData('text.json'), textProv = loadData('provenance/text.json');
const lands = loadData('levels.json').lands.map((l) => ({ code: l.code, number: l.number }));
const blanks = (over = {}) => Object.keys(text.placeholders).map((name) => {
  const p = textProv[`{${name}}`];
  return { name, file: p.file, line: p.line, filledFrom: Object.hasOwn(over, name) ? over[name] : p.filledFrom };
});
const whereOf = (key) => (Object.hasOwn(textProv, key) ? { file: textProv[key].file, line: textProv[key].line } : undefined);
const made = ({ over, strings = text.strings, of = lands } = {}) => readLandRuleNames(blanks(over), strings, whereOf, of);
const fails = (opt, re) => assert.throws(() => made(opt), (e) => e instanceof LandRuleNameError && re.test(e.message), String(re));

test('land rule names: the view is what the reader makes of the plan; the blank stands on its row of the table of blanks, whose cell gives the run of keys in code marks', () => {
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  const line = recordText(prov.file).split('\n')[prov.line - 1];
  assert.ok(line.startsWith(`| \`{${view.blank}}\` |`), line);
  assert.ok(line.includes(view.run), 'the run of keys, as written');
  assert.equal(prov.words, view.run);
  assert.ok(prov.how);
  assert.ok(view.order.length > 1);
  assert.deepEqual(Object.keys(view.byLand).sort(), [...view.order].sort());
  // the first and the last key of the run are the ones the cell writes: the first whole, the last by its end
  const marked = [...view.run.matchAll(/`([^`]+)`/g)].map((x) => x[1]);
  assert.equal(marked.length, 2);
  assert.equal(view.byLand[view.order[0]].key, marked[0]);
  assert.ok(view.byLand[view.order.at(-1)].key.endsWith(marked[1]));
  console.log(`land rule names: {${view.blank}} by ${view.order.length} lands (${view.order[0]} to ${view.order.at(-1)}), none for ${view.without.join(', ') || 'no land'} (${prov.file} line ${prov.line})`);
});

test('land rule names: every land of the data has its key or is told as without one; a key ends in its land\'s code, is a string of the text and stands on its own line', () => {
  assert.deepEqual([...view.order, ...view.without].sort(), lands.map((l) => l.code).sort());
  for (const code of view.order) {
    const e = view.byLand[code], land = lands.find((l) => l.code === code);
    assert.equal(e.land, code);
    assert.equal(e.number, land.number);
    assert.ok(e.key.toUpperCase().endsWith(`_${code}`), e.key);
    assert.ok(Object.hasOwn(text.strings, e.key), e.key);
    assert.deepEqual(prov.keys[code], whereOf(e.key));
    assert.ok(recordText(prov.keys[code].file).split('\n')[prov.keys[code].line - 1].includes(`\`${e.key}\``), e.key);
  }
  // the lands of the run stand in the data's order, with no land left out between its ends
  const numbers = view.order.map((c) => view.byLand[c].number);
  assert.deepEqual(numbers, numbers.map((_, i) => numbers[0] + i));
});

test('land rule names: a row that no longer gives a run of keys, a second row that gives one, a key the text does not hold or a land the plan does not hold stops the build by name', () => {
  const first = view.byLand[view.order[0]], last = view.byLand[view.order.at(-1)];
  const other = Object.keys(text.placeholders).find((n) => n !== view.blank && textProv[`{${n}}`].line !== prov.line);
  fails({ over: { [view.blank]: 'A name of a land rule' } }, /no row of the table of blanks gives a run of keys/);
  fails({ over: { [other]: view.run } }, /2 rows of the table of blanks give a run of keys/);
  // the run's own words: the first key no longer ends as the last does
  fails({ over: { [view.blank]: view.run.replace(first.key, first.key.replace(/_[a-z]+(\d+)$/, (_, n) => n)) } }, /does not end as the last/);
  // a land more than the plan holds
  fails({ over: { [view.blank]: view.run.replace(/(\d+)`$/, () => `${last.number + 1}\``) } }, /the plan holds no land/);
  // the run from its end to its start
  fails({ over: { [view.blank]: view.run.replace(/(\d+)`$/, () => `${first.number - 1}\``) } }, /runs from .* down to/);
  // a key of the run that the text does not hold
  const { [last.key]: _gone, ...rest } = text.strings;
  fails({ strings: rest }, /the text holds no string/);
  // a land whose number is not the one its code ends in
  fails({ of: lands.map((l) => (l.code === first.land ? { ...l, number: l.number + 100 } : l)) }, /is the land number/);
});
