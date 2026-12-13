// THE DATA AS IT LIES ON DISK, BESIDE THE DATA SET THE MANIFEST NAMES (row O2013; the lead's cap59 of Dec 10,
// 2026, 3:24 PM MT: "A stored ride played on settings on disk that are not the MANIFESTs differs from its
// first step (the start of the fields view), and the loops refusal reads the MANIFESTs data hash and does not
// see the turned file").
//
// Why it can happen: the rules read the data's files as they lie on disk (src/data/*.json), and the data's
// hash, which the loop's refusal compares with a ride's (refuseReplay), is the MANIFEST's own word
// (src/data/manifest.ts). A builder who measures at another start of the field's view turns
// src/data/settings.json on disk and leaves the MANIFEST: from then on every stored ride is played on another
// data set than the one it names, the refusal sees nothing, and whether the ride then plays equal or unequal
// proves nothing. The lead's ruling for such a ride (Dec 8, 2026, 2:30 AM MT): "NOT JUDGED, by name and with
// its reason printed, never as a pass".
//
// What is read: every file the MANIFEST lists under `files` but provenance/ (its `dataSetHashCovers`: "every
// made file of this folder but provenance/, MANIFEST.json, index.ts and the typed modules"), its bytes on disk
// against the sha256 the MANIFEST holds for it. The data set's hash itself is NOT reckoned here: the files
// are compared one by one, so this reader does not go behind the pipeline when the hash is made another way.
//
// This file loads nothing but Node's own parts and tools/lib.mjs, so that a test's setup can read it at the
// cost of the reading alone (tools/lib/replay-run.mjs loads the page builder). No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { at } from '../lib.mjs';

/** The data's folder, from the repo's top, and the file in it that names the data set. */
export const DATA_DIR = 'src/data';
export const DATA_MANIFEST = 'MANIFEST.json';
/** The words the lead ruled for a ride that is not played on its own data set. */
export const NOT_JUDGED = 'NOT JUDGED';

/**
 * The setup of the tests that says it (read before a test file's cases, by the file's own line or by the
 * runner's `setupFiles` in vite.config.ts), from the repo's top, and the mark it leaves on the globals of the
 * runner's file where it was read: a test asks it whether the runner read the setup for a file that names it not.
 */
export const NOT_JUDGED_SETUP_FILE = 'tests/capture/not-judged.setup.ts';
export const NOT_JUDGED_SETUP_READ = Symbol.for(NOT_JUDGED_SETUP_FILE);
/**
 * The folders a stored ride lies in, from the repo's top (the three the keeper's list tells a test that reads a
 * stored ride by: tools/lib/quarters.mjs), and the readers of Node's file system by which a file's bytes are
 * read: of the object `fs` itself and of its `promises`.
 */
export const RIDE_FOLDERS = Object.freeze(['replays', 'judged', 'src/world/bodies/dev/rides']);
export const FILE_READERS = Object.freeze({ fs: Object.freeze(['readFileSync', 'readFile', 'openSync', 'open', 'createReadStream']), promises: Object.freeze(['readFile', 'open']) });

/**
 * True for the path of a file in a folder of stored rides: a string, a URL or bytes, as a reader takes it;
 * never for the folder itself, which is listed and not read.
 * @param {unknown} path
 * @returns {boolean}
 */
export function isStoredRide(path) {
  const text = typeof path === 'string' ? path : path instanceof URL && path.protocol === 'file:' ? decodeURIComponent(path.pathname) : Buffer.isBuffer(path) ? path.toString() : null;
  if (text === null) return false;
  const whole = resolve(text);
  return RIDE_FOLDERS.some((folder) => whole.startsWith(`${at(folder)}${sep}`));
}

/**
 * Lays a watch on the readers of a file system object (Node's `fs`, or one made up for a test): `seen(path)`
 * is called before a file of a stored ride's folder is read, and what it throws is thrown to the one who
 * reads. Asking after a file and listing a folder are no reading. Gives the way back: called, the readers
 * are the ones of before.
 * @param {Record<string, unknown> & { promises?: Record<string, unknown> }} fs
 * @param {(path: string) => void} seen
 * @returns {() => void}
 */
export function watchRides(fs, seen) {
  const undo = [];
  const watch = (holder, name) => {
    const real = holder[name];
    if (typeof real !== 'function') return;
    holder[name] = function watched(path, ...rest) {
      if (isStoredRide(path)) seen(String(path));
      return real.call(this, path, ...rest);
    };
    undo.push(() => { holder[name] = real; });
  };
  for (const name of FILE_READERS.fs) watch(fs, name);
  if (fs.promises) for (const name of FILE_READERS.promises) watch(fs.promises, name);
  return () => { for (const back of undo.splice(0)) back(); };
}
/** The part of the data's folder the data set does not cover (MANIFEST.json, `dataSetHashCovers`). */
const NOT_OF_THE_SET = /^provenance\//;
/** What stands for the sha256 of a file that is not there. */
const NOT_THERE = 'not there';
/** How many letters of a sha256 a line shows, and how many files it names before it counts the rest. */
export const SHA_SHOWN = 12;
const FILES_SHOWN = 3;

