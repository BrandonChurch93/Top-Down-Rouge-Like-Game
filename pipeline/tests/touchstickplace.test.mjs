// Where the touch stick stands when its place is fixed (views.touchStickPlace): the view against the plan's own
// line, and the reader stopping by name. No number, family or word of the game is typed here: the sentence and
// the names come from the where table, the expected numbers from the plan's line.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readTouchStickPlace, TouchStickPlaceError } from '../lib/touchstickplace.mjs';

const views = loadData('views.json'), provAll = loadData('provenance/views.json');
const settings = loadData('settings.json'), settingsProv = loadData('provenance/settings.json');
const view = views.touchStickPlace, prov = provAll.touchStickPlace;
const wherePath = 'pipeline/touch-stick-place.where.tsv';
const whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const planFile = prov?.file ?? '';
const lines = planFile ? recordText(planFile).split('\n') : [];
const families = views.fieldNumberSizes.families;
const run = (change = (a) => a) => {
  const a = change({ where: whereText, lines: [...lines], families: [...families], settings, settingsProv, sizes: structuredClone(views.touchStickSize) });
  return readTouchStickPlace({ path: wherePath, text: a.where }, { file: planFile, lines: a.lines }, a.families, a.settings, a.settingsProv, a.sizes, provAll.touchStickSize);
};
const stops = (change, re) => assert.throws(() => run(change), (e) => e instanceof TouchStickPlaceError && re.test(e.message), String(re));
const onLine = (f) => (a) => ({ ...a, lines: a.lines.map((l, i) => (i === prov.line - 1 ? f(l) : l)) });
const numbered = () => Object.entries(prov.names).filter(([, n]) => n.mark === '<n>');

test('touchStickPlace: the made view is the reader\'s over the plan; every number, family and word stands in the plan\'s one sentence, on the row of its ruling', () => {
  assert.ok(view && prov, 'the data holds no view touchStickPlace');
  const r = run();
  assert.deepEqual(view, r.value);
  assert.deepEqual(prov, r.provenance);
  const line = lines[prov.line - 1];
  assert.ok(line.startsWith(`| ${view.ruling} |`) && line.includes(view.raw));
  assert.equal(lines.filter((l) => l.includes(view.raw)).length, 1);
  const flat = { ...view, ...Object.fromEntries(view.families.flatMap((f) => Object.entries(view.across[f]).filter(([k]) => k !== 'at').map(([k, v]) => [`${view.across[f].at}.${k}`, v]))) };
  assert.equal(numbered().length, r.counts.numbers);
  for (const [name, n] of numbered()) {
    assert.equal(flat[name], Number(n.raw), name);
    assert.ok(view.raw.includes(`${n.raw} ${view.unit}`), name);
  }
  // the families are the composed rules', each once, in the order of the sentence; the words of a place name them
  assert.equal(new Set(view.families).size, view.families.length);
  assert.deepEqual(Object.keys(view.across).sort(), [...view.families].sort());
  for (const f of view.families) {
    assert.ok(families.includes(f), f);
    assert.ok(prov.names[view.across[f].at].mark === '<families>' && view.raw.includes(prov.names[view.across[f].at].raw), f);
  }
  assert.ok(families.some((f) => !view.families.includes(f)), 'a family with no touch stick is not named');
  // the mode's word is a word of the setting's row, and not the setting's start value
  assert.equal(settings[view.ofSetting].kind, 'word');
  assert.ok(view.raw.startsWith('`' + view.mode + '`'));
  assert.notEqual(settings[view.ofSetting].value, view.mode);
  assert.ok(Object.values(settingsProv[view.ofSetting].columns).some((c) => c.includes('`' + view.mode + '`')));
  // the line's own sum, and the largest ring against the sizes of the stick
  assert.equal(view.fromBottom_pt, view.marginUnderLargestRing_pt + view.largestRingAcross_pt / 2);
  const radii = Object.values(views.touchStickSize.sizes).map((s) => s.radius_pt);
  assert.equal(views.touchStickSize.sizes[view.largestSize].radius_pt, Math.max(...radii));
  assert.equal(Math.round(2 * Math.max(...radii)), view.largestRingAcross_pt);
  assert.equal(view.centreMovesWithSize, false);
  assert.ok(view.raw.includes(prov.names.centreMovesWithSize.words));
});

test('touchStickPlace: the build stops by name when the sentence, its sum, a family, the mode\'s word or the largest ring no longer reads so', () => {
  const [bottomName, bottom] = numbered()[0];
  assert.ok(bottomName);
  // the sentence is gone, or stands twice
  stops(onLine((l) => l.replace(view.raw, view.raw.replace(' stands ', ' sits '))), /stands 0 times/);
  stops((a) => ({ ...a, lines: [...a.lines, a.lines[prov.line - 1]] }), /stands 2 times/);
  // the line is no row of a ruling
  stops(onLine((l) => l.replace(/^\| [A-Z]+\d+ \|/, '- ')), /no row of a ruling/);
  // one number of the sum moves alone
  stops(onLine((l) => l.replace(`${bottom.raw} ${view.unit} inside`, `${Number(bottom.raw) + 1} ${view.unit} inside`)), /the line's own sum does not hold/);
  // the ring and the place move together: the sum holds, the sizes of the stick no longer give that ring
  const ring = prov.names.largestRingAcross_pt.raw;
  stops(onLine((l) => l.replace(`${bottom.raw} ${view.unit} inside`, `${Number(bottom.raw) + 1} ${view.unit} inside`).replace(`${ring} ${view.unit} across`, `${Number(ring) + 2} ${view.unit} across`)), /the largest size of the stick/);
  stops((a) => ({ ...a, sizes: { ...a.sizes, sizes: {} } }), /holds no size/);
  // a family the composed rules do not hold; a family named twice
  const first = prov.names[view.across[view.families[0]].at].raw, last = prov.names[view.across[view.families.at(-1)].at].raw;
  stops((a) => ({ ...a, families: a.families.filter((f) => f !== view.families[0]) }), /no window family of the composed rules/);
  stops(onLine((l) => l.replace(`on ${last}.`, `on ${first}.`)), /stands twice in the sentence/);
  // the mode's word is no word of the setting's row; the setting is no word
  stops(onLine((l) => l.replace('`' + view.mode + '`: the ring', '`' + view.mode + '_not` : the ring'.replace(' :', ':'))), /names no such word/);
  stops((a) => ({ ...a, settings: { ...a.settings, [view.ofSetting]: { ...a.settings[view.ofSetting], kind: 'number' } } }), /no setting of the data that holds a word/);
  // the where table: a figure typed, a name too few, a row missing, the words of "holds" not in the sentence
  stops((a) => ({ ...a, where: a.where.replace('<n> pt inside the design box\'s bottom', `${bottom.raw} pt inside the design box's bottom`) }), /hold a figure/);
  stops((a) => ({ ...a, where: a.where.replace(`${bottomName}, `, '') }), /places for \d+ names/);
  stops((a) => ({ ...a, where: a.where.split('\n').filter((l) => !l.startsWith('setting\t')).join('\n') }), /0 rows of "setting"/);
  stops((a) => ({ ...a, where: a.where.replace(/^(holds\t[^\t]*\t)[^\t]*/m, '$1The centre moves.') }), /no longer says/);
  stops((a) => ({ ...a, where: a.where.replace(/^what\t/, 'which\t') }), /the header must be/);
});
