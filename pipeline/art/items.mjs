// The item icons (OWED O798): single pictures a screen places by name, public/assets/items/<id>.webp.
//
//   npm run art                 (pipeline/art/pack.mjs calls this) every item of assets-src/items/recipe.json
//   npm run art -- --check      writes nothing; the files are the ones pack.json names, the recipe and the
//                               originals are the ones the files were made from, nothing else lies there
//   node pipeline/art/items.mjs --report    the facts of each cut, one line an item (writes nothing)
//
// The recipe names, for each item: its id, the original under assets-src/items/original/ (a copy, untouched,
// of a picture of references/drafts/; `from` is that path, `sha256` its sum), its box and its join, as the
// planning's index holds them (research/round7/compose/art/art_index.json). The cut is the planning's own
// rule (research/round7/compose/art/artlib.py, piece()) and nothing more: no pixel is repainted. Then the
// picture is scaled down to the recipe's long side, never up, and written as WebP.
// A row may name its own `size` [width, height] (the mount cue's 18 stages: the lead's rulings of Dec 6, 2026,
// 2:46 and 3:02 AM MT): then the cut is scaled down to that size and no other; never up, and its shape kept
// to within the rounding of a side to whole pixels. The size is the row's, typed nowhere here.
// It reads no clock and no random number: the same recipe and originals give the same files.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { decodePng } from './lib/png.mjs';
import { crop, resize } from './lib/image.mjs';
import { encodeWebpAlpha } from './lib/webp.mjs';
import { ASKED, HOLD_FIELD } from '../../src/app/doorways/picture-memory.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
/** Where the part lies and what its pack.json says of its packer (a word: the pack leaves the folder alone). */
// THE WORD OF THE ITEMS' PICTURES (the lead's order of Dec 4, 2026, 12:57 PM MT, point 2; the packs' builder's
// line of 1:16 PM MT, point 5): each row of sheets[] carries the ledger's field `hold` with the ledger's word
// `asked`: a single picture held only while something that can show it stands. Both names are the ledger's
// own (src/app/doorways/picture-memory.mjs), read here and typed nowhere else in the pack.
export const ITEMS = { part: 'assets-src/items', recipe: 'assets-src/items/recipe.json', out: 'public/assets/items', folder: 'items', packer: 'items', json: 'pack.json', hold: ASKED };
const CHANNELS = 4;
/** Half a pixel: what rounding a side to whole pixels can move it by. A limit of the sum, not of the game. */
const ROUND_PX = 0.5;
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * The planning's rule for a cell of a sheet with a clear ground (artlib.py, piece(), isolate): the paint is
 * every pixel whose alpha is over `over`; the paint grown by `join` px (each step to the four neighbours) is
 * parted into joined pieces (joined by a side); a piece whose paint lies wholly inside the box is kept with
 * the alpha it has, every other pixel is made clear. So a neighbour's paint that reaches into the box goes,
 * and the icon's own paint stays whole.
 * A piece the box's edge cuts is never kept in part: it goes whole.
 * @returns {{ img: { width: number, height: number, data: Uint8Array }, cleared: number, kept: number, pieces: number }}
 *   `cleared`: painted pixels inside the box that were made clear (paint of pieces the box does not hold
 *   whole); `kept`: painted pixels kept; `pieces`: how many joined pieces were kept.
 */
