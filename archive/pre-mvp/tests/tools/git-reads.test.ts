// What the gate's steps read from git by name, and how the gate knows of it before a step is red by the clone
// alone (tools/lib/git-hold.mjs: gitReadList, tracedReads, offTheList).
//
// The case (Dec 5, 2026, 4:05 AM MT, the rehearsal of the gate on main 739c642a in a clone with no fetch):
// M3 read FAIL by the clone alone: pipeline/lib/build.mjs reads research/round7/compose/SCHEMA.md by
// `git show <the plan's commit>:...`, and no list of the gate held that blob. The lead's row of 4:14 AM MT:
// "the list names every blob a gate line reads by git show; say ... how the list is made so that the next
// such blob is found by the tool and not by a red."
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { GIT_READERS, WALKED, codeOf, gitCallsIn, gitReadList, holdShas, namedNotWritten, offTheList, pathsNamedIn, readersFaults, redsOfTheClone, tracedReads } from '../../tools/lib/git-hold.mjs';
import { PHASE2, gitReadsOf, gitReadsWords, holdForRides, holdForRidesWords, namedWords, ofTheCloneWords, startLinesOf, testReadsOf } from '../../tools/gate.mjs';
import { at } from '../../tools/lib.mjs';

/** The time limit of every test of this file, in milliseconds: none reads a pack or rides the loop. */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const PLAN = 'the-plan';
const sources = {
  'game-plan/A.md': { atPlanCommit: true },
  'research/round7/compose/SCHEMA.md': { atPlanCommit: true },
  'pipeline/OVERRIDES.tsv': { atPlanCommit: false },
};
const parts = { METHOD_FILE: 'kit/03-METHOD.md', KIT_PARTS_FILE: 'references/kit/kit_parts.json', STAND_INS_FILE: 'research/round7/compose/STAND-INS.md', SCENE_STAND_INS_FILE: 'src/scenes/level/standins.ts' };
const tables = { LEVELS: 'bots/out/levels.md', HELD: 'bots/out/held.md' };
// A check script of the plan's, as game-plan/model/check_settings.py and check_feel.py name their pictures.
const CHECK_PY = [
  'LANDS = [',
  '    ("LA1", "Borderland Keep", f"{REPO}/references/drafts/round-3/A Game - Round 3 LA1 - 1672x941.jpg"),',
  '    ("LA7", "Gloaming Glade", "git:HEAD:references/drafts/round-4/clean/A Game - Round 4 LA7 - Clean.png"),',
  ']',
  "ART_FILES = [('KN1', 'references/drafts/round-3/KN1 Game Size - 1280x720.jpg', 1280, 720)]",
  'FEEL_MD_PATH = os.path.normpath(os.path.join(SCRIPT_DIR, "..", "BALANCE-feel.md"))',
  'print(f"{a}/{b}", "no path, a ratio 3/4.", "a/b")',
].join('\n');
const checks = [{ file: 'game-plan/model/check_settings.py', text: CHECK_PY }];

describe('the list of what the gate\'s steps read from git by name', () => {
  const list = gitReadList({ planCommit: PLAN, sources, parts, tables, checks });
  const of = (step: string) => list.filter((r) => r.step === step);

  it('holds, for the data\'s build, every source of the data\'s manifest that is of the plan\'s commit, at that commit', () => {
    expect(of('M3')).toHaveLength(2);
    expect(of('M3')[0].rev).toBe(PLAN);
    expect(of('M3')[0].paths).toEqual(['game-plan/A.md', 'research/round7/compose/SCHEMA.md']);
  });

  it('holds, for the register of parts, the four files it reads from HEAD, by the names the register itself gives', () => {
    expect(of('M2')[0].rev).toBe('HEAD');
    expect(of('M2')[0].paths).toEqual(Object.values(parts));
  });

  it('holds the riders\' two committed tables at HEAD, each for its own line', () => {
    expect(of('LEVELS')[0]).toMatchObject({ rev: 'HEAD', paths: [tables.LEVELS] });
    expect(of('HELD')[0]).toMatchObject({ rev: 'HEAD', paths: [tables.HELD] });
  });

  it('holds, for the plan\'s check scripts that the data\'s first tests run, every file a script names by its path, at HEAD', () => {
    const row = of('M3')[1];
    expect(row.rev).toBe('HEAD');
    expect(row.paths).toEqual([
      'references/drafts/round-3/A Game - Round 3 LA1 - 1672x941.jpg',
      'references/drafts/round-4/clean/A Game - Round 4 LA7 - Clean.png',
      'references/drafts/round-3/KN1 Game Size - 1280x720.jpg',
    ]);
    // What a script names may be no file of the commit: such a row holds what the commit has and faults nothing.
    expect(row.named).toBe(true);
    expect(of('M3')[0].named ?? false).toBe(false);
    expect(pathsNamedIn('x = "a/b.png"; y = \'a/b.png\'; z = "c d/e f.JPG"')).toEqual(['a/b.png', 'c d/e f.JPG']);
    expect(pathsNamedIn('"../up.png", "/abs/x.png", "http://x.y/z.png", "a/b", "a.png"')).toEqual([]);
  });

  it('names who reads, in every row', () => {
    for (const r of list) expect(r.reader.length).toBeGreaterThan(0);
  });

  it('says a fault, and holds the rest, where the manifest or the register\'s names could not be read', () => {
    const none = gitReadList({ planCommit: PLAN, sources: null, parts: null, tables, checks: null });
    expect(none.filter((r) => r.step === 'M3')[0].fault).toContain('sources');
    expect(none.filter((r) => r.step === 'M3')[1].fault).toContain('check scripts');
    expect(none.filter((r) => r.step === 'M2')[0].fault).toContain('pipeline/parts.mjs');
    expect(none.filter((r) => r.step === 'LEVELS')[0].fault ?? null).toBeNull();
    const half = gitReadList({ planCommit: PLAN, sources, parts: { METHOD_FILE: 'kit/03-METHOD.md' }, tables, checks });
    expect(half.filter((r) => r.step === 'M2')[0].fault).toContain('KIT_PARTS_FILE');
    expect(gitReadList({ planCommit: null, sources, parts, tables, checks }).filter((r) => r.step === 'M3')[0].fault).toContain('plan');
  });
});

