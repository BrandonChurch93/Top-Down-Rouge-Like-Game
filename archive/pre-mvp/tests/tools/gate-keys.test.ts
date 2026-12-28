// M15's search for a key or a password in the tracked files a sparse clone did not check out
// (tools/lib/gate-keys.mjs).
//
// The case (work/OWED.md O1179, and the gates of main 1fe21cdc, Dec 5, 2026): M15 read PASS and its own line
// said "the 53928 files not checked out are NOT SEARCHED here". The plan's line is "No key or password is
// tracked" (kit/07-QUALITY-BAR.md l.47), and a file this clone did not check out is tracked. So the gate's
// first minutes hold the blobs of those of them that are text, by name, and M15 searches them from the
// clone's objects; what could not be searched is said, and is red where the gate may ask the remote.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { BINARY_NAME, KEYS_READ, KEYS_READER, TEXT_LIMIT_BYTES, gitBlobOf, holdUnheld, keysReadOf, notWholeWords, plainWords, readWords, searchUnheld, standingOf, trackedOf, unheldOf, unheldWords, valueAt } from '../../tools/lib/gate-keys.mjs';
import { m15State } from '../../tools/gate.mjs';
import { KEY_PATTERNS, KEY_SET_TO_VALUE, keysIn } from '../../tools/lib/gate2.mjs';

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
  const held: Held = { absent: 53928, text: [], binary: 16493, large: 2, unsized: [], want: [], asked: 24183, missing: 20182, fetched: 20182, again: '', fault: null };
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

