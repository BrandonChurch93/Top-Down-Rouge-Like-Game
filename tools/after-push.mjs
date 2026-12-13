#!/usr/bin/env node
// THE STEP AFTER A PUSH FOR TESTING: the whole test folders of the builders whose src a round moved, as a
// ride of its own that the lead starts (the lead's ruling by mail, Dec 6, 2026, 6:34 PM MT: "build it as a
// script that first PRINTS the folders from a diff against the landed main with their file counts (so I see
// the cost before I start it); not in the pre-push").
//
// Why: the quick check before a push (tools/pre-push.mjs) rides what a file of tests finds in seconds. A
// red that needs the real loop is not its to hold: on the head of round T54 a test of
// tests/sim/weapons/burrower_loop.test.ts was red, 401 s alone, 29 minutes after the push. The round had
// moved src/sim/enemies and src/sim/weapons; a ride of those two folders of tests would have named it.
//
//   node tools/after-push.mjs <main>                     PRINTS ALONE: the folders of tests the head moved
//                                                        against <main>, each with its count of test files
//   node tools/after-push.mjs <main> --ride              prints, then rides each folder of the list that
//                                                        the quick check did not ride, each a run of its own
//   node tools/after-push.mjs <main> --ride <folder> ... prints, then rides those folders of the list alone
//   node tools/after-push.mjs <main> --ride packs        prints, then rides the proof build of the packs alone
//   node tools/after-push.mjs <main> --ride <file>       prints, then rides that file of PRE_PUSH.left alone
//
// <main> is the landed main by its sha or its name. Every line of the step itself is led by `after-push: `.
// It writes no tracked file; the proof build writes under out/work/packs/, as `npm run packs` does. A ride
// ends GREEN (exit code 0) or RED (exit code 1) with the folders that were red; it speaks of no push, since
// the push is behind it.
//
// THE PROOF BUILD OF THE PACKS (the lead's yes by mail, Dec 7, 2026, 4:57 AM MT: "node tools/packs.mjs added
// to the step after a push and not to the quick check"). The case: the gate on main 6315bbcc read M13 FAIL
// at 4:53 AM, `npm run packs` exit code 1: a plugin laid for every build threw on the proof build's two
// entries. No run of npm test builds the proof build (its tests skip themselves with the switch off), so
// only the gate had found it, hours after the landing. `--ride` now ends with `node tools/packs.mjs`.
//
// THE TESTS THE QUICK CHECK LEAVES (the lead's yes by mail, Dec 7, 2026, 5:23 AM MT: "build-same out of the
// quick check into the step after a push: YES if the whole npm test still rides it"). The files of
// PRE_PUSH.left (tools/pre-push.mjs) ride here as one run of their own, after the folders and before the
// proof build. They stay under tests/, so `npm test` rides them as before.
//
// HOW A FOLDER IS FOUND. The diff is of the two commits' trees (git diff --name-only --no-renames, from
// where the head and <main> part), never of the working tree. A path of src/ gives the folder of tests that
// mirrors its own (src/sim/weapons/x.ts: tests/sim/weapons), or the nearest above it that holds a file of
// tests, and never the whole of tests/; one with none is named. A path of tests/ gives its own folder by
// the same walk. A folder under another of the list is counted once, in the outer one.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hostOf } from './lib/gate-host.mjs';
import { PACKS } from './packs.mjs';
import { asMarkedOf, commandOf, leftOf, PRE_PUSH, testFilesOf, verdictOf } from './pre-push.mjs';

