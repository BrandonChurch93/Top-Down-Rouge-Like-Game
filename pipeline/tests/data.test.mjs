// The data: the same bytes on every run, the committed src/data/ equals a fresh build, every value has its
// plan file and line, and the overrides are laid over the plan and fail when the plan has moved.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, DATA, OVERRIDES, CONFIG, tmpDir, writeFiles, loadData } from './helpers.mjs';
import { buildData, missingSources } from '../lib/build.mjs';
import { verifyData } from '../lib/verify.mjs';
import { OVERRIDES_HEADER, OverrideError } from '../lib/overrides.mjs';

const HEADER = OVERRIDES_HEADER.join('\t') + '\n';
const REAL = fs.readFileSync(OVERRIDES, 'utf8'); // the real file, as it stands before these tests
const base = buildData(ROOT);
const baseViews = JSON.parse(base.files['views.json']);
const baseViewsProv = JSON.parse(base.files['provenance/views.json']);
const realNames = new Set(base.overrides.map((o) => o.setting.split('#')[0]));

// A setting as the plan alone gives it: where a line of the real file changes it, the line's record undoes the
// change (the plan's own text, read as the number it is). The tests below build with a file of their own, in
// which no line of the real file stands.
function planOf(n) {
  const s = base.settings[n];
  if (!s.overridden) return s;
  const { overridden: _o, ...plain } = s;
  const raw = base.settingsProv[n].overridden.plan_value;
  assert.equal(s.kind, 'number', `${n}: the test undoes a line of the real file for a number only`);
  assert.ok(Number.isFinite(Number(raw)), `${n}: the plan's value of the line's record reads as no number`);
  return { ...plain, raw, value: Number(raw) };
}

function withOverrides(lines) {
  const dir = tmpDir('overrides');
  const file = path.join(dir, 'OVERRIDES.tsv');
  fs.writeFileSync(file, HEADER + lines.map((l) => l.join('\t') + '\n').join(''));
  return { dir, file };
}

// A setting of the plan to try an override on: the first that is one plain number. No name is typed here.
const tryName = Object.keys(base.settings).find((n) => !realNames.has(n) && base.settings[n].kind === 'number' && !base.settings[n].unitInValue && base.settingsProv[n].source === 'table');
const tryProv = base.settingsProv[tryName];
const tryRaw = base.settings[tryName].raw;
const tryNew = String(base.settings[tryName].value + 1);

test('the real pipeline/OVERRIDES.tsv has its header, and every line of it is laid over the data with its record', () => {
  assert.ok(REAL.startsWith(HEADER));
  assert.equal(base.overrides.length, REAL.split('\n').filter((l) => l !== '').length - 1);
  for (const o of base.overrides) {
    const [name, column] = o.setting.split('#');
    const s = base.settings[name];
    const x = s ?? baseViews.prose[name];
    const p = s ? base.settingsProv[name] : baseViewsProv.prose.values[name];
    assert.ok(x && p, `${o.setting}: no setting and no number of the prose has this name`);
    assert.equal(x.overridden, true, o.setting);
    assert.deepEqual([p.file, p.line], [o.plan_file, o.plan_line], o.setting);
    const record = column ? p.overridden[column] : p.overridden;
    assert.deepEqual([record.plan_value, record.new_value, record.reason, record.date, record.who_asked], [o.plan_value, o.new_value, o.reason, o.date, o.who_asked], o.setting);
    if (s) assert.equal(column ? s.raw[column] : s.raw, o.new_value, o.setting);
    else {
      // a number of the prose: the data holds the new number; the plan's words, kept whole, still hold the plan's
      assert.equal(x.value, Number(o.new_value), o.setting);
      assert.ok(x.raw.includes(p.words) && p.words.includes(o.plan_value), o.setting);
      assert.ok(fs.readFileSync(path.join(ROOT, p.file), 'utf8').split('\n')[p.line - 1].includes(p.words), o.setting);
    }
  }
  console.log(`rows of pipeline/OVERRIDES.tsv: ${base.overrides.length} (${base.overrides.map((o) => `${o.setting} ${o.plan_value} -> ${o.new_value}`).join('; ')})`);
});

