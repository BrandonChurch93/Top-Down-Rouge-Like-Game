// The pictures of the mutation stages: single pictures a screen places by name, two a stage, under
// public/assets/mutations/ (the lead's order of Dec 6, 2026, 7:19 PM MT and his yes of 7:27 PM MT; the names and
// sizes agreed with the third screens' helper, his yes of 7:31 PM MT).
//
//   node pipeline/mutation-pictures.mjs             writes the 36 files and pack.json from the recipe and the originals
//   node pipeline/mutation-pictures.mjs --check     writes nothing; the folder is what the recipe and the originals give,
//                                                   the recipe is what the data, the planning's index and the layouts give
//   node pipeline/mutation-pictures.mjs --recipe    writes assets-src/mutations/recipe.json anew (from the made data, the
//                                                   planning's index, the planning's composing and the carried layouts)
//   node pipeline/mutation-pictures.mjs --rows      writes assets-src/mutations/ASSETS-ROWS.md anew: the 18 lines the table
//                                                   Pictures of ASSETS.md is owed, one an original (the ledger is the lead's:
//                                                   the lines are handed to him, this script never writes ASSETS.md)
//   node pipeline/mutation-pictures.mjs --report    the facts of each cut, one line a file (writes nothing)
//
// NO PICTURE IS GENERATED HERE AND NONE WAS: every stage has a tile of the planning's reference round 4 (MU5 to
// MU7), which the planning's index (research/round7/compose/art/art_index.json) names by the stage's own id.
// The originals under assets-src/mutations/original/ are byte copies of those tiles; this script only cuts and
// scales them (pipeline/art/lib, read as it stands) and writes WebP. No pixel is repainted.
//
// THE TWO FILES OF A STAGE, and why they are not the composed cuts of 640 and 1280 px: the picture ledger
// (src/app/doorways/picture-memory.mjs) counts every picture under public/ at width x height x 4 bytes, and the
// 36 composed cuts would be 110,438,400 B (MEASURED Dec 6, 2026, 7:29 PM MT, against a room of about 16 MB).
//   <id>.webp      THE STALL'S: the whole tile, scaled so that its long side is the largest any carried layout
//                  draws a mutation's picture that has no crop (the Stable's stall). Hold: the ledger's word
//                  for the menus (the Stable stands only in the menus; no ride can show it).
//   <id>_cue.webp  THE CUE'S: the tile's content box (the index's `content_box`), scaled to fit the largest box
//                  any carried layout gives a mutation's picture that has a crop (the mount's cue of the
//                  evolution, the fusion and the choice). Every such crop IS that content box, in the pixels of
//                  the composing's first cut (tests/data/mutation-pictures.test.ts holds it), so the file is
//                  what the crop showed. Hold: the ledger's word for a single picture held only while asked.
// Neither is ever scaled up.
//
// It reads no clock and no random number: the same recipe and originals give the same files.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { decodePng } from './art/lib/png.mjs';
import { crop, resize } from './art/lib/image.mjs';
import { encodeWebpAlpha } from './art/lib/webp.mjs';
import { ASKED, HOLD_FIELD, MENUS } from '../src/app/doorways/picture-memory.mjs';
import { markOf } from '../tools/lib/c2pa.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** Where the part lies, and what its pack.json says of its maker (a word: the packs' script leaves the folder alone). */
// On whom a stage is shown, as the planning's index says it in the note of each piece.
const SHOWN_ON = /shown on (the knight and [A-Z][a-z]+)\./;
// The parts register and the state a mutation stage keeps in it while its picture shows one mount alone.
export const REGISTER = { file: 'parts/PARTS.json', kind: 'mutation_stage', state: 'stand-in' };
export const MUTATIONS = { part: 'assets-src/mutations', recipe: 'assets-src/mutations/recipe.json', out: 'public/assets/mutations', json: 'pack.json', packer: 'mutations', folder: 'mutations' };
/** What this script reads, each with how. */
const READS = {
  // the stages: the made table of the plan's section, and where each row stands in the plan
  table: { file: 'src/data/tables.json', at: ['tables', 'mutations'] },
  lines: { file: 'src/data/provenance/tables.json', at: ['mutations'] },
  // the planning's index of placed art, and the rule its cache was written by
  index: { path: 'research/round7/compose/art/art_index.json', rule: 'research/round7/compose/art/artlib.py' },
  // the composing's own first cut: a picture named with no tail is that cut; `_<px>` names a larger one
  composed: { path: 'research/round7/compose/dk/art.py', reads: /os\.path\.join\('art', 'cache', f'\{pid\}\.webp'\) if max_px == (\d+) else os\.path\.join\('art', 'cache', f'\{pid\}_\{max_px\}\.webp'\)/ },
  // the writer's settings of the planning's cache
  writer: { path: 'research/round7/compose/art/artlib.py', reads: /im\.save\(out, quality=(\d+), method=(\d+)\)/ },
  // the carried layouts and the px a pt of each window
  layouts: 'src/ui/layouts',
  rules: { file: 'src/data/ui/rules.json', at: ['shapes'], field: 'px_per_pt' },
};
/** How a layout names a composed picture (research/round7/compose/SCHEMA.md l.227: "give them as `picture`"). */
const COMPOSED = { head: 'art/cache/', kind: '.webp', cut: /^(.*)_(\d+)$/ };
/** The most bytes read of a file of the planning from the commit: a limit of the machine's memory, not a number of the game. */
const PLANNING_MAX_BYTES = 64 * 1024 * 1024;
const CHANNELS = 4;
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const dig = (json, at) => at.reduce((o, k) => (o === null || typeof o !== 'object' ? undefined : o[k]), json);

