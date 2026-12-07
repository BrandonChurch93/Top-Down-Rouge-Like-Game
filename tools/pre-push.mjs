#!/usr/bin/env node
// The step before a push (the lead's order by mail, Dec 6, 2026, 4:46 PM MT: "node tools/pre-push.mjs runs
// nice npx vitest run tests/tools and exits 1 on a red"; "I call it before each push of a head from the next
// round on"). Two heads of round T53 were pushed with a red of tests/tools/git-reads.test.ts that this
// folder's run names in a minute: a file of the code that called git for an object by name and had no row.
//
// The head of round T54 was pushed with a red of tests/sim/contract/world-bolt-path.test.ts, a guard that
// reads the tree of src and went red only where two pieces met; the tools' tests alone were green. So (the
// lead's order of Dec 6, 2026, 6:06 PM MT, ruled 6:08 PM: "the WHOLE folder tests/sim/contract joins the
// quick check beside tests/tools ... each folder on its own line with its files and tests") the step rides
// that folder too: MEASURED on that head, alone, 89 files, 652 tests, 16 s.
//
//   node tools/pre-push.mjs                      rides tests/tools, then tests/sim/contract
//   node tools/pre-push.mjs <folder> [<folder>]  rides the folders of tests named, from the repo's root
//
// WHAT IT DOES: it rides each folder in a run of its own, one after the other, by the runner of the tests,
// niced, with the runner's own print passed through, and reads each run's report by name. A red folder does
// not stop the next: every folder is ridden and said. It then says, a line a thing, each line led by
// "pre-push: ": the two hours (Mountain Time) and the head it stood on; for each folder the line it rode
// with its exit code and the counts (files, tests passed, failed, skipped, to do), every red by its file
// and its test, what did not run, and (where more folders than one are ridden) its seconds with passed or
// refused and why; the host (free disk, what rode beside); and PASS or REFUSED as its last line, a REFUSED
// of several folders naming each folder that refused.
//
// EXIT CODE 0: the push may go. EXIT CODE 1: no push. It is 1 where
//   - a test or a file of any folder is red, or a runner ended red;
//   - a report was not read, or holds no test, or lacks a test file of its folder;
//   - a folder named holds no test file (no run is started then);
//   - a test that did not run says in its own words that this host could not ride it (the lead's ruling of
//     Dec 6, 2026, 3:48 AM MT: "an unfit host never turns a step green"; tools/lib/gate-host.mjs).
// It pushes nothing, writes nothing in the repo and changes no file: the push is its caller's.
// A red by a time limit alone is named as such; it is run again alone and never passed by hand.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { boundOf, hostOf, NOT_MEASURED, redsOf } from './lib/gate-host.mjs';
import { testsOf } from './lib/gate2.mjs';

/**
 * The folders the step rides where none is named, in their order (`folder` is the first, the tools' own),
 * and how a file of tests ends (vite.config.ts: `tests/**\/*.test.ts`).
 */
export const PRE_PUSH = { folder: 'tests/tools', folders: ['tests/tools', 'tests/sim/contract'], ending: '.test.ts' };

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * The line the step rides: the runner of the tests over one folder, niced, with its own print and a report
 * by name written to `reportPath`. `words` is the line as a builder would type it.
 * @param {string} folder @param {string} reportPath
 */
export function commandOf(folder, reportPath) {
  return {
    program: 'nice',
    args: ['npx', 'vitest', 'run', folder, '--reporter=default', '--reporter=json', `--outputFile.json=${reportPath}`],
    words: `nice npx vitest run ${folder}`,
  };
}

/**
 * Every file of tests under a folder, the folders under it too, named from the repo's root, in order; null
 * where the folder does not stand.
 * @param {string} root the repo's folder @param {string} folder from the root @returns {string[] | null}
 */
export function testFilesOf(root, folder) {
  const top = join(root, folder);
  if (!existsSync(top) || !statSync(top).isDirectory()) return null;
  const out = [];
  const walk = (dir, name) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(dir, e.name), `${name}/${e.name}`);
      else if (e.name.endsWith(PRE_PUSH.ending)) out.push(`${name}/${e.name}`);
    }
  };
  walk(top, folder.replace(/\/+$/, ''));
  return out.sort();
}

/**
 * What a ride says: the counts, a line a thing, and whether the push may go. Nothing is run here.
 * PICK (the lead's order by mail of Dec 6, 2026, 4:46 PM MT names a red and, by my mail of 3:52 PM that it
 * took, a test the host could not ride; it names no run that reads green and did not ride the folder): the
 * step also refuses where the report was not read, holds no test, or lacks a test file that stands under
 * the folder, so that a green line is never said of tests that did not ride. Easy to undo: the three
 * refusals so marked below.
 * @param {{ folder: string, code: number | null, report: any, root: string, onDisk: string[], fault?: string | null }} m
 *   `code` the runner's exit code (null: it did not start or was killed); `report` its parsed JSON report or
 *   null; `onDisk` the test files under the folder; `fault` what kept the run or its report from being read
 * @returns {{ ok: boolean, counts: { files: number, filesFailed: number, tests: number, passed: number, failed: number, skipped: number, todo: number } | null, lines: string[] }}
 */