/** The step's own names. `named` is how many loose paths a line names before it says how many more. */
export const AFTER_PUSH = {
  ride: '--ride', src: 'src', tests: 'tests', named: 5,
  /** The proof build of the packs: the word that names it after `--ride`, and its command. */
  packs: { word: 'packs', name: 'the proof build of the packs', tool: 'tools/packs.mjs', command: 'node tools/packs.mjs' },
  /** The files of PRE_PUSH.left: the name their one run is said by. */
  left: { name: 'the tests the quick check leaves' },
};

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * The folders of tests a list of moved paths names. Nothing is run or read here but through `filesOf`.
 * PICK (the lead's ruling by mail of Dec 6, 2026, 6:34 PM MT names "the whole test folders of the builders
 * whose src the round touched"; it does not say whether a round that moved a file of tests alone, and no
 * src beside it, names that folder): a moved path of tests/ names its folder too, counted apart on the
 * folder's line, since a test of the real loop that a round rewrote rides nowhere before the push. Easy to
 * undo: drop the branch of `AFTER_PUSH.tests` below.
 * @param {string[]} paths the moved paths, from the repo's root
 * @param {(folder: string) => string[] | null} filesOf the files of tests under a folder, null where it
 *   does not stand @param {string[]} quick the folders the quick check rides before the push
 * @returns {{ paths: number, src: number, tests: number, folders: { folder: string, files: number, src: number, tests: number, quick: boolean }[], unmapped: string[], loose: string[], other: Record<string, number> }}
 */
export function foldersOf(paths, filesOf, quick) {
  const held = new Map();
  const countOf = (folder) => {
    if (!held.has(folder)) held.set(folder, filesOf(folder)?.length ?? 0);
    return held.get(folder);
  };
  /** The nearest folder of tests, from `parts` upward, that holds a file of tests; never tests/ itself. */
  const nearest = (parts) => {
    for (let n = parts.length; n > 0; n -= 1) {
      const folder = [AFTER_PUSH.tests, ...parts.slice(0, n)].join('/');
      if (countOf(folder) > 0) return folder;
    }
    return null;
  };
  const found = new Map();
  const unmapped = [];
  const loose = [];
  const other = {};
  let src = 0;
  let tests = 0;
  for (const path of paths) {
    const parts = path.split('/');
    const top = parts[0];
    if (parts.length === 1 || (top !== AFTER_PUSH.src && top !== AFTER_PUSH.tests)) {
      other[top] = (other[top] ?? 0) + 1;
      continue;
    }
    const folder = nearest(parts.slice(1, -1));
    if (top === AFTER_PUSH.src) src += 1; else tests += 1;
    if (folder === null) {
      (top === AFTER_PUSH.src ? unmapped : loose).push(path);
      continue;
    }
    const row = found.get(folder) ?? { src: 0, tests: 0 };
    row[top === AFTER_PUSH.src ? 'src' : 'tests'] += 1;
    found.set(folder, row);
  }
  // A folder under another of the list is the outer one's: its counts go there.
  const names = [...found.keys()].sort();
  const outerOf = (folder) => names.find((n) => folder.startsWith(`${n}/`)) ?? folder;
  const outer = new Map();
  for (const name of names) {
    const to = outerOf(name);
    const row = outer.get(to) ?? { src: 0, tests: 0 };
    row.src += found.get(name).src;
    row.tests += found.get(name).tests;
    outer.set(to, row);
  }
  const folders = [...outer.keys()].sort().map((folder) => ({
    folder,
    files: countOf(folder),
    src: outer.get(folder).src,
    tests: outer.get(folder).tests,
    quick: quick.some((q) => folder === q || folder.startsWith(`${q}/`)),
  }));
  return { paths: paths.length, src, tests, folders, unmapped, loose, other };
}

/**
 * What the step prints of a diff: the paths, a line a folder with its count of test files, what names no
 * folder, and the sum to ride. @param {ReturnType<typeof foldersOf>} r @returns {string[]}
 */