/**
 * A file of the planning record: from the tree where it is written out, else from the commit (the planning's
 * folders are not checked out whole in a builder's clone).
 */
export function planningFile(root, path) {
  const at = join(root, path);
  if (existsSync(at)) return readFileSync(at);
  return execFileSync('git', ['show', `HEAD:${path}`], { cwd: root, maxBuffer: PLANNING_MAX_BYTES });
}

/** The line (from 1) of a text that a pattern reads, and what it caught; null where no line or more than one reads so. */
function oneLine(text, pattern) {
  const hits = text.split('\n').map((l, n) => ({ line: n + 1, got: pattern.exec(l) })).filter((h) => h.got !== null);
  return hits.length === 1 ? hits[0] : null;
}

/**
 * The stages of the data, in the data's order: every stage of every line of the plan's table, with the plan's
 * file and the line its row stands on.
 * @returns {{ faults: string[], stages: { id: string, line: string, stage: number, name: string, plan: { file: string, line: number } }[] }}
 */
export function stagesOfData(root = ROOT) {
  const faults = [];
  const stages = [];
  let table, lines;
  try { table = dig(JSON.parse(readFileSync(join(root, READS.table.file), 'utf8')), READS.table.at); } catch (e) { faults.push(`${READS.table.file}: ${e.message}`); }
  try { lines = dig(JSON.parse(readFileSync(join(root, READS.lines.file), 'utf8')), READS.lines.at); } catch (e) { faults.push(`${READS.lines.file}: ${e.message}`); }
  if (faults.length) return { faults, stages };
  if (!Array.isArray(table?.order) || !table.order.length) return { faults: [`${READS.table.file}: ${READS.table.at.join('.')} names no line in \`order\``], stages };
  if (typeof lines?.file !== 'string' || typeof lines?.lines !== 'object' || lines.lines === null) return { faults: [`${READS.lines.file}: ${READS.lines.at.join('.')} names no file or no lines`], stages };
  for (const line of table.order) {
    const row = table.rows?.[line];
    const at = lines.lines[line];
    if (!Array.isArray(row?.stages) || !row.stages.length) { faults.push(`${READS.table.file}: the line ${line} has no stage`); continue; }
    if (!Number.isInteger(at)) { faults.push(`${READS.lines.file}: the line ${line} has no line of ${lines.file}`); continue; }
    for (const s of row.stages) {
      if (typeof s.id !== 'string' || !/^[a-z0-9_]+$/.test(s.id) || typeof s.name !== 'string' || !Number.isInteger(s.stage)) { faults.push(`${READS.table.file}: a stage of the line ${line} has no id, name or number (${JSON.stringify(s.id)})`); continue; }
      if (stages.some((x) => x.id === s.id)) { faults.push(`${READS.table.file}: the stage ${s.id} stands twice`); continue; }
      stages.push({ id: s.id, line, stage: s.stage, name: s.name, plan: { file: lines.file, line: at } });
    }
  }
  return { faults, stages };
}

/**
 * What the carried layouts ask of a mutation's picture. A place is an element whose `picture` is the composed
 * name of a stage (`art/cache/<id>.webp`, or `<id>_<px>.webp` for a larger cut): WITH a crop it is a cue, with
 * none it is the stall's. Each place is given in the pixels of its window (its box times the window's px a pt).
 * `stall.long_px`: the longest side any stage's tile is drawn at in any stall place, its whole shown.
 * `cue.fit_px`: the widest and the highest box of the cue places.
 * @param {string[]} ids the stages' ids
 * @param {number} firstCut the long side of the composing's first cut, px
 * @param {{ id: string, size: [number, number] }[] | null} [tiles] the stages' tiles (for the stall's long side)
 * @returns {{ faults: string[], stall: { long_px: number, places: any[] }, cue: { fit_px: number[], places: any[] } }}
 */
