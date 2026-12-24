// node src/ui/carry-layouts.mjs [--check] [--to <folder>]
// Copies the layouts Phase 1 shows (src/ui/layouts/CARRY.json) from research/round7/compose/layouts/ into
// src/ui/layouts/<screen>/, with only blank fills and the LR487 card correction below, and records each hash.
// --check copies nothing and exits 1 when a copy differs from its source or is missing.
// The layouts are not in src/data/ yet; the pipeline takes this over.
// A second source, pipeline/compose/layouts/, holds the build's own composed files (the lead's BUILD-27; never
// under research/). CARRY.json names the moments taken from it under `build`, by screen; each holds
// "not_approved" in its name, and each of its files is named so in MANIFEST.json, by file (`notApproved: true`).
// Where the planning's source holds a file of a name `build` gives, the planning's is carried and the file is
// not named not approved: a file the planning lays takes its place with no line changed, and a moment the
// planning approves under its own name moves by one line, from `build` to `screens`. A moment of `screens` is
// read from the planning's source alone, but for a moment CARRY.json pairs under `inPlace` (the keeper's row
// O2659; src/ui/carry-screen.mjs, inPlace and placedOf): in the windows for which the build's source holds a
// file of the build's moment, the copy under the planning's name is that file's bytes, never filled, and
// MANIFEST.json names it `notApproved: true` and `inPlaceOf`: the build's file. Every other window is the
// planning's. No file of the planning is written.
// The sources are read from the working tree where they are checked out and from the commit on hand where
// they are not (a sparse clone). --to <folder> lays the copies and MANIFEST.json under <folder>/layouts/ and
// not under src/ui/. The carry reads its two sources and writes only its own copies and its manifest.
// A VALUE THE CARRY LAYS (CARRY.json `fills`, by screen and moment). Before cardBands the only edits are
// the fills its moment is named with: a blank of the words of a text key that the source gives no value for,
// because the data's words gained the blank after the planning composed the moment, takes its value here, so
// that a view opened from outside at that moment, which is laid as its file stands, shows no open brace
// (tests/ui/carried-blanks.test.ts; the capture builder's tests/capture/walk-braces.test.ts). The value is read
// from the same file and from src/data/, never typed; the lines of `"vars"` are written in beside the text key's
// line and no other line is touched; a file that gives the value is carried as it stands; a file of a fill that
// holds the text key with other values stops the carry by name. MANIFEST.json names each such copy `filled`.
// PICK (game-plan/GAME-PLAN-text.md l.42 gives the words their blank and says nothing of the composed file; the
// easiest to undo): the day the planning's file gives the value, the line of `fills` is taken out and the
// screen carried again; nothing else moves.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILD, BUILT, NOT_APPROVED, PLANNING, SOURCE, fromOf, inPlaceFaults, laidUnder, momentOf, partsOf, placedOf, sourceOf } from './carry-screen.mjs';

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
/** The values CARRY.json has the carry lay, by screen and moment: each the blank of the words of a text key and where its value is read. */
export const fills = () => carry.fills ?? {};
/** Every element of a layout, at any depth: an element's lists of elements are walked whatever their key. */
function* each(elements) {
  for (const element of Array.isArray(elements) ? elements : []) {
    if (element === null || typeof element !== 'object') continue;
    yield element;
    for (const value of Object.values(element)) if (Array.isArray(value) && value.some((v) => v !== null && typeof v === 'object' && !Array.isArray(v))) yield* each(value);
  }
}
/** The one value the elements of a text key give a blank in a file; the carry stops by name where none or more than one is given. */
function givenBy(layout, { text_key, blank }, name) {
  const values = new Set([...each(layout.elements)].filter((el) => el.text_key === text_key).map((el) => el.vars?.[blank]));
  const [value] = values;
  if (values.size !== 1 || value === undefined) throw new Error(`carry-layouts: ${name}: the words of ${text_key} give ${blank} ${values.size === 1 ? 'no value' : `${values.size} values`}; a fill reads one.`);
  return value;
}
let lands = null;
/** The lands of the data with their levels in order (src/data/levels.json). */
const landsOf = () => (lands ??= JSON.parse(readFileSync(join(root, 'src', 'data', 'levels.json'), 'utf8')).lands);
/**
 * The kinds of value a fill may name under `is`, each read from the file and the data.
 * `level_before`: the level before the one `of` names, in the order of the land whose name in capitals `land`
 * names (the lead's ruling of Dec 6, 2026, 2:41 AM MT on the lock line: "THE LEVEL BEFORE THE LOCKED ONE in the
 * same land (locked 5 shows 4)"; src/ui/binders/land_view.ts `lay` says the same of the real page, and of a
 * land's first level, which names itself).
 */
