// The Bestiary's pictures of the bodies (OWED O1722): one picture a body, cut from a frame of the body's own
// part, for the tiles and the wells of a screen of the menus.
//
//   node pipeline/art/tiles.mjs              the same as --check
//   node pipeline/art/tiles.mjs --check      writes nothing; the pictures and their rows of the menus' recipe are
//                                            the ones this script makes of the parts and the screen as they stand
//   node pipeline/art/tiles.mjs --write      the pictures (assets-src/pictures/tiles/<file>.png) and their rows of
//                                            assets-src/pictures/recipe.json, made anew; then `npm run art` packs them
//   node pipeline/art/tiles.mjs --report     one line a picture (writes nothing)
//
// RULED (the lead's mail wsb223 of Dec 12, 2026, 7:33 PM MT): "Land 1s Bestiary tiles may be laid before the hold
// by screen"; "The tiles are cut by a script of pipeline/art from each bodys key at the tiles size, rows held
// menus, nothing painted anew". And his wsb224 of 7:39 PM MT: "22 rows, one a body, each fit for the largest box
// any file lays a body in"; "24 rows, the lords two further phases cut from p2-rest and p3-rest; they are working
// pictures like the rest"; "As the items are written."
//
// WHAT IS READ, and nothing of it is typed here: the list (assets-src/pictures/tiles.json) names the screen's
// folder of composed files, the packs whose bodies are cut, the sets a standing body is looked for in, and the
// picks of a frame where a body has none of those sets, or is painted in layers (a part that carries a
// `layers.json`: a key of its standing sets may be one layer alone, so it MUST be picked).
// A composed file names a body's picture as the planning cached it, `art/cache/<id>.webp`, or a larger cut of
// it, `<id>_<n>.webp`; the app asks both by one row,
// `picture.<id>` (src/ui/menu-pictures.ts l.38 to l.46), so one picture serves both. The id is the `look` of a
// part's manifest (assets-src/<part>/part.json, `looks[]`, kind `enemy`); of the parts that carry it the first
// by its folder's name is the body as it first stands (the same body's tougher and elite parts follow it by
// name), and a part the pack passes by (pipeline/art/held.json, `passed`) is no part here.
// THE SIZE: a composed file lays the picture whole into a box (`fit`: contain), in the file's own units; a
// window draws a unit with `px_per_pt` pixels (src/data/ui/rules.json, `shapes`). The body is cut to its own
// bounds and scaled, its shape kept, to the largest it is drawn at in any box a picture is laid whole in by any
// file of the screen (any body may be opened in any well; a land's painting fills its box and is no body), and
// never over its own pixels: a picture smaller than that box is the frame's own pixels, untouched.
// THE FILE'S NAME IS NOT THE ID: the ledger reads a land's code in a path as that land's own sheet
// (src/app/doorways/picture-memory.mjs, `groupOf`: the path split at / . _ -), so a land's code in an id is
// written `land<n>` in the file's name and the id stands on the row's `name` alone, as `land1.webp` carries
// `picture.LA1` (pipeline/art/pictures.mjs).
// It reads no clock and no random number: the same parts, screen and list give the same files.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { decodePng, encodePng } from './lib/png.mjs';
import { alphaBox, clearHidden, crop, resize } from './lib/image.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
/** Where the list lies, where the pictures are written, and the menus' recipe their rows stand in. */
export const TILES = { list: 'assets-src/pictures/tiles.json', out: 'assets-src/pictures/tiles', recipe: 'assets-src/pictures/recipe.json', parts: 'assets-src', manifest: 'part.json', layers: 'layers.json', rules: 'src/data/ui/rules.json', passed: 'pipeline/art/held.json', row: 'picture.', kind: 'enemy' };
/** How a composed file names a picture, and the tail of a larger cut of it (src/ui/menu-pictures.ts l.38 to l.42). */
const COMPOSED_AT = 'art/cache/';
const KIND = '.webp';
const CUT = /_\d+$/;
/** The fit that lays a picture whole into its box (src/ui/menu-pictures.ts, `FIT_WHOLE`; research/round7/compose/SCHEMA.md l.95). */
const FIT_WHOLE = 'contain';
/** A land's code as a word of a path (src/app/doorways/picture-memory.mjs, `groupOf`). */
const LAND_WORD = /^la(\d+)$/;
const SPLIT = /[/._-]/;
const CHANNELS = 4;
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const readJson = (root, path) => JSON.parse(readFileSync(join(root, path), 'utf8'));

