// The files of the repo that name a stored ride the tree no longer holds, and the list that holds them.
//
// A stored ride is named by its path by tools, tests and records of many owners (a tool that reads its tape,
// a test that rides it, a proof that says on which ride it was measured). When a set of rides is stored anew
// under other seeds, the old names stay in those files: a tool then reads a file that is not there, a test goes
// red on another owner's seat, a record says a ride nobody can open. This file finds every such name, and
// tests/capture/removed-rides.list.json holds what it found, so that a set which moves the names turns the
// list's test red on the seat that moved them, with every reader of the old names said by its path.
//
// Row O3312's sequel (the lead's word of Dec 12, 2026, 7:38 AM MT, cap82: "one list of every file that still
// names a removed ride, and a test that holds it").
//
// A RIDE'S FILE NAME WITH NO FOLDER BEFORE IT (row O4415; the lead's pr434 (1) (iii), as pr443 (2) gives it, Dec 16, 2026:
// "a file that names a stored ride by its bare name is either a row of the list or is printed by the tool as a
// name not taken, so that no such name passes in silence"). A text may give a ride by its file's name alone
// (`--ride <name>`, a folder joined to a name in code, a proof's field). The list holds a ride by its path, and
// such a name was read past without a word. Now each file that gives one which no folder of stored rides holds
// is printed by the command as NOT TAKEN, with the rides the tree holds of the same level, rider and window.
// PICK (the capture builder's, of the two forms the word leaves): printed, and no row. WHY: a bare name says no
// folder, so the tree cannot tell a stored ride that left from a ride that was never stored (a proof names the
// file of a ride kept under out/, which git never held, by the same shape); a row would say of each that it
// names a removed ride, and the list would hold what nobody can cure. To undo: take bareNamesIn, the `notTaken`
// of removedNames and namesOf, notTakenWords and the print of tools/judged.mjs out, or make rows of them here.
//
// A STORED RIDE NAMED BY A PLACE THAT CLIMBS (row O4420; the lead's pr447 (1), Dec 16, 2026: "The tool takes a
// stored ride named by a climbing place, or prints it as a name not taken, so that no name of a stored ride
// passes in silence"). A test or a tool may open a ride from its own folder: `resolve(here, '../../<folder>/<name>')`.
// The shape of a path let nothing of a path stand before the folder, so such a name was read past, and being
// no bare name it was not printed either. Now a climb before a folder of stored rides (steps of one dot or of
// two, each with its stroke) is read as that folder's path from the root: a row where the tree does not hold
// the ride, as any path.
// PICK (the capture builder's, of the two forms the word leaves): taken, not printed. WHY: here the folder is
// said, so the tree can tell whether it holds the ride, and a set that moves the ride turns the list's test
// red on the seat that moved it, which a printed line would not. The steps of the climb are not counted against
// the file's own folder: a text does not say from where its code resolves (its own folder, the root, a folder
// it joins), and a climb that ends in a folder of stored rides of another place than the root's is then a row
// somebody reads, never a silence. To undo: take CLIMB out of SHAPE, and rideNamesIn back to the whole match.
//
// WHAT THE TREE HOLDS (row O3881; the lead's lb283 (4), Dec 14, 2026: the capture builder's own, a failing test
// first). The files of the repo were the paths of the index, so that a narrowed seat, which lays only some
// folders, can read the list. So a ride that had left the disk and was not yet staged counted as held: the
// list was written and held green for a tree that was not the commit's, and from that commit on it was short
// by the rides that left. Now a path of the index that the tree lays and the disk lacks is no file of the tree
// (repoFiles asks git for them: `ls-files --deleted`, which names no path a narrowed tree leaves out). A path
// a narrowed tree does not lay is a file of the tree as before. Where the taking is (removedNames: a ride is
// held where its path is a file of the repo) no line is turned: it is given other files.
// So a list written before what left is staged is the list written behind the staging, to the byte.
// PICK: a file of the repo that left the disk unstaged is not walked either, and is no file a row may name;
// the same tree as the commit that stages it. To undo: take the third ask out of repoFiles.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RIDE_FOLDERS } from './judged-data.mjs';

/** The list, from the root of the repo. */
export const NAMES_LIST = 'tests/capture/removed-rides.list.json';

/** The command that reads the tree against the list, and the one that writes the list. */
export const NAMES_READ = 'node tools/judged.mjs --names';
export const NAMES_WRITE = `${NAMES_READ} --write`;

