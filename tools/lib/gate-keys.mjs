// M15's search for a key or a password in the tracked files a sparse clone did not check out.
//
// The plan's line is "No key or password is tracked" (kit/07-QUALITY-BAR.md l.47). A sparse, blobless clone
// checks out a part of the tree, and until Dec 6, 2026 the gate searched that part alone and said of the
// rest "NOT SEARCHED here" under a PASS (work/OWED.md O1179; the gates of main 1fe21cdc, Dec 5, 2026: 53,928
// of 68,189 tracked files). The rest is tracked as well, and it is where a run's log or a script of a trial
// is kept.
//
// So, by the rules of tools/lib/git-hold.mjs (nothing is fetched by the way: GIT_NO_LAZY_FETCH=1):
//   1. in the gate's first minutes the tracked files that are not checked out are sorted by the two rules
//      the checked-out files are searched under (not binary by name, no larger than the limit; the size is
//      the host's, from the listing M15 reads anyway), and the blobs of the text files are fetched by name,
//      in one call (holdUnheld);
//   2. M15 then reads those blobs from the clone's objects (`git cat-file --batch`), with no call to the
//      remote, and searches each as it searches a file (searchUnheld);
//   3. what could not be searched is counted and said with its reason (unheldWords), and is red where the
//      gate may ask the remote (tools/gate.mjs, m15State).
// A file the listing gave no size for is never fetched: it may be as large as you like. It is searched if
// the clone happens to hold its blob, and is counted as not searched if it does not.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { FETCH_BY_NAME, missingOf } from './git-hold.mjs';
import { KEY_PATTERNS, keysIn } from './gate2.mjs';

/** A file that is binary by its name: a picture, a sound, a film, a font, an archive. It is sized and not searched. */
export const BINARY_NAME = /\.(png|jpe?g|webp|gif|avif|ico|mp4|mov|webm|mp3|wav|ogg|flac|m4a|pdf|zip|gz|woff2?|ttf|otf|psd|glb|bin|ktx2|basis)$/i;

/** A file larger than this many bytes is not searched as a text (8 MiB: a count of bytes of the tool, none of the game's). */
export const TEXT_LIMIT_BYTES = 8 * 1024 * 1024;

/** How many bytes of blobs one call of `git cat-file --batch` is asked for: eight files of the largest size searched. */
export const PIECE_BYTES = 8 * TEXT_LIMIT_BYTES;

const BUFFER = 1024 * 1024 * 1024;
const quiet = () => ({ ...process.env, GIT_NO_LAZY_FETCH: '1' });
const lastLine = (text) => String(text ?? '').trim().split('\n').pop()?.slice(0, 200) ?? '';

/**
 * The tracked files of a clone, from its index: mode, blob and path. No blob is read.
 * @param {string} root the clone
 * @returns {{ entries: { mode: string, sha: string, path: string }[], fault: string | null }}
 */
export function trackedOf(root) {
  const r = spawnSync('git', ['ls-files', '-s', '-z'], { cwd: root, maxBuffer: BUFFER, env: quiet() });
  if (r.status !== 0) return { entries: [], fault: `git ls-files -s exit code ${r.status ?? 'none'} (${lastLine(r.stderr) || r.error?.message || 'no word'})` };
  const entries = [];
  for (const line of r.stdout.toString('utf8').split('\0')) {
    const m = /^(\d+) ([0-9a-f]+) \d+\t(.+)$/s.exec(line);
    // Mode 160000 is another repository's commit, no file of this one.
    if (m && m[1] !== '160000') entries.push({ mode: m[1], sha: m[2], path: m[3] });
  }
  return { entries, fault: null };
}

/**
 * The tracked files that are not checked out, sorted for the search by the two rules of the files that are:
 * binary by name, not searched; larger than the limit, not searched; the rest is text to search. The size is
 * the host's (its listing of the tree); a text file it gave no size for is named apart.
 * @param {{ entries: { mode: string, sha: string, path: string }[], checkedOut: (path: string) => boolean, sizes: Map<string, number> | null, limitBytes?: number }} m
 * @returns {{ absent: number, text: { mode: string, sha: string, path: string }[], binary: number, large: number, unsized: { mode: string, sha: string, path: string }[] }}
 */
