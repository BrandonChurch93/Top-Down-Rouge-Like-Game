// node src/ui/carry-screen.mjs <screen> [<screen> ...] [--check] [--fetch]
// Carries one screen by its folder alone: copies every composed layout of
// research/round7/compose/layouts/<screen>/ into src/ui/layouts/<screen>/, byte for byte, and writes
// src/ui/carry/<screen>.json with the screen's moments and the sha256 of each copy. Nothing shared is
// written: src/ui/layouts/CARRY.json and MANIFEST.json (the screens of Phase 1) stay as they are, so two
// people carry two screens without touching one file. tests/ui/carry.test.ts reads both.
// The source is read from the working tree where research/ is checked out, and from the commit on hand
// (git cat-file) where it is not, so a sparse clone carries without checking research/ out.
// NOTHING IS ASKED OF THE REMOTE BY ITSELF (row O3328; the lead's ruling: "a test of main draws nothing from
// the remote by itself"). Where the clone lacks files of a source, the carry stops and says how many; no test
// that starts this file or reads a source through it (tests/ui/carry.test.ts, carried-blanks.test.ts,
// carry-screen.test.ts) gives the leave. --fetch is the leave, typed by a hand: ONE request then brings them.
// A moment is held where the source holds it: the list's `files` is the truth. A moment the source composed
// for fewer families than four (a panel of the upright phone only) is carried so, and the gaps are printed.
// --check copies nothing and exits 1 when a copy differs from its source or is missing.
// A second source, pipeline/compose/layouts/<screen>/, holds the build's own composed files (the lead's BUILD-27:
// a mended or a new composed file stands there, never under research/). A file of it is carried beside the
// planning's and named not approved, by file, in the list (`notApproved: true`), and its moment in the list's
// `build.moments`; `moments` stays the planning's. Where both sources hold a file of one name the planning's is
// carried and the build's is not, so a file the planning lays takes its place with no line changed. A build's
// file whose moment's name does not hold "not_approved" stops the carry.
// --to <folder> lays the copies and the lists under that folder (layouts/, carry/) and not under src/ui/.
// A moment named in src/ui/layouts/CARRY.json's `heldBack` for the screen is not carried (heldBack below).
// One exception to "the planning's is carried where both hold a name" (the keeper's row O2659; the lead's ruling
// s2ao of Dec 10, 2026): a moment of the build's that CARRY.json pairs with a planning's under `inPlace` stands
// IN PLACE of it. In each window (family and text size) for which the build's source holds a file of that
// moment, the copy under the PLANNING'S name is the build's bytes, and the list names it `notApproved: true`
// and `inPlaceOf`: the build's file. Every other window is the planning's, byte for byte. The build's moment is
// carried under no name of its own and is no moment of the list. No file of the planning is read otherwise or
// written (inPlace, placedOf below; src/ui/carry-layouts.mjs does the same for the screens of CARRY.json).
// The carry reads its two sources and writes only its own copies and lists.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
/** The planning's composed layouts. */
export const SOURCE = 'research/round7/compose/layouts';
/** The build's own composed layouts (pipeline/compose/, G2's): each not approved. */
export const BUILD = 'pipeline/compose/layouts';
/** What the name of every moment of the build's source holds. */
export const NOT_APPROVED = 'not_approved';
const LISTS = join(here, 'carry');
const shared = JSON.parse(readFileSync(join(here, 'layouts', 'CARRY.json'), 'utf8'));
const sum = (buf) => createHash('sha256').update(buf).digest('hex');
/** The most bytes one answer of git may hold: a tool's limit, far over any screen's layouts. */
const BATCH_BYTES = 1 << 28;
const LINE_FEED = '\n'.charCodeAt(0);
/**
 * The head of a moment that is the packs' own (game-plan/PACKS.md section 2: a build made with `packs` off
 * holds no door, no Settings row and no purchase code; src/packs/carry.mjs carries Main's so). Every file of
 * src/ui/layouts/ is in every build, so a moment of this head is no file of it.
 */
