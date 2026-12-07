// The step before a push (tools/pre-push.mjs; the lead's order by mail, Dec 6, 2026, 4:46 PM MT: "node
// tools/pre-push.mjs runs nice npx vitest run tests/tools and exits 1 on a red"). Its reading of a report is
// tested on reports written here; its ride is tested on the real script, started on a folder of one small
// test that goes red, or plays an unfit host, when this file asks it to (tests/tools/pre-push-fixture/).
import { execFile } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { NOT_MEASURED } from '../../tools/lib/gate-host.mjs';
import { commandOf, PRE_PUSH, testFilesOf, verdictOf } from '../../tools/pre-push.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT). No test of this file rides the real loop or reads a pack; three of
 * them wait on a run of the test runner over one small file, started beside each other in beforeAll, which
 * carries the same limit.
 */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const FIXTURE = 'tests/tools/pre-push-fixture';
const FIXTURE_FILE = `${FIXTURE}/ride.test.ts`;

type Test = { title: string; status: string; ancestorTitles?: string[]; failureMessages?: string[] };
const file = (name: string, tests: Test[], status?: string, message = '') => ({
  name: join(ROOT, name),
  status: status ?? (tests.some((t) => t.status === 'failed') ? 'failed' : 'passed'),
  message,
  assertionResults: tests.map((t) => ({ ancestorTitles: ['the tool'], failureMessages: [], ...t })),
});
const passed = (title: string): Test => ({ title, status: 'passed' });
const GREEN = { testResults: [file('tests/tools/a.test.ts', [passed('reads'), passed('writes')]), file('tests/tools/b.test.ts', [passed('counts')])] };
const ON_DISK = ['tests/tools/a.test.ts', 'tests/tools/b.test.ts'];
const verdict = (over: Partial<Parameters<typeof verdictOf>[0]> = {}) => verdictOf({ folder: 'tests/tools', code: 0, report: GREEN, root: ROOT, onDisk: ON_DISK, ...over });

describe('the step before a push: the line it rides', () => {
  it('rides the folder tests/tools, niced, by the runner of the tests, and asks a report by name beside the print', () => {
    expect(PRE_PUSH.folder).toBe('tests/tools');
    expect(commandOf(PRE_PUSH.folder, '/tmp/r.json')).toEqual({
      program: 'nice',
      args: ['npx', 'vitest', 'run', 'tests/tools', '--reporter=default', '--reporter=json', '--outputFile.json=/tmp/r.json'],
      words: 'nice npx vitest run tests/tools',
    });
  });
});

describe('the step before a push: what it reads in a report', () => {
  it('lets the push go where every file of the folder ran and every test passed, with the counts', () => {
    const v = verdict();
    expect(v.ok).toBe(true);
    expect(v.counts).toEqual({ files: 2, filesFailed: 0, tests: 3, passed: 3, failed: 0, skipped: 0, todo: 0 });
    expect(v.lines.at(-1)).toBe('PASS: the push may go');
    expect(v.lines.join('\n')).toContain('2 files (2 passed, 0 failed); 3 tests: 3 passed, 0 failed, 0 skipped, 0 todo');
  });

  it('refuses on a red and names each red by its file and its test, every one of them', () => {
    const many = Array.from({ length: 9 }, (_, i): Test => ({ title: `red ${i}`, status: 'failed', failureMessages: ['AssertionError: expected 1 to be 2'] }));
    const v = verdict({ code: 1, report: { testResults: [file('tests/tools/a.test.ts', [passed('reads'), ...many]), file('tests/tools/b.test.ts', [passed('counts')])] } });
    expect(v.ok).toBe(false);
    expect(v.counts?.failed).toBe(9);
    const reds = v.lines.filter((l) => l.startsWith('RED '));
    expect(reds).toHaveLength(9);
    expect(reds[0]).toBe('RED 1 of 9: tests/tools/a.test.ts > the tool > red 0');
    expect(v.lines.at(-1)).toMatch(/^REFUSED: 9 reds.*no push/);
  });

  it('names a red by a time limit alone as such, with its milliseconds, and a red file that holds no red test', () => {
    const limit: Test = { title: 'waits', status: 'failed', failureMessages: ['Error: Test timed out in 60000ms.\n  at x'] };
    const v = verdict({ code: 1, report: { testResults: [file('tests/tools/a.test.ts', [limit]), file('tests/tools/b.test.ts', [], 'failed', 'SyntaxError: no such word')] } });
    expect(v.ok).toBe(false);
    expect(v.lines).toContain('RED 1 of 2: tests/tools/a.test.ts > the tool > waits (BY A TIME LIMIT ALONE, 60000 ms: run it again alone and name both times; it is never passed by hand)');
    expect(v.lines).toContain('RED 2 of 2: tests/tools/b.test.ts, the file itself');
  });

  it('refuses a run that is red where its report names no red, and a run whose report was not read', () => {
    const silent = verdict({ code: 1 });
    expect(silent.ok).toBe(false);
    expect(silent.lines.at(-1)).toMatch(/^REFUSED: the run ended with exit code 1 and its report names no red/);
    const none = verdict({ code: 0, report: null });
    expect(none.ok).toBe(false);
    expect(none.counts).toBeNull();
    expect(none.lines.at(-1)).toMatch(/^REFUSED: no report of the tests was read/);
    const died = verdict({ code: null, report: null, fault: 'spawn nice ENOENT' });
    expect(died.ok).toBe(false);
    expect(died.lines.join('\n')).toContain('spawn nice ENOENT');
  });

  it('refuses a green run over a test that says this host could not ride it: that is no pass', () => {
    const skipped: Test = { title: 'every copy equals its source (skipped where research/ is not checked out)', status: 'skipped' };
    const v = verdict({ report: { testResults: [file('tests/tools/a.test.ts', [passed('reads'), skipped]), file('tests/tools/b.test.ts', [passed('counts')])] } });
    expect(v.ok).toBe(false);
    expect(v.counts).toMatchObject({ passed: 2, skipped: 1 });
    expect(v.lines.join('\n')).toContain(NOT_MEASURED);
    expect(v.lines.at(-1)).toMatch(new RegExp(`^REFUSED: ${NOT_MEASURED}`));
  });

  it('says a skipped test that names no host and lets the push go: nothing is skipped silently', () => {
    const v = verdict({ report: { testResults: [file('tests/tools/a.test.ts', [passed('reads'), { title: 'later', status: 'todo' }]), file('tests/tools/b.test.ts', [passed('counts')])] } });
    expect(v.ok).toBe(true);
    expect(v.lines.join('\n')).toContain('1 test did not run (0 skipped, 1 todo)');
  });

  it('refuses where a test file of the folder is not in the report, or the report holds no test at all', () => {
    const lacking = verdict({ onDisk: [...ON_DISK, 'tests/tools/deep/c.test.ts'] });
    expect(lacking.ok).toBe(false);
    expect(lacking.lines.at(-1)).toBe('REFUSED: 1 test file of tests/tools did not ride (tests/tools/deep/c.test.ts): no push');
    const empty = verdict({ report: { testResults: [] }, onDisk: [] });
    expect(empty.ok).toBe(false);
    expect(empty.lines.at(-1)).toMatch(/^REFUSED: the run rode no test/);
  });
});

