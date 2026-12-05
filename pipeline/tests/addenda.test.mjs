// The settings of the kit's addenda (pipeline/lib/addenda.mjs): each against the addendum's own line, read here
// again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readAddendaSettings, AddendumSettingError } from '../lib/addenda.mjs';

const settings = loadData('settings.json'), prov = loadData('provenance/settings.json'), manifest = loadData('MANIFEST.json');
const names = Object.keys(settings).filter((n) => prov[n].source === 'addendum');
const wherePath = prov[names[0]]?.where.file, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const read = (p) => (fs.existsSync(path.join(ROOT, p)) ? fs.readFileSync(path.join(ROOT, p), 'utf8') : null);
const dir = path.dirname(prov[names[0]].file);
const plans = Object.fromEntries(Object.entries(settings).filter(([n]) => prov[n].source !== 'addendum'));

test('addenda: every line of a list under the heading of a row is a setting of the data, with the addendum\'s file and line', () => {
  assert.ok(names.length > 0);
  let lines = 0;
  for (const [file, heading] of rows) {
    const text = read(`${dir}/${file}`).split('\n');
    const start = text.findIndex((l) => l.trim() === heading);
    assert.ok(start >= 0, `${file}: ${heading}`);
    for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]); i++) {
      const m = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text[i]);
      if (!m) { assert.ok(!text[i].startsWith('- `'), text[i]); continue; }
      lines++;
      const [, name, number, unit] = m;
      assert.equal(settings[name].kind, 'number', name);
      assert.equal(settings[name].value, Number(number), name);
      // a unit in round brackets is the form of the plan's own cards (`name` = 0.50 (s)): the number with that unit, as the plan's settings hold one
      const card = /^\(([^()]+)\)$/.exec(unit ?? '');
      assert.equal(settings[name].raw, card ? number : unit ? `${number} ${unit}` : number, name);
      assert.equal(settings[name].unitInValue, card ? undefined : unit, name);
      assert.equal(settings[name].unit, card ? card[1] : undefined, name);
      assert.deepEqual({ file: prov[name].file, line: prov[name].line, source: prov[name].source, heading: prov[name].heading }, { file: `${dir}/${file}`, line: i + 1, source: 'addendum', heading }, name);
      assert.ok(Object.hasOwn(manifest.sources, prov[name].file), `${prov[name].file} is a source of the manifest`);
    }
  }
  assert.equal(lines, names.length);
  assert.equal(manifest.counts.settingsFromAddenda, names.length);
  assert.deepEqual(manifest.counts.addendaRead, rows.map((r) => `${dir}/${r[0]}`));
});

test('addenda: the reader makes the data\'s settings again from the files and takes no name of the plan', () => {
  const made = readAddendaSettings(read, dir, plans, { path: wherePath, text: whereText });
  assert.deepEqual(Object.keys(made.values).sort(), [...names].sort());
  for (const n of names) assert.deepEqual(made.values[n], settings[n], n);
  assert.throws(() => readAddendaSettings(read, dir, { ...plans, [names[0]]: settings[names[0]] }, { path: wherePath, text: whereText }), (e) => e instanceof AddendumSettingError && /is a setting of the plan already/.test(e.message));
});

test('addenda: the reader stops by name when a file, a heading or a line no longer reads so', () => {
  const stops = (readFile, text, re) => assert.throws(() => readAddendaSettings(readFile, dir, plans, { path: wherePath, text }), (e) => e instanceof AddendumSettingError && re.test(e.message), String(re));
  const [file, heading] = rows[0], whole = read(`${dir}/${file}`), first = prov[names[0]].line;
  const changed = (fn) => (p) => (p === `${dir}/${file}` ? fn(whole) : read(p));
  const line = (fn) => changed((t) => t.split('\n').map((l, i) => (i + 1 === first ? fn(l) : l)).join('\n'));
  stops(() => null, whereText, /is not in this clone/);
  stops(changed((t) => t.replace(heading, heading + ' of old')), whereText, /stands 0 times/);
  stops(changed((t) => t + '\n' + heading + '\n'), whereText, /stands 2 times/);
  stops(line((l) => l.replace(' = ', ' is ')), whereText, /does not read as `name` = value/);
  stops(line((l) => l.replace(/ = .*/, ' = as the painter measures')), whereText, /does not read as a value/);
  stops(changed((t) => t.split('\n').filter((l) => !l.startsWith('- `')).join('\n')), whereText, /lays a setting/);
  stops(changed((t) => { const ls = t.split('\n'); ls.splice(first, 0, ls[first - 1]); return ls.join('\n'); }), whereText, /already/);
  stops(read, whereText.replace(heading, heading.replace(/^#+ /, '')), /is no heading/);
  stops(read, whereText + rows[0].join('\t') + '\n', /has a row already/);
  stops(read, whereText.replace(/^[^\n]*/, 'file\theading'), /the header must be/);
});

// The form of the plan's own cards, `name` = 0.50 (s): addendum 022 writes its setting so ("written in the form of
// the plan's own cards"). The reader gives the number with the unit of the brackets, in the shape of a setting of
// the plan that has a unit; what stands before the brackets must be one bare number.
test('addenda: a value with its unit in round brackets is the number with that unit, as a setting of the plan holds one', () => {
  const where = { path: 'where.tsv', text: 'addendum_file\theading\twhy\nzz.md\t## The setting\ta test\n' };
  const made = (valueText) => readAddendaSettings((p) => (p === 'zz/zz.md' ? `# A test\n\n## The setting\n\n- \`zz_test_share\` = ${valueText}\n` : null), 'zz', {}, where);
  const withUnit = Object.entries(settings).find(([n, s]) => prov[n].source !== 'addendum' && s.kind === 'number' && s.unit !== undefined && s.unitInValue === undefined && /^\d+\.\d+$/.test(s.raw));
  assert.ok(withUnit, 'a setting of the plan that is a number with a unit');
  const [, plan] = withUnit;
  assert.deepEqual(made(`${plan.raw} (${plan.unit})`).values.zz_test_share, plan);
  const stops = (valueText) => assert.throws(() => made(valueText), (e) => e instanceof AddendumSettingError && /does not read as a value/.test(e.message), valueText);
  stops(`as the painter measures (${plan.unit})`);
  stops(`${plan.raw} px (${plan.unit})`);
  stops(`${plan.raw} ()`);
});

// An addendum that says in its own words that the data reads its line "by a row of" the where file has that row
// (addendum 028 is the first that says so; the lead's pen from 027 on). No name of a file is typed here.
test('addenda: an addendum whose own words send its line to a row of the where file has that row, and its setting is in the data', () => {
  const said = fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.md') && read(`${dir}/${f}`).includes('by a row of `' + wherePath + '`'));
  assert.ok(said.length > 0, 'an addendum that names the where file');
  for (const f of said) {
    assert.ok(rows.some((r) => r[0] === f), `${f}: its words send its setting to a row of ${wherePath}, and the file holds no row for it`);
    assert.ok(names.some((n) => prov[n].file === `${dir}/${f}`), `${f}: no setting of the data is read from it`);
  }
});