export const PACKS_HEAD = 'packs_';
const git = (args, more = {}) => execFileSync('git', args, { cwd: root, maxBuffer: BATCH_BYTES, ...more });
/** The word of the command line that gives leave to ask the remote for the files the clone lacks (`gather`). */
export const FETCH = '--fetch';
/** Whether the leave is given: this file started by a hand with the word. A file that imports this one never gives it. */
const LEAVE = process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes(FETCH);
/** What git is told so that it fetches no file by itself: the clone answers `missing` and the remote is not asked. */
const noFetch = () => ({ ...process.env, GIT_NO_LAZY_FETCH: '1' });

/**
 * The ids of the files of a source the commit on hand names and the clone lacks, asked of the clone alone:
 * nothing is asked of the remote. Throws where git cannot say.
 * @param {string} from
 * @param {(args: string[], more?: { input?: string; env?: Record<string, string>; stdio?: unknown }) => { toString(): string }} run
 * @returns {string[]}
 */
function lackingOf(from, run) {
  // "<mode> blob <id>\t<path>" a line; a file the clone lacks is answered "<id> missing" when git may not fetch it.
  const ids = [...new Set(run(['ls-tree', '-r', 'HEAD', `${from}/`]).toString().split('\n').filter((line) => line !== '').map((line) => line.split('\t')[0].split(' ')[2]))];
  if (ids.length === 0) return [];
  const told = run(['cat-file', '--batch-check'], { input: ids.join('\n') + '\n', env: noFetch() }).toString().split('\n');
  return told.filter((line) => line.endsWith(' missing')).map((line) => line.split(' ')[0]);
}
/**
 * How many files of a source the clone lacks; nothing is asked of the remote. Where git cannot say: none,
 * and the reading goes on and stops by itself where a file is not given.
 * @param {string} from
 * @param {(args: string[], more?: { input?: string; env?: Record<string, string>; stdio?: unknown }) => { toString(): string }} [run]
 * @returns {number}
 */
export function lacked(from, run = git) {
  try { return lackingOf(from, run).length; } catch { return 0; }
}

/**
 * In a partial clone the files of a source that is not checked out are not in the clone: asked one by one,
 * each is a request of its own to the server (a whole carry of 3,914 files ran 413.7 s so, the trial t30's one
 * red: the lead's mail of Dec 3, 2026, 9:13 AM MT). So ONE request brings every file of it the clone lacks.
 * `run` is git (a test gives its own and counts the requests).
 * THIS IS THE ONE PLACE OF THE FILE THAT ASKS THE REMOTE, and the reading of a source comes to it by the leave
 * alone (`--fetch`, row O3328): without it `sourceOf` counts what lacks (`lacked`) and stops.
 * Returns how many files the clone lacked. Where git cannot say or cannot fetch, nothing is asked here and
 * the reading goes on as before.
 * @param {string} from
 * @param {(args: string[], more?: { input?: string; env?: Record<string, string>; stdio?: unknown }) => { toString(): string }} [run]
 * @returns {number}
 */
export function gather(from, run = git) {
  let lacking = [];
  try {
    lacking = lackingOf(from, run);
    if (lacking.length === 0) return 0;
    const remote = run(['config', '--get-regexp', '^remote\\..*\\.promisor$']).toString().split('\n')[0].split('.')[1];
    // What git itself asks when it lacks a file, for all of them at once.
    run(['-c', 'fetch.negotiationAlgorithm=noop', 'fetch', remote, '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no', '--filter=blob:none', '--stdin'], { input: lacking.join('\n') + '\n', stdio: ['pipe', 'ignore', 'ignore'] });
  } catch { /* no git, no commit, no server: the batch below asks as it did */ }
  return lacking.length;
}
/** The sources already asked in this run, each with how many of its files the clone lacked. */
const gathered = new Map();

