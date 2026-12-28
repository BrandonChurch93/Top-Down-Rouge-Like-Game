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
// The same head held four more reds that a file of tests finds in seconds (a clause over the stored rides,
// the page against the kit's register, a record that names a file's sum, the build's seams), and the data
// set had moved under every stored ride. So (the lead's ruling of Dec 6, 2026, 6:34 PM MT, YES to (a), (b)
// and (c) of my mail of 6:29 PM) the step also rides THE GUARDS, the files of the kept list
// tests/tools/guards.list.ts, as a third run, and says THE DATA SET on every call: the head's
// (src/data/MANIFEST.json, dataSetHash) against the one each stored ride of replays/ and judged/ names.
//
//   node tools/pre-push.mjs                      rides tests/tools, then tests/sim/contract, then the guards
//                                                (tests/tools without the files of PRE_PUSH.left, below)
//   node tools/pre-push.mjs <folder> [<folder>]  rides the folders of tests named, from the repo's root,
//                                                and not the guards
//   node tools/pre-push.mjs --data-moves         the same, for a round that means to move the data set: a
//                                                moved data set is then said and let by, and the last line
//                                                prints the word
//   node tools/pre-push.mjs --trailers           the trailers alone, no ride: seconds, for the moment
//                                                before a push
//
// WHAT IT DOES: it rides each folder in a run of its own, one after the other, by the runner of the tests,
// niced, with the runner's own print passed through, and reads each run's report by name. A red folder does
// not stop the next: every folder is ridden and said. It then says, a line a thing, each line led by
// "pre-push: ": the two hours (Mountain Time) and the head it stood on; for each folder the line it rode
// with its exit code and the counts (files, tests passed, failed, skipped, to do), every red by its file
// and its test, what did not run, and (where more folders than one are ridden) its seconds with passed or
// refused and why; the host (free disk, what rode beside); and PASS or REFUSED as its last line, a REFUSED
// of several folders naming each folder that refused. Before the host's line it says the data set, EQUAL or
// MOVED, and a guard that rode over a minute is named as no guard (said, not refused).
//
// THE TRAILERS (row O2899; the lead's ruling by mail, Dec 10, 2026, 9:58 PM MT, tb194 (4): "the trailer
// check is typed against the full sha of main, read from GitHub by its one ref, and the line of the step
// before a push is yours to build"): the call with no folder named also reads main from the remote by its
// one ref and holds every commit of the head over that sha to rule 3, the trailer once and as the last
// line (tools/lib/trailers.mjs). It says one line of it after the data set. The check as it was typed by
// hand, `git log origin/main..HEAD`, read a ref that a seat which fetches main by its full sha never moves.
//
// WHAT IT LEAVES (the lead's yes by mail, Dec 7, 2026, 5:23 AM MT: "build-same out of the quick check into
// the step after a push: YES if the whole npm test still rides it"): the files of PRE_PUSH.left are not
// ridden here on any call; the line of their folder names each, and tools/after-push.mjs rides them. They
// stay where they stand, so `npm test` rides them as before. MEASURED on b83a273d: tests/tools alone 73 s,
// of which tests/tools/build-same.test.ts 40.9 s.
//
// EXIT CODE 0: the push may go. EXIT CODE 1: no push. It is 1 where
//   - a test or a file of any folder is red, or a runner ended red;
//   - a report was not read, or holds no test, or lacks a test file of its folder;
//   - a folder named holds no test file, or the list of the guards is not read or names a file that does
//     not stand (no run is started then);
//   - the data set moved under a stored ride and `--data-moves` was not given, or the data set was not read;
//   - a commit of the head over main does not end with the trailer once, or main or the commits were not
//     read (the remote did not answer, or this clone does not hold the main it names);
//   - a test that did not run says in its own words that this host could not ride it (the lead's ruling of
//     Dec 6, 2026, 3:48 AM MT: "an unfit host never turns a step green"; tools/lib/gate-host.mjs).
// It pushes nothing, writes nothing in the repo and changes no file: the push is its caller's.
// A red by a time limit alone is named as such; it is run again alone and never passed by hand.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AS_MARKED_ENDING, asMarkedPathOf } from './lib/as-marked-reporter.mjs';
import { boundOf, hostOf, NOT_MEASURED, redsOf } from './lib/gate-host.mjs';
import { testsOf } from './lib/gate2.mjs';
import { readTrailers } from './lib/trailers.mjs';