/** What the list says it is, at its top. */
export const LIST_WORDS = `Every file of the repo that names a stored ride the tree does not hold, with the rides it names; \`storedNow\` says, for each such ride, the rides the tree holds of the same level, rider and window on another seed. Written by \`${NAMES_WRITE}\`, never by hand; held by tests/capture/removed-rides.test.ts. A file leaves the list when it names no such ride any more: the seat that cures it runs the command and commits this file with the cure (the capture builder's leave, given here in writing, for this one file).`;

/**
 * The folders the walk leaves out, each with why, in the words the list carries.
 * PICK (the lead's word asks for "every file"; the build's records under work/ are written anew by every seat
 * each day and say what was so when they were written: a record that names a ride of that day is true, and a
 * list that held it would go red with each new block of each seat's report. research/, references/ and
 * prompts/ are the planning's: the build's standing rule lets no seat write there, so a name there can be
 * cured by none, and a list of files to cure would hold them for ever). To undo: take a row out.
 */
export const NOT_WALKED = Object.freeze({
  'work/': 'the build\'s records: each says what was so when it was written, and a ride it names was stored then',
  'research/': 'the planning\'s: no seat of the build writes there, so a name there can be cured by none',
  'references/': 'the planning\'s: no seat of the build writes there, so a name there can be cured by none',
  'prompts/': 'the planning\'s: no seat of the build writes there, so a name there can be cured by none',
});

/** The endings of the files the walk reads: text a tool, a test or a record is written in. */
export const TEXT_ENDINGS = Object.freeze(['.ts', '.tsx', '.mjs', '.cjs', '.js', '.json', '.md', '.txt', '.html', '.css', '.py', '.sh', '.yml', '.yaml', '.tsv', '.csv', '.svg']);

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The shape of a stored ride's path in a text: one of the folders of stored rides, then a file's name that
 * begins as a ride's does, with the word of its level (letters, a count, a hyphen, a count, a hyphen: `la1-5-`),
 * and ends in `.json`. A made-up name of a test (`replays/a.json`) has no such word and is no ride's.
 * Before the folder may stand a climb and nothing else of a path (row O4420): steps of `./` or `../`, as a file
 * writes that opens a ride from its own folder. The path is the shape's one group, without the climb.
 */
const NAME = '[a-z]+[0-9]+-[0-9]+-[a-z0-9-]*\\.json';
const CLIMB = '(?:\\.{1,2}/)*';
const SHAPE = new RegExp(`(?<![A-Za-z0-9_./-])${CLIMB}((?:${RIDE_FOLDERS.map(escaped).join('|')})/${NAME})`, 'g');
/** The same file's name with nothing of a path before it: no folder, and not the end of a longer word. */
const BARE = new RegExp(`(?<![A-Za-z0-9_./-])${NAME}`, 'g');

/** The paths of stored rides a text names, each from the root whether or not a climb stands before it, each once, sorted. */
export function rideNamesIn(text) {
  return [...new Set([...String(text).matchAll(SHAPE)].map((found) => found[1]))].sort();
}

/**
 * The file names of a ride's shape a text gives with no folder before them, each once, sorted: no path of a
 * stored ride (rideNamesIn takes those) and no name at the end of another path.
 */
export function bareNamesIn(text) {
  return [...new Set(String(text).match(BARE) ?? [])].sort();
}

/**
 * A ride's name parted at its seed: what stands before the seed's count and what after it. Null for a name
 * with no seed in it.
 */
const partsOf = (ride) => {
  const m = /^(.*-seed-)[0-9]+((?:-[a-z-]+)?\.json)$/.exec(ride);
  return m ? { before: m[1], after: m[2] } : null;
};

/**
 * The rides the tree holds in the place of one it does not: those of the same folder, level, rider and window
 * on another seed, by their names alone, sorted. None where the tree holds no such ride.
 * @param {string} ride a path the tree does not hold
 * @param {string[]} paths the paths of the repo's files
 */
export function storedNow(ride, paths) {
  const parts = partsOf(ride);
  if (!parts) return [];
  return paths.filter((path) => {
    const other = partsOf(path);
    return other !== null && other.before === parts.before && other.after === parts.after && path !== ride;
  }).sort();
}

/** True for a file the walk reads: a text by its ending, in no folder left out, and no stored ride itself. */
export function isWalked(path) {
  if (path === NAMES_LIST) return false;
  if (Object.keys(NOT_WALKED).some((folder) => path.startsWith(folder))) return false;
  if (RIDE_FOLDERS.some((folder) => path.startsWith(`${folder}/`) && path.endsWith('.json'))) return false;
  return TEXT_ENDINGS.some((ending) => path.endsWith(ending));
}

