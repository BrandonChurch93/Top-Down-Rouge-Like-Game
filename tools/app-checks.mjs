#!/usr/bin/env node
// The one starter of the page checks of tests/app (the lead's word by mail kp139 (2), Dec 13, 2026, 12:50 PM MT,
// his pick on the keeper's ask with rev 323, row O3724: "SO THAT NONE IS DROPPED ... ONE STARTER ... that starts
// the checks of tests/app one after another, never two at once, on one build of the page where the checks allow
// it, and prints for each PASS, FAIL or NOT RUN with its time, and a last line with the three counts").
//
//   node tools/app-checks.mjs                  starts every check, one at a time; exit code 0 only if each PASSED
//   node tools/app-checks.mjs --list           prints the checks it would start, one path a line; starts none
//   node tools/app-checks.mjs --build          makes the build first, once (node tools/build.mjs)
//   node tools/app-checks.mjs --only=<word>    starts the checks whose path holds the word; the others NOT RUN
//   node tools/app-checks.mjs --limit-s=<n>    stops a check that stands longer than n seconds: FAIL
//   node tools/app-checks.mjs --logs=<folder>  where each check's whole words are kept (out/work/app-checks)
//   node tools/app-checks.mjs --root=<folder>  another tree than this one (the tool's own test)
//
// HOW IT FINDS THEM (my pick, the lead's "How the starter finds and starts them is your pick"): it lists the
// folder at its run, and every file of it and under it whose name ends in -check.mjs is a check, in the order
// of their paths. It keeps no list of names, so a check newly written is started without a word here, and none
// can be dropped by a list gone stale (tests/tools/app-checks-started.test.ts holds the list against the tree).
// HOW IT STARTS THEM: each as its owner does by hand, `node <the check>`, with no word after it, from the
// tree's root, the next one only when the one before has ended. A check is never loaded into this process.
// THE BUILD: the checks read the build that stands (dist/); the starter makes none unless asked (--build), and
// then once, before the first check. A check that makes a build of its own beside it does so as before.
// WHAT IT PRINTS: a head line; a line a check, `PASS|FAIL|NOT RUN <path> <seconds> s [why]`; a last line with
// the three counts. PASS: the check ended with exit code 0. FAIL: it ended otherwise (the code or the signal,
// and its last word), or was stopped. NOT RUN, with its reason: no build stands, or the build asked for
// failed; no browser is found and the check names the browsers' tool (tools/browser.mjs); the check was not
// asked for (--only); the starter was stopped before its turn; the check could not be started at all. A part
// is never a whole: the exit code is 0 only where the folder holds a check and every check of it PASSED.
// A STOP (Ctrl+C, or a signal from outside): the check that runs is stopped with all it started, the rest are
// printed NOT RUN, and the last line is still printed. Nothing is left alive.
// WHAT IT DOES NOT DO: it judges no check and bends none (kp139 (4): "No check is bent or taken out to make
// the starter green"); it gives no check a word (a check's own control, such as `red`, stays its owner's to
// start); it sets no limit of its own (the first ride is to learn the lengths, kp139 (3)); it is in no bar
// until the lead rules its place. It writes the logs and nothing else.
import { spawn } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT, mt } from './lib.mjs';

/** The folder, how the name of a check of it ends, the built page, the build's tool, the browsers' tool as a
 *  check names it, and where the logs go. */
export const APP_CHECKS = {
  folder: 'tests/app',
  ending: '-check.mjs',
  built: 'dist/index.html',
  build: 'tools/build.mjs',
  browser: 'tools/browser.mjs',
  logs: 'out/work/app-checks',
};
/** The exit codes: every check passed; one did not, or was not run; the words were not understood. */
const ENDS = { pass: 0, other: 1, words: 2 };
/** Numbers of this tool's own, none of the game: the milliseconds of a second, how much of a log's end is read
 *  for the check's last word, in bytes, and how many letters of that word are printed. */