/** The file's name of an id: every word of it kept, a land's code written `land<n>`, joined by `_`. */
export function fileOf(id) {
  return id.toLowerCase().split(SPLIT).filter((w) => w !== '').map((w) => w.replace(LAND_WORD, 'land$1')).join('_');
}

/** The list read and judged: `{ list, faults }`. */
export function readList(root = ROOT) {
  let list;
  try { list = readJson(root, TILES.list); } catch (e) { return { list: null, faults: [`${TILES.list}: ${e.message}`] }; }
  if (list === null || typeof list !== 'object' || Array.isArray(list)) return { list: null, faults: [`${TILES.list}: holds no list (a { } with \`screen\`, \`packs\`, \`sets\`, \`picks\`, \`written\`, \`status\`)`] };
  const faults = [];
  const say = (t) => faults.push(`${TILES.list}: ${t}`);
  const words = (v) => Array.isArray(v) && v.length > 0 && v.every((w) => typeof w === 'string' && w !== '');
  if (typeof list.screen !== 'string' || !list.screen) say('`screen` names no folder of composed files');
  else if (!existsSync(join(root, list.screen))) say(`\`screen\` ${list.screen} is not there`);
  if (!words(list.packs)) say('`packs` names no pack whose bodies are cut');
  if (!words(list.sets)) say('`sets` names no set a standing body is looked for in');
  if (list.picks === null || typeof list.picks !== 'object' || Array.isArray(list.picks)) say('`picks` is no { } of an id and its { part, frame }');
  else for (const [id, p] of Object.entries(list.picks)) if (p === null || typeof p !== 'object' || typeof p.part !== 'string' || !p.part || typeof p.frame !== 'string' || !p.frame || typeof p.why !== 'string' || !p.why.trim()) say(`the pick of ${id} needs \`part\`, \`frame\` and \`why\``);
  if (typeof list.written !== 'string' || !list.written) say('`written` names no recipe whose `quality` the files are written by');
  else if (!existsSync(join(root, list.written))) say(`\`written\` ${list.written} is not there`);
  if (typeof list.status !== 'string' || !list.status) say('`status` says nothing');
  return { list: faults.length ? null : list, faults };
}

/**
 * What the screen's composed files ask: the ids of its pictures (the tail of a larger cut taken off), and every
 * box a picture is laid whole in, in the pixels of its window.
 */
export function askedOf(root, screen) {
  const ids = new Set();
  const boxes = [];
  const faults = [];
  let shapes;
  try { shapes = readJson(root, TILES.rules).shapes ?? {}; } catch (e) { return { ids, boxes, faults: [`${TILES.rules}: ${e.message}`] }; }
  const walk = (el, px, file) => {
    if (Array.isArray(el)) { for (const e of el) walk(e, px, file); return; }
    if (el === null || typeof el !== 'object') return;
    if (typeof el.picture === 'string' && el.picture.startsWith(COMPOSED_AT) && el.picture.endsWith(KIND)) {
      const id = el.picture.slice(COMPOSED_AT.length, el.picture.length - KIND.length).replace(CUT, '');
      const box = el.box;
      if (!Array.isArray(box) || box.length !== 4 || !(box[2] > 0) || !(box[3] > 0)) faults.push(`${screen}/${file}: the picture ${id} is laid in no box`);
      else if (el.fit === FIT_WHOLE) boxes.push([Math.ceil(box[2] * px), Math.ceil(box[3] * px)]);
      ids.add(id);
    }
    for (const v of Object.values(el)) walk(v, px, file);
  };
  for (const file of readdirSync(join(root, screen)).filter((f) => f.endsWith('.json')).sort()) {
    // the longest shape's name a file carries is its window (`sideways_phone` before `phone`, were there one)
    const shape = Object.keys(shapes).filter((s) => file.includes(`_${s}`)).sort((a, b) => b.length - a.length)[0];
    const px = shape === undefined ? undefined : shapes[shape].px_per_pt;
    if (!(px > 0)) { faults.push(`${screen}/${file}: its window has no \`px_per_pt\` in ${TILES.rules}`); continue; }
    let composed;
    try { composed = readJson(root, `${screen}/${file}`); } catch (e) { faults.push(`${screen}/${file}: ${e.message}`); continue; }
    walk(composed, px, file);
  }
  return { ids, boxes, faults };
}

