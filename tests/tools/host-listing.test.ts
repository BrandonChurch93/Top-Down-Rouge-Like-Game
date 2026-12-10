// The gate's read of the host's listing of the tree, for M15 (tools/lib/host-listing.mjs; work/OWED.md O1179).
// WHY: on Dec 9, 2026, 10:04 PM MT a phase 0 gate of main 988badfc, asked of the remote for the first time
// since M15 searches the files not checked out, read M15 FAIL by one answer of the host that came cut ("the
// host's listing could not be read: unexpected end of JSON input"); the same call asked again a moment later
// answered whole (three of four tries by hand). One cut answer among the calls of a listing turned a gate red
// at its last line. Here the listing is read by a stand-in for the host written in this file: no call leaves
// the machine and nothing of git is asked.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { HOST_TRIES, againWords, listingOf } from '../../tools/lib/host-listing.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own (the
 * lead's rule of Dec 4, 1:22 AM MT). No test of this file rides the real loop; one reads a file of tools/.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const CUT = 'unexpected end of JSON input';

type Entry = { path: string, type: 'blob' | 'tree', sha: string, size?: number };
/** A host of this file: a root with one file and two folders, one of them too large to be listed whole. */
const TREES: Record<string, Entry[]> = {
  root: [{ path: 'a.txt', type: 'blob', sha: 'b1', size: 11 }, { path: 'small', type: 'tree', sha: 'small' }, { path: 'large', type: 'tree', sha: 'large' }],
  small: [{ path: 'b.txt', type: 'blob', sha: 'b2', size: 22 }, { path: 'in', type: 'tree', sha: 'in' }, { path: 'in/c.txt', type: 'blob', sha: 'b3', size: 33 }],
  large: [{ path: 'd.txt', type: 'blob', sha: 'b4', size: 44 }, { path: 'deep', type: 'tree', sha: 'deep' }],
  deep: [{ path: 'e.txt', type: 'blob', sha: 'b5', size: 55 }],
  in: [{ path: 'c.txt', type: 'blob', sha: 'b3', size: 33 }],
};
/** What the host says is too large to list whole in one answer. */
const TOO_LARGE = new Set(['root', 'large']);
const WHOLE = { 'a.txt': 11, 'small/b.txt': 22, 'small/in/c.txt': 33, 'large/d.txt': 44, 'large/deep/e.txt': 55 };

/** The host: `fails` says how many times the call of that name ("sha" or "sha?recursive") fails before it answers. */
function host(fails: Record<string, number> = {}) {
  const calls: string[] = [];
  const left = { ...fails };
  const api = (sha: string, recursive: boolean) => {
    const name = recursive ? `${sha}?recursive` : sha;
    calls.push(name);
    if ((left[name] ?? 0) > 0) { left[name]! -= 1; throw new Error(CUT); }
    if (recursive && TOO_LARGE.has(sha)) return { tree: TREES[sha]!.slice(0, 1), truncated: true };
    return { tree: recursive ? TREES[sha]! : TREES[sha]!.filter((e) => !e.path.includes('/')), truncated: false };
  };
  return { api, calls };
}

