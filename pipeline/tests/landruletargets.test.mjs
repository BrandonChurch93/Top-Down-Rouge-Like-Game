// The targets of the land rules (views.landRuleTargets): each against the plan's own table and sentences, read
// here again, and each stopping by name when a line no longer reads so. No number and no name of the game is
// typed here: every expected one is read from the plan's text or the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText, numbersIn } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readLandRuleTargets, LandRuleTargetError, HEADING } from '../lib/landruletargets.mjs';

const views = loadData('views.json'), prov = loadData('provenance/views.json').landRuleTargets;
const settings = loadData('settings.json');
const text = recordText(prov.file), lines = text.split('\n');
const made = (t = text, s = settings) => readLandRuleTargets({ file: prov.file, ...parseMd(t) }, s);
const fails = (t, re, s) => assert.throws(() => made(t, s), (e) => e instanceof LandRuleTargetError && re.test(e.message), String(re));
/** The plan's text with one line changed. */
const withLine = (n, f) => lines.map((l, i) => (i === n - 1 ? f(l) : l)).join('\n');

test('land rule targets: the view is what the reader makes of the plan; every rule stands on its row of the table under the heading, whose cells hold its numbers and name its cap', () => {
  const view = views.landRuleTargets, m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  assert.equal(lines[prov.headingLine - 1].replace(/^#+ /, ''), HEADING);
  assert.ok(view.order.length > 0);
  assert.deepEqual(Object.keys(view.rules).sort(), [...view.order].sort());
  for (const rule of view.order) {
    const t = view.rules[rule], cells = lines[prov.rules[rule].line - 1].split('|').map((c) => c.trim()).slice(1, -1);
    assert.equal(cells[0], rule);
    // the cap is the setting the cell names, at the cell's number
    assert.ok(cells[1].includes(`\`${t.cap}\``), rule);
    assert.deepEqual(numbersIn(cells[1].split('=')[1]), [settings[t.cap].value], rule);
    // every number of the two cells is in the view, in the cell's order, and no other
    assert.deepEqual(t.shares.flatMap((s) => [s.min, s.max]), numbersIn(cells[2]), rule);
    assert.deepEqual(t.starts.flatMap((s) => [s.min, s.max]), numbersIn(cells[3]), rule);
    for (const s of t.shares) { assert.ok(cells[2].includes(s.raw) && s.raw.endsWith(s.of) && s.raw.includes('%'), rule); }
    for (const s of t.starts) { assert.ok(cells[3].includes(s.raw), rule); if (s.of !== null) assert.ok(s.raw.endsWith(s.of), rule); }
  }
  console.log(`land rule targets: ${view.order.length} rules, ${view.order.reduce((n, r) => n + view.rules[r].shares.length, 0)} shares, ${view.order.reduce((n, r) => n + view.rules[r].starts.length, 0)} counts of starts`);
});

test('land rule targets: the levels, the cap of the low levels and the three numbers of the review each stand in their own line of the plan, as written', () => {
  const view = views.landRuleTargets;
  const lv = lines[prov.levelsLine - 1], low = lines[prov.lowLevelsLine - 1], rv = lines[prov.reviewLine - 1];
  assert.ok(lv.includes(view.levels.raw));
  assert.deepEqual(numbersIn(view.levels.raw), [view.levels.from, view.levels.to]);
  // the table's own column says the same levels
  assert.deepEqual(numbersIn(lines[prov.line - 1].split('|')[2]), [view.levels.from, view.levels.to]);
  assert.ok(low.includes(view.lowLevels.raw));
  assert.deepEqual(numbersIn(view.lowLevels.raw), [view.lowLevels.from, view.lowLevels.to]);
  assert.equal(view.lowLevels.to + 1, view.levels.from);
  assert.ok(Number.isInteger(view.lowLevels.cap) && view.lowLevels.cap >= 1);
  const r = view.review;
  for (const part of Object.values(r)) assert.ok(rv.includes(part.raw), part.raw);
  assert.deepEqual(numbersIn(r.acolyteFirstHookShare.raw), [r.acolyteFirstHookShare.min, r.acolyteFirstHookShare.max]);
  assert.deepEqual(numbersIn(r.droughtS.raw), [r.droughtS.value]);
  assert.deepEqual(numbersIn(r.sampleLevels.raw), r.sampleLevels.levels);
  assert.ok(prov.reviewLine > prov.line && prov.levelsLine > prov.headingLine && prov.levelsLine < prov.line);
});

test('land rule targets: a heading, a column, a cell or a sentence that no longer reads so stops the build by name, and so does a cap that differs from its setting', () => {
  const view = views.landRuleTargets, first = view.order[0], row = prov.rules[first].line, t = view.rules[first];
  const cell = (n, at, f) => withLine(n, (l) => { const c = l.split('|'); c[at] = f(c[at]); return c.join('|'); });
  fails(withLine(prov.headingLine, (l) => `${l} of other words`), /0 headings read/);
  fails(withLine(prov.line, (l) => l.replace('Target share', 'Share')), /column 3 reads/);
  fails(cell(prov.line, 2, (c) => c.replace(String(view.levels.to), String(view.levels.to + 1))), /the two differ/);
  fails(withLine(prov.levelsLine, (l) => l.replace(view.levels.raw, 'The table gives starting settings.')), /0 lines under .* say "The table gives starting settings for levels/);
  fails(withLine(prov.lowLevelsLine, (l) => l.replace(view.lowLevels.raw, 'The low levels use a small cap')), /0 lines under .* say "Levels <n> to <n> use a cap of/);
  fails(withLine(prov.lowLevelsLine, (l) => l.replace(`to ${view.lowLevels.to} use`, `to ${view.lowLevels.to - 1} use`)), /a level between them has no cap/);
  // the cap: no setting in code marks, a setting the data does not hold, a number other than the setting's
  fails(cell(row, 2, (c) => c.replace(/`/g, '')), /does not read "`<setting>` = <n>"/);
  fails(cell(row, 2, (c) => c.replace(t.cap, `${t.cap}OfOtherWords`)), /the data holds no setting/);
  const moved = JSON.parse(JSON.stringify(settings)); moved[t.cap].value += 1;
  fails(text, /the two differ/, moved);
  // a share written another way would be lost; a count of starts that is no span
  fails(cell(row, 3, (c) => c.replace(' to ', ' or ')), /a share would be lost/);
  fails(cell(row, 3, (c) => `${c}; and 5% more`), /a share would be lost/);
  fails(cell(row, 4, () => ' often '), /does not read "<a> to <b>"/);
  fails(cell(row, 4, (c) => c.replace(String(t.starts[0].max), '0')), /runs from/);
  fails(withLine(row, (l) => `${l}\n${l}`), /stands in two rows/);
  // the review's sentences
  const r = view.review;
  fails(withLine(prov.reviewLine, (l) => l.replace(r.acolyteFirstHookShare.raw, 'crediting the first Hook')), /0 lines under .* say "crediting only that member's first Hook/);
  fails(withLine(prov.reviewLine, (l) => l.replace(r.droughtS.raw, 'long droughts')), /0 lines under .* say "repeated droughts over/);
  fails(withLine(prov.reviewLine, (l) => l.replace(r.sampleLevels.raw, 'full portrait runs')), /0 lines under .* say "full portrait runs on levels/);
  fails(withLine(prov.reviewLine, (l) => l.replace(r.sampleLevels.raw, r.sampleLevels.raw.replace(` and ${r.sampleLevels.levels.at(-1)}`, ` and ${view.levels.to + 1}`))), /lies outside the table's levels/);
  fails(withLine(prov.reviewLine, (l) => `Other words. ${l}`), /0 lines under the table open with/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('land rule targets: the section as the last of its file, a sentence said again outside its lines, a count from a number to itself are read; two tables, a column or a cell too many, a row with no rule, a table with no row and two counts of which one has no words stop the build, each by its own name', () => {
  const view = views.landRuleTargets, first = view.order[0], row = prov.rules[first].line, r = view.review;
  const cell = (n, at, f) => withLine(n, (l) => { const c = l.split('|'); c[at] = f(c[at]); return c.join('|'); });
  // the section as the last of its file, the review its last line
  const after = lines.findIndex((l, i) => i >= prov.headingLine && l.startsWith('#'));
  const tail = lines.slice(0, after < 0 ? lines.length : after);
  while (tail.at(-1).trim() === '') tail.pop();
  assert.equal(tail.length, prov.reviewLine, 'the review is the last line of the section');
  assert.deepEqual(made(tail.join('\n')).value, view);
  // a sentence said once more where it is not looked for: above the heading, and in the line after the review
  assert.deepEqual(made(withLine(prov.headingLine, (l) => `${view.levels.raw}\n${l}`)).value, view);
  assert.deepEqual(made(withLine(prov.headingLine, (l) => `${view.lowLevels.raw}\n${l}`)).value, view);
  assert.deepEqual(made(withLine(prov.reviewLine, (l) => `${l}\n${r.droughtS.raw}`)).value, view);
  // a count of starts from a number to itself
  const level = made(cell(row, 4, (c) => c.replace(/(\d+) to \d+/, (_, a) => `${a} to ${a}`))).value.rules[first].starts[0];
  assert.equal(level.min, level.max);
  assert.equal(level.min, view.rules[first].starts[0].min);
  // the table: a second one, a column more, a row with a cell more, a row with no rule, no row
  const tableLines = lines.slice(prov.line - 1, prov.rules[view.order.at(-1)].line);
  fails(withLine(prov.reviewLine, (l) => `${l}\n\n${tableLines.join('\n')}\n`), /: 2 tables stand under /);
  const wider = lines.map((l, i) => (i >= prov.line - 1 && i < prov.line - 1 + tableLines.length ? `${l}${l.split('|').at(-2)}|` : l)).join('\n');
  fails(wider, new RegExp(`:${prov.line}: the table has ${tableLines[0].split('|').length - 1} columns; ${tableLines[0].split('|').length - 2} are read$`));
  fails(withLine(row, (l) => `${l}${l.split('|').at(-2)}|`), new RegExp(`:${row}: the row has ${tableLines[0].split('|').length - 1} cells`));
  fails(cell(row, 1, () => ' '), new RegExp(`:${row}: the row has `));
  const rowLines = new Set(view.order.map((n) => prov.rules[n].line));
  fails(lines.filter((_, i) => !rowLines.has(i + 1)).join('\n'), /the table under ".*" has no row$/);
  // two counts, one of them with no words of what it counts
  const count = /\d+ to \d+/.exec(lines[row - 1].split('|')[4])[0];
  fails(cell(row, 4, () => ` ${count}; ${count} of these `), /gives 2 counts and one of them without the words of what it counts$/);
  // a column that no longer reads so is named with the words it should read
  const header = lines[prov.line - 1].split('|').map((c) => c.trim());
  fails(cell(prov.line, 3, (c) => `${c.trimEnd()} more `), new RegExp(`column 3 reads "${header[3]} more" and no longer "${header[3]}"$`));
  fails(cell(prov.line, 2, (c) => `${c.trimEnd()} more `), /column 2 reads ".* more" and no longer "[^"]*<n> to <n>"$/);
});
