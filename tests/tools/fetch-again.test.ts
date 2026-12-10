// The gate's fetch by name, asked again (tools/lib/git-hold.mjs, fetchByName; work/OWED.md O2510, its part
// NOT DONE: "the fetch by name is still one call asked once").
//
// The gate's first minutes make a sparse clone hold, by the names of their blobs, what its steps read from the
// commit: the copy of M7, the marks' roots, the readers' rows and the text files M15 searches. Each was ONE
// call of `git fetch`, asked once: a call the remote cut left the blobs missing, and the line that reads them
// said FAIL hours later by the clone alone. The same night the host cut one answer of its listing (O2510), so
// the call is asked again, for what is still missing alone, the listing's own count of times
// (tools/lib/host-listing.mjs, HOST_TRIES), and what was asked again is said in the gate's note.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { holdUnheld } from '../../tools/lib/gate-keys.mjs';
import { askOrigin, entriesOf, fetchByName, holdBlobs, holdShas, missingOf } from '../../tools/lib/git-hold.mjs';
import { HOST_TRIES } from '../../tools/lib/host-listing.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule: at least 60,000 for a test that reads a carried file; none of this file rides the real
 * loop). Each test makes a small git clone of its own.
 */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** The files of the made remote: three texts nothing checks out, and one that is checked out. */
const FILES: Record<string, string> = {
  'docs/one.md': 'the first page\n',
  'docs/two.md': 'the second page\n',
  'docs/three.md': 'the third page\n',
  'README.md': 'checked out\n',
};
const DOCS = Object.keys(FILES).filter((path) => path.startsWith('docs/'));
/** What a cut call says, as git said it of a remote that hung up. */
const CUT = { status: 128, word: 'fatal: early EOF' };

let dir = '';
let origin = '';
const quiet = () => ({ ...process.env, GIT_NO_LAZY_FETCH: '1' });
const git = (cwd: string, ...words: string[]) => execFileSync('git', words, { cwd, encoding: 'utf8', env: quiet(), stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const holds = (clone: string, path: string) => spawnSync('git', ['cat-file', '-e', `HEAD:${path}`], { cwd: clone, env: quiet() }).status === 0;
/** The environment of the test's own preparing steps, which must fetch (tests/tools/git-hold.test.ts, `preparing`). */
function preparing(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env.GIT_NO_LAZY_FETCH;
  return env;
}
/** A clone of the made remote that holds no blob but README.md's. */
function clone(name: string) {
  const to = join(dir, name);
  execFileSync('git', ['clone', '--quiet', '--filter=blob:none', '--no-checkout', `file://${origin}`, to], { env: preparing(), stdio: 'ignore' });
  git(to, 'config', 'gc.auto', '0');
  git(to, 'sparse-checkout', 'set', '--no-cone', '/README.md');
  execFileSync('git', ['checkout', '--quiet'], { cwd: to, env: preparing(), stdio: 'ignore' });
  return to;
}
/** The blobs of the three texts, by name. */
const blobs = (c: string) => entriesOf(c, 'HEAD', ['docs']).entries.map((e: { sha: string }) => e.sha);
/**
 * A remote that cuts its first `cuts` calls and answers the rest, with every call it was asked kept.
 * A cut call fetches nothing, or the first `partly` blobs it was asked for where that is given.
 */
function remote(cuts: number, partly = 0) {
  const asked: string[][] = [];
  const ask = (root: string, shas: string[]) => {
    asked.push([...shas]);
    if (asked.length > cuts) return askOrigin(root, shas);
    if (partly > 0) askOrigin(root, shas.slice(0, partly));
    return CUT;
  };
  return { ask, asked };
}

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'dk-fetch-again-'));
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

