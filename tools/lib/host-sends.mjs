// WHAT A HOST SENDS ABOUT KEEPING A FILE, and the same sent by this machine's own server (row O3018; the lead's
// tb199 (3), Dec 11, 2026).
//
// The case: tools/browser.mjs `serveDist` sends `cache-control: no-store` with every file, so a browser asks
// again for a file each time the page asks. The play copy's host does not (the lead, 12:10 AM MT at that host,
// STATED to the tools builder: the page itself no-store; its script and a sheet of land 1 public, max-age
// 14400; the pack of a land max-age 3600). Floor reader 6 (12:05 AM MT): on a slow line the sheets of a land
// come twice through the tool, and a ride stands 127.7 s after the press against 92.1 s with a store that
// keeps. A slow-line figure taken through the tool is therefore not the host's until the tool sends what the
// host sends.
//
// A RECORD of what a host sent, a file a row, is made by asking the host itself (`measureHost`, by
// `node tools/host-sends.mjs <address>`); `serveDist` sends by a record handed to it, or named by the
// environment variable SHOWCASE_HOST_SENDS. With neither, `serveDist` sends what it always sent. No word a host
// sends is typed here: every one is read from the host's own answer.
//
// THE RECORD NAMES NO HOST (the lead's tb200, 12:51 AM MT: the host's address "is never written into a mail
// or the repo", and the record is a file handed from seat to seat). The address is in no field of it, and
// where a reason of `unread` would say it, it says "the host". The command prints no address either.
import { existsSync, readFileSync } from 'node:fs';

/**
 * The environment variable that names a record for every `serveDist` of a command, the option not given.
 * PICK (row O3018; the lead's order tb199 (3) of Dec 11, 2026, names what the server sends and no variable):
 * the name SHOWCASE_HOST_SENDS, beside SHOWCASE_BROWSER of tools/browser.mjs. Easy to undo: this one word.
 */
export const SENDS_ENV = 'SHOWCASE_HOST_SENDS';
/** The header, and what `serveDist` says with no record and for a file a record does not hold. */
export const HEADER = 'cache-control';
export const DEFAULT_SAYS = 'no-store';
/** The headers by which a browser asks a host whether its kept copy still stands. */
export const VALIDATORS = Object.freeze(['etag', 'last-modified']);
/** The page: the file a host answers with at its own address. */
export const PAGE = 'index.html';
/** The record's format, and how many files the measure asks for at once (this tool's own, no number of the game). */
export const SENDS_FORMAT = 1;
export const ASKS_AT_ONCE = 8;

const isRow = (row) => row !== null && typeof row === 'object' && (row.says === null || typeof row.says === 'string') && typeof row.validator === 'boolean';

/**
 * A record, held to its shape: `{ format, measured: { at }, files: { <path under the site>: { says,
 * validator } }, unread: [paths] }`. `says` is the host's `cache-control` word for word (null where the host
 * sent none), `validator` whether it sent an `etag` or a `last-modified`. Throws by name what is wrong.
 * PICK (row O3018; the lead's order tb199 (3) of Dec 11, 2026, names the host's words on keeping a file and
 * nothing else a host sends): a row carries the `cache-control` and whether a validator was there, and no
 * more. `expires`, `age`, `vary` and the host's packing (gzip, brotli) are NOT carried, so a slow-line figure
 * through tools/browser.mjs still sends every file unpacked. Easy to undo: a field more in a row, by `isRow`.
 */
export function sendsRecord(given, from = 'the record') {
  if (given === null || typeof given !== 'object') throw new Error(`${from} is no record of what a host sends.`);
  if (given.format !== SENDS_FORMAT) throw new Error(`${from} is of format ${JSON.stringify(given.format)}; this tool reads format ${SENDS_FORMAT}.`);
  if (given.files === null || typeof given.files !== 'object' || Array.isArray(given.files)) throw new Error(`${from} names no files.`);
  for (const [path, row] of Object.entries(given.files)) if (!isRow(row)) throw new Error(`${from}: the row of ${path} is not { says, validator }.`);
  return { format: SENDS_FORMAT, measured: given.measured ?? null, files: given.files, unread: Array.isArray(given.unread) ? given.unread : [] };
}