const SECOND_MS = 1000;
const TAIL_BYTES = 4096;
const WORD_LETTERS = 160;
const STOPS = ['SIGINT', 'SIGTERM', 'SIGHUP'];

/** The checks of a tree: every file of the folder and under it whose name ends as a check, by path. */
export function checksOf(root = ROOT) {
  const folder = join(root, APP_CHECKS.folder);
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true })
    .map((file) => String(file).split('\\').join('/'))
    .filter((file) => file.endsWith(APP_CHECKS.ending) && statSync(join(folder, file)).isFile())
    .map((file) => `${APP_CHECKS.folder}/${file}`)
    .sort();
}

/** The log of a check: its path under the folder, in one name. */
export const logOf = (check) => `${check.slice(APP_CHECKS.folder.length + 1).split('/').join('__')}.log`;

/** The words after the tool's name; a word it does not know is a fault. */
export function wordsOf(argv) {
  const words = { list: false, build: false, only: null, limitS: null, logs: null, root: null, faults: [] };
  for (const word of argv) {
    const value = (name) => (word.startsWith(`--${name}=`) && word.length > name.length + 3 ? word.slice(name.length + 3) : null);
    if (word === '--list') words.list = true;
    else if (word === '--build') words.build = true;
    else if (value('only') !== null) words.only = value('only');
    else if (value('logs') !== null) words.logs = value('logs');
    else if (value('root') !== null) words.root = value('root');
    else if (value('limit-s') !== null && Number(value('limit-s')) > 0) words.limitS = Number(value('limit-s'));
    else words.faults.push(word);
  }
  return words;
}

/** The last word of a log: its last line that is not empty, without colours, cut. */
function lastWord(log) {
  if (!existsSync(log)) return '';
  const size = statSync(log).size;
  const bytes = Buffer.alloc(Math.min(size, TAIL_BYTES));
  const file = openSync(log, 'r');
  try { readSync(file, bytes, 0, bytes.length, size - bytes.length); } finally { closeSync(file); }
  const lines = bytes.toString('utf8').replace(/\u001b\[[0-9;]*m/g, '').split('\n').map((line) => line.trim()).filter((line) => line.length > 0);
  return (lines[lines.length - 1] ?? '').slice(0, WORD_LETTERS);
}

/** One script started and waited for: its words into the log; stopped, with all it started, at the limit or
 *  when the starter is stopped. */
function started(script, { root, log, limitS, stop }) {
  return new Promise((done) => {
    const began = Date.now();
    const out = openSync(log, 'w');
    let why = null;
    const child = spawn(process.execPath, [join(root, script)], { cwd: root, detached: true, stdio: ['ignore', out, out], env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } });
    const end = (reason) => {
      why ??= reason;
      // The script and all it started (a browser): its own group, by the negative id; the script alone where
      // the machine knows no groups.
      try { process.kill(-child.pid, 'SIGKILL'); } catch { try { child.kill('SIGKILL'); } catch { /* gone already */ } }
    };
    const limit = limitS === null ? null : setTimeout(() => end(`stopped at the limit of ${limitS} s`), limitS * SECOND_MS);
    stop.now = (signal) => end(`stopped with the starter (${signal})`);
    let closed = false;
    const close = (code, signal, fault) => {
      if (closed) return;
      closed = true;
      if (limit !== null) clearTimeout(limit);
      stop.now = null;
      closeSync(out);
      done({ seconds: Math.round((Date.now() - began) / SECOND_MS), code, signal, why, fault });
    };
    child.on('error', (error) => close(null, null, error.message));
    child.on('close', (code, signal) => close(code, signal, null));
  });
}