/**
 * The folders the step rides where none is named, in their order (`folder` is the first, the tools' own),
 * and how a file of tests ends (vite.config.ts: `tests/**\/*.test.ts`).
 */
export const PRE_PUSH = {
  folder: 'tests/tools',
  folders: ['tests/tools', 'tests/sim/contract'],
  ending: '.test.ts',
  /** The kept list of the guards, and the name their run is said by. */
  guards: 'tests/tools/guards.list.ts',
  guardsName: 'the guards',
  /**
   * The runner's own word that turns its cache of modules off. Without it every runner this step starts
   * writes into a folder under node_modules, whatever word the caller's own runner was given (row O3622,
   * asked as a row by K1 on Dec 13, 2026, as the keeper's file of Dec 15, 2026 holds it: "hand the word on
   * to the runners they start").
   * PICK (work/OWED.md, row O3622: the row names no way of handing it on): the step gives the word to every
   * runner it starts and does not ask whether its caller had it. The word rides in the line (`args`) and
   * not in the line as said (`words`): that one stays the lead's line of Dec 6, 2026, and the name a
   * folder's verdict is said by. The other reading, the word only where the caller gives it, is this field
   * and its one use in commandOf taken out.
   */
  noCache: '--fsModuleCache=false',
  /**
   * The most a guard rides, in milliseconds: the lead's ruling of Dec 6, 2026, 6:34 PM MT, "a guard over 60 s
   * is named as no guard". A working value of this tool; no number of the game.
   */
  guardMostMs: 60 * 1000,
  /**
   * The files of tests the quick check leaves to the step after a push, a row a file: `reads` one of READS,
   * `why` the case. A row is a file under tests/ still: the whole run of the tests rides it.
   */
  left: [
    { file: 'tests/tools/build-same.test.ts', reads: 'build', why: 'the tests that bundle the site (twice for a linked node_modules; twice more for a caller that carries NODE_ENV, row O2896), 40.9 s of the 73 s of tests/tools when it was the first alone (MEASURED on b83a273d); only what the bundle takes in can move it' },
  ],
  /**
   * The tests that failed as marked (`it.fails`): the reporter that lists them, from the repo's root, how its
   * list ends after the path of the report by name, and how many of them a line names before it says "and N
   * more". A working value of this tool; no number of the game.
   */
  asMarked: { reporter: 'tools/lib/as-marked-reporter.mjs', ending: AS_MARKED_ENDING, named: 3 },
  /** Where the head names its data set, the folders of the stored rides, and the word that lets a move by. */
  manifest: 'src/data/MANIFEST.json',
  stored: ['replays', 'judged'],
  moves: '--data-moves',
  /** The word that reads the trailers alone (row O2899). */
  trailers: '--trailers',
};

/** What a guard reads: the words a row of the kept list may say. */
export const READS = ['tree', 'record', 'register', 'stored rides', 'build'];

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The reporter of the tests failed as marked, by its whole path: the runner takes a reporter of a file so. */
const AS_MARKED_REPORTER = fileURLToPath(new URL(`../${PRE_PUSH.asMarked.reporter}`, import.meta.url));

/**
 * The tests of a run that failed as marked, read from the list the reporter wrote beside the report by
 * name: each with its file from the repo's root and its titles. Where the list is not read `asMarked` is
 * null and `asMarkedFault` says why. Nothing is run.
 * @param {string} reportPath @param {string} root
 * @returns {{ asMarked: { file: string, titles: string[] }[] | null, asMarkedFault: string | null }}
 */