const KINDS = {
  level_before(layout, fill, name) {
    const caps = givenBy(layout, fill.land, name);
    const land = landsOf().find((l) => l.name.toUpperCase() === caps);
    if (land === undefined) throw new Error(`carry-layouts: ${name}: the data holds no land named ${caps}.`);
    const order = land.levels.map((l) => l.level);
    const level = givenBy(layout, fill.of, name);
    if (!order.includes(level)) throw new Error(`carry-layouts: ${name}: ${land.name} holds no level ${level}.`);
    return order[order.indexOf(level) - 1] ?? level;
  },
};
/** The same value with its keys in one order at every depth. */
const ordered = (value) => (Array.isArray(value) ? value.map(ordered)
  : value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => [k, ordered(v)]))
    : value);
const forPattern = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * The bytes the carry lays for a name ("screen/file") whose source holds `buf`: `buf` itself where its moment
 * has no fill or the file gives every value; else the source's lines with the lines of each value written in
 * after its text key's line. What is written is proved before it is given: read back, it says what the source
 * says with the values laid and nothing more.
 */
export function filled(name, buf) {
  const cut = name.indexOf('/');
  const list = fills()[name.slice(0, cut)]?.[momentOf(name.slice(cut + 1)) ?? ''];
  if (list === undefined) return buf;
  let text = buf.toString('utf8');
  const layout = JSON.parse(text);
  let laid = 0;
  for (const fill of list) {
    const kind = KINDS[fill.is];
    if (kind === undefined) throw new Error(`carry-layouts: ${name}: CARRY.json's fill of ${fill.text_key} names a kind the carry does not know: ${fill.is}.`);
    const holders = [...each(layout.elements)].filter((el) => el.text_key === fill.text_key);
    const open = holders.filter((el) => el.vars?.[fill.blank] === undefined);
    if (open.length === 0) continue;
    if (open.length !== holders.length || open.some((el) => el.vars !== undefined)) throw new Error(`carry-layouts: ${name}: the elements of ${fill.text_key} hold values of their own beside the open ${fill.blank}; the carry lays a value only where none is held.`);
    const value = kind(layout, fill, name);
    const key = JSON.stringify(fill.text_key);
    let lines = 0;
    text = text.replace(new RegExp(`^([ \\t]*)"text_key": ${forPattern(key)}(,?)$`, 'gm'), (_all, indent, comma) => {
      lines += 1;
      return `${indent}"text_key": ${key},\n${indent}"vars": {\n${indent} ${JSON.stringify(fill.blank)}: ${JSON.stringify(value)}\n${indent}}${comma}`;
    });
    if (lines !== open.length) throw new Error(`carry-layouts: ${name}: ${open.length} elements of ${fill.text_key} and ${lines} lines of it; the value was not laid.`);
    for (const el of open) el.vars = { [fill.blank]: value };
    laid += lines;
  }
  if (laid === 0) return buf;
  if (JSON.stringify(ordered(JSON.parse(text))) !== JSON.stringify(ordered(layout))) throw new Error(`carry-layouts: ${name}: the file with its values laid does not read as its source with them; nothing was written.`);
  return Buffer.from(text, 'utf8');
}
// LR487 (a), O571: the number ruled is the visible band, not the corner.
// The carry and the build's Banish composer must give the same hand the same
// corner. Leave every other byte (including Python's 1.0 and final newline policy).
function cardBands(name, buf) {
  if (!name.startsWith('level_up/') && !name.startsWith('banish_confirm/')) return buf;
  const [screen, file] = name.split('/');
  const axis = partsOf(file);
  const fail = () => { throw new Error(`cardBands: unexpected hand or slice in ${name}`); };
  if (!axis || name !== `${screen}/${file}`) fail();
  const { moment, family, size } = axis;
  const prompt = screen === 'banish_confirm';
  const kind = moment.replace(/_not_approved$/, '');
  if (prompt ? !['banish_new', 'banish_carried'].includes(kind) : !carry.screens.level_up.includes(moment)) fail();
  const text = buf.toString('utf8');
  const doc = JSON.parse(text);
  const label = prompt ? `Banish confirm, ${kind}` : `Level-up cards, ${moment}`;
  if (!Buffer.from(text).equals(buf) || doc.screen_id !== screen || doc.screen !== label ||
      doc.shape !== family || doc.text_scale !== size / 100 || !Array.isArray(doc.elements)) fail();
  const [target, old] = {
    computer: [12, 25.588], ipad: [8, 17.059], upright_phone: [6, 12.794], sideways_phone: [6, 12.794],
  }[family] ?? [];
  if (!target) fail();
  // Invert frameIn (kit-register.ts). Round down to the composer's thousandth:
  // even a fraction rounded up would spend part of the quarter-pad.
  const slice = Math.floor(target * 11 / 6.23 * 1000) / 1000;
  if (prompt) {
    const base = kind.replace('_', ' ');
    const suffix = ['dim layer', base, `${base} art`, `${base} line 1`, 'CANCEL', 'BANISH'];
    if (suffix.some((n, i) => doc.elements.at(i - suffix.length)?.name !== n) ||
        doc.elements.at(-suffix.length)?.dim !== 'panel') fail();
    const shades = doc.elements.filter((el) => 'dim' in el).map((el) => el.dim);
    if (shades.length !== 2 || shades[0] !== 'play' || shades[1] !== 'panel') fail();
  }
  const hand = prompt ? doc.elements.slice(0, -6) : doc.elements;
  const cards = hand.filter((el) => el.name?.startsWith('card '));
  const extra = (family === 'sideways_phone' && size > 100) || (family === 'ipad' && size === 150);
  const count = (moment === 'hand_fallback_only' ? 2 : 3) + Number(extra);
  if (cards.length !== count || cards.some((el) => el.part !== 'card.frame.default' || !Array.isArray(el.children))) fail();
  const lines = text.match(/^   "slice_pt": [0-9.]+,$/gm) ?? [];
  if (lines.length !== cards.length || cards.some((el, i) => lines[i] !== `   "slice_pt": ${el.slice_pt},`)) fail();
  if (cards.every((el) => el.slice_pt === slice)) return buf;
  if (cards.some((el) => el.slice_pt !== old)) fail();
  for (const card of cards) card.slice_pt = slice;
  const out = text.replace(/^   "slice_pt": [0-9.]+,$/gm, `   "slice_pt": ${slice},`);
  if (JSON.stringify(JSON.parse(out)) !== JSON.stringify(doc)) fail();
  return Buffer.from(out);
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
  const wrong = Object.keys(carry.inPlace ?? {}).filter((screen) => screen in carry.screens).flatMap((screen) => inPlaceFaults(screen, of(screen).planning.names, of(screen).build.names));
  if (wrong.length > 0) { console.error(`carry-layouts: ${wrong.join('; ')}`); process.exit(1); }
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
    // A file of the build's that stands in place of this name (CARRY.json's `inPlace`), or null.
    const placed = from === PLANNING ? placedOf(screen, file, build.names) : null;
    const own = from === BUILT || placed !== null;
    if (wanted.has(name) && from === PLANNING && build.names.includes(file)) both.push(name);
    const read = placed !== null ? build.read(placed) : (own ? build : planning).read(file);
    // Build files already have the corrected hand and must remain byte-identical.
    const withBlanks = own ? read : filled(name, read);
    const buf = own ? read : cardBands(name, withBlanks);
    const to = join(under, 'layouts', name);
    if (check) {
      if (!existsSync(to) || sum(readFileSync(to)) !== sum(buf)) differ.push(name);
    } else {
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, buf);
    }
    bytes += buf.length;
    if (own) built += 1;
    files[name] = {
      sha256: sum(buf), bytes: buf.length,
      ...(own ? { notApproved: true } : {}),
      ...(placed !== null ? { inPlaceOf: placed } : {}),
      ...(withBlanks !== read ? { filled: true } : {}),
      ...(buf !== withBlanks ? { cardBand: true } : {}),
    };
  }
  if (!check) writeFileSync(join(under, 'layouts', 'MANIFEST.json'), `${JSON.stringify({ source: SOURCE, build: BUILD, missing, files }, null, 1)}\n`);
  if (both.length > 0) console.error(`carry-layouts: both sources hold ${both.length} names; the planning's are carried: ${both.join(', ')}`);
  console.log(`carry-layouts: ${Object.keys(files).length} layouts, ${bytes} bytes; ${built} of them the build's own, not approved; ${missing.length} named in CARRY.json have no file in the source${missing.length ? `: ${missing.join(', ')}` : ''}${check ? `; ${differ.length} copies differ` : ''}`);
  if (check && differ.length) { console.error(differ.join('\n')); process.exit(1); }
}
