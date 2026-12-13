// THE STARTER OF THE PAGE CHECKS OF tests/app (the lead's kp139 (2), Dec 13, 2026, 12:50 PM MT): "ONE STARTER
// ... that starts the checks of tests/app one after another, never two at once, on one build of the page where
// the checks allow it, and prints for each PASS, FAIL or NOT RUN with its time, and a last line with the three
// counts"; (4) "A check that cannot start there is printed NOT RUN with its reason ... No check is bent or
// taken out to make the starter green."
// WHAT THIS HOLDS, on a tree made here (a folder of the machine's own scratch that holds checks made here, which
// say when they start and end): the list; one at a time, in the list's order; PASS for an end of 0 and FAIL
// for any other, with the end and the check's last word; a log a check; the last line's three counts and the
// starter's own end (0 only where every check passed); NOT RUN with its reason where no build stands, where the
// build asked for fails, where no browser is found for a check that names the browsers' tool, and where a check
// was not asked for; the build made once, before the first check, only where asked; a check stopped at the
// limit asked for, with what it started of its own, and the next one started; a starter stopped from outside
// leaving neither the check nor what the check started alive; a word it
// does not know starting nothing; and that one script of package.json starts it.
// WHAT IT DOES NOT HOLD: any check of tests/app itself, the built page, a browser (the starter's first ride on
// the page is the prober's to place, kp139 (3)); that the tree's own checks are all listed
// (tests/tools/app-checks-started.test.ts); Windows (a group of processes is stopped by its negative id).
// No name and no number of the game is typed: the names, the waits and the ends below are this file's own.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { at } from '../../tools/lib.mjs';

/** The time a test of this file may take, in milliseconds, a number of this file's own and none of the game
 *  (the lead's rule: at least 60,000 for a test that starts processes; none on the runner's own limit). */
const RIDE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const STARTER = 'tools/app-checks.mjs';
/** The script of package.json that starts it: one line of that file, the scaffold builder's, by his YES BY PATH
 *  (Dec 13, 2026, 12:54:15 PM MT: "ONE line in its scripts and nothing else of the file: the name app-checks,
 *  which starts node tools/app-checks.mjs"). */
const SCRIPT = 'app-checks';
const FOLDER = 'tests/app';
/** How long a made check stands between its two words, in milliseconds; how long one that never ends would
 *  stand; the limit asked of the starter for it, in seconds; how often the test looks for a word, in
 *  milliseconds. Numbers of this file's own. */
const BEAT_MS = 150;
const NEVER_MS = 600_000;
const LIMIT_S = 1;
const LOOK_MS = 25;
/** How long a ride of the starter may stand before this file ends it, in milliseconds: a starter that never
 *  ends is a red at a clause (its end is none), not a ride that stands until the made check gives up. */
const STARTER_LIMIT_MS = 20_000;
/** The ends the made checks take: one that fails, and the build's that fails. */
const FAILS_WITH = 3;
const BUILD_FAILS_WITH = 4;
/** The environment variable the browsers' tool reads first (tools/browser.mjs, BROWSER_ENV). */
const BROWSER_WORD = 'SHOWCASE_BROWSER';

const made: string[] = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });

/** A made check. `starts`: it starts a process of its own that never ends (as a check starts a browser), and says its id. */
type Check = { path: string; ends?: number; says?: string; standsMs?: number; browser?: boolean; starts?: boolean };

/** A tree made here: its checks, other files of the folder that are no checks, a build or none, and a build
 *  tool that makes one (or fails). Every made script writes its words to the one file `said`. */