export function asMarkedOf(reportPath, root) {
  const path = asMarkedPathOf(reportPath);
  const front = root.endsWith('/') ? root : `${root}/`;
  try {
    const rows = JSON.parse(readFileSync(path, 'utf8')).asMarked;
    if (!Array.isArray(rows) || !rows.every((r) => typeof r?.file === 'string' && Array.isArray(r?.titles))) return { asMarked: null, asMarkedFault: `the list ${path} holds no list of tests` };
    return { asMarked: rows.map((r) => ({ file: r.file.startsWith(front) ? r.file.slice(front.length) : r.file, titles: r.titles.map(String) })), asMarkedFault: null };
  } catch (e) {
    return { asMarked: null, asMarkedFault: `the list ${path}: ${e instanceof Error ? e.message.split('\n')[0] : String(e)}` };
  }
}

/**
 * The line the step rides: the runner of the tests over one folder, niced, with its own print and a report
 * by name written to `reportPath`. `words` is the line as a builder would type it. Where `files` are given
 * (the guards) the run is over those files and `folder` is only the name the run is said by. Where `left`
 * are given the run is without those files, each by the runner's own word `--exclude`. Every line bears
 * PRE_PUSH.noCache behind what it rides over; `words` does not say it.
 * @param {string} folder @param {string} reportPath @param {string[]} [files] @param {string[]} [left]
 */
export function commandOf(folder, reportPath, files, left) {
  const over = files && files.length > 0 ? files : [folder];
  const without = (left ?? []).flatMap((file) => ['--exclude', file]);
  return {
    program: 'nice',
    args: ['npx', 'vitest', 'run', ...over, ...without, PRE_PUSH.noCache, '--reporter=default', '--reporter=json', `--outputFile.json=${reportPath}`, `--reporter=${AS_MARKED_REPORTER}`],
    words: `nice npx vitest run ${[...over, ...without].join(' ')}`,
  };
}

/**
 * The files of PRE_PUSH.left that stand under a folder, from the repo's root, in the list's order.
 * @param {string} folder from the root @returns {string[]}
 */