export function unheldOf({ entries, checkedOut, sizes, limitBytes = TEXT_LIMIT_BYTES }) {
  const out = { absent: 0, text: /** @type {typeof entries} */ ([]), binary: 0, large: 0, unsized: /** @type {typeof entries} */ ([]) };
  for (const e of entries) {
    if (checkedOut(e.path)) continue;
    out.absent += 1;
    if (BINARY_NAME.test(e.path)) { out.binary += 1; continue; }
    const bytes = sizes?.get(e.path);
    if (!Number.isFinite(bytes)) out.unsized.push(e);
    else if (/** @type {number} */ (bytes) > limitBytes) out.large += 1;
    else out.text.push(e);
  }
  return out;
}

/**
 * The gate's first minutes: the clone is made to hold the blobs of the text files it did not check out.
 * Those it lacks are fetched by name, in one call; no blob of a binary file, of a large one or of one of no
 * known size is asked for.
 * @param {{ root: string, entries: { mode: string, sha: string, path: string }[], checkedOut: (path: string) => boolean, sizes: Map<string, number> | null, fetch?: boolean, limitBytes?: number }} m
 *   fetch false: nothing is asked of the remote (the gate's --no-remote)
 * @returns {ReturnType<typeof unheldOf> & { want: { mode: string, sha: string, path: string }[], asked: number, missing: number, fetched: number, fault: string | null }}
 *   want: the files M15 searches if the clone holds them (the text files and the unsized); asked: the blobs
 *   of the text files; missing: how many of them the clone lacked; fetched: how many it got
 */
export function holdUnheld({ root, entries, checkedOut, sizes, fetch = true, limitBytes = TEXT_LIMIT_BYTES }) {
  const sorted = unheldOf({ entries, checkedOut, sizes, limitBytes });
  const shas = [...new Set(sorted.text.map((e) => e.sha))];
  const out = { ...sorted, want: [...sorted.text, ...sorted.unsized], asked: shas.length, missing: 0, fetched: 0, fault: /** @type {string | null} */ (null) };
  const before = missingOf(root, shas);
  if (before.fault !== null) return { ...out, missing: before.missing.length, fault: before.fault };
  out.missing = before.missing.length;
  if (before.missing.length === 0 || !fetch) return out;
  const got = spawnSync('git', FETCH_BY_NAME, { cwd: root, input: `${before.missing.join('\n')}\n`, maxBuffer: BUFFER, env: quiet() });
  const after = missingOf(root, before.missing);
  out.fetched = before.missing.length - after.missing.length;
  if (after.fault !== null || after.missing.length) {
    out.fault = `${before.missing.length} of ${shas.length} blobs of the text files not checked out are not in this clone and could not be fetched by name ` +
      `(git fetch exit code ${got.status ?? 'none'}: ${lastLine(got.stderr) || got.error?.message || 'no word'}); ${after.missing.length} still missing, the first is ${after.missing[0] ?? 'not said'}`;
  }
  return out;
}

/**
 * M15: the files of the first minutes, searched from what the clone holds. Nothing is fetched. A blob two
 * files share is read once and a key in it is named for each of them.
 * @param {{ root: string, want: { sha: string, path: string }[], names?: Set<string> | null, limitBytes?: number, pieceBytes?: number }} m
 *   names: the names of the data's settings (tools/lib/gate2.mjs, keysIn)
 * @returns {{ searched: number, blobs: number, bytes: number, notHeld: number, large: number, hits: { path: string, line: number, what: string }[], fault: string | null }}
 *   searched, notHeld, large: files; blobs, bytes: what was read
 */