export function drawnOf(root = ROOT, ids = [], firstCut = Number.NaN, tiles = null) {
  const faults = [];
  const stall = { long_px: 0, places: [] };
  const cue = { fit_px: [0, 0], places: [] };
  let shapes;
  try { shapes = dig(JSON.parse(readFileSync(join(root, READS.rules.file), 'utf8')), READS.rules.at); } catch (e) { return { faults: [`${READS.rules.file}: ${e.message}`], stall, cue }; }
  const known = new Set(ids);
  const idOf = (picture) => {
    if (typeof picture !== 'string' || !picture.startsWith(COMPOSED.head) || !picture.endsWith(COMPOSED.kind)) return null;
    const stem = picture.slice(COMPOSED.head.length, picture.length - COMPOSED.kind.length);
    if (known.has(stem)) return { id: stem, cut_px: firstCut };
    const cut = COMPOSED.cut.exec(stem);
    return cut !== null && known.has(cut[1]) ? { id: cut[1], cut_px: Number(cut[2]) } : null;
  };
  const dir = join(root, READS.layouts);
  if (!existsSync(dir)) return { faults: [`${READS.layouts} is not there`], stall, cue };
  for (const screen of readdirSync(dir).sort()) {
    const folder = join(dir, screen);
    if (!statSync(folder).isDirectory()) continue;
    for (const name of readdirSync(folder).sort()) {
      if (!name.endsWith('.json')) continue;
      const file = `${READS.layouts}/${screen}/${name}`;
      let layout;
      try { layout = JSON.parse(readFileSync(join(folder, name), 'utf8')); } catch (e) { faults.push(`${file}: ${e.message}`); continue; }
      const walk = (o) => {
        if (Array.isArray(o)) { o.forEach(walk); return; }
        if (o === null || typeof o !== 'object') return;
        const of = idOf(o.picture);
        if (of !== null) {
          const px = shapes?.[layout.shape]?.[READS.rules.field];
          const boxed = Array.isArray(o.box) && o.box.length === 4 && o.box.every((v) => typeof v === 'number');
          const cropped = o.crop === undefined ? null : o.crop;
          if (typeof px !== 'number' || !(px > 0)) faults.push(`${file}: the shape ${JSON.stringify(layout.shape)} has no ${READS.rules.field} in ${READS.rules.file}`);
          else if (!boxed) faults.push(`${file}: ${o.picture} stands in no box`);
          else if (cropped !== null && !(Array.isArray(cropped) && cropped.length === 4 && cropped.every((v) => typeof v === 'number'))) faults.push(`${file}: ${o.picture} has a crop that is not [x, y, w, h]`);
          else if (!(of.cut_px > 0)) faults.push(`${file}: ${o.picture} names no cut`);
          else (cropped === null ? stall : cue).places.push({ file, id: of.id, px: [o.box[2] * px, o.box[3] * px], crop: cropped, cut_px: of.cut_px });
        }
        Object.values(o).forEach(walk);
      };
      walk(layout.elements);
    }
  }
  if (!stall.places.length) faults.push(`${READS.layouts}: no layout places a mutation's picture without a crop (the stall's)`);
  if (!cue.places.length) faults.push(`${READS.layouts}: no layout places a mutation's picture with a crop (the cue's)`);
  // The stall: any stage can stand in any stall place, its whole shown; the longest side so drawn, to the whole px above.
  const shapesOf = tiles ?? [];
  for (const p of stall.places) {
    for (const t of shapesOf.length ? shapesOf : [{ size: p.px }]) {
      const k = Math.min(p.px[0] / t.size[0], p.px[1] / t.size[1]);
      stall.long_px = Math.max(stall.long_px, Math.ceil(Math.max(t.size[0] * k, t.size[1] * k) - 1e-9));
    }
  }
  for (const p of cue.places) cue.fit_px = [Math.max(cue.fit_px[0], Math.ceil(p.px[0] - 1e-9)), Math.max(cue.fit_px[1], Math.ceil(p.px[1] - 1e-9))];
  return { faults, stall, cue };
}

/**
 * The recipe, made: the stages of the data, each with its tile as the planning's index holds it; the two cuts
 * with the sizes the carried layouts ask; the writer's settings of the planning's cache.
 * @param {string} [root]
 * @param {Uint8Array | null} [indexBytes] the index's bytes, where the caller has read them; else read here
 * @returns {{ faults: string[], recipe: any }}
 */
