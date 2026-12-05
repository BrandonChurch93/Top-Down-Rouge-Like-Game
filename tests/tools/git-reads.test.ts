// What the gate's steps read from git by name, and how the gate knows of it before a step is red by the clone
// alone (tools/lib/git-hold.mjs: gitReadList, tracedReads, offTheList).
//
// The case (Dec 5, 2026, 4:05 AM MT, the rehearsal of the gate on main 739c642a in a clone with no fetch):
// M3 read FAIL by the clone alone: pipeline/lib/build.mjs reads research/round7/compose/SCHEMA.md by
// `git show <the plan's commit>:...`, and no list of the gate held that blob. The lead's row of 4:14 AM MT:
// "the list names every blob a gate line reads by git show; say ... how the list is made so that the next
// such blob is found by the tool and not by a red."
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { gitReadList, offTheList, pathsNamedIn, tracedReads } from '../../tools/lib/git-hold.mjs';
import { gitReadsOf, gitReadsWords, holdForRides, holdForRidesWords, startLinesOf } from '../../tools/gate.mjs';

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
  it('asks for the same three lists, throws nothing in a repo that holds none of them, and says each in a line', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'git-holds-'));
    try {
      const quiet = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
      const git = (...words: string[]) => execFileSync('git', words, { cwd: dir, env: quiet, stdio: ['ignore', 'pipe', 'pipe'] }).toString('utf8');
      execFileSync('git', ['init', '-q', dir], { env: quiet });
      writeFileSync(join(dir, 'a.txt'), 'a line\n');
      git('add', 'a.txt');
      git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'one');
      const held = await holdForRides(dir, { plan: { commit: 'HEAD', model: 'game-plan/model/' }, paths: { data: 'src/data/' } }, false);
      expect(Object.keys(held).sort()).toEqual(['fault', 'm7', 'marks', 'reads']);
      expect(held.fault).toBeNull();
      expect(held.m7.fault).not.toBeNull();
      expect(held.reads.map((r: { row: { step: string } }) => r.row.step)).toEqual(['M3', 'M3', 'M2', 'LEVELS', 'HELD']);
      const words = holdForRidesWords(held);
      expect(words).toHaveLength(2 + held.reads.length);
      expect(words[0]).toBe(held.m7.shown);
      expect(words[1]).toContain('npm run marks reads from the commit');
      expect(words[2]).toContain('what M3 reads from commit HEAD by name and this clone did not check out');
      expect(words.at(-1)).toContain('what HELD reads from commit HEAD by name');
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