/**
 * What a file that names a ride is, by its path: `test` (a test file: it is ridden and goes red or is skipped),
 * `tool` (code that may open the path), `record` (a proof or a page of words: it says on which ride a thing
 * was measured), `data` (a file a tool or a test reads its rides from).
 */
export function kindOfFile(path) {
  if (/\.test\.tsx?$/.test(path)) return 'test';
  if (/\.(?:ts|tsx|mjs|cjs|js|py|sh)$/.test(path)) return 'tool';
  if (/(?:^|\/)proof\//.test(path) || /\.(?:md|txt|html|tsv|csv)$/.test(path)) return 'record';
  return 'data';
}

/**
 * The files of the repo as the tree holds them: every path of the index with the id of its blob, but one the
 * tree lays and the disk lacks (it left, and is not staged yet: row O3881); and every file of the tree git
 * neither holds nor ignores (no id: it lies on the disk alone). A path of the index may lie on no disk: a
 * narrowed tree lays only some folders, and git names none of those as gone.
 * @param {string} root
 * @returns {{ path: string, id: string | null }[] | null} sorted by path; null where git does not answer
 */
export function repoFiles(root) {
  const ask = (...words) => spawnSync('git', ['-c', 'core.quotePath=false', 'ls-files', '-z', ...words], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
  const held = ask('-s');
  const other = ask('--others', '--exclude-standard');
  const left = ask('--deleted');
  if (held.error || held.status !== 0 || other.error || other.status !== 0 || left.error || left.status !== 0) return null;
  const files = new Map();
  for (const line of held.stdout.split('\0')) {
    const tab = line.indexOf('\t');
    if (tab < 0) continue;
    files.set(line.slice(tab + 1), line.slice(0, tab).split(' ')[1] ?? null);
  }
  for (const path of left.stdout.split('\0')) files.delete(path);
  for (const path of other.stdout.split('\0')) if (path !== '' && !files.has(path)) files.set(path, null);
  return [...files].map(([path, id]) => ({ path, id })).sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/**
 * The texts of blobs as git's own store holds them here, by their ids: for the files of the index a narrowed
 * tree does not lay. Git is asked under GIT_NO_LAZY_FETCH, so it fetches nothing: a blob the store lacks is
 * left out of the answer, and the walk says its file is not read on this seat.
 * @param {string} root
 * @param {string[]} ids
 * @returns {Map<string, string>} id to text
 */
export function storeTexts(root, ids) {
  const out = new Map();
  if (ids.length === 0) return out;
  const res = spawnSync('git', ['cat-file', '--batch'], { cwd: root, input: `${ids.join('\n')}\n`, maxBuffer: 1 << 30, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
  if (res.error || res.status !== 0) return out;
  const bytes = res.stdout;
  let at = 0;
  while (at < bytes.length) {
    const end = bytes.indexOf(10, at);
    if (end < 0) break;
    const [id, kind, size] = bytes.subarray(at, end).toString('utf8').split(' ');
    at = end + 1;
    if (kind !== 'blob') continue; // "<id> missing": the store lacks it
    const length = Number(size);
    out.set(id, bytes.subarray(at, at + length).toString('utf8'));
    at += length + 1;
  }
  return out;
}

/**
 * The rows of the files that name a ride the tree does not hold.
 * A ride is held where its file lies on the disk or its path is a file of the repo; a walked file is read
 * from the disk where it lies there, else from the store by its id, else it is not read.
 * @param {{ path: string, id: string | null }[]} files as repoFiles gives them
 * @param {{ exists: (path: string) => boolean, read: (path: string) => string, stored: (id: string) => string | null }} disk
 * @returns {{ rows: { file: string, kind: string, rides: string[] }[], notRead: string[], notTaken: { file: string, kind: string, names: string[] }[] }}
 *   `notRead`: the walked files that lie neither on the disk nor in the store here, of which nothing can be
 *   said; `notTaken`: the read files that give a ride's file name with no folder before it which no folder of
 *   stored rides holds a file of (bareNamesIn): no row, and said by the command so that none passes in silence
 */
export function removedNames(files, disk) {
  const rows = [];
  const notRead = [];
  const notTaken = [];
  const paths = new Set(files.map((f) => f.path));
  const there = new Map();
  const held = (ride) => {
    if (!there.has(ride)) there.set(ride, paths.has(ride) || disk.exists(ride));
    return there.get(ride);
  };
  for (const { path, id } of files) {
    if (!isWalked(path)) continue;
    const text = disk.exists(path) ? disk.read(path) : id === null ? null : disk.stored(id);
    if (text === null) { notRead.push(path); continue; }
    const rides = rideNamesIn(text).filter((ride) => !held(ride));
    if (rides.length) rows.push({ file: path, kind: kindOfFile(path), rides });
    const names = bareNamesIn(text).filter((name) => !RIDE_FOLDERS.some((folder) => held(`${folder}/${name}`)));
    if (names.length) notTaken.push({ file: path, kind: kindOfFile(path), names });
  }
  return { rows, notRead, notTaken };
}

/** The disk and the store under a root, as removedNames reads them: the store is asked once, for the files not laid. */
export function diskOf(root, files) {
  const exists = (path) => existsSync(join(root, path));
  const texts = storeTexts(root, [...new Set(files.filter((f) => f.id !== null && isWalked(f.path) && !exists(f.path)).map((f) => f.id))]);
  return { exists, read: (path) => readFileSync(join(root, path), 'utf8'), stored: (id) => texts.get(id) ?? null };
}

/**
 * The list as it is written: what it is, what is not walked and why, its rows by file, and for each ride the
 * rows name the rides the tree holds in its place. A row of a file this seat cannot read is carried from the
 * list as it stood (`carried`).
 * @param {{ file: string, kind: string, rides: string[] }[]} rows found on this seat
 * @param {{ file: string, kind: string, rides: string[] }[]} carried rows of the earlier list whose files are not read here
 * @param {string[]} paths the paths of the repo's files
 */
export function listOf(rows, carried, paths) {
  const all = [...rows, ...carried.filter((c) => !rows.some((r) => r.file === c.file))].sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  const rides = [...new Set(all.flatMap((r) => r.rides))].sort();
  return {
    what: LIST_WORDS,
    notWalked: { ...NOT_WALKED },
    storedNow: Object.fromEntries(rides.map((ride) => [ride, storedNow(ride, paths)])),
    rows: all.map((r) => ({ file: r.file, kind: r.kind, rides: [...r.rides] })),
  };
}

/**
 * Where a list parts from what the disk says: a line for each fault, none where it holds.
 * @param {{ what?: string, notWalked?: object, storedNow?: object, rows?: { file: string, kind?: string, rides: string[] }[] }} list the list as read
 * @param {{ file: string, kind: string, rides: string[] }[]} found removedNames().rows
 * @param {string[]} notRead removedNames().notRead
 * @param {string[] | null} files the paths of repoFiles(), or null where git did not answer
 */
export function listFaults(list, found, notRead, files) {
  const faults = [];
  const held = Array.isArray(list?.rows) ? list.rows : [];
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const again = `run \`${NAMES_WRITE}\``;
  for (const f of found) {
    const row = held.find((r) => r.file === f.file);
    if (!row) faults.push(`${f.file} (${f.kind}) names ${f.rides.length === 1 ? 'a ride' : `${f.rides.length} rides`} the tree does not hold (${f.rides.join(', ')}), and the list does not hold the file: cure the file, or ${again} and tell its owner`);
    else if (!same([...row.rides].sort(), f.rides)) faults.push(`${f.file} names ${f.rides.join(', ')} of the rides the tree does not hold, and its row holds ${row.rides.join(', ') || 'none'}: ${again}`);
    else if (row.kind !== f.kind) faults.push(`${f.file} is a ${f.kind} by its path, and its row says ${row.kind}: ${again}`);
  }
  for (const row of held) {
    if (found.some((f) => f.file === row.file)) continue;
    if (notRead.includes(row.file)) continue;
    if (files !== null && !files.includes(row.file)) faults.push(`the list holds ${row.file}, which is no file of the repo: ${again}`);
    else if (files !== null) faults.push(`the list holds ${row.file}, which names no ride the tree lacks any longer: ${again}`);
  }
  if (list?.what !== LIST_WORDS) faults.push(`the list's first words are not the tool's: ${again}`);
  if (JSON.stringify(list?.notWalked ?? null) !== JSON.stringify(NOT_WALKED)) faults.push(`the list's folders not walked are not the tool's: ${again}`);
  if (files !== null) {
    const rides = [...new Set(held.flatMap((r) => r.rides ?? []))].sort();
    const now = Object.fromEntries(rides.map((ride) => [ride, storedNow(ride, files)]));
    if (JSON.stringify(list?.storedNow ?? null) !== JSON.stringify(now)) faults.push(`the list's rides stored now are not the tree's: ${again}`);
  }
  const order = held.map((r) => r.file);
  if (!same(order, [...order].sort())) faults.push(`the rows of the list are not in the order of their files: ${again}`);
  if (new Set(order).size !== order.length) faults.push(`a file stands in the list twice: ${again}`);
  return faults;
}

/**
 * The tree under a root read against its list: what is found, what this seat cannot read, the list as it
 * stands (null where there is none), the list as the tool would write it now, and the faults between the two.
 * Reads the text files git holds and the list; reads no stored ride; writes nothing.
 * @param {string} root
 * @returns {null | { paths: string[], rows: { file: string, kind: string, rides: string[] }[], notRead: string[], notTaken: { file: string, kind: string, names: string[] }[], carried: object[], written: string, faults: string[] }}
 *   null where git does not answer for the files of the repo
 */
export function namesOf(root) {
  const files = repoFiles(root);
  if (files === null) return null;
  const paths = files.map((f) => f.path);
  const { rows, notRead, notTaken } = removedNames(files, diskOf(root, files));
  const file = join(root, NAMES_LIST);
  const list = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  const carried = (Array.isArray(list?.rows) ? list.rows : []).filter((r) => notRead.includes(r.file));
  const written = `${JSON.stringify(listOf(rows, carried, paths), null, 2)}\n`;
  const faults = list === null ? [`${NAMES_LIST} is not there: run \`${NAMES_WRITE}\``] : listFaults(list, rows, notRead, paths);
  if (list !== null && faults.length === 0 && readFileSync(file, 'utf8') !== written) faults.push(`${NAMES_LIST} is not as the tool writes it, to the byte: run \`${NAMES_WRITE}\``);
  return { paths, rows, notRead, notTaken, carried, written, faults };
}

/**
 * What the command prints of one file that gives a ride's file name bare (removedNames, `notTaken`): the file,
 * each name with the rides the tree holds of its level, rider and window in a folder of stored rides, and that
 * it is no row and no fault.
 * @param {{ file: string, kind: string, names: string[] }} entry
 * @param {string[]} paths the paths of the repo's files
 */
export function notTakenWords(entry, paths) {
  const one = entry.names.length === 1;
  const said = entry.names.map((name) => {
    const kin = RIDE_FOLDERS.flatMap((folder) => storedNow(`${folder}/${name}`, paths));
    return `${name} (${kin.length ? `the tree holds of its level, rider and window: ${kin.join(', ')}` : 'the tree holds no ride of its level, rider and window'})`;
  });
  return `NOT TAKEN  ${entry.file} (${entry.kind}) gives ${one ? 'a file name' : `${entry.names.length} file names`} of a ride's shape with no folder before ${one ? 'it' : 'them'}, and no folder of stored rides (${RIDE_FOLDERS.map((folder) => `${folder}/`).join(', ')}) holds a file so named: ${said.join('; ')}. The list holds a ride by its path alone, so this is no row of the list and no fault; where it is a stored ride the tree no longer holds, name it in the file by its path`;
}

/**
 * What a reading says of itself in one line: the files found by their kinds, what this seat could not read, and
 * how many files give a ride's file name bare that is not taken.
 */
export function namesWords(read) {
  const kinds = {};
  for (const r of read.rows) kinds[r.kind] = (kinds[r.kind] ?? 0) + 1;
  const found = read.rows.length === 0 ? 'no file names a stored ride the tree does not hold' : `${read.rows.length} file${read.rows.length === 1 ? '' : 's'} name${read.rows.length === 1 ? 's' : ''} a stored ride the tree does not hold (${Object.entries(kinds).sort().map(([kind, n]) => `${n} ${kind}`).join(', ')})`;
  const unknown = read.notRead.length === 0 ? '' : `; ${read.notRead.length} text file${read.notRead.length === 1 ? '' : 's'} of the repo lie${read.notRead.length === 1 ? 's' : ''} neither on this disk nor in git's store here and ${read.notRead.length === 1 ? 'is' : 'are'} NOT READ on this seat, UNKNOWN (${read.carried.length} row${read.carried.length === 1 ? '' : 's'} of the list carried for them), the first ${read.notRead[0]}`;
  const bare = read.notTaken?.length ?? 0;
  const untaken = bare === 0 ? '' : `; ${bare} file${bare === 1 ? ' gives' : 's give'} a ride's file name with no folder before it that no folder of stored rides holds, NOT TAKEN for a ride and no row (each printed above)`;
  return `${found}${unknown}${untaken}`;
}