export function makeRecipe(root = ROOT, indexBytes = null) {
  const faults = [];
  const data = stagesOfData(root);
  faults.push(...data.faults);
  let bytes = indexBytes, index = null, composed = null, writer = null;
  try { bytes = bytes ?? planningFile(root, READS.index.path); index = JSON.parse(Buffer.from(bytes).toString('utf8')); } catch (e) { faults.push(`${READS.index.path}: ${e.message}`); }
  try {
    composed = oneLine(planningFile(root, READS.composed.path).toString('utf8'), READS.composed.reads);
    if (composed === null) faults.push(`${READS.composed.path}: no one line names the composing's first cut as it did (${READS.composed.reads.source})`);
  } catch (e) { faults.push(`${READS.composed.path}: ${e.message}`); }
  try {
    writer = oneLine(planningFile(root, READS.writer.path).toString('utf8'), READS.writer.reads);
    if (writer === null) faults.push(`${READS.writer.path}: no one line names the writer's quality and method as it did (${READS.writer.reads.source})`);
  } catch (e) { faults.push(`${READS.writer.path}: ${e.message}`); }
  if (faults.length || index === null || composed === null || writer === null) return { faults, recipe: null };
  if (!Array.isArray(index.pieces)) return { faults: [`${READS.index.path}: it holds no \`pieces\``], recipe: null };
  const stages = [];
  for (const s of data.stages) {
    const of = index.pieces.filter((p) => p.id === s.id);
    const say = (t) => faults.push(`${READS.index.path}: ${s.id} ${t}`);
    if (of.length !== 1) { say(`stands ${of.length} times`); continue; }
    const p = of[0];
    const whole = (v) => Array.isArray(v) && v.every((n) => Number.isInteger(n) && n >= 0);
    if (typeof p.path !== 'string' || !p.path) { say('names no picture'); continue; }
    if (p.box !== null) { say('has a box: the piece is no longer the whole tile'); continue; }
    if (!whole(p.size) || p.size.length !== 2) { say('has no size'); continue; }
    if (!whole(p.content_box) || p.content_box.length !== 4) { say('has no content box'); continue; }
    if (p.content_box[0] + p.content_box[2] > p.size[0] || p.content_box[1] + p.content_box[3] > p.size[1] || p.content_box[2] < 1 || p.content_box[3] < 1) { say('has a content box that leaves its picture'); continue; }
    if (typeof p.status !== 'string' || !p.status || typeof p.tile !== 'string' || !p.tile) { say('has no status or no tile'); continue; }
    // On whom the stage is shown: the index's own note of the piece says it ("... shown on the knight and Destrier.").
    const shown = SHOWN_ON.exec(typeof p.note === 'string' ? p.note : '');
    if (!shown) { say(`has a note that no longer says on whom it is shown (${SHOWN_ON.source})`); continue; }
    const original = `original/${p.path.slice(p.path.lastIndexOf('/') + 1)}`;
    const at = join(root, MUTATIONS.part, original);
    if (!existsSync(at)) { faults.push(`${MUTATIONS.part}/${original} is not there (${s.id}): copy ${p.path} byte for byte`); continue; }
    const copy = readFileSync(at);
    stages.push({ id: s.id, line: s.line, stage: s.stage, name: s.name, plan: s.plan, original, from: p.path, sha256: sha256(copy), bytes: copy.length, size: p.size, content_box: p.content_box, tile: p.tile, status: p.status, shown_on: shown[1] });
  }
  const firstCut = Number(composed.got[1]);
  const drawn = drawnOf(root, data.stages.map((s) => s.id), firstCut, stages);
  faults.push(...drawn.faults);
  if (faults.length) return { faults, recipe: null };
  const statuses = [...new Set(stages.map((s) => s.status))];
  const shownOn = [...new Set(stages.map((s) => s.shown_on))];
  let mounts;
  try { mounts = JSON.parse(readFileSync(join(root, READS.table.file), 'utf8')).tables?.mounts?.order; } catch { mounts = null; }
  if (!Array.isArray(mounts) || mounts.length === 0) return { faults: [`${READS.table.file}: tables.mounts.order is not a list of the mounts`], recipe: null };
  const recipe = {
    part: MUTATIONS.folder,
    status: `${statuses.join(', ')} by the planning's index, not approved`,
    note: `The pictures of the mutation stages, two a stage: each a plain cut of a tile of the planning's reference round 4, by the planning's own index. Nothing was generated for them and nothing is repainted. The index's status of each is \`${statuses.join('`, `')}\`; its own rule says what that is worth: ${JSON.stringify(index.status_rule ?? null)}. Made by \`node pipeline/mutation-pictures.mjs --recipe\`; never by hand.`,
    stand_in: {
      shown_on: shownOn,
      mounts: { file: READS.table.file, at: 'tables.mounts.order', count: mounts.length },
      register: { file: REGISTER.file, kind: REGISTER.kind, state: REGISTER.state },
      note: `Every one of the ${stages.length} shows ${shownOn.join(' or ')} and no other mount (the index's note of each piece). The plan wants a stage shown on the mount that is picked, and the data names ${mounts.length} mounts: where another mount is picked the picture is a stand-in. So these files move no state of the register: each stage's part of kind \`${REGISTER.kind}\` in \`${REGISTER.file}\` stays \`${REGISTER.state}\` (the lead, Dec 6, 2026, 8:42 PM MT).`,
    },
    data: { file: READS.table.file, at: READS.table.at.join('.'), lines: `${READS.lines.file} ${READS.lines.at.join('.')}`, how: 'every stage of every line, in the table\'s order; the plan\'s line is the line\'s row' },
    index: { path: READS.index.path, made: index.made ?? null, sha256: sha256(bytes), how: 'the piece whose id is the stage\'s id; it has no box (the whole tile is the piece) and a `content_box` [x, y, w, h]' },
    composed: { path: READS.composed.path, line: composed.line, first_cut_px: firstCut, how: `the one line that reads ${READS.composed.reads.source}: a layout's picture with no tail is the cut of that long side, \`_<px>\` names a larger one` },
    quality: { path: READS.writer.path, line: writer.line, webp: Number(writer.got[1]), method: Number(writer.got[2]), how: `the one line that reads ${READS.writer.reads.source}: lossy WebP, the alpha kept whole, as the planning's own cache was written` },
    // The count of the places is written into no word here: a place more that asks no larger cut would move
    // the recipe, and pack.json by the recipe's sum, with no picture moved (tests/data/mutation-pictures.test.ts,
    // "a place more in a carried layout"; the second screens' helper's head 05dfed5e, Dec 10, 2026: 131 places
    // of a cue against 98, the two sizes the same). The places themselves are found anew at each asking (drawnOf).
    cuts: {
      stall: { suffix: '', of: 'the whole tile', long_px: drawn.stall.long_px, hold: MENUS, how: `the longest side any stage's tile is drawn at, its whole shown, in the places of ${READS.layouts} that give a mutation's picture no crop, each box times its window's ${READS.rules.field} (${READS.rules.file}); never scaled up` },
      cue: { suffix: '_cue', of: 'the content box', fit_px: drawn.cue.fit_px, hold: ASKED, how: `the widest and the highest box of the places of ${READS.layouts} that give a mutation's picture a crop, each box times its window's ${READS.rules.field}; the content box is scaled to fit it, never up` },
    },
    stages,
  };
  return { faults, recipe };
}

