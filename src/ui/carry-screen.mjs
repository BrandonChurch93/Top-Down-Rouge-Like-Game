// node src/ui/carry-screen.mjs <screen> [<screen> ...] [--check]
// Carries one screen by its folder alone: copies every composed layout of
// research/round7/compose/layouts/<screen>/ into src/ui/layouts/<screen>/, byte for byte, and writes
// src/ui/carry/<screen>.json with the screen's moments and the sha256 of each copy. Nothing shared is
// written: src/ui/layouts/CARRY.json and MANIFEST.json (the screens of Phase 1) stay as they are, so two
// people carry two screens without touching one file. tests/ui/carry.test.ts reads both.
// The source is read from the working tree where research/ is checked out, and from the commit on hand
// (git cat-file) where it is not, so a sparse clone carries without checking research/ out.
// A moment is held where the source holds it: the list's `files` is the truth. A moment the source composed
// for fewer families than four (a panel of the upright phone only) is carried so, and the gaps are printed.
// --check copies nothing and exits 1 when a copy differs from its source or is missing.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const SOURCE = 'research/round7/compose/layouts';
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
const git = (args) => execFileSync('git', args, { cwd: root, maxBuffer: BATCH_BYTES });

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

/** The lists of src/ui/carry/: a screen each, as { screen, source, moments, files }. */
export function screenLists() {
  if (!existsSync(LISTS)) return [];
  return readdirSync(LISTS).filter((f) => f.endsWith('.json')).sort().map((f) => ({ screen: f.slice(0, -'.json'.length), ...JSON.parse(readFileSync(join(LISTS, f), 'utf8')) }));
}
/** Every layout the lists of src/ui/carry/ name, as "screen/file": the files of each list. */
export function screenNames() {
  return screenLists().flatMap((list) => Object.keys(list.files).map((file) => `${list.screen}/${file}`));
}
/** The sha256 and the bytes of every copy the lists name, by "screen/file". */
export function screenSums() {
  return Object.fromEntries(screenLists().flatMap((list) => Object.entries(list.files).map(([file, told]) => [`${list.screen}/${file}`, told])));
}

/** The files of a screen's folder in the source, and how to read one. */
function sourceOf(screen) {
  const folder = `${SOURCE}/${screen}`;
  if (existsSync(join(root, folder))) return { names: readdirSync(join(root, folder)).sort(), read: (name) => readFileSync(join(root, folder, name)) };
  const names = git(['ls-tree', '--name-only', 'HEAD', `${folder}/`]).toString().split('\n').filter((line) => line !== '').map((line) => line.slice(folder.length + 1)).sort();
  // One git for the whole folder, not one a file: a screen of some hundred layouts is read in a moment.
  let held = null;
  const all = () => {
    if (held !== null) return held;
    held = new Map();
    const out = execFileSync('git', ['cat-file', '--batch'], { cwd: root, maxBuffer: BATCH_BYTES, input: names.map((name) => `HEAD:${folder}/${name}\n`).join('') });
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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const screens = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  if (screens.length === 0) { console.error('carry-screen: name a screen (its folder in research/round7/compose/layouts/).'); process.exit(1); }
  let bad = 0;
  for (const screen of screens) {
    if (screen in shared.screens) { console.error(`carry-screen: "${screen}" is a screen of src/ui/layouts/CARRY.json; it is carried by src/ui/carry-layouts.mjs.`); bad += 1; continue; }
    const source = sourceOf(screen);
    // The packs' own moments are not carried here: they stand under src/packs/layouts/ (src/packs/carry.mjs).
    const layouts = source.names.filter((name) => momentOf(name) !== null && !name.startsWith(PACKS_HEAD));
    if (layouts.length === 0) { console.error(`carry-screen: the source holds no layout of "${screen}".`); bad += 1; continue; }
    const moments = [...new Set(layouts.map(momentOf))].sort();
    const missing = moments.flatMap((moment) => TAILS.map((t) => `${moment}${t.tail}`)).filter((name) => !layouts.includes(name));
    const files = {};
    const differ = [];
    let bytes = 0;
    for (const name of layouts) {
      const buf = source.read(name);
      const to = join(here, 'layouts', screen, name);
      if (check) { if (!existsSync(to) || sum(readFileSync(to)) !== sum(buf)) differ.push(name); }
      else { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, buf); }
      bytes += buf.length;
      files[name] = { sha256: sum(buf), bytes: buf.length };
    }
    if (!check) { mkdirSync(LISTS, { recursive: true }); writeFileSync(join(LISTS, `${screen}.json`), `${JSON.stringify({ source: SOURCE, moments, files }, null, 1)}\n`); }
    console.log(`carry-screen: ${screen}: ${moments.length} moments, ${layouts.length} layouts, ${bytes} bytes; ${missing.length} of a moment's files are not in the source${missing.length ? `: ${missing.join(', ')}` : ''}${check ? `; ${differ.length} copies differ` : ''}`);
    if (differ.length > 0) bad += 1;
    if (differ.length > 0) console.error(differ.join('\n'));
  }
  process.exit(bad > 0 ? 1 : 0);
}