function tree(checks: Check[], { built = true, buildEnds = 0 }: { built?: boolean; buildEnds?: number } = {}): { root: string; said: string } {
  const root = mkdtempSync(join(tmpdir(), 'dk-app-checks-'));
  made.push(root);
  const said = join(root, 'said.txt');
  const put = (path: string, text: string): void => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
  for (const c of checks) {
    put(c.path, [
      c.browser === true ? "// It would load '../../tools/browser.mjs' (named, not loaded: the made tree holds no such tool)." : '// A made check.',
      "import { spawn } from 'node:child_process';",
      "import { appendFileSync } from 'node:fs';",
      `appendFileSync(${JSON.stringify(said)}, 'start ${c.path} ' + process.pid + '\\n');`,
      c.starts === true ? `appendFileSync(${JSON.stringify(said)}, 'own ${c.path} ' + spawn(process.execPath, ['-e', 'setTimeout(() => {}, ${NEVER_MS})'], { stdio: 'ignore' }).pid + '\\n');` : '',
      `await new Promise((done) => setTimeout(done, ${c.standsMs ?? BEAT_MS}));`,
      "console.log('a line before the last');",
      `console.log(${JSON.stringify(c.says ?? 'ok')});`,
      `appendFileSync(${JSON.stringify(said)}, 'end ${c.path}\\n');`,
      `process.exit(${c.ends ?? 0});`,
    ].join('\n'));
  }
  // No checks: a helper beside them, a file that only ends alike, a note.
  put(`${FOLDER}/helper.mjs`, 'process.exit(9);\n');
  put(`${FOLDER}/check.mjs`, 'process.exit(9);\n');
  put(`${FOLDER}/a-check.mjs.txt`, 'no script\n');
  put('tools/build.mjs', [
    "import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';",
    `appendFileSync(${JSON.stringify(said)}, 'build\\n');`,
    buildEnds === 0 ? "mkdirSync('dist', { recursive: true }); writeFileSync('dist/index.html', '<!doctype html>');" : "console.log('the made build fails');",
    `process.exit(${buildEnds});`,
  ].join('\n'));
  if (built) put('dist/index.html', '<!doctype html>');
  return { root, said };
}

const wordsSaid = (said: string): string[] => (existsSync(said) ? readFileSync(said, 'utf8').split('\n').filter((line) => line.length > 0) : []);
/** The words without the process ids the checks add to their start. */
const plain = (said: string): string[] => wordsSaid(said).map((line) => line.split(' ').slice(0, 2).join(' '));
const pidOf = (said: string, path: string, word = 'start'): number => Number(wordsSaid(said).find((line) => line.startsWith(`${word} ${path} `))?.split(' ')[2]);
/** The process a made check started of its own; and the end of whatever a red test left alive. */
const ownOf = (said: string, path: string): number => pidOf(said, path, 'own');
const endAll = (pids: number[]): void => { for (const pid of pids) { try { if (Number.isInteger(pid)) process.kill(pid, 'SIGKILL'); } catch { /* gone */ } } };
const alive = (pid: number): boolean => { try { process.kill(pid, 0); return true; } catch { return false; } };

/** The environment of a ride: a browser that is found (any file that is there), or one that is not. */
const env = (browser: boolean): NodeJS.ProcessEnv => ({ ...process.env, [BROWSER_WORD]: browser ? process.execPath : join(tmpdir(), 'dk-app-checks-no-such-browser') });

/** The starter ridden to its end on a made tree (`status` null: it did not end in the time, and was ended). */
function ride(root: string, words: string[] = [], { browser = true }: { browser?: boolean } = {}): { status: number | null; lines: string[]; errors: string } {
  const r = spawnSync(process.execPath, [at(STARTER), `--root=${root}`, ...words], { cwd: at('.'), encoding: 'utf8', env: env(browser), timeout: STARTER_LIMIT_MS, killSignal: 'SIGKILL' });
  return { status: r.status, lines: r.stdout.split('\n').filter((line) => line.length > 0), errors: r.stderr };
}

/** The lines of the checks: all but the first (the head) and the last (the counts). */
const ofChecks = (lines: string[]): string[] => lines.slice(1, -1);
const last = (lines: string[]): string => lines[lines.length - 1] ?? '';

const A = `${FOLDER}/a-check.mjs`;
const B = `${FOLDER}/deep/b-check.mjs`;
const C = `${FOLDER}/c-page-check.mjs`;

