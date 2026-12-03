// node src/ui/carry-layouts.mjs [--check] [--to <folder>]
// Copies the layouts Phase 1 shows (src/ui/layouts/CARRY.json) from research/round7/compose/layouts/ into
// src/ui/layouts/<screen>/, byte for byte, and writes src/ui/layouts/MANIFEST.json with the sha256 of each.
// --check copies nothing and exits 1 when a copy differs from its source or is missing.
// The layouts are not in src/data/ yet; the pipeline takes this over.
// A second source, pipeline/compose/layouts/, holds the build's own composed files (the lead's BUILD-27; never
// under research/). CARRY.json names the moments taken from it under `build`, by screen; each holds
// "not_approved" in its name, and each of its files is named so in MANIFEST.json, by file (`notApproved: true`).
// Where the planning's source holds a file of a name `build` gives, the planning's is carried and the file is
// not named not approved: a file the planning lays takes its place with no line changed, and a moment the
// planning approves under its own name moves by one line, from `build` to `screens`. A moment of `screens` is
// read from the planning's source alone.
// The sources are read from the working tree where they are checked out and from the commit on hand where
// they are not (a sparse clone). --to <folder> lays the copies and MANIFEST.json under <folder>/layouts/ and
// not under src/ui/. The carry reads its two sources and writes only its own copies and its manifest.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILD, BUILT, NOT_APPROVED, PLANNING, SOURCE, fromOf, laidUnder, sourceOf } from './carry-screen.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const carry = JSON.parse(readFileSync(join(here, 'layouts', 'CARRY.json'), 'utf8'));
const sum = (buf) => createHash('sha256').update(buf).digest('hex');

/** The file names of a list of moments by screen: each moment at every family and every Text size. */
function namesOf(screens) {
  const out = [];
  for (const [screen, moments] of Object.entries(screens)) {
    for (const moment of moments) for (const family of carry.families) for (const size of carry.textSizes) {
      out.push(`${screen}/${moment}_${family}${size === carry.textSizes[0] ? '' : `_t${size}`}.json`);
    }
  }
  return out;
}
/** The moments CARRY.json takes from the build's source, by screen. */
export const buildMoments = () => carry.build ?? {};
/** The names CARRY.json gives the build's source. */
export const buildNames = () => namesOf(buildMoments());
/** Every name CARRY.json carries: the planning's, then the build's own. */
export function carriedNames() {
  return [...namesOf(carry.screens), ...buildNames()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const under = laidUnder(process.argv);
  if (!existsSync(join(root, SOURCE)) && !existsSync(join(root, '.git'))) {
    console.error(`carry-layouts: ${SOURCE} is not checked out and there is no commit to read it from. Nothing was compared.`);
    process.exit(check ? 0 : 1);
  }
  const unnamed = Object.entries(buildMoments()).flatMap(([screen, moments]) => moments.filter((m) => !m.includes(NOT_APPROVED)).map((m) => `${screen}/${m}`));
  if (unnamed.length > 0) { console.error(`carry-layouts: a moment of CARRY.json's \`build\` whose name does not hold "${NOT_APPROVED}" is not carried: ${unnamed.join(', ')}`); process.exit(1); }
  const sources = new Map();
  const of = (screen) => {
    if (!sources.has(screen)) sources.set(screen, { planning: sourceOf(screen, SOURCE), build: sourceOf(screen, BUILD) });
    return sources.get(screen);
  };
  const wanted = new Set(buildNames());
  const files = {};
  const missing = [];
  const differ = [];
  const both = [];
  let bytes = 0;
  let built = 0;
  for (const name of carriedNames()) {
    const cut = name.indexOf('/');
    const screen = name.slice(0, cut), file = name.slice(cut + 1);
    const { planning, build } = of(screen);
    // A moment of `screens` is read from the planning's source alone; a moment of `build` from the planning's where it holds the name.
    const from = fromOf(file, planning.names, wanted.has(name) ? build.names : []);
    if (from === null) { missing.push(name); continue; }
    const own = from === BUILT;
    if (wanted.has(name) && from === PLANNING && build.names.includes(file)) both.push(name);
    const buf = (own ? build : planning).read(file);
    const to = join(under, 'layouts', name);
    if (check) {
      if (!existsSync(to) || sum(readFileSync(to)) !== sum(buf)) differ.push(name);
    } else {
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, buf);
    }
    bytes += buf.length;
    if (own) built += 1;
    files[name] = own ? { sha256: sum(buf), bytes: buf.length, notApproved: true } : { sha256: sum(buf), bytes: buf.length };
  }
  if (!check) writeFileSync(join(under, 'layouts', 'MANIFEST.json'), `${JSON.stringify({ source: SOURCE, build: BUILD, missing, files }, null, 1)}\n`);
  if (both.length > 0) console.error(`carry-layouts: both sources hold ${both.length} names; the planning's are carried: ${both.join(', ')}`);
  console.log(`carry-layouts: ${Object.keys(files).length} layouts, ${bytes} bytes; ${built} of them the build's own, not approved; ${missing.length} named in CARRY.json have no file in the source${missing.length ? `: ${missing.join(', ')}` : ''}${check ? `; ${differ.length} copies differ` : ''}`);
  if (check && differ.length) { console.error(differ.join('\n')); process.exit(1); }
}