/** The recipe, read and held to its own form. */
export function readRecipe(root = ROOT) {
  const faults = [];
  let recipe = null;
  try { recipe = JSON.parse(readFileSync(join(root, MUTATIONS.recipe), 'utf8')); } catch (e) { return { recipe: null, faults: [`${MUTATIONS.recipe}: ${e.message}`] }; }
  const say = (t) => faults.push(`${MUTATIONS.recipe}: ${t}`);
  const whole = (v) => Number.isInteger(v) && v >= 1;
  if (!Array.isArray(recipe.stages) || !recipe.stages.length) say('`stages` names no stage');
  if (typeof recipe.status !== 'string' || !recipe.status) say('`status` says nothing');
  if (!Number.isInteger(recipe.quality?.webp) || !Number.isInteger(recipe.quality?.method)) say('`quality` has no whole `webp` and `method`');
  if (!whole(recipe.cuts?.stall?.long_px)) say('`cuts.stall.long_px` is no whole number of px');
  if (!(Array.isArray(recipe.cuts?.cue?.fit_px) && recipe.cuts.cue.fit_px.length === 2 && recipe.cuts.cue.fit_px.every(whole))) say('`cuts.cue.fit_px` is not [w, h] in whole px');
  for (const [name, cut] of Object.entries(recipe.cuts ?? {})) {
    if (typeof cut.suffix !== 'string' || !/^[a-z0-9_]*$/.test(cut.suffix)) say(`cuts.${name}: \`suffix\` is not small letters, digits and _`);
    if (typeof cut.hold !== 'string' || !cut.hold) say(`cuts.${name}: \`hold\` says nothing`);
  }
  if (recipe.cuts?.stall?.suffix === recipe.cuts?.cue?.suffix) say('the two cuts would write one file');
  const seen = new Set();
  for (const s of recipe.stages ?? []) {
    if (typeof s.id !== 'string' || !/^[a-z0-9_]+$/.test(s.id)) { say(`a stage's id is not small letters, digits and _ (${JSON.stringify(s.id)})`); continue; }
    if (seen.has(s.id)) say(`${s.id} stands twice`);
    seen.add(s.id);
    if (typeof s.original !== 'string' || !s.original.startsWith('original/')) say(`${s.id}: \`original\` is no file under original/`);
    if (typeof s.from !== 'string' || !s.from) say(`${s.id}: \`from\` names no picture`);
    if (typeof s.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(s.sha256)) say(`${s.id}: \`sha256\` is no sum`);
    if (!(Array.isArray(s.size) && s.size.length === 2 && s.size.every(whole))) say(`${s.id}: \`size\` is not [w, h] in whole px`);
    else if (!(Array.isArray(s.content_box) && s.content_box.length === 4 && s.content_box.every((v) => Number.isInteger(v) && v >= 0) && s.content_box[2] >= 1 && s.content_box[3] >= 1 && s.content_box[0] + s.content_box[2] <= s.size[0] && s.content_box[1] + s.content_box[3] <= s.size[1])) say(`${s.id}: \`content_box\` is not [x, y, w, h] inside the picture`);
    if (typeof s.status !== 'string' || !s.status) say(`${s.id}: \`status\` says nothing`);
  }
  return { recipe, faults };
}

/**
 * The pixels of a stage's two files: the whole tile at the stall's long side, the content box fitted into the cue's box; never up.
 * @param {any} stage
 * @param {any} recipe
 * @returns {{ stall: [number, number], cue: [number, number] }}
 */