export function searchUnheld({ root, want, names = null, limitBytes = TEXT_LIMIT_BYTES, pieceBytes = PIECE_BYTES }) {
  const out = { searched: 0, blobs: 0, bytes: 0, notHeld: 0, large: 0, hits: /** @type {{ path: string, line: number, what: string }[]} */ ([]), fault: /** @type {string | null} */ (null) };
  /** @type {Map<string, string[]>} */
  const pathsOf = new Map();
  for (const e of want) pathsOf.set(e.sha, [...(pathsOf.get(e.sha) ?? []), e.path]);
  const shas = [...pathsOf.keys()];
  if (shas.length === 0) return out;
  const failed = (fault) => ({ ...out, searched: 0, blobs: 0, bytes: 0, hits: [], large: 0, notHeld: want.length, fault });
  // Which of them the clone holds, and how large each is: asked without fetching.
  const sized = spawnSync('git', ['cat-file', '--batch-check'], { cwd: root, input: `${shas.join('\n')}\n`, maxBuffer: BUFFER, env: quiet() });
  if (sized.status !== 0) return failed(`git cat-file --batch-check exit code ${sized.status ?? 'none'} (${lastLine(sized.stderr) || sized.error?.message || 'no word'})`);
  const answers = sized.stdout.toString('utf8').split('\n');
  /** @type {{ sha: string, bytes: number }[]} */
  const held = [];
  shas.forEach((sha, i) => {
    const m = /^([0-9a-f]+) blob (\d+)$/.exec(answers[i] ?? '');
    const files = /** @type {string[]} */ (pathsOf.get(sha)).length;
    if (!m || m[1] !== sha) out.notHeld += files;
    else if (Number(m[2]) > limitBytes) out.large += files;
    else held.push({ sha, bytes: Number(m[2]) });
  });
  // Read in pieces: a call is asked for no more bytes than the piece, and for one blob at least.
  for (let from = 0; from < held.length;) {
    let to = from;
    let bytes = 0;
    do { bytes += held[to].bytes; to += 1; } while (to < held.length && bytes + held[to].bytes <= pieceBytes);
    const piece = held.slice(from, to);
    const r = spawnSync('git', ['cat-file', '--batch'], { cwd: root, input: `${piece.map((b) => b.sha).join('\n')}\n`, maxBuffer: BUFFER, env: quiet() });
    if (r.status !== 0) return failed(`git cat-file --batch exit code ${r.status ?? 'none'} (${lastLine(r.stderr) || r.error?.message || 'no word'})`);
    /** @type {Buffer} */
    const all = r.stdout;
    let at = 0;
    for (const b of piece) {
      const end = all.indexOf(0x0a, at);
      const head = end < 0 ? null : /^([0-9a-f]+) blob (\d+)$/.exec(all.subarray(at, end).toString('utf8'));
      if (!head || head[1] !== b.sha || Number(head[2]) !== b.bytes) return failed(`git cat-file --batch did not give blob ${b.sha} in its turn`);
      const text = all.subarray(end + 1, end + 1 + b.bytes).toString('latin1');
      at = end + 1 + b.bytes + 1;
      const found = keysIn(text, names);
      const paths = /** @type {string[]} */ (pathsOf.get(b.sha));
      out.blobs += 1;
      out.bytes += b.bytes;
      out.searched += paths.length;
      for (const path of paths) for (const h of found) out.hits.push({ path, line: h.line, what: h.what });
    }
    from = to;
  }
  out.hits.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : a.line - b.line));
  return out;
}

/**
 * M15's words for the files not checked out: how many were searched and from where, how many were not and
 * why. What was not searched though it is text is said in capitals.
 * @param {{ held: ReturnType<typeof holdUnheld>, found: ReturnType<typeof searchUnheld>, noRemote: boolean, limitBytes?: number }} m
 */
export function unheldWords({ held, found, noRemote, limitBytes = TEXT_LIMIT_BYTES }) {
  const mib = (bytes) => (bytes / 1024 / 1024).toFixed(3);
  const large = held.large + found.large;
  const why = found.fault ? null
    : noRemote ? '--no-remote was given: nothing was fetched'
      : held.fault ? held.fault
        : held.unsized.length ? `the host's listing gave no size for ${held.unsized.length} of them, and a file of no known size is not fetched`
          : 'they were not held in the gate\'s first minutes';
  return `of the ${held.absent} files not checked out, ${found.searched} text files were searched from this clone's objects (${found.blobs} blobs, ${mib(found.bytes)} MiB; ` +
    `${held.fetched} of the blobs were fetched by name in the gate's first minutes), ${held.binary} are binary by name and ${large} ${large === 1 ? 'is' : 'are'} larger than ${limitBytes / 1024 / 1024} MiB and were not searched` +
    (found.fault ? `; ${found.notHeld} text files are NOT SEARCHED: ${found.fault}` : found.notHeld ? `; ${found.notHeld} text files are NOT SEARCHED: their blobs are not in this clone (${why})` : '');
}

// ---- The things the search found that were read and named no secret.

/** The list of the things the search found that were read and named no secret: a row a thing. */
export const KEYS_READ = 'tools/KEYS-READ.json';

/** The name git gives the blob of a file's bytes (SHA-1 of `blob <length>`, a zero byte and the bytes). */
export function gitBlobOf(bytes) {
  return createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
}

