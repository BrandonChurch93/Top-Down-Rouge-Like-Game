// What the gate reads from git, in a clone that holds no blob it did not check out.
//
// A sparse, blobless clone holds every commit and every tree and only the blobs of the files it checked out.
// Git fetches a blob it lacks when a command reads it, and some commands then ask for far more than they
// read: `git archive HEAD <five paths>` asked the remote for every blob of the tree (36,062 blobs, 7,066 MB,
// Dec 5, 2026, 12:59 AM MT, on the gate of d45fe8dc). And a gate of five hours cannot count on the remote in
// its fifth hour (the same night, 12:46 AM MT: every call answered 407).
//
// So what is read from git is read in three steps, each of which fetches nothing by the way
// (GIT_NO_LAZY_FETCH=1):
//   1. the blobs of the named paths are listed from the commit's trees (`git ls-tree -r`);
//   2. the clone is asked which of them it lacks (`git cat-file --batch-check`);
//   3. those alone are fetched, by the names of the blobs, in one call (`git fetch origin --stdin`).
// A copy is then laid from what the clone holds (`git cat-file --batch`), with no call to the remote.
// (The lead's rule of Dec 4, 2026, 8:57 PM MT, and ruling of Dec 5, 2026, 1:06 AM MT, (a): "the named paths
// alone, no lazy fetch".)
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The words of the one call that fetches blobs by name: no tag, no FETCH_HEAD, no "have" lines, no gc. */
export const FETCH_BY_NAME = ['-c', 'gc.auto=0', '-c', 'fetch.negotiationAlgorithm=noop', 'fetch', 'origin', '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no', '--filter=blob:none', '--stdin'];

const BUFFER = 1024 * 1024 * 1024;
const quiet = () => ({ ...process.env, GIT_NO_LAZY_FETCH: '1' });
const lastLine = (text) => String(text ?? '').trim().split('\n').pop()?.slice(0, 200) ?? '';
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * The blobs of the named paths of a commit, from its trees: no blob is read.
 * @param {string} root the clone @param {string} rev @param {string[]} paths
 * @returns {{ entries: { mode: string, sha: string, path: string }[], fault: string | null }}
 */
export function entriesOf(root, rev, paths) {
  const r = spawnSync('git', ['ls-tree', '-r', '-z', rev, '--', ...paths], { cwd: root, maxBuffer: BUFFER, env: quiet() });
  if (r.status !== 0) return { entries: [], fault: `git ls-tree ${rev} of ${count(paths.length, 'named path')} exit code ${r.status ?? 'none'} (${lastLine(r.stderr) || r.error?.message || 'no word'})` };
  const entries = [];
  for (const line of r.stdout.toString('utf8').split('\0')) {
    const m = /^(\d+) (\w+) ([0-9a-f]+)\t(.+)$/s.exec(line);
    if (m && m[2] === 'blob') entries.push({ mode: m[1], sha: m[3], path: m[4] });
  }
  const none = paths.filter((p) => !entries.some((e) => e.path === p || e.path.startsWith(`${p.replace(/\/$/, '')}/`)));
  return { entries, fault: none.length ? `${none.join(', ')} ${none.length === 1 ? 'is' : 'are'} not in the commit` : null };
}

/**
 * Which of these blobs the clone lacks, asked without fetching.
 * @param {string} root @param {string[]} shas
 * @returns {{ missing: string[], fault: string | null }}
 */
export function missingOf(root, shas) {
  const asked = [...new Set(shas)];
  if (asked.length === 0) return { missing: [], fault: null };
  const r = spawnSync('git', ['cat-file', '--batch-check'], { cwd: root, input: `${asked.join('\n')}\n`, maxBuffer: BUFFER, env: quiet() });
  if (r.status !== 0) return { missing: asked, fault: `git cat-file --batch-check exit code ${r.status ?? 'none'} (${lastLine(r.stderr) || r.error?.message || 'no word'})` };
  const missing = r.stdout.toString('utf8').split('\n').map((l) => /^([0-9a-f]+) missing$/.exec(l)?.[1]).filter(Boolean);
  return { missing: /** @type {string[]} */ (missing), fault: null };
}

