// The guards and the data set in the step before a push (tools/pre-push.mjs; the lead's ruling by mail, Dec
// 6, 2026, 6:34 PM MT, YES to (a), (b) and (c) of my mail of 6:29 PM): (a) the kept list
// tests/tools/guards.list.ts, a row a file; (b) the guards as a third run, "a guard over 60 s is named as no
// guard"; (c) "the data set line on every call; it REFUSES on MOVED and is let by only with --data-moves,
// that word printed in the last line". The case: the head of round T54 was pushed with four guards red and
// with the data set moved under every stored ride. Reports and folders of stored rides are written here; the
// ride of the real folders is measured by hand and said in the report (a test of tests/tools cannot start
// the step on tests/tools).
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { closingOf, commandOf, dataLineOf, dataSetOf, guardsFaultsOf, guardsOf, guardsVerdictOf, joinedOf, PRE_PUSH, READS, slowOf, verdictOf, wordsOf } from '../../tools/pre-push.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT). No test of this file rides the real loop, reads a pack or starts a
 * run of the tests; they read small files written here and the kept list.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const HEAD = 'a'.repeat(64);
const OLD = 'b'.repeat(64);

type Test = { title: string; status: string; failureMessages?: string[] };
const file = (name: string, tests: Test[], ms = 1000) => ({
  name: join(ROOT, name),
  status: tests.some((t) => t.status === 'failed') ? 'failed' : 'passed',
  message: '',
  startTime: 1_000_000,
  endTime: 1_000_000 + ms,
  assertionResults: tests.map((t) => ({ ancestorTitles: ['a guard'], failureMessages: [], ...t })),
});
const passed = (title: string): Test => ({ title, status: 'passed' });
const G = ['tests/a/one.test.ts', 'tests/b/two.test.ts'];