/** The tails a layout's name may end on: a family, then a text size past the first. */
const TAILS = shared.families.flatMap((family) => shared.textSizes.map((size) => ({ family, size, tail: `_${family}${size === shared.textSizes[0] ? '' : `_t${size}`}.json` })));
/** What a layout's file name tells: its moment, its family and its text size; null when the name is not a layout's. */
export function partsOf(file) {
  // The longest tail that fits, should one family's name ever end another's.
  const found = TAILS.filter((t) => file.endsWith(t.tail)).sort((a, b) => b.tail.length - a.tail.length)[0];
  return found === undefined ? null : { moment: file.slice(0, -found.tail.length), family: found.family, size: found.size };
}
/** The moment a layout's file name tells, or null when the name is not a layout's. */
export const momentOf = (file) => partsOf(file)?.moment ?? null;

/** The lists of src/ui/carry/: a screen each, as { screen, source, moments, files } and, where the build's source gave a file, { build: { source, moments } }. */
export function screenLists() {
  if (!existsSync(LISTS)) return [];
  return readdirSync(LISTS).filter((f) => f.endsWith('.json')).sort().map((f) => ({ screen: f.slice(0, -'.json'.length), ...JSON.parse(readFileSync(join(LISTS, f), 'utf8')) }));
}
/** Every moment a list names: the planning's, then the build's own. */
export const listMoments = (list) => [...list.moments, ...(list.build?.moments ?? [])];
/** Every layout the lists of src/ui/carry/ name, as "screen/file": the files of each list. */
export function screenNames() {
  return screenLists().flatMap((list) => Object.keys(list.files).map((file) => `${list.screen}/${file}`));
}
/** The sha256 and the bytes of every copy the lists name, by "screen/file". */
export function screenSums() {
  return Object.fromEntries(screenLists().flatMap((list) => Object.entries(list.files).map(([file, told]) => [`${list.screen}/${file}`, told])));
}

/** The files of a screen's folder in a source, and how to read one. A screen the source does not hold has no file. */
export function sourceOf(screen, from = SOURCE) {
  const folder = `${from}/${screen}`;
  if (existsSync(join(root, folder))) return { names: readdirSync(join(root, folder)).sort(), read: (name) => readFileSync(join(root, folder, name)) };
  const names = git(['ls-tree', '--name-only', 'HEAD', `${folder}/`]).toString().split('\n').filter((line) => line !== '').map((line) => line.slice(folder.length + 1)).sort();
  // One git for the whole folder, not one a file: a screen of some hundred layouts is read in a moment.
  let held = null;
  const all = () => {
    if (held !== null) return held;
    held = new Map();
    if (!gathered.has(from)) gathered.set(from, LEAVE ? gather(from) : lacked(from));
    // No leave, and the clone lacks files of the source: the carry stops here and asks the remote nothing.
    if (!LEAVE && gathered.get(from) > 0) throw new Error(`carry-screen: the clone lacks ${gathered.get(from)} files of ${from}, and nothing is asked of the remote by itself; with the leave, ONE request brings them: node src/ui/carry-screen.mjs <screen> ${FETCH}`);
    // Without the leave git is told to fetch no file by itself either: a file it lacks is answered `missing` below.
    const out = git(['cat-file', '--batch'], { input: names.map((name) => `HEAD:${folder}/${name}\n`).join(''), ...(LEAVE ? {} : { env: noFetch() }) });
    let at = 0;
    for (const name of names) {
      // Each answer: "<id> blob <bytes>", a line feed, the bytes, a line feed.
      const end = out.indexOf(LINE_FEED, at);
      const head = out.subarray(at, end).toString().split(' ');
      if (head[1] !== 'blob') throw new Error(`carry-screen: git did not give ${folder}/${name} (${head.join(' ')}).`);
      const size = Number(head[2]);
      held.set(name, out.subarray(end + 1, end + 1 + size));
      at = end + 1 + size + 1;
    }
    return held;
  };
  return { names, read: (name) => all().get(name) };
}

