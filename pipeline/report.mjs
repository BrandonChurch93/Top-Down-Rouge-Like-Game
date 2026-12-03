#!/usr/bin/env node
// Writes the results sheet of the data pipeline to stdout: what was read, what was not parsed, the plan's
// check scripts beside their kept outputs, the tests, the data set's hash on two runs, and what of the plan
// is not yet read into data. It measures; it types no result.   node pipeline/report.mjs > results.txt
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';
import { buildData } from './lib/build.mjs';
import { verifyData } from './lib/verify.mjs';
import { parseMd } from './lib/md.mjs';
import { cmp } from './lib/util.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = [];
const say = (s = '') => out.push(s);
const head = (s) => { say(); say(s); say('='.repeat(s.length)); };
const sh = (cmd, args) => { try { return execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8' }).trim(); } catch { return 'UNKNOWN'; } };
const now = () => new Intl.DateTimeFormat('en-US', { timeZone: 'America/Boise', dateStyle: 'medium', timeStyle: 'long' }).format(new Date());

const a = buildData(ROOT), b = buildData(ROOT);
const m = a.manifest, c = m.counts;
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/showcase.json'), 'utf8'));
const planDir = path.dirname(config.plan.door);
const J = (name) => JSON.parse(a.files[name]);

say(`${config.name} - Data Pipeline Results`);
say(`Made by pipeline/report.mjs at ${now()} (Mountain Time). Every number below was measured by this run unless a line says otherwise.`);
say(`Branch: ${sh('git', ['rev-parse', '--abbrev-ref', 'HEAD'])}; commit: ${sh('git', ['rev-parse', 'HEAD'])}; plan commit (config/showcase.json, plan.commit): ${m.planCommit} (${m.planCommitFull}); every plan file read is the file of that commit: ${m.planFilesAreOfPlanCommit}`);
say(`Node ${process.version}; ${sh('python3', ['--version'])}`);

head('1. The pass evidence of M3 (kit/07-QUALITY-BAR.md)');
say(`settings read: ${c.settings} (${c.settingsFromTables} from setting tables, ${c.settingsFromSentences} from sentences and table cells of the form \`name\` = value)`);
const v = verifyData(path.join(ROOT, config.paths.data), ROOT, path.join(ROOT, config.plan.overrides));
say(`settings checked against their plan lines by pipeline/lib/verify.mjs: ${v.read} (and ${v.strings} strings, ${v.soundRows} sound rows); settings that differ from the plan plus the overrides: ${v.differ.length}`);
say(`rows of pipeline/OVERRIDES.tsv: ${c.overrideRows}`);
say(`settings parsed: ${c.settingsParsed}; kept as the plan's text, not parsed: ${c.settingsNotParsed}; not parsed, all kinds: ${c.notParsed}; settings that differ between two places of the plan: ${c.differInsideThePlan}`);
say(`strings: ${c.strings} (${c.stringsInTextFile} in the text file, ${c.stringsInOtherFiles} in other plan files); rank cards: ${c.rankCards}; placeholders: ${c.placeholders}`);
say(`sound events: ${c.soundCues}; music: ${c.music}`);
say(`plan tables carried as the plan's cells: ${c.planTables} (${c.planTableRows} rows); interface lists: ${c.uiFiles}`);
say(`first run: ${JSON.stringify(c.firstRun)}`);
say(`levels: ${JSON.stringify(c.levels)}`);
say(`catalogue: ${JSON.stringify(c.catalogue)}`);
say(`enemy cards (labelled bullets of the enemies, elites and lords files): ${JSON.stringify(c.enemyCards)}`);

head('2. The data set\'s hash on two runs');
say(`run 1: ${a.manifest.dataSetHash}`);
say(`run 2: ${b.manifest.dataSetHash}`);
const sameBytes = Object.keys(a.files).length === Object.keys(b.files).length && Object.keys(a.files).every((n) => a.files[n] === b.files[n]);
say(`equal: ${a.manifest.dataSetHash === b.manifest.dataSetHash}; every made file the same bytes on both runs: ${sameBytes} (${Object.keys(a.files).length} files)`);
say(`the hash covers: ${m.dataSetHashCovers}`);
const committed = spawnSync(process.execPath, ['pipeline/data.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
say(`node pipeline/data.mjs --check (a fresh build against the committed src/data/): exit ${committed.status}; ${committed.stdout.trim().split('\n').filter((l) => /check|equal|differ/i.test(l)).join(' | ')}`);

head('3. The files read, and the count of settings from each');
say('settings | bytes | sha256 (first 16) | file');
for (const [file, s] of Object.entries(m.sources).sort(([x], [y]) => cmp(x, y))) say(`${String(c.settingsByFile[file] ?? 0).padStart(8)} | ${String(s.bytes).padStart(7)} | ${s.sha256.slice(0, 16)} | ${file}`);
say(`${String(c.settings).padStart(8)} | settings in all, from ${Object.keys(c.settingsByFile).length} files; ${Object.keys(m.sources).length} plan files read`);

head(`4. Not parsed: ${c.notParsed} (${c.settingsNotParsed} of them settings whose value is kept as the plan's text)`);
for (const n of J('provenance/not-parsed.json')) say(`- [${n.what}] ${n.name} | ${n.file}:${n.line}${n.raw ? ` | plan text: ${n.raw}` : ''} | ${n.why ?? ''}`);

head('5. The five check scripts of the plan, as they stand, beside their kept outputs');
for (const name of ['settings', 'build', 'catalogue', 'feel', 'weapons']) {
  const r = spawnSync('python3', ['-B', path.join(config.plan.model, `check_${name}.py`)], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  const kept = fs.readFileSync(path.join(ROOT, config.plan.model, `check_${name}_output.txt`), 'utf8');
  const now_ = (r.stdout ?? '').split('\n'), was = kept.split('\n');
  const diff = [];
  for (let i = 0; i < Math.max(now_.length, was.length); i++) if (now_[i] !== was[i]) diff.push(i);
  say(`check_${name}.py: exit ${r.status}; printed ${now_.length - 1} lines; kept output ${was.length - 1} lines; ${diff.length === 0 ? 'EQUAL to the kept output, byte for byte' : `NOT EQUAL: ${diff.length} line(s) differ`}`);
  for (const i of diff.slice(0, 12)) { say(`    line ${i + 1} now : ${now_[i] ?? '(none)'}`); say(`    line ${i + 1} kept: ${was[i] ?? '(none)'}`); }
  if (r.status !== 0) say(`    stderr: ${(r.stderr ?? '').trim().split('\n').slice(-3).join(' / ')}`);
  const last = now_.filter((l) => l.trim()).slice(-1)[0] ?? '';
  say(`    its last line: ${last}`);
}

head('6. The tests (node --test pipeline/tests/)');
const t = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'pipeline/tests/'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
for (const l of t.stdout.split('\n')) if (/^(ok|not ok) /.test(l) || /^# (tests|pass|fail|cancelled|skipped|todo) /.test(l)) say(l);
say(`exit ${t.status}`);
say('What the tests printed beside their results:');
for (const l of t.stdout.split('\n')) if (/^# /.test(l) && !/^# (Subtest|tests|pass|fail|cancelled|skipped|todo|suites|duration_ms)/.test(l)) say(`  ${l.slice(2)}`);

head('7. What of the plan is not yet read into data, by file and section');
say('A section is counted as read when a setting of the data stands in it, or one of its tables is carried, or a made view (first run, rosters, levels, boss cards, enemy cards, weapons, catalogue, text, sound) is read from it.');
say('The prose and the bullet lines of a section are not data anywhere but in the rosters (the field line and the labelled lines of each body), the enemy cards (every bullet "- **Label**: text" of the enemies, elites and lords files) and the headings of the boss cards.');
const settingsProv = J('provenance/settings.json'), tablesProv = J('provenance/plan-tables.json');
const ranges = [];
const add = (file, line, endLine, view) => ranges.push({ file, line, endLine, view });
const fr = J('provenance/first-run.json');
for (const [need, v] of Object.entries(fr)) for (const s of v.sections) add(s.file, s.line, s.endLine, `first run (${need})`);
for (const cdp of fr.levelBosses.cards) add(cdp.file, cdp.line, cdp.endLine, 'first run (boss cards)');
for (const l of J('provenance/rosters.json').lands) for (const bd of l.bodies) add(l.file, bd.line, Math.max(bd.fields, ...Object.values(bd.lines)), 'rosters');
const lv = J('provenance/levels.json');
for (const l of lv.lands) { for (const x of l.levels) for (const n of x.lines) add(l.file, n, n, 'levels'); for (const n of l.roles?.rowLines ?? []) add(l.file, n, n, 'levels'); if (l.lord) add(l.lord.file, l.lord.line, l.lord.endLine, 'levels (lord)'); }
for (const list of Object.values(J('provenance/boss-cards.json'))) for (const x of list) add(x.file, x.line, x.endLine, 'boss cards');
for (const x of J('provenance/enemy-cards.json').cards) add(x.file, x.line, Math.max(x.line, ...Object.values(x.fields)), 'enemy cards');
const wp = J('provenance/weapons.json');
for (const k of ['weapons', 'fusions']) for (const v of Object.values(wp[k])) for (const s of v.sections ?? []) add(v.file, s.line, s.endLine, 'weapons');
for (const g of Object.values(J('provenance/catalogue.json'))) add(g.file, g.headerLine, Math.max(g.headerLine, ...Object.values(g.lines)), 'catalogue');
let notRead = 0, tablesOnly = 0, read = 0;
const lines7 = [];
for (const file of Object.keys(m.sources).filter((f) => f.endsWith('.md') && f.startsWith(`${planDir}/`)).sort(cmp)) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const md = parseMd(text);
  const whole = file === config.plan.text ? 'text (every string under its key)' : null;
  const slug = file.slice(planDir.length + 1).replace(/\.md$/, '').replace(/\//g, '--');
  const carried = new Set(Object.values(tablesProv[slug]?.tables ?? {}).map((x) => x.headerLine));
  const tops = md.headings.filter((h) => h.level === 2);
  const secs = [{ text: '(before the first section)', line: 1 }, ...tops].map((h, i, arr) => ({ ...h, endLine: (arr[i + 1]?.line ?? md.lines.length + 1) - 1 }));
  const fileLines = [];
  for (const s of secs) {
    const inS = (n) => n >= s.line && n <= s.endLine;
    const nSettings = Object.values(settingsProv).filter((p) => p.file === file && inS(p.line)).length;
    const tables = md.tables.filter((x) => inS(x.line));
    const nCarried = tables.filter((x) => carried.has(x.line)).length;
    const views = [...new Set(ranges.filter((r) => r.file === file && r.line <= s.endLine && r.endLine >= s.line).map((r) => r.view.replace(/ \(.*/, '')))];
    if (whole) views.push(whole);
    const body = md.lines.slice(s.line, s.endLine).filter((l) => l.trim()).length;
    if (body === 0) continue;
    let status;
    if (views.length) { status = `read into: ${views.join(', ')}`; read++; }
    else if (nSettings) { status = 'settings only'; read++; }
    else if (nCarried) { status = 'tables carried as the plan\'s cells only (no made view)'; tablesOnly++; }
    else { status = 'NOT READ'; notRead++; }
    if (!views.length) fileLines.push(`    L${s.line} ${s.text} | ${body} lines | settings ${nSettings} | tables ${nCarried} of ${tables.length} carried | ${status}`);
  }
  if (fileLines.length) { lines7.push(`  ${file}`); lines7.push(...fileLines); }
}
say(`sections (second-level headings) with text in the plan files read: ${read + tablesOnly + notRead}; read into a made view or holding settings: ${read}; tables carried only: ${tablesOnly}; NOT READ: ${notRead}`);
say('The sections that no made view is read from:');
for (const l of lines7) say(l);
say();
say('Files of the planning record that the pipeline does not read at all:');
const tracked = sh('git', ['ls-files', planDir, config.plan.composed, config.plan.interfaceKit]).split('\n').filter((f) => !/\.(png|jpg|jpeg|webp|ttf|gif|mp4|wav|mp3|ogg)$/i.test(f));
const unread = tracked.filter((f) => !Object.hasOwn(m.sources, f));
const byDir = {};
for (const f of unread) (byDir[path.dirname(f)] ??= []).push(path.basename(f));
for (const [d, fs_] of Object.entries(byDir).sort(([x], [y]) => cmp(x, y))) say(`  ${d}/ (${fs_.length}): ${fs_.length > 24 ? `${fs_.slice(0, 24).join(', ')}, ...` : fs_.join(', ')}`);
say('(pictures, fonts and other binary files are left out of this list; only the files of the sparse checkout are seen)');
process.stdout.write(out.join('\n') + '\n');