export function sizesOf(stage, recipe) {
  const side = (v) => Math.max(1, Math.round(v));
  const [w, h] = stage.size;
  const ks = Math.min(1, recipe.cuts.stall.long_px / Math.max(w, h));
  const [, , cw, ch] = stage.content_box;
  const kc = Math.min(1, recipe.cuts.cue.fit_px[0] / cw, recipe.cuts.cue.fit_px[1] / ch);
  return { stall: [side(w * ks), side(h * ks)], cue: [side(cw * kc), side(ch * kc)] };
}

/**
 * Every stage cut, scaled and written to bytes; nothing is written to disk.
 * @returns {{ faults: string[], json: object | null, files: Map<string, Buffer>, facts: { id: string, file: string, width: number, height: number, bytes: number, loaded: number, hold: string }[] }}
 */
export function buildMutations(root = ROOT) {
  const { recipe, faults } = readRecipe(root);
  const files = new Map();
  const facts = [];
  if (!recipe || faults.length) return { faults, json: null, files, facts };
  const rel = (p) => `${MUTATIONS.part}/${p}`;
  const json = {
    packer: MUTATIONS.packer, part: recipe.part, status: recipe.status,
    note: 'Single pictures a screen places by name, two a mutation stage (`<id>.webp` the stall\'s, `<id>_cue.webp` the cue\'s), made by pipeline/mutation-pictures.mjs from assets-src/mutations/recipe.json; never by hand. Each is a plain cut of its original, a tile of the planning\'s reference round 4, by the planning\'s own index; nothing was generated and nothing is repainted. `sheets[]` is the list of the files, each with the picture ledger\'s word; `frames{}` traces each to its original (tools/marks.mjs).',
    sources: { [MUTATIONS.recipe]: sha256(readFileSync(join(root, MUTATIONS.recipe))) }, originals: {}, sheets: [], frames: {}, memoryBytes: 0,
  };
  for (const s of recipe.stages) {
    const path = join(root, MUTATIONS.part, s.original);
    if (!existsSync(path)) { faults.push(`${rel(s.original)} is not there (${s.id})`); continue; }
    const bytes = readFileSync(path);
    const sum = sha256(bytes);
    if (sum !== s.sha256) { faults.push(`${rel(s.original)} is not the picture the recipe names for ${s.id} (sha256 ${sum}, the recipe's ${s.sha256}): an original is never changed`); continue; }
    let img;
    try { img = decodePng(bytes, rel(s.original)); } catch (e) { faults.push(e.message); continue; }
    if (img.width !== s.size[0] || img.height !== s.size[1]) { faults.push(`${rel(s.original)} is ${img.width} by ${img.height}; the recipe says ${s.size.join(' by ')} (${s.id})`); continue; }
    json.originals[rel(s.original)] = sum;
    const want = sizesOf(s, recipe);
    const [x, y, w, h] = s.content_box;
    const cuts = [
      { cut: recipe.cuts.stall, name: 'stall', from: img, size: want.stall },
      { cut: recipe.cuts.cue, name: 'cue', from: crop(img, x, y, x + w, y + h), size: want.cue, box: s.content_box },
    ];
    for (const c of cuts) {
      const scaled = c.size[0] !== c.from.width || c.size[1] !== c.from.height ? resize(c.from, c.size[0], c.size[1]) : c.from;
      let out;
      try { out = encodeWebpAlpha(scaled, recipe.quality.webp, recipe.quality.method); } catch (e) { faults.push(`${s.id}: ${e.message}`); continue; }
      const file = `${s.id}${c.cut.suffix}.webp`;
      files.set(file, Buffer.from(out));
      json.frames[`${s.id}/${c.name}`] = { sheet: json.sheets.length, from: [rel(s.original)], ...(c.box ? { box: c.box } : {}) };
      json.sheets.push({ file, width: scaled.width, height: scaled.height, bytes: out.length, sha256: sha256(out), [HOLD_FIELD]: c.cut.hold });
      json.memoryBytes += scaled.width * scaled.height * CHANNELS;
      facts.push({ id: s.id, file, width: scaled.width, height: scaled.height, bytes: out.length, loaded: scaled.width * scaled.height * CHANNELS, hold: c.cut.hold });
    }
  }
  if (faults.length) return { faults, json: null, files: new Map(), facts };
  files.set(MUTATIONS.json, Buffer.from(JSON.stringify(json, null, 1) + '\n'));
  return { faults, json, files, facts };
}