export function verdictOf(m) {
  const line = commandOf(m.folder, '').words;
  const head = `${line}: exit code ${m.code ?? 'none'}`;
  if (!m.report || !Array.isArray(m.report.testResults)) {
    // (a refusal of the reading marked above this function)
    return { ok: false, counts: null, lines: [`${head}; no report by name`, `REFUSED: no report of the tests was read${m.fault ? ` (${m.fault})` : ''}: no push`] };
  }
  const tests = testsOf(m.report, m.root);
  const files = m.report.testResults;
  const of = (status) => tests.filter((t) => t.status === status).length;
  const counts = {
    files: files.length,
    filesFailed: files.filter((f) => f.status === 'failed').length,
    tests: tests.length,
    passed: of('passed'),
    failed: of('failed'),
    skipped: 0,
    todo: of('todo'),
  };
  counts.skipped = counts.tests - counts.passed - counts.failed - counts.todo;
  const lines = [
    `${head}; ${plural(counts.files, 'file')} (${counts.files - counts.filesFailed} passed, ${counts.filesFailed} failed); ` +
      `${plural(counts.tests, 'test')}: ${counts.passed} passed, ${counts.failed} failed, ${counts.skipped} skipped, ${counts.todo} todo`,
  ];
  const reds = redsOf(m.report, m.root);
  reds.forEach((r, i) => {
    const name = r.titles.length ? `${r.file} > ${r.titles.join(' > ')}` : `${r.file}, the file itself`;
    const kind = r.kind === 'limit'
      ? ` (BY A TIME LIMIT ALONE, ${r.ms} ms: run it again alone and name both times; it is never passed by hand)`
      : r.kind === 'disk' ? ` (A FULL DISK IN ITS WORDS: "${r.line}": run its file again alone)` : '';
    lines.push(`RED ${i + 1} of ${reds.length}: ${name}${kind}`);
  });
  const bound = boundOf('PASS', tests);
  lines.push(bound.words);
  const front = m.root.endsWith('/') ? m.root : `${m.root}/`;
  const rode = new Set(files.map((f) => (String(f.name).startsWith(front) ? String(f.name).slice(front.length) : String(f.name))));
  const lacking = (m.onDisk ?? []).filter((f) => !rode.has(f));
  const refuse = (words) => { lines.push(`REFUSED: ${words}`); return { ok: false, counts, lines }; };
  if (reds.length > 0) return refuse(`${plural(reds.length, 'red')} in ${line}, exit code ${m.code ?? 'none'}: no push`);
  if (m.code !== 0) return refuse(`the run ended with exit code ${m.code ?? 'none'} and its report names no red${m.fault ? ` (${m.fault})` : ''}: read its print; no push`);
  // (a refusal of the reading marked above this function)
  if (counts.tests === 0) return refuse(`the run rode no test of ${m.folder}: no push`);
  // (a refusal of the reading marked above this function)
  if (lacking.length > 0) return refuse(`${plural(lacking.length, 'test file')} of ${m.folder} did not ride (${lacking.join(', ')}): no push`);
  if (bound.state === NOT_MEASURED) return refuse(`${NOT_MEASURED}: a test that did not run says this host could not ride it, which is no pass: no push`);
  lines.push('PASS: the push may go');
  return { ok: true, counts, lines };
}

/**
 * What a call says of the folders it rode, in their order, and whether the push may go. Nothing is run here.
 * One folder is said exactly as `verdictOf` says it. Of more than one, each folder's lines stand together,
 * every line naming its folder, and end with the folder's seconds and `passed` or `refused:` with the
 * reason; the one last line is PASS where every folder passed, else REFUSED with the folders that refused.
 * @param {{ folder: string, seconds: number, verdict: ReturnType<typeof verdictOf> }[]} rides
 * @returns {{ ok: boolean, lines: string[] }}
 */
export function joinedOf(rides) {
  if (rides.length === 1) return { ok: rides[0].verdict.ok, lines: rides[0].verdict.lines };
  const lines = [];
  for (const r of rides) {
    for (const l of r.verdict.lines.slice(0, -1)) lines.push(l.includes(r.folder) ? l : `${r.folder}: ${l}`);
    const last = r.verdict.lines.at(-1) ?? '';
    const why = last.replace(/^REFUSED: /, '').replace(/: no push$/, '');
    lines.push(`${r.folder}: rode ${r.seconds} s; ${r.verdict.ok ? 'passed' : `refused: ${why}`}`);
  }
  const refused = rides.filter((r) => !r.verdict.ok).map((r) => r.folder);
  lines.push(refused.length === 0
    ? 'PASS: the push may go'
    : `REFUSED: ${refused.length} of ${plural(rides.length, 'folder')} refused (${refused.join(', ')}): no push`);
  return { ok: refused.length === 0, lines };
}