/** The parts of the list's packs that carry a body's look, by the look: the first by its folder's name. */
export function partsOf(root, packs) {
  const faults = [];
  let passed = new Set();
  if (existsSync(join(root, TILES.passed))) try { passed = new Set((readJson(root, TILES.passed).passed ?? []).map((r) => r.part)); } catch (e) { faults.push(`${TILES.passed}: ${e.message}`); }
  const byLook = new Map();
  const manifests = new Map();
  for (const folder of readdirSync(join(root, TILES.parts)).sort()) {
    const file = join(root, TILES.parts, folder, TILES.manifest);
    if (passed.has(folder) || !existsSync(file)) continue;
    let m;
    try { m = JSON.parse(readFileSync(file, 'utf8')); } catch { continue; }
    if (m === null || typeof m !== 'object' || !packs.includes(m.pack)) continue;
    manifests.set(folder, m);
    for (const l of Array.isArray(m.looks) ? m.looks : []) if (l && l.kind === TILES.kind && typeof l.look === 'string' && !byLook.has(l.look)) byLook.set(l.look, { part: folder, look: l });
  }
  return { byLook, manifests, faults };
}

/** The scale a body of `w` by `h` is drawn at, at the most, laid whole into the boxes; never over 1. */
export function scaleOf(w, h, boxes) {
  let s = 0;
  for (const [bw, bh] of boxes) s = Math.max(s, Math.min(bw / w, bh / h));
  return Math.min(1, s);
}

/**
 * Every picture made, in memory; nothing is written.
 * @returns {{ faults: string[], rows: object[], files: Map<string, Buffer>, facts: object[] }}
 */
