// The settings of the kit's addenda (pipeline/lib/addenda.mjs): each against the addendum's own line, read here
// again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sourcePath } from '../lib/source-path.mjs';
import { ROOT, loadData } from './helpers.mjs';
import { spawnSync } from 'node:child_process';
import { readAddendaSettings, setAnewLines, AddendumSettingError } from '../lib/addenda.mjs';

const settings = loadData('settings.json'), prov = loadData('provenance/settings.json'), manifest = loadData('MANIFEST.json');
const names = Object.keys(settings).filter((n) => prov[n].source === 'addendum');
const wherePath = prov[names[0]]?.where.file, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const read = (p) => (fs.existsSync(path.join(ROOT, sourcePath(p))) ? fs.readFileSync(path.join(ROOT, sourcePath(p)), 'utf8') : null);
const dir = path.dirname(prov[names[0]].file);
const plans = Object.fromEntries(Object.entries(settings).filter(([n]) => prov[n].source !== 'addendum'));

test('addenda: every line of a list under the heading of a row is a setting of the data, with the addendum\'s file and line', () => {
  assert.ok(names.length > 0);
  let lines = 0, setAnew = 0;
  for (const [file, heading] of rows) {
    const text = read(`${dir}/${file}`).split('\n');
    const start = text.findIndex((l) => l.trim() === heading);
    assert.ok(start >= 0, `${file}: ${heading}`);
    for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]); i++) {
      // a list by commas, in the form of the plan's own cards (addendum 032): each part a number, in the line's order
      const many = /^- `([^`]+)` = ([^,\s]+(?:, [^,\s]+)+)$/.exec(text[i]);
      const m = many ? null : /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text[i]);
      if (!m && !many) { assert.ok(!text[i].startsWith('- `'), text[i]); continue; }
      const [, name, number, unit] = many ?? m;
      // a line a newer addendum set anew: the data holds the newer line (held by the newer row's own pass of this
      // loop); here the older line is the one the manifest lists as set anew, by a file of a higher number
      if (prov[name].file !== `${dir}/${file}`) {
        const anew = manifest.counts.addendaSetAnew.filter((a) => a.name === name && a.file === `${dir}/${file}` && a.line === i + 1);
        assert.equal(anew.length, 1, `${file} line ${i + 1}: ${name} is of ${prov[name].file} in the data and is not listed as set anew`);
        assert.ok(Number(/^(\d+)-/.exec(path.basename(anew[0].by.file))[1]) > Number(/^(\d+)-/.exec(file)[1]), `${name}: ${anew[0].by.file} is newer than ${file}`);
        setAnew++;
        continue;
      }
      lines++;
      if (many) {
        const parts = number.split(', ').map(Number);
        for (const v of parts) assert.ok(Number.isFinite(v), `${name}: ${number}`);
        assert.equal(settings[name].kind, 'list', name);
        assert.equal(settings[name].of, 'number', name);
        assert.deepEqual(settings[name].value, parts, name);
        assert.equal(settings[name].raw, number, name);
      } else if (/^#[0-9A-Fa-f]{6}$/.test(number)) {
        // a colour, in the form of the plan's own cards (addendum 036): the six signs as written, and no unit
        assert.equal(settings[name].kind, 'colour', name);
        assert.equal(settings[name].value, number, name);
        assert.equal(settings[name].raw, number, name);
        assert.equal(unit, undefined, name);
      } else if (unit === undefined && Object.values(plans).some((s) => s.unit === 'flag' && s.raw === number)) {
        // a flag (addendum 064): a word that a flag of the plan itself bears, as written, and no unit
        assert.equal(settings[name].kind, 'word', name);
        assert.equal(settings[name].value, number, name);
        assert.equal(settings[name].raw, number, name);
        assert.equal(settings[name].unitInValue, undefined, name);
      } else {
        assert.equal(settings[name].kind, 'number', name);
        assert.equal(settings[name].value, Number(number), name);
        assert.equal(settings[name].raw, unit ? `${number} ${unit}` : number, name);
        assert.equal(settings[name].unitInValue, unit, name);
      }
      assert.deepEqual({ file: prov[name].file, line: prov[name].line, source: prov[name].source, heading: prov[name].heading }, { file: `${dir}/${file}`, line: i + 1, source: 'addendum', heading }, name);
      assert.ok(Object.hasOwn(manifest.sources, prov[name].file), `${prov[name].file} is a source of the manifest`);
    }
  }
  assert.equal(lines, names.length);
  assert.equal(setAnew, manifest.counts.addendaSetAnew.length);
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