test('an interface list that is not in the clone is named as a fault, and the real data set holds every list', () => {
  const lists = [`${CONFIG.plan.composed}rules.json`, `${CONFIG.plan.interfaceKit}kit_parts.json`];
  assert.deepEqual(missingSources(tmpDir('empty-root'), lists), lists);
  assert.deepEqual(missingSources(ROOT, lists), []);
  assert.deepEqual(base.manifest.notRead, []);
  assert.equal(Object.keys(base.files).filter((n) => n.startsWith('ui/')).length, base.counts.uiFiles);
  assert.ok(base.counts.uiFiles > 0);
});

test('the data is stable: two builds give the same bytes and the same data set hash', () => {
  const again = buildData(ROOT);
  assert.deepEqual(Object.keys(again.files).sort(), Object.keys(base.files).sort());
  for (const n of Object.keys(base.files)) assert.equal(again.files[n], base.files[n], n);
  assert.equal(again.manifest.dataSetHash, base.manifest.dataSetHash);
  console.log(`data set sha256, run 1: ${base.manifest.dataSetHash}\ndata set sha256, run 2: ${again.manifest.dataSetHash}`);
});

test('the committed src/data/ equals a fresh build (node pipeline/data.mjs --check exits 0)', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'pipeline/data.mjs'), '--check'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /settings read: \d+/);
  assert.match(r.stdout, /differ from the plan plus the overrides: 0 \(none\)/);
  assert.match(r.stdout, new RegExp(`rows of pipeline/OVERRIDES\\.tsv: ${base.overrides.length}\\n`));
});

