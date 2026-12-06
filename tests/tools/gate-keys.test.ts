// M15's search for a key or a password in the tracked files a sparse clone did not check out
// (tools/lib/gate-keys.mjs).
//
// The case (work/OWED.md O1179, and the gates of main 1fe21cdc, Dec 5, 2026): M15 read PASS and its own line
// said "the 53928 files not checked out are NOT SEARCHED here". The plan's line is "No key or password is
// tracked" (kit/07-QUALITY-BAR.md l.47), and a file this clone did not check out is tracked. So the gate's
// first minutes hold the blobs of those of them that are text, by name, and M15 searches them from the
// clone's objects; what could not be searched is said, and is red where the gate may ask the remote.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { BINARY_NAME, TEXT_LIMIT_BYTES, holdUnheld, searchUnheld, trackedOf, unheldOf, unheldWords } from '../../tools/lib/gate-keys.mjs';
import { m15State } from '../../tools/gate.mjs';
import { KEY_SET_TO_VALUE } from '../../tools/lib/gate2.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack or a carried file; no
 * test of this file rides the real loop). Each test makes a small git clone of its own.
 */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

// Every text of this file that the search finds is laid of pieces, so that this file holds nothing it finds.
const SECRET = ['pass', 'word = "', 'q7'.repeat(8), '";'].join('');
const CLEAN = 'a page of the research, with nothing in it\n';
const WITH_KEY = `a log of a run\nits second line\n${SECRET}\n`;
const LARGE = `${'a long table\n'.repeat(40)}${SECRET}\n`;
/** The limit the tests search under: a file as large as LARGE is over it, every other file is under. */
const LIMIT = Buffer.byteLength(LARGE) - 1;
/** The files of the made remote. README.md alone is checked out. */
const FILES: Record<string, string> = {
  'README.md': 'checked out\n',
  'research/run.log': WITH_KEY,
  'research/page.md': CLEAN,
  'research/same-page.txt': CLEAN,
  'research/copy-of-run.txt': WITH_KEY,
  'research/picture.png': WITH_KEY.replace('a log', 'a picture'),
  'research/table.tsv': LARGE,
};
const TEXT = ['research/copy-of-run.txt', 'research/page.md', 'research/run.log', 'research/same-page.txt'];

let dir = '';
let origin = '';
const git = (cwd: string, ...words: string[]) => execFileSync('git', words, { cwd, encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' }, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const holds = (clone: string, path: string) => spawnSync('git', ['cat-file', '-e', `HEAD:${path}`], { cwd: clone, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } }).status === 0;
/** The environment of the test's own preparing steps, which must fetch (tests/tools/git-hold.test.ts). */
function preparing(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env.GIT_NO_LAZY_FETCH;
  return env;
}
/** A clone of the made remote that holds no blob but README.md's: research/ is not checked out. */
function clone(name: string) {
  const to = join(dir, name);
  execFileSync('git', ['clone', '--quiet', '--filter=blob:none', '--no-checkout', `file://${origin}`, to], { env: preparing(), stdio: 'ignore' });
  git(to, 'config', 'gc.auto', '0');
  git(to, 'sparse-checkout', 'set', '--no-cone', '/README.md');
  execFileSync('git', ['checkout', '--quiet'], { cwd: to, env: preparing(), stdio: 'ignore' });
  return to;
}
/** What the gate hands the tool of one clone: its tracked files, which are checked out, and the host's sizes. */
function asked(c: string) {
  const tracked = trackedOf(c);
  expect(tracked.fault).toBeNull();
  return { root: c, entries: tracked.entries, checkedOut: (path: string) => existsSync(join(c, path)), sizes: new Map(Object.entries(FILES).map(([path, text]) => [path, Buffer.byteLength(text)])), limitBytes: LIMIT };
}

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'dk-keys-'));
  origin = join(dir, 'origin');
  mkdirSync(origin);
  git(origin, 'init', '--quiet', '--initial-branch=main');
  git(origin, 'config', 'uploadpack.allowFilter', 'true');
  git(origin, 'config', 'uploadpack.allowAnySHA1InWant', 'true');
  for (const [path, text] of Object.entries(FILES)) {
    mkdirSync(dirname(join(origin, path)), { recursive: true });
    writeFileSync(join(origin, path), text);
  }
  git(origin, 'add', '-A');
  git(origin, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '--quiet', '-m', 'the tree');
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('the tracked files a clone did not check out, sorted for the search', () => {
  it('lists every tracked file of the clone with its blob, reading no blob', () => {
    const c = clone('tracked');
    const tracked = trackedOf(c);
    expect(tracked.fault).toBeNull();
    expect(tracked.entries.map((e: { path: string }) => e.path).sort()).toEqual(Object.keys(FILES).sort());
    expect(tracked.entries.find((e: { path: string }) => e.path === 'research/page.md')?.sha).toBe(git(c, 'rev-parse', 'HEAD:research/page.md'));
    for (const path of TEXT) expect(holds(c, path), path).toBe(false);
  });

  it('takes the text files no larger than the limit, and counts the binary by name and the large apart', () => {
    const c = clone('sorted');
    const u = unheldOf(asked(c));
    expect(u.absent).toBe(Object.keys(FILES).length - 1);
    expect(u.text.map((e: { path: string }) => e.path).sort()).toEqual(TEXT);
    expect([u.binary, u.large, u.unsized.length]).toEqual([1, 1, 0]);
  });

  it('names as unsized every text file the host\'s listing gave no size for, and all of them where there is no listing', () => {
    const c = clone('unsized');
    const a = asked(c);
    const sizes = new Map(a.sizes);
    sizes.delete('research/page.md');
    expect(unheldOf({ ...a, sizes }).unsized.map((e: { path: string }) => e.path)).toEqual(['research/page.md']);
    const none = unheldOf({ ...a, sizes: null });
    expect(none.text).toEqual([]);
    expect(none.unsized.map((e: { path: string }) => e.path).sort()).toEqual([...TEXT, 'research/table.tsv'].sort());
    expect([none.binary, none.large]).toEqual([1, 0]);
  });

  it('searches under the same two rules as the files that are checked out: the name, and the size', () => {
    expect(BINARY_NAME.test('a/b.png')).toBe(true);
    expect(BINARY_NAME.test('a/b.md')).toBe(false);
    expect(TEXT_LIMIT_BYTES).toBeGreaterThan(LIMIT);
  });
});