/** The hour in Mountain Time, as the lead's mails say it ("4:46:09 PM MST"). */
const hourOf = (date) => date.toLocaleTimeString('en-US', { timeZone: 'America/Boise', hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short' });

/**
 * The step: rides each folder and prints its lines. @param {string[]} argv the words after the script's name
 * @returns {number} the exit code
 */
export function main(argv) {
  const say = (words) => process.stdout.write(`pre-push: ${words}\n`);
  const root = resolve(import.meta.dirname, '..');
  if (argv.some((word) => word.startsWith('-'))) {
    say('REFUSED: the step takes folders of tests alone, each named from the repo\'s root (node tools/pre-push.mjs [folder ...]): no push');
    return 1;
  }
  const folders = [...new Set((argv.length > 0 ? argv : PRE_PUSH.folders).map((word) => word.replace(/\/+$/, '')))];
  // Every folder is read before any run: a folder that holds no test file starts no run of any.
  const onDiskOf = new Map();
  for (const folder of folders) {
    const onDisk = testFilesOf(root, folder);
    if (!onDisk || onDisk.length === 0) {
      say(`REFUSED: ${folder} holds no test file (${onDisk ? `no file that ends ${PRE_PUSH.ending}` : 'no such folder'}): no push`);
      return 1;
    }
    onDiskOf.set(folder, onDisk);
  }
  const host = hostOf(root);
  const git = (args) => { const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' }); return r.status === 0 ? r.stdout : null; };
  const sha = git(['rev-parse', 'HEAD'])?.trim() ?? 'a head NOT READ';
  const changed = git(['status', '--porcelain'])?.split('\n').filter((l) => l.trim() !== '').length ?? null;
  const dir = mkdtempSync(join(tmpdir(), 'pre-push-'));
  // Each run is one of its own: where the step is itself started by a test, the runner's words to its
  // workers (VITEST...) are not passed on to it.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('VITEST')));
  const began = new Date();
  // PICK (the lead's order by mail of Dec 6, 2026, 6:06 PM MT, ruled 6:08 PM, names the folders and that a
  // red second folder ends REFUSED naming it; it does not say whether a red first folder stops the step):
  // every folder is ridden though one before it was red, so that one call names every red of the head.
  // Easy to undo: stop the map at the first verdict that is not ok.
  const rides = folders.map((folder, i) => {
    const reportPath = join(dir, `report-${i}.json`);
    const cmd = commandOf(folder, reportPath);
    const from = Date.now();
    const r = spawnSync(cmd.program, cmd.args, { cwd: root, env, stdio: ['ignore', 'inherit', 'inherit'] });
    const seconds = Math.round((Date.now() - from) / 1000);
    let report = null;
    let fault = r.error ? r.error.message : r.signal ? `ended by ${r.signal}` : null;
    try {
      report = JSON.parse(readFileSync(reportPath, 'utf8'));
    } catch (e) {
      fault ??= `the report ${reportPath}: ${e instanceof Error ? e.message : String(e)}`;
    }
    return { folder, seconds, verdict: verdictOf({ folder, code: r.status, report, root, onDisk: onDiskOf.get(folder), fault }) };
  });
  const ended = new Date();
  rmSync(dir, { recursive: true, force: true });
  const v = joinedOf(rides);
  say(`began ${hourOf(began)}, ended ${hourOf(ended)} (${Math.round((ended.getTime() - began.getTime()) / 1000)} s), on ${sha}` +
    `${changed === null ? ', the working tree NOT READ' : changed === 0 ? ', the working tree clean' : `, with ${plural(changed, 'path')} of the working tree changed or new: the run is of this tree, not of the head alone`}`);
  for (const l of v.lines.slice(0, -1)) say(l);
  const beside = !host.beside
    ? 'what rode beside was NOT READ'
    : host.beside.length === 0
      ? 'nothing of the build\'s tools rode beside at the start'
      : `NOT ALONE at the start: ${plural(host.beside.length, 'process', 'processes')} of work beside (${host.beside.slice(0, 3).map((p) => `pid ${p.pid}: ${p.args}`).join('; ')}${host.beside.length > 3 ? ` and ${host.beside.length - 3} more` : ''}); a time limit that went red is run again alone`;
  say(`the host: free disk ${host.freeMb === null ? 'NOT READ' : `${host.freeMb} MB`} at the start; ${beside}`);
  say(v.lines.at(-1));
  return v.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = main(process.argv.slice(2));