// An addendum that says in its own words that the data reads its line "by a row of" the where file has that row
// (addendum 028 is the first that says so; the lead's pen from 027 on). No name of a file is typed here.
test('addenda: an addendum whose own words send its line to a row of the where file has that row, and its setting is in the data', () => {
  const said = fs.readdirSync(path.join(ROOT, sourcePath(dir))).filter((f) => f.endsWith('.md') && read(`${dir}/${f}`).includes('by a row of `' + wherePath + '`'));
  assert.ok(said.length > 0, 'an addendum that names the where file');
  for (const f of said) {
    assert.ok(rows.some((r) => r[0] === f), `${f}: its words send its setting to a row of ${wherePath}, and the file holds no row for it`);
    assert.ok(names.some((n) => prov[n].file === `${dir}/${f}`), `${f}: no setting of the data is read from it`);
  }
});

// A NEWER addendum sets a setting of an OLDER one anew (the lead's ruling of Dec 4, 2026: "an older addendum is
// never edited and no override row reaches into one; a number of an addendum changes by a NEWER addendum that
// names the older ones setting, and the data then takes the newest"; built for step 2 of addendum 031, the
// lead's order of Dec 5, 2026, 10:01 PM MT). Held here on made files, so that the reading stands whatever the
// kit's folder holds: the older addendum is the first row's own file; the newer is a made file whose number is
// one above the highest of the rows, and whose one line gives the older setting the written value of another
// setting of the same kind. No name and no number of the game is typed: all are read from the data and the rows.
const numberOf = (file) => /^(\d+)-/.exec(file)[1];
const made = (() => {
  const [olderFile] = rows[0];
  const older = names.find((n) => prov[n].file === `${dir}/${olderFile}`);
  const other = names.find((n) => n !== older && settings[n].kind === settings[older].kind && settings[n].raw !== settings[older].raw && settings[n].unitInValue === settings[older].unitInValue);
  const width = numberOf(olderFile).length;
  const top = Math.max(...rows.map((r) => Number(numberOf(r[0]))));
  const fileOf = (n) => `${String(n).padStart(width, '0')}-made-for-this-test.md`;
  const heading = '## The setting';
  const text = (words, line) => ['# A made addendum', '', words, '', heading, '', line, ''].join('\n');
  const line = `- \`${older}\` = ${settings[other].raw}`;
  const names_ = `It sets a setting of addendum ${numberOf(olderFile)} anew.`;
  return { olderFile, older, other, heading, line, fileOf, top, text, names_ };
})();
const withMade = (file, text) => ({
  read: (p) => (p === `${dir}/${file}` ? text : read(p)),
  where: { path: wherePath, text: `${whereText}${file}\t${made.heading}\ta made addendum of the test\n` },
});

test('addenda: a newer addendum that names an older one sets its setting anew, and the data takes the newer line', () => {
  assert.ok(made.older && made.other, 'two settings of one kind whose written values differ');
  const file = made.fileOf(made.top + 1);
  const { read: readMade, where } = withMade(file, made.text(made.names_, made.line));
  const got = readAddendaSettings(readMade, dir, plans, where);
  // the newer line's value, whole as the reader reads it, under the older name
  assert.deepEqual(got.values[made.older], settings[made.other], made.older);
  assert.notDeepEqual(got.values[made.older], settings[made.older]);
  // no setting more, none less, in the order they stood
  assert.deepEqual(Object.keys(got.values), Object.keys(readAddendaSettings(read, dir, plans, { path: wherePath, text: whereText }).values));
  assert.equal(got.count, names.length);
  // the provenance names the newer file and line, with the keys every addendum's setting has
  const at = got.provenance[made.older];
  assert.equal(at.file, `${dir}/${file}`);
  assert.equal(readMade(at.file).split('\n')[at.line - 1], made.line);
  assert.deepEqual(Object.keys(at).sort(), Object.keys(prov[made.older]).sort());
  // and the older line is named as set anew, after the lines the kit's own addenda set anew (the made row is the last)
  const before = readAddendaSettings(read, dir, plans, { path: wherePath, text: whereText }).setAnew;
  assert.deepEqual(before, manifest.counts.addendaSetAnew);
  assert.deepEqual(got.setAnew, [...before, { name: made.older, file: prov[made.older].file, line: prov[made.older].line, by: { file: at.file, line: at.line } }]);
  // every other setting stands as it stood
  for (const n of names) if (n !== made.older) assert.deepEqual(got.values[n], settings[n], n);
});

