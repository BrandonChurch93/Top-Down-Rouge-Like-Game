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

// ---- The list of what the gate's steps read from git by name, and the check of the list by git's own trace.
//
// The case (Dec 5, 2026, 4:05 AM MT, the rehearsal of the gate on main 739c642a in a clone that fetches
// nothing by the way): M3 read FAIL by the clone alone, because pipeline/lib/build.mjs reads a file of the
// planning record that the clone did not check out by `git show <the plan's commit>:<file>`, and no list of
// the gate held that blob. The lead's row of 4:14 AM MT: "the list names every blob a gate line reads by git
// show; say ... how the list is made so that the next such blob is found by the tool and not by a red."
//
// How the list is made. No path of it is typed here: each row takes its paths from the file its reader
// takes them from, so a path a reader adds is on the list with the same commit:
//   M3      the data's build and its tests read a source the clone lacks at the plan's commit: the sources
//           are the keys of `sources` of the data's manifest, which the build itself writes;
//   M3      the plan's check scripts, which the data's first tests run, read a picture the clone lacks from
//           HEAD: the paths are the ones each script names in its own text (pathsNamedIn), those the commit
//           holds (found by the trace below on Dec 5, 2026, 4:38 AM MT: thirteen pictures, on no list);
//   M2      the register of parts reads four files from HEAD: the names are the register's own constants;
//   LEVELS, HELD   the gate reads the riders' committed tables from HEAD: the names are the gate's own;
//   M7, MARKS      as before (the copy of the plan's check; the ledger and the pictures' roots).
// And the list is checked by every gate: the gate's steps run with git's own trace on (GIT_TRACE2_EVENT),
// and at its end the gate reads which blobs `git show` and `git cat-file` were asked for by name, and names,
// in a note of its own, each one that no row of the list held and that is not a file the clone checked out.
// In a clone that fetches by the way such a read is green and is named; the next gate's list then holds it.

/**
 * The rows of the list: who reads, at which commit, which paths. A row whose paths could not be read carries
 * the fault, and the others stand.
 * @param {{ planCommit: string | null, sources: Record<string, { atPlanCommit?: boolean }> | null, parts: Record<string, unknown> | null, tables: { LEVELS: string, HELD: string }, checks: { file: string, text: string }[] | null }} m
 *   sources: `sources` of the data's manifest; parts: what pipeline/parts.mjs exports; tables: the riders'
 *   committed tables; checks: the plan's check scripts, each with its text
 * @returns {{ step: string, reader: string, rev: string, paths: string[], named?: boolean, fault?: string }[]}
 *   named: the paths are what a text names, and one that is no file of the commit is no fault
 */
export function gitReadList(m) {
  const out = [];
  {
    const reader = 'npm run data: pipeline/lib/build.mjs and pipeline/tests/helpers.mjs, by git show of the plan\'s commit';
    const fault = !m.planCommit ? 'the config names no commit of the plan (plan.commit)' : !m.sources || typeof m.sources !== 'object' ? 'the data\'s manifest has no `sources`' : null;
    out.push({ step: 'M3', reader, rev: m.planCommit ?? 'HEAD', paths: fault ? [] : Object.keys(m.sources ?? {}).filter((p) => m.sources?.[p]?.atPlanCommit === true), ...(fault ? { fault } : {}) });
  }
  {
    const reader = 'npm run data: the plan\'s check scripts, by git show of HEAD of a file each names by its path';
    const fault = !m.checks || m.checks.length === 0 ? 'the plan\'s check scripts could not be read for the paths they name' : null;
    out.push({ step: 'M3', reader, rev: 'HEAD', paths: [...new Set((m.checks ?? []).flatMap((c) => pathsNamedIn(c.text)))], named: true, ...(fault ? { fault } : {}) });
  }
  {
    const reader = 'npm run parts -- --check: pipeline/parts.mjs, by git show of HEAD';
    const names = ['METHOD_FILE', 'KIT_PARTS_FILE', 'STAND_INS_FILE', 'SCENE_STAND_INS_FILE'];
    const none = names.filter((n) => typeof m.parts?.[n] !== 'string');
    const fault = !m.parts ? 'pipeline/parts.mjs could not be read for the names of the files it reads' : none.length ? `pipeline/parts.mjs does not export ${none.join(', ')}` : null;
    out.push({ step: 'M2', reader, rev: 'HEAD', paths: names.map((n) => m.parts?.[n]).filter((p) => typeof p === 'string'), ...(fault ? { fault } : {}) });
  }
  out.push({ step: 'LEVELS', reader: 'tools/gate.mjs, by git show of HEAD', rev: 'HEAD', paths: [m.tables.LEVELS] });
  out.push({ step: 'HELD', reader: 'tools/gate.mjs, by git cat-file of HEAD', rev: 'HEAD', paths: [m.tables.HELD] });
  return out;
}

/**
 * The files a text names by a path of the repo: every quoted string that reads as a path from the repo's
 * root to a file with an ending, past the heads `{REPO}/` and `git:HEAD:` the plan's check scripts write.
 * What it gives is what a text names: whether the commit holds such a file is asked of the commit.
 * @param {string} text @returns {string[]}
 */