describe('the starter of the page checks of tests/app', () => {
  it('is a file of the tree, and one script of package.json starts it, by the name app-checks', () => {
    expect(existsSync(at(STARTER)), `${STARTER} is not in the tree`).toBe(true);
    const scripts = (JSON.parse(readFileSync(at('package.json'), 'utf8')) as { scripts?: Record<string, string> }).scripts ?? {};
    expect(Object.entries(scripts).filter(([, runs]) => runs.includes(STARTER)), `no script of package.json runs ${STARTER}`).toEqual([[SCRIPT, `node ${STARTER}`]]);
  });

  it('asked for its list: every file of the folder and under it that ends as a check, by path, and nothing started', () => {
    const { root, said } = tree([{ path: C }, { path: B }, { path: A }], { built: false });
    const r = ride(root, ['--list']);
    expect(r.status, r.errors).toBe(0);
    expect(r.lines).toEqual([A, C, B].sort());
    expect(wordsSaid(said)).toEqual([]);
  });

  it('starts them one after another, never two at once, and says PASS or FAIL with its time; the last line has the three counts', () => {
    const { root, said } = tree([{ path: A, says: 'a is well' }, { path: B, ends: FAILS_WITH, says: 'b found a fault' }, { path: C }]);
    const order = [A, C, B].sort();
    const r = ride(root);
    // One at a time: each check's end stands before the next one's start, in the list's order; no build made.
    expect(plain(said)).toEqual(order.flatMap((path) => [`start ${path}`, `end ${path}`]));
    const lines = ofChecks(r.lines);
    expect(lines.length).toBe(order.length);
    order.forEach((path, i) => {
      const fails = path === B;
      expect(lines[i]!.startsWith(`${fails ? 'FAIL' : 'PASS'} `), lines[i]).toBe(true);
      expect(lines[i], lines[i]).toContain(` ${path} `);
      expect(lines[i], lines[i]).toMatch(/ \d+ s( |$)/);
    });
    // A FAIL says the check's end and its last word; a PASS says no more than its time.
    const failed = lines[order.indexOf(B)]!;
    expect(failed).toContain(`exit ${FAILS_WITH}`);
    expect(failed).toContain('b found a fault');
    expect(lines[order.indexOf(A)]).not.toContain('a is well');
    expect(last(r.lines)).toContain(`PASS ${order.length - 1}, FAIL 1, NOT RUN 0 of ${order.length}`);
    expect(r.status).toBe(1);
    // Each check's whole words are kept in a log of its own, named in the head line's folder.
    const logs = join(root, 'out', 'work', 'app-checks');
    expect(r.lines[0], r.lines[0]).toContain(logs);
    expect(readFileSync(join(logs, 'a-check.mjs.log'), 'utf8')).toContain('a is well');
    expect(readFileSync(join(logs, 'deep__b-check.mjs.log'), 'utf8')).toContain('a line before the last');
  });

  it('ends 0 only where every check passed', () => {
    const { root } = tree([{ path: A }, { path: B }]);
    const r = ride(root);
    expect(ofChecks(r.lines).map((line) => line.split(' ')[0])).toEqual(['PASS', 'PASS']);
    expect(last(r.lines)).toContain('PASS 2, FAIL 0, NOT RUN 0 of 2');
    expect(r.status, r.errors).toBe(0);
  });

  it('where no build stands every check is NOT RUN with that reason, and none is started', () => {
    const { root, said } = tree([{ path: A }, { path: B }], { built: false });
    const r = ride(root);
    const lines = ofChecks(r.lines);
    expect(lines.length).toBe(2);
    for (const line of lines) { expect(line.startsWith('NOT RUN '), line).toBe(true); expect(line, line).toContain('no build'); }
    expect(last(r.lines)).toContain('PASS 0, FAIL 0, NOT RUN 2 of 2');
    expect(wordsSaid(said)).toEqual([]);
    expect(r.status).toBe(1);
  });

  it('asked to build, it builds once, before the first check; a build that fails leaves every check NOT RUN', () => {
    const good = tree([{ path: A }, { path: B }], { built: false });
    const r = ride(good.root, ['--build']);
    expect(plain(good.said)).toEqual(['build', `start ${A}`, `end ${A}`, `start ${B}`, `end ${B}`]);
    expect(last(r.lines)).toContain('PASS 2, FAIL 0, NOT RUN 0 of 2');
    expect(r.status, r.errors).toBe(0);
    const bad = tree([{ path: A }, { path: B }], { built: true, buildEnds: BUILD_FAILS_WITH });
    const b = ride(bad.root, ['--build']);
    expect(plain(bad.said)).toEqual(['build']);
    for (const line of ofChecks(b.lines)) { expect(line.startsWith('NOT RUN '), line).toBe(true); expect(line, line).toContain(`exit ${BUILD_FAILS_WITH}`); }
    expect(last(b.lines)).toContain('PASS 0, FAIL 0, NOT RUN 2 of 2');
    expect(b.status).toBe(1);
  });

  it('where no browser is found, a check that names the browsers\' tool is NOT RUN with that reason; one that does not is started', () => {
    const { root, said } = tree([{ path: A, browser: true }, { path: B }]);
    const r = ride(root, [], { browser: false });
    const lines = ofChecks(r.lines);
    expect(lines.length, r.errors).toBe(2);
    expect(lines[0]!.startsWith('NOT RUN '), lines[0]).toBe(true);
    expect(lines[0], lines[0]).toContain('browser');
    expect(lines[1]!.startsWith('PASS '), lines[1]).toBe(true);
    expect(plain(said)).toEqual([`start ${B}`, `end ${B}`]);
    expect(last(r.lines)).toContain('PASS 1, FAIL 0, NOT RUN 1 of 2');
    expect(r.status).toBe(1);
    // With a browser found the same check is started.
    const found = tree([{ path: A, browser: true }, { path: B }]);
    const f = ride(found.root);
    expect(plain(found.said)).toEqual([`start ${A}`, `end ${A}`, `start ${B}`, `end ${B}`]);
    expect(f.status, f.errors).toBe(0);
  });

  it('asked for some only, the others are NOT RUN and said so: a part is never a whole', () => {
    const { root, said } = tree([{ path: A }, { path: B }, { path: C }]);
    const r = ride(root, ['--only=page']);
    expect(plain(said)).toEqual([`start ${C}`, `end ${C}`]);
    const lines = ofChecks(r.lines);
    expect(lines.filter((line) => line.startsWith('NOT RUN ')).length).toBe(2);
    for (const line of lines.filter((l) => l.startsWith('NOT RUN '))) expect(line, line).toContain('--only=page');
    expect(last(r.lines)).toContain('PASS 1, FAIL 0, NOT RUN 2 of 3');
    expect(r.status).toBe(1);
  });

  it('a check that stands past the limit asked for is stopped and FAILS, nothing of it or of what it started is left alive, and the next is started', () => {
    const { root, said } = tree([{ path: A, standsMs: NEVER_MS, starts: true }, { path: B }]);
    const r = ride(root, [`--limit-s=${LIMIT_S}`]);
    try {
      expect(plain(said)).toEqual([`start ${A}`, `own ${A}`, `start ${B}`, `end ${B}`]);
      const lines = ofChecks(r.lines);
      expect(lines.length).toBe(2);
      expect(lines[0]!.startsWith('FAIL '), lines[0]).toBe(true);
      expect(lines[0], lines[0]).toContain('limit');
      expect(lines[1]!.startsWith('PASS '), lines[1]).toBe(true);
      expect(alive(pidOf(said, A)), 'the check is alive').toBe(false);
      expect(alive(ownOf(said, A)), 'what the check started is alive').toBe(false);
      expect(last(r.lines)).toContain('PASS 1, FAIL 1, NOT RUN 0 of 2');
      expect(r.status).toBe(1);
    } finally { endAll([pidOf(said, A), ownOf(said, A)]); }
  });

  it('stopped from outside, it stops the check that runs, says the rest NOT RUN, and leaves nothing alive', async () => {
    const { root, said } = tree([{ path: A, standsMs: NEVER_MS, starts: true }, { path: B }]);
    const child = spawn(process.execPath, [at(STARTER), `--root=${root}`], { cwd: at('.'), env: env(true), stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (chunk: Buffer) => { out += chunk.toString(); });
    const ended = new Promise<number | null>((done) => { child.on('close', (code) => done(code)); });
    const tooLong = setTimeout(() => child.kill('SIGKILL'), STARTER_LIMIT_MS);
    // Until the first check says its start (or the starter is gone before one did).
    // Until the first check has said its start and what it started (or the starter is gone before one did).
    const begun = [`start ${A}`, `own ${A}`];
    while (plain(said).length < begun.length && child.exitCode === null) await new Promise((done) => setTimeout(done, LOOK_MS));
    try {
      expect(plain(said), 'the starter ended before a check was started').toEqual(begun);
      const pid = pidOf(said, A);
      expect(alive(pid)).toBe(true);
      expect(alive(ownOf(said, A))).toBe(true);
      child.kill('SIGTERM');
      const status = await ended;
      const lines = out.split('\n').filter((line) => line.length > 0);
      expect(plain(said)).toEqual(begun);
      expect(alive(pid), 'the check is alive').toBe(false);
      expect(alive(ownOf(said, A)), 'what the check started is alive').toBe(false);
      expect(ofChecks(lines).length).toBe(2);
      expect(ofChecks(lines)[0]!.startsWith('FAIL '), ofChecks(lines)[0]).toBe(true);
      expect(ofChecks(lines)[0], ofChecks(lines)[0]).toContain('SIGTERM');
      expect(ofChecks(lines)[1]!.startsWith('NOT RUN '), ofChecks(lines)[1]).toBe(true);
      expect(last(lines)).toContain('PASS 0, FAIL 1, NOT RUN 1 of 2');
      expect(status).toBe(1);
    } finally { clearTimeout(tooLong); child.kill('SIGKILL'); endAll([pidOf(said, A), ownOf(said, A)]); }
  });

  it('a word it does not know starts nothing and ends otherwise than a run does', () => {
    const { root, said } = tree([{ path: A }]);
    const r = ride(root, ['--lst']);
    expect(wordsSaid(said)).toEqual([]);
    expect(r.status).not.toBe(0);
    expect(r.status).not.toBe(1);
    expect(r.errors).toContain('--lst');
  });
});
