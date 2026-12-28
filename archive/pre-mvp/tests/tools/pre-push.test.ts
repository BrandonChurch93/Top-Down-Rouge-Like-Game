// The step before a push (tools/pre-push.mjs; the lead's order by mail, Dec 6, 2026, 4:46 PM MT: "node
// tools/pre-push.mjs runs nice npx vitest run tests/tools and exits 1 on a red"). Its reading of a report is
// tested on reports written here; its ride is tested on the real script, started on a folder of one small
// test that goes red, or plays an unfit host, when this file asks it to (tests/tools/pre-push-fixture/).
// From the lead's order of Dec 6, 2026, 6:06 PM MT (ruled 6:08 PM: "the WHOLE folder tests/sim/contract joins
// the quick check beside tests/tools ... each folder on its own line with its files and tests") the step
// rides more folders than one, each in a run of its own; a second fixture (tests/tools/pre-push-second/)
// goes red alone where this file asks, so that a red second folder beside a green first is a true run.
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { NOT_MEASURED } from '../../tools/lib/gate-host.mjs';
import { asMarkedOf, commandOf, joinedOf, leftOf, PRE_PUSH, READS, testFilesOf, verdictOf } from '../../tools/pre-push.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT). No test of this file rides the real loop or reads a pack, and none
 * waits on a run: the runs of the real script are all started beside each other in the one beforeAll of the
 * last group, which carries a limit of its own, RIDES_LIMIT_MS.
 */
const FILE_LIMIT_MS = 120 * 1000;
/**
 * The time limit of the one beforeAll that starts the real script, in milliseconds: nine calls of it beside
 * each other, each of which rides the runner of the tests over one small folder or two, NICED, as the lead
 * ordered of the step. A niced run gets the cores only when nothing that is not niced wants them: so beside a
 * whole list of tests (`npx vitest run tests/tools`, the whole `npm test`) the nine wait for the list, and
 * the hook's time is the list's, not theirs.
 * MEASURED by the tools' builder on main c8fa7029, Dec 11, 2026, on a seat of four cores: the file alone,
 * 11.5 s (three runs); in a green whole run of tests/tools, 95.4 s (47 files, 196 s) and 63.8 s (65 files,
 * 438 s); in one whole run of tests/tools, 3:05 PM MT, the hook was OVER 120,000 ms, the limit it then shared
 * with the tests, and the run was red by that alone. A probe of the same day (STATED: no test holds it): the
 * file ridden beside 8 loops that are not niced, 86.9 s; beside 16, the hook over 120,000 ms, red, and with
 * the limit below 197.4 s, green.
 * PICK (the lead's rule above names floors, "at least 240,000 for a test that rides the real loop", and no
 * limit for a hook that waits on niced runs): ten minutes, which is longer than the longest whole run of
 * tests/tools measured (438 s) and the file's own time alone together, since the nine cannot wait longer
 * than the list beside them rides. To undo: set it to FILE_LIMIT_MS again.
 */