describe('the calls of git a run made, read from git\'s own trace', () => {
  const start = (...argv: string[]) => JSON.stringify({ event: 'start', sid: 's', argv });
  const trace = [
    JSON.stringify({ event: 'version', evt: '3' }),
    start('git', 'show', `${PLAN}:research/round7/compose/SCHEMA.md`),
    JSON.stringify({ event: 'cmd_ancestry', sid: 's', ancestry: ['git', 'node', 'sh', 'npm run data', 'node', 'bash'] }),
    start('git', '-c', 'core.quotepath=off', '-C', '/x', 'show', 'HEAD:kit/03-METHOD.md'),
    start('/usr/bin/git', 'cat-file', '-e', 'HEAD:bots/out/held.md'),
    start('git', 'cat-file', 'blob', '0123456789abcdef0123456789abcdef01234567'),
    start('git', 'cat-file', '--batch-check'),
    start('git', 'show', '-s', '--format=%H', 'HEAD'),
    start('git', 'show', 'abc1234'),
    start('git', 'rev-parse', 'HEAD'),
    start('git', 'diff', '--name-only', 'HEAD'),
    start('git', 'status', '--porcelain'),
    'not a line of json',
    '',
  ].join('\n');
  const t = tracedReads(trace);

  it('counts every call and reads the objects of show and of cat-file, past git\'s own options', () => {
    expect(t.calls).toBe(10);
    expect(t.reads.map((r) => r.object)).toEqual([
      `${PLAN}:research/round7/compose/SCHEMA.md`, 'HEAD:kit/03-METHOD.md', 'HEAD:bots/out/held.md', '0123456789abcdef0123456789abcdef01234567', 'HEAD', 'abc1234',
    ]);
    expect(t.reads.map((r) => r.sub)).toEqual(['show', 'show', 'cat-file', 'cat-file', 'show', 'show']);
  });

  it('says who called, where git wrote it: the nearest caller that is no shell and no node', () => {
    const sid = (id: string, ...argv: string[]) => JSON.stringify({ event: 'start', sid: id, argv });
    const two = tracedReads([sid('a', 'git', 'show', 'HEAD:x.md'), sid('b', 'git', 'show', 'HEAD:y.md'), JSON.stringify({ event: 'cmd_ancestry', sid: 'a', ancestry: ['python3', 'node', 'sh', 'npm run data', 'node'] })].join('\n'));
    expect(two.reads).toEqual([{ sub: 'show', object: 'HEAD:x.md', by: 'npm run data' }, { sub: 'show', object: 'HEAD:y.md' }]);
  });

  it('counts the calls that give their objects by stdin, and the other calls that can read a blob, by their name', () => {
    expect(t.byStdin).toBe(1);
    expect(t.others).toEqual({ diff: 1 });
  });

  it('reads an empty trace as no call', () => {
    expect(tracedReads('')).toEqual({ calls: 0, reads: [], byStdin: 0, others: {} });
  });
});

describe('a read that no list of the gate holds', () => {
  const shas: Record<string, string> = { 'P:a.md': 'aaa', 'HEAD:b.md': 'bbb', 'HEAD:c.md': 'ccc', 'HEAD:d.md': 'ddd', HEAD: 'eee' };
  const m = {
    reads: ['P:a.md', 'HEAD:b.md', 'HEAD:c.md', 'HEAD:c.md', 'HEAD:d.md', 'HEAD', 'P:gone.md'].map((object) => ({ sub: 'show', object })),
    shaOf: (object: string) => shas[object] ?? null,
    held: new Set(['aaa']),
    checkedOut: (sha: string) => sha === 'bbb',
    isBlob: (sha: string) => (sha === 'eee' ? false : sha === 'ddd' ? null : true),
  };
  const off = offTheList(m);

  it('names a blob read by name that was not held in the first minutes and is not a file this clone checked out, once', () => {
    expect(off.map((o) => o.object)).toEqual(['HEAD:c.md', 'HEAD:d.md']);
    expect(off[0]).toMatchObject({ sha: 'ccc', calls: 2, missing: false });
  });

  it('names a blob the clone does not hold at all as missing', () => {
    expect(off[1]).toMatchObject({ sha: 'ddd', calls: 1, missing: true });
  });

  it('passes over a held blob, a checked-out file, a commit and a name that is no object', () => {
    for (const object of ['P:a.md', 'HEAD:b.md', 'HEAD', 'P:gone.md']) expect(off.some((o) => o.object === object)).toBe(false);
  });
});

