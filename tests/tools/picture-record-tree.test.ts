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
// ADDED over the prober's join 5715a795 (Dec 11, 8:20 AM MT), red first as the rest:
//   (7) the paths hold every file the build's own setting reads beside the tools that run it (the prober's line
//       of Dec 11, 12:45 AM MT: vite.config.ts reads pipeline/art/boot-list.mjs), and every file the page's
//       entry reaches by an import or by a glob (his line of 12:46 AM: do the sources reach a file of tests/?).
//   (8) a path with a star names many files, a star standing for one folder's or file's name and no more
//       (src/world/bodies/top.ts and sight.ts take one file of each body's folder under assets-src/ into the
//       page): its name is one name of the files that fit, moved by a commit of one of them and by no other.
// ADDED on the prober's reading of 24858f3f (Dec 11, 8:30 AM MT), red first as the rest:
//   (9) where git cannot say what is uncommitted, the name does not pass as a clean tree's: `uncommitted` is
//       still a list, holding the one word `NOT_READ` (no path), and the check says it in a line of its own,
//       not red. His measure: an index git cannot read, `git status` exit 128, and treeNamed said [] where it
//       had said ["src"] a moment before.
//   (10) the reading of what is uncommitted searches no rename: in a cut clone, a file staged away whose blob
//       the clone does not hold and a new file staged beside it stop a plain `git status` under the no-fetch
//       word ("could not fetch ... from promisor remote"), as two seats met on a laid merge that morning.
// No number of the game is typed here; the little trees below are made in the machine's own scratch folder.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it, vi } from 'vitest';
import * as memory from '../../src/app/doorways/picture-memory.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT): no test of it rides the real loop; one runs the ledger's check,
 * which reads the header of every picture under public/.
 */