export function isolate(img, box, grow, over) {
  const { width: W, height: H, data } = img;
  const [bx, by, bw, bh] = box;
  const n = W * H;
  const paint = new Uint8Array(n);
  for (let i = 0; i < n; i++) paint[i] = data[i * CHANNELS + 3] > over ? 1 : 0;
  let grown = paint;
  for (let step = 0; step < grow; step++) {
    const next = new Uint8Array(grown);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (grown[i]) continue;
        if ((x > 0 && grown[i - 1]) || (x + 1 < W && grown[i + 1]) || (y > 0 && grown[i - W]) || (y + 1 < H && grown[i + W])) next[i] = 1;
      }
    }
    grown = next;
  }
  const label = new Int32Array(n);
  const stack = new Int32Array(n);
  const keep = [false];
  let pieces = 0, held = 0;
  for (let start = 0; start < n; start++) {
    if (!grown[start] || label[start]) continue;
    pieces += 1;
    let top = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
    stack[top++] = start; label[start] = pieces;
    while (top > 0) {
      const i = stack[--top];
      const x = i % W, y = (i - x) / W;
      if (paint[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x > 0 && grown[i - 1] && !label[i - 1]) { label[i - 1] = pieces; stack[top++] = i - 1; }
      if (x + 1 < W && grown[i + 1] && !label[i + 1]) { label[i + 1] = pieces; stack[top++] = i + 1; }
      if (y > 0 && grown[i - W] && !label[i - W]) { label[i - W] = pieces; stack[top++] = i - W; }
      if (y + 1 < H && grown[i + W] && !label[i + W]) { label[i + W] = pieces; stack[top++] = i + W; }
    }
    keep.push(x1 >= 0 && x0 >= bx && y0 >= by && x1 < bx + bw && y1 < by + bh);
    if (keep[pieces]) held += 1;
  }
  const out = { width: W, height: H, data: new Uint8Array(data) };
  let cleared = 0, kept = 0;
  for (let i = 0; i < n; i++) {
    if (keep[label[i]]) { if (paint[i]) kept += 1; continue; }
    const x = i % W, y = (i - x) / W;
    if (paint[i] && x >= bx && y >= by && x < bx + bw && y < by + bh) cleared += 1;
    out.data[i * CHANNELS + 3] = 0;
  }
  return { img: out, cleared, kept, pieces: held };
}

/**
 * What is wrong with a row's own `size` for a cut of this size, or null: it is never larger than the cut
 * (nothing is scaled up), never longer than the recipe's long side, and it keeps the cut's shape: each side is
 * the cut's side by one scale, to within the half pixel a rounding to whole pixels can move it.
 * @param {[number, number]} cut @param {[number, number]} size @param {number} maxPx
 * @returns {string | null}
 */
export function sizeFault(cut, size, maxPx) {
  const [cw, ch] = cut, [w, h] = size;
  if (w > cw || h > ch) return `its \`size\` ${w} by ${h} is larger than its cut of ${cw} by ${ch}: nothing is scaled up`;
  if (Math.max(w, h) > maxPx) return `its \`size\` ${w} by ${h} is over the recipe's ${maxPx} px`;
  const k = Math.min(w / cw, h / ch);
  if (Math.abs(cw * k - w) > ROUND_PX || Math.abs(ch * k - h) > ROUND_PX) return `its \`size\` ${w} by ${h} does not keep the shape of its cut of ${cw} by ${ch}`;
  return null;
}

