// The menus' pictures (OWED O1501 to O1503): single pictures a screen of the menus places by name,
// public/assets/pictures/<id>.webp, each at its own size.
//
//   npm run art                 (pipeline/art/pack.mjs calls this) every picture of assets-src/pictures/recipe.json
//   npm run art -- --check      writes nothing; the files are the ones pack.json names, the recipe, the pictures
//                               and the originals are the ones the files were made from, nothing else lies there
//   node pipeline/art/pictures.mjs --report    the facts of each file, one line a picture (writes nothing)
//
// The recipe names, for each picture: its id (the file's name), the name a screen asks it by (`name`, carried
// on its row of pack.json), the PNG it is read from (`picture`, with its sha256), the originals it is traced to
// (`from`; tools/marks.mjs reads them from pack.json), and how it is written: `lossless` true writes every
// pixel as it is (a picture with a clear ground), else an opaque picture as a lossy WebP of the recipe's
// `quality`; a lossy row that names the writer's `method` too is a picture with a clear ground written as the
// items are, its alpha kept whole (pipeline/art/lib/webp.mjs, `encodeWebpAlpha`: "For a single picture a screen
// places"; the lead's wsb224 of Dec 12, 2026, 7:39 PM MT, of the Bestiary's pictures: "As the items are
// written."). No pixel is cut, scaled or repainted here.
// PICK (the lead's order of Dec 4, 2026, 12:57 PM MT, point 2, as the items carry `asked`): each row of
// sheets[] carries the ledger's field `hold` with the ledger's word `menus`: a picture of the menus is let go
// when a land is loaded (src/app/doorways/picture-memory.mjs; both names are read there and typed nowhere here).
// PICK: no file's name may hold a land's code as a word of its own (the ledger's groupOf reads a land's code in
// a path as that land's sheet), so land 1's picture is `land1.webp` and its name `picture.LA1` is on its row.
// It reads no clock and no random number: the same recipe and pictures give the same files.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { decodePng } from './lib/png.mjs';
import { encodeWebp, encodeWebpAlpha, encodeWebpLossy } from './lib/webp.mjs';
import { webpSize } from './items.mjs';
import { HOLD_FIELD, MENUS } from '../../src/app/doorways/picture-memory.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
/** Where the recipe lies and what the folder's pack.json says of its packer (a word: the pack leaves the folder alone). */
export const PICTURES = { part: 'assets-src/pictures', recipe: 'assets-src/pictures/recipe.json', out: 'public/assets/pictures', folder: 'pictures', packer: 'pictures', json: 'pack.json', hold: MENUS, nameField: 'name' };
const CHANNELS = 4;
const OPAQUE = 255;
/** The writer's highest method (pipeline/art/lib/webp.mjs, `encodeWebpAlpha`: "the writer's method (0 to 6"). */
const METHODS = 6;
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const isSum = (s) => typeof s === 'string' && /^[0-9a-f]{64}$/.test(s);

/** The recipe read and judged: `{ recipe, faults }`. */
export function readRecipe(root = ROOT) {
  const faults = [];
  let recipe = null;
  try { recipe = JSON.parse(readFileSync(join(root, PICTURES.recipe), 'utf8')); } catch (e) { return { recipe: null, faults: [`${PICTURES.recipe}: ${e.message}`] }; }
  const say = (t) => faults.push(`${PICTURES.recipe}: ${t}`);
  // a file that reads as JSON and is no { } (nothing, a number, a word, a list) is no recipe: said so, and none handed on
  if (recipe === null || typeof recipe !== 'object' || Array.isArray(recipe)) return { recipe: null, faults: [`${PICTURES.recipe}: holds no recipe (a { } with its \`pictures\`)`] };
  if (!Array.isArray(recipe.pictures) || !recipe.pictures.length) say('`pictures` names no picture');
  const ids = new Set(), names = new Set();
  for (const p of Array.isArray(recipe.pictures) ? recipe.pictures : []) {
    if (p === null || typeof p !== 'object') { say(`a picture is no { } of its own (${JSON.stringify(p)})`); continue; }
    if (typeof p.id !== 'string' || !/^[a-z0-9_]+$/.test(p.id)) { say(`a picture's id is not small letters, digits and _ (${JSON.stringify(p.id)})`); continue; }
    if (ids.has(p.id)) say(`${p.id} stands twice`);
    ids.add(p.id);
    if (typeof p.name !== 'string' || !p.name) say(`${p.id}: \`name\` says nothing`);
    else if (names.has(p.name)) say(`${p.id}: the name ${p.name} stands twice`);
    names.add(p.name);
    if (typeof p.picture !== 'string' || !p.picture.endsWith('.png')) say(`${p.id}: \`picture\` names no PNG`);
    if (!isSum(p.sha256)) say(`${p.id}: \`sha256\` is no sum`);
    if (!Array.isArray(p.from) || !p.from.length || p.from.some((o) => typeof o !== 'string' || !o)) say(`${p.id}: \`from\` names no original`);
    if (typeof p.lossless !== 'boolean') say(`${p.id}: \`lossless\` is neither true nor false`);
    if (p.lossless === false && !(Number.isInteger(p.quality) && p.quality >= 1 && p.quality <= 100)) say(`${p.id}: a lossy file asks a \`quality\` from 1 to 100`);
    if (p.method !== undefined && (p.lossless !== false || !(Number.isInteger(p.method) && p.method >= 0 && p.method <= METHODS))) say(`${p.id}: \`method\` is the writer's, a whole number from 0 to ${METHODS}, of a lossy file with a clear ground alone`);
    if (typeof p.status !== 'string' || !p.status) say(`${p.id}: \`status\` says nothing`);
  }
  return { recipe, faults };
}

