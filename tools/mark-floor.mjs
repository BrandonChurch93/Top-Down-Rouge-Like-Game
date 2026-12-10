// The contrast screen of a painted danger mark against its floor, in Node (R37 of kit/REQUESTS.md).
//
//   node tools/mark-floor.mjs <marked still.png> <bare still.png> [--palette <name>] [--edge RRGGBB]
//       one pair: the still with the marks painted and the same still with the painted floor and no mark.
//   node tools/mark-floor.mjs --check [--list <file>]
//       every pair of the list, a land a line; writes out/work/mark-floor/check.json. Exit 0 only if every
//       pair of the list is there and passes.
//
// The measure is tools/lib/mark-floor.mjs: the plan's screen (game-plan/GAME-PLAN-settings.md, `Paint
// dimensions and checks`), by the method of the marks' painter's src/world/marks/dev/screen.py. The numbers
// are read from the plan's sentence, the colours from the plan's table of palettes as the data holds it, the
// palette in use from the data's setting `danger_mark_palette`. `--edge` names the colour of the outer edge
// in use when it is not the palette's `Dark outer rim`: the screen is the same, held on the edge painted.
//
// The list. PICK (R37 says "on a still of each land's floor as the lands come" and names no list; the stills
// are made in a browser by the marks' painter's own still.mjs and git ignores them): the list is the marks'
// painter's file src/world/marks/dev/screens.json, `{ "screens": [ { "land", "marked", "bare", "palette"?,
// "edge"?, "made"? } ] }`: the two stills of a land by their paths in the repo, and in `made` the words of
// the command that makes them. This command makes no still: a still that is not there is said with `made`,
// and fails the check. Easy to undo: MARK_FLOOR.list below, or `--list`.
// What is not measured here (STATED): paint outside the painted footprint (the plan's same sentence; two
// stills cannot show it: the marks' own test holds it); whether a still is of this build; a JPEG or a WebP.
//
// A row that names `over` (the marks' painter's request, ruled YES by the lead Dec 6, 2026, 8:36 AM MT;
// kit/REQUESTS.md, the row after R199: "a row ... that names 'over' (a still of the same tick with the thing
// over the mark) is also counted by readThroughOf of src/world/marks/dev/read-through.mjs and fails on its
// faults; a row with no 'over' is judged as today"): `over` is the path of one such still or a list of
// paths (the lead: "the floor judges any one still a row names"; the painter's yes of 1:35 PM MT). Each is
// counted with on = the still of `over`, off = `marked`, offBare = `bare`, the pair's two colours and the
// plan's law; the count's floor and its run are the reader's own (READ_THROUGH) and are not handed in. The
// row then says a line more a still and fails on the pair's faults and the count's together.
// The reader is BORROWED from the marks' painter and is loaded only by --check. PICK (the request does not
// say what a tree without the reader does; kit/REQUESTS.md, the row after R199): a row that names `over`
// on such a tree FAILS by name, for its still was not counted; rows with no `over` are judged all the
// same. To undo: `MARK_FLOOR.reader` and the one fault under "the reader" in checkOf.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { decodePng, sha256 } from './lib/png.mjs';
import { colourOf, hexOf, lawOf, lineOf, noteOf, paletteOf, screenOf } from './lib/mark-floor.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const MARK_FLOOR = {
  plan: 'game-plan/GAME-PLAN-settings.md',
  tables: 'src/data/plan-tables/GAME-PLAN-settings.json',
  settings: 'src/data/settings.json',
  setting: 'danger_mark_palette',
  list: 'src/world/marks/dev/screens.json',
  record: 'out/work/mark-floor/check.json',
  reader: 'src/world/marks/dev/read-through.mjs',
};