/** The recipe, read and held to its own form. */
export function readRecipe(root = ROOT) {
  const faults = [];
  let recipe = null;
  try { recipe = JSON.parse(readFileSync(join(root, ITEMS.recipe), 'utf8')); } catch (e) { return { recipe: null, faults: [`${ITEMS.recipe}: ${e.message}`] }; }
  const say = (t) => faults.push(`${ITEMS.recipe}: ${t}`);
  if (!Array.isArray(recipe.items) || !recipe.items.length) say('`items` names no item');
  if (!Number.isInteger(recipe.max?.px) || recipe.max.px < 1) say('`max.px` is no whole number of px');
  if (!Number.isInteger(recipe.quality?.webp)) say('`quality.webp` is no whole number');
  if (!Number.isInteger(recipe.quality?.method)) say('`quality.method` is no whole number');
  if (!Number.isInteger(recipe.alpha_over)) say('`alpha_over` is no whole number');
  if (typeof recipe.status !== 'string' || !recipe.status) say('`status` says nothing');
  const seen = new Set();
  for (const it of recipe.items ?? []) {
    if (typeof it.id !== 'string' || !/^[a-z0-9_]+$/.test(it.id)) { say(`an item's id is not small letters, digits and _ (${JSON.stringify(it.id)})`); continue; }
    if (seen.has(it.id)) say(`${it.id} stands twice`);
    seen.add(it.id);
    if (typeof it.original !== 'string' || !it.original.startsWith('original/')) say(`${it.id}: \`original\` is no file under original/`);
    if (typeof it.from !== 'string' || !it.from) say(`${it.id}: \`from\` names no picture`);
    if (typeof it.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(it.sha256)) say(`${it.id}: \`sha256\` is no sum`);
    if (it.box !== null && !(Array.isArray(it.box) && it.box.length === 4 && it.box.every((v) => Number.isInteger(v) && v >= 0))) say(`${it.id}: \`box\` is neither null nor [x, y, w, h] in whole px`);
    if (it.box !== null && !Number.isInteger(it.join)) say(`${it.id}: a box asks a \`join\` in whole px`);
    if (typeof it.status !== 'string' || !it.status) say(`${it.id}: \`status\` says nothing`);
    if (it.size !== undefined && !(Array.isArray(it.size) && it.size.length === 2 && it.size.every((v) => Number.isInteger(v) && v >= 1))) say(`${it.id}: \`size\` is no [width, height] in whole px`);
  }
  return { recipe, faults };
}

/**
 * Every item cut, scaled and written to bytes; nothing is written to disk.
 * @returns {{ faults: string[], json: object | null, files: Map<string, Buffer>, facts: { id: string, file: string, width: number, height: number, bytes: number, cut: [number, number], scaled: boolean, cleared: number, pieces: number }[] }}
 */
export function buildItems(root = ROOT) {
  const { recipe, faults } = readRecipe(root);
  const files = new Map();
  const facts = [];
  if (!recipe || faults.length) return { faults, json: null, files, facts };
  const rel = (p) => `${ITEMS.part}/${p}`;
  const pictures = new Map();
  const originals = {};
  const pictureOf = (it) => {
    if (pictures.has(it.original)) return pictures.get(it.original);
    const path = join(root, ITEMS.part, it.original);
    let got = null;
    if (!existsSync(path)) faults.push(`${rel(it.original)} is not there (${it.id})`);
    else {
      const bytes = readFileSync(path);
      const sum = sha256(bytes);
      originals[rel(it.original)] = sum;
      try { got = { img: decodePng(bytes, rel(it.original)), sum }; } catch (e) { faults.push(e.message); }
    }
    pictures.set(it.original, got);
    return got;
  };
  const json = {
    packer: ITEMS.packer, part: recipe.part, status: recipe.status,
    note: 'Single pictures a screen places by name, made by pipeline/art/items.mjs inside npm run art from assets-src/items/recipe.json; never by hand. Each is a plain crop of its original by the planning\'s own index; nothing is repainted. `sheets[]` is the list of the files, `frames{}` traces each to its original (tools/marks.mjs).',
    maxPx: recipe.max.px, sources: { [ITEMS.recipe]: sha256(readFileSync(join(root, ITEMS.recipe))) }, originals, sheets: [], frames: {}, memoryBytes: 0,
  };
  for (const it of [...recipe.items].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const got = pictureOf(it);
    if (!got) continue;
    if (got.sum !== it.sha256) { faults.push(`${rel(it.original)} is not the picture the recipe names for ${it.id} (sha256 differs): an original is never changed`); continue; }
    let img = got.img, cleared = 0, pieces = 0;
    if (it.box !== null) {
      const [x, y, w, h] = it.box;
      if (w < 1 || h < 1 || x + w > img.width || y + h > img.height) { faults.push(`${it.id}: the box ${JSON.stringify(it.box)} lies outside ${rel(it.original)} (${img.width} by ${img.height})`); continue; }
      const cut = isolate(img, it.box, it.join, recipe.alpha_over);
      if (cut.kept === 0) { faults.push(`${it.id}: the rule keeps no paint in the box ${JSON.stringify(it.box)} of ${rel(it.original)} (its paint is joined to paint outside the box)`); continue; }
      cleared = cut.cleared; pieces = cut.pieces;
      img = crop(cut.img, x, y, x + w, y + h);
    }
    const cutSize = [img.width, img.height];
    const long = Math.max(img.width, img.height);
    let scaled = false;
    if (it.size !== undefined) {
      const fault = sizeFault(cutSize, it.size, recipe.max.px);
      if (fault !== null) { faults.push(`${it.id}: ${fault}`); continue; }
      scaled = it.size[0] !== img.width || it.size[1] !== img.height;
      if (scaled) img = resize(img, it.size[0], it.size[1]);
    } else {
      scaled = long > recipe.max.px;
      if (scaled) img = resize(img, Math.max(1, Math.round((img.width * recipe.max.px) / long)), Math.max(1, Math.round((img.height * recipe.max.px) / long)));
    }
    const bytes = encodeWebpAlpha(img, recipe.quality.webp, recipe.quality.method);
    const file = `${it.id}.webp`;
    files.set(file, bytes);
    json.frames[`${it.id}/whole`] = { sheet: json.sheets.length, from: [rel(it.original)] };
    json.sheets.push({ file, width: img.width, height: img.height, bytes: bytes.length, sha256: sha256(bytes), [HOLD_FIELD]: ITEMS.hold });
    json.memoryBytes += img.width * img.height * CHANNELS;
    facts.push({ id: it.id, file, width: img.width, height: img.height, bytes: bytes.length, cut: cutSize, scaled, cleared, pieces });
  }
  return { faults, json, files, facts };
}

