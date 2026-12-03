// The per-land factors by all the lands (views.landMults): the view against the plan's sentence, table and
// rows, read here again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readLandMults, LandMultError } from '../lib/landmults.mjs';

const view = loadData('views.json').landMults, prov = loadData('provenance/views.json').landMults;
const settings = loadData('settings.json'), settingsProv = loadData('provenance/settings.json');
const lands = loadData('levels.json').lands.length;
const lines = recordText(prov.file).split('\n');
const run = (change = {}, landCount = lands) => readLandMults(new Map([[prov.file, { lines: lines.map((l, i) => change[i + 1] ?? l) }]]), settings, settingsProv, landCount);
const clone = (v) => JSON.parse(JSON.stringify(v));
const fails = (change, words, landCount) => assert.throws(() => run(change, landCount), (e) => e instanceof LandMultError && words.test(e.message), String(words));

test('land factors: the view is what the reader makes of the plan; a land with a column has the column, an earlier land the sentence or the row\'s own exception', () => {
  const r = run();
  assert.deepEqual(clone(r.value), view);
  assert.deepEqual(clone({ ...r.provenance, counts: r.counts }), prov);
  const sentence = lines[prov.line - 1];
  assert.ok(sentence.includes(`Lands ${view.earlyLands.from} to ${view.earlyLands.to} are ${view.earlyLands.value} in every row`));
  assert.equal(view.lands.length, lands);
  assert.ok(view.order.length > 0);
  let excepted = 0;
  for (const name of view.order) {
    const m = view.mults[name], p = settingsProv[name], row = lines[p.line - 1];
    assert.equal(p.tableLine, prov.tableLine, name);
    assert.ok(row.includes('`' + name + '`'), name);
    assert.equal(m.byLand.length, lands, name);
    view.lands.forEach((land, i) => {
      const column = settings[name].value[`Land ${land}`];
      if (column !== undefined) { assert.equal(m.byLand[i], column, `${name} land ${land}`); assert.ok(row.includes(`| ${settings[name].raw[`Land ${land}`]} |`), `${name} land ${land}`); return; }
      assert.ok(land >= view.earlyLands.from && land <= view.earlyLands.to, `${name} land ${land}`);
      const own = new RegExp(`\\(land ${land}: (\\d+(?:\\.\\d+)?), LR\\d+\\)`).exec(row);
      if (own) { assert.equal(m.byLand[i], Number(own[1]), `${name} land ${land}`); assert.equal(m.excepted[land], Number(own[1])); excepted++; }
      else { assert.equal(m.byLand[i], view.earlyLands.value, `${name} land ${land}`); assert.equal(m.excepted[land], undefined); }
    });
  }
  assert.equal(excepted, prov.counts.excepted);
  assert.equal(view.order.length, prov.counts.mults);
});

test('land factors: a sentence or a row that no longer reads so stops the read by name', () => {
  const sentence = lines[prov.line - 1];
  fails({ [prov.line]: sentence.replace(' in every row', ' in each row') }, /0 lines of the plan say/);
  fails({ [prov.line]: sentence.replace(/Lands (\d+) to (\d+) are/, (_, a, b) => `Lands ${Number(a) + 1} to ${b} are`) }, /is not a run of the first lands/);
  fails({}, /has no column for land/, lands + 1);
  const withOwn = view.order.find((n) => Object.keys(view.mults[n].excepted).length > 0);
  if (withOwn) {
    const line = settingsProv[withOwn].line, land = Object.keys(view.mults[withOwn].excepted)[0];
    fails({ [line]: lines[line - 1].replace(`(land ${land}:`, `(land ${lands}:`) }, /which is not one of lands/);
  }
});
