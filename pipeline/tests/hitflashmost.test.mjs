// The most times one body begins a flash in a second, by the word of the player's flashing
// (views.hitFlashMostPerS): the view against the plan's own lines, and the reader stopping by name. No number
// and no word of the game is typed here: the words come from the setting's own row, the numbers from the
// plan's lines the where table names.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readHitFlashMost, HitFlashMostError } from '../lib/hitflashmost.mjs';

const views = loadData('views.json'), provAll = loadData('provenance/views.json');
const settings = loadData('settings.json'), settingsProv = loadData('provenance/settings.json');
const view = views.hitFlashMostPerS, prov = provAll.hitFlashMostPerS;
const wherePath = 'pipeline/hit-flash-most.where.tsv';
const whereText = fs.existsSync(path.join(ROOT, wherePath)) ? fs.readFileSync(path.join(ROOT, wherePath), 'utf8') : '';
const linesOf = (file) => recordText(file).split('\n');
const run = (change = (a) => a) => {
  const a = change({ where: whereText, settings, settingsProv, prose: views.prose, proseProv: provAll.prose.values, linesOf });
  return readHitFlashMost({ path: wherePath, text: a.where }, a.settings, a.settingsProv, a.prose, a.proseProv, a.linesOf);
};
const stops = (change, re) => assert.throws(() => run(change), (e) => e instanceof HitFlashMostError && re.test(e.message), String(re));
const whereRows = () => whereText.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
const editRow = (what, f) => (a) => ({ ...a, where: a.where.split('\n').map((l) => (l.split('\t')[0] === what ? f(l.split('\t')).join('\t') : l)).join('\n') });

test('hitFlashMostPerS: the made view is the reader\'s over the plan; every word is a word of the setting\'s own row and every number stands on the plan\'s line it names', () => {
  assert.ok(view && prov, 'the data holds no view hitFlashMostPerS');
  const r = run();
  assert.deepEqual(view, r.value);
  assert.deepEqual(prov, r.provenance);
  const sp = settingsProv[view.ofSetting];
  assert.equal(settings[view.ofSetting].kind, 'word');
  const row = linesOf(sp.file)[sp.line - 1];
  assert.ok(view.order.length > 1);
  assert.deepEqual(Object.keys(view.perS).sort(), [...view.order].sort());
  assert.ok(view.order.includes(settings[view.ofSetting].value));
  let numbers = 0, none = 0;
  for (const word of view.order) {
    assert.ok(row.includes('`' + word + '`'), word);
    const p = prov.words[word], line = linesOf(p.file)[p.line - 1];
    if (p.prose) {
      // the number is the one figure the plan's words of that name hold, on the line named
      assert.equal(view.perS[word], views.prose[p.prose].value, word);
      assert.ok(line.includes(provAll.prose.values[p.prose].words), word);
      assert.ok(provAll.prose.values[p.prose].words.includes(String(view.perS[word])), word);
      numbers++;
    } else {
      // none: the plan's words for that word of the setting, on a line of the setting's own
      assert.equal(view.perS[word], 0, word);
      assert.ok(line.includes('`' + word + '` ' + p.words), word);
      none++;
    }
  }
  assert.ok(numbers > 0 && none > 0);
  assert.deepEqual(r.counts, { words: view.order.length, numbers, none });
});

test('hitFlashMostPerS: the reader stops by name', () => {
  assert.ok(whereText, `${wherePath} is not there`);
  const words = whereRows().filter((c) => c[0] !== 'setting');
  const aNumber = words.find((c) => c[1] === 'number'), aNone = words.find((c) => c[1] === 'none');
  stops((a) => ({ ...a, where: a.where.replace(/^[^\n]*/, 'what\thow\tof') }), /the header must be/);
  stops((a) => ({ ...a, where: a.where.split('\n').filter((l) => l.split('\t')[0] !== 'setting').join('\n') }), /rows of "setting"; one is needed/);
  stops(editRow('setting', (c) => [c[0], c[1], 'a_setting_the_plan_does_not_hold', c[3]]), /is no setting of the data that holds a word/);
  // a word the setting's row does not name, a word of the row with no row here, a word twice
  stops(editRow(aNumber[0], (c) => ['a_word', ...c.slice(1)]), /is no word of the setting/);
  stops((a) => ({ ...a, where: a.where.split('\n').filter((l) => l.split('\t')[0] !== aNumber[0]).join('\n') }), /has no row/);
  stops((a) => ({ ...a, where: a.where + aNumber.join('\t') + '\n' }), /stands twice/);
  stops(editRow(aNumber[0], (c) => [c[0], 'a guess', c[2], c[3]]), /is none of/);
  stops(editRow(aNumber[0], (c) => [c[0], c[1], c[2], '']), /a row needs/);
  // a number: the plan's words of that name are gone, or hold no one number
  stops(editRow(aNumber[0], (c) => [c[0], c[1], 'a_name_no_words_of_the_plan_have', c[3]]), /no number of the plan's words has the name/);
  stops((a) => ({ ...a, prose: { ...a.prose, [aNumber[2]]: { ...a.prose[aNumber[2]], value: undefined, values: [1, 2] } } }), /holds no one number/);
  stops((a) => ({ ...a, prose: { ...a.prose, [aNumber[2]]: { ...a.prose[aNumber[2]], value: -1 } } }), /is under 0/);
  // none: the plan no longer says so of that word on a line of the setting, or the words hold a figure
  const p = prov.words[aNone[0]];
  stops((a) => ({ ...a, linesOf: (f) => linesOf(f).map((l, i) => (f === p.file && i === p.line - 1 ? l.replace(aNone[2], 'a change') : l)) }), /no longer says/);
  stops(editRow(aNone[0], (c) => [c[0], c[1], c[2] + ' 3', c[3]]), /hold a figure/);
});