describe('the step before a push: the test files of a folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pre-push-test-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('lists every file that ends as the runner asks, in the folders under it too, from the repo\'s root, in order', () => {
    mkdirSync(join(dir, 'tests', 'tools', 'deep'), { recursive: true });
    for (const name of ['b.test.ts', 'a.test.ts', 'helper.ts', 'deep/c.test.ts', 'deep/notes.md']) writeFileSync(join(dir, 'tests', 'tools', name), '');
    expect(testFilesOf(dir, 'tests/tools')).toEqual(['tests/tools/a.test.ts', 'tests/tools/b.test.ts', 'tests/tools/deep/c.test.ts']);
    expect(testFilesOf(dir, 'tests/none')).toBeNull();
  });
});

describe('the step before a push: the script itself, on a folder of one small test', () => {
  type Ride = { code: number | null; out: string };
  /** The script as the lead starts it, on the fixture's folder; the fixture reads what it is asked in its env. */
  const ride = (asked: string | null, folder = FIXTURE) => new Promise<Ride>((done) => {
    const env: Record<string, string | undefined> = { ...process.env };
    // The runner's own words to its workers are not this child's: it is a run of its own.
    for (const key of Object.keys(env)) if (key.startsWith('VITEST') || key === 'DUSK_PRE_PUSH_FIXTURE') delete env[key];
    if (asked !== null) env.DUSK_PRE_PUSH_FIXTURE = asked;
    execFile('node', ['tools/pre-push.mjs', folder], { cwd: ROOT, env, maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      done({ code: error ? (typeof error.code === 'number' ? error.code : null) : 0, out: `${stdout}\n${stderr}` });
    });
  });
  const mine = (r: Ride) => r.out.split('\n').filter((l) => l.startsWith('pre-push: ')).map((l) => l.slice('pre-push: '.length));
  let green: Ride, red: Ride, host: Ride, none: Ride;
  beforeAll(async () => {
    [green, red, host, none] = await Promise.all([ride(null), ride('red'), ride('host'), ride(null, 'tests/tools/no-such-folder')]);
  });

  it('ends with exit code 0 on a green folder and says the line it rode, the counts and the two hours', () => {
    expect(green.code, green.out).toBe(0);
    const lines = mine(green);
    expect(lines.some((l) => /^began .+ M[SD]T, ended .+ M[SD]T \(\d+ s\), on [0-9a-f]{40}/.test(l)), green.out).toBe(true);
    expect(lines).toContain(`nice npx vitest run ${FIXTURE}: exit code 0; 1 file (1 passed, 0 failed); 2 tests: 2 passed, 0 failed, 0 skipped, 0 todo`);
    expect(lines.at(-1)).toBe('PASS: the push may go');
  });

  it('ends with exit code 1 on a red and names it by file and test', () => {
    expect(red.code, red.out).toBe(1);
    const lines = mine(red);
    expect(lines).toContain(`RED 1 of 1: ${FIXTURE_FILE} > the fixture of the step before a push > passes unless it is asked for a red`);
    expect(lines.at(-1)).toMatch(/^REFUSED: 1 red.*no push/);
  });

  it('ends with exit code 1 where a test says the host could not ride it, though the runner ended green', () => {
    expect(host.code, host.out).toBe(1);
    const lines = mine(host);
    expect(lines.some((l) => l.includes(`nice npx vitest run ${FIXTURE}: exit code 0;`)), host.out).toBe(true);
    expect(lines.at(-1)).toMatch(new RegExp(`^REFUSED: ${NOT_MEASURED}`));
  });

  it('ends with exit code 1, and starts no run, on a folder that holds no test file', () => {
    expect(none.code, none.out).toBe(1);
    expect(mine(none).at(-1)).toMatch(/^REFUSED: tests\/tools\/no-such-folder holds no test file/);
    expect(none.out).not.toContain('exit code');
  });
});