/** A record read from a file; throws where the file is not there or is no record. */
export function readSends(file) {
  if (!existsSync(file)) throw new Error(`The record of what the host sends is not there: ${file}. Make it: node tools/host-sends.mjs <the host's address> --out=${file}`);
  return sendsRecord(JSON.parse(readFileSync(file, 'utf8')), file);
}

/** The record the environment names, read; null where it names none. */
export function sendsFromEnv(env = process.env) {
  const file = env[SENDS_ENV];
  return file ? { ...readSends(file), file } : null;
}

/** What a record holds for a file of the site (its path under the site, `/` between folders); null where it holds none. */
export function sendsOf(record, path) {
  const row = record?.files?.[path];
  return isRow(row) ? row : null;
}

/**
 * The address of a file at a host: the page at the host's own address, every other file under it.
 * PICK (row O3018; the lead's order tb199 (3) of Dec 11, 2026, names no address to ask the page at): the page
 * is asked at the root address and not at `<address>index.html`, since that is what a browser asks. Easy to
 * undo: the one clause of PAGE below.
 */
export function addressOf(address, path) {
  const base = address.endsWith('/') ? address : `${address}/`;
  return path === PAGE ? base : base + path.split('/').map(encodeURIComponent).join('/');
}

/** A reason with the host taken out of it: the address asked, the site's address, its origin, its host and its name each say "the host". */
function unnamed(reason, addresses) {
  const words = new Set();
  for (const address of addresses) {
    words.add(address);
    try { const u = new URL(address); for (const w of [u.href, u.origin, u.host, u.hostname]) if (w) words.add(w); } catch { /* no address: its own word is already in */ }
  }
  let said = reason;
  for (const word of [...words].sort((a, b) => b.length - a.length)) said = said.split(word).join('the host');
  return said;
}

/**
 * Asks a host what it sends with each file, by a HEAD of each (no file is taken), and gives the record. A file
 * the host does not answer with 200 is in `unread` with what it answered, and has no row. The address is
 * written nowhere in the record.
 * @param {string} address the host's address of the site
 * @param {string[]} paths the files of the site, each by its path under it
 * @param {{ ask?: typeof fetch, at?: string, atOnce?: number }} [options] `ask` is handed in, so a test rides a host of its own
 */
export async function measureHost(address, paths, { ask = fetch, at = null, atOnce = ASKS_AT_ONCE } = {}) {
  const files = {};
  const unread = [];
  const list = [...paths].sort();
  let next = 0;
  const one = async () => {
    while (next < list.length) {
      const path = list[next++];
      const where = addressOf(address, path);
      try {
        const answer = await ask(where, { method: 'HEAD', redirect: 'manual', cache: 'no-store' });
        if (answer.status !== 200) { unread.push(`${path}: the host answered ${answer.status}`); continue; }
        files[path] = { says: answer.headers.get(HEADER), validator: VALIDATORS.some((name) => answer.headers.get(name) !== null) };
      } catch (e) { unread.push(`${path}: ${unnamed(String(e?.cause?.code ?? e?.message ?? e).split('\n')[0], [where, address])}`); }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(atOnce, list.length)) }, one));
  return { format: SENDS_FORMAT, measured: { at }, files: Object.fromEntries(list.filter((p) => files[p] !== undefined).map((p) => [p, files[p]])), unread: unread.sort() };
}

/** The ending of a path, with its dot; '(none)' where it has none. */
const endingOf = (path) => { const name = path.split('/').at(-1); const dot = name.lastIndexOf('.'); return dot > 0 ? name.slice(dot) : '(none)'; };

/** A record said in lines: each ending with each thing the host said of its files and how many; then what was not read. */
export function summary(record) {
  const by = new Map();
  for (const [path, row] of Object.entries(record.files)) {
    const key = `${endingOf(path)}\t${row.says === null ? `no ${HEADER}` : row.says}\t${row.validator ? 'with a validator' : 'no validator'}`;
    by.set(key, (by.get(key) ?? 0) + 1);
  }
  const lines = [...by.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([key, n]) => { const [ending, says, validator] = key.split('\t'); return `${ending}: ${says} (${validator}): ${n} ${n === 1 ? 'file' : 'files'}`; });
  if (record.unread.length > 0) lines.push(`not read: ${record.unread.length} (${record.unread.slice(0, 3).join('; ')}${record.unread.length > 3 ? '; ...' : ''})`);
  return lines;
}