/**
 * The clone is made to hold the blobs of the named paths of a commit: those it lacks are fetched by name, in
 * one call, and no other blob of the tree is asked for.
 * @param {{ root: string, rev?: string, paths: string[], only?: ((path: string) => boolean) | null, fetch?: boolean }} m
 *   only: which of the listed files are wanted (a file that is checked out need not be held); fetch false:
 *   nothing is asked of the remote, and what is missing is said.
 * @returns {{ entries: { mode: string, sha: string, path: string }[], asked: number, missing: number, fetched: number, fault: string | null }}
 */
export function holdBlobs({ root, rev = 'HEAD', paths, only = null, fetch = true }) {
  const listed = entriesOf(root, rev, paths);
  const entries = only ? listed.entries.filter((e) => only(e.path)) : listed.entries;
  const asked = new Set(entries.map((e) => e.sha)).size;
  const out = { entries, asked, missing: 0, fetched: 0, fault: listed.fault };
  if (listed.fault !== null && listed.entries.length === 0) return out;
  const before = missingOf(root, entries.map((e) => e.sha));
  if (before.fault !== null) return { ...out, fault: before.fault };
  out.missing = before.missing.length;
  if (before.missing.length === 0) return out;
  const of = `${before.missing.length} of ${count(asked, 'blob')} of ${count(paths.length, 'named path')} are not in this clone`;
  if (!fetch) return { ...out, fault: `${of} (nothing was fetched: the first is ${before.missing[0]})` };
  const got = spawnSync('git', FETCH_BY_NAME, { cwd: root, input: `${before.missing.join('\n')}\n`, maxBuffer: BUFFER, env: quiet() });
  const after = missingOf(root, before.missing);
  out.fetched = before.missing.length - after.missing.length;
  if (after.fault !== null || after.missing.length) {
    return { ...out, fault: `${of} and could not be fetched by name (git fetch exit code ${got.status ?? 'none'}: ${lastLine(got.stderr) || got.error?.message || 'no word'}); ${after.missing.length} still missing, the first is ${after.missing[0] ?? 'not said'}` };
  }
  return out;
}

/**
 * A copy of the listed files, laid under a folder from what the clone holds: nothing is fetched.
 * @param {{ root: string, entries: { mode: string, sha: string, path: string }[], copy: string }} m
 * @returns {{ files: number, bytes: number, fault: string | null }}
 */
export function layBlobs({ root, entries, copy }) {
  const lacks = missingOf(root, entries.map((e) => e.sha));
  if (lacks.fault !== null) return { files: 0, bytes: 0, fault: lacks.fault };
  if (lacks.missing.length) return { files: 0, bytes: 0, fault: `${count(lacks.missing.length, 'blob')} of the ${count(entries.length, 'file')} to lay ${lacks.missing.length === 1 ? 'is' : 'are'} not in this clone (the first is ${lacks.missing[0]})` };
  if (entries.length === 0) return { files: 0, bytes: 0, fault: null };
  const r = spawnSync('git', ['cat-file', '--batch'], { cwd: root, input: `${entries.map((e) => e.sha).join('\n')}\n`, maxBuffer: BUFFER, env: quiet() });
  if (r.status !== 0) return { files: 0, bytes: 0, fault: `git cat-file --batch exit code ${r.status ?? 'none'} (${lastLine(r.stderr) || r.error?.message || 'no word'})` };
  /** @type {Buffer} */
  const all = r.stdout;
  let at = 0;
  let bytes = 0;
  for (const e of entries) {
    const end = all.indexOf(0x0a, at);
    const head = /^([0-9a-f]+) blob (\d+)$/.exec(all.subarray(at, end).toString('utf8'));
    if (end < 0 || !head || head[1] !== e.sha) return { files: 0, bytes: 0, fault: `git cat-file --batch did not give ${e.path} (${e.sha}) in its turn` };
    const size = Number(head[2]);
    const body = all.subarray(end + 1, end + 1 + size);
    const file = join(copy, e.path);
    mkdirSync(dirname(file), { recursive: true });
    if (e.mode === '120000') symlinkSync(body.toString('utf8'), file);
    else {
      writeFileSync(file, body);
      if (e.mode === '100755') chmodSync(file, 0o755);
    }
    bytes += size;
    at = end + 1 + size + 1;
  }
  return { files: entries.length, bytes, fault: null };
}