const json = (root, p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

/** The plan's numbers, the palette named (or the data's own) and its two colours, the outer edge in use. */
export function howOf(root, { palette, edge } = {}) {
  const law = lawOf(readFileSync(join(root, MARK_FLOOR.plan), 'utf8'));
  const name = palette ?? String(json(root, MARK_FLOOR.settings)[MARK_FLOOR.setting]?.value ?? '');
  if (!name) throw new Error(`${MARK_FLOOR.settings} holds no value of ${MARK_FLOOR.setting}`);
  const colours = paletteOf(json(root, MARK_FLOOR.tables), name);
  return { law, palette: name, rim: edge ? colourOf(edge) : colours.rim, bright: colours.bright };
}

const readPng = (root, p) => { const bytes = readFileSync(resolve(root, p)); return { bytes, picture: decodePng(bytes) }; };

/** One pair, measured: the result of `screenOf` with what was read (and the two pictures, for a second count). */
export function pairOf(root, marked, bare, asked = {}) {
  const how = howOf(root, asked);
  const a = readPng(root, marked);
  const b = readPng(root, bare);
  const result = screenOf(a.picture, b.picture, how);
  return { how, result, marked: { file: marked, sha256: sha256(a.bytes), width: a.picture.width, height: a.picture.height }, bare: { file: bare, sha256: sha256(b.bytes) }, pictures: { marked: a.picture, bare: b.picture } };
}

/**
 * The marks' painter's reader of the second count, where this tree holds it: the module of
 * `MARK_FLOOR.reader` (readThroughOf, readThroughLine), or null where the file is not there.
 * @param {string} root @returns {Promise<any | null>}
 */
export async function readerOf(root) {
  const file = join(root, MARK_FLOOR.reader);
  if (!existsSync(file)) return null;
  return import(pathToFileURL(file).href);
}

/**
 * The stills a row names with a thing over its mark: `over` is a path or a list of paths.
 * @param {any} row @returns {{ over: string[], fault: string | null }} over: empty where the row names none
 */
export function oversOf(row) {
  if (row === null || typeof row !== 'object' || !('over' in row)) return { over: [], fault: null };
  const named = Array.isArray(row.over) ? row.over : [row.over];
  if (named.length === 0 || named.some((p) => typeof p !== 'string' || p === '')) return { over: [], fault: 'the row\'s `over` names no still (a path of a PNG, or a list of paths)' };
  return { over: named, fault: null };
}

/**
 * Every pair of the list. A land twice, a pair with no path, a still that is not there and a pair that fails
 * are faults; the lands the plan asks the screen on that the list does not hold are named in `owed`.
 * @param {string} root @param {string} [listPath]
 * @param {any} [reader] the module of the second count (readerOf), asked only of a row that names `over`
 */
export function checkOf(root, listPath = MARK_FLOOR.list, reader = null) {
  const law = lawOf(readFileSync(join(root, MARK_FLOOR.plan), 'utf8'));
  /** @type {{ list: string, plan: string, law: ReturnType<typeof lawOf>, note: string, built: boolean, reader: { file: string, asked: number }, screens: any[], owed: string[], faults: string[] }} */
  const record = { list: listPath, plan: `${MARK_FLOOR.plan} l.${law.line}`, law, note: noteOf(law), built: existsSync(resolve(root, listPath)), reader: { file: MARK_FLOOR.reader, asked: 0 }, screens: [], owed: [], faults: [] };
  if (!record.built) { record.faults.push(`there is no list ${listPath}`); return record; }
  let list;
  try { list = JSON.parse(readFileSync(resolve(root, listPath), 'utf8')); } catch (e) { record.faults.push(`${listPath} cannot be read (${e.message})`); return record; }
  const screens = Array.isArray(list?.screens) ? list.screens : null;
  if (screens === null || screens.length === 0) { record.faults.push(`${listPath} holds no list \`screens\``); return record; }
  const seen = new Set();
  for (const s of screens) {
    const land = typeof s?.land === 'string' ? s.land : '';
    /** @type {any} */
    const one = { land, marked: s?.marked ?? null, bare: s?.bare ?? null, made: typeof s?.made === 'string' ? s.made : null, there: false, lines: [] };
    record.screens.push(one);
    const fault = (words) => { one.fault = one.fault ? `${one.fault}; ${words}` : words; record.faults.push(`${land || 'a pair with no land'}: ${words}`); };
    if (!land) { fault('the pair names no land'); continue; }
    if (seen.has(land)) { fault('the land stands twice in the list'); continue; }
    seen.add(land);
    if (typeof s.marked !== 'string' || typeof s.bare !== 'string') { fault('the pair does not name its two stills (marked, bare)'); continue; }
    const overs = oversOf(s);
    if (overs.fault) { fault(overs.fault); continue; }
    const gone = [s.marked, s.bare, ...overs.over].filter((p) => !existsSync(resolve(root, p)));
    if (gone.length) {
      // The words of before where the pair's own stills are the ones not there.
      const both = gone.length === 2 && gone[0] === s.marked && gone[1] === s.bare;
      const what = gone.length === 1 ? `the still ${gone[0]} is not there` : both ? 'neither still is there' : `the stills ${gone.join(', ')} are not there`;
      fault(`${what}${one.made ? `. Make ${gone.length === 1 ? 'it' : 'them'}: ${one.made}` : ''}`);
      continue;
    }
    let pair;
    try {
      pair = pairOf(root, s.marked, s.bare, { palette: s.palette, edge: s.edge });
      Object.assign(one, { there: true, palette: pair.how.palette, edge: hexOf(pair.how.rim), sha256: { marked: pair.marked.sha256, bare: pair.bare.sha256 }, width: pair.marked.width, height: pair.marked.height, ...pair.result });
      one.line = lineOf(land, pair.how.palette, pair.how.rim, pair.how.law, pair.result);
      if (!pair.result.passed) fault(pair.result.faults.join('; '));
    } catch (e) {
      fault(e.message);
      continue;
    }
    if (overs.over.length === 0) continue;
    // The second count: the mark read through what lies over it, a still a count.
    record.reader.asked += 1;
    one.over = overs.over;
    one.readThrough = [];
    // The reader.
    if (typeof reader?.readThroughOf !== 'function') {
      const why = typeof reader?.fault === 'string' ? `cannot be loaded (${reader.fault})` : 'is not in this tree';
      const words = `the row names \`over\` and the reader ${MARK_FLOOR.reader} (readThroughOf) ${why}: the still was not counted`;
      fault(words);
      one.lines.push(`FAIL  ${land}: ${words}`);
      one.passed = false;
      continue;
    }
    for (const file of overs.over) {
      const name = `${land} over ${basename(file)}`;
      /** @type {any} */
      const count = { file };
      one.readThrough.push(count);
      try {
        const on = readPng(root, file);
        count.sha256 = sha256(on.bytes);
        const r = reader.readThroughOf(on.picture, pair.pictures.marked, pair.pictures.bare, { rim: pair.how.rim, bright: pair.how.bright, law: pair.how.law });
        Object.assign(count, { pairs: r.pairs, read: r.read, share: r.share, run: r.run, passed: r.passed === true, faults: Array.isArray(r.faults) ? r.faults.map(String) : [] });
        count.line = typeof reader.readThroughLine === 'function' ? reader.readThroughLine(name, pair.how.law, r) : `${count.passed ? 'PASS' : 'FAIL'}  ${name}: ${r.read} of ${r.pairs} pairs read through`;
        if (!count.passed) fault(`read through ${basename(file)}: ${count.faults.join('; ') || 'the count did not pass and names no fault'}`);
      } catch (e) {
        Object.assign(count, { passed: false, faults: [e.message] });
        count.line = `FAIL  ${name}: ${e.message}`;
        fault(`read through ${basename(file)}: ${e.message}`);
      }
      one.lines.push(count.line);
    }
    if (one.readThrough.some((c) => !c.passed)) one.passed = false;
  }
  record.owed = law.lands.filter((l) => !seen.has(l));
  return record;
}

async function main(argv) {
  const flag = (name) => { const i = argv.indexOf(`--${name}`); if (i < 0) return undefined; const v = argv[i + 1]; argv.splice(i, 2); return v; };
  const check = argv.includes('--check');
  if (check) argv.splice(argv.indexOf('--check'), 1);
  const list = flag('list');
  const palette = flag('palette');
  const edge = flag('edge');
  if (check) {
    // The borrowed reader: a file that is there and cannot be loaded fails the rows that ask for it, no other.
    let reader = null;
    try { reader = await readerOf(ROOT); } catch (e) { reader = { fault: e.message }; }
    const record = checkOf(ROOT, list ?? MARK_FLOOR.list, reader);
    mkdirSync(dirname(join(ROOT, MARK_FLOOR.record)), { recursive: true });
    writeFileSync(join(ROOT, MARK_FLOOR.record), `${JSON.stringify(record, null, 2)}\n`);
    for (const s of record.screens) {
      console.log(`mark-floor: ${s.line ?? `FAIL  ${s.land || 'a pair with no land'}: ${s.fault}`}`);
      for (const more of s.lines ?? []) console.log(`mark-floor: ${more}`);
    }
    console.log(`mark-floor: ${record.note}`);
    const measured = record.screens.filter((s) => s.there);
    const owed = record.owed.length ? `; of the plan's lands (${record.plan}) not in the list: ${record.owed.join(', ')}` : '';
    console.log(`mark-floor: ${record.faults.length ? 'FAIL' : 'PASS'}  ${record.built ? `${record.screens.length} pairs of ${record.list}, ${measured.length} measured, ${measured.filter((s) => s.passed).length} passed` : record.faults[0]}${owed}; ${record.faults.length} ${record.faults.length === 1 ? 'fault' : 'faults'}; record: ${MARK_FLOOR.record}`);
    return record.faults.length ? 1 : 0;
  }
  if (argv.length !== 2) {
    console.error('mark-floor: name the two stills (<marked.png> <bare.png> [--palette <name>] [--edge RRGGBB]), or --check [--list <file>]');
    return 1;
  }
  const pair = pairOf(ROOT, argv[0], argv[1], { palette, edge });
  console.log(`mark-floor: ${lineOf(basename(argv[0]), pair.how.palette, pair.how.rim, pair.how.law, pair.result)}`);
  console.log(`mark-floor: ${noteOf(pair.how.law)}`);
  return pair.result.passed ? 0 : 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    process.exit(await main(process.argv.slice(2)));
  } catch (e) {
    console.error(`mark-floor: FAIL  ${e.message}`);
    process.exit(1);
  }
}