test('addenda: the reader stops by name when an addendum lays a setting again and is not newer, does not name the older, or changes its kind', () => {
  const stops = (file, text, re) => {
    const { read: readMade, where } = withMade(file, text);
    assert.throws(() => readAddendaSettings(readMade, dir, plans, where), (e) => e instanceof AddendumSettingError && re.test(e.message), String(re));
  };
  const newer = made.fileOf(made.top + 1);
  // it does not name the older addendum in its words
  stops(newer, made.text('It sets a setting anew.', made.line), /does not name addendum/);
  // it is not newer than the addendum that laid the setting: a made file under the older's own number
  const under = Number(numberOf(made.olderFile)) - 1;
  assert.ok(under >= 0);
  stops(made.fileOf(under), made.text(made.names_, made.line), /already; only a newer addendum/);
  // it changes the kind: a list by commas where the older holds one value (or one value where it holds a list)
  const otherKind = names.find((n) => settings[n].kind !== settings[made.older].kind);
  assert.ok(otherKind, 'a setting of another kind');
  stops(newer, made.text(made.names_, `- \`${made.older}\` = ${settings[otherKind].raw}`), /changes its kind/);
  // or its unit: the written value of a setting whose value carries another unit
  const otherUnit = names.find((n) => settings[n].kind === settings[made.older].kind && settings[n].unitInValue !== settings[made.older].unitInValue);
  assert.ok(otherUnit, 'a setting of the same kind and another unit');
  stops(newer, made.text(made.names_, `- \`${made.older}\` = ${settings[otherUnit].raw}`), /changes its kind/);
});

// The lead's order of Dec 6, 2026, 11:42 AM MT (his pick: "the row of the later number wins and data:check names
// both lines"): the run says, for every setting a newer addendum set anew, the older line and the newer line, each
// with its file, its line and the value written there. The lines are made-up ones here and the manifest's own in
// the run; no value of the game is typed.
test('addenda: a setting set anew is said in one line with both files, both lines and both values written there', () => {
  const files = {
    'made/007-first.md': ['# first', '', '## The settings', '', '- `made_wait_s` = 1.5 s', '- `made_share` = 0.4'].join('\n'),
    'made/009-second.md': ['# second, of addendum 007', '', '## The setting', '', '- `made_wait_s` = 2.0 s'].join('\n'),
  };
  const readMade = (p) => files[p] ?? null;
  const anew = [{ name: 'made_wait_s', file: 'made/007-first.md', line: 5, by: { file: 'made/009-second.md', line: 5 } }];
  assert.deepEqual(setAnewLines(anew, readMade), ['made_wait_s: made/007-first.md:5 1.5 s -> made/009-second.md:5 2.0 s']);
  assert.deepEqual(setAnewLines([], readMade), []);
  // a line that no longer reads as the setting's stops by name; nothing is said in its place
  assert.throws(() => setAnewLines([{ ...anew[0], line: 6 }], readMade), (e) => e instanceof AddendumSettingError && /made\/007-first\.md line 6/.test(e.message) && /made_wait_s/.test(e.message));
  assert.throws(() => setAnewLines([{ ...anew[0], by: { file: 'made/010-none.md', line: 5 } }], readMade), (e) => e instanceof AddendumSettingError && /made\/010-none\.md/.test(e.message));
});

test('addenda: node pipeline/data.mjs --check prints that line for every setting the manifest lists as set anew', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'pipeline/data.mjs'), '--check'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const said = setAnewLines(manifest.counts.addendaSetAnew, read);
  assert.equal(said.length, manifest.counts.addendaSetAnew.length);
  assert.ok(said.length > 0);
  const out = r.stdout.split('\n');
  const head = out.findIndex((l) => l.startsWith('settings of an addendum that a newer addendum set anew: '));
  assert.ok(head >= 0, 'the heading line of the settings set anew');
  assert.equal(out[head], `settings of an addendum that a newer addendum set anew: ${said.length}`);
  assert.deepEqual(out.slice(head + 1, head + 1 + said.length), said.map((l) => `  ${l}`));
});

