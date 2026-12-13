// A ground of the styles an addendum lays: the style added to ui/styles.json against the setting's own line, read
// here again, nothing of the carried styles changed, and the reader stopping by name. No value of the game is
// typed here: the names are the where-file's row's and the record's of the made styles.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readStylesAdded, StyleAddedError } from '../lib/stylesadded.mjs';

const styles = loadData('ui/styles.json'), prov = loadData('provenance/ui.json').styles;
const settings = loadData('settings.json'), settingsProv = loadData('provenance/settings.json');
const carried = JSON.parse(recordText(prov.file));
const added = prov.added.values, names = Object.keys(added);
const wherePath = added[names[0]].where.file, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readStylesAdded({ path: wherePath, text: o.text ?? whereText }, o.styles ?? clone(carried), o.settings ?? settings, o.settingsProv ?? settingsProv, prov.added.by);
const stops = (o, re) => assert.throws(() => run(o), (e) => e instanceof StyleAddedError && re.test(e.message), String(re));
/** The where-file with one cell of its first row changed. */
const cell = (i, to) => { const l = whereText.split('\n'); const c = l[1].split('\t'); c[i] = typeof to === 'function' ? to(c[i]) : to; l[1] = c.join('\t'); return l.join('\n'); };

test('styles added: each style is the reader\'s own making of the carried styles, its black the setting\'s at the setting\'s own line', () => {
  assert.ok(names.length > 0);
  const fresh = clone(carried), r = run({ styles: fresh });
  assert.deepEqual([...r.names].sort(), [...names].sort());
  assert.deepEqual(clone(r.provenance), added);
  for (const n of names) {
    const p = added[n], s = settings[p.setting], at = settingsProv[p.setting];
    assert.deepEqual(styles[n], fresh[n], n);
    assert.deepEqual([p.file, p.line, p.raw], [at.file, at.line, s.raw], n);
    const line = fs.readFileSync(path.join(ROOT, p.file), 'utf8').split('\n')[p.line - 1];
    assert.ok(line.includes(`\`${p.setting}\``) && line.includes(p.raw), `${n}: ${line}`);
    assert.equal(Number(/([0-9.]+)\)$/.exec(styles[n].color)[1]), s.value, n);
    assert.equal(styles[n].blur, carried[p.like].blur, n);
    assert.ok(styles[n]._note.includes(p.setting) && styles[n]._note.includes(`${p.file} line ${p.line}`), n);
    console.log(`styles added: ${n} = ${styles[n].color}, blur ${styles[n].blur} (${p.setting} = ${p.raw}, ${p.file} line ${p.line}; written as ${p.like} = ${carried[p.like].color})`);
  }
});

test('styles added: nothing the composed styles hold is changed; only the named styles are added', () => {
  for (const [k, v] of Object.entries(carried)) assert.deepEqual(styles[k], v, k);
  assert.deepEqual(Object.keys(styles).filter((k) => !Object.hasOwn(carried, k)).sort(), [...names].sort());
});

test('styles added: a header that is another, a row that lacks a cell, a style named twice or held already, a name of another family, a ground that is not there or is no plain black each stop by name', () => {
  const p = added[names[0]];
  stops({ text: whereText.replace(/^style\t/, 'name\t') }, /the header must be/);
  stops({ text: cell(4, '') }, /columns are needed/);
  stops({ text: `${whereText}${whereText.split('\n')[1]}\n` }, /has a row already/);
  const held = clone(carried); held[names[0]] = clone(carried[p.like]);
  stops({ styles: held }, /hold .* already; their own stands/);
  stops({ text: cell(0, (c) => c.replace(/_([a-z0-9]+)$/, '_$1_too')) }, /is not of the family of/);
  stops({ text: cell(0, (c) => `other_${c}`) }, /is not of the family of/);
  stops({ text: cell(2, (c) => `${c}_gone`) }, /hold no ground/);
  const blurred = clone(carried); delete blurred[p.like].blur;
  stops({ styles: blurred }, /is no plain black with a blur/);
  const coloured = clone(carried); coloured[p.like].color = coloured[p.like].color.replace('0,0,0', '1,0,0');
  stops({ styles: coloured }, /is no plain black with a blur/);
  stops({ text: 'style\tsetting\tlike\tnote\twhy\n' }, /no row names a style/);
});

test('styles added: a setting that is not there, is no number, carries a unit, is no share of 1 or is not written as one plain number each stop by name, and no typed number stands in', () => {
  const p = added[names[0]];
  const withSetting = (change) => { const s = clone(settings); change(s[p.setting], s); return { settings: s }; };
  stops({ text: cell(1, (c) => `${c}_gone`) }, /is no setting of the data/);
  stops(withSetting((e, s) => { delete s[p.setting]; }), /is no setting of the data/);
  stops(withSetting((e) => { e.kind = 'text'; e.value = e.raw; }), /is no number/);
  stops(withSetting((e) => { e.unitInValue = 's'; }), /is written with a unit/);
  stops(withSetting((e) => { e.value = 1; e.raw = '1'; }), /is no share of 1/);
  stops(withSetting((e) => { e.value = 0; e.raw = '0'; }), /is no share of 1/);
  stops(withSetting((e) => { e.value = e.value * 100; e.raw = String(e.value); }), /is no share of 1/);
  stops(withSetting((e) => { e.raw = `about ${e.raw}`; }), /does not read as the one plain number/);
  stops(withSetting((e) => { e.raw = String(e.value / 2); }), /does not read as the one plain number/);
  // another value of the setting is another black of the style: the style is read, never typed
  const half = withSetting((e) => { e.value = e.value / 2; e.raw = String(e.value); });
  const fresh = clone(carried); run({ styles: fresh, ...half });
  assert.equal(Number(/([0-9.]+)\)$/.exec(fresh[names[0]].color)[1]), half.settings[p.setting].value);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('styles added: a row with any one cell empty or a cell too many, a ground that is no object, a ground or a style of no family and a setting of a number that is not called one each stop the reader by their own name', () => {
  for (const i of [0, 1, 2, 3]) stops({ text: cell(i, '') }, /columns are needed/);
  stops({ text: cell(4, (c) => `${c}\tone cell more`) }, /columns are needed/);
  const p = added[names[0]], like = whereText.split('\n')[1].split('\t')[2];
  const said = clone(carried); said[like] = 'words';
  stops({ styles: said }, /hold no ground/);
  // a style of other letters before one word, as long as the family's own
  const family = like.slice(0, like.lastIndexOf('_') + 1);
  stops({ text: cell(0, () => `${'x'.repeat(family.length)}word`) }, /is not of the family of/);
  // a ground whose name is one word has no family for a style to be of
  const bare = clone(carried); bare.ground = clone(carried[like]);
  stops({ styles: bare, text: cell(2, 'ground').replace(/^([^\n]*\n)[^\t]*/, '$1oneword') }, /is not of the family of ground/);
  const withEntry = (f) => { const s = clone(settings); f(s[p.setting]); return { settings: s }; };
  stops(withEntry((e) => { e.kind = 'text'; }), /is no number/);
  stops(withEntry((e) => { e.value = e.raw; }), /is no number/);
});