describe('git\'s own trace of a real call, as the gate turns it on', () => {
  it('names the object a real `git show` and a real `git cat-file` were asked for, from the file git wrote', () => {
    const dir = mkdtempSync(join(tmpdir(), 'git-reads-'));
    try {
      const trace = join(dir, 'trace.jsonl');
      const repo = join(dir, 'repo');
      const quiet = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
      const git = (env: Record<string, string | undefined>, ...words: string[]) => execFileSync('git', words, { cwd: repo, env, stdio: ['ignore', 'pipe', 'pipe'] }).toString('utf8');
      execFileSync('git', ['init', '-q', repo], { env: quiet });
      writeFileSync(join(repo, 'a.txt'), 'a line\n');
      git(quiet, 'add', 'a.txt');
      git(quiet, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'one');
      // Before the trace is on, a call leaves no line; with it on, as the gate's steps run, each call leaves its words.
      expect(startLinesOf(trace)).toBeNull();
      const traced = { ...quiet, GIT_TRACE2_EVENT: trace, GIT_TRACE2_EVENT_BRIEF: '1' };
      expect(git(traced, 'show', 'HEAD:a.txt')).toBe('a line\n');
      git(traced, '-c', 'core.quotepath=off', 'cat-file', '-e', 'HEAD:a.txt');
      git(traced, 'status', '--porcelain');
      const t = tracedReads(startLinesOf(trace) ?? '');
      expect(t.calls).toBe(3);
      expect(t.reads).toMatchObject([{ sub: 'show', object: 'HEAD:a.txt' }, { sub: 'cat-file', object: 'HEAD:a.txt' }]);
      // The file is checked out: its read is on no list and is named by none.
      const none = gitReadsOf({ root: repo, trace, held: new Set() });
      expect(none).toMatchObject({ calls: 3, reads: 2, byStdin: 0, offTheList: [] });
      // The file is no longer checked out, as in a sparse clone: the read is off the list, by name, until the list holds its blob.
      rmSync(join(repo, 'a.txt'));
      const blob = git(quiet, 'rev-parse', 'HEAD:a.txt').trim();
      const off = gitReadsOf({ root: repo, trace, held: new Set() });
      expect(off.offTheList).toMatchObject([{ object: 'HEAD:a.txt', sha: blob, sub: 'show', calls: 2, missing: false }]);
      expect(gitReadsOf({ root: repo, trace, held: new Set([blob]) }).offTheList).toEqual([]);
      expect(gitReadsOf({ root: repo, trace: join(dir, 'no-such-trace'), held: new Set() }).fault).toContain('no trace');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('what is held of the commit before a ride, by the gate and by the maker of a record alike', () => {
  it('asks for the same lists, throws nothing in a repo that holds none of them, and says each in a line', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'git-holds-'));
    try {
      const quiet = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
      const git = (...words: string[]) => execFileSync('git', words, { cwd: dir, env: quiet, stdio: ['ignore', 'pipe', 'pipe'] }).toString('utf8');
      execFileSync('git', ['init', '-q', dir], { env: quiet });
      writeFileSync(join(dir, 'a.txt'), 'a line\n');
      git('add', 'a.txt');
      git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'one');
      const held = await holdForRides(dir, { plan: { commit: 'HEAD', model: 'game-plan/model/' }, paths: { data: 'src/data/' } }, false);
      expect(Object.keys(held).sort()).toEqual(['fault', 'm7', 'marks', 'named', 'reads']);
      expect(held.fault).toBeNull();
      expect(held.m7.fault).not.toBeNull();
      expect(held.reads.map((r: { row: { step: string } }) => r.row.step)).toEqual(['M3', 'M3', 'M2', 'LEVELS', 'HELD', 'M1', 'M1', 'M1', 'M1']);
      // A repo that holds none of the four readers of npm test: each row says so, and none is thrown.
      for (const r of held.reads.filter((x: { row: { step: string } }) => x.row.step === 'M1')) expect(r.row.fault, r.row.key).toContain('could not be read');
      // The code of this repo names no file: the note of what is not written out says so, and is the last line.
      expect(held.named).toEqual({ named: 0, absent: [], fault: null });
      const words = holdForRidesWords(held);
      expect(words).toHaveLength(2 + held.reads.length + 1);
      expect(words[0]).toBe(held.m7.shown);
      expect(words[1]).toContain('npm run marks reads from the commit');
      expect(words[2]).toContain('what M3 reads from commit HEAD by name and this clone did not check out');
      expect(words[6]).toContain('what HELD reads from commit HEAD by name');
      expect(words[7]).toContain('what M1 reads from commit HEAD by name and this clone did not check out (npm test: tests/world/sheets/items.test.ts');
      expect(words[8]).toContain('what M1 reads from git by a blob\'s own name (npm test: tests/world/kit/ui_kit.ramp.test.ts');
      expect(words.at(-1)).toBe(namedWords(held.named));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('the note of the gate\'s end on what its steps read from git', () => {
  const read = { fault: null as string | null, calls: 100, reads: 78, byStdin: 3, others: { diff: 2, grep: 1 } as Record<string, number>, heldInTheFirstMinutes: 166, offTheList: [] as { object: string, sha: string, sub: string, calls: number, missing: boolean, by?: string }[] };
  const TRACE = 'out/work/gate/phase-2-git-trace.jsonl';

  it('says the counts, and that no blob was read by name off the list', () => {
    const text = gitReadsWords(read, TRACE);
    expect(text).toContain('called git 100 times');
    expect(text).toContain('78 asked git show or git cat-file for an object by name');
    expect(text).toContain('3 gave their objects by stdin');
    expect(text).toContain('diff 2, grep 1');
    expect(text).toContain('no blob was read by name that the first minutes did not hold (166 blobs)');
    expect(text).not.toContain('OFF THE LIST');
  });

  it('names each read off the list with its call, its caller and its blob, and says a blob the clone lacks', () => {
    const text = gitReadsWords({ ...read, offTheList: [
      { object: 'HEAD:references/drafts/a.jpg', sha: 'abc', sub: 'show', calls: 2, missing: false, by: 'npm run data' },
      { object: 'P:x.md', sha: 'def', sub: 'cat-file', calls: 1, missing: true },
    ] }, TRACE);
    expect(text).toContain('OFF THE LIST, 2: HEAD:references/drafts/a.jpg (git show by npm run data, 2 calls, blob abc); P:x.md (git cat-file, 1 call, blob def, NOT IN THIS CLONE)');
    expect(text).toContain('gitReadList');
  });

  it('says so where there was no trace to read, and names the file', () => {
    expect(gitReadsWords({ ...read, fault: 'git wrote no trace of its calls' }, TRACE)).toBe(`NOT READ: git wrote no trace of its calls (${TRACE})`);
  });
});

// ---- The walk (Dec 5, 2026): the list is held against the code before a run, and not by a red after one.
//
// The case: the whole run on main c2535c66 by the maker of a record, 1:54 to 3:29 PM MT, in a clone that
// fetches nothing by the way: 1 failed of 22,484. tests/world/sheets/items.test.ts reads the planning's index
// "from the tree where it is written out, else from the commit", and no row of the list held that blob. The
// lead's word of 3:07 PM MT: "the walk of what npm test rides for calls of git by name, each file red until
// the gate's list names its paths".

/** The names a row of the register may be held by: the keys of the list and the two lists beside it (holdForRides). */
const KEYS = [
  ...gitReadList({ planCommit: PLAN, sources, parts, tables, checks, tests: { itemsIndex: null, rampBlobs: null, layouts: null, mutations: null } }).map((r) => r.key),
  'm7', 'marks',
];

describe('the rows of the list for what a test of npm test reads from the commit', () => {
  const INDEX = 'research/round7/compose/art/art_index.json';
  const BLOB = '0123456789abcdef0123456789abcdef01234567';
  const LAYOUTS = 'research/round7/compose/layouts';
  /** The three files of the planning the mutation pictures' script names in its READS. */
  const PLANNING = [INDEX, 'research/round7/compose/dk/art.py', 'research/round7/compose/art/artlib.py'];
  const rows = gitReadList({ planCommit: PLAN, sources, parts, tables, checks, tests: { itemsIndex: INDEX, rampBlobs: [BLOB], layouts: LAYOUTS, mutations: PLANNING } }).filter((r) => r.step === 'M1');

  it('holds the planning\'s index by the path the items\' recipe names, the blobs the kit\'s ramps name, and the folder of the planning\'s layouts', () => {
    expect(rows.map((r) => r.key)).toEqual(['items-index', 'kit-ramps', 'layouts', 'mutation-planning']);
    expect(rows[3]).toMatchObject({ rev: 'HEAD', paths: PLANNING });
    expect(rows[0]).toMatchObject({ rev: 'HEAD', paths: [INDEX] });
    expect(rows[1]).toMatchObject({ paths: [], blobs: [BLOB] });
    expect(rows[2]).toMatchObject({ rev: 'HEAD', paths: [LAYOUTS] });
    for (const r of rows) { expect(r.fault ?? null).toBeNull(); expect(r.reader).toContain('npm test'); }
  });

  it('says a fault in each row whose word could not be read, and has no such row where none is asked', () => {
    const none = gitReadList({ planCommit: PLAN, sources, parts, tables, checks, tests: { itemsIndex: null, rampBlobs: null, layouts: null, mutations: null } }).filter((r) => r.step === 'M1');
    expect(none.map((r) => r.fault)).toEqual([expect.stringContaining('index.path'), expect.stringContaining('gloss_from.blob'), expect.stringContaining('SOURCE'), expect.stringContaining('READS')]);
    expect(gitReadList({ planCommit: PLAN, sources, parts, tables, checks }).filter((r) => r.step === 'M1')).toEqual([]);
  });

  it('gives every row a key of its own', () => {
    expect(new Set(KEYS).size).toBe(KEYS.length);
    expect(KEYS).toEqual(['sources', 'checks', 'parts', 'levels', 'held', 'items-index', 'kit-ramps', 'layouts', 'mutation-planning', 'm7', 'marks']);
  });

  it('reads the four words from the files their readers take them from, as texts, in a folder of its own making', () => {
    const dir = mkdtempSync(join(tmpdir(), 'git-test-reads-'));
    try {
      const put = (path: string, text: string) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
      expect(testReadsOf(dir)).toEqual({ itemsIndex: null, rampBlobs: null, layouts: null, mutations: null });
      put(PHASE2.reads.items, 'export const ROOT = 1;\nexport const ITEMS = { part: \'a/items\', recipe: \'a/items/recipe.json\', out: \'public/assets/items\' };\n');
      put('a/items/recipe.json', JSON.stringify({ index: { path: INDEX, sha256: 'x' }, items: [] }));
      put(PHASE2.reads.kit, '// a kit\nexport const SRC = \'a/kit\';\n');
      put(`a/kit/${PHASE2.reads.rows}`, JSON.stringify({ rows: { 'bar.fill.gold': { kind: 'ramp', gloss_from: { file: 'c.py', blob: BLOB } }, 'bar.fill.red': { kind: 'ramp', gloss_from: { file: 'c.py', blob: BLOB } }, plain: { kind: 'ramp' }, odd: { gloss_from: { blob: 'no name of a blob' } } } }));
      put(PHASE2.reads.screens, `export const SOURCE = '${LAYOUTS}';\n`);
      put(PHASE2.reads.mutations, `const READS = {\n  table: { file: 'src/data/tables.json', at: ['tables'] },\n  index: { path: '${PLANNING[0]}', rule: '${PLANNING[2]}' },\n  composed: { path: '${PLANNING[1]}', reads: /a/ },\n  writer: { path: '${PLANNING[2]}', reads: /b/ },\n};\nconst AFTER = { path: 'not/of/the/reads.txt' };\n`);
      expect(testReadsOf(dir)).toEqual({ itemsIndex: INDEX, rampBlobs: [BLOB], layouts: LAYOUTS, mutations: PLANNING });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it('holds a blob named by its own name: none missing where the clone has it, and the missing one said where nothing is fetched', () => {
    const dir = mkdtempSync(join(tmpdir(), 'git-shas-'));
    try {
      const quiet = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
      const git = (...words: string[]) => execFileSync('git', words, { cwd: dir, env: quiet, stdio: ['ignore', 'pipe', 'pipe'] }).toString('utf8');
      execFileSync('git', ['init', '-q', dir], { env: quiet });
      writeFileSync(join(dir, 'a.txt'), 'a line\n');
      git('add', 'a.txt');
      const here = git('rev-parse', ':a.txt').trim();
      expect(holdShas({ root: dir, shas: [here, here], fetch: false })).toMatchObject({ asked: 1, missing: 0, fetched: 0, fault: null, entries: [{ sha: here, path: `blob ${here}` }] });
      const lacks = holdShas({ root: dir, shas: [here, BLOB], fetch: false });
      expect(lacks).toMatchObject({ asked: 2, missing: 1, fetched: 0 });
      expect(lacks.fault).toContain(`nothing was fetched: the first is ${BLOB}`);
      expect(holdShas({ root: dir, shas: [], fetch: false })).toMatchObject({ asked: 0, missing: 0, fault: null });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('the calls of git for an object by name, read from a text of code', () => {
  it('reads the words of a call given one by one, in a file that names git', () => {
    const text = [
      'import { execFileSync } from \'node:child_process\';',
      'const a = execFileSync(\'git\', [\'show\', `HEAD:${path}`]);',
      'const b = spawnSync("git", ["-C", ROOT, "cat-file", "blob", sha]);',
      'const c = git(\'rev-parse\', \'HEAD\');',
    ].join('\n');
    expect(gitCallsIn(text)).toEqual([{ line: 2, sub: 'show' }, { line: 3, sub: 'cat-file' }]);
  });

  it('reads a line for a shell, and a call of a script of Python', () => {
    expect(gitCallsIn('run(`git -C ${root} show HEAD:a.md`)\nrun("git cat-file -e HEAD:b.md")')).toEqual([{ line: 1, sub: 'show' }, { line: 2, sub: 'cat-file' }]);
    expect(gitCallsIn('def blob(p):\n    return subprocess.run([\'git\', \'cat-file\', \'blob\', p], check=True).stdout')).toEqual([{ line: 2, sub: 'cat-file' }]);
  });

  it('passes over a comment, a word that is no call, and a file that never names git', () => {
    expect(gitCallsIn('// read by git show HEAD:x, as execFileSync(\'git\', [\'show\'])\n * `git cat-file blob`\n# git show\nconst x = 1; // \'git\', \'show\'')).toEqual([]);
    expect(gitCallsIn('const tabs = [\'show\', \'hide\'];\nui.show();')).toEqual([]);
    expect(gitCallsIn('const g = \'git\';\nconst words = \'the show goes on\';')).toEqual([]);
  });
});

// ---- The word rule made narrower (O1994, Dec 9, 2026): a quoted `show` that is proven a word to another hand.
//
// The case (the first cut of round T58, 4b557790): src/world/bodies/dev/tougher-level.mjs says `say('show', 0)`
// to the bodies' own page, and asks git only `rev-parse HEAD`; the walk took the word for git's, and the file
// needed a row that says it calls no object. The rule passes over such a word only where the file itself
// proves it; every case that is not proven stands as a call, as before.
describe('a quoted word of git that is proven a word to another hand of the same file', () => {
  const GIT = 'const head = execFileSync(\'git\', [\'rev-parse\', \'HEAD\']).toString();';
  const SAY = 'const say = (fn, ...rest) => page.evaluate(([f, r]) => window.dev[f](...r), [fn, rest]);';
  const lines = (...l: string[]) => gitCallsIn([GIT, ...l].join('\n'));

  it('passes over the word as the first word given to a name the file sets in ONE line that names no git, starts no process and calls no other name', () => {
    expect(lines(SAY, 'await say(\'show\', 0);', '  const now = await say(\'show\');')).toEqual([]);
    expect(lines(SAY, 'await say([\'cat-file\', \'x\']);')).toEqual([]);
    expect(lines('export const tell = (word) => page.keyboard.type(word);', 'tell("show");')).toEqual([]);
  });

  it('still reads a call where the name is a hand of git: set in a line that names git, or that calls another name', () => {
    expect(lines('const git = (...a) => execFileSync(\'git\', a);', 'git(\'show\', `HEAD:${p}`);')).toEqual([{ line: 3, sub: 'show' }]);
    expect(lines('const read = (a) => git(a).toString();', 'read([\'show\', p]);')).toEqual([{ line: 3, sub: 'show' }]);
    expect(lines('const read = (a) => lib.gitOf(a);', 'read([\'cat-file\', \'-e\', p]);')).toEqual([{ line: 3, sub: 'cat-file' }]);
    expect(lines('const read = (a) => child.spawnSync(tool, a);', 'read([\'show\', p]);')).toEqual([{ line: 3, sub: 'show' }]);
  });

  it('still reads a call where the file does not prove the name: set over more lines, a function, set twice, handed on, or set nowhere in the file', () => {
    expect(lines('const say = (fn) => {', '  return page.evaluate(fn);', '};', 'say(\'show\');')).toEqual([{ line: 5, sub: 'show' }]);
    expect(lines('function say(fn) { return page.evaluate(fn); }', 'say(\'show\');')).toEqual([{ line: 3, sub: 'show' }]);
    expect(lines(SAY, 'const one = (o) => o.name;', 'const one = (...p) => spawnSync(\'git\', p);', 'one(\'cat-file\', \'-t\', sha);')).toEqual([{ line: 5, sub: 'cat-file' }]);
    expect(lines(SAY, 'gather(from, say);', 'say(\'show\', 0);')).toEqual([{ line: 4, sub: 'show' }]);
    expect(lines('export function gather(from, run = git) {', '  run([\'cat-file\', \'--batch-check\']);', '}')).toEqual([{ line: 3, sub: 'cat-file' }]);
    expect(lines('import { say } from \'./page.mjs\';', 'say(\'show\', 0);')).toEqual([{ line: 3, sub: 'show' }]);
  });

  it('still reads the word where it is not the first word given to a name, where the name is another\'s, and beside a quoted git', () => {
    expect(lines(SAY, 'const words = [\'show\', \'hide\'];')).toEqual([{ line: 3, sub: 'show' }]);
    expect(lines(SAY, 'say(0, \'show\');')).toEqual([{ line: 3, sub: 'show' }]);
    expect(lines(SAY, 'other.say(\'show\', 0);')).toEqual([{ line: 3, sub: 'show' }]);
    expect(lines(SAY, 'say(\'show\', spawnSync(\'git\', [\'show\', p]));')).toEqual([{ line: 3, sub: 'show' }]);
    expect(lines(SAY, 'say(\'show\', 0); run([\'show\', p]);')).toEqual([{ line: 3, sub: 'show' }]);
    // A script of Python sets no name by `const`: nothing of it is proven.
    expect(gitCallsIn('import subprocess\nG = [\'git\']\nsay = lambda w: page.say(w)\nsay(\'show\')')).toEqual([{ line: 4, sub: 'show' }]);
  });

  it('reads the file of the case with no call, on this tree', () => {
    const text = readFileSync(at('src/world/bodies/dev/tougher-level.mjs'), 'utf8');
    // The file still names git (which commit, whether clean), so the word rule is on for it.
    expect(/['"`]git['"`]/.test(text)).toBe(true);
    expect(text).toContain('say(\'show\', 0)');
    expect(gitCallsIn(text)).toEqual([]);
  });
});

describe('the register of the files that call git by name, held against what the code does', () => {
  const found = [{ file: 'a.mjs', calls: [{ line: 3, sub: 'show' }] }, { file: 'b.py', calls: [{ line: 1, sub: 'cat-file' }, { line: 9, sub: 'show' }] }];
  const good = [{ file: 'a.mjs', calls: 1, held: ['parts'] }, { file: 'b.py', calls: 2, not: 'a script run by hand' }];

  it('has no fault where every file that calls has its row, with its calls, and says what holds it or why nothing need', () => {
    expect(readersFaults(found, good, KEYS)).toEqual([]);
  });

  it('is red by name, with the lines, for a file that calls and has no row', () => {
    const faults = readersFaults(found, [good[0]], KEYS);
    expect(faults).toHaveLength(1);
    expect(faults[0]).toContain('b.py calls git for an object by name (l.1 cat-file, l.9 show) and has no row in GIT_READERS');
  });

  it('is red for a call more or fewer than the row says, for a row whose file calls no more, and for a row that says both or neither', () => {
    expect(readersFaults(found, [{ ...good[0], calls: 2 }, good[1]], KEYS)[0]).toContain('a.mjs calls git for an object by name on 1 line (l.3 show); its row says 2');
    expect(readersFaults([found[0]], good, KEYS)[0]).toContain('b.py has a row in GIT_READERS and calls git for no object by name');
    expect(readersFaults(found, [{ file: 'a.mjs', calls: 1 }, good[1]], KEYS)[0]).toContain('one of the two');
    expect(readersFaults(found, [{ file: 'a.mjs', calls: 1, held: ['parts'], not: 'both' }, good[1]], KEYS)[0]).toContain('one of the two');
    expect(readersFaults(found, [{ file: 'a.mjs', calls: 1, held: ['no-such-row'] }, good[1]], KEYS)[0]).toContain('held by no-such-row, which is no row of the list');
    expect(readersFaults(found, [...good, good[0]], KEYS)[0]).toContain('twice');
  });
});

describe('THE WALK: every file of the code that calls git for an object by name stands in the register', () => {
  const root = at('.');
  const files = codeOf(root);
  const found = files.map((file) => ({ file, calls: gitCallsIn(readFileSync(join(root, file), 'utf8')) })).filter((f) => f.calls.length > 0);

  it('reads the code under the folders npm test and the gate\'s steps can ride', () => {
    for (const folder of WALKED.folders) expect(files.some((f) => f.startsWith(`${folder}/`)), folder).toBe(true);
    // The walk reads itself: this file and the holder both call.
    expect(found.map((f) => f.file)).toEqual(expect.arrayContaining(['tests/tools/git-reads.test.ts', 'tools/lib/git-hold.mjs', 'tools/gate.mjs']));
  });

  it('finds no file that calls and has no row, no row without its file, and no call a row does not count', () => {
    expect(readersFaults(found, GIT_READERS, KEYS)).toEqual([]);
  });

  it('counts the calls of every file whose reads are held by the list: a new call there is red until its read is listed', () => {
    for (const row of GIT_READERS) {
      if ((row.held ?? []).length > 0) expect(Number.isInteger(row.calls) && (row.calls ?? 0) > 0, row.file).toBe(true);
      else expect((row.not ?? '').trim().length, row.file).toBeGreaterThan(0);
    }
  });
});

describe('what the code names by a whole path and a clone has not written out', () => {
  it('reads an ending of more than five letters as an ending', () => {
    expect(pathsNamedIn('const MANIFEST = \'references/approved/MANIFEST.sha256\';')).toEqual(['references/approved/MANIFEST.sha256']);
    expect(pathsNamedIn('"icons/site.webmanifest", "a/b.thisIsNoEndingAtAll"')).toEqual(['icons/site.webmanifest']);
  });

  it('names a file of the commit that the code names and the tree lacks, with who names it, and fetches and writes nothing', () => {
    const dir = mkdtempSync(join(tmpdir(), 'git-named-'));
    try {
      const quiet = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
      const git = (...words: string[]) => execFileSync('git', words, { cwd: dir, env: quiet, stdio: ['ignore', 'pipe', 'pipe'] }).toString('utf8');
      const put = (path: string, text: string) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
      execFileSync('git', ['init', '-q', dir], { env: quiet });
      put('references/approved/MANIFEST.sha256', 'abc  a.png\n');
      put('references/kit/here.json', '{}\n');
      put('tests/a.test.ts', 'const MANIFEST = \'references/approved/MANIFEST.sha256\';\nconst HERE = \'references/kit/here.json\';\nconst GONE = \'references/kit/never-was.json\';\n');
      put('src/b.mjs', 'export const M = "references/approved/MANIFEST.sha256";\n');
      put('docs/c.ts', 'const D = \'references/kit/here.json\';\n');
      git('add', '.');
      git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'one');
      // Every file written out: two files of the commit are named (a name that is no file of the commit is none), none absent.
      expect(namedNotWritten({ root: dir })).toEqual({ named: 2, absent: [], fault: null });
      // As in a sparse clone: the file is of the commit and not of the tree.
      rmSync(join(dir, 'references/approved/MANIFEST.sha256'));
      const read = namedNotWritten({ root: dir });
      expect(read).toEqual({ named: 2, absent: [{ path: 'references/approved/MANIFEST.sha256', by: ['src/b.mjs', 'tests/a.test.ts'] }], fault: null });
      expect(git('status', '--porcelain').trim()).toBe('D references/approved/MANIFEST.sha256');
      const words = namedWords(read);
      expect(words).toContain('2 files; NOT WRITTEN OUT in this clone, 1: references/approved/MANIFEST.sha256 (named by src/b.mjs, tests/a.test.ts)');
      expect(words).toContain('red by this clone and not by the game');
      expect(namedWords({ named: 2, absent: [], fault: null })).toContain('2 files, and this clone has written every one out');
      expect(namedWords({ named: 0, absent: [], fault: 'git ls-tree HEAD exit code 128 (no word)' })).toContain('NOT READ: git ls-tree HEAD exit code 128');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it('says a fault, and throws nothing, in a folder that is no repo', () => {
    const dir = mkdtempSync(join(tmpdir(), 'git-named-none-'));
    try {
      const read = namedNotWritten({ root: dir, files: [] });
      expect(read.named).toBe(0);
      expect(read.fault).toContain('git ls-tree HEAD exit code');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('a red of the tests that is of the clone and not of the game', () => {
  const ROOT_OF_RUN = '/work/clone';
  const enoent = (path: string) => `Error: ENOENT: no such file or directory, open '${ROOT_OF_RUN}/${path}'\n    at Object.readFileSync (node:fs:441:20)`;
  const report = {
    testResults: [
      { name: `${ROOT_OF_RUN}/tests/world/kit/ui_kit.portraits.test.ts`, status: 'failed', message: '', assertionResults: [
        { ancestorTitles: ['the portraits'], title: 'are the approved ones', status: 'failed', failureMessages: [enoent('references/approved/MANIFEST.sha256')] },
        { ancestorTitles: ['the portraits'], title: 'have a body each', status: 'passed', failureMessages: [] },
      ] },
      { name: `${ROOT_OF_RUN}/tests/a.test.ts`, status: 'failed', message: enoent('references/kit/parts/seal.png'), assertionResults: [] },
      { name: `${ROOT_OF_RUN}/tests/b.test.ts`, status: 'failed', message: '', assertionResults: [
        { ancestorTitles: [], title: 'reads a file of out/', status: 'failed', failureMessages: [enoent('out/work/never-made.json')] },
        { ancestorTitles: [], title: 'reads a file that is written out', status: 'failed', failureMessages: [enoent('src/here.ts')] },
        { ancestorTitles: [], title: 'reads a file of another folder', status: 'failed', failureMessages: ['Error: ENOENT: no such file or directory, open \'/tmp/x/references/approved/MANIFEST.sha256\''] },
        { ancestorTitles: [], title: 'is red by the game', status: 'failed', failureMessages: ['AssertionError: expected 1 to be 2'] },
      ] },
    ],
  };
  const inCommit = ['references/approved/MANIFEST.sha256', 'references/kit/parts/seal.png', 'src/here.ts'];
  const reds = redsOfTheClone({ report, root: ROOT_OF_RUN, holds: (p) => inCommit.includes(p), written: (p) => p === 'src/here.ts' });

  it('names a failed test, and a file that could not be loaded, whose words are ENOENT of a file the commit holds and the clone has not written out', () => {
    expect(reds).toEqual([
      { file: 'tests/world/kit/ui_kit.portraits.test.ts', test: 'the portraits > are the approved ones', path: 'references/approved/MANIFEST.sha256' },
      { file: 'tests/a.test.ts', test: null, path: 'references/kit/parts/seal.png' },
    ]);
  });

  it('names no red by a file the commit does not hold, by a file that is written out, by a file outside the run\'s folder, or by the game', () => {
    expect(reds.some((r) => r.file === 'tests/b.test.ts')).toBe(false);
    expect(redsOfTheClone({ report: null, root: ROOT_OF_RUN, holds: () => true, written: () => false })).toEqual([]);
  });

  it('says them in a note that leaves the red a red, and says nothing where there is none', () => {
    const words = ofTheCloneWords(reds) ?? '';
    expect(words).toContain('OF THE CLONE, not of the game, 2:');
    expect(words).toContain('tests/world/kit/ui_kit.portraits.test.ts > the portraits > are the approved ones: references/approved/MANIFEST.sha256');
    expect(words).toContain('tests/a.test.ts (the file could not be loaded): references/kit/parts/seal.png');
    expect(words).toContain('a red is a red');
    expect(ofTheCloneWords([])).toBeNull();
  });
});

describe('the note of a record\'s maker on what its runs read from git', () => {
  it('says whose calls they were', () => {
    const read = { fault: null, calls: 4, reads: 2, byStdin: 0, others: {}, heldInTheFirstMinutes: 9, offTheList: [] };
    expect(gitReadsWords(read, 'out/work/gate/record-tests-git-trace.jsonl', 'the runs of this record')).toContain('the runs of this record called git 4 times');
    expect(gitReadsWords(read, 'out/work/gate/phase-2-git-trace.jsonl')).toContain('the steps this gate rode itself called git 4 times');
  });
});
