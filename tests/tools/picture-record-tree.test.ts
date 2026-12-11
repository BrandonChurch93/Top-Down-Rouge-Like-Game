// THE RECORD OF PICTURE MEMORY NAMES THE TREE IT WAS PLAYED ON, and the ledger's check says a record of
// another tree as a line of its own (the tools builder's finding of Dec 10, 2026, 11:11 PM MT: the files' side
// of pipeline/PICTURE-MEMORY.page.json stood right on a laid tree while its played side had been written on
// another; the lead's tb198 and tb199; the sandbox prober's yes of Dec 11, 12:08 AM MT with six terms).
//
// RED FIRST: the doors named here are not in src/app/doorways/picture-memory.mjs yet. They are built in the
// prober's two files after the fifth round is on main, over a base that holds his 860c6ba1. What is held:
//   (1) `BUILT_FROM`: the paths the page is built from. The name is of THOSE, not of the commit and not of the
//       whole tree: a commit of the record itself, of the ledger or of a report does not turn a record into a
//       record of another tree (term 2).
//   (2) `treeNamed(root)`: `{ name, of, uncommitted }`, read with no fetch in a cut clone that holds no blob of
//       those paths (trees alone, under GIT_NO_LAZY_FETCH=1), and saying which of the paths hold changes not
//       committed (term 3). A folder that is no tree of git names nothing: `name` null.
//   (3) `pageRecordText(windows, played, menus, playedOn)` writes the name as the field `played_on`; with none
//       given the text is, byte for byte, what it is today, and no other field moves (terms 4 and 6).
//   (4) `recordTreeSaid(playedOn, here)`: the lines the check says. A record that names no tree is said as
//       that; a record of another tree is said with both names and the paths that differ; a record played on a
//       tree with changes not committed is said. The lines are SAID, NOT RED (the lead's tb199 (2): "that line
//       alone does not turn the exit, and the played check judges").
//   (5) `node src/app/doorways/picture-memory.mjs --check` prints them as `picture-ledger: SAID  ...`, counts
//       them in a line of its own, and ends as it ended without them.
//   (6) The played check hands the tree's name to the record it writes (`--write`); no record is written by hand.
// No number of the game is typed here; the little trees below are made in the machine's own scratch folder.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it, vi } from 'vitest';
import * as memory from '../../src/app/doorways/picture-memory.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT): no test of it rides the real loop; one runs the ledger's check,
 * which reads the header of every picture under public/.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Named = { name: string | null; of: Record<string, string | null>; uncommitted: string[] };
/** The doors this test asks of the module, beside those it has. */
const pm = memory as unknown as {
  BUILT_FROM: readonly string[];
  PLAYED_ON: string;
  treeNamed: (root?: string) => Named;
  recordTreeSaid: (playedOn: Named | null, here: Named) => string[];
  readPlayedOn: (file?: string) => Named | null;
  pageRecordText: (windows: unknown, played?: unknown, menus?: unknown, playedOn?: Named | null) => string;
  PAGE_RECORD: string; LEDGER: string; SHIPS: string; PAGE: string; PAGE_STATES: string[];
};
const ROOT = join(import.meta.dirname, '..', '..');
const REPORT = 'work/reports/someone.md';

