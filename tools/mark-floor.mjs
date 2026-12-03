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
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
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

/** One pair, measured: the result of `screenOf` with what was read. */
export function pairOf(root, marked, bare, asked = {}) {
  const how = howOf(root, asked);
  const read = (p) => { const bytes = readFileSync(resolve(root, p)); return { bytes, picture: decodePng(bytes) }; };
  const a = read(marked);
  const b = read(bare);
  const result = screenOf(a.picture, b.picture, how);
  return { how, result, marked: { file: marked, sha256: sha256(a.bytes), width: a.picture.width, height: a.picture.height }, bare: { file: bare, sha256: sha256(b.bytes) } };
}

/**
 * Every pair of the list. A land twice, a pair with no path, a still that is not there and a pair that fails
 * are faults; the lands the plan asks the screen on that the list does not hold are named in `owed`.
 */
export function checkOf(root, listPath = MARK_FLOOR.list) {
  const law = lawOf(readFileSync(join(root, MARK_FLOOR.plan), 'utf8'));
  /** @type {{ list: string, plan: string, law: ReturnType<typeof lawOf>, note: string, built: boolean, screens: any[], owed: string[], faults: string[] }} */
  const record = { list: listPath, plan: `${MARK_FLOOR.plan} l.${law.line}`, law, note: noteOf(law), built: existsSync(resolve(root, listPath)), screens: [], owed: [], faults: [] };
  if (!record.built) { record.faults.push(`there is no list ${listPath}`); return record; }
  let list;
  try { list = JSON.parse(readFileSync(resolve(root, listPath), 'utf8')); } catch (e) { record.faults.push(`${listPath} cannot be read (${e.message})`); return record; }
  const screens = Array.isArray(list?.screens) ? list.screens : null;
  if (screens === null || screens.length === 0) { record.faults.push(`${listPath} holds no list \`screens\``); return record; }
  const seen = new Set();
  for (const s of screens) {
    const land = typeof s?.land === 'string' ? s.land : '';
    const one = { land, marked: s?.marked ?? null, bare: s?.bare ?? null, made: typeof s?.made === 'string' ? s.made : null, there: false };
    record.screens.push(one);
    const fault = (words) => { one.fault = words; record.faults.push(`${land || 'a pair with no land'}: ${words}`); };
    if (!land) { fault('the pair names no land'); continue; }
    if (seen.has(land)) { fault('the land stands twice in the list'); continue; }
    seen.add(land);
    if (typeof s.marked !== 'string' || typeof s.bare !== 'string') { fault('the pair does not name its two stills (marked, bare)'); continue; }
    const gone = [s.marked, s.bare].filter((p) => !existsSync(resolve(root, p)));
    if (gone.length) { fault(`${gone.length === 2 ? 'neither still is' : `the still ${gone[0]} is not`} there${one.made ? `. Make ${gone.length === 2 ? 'them' : 'it'}: ${one.made}` : ''}`); continue; }
    try {
      const pair = pairOf(root, s.marked, s.bare, { palette: s.palette, edge: s.edge });
      Object.assign(one, { there: true, palette: pair.how.palette, edge: hexOf(pair.how.rim), sha256: { marked: pair.marked.sha256, bare: pair.bare.sha256 }, width: pair.marked.width, height: pair.marked.height, ...pair.result });
      one.line = lineOf(land, pair.how.palette, pair.how.rim, pair.how.law, pair.result);
      if (!pair.result.passed) fault(pair.result.faults.join('; '));
    } catch (e) {
      fault(e.message);
    }
  }
  record.owed = law.lands.filter((l) => !seen.has(l));
  return record;
}

function main(argv) {
  const flag = (name) => { const i = argv.indexOf(`--${name}`); if (i < 0) return undefined; const v = argv[i + 1]; argv.splice(i, 2); return v; };
  const check = argv.includes('--check');
  if (check) argv.splice(argv.indexOf('--check'), 1);
  const list = flag('list');
  const palette = flag('palette');
  const edge = flag('edge');
  if (check) {
    const record = checkOf(ROOT, list ?? MARK_FLOOR.list);
    mkdirSync(dirname(join(ROOT, MARK_FLOOR.record)), { recursive: true });
    writeFileSync(join(ROOT, MARK_FLOOR.record), `${JSON.stringify(record, null, 2)}\n`);
    for (const s of record.screens) console.log(`mark-floor: ${s.line ?? `FAIL  ${s.land || 'a pair with no land'}: ${s.fault}`}`);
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
    process.exit(main(process.argv.slice(2)));
  } catch (e) {
    console.error(`mark-floor: FAIL  ${e.message}`);
    process.exit(1);
  }
}
