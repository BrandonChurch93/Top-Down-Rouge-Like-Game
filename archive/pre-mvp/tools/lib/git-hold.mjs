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
//   3. those alone are fetched, by the names of the blobs, in one call (`git fetch origin --stdin`), asked
//      again for what is still missing where the remote cut it (fetchByName).
// A copy is then laid from what the clone holds (`git cat-file --batch`), with no call to the remote.
// (The lead's rule of Dec 4, 2026, 8:57 PM MT, and ruling of Dec 5, 2026, 1:06 AM MT, (a): "the named paths
// alone, no lazy fetch".)
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { HOST_TRIES } from './host-listing.mjs';

/** The words of the one call that fetches blobs by name: no tag, no FETCH_HEAD, no "have" lines, no gc. */
export const FETCH_BY_NAME = ['-c', 'gc.auto=0', '-c', 'fetch.negotiationAlgorithm=noop', 'fetch', 'origin', '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no', '--filter=blob:none', '--stdin'];

const BUFFER = 1024 * 1024 * 1024;
const quiet = () => ({ ...process.env, GIT_NO_LAZY_FETCH: '1' });
const lastLine = (text) => String(text ?? '').trim().split('\n').pop()?.slice(0, 200) ?? '';
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * One call of the remote for blobs by their names: `git fetch` with the words above, the names on its input.
 * @param {string} root the clone
 * @param {string[]} shas the blobs asked for
 * @returns {{ status: number | null, word: string }} git's exit code and the last line it said
 */
export function askOrigin(root, shas) {
  const got = spawnSync('git', FETCH_BY_NAME, { cwd: root, input: `${shas.join('\n')}\n`, maxBuffer: BUFFER, env: quiet() });
  return { status: got.status, word: lastLine(got.stderr) || got.error?.message || 'no word' };
}

/**
 * The blobs a clone lacks, fetched by name, and the call asked again for what is still missing alone.
 *
 * WHY (work/OWED.md O2510): each hold of the gate's first minutes was one call asked once, and a call the
 * remote cut left its blobs missing: the line that reads them said FAIL hours later by the clone alone. On
 * Dec 9, 2026, 10:04 PM MT the host cut one answer of its listing and answered whole a moment later, so a
 * call that leaves a blob missing is asked again.
 * PICK (kit/07-QUALITY-BAR.md l.47, M15: "No key or password is tracked"; no line of the plan says how often a
 * remote that cuts a call is asked again). The listing's own count (tools/lib/host-listing.mjs, HOST_TRIES),
 * no wait between the tries, and no telling apart of a cut call from a blob the remote does not hold: both
 * are asked again. To undo: `tries: 1`, and a cut call is a fault at once, as it was.
 * @param {{ root: string, shas: string[], tries?: number, ask?: typeof askOrigin }} m
 *   shas: the blobs the clone lacks; ask: one call of the remote (the tests hand in a remote of their own)
 * @returns {{ missing: string[], fetched: number, calls: number, said: string, again: string, fault: string | null }}
 *   missing: what the clone still lacks after the last call; calls: how many were made; said: the last call's
 *   exit code and word, with the count where it was asked more than once; again: the words of the gate's note
 *   where a later call brought what an earlier one did not, else empty; fault: where the clone could not be
 *   asked what it holds
 */