const scratch: string[] = [];
afterAll(() => { for (const dir of scratch) rmSync(dir, { recursive: true, force: true }); });
/** A call of git in a folder, with no fetch for what the clone does not hold and under no setting of this machine's user. */
const call = (bar: boolean) => (cwd: string, ...words: string[]) => execFileSync('git', ['-c', 'user.name=a test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'protocol.file.allow=always', ...words], {
  cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...(bar ? { GIT_NO_LAZY_FETCH: '1' } : {}), GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_TERMINAL_PROMPT: '0' },
}).trim();
const git = call(true);
/** The one call that may fetch: the making of the cut clone itself, which asks its origin for the files it writes out. */
const gitMaking = call(false);
const put = (root: string, path: string, words: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), words); };
const commit = (root: string, what: string) => { git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', what); return git(root, 'rev-parse', 'HEAD'); };
/** A file of a path the page is built from: the path itself where it names a file, a file in it where it names a folder. */
const fileOf = (path: string) => (/\.[a-z]+$/.test(path) ? path : `${path}/a.txt`);
/** A little tree of git: every path the page is built from, the record, the ledger and a report, committed once. */
function tree() {
  const root = mkdtempSync(join(tmpdir(), 'record-tree-'));
  scratch.push(root);
  git(root, 'init', '-q', '-b', 'main');
  for (const path of pm.BUILT_FROM) put(root, fileOf(path), `first of ${path}\n`);
  put(root, pm.PAGE_RECORD, '{}\n');
  put(root, pm.LEDGER, 'a ledger\n');
  put(root, REPORT, 'a report\n');
  commit(root, 'first');
  return root;
}
const made = (over: Partial<Named> = {}): Named => ({ name: 'a'.repeat(64), of: { src: '1'.repeat(40), public: '2'.repeat(40) }, uncommitted: [], ...over });
const WINDOWS = () => ({ one: Object.fromEntries(pm.PAGE_STATES.map((state, i) => [state, i + 1])) });

describe('the paths the page is built from', () => {
  it('hold the page, the sources and what ships', () => {
    expect(pm.BUILT_FROM).toEqual(expect.arrayContaining([pm.PAGE, 'src', pm.SHIPS]));
  });
  it('hold neither the record, nor the ledger, nor a report, nor a folder either lies in', () => {
    for (const path of pm.BUILT_FROM) for (const kept of [pm.PAGE_RECORD, pm.LEDGER, REPORT]) expect(kept === path || kept.startsWith(`${path}/`), `${path} holds ${kept}`).toBe(false);
  });
});

describe('the name of the tree the page is built from', () => {
  it('names a committed tree, each path by its own object, with nothing uncommitted', () => {
    const root = tree();
    const named = pm.treeNamed(root);
    expect(named.name).toMatch(/^[0-9a-f]{40,64}$/);
    expect(Object.keys(named.of)).toEqual([...pm.BUILT_FROM]);
    for (const path of pm.BUILT_FROM) expect(named.of[path]).toBe(git(root, 'rev-parse', `HEAD:${path}`));
    expect(named.uncommitted).toEqual([]);
    expect(pm.treeNamed(root)).toEqual(named);
  });
  it('is not moved by a commit of the record, of the ledger or of a report', () => {
    const root = tree();
    const before = pm.treeNamed(root);
    put(root, pm.PAGE_RECORD, '{ "written": "anew" }\n');
    put(root, pm.LEDGER, 'the ledger made again\n');
    put(root, REPORT, 'a report, longer\n');
    const head = commit(root, 'the record, the ledger and a report');
    expect(git(root, 'rev-parse', 'HEAD')).toBe(head);
    expect(pm.treeNamed(root)).toEqual(before);
  });
  it('is moved by a commit under a path the page is built from, and says which', () => {
    const root = tree();
    const before = pm.treeNamed(root);
    put(root, fileOf('src'), 'second of src\n');
    commit(root, 'a source');
    const after = pm.treeNamed(root);
    expect(after.name).not.toBe(before.name);
    expect(Object.keys(after.of).filter((path) => after.of[path] !== before.of[path])).toEqual(['src']);
    expect(after.uncommitted).toEqual([]);
  });
  it('says plainly which paths hold changes not committed, a new file too, and keeps the committed name', () => {
    const root = tree();
    const before = pm.treeNamed(root);
    put(root, fileOf('src'), 'changed and not committed\n');
    put(root, `${pm.SHIPS}/new.txt`, 'a file git has not seen\n');
    const after = pm.treeNamed(root);
    expect([...after.uncommitted].sort()).toEqual([pm.SHIPS, 'src'].sort());
    expect(after.name).toBe(before.name);
    expect(after.of).toEqual(before.of);
  });
  it('does not call a change of the record, of the ledger or of a report a change not committed', () => {
    const root = tree();
    put(root, pm.PAGE_RECORD, '{ "written": "now" }\n');
    put(root, pm.LEDGER, 'made again\n');
    put(root, REPORT, 'more\n');
    expect(pm.treeNamed(root).uncommitted).toEqual([]);
  });
  it('names nothing in a folder that is no tree of git', () => {
    const bare = mkdtempSync(join(tmpdir(), 'record-no-tree-'));
    scratch.push(bare);
    const named = pm.treeNamed(bare);
    expect(named.name).toBeNull();
    expect(named.uncommitted).toEqual([]);
  });
  it('is read with no fetch in a cut clone that holds no blob of the folders, and names the tree as its origin does', () => {
    const origin = tree();
    git(origin, 'config', 'uploadpack.allowFilter', 'true');
    const clone = mkdtempSync(join(tmpdir(), 'record-cut-'));
    scratch.push(clone);
    gitMaking(clone, 'clone', '-q', '--filter=blob:none', '--sparse', pathToFileURL(origin).href, '.');
    // What the clone does not hold, each object by its name: the blobs of the folders, which a sparse checkout never asked for.
    const missing = () => git(clone, 'rev-list', '--objects', '--missing=print', 'HEAD').split('\n').filter((line) => line.startsWith('?')).sort();
    const before = missing();
    expect(before.length).toBeGreaterThan(0);
    expect(existsSync(join(clone, fileOf('src')))).toBe(false);
    const named = pm.treeNamed(clone);
    expect(named).toEqual(pm.treeNamed(origin));
    expect(named.uncommitted).toEqual([]);
    expect(missing()).toEqual(before);
  });
});

describe('the record\'s field', () => {
  it('is written where a name is given, and no other field moves', () => {
    const on = made();
    const without = pm.pageRecordText(WINDOWS());
    const withName = pm.pageRecordText(WINDOWS(), null, null, on);
    const old = JSON.parse(without) as Record<string, unknown>;
    const now = JSON.parse(withName) as Record<string, unknown>;
    expect(now[pm.PLAYED_ON]).toEqual(on);
    expect(typeof now[`${pm.PLAYED_ON}_what`]).toBe('string');
    expect(Object.keys(now).filter((key) => !key.startsWith(pm.PLAYED_ON))).toEqual(Object.keys(old));
    for (const key of Object.keys(old)) expect(now[key]).toEqual(old[key]);
  });
  it('is not written where none is given: the text is what it is today, byte for byte', () => {
    const without = pm.pageRecordText(WINDOWS());
    expect(pm.pageRecordText(WINDOWS(), null, null, null)).toBe(without);
    expect(Object.keys(JSON.parse(without) as object).some((key) => key.startsWith('played_on'))).toBe(false);
  });
  it('is read back from a record, and read as none from a record that names no tree or is not there', () => {
    const dir = mkdtempSync(join(tmpdir(), 'record-read-'));
    scratch.push(dir);
    const on = made({ uncommitted: ['src'] });
    writeFileSync(join(dir, 'named.json'), pm.pageRecordText(WINDOWS(), null, null, on));
    writeFileSync(join(dir, 'unnamed.json'), pm.pageRecordText(WINDOWS()));
    expect(pm.readPlayedOn(join(dir, 'named.json'))).toEqual(on);
    expect(pm.readPlayedOn(join(dir, 'unnamed.json'))).toBeNull();
    expect(pm.readPlayedOn(join(dir, 'none.json'))).toBeNull();
  });
});

describe('what the check says of the record\'s tree', () => {
  const here = made();
  const short = (name: string) => name.slice(0, 7);
  it('says nothing of a record played on this tree with all committed', () => {
    expect(pm.recordTreeSaid(made(), here)).toEqual([]);
  });
  it('says a record that names no tree as that, in one line', () => {
    const said = pm.recordTreeSaid(null, here);
    expect(said).toHaveLength(1);
    expect(said[0]).toContain('names no tree');
  });
  it('says a record of another tree with both names and the paths that differ', () => {
    const other = made({ name: 'b'.repeat(64), of: { src: '3'.repeat(40), public: '2'.repeat(40) } });
    const said = pm.recordTreeSaid(other, here);
    expect(said).toHaveLength(1);
    expect(said[0]).toContain('another tree');
    expect(said[0]).toContain(short(other.name!));
    expect(said[0]).toContain(short(here.name!));
    expect(said[0]).toContain('src');
    expect(said[0]).not.toContain('public');
  });
  it('says a record played on a tree that held changes not committed, with the paths', () => {
    const said = pm.recordTreeSaid(made({ uncommitted: ['src'] }), here);
    expect(said).toHaveLength(1);
    expect(said[0]).toContain('not committed');
    expect(said[0]).toContain('src');
  });
  it('says a tree that holds changes not committed, with the paths', () => {
    const said = pm.recordTreeSaid(made(), made({ uncommitted: ['public'] }));
    expect(said).toHaveLength(1);
    expect(said[0]).toContain('not committed');
    expect(said[0]).toContain('public');
  });
  it('says a tree that cannot name itself, and calls no record of it another tree\'s', () => {
    const said = pm.recordTreeSaid(made(), { name: null, of: {}, uncommitted: [] });
    expect(said).toHaveLength(1);
    expect(said[0]).not.toContain('another tree');
  });
});

describe('the ledger\'s check on this tree', () => {
  it('prints what it says of the record\'s tree, counts it, and ends as it ended without it', () => {
    const run = spawnSync(process.execPath, ['src/app/doorways/picture-memory.mjs', '--check'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
    const lines = run.stdout.split('\n').filter((line) => line.length > 0);
    const said = lines.filter((line) => line.startsWith('picture-ledger: SAID  '));
    const expected = pm.recordTreeSaid(pm.readPlayedOn(), pm.treeNamed());
    expect(said).toEqual(expected.map((line) => `picture-ledger: SAID  ${line}`));
    const counted = lines.filter((line) => /^picture-ledger: \d+ lines? said, not judged$/.test(line));
    expect(counted).toEqual(expected.length === 0 ? [] : [`picture-ledger: ${expected.length} ${expected.length === 1 ? 'line' : 'lines'} said, not judged`]);
    // SAID, NOT RED (the lead's tb199 (2)): the last line and the exit are the faults' alone.
    const fails = lines.filter((line) => line.startsWith('picture-ledger: FAIL  '));
    expect(fails.filter((line) => /another tree|names no tree|not committed/.test(line))).toEqual([]);
    expect(lines.at(-1)).toBe(`picture-ledger: ${fails.length === 0 ? 'PASS' : 'FAIL'}`);
    expect(run.status).toBe(fails.length === 0 ? 0 : 1);
  });
});

describe('the played check', () => {
  it('hands the tree\'s name to the record it writes', () => {
    const text = readFileSync(join(ROOT, 'tests/doorways/picture-memory-check.mjs'), 'utf8');
    const writes = text.split('\n').filter((line) => line.includes('pageRecordText('));
    expect(writes.length).toBeGreaterThan(0);
    for (const line of writes) expect(line).toContain('treeNamed(');
  });
});
