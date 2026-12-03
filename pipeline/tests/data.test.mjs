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
const base = buildData(ROOT);

function withOverrides(lines) {
  const dir = tmpDir('overrides');
  const file = path.join(dir, 'OVERRIDES.tsv');
  fs.writeFileSync(file, HEADER + lines.map((l) => l.join('\t') + '\n').join(''));
  return { dir, file };
}

// A setting of the plan to try an override on: the first that is one plain number. No name is typed here.
const tryName = Object.keys(base.settings).find((n) => base.settings[n].kind === 'number' && !base.settings[n].unitInValue && base.settingsProv[n].source === 'table');
const tryProv = base.settingsProv[tryName];
const tryRaw = base.settings[tryName].raw;
const tryNew = String(base.settings[tryName].value + 1);

test('the real pipeline/OVERRIDES.tsv has its header and no rows', () => {
  assert.equal(fs.readFileSync(OVERRIDES, 'utf8'), HEADER);
  assert.equal(base.overrides.length, 0);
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
  assert.match(r.stdout, /rows of pipeline\/OVERRIDES\.tsv: 0/);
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
  for (const n of Object.keys(base.settings)) if (n !== tryName) assert.deepEqual(built.settings[n], base.settings[n], n);
  assert.notEqual(built.manifest.dataSetHash, base.manifest.dataSetHash);
  const out = path.join(dir, 'data');
  writeFiles(out, built.files);
  const v = verifyData(out, ROOT, file);
  assert.deepEqual(v.differ, []);
  assert.equal(v.overrideRows, 1);
  // and the same data fails against the real overrides file, which has no rows
  assert.equal(verifyData(out, ROOT, OVERRIDES).differ.length, 1);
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

test('the real overrides file was not touched by these tests', () => {
  assert.equal(fs.readFileSync(OVERRIDES, 'utf8'), HEADER);
});