const sha256Of = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * The data set as it lies on disk, beside the one the MANIFEST names.
 * `named` is the MANIFEST's dataSetHash, `files` how many files of the set it lists, `apart` the files whose
 * bytes on disk are not the ones the MANIFEST names (or that are not there), each with both sha256.
 * Throws where the MANIFEST is not read or lists no files: then nothing is known of the data, and that is said.
 * @param {string} [dir] the data's folder, from the repo's top
 * @returns {{ dir: string, named: string, files: number, apart: { file: string, named: string, onDisk: string }[] }}
 */
export function dataOnDisk(dir = DATA_DIR) {
  const file = `${dir}/${DATA_MANIFEST}`;
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(at(file), 'utf8'));
  } catch (e) {
    throw new Error(`${file} is not read, so the data on disk is not known to be the data set it names: ${e.message}`);
  }
  const files = manifest?.files;
  if (files === null || typeof files !== 'object' || typeof manifest.dataSetHash !== 'string') {
    throw new Error(`${file} names no files or no dataSetHash, so the data on disk is not known to be the data set it names.`);
  }
  const names = Object.keys(files).filter((name) => !NOT_OF_THE_SET.test(name)).sort();
  const apart = [];
  for (const name of names) {
    const onDisk = existsSync(at(dir, name)) ? sha256Of(readFileSync(at(dir, name))) : NOT_THERE;
    if (onDisk !== files[name]) apart.push({ file: name, named: String(files[name]), onDisk });
  }
  return { dir, named: manifest.dataSetHash, files: names.length, apart };
}

/**
 * The same, for a caller that must not fall where the MANIFEST is not read (tools/lib/replay-run.mjs,
 * openRules: other owners' scripts open the rules for measures that play no stored ride): what dataOnDisk
 * gives, or `{ dir, named: '', files: 0, apart: [], error }` with the words of what it threw.
 * @param {string} [dir] the data's folder, from the repo's top
 * @returns {{ dir: string, named: string, files: number, apart: { file: string, named: string, onDisk: string }[], error?: string }}
 */
export function dataFound(dir = DATA_DIR) {
  try {
    return dataOnDisk(dir);
  } catch (e) {
    return { dir, named: '', files: 0, apart: [], error: String(e?.message ?? e) };
  }
}

/**
 * Why no ride is judged on the data as it lies on disk, in one line that begins with NOT JUDGED; null where
 * the data on disk is the MANIFEST's. Where the data could not be read at all, that is the reason.
 * @param {{ dir: string, named: string, files: number, apart: { file: string, named: string, onDisk: string }[], error?: string }} [found]
 * @returns {string | null}
 */
export function notJudgedWhy(found = dataOnDisk()) {
  if (typeof found.error === 'string') return `${NOT_JUDGED}: ${found.error}`;
  if (found.apart.length === 0) return null;
  const short = (sha) => (sha === NOT_THERE ? sha : sha.slice(0, SHA_SHOWN));
  const shown = found.apart.slice(0, FILES_SHOWN).map((a) => `${found.dir}/${a.file} (on disk ${short(a.onDisk)}, the MANIFEST names ${short(a.named)})`);
  const more = found.apart.length - shown.length;
  return `${NOT_JUDGED}: the data on disk is not the data set ${short(found.named)} the MANIFEST names: ${shown.join(', ')}${more > 0 ? ` and ${more} more of its ${found.files} files` : ''}. ` +
    'The loop\'s refusal reads the MANIFEST\'s hash and does not see it: a ride played here is played on another data set than the one it names, and proves nothing, equal or unequal.';
}

/** The refusal of a ride on data that is not the MANIFEST's: thrown before a step, as the contract's two are. */
export class ReplayDataOnDiskError extends Error {
  /** @param {{ dir: string, named: string, files: number, apart: { file: string, named: string, onDisk: string }[], error?: string }} found */
  constructor(found) {
    super(notJudgedWhy(found) ?? `${NOT_JUDGED}: no reason is known.`);
    this.name = 'ReplayDataOnDiskError';
    this.found = found;
  }
}

/** True for the refusal of a ride on data that is not the MANIFEST's. */
export function isNotJudged(error) {
  return error instanceof Error && error.name === 'ReplayDataOnDiskError';
}

/**
 * Refuses by name (ReplayDataOnDiskError) where what was found of the data is not the MANIFEST's, or was not
 * read; does nothing where it is. A command that plays a stored ride calls it at its start, with nothing
 * given: then the data is read here.
 * @param {string | { dir: string, named: string, files: number, apart: { file: string, named: string, onDisk: string }[], error?: string }} [found]
 *   what was found already (openRules lays it into the rules), or the data's folder to read
 */
export function refuseDataOnDisk(found = DATA_DIR) {
  const read = typeof found === 'string' ? dataFound(found) : found;
  if (notJudgedWhy(read) !== null) throw new ReplayDataOnDiskError(read);
}