/** What differs between the folder and what the script makes now; nothing is written. */
export function checkMutations(root = ROOT) {
  const faults = [];
  const made = makeRecipe(root);
  faults.push(...made.faults);
  const read = readRecipe(root);
  faults.push(...read.faults);
  if (made.recipe !== null && read.recipe !== null && JSON.stringify(made.recipe) !== JSON.stringify(read.recipe)) faults.push(`${MUTATIONS.recipe} is not what the data, the planning's index and the layouts give now; run node pipeline/mutation-pictures.mjs --recipe, then node pipeline/mutation-pictures.mjs`);
  const built = buildMutations(root);
  faults.push(...built.faults.filter((f) => !faults.includes(f)));
  const dir = join(root, MUTATIONS.out);
  const there = existsSync(dir) ? readdirSync(dir) : [];
  for (const name of there) if (!built.files.has(name)) faults.push(`${MUTATIONS.out}/${name} is not a file of the recipe (the folder is written by the script alone)`);
  for (const [name, bytes] of built.files) {
    if (!there.includes(name)) faults.push(`${MUTATIONS.out}/${name} is not there; run node pipeline/mutation-pictures.mjs`);
    else if (!readFileSync(join(dir, name)).equals(bytes)) faults.push(`${MUTATIONS.out}/${name} is not the file the recipe and its original give; run node pipeline/mutation-pictures.mjs`);
  }
  const rows = rowsOf(root);
  faults.push(...rows.faults.filter((f) => !faults.includes(f)));
  if (rows.text !== null && (!existsSync(join(root, ROWS.file)) || readFileSync(join(root, ROWS.file), 'utf8') !== rows.text)) faults.push(`${ROWS.file} is not what the recipe, the planning's index and the originals' own blocks give now; run node pipeline/mutation-pictures.mjs --rows`);
  return { faults, files: built.files.size, facts: built.facts };
}

// The lines ASSETS.md is owed (its table Pictures, one row a kept generated picture). The ledger is the lead's
// (his word of Dec 6, 2026, 7:27 PM MT: "ASSETS.md rows stay mine: hand me the 18 lines"), so the lines are made
// here into a file of this part and never written into the ledger by this script. Every fact of a line is read:
// the file's sum and path from the recipe, Brandon's words from the planning's index, the model, the service and
// the second of making from the file's own block (tools/lib/c2pa.mjs), the prompt's file from git's own tree.
export const ROWS = { file: 'assets-src/mutations/ASSETS-ROWS.md', ledger: 'ASSETS.md', table: 'Pictures', round: 'references/drafts/round-4', zone: 'America/Boise',
  // The day the 18 files were copied into assets-src/mutations/original/ (MEASURED: the machine's clock, Mountain Time).
  copied: 'Dec 6, 2026' };

/** A second of the block, said in Mountain Time as the ledger says a date. */
function saidMT(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const day = new Intl.DateTimeFormat('en-US', { timeZone: ROWS.zone, month: 'short', day: 'numeric', year: 'numeric' }).format(d);
  const time = new Intl.DateTimeFormat('en-US', { timeZone: ROWS.zone, hour: 'numeric', minute: '2-digit' }).format(d);
  return `${day}, ${time} MT`;
}

/**
 * The rows, one an original, in the recipe's order. `faults` names what could not be read; then `text` is null.
 * @param {string} root
 */