export function fetchByName({ root, shas, tries = HOST_TRIES, ask = askOrigin }) {
  let missing = [...shas];
  let calls = 0;
  let first = '';
  let last = '';
  while (missing.length && calls < tries) {
    const got = ask(root, missing);
    calls += 1;
    last = `git fetch exit code ${got.status ?? 'none'}: ${got.word}`;
    if (calls === 1) first = last;
    const after = missingOf(root, missing);
    if (after.fault !== null) return { missing, fetched: shas.length - missing.length, calls, said: last, again: '', fault: after.fault };
    missing = after.missing;
  }
  const fetched = shas.length - missing.length;
  const said = calls > 1 ? `${last}; asked ${calls} times` : last;
  const again = calls > 1 && missing.length === 0 ? ` (asked ${calls} times: the first call said "${first}")` : '';
  return { missing, fetched, calls, said, again, fault: null };
}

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
 * one call that is asked again where it leaves a blob missing (fetchByName), and no other blob of the tree is
 * asked for.
 * @param {{ root: string, rev?: string, paths: string[], only?: ((path: string) => boolean) | null, fetch?: boolean, ask?: typeof askOrigin }} m
 *   only: which of the listed files are wanted (a file that is checked out need not be held); fetch false:
 *   nothing is asked of the remote, and what is missing is said; ask: one call of the remote (the tests')
 * @returns {{ entries: { mode: string, sha: string, path: string }[], asked: number, missing: number, fetched: number, again: string, fault: string | null }}
 *   again: the words of the gate's note where the call was asked again and then brought every blob, else empty
 */
export function holdBlobs({ root, rev = 'HEAD', paths, only = null, fetch = true, ask = askOrigin }) {
  const listed = entriesOf(root, rev, paths);
  const entries = only ? listed.entries.filter((e) => only(e.path)) : listed.entries;
  const asked = new Set(entries.map((e) => e.sha)).size;
  const out = { entries, asked, missing: 0, fetched: 0, again: '', fault: listed.fault };
  if (listed.fault !== null && listed.entries.length === 0) return out;
  const before = missingOf(root, entries.map((e) => e.sha));
  if (before.fault !== null) return { ...out, fault: before.fault };
  out.missing = before.missing.length;
  if (before.missing.length === 0) return out;
  const of = `${before.missing.length} of ${count(asked, 'blob')} of ${count(paths.length, 'named path')} are not in this clone`;
  if (!fetch) return { ...out, fault: `${of} (nothing was fetched: the first is ${before.missing[0]})` };
  const got = fetchByName({ root, shas: before.missing, ask });
  out.fetched = got.fetched;
  out.again = got.again;
  if (got.fault !== null || got.missing.length) {
    return { ...out, fault: `${of} and could not be fetched by name (${got.said}); ${got.missing.length} still missing, the first is ${got.missing[0] ?? 'not said'}` };
  }
  return out;
}

/**
 * The clone is made to hold blobs named by their own names (a reader that asks `git cat-file blob <name>` for
 * a text as an older commit held it names no path): those it lacks are fetched by name, in one call that is
 * asked again where it leaves a blob missing (fetchByName).
 * @param {{ root: string, shas: string[], fetch?: boolean, ask?: typeof askOrigin }} m fetch false: nothing is asked of the remote
 * @returns {{ entries: { mode: string, sha: string, path: string }[], asked: number, missing: number, fetched: number, again: string, fault: string | null }}
 *   entries: a blob a line, its `path` the blob's name, so that a row of blobs is said as a row of paths is
 */
export function holdShas({ root, shas, fetch = true, ask = askOrigin }) {
  const asked = [...new Set(shas)];
  const out = { entries: asked.map((sha) => ({ mode: '', sha, path: `blob ${sha}` })), asked: asked.length, missing: 0, fetched: 0, again: '', fault: /** @type {string | null} */ (null) };
  const before = missingOf(root, asked);
  if (before.fault !== null) return { ...out, fault: before.fault };
  out.missing = before.missing.length;
  if (before.missing.length === 0) return out;
  const of = `${before.missing.length} of ${count(asked.length, 'blob')} named by their own names are not in this clone`;
  if (!fetch) return { ...out, fault: `${of} (nothing was fetched: the first is ${before.missing[0]})` };
  const got = fetchByName({ root, shas: before.missing, ask });
  out.fetched = got.fetched;
  out.again = got.again;
  if (got.fault !== null || got.missing.length) {
    return { ...out, fault: `${of} and could not be fetched by name (${got.said}); ${got.missing.length} still missing, the first is ${got.missing[0] ?? 'not said'}` };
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
//   M1      a test of npm test reads from the commit what its clone did not write out (the walk below found
//           them, Dec 5, 2026): the planning's index of the items, by the path the items' recipe names
//           (`index.path`); the compose tool's text, by the blob each ramp's row of the kit names
//           (`gloss_from.blob`); the planning's layouts, the folder the carrier of screens names (SOURCE).
// And the list is checked by every gate: the gate's steps run with git's own trace on (GIT_TRACE2_EVENT),
// and at its end the gate reads which blobs `git show` and `git cat-file` were asked for by name, and names,
// in a note of its own, each one that no row of the list held and that is not a file the clone checked out.
// In a clone that fetches by the way such a read is green and is named; the next gate's list then holds it.

/**
 * The rows of the list: who reads, at which commit, which paths. A row whose paths could not be read carries
 * the fault, and the others stand.
 * @param {{ planCommit: string | null, sources: Record<string, { atPlanCommit?: boolean }> | null, parts: Record<string, unknown> | null, tables: { LEVELS: string, HELD: string }, checks: { file: string, text: string }[] | null, tests?: { itemsIndex: string | null, rampBlobs: string[] | null, layouts: string | null, mutations?: string[] | null } }} m
 *   sources: `sources` of the data's manifest; parts: what pipeline/parts.mjs exports; tables: the riders'
 *   committed tables; checks: the plan's check scripts, each with its text; tests: what the readers of
 *   npm test name (the path of the planning's index in the items' recipe, the blobs the kit's ramps name, the
 *   folder of the planning's layouts), and a fourth (`mutations`: the paths of the planning the mutation
 *   pictures' script names), each null where its file could not be read; left out, no row of M1
 * @returns {{ key: string, step: string, reader: string, rev: string, paths: string[], blobs?: string[], named?: boolean, fault?: string }[]}
 *   key: the row's name in the register of readers (GIT_READERS); named: the paths are what a text names, and
 *   one that is no file of the commit is no fault; blobs: the row holds blobs by their own names, and no path
 */
export function gitReadList(m) {
  const out = [];
  {
    const reader = 'npm run data: pipeline/lib/build.mjs and pipeline/tests/helpers.mjs, by git show of the plan\'s commit';
    const fault = !m.planCommit ? 'the config names no commit of the plan (plan.commit)' : !m.sources || typeof m.sources !== 'object' ? 'the data\'s manifest has no `sources`' : null;
    out.push({ key: 'sources', step: 'M3', reader, rev: m.planCommit ?? 'HEAD', paths: fault ? [] : Object.keys(m.sources ?? {}).filter((p) => m.sources?.[p]?.atPlanCommit === true), ...(fault ? { fault } : {}) });
  }
  {
    const reader = 'npm run data: the plan\'s check scripts, by git show of HEAD of a file each names by its path';
    const fault = !m.checks || m.checks.length === 0 ? 'the plan\'s check scripts could not be read for the paths they name' : null;
    out.push({ key: 'checks', step: 'M3', reader, rev: 'HEAD', paths: [...new Set((m.checks ?? []).flatMap((c) => pathsNamedIn(c.text)))], named: true, ...(fault ? { fault } : {}) });
  }
  {
    const reader = 'npm run parts -- --check: pipeline/parts.mjs, by git show of HEAD';
    const names = ['METHOD_FILE', 'KIT_PARTS_FILE', 'STAND_INS_FILE', 'SCENE_STAND_INS_FILE'];
    const none = names.filter((n) => typeof m.parts?.[n] !== 'string');
    const fault = !m.parts ? 'pipeline/parts.mjs could not be read for the names of the files it reads' : none.length ? `pipeline/parts.mjs does not export ${none.join(', ')}` : null;
    out.push({ key: 'parts', step: 'M2', reader, rev: 'HEAD', paths: names.map((n) => m.parts?.[n]).filter((p) => typeof p === 'string'), ...(fault ? { fault } : {}) });
  }
  out.push({ key: 'levels', step: 'LEVELS', reader: 'tools/gate.mjs, by git show of HEAD', rev: 'HEAD', paths: [m.tables.LEVELS] });
  out.push({ key: 'held', step: 'HELD', reader: 'tools/gate.mjs, by git cat-file of HEAD', rev: 'HEAD', paths: [m.tables.HELD] });
  if (m.tests) {
    const t = m.tests;
    out.push({ key: 'items-index', step: 'M1', reader: 'npm test: tests/world/sheets/items.test.ts, by git show of HEAD of the planning\'s index, where the tree lacks it', rev: 'HEAD', paths: t.itemsIndex ? [t.itemsIndex] : [], ...(t.itemsIndex ? {} : { fault: 'the items\' recipe could not be read for the path of the planning\'s index (index.path)' }) });
    out.push({ key: 'kit-ramps', step: 'M1', reader: 'npm test: tests/world/kit/ui_kit.ramp.test.ts, by git cat-file of the blob a ramp\'s row names', rev: 'HEAD', paths: [], blobs: t.rampBlobs ?? [], ...(t.rampBlobs ? {} : { fault: 'the kit\'s rows could not be read for the blobs its ramps name (gloss_from.blob)' }) });
    out.push({ key: 'layouts', step: 'M1', reader: 'npm test: src/ui/carry-screen.mjs, started by tests/ui/carry-screen.test.ts and tests/ui/carry.test.ts, and src/ui/carry-first-chest-lesson.mjs, started by tests/ui/binders/chest-lesson.test.ts (its folder teach_captions/), by git cat-file of HEAD, where the tree lacks the folder', rev: 'HEAD', paths: t.layouts ? [t.layouts] : [], ...(t.layouts ? {} : { fault: 'the carrier of screens could not be read for the folder of the planning\'s layouts (SOURCE)' }) });
    // The mutation pictures (Dec 6, 2026, the walk red on the joined tree of round T55): the script and its
    // test read three files of the planning from the tree where they are written out, else from the commit.
    out.push({ key: 'mutation-planning', step: 'M1', reader: 'npm test: pipeline/mutation-pictures.mjs, started by tests/data/mutation-pictures.test.ts, and that test itself, by git show of HEAD of the planning\'s index, its composing script and its cache\'s writer, where the tree lacks them', rev: 'HEAD', paths: t.mutations ?? [], ...(t.mutations ? {} : { fault: 'the mutation pictures\' script could not be read for the paths of the planning it reads (READS, each `path`)' }) });
  }
  return out;
}

/** The ending of a file's name: a dot and letters or digits (`.sha256` and `.webmanifest` are endings too). */
const ENDING = /\.[A-Za-z0-9]{1,12}$/;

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
    if (!path.includes('/') || /^[./]/.test(path) || path.includes('://') || /[{}]/.test(path) || !ENDING.test(path)) continue;
    out.add(path);
  }
  return [...out];
}

/**
 * The files a text names by a path of the repo inside a template (row O3510: `${ROOT}research/round7/compose/
 * screens/land_view.py`, by which tests/ui/binders/land_view-panel.test.ts asks whether the planning's composer
 * is written out, and leaves a test out where it is not: pathsNamedIn reads quoted words alone and saw none of
 * it). A template is read where it stands on one line and is a path whole, or one name in `${}` and then a
 * path whole: the name stands for the root, as the code writes it. A template with a second `${}` names no one
 * file and is not read. What it gives is what a text names: whether the commit holds such a file is asked of
 * the commit.
 * PICK (row O3510 of work/OWED.md names the fault and no cure, and kit/08-BUILD-ORDER.md has no line on it): the
 * naming reads templates too, and a run on a narrowed clone says NOT RUN FOR THE TREE for a test left out for
 * want of such a file. To undo: take out this function and its one use in namedNotWritten, and
 * notRunForTheTree and forTheTreeWords with their two calls (tools/gate.mjs, tools/gate-record.mjs).
 * @param {string} text @returns {string[]}
 */
export function pathsInTemplates(text) {
  const out = new Set();
  for (const m of String(text ?? '').matchAll(/`([^`\n\\]*)`/g)) {
    const path = m[1].replace(/^\$\{[A-Za-z_$][\w$.]*\}\/?/, '');
    if (!path.includes('/') || /^[./]/.test(path) || path.includes('://') || /[${}]/.test(path) || !ENDING.test(path)) continue;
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

// ---- The walk: the list is held against the code before a run, and not by a red after one.
//
// The case (Dec 5, 2026, 1:54 to 3:29 PM MT, the whole run on main c2535c66 by the maker of a record, in a
// clone that fetches nothing by the way): 1 failed of 22,484. tests/world/sheets/items.test.ts reads the
// planning's index from the tree where it is written out, "else from the commit" (`git show HEAD:<path>`), and
// no row of the list held that blob: every gate before it had ridden in a clone that wrote the file out, so
// git's trace had nothing to name. The lead's word of 3:07 PM MT: the cure is "the walk of what npm test
// rides for calls of git by name, each file red until the gate's list names its paths".
//
// So the code itself is read (tests/tools/git-reads.test.ts, on the tree it rides):
//   1. every file of code under the folders npm test and the gate's steps can ride (WALKED) is read for a
//      call of git that asks for an object by name (gitCallsIn: `show`, `cat-file`);
//   2. each such file must stand in the register (GIT_READERS) with the number of its calls, and say either
//      which rows of the list hold what it reads (`held`: keys of gitReadList, or `m7`, `marks`, the two lists
//      of holdForRides) or, in words, why it reads no blob a clone can lack (`not`);
//   3. a file that calls and has no row, a row whose file no longer calls, and a file whose calls are more or
//      fewer than its row says, are each a red of that test: by name, with the lines, before any run.
// What the walk cannot see is said where it is used: a word given to a name that the file proves no hand of git
// is passed over (gitCallsIn, the narrower word rule of O1994); a path joined from parts or read out of a file is found
// only by the row its reader is given; whether a `not` is true is its writer's reading, and git's trace of
// every gate (offTheList) still names the read that proves it false.

/** The folders of code the walk reads, and the endings of a file of code. */
export const WALKED = { folders: ['tests', 'src', 'pipeline', 'tools', 'bots'], endings: ['.ts', '.tsx', '.mts', '.mjs', '.cjs', '.js', '.py'] };

/** The calls of git that ask for an object by name. */
const BY_NAME = ['show', 'cat-file'];
const QUOTE = '[\'"`]';

/** A name of code, where it stands alone and is no part of another's (`x.name`, `$name`, `rename`). */
const NAME = '[A-Za-z_$][\\w$]*';
/** The words of a line that start a process or name git, in any case: a line that holds one proves nothing. */
const STARTS = /git|exec|spawn|fork|process|shell|popen|system/i;

/** A line of code without what follows ` // ` or ` # ` on it; null for a line that is all comment. */
function codeOfLine(whole) {
  const trimmed = whole.trim();
  if (/^(\/\/|\/\*|\*|#)/.test(trimmed)) return null;
  return trimmed.replace(/\s(\/\/|#)\s.*$/, '');
}

/**
 * Whether a file of code PROVES a name to be no hand of git (the narrower word rule, O1994). Proven only where
 * all of this holds, read in the lines of code of the file: the name is set by `const`, `let` or `var`, each
 * time in ONE line that ends with `;`; no such line holds a word that names git or starts a process (STARTS)
 * or calls a name that stands alone (`other(`: a call of `x.other(` is of an object and is passed); and the
 * name stands nowhere else in the file but where it is called (`name(`): a name handed on, taken as a
 * parameter, imported, or made by `function` or `def` is not proven. What this cannot see is said at the
 * walk's head: git's trace of every gate still names the read that proves a pass false.
 * @param {string[]} code the lines of code of the file @param {string} name
 */
function provenNoHand(code, name) {
  const word = name.replace(/\$/g, '\\$');
  const set = new RegExp(`^(?:export\\s+)?(?:const|let|var)\\s+${word}\\s*=(?!=)(.*);$`);
  const stands = new RegExp(`(?<![\\w$])${word}(?![\\w$])(\\s*\\()?`, 'g');
  const calls = new RegExp(`(?<![.\\w$])${NAME}\\s*\\(`);
  let sets = 0;
  for (const line of code) {
    const m = line.match(set);
    if (m) {
      if (STARTS.test(m[1]) || calls.test(m[1])) return false;
      sets += 1;
    }
    let seen = 0;
    for (const at of line.matchAll(stands)) {
      seen += 1;
      // The first place of a line that sets the name is the name being set; every other place must be a call.
      if (!(m && seen === 1) && at[1] === undefined) return false;
    }
  }
  return sets > 0;
}

/**
 * The lines of a text of code that call git for an object by name: a quoted word `show` or `cat-file` in a
 * file that also has the quoted word `git` (the words of a call, given one by one), or the two in one quoted
 * string (`git show ...`, `git -C x cat-file ...`: a line for a shell). A line that is all comment is passed
 * over, and so is what follows ` // ` or ` # ` on a line of code.
 *
 * The word rule is narrower by one proof (O1994, Dec 9, 2026; the case: `say('show', 0)` of
 * src/world/bodies/dev/tougher-level.mjs, a word to the bodies' own page in a file that asks git only for
 * the commit it stands on): on a line with no quoted `git`, a quoted word is passed over where it is the
 * FIRST word given to a name that stands alone (`name('show'`, `name(['show'`) and the file proves that name
 * no hand of git (provenNoHand). Every place of the word on the line must be so proven; a word that is not
 * the first given, given to an object's name (`x.name(`), or left in a list of its own, stands as a call.
 * @param {string} text @returns {{ line: number, sub: string }[]}
 */
export function gitCallsIn(text) {
  const src = String(text ?? '');
  const quotedGit = new RegExp(`${QUOTE}git${QUOTE}`);
  const hasGit = quotedGit.test(src);
  const lines = src.split('\n').map(codeOfLine);
  const code = lines.filter((l) => l !== null);
  const proofs = new Map();
  const proven = (name) => { if (!proofs.has(name)) proofs.set(name, provenNoHand(code, name)); return proofs.get(name); };
  const givenTo = new RegExp(`(?<![.\\w$])(${NAME})\\s*\\(\\s*\\[?\\s*$`);
  const out = [];
  lines.forEach((line, i) => {
    if (line === null) return;
    for (const sub of BY_NAME) {
      const places = hasGit ? [...line.matchAll(new RegExp(`${QUOTE}${sub}${QUOTE}`, 'g'))] : [];
      const word = places.length > 0 && (quotedGit.test(line) || !places.every((at) => { const to = line.slice(0, at.index).match(givenTo); return to !== null && proven(to[1]); }));
      const shell = new RegExp(`${QUOTE}[^'"\`]*\\bgit(?:\\s+-[A-Za-z-]+(?:[ =][^\\s'"\`]+)?)*\\s+${sub}\\b`).test(line);
      if (word || shell) out.push({ line: i + 1, sub });
    }
  });
  return out;
}

/**
 * The files of code under the walked folders of a tree, by their paths from the root, sorted.
 * @param {string} root @param {string[]} [folders]
 */
export function codeOf(root, folders = WALKED.folders) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) { if (e.name !== 'node_modules') walk(rel); } else if (e.isFile() && WALKED.endings.some((x) => e.name.endsWith(x))) out.push(rel);
    }
  };
  for (const f of folders) if (existsSync(join(root, f))) walk(f);
  return out.sort();
}

const BY_HAND = 'a builder\'s own script, run by hand: no file under tests/ and no script of package.json starts it';
const OWN_REPO = 'a test of the holder: it calls git in a repo of its own making under the machine\'s temp folder, and reads texts of its own';

/**
 * The register of the files that call git for an object by name. `calls`: how many lines of the file call
 * (gitCallsIn), counted where the list holds what the file reads; `held`: the rows of the list that hold what the file reads; `not`: why it reads no blob that
 * a clone can lack. No path a file reads is typed here: a row of the list takes its paths from the file its
 * reader takes them from (gitReadList).
 * A `not` that reads "by no test and no step" is the reading of Dec 5, 2026, at main c2535c66: no file under
 * tests/ and no script of package.json starts the file. It is STATED, and the trace of a gate is its check.
 * @type {{ file: string, calls?: number, held?: string[], not?: string }[]}
 */
export const GIT_READERS = [
  { file: 'pipeline/art/measure.mjs', not: BY_HAND },
  { file: 'pipeline/art/ui_kit.mjs', not: 'the call stands in `take` (--take, the kit builder\'s own, by hand): `build` and `check`, which the tests ride, call git for no object' },
  { file: 'pipeline/compose/lay.py', not: BY_HAND },
  { file: 'pipeline/lib/build.mjs', calls: 2, held: ['sources'] },
  // The mutation pictures' script and its test (the pipeline builder's): one line each that calls, for a file
  // of the planning that a builder's clone does not write out (his mail of Dec 6, 2026, 10:08 PM MT).
  { file: 'pipeline/mutation-pictures.mjs', calls: 1, held: ['mutation-planning'] },
  { file: 'pipeline/parts.mjs', calls: 2, held: ['parts'] },
  { file: 'pipeline/tests/helpers.mjs', calls: 2, held: ['sources'] },
  { file: 'src/packs/carry.mjs', not: BY_HAND },
  // The twelve files of the first chest's lesson (four families, three Text sizes) lie under the folder of
  // the row `layouts`, in teach_captions/: one line that calls, for a file the tree does not hold.
  { file: 'src/ui/carry-first-chest-lesson.mjs', calls: 1, held: ['layouts'] },
  { file: 'src/ui/carry-screen.mjs', calls: 2, held: ['layouts'] },
  // The giants painter's sheet of the Quarrelmaster's handle, before beside after (his head 752ce989; the
  // lead's order of Dec 7, 2026, 6:33 PM MT): one true `git show`, of the turn's pictures of the source at the
  // commit its caller names as BEFORE, with GIT_NO_LAZY_FETCH set, so that it stops where the clone lacks one
  // and fetches nothing. READ in the file; the painter asked for the same row (his line of 6:33 PM MT).
  { file: 'src/world/bodies/big/dev/crank-level-sheet.py', not: BY_HAND },
  { file: 'src/world/bodies/big/dev/prepare.py', not: BY_HAND },
  { file: 'src/world/bodies/big/dev/proof.mjs', not: BY_HAND },
  { file: 'src/world/bodies/dev/flash-in-pack.mjs', not: BY_HAND },
  { file: 'src/world/marks/dev/aura-floors.py', not: BY_HAND },
  { file: 'src/world/marks/dev/proof.mjs', not: BY_HAND },
  { file: 'src/world/sheets/dev/closer.py', not: BY_HAND },
  { file: 'tests/app/save/old-build-check.mjs', not: BY_HAND },
  { file: 'tests/data/mutation-pictures.test.ts', calls: 1, held: ['mutation-planning'] },
  { file: 'tests/tools/gate-keys.test.ts', not: 'a test of M15\'s search: it calls git in a repo and clones of its own making under the machine\'s temp folder, and reads texts of its own' },
  { file: 'tests/tools/git-hold.test.ts', not: OWN_REPO },
  { file: 'tests/tools/git-reads.test.ts', not: OWN_REPO },
  { file: 'tests/ui/binders/chest-lesson.test.ts', calls: 1, not: 'it asks whether the clone holds one file of the planning\'s layouts of the lessons (`cat-file -e`, with GIT_NO_LAZY_FETCH set): it reads no blob and fetches none; the script it then starts, src/ui/carry-first-chest-lesson.mjs, has a row of its own' },
  { file: 'tests/ui/carry-asks-no-remote.test.ts', not: 'it calls no true git: it starts Node alone, on a copy of the carry under the machine\'s temp folder, with a stand-in named git that the test itself writes and sets first on the PATH; the lines counted are words of the stand-in\'s text and the reading of what the stand-in was asked, and no object of any clone is read' },
  { file: 'tests/ui/fit/face-widths.py', not: BY_HAND },
  { file: 'tests/ui/stills/lit-sheet.py', not: BY_HAND },
  { file: 'tests/ui/stills/rows3.py', not: BY_HAND },
  { file: 'tests/world/kit/ui_kit.ramp.test.ts', calls: 2, held: ['kit-ramps'] },
  { file: 'tests/world/sheets/items.test.ts', calls: 1, held: ['items-index'] },
  { file: 'tools/config-env.mjs', not: 'it asks whether the plan\'s commit is in the clone (`cat-file -e <commit>^{commit}`): a commit, and no blob' },
  { file: 'tools/gate.mjs', calls: 6, held: ['levels', 'held', 'm7'] },
  { file: 'tools/known-items.mjs', not: 'the call stands in its command line (`main`), which no test and no step starts: the tests ride its functions on texts of their own' },
  { file: 'tools/lib/gate-keys.mjs', not: 'M15\'s own search: it asks git which blobs the clone holds and reads those alone (`cat-file --batch-check`, then `--batch`, each with GIT_NO_LAZY_FETCH=1); what the clone lacks it fetches by name in the first minutes or says NOT SEARCHED, and fetches nothing by the way' },
  { file: 'tools/lib/git-hold.mjs', not: 'the holder itself: it asks git which blobs the clone lacks and lays what the clone holds, and fetches nothing by the way' },
  // The walk of the names of removed rides (the capture builder's, his 5582420c; the lead's lb238 (1) of
  // Dec 12, 2026, 10:07 PM MT): one line that calls, in `storeTexts`. READ in the file at 70f9d326, and the
  // same by its builder's line of 10:11 PM MT.
  { file: 'tools/lib/judged-names.mjs', not: 'the names of removed rides (`node tools/judged.mjs --names`, by hand, and tests/capture/removed-rides.test.ts in npm test): it asks git\'s store for the texts of the text files of the index that a narrowed tree does not lay, by the blobs\' own ids from `ls-files -s` (`cat-file --batch`, one call, with GIT_NO_LAZY_FETCH=1), and makes no call at all where every such file lies on the disk; a blob the clone lacks is left out, its file is said NOT READ on this seat and its row of the list is carried: it fetches nothing by the way and goes red for no blob a clone lacks' },
  { file: 'tools/marks.mjs', calls: 2, held: ['marks'] },
  // The built page opened for a head that moves a read (the lead's row of mail tb174, Dec 10, 2026): the call
  // stands in `main`, past its refusal, which is all a test starts of it.
  { file: 'tools/page-opens.mjs', not: 'started by hand, by its own words or by its script of package.json (npm run page-opens -- <main>), always with the landed main named: the bare script refuses and builds nothing; its test starts it to its refusal alone, before any call of git. It reads a changed file\'s text at main by its blob (`cat-file blob <sha>`, with GIT_NO_LAZY_FETCH=1), fetches nothing, and counts a text the clone lacks as a moved read' },
  { file: 'tools/review.mjs', not: 'npm run review, the reviewers\' page, started by hand: no test and no step starts it' },
];

/**
 * The register held against the walk.
 * @param {{ file: string, calls: { line: number, sub: string }[] }[]} found the files that call, each with its lines
 * @param {{ file: string, calls?: number, held?: string[], not?: string }[]} register
 * @param {string[]} keys the names a row may be held by: the keys of the list and the two lists beside it
 * @returns {string[]} the faults, a line a fault; none where the register says what the code does
 */
export function readersFaults(found, register, keys) {
  const faults = [];
  const lines = (calls) => calls.map((c) => `l.${c.line} ${c.sub}`).join(', ');
  const rows = new Map(register.map((r) => [r.file, r]));
  if (rows.size !== register.length) faults.push('a file stands twice in the register');
  for (const f of found) {
    const row = rows.get(f.file);
    if (!row) { faults.push(`${f.file} calls git for an object by name (${lines(f.calls)}) and has no row in GIT_READERS (tools/lib/git-hold.mjs): ask the gate's builder (T1) for one, with what it reads and when`); continue; }
    if ((row.held ?? []).length > 0 && row.calls !== f.calls.length) faults.push(`${f.file} calls git for an object by name on ${count(f.calls.length, 'line')} (${lines(f.calls)}); its row says ${row.calls}: what the new call reads must be on the list before the row is moved`);
  }
  for (const row of register) {
    if (!found.some((f) => f.file === row.file)) faults.push(`${row.file} has a row in GIT_READERS and calls git for no object by name: the row is to go`);
    const held = row.held ?? [];
    if ((held.length > 0) === (typeof row.not === 'string' && row.not.trim() !== '')) faults.push(`${row.file}: a row says either which rows of the list hold what it reads (held) or why it reads no blob a clone can lack (not), one of the two`);
    for (const k of held) if (!keys.includes(k)) faults.push(`${row.file}: its row is held by ${k}, which is no row of the list`);
  }
  return faults;
}

// ---- What the code names by a whole path, and what a clone has not written out.
//
// The other kind (Dec 5, 2026, the lead's mail of 3:07 PM MT: tests/world/kit/ui_kit.portraits.test.ts, red
// in three builders' clones by ENOENT references/approved/MANIFEST.sha256): a test reads a file from the
// working tree, by no call of git, and the clone did not write the file out. The walk of calls cannot see
// it. Where the code names the file by its whole path in a quoted word, or in a template behind the one name
// that stands for the root (row O3510), this can: every such path that the
// commit holds is listed, and a clone is asked which of them it has not written out. It is a note and a
// naming (the lead's yes of 3:38 PM MT: "no FAIL of its own"): nothing is fetched and nothing is written,
// for a gate may not write a tracked file into its launcher's tree. The clone is judged by no list of
// patterns: it is asked what it holds.

/**
 * The files of the commit that the code names by a whole path and this clone has not written out.
 * @param {{ root: string, rev?: string, files?: string[] }} m files: the code to read (codeOf(root))
 * @returns {{ named: number, absent: { path: string, by: string[] }[], fault: string | null }}
 *   named: how many files of the commit the code names; absent: those not written out, each with who names it
 */
export function namedNotWritten({ root, rev = 'HEAD', files }) {
  const r = spawnSync('git', ['ls-tree', '-r', '-z', '--name-only', rev], { cwd: root, maxBuffer: BUFFER, env: quiet() });
  if (r.status !== 0) return { named: 0, absent: [], fault: `git ls-tree ${rev} exit code ${r.status ?? 'none'} (${lastLine(r.stderr) || r.error?.message || 'no word'})` };
  const inCommit = new Set(r.stdout.toString('utf8').split('\0').filter(Boolean));
  /** @type {Map<string, string[]>} */
  const by = new Map();
  for (const file of files ?? codeOf(root)) {
    let text;
    try { text = readFileSync(join(root, file), 'utf8'); } catch { continue; }
    for (const p of new Set([...pathsNamedIn(text), ...pathsInTemplates(text)])) if (inCommit.has(p)) by.set(p, [...(by.get(p) ?? []), file]);
  }
  const absent = [...by.keys()].filter((p) => !existsSync(join(root, p))).sort().map((path) => ({ path, by: by.get(path) ?? [] }));
  return { named: by.size, absent, fault: null };
}

/** The words of vitest's report for a test that ran, and for one that is no test yet: every other did not run. */
const RAN = ['passed', 'failed', 'todo'];

/**
 * The tests of a run that did not run, in a file that names a file the commit holds and this clone has not
 * written out (row O3510: a test that asks whether the file is there and leaves itself out where it is not is
 * no red and was said nowhere). A test that failed or passed ran; a test marked todo is no test yet. What is
 * given is what the code says: the file asks for the path, the path is not written out, the test did not run.
 * @param {{ report: any, root: string, absent: { path: string, by: string[] }[] | null | undefined }} m
 *   report: vitest's JSON report; root: the folder the run was made in; absent: as namedNotWritten gives it
 * @returns {{ file: string, tests: string[], paths: string[] }[]} a line a file of tests, by its name
 */
export function notRunForTheTree({ report, root, absent }) {
  const cut = root.endsWith('/') ? root : `${root}/`;
  /** @type {Map<string, string[]>} */
  const asks = new Map();
  for (const a of Array.isArray(absent) ? absent : []) for (const file of a.by) asks.set(file, [...(asks.get(file) ?? []), a.path]);
  const out = [];
  for (const f of Array.isArray(report?.testResults) ? report.testResults : []) {
    const file = String(f.name).startsWith(cut) ? String(f.name).slice(cut.length) : String(f.name);
    const paths = asks.get(file);
    if (!paths) continue;
    const tests = (Array.isArray(f.assertionResults) ? f.assertionResults : []).filter((t) => !RAN.includes(t.status))
      .map((t) => [...(t.ancestorTitles ?? []), t.title].map(String).join(' > '));
    if (tests.length) out.push({ file, tests, paths });
  }
  return out.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
}
/**
 * The reds of a run of tests that are of the clone and not of the game: a failed test, or a file that could
 * not be loaded, whose words say a file could not be opened (ENOENT) which the commit holds and the clone
 * has not written out.
 * @param {{ report: any, root: string, holds: (path: string) => boolean, written: (path: string) => boolean }} m
 *   report: vitest's JSON report; root: the folder the run was made in; holds: is the path a file of the commit
 * @returns {{ file: string, test: string | null, path: string }[]} a line a red and a file, each once
 */
export function redsOfTheClone({ report, root, holds, written }) {
  const out = [];
  const seen = new Set();
  const cut = root.endsWith('/') ? root : `${root}/`;
  const read = (file, test, words) => {
    for (const m of String(words ?? '').matchAll(/ENOENT: no such file or directory, \w+ '([^'\n]+)'/g)) {
      if (!m[1].startsWith(cut)) continue;
      const path = m[1].slice(cut.length);
      const key = `${file}\n${test ?? ''}\n${path}`;
      if (seen.has(key) || !holds(path) || written(path)) continue;
      seen.add(key);
      out.push({ file, test, path });
    }
  };
  for (const f of Array.isArray(report?.testResults) ? report.testResults : []) {
    const file = String(f.name).startsWith(cut) ? String(f.name).slice(cut.length) : String(f.name);
    read(file, null, f.message);
    for (const t of Array.isArray(f.assertionResults) ? f.assertionResults : []) {
      if (t.status !== 'failed') continue;
      for (const words of Array.isArray(t.failureMessages) ? t.failureMessages : []) read(file, [...(t.ancestorTitles ?? []), t.title].map(String).join(' > '), words);
    }
  }
  return out;
}