describe('the guards: the kept list', () => {
  it('is read as plain JavaScript, and every row names a file of tests that stands, an owner, what it reads and why', async () => {
    const list = await guardsOf(ROOT);
    expect(list.fault).toBeNull();
    expect(list.rows.length).toBeGreaterThan(0);
    expect(guardsFaultsOf(ROOT, list.rows)).toEqual([]);
    for (const row of list.rows) {
      expect(Object.keys(row).sort(), row.file).toEqual(['file', 'owner', 'reads', 'why']);
      expect(READS, row.file).toContain(row.reads);
    }
    expect(new Set(list.rows.map((r) => r.file)).size).toBe(list.rows.length);
  });

  it('names an owner for every row of this tree: none is UNKNOWN (row O1932; the boot mark\'s owner answered Dec 10, 2026, 11:33 AM MT)', async () => {
    const rows = (await guardsOf(ROOT)).rows;
    expect(rows.filter((r) => r.owner === 'UNKNOWN').map((r) => r.file)).toEqual([]);
    // The two files of the boot mark have one owner, by his own word.
    const mark = rows.filter((r) => r.file.startsWith('tests/page/boot-mark'));
    expect(mark.length).toBeGreaterThan(1);
    expect(new Set(mark.map((r) => r.owner)).size).toBe(1);
  });

  it('holds the four of round T54 the lead seeded it with', async () => {
    const files = (await guardsOf(ROOT)).rows.map((r) => r.file);
    for (const name of ['tests/sim/boss/lords/pikes-what.test.ts', 'tests/page/boot-mark.test.ts', 'tests/world/bodies/boss-flash.test.ts', 'tests/page/boot-mark-scripts.test.ts']) expect(files).toContain(name);
  });

  it('names a row whose file is gone, a row that is no file of tests, a row twice and a row that lacks a word', () => {
    const rows = [
      { file: 'tests/tools/pre-push.test.ts', owner: 'tools_builder', reads: 'tree', why: 'a case' },
      { file: 'tests/tools/no-such.test.ts', owner: 'tools_builder', reads: 'tree', why: 'a case' },
      { file: 'tools/pre-push.mjs', owner: 'tools_builder', reads: 'tree', why: 'a case' },
      { file: 'tests/tools/pre-push.test.ts', owner: 'tools_builder', reads: 'tree', why: 'a case' },
      { file: 'tests/tools/gate.test.ts', owner: '', reads: 'the weather', why: 'a case' },
    ];
    expect(guardsFaultsOf(ROOT, rows)).toEqual([
      'tests/tools/no-such.test.ts does not stand',
      'tools/pre-push.mjs is no file of tests under tests/',
      'tests/tools/pre-push.test.ts stands twice',
      'tests/tools/gate.test.ts names no owner',
      `tests/tools/gate.test.ts reads "the weather", which is none of ${READS.join(', ')}`,
    ]);
  });

  it('says a list that does not stand, and one that is no plain JavaScript, as a fault', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'guards-test-'));
    try {
      expect((await guardsOf(dir)).fault).toBe(`${PRE_PUSH.guards} does not stand`);
      mkdirSync(join(dir, 'tests', 'tools'), { recursive: true });
      writeFileSync(join(dir, PRE_PUSH.guards), 'import { x } from \'./y\';\nexport const GUARDS: string[] = [];\n');
      expect((await guardsOf(dir)).fault).toMatch(/could not be read as plain JavaScript/);
      writeFileSync(join(dir, PRE_PUSH.guards), 'export const OTHER = [];\n');
      expect((await guardsOf(dir)).fault).toBe(`${PRE_PUSH.guards} exports no list named GUARDS`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('the guards: a run of their own', () => {
  it('is one line of the runner over the files of the list, said as a builder would type it', () => {
    expect(commandOf('the guards', '/tmp/r.json', G)).toEqual({
      program: 'nice',
      args: ['npx', 'vitest', 'run', ...G, PRE_PUSH.noCache, '--reporter=default', '--reporter=json', '--outputFile.json=/tmp/r.json', `--reporter=${join(ROOT, PRE_PUSH.asMarked.reporter)}`],
      words: `nice npx vitest run ${G.join(' ')}`,
    });
  });

  it('refuses on a red guard and names it, and on a guard of the list that did not ride', () => {
    const red = verdictOf({ folder: 'the guards', files: G, code: 1, root: ROOT, onDisk: G, report: { testResults: [file(G[0]!, [passed('reads')]), file(G[1]!, [{ title: 'holds', status: 'failed', failureMessages: ['AssertionError: expected [ 22, 16 ] to deeply equal [ 22, 15 ]'] }])] } });
    expect(red.ok).toBe(false);
    expect(red.lines[0]).toBe(`nice npx vitest run ${G.join(' ')}: exit code 1; 2 files (1 passed, 1 failed); 2 tests: 1 passed, 1 failed, 0 skipped, 0 todo`);
    expect(red.lines).toContain('RED 1 of 1: tests/b/two.test.ts > a guard > holds');
    const lacking = verdictOf({ folder: 'the guards', files: G, code: 0, root: ROOT, onDisk: G, report: { testResults: [file(G[0]!, [passed('reads')])] } });
    expect(lacking.lines.at(-1)).toBe('REFUSED: 1 test file of the guards did not ride (tests/b/two.test.ts): no push');
  });

  it('names a guard that rode over a minute as no guard, by its seconds, and does not refuse for it (the lead: "named as no guard")', () => {
    expect(PRE_PUSH.guardMostMs).toBe(60 * 1000);
    const report = { testResults: [file(G[0]!, [passed('reads')], PRE_PUSH.guardMostMs), file(G[1]!, [passed('rides the loop')], 401 * 1000)] };
    expect(slowOf(report, ROOT, PRE_PUSH.guardMostMs)).toEqual([{ file: G[1], ms: 401 * 1000 }]);
    const v = guardsVerdictOf({ folder: 'the guards', files: G, code: 0, root: ROOT, onDisk: G, report });
    expect(v.ok).toBe(true);
    expect(v.lines).toContain(`NO GUARD: tests/b/two.test.ts rode 401 s, over 60 s: named, not refused; its row leaves ${PRE_PUSH.guards} and the test rides after the push`);
    expect(v.lines.at(-1)).toBe('PASS: the push may go');
    const fast = guardsVerdictOf({ folder: 'the guards', files: G, code: 0, root: ROOT, onDisk: G, report: { testResults: [file(G[0]!, [passed('reads')]), file(G[1]!, [passed('holds')])] } });
    expect(fast.lines.filter((l) => l.startsWith('NO GUARD'))).toEqual([]);
  });

  it('stands as a third run after the folders, every line of it naming the guards, and a red guard names them in the last line', () => {
    const tools = verdictOf({ folder: 'tests/tools', code: 0, root: ROOT, onDisk: ['tests/tools/a.test.ts'], report: { testResults: [file('tests/tools/a.test.ts', [passed('reads')])] } });
    const contract = verdictOf({ folder: 'tests/sim/contract', code: 0, root: ROOT, onDisk: ['tests/sim/contract/c.test.ts'], report: { testResults: [file('tests/sim/contract/c.test.ts', [passed('guards')])] } });
    const guards = guardsVerdictOf({ folder: 'the guards', files: G, code: 1, root: ROOT, onDisk: G, report: { testResults: [file(G[0]!, [passed('reads')]), file(G[1]!, [{ title: 'holds', status: 'failed', failureMessages: ['AssertionError: no'] }])] } });
    const j = joinedOf([{ folder: 'tests/tools', seconds: 77, verdict: tools }, { folder: 'tests/sim/contract', seconds: 19, verdict: contract }, { folder: 'the guards', seconds: 28, verdict: guards }]);
    expect(j.ok).toBe(false);
    expect(j.lines).toContain(`the guards: nice npx vitest run ${G.join(' ')}: exit code 1; 2 files (1 passed, 1 failed); 2 tests: 1 passed, 1 failed, 0 skipped, 0 todo`);
    expect(j.lines).toContain('the guards: RED 1 of 1: tests/b/two.test.ts > a guard > holds');
    expect(j.lines.some((l) => l.startsWith('the guards: rode 28 s; refused: 1 red in nice npx vitest run')), j.lines.join('\n')).toBe(true);
    expect(j.lines.at(-1)).toBe('REFUSED: 1 of 3 folders refused (the guards): no push');
  });
});

describe('the data set: the head against the stored rides', () => {
  const dir = mkdtempSync(join(tmpdir(), 'data-set-test-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const lay = (name: string, head: string | null, rides: Record<string, string | null>) => {
    const root = join(dir, name);
    mkdirSync(join(root, 'src', 'data'), { recursive: true });
    if (head !== null) writeFileSync(join(root, PRE_PUSH.manifest), JSON.stringify({ counts: {}, dataSetHash: head }));
    for (const [path, hash] of Object.entries(rides)) {
      mkdirSync(join(root, path, '..'), { recursive: true });
      writeFileSync(join(root, path), path.endsWith('.json') ? JSON.stringify(hash === null ? { format: 1 } : { format: 1, dataHash: hash, steps: 3 }) : 'words');
    }
    return root;
  };

  it('reads the head\'s data set where the data\'s own file names it, and every stored ride of replays/ and judged/', () => {
    expect(PRE_PUSH.manifest).toBe('src/data/MANIFEST.json');
    expect(PRE_PUSH.stored).toEqual(['replays', 'judged']);
    const d = dataSetOf(lay('equal', HEAD, { 'replays/a.json': HEAD, 'replays/README.md': null, 'judged/b.json': HEAD, 'judged/c.json': HEAD }));
    expect(d).toEqual({ head: HEAD, fault: null, rides: [{ file: 'replays/a.json', hash: HEAD }, { file: 'judged/b.json', hash: HEAD }, { file: 'judged/c.json', hash: HEAD }] });
  });

  it('says EQUAL where every stored ride names the head\'s data set, and lets the push go', () => {
    const line = dataLineOf(dataSetOf(lay('equal2', HEAD, { 'replays/a.json': HEAD, 'judged/b.json': HEAD, 'judged/c.json': HEAD })));
    expect(line).toEqual({ state: 'EQUAL', rides: 3, words: `the data set: the head says ${'a'.repeat(12)} (${PRE_PUSH.manifest}); 3 stored rides (replays/ 1, judged/ 2) name it: EQUAL` });
  });

  it('says MOVED where a stored ride names another, with how many and which (the head of round T54: all 16 named main\'s)', () => {
    const line = dataLineOf(dataSetOf(lay('moved', HEAD, { 'replays/a.json': OLD, 'judged/b.json': OLD, 'judged/c.json': HEAD })));
    expect(line.state).toBe('MOVED');
    expect(line.words).toBe(`THE DATA SET MOVED: the head says ${'a'.repeat(12)} (${PRE_PUSH.manifest}); 2 of 3 stored rides (replays/ 1, judged/ 2) name another (${'b'.repeat(12)}): every test that replays one will be red until they are stored anew`);
  });

  it('says NOT READ where the data\'s file names no data set or a stored ride names none, and says a tree with no stored ride', () => {
    expect(dataLineOf(dataSetOf(lay('none', null, { 'replays/a.json': HEAD }))).state).toBe('NOT READ');
    const blank = dataLineOf(dataSetOf(lay('blank', HEAD, { 'replays/a.json': null, 'judged/b.json': HEAD })));
    expect(blank.state).toBe('NOT READ');
    expect(blank.words).toContain('replays/a.json');
    const bare = dataLineOf(dataSetOf(lay('bare', HEAD, {})));
    expect(bare).toEqual({ state: 'EQUAL', rides: 0, words: `the data set: the head says ${'a'.repeat(12)} (${PRE_PUSH.manifest}); no stored ride stands under replays/, judged/: nothing to compare` });
  });

  it('reads the tree it stands on: a data set and at least one stored ride', () => {
    const d = dataSetOf(ROOT);
    expect(d.fault).toBeNull();
    expect(d.head).toMatch(/^[0-9a-f]{64}$/);
    expect(d.rides.length).toBeGreaterThan(0);
    expect(d.rides.filter((r) => r.hash === null)).toEqual([]);
  });
});

describe('the last line: the folders, the guards and the data set together', () => {
  const green = { ok: true, lines: ['x', 'PASS: the push may go'] };
  const red = { ok: false, lines: ['x', 'REFUSED: 1 of 3 folders refused (the guards): no push'] };
  const equal = { state: 'EQUAL', rides: 16, words: '' };
  const moved = { state: 'MOVED', rides: 16, words: '' };

  it('takes the words --data-moves and --trailers and no other word that begins with a dash', () => {
    expect(PRE_PUSH.moves).toBe('--data-moves');
    expect(wordsOf([])).toEqual({ folders: [], moves: false, trailers: false, fault: null });
    expect(wordsOf(['--data-moves'])).toEqual({ folders: [], moves: true, trailers: false, fault: null });
    expect(wordsOf(['tests/tools/', '--data-moves', 'tests/sim/contract', 'tests/tools'])).toEqual({ folders: ['tests/tools', 'tests/sim/contract'], moves: true, trailers: false, fault: null });
    expect(wordsOf(['--force']).fault).toMatch(/^the step takes folders of tests .* and the words --data-moves and --trailers .*, not --force$/);
  });

  it('lets the push go where all is green and the data set is equal, with or without the word', () => {
    expect(closingOf(green, equal, false)).toEqual({ ok: true, last: 'PASS: the push may go' });
    expect(closingOf(green, equal, true)).toEqual({ ok: true, last: 'PASS: the push may go' });
  });

  it('REFUSES on a moved data set though every test is green, and names the word that lets it by', () => {
    expect(closingOf(green, moved, false)).toEqual({ ok: false, last: 'REFUSED: the data set moved under 16 stored rides (--data-moves lets by a round that means it): no push' });
  });

  it('lets a moved data set by only with the word, and prints the word in the last line', () => {
    expect(closingOf(green, moved, true)).toEqual({ ok: true, last: 'PASS: the push may go (--data-moves: the data set moved, 16 stored rides are to be stored anew)' });
  });

  it('refuses a data set that was not read whatever the word, and says a red beside a moved data set in one last line', () => {
    expect(closingOf(green, { state: 'NOT READ', rides: 0, words: '' }, true)).toEqual({ ok: false, last: 'REFUSED: the data set was not read: no push' });
    expect(closingOf(red, moved, false)).toEqual({ ok: false, last: 'REFUSED: 1 of 3 folders refused (the guards); the data set moved under 16 stored rides (--data-moves lets by a round that means it): no push' });
    expect(closingOf(red, moved, true)).toEqual({ ok: false, last: 'REFUSED: 1 of 3 folders refused (the guards): no push' });
    expect(closingOf(red, equal, false)).toEqual({ ok: false, last: 'REFUSED: 1 of 3 folders refused (the guards): no push' });
  });
});