/**
 * Every picture read and written to bytes; nothing is written to disk.
 * @returns {{ faults: string[], json: object | null, files: Map<string, Buffer>, facts: { id: string, name: string, file: string, width: number, height: number, bytes: number, lossless: boolean }[] }}
 */
export function buildPictures(root = ROOT) {
  const { recipe, faults } = readRecipe(root);
  const files = new Map();
  const facts = [];
  if (!recipe || faults.length) return { faults, json: null, files, facts };
  const json = {
    packer: PICTURES.packer, part: recipe.part,
    note: 'The menus\' pictures: single pictures a screen of the menus places by the `name` on its row of `sheets[]`, made by pipeline/art/pictures.mjs inside npm run art from assets-src/pictures/recipe.json; never by hand. Each is its picture whole, at its own size; nothing is cut, scaled or repainted. `frames{}` traces each to its originals (tools/marks.mjs); `pictures{}` holds the sha256 of the PNG each was read from.',
    sources: { [PICTURES.recipe]: sha256(readFileSync(join(root, PICTURES.recipe))) }, pictures: {}, originals: {}, sheets: [], frames: {}, memoryBytes: 0,
  };
  for (const p of [...recipe.pictures].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const path = join(root, p.picture);
    if (!existsSync(path)) { faults.push(`${p.picture} is not there (${p.id})`); continue; }
    const read = readFileSync(path);
    if (sha256(read) !== p.sha256) { faults.push(`${p.picture} is not the picture the recipe names for ${p.id} (sha256 differs): say the new sum in the recipe when the picture is made anew`); continue; }
    let whole = true;
    for (const o of p.from) {
      if (!existsSync(join(root, o))) { faults.push(`${o} is not there (${p.id}, \`from\`)`); whole = false; continue; }
      json.originals[o] = sha256(readFileSync(join(root, o)));
    }
    if (!whole) continue;
    let img;
    try { img = decodePng(read, p.picture); } catch (e) { faults.push(e.message); continue; }
    if (!p.lossless && p.method === undefined) {
      let clear = 0;
      for (let i = CHANNELS - 1; i < img.data.length; i += CHANNELS) if (img.data[i] !== OPAQUE) clear += 1;
      if (clear) { faults.push(`${p.id}: ${clear} px of ${p.picture} are not opaque; a lossy file is for an opaque picture alone (\`lossless\`: true keeps a clear ground)`); continue; }
    }
    const bytes = p.lossless ? encodeWebp(img) : p.method === undefined ? encodeWebpLossy(img, p.quality) : encodeWebpAlpha(img, p.quality, p.method);
    const file = `${p.id}.webp`;
    files.set(file, bytes);
    json.pictures[p.picture] = p.sha256;
    json.frames[`${p.id}/whole`] = { sheet: json.sheets.length, from: [...p.from] };
    json.sheets.push({ file, [PICTURES.nameField]: p.name, width: img.width, height: img.height, bytes: bytes.length, sha256: sha256(bytes), ...(p.lossless ? {} : { lossy: p.quality }), ...(p.method === undefined ? {} : { method: p.method }), [HOLD_FIELD]: PICTURES.hold });
    json.memoryBytes += img.width * img.height * CHANNELS;
    facts.push({ id: p.id, name: p.name, file, width: img.width, height: img.height, bytes: bytes.length, lossless: p.lossless });
  }
  return { faults, json, files, facts };
}

/** The folder written anew: the files and their pack.json, nothing else. */
export function writePictures(out, built) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const [file, bytes] of built.files) writeFileSync(join(out, file), bytes);
  writeFileSync(join(out, PICTURES.json), `${JSON.stringify(built.json, null, 1)}\n`);
}

/**
 * --check: writes nothing and encodes nothing. The folder's pack.json is this script's; the recipe, every
 * picture and every original are the ones it names (by sha256); every picture of the recipe has its file under
 * its name, the file is the one pack.json names, of the size of its picture; nothing else lies in the folder.
 */
