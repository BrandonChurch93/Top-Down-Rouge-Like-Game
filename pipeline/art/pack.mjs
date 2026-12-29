#!/usr/bin/env node
// npm run art: the path of a picture from a source file to the sheets the game loads. See PACK.md.
//   npm run art                      every assets-src/<part>/part.json into public/assets/<pack>/
//   npm run art -- --check           writes nothing; exit 0 only when what lies in public/assets/ is whole and
//                                     was made from the sources as they are now
//   --src <dir> --out <dir>           other folders (the test part: pipeline/art/test-part into out/work/)
//   --format webp|png                 the sheets' file format (webp: lossless; PACK.md, the measure); any other word is REFUSED, exit 2 (flagsOf)
// The pack reads only the files a part.json names. It never reads a clock and no random number: the same
// sources give the same bytes.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { decodePng, encodePng } from './lib/png.mjs';
import { alphaBox, alphaCentre, blank, cleanAlpha, clearHidden, crop, cutByAlpha, place, resize, together } from './lib/image.mjs';
import { encodeWebp, encodeWebpLossy, webpEncoder } from './lib/webp.mjs'; import { BOX_WORD, TEST_WORD, boxesAtCut, dangerRule, dangerWords, heldAtCut } from './lib/danger.mjs';
import { ITEMS, buildItems, checkItems, writeItems } from './items.mjs';
import { appendKeepCommand, appendKeepRescue, keepFirstStrip } from './keep-rescue.mjs';
import { PICTURES, buildPictures, checkPictures, writePictures } from './pictures.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
/** A named number of src/data/settings.json (the made data; the packer types no number of the plan). */
const named = (name) => {
  const row = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8'))[name];
  if (!row || row.kind !== 'number' || !Number.isFinite(row.value)) throw new Error(`pack: src/data/settings.json holds no number ${name}`);
  return row.value;
};
/** The plan's ceiling for a sheet's side (game-plan/STORES.md l.175: sprite sheets are 4096 px a side at most), read by name. */
export const PLAN_SIDE = named('sprite_sheet_side_max_px');
/**
 * The largest side of a sheet the packer lays: the data's `shipped_picture_side_max_px`, read by name
 * (kit/addenda/028, the lead's ruling of Dec 4, 2026, 2:32 PM MT: 2048 px for every pack, the shared one and
 * the lands' alike; until the value stood on main it was the packer's own marked constant, the lead's word of
 * 3:05 PM MT). It is the largest picture WebGL 2 promises every device (the least MAX_TEXTURE_SIZE of OpenGL
 * ES 3.0; the plan names WebGL 2 as the base, STORES.md l.174), so that no device that keeps the promise is
 * turned away at the door (src/world/sheets/load.ts refuses a pack with a sheet over the device's own side).
 * It stands under the plan's ceiling.
 */
export const MAX_SIDE = named('shipped_picture_side_max_px');
/**
 * The layers of a key: a frame `<part>/<layer><key>` is drawn with, over or under `<part>/<key>` in one body
 * (the dark edge and the white shape of the baking scripts, a painted rim, the travelling head's pair of
 * src/world/bodies/regular.ts). The lay keeps a key and its layers on one sheet (setOf, together).
 */
/** The start of the name of a frame that is the dark edge of its key, a frame of its own. */
export const EDGE = 'edge-';
/** The word of a part whose edge is painted into its keys (part.json `edge`, pack.json `parts{}.edge`). */
export const BAKED = 'baked';
export const LAYERS = [EDGE, 'flash-', 'rim-', 'head-', 'nohead-'];
/**
 * The set a frame is laid with: the name of the key it is a layer of, itself where it is no layer. A name is
 * taken for a layer only where what is left of it is a frame of the same part (`names`: every frame of the
 * pack), so that a key that merely begins with a layer's word stays a key.
 */
export function setOf(key, names) {
  const cut = key.indexOf('/');
  const part = key.slice(0, cut + 1);
  let name = key.slice(cut + 1);
  for (let again = true; again;) {
    again = false;
    for (const layer of LAYERS) if (name.startsWith(layer) && names.has(part + name.slice(layer.length))) { name = name.slice(layer.length); again = true; break; }
  }
  return part + name;
}
/**
 * How far past a frame's edge a draw reads its sheet: one pixel. The game loads every sheet with linear
 * filtering and no mipmaps (src/world/sheets/load.ts, `scaleMode: 'linear'`, `autoGenerateMipmaps` false but
 * for the measure of PACK.md), and a linear read takes the pixels on either side of its point and no further,
 * at every size a frame is drawn. tests/world/sheets/border.test.ts holds the load to this.
 */
export const FILTER_REACH = 1;
/**
 * Pixels around every frame, filled with the frame's own border, so no neighbour shows under a filter
 * (research/motion-test/tools/pack_atlas.py l.25, PAD, and l.76, extrude: the planning's atlas kept 4, and so
 * did this packer until Dec 5, 2026).
 * RULED (the lead, Dec 5, 2026, 1:50 PM MT; PACK.md, The border): twice what a draw reads, 2 px, in the place
 * of the planning's 4, so that the Skull-Banner Warchief fit the ledger.
 * RULED ANEW (the lead, Dec 8, 2026, 11:41 AM MT, on the sheets' builder's offer in
 * work/reports/sheets_builder.md, "THE ONE OFFER": "THE OFFER: GO, the sheets laid tighter, both rules"): what
 * a draw reads and no more, 1 px. A draw then reads the frame's own border at the furthest and never a
 * neighbour; two frames lie twice the reach apart. No picture is smaller: only the empty pixels between two
 * frames are fewer. To undo: `2 * FILTER_REACH` here and `npm run art`.
 */
export const PAD = FILTER_REACH;
/** The shape of the JSON. Raised when a reader of an older JSON would read it wrong. */
export const PACKER = 1;
/** The pack every level draws from (src/world/index.ts, SHARED): its groups are the parts its table names (SHARED_GROUPS). */
export const SHARED_PACK = 'common';
/**
 * THE TABLE OF THE SHARED PACK'S GROUPS (the lead's ruling of Dec 9, 2026, 3:42 PM MT: "the weapon pictures in
 * groups of the shared pack held from the weapon's taking"; "all groups stay held at load as today until the
 * load in mid-run is measured"). The table is the effects painter's, beside the code that draws (his word of
 * Dec 9, 2026, 10:53 PM MT; held by his tests/world/effects/held-by.test.ts): by a part's name either
 * `"always"` (drawn whatever the run holds: of the base) or the ids of the weapons and fusions whose holding
 * draws it. A part with ids lies on sheets of its own (groupOf); an `"always"` part and a part the table does
 * not name are of the base. The packer reads the table and writes no word of it.
 */
export const SHARED_GROUPS = 'src/world/effects/held-by.json';
/** The table's word for a part drawn whatever the run holds. */
export const SHARED_ALWAYS = 'always';
/**
 * The table's parts that are groups (SHARED_GROUPS), each with its ids: empty where the file is not there.
 * Throws where a part's word is neither `SHARED_ALWAYS` nor a list of ids, one at least.
 * @returns {Record<string, string[]>}
 */
export function sharedGroupsOf(root = ROOT) {
  const path = join(root, SHARED_GROUPS);
  if (!existsSync(path)) return {};
  let table; try { table = JSON.parse(readFileSync(path, 'utf8')); } catch (e) { throw new Error(`${SHARED_GROUPS} is not JSON (${e.message})`); }
  const ids = (w) => Array.isArray(w) && w.length > 0 && w.every((id) => typeof id === 'string' && id.length > 0);
  const ok = table !== null && typeof table === 'object' && !Array.isArray(table) && Object.values(table).every((w) => w === SHARED_ALWAYS || ids(w));
  if (!ok) throw new Error(`${SHARED_GROUPS}: a part's word is "${SHARED_ALWAYS}" or the ids of the weapons that draw it, one at least`);
  return Object.fromEntries(Object.entries(table).filter(([, w]) => w !== SHARED_ALWAYS));
}
const KINDS = ['ground', 'solid', 'prop', 'arena', 'warning', 'hazard', 'gem', 'coin', 'pickup', 'chest', 'enemy', 'rider', 'shot', 'trace', 'spark', 'burst', 'ring', 'number'];
const NAME = /^[a-z0-9][a-z0-9_-]*$/;

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const round = (v) => Math.round(v * 1e6) / 1e6;
const posix = (p) => p.split('\\').join('/');