export function buildTiles(root = ROOT) {
  const { list, faults } = readList(root);
  const rows = [], files = new Map(), facts = [];
  if (!list) return { faults, rows, files, facts };
  const asked = askedOf(root, list.screen);
  faults.push(...asked.faults);
  const parts = partsOf(root, list.packs);
  const { byLook, manifests } = parts;
  faults.push(...parts.faults);
  let quality, read = true;
  try { quality = readJson(root, list.written).quality; } catch (e) { read = false; faults.push(`${list.written}: ${e.message}`); }
  if (read && (!quality || !Number.isInteger(quality.webp) || !Number.isInteger(quality.method))) faults.push(`${list.written}: \`quality\` holds no \`webp\` and \`method\``);
  // a picture the screen names is a body's here when a part of the packs carries it as a look or a pick names it
  const bodies = [...asked.ids].filter((id) => byLook.has(id) || Object.hasOwn(list.picks, id)).sort();
  const boxes = asked.boxes;
  // what the screen lacks is said of a screen read whole alone: a file that was not read may hold it
  const whole = asked.faults.length === 0;
  if (whole && !boxes.length) faults.push(`${list.screen}: no file lays a picture whole into a box`);
  for (const id of Object.keys(list.picks)) if (whole && !asked.ids.has(id)) faults.push(`${TILES.list}: the pick ${id} is a picture no file of ${list.screen} names`);
  if (faults.length) return { faults, rows, files, facts };
  const names = new Set();
  for (const id of bodies) {
    const pick = Object.hasOwn(list.picks, id) ? list.picks[id] : undefined;
    const part = pick ? pick.part : byLook.get(id).part;
    const m = manifests.get(part);
    if (!m) { faults.push(`${TILES.list}: the pick of ${id} names ${part}, which is no part of the packs ${list.packs.join(', ')}`); continue; }
    let frameName = pick ? pick.frame : undefined;
    if (!pick) {
      // a part painted in layers: a key of its standing sets may be one layer alone (the mount with no rider, the
      // body with no arms), so the rule of the sets is not trusted for it and the list names a whole key
      if (existsSync(join(root, TILES.parts, part, TILES.layers))) { faults.push(`${id}: ${part} is painted in layers (${TILES.parts}/${part}/${TILES.layers}), so no key of its sets is surely the whole body; name a whole key in \`picks\` of ${TILES.list}`); continue; }
      const sets = byLook.get(id).look.sets ?? {};
      const set = list.sets.find((s) => Array.isArray(sets[s]) && sets[s].length > 0);
      if (set === undefined) { faults.push(`${id}: ${part} has none of the sets ${list.sets.join(', ')}; name its frame in \`picks\` of ${TILES.list}`); continue; }
      frameName = sets[set][0];
    }
    const frame = (Array.isArray(m.frames) ? m.frames : []).find((f) => f && f.name === frameName);
    if (!frame || typeof frame.file !== 'string') { faults.push(`${id}: ${part} has no frame ${frameName}`); continue; }
    const source = `${TILES.parts}/${part}/${frame.file}`;
    if (!existsSync(join(root, source))) { faults.push(`${source} is not there (${id})`); continue; }
    const from = (Array.isArray(frame.from) ? frame.from : [frame.from]).filter((o) => typeof o === 'string' && o !== '').map((o) => `${TILES.parts}/${part}/${o}`);
    if (!from.length || from.some((o) => !existsSync(join(root, o)))) { faults.push(`${id}: the frame ${frameName} of ${part} is traced to no original that is there`); continue; }
    let img;
    try { img = decodePng(readFileSync(join(root, source)), source); } catch (e) { faults.push(e.message); continue; }
    const box = alphaBox(img);
    if (!box) { faults.push(`${source} is an empty picture (${id})`); continue; }
    const w = box[2] - box[0], h = box[3] - box[1];
    const s = scaleOf(w, h, boxes);
    const width = Math.max(1, Math.round(w * s)), height = Math.max(1, Math.round(h * s));
    const out = clearHidden(resize(crop(img, box[0], box[1], box[2], box[3]), width, height));
    const file = fileOf(id);
    if (names.has(file)) { faults.push(`${id}: its file's name ${file} stands twice`); continue; }
    names.add(file);
    const bytes = encodePng(out);
    const picture = `${TILES.out}/${file}.png`;
    files.set(picture, bytes);
    rows.push({
      id: file, name: `${TILES.row}${id}`,
      what: `the Bestiary's picture of ${id}: the frame ${frameName} of ${part} (${frame.file}), cut to the body's own bounds, ${s === 1 ? 'its own pixels untouched' : `scaled from ${w} by ${h}`}; made by pipeline/art/tiles.mjs, never by hand`,
      picture, sha256: sha256(bytes), made: TILES.list, from,
      lossless: false, quality: quality.webp, method: quality.method, status: list.status,
    });
    facts.push({ id, file, part, frame: frameName, source, body: [w, h], width, height, scaled: s !== 1, memory: width * height * CHANNELS });
  }
  return { faults, rows, files, facts };
}

/** The recipe's rows with this script's rows (`made`: the list) taken out and the built ones laid in, by id. */
export function recipeWith(recipe, rows) {
  const others = recipe.pictures.filter((p) => !(p && p.made === TILES.list));
  return { ...recipe, pictures: [...others, ...[...rows].sort((a, b) => (a.id < b.id ? -1 : 1))] };
}
const recipeText = (recipe) => `${JSON.stringify(recipe, null, 1)}\n`;