export function checkPictures({ root = ROOT, out = join(root, PICTURES.out) } = {}) {
  const { recipe, faults } = readRecipe(root);
  const done = (files = 0, bytes = 0) => ({ faults, files, bytes });
  // a recipe with a fault is said and nothing is checked by it (as nothing is made of it, `buildPictures`)
  if (!recipe || faults.length) return done();
  const where = PICTURES.out;
  let json;
  try { json = JSON.parse(readFileSync(join(out, PICTURES.json), 'utf8')); } catch { faults.push(`${where}/${PICTURES.json} is not there or cannot be read; run npm run art`); return done(); }
  if (json.packer !== PICTURES.packer) faults.push(`${where}/${PICTURES.json} was not made by ${PICTURES.packer}; run npm run art`);
  if (json.sources?.[PICTURES.recipe] !== sha256(readFileSync(join(root, PICTURES.recipe)))) faults.push(`${where}: the recipe has changed since the files were made; run npm run art`);
  const sumOf = (path) => (existsSync(join(root, path)) ? sha256(readFileSync(join(root, path))) : null);
  const sheets = Array.isArray(json.sheets) ? json.sheets : [];
  const originals = new Set();
  for (const p of recipe.pictures) {
    const now = sumOf(p.picture);
    if (now === null) faults.push(`${p.picture} is not there`);
    else if (now !== p.sha256) faults.push(`${p.picture} is not the picture the recipe names (sha256 differs): it was made anew since the pack; say the new sum in the recipe and run npm run art`);
    if (json.pictures?.[p.picture] !== now) faults.push(`${where}: the picture ${p.picture} is not the one pack.json holds; run npm run art`);
    for (const o of p.from) {
      originals.add(o);
      const sum = sumOf(o);
      if (sum === null) faults.push(`${o} is not there`);
      else if (json.originals?.[o] !== sum) faults.push(`${where}: the original ${o} is not the one pack.json holds (an original is never changed); run npm run art`);
    }
    const f = json.frames?.[`${p.id}/whole`];
    const row = f ? sheets[f.sheet] : undefined;
    if (!row || row.file !== `${p.id}.webp` || JSON.stringify(f.from) !== JSON.stringify(p.from)) faults.push(`${where}: ${p.id} is in the recipe and pack.json does not trace ${p.id}.webp to its originals; run npm run art`);
    else if (row[PICTURES.nameField] !== p.name) faults.push(`${where}/${row.file}: its row carries the name ${JSON.stringify(row[PICTURES.nameField] ?? null)}, the recipe ${p.name}; run npm run art`);
  }
  for (const o of Object.keys(json.originals ?? {})) if (!originals.has(o)) faults.push(`${where}: pack.json names the original ${o}, which the recipe names no more; run npm run art`);
  if (sheets.length !== recipe.pictures.length) faults.push(`${where}: pack.json names ${sheets.length} files, the recipe ${recipe.pictures.length} pictures; run npm run art`);
  const named = new Set([PICTURES.json, ...sheets.map((s) => s.file)]);
  for (const n of existsSync(out) ? readdirSync(out) : []) if (!named.has(n)) faults.push(`${where}/${n} is not named by pack.json (the folder is written by the script alone)`);
  let files = 0, bytes = 0;
  for (const s of sheets) {
    const path = join(out, s.file);
    if (!existsSync(path)) { faults.push(`${where}/${s.file} is not there`); continue; }
    const b = readFileSync(path);
    files += 1; bytes += b.length;
    if (sha256(b) !== s.sha256) faults.push(`${where}/${s.file} is not the file pack.json names (sha256 differs)`);
    if (s[HOLD_FIELD] !== PICTURES.hold) faults.push(`${where}/${s.file}: its row carries ${HOLD_FIELD} ${JSON.stringify(s[HOLD_FIELD] ?? null)}, not "${PICTURES.hold}"; run npm run art`);
    try {
      const [w, h] = webpSize(b, `${where}/${s.file}`);
      if (w !== s.width || h !== s.height) faults.push(`${where}/${s.file} is ${w} by ${h}; pack.json says ${s.width} by ${s.height}`);
    } catch (e) { faults.push(e.message); }
  }
  return done(files, bytes);
}

function main() {
  const built = buildPictures();
  for (const f of built.faults) console.error(`pictures: ${f}`);
  for (const f of built.facts) console.log(`pictures: ${f.name}\t${f.file}\t${f.width}x${f.height}\t${f.bytes} bytes\t${f.lossless ? 'lossless' : 'lossy'}\t${f.width * f.height * CHANNELS} bytes once loaded`);
  if (built.json) console.log(`pictures: ${built.facts.length} files, ${built.facts.reduce((n, f) => n + f.bytes, 0)} bytes, ${built.json.memoryBytes} bytes of picture memory if all are held at once; nothing was written (npm run art writes)`);
  process.exit(built.faults.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
