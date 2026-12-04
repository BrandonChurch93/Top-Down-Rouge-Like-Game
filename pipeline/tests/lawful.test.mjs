// pipeline/LAWFUL.tsv: the values a setting may not take, by a ruling. The data as made holds every line; the
// build, and so the data's check, refuses a value a line forbids when a line of the overrides lays it. No name
// and no number of the game is typed here: the settings, the rules and their numbers are the table's lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, OVERRIDES, loadData, tmpDir } from './helpers.mjs';
import { buildData } from '../lib/build.mjs';
import { LAWFUL_HEADER, LAWFUL_RULES, LawfulError, checkLawful, readLawful } from '../lib/lawful.mjs';

const tableName = 'pipeline/LAWFUL.tsv';
const tableText = fs.readFileSync(path.join(ROOT, tableName), 'utf8');
const rows = readLawful(tableText, tableName);
const settings = loadData('settings.json'), prov = loadData('provenance/settings.json');
const REAL = fs.readFileSync(OVERRIDES, 'utf8');
// the values to try against a line: its own number, one under it and one over it
const tries = (r) => [r.bound - 1, r.bound, r.bound + 1];
const refused = (r) => tries(r).filter((v) => !LAWFUL_RULES[r.word](v, r.bound));
const kept = (r) => tries(r).filter((v) => LAWFUL_RULES[r.word](v, r.bound));
const refuses = (f, re) => assert.throws(f, (e) => e instanceof LawfulError && re.test(e.message), String(re));

test('lawful: every line names a setting of the data that holds a number, with its ruling, and the data as made holds the rule', () => {
  assert.ok(rows.length > 0);
  assert.equal(checkLawful(settings, prov, rows, tableName), rows.length);
  for (const r of rows) {
    const s = settings[r.setting];
    assert.ok(s && prov[r.setting], r.setting);
    assert.ok(s.kind === 'number' || (s.kind === 'list' && s.of === 'number'), r.setting);
    for (const v of [s.value].flat()) assert.ok(LAWFUL_RULES[r.word](v, r.bound), `${r.setting} = ${v} must be ${r.rule}`);
    assert.ok(r.why.length > 0 && r.ruled_by.length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(r.date), r.setting);
    assert.ok(refused(r).length > 0 && kept(r).length > 0, r.setting);
  }
});

test('lawful: the build and the data\'s check refuse a value a line forbids, laid by a line of the overrides', () => {
  const dir = tmpDir('lawful');
  for (const r of rows) {
    const s = settings[r.setting], p = prov[r.setting];
    assert.equal(s.kind, 'number', `${r.setting}: the test lays a line of the overrides over one number`);
    assert.ok(!REAL.split('\n').some((l) => l.split('\t')[0] === r.setting), `${r.setting} has a line of the real overrides`);
    refused(r).forEach((v, i) => {
      const file = path.join(dir, `${r.setting}-${i}.tsv`);
      fs.writeFileSync(file, REAL + [r.setting, p.file, String(p.line), s.raw, String(v), 'a test of the lawful values', r.date, 'the test'].join('\t') + '\n');
      const named = new RegExp(`${tableName.replace('.', '\\.')}:${r.tsvLine}: ${r.setting} = ${String(v).replace('.', '\\.')} is not lawful .*it must be ${r.rule}`);
      refuses(() => buildData(ROOT, { overridesFile: file }), named);
      if (i > 0) return;
      const c = spawnSync(process.execPath, [path.join(ROOT, 'pipeline/data.mjs'), '--check', '--overrides', file], { cwd: ROOT, encoding: 'utf8' });
      assert.equal(c.status, 1, c.stdout + c.stderr);
      assert.match(c.stderr, new RegExp(`FAILED: .*${r.setting} = ${String(v).replace('.', '\\.')} is not lawful`));
    });
  }
  fs.rmSync(dir, { recursive: true, force: true });
  assert.equal(fs.readFileSync(OVERRIDES, 'utf8'), REAL);
});

test('lawful: a value is held or refused by each word of a rule; a list is held number by number; the faults of a line are named', () => {
  const head = LAWFUL_HEADER.join('\t') + '\n';
  const line = (o = {}) => [o.setting ?? 'a_setting', o.rule ?? 'above 0', o.why ?? 'why', o.by ?? 'who', o.date ?? 'a date'].join('\t') + '\n';
  const data = (value, kind = 'number') => [{ a_setting: { kind, parsed: true, raw: String(value), value, ...(kind === 'list' ? { of: 'number' } : {}) } }, { a_setting: { file: 'a file', line: 1 } }];
  const held = (rule, value, kind) => checkLawful(...data(value, kind), readLawful(head + line({ rule })));
  for (const [rule, yes, no] of [['above 2', 2.5, 2], ['at least 2', 2, 1.5], ['under 2', 1.5, 2], ['at most 2', 2, 2.5], ['above -1', -0.5, -1]]) {
    assert.equal(held(rule, yes), 1, rule);
    refuses(() => held(rule, no), /is not lawful \(a file:1\): it must be /);
    assert.equal(held(rule, [yes, yes], 'list'), 1, rule);
    refuses(() => held(rule, [yes, no], 'list'), /is not lawful/);
  }
  // a value laid by a line of the overrides is named with the plan's value and the line
  const [s, p] = data(0);
  p.a_setting.overridden = { plan_value: '1', new_value: '0', overridesLine: 5 };
  refuses(() => checkLawful(s, p, readLawful(head + line())), /laid by pipeline\/OVERRIDES\.tsv:5 over the plan's 1, a file:1/);
  // the faults of the table and of a line
  refuses(() => readLawful(head.replace('rule', 'rules') + line()), /the header must be exactly/);
  refuses(() => readLawful(head + line({ rule: 'over 0' })), /is none of/);
  refuses(() => readLawful(head + line({ rule: 'above' })), /is none of/);
  refuses(() => readLawful(head + line({ why: '' })), /the column why is empty/);
  refuses(() => readLawful(head + line().replace(/\t[^\t]*\n$/, '\n')), /columns/);
  refuses(() => readLawful(head + line() + line()), /has two lines with the rule/);
  assert.equal(readLawful(head + line() + line({ rule: 'under 3' })).length, 2);
  refuses(() => checkLawful(...data(1), readLawful(head + line({ setting: 'another' }))), /is gone from the data/);
  refuses(() => checkLawful(...data('a word', 'word'), readLawful(head + line())), /holds no number/);
  refuses(() => checkLawful(...data([], 'list'), readLawful(head + line())), /holds no number/);
});