export function rowsOf(root = ROOT) {
  const { faults, recipe } = readRecipe(root);
  if (faults.length || recipe === null) return { faults, text: null, rows: [] };
  let index;
  try { index = JSON.parse(planningFile(root, recipe.index.path).toString('utf8')); } catch (e) { return { faults: [`${recipe.index.path} cannot be read: ${e.message ?? e}`], text: null, rows: [] }; }
  const pieces = new Map((index.pieces ?? []).map((p) => [p.id, p]));
  let prompts;
  try { prompts = new Set(execFileSync('git', ['-C', root, 'ls-tree', '--name-only', 'HEAD', `${ROWS.round}/prompts/`], { env: { ...process.env, GIT_NO_LAZY_FETCH: '1' }, maxBuffer: 1 << 24 }).toString('utf8').split('\n').filter(Boolean)); } catch (e) { return { faults: [`${ROWS.round}/prompts/ cannot be listed by git: ${e.message ?? e}`], text: null, rows: [] }; }
  const rows = [];
  for (const s of recipe.stages) {
    const piece = pieces.get(s.id);
    if (!piece || typeof piece.record !== 'string') { faults.push(`${s.id}: the planning's index gives it no record`); continue; }
    const take = / take (\d+) /.exec(s.from);
    const prompt = `${ROWS.round}/prompts/${String(s.tile).split(' ')[0]}_t${take ? take[1] : 1}.txt`;
    if (!prompts.has(prompt)) { faults.push(`${s.id}: ${prompt} is not in the planning record`); continue; }
    const path = `${MUTATIONS.part}/${s.original}`;
    if (!existsSync(join(root, path))) { faults.push(`${path} is not there`); continue; }
    const mark = markOf(readFileSync(join(root, path)));
    if (mark.block !== true || !mark.made || typeof mark.made.model !== 'string') { faults.push(`${path}: its own block cannot be read (${mark.fault ?? 'none in the file'})`); continue; }
    const when = saidMT(mark.made.when);
    if (when === null) { faults.push(`${path}: its block names no second of making`); continue; }
    const coded = mark.made.model.replace(/[^A-Za-z0-9]+/g, '_');
    rows.push({ id: s.id, path, line: [
      `\`${path}\` (generated by a machine in the planning's reference round 4; a byte copy of the planning record's file, untouched, sha256 \`${s.sha256}\`; ${s.status.toUpperCase()} BY THE PLANNING'S INDEX, NOT APPROVED: ${piece.record} The two pictures of the mutation stage \`${s.id}\` (${s.line}, stage ${s.stage}, ${s.name}; \`${s.plan.file}\` l.${s.plan.line}), \`${MUTATIONS.out}/${s.id}.webp\` and \`${MUTATIONS.out}/${s.id}${recipe.cuts.cue.suffix}.webp\`, are made from it by \`pipeline/mutation-pictures.mjs\`: plain cuts scaled down, nothing repainted)`,
      `none passed in by this build: nothing was generated. The file is \`${s.from}\`, copied byte for byte. What the reference round passed in: STATED by its record (\`${ROWS.round}/README.md\`, Mount mutations) and in the prompt's file`,
      `none of this build: no take was made. The reference round's own words, whole: \`${prompt}\` (STATED by \`${ROWS.round}/README.md\`: \`prompts/<PIC>_t<N>.txt\`, "exact words given to the generator, where present"); the recipe: \`${MUTATIONS.part}/RECIPE.md\``,
      `NOT made in this build. STATED by the reference round's record (\`${ROWS.round}/README.md\`): it names no model ("the generator"). MEASURED on the file's own block (\`tools/lib/c2pa.mjs\`, \`npm run marks\`): model \`${coded}\` (the block's words: \`${mark.made.model}\`), service \`${mark.made.service}\`. UNKNOWN: which tool called it`,
      `${when} (MEASURED: the block's second of making); copied ${ROWS.copied}`,
      `UNKNOWN: \`generate_image\`'s row of \`${coded}\` if the reference round's tool was the workspace's, which is not known`,
      `UNKNOWN (STATED by the rows of the item originals, made by the same reference chat: asked of Brandon on Dec 3, 2026)`,
      `pipeline_builder, a copy; made by the planning's reference chat`,
    ] });
  }
  if (faults.length) return { faults, text: null, rows: [] };
  const text = [
    `# The ${rows.length} lines ${ROWS.ledger} is owed for the mutation pictures`,
    '',
    `Made by \`node pipeline/mutation-pictures.mjs --rows\`; never by hand. \`${ROWS.ledger}\` is the lead's: these lines are handed to him to add at the end of its table \`${ROWS.table}\`, one a line, as they stand. Until they are there, \`tests/doorways/rights.test.ts\` and \`npm run marks\` name each of the ${rows.length} originals as having no row.`,
    '',
    '```',
    ...rows.map((r) => `| ${r.line.join(' | ')} |`),
    '```',
    '',
  ].join('\n');
  return { faults, text, rows };
}

function main(argv) {
  const stop = (faults) => { for (const f of faults) console.error(`mutation-pictures: ${f}`); console.error(`mutation-pictures: STOPPED, ${faults.length} fault${faults.length === 1 ? '' : 's'}; nothing written`); process.exit(1); };
  if (argv.includes('--recipe')) {
    const { faults, recipe } = makeRecipe(ROOT);
    if (faults.length || recipe === null) stop(faults);
    writeFileSync(join(ROOT, MUTATIONS.recipe), JSON.stringify(recipe, null, 1) + '\n');
    console.log(`mutation-pictures: ${MUTATIONS.recipe} written: ${recipe.stages.length} stages; the stall's long side ${recipe.cuts.stall.long_px} px, the cue's box ${recipe.cuts.cue.fit_px.join(' by ')} px`);
    return;
  }
  if (argv.includes('--rows')) {
    const { faults, text, rows } = rowsOf(ROOT);
    if (faults.length || text === null) stop(faults);
    writeFileSync(join(ROOT, ROWS.file), text);
    console.log(`mutation-pictures: ${ROWS.file} written: ${rows.length} lines for ${ROWS.ledger}`);
    return;
  }
  if (argv.includes('--check')) {
    const { faults, files, facts } = checkMutations(ROOT);
    if (faults.length) stop(faults);
    console.log(`mutation-pictures: PASS, ${files} files of ${MUTATIONS.out} are the recipe's (${facts.reduce((n, f) => n + f.loaded, 0)} B loaded, ${facts.reduce((n, f) => n + f.bytes, 0)} B as files)`);
    return;
  }
  const built = buildMutations(ROOT);
  if (built.faults.length) stop(built.faults);
  if (argv.includes('--report')) {
    for (const f of built.facts) console.log([f.file, `${f.width}x${f.height}`, `${f.bytes} B`, `${f.loaded} B loaded`, f.hold].join('\t'));
    return;
  }
  const dir = join(ROOT, MUTATIONS.out);
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) if (!built.files.has(name)) rmSync(join(dir, name));
  for (const [name, bytes] of built.files) writeFileSync(join(dir, name), bytes);
  console.log(`mutation-pictures: ${built.files.size} files written to ${MUTATIONS.out} (${built.facts.reduce((n, f) => n + f.loaded, 0)} B loaded, ${built.facts.reduce((n, f) => n + f.bytes, 0)} B as files)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main(process.argv.slice(2));
