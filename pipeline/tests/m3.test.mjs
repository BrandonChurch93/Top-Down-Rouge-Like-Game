// M3 (kit/07-QUALITY-BAR.md): the plan's numbers equal the built data.
// The first tests are the fixtures of the plan's own check scripts in game-plan/model/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sourcePath } from '../lib/source-path.mjs';
import { spawnSync } from 'node:child_process';
import { ROOT, DATA, OVERRIDES, CHECKS, runCheck, planFixtures, loadData, near, numbersIn, sameNumbers } from './helpers.mjs';
import { verifyData } from '../lib/verify.mjs';

// The one line of a kept output that counts the files of the folder it is run in. It is compared with the
// counts masked, because the kept output is of Nov 28, 2026, and the plan folder has grown since (see the report).
const FILE_COUNT_LINE = /^(MEASURED Names scan: )\d+( Markdown files in game-plan\/ and )\d+( outside it)/;
const mask = (text) => text.split('\n').map((l) => l.replace(FILE_COUNT_LINE, '$1N$2N$3')).join('\n');

for (const name of CHECKS) {
  test(`M3 check script as it stands: check_${name}.py exits 0 and prints its kept output (one line may differ only in its count of files scanned, and is then printed)`, () => {
    const r = runCheck(name);
    assert.equal(r.status, 0, `check_${name}.py ended with ${r.status}: ${r.stderr.slice(-600)}`);
    if (r.stdout !== r.kept) {
      const a = r.stdout.split('\n'), b = r.kept.split('\n');
      const lines = a.map((l, i) => (l === b[i] ? null : i + 1)).filter((x) => x !== null);
      assert.equal(mask(r.stdout), mask(r.kept), `check_${name}.py does not print its kept output (lines ${lines.join(', ')})`);
      assert.ok(lines.length === 1 && FILE_COUNT_LINE.test(a[lines[0] - 1]), 'only the file count line may differ');
      console.log(`NOTE check_${name}.py: equal to the kept output but for line ${lines[0]}, the count of files scanned.\n  now:  ${a[lines[0] - 1]}\n  kept: ${b[lines[0] - 1]}`);
    }
  });
}