/**
 * The build's moments that stand in place of a planning's, for a screen: CARRY.json's `inPlace`, as
 * { the planning's moment: the build's moment }.
 */
export const inPlace = (screen) => shared.inPlace?.[screen] ?? {};
/**
 * The build's file that stands in place of a planning's name, of the names the build's source holds (`offered`):
 * the build's moment CARRY.json pairs with the name's moment, with the name's own tail (its family and text
 * size), where the source holds that file; else null, and the planning's file is the copy.
 */
export function placedOf(screen, name, offered) {
  const parts = partsOf(name);
  const own = parts === null ? undefined : inPlace(screen)[parts.moment];
  if (own === undefined) return null;
  const file = `${own}${name.slice(parts.moment.length)}`;
  return offered.includes(file) ? file : null;
}
/**
 * What is wrong with a screen's `inPlace`, in words, of the names its two sources hold; none where it stands:
 * the build's moment is named not approved, and each file of it stands in place of a file the planning holds.
 */
export function inPlaceFaults(screen, planned, offered) {
  const faults = [];
  for (const [moment, own] of Object.entries(inPlace(screen))) {
    if (!own.includes(NOT_APPROVED)) faults.push(`${screen}: the moment ${own} that stands in place of ${moment} does not hold "${NOT_APPROVED}" in its name`);
    for (const file of offered.filter((name) => momentOf(name) === own)) {
      const name = `${moment}${file.slice(own.length)}`;
      if (!planned.includes(name)) faults.push(`${screen}: ${file} stands in place of ${name}, and the planning's source holds no such file`);
    }
  }
  return faults;
}

/** The two a copy may come from. */
export const PLANNING = 'planning';
export const BUILT = 'build';
/**
 * The source a name is carried from, of the names each source holds: the planning's where it holds the name
 * (also where the build's does: the planning's wins), else the build's where it holds it, else none.
 */
export const fromOf = (name, planned, offered) => (planned.includes(name) ? PLANNING : offered.includes(name) ? BUILT : null);
/**
 * What the two sources give of a screen's layouts: the names carried, in order; the build's own among them
 * (`built`); the names both sources hold (`both`: the planning's is the one carried); the planning's names
 * whose copy is a file of the build's that stands in place (`placed`: the name, then that file; inPlace above);
 * what is wrong with the screen's `inPlace` (`faults`); how to read a name.
 * `keep` says which names of a folder are the screen's layouts.
 */
export function carriedOf(screen, keep) {
  const planning = sourceOf(screen, SOURCE);
  const build = sourceOf(screen, BUILD);
  const planned = planning.names.filter(keep);
  // A moment that stands in place of a planning's is carried under the planning's name, never under its own.
  const stood = Object.values(inPlace(screen));
  const offered = build.names.filter(keep).filter((name) => !stood.includes(momentOf(name)));
  const both = offered.filter((name) => fromOf(name, planned, offered) === PLANNING);
  const built = offered.filter((name) => fromOf(name, planned, offered) === BUILT);
  const placed = Object.fromEntries(planned.map((name) => [name, placedOf(screen, name, build.names)]).filter(([, file]) => file !== null));
  const read = (name) => (name in placed ? build.read(placed[name]) : built.includes(name) ? build.read(name) : planning.read(name));
  return { names: [...planned, ...built].sort(), built, both, placed, faults: inPlaceFaults(screen, planned, build.names), read };
}
/**
 * The moments of a screen that are not carried yet, by the shared list's `heldBack` (src/ui/layouts/CARRY.json:
 * each with why). A screen is carried by its folder alone, so a moment the build cannot show yet (a picture no
 * kit holds, a state no screen answers) is named there and left in the source until its reason is gone.
 */