describe('the things the search found that were read and named no secret', () => {
  // The lead's ruling of Dec 6, 2026, 3:20 AM MT: the list stands under four rules that the code and its test hold.
  const ROOT = join(import.meta.dirname, '..', '..');
  const BLOB = 'a'.repeat(40);
  const PLAIN = 'your-own-value-here';
  const hit = { path: 'research/page.txt', line: 7, what: KEY_SET_TO_VALUE };
  const row = { path: hit.path, blob: BLOB, line: hit.line, what: hit.what, by: KEYS_READER, at: 'Dec 6, 2026, 3:18 AM MT', why: 'a sample of a saved page' };
  const list = (rows: unknown[]) => JSON.stringify({ about: 'a list', read: rows });
  const blobOf = () => BLOB;
  const valueOf = () => PLAIN;

  it('gives a text the name git gives its blob', () => {
    const c = clone('blob-name');
    expect(gitBlobOf(Buffer.from(FILES['README.md']))).toBe(git(c, 'rev-parse', 'HEAD:README.md'));
  });

  it('reads the rows of the list, and says each row that is not whole', () => {
    expect(keysReadOf(null)).toEqual({ rows: [], faults: [] });
    expect(keysReadOf(list([row]))).toEqual({ rows: [row], faults: [] });
    const read = keysReadOf(list([row, { ...row, blob: 'not a blob' }, { ...row, why: '' }, { ...row, what: 'a thing the search does not look for' }, { ...row, line: 0 }, 'no row']));
    expect(read.rows).toEqual([row]);
    expect(read.faults).toEqual(['row 2 (blob)', 'row 3 (why)', 'row 4 (what)', 'row 5 (line)', 'row 6 (no row)']);
    expect(keysReadOf('{ not json').faults).toEqual(['the file is no JSON']);
    expect(keysReadOf('{"read": 3}').faults).toEqual(['its `read` is no list']);
  });

  it('rule (b): the reader of a row is the lead, and a row read by anyone else is not whole', () => {
    expect(KEYS_READER).toBe('the lead');
    for (const by of ['the gate\'s builder (T1)', 'the lead and the gate\'s builder', 'The Lead', '']) {
      expect(keysReadOf(list([{ ...row, by }])), by).toEqual({ rows: [], faults: ['row 1 (by: the reader of a row is the lead)'] });
    }
  });

  it('rule (a): a row is never for a kind with the shape of a live credential: a vendor\'s prefix, a private key block, an address', () => {
    for (const [what] of KEY_PATTERNS) {
      if (what === KEY_SET_TO_VALUE) continue;
      expect(keysReadOf(list([{ ...row, what }])), String(what)).toEqual({ rows: [], faults: ['row 1 (what: a thing of this kind is never listed)'] });
    }
  });

  it('rule (a): reads a value as plain words only where it is words of letters, joined', () => {
    for (const plain of [PLAIN, 'your_app_shared_value', 'CHANGE-ME-PLEASE', 'example.value.here']) expect(plainWords(plain), plain).toBe(true);
    // A long random run, a run with digits, mixed case within a word, one word alone, nothing.
    for (const run of ['q7'.repeat(8), 'aGVsbG8td29ybGQh', 'kXv-PqL-mNzRt', 'abcdefghijklmnop', 'abc-def-123', '', null]) expect(plainWords(run), String(run)).toBe(false);
  });

  it('reads the value of a thing found from its own line, and never from another', () => {
    const named = ['pass', 'word: \'', PLAIN, '\' // where a real one comes from'].join('');
    const text = `a page\n${named}\nits end\n`;
    expect(keysIn(text, null)).toEqual([{ what: KEY_SET_TO_VALUE, line: 2 }]);
    expect(valueAt(text, 2)).toBe(PLAIN);
    expect(valueAt(text, 1)).toBeNull();
    expect(valueAt(text, 9)).toBeNull();
    // The value keysIn stopped at is the first of the line that is no name of the data.
    const two = `${['pass', 'word: \'', 'courtier.arch_pass_s', '\''].join('')}; ${named}\n`;
    expect(valueAt(two, 1, new Set(['courtier.arch_pass_s']))).toBe(PLAIN);
  });

  it('takes a thing found out of the count only where the file, its blob, the line and the kind are the row\'s', () => {
    const none = { stand: [], read: [], stale: [], refused: [] };
    expect(standingOf({ hits: [hit], rows: [row], blobOf, valueOf })).toEqual({ ...none, read: [{ hit, row }] });
    // Another line, another kind, another file: the thing found stands, and the row names nothing found now.
    for (const other of [{ ...hit, line: 8 }, { ...hit, what: String(KEY_PATTERNS[0][0]) }, { ...hit, path: 'research/other.txt' }]) {
      expect(standingOf({ hits: [other], rows: [row], blobOf, valueOf })).toEqual({ ...none, stand: [other], stale: [row] });
    }
    // The file changed since it was read: its blob is another, and the row lapses.
    expect(standingOf({ hits: [hit], rows: [row], blobOf: () => 'b'.repeat(40), valueOf })).toEqual({ ...none, stand: [hit], stale: [row] });
    expect(standingOf({ hits: [hit], rows: [row], blobOf: () => null, valueOf })).toEqual({ ...none, stand: [hit], stale: [row] });
    // A second thing found in the same file stands beside the one that was read.
    const second = { ...hit, line: 9 };
    expect(standingOf({ hits: [hit, second], rows: [row], blobOf, valueOf })).toEqual({ ...none, stand: [second], read: [{ hit, row }] });
    expect(standingOf({ hits: [], rows: [], blobOf, valueOf })).toEqual(none);
  });

  it('rule (a): a row takes nothing out where the value found does not read as plain words, and the thing stands', () => {
    for (const value of ['q7'.repeat(8), null]) {
      expect(standingOf({ hits: [hit], rows: [row], blobOf, valueOf: () => value })).toEqual({ stand: [hit], read: [], stale: [], refused: [row] });
    }
  });

  it('rule (c): says in the line every row used, in full, however many, and what of the list is stale, refused or not whole', () => {
    expect(readWords({ read: [], stale: [], refused: [], faults: [] })).toBe('');
    expect(readWords({ read: [{ hit, row }], stale: [], refused: [], faults: [] })).toBe(
      `; 1 more thing found was read and is named no secret in ${KEYS_READ}, held to its file's blob: research/page.txt:7 (read by the lead, Dec 6, 2026, 3:18 AM MT: a sample of a saved page)`);
    const many = Array.from({ length: 12 }, (_, i) => ({ hit: { ...hit, line: i + 1 }, row: { ...row, line: i + 1 } }));
    const words = readWords({ read: many, stale: [], refused: [], faults: [] });
    expect(words).toContain(`; 12 more things found were read and are named no secret in ${KEYS_READ}, held to their files' blobs: `);
    for (const { hit: h } of many) expect(words).toContain(`research/page.txt:${h.line} (read by the lead, Dec 6, 2026, 3:18 AM MT: a sample of a saved page)`);
    expect(words).not.toContain('...');
    expect(readWords({ read: [], stale: [row], refused: [], faults: ['row 2 (blob)'] })).toBe(
      `; 1 row of ${KEYS_READ} names nothing found now (research/page.txt:7); 1 row of it is NOT WHOLE and takes nothing out: row 2 (blob)`);
    expect(readWords({ read: [], stale: [], refused: [row], faults: [] })).toBe(
      `; 1 row of ${KEYS_READ} is REFUSED and takes nothing out: what was found there does not read as plain words, and a thing with the shape of a live credential is never listed: it goes to the lead at once (research/page.txt:7)`);
    expect(readWords({ read: [], stale: [], refused: [], faults: ['row 1 (by: the reader of a row is the lead)'] })).toBe(
      `; 1 row of ${KEYS_READ} is NOT WHOLE and takes nothing out: row 1 (by: the reader of a row is the lead)`);
  });

  it('rule (b): a list with a row that is not whole is red, whatever was found and whatever the gate may ask', () => {
    const m = { limitOk: true, over: 0, hits: 0, present: 13000, absent: 53928, noRemote: false, listingFault: null as string | null, unsearched: 0, listFaults: 0 };
    expect(m15State(m)).toBe('PASS');
    expect(m15State({ ...m, listFaults: 1 })).toBe('FAIL');
    expect(m15State({ ...m, listFaults: 1, noRemote: true })).toBe('FAIL');
    expect(m15State({ ...m, listFaults: 1, absent: 0 })).toBe('FAIL');
  });

  it('keeps a list whose every row is whole and read by the lead, and neither the list nor its tool holds a thing the search finds', () => {
    const text = readFileSync(join(ROOT, KEYS_READ), 'utf8');
    const read = keysReadOf(text);
    expect(read.faults).toEqual([]);
    expect(read.rows.length).toBeGreaterThan(0);
    for (const r of read.rows) expect(r.by, `${r.path}:${r.line}`).toBe(KEYS_READER);
    expect(JSON.parse(text).read).toHaveLength(read.rows.length);
    for (const file of [KEYS_READ, 'tools/lib/gate-keys.mjs', 'tests/tools/gate-keys.test.ts']) expect(keysIn(readFileSync(join(ROOT, file), 'latin1'), null), file).toEqual([]);
  });
});

describe('a gate that was told not to ask the remote', () => {
  it('says in its last line, in capitals, that it is not a whole gate and why; a gate that may ask says nothing', () => {
    expect(notWholeWords({ noRemote: false })).toBe('');
    const words = notWholeWords({ noRemote: true });
    expect(words).toMatch(/^; NOT A WHOLE GATE: --no-remote was given, /);
    expect(words).toContain('M15');
    expect(words).toMatch(/NEVER A PHASE'S GATE$/);
  });
});