/**
 * The most pixels a length of 1 L takes in any of the four judged windows: the windows of
 * config/showcase.json through the equal visible area rule (src/core/window.ts, visibleArea; the same sum
 * here, and tests/world/sheets/pack.test.ts holds the two together). This is the density at a view of 1.00:
 * a ring only widens the view (boss_camera_max_zoom_out), the field's close view (field_zoom_start, kit/addenda/031)
 * draws the pack larger than it is cut, and closeView() below says by how much.
 */
export function sharpest(root = ROOT) {
  const windows = JSON.parse(readFileSync(join(root, 'config/showcase.json'), 'utf8')).windows;
  const settings = JSON.parse(readFileSync(join(root, 'src/data/settings.json'), 'utf8'));
  const area = settings.view_area_L2.value, lo = settings.view_min_aspect.value, hi = settings.view_max_aspect.value;
  let best = { name: '', pxPerL: 0 };
  const all = {};
  for (const [name, w] of Object.entries(windows ?? {})) {
    if (!w || typeof w !== 'object' || !(w.width > 0) || !(w.height > 0)) continue;
    const ar = w.width / w.height;
    const clamped = Math.min(hi, Math.max(lo, ar));
    let widthL = Math.sqrt(area * clamped);
    const heightL = Math.sqrt(area / clamped);
    if (ar > hi) widthL = heightL * ar;
    const pxPerL = w.width / widthL;
    all[name] = pxPerL;
    if (pxPerL > best.pxPerL) best = { name, pxPerL };
  }
  return { ...best, windows: all };
}

/**
 * What the field's closest view asks of the pack (kit/addenda/031, rule 15): a level starts at the zoom
 * `field_zoom_start` (src/data/settings.json, read by name; `start` lets a table ask for another value), where a
 * window shows its pixels for 1 L divided by that zoom. Gives for each judged window those pixels and `times`, how
 * many times larger than cut the pack is drawn there (under 1: still scaled down), and the most of them. Nothing is
 * cut by this sum: the pack's density is sharpest()'s.
 * @param {string} [root]
 * @param {number} [start]
 * @returns {{ start: number, cut: number, windows: Record<string, { pxPerL: number, times: number }>, most: { name: string, times: number } }}
 */
export function closeView(root = ROOT, start) {
  const settings = JSON.parse(readFileSync(join(root, 'src/data/settings.json'), 'utf8'));
  const zoom = start ?? settings.field_zoom_start?.value;
  if (zoom === undefined) throw new Error('closeView: src/data/settings.json holds no field_zoom_start, and no start was handed in'); if (!(zoom > 0)) throw new Error(`closeView: a zoom of ${zoom} shows nothing`);
  const cut = sharpest(root);
  /** @type {Record<string, { pxPerL: number, times: number }>} */
  const windows = {};
  let most = { name: '', times: 0 };
  for (const [name, px] of Object.entries(cut.windows)) {
    const times = px / zoom / cut.pxPerL;
    windows[name] = { pxPerL: px / zoom, times };
    if (times > most.times) most = { name, times };
  }
  return { start: zoom, cut: cut.pxPerL, windows, most };
}

/** Read and judge one part's manifest. Gives `{ part, faults }`; a part with faults is not packed. */
/**
 * The frames held back from the packs (pipeline/art/held.json; absent: none). A row is
 * `{ "part", "frames": [names], "why" }`: the part's manifest stays as its painter wrote it, the pack takes
 * neither the frames nor a look that shows one of them, and pack.json says so under "held", so that the door
 * leaves the scene's stand-in for those looks.
 */
export function heldOf(root = ROOT) {
  const file = join(root, 'pipeline/art/held.json');
  if (!existsSync(file)) return [];
  const rows = heldFile(file).held;
  if (!Array.isArray(rows)) throw new Error('pipeline/art/held.json must hold "held", a list of { part, frames, why }');
  for (const r of rows) if (typeof r?.part !== 'string' || !Array.isArray(r.frames) || !r.frames.length || typeof r.why !== 'string' || !r.why.trim()) throw new Error('pipeline/art/held.json: a row needs "part", "frames" (names) and "why"');
  return rows;
}

/**
 * The parts passed by whole (pipeline/art/held.json, "passed"; absent: none). A row is `{ "part", "why" }`: the
 * folder keeps its part.json as its painter wrote it (its own scripts and tests read it), and the pack takes
 * nothing from it until the row leaves this file. The check names each in a note with the word that passes it by.
 */
export function passedOf(root = ROOT) {
  const file = join(root, 'pipeline/art/held.json');
  if (!existsSync(file)) return [];
  const rows = heldFile(file).passed ?? [];
  if (!Array.isArray(rows)) throw new Error('pipeline/art/held.json: "passed" must be a list of { part, why }');
  for (const r of rows) if (typeof r?.part !== 'string' || !r.part || typeof r.why !== 'string' || !r.why.trim()) throw new Error('pipeline/art/held.json: a row of "passed" needs "part" (a folder of assets-src) and "why"');
  return rows;
}

/**
 * The parts whose closer cut waits (pipeline/art/held.json, "closer_waits"; absent: none). A row is
 * `{ "part", "why" }`: the part's manifest keeps its word `size.closer` as its painter wrote it, and the pack cuts
 * the part at its own size as if the word were not there, and tells no `closer` of it, until the row leaves this
 * file. Why: the room of the picture memory (the lead's line of Dec 6, 2026, 2:46 AM MT: nothing rides a landing
 * that takes the ledger's peak over 297.0 MB on the built tree). A row that names a part with no word is a fault.
 */
export function closerWaitsOf(root = ROOT) {
  const file = join(root, 'pipeline/art/held.json');
  if (!existsSync(file)) return [];
  const rows = heldFile(file).closer_waits ?? [];
  if (!Array.isArray(rows)) throw new Error('pipeline/art/held.json: "closer_waits" must be a list of { part, why }');
  for (const r of rows) if (typeof r?.part !== 'string' || !r.part || typeof r.why !== 'string' || !r.why.trim()) throw new Error('pipeline/art/held.json: a row of "closer_waits" needs "part" (a folder of assets-src) and "why"');
  return rows;
}

/**
 * The pixels for 1 L a part is cut at: the pack's (`target`), times the part's own `upTo`, times its `closer`
 * (THE WORD OF THE CLOSER CUT, `size.closer` of part.json: 1 over the start of the view it names; 1 for a part
 * that does not say it), and never more than its source holds.
 */
/**
 * The start of the view a row of src/data/settings.json says for the word of the closer cut: a plain number
 * above 0 and not over 1 is itself; a list of such numbers (no row of it otherwise, and at least one) is its
 * least row. Null for every other row, and for none.
 * @param {{ kind?: string, of?: string, unit?: string, value?: unknown } | undefined} row
 * @returns {number | null}
 */
export function startOf(row) {
  const start = (v) => typeof v === 'number' && v > 0 && v <= 1;
  if (!row || row.unit !== undefined) return null;
  if (row.kind === 'number') return start(row.value) ? row.value : null;
  if (row.kind === 'list' && row.of === 'number' && Array.isArray(row.value) && row.value.length > 0 && row.value.every(start)) return Math.min(...row.value);
  return null;
}

export function cutOf(part, target) {
  return Math.min(part.px / part.sizeL, target * part.upTo * part.closer);
}