describe('the host\'s listing of the tree', () => {
  it('holds every file with its size where every answer comes whole, and says no call was asked again', () => {
    const h = host();
    const got = listingOf({ api: h.api, tree: 'root' });
    expect(Object.fromEntries(got.sizes)).toEqual(WHOLE);
    expect(got.again).toEqual([]);
    expect(got.calls).toBe(h.calls.length);
  });

  it('asks a call again when its answer comes cut, and the listing is whole', () => {
    const h = host({ 'root?recursive': 1, 'large?recursive': HOST_TRIES - 1 });
    const got = listingOf({ api: h.api, tree: 'root' });
    expect(Object.fromEntries(got.sizes)).toEqual(WHOLE);
    expect(got.again.map((a) => [a.call, a.tries])).toEqual([['root?recursive', 2], ['large?recursive', HOST_TRIES]]);
    expect(got.again.every((a) => a.fault === CUT)).toBe(true);
    expect(got.calls).toBe(h.calls.length);
  });

  it('gives up by name after the named count of tries: the call, the count and what the host said', () => {
    const h = host({ large: HOST_TRIES });
    expect(() => listingOf({ api: h.api, tree: 'root' })).toThrow(`the call large of the host's listing failed ${HOST_TRIES} times of ${HOST_TRIES}: ${CUT}`);
    expect(h.calls.filter((c) => c === 'large').length).toBe(HOST_TRIES);
  });

  // WHY (Dec 9, 2026, 11:02 PM MT, a phase 0 gate of cd349cf3): the whole answer of the root tree (16 MB, and
  // `truncated` whenever it does come) failed 3 times of 3, and M15 read FAIL with three tries; by hand at
  // 11:03 PM it was cut 2 times of 4. A tree whose whole answer does not come is listed by its folders, as a
  // tree the host calls too large is.
  it('lists a tree by its folders where its whole answer never comes, and says so', () => {
    const h = host({ 'root?recursive': HOST_TRIES });
    const got = listingOf({ api: h.api, tree: 'root' });
    expect(Object.fromEntries(got.sizes)).toEqual(WHOLE);
    expect(got.byFolder).toEqual([{ tree: 'root', fault: `the call root?recursive of the host's listing failed ${HOST_TRIES} times of ${HOST_TRIES}: ${CUT}` }]);
    expect(h.calls.filter((c) => c === 'root?recursive').length).toBe(HOST_TRIES);
    expect(got.calls).toBe(h.calls.length);
    expect(againWords(got)).toBe(`; 1 tree gave no whole answer in ${HOST_TRIES} tries and was listed folder by folder (root: "${CUT}")`);
  });

  it('lists a folder inside by its own folders where its whole answer never comes', () => {
    const h = host({ 'small?recursive': HOST_TRIES });
    const got = listingOf({ api: h.api, tree: 'root' });
    expect(Object.fromEntries(got.sizes)).toEqual(WHOLE);
    expect(got.byFolder.map((b) => b.tree)).toEqual(['small']);
    expect(h.calls).toContain('in?recursive');
  });

  it('says both what was asked again and what was listed by its folders', () => {
    const got = listingOf({ api: host({ 'root?recursive': HOST_TRIES, 'large?recursive': 1 }).api, tree: 'root' });
    expect(Object.fromEntries(got.sizes)).toEqual(WHOLE);
    expect(againWords(got)).toBe(`; 1 of its ${got.calls} calls answered only when asked again (large, whole: at try 2, after "${CUT}")` +
      `; 1 tree gave no whole answer in ${HOST_TRIES} tries and was listed folder by folder (root: "${CUT}")`);
  });

  it('takes an answer with no list of entries as a cut one', () => {
    let n = 0;
    const api = (sha: string, recursive: boolean) => { n += 1; return n === 1 ? ({} as any) : host().api(sha, recursive); };
    const got = listingOf({ api, tree: 'root' });
    expect(Object.fromEntries(got.sizes)).toEqual(WHOLE);
    expect(got.again.map((a) => [a.call, a.tries, a.fault])).toEqual([['root?recursive', 2, 'the answer holds no list of entries']]);
  });

  it('says in the gate\'s note which calls were asked again, and nothing where none was', () => {
    expect(againWords(listingOf({ api: host().api, tree: 'root' }))).toBe('');
    const got = listingOf({ api: host({ 'root?recursive': 1 }).api, tree: 'root' });
    expect(againWords(got)).toBe(`; 1 of its ${got.calls} calls answered only when asked again (root, whole: at try 2, after "${CUT}")`);
  });

  it('asks more than once, by a count that is named', () => {
    expect(Number.isInteger(HOST_TRIES) && HOST_TRIES > 1).toBe(true);
  });

  it('is the reader the gate\'s first minutes use, and the gate says a call that was asked again', () => {
    const gate = readFileSync(join(ROOT, 'tools/gate.mjs'), 'utf8');
    const reader = gate.slice(gate.indexOf('function remoteSizes()'), gate.indexOf('\n}\n', gate.indexOf('function remoteSizes()')));
    expect(reader).toContain('listingOf(');
    expect(gate).toContain('againWords(');
  });
});