/** The folder written anew: the files and their pack.json, nothing else. */
export function writeItems(out, built) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const [file, bytes] of built.files) writeFileSync(join(out, file), bytes);
  writeFileSync(join(out, ITEMS.json), `${JSON.stringify(built.json, null, 1)}\n`);
}

/** A WebP file's width and height by its own header (VP8X, VP8L or VP8). */
export function webpSize(bytes, name) {
  if (bytes.length < 30 || bytes.toString('latin1', 0, 4) !== 'RIFF' || bytes.toString('latin1', 8, 12) !== 'WEBP') throw new Error(`${name} is not a WebP file`);
  const kind = bytes.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const b = bytes.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)]; }
  if (kind === 'VP8 ') return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  throw new Error(`${name}: a WebP of a kind this check does not read (${kind})`);
}

/**
 * --check: writes nothing. The folder's pack.json is this script's; the recipe and every original are the ones
 * it names (by sha256); every item of the recipe has its file, the file is the one pack.json names, no longer
 * than the recipe's long side; nothing else lies in the folder.
 */
export function checkItems({ root = ROOT, out = join(root, ITEMS.out) } = {}) {
  const { recipe, faults } = readRecipe(root);
  const done = (files = 0, bytes = 0) => ({ faults, files, bytes });
  if (!recipe) return done();
  const where = ITEMS.out;
  let json;
  try { json = JSON.parse(readFileSync(join(out, ITEMS.json), 'utf8')); } catch { faults.push(`${where}/${ITEMS.json} is not there or cannot be read; run npm run art`); return done(); }
  if (json.packer !== ITEMS.packer) faults.push(`${where}/${ITEMS.json} was not made by ${ITEMS.packer}; run npm run art`);
  if (json.status !== recipe.status) faults.push(`${where}/${ITEMS.json} does not say the recipe's status (${recipe.status}); run npm run art`);
  if (json.sources?.[ITEMS.recipe] !== sha256(readFileSync(join(root, ITEMS.recipe)))) faults.push(`${where}: the recipe has changed since the files were made; run npm run art`);
  const now = {};
  for (const it of recipe.items) {
    const path = `${ITEMS.part}/${it.original}`;
    if (path in now) continue;
    now[path] = existsSync(join(root, path)) ? sha256(readFileSync(join(root, path))) : null;
    if (now[path] === null) faults.push(`${path} is not there`);
    else if (now[path] !== it.sha256) faults.push(`${path} is not the picture the recipe names (sha256 differs): an original is never changed`);
    if (json.originals?.[path] !== now[path]) faults.push(`${where}: the original ${path} is not the one pack.json holds; run npm run art`);
  }
  for (const path of Object.keys(json.originals ?? {})) if (!(path in now)) faults.push(`${where}: pack.json names the original ${path}, which the recipe names no more; run npm run art`);
  const sheets = Array.isArray(json.sheets) ? json.sheets : [];
  const named = new Set([ITEMS.json, ...sheets.map((s) => s.file)]);
  for (const it of recipe.items) {
    const f = json.frames?.[`${it.id}/whole`];
    if (!f || sheets[f.sheet]?.file !== `${it.id}.webp` || f.from?.[0] !== `${ITEMS.part}/${it.original}`) faults.push(`${where}: ${it.id} is in the recipe and pack.json does not trace ${it.id}.webp to its original; run npm run art`);
  }
  if (sheets.length !== recipe.items.length) faults.push(`${where}: pack.json names ${sheets.length} files, the recipe ${recipe.items.length} items; run npm run art`);
  for (const it of recipe.items) {
    if (it.size === undefined) continue;
    const s = sheets.find((x) => x.file === `${it.id}.webp`);
    if (s && (s.width !== it.size[0] || s.height !== it.size[1])) faults.push(`${where}/${it.id}.webp is ${s.width} by ${s.height} in pack.json; the recipe's row says ${it.size[0]} by ${it.size[1]}; run npm run art`);
  }
  for (const n of existsSync(out) ? readdirSync(out) : []) if (!named.has(n)) faults.push(`${where}/${n} is not named by pack.json (the folder is written by the script alone)`);
  let files = 0, bytes = 0;
  for (const s of sheets) {
    const path = join(out, s.file);
    if (!existsSync(path)) { faults.push(`${where}/${s.file} is not there`); continue; }
    const b = readFileSync(path);
    files += 1; bytes += b.length;
    if (sha256(b) !== s.sha256) faults.push(`${where}/${s.file} is not the file pack.json names (sha256 differs)`);
    if (s[HOLD_FIELD] !== ITEMS.hold) faults.push(`${where}/${s.file}: its row carries ${HOLD_FIELD} ${JSON.stringify(s[HOLD_FIELD] ?? null)}, not "${ITEMS.hold}"; run npm run art`);
    try {
      const [w, h] = webpSize(b, `${where}/${s.file}`);
      if (w !== s.width || h !== s.height) faults.push(`${where}/${s.file} is ${w} by ${h}; pack.json says ${s.width} by ${s.height}`);
      if (Math.max(w, h) > recipe.max.px) faults.push(`${where}/${s.file} is ${w} by ${h}, over the recipe's ${recipe.max.px} px`);
    } catch (e) { faults.push(e.message); }
  }
  return done(files, bytes);
}

function main() {
  const built = buildItems();
  for (const f of built.faults) console.error(`items: ${f}`);
  for (const f of built.facts) console.log(`items: ${f.id}\t${f.width}x${f.height}\t${f.bytes} bytes\tcut ${f.cut[0]}x${f.cut[1]}${f.scaled ? ', scaled down' : ', as cut'}\t${f.pieces ? `${f.pieces} joined piece${f.pieces > 1 ? 's' : ''} kept, ${f.cleared} px in the box cleared` : 'the whole picture'}`);
  if (built.json) console.log(`items: ${built.facts.length} files, ${built.facts.reduce((n, f) => n + f.bytes, 0)} bytes, ${built.json.memoryBytes} bytes of picture memory if all are held at once; nothing was written (npm run art writes)`);
  process.exit(built.faults.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