export function readPart(dir, root = ROOT) {
  const faults = [];
  const folder = posix(relative(root, dir));
  const file = join(dir, 'part.json');
  let m;
  try { m = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { return { part: null, faults: [`${folder}/part.json: ${e.message}`] }; } if (m === null || typeof m !== 'object' || Array.isArray(m)) return { part: null, faults: [`${folder}/part.json: holds no manifest (a { } with "part", "pack", "size" and "frames")`] };
  const say = (t) => faults.push(`${folder}/part.json: ${t}`);
  const name = dir.split(/[\\/]/).pop();
  if (m.part !== name) say(`"part" is ${JSON.stringify(m.part)}; it must be the folder's name, "${name}"`);
  if (!NAME.test(name)) say(`the folder's name "${name}" must be small letters, digits, - and _`);
  if (typeof m.pack !== 'string' || !NAME.test(m.pack)) say('"pack" must name the sheets it goes to, e.g. "la1" or "common"');
  // the size: how many L a count of the source's pixels stands for
  let sizeL = null, unitL = null;
  const s = m.size;
  if (!s || typeof s.px !== 'number' || !(s.px > 0)) say('"size" must hold "px", the count of source pixels that stands for the size');
  else if (typeof s.setting === 'string') {
    const settings = JSON.parse(readFileSync(join(root, 'src/data/settings.json'), 'utf8'));
    const row = settings[s.setting];
    if (!row || row.kind !== 'number' || row.unit !== 'L') say(`"size.setting" ${s.setting} is no length in L of src/data/settings.json`);
    else { unitL = row.value; sizeL = row.value * (s.times ?? 1); }
    if (s.times !== undefined && !(typeof s.times === 'number' && s.times > 0)) say('"size.times" must be above 0');
  } else if (typeof s.L === 'number' && s.L > 0) {
    if (typeof s.pick !== 'string' || !s.pick.trim()) say('"size.L" is a value typed by hand: "size.pick" must say why, with the file and the line');
    sizeL = s.L;
  } else say('"size" must hold "setting" (a name of src/data/settings.json, unit L) or "L" with "pick"');
  const okAnchor = (a) => a === 'feet' || a === 'centre' || (Array.isArray(a) && a.length === 2 && a.every((v) => typeof v === 'number'));
  if (m.anchor !== undefined && !okAnchor(m.anchor)) say('"anchor" must be "feet", "centre" or [x, y] in pixels of the source');
  if (m.alpha !== undefined && m.alpha !== 'clean' && m.alpha !== 'asis') say('"alpha" must be "clean" or "asis"');
  // the mark: the tool's untouched files a frame was made from, or the word that the part is made by code
  if (m.made !== undefined && m.made !== 'code') say('"made" may only be "code": a part no generated picture stands behind'); for (const t of dangerWords(m)) say(t);
  const fromOf = (v, what) => {
    const list = v === undefined ? [] : Array.isArray(v) ? v : [v];
    const out = [];
    for (const o of list) {
      if (typeof o !== 'string' || o.includes('..') || o.startsWith('/')) { say(`${what}: "from" ${JSON.stringify(o)} must be a file inside the part's folder`); continue; }
      if (!existsSync(join(dir, o))) { say(`${what}: "from" names ${folder}/${o}, which is not there`); continue; }
      out.push(o);
    }
    return out;
  };
  const partFrom = fromOf(m.from, 'the part');
  if (m.made === 'code' && m.from !== undefined) say('a part "made" by "code" names no "from"');
  const frames = [];
  const seen = new Set();
  if (!Array.isArray(m.frames) || !m.frames.length) say('"frames" must name at least one frame');
  for (const f of Array.isArray(m.frames) ? m.frames : []) {
    if (f === null || typeof f !== 'object' || Array.isArray(f)) { say('a frame is no { } of its own (with its "name" and its "file" or "sheet")'); continue; } if (typeof f.name !== 'string' || !NAME.test(f.name)) { say(`a frame's "name" ${JSON.stringify(f.name)} must be small letters, digits, - and _`); continue; }
    const src = f.file ?? f.sheet;
    if (typeof src !== 'string' || (f.file && f.sheet)) { say(`the frame ${f.name} must name one "file" or one "sheet"`); continue; }
    if (!/\.png$/i.test(src) || src.includes('..') || src.startsWith('/')) { say(`the frame ${f.name}: "${src}" must be a PNG inside the part's folder`); continue; }
    if (!existsSync(join(dir, src))) { say(`the frame ${f.name}: there is no file ${folder}/${src}`); continue; }
    if (f.anchor !== undefined && !okAnchor(f.anchor)) say(`the frame ${f.name}: "anchor" must be "feet", "centre" or [x, y]`);
    let cols = 1, rows = 1;
    if (f.sheet) {
      const g = /^(\d+)x(\d+)$/.exec(f.grid ?? '');
      if (!g || !(+g[1] > 0) || !(+g[2] > 0)) { say(`the frame ${f.name}: a "sheet" needs "grid", columns by rows, e.g. "4x2"`); continue; }
      cols = +g[1]; rows = +g[2];
      if (f.alone) say(`the frame ${f.name}: "alone" is for one "file", not for a "sheet"`);
    }
    if (f.lossy !== undefined && !(f.alone && f.opaque && Number.isInteger(f.lossy) && f.lossy >= 1 && f.lossy <= 100)) say(`the frame ${f.name}: "lossy" is a quality from 1 to 100, for an "alone", "opaque" file only`);
    // a see-through run (a wall with gaps between its merlons and a shade at its foot) may repeat by one axis where its part says "alpha": "asis": its alpha is then not cleaned and, alone, no side of it is trimmed
    const axis = f.repeat === 'x' || f.repeat === 'y';
    if (f.repeat !== undefined && !(f.alone && ((f.opaque && (f.repeat === true || axis)) || (!f.opaque && axis && m.alpha === 'asis')))) say(`the frame ${f.name}: "repeat" is true, for an "alone", "opaque" file only (a tile that joins itself: its sheet is drawn as one repeating picture), or "x" or "y" on such a file (a run that repeats along that axis alone and is held at its other two sides) or on an "alone" see-through file of a part whose "alpha" is "asis" (such a run with clear pixels: no side of it is trimmed and its alpha is not cleaned)`);
    const names = f.sheet ? Array.from({ length: cols * rows }, (_, i) => `${f.name}_${i}`) : [f.name];
    for (const n of names) { if (seen.has(n)) say(`the frame name ${n} stands twice`); seen.add(n); }
    const from = f.from !== undefined ? fromOf(f.from, `the frame ${f.name}`) : partFrom;
    if (m.made !== 'code' && !from.length) say(`the frame ${f.name} names no "from": the tool's untouched file it was made from (e.g. "original/take.png"), on the frame or on the part; a part made by code says "made": "code"`);
    // What stands and what lies flat (FrameStand of src/contracts/world.ts; the floors' builder's asking of Dec 4, 2026):
    // a frame's `lies` and `top` are its painter's, baked on the frame as the packer trims it, and are carried
    // untouched into the pack's frame record. One picture a frame: a sheet of cells says neither.
    if (f.lies !== undefined && f.lies !== 'flat' && f.lies !== 'stands') say(`the frame ${f.name}: "lies" is "flat" or "stands"`);
    if (f.top !== undefined && !(f.lies === 'stands' && Array.isArray(f.top) && f.top.length > 0 && f.top.every((n) => typeof n === 'number' && n >= 0 && n <= 1))) say(`the frame ${f.name}: "top" is a list of shares from 0 to 1, on a frame that says "lies": "stands"`);
    if (f.sheet && (f.lies !== undefined || f.top !== undefined)) say(`the frame ${f.name}: a sheet of cells says no "lies" and no "top" (one picture a frame)`);
    frames.push({ from, name: f.name, src, cols, rows, isSheet: Boolean(f.sheet), names, alone: Boolean(f.alone), opaque: Boolean(f.opaque), anchor: f.anchor ?? m.anchor ?? 'centre', lossy: f.lossy ?? 0, repeat: f.repeat === true || f.repeat === 'x' || f.repeat === 'y' ? f.repeat : false, lies: f.lies, top: f.top, ...(f[BOX_WORD] !== undefined ? { [BOX_WORD]: f[BOX_WORD] } : {}) });
  }
  const looks = []; if (m.looks !== undefined && !Array.isArray(m.looks)) say('"looks" is a list of looks, or is not said');
  for (const l of Array.isArray(m.looks) ? m.looks : []) {
    if (l === null || typeof l !== 'object' || Array.isArray(l)) { say('a look is no { } of its own (with its "kind", "look", "form" and "sets")'); continue; } if (!KINDS.includes(l.kind)) { say(`a look's "kind" ${JSON.stringify(l.kind)} is no kind of src/contracts/world.ts`); continue; }
    if (typeof l.look !== 'string' || typeof l.form !== 'string') { say('a look needs "look" and "form" ("*" for every one)'); continue; }
    const sets = {};
    for (const [set, list] of Object.entries(l.sets ?? {})) {
      if (!Array.isArray(list) || !list.length) { say(`the look ${l.look}: the set ${set} is empty`); continue; }
      for (const n of list) if (!seen.has(n)) say(`the look ${l.look}: the set ${set} names the frame ${n}, which "frames" does not make`);
      sets[set] = list.map((n) => `${name}/${n}`);
    }
    if (!Object.keys(sets).length) say(`the look ${l.look} names no set of frames`);
    looks.push({ kind: l.kind, look: l.look, form: l.form, part: name, sets, ...(l.ticksPerFrame > 0 ? { ticksPerFrame: l.ticksPerFrame } : {}), ...(l.faces === 'left' ? { faces: 'left' } : {}), ...(Number.isInteger(l.picture) && l.picture > 1 ? { picture: l.picture } : {}) });
  }
  // THE WORD OF THE BAKED EDGE (the lead's ruling of Dec 6, 2026, 12:49 AM MT; PACK.md, The manifest): the dark
  // edge of the part's bodies is painted into the key, and no frame of the part is an edge of its own.
  if (m.edge !== undefined && m.edge !== BAKED) say(`"edge" is "${BAKED}", or is not said (it reads ${JSON.stringify(m.edge)})`);
  if (m.edge === BAKED) for (const n of seen) if (n.startsWith(EDGE)) say(`the frame ${n}: a part whose "edge" is "${BAKED}" lists no frame named ${EDGE}... (its edge is in the key)`);
  // a picture drawn larger than its stated size (an elite of the same look) keeps the pixels for it
  let upTo = 1;
  if (m.size?.upTo !== undefined) {
    const settings = JSON.parse(readFileSync(join(root, 'src/data/settings.json'), 'utf8'));
    const row = settings[m.size.upTo];
    if (!row || row.kind !== 'number' || row.unit !== 'L' || !unitL) say('"size.upTo" must be a length in L of src/data/settings.json, beside "size.setting"');
    else upTo = Math.max(1, row.value / unitL);
  }
  // THE WORD OF THE CLOSER CUT (the lead's order of Dec 6, 2026, 1:56 AM MT, on the knight painter's proposal;
  // PACK.md, The closer view): `"size": { ..., "closer": "field_zoom_start" }` names a start of the view, a plain
  // number of src/data/settings.json above 0 and not over 1, read by name. The part is cut at the packer's size
  // over that value, so the closest view draws it at its own pixels. A source that holds fewer pixels than
  // that is refused by name: the packer never scales a picture up, and a part that asks must be able to give.
  // THE LIST OF THE STARTS (the lead's ruling of Dec 8, 2026, 9:18 AM MT, way (A)): the word may also name a
  // LIST of such starts (`field_zoom_start_choices`, the starts a ride may begin at), and the LEAST row of it is
  // taken, read by name: such a part is cut for the closest view of any start, whatever start the tree stands
  // at (the marks painter's five status marks, cut so and packed pixel for pixel). startOf() below.
  let closer = 1;
  if (s?.closer !== undefined) {
    const settings = JSON.parse(readFileSync(join(root, 'src/data/settings.json'), 'utf8'));
    const row = typeof s.closer === 'string' ? settings[s.closer] : undefined;
    const start = startOf(row);
    if (start === null) say(`"size.closer" ${JSON.stringify(s.closer)} must name a start of the view: a plain number of src/data/settings.json above 0 and not over 1 (field_zoom_start), or a list of such numbers, whose least row is taken (field_zoom_start_choices)`);
    else if (sizeL > 0 && s.px > 0) {
      closer = 1 / start;
      const asked = sharpest(root).pxPerL * upTo * closer, has = s.px / sizeL;
      if (has < asked - 1e-9) say(`"size.closer" ${s.closer} (${row.raw ?? row.value}) asks a cut of ${round(asked)} px a L, and the source holds ${round(has)}: a picture is never scaled up; paint it larger or take the word out`);
    }
  }
  // THE CLOSER CUT THAT WAITS (pipeline/art/held.json, "closer_waits"): the word is judged as above and then not
  // taken; the part is cut at the pack's own size and the pack tells no `closer` of it.
  let waits = false;
  try { waits = closerWaitsOf(root).some((r) => r.part === name); } catch (e) { faults.push(e.message); }
  if (waits && s?.closer === undefined) faults.push(`pipeline/art/held.json: "closer_waits" names ${name}, whose part.json carries no "size.closer" to wait`);
  if (waits) closer = 1;
  // the frames held back (pipeline/art/held.json): out of the part, with every look that shows one of them
  const held = [];
  let rows = [];
  try { rows = heldOf(root).filter((r) => r.part === name); } catch (e) { if (!faults.includes(e.message)) faults.push(e.message); }
  for (const r of rows) {
    for (const n of r.frames) {
      const at = frames.findIndex((f) => !f.isSheet && f.name === n);
      if (at < 0) { faults.push(`pipeline/art/held.json: ${name} has no frame ${n} of its own file to hold back`); continue; }
      frames.splice(at, 1);
      const key = `${name}/${n}`;
      for (let i = 0; i < looks.length;) {
        if (!Object.values(looks[i].sets).some((list) => list.includes(key))) { i++; continue; }
        held.push({ kind: looks[i].kind, look: looks[i].look, form: looks[i].form, part: name, why: r.why });
        looks.splice(i, 1);
      }
    }
  }
  if (!frames.length && rows.length) faults.push(`pipeline/art/held.json holds back every frame of ${name}`);
  return { part: { name, dir, folder, pack: m.pack, px: s?.px, sizeL, unitL, setting: typeof s?.setting === 'string' ? s.setting : null, upTo, closer, closerBy: !waits && typeof s?.closer === 'string' ? s.closer : null, alpha: m.alpha ?? 'clean', ...(m.edge === BAKED ? { edge: BAKED } : {}), ...(m[TEST_WORD] === true ? { [TEST_WORD]: true } : {}), frames, looks, held, manifest: file }, faults };
}

function anchorOf(rule, img, cell) {
  // in pixels of `img`; `cell` is where img's top left stood in the source file (or in its grid cell)
  if (Array.isArray(rule)) return [rule[0] - cell[0], rule[1] - cell[1]];
  const box = alphaBox(img) ?? [0, 0, img.width, img.height];
  if (rule === 'feet') return [alphaCentre(img)[0], box[3]];
  return [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
}

/** The frames of one part, cut, trimmed and scaled, with the sources' hashes. */
export function buildPart(part, target, root = ROOT) {
  const frames = [];
  const sources = {};
  const warnings = [], danger = { frames: 0, recoloured: 0 };
  const srcPxPerL = part.px / part.sizeL;
  const want = cutOf(part, aTarget(target));
  const k = want / srcPxPerL;
  sources[posix(relative(root, part.manifest))] = sha256(readFileSync(part.manifest));
  const originals = {};
  const decoded = new Map();
  for (const f of part.frames) {
    for (const o of f.from) {
      const orel = posix(relative(root, join(part.dir, o)));
      if (!originals[orel]) originals[orel] = sha256(readFileSync(join(part.dir, o)));
    }
    const path = join(part.dir, f.src);
    const rel = posix(relative(root, path));
    if (!decoded.has(rel)) {
      const bytes = readFileSync(path);
      sources[rel] = sha256(bytes);
      decoded.set(rel, decodePng(bytes, rel));
    }
    let img = decoded.get(rel);
    if (!f.opaque && part.alpha === 'clean') img = cleanAlpha(img);
    let cuts;
    if (f.isSheet) {
      const w = [];
      const cw = img.width / f.cols, ch = img.height / f.rows;
      cuts = cutByAlpha(img, f.cols, f.rows, w).map((c, i) => c && { img: c.img, cell: [c.x - (i % f.cols) * cw, c.y - Math.floor(i / f.cols) * ch] });
      for (const t of w) warnings.push(`${rel}: ${t}`);
    } else if (f.alone || f.opaque) cuts = [{ img, cell: [0, 0] }];
    else {
      const b = alphaBox(img);
      cuts = [b && { img: crop(img, b[0], b[1], b[2], b[3]), cell: [b[0], b[1]] }];
    }
    cuts.forEach((c, i) => {
      const key = `${part.name}/${f.names[i]}`;
      if (!c) { warnings.push(`${rel}: the frame ${f.names[i]} is empty and is left out`); return; }
      const [ax, ay] = anchorOf(f.anchor, c.img, c.cell);
      const w = Math.max(1, Math.round(c.img.width * k)), h = Math.max(1, Math.round(c.img.height * k));
      let out = clearHidden(resize(c.img, w, h));
      if (f.opaque) for (let p = 3; p < out.data.length; p += 4) out.data[p] = 255; const boxes = part[TEST_WORD] ? boxesAtCut(f[BOX_WORD], c.cell, c.img.width, c.img.height, w, h) : [], cut = part[TEST_WORD] ? heldAtCut(out, boxes, dangerRule(root)) : null; if (cut) { out = cut.img; danger.frames += 1; danger.recoloured += cut.after ? 1 : 0; if (cut.after && cut.after.share > dangerRule(root).line) warnings.push(`${rel}: the frame ${f.names[i]} is still over the line of the body test after the recolour at the cut: ${cut.after.hit} of its ${cut.after.body} body pixels in the window`); }
      frames.push({ from: f.from.map((o) => posix(relative(root, join(part.dir, o)))), key, img: out, alone: f.alone, lossy: f.lossy, repeat: f.repeat, lies: f.lies, top: f.top, wL: c.img.width / srcPxPerL, hL: c.img.height / srcPxPerL, ax: ax / c.img.width, ay: ay / c.img.height, ...(boxes.length ? { [BOX_WORD]: boxes } : {}) });
    });
  }
  return { frames, sources, originals, warnings, pxPerL: want, ...(part[TEST_WORD] ? { danger } : {}) };
}

/**
 * Every pack of a source folder: `{ packs: Map(pack -> { files: Map(name -> bytes), json }), faults, warnings }`.
 * @param {{ src: string, format?: string, root?: string, passed?: { part: string, why: string }[] | null, pad?: number, shared?: Record<string, string[]> | null }} o
 */
export function buildAll({ src, format = 'webp', root = ROOT, passed = null, pad = PAD, shared = null }) {
  const faults = [], warnings = [];
  const target = sharpest(root); if (!(target.pxPerL > 0)) faults.push('config/showcase.json names no window of a width and a height: the pack has no size to cut at');
  const parts = [];
  // the parts passed by whole are left out by their folder's name (`passed`: a list given in the place of the file's, for a test)
  let by = [];
  try { by = (passed ?? passedOf(root)).map((r) => r.part); } catch (e) { faults.push(e.message); }
  const dirs = existsSync(src) ? readdirSync(src).sort().filter((n) => !by.includes(n)).map((n) => join(src, n)).filter((d) => statSync(d).isDirectory() && existsSync(join(d, 'part.json'))) : [];
  for (const d of dirs) {
    const r = readPart(d, root);
    faults.push(...r.faults);
    if (!r.faults.length) parts.push(r.part);
  }
  const packs = new Map();
  // TOLD BY ITS SIZE: the played check (tests/doorways/picture-memory-check.mjs, land-held.mjs) tells a land's
  // sheets on the card by the sizes that are theirs and no other picture's. So a sheet laid here never takes
  // the size of a sheet of a pack made before it: it is made a clear row taller until its size is free. Two
  // sheets of ONE pack may share a size. A sheet at the full side and a file that stands alone cannot be made
  // taller: such a pair is named as a warning, and the check is then the one to be cured.
  const sizesOfOthers = new Map();
  const told = (pack, width, height, grows) => {
    let h = height;
    while (grows && sizesOfOthers.has(`${width}x${h}`) && h < MAX_SIDE) h += 1;
    if (sizesOfOthers.has(`${width}x${h}`)) warnings.push(`${pack}: a sheet of ${width} by ${h} has the size of a sheet of ${sizesOfOthers.get(`${width}x${h}`)}; the played check cannot tell the two by size`);
    return h;
  };
  // the shared pack's groups (`shared`: a table given in the place of the file's, for a test)
  let table = {};
  try { table = shared ?? sharedGroupsOf(root); } catch (e) { faults.push(e.message); }
  const common = parts.filter((p) => p.pack === SHARED_PACK).map((p) => p.name);
  if (common.length > 0) for (const part of Object.keys(table)) if (!common.includes(part)) faults.push(`${SHARED_GROUPS}: ${part} is no part of the shared pack`);
  if (faults.length) return { packs, faults, warnings, parts, target };
  const encode = format === 'png' ? encodePng : encodeWebp;
  for (const name of [...new Set(parts.map((p) => p.pack))].sort()) {
    const json = { pack: name, packer: PACKER, format, pxPerL: round(target.pxPerL), sheets: [], parts: {}, frames: {}, looks: [], sources: {}, originals: {} };
    const files = new Map();
    const packed = [], alone = [];
    /** The groups of this pack by name (groupOf): each one's parts, then its sheets and what they take loaded. */
    const groups = {};
    for (const part of parts.filter((p) => p.pack === name)) {
      let built;
      try { built = buildPart(part, target.pxPerL, root); } catch (e) { faults.push(`${part.folder}: ${e.message}`); continue; }
      warnings.push(...built.warnings);
      json.parts[part.name] = { sizeL: round(part.sizeL), ...(part.unitL ? { unitL: round(part.unitL), setting: part.setting } : {}), pxPerL: round(built.pxPerL), ...(part.closerBy ? { closer: part.closerBy } : {}), ...(part.edge ? { edge: part.edge } : {}), ...(built.danger ? { [TEST_WORD]: built.danger } : {}) };
      json.looks.push(...part.looks);
      if (part.held.length) (json.held ??= []).push(...part.held);
      Object.assign(json.sources, built.sources);
      Object.assign(json.originals, built.originals);
      const group = groupOf(part, table);
      if (group !== null) (groups[group] ??= { parts: [], sheets: [], memoryBytes: 0, ...(part.pack === SHARED_PACK ? { weapons: [...table[part.name]] } : {}) }).parts.push(part.name);
      for (const f of built.frames) { f.group = group; (f.alone ? alone : packed).push(f); }
    }
    const info = (f, sheet, x, y) => { json.frames[f.key] = { sheet, x, y, w: f.img.width, h: f.img.height, wL: round(f.wL), hL: round(f.hL), ax: round(f.ax), ay: round(f.ay), ...(f.from.length ? { from: f.from } : {}), ...(f.lies !== undefined ? { lies: f.lies } : {}), ...(f.top !== undefined ? { top: f.top } : {}), ...(f[BOX_WORD] ? { [BOX_WORD]: f[BOX_WORD] } : {}) }; };
    const addSheet = (img, group, lossy = 0, repeat = false) => {
      const file = `${name}-${json.sheets.length}.${format}`;
      const bytes = lossy && format === 'webp' ? encodeWebpLossy(img, lossy) : encode(img);
      files.set(file, bytes);
      json.sheets.push({ file, width: img.width, height: img.height, bytes: bytes.length, sha256: sha256(bytes), ...(lossy && format === 'webp' ? { lossy } : {}), ...(repeat ? { repeat } : {}), ...(group !== null ? { group } : {}) });
      if (group !== null) { groups[group].sheets.push(json.sheets.length - 1); groups[group].memoryBytes += img.width * img.height * 4; }
      return json.sheets.length - 1;
    };
    try {
      // THE GROUPS (PACK.md, The groups): the base's frames are laid first, as before the groups, then each
      // group's on sheets of its own, the groups by name. No frame of a group shares a sheet with a frame
      // of the base or of another group, so a group's sheets can be loaded and let go alone.
      for (const group of [null, ...Object.keys(groups).sort()]) {
        const mine = packed.filter((f) => f.group === group);
        const names = new Set(mine.map((f) => f.key));
        const tiles = mine.map((f) => ({ key: f.key, w: f.img.width, h: f.img.height, kind: f.key.slice(0, f.key.indexOf('/')), set: setOf(f.key, names) }));
        // Keep's open first field needs the gate and rails but no perimeter.
        // Lay all four runs together so openingKeep can omit the whole sheet,
        // not just the sides that happen to overflow the first atlas.
        const run = (tile) => /^walls-la1\/run_(?:top|low|left|right)_[0-3](?:_foot)?$/.test(tile.key);
        const batches = name === 'la1' && group === null ? [tiles.filter(t => !run(t)), tiles.filter(run)] : [tiles];
        const laid = batches.flatMap(batch => together(batch, pad, MAX_SIDE));
        const byKey = new Map(mine.map((f) => [f.key, f]));
        for (const s of laid) {
          const sheet = blank(s.width, told(name, s.width, s.height, true));
          const index = json.sheets.length;
          for (const [key, [x, y]] of [...s.at].sort((a, b) => (a[0] < b[0] ? -1 : 1))) { place(sheet, byKey.get(key).img, x, y, pad); info(byKey.get(key), index, x, y); }
          addSheet(sheet, group);
        }
        for (const f of alone.filter((o) => o.group === group).sort((a, b) => (a.key < b.key ? -1 : 1))) {
          if (f.img.width > MAX_SIDE || f.img.height > MAX_SIDE) throw new Error(`the frame ${f.key} is ${f.img.width} by ${f.img.height}, over ${MAX_SIDE} a side`);
          told(name, f.img.width, f.img.height, false);
          info(f, addSheet(f.img, group, f.lossy, f.repeat), 0, 0);
        }
      }
    } catch (e) { faults.push(`${name}: ${e.message}`); continue; }
    if (Object.keys(groups).length) json.groups = Object.fromEntries(Object.entries(groups).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
    json.frames = Object.fromEntries(Object.entries(json.frames).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
    json.sources = Object.fromEntries(Object.entries(json.sources).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
    json.originals = Object.fromEntries(Object.entries(json.originals).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
    // what the sheets take once loaded, 4 bytes a pixel and no mipmaps: a line for the ledger of picture memory (game-plan/STORES.md l.175)
    json.memoryBytes = json.sheets.reduce((n, sh) => n + sh.width * sh.height * 4, 0);
    const rescue = appendKeepRescue(json, file => files.get(file));
    if (rescue) files.set(rescue.file, rescue.bytes);
    const command = appendKeepCommand(json, file => files.get(file));
    if (command) files.set(command.file, command.bytes);
    const first = keepFirstStrip(json, file => files.get(file), MAX_SIDE);
    if (first) files.set(first.file, first.bytes);
    files.set('pack.json', Buffer.from(JSON.stringify(json, null, 1) + '\n'));
    for (const sh of json.sheets) sizesOfOthers.set(`${sh.width}x${sh.height}`, name);
    packs.set(name, { files, json });
  }
  return { packs, faults, warnings, parts, target };
}

/**
 * The group of a part (PACK.md, The groups): a part all of whose looks are bodies of the field (the kind
 * `enemy`) is a group of its own, by the part's name; every other part is of its pack's base.
 * PICK (the lead's ruling of Dec 5, 2026, 3:51 AM MT: "a part's group on sheets of its own, ONE pack.json a
 * land"; every body a group of its own, the measure (b) of the same night). To undo: answer null here.
 * THE SHARED PACK (SHARED_GROUPS): a part of it is a group of its own where the table `shared` names it (the
 * weapons whose holding draws it), and of the base where it does not, or where no table is given. The shared
 * pack is entered with no level (src/world/index.ts), so all its groups are loaded with it, as today.
 * @param {any} part
 * @param {Record<string, string[]> | null} [shared]
 * @returns {string | null}
 */
export function groupOf(part, shared = null) {
  if (part.pack === SHARED_PACK) return shared !== null && Object.hasOwn(shared, part.name) ? part.name : null;
  // a look held back (pipeline/art/held.json) is still the part's: a body whose look waits is no part of the base
  const looks = [...part.looks, ...part.held];
  return looks.length > 0 && looks.every((l) => l.kind === 'enemy') ? part.name : null;
}

/** The list of the packs on disk, read by the game at build time (src/world/sheets/load.ts): it asks for no file that is not there. */
export const LIST = 'src/world/sheets/packs.json';
export function listText(names) {
  return JSON.stringify({ made: 'npm run art', packs: [...names].sort() }, null, 2) + '\n';
}

/**
 * Whether a folder of `out` is a pack of this script: its pack.json names a packer by number (PACKER). A
 * folder with no pack.json, or with one that names its packer by a word (the interface kit's
 * public/assets/ui/, `"packer": "ui_kit"`), is another script's: the pack and its check leave it alone.
 */
export function mine(dir) {
  try { return typeof JSON.parse(readFileSync(join(dir, 'pack.json'), 'utf8')).packer === 'number'; } catch { return false; }
}

/** No pack may take the name of another script's folder. */
export function foreign(out, names, root = ROOT) {
  const faults = [];
  for (const name of names) {
    const dir = join(out, name);
    if (existsSync(dir) && statSync(dir).isDirectory() && !mine(dir) && readdirSync(dir).length) faults.push(`${posix(relative(root, dir))} is another script's folder (no pack.json of this packer): no part may name the pack "${name}"`);
  }
  return faults;
}

/** Write the packs; a pack's folder holds what this run made and nothing else. */
export function writeAll(out, packs) {
  if (!packs.size && !existsSync(out)) return;
  mkdirSync(out, { recursive: true });
  for (const [name, { files }] of packs) {
    const dir = join(out, name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    for (const [file, bytes] of files) writeFileSync(join(dir, file), bytes);
  }
  // a pack no part goes to any more is taken away
  for (const n of readdirSync(out)) if (!packs.has(n) && mine(join(out, n))) rmSync(join(out, n), { recursive: true, force: true });
}

function dimensions(bytes, file) {
  if (file.endsWith('.png')) return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  // WebP: RIFF....WEBP, then VP8X (the canvas), VP8 (lossy: a start code, then two sizes of 14 bits) or
  // VP8L (lossless: a byte of 0x2f, 14 bits of width - 1 and 14 of height - 1)
  if (bytes.toString('latin1', 12, 16) === 'VP8X') return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
  if (bytes.toString('latin1', 12, 16) === 'VP8 ' && bytes[23] === 0x9d && bytes[24] === 0x01 && bytes[25] === 0x2a) return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  if (bytes.toString('latin1', 12, 16) !== 'VP8L' || bytes[20] !== 0x2f) throw new Error(`${file} is no WebP this check can read`);
  const bits = bytes.readUInt32LE(21);
  return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
}

/**
 * --check. Every frame a manifest names exists; no sheet over the packer's side (MAX_SIDE); no file of the file limit of
 * config/showcase.json (repo.maxFileMb) or more; every packed file is the one its JSON names (by sha256) and
 * every source's hash in the JSON is the source's hash now; nothing else lies in the folder.
 * With `list` (the game's own check): the list of the packs the game reads names the packs on disk.
 * @param {{ src: string, out: string, root?: string, list?: string | null }} o
 */
export function checkAll({ src, out, root = ROOT, list = null }) {
  const faults = [], notes = [];
  const maxBytes = JSON.parse(readFileSync(join(root, 'config/showcase.json'), 'utf8')).repo.maxFileMb * 1024 * 1024;
  let passed = [];
  try { passed = passedOf(root); } catch (e) { faults.push(e.message); }
  // a row that names no folder is stale (asked of the game's own folder alone: a scratch folder holds other parts)
  if (posix(relative(root, src)) === 'assets-src') for (const r of passed) if (!existsSync(join(src, r.part))) faults.push(`pipeline/art/held.json passes by assets-src/${r.part}, which is no folder: the row is stale`);
  const dirs = existsSync(src) ? readdirSync(src).sort().map((n) => join(src, n)).filter((d) => statSync(d).isDirectory()) : [];
  const parts = [];
  for (const d of dirs) {
    const by = passed.find((r) => join(src, r.part) === d);
    if (by) {
      if (!existsSync(join(d, 'part.json'))) faults.push(`pipeline/art/held.json passes by ${posix(relative(root, d))}, which holds no part.json: the row is stale`);
      else notes.push(`${posix(relative(root, d))}: passed by whole (pipeline/art/held.json), so the pack takes nothing from it: ${by.why}`);
      continue;
    }
    if (!existsSync(join(d, 'part.json'))) { notes.push(`${posix(relative(root, d))}: the folder holds no part.json, so the pack takes nothing from it`); continue; }
    const r = readPart(d, root);
    faults.push(...r.faults.filter((f) => !faults.includes(f)));
    if (r.part) parts.push(r.part);
  }
  const want = new Map();
  for (const p of parts) { if (!want.has(p.pack)) want.set(p.pack, []); want.get(p.pack).push(p); }
  const have = existsSync(out) ? readdirSync(out).filter((n) => statSync(join(out, n)).isDirectory()).sort() : [];
  const rel = (p) => posix(relative(root, p));
  for (const name of have) {
    if (want.has(name)) continue;
    if (mine(join(out, name))) faults.push(`${rel(join(out, name))}: no part goes to this pack any more; run npm run art`);
    else notes.push(`${rel(join(out, name))}: it holds no pack.json of this packer, so it is another script's and the check leaves it alone`);
  }
  faults.push(...foreign(out, want.keys(), root));
  if (list !== null && (!existsSync(list) || readFileSync(list, 'utf8') !== listText(want.keys()))) faults.push(`${rel(list)} does not name the packs of ${rel(out)} (${[...want.keys()].sort().join(', ') || 'none'}); run npm run art`);
  let sheets = 0, frames = 0, bytes = 0;
  // What the check reads of assets-src/: each file ONCE, its hash kept by its path (an original stands behind
  // every frame of its part, so before Dec 5, 2026 the frames of one part read the same originals over and
  // over). `read` counts each reading and its bytes, so a test holds that no file is read twice.
  const read = { files: 0, bytes: 0 };
  const hashes = new Map();
  const hashOf = (path) => {
    let h = hashes.get(path);
    if (h === undefined) {
      const b = readFileSync(path);
      read.files++; read.bytes += b.length;
      h = sha256(b);
      hashes.set(path, h);
    }
    return h;
  };
  for (const [name, list] of [...want].sort()) {
    const dir = join(out, name);
    if (!mine(dir)) { if (!existsSync(dir) || !readdirSync(dir).length) faults.push(`${rel(dir)}/pack.json is not there; run npm run art`); continue; }
    const json = JSON.parse(readFileSync(join(dir, 'pack.json'), 'utf8')); json.sources ??= {}; json.frames ??= {}; json.sheets ??= [];
    if (json.packer !== PACKER) faults.push(`${rel(dir)}/pack.json was made by packer ${json.packer}, this is ${PACKER}; run npm run art`);
    // the sources: each one named by a manifest stands in the JSON with its hash of now, and no other
    const now = {};
    for (const p of list) {
      now[rel(p.manifest)] = hashOf(p.manifest);
      for (const f of p.frames) now[rel(join(p.dir, f.src))] = hashOf(join(p.dir, f.src));
    }
    for (const [file, hash] of Object.entries(now)) {
      if (!json.sources[file]) faults.push(`${rel(dir)}: the source ${file} is not in pack.json; run npm run art`);
      else if (json.sources[file] !== hash) faults.push(`${rel(dir)}: the source ${file} has changed since the pack; run npm run art`);
    }
    for (const file of Object.keys(json.sources)) if (!now[file]) faults.push(`${rel(dir)}: pack.json names the source ${file}, which no manifest names now; run npm run art`);
    // the mark: every original a manifest names stands in the JSON with its hash of now, and no other
    const marks = {};
    for (const p of list) for (const f of p.frames) for (const o of f.from) marks[rel(join(p.dir, o))] = hashOf(join(p.dir, o));
    const kept = json.originals ?? {};
    for (const [file, hash] of Object.entries(marks)) {
      if (!kept[file]) faults.push(`${rel(dir)}: the original ${file} is not in pack.json; run npm run art`);
      else if (kept[file] !== hash) faults.push(`${rel(dir)}: the original ${file} is not the file the pack was made from (sha256 differs): an original is never changed`);
    }
    for (const file of Object.keys(kept)) if (!marks[file]) faults.push(`${rel(dir)}: pack.json names the original ${file}, which no manifest names now; run npm run art`);
    // the frames: each one a manifest names is in the JSON (an empty cell of a grid is a fault here)
    for (const p of list) for (const f of p.frames) for (const n of f.names) if (!json.frames[`${p.name}/${n}`]) faults.push(`${rel(dir)}: the frame ${p.name}/${n} is named by the manifest and is not in the pack`);
    // the frames held back: none of them in the pack, and the pack says which looks it leaves to the stand-ins
    const heldNow = list.flatMap((p) => p.held);
    if (JSON.stringify(json.held ?? []) !== JSON.stringify(heldNow)) faults.push(`${rel(dir)}: pack.json does not hold back what pipeline/art/held.json names now; run npm run art`);
    const namedNow = new Set(list.flatMap((p) => p.frames.flatMap((f) => f.names.map((n) => `${p.name}/${n}`))));
    for (const key of Object.keys(json.frames)) if (!namedNow.has(key)) faults.push(`${rel(dir)}: the frame ${key} is in the pack and no manifest names it now (or it is held back); run npm run art`);
    // the files
    const named = new Set(['pack.json', ...json.sheets.map((s) => s.file)]);
    for (const n of readdirSync(dir)) if (!named.has(n)) faults.push(`${rel(dir)}/${n} is not named by pack.json (public/assets/ is written by the pack alone)`);
    for (const s of json.sheets) {
      const path = join(dir, s.file);
      if (!existsSync(path)) { faults.push(`${rel(path)} is not there`); continue; }
      const b = readFileSync(path);
      sheets++; bytes += b.length;
      if (sha256(b) !== s.sha256) faults.push(`${rel(path)} is not the file pack.json names (sha256 differs)`);
      let w = s.width, h = s.height;
      try { [w, h] = dimensions(b, rel(path)); } catch (e) { faults.push(e.message); }
      if (w !== s.width || h !== s.height) faults.push(`${rel(path)} is ${w} by ${h}; pack.json says ${s.width} by ${s.height}`);
      if (w > MAX_SIDE || h > MAX_SIDE) faults.push(`${rel(path)} is ${w} by ${h}, over ${MAX_SIDE} a side`);
      if (b.length >= maxBytes) faults.push(`${rel(path)} is ${b.length} bytes, the limit of ${maxBytes} or more`);
    }
    for (const [key, f] of Object.entries(json.frames)) {
      frames++;
      const s = json.sheets[f.sheet];
      if (!s || f.x < 0 || f.y < 0 || f.x + f.w > s.width || f.y + f.h > s.height) faults.push(`${rel(dir)}: the frame ${key} lies outside its sheet`);
    }
  }
  return { faults, notes, parts: parts.length, packs: want.size, sheets, frames, bytes, read };
}

/**
 * The target buildPart is handed: the pixels for 1 L, a number above 0, or a throw that says what came instead.
 * `sharpest()` answers an object that holds that number by the name `pxPerL`; handed whole it made the cut no
 * number and every frame's picture no number wide and of no byte, with no word (read on the counted pass of
 * Dec 10, 2026; nine files of the effects' tests did so). tests/world/sheets/pack-refuses-target.test.ts.
 */
function aTarget(target) {
  if (Number.isFinite(target) && target > 0) return target;
  const told = typeof target === 'number' ? `the number ${target}` : target === undefined ? 'nothing' : target === null ? 'null' : Array.isArray(target) ? 'a list' : typeof target === 'string' ? `the text "${target}"` : typeof target === 'object' ? 'an object' : `a ${typeof target}`;
  throw new Error(`buildPart takes the pixels for 1 L, a number above 0 (the \`pxPerL\` of what sharpest() answers), and was handed ${told}`);
}

/** Only fixture roots can supply exclusions. Game packs follow the part manifests. */
function heldFile(file) {
  if (resolve(file) === join(ROOT, 'pipeline/art/held.json')) return { held: [], passed: [], closer_waits: [] };
  let json;
  try { json = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { throw new Error(`pipeline/art/held.json is not JSON (${e.message})`); }
  if (json === null || typeof json !== 'object' || Array.isArray(json)) throw new Error('pipeline/art/held.json holds no { } of its own (with "held", a list of { part, frames, why })');
  return json;
}

/** The flags of the command that take a word after them, each with what the word is. */
const FLAG_WORDS = { src: 'a folder', out: 'a folder', format: 'webp or png' };

/**
 * The words typed after the command, read BEFORE anything is done: the folders, the format and whether it is
 * the check. `fault` is null, or the first word that cannot be read, by name: a word that is no flag of the
 * pack (the command took `--help` for nothing and PACKED: the sheets builder's slip of Dec 10, 2026; a
 * mistyped `--check` wrote where a check was meant), a flag with no word after it (it fell back to the game's
 * own folder), a flag twice, a format that is neither of the two. tests/world/sheets/pack-command.test.ts.
 * @param {string[]} argv
 * @returns {{ src: string | null, out: string | null, format: string | null, check: boolean, fault: string | null }}
 */
export function flagsOf(argv) {
  const got = { src: 'assets-src', out: 'public/assets', format: 'webp', check: false, fault: null };
  // a fault carries no folder: a caller that went on past it has nothing to pack into
  const stop = (fault) => ({ src: null, out: null, format: null, check: false, fault });
  const seen = new Set();
  for (let i = 0; i < argv.length; i++) {
    const word = argv[i];
    const key = word.startsWith('--') ? word.slice(2) : '';
    if (key !== 'check' && !Object.hasOwn(FLAG_WORDS, key)) return stop(`"${word}" is no flag of the pack: the flags are --check, --src <dir>, --out <dir> and --format webp|png`);
    if (seen.has(key)) return stop(`--${key} stands twice`);
    seen.add(key);
    if (key === 'check') { got.check = true; continue; }
    const value = argv[i + 1];
    if (!value || value.startsWith('--')) return stop(`--${key} wants ${FLAG_WORDS[key]} after it`);
    if (key === 'format' && value !== 'webp' && value !== 'png') return stop(`--format is webp or png, not ${value}`);
    got[key] = value;
    i += 1;
  }
  return got;
}

function main() {
  const flags = flagsOf(process.argv.slice(2));
  if (flags.fault !== null) { console.error(`pack: ${flags.fault}`); process.exit(2); }
  const src = resolve(ROOT, flags.src);
  const out = resolve(ROOT, flags.out);
  const format = flags.format;
  // the list of the packs is the game's: written and held only for the game's own folder
  const list = out === resolve(ROOT, 'public/assets') && src === resolve(ROOT, 'assets-src') ? resolve(ROOT, LIST) : null;
  if (flags.check) {
    const r = checkAll({ src, out, list });
    for (const n of r.notes) console.warn(`pack --check: NOTE ${n}`);
    for (const f of r.faults) console.error(`pack --check: ${f}`);
    console.log(`pack --check: ${r.parts} parts, ${r.packs} packs, ${r.sheets} sheets, ${r.frames} frames, ${r.bytes} bytes: ${r.faults.length ? `${r.faults.length} faults` : 'whole'}`);
    // the single pictures (pipeline/art/items.mjs) are the game's own folder's: held with the game's list
    const it = list !== null ? checkItems() : { faults: [], files: 0, bytes: 0 };
    for (const f of it.faults) console.error(`pack --check: ${f}`);
    if (list !== null) console.log(`pack --check: ${ITEMS.out}: ${it.files} single pictures, ${it.bytes} bytes: ${it.faults.length ? `${it.faults.length} faults` : 'whole'}`);
    // the menus' pictures (pipeline/art/pictures.mjs): the game's own folder's too
    const pic = list !== null ? checkPictures() : { faults: [], files: 0, bytes: 0 };
    for (const f of pic.faults) console.error(`pack --check: ${f}`);
    if (list !== null) console.log(`pack --check: ${PICTURES.out}: ${pic.files} pictures of the menus, ${pic.bytes} bytes: ${pic.faults.length ? `${pic.faults.length} faults` : 'whole'}`);
    process.exit(r.faults.length || it.faults.length || pic.faults.length ? 1 : 0);
  }
  if (format === 'webp' && !webpEncoder().ok) { console.error(`pack: ${webpEncoder().why}. The sheets are lossless WebP (PACK.md); --format png writes PNG with Node alone.`); process.exit(2); }
  const r = buildAll({ src, format });
  for (const w of r.warnings) console.warn(`pack: ${w}`);
  r.faults.push(...foreign(out, r.packs.keys()));
  const items = list !== null ? buildItems() : null;
  if (items) r.faults.push(...items.faults);
  const pictures = list !== null ? buildPictures() : null;
  if (pictures) r.faults.push(...pictures.faults);
  if (r.faults.length) { for (const f of r.faults) console.error(`pack: ${f}`); console.error(`pack: ${r.faults.length} faults; nothing was written`); process.exit(1); }
  writeAll(out, r.packs);
  if (list !== null) writeFileSync(list, listText(r.packs.keys()));
  console.log(`pack: 1 L is at most ${r.target.pxPerL.toFixed(2)} px (${r.target.name}); ${r.parts.length} parts from ${posix(relative(ROOT, src))}/`);
  for (const [name, { json }] of r.packs) {
    for (const s of json.sheets) console.log(`pack: ${posix(relative(ROOT, join(out, name, s.file)))}  ${s.width}x${s.height}  ${s.bytes} bytes  ${s.sha256.slice(0, 12)}`);
    console.log(`pack: ${name}: ${Object.keys(json.frames).length} frames, ${json.sheets.length} sheets, ${json.sheets.reduce((n, s) => n + s.bytes, 0)} bytes in files, ${json.memoryBytes} bytes of picture memory once loaded`);
    const tested = Object.values(json.parts).filter((p) => p[TEST_WORD]);
    if (tested.length) console.log(`pack: ${name}: the body test at the cut (lib/danger.mjs): ${tested.reduce((n, p) => n + p[TEST_WORD].frames, 0)} frames of ${tested.length} parts measured, ${tested.reduce((n, p) => n + p[TEST_WORD].recoloured, 0)} recoloured`);
  }
  if (!r.packs.size) console.log('pack: no part.json was found; nothing to pack');
  if (items) {
    writeItems(join(out, ITEMS.folder), items);
    console.log(`pack: ${ITEMS.out}: ${items.facts.length} single pictures of at most ${items.json.maxPx} px, ${items.facts.reduce((n, f) => n + f.bytes, 0)} bytes in files, ${items.json.memoryBytes} bytes of picture memory if all are held at once (${items.json.status})`);
  }
  if (pictures) {
    writePictures(join(out, PICTURES.folder), pictures);
    console.log(`pack: ${PICTURES.out}: ${pictures.facts.length} pictures of the menus, ${pictures.facts.reduce((n, f) => n + f.bytes, 0)} bytes in files, ${pictures.json.memoryBytes} bytes of picture memory if all are held at once (${pictures.json.sheets[0]?.hold})`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