export const heldBack = (screen) => Object.keys(shared.heldBack?.[screen] ?? {});
/** The folder the copies and the lists are laid under: src/ui/, or the one named after --to. */
export function laidUnder(argv) {
  const at = argv.indexOf('--to');
  return at < 0 ? here : argv[at + 1];
}
/** The words of the command line that are not a switch, nor the folder of --to. */
export const plainWords = (argv) => argv.slice(2).filter((arg, i, all) => !arg.startsWith('--') && all[i - 1] !== '--to');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const under = laidUnder(process.argv);
  const screens = plainWords(process.argv);
  if (screens.length === 0) { console.error('carry-screen: name a screen (its folder in research/round7/compose/layouts/).'); process.exit(1); }
  let bad = 0;
  for (const screen of screens) {
    if (screen in shared.screens) { console.error(`carry-screen: "${screen}" is a screen of src/ui/layouts/CARRY.json; it is carried by src/ui/carry-layouts.mjs.`); bad += 1; continue; }
    // The packs' own moments are not carried here: they stand under src/packs/layouts/ (src/packs/carry.mjs).
    const held = heldBack(screen);
    const source = carriedOf(screen, (name) => momentOf(name) !== null && !name.startsWith(PACKS_HEAD) && !held.includes(momentOf(name)));
    const layouts = source.names;
    if (layouts.length === 0) { console.error(`carry-screen: the source holds no layout of "${screen}".`); bad += 1; continue; }
    const unnamed = source.built.filter((name) => !momentOf(name).includes(NOT_APPROVED));
    if (unnamed.length > 0) { console.error(`carry-screen: ${screen}: a file of ${BUILD} whose moment's name does not hold "${NOT_APPROVED}" is not carried: ${unnamed.join(', ')}`); bad += 1; continue; }
    if (source.faults.length > 0) { console.error(`carry-screen: ${source.faults.join('; ')}`); bad += 1; continue; }
    const placed = Object.keys(source.placed).length;
    const builtMoments = [...new Set(source.built.map(momentOf))].sort();
    const moments = [...new Set(layouts.filter((name) => !source.built.includes(name)).map(momentOf))].sort();
    const all = [...moments, ...builtMoments];
    const missing = all.flatMap((moment) => TAILS.map((t) => `${moment}${t.tail}`)).filter((name) => !layouts.includes(name));
    const files = {};
    const differ = [];
    let bytes = 0;
    for (const name of layouts) {
      const buf = source.read(name);
      const to = join(under, 'layouts', screen, name);
      if (check) { if (!existsSync(to) || sum(readFileSync(to)) !== sum(buf)) differ.push(name); }
      else { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, buf); }
      bytes += buf.length;
      files[name] = name in source.placed ? { sha256: sum(buf), bytes: buf.length, notApproved: true, inPlaceOf: source.placed[name] }
        : source.built.includes(name) ? { sha256: sum(buf), bytes: buf.length, notApproved: true } : { sha256: sum(buf), bytes: buf.length };
    }
    // A screen the build's source gives nothing keeps its list as it was, to the byte.
    const list = builtMoments.length === 0 ? { source: SOURCE, moments, files } : { source: SOURCE, build: { source: BUILD, moments: builtMoments }, moments, files };
    if (!check) { mkdirSync(join(under, 'carry'), { recursive: true }); writeFileSync(join(under, 'carry', `${screen}.json`), `${JSON.stringify(list, null, 1)}\n`); }
    if (source.both.length > 0) console.error(`carry-screen: ${screen}: both sources hold ${source.both.length} names; the planning's are carried: ${source.both.join(', ')}`);
    console.log(`carry-screen: ${screen}: ${all.length} moments, ${layouts.length} layouts, ${bytes} bytes; ${source.built.length} of them the build's own, not approved${placed > 0 ? `, and ${placed} the build's in place of the planning's, not approved` : ''}; ${missing.length} of a moment's files are not in the source${missing.length ? `: ${missing.join(', ')}` : ''}${check ? `; ${differ.length} copies differ` : ''}`);
    if (differ.length > 0) bad += 1;
    if (differ.length > 0) console.error(differ.join('\n'));
  }
  process.exit(bad > 0 ? 1 : 0);
}