describe('the gate\'s first minutes: the text files not checked out, held by name', () => {
  it('fetches their blobs by name, and no blob of a binary or of a large file', () => {
    const c = clone('hold');
    const held = holdUnheld(asked(c));
    expect(held.fault).toBeNull();
    // Four text files, two blobs: a blob two files share is asked for once.
    expect([held.want.length, held.asked, held.missing, held.fetched]).toEqual([TEXT.length, 2, 2, 2]);
    for (const path of TEXT) expect(holds(c, path), path).toBe(true);
    for (const path of ['research/picture.png', 'research/table.tsv']) expect(holds(c, path), path).toBe(false);
    // A second time nothing is missing and nothing is fetched.
    const again = holdUnheld(asked(c));
    expect([again.asked, again.missing, again.fetched, again.fault]).toEqual([2, 0, 0, null]);
  });

  it('fetches nothing when told not to ask the remote, and says how many blobs it lacks', () => {
    const c = clone('no-remote');
    const held = holdUnheld({ ...asked(c), fetch: false });
    expect([held.want.length, held.asked, held.missing, held.fetched]).toEqual([TEXT.length, 2, 2, 0]);
    expect(held.fault).toBeNull();
    for (const path of TEXT) expect(holds(c, path), path).toBe(false);
  });

  it('does not fetch a file the listing gave no size for: it may be as large as you like', () => {
    const c = clone('no-size');
    const held = holdUnheld({ ...asked(c), sizes: null });
    expect([held.asked, held.fetched, held.unsized.length]).toEqual([0, 0, TEXT.length + 1]);
    expect(held.want.length).toBe(TEXT.length + 1);
    expect(holds(c, 'research/table.tsv')).toBe(false);
  });

  it('says a remote that cannot be reached, and does not throw', () => {
    const c = clone('gone');
    git(c, 'remote', 'set-url', 'origin', `file://${join(dir, 'no-such-remote')}`);
    const held = holdUnheld(asked(c));
    expect(held.fetched).toBe(0);
    expect(held.fault).toContain('2 of 2 blobs of the text files not checked out are not in this clone and could not be fetched by name (git fetch exit code ');
  });
});