export function linesOf(r) {
  const others = Object.entries(r.other).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const otherN = others.reduce((n, [, c]) => n + c, 0);
  const lines = [r.paths === 0
    ? '0 paths moved'
    : `${plural(r.paths, 'path')} moved: ${r.src} of src, ${r.tests} of tests${otherN > 0 ? `, ${otherN} other (${others.map(([k, c]) => `${k} ${c}`).join(', ')})` : ''}`];
  for (const f of r.folders) {
    lines.push(`${f.folder}: ${plural(f.files, 'test file')}; moved: ${f.src} of src, ${f.tests} of tests` +
      `${f.quick ? `; ridden by the quick check before the push${leftOf(f.folder).length > 0 ? ` but for ${plural(leftOf(f.folder).length, 'file')} it leaves` : ''}, not again here` : ''}`);
  }
  const named = (list) => `${plural(list.length, 'path')} (${list.slice(0, AFTER_PUSH.named).join(', ')}${list.length > AFTER_PUSH.named ? ` and ${list.length - AFTER_PUSH.named} more` : ''})`;
  if (r.unmapped.length > 0) lines.push(`of src with no folder of tests of its own: ${named(r.unmapped)}`);
  if (r.loose.length > 0) lines.push(`of tests in no folder that holds a file of tests: ${named(r.loose)}`);
  const toRide = r.folders.filter((f) => !f.quick);
  const left = leftRides(r, []);
  lines.push(`TO RIDE: ${plural(toRide.length, 'folder')}, ${plural(toRide.reduce((n, f) => n + f.files, 0), 'test file')}` +
    `${left.length > 0 ? `; and ${plural(left.length, 'test file')} the quick check leaves (${left.join(', ')})` : ''}` +
    `${proofRides(r, []) ? `; and ${AFTER_PUSH.packs.name} (${AFTER_PUSH.packs.command}), which no run of the tests builds` : ''}`);
  return lines;
}

/**
 * Whether a ride ends with the proof build of the packs.
 * PICK (the lead's yes by mail of Dec 7, 2026, 4:57 AM MT names the command and the step, and not which
 * moved paths call for it): it rides wherever the round moved any path at all, since the red of that night
 * came by pipeline/ and vite.config.ts and by no path of src/packs or of tests/packs; where folders are
 * named after `--ride` it rides only by its own word among them. Easy to undo: ask `r.src > 0` here.
 * @param {{ paths: number }} r the reading of the diff @param {string[]} asked the words after `--ride`
 */
export function proofRides(r, asked) {
  return asked.length > 0 ? asked.includes(AFTER_PUSH.packs.word) : r.paths > 0;
}

/**
 * The files the quick check leaves (PRE_PUSH.left) that a ride takes, in the list's order.
 * PICK (the lead's yes by mail of Dec 7, 2026, 5:23 AM MT names the test and the step, and not which moved
 * paths call for it): as the proof build, they ride wherever the round moved any path at all, since what
 * the bundle takes in stands in many folders (src, config, pipeline, the build's own files); where words
 * stand after `--ride` a file rides only by its own path among them. Easy to undo: ask `r.src > 0` here.
 * @param {{ paths: number }} r the reading of the diff @param {string[]} asked the words after `--ride`
 * @returns {string[]}
 */
export function leftRides(r, asked) {
  const left = PRE_PUSH.left.map((row) => row.file);
  return asked.length > 0 ? left.filter((file) => asked.includes(file)) : r.paths > 0 ? left : [];
}

/**
 * The line of the proof build's ride, and whether it passed: exit code 0 over a record that says PASS.
 * @param {{ code: number | null, seconds: number, record: { state?: unknown, why?: unknown } | null, fault: string | null }} m
 *   `record`: what tools/packs.mjs wrote (PACKS.record), null where it was not read
 * @returns {{ ok: boolean, line: string }}
 */
export function proofOf(m) {
  const P = AFTER_PUSH.packs;
  const said = m.record !== null && typeof m.record === 'object' && typeof m.record.state === 'string';
  const ok = m.code === 0 && said && m.record.state === 'PASS';
  const why = said ? `${typeof m.record.why === 'string' ? m.record.why : 'no why'}` : null;
  if (ok) return { ok, line: `${P.name}: rode ${m.seconds} s; passed (${why})` };
  return { ok, line: `${P.name}: rode ${m.seconds} s; red: ${P.command} exit code ${m.code ?? 'none'}${m.fault ? ` (${m.fault})` : ''}; ` +
    `${said ? `${m.record.state}: ${why} (${PACKS.record})` : `its record ${PACKS.record} was not read`}` };
}