test('M3 the check scripts leave the planning record as it was (git sees no change under game-plan/)', () => {
  const r = spawnSync('git', ['status', '--porcelain', '--', 'game-plan', 'PLAN.md'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, '');
});

test('M3 data equals plan plus overrides: every setting stands on its plan file and line; none differs', () => {
  const v = verifyData(DATA, ROOT, OVERRIDES);
  assert.ok(v.read > 0);
  assert.deepEqual(v.differ, []);
  const manifest = loadData('MANIFEST.json');
  assert.equal(v.read, manifest.counts.settings);
  assert.equal(v.overrideRows, manifest.counts.overrideRows);
  console.log(`settings read: ${v.read}; differ: ${v.differ.length}; rows of pipeline/OVERRIDES.tsv: ${v.overrideRows}; strings: ${v.strings}; sound rows: ${v.soundRows}`);
});

test('M3 fixture check_feel.py: the data holds every setting of the section 8 table with the same text', () => {
  const fx = planFixtures().check_feel, S = loadData('settings.json'), P = loadData('provenance/settings.json');
  const names = Object.keys(fx);
  assert.ok(names.length > 0);
  // the plan's text of a setting a line of pipeline/OVERRIDES.tsv changes is the one the line's record keeps
  const planRaw = (n) => P[n].overridden?.plan_value ?? S[n].raw;
  const bad = names.filter((n) => !(S[n] && ((P[n].file.endsWith('BALANCE-feel.md') && planRaw(n) === fx[n]) || (P[n].also ?? []).some((o) => o.file.endsWith('BALANCE-feel.md') && o.raw === fx[n]))));
  assert.deepEqual(bad, []);
  console.log(`check_feel.py reads ${names.length} settings; the data holds ${names.length - bad.length} of them with the same text`);
});

test('M3 fixture check_build.py: the data holds what find_setting, relic and perm read', () => {
  const fx = planFixtures().check_build, S = loadData('settings.json'), P = loadData('provenance/settings.json');
  const bad = [];
  let n = 0, unread = [];
  for (const [name, got] of Object.entries(fx.find_setting)) {
    if (got === null) { unread.push(name); continue; } // the script's own reader finds no value of this name in its file
    n++;
    const want = Array.isArray(got) ? got : [got];
    const s = S[name];
    if (!s) { bad.push(`${name}: not in the data`); continue; }
    const texts = [s.raw, ...(P[name].also ?? []).filter((o) => o.file.endsWith('BALANCE-build.md')).map((o) => o.raw)].filter((t) => typeof t === 'string');
    const mine = Array.isArray(s.value) ? s.value : [s.value];
    const ok = (s.parsed && mine.every((x) => typeof x === 'number') && (sameNumbers(mine, want) || (!Array.isArray(got) && near(mine[0], got))))
      || texts.some((t) => sameNumbers(numbersIn(t), want) || (!Array.isArray(got) && near(numbersIn(t)[0], got)));
    if (!ok) bad.push(`${name}: the script reads ${JSON.stringify(got)}, the data holds ${JSON.stringify(s.raw)}`);
  }
  for (const [name, ranks] of Object.entries(fx.relic)) {
    for (const [rank, fields] of Object.entries(ranks)) {
      n++;
      const v = S[name]?.value?.[`Rank ${rank}`];
      const mine = Array.isArray(v) ? v : [v];
      if (!sameNumbers(mine, fields)) bad.push(`${name} rank ${rank}: the script reads ${JSON.stringify(fields)}, the data holds ${JSON.stringify(v)}`);
    }
  }
  for (const [name, got] of Object.entries(fx.perm)) {
    n++;
    // perm() reads the first number of the upgrade's row of BALANCE.md section 9 (a percent or a flat worth);
    // the data holds the worth of one rank as BALANCE.md's setting table gives it (a share or the same flat worth).
    const v = S[name]?.value;
    if (!(near(v, got) || near(v * 100, got))) bad.push(`${name}: the script reads ${got}, the data holds ${v}`);
  }
  assert.deepEqual(bad, []);
  console.log(`check_build.py: ${n} readings compared, 0 differ; ${unread.length} name(s) its own reader does not find in its file: ${unread.join(', ') || 'none'}`);
});

test('M3 fixture check_settings.py: the data holds the three tables it parses, cell for cell', () => {
  const fx = planFixtures().check_settings, T = loadData('plan-tables/GAME-PLAN-settings.json'), S = loadData('settings.json'), P = loadData('provenance/settings.json');
  const lines = loadData('provenance/plan-tables.json'), at = lines['GAME-PLAN-settings'].tables;
  const strip = (rows) => rows.map((r) => r.map((c) => c.trim()));
  let rows = 0;
  for (const [key, head] of [['master', 'Master settings table'], ['save', 'Save and About rows'], ['bindings', 'Bindings for every screen']]) {
    const t = T.tables.find((x) => x.section[x.section.length - 1].startsWith(head));
    assert.ok(t, `no table under ${head}`);
    // The master table alone may bear rows an addendum of the kit lays into it (pipeline/lib/addendarows.mjs, by the
    // rows of pipeline/addenda-rows.where.tsv; the lead's orders pr478 and pr508 (2) of Dec 16, 2026). Such a row is
    // no row of the plan's file: its place in rowLines holds no line and the table's `laid` names it. The plan's own
    // rows, in their order, are the script's, row for row and cell for cell, and none of them bears the key; every
    // other row is one `laid` names, by a paper that stands on the disk in the folder of the addenda.
    const plans = key === 'master' ? t.rows.filter((_, i) => at[t.id].rowLines[i] !== null) : t.rows;
    assert.deepEqual(strip(plans), strip(fx[key]), `${head}: the rows differ`);
    if (key === 'master') {
      const laid = at[t.id].laid ?? [];
      assert.equal(at[t.id].rowLines.length, t.rows.length, `${head}: the rows and their lines one for one`);
      assert.deepEqual(t.rows.map((_, i) => i).filter((i) => at[t.id].rowLines[i] === null), laid.map((l) => l.row), `${head}: the rows with no line of the plan's file are the rows an addendum laid, and no row of the plan bears the key`);
      for (const l of laid) assert.ok(path.dirname(l.file) === 'kit/addenda' && fs.statSync(path.join(ROOT, sourcePath(l.file)), { throwIfNoEntry: false })?.isFile(), `${head}: row ${l.row} names ${l.file}, which is no paper that stands in kit/addenda`);
      assert.equal(t.rows.length, fx[key].length + laid.length, `${head}: the plan's rows and the laid ones, and no other`);
      // THE COUNT OF THE ROWS AN ADDENDUM LAID IS HELD: ONE, the lead's number (pr508 (2) (a) of Dec 16, 2026), in
      // every table of every file of the plan together, and that one is of this table. A second row laid later
      // falls here until his word.
      const everywhere = Object.values(lines).flatMap((f) => Object.values(f.tables)).reduce((n, x) => n + (x.laid ?? []).length, 0);
      assert.equal(everywhere, 1, 'the rows an addendum laid, in every table of the plan: the lead holds one (pr508 (2) (a))');
      assert.equal(laid.length, everywhere, `${head}: every row an addendum laid is of this table`);
    }
    rows += plans.length;
  }
  const bad = [];
  for (const row of fx.master) {
    const name = row[2].replace(/`/g, '');
    const s = S[name];
    const here = s && ((P[name].file.endsWith('GAME-PLAN-settings.md') && s.raw === row[3]) || (P[name].also ?? []).some((o) => o.file.endsWith('GAME-PLAN-settings.md') && o.raw === row[3]));
    if (!here) bad.push(name);
  }
  assert.deepEqual(bad, []);
  console.log(`check_settings.py: ${rows} table rows equal; ${fx.master.length} player settings in the data with the same default`);
});

test('M3 fixture check_catalogue.py: the data holds the bodies the script builds, by id and name', () => {
  const fx = planFixtures().check_catalogue, T = loadData('plan-tables/GAME-PLAN-catalogue.json');
  assert.deepEqual(fx.errors, []);
  const mine = new Map();
  for (const t of T.tables) if (t.header[0] === 'ID' && t.header[1] === 'Shown name' && t.header.includes('Kind and role')) for (const r of t.rows) mine.set(r[0].replace(/`/g, ''), r[1]);
  const bad = fx.bodies.filter((b) => mine.get(b.id) !== b.name).map((b) => b.id);
  assert.deepEqual(bad, []);
  assert.equal(mine.size, fx.bodies.length);
  console.log(`check_catalogue.py builds ${fx.bodies.length} bodies; the data holds ${mine.size} with the same id and name`);
});

test('M3 fixture check_weapons.py: every number of the weapon rows the script holds is a setting of that weapon in the data', () => {
  const fx = planFixtures().check_weapons, S = loadData('settings.json'), P = loadData('provenance/settings.json');
  let ok = 0;
  const bad = [], flags = [];
  for (const [weapon, rows] of Object.entries(fx.rows)) {
    const mine = Object.keys(S).filter((n) => Object.values(P[n].columns ?? {}).some((c) => c.startsWith(`${weapon}:`)));
    assert.ok(mine.length > 0, `no setting of ${weapon} in the data`);
    assert.equal(rows.length, 6, `${weapon}: ranks 1 to 5 and the evolved form`);
    for (const key of [...new Set(rows.flatMap((r) => Object.keys(r)))]) {
      const five = rows.slice(0, 5).map((r) => r[key]);
      const miss = (what, values) => (values.every((v) => typeof v === 'boolean') ? flags : bad).push(`${weapon}.${key} ${what} ${JSON.stringify(values)}`);
      if (five.every((v) => v !== undefined)) {
        const hit = mine.some((n) => { const v = S[n].value; return Array.isArray(v) ? v.length === 5 && v.every((x, i) => x === five[i]) : five.every((x) => x === v); });
        if (hit) ok++; else miss('ranks 1 to 5', five);
      } else if (five.some((v) => v !== undefined)) miss('some ranks', five);
      const evolved = rows[5][key];
      if (evolved !== undefined) {
        if (mine.some((n) => !Array.isArray(S[n].value) && S[n].value === evolved)) ok++; else miss('evolved', [evolved]);
      }
    }
  }
  assert.deepEqual(bad, [], 'a number the script holds is not in the data');
  console.log(`check_weapons.py: ${ok} rank rows and evolved values of ${Object.keys(fx.rows).length} weapons found in the data; yes/no flags of the script with no one setting: ${flags.join('; ') || 'none'}`);
});