describe('M15: the search of the text files not checked out, from the clone\'s objects', () => {
  it('finds a key in a file that is not checked out, with its path and its line, once for each file of a shared blob', () => {
    const c = clone('search');
    const held = holdUnheld(asked(c));
    const found = searchUnheld({ root: c, want: held.want, names: null, limitBytes: LIMIT });
    expect(found.fault).toBeNull();
    expect([found.searched, found.blobs, found.notHeld, found.large]).toEqual([TEXT.length, 2, 0, 0]);
    expect(found.bytes).toBe(Buffer.byteLength(WITH_KEY) + Buffer.byteLength(CLEAN));
    expect(found.hits).toEqual([
      { path: 'research/copy-of-run.txt', line: 3, what: KEY_SET_TO_VALUE },
      { path: 'research/run.log', line: 3, what: KEY_SET_TO_VALUE },
    ]);
  });

  it('reads its blobs in pieces of a named size and finds the same', () => {
    const c = clone('pieces');
    const held = holdUnheld(asked(c));
    const found = searchUnheld({ root: c, want: held.want, names: null, limitBytes: LIMIT, pieceBytes: 1 });
    expect([found.searched, found.blobs, found.hits.length, found.fault]).toEqual([TEXT.length, 2, 2, null]);
  });

  it('drops a quoted value that is a name of the data, as in a file that is checked out', () => {
    const c = clone('names');
    const held = holdUnheld(asked(c));
    expect(searchUnheld({ root: c, want: held.want, names: new Set(['q7'.repeat(8)]), limitBytes: LIMIT }).hits).toEqual([]);
  });

  it('counts the files whose blobs the clone does not hold as not searched, and fetches none', () => {
    const c = clone('not-held');
    const held = holdUnheld({ ...asked(c), fetch: false });
    const found = searchUnheld({ root: c, want: held.want, names: null, limitBytes: LIMIT });
    expect([found.searched, found.blobs, found.notHeld, found.hits.length, found.fault]).toEqual([0, 0, TEXT.length, 0, null]);
    for (const path of TEXT) expect(holds(c, path), path).toBe(false);
  });

  it('searches an unsized file the clone happens to hold, and leaves one over the limit unsearched', () => {
    const c = clone('unsized-held');
    execFileSync('git', ['cat-file', '-p', 'HEAD:research/run.log'], { cwd: c, env: preparing(), stdio: 'ignore' });
    execFileSync('git', ['cat-file', '-p', 'HEAD:research/table.tsv'], { cwd: c, env: preparing(), stdio: 'ignore' });
    const held = holdUnheld({ ...asked(c), sizes: null, fetch: false });
    const found = searchUnheld({ root: c, want: held.want, names: null, limitBytes: LIMIT });
    // run.log and its copy are one blob, held: two files searched. page.md and its copy are not held. table.tsv is held and large.
    expect([found.searched, found.blobs, found.notHeld, found.large]).toEqual([2, 1, 2, 1]);
    expect(found.hits.map((h: { path: string }) => h.path)).toEqual(['research/copy-of-run.txt', 'research/run.log']);
  });
});

describe('M15\'s words and state for the files not checked out', () => {
  type Held = ReturnType<typeof holdUnheld>;
  type Found = ReturnType<typeof searchUnheld>;
  // The counts of the gate of Dec 6, 2026 on main's tree; the lists are empty: the words read their lengths and the counts alone.
  const held: Held = { absent: 53928, text: [], binary: 16493, large: 2, unsized: [], want: [], asked: 24183, missing: 20182, fetched: 20182, fault: null };
  const found: Found = { searched: 37433, blobs: 24183, bytes: 3 * 1024 * 1024, notHeld: 0, large: 0, hits: [], fault: null };
  const file = { mode: '100644', sha: '0'.repeat(40), path: 'research/no-size.txt' };

  it('says how many were searched and from where, and how many were not and why', () => {
    expect(unheldWords({ held, found, noRemote: false })).toBe(
      'of the 53928 files not checked out, 37433 text files were searched from this clone\'s objects (24183 blobs, 3.000 MiB; 20182 of the blobs were fetched by name in the gate\'s first minutes), ' +
      '16493 are binary by name and 2 are larger than 8 MiB and were not searched');
  });

  it('says in capitals what was not searched, with the reason', () => {
    const lacks = { ...found, searched: 37000, notHeld: 433 };
    expect(unheldWords({ held: { ...held, fetched: 0, fault: 'HTTP 407' }, found: lacks, noRemote: false })).toContain('; 433 text files are NOT SEARCHED: their blobs are not in this clone (HTTP 407)');
    expect(unheldWords({ held: { ...held, fetched: 0 }, found: lacks, noRemote: true })).toContain('; 433 text files are NOT SEARCHED: their blobs are not in this clone (--no-remote was given: nothing was fetched)');
    expect(unheldWords({ held: { ...held, unsized: new Array(433).fill(file) }, found: lacks, noRemote: false })).toContain('; 433 text files are NOT SEARCHED: their blobs are not in this clone (the host\'s listing gave no size for 433 of them, and a file of no known size is not fetched)');
    expect(unheldWords({ held, found: { ...lacks, fault: 'git cat-file --batch exit code 128' }, noRemote: false })).toContain('NOT SEARCHED: git cat-file --batch exit code 128');
  });

  it('is red where files that could be searched were not, unless the gate was told not to ask the remote', () => {
    const m = { limitOk: true, over: 0, hits: 0, present: 13000, absent: 53928, noRemote: false, listingFault: null as string | null, unsearched: 0 };
    expect(m15State(m)).toBe('PASS');
    expect(m15State({ ...m, unsearched: 433 })).toBe('FAIL');
    expect(m15State({ ...m, unsearched: 433, noRemote: true })).toBe('PASS');
    expect(m15State({ ...m, unsearched: 433, absent: 0 })).toBe('PASS');
    expect(m15State({ ...m, hits: 1 })).toBe('FAIL');
  });
});