/**
 * What the step says of one ride when all have ridden: the lines of its verdict but the last, each naming
 * the folder, and then the folder's seconds with `passed` or `red:` and the reason. Among them stand the
 * tests that failed as marked, counted apart from the passed and named (`verdictOf` of tools/pre-push.mjs).
 * @param {{ folder: string, seconds: number, verdict: { ok: boolean, lines: string[] } }} ride @returns {string[]}
 */
export function saidOf(ride) {
  const lines = ride.verdict.lines.slice(0, -1).map((l) => (l.includes(ride.folder) ? l : `${ride.folder}: ${l}`));
  const why = (ride.verdict.lines.at(-1) ?? '').replace(/^REFUSED: /, '').replace(/: no push$/, '').replace(/; no push$/, '');
  lines.push(`${ride.folder}: rode ${ride.seconds} s; ${ride.verdict.ok ? 'passed' : `red: ${why}`}`);
  return lines;
}

/**
 * The last line of a ride. @param {{ folder: string, seconds: number, verdict: { ok: boolean, lines: string[] } }[]} rides
 * @param {{ ok: boolean, line: string } | null} [proof] the proof build's end (proofOf), null where it did not ride
 * @param {{ ok: boolean } | null} [left] the end of the tests the quick check leaves, null where they did not ride
 * @returns {{ ok: boolean, last: string }}
 */
export function closingOf(rides, proof = null, left = null) {
  // What rides beside the folders, in the order it rides: the tests the quick check leaves, the proof build.
  const beside = [
    ...(left === null ? [] : [{ name: AFTER_PUSH.left.name, ok: left.ok }]),
    ...(proof === null ? [] : [{ name: AFTER_PUSH.packs.name, ok: proof.ok }]),
  ];
  const redBeside = beside.filter((b) => !b.ok).map((b) => `${b.name} red`);
  const greenBeside = beside.filter((b) => b.ok).map((b) => b.name);
  if (rides.length === 0) {
    if (beside.length === 0) return { ok: true, last: 'NOTHING TO RIDE: the round moved no folder of tests beyond the quick check\'s' };
    const passed = greenBeside.length > 0 ? `${greenBeside.join(' and ')} passed` : '';
    return redBeside.length === 0
      ? { ok: true, last: `GREEN: ${passed}` }
      : { ok: false, last: `RED: ${[...redBeside, ...(passed ? [passed] : [])].join('; ')}` };
  }
  const red = rides.filter((r) => !r.verdict.ok).map((r) => r.folder);
  const passed = `the ${plural(rides.length, 'folder')} the round moved passed${greenBeside.map((name) => `, and ${name}`).join('')}`;
  if (red.length === 0) {
    return redBeside.length === 0
      ? { ok: true, last: `GREEN: ${passed}` }
      : { ok: false, last: `RED: ${redBeside.join('; ')}; ${passed}` };
  }
  return { ok: false, last: `RED: ${[`${red.length} of ${plural(rides.length, 'folder')} red (${red.join(', ')})`, ...beside.map((b) => `${b.name} ${b.ok ? 'passed' : 'red'}`)].join('; ')}` };
}