/** --check: writes nothing. The pictures and the recipe's rows are the ones made of the tree as it stands. */
export function checkTiles(root = ROOT) {
  const built = buildTiles(root);
  const faults = [...built.faults];
  if (faults.length) return { faults, built };
  for (const [path, bytes] of built.files) {
    if (!existsSync(join(root, path))) faults.push(`${path} is not there; run node pipeline/art/tiles.mjs --write`);
    else if (sha256(readFileSync(join(root, path))) !== sha256(bytes)) faults.push(`${path} is not the picture made of its part today; run node pipeline/art/tiles.mjs --write, then npm run art`);
  }
  const named = new Set([...built.files.keys()].map((p) => p.slice(TILES.out.length + 1)));
  for (const n of existsSync(join(root, TILES.out)) ? readdirSync(join(root, TILES.out)) : []) if (!named.has(n)) faults.push(`${TILES.out}/${n} is a picture of no body of the list (the folder is written by the script alone)`);
  let recipe;
  try { recipe = readJson(root, TILES.recipe); } catch (e) { faults.push(`${TILES.recipe}: ${e.message}`); return { faults, built }; }
  if (!recipe || !Array.isArray(recipe.pictures) || recipeText(recipeWith(recipe, built.rows)) !== recipeText(recipe)) faults.push(`${TILES.recipe}: its rows made by ${TILES.list} are not the ones made today; run node pipeline/art/tiles.mjs --write, then npm run art`);
  return { faults, built };
}

/** --write: the pictures and the recipe's rows, made anew. Returns the faults; with one, nothing is written. */
export function writeTiles(root = ROOT) {
  const built = buildTiles(root);
  if (built.faults.length) return built;
  let recipe;
  try { recipe = readJson(root, TILES.recipe); } catch (e) { return { ...built, faults: [`${TILES.recipe}: ${e.message}`] }; }
  if (!recipe || !Array.isArray(recipe.pictures)) return { ...built, faults: [`${TILES.recipe}: holds no \`pictures\` the rows stand in`] };
  mkdirSync(join(root, TILES.out), { recursive: true });
  for (const [path, bytes] of built.files) writeFileSync(join(root, path), bytes);
  writeFileSync(join(root, TILES.recipe), recipeText(recipeWith(recipe, built.rows)));
  return built;
}

function main() {
  const flags = process.argv.slice(2);
  const known = ['--check', '--write', '--report'];
  const unknown = flags.filter((f) => !known.includes(f));
  if (unknown.length || flags.length > 1) { console.error(`tiles: ${unknown.length ? `unknown: ${unknown.join(' ')}` : 'one word at a time'} (${known.join(', ')})`); process.exit(2); }
  const word = flags[0] ?? '--check';
  const { faults, built } = word === '--write' ? { faults: null, built: writeTiles() } : word === '--report' ? { faults: null, built: buildTiles() } : checkTiles();
  const all = faults ?? built.faults;
  for (const f of all) console.error(`tiles: ${f}`);
  if (word !== '--check' || !all.length) for (const f of built.facts) console.log(`tiles: ${TILES.row}${f.id}\t${f.file}.png\t${f.part}\t${f.frame}\t${f.body[0]}x${f.body[1]}\t${f.width}x${f.height}\t${f.scaled ? 'scaled' : 'own pixels'}\t${f.memory} bytes once loaded`);
  console.log(`tiles: ${built.facts.length} pictures, ${built.facts.reduce((n, f) => n + f.memory, 0)} bytes of picture memory if all are held at once; ${word === '--write' ? (all.length ? 'nothing written' : 'written') : word === '--report' ? 'nothing written' : all.length ? `${all.length} faults` : 'whole'}`);
  process.exit(all.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