/**
 * The rows of the list (KEYS_READ), each whole or said.
 *
 * PICK (kit/07-QUALITY-BAR.md l.47, M15: "No key or password is tracked"; the line does not say who rules
 * that a thing the search found is no key, nor how the gate is told). The search is by patterns of letters
 * and stays as wide as it was (tools/lib/gate2.mjs, keysIn). A thing it finds that is no secret is taken out
 * of M15's count by one row of a list: the file, the name of its blob, the line, the kind, who read it, when
 * and why. The row holds for that blob alone: a file that changes is found again. The line says every row
 * it used, so nothing is passed unseen. MEASURED Dec 6, 2026 on the tree of 09b5b484: the first search of
 * the 37,433 text files not checked out found one thing, the sample `your-app-shared-secret` in a saved web
 * page of the research (research/round7/reports/store_plan_checker/pages10/7db6c2271e0a.txt l.1635), and no
 * file under research/ is the build's to edit. The other ways, a narrower pattern or a folder left out of
 * the search, pass what nobody read and are not taken. Undone by taking the row out: M15 is then red by it.
 * @param {string | null} text the list's text, null where there is no list
 * @returns {{ rows: { path: string, blob: string, line: number, what: string, by: string, at: string, why: string }[], faults: string[] }}
 */
export function keysReadOf(text) {
  if (text === null) return { rows: [], faults: [] };
  let list;
  try { list = JSON.parse(text); } catch { return { rows: [], faults: ['the file is no JSON'] }; }
  if (!Array.isArray(list?.read)) return { rows: [], faults: ['its `read` is no list'] };
  const kinds = new Set(KEY_PATTERNS.map(([what]) => what));
  const word = (v) => typeof v === 'string' && v.trim().length > 0;
  const rows = [];
  const faults = [];
  list.read.forEach((r, i) => {
    const lacks = r === null || typeof r !== 'object' ? 'no row'
      : !word(r.path) ? 'path' : !(typeof r.blob === 'string' && /^[0-9a-f]{40}$/.test(r.blob)) ? 'blob' : !(Number.isInteger(r.line) && r.line > 0) ? 'line'
        : !kinds.has(r.what) ? 'what' : !word(r.by) ? 'by' : !word(r.at) ? 'at' : !word(r.why) ? 'why' : null;
    if (lacks) faults.push(`row ${i + 1} (${lacks})`);
    else rows.push({ path: r.path, blob: r.blob, line: r.line, what: r.what, by: r.by, at: r.at, why: r.why });
  });
  return { rows, faults };
}

/**
 * The things found that stand, those a row of the list takes out, and the rows that name nothing found now.
 * A row takes a thing out only where the file, the line and the kind are its own and the file's blob is the
 * one that was read.
 * @param {{ hits: { path: string, line: number, what: string }[], rows: ReturnType<typeof keysReadOf>['rows'], blobOf: (path: string) => string | null }} m
 */
export function standingOf({ hits, rows, blobOf }) {
  const used = new Set();
  const stand = [];
  const read = [];
  for (const hit of hits) {
    const row = rows.find((r) => r.path === hit.path && r.line === hit.line && r.what === hit.what && r.blob === blobOf(hit.path));
    if (row) { read.push({ hit, row }); used.add(row); } else stand.push(hit);
  }
  return { stand, read, stale: rows.filter((r) => !used.has(r)) };
}

/** How many things a note of the line says before it says `...`: a count of words, none of the game's. */
const NAMED_AT_MOST = 8;

/**
 * M15's words for the list: each thing found that a row took out, with who read it, when and why; the rows
 * that name nothing found now; the rows that are not whole.
 * @param {{ read: { hit: { path: string, line: number }, row: { by: string, at: string, why: string } }[], stale: { path: string, line: number }[], faults: string[] }} m
 */
export function readWords({ read, stale, faults }) {
  const some = (list, one) => `${list.slice(0, NAMED_AT_MOST).map(one).join(', ')}${list.length > NAMED_AT_MOST ? ', ...' : ''}`;
  return (read.length ? `; ${read.length} more ${read.length === 1 ? 'thing found was read and is' : 'things found were read and are'} named no secret in ${KEYS_READ}, held to ${read.length === 1 ? 'its file\'s blob' : 'their files\' blobs'}: ` +
      some(read, ({ hit, row }) => `${hit.path}:${hit.line} (read by ${row.by}, ${row.at}: ${row.why})`) : '') +
    (stale.length ? `; ${stale.length} ${stale.length === 1 ? 'row' : 'rows'} of ${KEYS_READ} ${stale.length === 1 ? 'names' : 'name'} nothing found now (${some(stale, (r) => `${r.path}:${r.line}`)})` : '') +
    (faults.length ? `; ${faults.length} ${faults.length === 1 ? 'row' : 'rows'} of ${read.length || stale.length ? 'it' : KEYS_READ} ${faults.length === 1 ? 'is' : 'are'} not whole and ${faults.length === 1 ? 'takes' : 'take'} nothing out: ${some(faults, (f) => f)}` : '');
}