/** The hour in Mountain Time, as the lead's mails say it. */
const hourOf = (date) => date.toLocaleTimeString('en-US', { timeZone: 'America/Boise', hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short' });

/** The step. @param {string[]} argv the words after the script's name @returns {number} the exit code */
export function main(argv) {
  const say = (words) => process.stdout.write(`after-push: ${words}\n`);
  const root = resolve(import.meta.dirname, '..');
  const usage = `node tools/after-push.mjs <main> [${AFTER_PUSH.ride} [folder ...]]`;
  const at = argv.indexOf(AFTER_PUSH.ride);
  const before = at < 0 ? argv : argv.slice(0, at);
  const asked = at < 0 ? [] : [...new Set(argv.slice(at + 1).map((w) => w.replace(/\/+$/, '')))];
  const dashed = [...before, ...asked].filter((w) => w.startsWith('-'));
  if (before.length === 0 || dashed.length > 0) {
    say(`REFUSED: name the landed main, by its sha or its name (${usage})${dashed.length > 0 ? `, not ${dashed.join(' ')}` : ''}: nothing ridden`);
    return 1;
  }
  if (before.length > 1) {
    say(`REFUSED: one main is named, and a folder to ride stands after ${AFTER_PUSH.ride} (${usage}), not ${before.slice(1).join(' ')}: nothing ridden`);
    return 1;
  }
  const main = before[0];
  // A call that reads the trees of two commits asks the remote for nothing: a tree this clone lacks is said.
  const git = (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
  const one = (args) => { const r = git(args); return r.status === 0 ? r.stdout.trim() : null; };
  const head = one(['rev-parse', '--verify', '--quiet', 'HEAD^{commit}']);
  const mainSha = one(['rev-parse', '--verify', '--quiet', `${main}^{commit}`]);
  if (head === null || mainSha === null) {
    say(`REFUSED: ${head === null ? 'HEAD' : main} is no commit of this clone (fetch it by its full sha first): nothing ridden`);
    return 1;
  }
  // PICK (the lead's ruling by mail of Dec 6, 2026, 6:34 PM MT says "a diff against the landed main"; it
  // does not say what is read where the head does not hold that main): the diff is from where the two part,
  // so that what main gained since is not counted as the round's, and the head's line says so. Easy to
  // undo: diff `mainSha` against `head`.
  const base = one(['merge-base', mainSha, head]);
  if (base === null) {
    say(`REFUSED: the head ${head} and ${main} (${mainSha}) share no commit: nothing ridden`);
    return 1;
  }
  const diff = git(['diff', '--name-only', '--no-renames', base, head]);
  if (diff.status !== 0) {
    say(`REFUSED: the diff of ${base} against ${head} was not read (${String(diff.stderr).trim().split('\n')[0]}): nothing ridden`);
    return 1;
  }
  const changed = one(['status', '--porcelain'])?.split('\n').filter((l) => l.trim() !== '').length ?? null;
  const r = foldersOf(diff.stdout.split('\n').filter((l) => l !== ''), (folder) => testFilesOf(root, folder), PRE_PUSH.folders);
  say(`the head ${head} against ${main} (${mainSha})` +
    `${base === mainSha ? '' : `; the head does not hold it: the diff is from where they part, ${base}`}` +
    `${changed === null ? '; the working tree NOT READ' : changed === 0 ? '' : `; ${plural(changed, 'path')} of the working tree changed or new, which the diff does not hold`}`);
  for (const l of linesOf(r)) say(l);
  if (at < 0) {
    say(`PRINTED ALONE, nothing ridden. To ride them: node tools/after-push.mjs ${main} ${AFTER_PUSH.ride}`);
    return 0;
  }
  const leftFiles = leftRides(r, asked);
  const named = asked.filter((word) => word !== AFTER_PUSH.packs.word && !leftFiles.includes(word));
  const strangers = named.filter((folder) => !r.folders.some((f) => f.folder === folder));
  if (strangers.length > 0) {
    say(`REFUSED: ${strangers.join(', ')} ${strangers.length === 1 ? 'is no folder' : 'are no folders'} of the list above: nothing ridden`);
    return 1;
  }
  const toRide = asked.length > 0 ? named : r.folders.filter((f) => !f.quick).map((f) => f.folder);
  const withProof = proofRides(r, asked);
  if (toRide.length === 0 && leftFiles.length === 0 && !withProof) {
    say(closingOf([]).last);
    return 0;
  }
  const host = hostOf(root);
  const beside = !host.beside
    ? 'what rode beside was NOT READ'
    : host.beside.length === 0
      ? 'nothing of the build\'s tools rode beside at the start'
      : `NOT ALONE at the start: ${plural(host.beside.length, 'process', 'processes')} of work beside (${host.beside.slice(0, 3).map((p) => `pid ${p.pid}: ${p.args}`).join('; ')}${host.beside.length > 3 ? ` and ${host.beside.length - 3} more` : ''})`;
  say(`the host: free disk ${host.freeMb === null ? 'NOT READ' : `${host.freeMb} MB`} at the start; ${beside}`);
  const dir = mkdtempSync(join(tmpdir(), 'after-push-'));
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('VITEST')));
  const began = new Date();
  const rides = toRide.map((folder, i) => {
    const reportPath = join(dir, `report-${i}.json`);
    // The runner takes a folder as a part of a path: the stroke at its end keeps a folder whose name
    // begins with this one's out of the run.
    const under = `${folder}/`;
    const cmd = commandOf(under, reportPath);
    const from = Date.now();
    say(`riding ${folder} (${i + 1} of ${toRide.length}), begun ${hourOf(new Date(from))}: ${cmd.words}`);
    const run = spawnSync(cmd.program, cmd.args, { cwd: root, env, stdio: ['ignore', 'inherit', 'inherit'] });
    const seconds = Math.round((Date.now() - from) / 1000);
    let report = null;
    let fault = run.error ? run.error.message : run.signal ? `ended by ${run.signal}` : null;
    try {
      report = JSON.parse(readFileSync(reportPath, 'utf8'));
    } catch (e) {
      fault ??= `the report ${reportPath}: ${e instanceof Error ? e.message : String(e)}`;
    }
    return { folder, seconds, verdict: verdictOf({ folder: under, code: run.status, report, root, onDisk: testFilesOf(root, folder) ?? [], fault, ...asMarkedOf(reportPath, root) }) };
  });
  // The tests the quick check leaves, as one run of their own over those files.
  let left = null;
  if (leftFiles.length > 0) {
    const name = AFTER_PUSH.left.name;
    const reportPath = join(dir, 'report-left.json');
    const cmd = commandOf(name, reportPath, leftFiles);
    const from = Date.now();
    say(`riding ${name} (${plural(leftFiles.length, 'file')}), begun ${hourOf(new Date(from))}: ${cmd.words}`);
    const run = spawnSync(cmd.program, cmd.args, { cwd: root, env, stdio: ['ignore', 'inherit', 'inherit'] });
    const seconds = Math.round((Date.now() - from) / 1000);
    let report = null;
    let fault = run.error ? run.error.message : run.signal ? `ended by ${run.signal}` : null;
    try {
      report = JSON.parse(readFileSync(reportPath, 'utf8'));
    } catch (e) {
      fault ??= `the report ${reportPath}: ${e instanceof Error ? e.message : String(e)}`;
    }
    left = { folder: name, seconds, verdict: verdictOf({ folder: name, files: leftFiles, code: run.status, report, root, onDisk: leftFiles, fault, ...asMarkedOf(reportPath, root) }) };
  }
  // The proof build of the packs, last: the command the gate's M13 calls, held to its exit code and its record.
  let proof = null;
  if (withProof) {
    const P = AFTER_PUSH.packs;
    const from = Date.now();
    say(`riding ${P.name} (the gate's M13), begun ${hourOf(new Date(from))}: ${P.command}`);
    rmSync(join(root, PACKS.record), { force: true });
    const run = spawnSync(process.execPath, [join(root, P.tool)], { cwd: root, env, stdio: ['ignore', 'inherit', 'inherit'] });
    let record = null;
    try { record = JSON.parse(readFileSync(join(root, PACKS.record), 'utf8')); } catch { record = null; }
    proof = proofOf({ code: run.status, seconds: Math.round((Date.now() - from) / 1000), record, fault: run.error ? run.error.message : run.signal ? `ended by ${run.signal}` : null });
  }
  const ended = new Date();
  rmSync(dir, { recursive: true, force: true });
  say(`began ${hourOf(began)}, ended ${hourOf(ended)} (${Math.round((ended.getTime() - began.getTime()) / 1000)} s), on ${head}`);
  for (const ride of [...rides, ...(left === null ? [] : [left])]) for (const l of saidOf(ride)) say(l);
  if (proof !== null) say(proof.line);
  const closing = closingOf(rides, proof, left === null ? null : { ok: left.verdict.ok });
  say(closing.last);
  return closing.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = main(process.argv.slice(2));