async function main() {
  const words = wordsOf(process.argv.slice(2));
  if (words.faults.length > 0) {
    console.error(`app-checks: a word I do not know: ${words.faults.join(' ')}\n  node tools/app-checks.mjs [--list] [--build] [--only=<word>] [--limit-s=<n>] [--logs=<folder>] [--root=<folder>]`);
    process.exitCode = ENDS.words;
    return;
  }
  const root = words.root === null ? ROOT : resolve(words.root);
  const checks = checksOf(root);
  if (words.list) { for (const check of checks) console.log(check); return; }

  const logs = words.logs === null ? join(root, APP_CHECKS.logs) : resolve(words.logs);
  mkdirSync(logs, { recursive: true });
  const stop = { now: null, by: null };
  for (const signal of STOPS) process.on(signal, () => { stop.by ??= signal; if (stop.now !== null) stop.now(signal); });
  const began = Date.now();

  // The build: made once where asked; else the one that stands. Without one no check is started.
  let build = `the build that stands (${APP_CHECKS.built} of ${existsSync(join(root, APP_CHECKS.built)) ? mt(statSync(join(root, APP_CHECKS.built)).mtime) : 'no day'})`;
  let none = null;
  if (words.build) {
    console.error(`app-checks: building (node ${APP_CHECKS.build}) ...`);
    const made = await started(APP_CHECKS.build, { root, log: join(logs, 'build.log'), limitS: null, stop });
    if (made.code === 0) build = `the build made now (${made.seconds} s)`;
    else none = `the build failed (${made.fault ?? made.why ?? (made.code === null ? `ended by ${made.signal}` : `exit ${made.code}`)}): ${lastWord(join(logs, 'build.log'))}`;
  }
  if (none === null && !existsSync(join(root, APP_CHECKS.built))) none = `no build stands (${APP_CHECKS.built}): npm run build first, or this starter with --build`;
  // The browser: found once. A check that names the browsers' tool cannot start without one.
  let noBrowser = null;
  try { (await import('./browser.mjs')).findBrowser(); } catch (error) { noBrowser = String(error instanceof Error ? error.message : error).split('\n')[0]; }

  console.log(`app-checks: ${checks.length} checks of ${APP_CHECKS.folder}, one at a time, on ${none === null ? build : 'no build'}; each check's words in ${logs}`);
  const counts = { PASS: 0, FAIL: 0, 'NOT RUN': 0 };
  const say = (verdict, check, seconds, why) => { counts[verdict] += 1; console.log(`${verdict.padEnd('NOT RUN'.length)} ${check} ${seconds} s${why === '' ? '' : ` ${why}`}`); };
  for (const check of checks) {
    if (stop.by !== null) { say('NOT RUN', check, 0, `the starter was stopped (${stop.by})`); continue; }
    if (words.only !== null && !check.includes(words.only)) { say('NOT RUN', check, 0, `not asked for (--only=${words.only})`); continue; }
    if (none !== null) { say('NOT RUN', check, 0, none); continue; }
    if (noBrowser !== null && readFileSync(join(root, check), 'utf8').includes(APP_CHECKS.browser)) { say('NOT RUN', check, 0, `no browser: ${noBrowser}`); continue; }
    const log = join(logs, logOf(check));
    const r = await started(check, { root, log, limitS: words.limitS, stop });
    if (r.fault !== null) { say('NOT RUN', check, r.seconds, `it could not be started: ${r.fault}`); continue; }
    if (r.code === 0 && r.why === null) { say('PASS', check, r.seconds, ''); continue; }
    say('FAIL', check, r.seconds, `${r.why ?? (r.code === null ? `ended by ${r.signal}` : `exit ${r.code}`)}: ${lastWord(log)}`);
  }
  console.log(`app-checks: PASS ${counts.PASS}, FAIL ${counts.FAIL}, NOT RUN ${counts['NOT RUN']} of ${checks.length} checks, ${Math.round((Date.now() - began) / SECOND_MS)} s, ${mt()}`);
  // A folder that holds no check passes nothing.
  process.exitCode = checks.length > 0 && counts.PASS === checks.length ? ENDS.pass : ENDS.other;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(ROOT, 'tools', 'app-checks.mjs')) await main();