const RIDES_LIMIT_MS = 600 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const FIXTURE = 'tests/tools/pre-push-fixture';
const FIXTURE_FILE = `${FIXTURE}/ride.test.ts`;
const SECOND = 'tests/tools/pre-push-second';
const SECOND_FILE = `${SECOND}/ride.test.ts`;
const MARKED = 'tests/tools/pre-push-marked';
const MARKED_FILE = `${MARKED}/ride.test.ts`;
/** The reporter of the tests failed as marked, as the line names it, and the list it writes beside a report. */
const reporterOf = () => `--reporter=${join(ROOT, PRE_PUSH.asMarked.reporter)}`;
const listOf = (report: string) => `${report}${PRE_PUSH.asMarked.ending}`;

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
      args: ['npx', 'vitest', 'run', 'tests/tools', PRE_PUSH.noCache, '--reporter=default', '--reporter=json', '--outputFile.json=/tmp/r.json', reporterOf()],
      words: 'nice npx vitest run tests/tools',
    });
  });

  it('gives every runner it starts the word that turns its cache of modules off, in the line it rides and not in the line it says (row O3622)', () => {
    const word: string = PRE_PUSH.noCache;
    expect(word).toBe('--fsModuleCache=false');
    const without = (args: string[]): string[] => args.filter((a) => a !== word);
    const rides = (args: string[]): boolean => args.filter((a) => a === word).length === 1 && args.indexOf(word) > args.indexOf('run');
    const shapes = [
      commandOf(PRE_PUSH.folder, '/tmp/r.json'),
      commandOf(PRE_PUSH.guardsName, '/tmp/r.json', ['tests/tools/a.test.ts', 'tests/tools/b.test.ts']),
      commandOf(PRE_PUSH.folder, '/tmp/r.json', undefined, ['tests/tools/c.test.ts']),
    ];
    for (const shape of shapes) {
      expect(rides(shape.args)).toBe(true);
      expect(shape.words).not.toContain(word);
    }
    // The control: beside the word the first line is to the letter the line the step rode before.
    expect(without(shapes[0].args)).toEqual(['npx', 'vitest', 'run', 'tests/tools', '--reporter=default', '--reporter=json', '--outputFile.json=/tmp/r.json', reporterOf()]);
  });

  it('asks, beside the report by name, the tests that failed as marked, written by a reporter of the tools that stands', () => {
    expect(PRE_PUSH.asMarked.reporter).toBe('tools/lib/as-marked-reporter.mjs');
    expect(existsSync(join(ROOT, PRE_PUSH.asMarked.reporter))).toBe(true);
    expect(listOf('/tmp/r.json')).toBe('/tmp/r.json.as-marked.json');
  });

  it('rides, where no folder is named, the tools\' tests and then the whole folder of the contract\'s tests, and both stand with test files', () => {
    expect(PRE_PUSH.folders).toEqual(['tests/tools', 'tests/sim/contract']);
    expect(PRE_PUSH.folders[0]).toBe(PRE_PUSH.folder);
    for (const folder of PRE_PUSH.folders) expect(testFilesOf(ROOT, folder)?.length ?? 0, folder).toBeGreaterThan(0);
  });
});