// Made-up addenda in a made-up folder: where a section opens and ends, which line a stop names, and which addendum
// is the newer. No value of the game is typed here.
test('addenda: on made addenda a section runs from its heading to the next heading and no further, every stop names its own line, and an addendum of no number or of the same number is not newer', () => {
  const HEAD = 'addendum_file\theading\twhy\n';
  const run = (files, rowsOf, plan = {}) => readAddendaSettings((p) => files[p] ?? null, 'made', plan, { path: 'made.where.tsv', text: HEAD + rowsOf.map((r) => r.join('\t') + '\n').join('') });
  const says = (f, message) => assert.throws(f, (e) => { assert.ok(e instanceof AddendumSettingError, e.stack); assert.equal(e.message, message); return true; }, message);
  // the heading on the file's first line; a line of the list before the heading and the lines under later headings are not read
  const first = { 'made/003-first.md': ['## The settings', '- `made_a` = 1.5 s', 'words', '- `made_b` = 4', '## More', '- `made_c` = 5', '## Last', '- `made_d` = 6'].join('\n') };
  const got = run(first, [['003-first.md', '## The settings', 'made']]);
  assert.deepEqual(Object.keys(got.values), ['made_a', 'made_b']);
  assert.deepEqual([got.provenance.made_a.line, got.provenance.made_b.line, got.count, got.files, got.setAnew], [2, 4, 2, ['made/003-first.md'], []]);
  assert.deepEqual(got.provenance.made_b, { file: 'made/003-first.md', line: 4, source: 'addendum', ownerBy: got.provenance.made_a.ownerBy, heading: '## The settings', where: { file: 'made.where.tsv', line: 2 } });
  const later = { 'made/003-first.md': ['# Top', '- `made_z` = 9', '## The settings', '- `made_a` = 1.5 s'].join('\n') };
  assert.deepEqual(Object.keys(run(later, [['003-first.md', '## The settings', 'made']]).values), ['made_a']);
  // a section that runs to the file's end, and the last section of three
  assert.deepEqual(Object.keys(run(first, [['003-first.md', '## Last', 'made']]).values), ['made_d']);
  assert.deepEqual(Object.keys(run(first, [['003-first.md', '## More', 'made']]).values), ['made_c']);
  // each of the three columns alone left empty
  says(() => run(first, [['', '## The settings', 'made']]), 'made.where.tsv line 2: three columns are needed');
  says(() => run(first, [['003-first.md', '', 'made']]), 'made.where.tsv line 2: three columns are needed');
  says(() => run(first, [['003-first.md', '## The settings', '']]), 'made.where.tsv line 2: three columns are needed');
  // the line a stop names is the line of the fault, counted from one
  const bad = (line) => ({ 'made/003-first.md': ['# Top', '', '## The settings', '', '- `made_a` = 1.5 s', line].join('\n') });
  says(() => run(bad('- `made_b` is 4'), [['003-first.md', '## The settings', 'made']]), 'made/003-first.md line 6: the line under "## The settings" does not read as `name` = value: - `made_b` is 4');
  says(() => run(bad('- `made_b` = 4'), [['003-first.md', '## The settings', 'made']], { made_b: {} }), 'made/003-first.md line 6: made_b is a setting of the plan already; an addendum changes no value of the plan');
  says(() => run(bad('- `made_b` = as the painter measures'), [['003-first.md', '## The settings', 'made']]), 'made/003-first.md line 6: "as the painter measures" of made_b does not read as a value');
  says(() => run(bad('- `made_a` = 2.5 s'), [['003-first.md', '## The settings', 'made']]), 'made/003-first.md line 6: made_a is laid by made/003-first.md line 5 already');
  // not newer: the same number under another name; a name that opens with no number, on either side
  const two = (a, b) => ({ [`made/${a}`]: ['## The settings', '- `made_a` = 1.5 s'].join('\n'), [`made/${b}`]: ['It sets a setting of addendum 003 anew, and of addendum null.', '## The setting', '- `made_a` = 2.5 s'].join('\n') });
  const twice = (a, b) => run(two(a, b), [[a, '## The settings', 'made'], [b, '## The setting', 'made']]);
  const notNewer = (a, b) => `made/${b} line 3: made_a is laid by made/${a} line 2 already; only a newer addendum sets a setting of an addendum anew, and made/${b} is not newer than made/${a}`;
  says(() => twice('003-first.md', '003-second.md'), notNewer('003-first.md', '003-second.md'));
  says(() => twice('003-first.md', '002-second.md'), notNewer('003-first.md', '002-second.md'));
  says(() => twice('first.md', '004-second.md'), notNewer('first.md', '004-second.md'));
  says(() => twice('003-first.md', 'second.md'), notNewer('003-first.md', 'second.md'));
  // and the newer one, that names the older, sets it anew
  const anew = twice('003-first.md', '004-second.md');
  assert.deepEqual(anew.setAnew, [{ name: 'made_a', file: 'made/003-first.md', line: 2, by: { file: 'made/004-second.md', line: 3 } }]);
  assert.equal(anew.values.made_a.raw, '2.5 s');
  assert.deepEqual([anew.provenance.made_a.file, anew.provenance.made_a.line, anew.count], ['made/004-second.md', 3, 1]);
});