test('--check fails when a file of src/data/ was changed by hand', () => {
  const dir = tmpDir('hand');
  writeFiles(dir, base.files);
  const p = path.join(dir, 'settings.json');
  const s = JSON.parse(fs.readFileSync(p, 'utf8'));
  s[tryName].value += 1;
  fs.writeFileSync(p, JSON.stringify(s, null, 2) + '\n');
  const r = spawnSync(process.execPath, [path.join(ROOT, 'pipeline/data.mjs'), '--check', '--out', dir], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /settings\.json/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('the data test fails when a value of the data is not the plan\'s (a value changed with no override)', () => {
  const dir = tmpDir('differ');
  writeFiles(dir, base.files);
  const p = path.join(dir, 'settings.json');
  const s = JSON.parse(fs.readFileSync(p, 'utf8'));
  s[tryName].raw = tryNew + '0';
  fs.writeFileSync(p, JSON.stringify(s));
  const v = verifyData(dir, ROOT, OVERRIDES);
  assert.equal(v.differ.length, 1);
  assert.equal(v.differ[0].name, tryName);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('every value has its plan file and line, and every plan file read is the file of plan.commit', () => {
  const m = base.manifest;
  assert.equal(m.planCommit, CONFIG.plan.commit);
  assert.equal(m.planFilesAreOfPlanCommit, true);
  for (const [name, p] of Object.entries(base.settingsProv)) assert.ok(p.file && Number.isInteger(p.line) && p.line > 0, name);
  const textProv = loadData('provenance/text.json'), text = loadData('text.json');
  for (const key of [...Object.keys(text.strings), ...Object.keys(text.rankCards)]) assert.ok(textProv[key]?.file && textProv[key]?.line > 0, key);
  const soundProv = loadData('provenance/sound.json'), sound = loadData('sound.json');
  for (const kind of ['cues', 'music']) for (const id of Object.keys(sound[kind])) assert.ok(soundProv[kind][id]?.line > 1, id);
  for (const [file, s] of Object.entries(m.sources)) assert.match(s.sha256, /^[0-9a-f]{64}$/, file);
});

test('a value that is not parsed is on the not parsed list by name, with its file and line; none is guessed', () => {
  const list = loadData('provenance/not-parsed.json'), S = loadData('settings.json');
  const unparsed = Object.keys(S).filter((n) => !S[n].parsed);
  for (const n of unparsed) {
    assert.equal(S[n].value, null, `${n} is not parsed and yet has a value`);
    const row = list.find((x) => x.what === 'setting' && x.name === n);
    assert.ok(row && row.file && row.line > 0, `${n} is not on the list`);
  }
  for (const row of list) assert.ok(row.name !== undefined && row.file && row.line > 0);
  assert.equal(loadData('MANIFEST.json').counts.settingsNotParsed, unparsed.length);
  console.log(`settings not parsed: ${unparsed.length}; not parsed, all kinds: ${list.length}`);
});

test('overrides: a line is laid over the plan\'s value, and data equals plan plus overrides', () => {
  const { dir, file } = withOverrides([[tryName, tryProv.file, String(tryProv.line), tryRaw, tryNew, 'a test of the overrides', '2026-12-02', 'the test']]);
  const built = buildData(ROOT, { overridesFile: file });
  assert.equal(built.settings[tryName].raw, tryNew);
  assert.equal(built.settings[tryName].value, Number(tryNew));
  assert.equal(built.settings[tryName].overridden, true);
  assert.equal(built.settingsProv[tryName].overridden.plan_value, tryRaw);
  // every other setting is the plan's
  for (const n of Object.keys(base.settings)) if (n !== tryName) assert.deepEqual(built.settings[n], planOf(n), n);
  assert.notEqual(built.manifest.dataSetHash, base.manifest.dataSetHash);
  const out = path.join(dir, 'data');
  writeFiles(out, built.files);
  const v = verifyData(out, ROOT, file);
  assert.deepEqual(v.differ, []);
  assert.equal(v.overrideRows, 1);
  // and the same data fails against the real overrides file: the tried setting has no line there, and no line of the real file is in this data
  assert.equal(verifyData(out, ROOT, OVERRIDES).differ.length, 1 + base.overrides.length);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('overrides: the build fails on a line whose setting is gone from the plan', () => {
  const gone = `${tryName}_gone_from_the_plan`;
  assert.ok(!(gone in base.settings));
  const { dir, file } = withOverrides([[gone, tryProv.file, String(tryProv.line), tryRaw, tryNew, 'a test', '2026-12-02', 'the test']]);
  assert.throws(() => buildData(ROOT, { overridesFile: file }), (e) => e instanceof OverrideError && /is gone from the plan/.test(e.message));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'pipeline/data.mjs'), '--check', '--overrides', file], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /is gone from the plan/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('overrides: the build fails on a line whose plan value has moved (the value, or the line it stands on)', () => {
  for (const line of [
    [tryName, tryProv.file, String(tryProv.line), tryRaw + '9', tryNew, 'a test', '2026-12-02', 'the test'],
    [tryName, tryProv.file, String(tryProv.line + 1), tryRaw, tryNew, 'a test', '2026-12-02', 'the test'],
  ]) {
    const { dir, file } = withOverrides([line]);
    assert.throws(() => buildData(ROOT, { overridesFile: file }), (e) => e instanceof OverrideError && /has moved/.test(e.message));
    const r = spawnSync(process.execPath, [path.join(ROOT, 'pipeline/data.mjs'), '--check', '--overrides', file], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /has moved/);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('overrides: a wrong header, an empty column or a setting with two lines fails', () => {
  const dir = tmpDir('overrides');
  const file = path.join(dir, 'OVERRIDES.tsv');
  fs.writeFileSync(file, 'setting\tvalue\n');
  assert.throws(() => buildData(ROOT, { overridesFile: file }), OverrideError);
  fs.rmSync(dir, { recursive: true, force: true });
  const good = [tryName, tryProv.file, String(tryProv.line), tryRaw, tryNew, 'a test', '2026-12-02', 'the test'];
  for (const lines of [[good, good], [[...good.slice(0, 5), '', '2026-12-02', 'the test']]]) {
    const t = withOverrides(lines);
    assert.throws(() => buildData(ROOT, { overridesFile: t.file }), OverrideError);
    fs.rmSync(t.dir, { recursive: true, force: true });
  }
});

// A number that stands only in the plan's prose takes a line too. The one tried: the first of the prose that is
// one number, written in digits in its words, with no second place and no line in the real file. No name is typed.
const numbersOfWords = (words) => (words.match(/(?<![0-9.])\d+(?:\.\d+)?(?![0-9]|\.[0-9])/g) ?? []);
const proseName = Object.keys(baseViews.prose).find((n) => {
  const x = baseViews.prose[n], p = baseViewsProv.prose.values[n];
  return !realNames.has(n) && typeof x.value === 'number' && !p.agreesWith && numbersOfWords(p.words).filter((t) => Number(t) === x.value).length === 1
    && !Object.values(baseViewsProv.prose.values).some((q) => q.agreesWith === n);
});
const proseAt = baseViewsProv.prose.values[proseName];
const proseRaw = numbersOfWords(proseAt.words).find((t) => Number(t) === baseViews.prose[proseName].value);
const proseNew = String(baseViews.prose[proseName].value + 1);
const proseLine = (over = {}) => [over.name ?? proseName, proseAt.file, String(over.line ?? proseAt.line), over.plan ?? proseRaw, over.next ?? proseNew, 'a test of the overrides', '2026-12-02', 'the test'];

test('overrides: a number that stands only in the prose takes a line; the data holds the new number and the record of the plan\'s', () => {
  const { dir, file } = withOverrides([proseLine()]);
  const built = buildData(ROOT, { overridesFile: file });
  const v = JSON.parse(built.files['views.json']).prose, p = JSON.parse(built.files['provenance/views.json']).prose.values;
  const plan = { ...baseViews.prose[proseName] };
  assert.deepEqual(v[proseName], { ...plan, value: Number(proseNew), overridden: true });
  assert.deepEqual([p[proseName].overridden.plan_value, p[proseName].overridden.new_value, p[proseName].file, p[proseName].line, p[proseName].words], [proseRaw, proseNew, proseAt.file, proseAt.line, proseAt.words]);
  // every setting is the plan's, and so is every other number of the prose this file has no line for
  assert.deepEqual(built.settings, Object.fromEntries(Object.keys(base.settings).map((n) => [n, planOf(n)])));
  for (const n of Object.keys(v)) if (n !== proseName && !realNames.has(n)) assert.deepEqual(v[n], baseViews.prose[n], n);
  assert.notEqual(built.manifest.dataSetHash, base.manifest.dataSetHash);
  const out = path.join(dir, 'data');
  writeFiles(out, built.files);
  const ok = verifyData(out, ROOT, file);
  assert.deepEqual(ok.differ, []);
  assert.equal(ok.overrideRows, 1);
  // the data test fails: with no line for the changed number; with a line written against another number or another line; with another new value
  assert.ok(verifyData(out, ROOT, OVERRIDES).differ.some((d) => d.name === proseName));
  for (const over of [{ plan: proseRaw + '9' }, { line: proseAt.line + 1 }, { next: String(Number(proseNew) + 1) }]) {
    const t = withOverrides([proseLine(over)]);
    assert.deepEqual(verifyData(out, ROOT, t.file).differ.map((d) => d.name), [proseName], JSON.stringify(over));
    fs.rmSync(t.dir, { recursive: true, force: true });
  }
  fs.rmSync(dir, { recursive: true, force: true });
});

test('overrides: the build fails on a line for a number of the prose whose plan value has moved, that is gone, that holds a unit, or that is one of two places', () => {
  const twoPlaces = Object.keys(baseViewsProv.prose.values).find((n) => {
    const q = baseViewsProv.prose.values[n];
    return q.agreesWith && !q.agreesWith.startsWith('setting:') && !realNames.has(n) && !realNames.has(q.agreesWith) && typeof baseViews.prose[n].value === 'number' && numbersOfWords(q.words).filter((t) => Number(t) === baseViews.prose[n].value).length === 1;
  });
  const q = baseViewsProv.prose.values[twoPlaces];
  const twoRaw = numbersOfWords(q.words).find((t) => Number(t) === baseViews.prose[twoPlaces].value);
  for (const [line, fault] of [
    [proseLine({ plan: proseRaw + '9' }), /has moved/],
    [proseLine({ line: proseAt.line + 1 }), /has moved/],
    [proseLine({ name: `${proseName}_gone_from_the_plan` }), /is gone from the plan/],
    [proseLine({ next: `${proseNew} L` }), /not one plain number/],
    [[twoPlaces, q.file, String(q.line), twoRaw, String(baseViews.prose[twoPlaces].value + 1), 'a test', '2026-12-02', 'the test'], /two places of one number/],
  ]) {
    const { dir, file } = withOverrides([line]);
    assert.throws(() => buildData(ROOT, { overridesFile: file }), (e) => e instanceof OverrideError && fault.test(e.message), String(fault));
    const r = spawnSync(process.execPath, [path.join(ROOT, 'pipeline/data.mjs'), '--check', '--overrides', file], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, fault);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the real overrides file was not touched by these tests', () => {
  assert.equal(fs.readFileSync(OVERRIDES, 'utf8'), REAL);
});