export function pathsNamedIn(text) {
  const out = new Set();
  for (const m of String(text ?? '').matchAll(/(["'])((?:(?!\1)[^\n\\])*)\1/g)) {
    const path = m[2].replace(/^\{REPO\}\//, '').replace(/^git:HEAD:/, '');
    if (!path.includes('/') || /^[./]/.test(path) || path.includes('://') || /[{}]/.test(path) || !/\.[A-Za-z0-9]{1,5}$/.test(path)) continue;
    out.add(path);
  }
  return [...out];
}

/** The calls of git, other than show and cat-file, that can read a blob the clone lacks: counted by name. */
const CAN_READ_A_BLOB = ['diff', 'grep', 'archive', 'blame', 'checkout', 'restore', 'merge', 'cherry-pick', 'stash', 'apply', 'format-patch', 'difftool'];
/** The options of git itself that take their value as the next word. */
const TAKES_A_WORD = ['-c', '-C', '--git-dir', '--work-tree', '--namespace', '--exec-path', '--super-prefix', '--config-env'];
const KINDS_OF_OBJECT = ['blob', 'tree', 'commit', 'tag'];

/**
 * The calls of git a run made, from git's own trace (GIT_TRACE2_EVENT: a line of JSON an event; a call's
 * first event is `start`, with its words). The objects `git show` and `git cat-file` were asked for by name
 * are read; a call that gives its objects by stdin is counted; so is a call that can read a blob by the way.
 * @param {string} text
 * Where git wrote who called it (`cmd_ancestry`, on Linux), a read carries the nearest caller that is not a
 * shell or node itself: the step's own words, as `npm run data`.
 * @returns {{ calls: number, reads: { sub: string, object: string, by?: string }[], byStdin: number, others: Record<string, number> }}
 */
export function tracedReads(text) {
  const out = { calls: 0, reads: /** @type {{ sub: string, object: string, by?: string }[]} */ ([]), byStdin: 0, others: /** @type {Record<string, number>} */ ({}) };
  /** @type {Map<string, { sub: string, object: string, by?: string }[]>} */
  const bySid = new Map();
  for (const line of String(text ?? '').split('\n')) {
    if (!line.includes('"start"') && !line.includes('"cmd_ancestry"')) continue;
    let e;
    try { e = JSON.parse(line); } catch { continue; }
    if (e?.event === 'cmd_ancestry' && Array.isArray(e.ancestry)) {
      const by = e.ancestry.map(String).find((a) => !['git', 'node', 'sh', 'bash', 'dash', 'python3', 'python'].includes(a));
      if (by) for (const r of bySid.get(e.sid) ?? []) r.by = by;
      continue;
    }
    if (e?.event !== 'start' || !Array.isArray(e.argv)) continue;
    out.calls += 1;
    let i = 1;
    while (i < e.argv.length && String(e.argv[i]).startsWith('-')) i += TAKES_A_WORD.includes(e.argv[i]) ? 2 : 1;
    const sub = e.argv[i];
    const rest = e.argv.slice(i + 1).map(String);
    if (sub === 'show' || sub === 'cat-file') {
      if (sub === 'cat-file' && rest.some((w) => w.startsWith('--batch'))) { out.byStdin += 1; continue; }
      const end = rest.indexOf('--');
      const words = (end < 0 ? rest : rest.slice(0, end)).filter((w) => !w.startsWith('-'));
      // `git cat-file <kind> <object>`: the kind is no object.
      const objects = sub === 'cat-file' && words.length > 1 && KINDS_OF_OBJECT.includes(words[0]) ? words.slice(1) : words;
      for (const object of objects) { const r = { sub, object }; out.reads.push(r); bySid.set(e.sid, [...(bySid.get(e.sid) ?? []), r]); }
    } else if (CAN_READ_A_BLOB.includes(sub)) out.others[sub] = (out.others[sub] ?? 0) + 1;
  }
  return out;
}

/**
 * The reads of a trace that no row of the list held: a blob asked for by name, not held in the gate's first
 * minutes and not a file this clone checked out. Each is named once, with how often it was asked for.
 * @param {{ reads: { sub: string, object: string, by?: string }[], shaOf: (object: string) => string | null, held: Set<string>, checkedOut: (sha: string, object: string) => boolean, isBlob: (sha: string) => boolean | null }} m
 *   shaOf: the object's name in git, null where there is none; held: the blobs the first minutes held;
 *   isBlob: null where the clone does not hold the object at all
 * @returns {{ object: string, sha: string, sub: string, calls: number, missing: boolean, by?: string }[]}
 */
export function offTheList(m) {
  /** @type {Map<string, { object: string, sha: string, sub: string, calls: number, missing: boolean, by?: string }>} */
  const off = new Map();
  /** @type {Map<string, string | null>} */
  const known = new Map();
  for (const r of m.reads) {
    if (!known.has(r.object)) known.set(r.object, m.shaOf(r.object));
    const sha = known.get(r.object);
    if (!sha || m.held.has(sha)) continue;
    const seen = off.get(r.object);
    if (seen) { seen.calls += 1; continue; }
    if (m.checkedOut(sha, r.object)) continue;
    const blob = m.isBlob(sha);
    if (blob === false) continue;
    off.set(r.object, { object: r.object, sha, sub: r.sub, calls: 1, missing: blob === null, ...(r.by ? { by: r.by } : {}) });
  }
  return [...off.values()];
}