describe('the fetch by name, asked again where the remote cut the call', () => {
  it('asks once where the first call brings every blob, and says nothing of asking again', () => {
    const c = clone('once');
    const r = remote(0);
    const got = fetchByName({ root: c, shas: blobs(c), ask: r.ask });
    expect([got.missing, got.fetched, got.calls, got.again, got.fault]).toEqual([[], DOCS.length, 1, '', null]);
    expect(r.asked.length).toBe(1);
  });

  it('asks again where the first call was cut, and says at which try it came and what the cut one said', () => {
    const c = clone('cut');
    const r = remote(1);
    const got = fetchByName({ root: c, shas: blobs(c), ask: r.ask });
    expect([got.missing, got.fetched, got.calls, got.fault]).toEqual([[], DOCS.length, 2, null]);
    for (const path of DOCS) expect(holds(c, path)).toBe(true);
    expect(got.again).toContain('asked 2 times');
    expect(got.again).toContain(`git fetch exit code ${CUT.status}: ${CUT.word}`);
  });

  it('asks the second time for what is still missing alone', () => {
    const c = clone('partly');
    const shas = blobs(c);
    const r = remote(1, 1);
    const got = fetchByName({ root: c, shas, ask: r.ask });
    expect([got.missing, got.fetched, got.calls]).toEqual([[], shas.length, 2]);
    expect(r.asked[0]).toEqual(shas);
    expect(r.asked[1]).toEqual(shas.slice(1));
  });

  it('gives up by name after the listing\'s own count of tries, with the last call\'s word', () => {
    const c = clone('never');
    const shas = blobs(c);
    const r = remote(HOST_TRIES);
    const got = fetchByName({ root: c, shas, ask: r.ask });
    expect([got.missing, got.fetched, got.calls, got.fault]).toEqual([shas, 0, HOST_TRIES, null]);
    expect(r.asked.length).toBe(HOST_TRIES);
    expect(got.said).toBe(`git fetch exit code ${CUT.status}: ${CUT.word}; asked ${HOST_TRIES} times`);
  });

  it('asks once where one try is asked for, as it did before', () => {
    const c = clone('one-try');
    const r = remote(1);
    const got = fetchByName({ root: c, shas: blobs(c), tries: 1, ask: r.ask });
    expect([got.missing.length, got.fetched, got.calls]).toEqual([DOCS.length, 0, 1]);
    expect(got.said).toBe(`git fetch exit code ${CUT.status}: ${CUT.word}`);
  });

  it('asks the remote itself where no call is handed in', () => {
    const c = clone('real');
    const got = fetchByName({ root: c, shas: blobs(c) });
    expect([got.missing, got.fetched, got.calls, got.again]).toEqual([[], DOCS.length, 1, '']);
    expect(missingOf(c, blobs(c)).missing).toEqual([]);
  });
});

describe('the three holds of the gate\'s first minutes ride the fetch that asks again', () => {
  it('holdBlobs: a cut first call costs no fault, and the hold says it asked again', () => {
    const c = clone('paths');
    const held = holdBlobs({ root: c, paths: ['docs'], ask: remote(1).ask });
    expect([held.fault, held.missing, held.fetched]).toEqual([null, DOCS.length, DOCS.length]);
    expect(held.again).toContain('asked 2 times');
    const whole = holdBlobs({ root: c, paths: ['docs'] });
    expect([whole.fault, whole.missing, whole.again]).toEqual([null, 0, '']);
  });

  it('holdBlobs: a remote that cuts every call is a fault that says how often it was asked', () => {
    const c = clone('paths-never');
    const held = holdBlobs({ root: c, paths: ['docs'], ask: remote(HOST_TRIES).ask });
    expect(held.fault).toContain(`${DOCS.length} of ${DOCS.length} blobs of 1 named path are not in this clone and could not be fetched by name (git fetch exit code ${CUT.status}: ${CUT.word}; asked ${HOST_TRIES} times); ${DOCS.length} still missing, the first is `);
    expect(held.fetched).toBe(0);
  });

  it('holdShas: a cut first call costs no fault, and the hold says it asked again', () => {
    const c = clone('names');
    const held = holdShas({ root: c, shas: blobs(c), ask: remote(1).ask });
    expect([held.fault, held.missing, held.fetched]).toEqual([null, DOCS.length, DOCS.length]);
    expect(held.again).toContain('asked 2 times');
  });

  it('holdUnheld (M15\'s text files): a cut first call costs no fault, and the hold says it asked again', () => {
    const c = clone('keys');
    const entries = entriesOf(c, 'HEAD', ['docs']).entries;
    const sizes = new Map<string, number>(DOCS.map((path) => [path, FILES[path].length]));
    const held = holdUnheld({ root: c, entries, checkedOut: () => false, sizes, ask: remote(1).ask });
    expect([held.fault, held.asked, held.missing, held.fetched]).toEqual([null, DOCS.length, DOCS.length, DOCS.length]);
    expect(held.again).toContain('asked 2 times');
  });
});