export function leftOf(folder) {
  const under = `${folder.replace(/\/+$/, '')}/`;
  return PRE_PUSH.left.map((row) => row.file).filter((file) => file.startsWith(under));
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
 * The tests that failed as marked (`it.fails`; the report by name calls them passed) are counted apart from
 * the passed and named, where the caller gives them (`asMarkedOf`): the first line then holds their count
 * between the passed and the failed, and a line of its own names them. Where none failed as marked the lines
 * read to the letter as they did; where the caller says the list was not read (null), a line says so and
 * they stand among the passed. Neither line refuses anything.
 * PICK (row O2884; the lead's mail of Dec 10, 2026, 4:58 PM MT, names what the line says of the tests failed
 * as marked and nothing of a ride that has none): the count "failed as marked (it.fails)" stands on the first
 * line only where it is over nothing, so that every line of a ride without one is unchanged. A wording;
 * easy to undo: the one clause of the first line.
 * @param {{ folder: string, files?: string[], left?: string[], code: number | null, report: any, root: string, onDisk: string[], fault?: string | null, asMarked?: { file: string, titles: string[] }[] | null, asMarkedFault?: string | null }} m
 *   `left` the files of the folder the run was without (leftOf): named in a line, and not held against it;
 *   `asMarked` the tests that failed as marked, their files from the repo's root (not given: not asked);
 *   `files` the files the run was over where it was not a folder's (the guards); `code` the runner's exit code (null: it did not start or was killed); `report` its parsed JSON report or
 *   null; `onDisk` the test files under the folder; `fault` what kept the run or its report from being read
 * @returns {{ ok: boolean, counts: { files: number, filesFailed: number, tests: number, passed: number, failed: number, skipped: number, todo: number } | null, lines: string[], asMarked?: { file: string, titles: string[] }[] | null }}
 *   `asMarked` those of the list that the report holds as passed, in the report's order (null: not read)
 */
export function verdictOf(m) {
  const left = m.left ?? [];
  const line = commandOf(m.folder, '', m.files, left).words;
  const head = `${line}: exit code ${m.code ?? 'none'}`;
  if (!m.report || !Array.isArray(m.report.testResults)) {
    // (a refusal of the reading marked above this function)
    return { ok: false, counts: null, lines: [`${head}; no report by name`, `REFUSED: no report of the tests was read${m.fault ? ` (${m.fault})` : ''}: no push`] };
  }
  const tests = testsOf(m.report, m.root);
  // A test of the list counts apart only where the report holds it as passed: by its file and its titles.
  const keyOf = (t) => JSON.stringify([t.file, t.titles]);
  const listed = new Set((m.asMarked ?? []).map(keyOf));
  const marked = tests.filter((t) => t.status === 'passed' && listed.has(keyOf(t))).map((t) => ({ file: t.file, titles: t.titles }));
  const asMarked = m.asMarked === undefined ? undefined : m.asMarked === null ? null : marked;
  const said = m.folder.replace(/\/+$/, '');
  const files = m.report.testResults;
  const of = (status) => tests.filter((t) => t.status === status).length;
  const counts = {
    files: files.length,
    filesFailed: files.filter((f) => f.status === 'failed').length,
    tests: tests.length,
    passed: of('passed') - marked.length,
    failed: of('failed'),
    skipped: 0,
    todo: of('todo'),
  };
  counts.skipped = counts.tests - counts.passed - marked.length - counts.failed - counts.todo;
  const lines = [
    `${head}; ${plural(counts.files, 'file')} (${counts.files - counts.filesFailed} passed, ${counts.filesFailed} failed); ` +
      `${plural(counts.tests, 'test')}: ${counts.passed} passed, ${marked.length > 0 ? `${marked.length} failed as marked (it.fails), ` : ''}${counts.failed} failed, ${counts.skipped} skipped, ${counts.todo} todo`,
  ];
  if (marked.length > 0) {
    const names = marked.slice(0, PRE_PUSH.asMarked.named).map((t) => `${t.file} > ${t.titles.join(' > ')}`);
    lines.push(`${said}: ${plural(marked.length, 'test')} failed as marked (it.fails), counted apart from the passed: ` +
      `${names.join('; ')}${marked.length > names.length ? ` and ${marked.length - names.length} more` : ''}`);
  } else if (asMarked === null) {
    lines.push(`${said}: the tests that failed as marked (it.fails) were NOT READ apart${m.asMarkedFault ? ` (${m.asMarkedFault})` : ''}: they stand among the passed`);
  }
  if (left.length > 0) {
    lines.push(`${m.folder}: ${plural(left.length, 'test file')} left to the step after a push, not ridden here (${left.join(', ')}): ` +
      `node tools/after-push.mjs <main> --ride rides ${left.length === 1 ? 'it' : 'them'}`);
  }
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
  const lacking = (m.onDisk ?? []).filter((f) => !rode.has(f) && !left.includes(f));
  const refuse = (words) => { lines.push(`REFUSED: ${words}`); return { ok: false, counts, lines, ...(asMarked === undefined ? {} : { asMarked }) }; };
  if (reds.length > 0) return refuse(`${plural(reds.length, 'red')} in ${line}, exit code ${m.code ?? 'none'}: no push`);
  if (m.code !== 0) return refuse(`the run ended with exit code ${m.code ?? 'none'} and its report names no red${m.fault ? ` (${m.fault})` : ''}: read its print; no push`);
  // (a refusal of the reading marked above this function)
  if (counts.tests === 0) return refuse(`the run rode no test of ${m.folder}: no push`);
  // (a refusal of the reading marked above this function)
  if (lacking.length > 0) return refuse(`${plural(lacking.length, 'test file')} of ${m.folder} did not ride (${lacking.join(', ')}): no push`);
  if (bound.state === NOT_MEASURED) return refuse(`${NOT_MEASURED}: a test that did not run says this host could not ride it, which is no pass: no push`);
  lines.push('PASS: the push may go');
  return { ok: true, counts, lines, ...(asMarked === undefined ? {} : { asMarked }) };
}

/**
 * The kept list of the guards, read as plain JavaScript (one `export const GUARDS = [...]`, no import, no
 * type). @param {string} root
 * @returns {Promise<{ rows: { file: string, owner: string, reads: string, why: string }[], fault: string | null }>}
 */
export async function guardsOf(root) {
  const path = join(root, PRE_PUSH.guards);
  if (!existsSync(path)) return { rows: [], fault: `${PRE_PUSH.guards} does not stand` };
  try {
    const held = await import(`data:text/javascript;base64,${Buffer.from(readFileSync(path, 'utf8')).toString('base64')}`);
    if (!Array.isArray(held.GUARDS)) return { rows: [], fault: `${PRE_PUSH.guards} exports no list named GUARDS` };
    return { rows: held.GUARDS, fault: null };
  } catch (e) {
    return { rows: [], fault: `${PRE_PUSH.guards} could not be read as plain JavaScript (${e instanceof Error ? e.message.split('\n')[0] : String(e)}): it holds one export const GUARDS = [...], no import and no type` };
  }
}

/**
 * What is at fault in the rows of the guards, a line a fault: a file that does not stand, one that is no file
 * of tests, a file twice, a row with no owner, a row that reads none of READS.
 * @param {string} root @param {{ file?: unknown, owner?: unknown, reads?: unknown }[]} rows @returns {string[]}
 */
export function guardsFaultsOf(root, rows) {
  const faults = [];
  const seen = new Set();
  for (const row of rows) {
    const name = typeof row?.file === 'string' ? row.file : '';
    if (name === '') { faults.push('a row names no file'); continue; }
    if (seen.has(name)) { faults.push(`${name} stands twice`); continue; }
    seen.add(name);
    if (!name.startsWith('tests/') || !name.endsWith(PRE_PUSH.ending)) { faults.push(`${name} is no file of tests under tests/`); continue; }
    if (!existsSync(join(root, name))) { faults.push(`${name} does not stand`); continue; }
    if (typeof row.owner !== 'string' || row.owner.trim() === '') faults.push(`${name} names no owner`);
    if (!READS.includes(String(row.reads))) faults.push(`${name} reads "${String(row.reads)}", which is none of ${READS.join(', ')}`);
  }
  return faults;
}

/**
 * The files of a report that rode longer than `mostMs`, by the two hours the runner wrote for each.
 * @param {any} report @param {string} root @param {number} mostMs @returns {{ file: string, ms: number }[]}
 */
export function slowOf(report, root, mostMs) {
  const front = root.endsWith('/') ? root : `${root}/`;
  const out = [];
  for (const f of Array.isArray(report?.testResults) ? report.testResults : []) {
    const ms = Math.round(Number(f.endTime) - Number(f.startTime));
    if (Number.isFinite(ms) && ms > mostMs) out.push({ file: String(f.name).startsWith(front) ? String(f.name).slice(front.length) : String(f.name), ms });
  }
  return out;
}

/**
 * What the ride of the guards says: `verdictOf`, and before its last line each guard that rode over the
 * most a guard rides, named as no guard. That line is said and refuses nothing.
 * @param {Parameters<typeof verdictOf>[0]} m @returns {ReturnType<typeof verdictOf>}
 */
export function guardsVerdictOf(m) {
  const v = verdictOf(m);
  const slow = slowOf(m.report, m.root, PRE_PUSH.guardMostMs).map((s) =>
    `NO GUARD: ${s.file} rode ${Math.round(s.ms / 1000)} s, over ${PRE_PUSH.guardMostMs / 1000} s: named, not refused; its row leaves ${PRE_PUSH.guards} and the test rides after the push`);
  return slow.length === 0 ? v : { ...v, lines: [...v.lines.slice(0, -1), ...slow, v.lines.at(-1)] };
}

/**
 * The data set of the head and the one each stored ride names. Nothing is run: the data's own file and each
 * stored ride are read as JSON. @param {string} root
 * @returns {{ head: string | null, fault: string | null, rides: { file: string, hash: string | null }[] }}
 */
export function dataSetOf(root) {
  let head = null;
  let fault = null;
  try {
    const named = JSON.parse(readFileSync(join(root, PRE_PUSH.manifest), 'utf8')).dataSetHash;
    if (typeof named === 'string' && named !== '') head = named; else fault = `${PRE_PUSH.manifest} names no dataSetHash`;
  } catch (e) {
    fault = `${PRE_PUSH.manifest}: ${e instanceof Error ? e.message.split('\n')[0] : String(e)}`;
  }
  const rides = [];
  for (const folder of PRE_PUSH.stored) {
    if (!existsSync(join(root, folder))) continue;
    for (const name of readdirSync(join(root, folder)).filter((n) => n.endsWith('.json')).sort()) {
      let hash = null;
      try {
        const named = JSON.parse(readFileSync(join(root, folder, name), 'utf8')).dataHash;
        if (typeof named === 'string' && named !== '') hash = named;
      } catch { /* a ride that is not read names no data set */ }
      rides.push({ file: `${folder}/${name}`, hash });
    }
  }
  return { head, fault, rides };
}

const short = (hash) => String(hash).slice(0, 12);

/**
 * The line of the data set: EQUAL where every stored ride names the head's, MOVED where one names another,
 * NOT READ where the head's or a ride's was not read. @param {ReturnType<typeof dataSetOf>} d
 * @returns {{ state: 'EQUAL' | 'MOVED' | 'NOT READ', rides: number, words: string }}
 */
export function dataLineOf(d) {
  if (d.head === null) return { state: 'NOT READ', rides: d.rides.length, words: `THE DATA SET WAS NOT READ: ${d.fault ?? 'no reason given'}` };
  const blank = d.rides.filter((r) => r.hash === null);
  if (blank.length > 0) return { state: 'NOT READ', rides: d.rides.length, words: `THE DATA SET WAS NOT READ: ${plural(blank.length, 'stored ride')} of ${d.rides.length} ${blank.length === 1 ? 'names' : 'name'} no data set (${blank.map((r) => r.file).join(', ')})` };
  const says = `the head says ${short(d.head)} (${PRE_PUSH.manifest})`;
  const by = PRE_PUSH.stored.map((folder) => `${folder}/ ${d.rides.filter((r) => r.file.startsWith(`${folder}/`)).length}`).join(', ');
  if (d.rides.length === 0) return { state: 'EQUAL', rides: 0, words: `the data set: ${says}; no stored ride stands under ${PRE_PUSH.stored.map((f) => `${f}/`).join(', ')}: nothing to compare` };
  const other = d.rides.filter((r) => r.hash !== d.head);
  if (other.length === 0) return { state: 'EQUAL', rides: d.rides.length, words: `the data set: ${says}; ${plural(d.rides.length, 'stored ride')} (${by}) name it: EQUAL` };
  return {
    state: 'MOVED',
    rides: d.rides.length,
    words: `THE DATA SET MOVED: ${says}; ${other.length} of ${plural(d.rides.length, 'stored ride')} (${by}) name another (${[...new Set(other.map((r) => short(r.hash)))].join(', ')}): every test that replays one will be red until they are stored anew`,
  };
}

/**
 * The words after the script's name: folders of tests, the word that lets a moved data set by, and the
 * word that reads the trailers alone (it stands alone: no folder and no other word beside it).
 * @param {string[]} argv @returns {{ folders: string[], moves: boolean, trailers: boolean, fault: string | null }}
 */
export function wordsOf(argv) {
  const dashed = argv.filter((word) => word.startsWith('-') && word !== PRE_PUSH.moves && word !== PRE_PUSH.trailers);
  const folders = [...new Set(argv.filter((word) => !word.startsWith('-')).map((word) => word.replace(/\/+$/, '')))];
  const trailers = argv.includes(PRE_PUSH.trailers);
  const fault = dashed.length > 0
    ? `the step takes folders of tests named from the repo's root and the words ${PRE_PUSH.moves} and ${PRE_PUSH.trailers} (node tools/pre-push.mjs [${PRE_PUSH.moves}] [folder ...], or node tools/pre-push.mjs ${PRE_PUSH.trailers}), not ${dashed.join(' ')}`
    : trailers && argv.length > 1
      ? `${PRE_PUSH.trailers} reads the trailers alone (node tools/pre-push.mjs ${PRE_PUSH.trailers}), with no folder and no other word`
      : null;
  return { folders, moves: argv.includes(PRE_PUSH.moves), trailers, fault };
}

/**
 * The last line of a call: the rides and the data set together. A moved data set refuses unless the word
 * that lets it by was given, and then the last line prints the word (the lead's ruling of Dec 6, 2026, 6:34
 * PM MT).
 * PICK (that ruling names a data set EQUAL and one MOVED; it names no head or stored ride whose data set
 * could not be read): a data set that was not read refuses whatever the word, since a line that compared
 * nothing is no leave to push. Easy to undo: the line of 'NOT READ' below.
 * @param {{ ok: boolean, lines: string[] }} joined what `joinedOf` gave
 * @param {{ state: string, rides: number, words?: string }} data what `dataLineOf` gave @param {boolean} moves
 * @param {{ ok: boolean, reason: string | null }} [trailers] what `readTrailers` gave, where the call read
 *   them (the call with no folder named); a call that names its folders gives none
 * @returns {{ ok: boolean, last: string }}
 */
export function closingOf(joined, data, moves, trailers) {
  const reasons = [];
  if (!joined.ok) reasons.push((joined.lines.at(-1) ?? '').replace(/^REFUSED: /, '').replace(/: no push$/, ''));
  if (data.state === 'NOT READ') reasons.push('the data set was not read');
  if (data.state === 'MOVED' && !moves) reasons.push(`the data set moved under ${plural(data.rides, 'stored ride')} (${PRE_PUSH.moves} lets by a round that means it)`);
  if (trailers && !trailers.ok) reasons.push(trailers.reason ?? 'the trailers were not read');
  if (reasons.length > 0) return { ok: false, last: `REFUSED: ${reasons.join('; ')}: no push` };
  return {
    ok: true,
    last: data.state === 'MOVED'
      ? `PASS: the push may go (${PRE_PUSH.moves}: the data set moved, ${plural(data.rides, 'stored ride')} ${data.rides === 1 ? 'is' : 'are'} to be stored anew)`
      : 'PASS: the push may go',
  };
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
 * The step: rides each folder, then the guards, and prints its lines. @param {string[]} argv the words after
 * the script's name @returns {Promise<number>} the exit code
 */
export async function main(argv) {
  const say = (words) => process.stdout.write(`pre-push: ${words}\n`);
  const root = resolve(import.meta.dirname, '..');
  const asked = wordsOf(argv);
  if (asked.fault) {
    say(`REFUSED: ${asked.fault}: no push`);
    return 1;
  }
  /** Git in the repo, with its status and both prints: what the reader of the trailers is handed. */
  const gitRun = (args, env = {}) => {
    const r = spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ...env } });
    return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? (r.error ? r.error.message : '') };
  };
  if (asked.trailers) {
    const head = gitRun(['rev-parse', 'HEAD']);
    const read = readTrailers(gitRun);
    say(`${hourOf(new Date())}, on ${head.status === 0 ? head.stdout.trim() : 'a head NOT READ'}: the trailers alone, no ride`);
    say(read.line);
    say(read.ok ? 'PASS: every commit of the head over main ends with the trailer once (the trailers alone: no test rode)' : `REFUSED: ${read.reason}: no push`);
    return read.ok ? 0 : 1;
  }
  // PICK (the lead's ruling by mail of Dec 6, 2026, 6:34 PM MT, "the guards as a third run", does not say
  // whether a call that names its folders rides them): the guards ride on the call with no folder named,
  // the one the trial's script makes; a call with folders named rides those alone and says so in a line.
  // Easy to undo: let `whole` be true on every call.
  const whole = asked.folders.length === 0;
  const folders = whole ? PRE_PUSH.folders : asked.folders;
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
  // The guards ride where the whole quick check is asked, and are read before any run as the folders are.
  let guards = [];
  if (whole) {
    const list = await guardsOf(root);
    const faults = list.fault ? [list.fault] : guardsFaultsOf(root, list.rows);
    if (faults.length > 0) {
      say(`REFUSED: the list of the guards is at fault (${faults.join('; ')}): no push`);
      return 1;
    }
    guards = list.rows.map((row) => row.file);
  }
  const asks = folders.map((folder) => ({ folder, files: undefined, left: leftOf(folder), onDisk: onDiskOf.get(folder) }));
  if (guards.length > 0) asks.push({ folder: PRE_PUSH.guardsName, files: guards, left: [], onDisk: guards });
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
  const rides = asks.map(({ folder, files, left, onDisk }, i) => {
    const reportPath = join(dir, `report-${i}.json`);
    const cmd = commandOf(folder, reportPath, files, left);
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
    return { folder, seconds, verdict: (files ? guardsVerdictOf : verdictOf)({ folder, files, left, code: r.status, report, root, onDisk, fault, ...asMarkedOf(reportPath, root) }) };
  });
  const ended = new Date();
  rmSync(dir, { recursive: true, force: true });
  const joined = joinedOf(rides);
  const data = dataLineOf(dataSetOf(root));
  // PICK (tb194 (4) names the line of the step; it does not say on which call): the trailers are read on
  // the call with no folder named, the one made before a push, after its rides so that the main named is
  // the remote's at the end; a call with folders named reads none (its rides are a builder's own, and a
  // test starts it so) and says so in a line. Easy to undo: read them on every call.
  const trailers = whole ? readTrailers(gitRun) : undefined;
  const closing = closingOf(joined, data, asked.moves, trailers);
  say(`began ${hourOf(began)}, ended ${hourOf(ended)} (${Math.round((ended.getTime() - began.getTime()) / 1000)} s), on ${sha}` +
    `${changed === null ? ', the working tree NOT READ' : changed === 0 ? ', the working tree clean' : `, with ${plural(changed, 'path')} of the working tree changed or new: the run is of this tree, not of the head alone`}`);
  for (const l of joined.lines.slice(0, -1)) say(l);
  if (whole && guards.length === 0) say(`${PRE_PUSH.guardsName}: ${PRE_PUSH.guards} holds no row: none ridden`);
  if (!whole) say(`a ride of the folders named: the guards of ${PRE_PUSH.guards} are not ridden`);
  say(data.words);
  say(trailers ? trailers.line : `a ride of the folders named: the trailers are not read (node tools/pre-push.mjs ${PRE_PUSH.trailers} reads them alone)`);
  const beside = !host.beside
    ? 'what rode beside was NOT READ'
    : host.beside.length === 0
      ? 'nothing of the build\'s tools rode beside at the start'
      : `NOT ALONE at the start: ${plural(host.beside.length, 'process', 'processes')} of work beside (${host.beside.slice(0, 3).map((p) => `pid ${p.pid}: ${p.args}`).join('; ')}${host.beside.length > 3 ? ` and ${host.beside.length - 3} more` : ''}); a time limit that went red is run again alone`;
  say(`the host: free disk ${host.freeMb === null ? 'NOT READ' : `${host.freeMb} MB`} at the start; ${beside}`);
  say(closing.last);
  return closing.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = await main(process.argv.slice(2));