const FILE_LIMIT_MS = 60 * 1000;
/** The room for git's list of a folder's files, in bytes: a size of this file's own reading, no number of the game. */
const MANY_BYTES = 64 * 1024 * 1024;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Named = { name: string | null; of: Record<string, string | null>; uncommitted: string[] };
/** The doors this test asks of the module, beside those it has. */
const pm = memory as unknown as {
  BUILT_FROM: readonly string[];
  PLAYED_ON: string;
  NOT_READ: string;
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
/** The word of git's setting that bars a fetch of what a clone does not hold. */
const NO_FETCH = 'GIT_NO_LAZY_FETCH';
/**
 * This machine's settings without that word: the shell a seat runs this file from may hold it (the prober's
 * road has every seat export it), and the one call that may fetch must not take it from there (his red of
 * Dec 11, 2026, 8:30 AM MT: 23 of 24 with the word exported, the clone's checkout stopped at its first blob).
 */
const unbarred = () => Object.fromEntries(Object.entries(process.env).filter(([key]) => key !== NO_FETCH));
/** A call of git in a folder, with no fetch for what the clone does not hold and under no setting of this machine's user. */
const call = (bar: boolean) => (cwd: string, ...words: string[]) => execFileSync('git', ['-c', 'user.name=a test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'protocol.file.allow=always', ...words], {
  cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...unbarred(), ...(bar ? { [NO_FETCH]: '1' } : {}), GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_TERMINAL_PROMPT: '0' },
}).trim();
const git = call(true);
/** The one call that may fetch, whatever the shell holds: the making of the cut clone itself, which asks its origin for the files it writes out. */
const gitMaking = call(false);
const put = (root: string, path: string, words: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), words); };
const commit = (root: string, what: string) => { git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', what); return git(root, 'rev-parse', 'HEAD'); };
/** A file of a path the page is built from: the path itself where it names a file, a file in it where it names a folder. */
const fileOf = (path: string) => (/\.[a-z]+$/.test(path) ? path.split(STAR).join('a') : `${path}/a.txt`);
/** The mark of a path that names many files, and whether a file lies under a path (a star: one name, no folder's edge). */
const STAR = '*';
const starred = (path: string) => path.includes(STAR);
const fitsStar = (path: string, file: string) => new RegExp(`^${path.split(STAR).map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')}$`).test(file);
const under = (path: string, file: string) => (starred(path) ? fitsStar(path, file) : file === path || file.startsWith(`${path}/`));
const built = (file: string) => pm.BUILT_FROM.some((path) => under(path, file));

/** The files of the tree that hold imports, and a file of the tree by an import's words: as written, then as the build tool finds it. */
const CODE = /\.(ts|mts|mjs|js)$/;
const isFile = (path: string) => existsSync(join(ROOT, path)) && statSync(join(ROOT, path)).isFile();
function fileNamed(from: string, words: string): string | null {
  const bare = posix.normalize(posix.join(posix.dirname(from), words.replace(/[?#].*$/, '')));
  return [bare, `${bare}.ts`, `${bare}.mts`, `${bare}.mjs`, bare.replace(/\.js$/, '.ts'), bare.replace(/\.mjs$/, '.mts'), `${bare}/index.ts`].find(isFile) ?? null;
}
/**
 * Every file reached from a file by a relative import (`from '...'`, `import '...'`, `import('...')`), read as
 * text and followed through the files `into` lets in; and every glob a reached file names, as a path of the tree.
 * An import's words that name no file of the tree (a line of a comment) are followed nowhere.
 */
function reachedFrom(starts: string[], into: (file: string) => boolean = () => true) {
  const files = new Set(starts);
  const globs = new Set<string>();
  const queue = [...starts];
  for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
    if (!CODE.test(file) || !into(file)) continue;
    const text = readFileSync(join(ROOT, file), 'utf8');
    for (const found of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const to = fileNamed(file, found[1]);
      if (to !== null && !files.has(to)) { files.add(to); queue.push(to); }
    }
    for (const found of text.matchAll(/\bimport\.meta\.glob\b[^(\n]*\(\s*(\[[^\]]*\]|['"][^'"]+['"])/g)) for (const one of found[1].matchAll(/['"]([^'"]+)['"]/g)) globs.add(posix.normalize(posix.join(posix.dirname(file), one[1])));
  }
  return { files: [...files].sort(), globs: [...globs].sort() };
}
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
/** A cut clone of a little tree: no blob of the folders in it, a sparse checkout that never asked for them; and what it does not hold, each object by its name. */
function cut() {
  const origin = tree();
  git(origin, 'config', 'uploadpack.allowFilter', 'true');
  const clone = mkdtempSync(join(tmpdir(), 'record-cut-'));
  scratch.push(clone);
  gitMaking(clone, 'clone', '-q', '--filter=blob:none', '--sparse', pathToFileURL(origin).href, '.');
  const missing = () => git(clone, 'rev-list', '--objects', '--missing=print', 'HEAD').split('\n').filter((line) => line.startsWith('?')).sort();
  return { origin, clone, missing };
}
const made = (over: Partial<Named> = {}): Named => ({ name: 'a'.repeat(64), of: { src: '1'.repeat(40), public: '2'.repeat(40) }, uncommitted: [], ...over });
const WINDOWS = () => ({ one: Object.fromEntries(pm.PAGE_STATES.map((state, i) => [state, i + 1])) });

describe('the paths the page is built from', () => {
  it('hold the page, the sources and what ships', () => {
    expect(pm.BUILT_FROM).toEqual(expect.arrayContaining([pm.PAGE, 'src', pm.SHIPS]));
  });
  it('hold neither the record, nor the ledger, nor a report, nor a folder either lies in', () => {
    for (const path of pm.BUILT_FROM) for (const kept of [pm.PAGE_RECORD, pm.LEDGER, REPORT]) expect(under(path, kept), `${path} holds ${kept}`).toBe(false);
  });
  it('hold every file the build\'s own setting reads, beside the tools that run it', () => {
    // PICK (no plan line names what a page is built from; the prober's line of Dec 11, 12:45 AM MT: "the build's
    // own hand (tools/build.mjs, tools/lib/build-env.mjs, tools/config-env.mjs) mine to pick"): the tools that
    // RUN the build are not what the page is built FROM, so a rev of the tools turns no record into a record of
    // another tree. To undo: add `tools` to BUILT_FROM and cut the filter here.
    const TOOLS = 'tools';
    const SETTING = 'vite.config.ts';
    const reached = reachedFrom([SETTING], (file) => !under(TOOLS, file));
    expect(reached.files).toContain('pipeline/art/boot-list.mjs');
    expect(reached.files.filter((file) => !under(TOOLS, file) && !built(file))).toEqual([]);
    expect(reached.globs.filter((glob) => !built(glob))).toEqual([]);
  });
  it('hold every file the page\'s entry reaches by an import or a glob, and no file of the tests', () => {
    const entry = /<script[^>]*\btype="module"[^>]*\bsrc="\/([^"]+)"/.exec(readFileSync(join(ROOT, pm.PAGE), 'utf8'))?.[1];
    expect(entry).toBeDefined();
    const reached = reachedFrom([entry as string]);
    expect(reached.files.length).toBeGreaterThan(1);
    expect(reached.files.filter((file) => !built(file))).toEqual([]);
    expect(reached.files.filter((file) => under('tests', file))).toEqual([]);
    // A glob is held where it lies under a path, or where it IS a path with a star, written as the source writes it.
    expect(reached.globs.length).toBeGreaterThan(0);
    expect(reached.globs.filter((glob) => !built(glob.split(STAR)[0]) && !pm.BUILT_FROM.includes(glob))).toEqual([]);
  });
  it('name with a star only files that stand in the tree', () => {
    for (const path of pm.BUILT_FROM.filter(starred)) expect(execFileSync('git', ['ls-tree', '-r', '--name-only', 'HEAD', '--', path.slice(0, path.indexOf(STAR)).split('/')[0]], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' }, maxBuffer: MANY_BYTES }).split('\n').filter((file) => fitsStar(path, file)).length, path).toBeGreaterThan(0);
  });
});

describe('the name of the tree the page is built from', () => {
  it('names a committed tree, each path by its own object, with nothing uncommitted', () => {
    const root = tree();
    const named = pm.treeNamed(root);
    expect(named.name).toMatch(/^[0-9a-f]{40,64}$/);
    expect(Object.keys(named.of)).toEqual([...pm.BUILT_FROM]);
    for (const path of pm.BUILT_FROM.filter((one) => !starred(one))) expect(named.of[path]).toBe(git(root, 'rev-parse', `HEAD:${path}`));
    for (const path of pm.BUILT_FROM.filter(starred)) expect(named.of[path], path).toMatch(/^[0-9a-f]{40,64}$/);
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
  it('names a path with a star by the files that fit it: moved by a commit of one, by a new one, and by no file beside them', () => {
    const paths = pm.BUILT_FROM.filter(starred);
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      const root = tree();
      const first = pm.treeNamed(root);
      const moved = (now: Named, was: Named) => Object.keys(now.of).filter((one) => now.of[one] !== was.of[one]);
      // A file beside the files that fit, in the same folder and in the folder over it: no name moves.
      put(root, `${dirname(fileOf(path))}/beside.txt`, 'a file the star does not name\n');
      put(root, `${dirname(dirname(fileOf(path)))}/beside.txt`, 'nor this\n');
      commit(root, 'files beside');
      expect(moved(pm.treeNamed(root), first), path).toEqual([]);
      // The file that fits, changed: that path's name alone moves.
      put(root, fileOf(path), `second of ${path}\n`);
      commit(root, 'the file that fits');
      const second = pm.treeNamed(root);
      expect(moved(second, first), path).toEqual([path]);
      // One more file that fits, under another name for the star: it moves again.
      put(root, path.split(STAR).join('b'), `a second file of ${path}\n`);
      commit(root, 'one more that fits');
      const third = pm.treeNamed(root);
      expect(moved(third, second), path).toEqual([path]);
      expect(third.uncommitted).toEqual([]);
      // And a change of it not committed is said by the path as it is written.
      put(root, path.split(STAR).join('b'), 'changed and not committed\n');
      put(root, `${dirname(fileOf(path))}/beside.txt`, 'changed too, and of no path\n');
      expect(pm.treeNamed(root).uncommitted).toEqual([path]);
    }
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
    const { origin, clone, missing } = cut();
    const before = missing();
    expect(before.length).toBeGreaterThan(0);
    expect(existsSync(join(clone, fileOf('src')))).toBe(false);
    const named = pm.treeNamed(clone);
    expect(named).toEqual(pm.treeNamed(origin));
    expect(named.uncommitted).toEqual([]);
    expect(missing()).toEqual(before);
  });
  it('searches no rename for what is uncommitted: a file staged away that a cut clone does not hold, beside a new one, is said and fetched by nothing', () => {
    const { clone, missing } = cut();
    const before = missing();
    const first = pm.treeNamed(clone);
    // Staged away: a file of src the clone never laid and holds no blob of. Staged beside it: a new file of src.
    git(clone, 'update-index', '--force-remove', fileOf('src'));
    put(clone, 'src/new.txt', 'a new file, and no rename of the one staged away\n');
    git(clone, 'add', '--sparse', 'src/new.txt');
    const named = pm.treeNamed(clone);
    expect(named.uncommitted).toEqual(['src']);
    expect(named.name).toBe(first.name);
    expect(missing()).toEqual(before);
  });
  it('does not pass as a clean tree where git cannot say what is uncommitted: the one word that is no path, in a list still', () => {
    const root = tree();
    const before = pm.treeNamed(root);
    put(root, fileOf('src'), 'changed and not committed\n');
    expect(pm.treeNamed(root).uncommitted).toEqual(['src']);
    // An index git cannot read: `git status` says no, while the trees are read as before.
    writeFileSync(join(root, '.git', 'index'), 'no index of git\n');
    const after = pm.treeNamed(root);
    expect(typeof pm.NOT_READ).toBe('string');
    expect(after.uncommitted).toEqual([pm.NOT_READ]);
    expect(built(pm.NOT_READ)).toBe(false);
    expect(after.name).toBe(before.name);
    expect(after.of).toEqual(before.of);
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
    // A tree whose changes git could not say: a list still, so read as the rest.
    const unread = made({ uncommitted: [pm.NOT_READ] });
    writeFileSync(join(dir, 'unread.json'), pm.pageRecordText(WINDOWS(), null, null, unread));
    expect(pm.readPlayedOn(join(dir, 'unread.json'))).toEqual(unread);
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
  it('says a tree whose changes git could not say in a line of its own, and calls it neither clean nor changed under a path', () => {
    const said = pm.recordTreeSaid(made(), made({ uncommitted: [pm.NOT_READ] }));
    expect(said).toHaveLength(1);
    expect(said[0]).toContain('not read');
    expect(said[0]).toContain('this tree');
    expect(said[0]).not.toContain(`under ${pm.NOT_READ}`);
  });
  it('says a record played on a tree whose changes git could not say, in a line of its own', () => {
    const said = pm.recordTreeSaid(made({ uncommitted: [pm.NOT_READ] }), here);
    expect(said).toHaveLength(1);
    expect(said[0]).toContain('not read');
    expect(said[0]).toContain(pm.PAGE_RECORD);
    expect(said[0]).not.toContain(`under ${pm.NOT_READ}`);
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
    expect(fails.filter((line) => /another tree|names no tree|not committed|not read/.test(line))).toEqual([]);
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