describe('the step before a push: more folders than one', () => {
  const contract = { testResults: [file('tests/sim/contract/c.test.ts', [passed('guards')])] };
  const second = (over: Partial<Parameters<typeof verdictOf>[0]> = {}) => verdictOf({ folder: 'tests/sim/contract', code: 0, report: contract, root: ROOT, onDisk: ['tests/sim/contract/c.test.ts'], ...over });
  const redOne: Test = { title: 'guards', status: 'failed', failureMessages: ['AssertionError: expected [ \'src/world/effects/shots.ts\' ] to deeply equal []'] };
  const redReport = { testResults: [file('tests/sim/contract/c.test.ts', [redOne])] };

  it('says one folder alone exactly as its own reading says it', () => {
    const v = verdict();
    expect(joinedOf([{ folder: 'tests/tools', seconds: 7, verdict: v }])).toEqual({ ok: true, lines: v.lines });
  });

  it('lets the push go where every folder passed: each folder on a line of its own with its files and tests, its seconds, and one last line', () => {
    const j = joinedOf([{ folder: 'tests/tools', seconds: 7, verdict: verdict() }, { folder: 'tests/sim/contract', seconds: 16, verdict: second() }]);
    expect(j.ok).toBe(true);
    expect(j.lines).toContain('nice npx vitest run tests/tools: exit code 0; 2 files (2 passed, 0 failed); 3 tests: 3 passed, 0 failed, 0 skipped, 0 todo');
    expect(j.lines).toContain('nice npx vitest run tests/sim/contract: exit code 0; 1 file (1 passed, 0 failed); 1 test: 1 passed, 0 failed, 0 skipped, 0 todo');
    expect(j.lines).toContain('tests/tools: rode 7 s; passed');
    expect(j.lines).toContain('tests/sim/contract: rode 16 s; passed');
    expect(j.lines.filter((l) => l.startsWith('PASS') || l.startsWith('REFUSED'))).toEqual(['PASS: the push may go']);
    expect(j.lines.at(-1)).toBe('PASS: the push may go');
    // every line says its folder, but for the last
    for (const l of j.lines.slice(0, -1)) expect(l.includes('tests/tools') || l.includes('tests/sim/contract'), l).toBe(true);
  });

  it('refuses where the second folder is red and the first green, names the red by file and test and the folder in its last line', () => {
    const j = joinedOf([{ folder: 'tests/tools', seconds: 7, verdict: verdict() }, { folder: 'tests/sim/contract', seconds: 16, verdict: second({ code: 1, report: redReport }) }]);
    expect(j.ok).toBe(false);
    expect(j.lines).toContain('tests/tools: rode 7 s; passed');
    expect(j.lines).toContain('RED 1 of 1: tests/sim/contract/c.test.ts > the tool > guards');
    expect(j.lines).toContain('tests/sim/contract: rode 16 s; refused: 1 red in nice npx vitest run tests/sim/contract, exit code 1');
    expect(j.lines.at(-1)).toBe('REFUSED: 1 of 2 folders refused (tests/sim/contract): no push');
    expect(j.lines.filter((l) => l.startsWith('PASS'))).toEqual([]);
  });

  it('refuses where the first is red and the second green, and where both are, naming every refused folder', () => {
    const red = verdict({ code: 1, report: { testResults: [file('tests/tools/a.test.ts', [{ title: 'reads', status: 'failed', failureMessages: ['AssertionError: no'] }]), file('tests/tools/b.test.ts', [passed('counts')])] } });
    const first = joinedOf([{ folder: 'tests/tools', seconds: 7, verdict: red }, { folder: 'tests/sim/contract', seconds: 16, verdict: second() }]);
    expect(first.ok).toBe(false);
    expect(first.lines).toContain('tests/sim/contract: rode 16 s; passed');
    expect(first.lines.at(-1)).toBe('REFUSED: 1 of 2 folders refused (tests/tools): no push');
    const both = joinedOf([{ folder: 'tests/tools', seconds: 7, verdict: red }, { folder: 'tests/sim/contract', seconds: 16, verdict: second({ code: 1, report: redReport }) }]);
    expect(both.lines.at(-1)).toBe('REFUSED: 2 of 2 folders refused (tests/tools, tests/sim/contract): no push');
  });

  it('refuses a second folder whose run gave no report, or whose test the host could not ride, as it does of one folder', () => {
    const none = joinedOf([{ folder: 'tests/tools', seconds: 7, verdict: verdict() }, { folder: 'tests/sim/contract', seconds: 0, verdict: second({ code: null, report: null, fault: 'spawn nice ENOENT' }) }]);
    expect(none.ok).toBe(false);
    expect(none.lines.join('\n')).toContain('tests/sim/contract: rode 0 s; refused: no report of the tests was read (spawn nice ENOENT)');
    const skipped: Test = { title: 'every copy equals its source (skipped where research/ is not checked out)', status: 'skipped' };
    const host = joinedOf([{ folder: 'tests/tools', seconds: 7, verdict: verdict() }, { folder: 'tests/sim/contract', seconds: 16, verdict: second({ report: { testResults: [file('tests/sim/contract/c.test.ts', [passed('guards'), skipped])] } }) }]);
    expect(host.ok).toBe(false);
    expect(host.lines.join('\n')).toContain(`tests/sim/contract: rode 16 s; refused: ${NOT_MEASURED}`);
    expect(host.lines.at(-1)).toBe('REFUSED: 1 of 2 folders refused (tests/sim/contract): no push');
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

  it('counts a test that failed as marked apart from the passed, and names it (it.fails: the report by name calls it passed)', () => {
    const v = verdict({ asMarked: [{ file: 'tests/tools/a.test.ts', titles: ['the tool', 'writes'] }] });
    expect(v.ok).toBe(true);
    expect(v.counts).toEqual({ files: 2, filesFailed: 0, tests: 3, passed: 2, failed: 0, skipped: 0, todo: 0 });
    expect(v.asMarked).toEqual([{ file: 'tests/tools/a.test.ts', titles: ['the tool', 'writes'] }]);
    expect(v.lines[0]).toContain('2 files (2 passed, 0 failed); 3 tests: 2 passed, 1 failed as marked (it.fails), 0 failed, 0 skipped, 0 todo');
    expect(v.lines).toContain('tests/tools: 1 test failed as marked (it.fails), counted apart from the passed: tests/tools/a.test.ts > the tool > writes');
    expect(v.lines.at(-1)).toBe('PASS: the push may go');
    // Two of them, in the report's order; one that the report does not hold as passed is not taken from the passed.
    const two = verdict({ asMarked: [{ file: 'tests/tools/b.test.ts', titles: ['the tool', 'counts'] }, { file: 'tests/tools/a.test.ts', titles: ['the tool', 'reads'] }, { file: 'tests/tools/a.test.ts', titles: ['the tool', 'no such test'] }] });
    expect(two.counts?.passed).toBe(1);
    expect(two.lines[0]).toContain('3 tests: 1 passed, 2 failed as marked (it.fails), 0 failed, 0 skipped, 0 todo');
    expect(two.lines).toContain('tests/tools: 2 tests failed as marked (it.fails), counted apart from the passed: tests/tools/a.test.ts > the tool > reads; tests/tools/b.test.ts > the tool > counts');
  });

  it('says the line as it always read where no test failed as marked, and says so where they were not read apart', () => {
    const none = verdict({ asMarked: [] });
    expect(none.lines).toEqual(verdict().lines);
    expect(none.asMarked).toEqual([]);
    const unread = verdict({ asMarked: null, asMarkedFault: 'the list /tmp/r.json.as-marked.json: ENOENT' });
    expect(unread.ok).toBe(true);
    expect(unread.asMarked).toBeNull();
    expect(unread.counts?.passed).toBe(3);
    expect(unread.lines[0]).toContain('3 tests: 3 passed, 0 failed, 0 skipped, 0 todo');
    expect(unread.lines).toContain('tests/tools: the tests that failed as marked (it.fails) were NOT READ apart (the list /tmp/r.json.as-marked.json: ENOENT): they stand among the passed');
  });

  it('reads the list the reporter wrote beside the report, each file from the repo\'s root, and says what kept it from being read', () => {
    const dir = mkdtempSync(join(tmpdir(), 'as-marked-'));
    try {
      const report = join(dir, 'report.json');
      expect(asMarkedOf(report, ROOT).asMarked).toBeNull();
      expect(asMarkedOf(report, ROOT).asMarkedFault).toContain(listOf(report));
      writeFileSync(listOf(report), JSON.stringify({ asMarked: [{ file: join(ROOT, 'tests/tools/a.test.ts'), titles: ['a describe', 'writes'] }] }));
      expect(asMarkedOf(report, ROOT)).toEqual({ asMarked: [{ file: 'tests/tools/a.test.ts', titles: ['a describe', 'writes'] }], asMarkedFault: null });
      writeFileSync(listOf(report), JSON.stringify({ asMarked: 'none' }));
      expect(asMarkedOf(report, ROOT).asMarked).toBeNull();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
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

describe('the step before a push: the tests it leaves to the step after a push', () => {
  // The lead's yes by mail of Dec 7, 2026, 5:23 AM MT: "build-same out of the quick check into the step
  // after a push: YES if the whole npm test still rides it".
  const LEFT = 'tests/tools/build-same.test.ts';

  it('leaves the one file of the tests that bundle the site, and the whole run of the tests still rides it', () => {
    expect(PRE_PUSH.left.map((row: { file: string }) => row.file)).toEqual([LEFT]);
    for (const row of PRE_PUSH.left as { file: string; reads: string; why: string }[]) {
      expect(existsSync(join(ROOT, row.file)), row.file).toBe(true);
      // npm test rides every file of tests/ that ends so (vite.config.ts): a row is never out of the whole run.
      expect(row.file.startsWith('tests/') && row.file.endsWith(PRE_PUSH.ending), row.file).toBe(true);
      expect(READS, row.file).toContain(row.reads);
      expect(row.why.length, row.file).toBeGreaterThan(0);
    }
  });

  it('names what it leaves of a folder, and of no other', () => {
    expect(leftOf('tests/tools')).toEqual([LEFT]);
    expect(leftOf('tests/tools/')).toEqual([LEFT]);
    expect(leftOf('tests/tool')).toEqual([]);
    expect(leftOf('tests/sim/contract')).toEqual([]);
    expect(testFilesOf(ROOT, 'tests/tools')).toContain(LEFT);
  });

  it('rides the folder without it, and says so in the line it rode', () => {
    expect(commandOf('tests/tools', '/tmp/r.json', undefined, [LEFT])).toEqual({
      program: 'nice',
      args: ['npx', 'vitest', 'run', 'tests/tools', '--exclude', LEFT, PRE_PUSH.noCache, '--reporter=default', '--reporter=json', '--outputFile.json=/tmp/r.json', reporterOf()],
      words: `nice npx vitest run tests/tools --exclude ${LEFT}`,
    });
    // with nothing left the line reads to the letter as it did
    expect(commandOf('tests/tools', '/tmp/r.json', undefined, [])).toEqual(commandOf('tests/tools', '/tmp/r.json'));
  });

  it('lets the push go over a folder whose left file did not ride, and names the file and the step that rides it', () => {
    const v = verdict({ left: ['tests/tools/c.test.ts'] });
    expect(v.ok).toBe(true);
    expect(v.lines[0]).toBe('nice npx vitest run tests/tools --exclude tests/tools/c.test.ts: exit code 0; 2 files (2 passed, 0 failed); 3 tests: 3 passed, 0 failed, 0 skipped, 0 todo');
    expect(v.lines).toContain('tests/tools: 1 test file left to the step after a push, not ridden here (tests/tools/c.test.ts): node tools/after-push.mjs <main> --ride rides it');
    expect(v.lines.at(-1)).toBe('PASS: the push may go');
    // a file of the folder that is not left and did not ride still refuses
    expect(verdict({ left: ['tests/tools/c.test.ts'], onDisk: [...ON_DISK, 'tests/tools/d.test.ts'] }).ok).toBe(false);
    // with nothing left no such line is said
    expect(verdict().lines.join('\n')).not.toContain('left to the step after a push');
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
  /**
   * The script as the lead starts it, on the fixture's folder; the fixture reads what it is asked in its env.
   * Each call carries `--data-moves`: these rides are of the fixtures, and a round that moves the data set
   * under the stored rides (which the step refuses without that word) is not theirs to go red by.
   */
  const ride = (asked: string | null, ...folders: string[]) => new Promise<Ride>((done) => {
    const env: Record<string, string | undefined> = { ...process.env };
    // The runner's own words to its workers are not this child's: it is a run of its own.
    for (const key of Object.keys(env)) if (key.startsWith('VITEST') || key === 'DUSK_PRE_PUSH_FIXTURE') delete env[key];
    if (asked !== null) env.DUSK_PRE_PUSH_FIXTURE = asked;
    execFile('node', ['tools/pre-push.mjs', PRE_PUSH.moves, ...(folders.length > 0 ? folders : [FIXTURE])], { cwd: ROOT, env, maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      done({ code: error ? (typeof error.code === 'number' ? error.code : null) : 0, out: `${stdout}\n${stderr}` });
    });
  });
  const mine = (r: Ride) => r.out.split('\n').filter((l) => l.startsWith('pre-push: ')).map((l) => l.slice('pre-push: '.length));
  /** The last line of a green call: plain, or with the word that let a moved data set by. */
  const PASSED = /^PASS: the push may go( \(--data-moves: the data set moved, \d+ stored rides? (is|are) to be stored anew\))?$/;
  let green: Ride, red: Ride, host: Ride, none: Ride, two: Ride, twoRed: Ride, twoNone: Ride, marked: Ride, unmarked: Ride;
  beforeAll(async () => {
    [green, red, host, none, two, twoRed, twoNone, marked, unmarked] = await Promise.all([
      ride(null), ride('red'), ride('host'), ride(null, 'tests/tools/no-such-folder'),
      ride(null, FIXTURE, SECOND), ride('second', FIXTURE, SECOND), ride(null, FIXTURE, 'tests/tools/no-such-folder'),
      ride('marked', MARKED), ride(null, MARKED),
    ]);
  }, RIDES_LIMIT_MS);

  it('ends with exit code 0 on a green folder and says the line it rode, the counts and the two hours', () => {
    expect(green.code, green.out).toBe(0);
    const lines = mine(green);
    expect(lines.some((l) => /^began .+ M[SD]T, ended .+ M[SD]T \(\d+ s\), on [0-9a-f]{40}/.test(l)), green.out).toBe(true);
    expect(lines).toContain(`nice npx vitest run ${FIXTURE}: exit code 0; 1 file (1 passed, 0 failed); 2 tests: 2 passed, 0 failed, 0 skipped, 0 todo`);
    expect(lines.at(-1)).toMatch(PASSED);
    expect(lines.some((l) => /^(the data set: the head says [0-9a-f]{12} |THE DATA SET MOVED: )/.test(l)), green.out).toBe(true);
    expect(lines).toContain(`a ride of the folders named: the guards of ${PRE_PUSH.guards} are not ridden`);
    // Row O2899: a call that names its folders asks nothing of the remote, and says so.
    expect(lines).toContain(`a ride of the folders named: the trailers are not read (node tools/pre-push.mjs ${PRE_PUSH.trailers} reads them alone)`);
  });

  it('ends with exit code 0 over a test that failed as marked, counts it apart from the passed and names it by file and test', () => {
    expect(marked.code, marked.out).toBe(0);
    const lines = mine(marked);
    expect(lines).toContain(`nice npx vitest run ${MARKED}: exit code 0; 1 file (1 passed, 0 failed); 2 tests: 1 passed, 1 failed as marked (it.fails), 0 failed, 0 skipped, 0 todo`);
    expect(lines).toContain(`${MARKED}: 1 test failed as marked (it.fails), counted apart from the passed: ${MARKED_FILE} > the third fixture of the step before a push > passes, and fails as marked where the fixture is asked for a test marked to fail`);
    expect(lines.at(-1)).toMatch(PASSED);
    // The same folder with no test marked: the line as it always read, and nothing said of tests failed as marked.
    expect(unmarked.code, unmarked.out).toBe(0);
    expect(mine(unmarked)).toContain(`nice npx vitest run ${MARKED}: exit code 0; 1 file (1 passed, 0 failed); 2 tests: 2 passed, 0 failed, 0 skipped, 0 todo`);
    expect(mine(unmarked).some((l) => l.includes('failed as marked') || l.includes('NOT READ apart')), unmarked.out).toBe(false);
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

  it('rides two folders one after the other and ends with exit code 0 where both are green, each on its own line with its files and tests', () => {
    expect(two.code, two.out).toBe(0);
    const lines = mine(two);
    expect(lines).toContain(`nice npx vitest run ${FIXTURE}: exit code 0; 1 file (1 passed, 0 failed); 2 tests: 2 passed, 0 failed, 0 skipped, 0 todo`);
    expect(lines).toContain(`nice npx vitest run ${SECOND}: exit code 0; 1 file (1 passed, 0 failed); 1 test: 1 passed, 0 failed, 0 skipped, 0 todo`);
    expect(lines.some((l) => new RegExp(`^${FIXTURE}: rode \\d+ s; passed$`).test(l)), two.out).toBe(true);
    expect(lines.some((l) => new RegExp(`^${SECOND}: rode \\d+ s; passed$`).test(l)), two.out).toBe(true);
    expect(lines.findIndex((l) => l.includes(`run ${FIXTURE}:`))).toBeLessThan(lines.findIndex((l) => l.includes(`run ${SECOND}:`)));
    expect(lines.at(-1)).toMatch(PASSED);
  });

  it('ends with exit code 1 where the second folder is red and the first green, and names the folder (the lead\'s order of 6:06 PM MT)', () => {
    expect(twoRed.code, twoRed.out).toBe(1);
    const lines = mine(twoRed);
    expect(lines).toContain(`nice npx vitest run ${FIXTURE}: exit code 0; 1 file (1 passed, 0 failed); 2 tests: 2 passed, 0 failed, 0 skipped, 0 todo`);
    expect(lines.some((l) => new RegExp(`^${FIXTURE}: rode \\d+ s; passed$`).test(l)), twoRed.out).toBe(true);
    expect(lines).toContain(`RED 1 of 1: ${SECOND_FILE} > the second fixture of the step before a push > passes unless the second folder is asked for a red`);
    expect(lines.at(-1)).toBe(`REFUSED: 1 of 2 folders refused (${SECOND}): no push`);
  });

  it('ends with exit code 1, and starts no run of any folder, where one of the folders named holds no test file', () => {
    expect(twoNone.code, twoNone.out).toBe(1);
    expect(mine(twoNone).at(-1)).toMatch(/^REFUSED: tests\/tools\/no-such-folder holds no test file/);
    expect(twoNone.out).not.toContain('exit code');
  });
});
