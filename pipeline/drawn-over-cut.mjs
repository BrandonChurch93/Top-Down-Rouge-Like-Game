// WHAT IS DRAWN ABOVE ITS CUT AT THE CLOSER START (the lead's row of Dec 6, 2026, 5:18 AM MT: "a table by
// script, nothing built, no src").
//   node pipeline/drawn-over-cut.mjs                     prints the table (Markdown)
//   node pipeline/drawn-over-cut.mjs --write <file>      writes it to <file>
//   node pipeline/drawn-over-cut.mjs --land 1 --level 1  the land and the level of its seconds (these stand where none is named: the lead's row)
//   node pipeline/drawn-over-cut.mjs --root <tree>       read another tree than the script's own (a checkout of a head)
//   node pipeline/drawn-over-cut.mjs --at "<time>"       the time the table says it was made at (the clock is read by the caller)
//
// One row a kind of picture drawn in a ride, by the four judged windows:
//   (a) drawn pixels over cut pixels at the start value of the field's view and at 1.00;
//   (b) for how many seconds of the level the view is closer than the zoom at which the kind is drawn at 1.00;
//   (c) the bytes on the card (width x height x 4) today, and if cut so that it is drawn at no more than 1.00
//       at the start value.
//
// IT TYPES NO NUMBER AND NO NAME OF THE GAME. What it reads, and how:
//   - the settings by the names of pipeline/drawn-over-cut.reads.tsv, from src/data/settings.json;
//   - the windows from config/showcase.json (`windows`); the level's length and its fights from
//     src/data/levels.json; the packs from public/assets/<pack>/pack.json; what a level loads from
//     pipeline/art/LEVELS.tsv;
//   - the rules it sums by (the window rule, the smooth step of the field's zoom, a ring ending the close view)
//     are lines of the game's code and of the kit, each PINNED in pipeline/drawn-over-cut.reads.tsv by its file
//     and its words: where a file no longer holds the line, on one line and no more, the script STOPS BY NAME
//     and writes nothing. It never falls back to a number of its own;
//   - the kinds, and how each is laid at the draw, from pipeline/drawn-over-cut.where.tsv: a row names the parts
//     of a pack by a pattern, the frames by the pack's own looks or names, the painter's line that lays them
//     (pinned the same way) and the scale that line gives.
// The table says of every figure whether it is MEASURED (summed by this script from the files named), STATED
// (read by a person from a painter's line the script only pins) or UNKNOWN.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export class CutError extends Error {}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const READS_FILE = 'pipeline/drawn-over-cut.reads.tsv';
export const WHERE_FILE = 'pipeline/drawn-over-cut.where.tsv';
const SETTINGS_FILE = 'src/data/settings.json';
const LEVELS_FILE = 'src/data/levels.json';
const WINDOWS_FILE = 'config/showcase.json';
const LOADS_FILE = 'pipeline/art/LEVELS.tsv';
const LEDGER_FILE = 'pipeline/PICTURE-MEMORY.tsv';
const PACK_OF = (pack) => `public/assets/${pack}/pack.json`;
const BASE_PACK = 'common';
const BYTES_A_PIXEL = 4; // red, green, blue, alpha: a texture's bytes on the card, as pipeline/PICTURE-MEMORY.tsv counts them
/** A frame narrower or lower than this many px is no "worst picture": one px of rounding is too large a share of it. */
const LEAST_SIDE_PX = 24;
/**
 * A picture drawn within this share of its cut counts as drawn at its cut: a part's px to one L is written to
 * six places and a wall's is rounded to its own grid, so "over 1.00 at the whole view" by less than this is the
 * rounding of the cut and no blur. A measure of this table, no number of the game.
 */
export const AT_CUT = 1e-3;

// ---------- the sums (pure; pipeline/tests/drawn-over-cut.test.mjs) ----------

/** The window rule (src/core/window.ts, visibleArea), line for line: what a window shows at 1.00, and its px to one L. */
export function viewOf(width, height, rule) {
  if (!(width > 0) || !(height > 0)) throw new CutError(`A window has a size above 0, got ${width} by ${height}`);
  const ar = width / height;
  const clamped = Math.min(rule.maxAspect, Math.max(rule.minAspect, ar));
  let widthL = Math.sqrt(rule.areaL2 * clamped);
  let heightL = Math.sqrt(rule.areaL2 / clamped);
  if (ar > rule.maxAspect) widthL = heightL * ar;
  if (ar < rule.minAspect) heightL = widthL / ar;
  return { widthL, heightL, pxPerL: width / widthL };
}

/** The smooth step of the field's zoom (src/sim/rider/field-zoom.ts, widened): the share of the way gone at a share of the time. */
export function smoothStep(share) {
  if (share >= 1) return 1;
  if (share <= 0) return 0;
  return share * share * (3 - (share + share));
}

/** The way back: the share of the time at which the smooth step has gone `gone` of the way. By halving, to the last bit. */
export function shareAtStep(gone) {
  if (!(gone >= 0 && gone <= 1)) throw new CutError(`A share of the way lies from 0 to 1, got ${gone}`);
  if (gone === 0 || gone === 1) return gone;
  let lo = 0, hi = 1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (smoothStep(mid) < gone) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Drawn px over cut px: the window's px to one L at 1.00 over the zoom, times the scale the painter lays at, over the part's px to one L. */
export function drawnOverCut({ windowPxPerL, zoom, partPxPerL, scale }) {
  if (!(zoom > 0) || !(partPxPerL > 0)) throw new CutError(`A zoom and a part's px to one L are above 0, got ${zoom} and ${partPxPerL}`);
  return (windowPxPerL / zoom) * scale / partPxPerL;
}

/** The zoom at which a picture is drawn at exactly its cut. */
export function zoomAtOne({ windowPxPerL, partPxPerL, scale }) {
  return (windowPxPerL * scale) / partPxPerL;
}

/**
 * For how many seconds of the level's clock the clock's floor keeps the view closer than `zoomStar`.
 * `never`: the start value is already as wide. `always`: the picture is over its cut at 1.00 too, the level's
 * whole length. `ring`: the level's first ring fight ends the close view before the floor comes there.
 * `clock`: the floor comes there first. The crowd can only bring it sooner (the field goes toward the wider).
 */
export function secondsCloser(zoomStar, zoom, atCut = AT_CUT) {
  if (zoomStar <= zoom.start * (1 + atCut)) return { seconds: 0, how: 'never' };
  if (zoomStar > 1 + atCut) return { seconds: zoom.lengthS, how: 'always' };
  const share = shareAtStep((Math.min(zoomStar, 1) - zoom.start) / (1 - zoom.start));
  const at = zoom.holdS + share * (zoom.fullS - zoom.holdS);
  if (zoom.ringS !== undefined && zoom.ringS < at) return { seconds: zoom.ringS, how: 'ring' };
  return { seconds: at, how: 'clock' };
}

/** The crowd's smoothed count at which its ask is `zoomStar` (the same step between the two counts). */
export function crowdAt(zoomStar, { start, lo, hi }) {
  if (zoomStar <= start) return lo;
  if (zoomStar >= 1) return hi;
  return lo + shareAtStep((zoomStar - start) / (1 - start)) * (hi - lo);
}

function boxOf(pack, name) {
  const f = pack.frames[name];
  if (!f) throw new CutError(`The pack holds no frame ${name}`);
  if (f.w !== undefined && f.h !== undefined) return { sheet: f.sheet, w: f.w, h: f.h };
  const s = pack.sheets[f.sheet];
  if (!s || !(s.width > 0) || !(s.height > 0)) throw new CutError(`The frame ${name} has no box and its sheet ${f.sheet} no size`);
  return { sheet: f.sheet, w: s.width, h: s.height };
}

/** The bytes of the frames named: each its width times its height times four. */
export function frameBytes(pack, names) {
  let sum = 0;
  for (const n of names) { const b = boxOf(pack, n); sum += b.w * b.h * BYTES_A_PIXEL; }
  return sum;
}

/** Every sheet's bytes (width x height x 4) shared among the keys of its frames by their pixels on it. */
export function sheetShares(pack, keyOf) {
  const onSheet = new Map();
  for (const name of Object.keys(pack.frames)) {
    const b = boxOf(pack, name), key = keyOf(name);
    if (!onSheet.has(b.sheet)) onSheet.set(b.sheet, new Map());
    const m = onSheet.get(b.sheet);
    m.set(key, (m.get(key) ?? 0) + b.w * b.h);
  }
  const out = new Map();
  for (const [sheet, m] of onSheet) {
    const s = pack.sheets[sheet];
    const whole = s.width * s.height * BYTES_A_PIXEL;
    let all = 0;
    for (const v of m.values()) all += v;
    for (const [key, v] of m) out.set(key, (out.get(key) ?? 0) + (whole * v) / all);
  }
  return out;
}

/** By how much a picture's bytes grow when it is cut for the worst of the windows: that ratio squared, never under 1. */
export function cutFactor(ratios) {
  const worst = Math.max(...ratios);
  return worst > 1 ? worst * worst : 1;
}

/** The line (from 1) of `file`'s text that holds `words`: exactly one line must. */
export function pinLine(file, text, words) {
  const lines = text.split('\n');
  const at = [];
  for (let i = 0; i < lines.length; i++) if (lines[i].includes(words)) at.push(i + 1);
  if (at.length === 0) throw new CutError(`FAULT, a line no longer reads so: ${file} holds no line with the words "${words}". Read the file again and mend ${READS_FILE} or ${WHERE_FILE}; no number stands in for it`);
  if (at.length > 1) throw new CutError(`FAULT, a pin is no longer one line: ${file} holds the words "${words}" on ${at.length} lines (${at.join(', ')})`);
  return at[0];
}

/** The first row of `rows` of the pack `pack` whose pattern names the part; null where none does. */
export function kindOfPart(rows, pack, part) {
  return rows.find((r) => r.pack === pack && r.parts.test(part)) ?? null;
}

/** The frame drawn furthest over its own pixels at `pxPerL` drawn px to one L; frames under `least` px a side are left out. */
export function worstFrame(frames, names, pxPerL, least) {
  let worst = null;
  for (const name of names) {
    const f = frames[name];
    if (!f || !(f.w >= least) || !(f.h >= least) || !(f.wL > 0) || !(f.hL > 0)) continue;
    const over = Math.max((f.wL * pxPerL) / f.w, (f.hL * pxPerL) / f.h);
    if (!worst || over > worst.over) worst = { name, over };
  }
  return worst;
}

// ---------- the reads ----------

function readText(root, file) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) throw new CutError(`FAULT, a file is not here: ${file}`);
  return fs.readFileSync(p, 'utf8');
}
const readJson = (root, file) => JSON.parse(readText(root, file));

function tsv(root, file) {
  const lines = readText(root, file).split('\n').filter((l) => l !== '' && !l.startsWith('#'));
  const header = lines[0].split('\t');
  return lines.slice(1).map((l, i) => {
    const cells = l.split('\t');
    if (cells.length !== header.length) throw new CutError(`${file} l.${i + 2}: ${cells.length} cells under a header of ${header.length}`);
    return { line: i + 2, ...Object.fromEntries(header.map((h, k) => [h, cells[k]])) };
  });
}

/** The settings and the pins of the reads file: each with where it stands. */
function reads(root, own) {
  const settings = readJson(root, SETTINGS_FILE);
  const out = { numbers: {}, pins: {}, said: [] };
  for (const r of tsv(own, READS_FILE)) {
    if (r.how === 'setting') {
      const s = settings[r.of];
      if (!s || typeof s.value !== 'number') throw new CutError(`FAULT, ${READS_FILE} l.${r.line}: ${SETTINGS_FILE} holds no number under the name ${r.of}`);
      out.numbers[r.what] = { name: r.of, value: s.value, raw: s.raw };
      out.said.push({ what: r.what, how: `the setting \`${r.of}\``, where: SETTINGS_FILE, value: s.raw ?? String(s.value), why: r.why });
    } else if (r.how === 'pin') {
      const line = pinLine(r.of, readText(root, r.of), r.reads);
      out.pins[r.what] = { file: r.of, line };
      out.said.push({ what: r.what, how: 'a line held to its words', where: `${r.of} l.${line}`, value: `\`${r.reads}\``, why: r.why });
    } else throw new CutError(`${READS_FILE} l.${r.line}: a row is a setting or a pin, got "${r.how}"`);
  }
  return { ...out, settings };
}

const need = (o, what) => { if (!o.numbers[what]) throw new CutError(`FAULT, ${READS_FILE} names no setting for "${what}"`); return o.numbers[what].value; };

/** The level's length in seconds and the clock time of its first ring fight (the earliest of its fights). */
function levelOf(root, land, level) {
  const data = readJson(root, LEVELS_FILE);
  const la = data.lands?.find((l) => l.number === land);
  const lv = la?.levels?.find((l) => l.level === level);
  if (!lv) throw new CutError(`FAULT, ${LEVELS_FILE} holds no level ${level} of a land ${land}`);
  const len = lv.columns?.Length;
  const perUnit = { min: 60, s: 1 }[len?.unitInValue];
  if (typeof len?.value !== 'number' || !perUnit) throw new CutError(`FAULT, ${LEVELS_FILE}: the level's Length reads "${len?.raw}", no number of minutes or seconds`);
  const fights = (lv.fights ?? []).filter((f) => typeof f.at_s === 'number');
  const first = fights.length ? fights.reduce((a, b) => (b.at_s < a.at_s ? b : a)) : null;
  return { code: `${la.code}.${level}`, land: la.code, lengthS: len.value * perUnit, lengthRaw: len.raw, first: first ? { atS: first.at_s, raw: first.raw, name: first.cardName } : null };
}

/** What a level loads of its land's pack (pipeline/art/LEVELS.tsv): the names of its groups; and the land's heaviest level by that file. */
function loadsOf(root, code, land) {
  const rows = tsv(root, LOADS_FILE);
  const one = (row) => (row ? { code: row.level, groups: new Set(row.names.split(' ').filter(Boolean)), bytes: Number(row.bytes), base: Number(row.base) } : null);
  const ofLand = rows.filter((r) => r.level.startsWith(`${land}.`));
  const heavy = ofLand.length ? ofLand.reduce((a, b) => (Number(b.bytes) > Number(a.bytes) ? b : a)) : null;
  return { level: one(rows.find((r) => r.level === code)), heaviest: one(heavy) };
}

function whereRows(root, own) {
  const scales = new Set(['own', 'settings/unit', 'setting/frame', 'unread']);
  return tsv(own, WHERE_FILE).map((r) => {
    if (!scales.has(r.scale)) throw new CutError(`${WHERE_FILE} l.${r.line}: the scale is one of ${[...scales].join(', ')}, got "${r.scale}"`);
    if (r.take !== 'part' && r.take !== 'frames') throw new CutError(`${WHERE_FILE} l.${r.line}: a row takes a part or frames, got "${r.take}"`);
    const line = pinLine(r.source, readText(root, r.source), r.reads);
    return { ...r, parts: new RegExp(r.parts), sourceLine: line };
  });
}

/** The frames a row names of a pack: by its looks, by the frames' own names, or all of its parts'. */
function framesOfRow(row, pack) {
  const all = Object.keys(pack.frames);
  const ofPart = (part) => all.filter((n) => n.startsWith(`${part}/`));
  const parts = Object.keys(pack.parts).filter((p) => row.parts.test(p));
  if (row.frames === '*') return { parts, frames: parts.flatMap(ofPart), open: true };
  const frames = new Set(), named = new Set();
  for (const sel of row.frames.split(',')) {
    if (sel.startsWith('look:')) {
      const [kind, form] = sel.slice(5).split(':');
      for (const l of pack.looks ?? []) {
        if (l.kind !== kind || (form !== undefined && l.form !== form) || !row.parts.test(l.part)) continue;
        named.add(l.part);
        if (row.take === 'part') for (const n of ofPart(l.part)) frames.add(n);
        else for (const set of Object.values(l.sets)) for (const n of set) if (pack.frames[n]) frames.add(n);
      }
    } else if (sel.startsWith('name:')) {
      const re = new RegExp(sel.slice(5));
      for (const p of parts) for (const n of ofPart(p)) if (re.test(n.slice(p.length + 1))) { frames.add(n); named.add(p); }
    } else throw new CutError(`${WHERE_FILE} l.${row.line}: a frames' word is *, look:<kind>[:<form>] or name:<pattern>, got "${sel}"`);
  }
  return { parts: [...named], frames: [...frames], open: false };
}

// ---------- the table ----------

/** Everything the table says, as data. `root`: the tree it is read from. `own`: the tree whose two tables of reads and kinds it goes by (the script's own). */
export function tableOf(root = ROOT, { land = 1, level = 1, own = ROOT } = {}) {
  const r = reads(root, own);
  const rule = { areaL2: need(r, 'area'), minAspect: need(r, 'min_aspect'), maxAspect: need(r, 'max_aspect') };
  const config = readJson(root, WINDOWS_FILE);
  const windows = Object.entries(config.windows ?? {}).filter(([, w]) => w && typeof w === 'object' && w.width > 0 && w.height > 0)
    .map(([key, w]) => ({ key, name: w.name, width: w.width, height: w.height, ...viewOf(w.width, w.height, rule) }));
  if (!windows.length) throw new CutError(`FAULT, ${WINDOWS_FILE} names no window`);
  const lv = levelOf(root, land, level);
  const start = need(r, 'zoom_start');
  const zoom = { start, holdS: need(r, 'hold_s'), fullS: need(r, 'full_share') * lv.lengthS, ringS: lv.first?.atS, lengthS: lv.lengthS };
  const crowd = { start, lo: need(r, 'crowd_lo'), hi: need(r, 'crowd_hi') };
  // the steepest the clock's floor rises (the smooth step is steepest at its half: one and a half times the even rise)
  const steepest = zoom.fullS > zoom.holdS ? ((1 - start) * (smoothStep(0.5 + 1e-6) - smoothStep(0.5 - 1e-6)) / 2e-6) / (zoom.fullS - zoom.holdS) : Infinity;
  const rateHolds = steepest <= need(r, 'rate_per_s');

  const landKey = lv.land.toLowerCase();
  const packs = { land: { key: landKey, file: PACK_OF(landKey), json: readJson(root, PACK_OF(landKey)) }, common: { key: BASE_PACK, file: PACK_OF(BASE_PACK), json: readJson(root, PACK_OF(BASE_PACK)) } };
  const { level: loads, heaviest } = loadsOf(root, lv.code, lv.land);
  const where = whereRows(root, own);

  // every frame is one row's for the bytes: the first row that names it
  const owner = new Map();
  const rows = [];
  for (const w of where) {
    const pack = packs[w.pack];
    if (!pack) throw new CutError(`${WHERE_FILE} l.${w.line}: a row's pack is land or common, got "${w.pack}"`);
    const got = framesOfRow(w, pack.json);
    const mine = [], shared = [];
    for (const n of got.frames) {
      const key = `${w.pack}:${n}`;
      if (!owner.has(key)) { owner.set(key, w.kind); mine.push(n); } else if (!got.open) shared.push(n);
    }
    const frames = got.open ? mine : got.frames;
    if (!frames.length) continue;
    const parts = [...new Set(frames.map((n) => n.split('/')[0]))];
    rows.push({ where: w, pack, parts, frames, mine, sharedWith: shared.length ? owner.get(`${w.pack}:${shared[0]}`) : null });
  }
  for (const [name, pack] of Object.entries(packs)) for (const n of Object.keys(pack.json.frames)) if (!owner.has(`${name}:${n}`)) throw new CutError(`FAULT, no row of ${WHERE_FILE} names the frame ${n} of ${pack.file}`);

  const shares = Object.fromEntries(Object.entries(packs).map(([name, pack]) => [name, sheetShares(pack.json, (n) => owner.get(`${name}:${n}`))]));
  // the sheet bytes of the land's pack that the level loads: a part with a group of its own is loaded where the level names the group
  const groupOf = new Map();
  for (const [g, v] of Object.entries(packs.land.json.groups ?? {})) for (const p of v.parts) groupOf.set(p, g);
  const loadedIn = (l) => (p) => !groupOf.has(p) || (l ? l.groups.has(groupOf.get(p)) : false);
  const sharesIn = (l) => sheetShares(
    { sheets: packs.land.json.sheets, frames: Object.fromEntries(Object.entries(packs.land.json.frames).filter(([n]) => loadedIn(l)(n.split('/')[0]))) },
    (n) => owner.get(`land:${n}`),
  );
  const loadedPart = loadedIn(loads), sharesLoaded = sharesIn(loads);
  const loadedHeavy = loadedIn(heaviest), sharesHeavy = sharesIn(heaviest);

  const out = [];
  for (const row of rows) {
    const { where: w, pack } = row;
    // the scale the painter lays at: a least and a most, with the words of how it was read
    let scales, scaleSaid, scaleLabel;
    const unitOf = (p) => pack.json.parts[p];
    if (w.scale === 'own') { scales = [{ of: 'its own size', k: 1 }]; scaleSaid = '1 (its own size)'; scaleLabel = 'STATED'; }
    else if (w.scale === 'unread') { scales = [{ of: 'its own size', k: 1 }]; scaleSaid = 'not read: shown at 1'; scaleLabel = 'UNKNOWN'; }
    else if (w.scale === 'settings/unit') {
      scales = [];
      for (const name of w.of.split(',')) {
        const s = r.settings[name];
        if (!s || typeof s.value !== 'number') throw new CutError(`FAULT, ${WHERE_FILE} l.${w.line}: ${SETTINGS_FILE} holds no number under the name ${name}`);
        const unit = unitOf(row.parts[0])?.unitL;
        if (!(unit > 0)) throw new CutError(`FAULT, ${WHERE_FILE} l.${w.line}: the part ${row.parts[0]} names no unit in ${pack.file}`);
        scales.push({ of: `\`${name}\` ${s.raw}`, k: s.value / unit });
      }
      scales.sort((a, b) => a.k - b.k);
      scaleSaid = `${fx(scales[0].k)} to ${fx(scales[scales.length - 1].k)} (${scales[0].of} to ${scales[scales.length - 1].of}, over the part's unit \`${unitOf(row.parts[0]).setting}\` ${unitOf(row.parts[0]).unitL})`;
      scaleLabel = 'MEASURED from the settings, the rule STATED';
    } else {
      const m = /^(\S+) over (\S+)$/.exec(w.of);
      if (!m) throw new CutError(`${WHERE_FILE} l.${w.line}: a setting over a frame reads "<setting> over <frame>", got "${w.of}"`);
      const s = r.settings[m[1]], f = pack.json.frames[m[2]];
      if (!s || typeof s.value !== 'number' || !f || !(f.wL > 0)) throw new CutError(`FAULT, ${WHERE_FILE} l.${w.line}: no number under ${m[1]} in ${SETTINGS_FILE}, or no frame ${m[2]} with a width in ${pack.file}`);
      scales = [{ of: `\`${m[1]}\` ${s.raw} over the ${f.wL} L of ${m[2]}`, k: s.value / f.wL }];
      scaleSaid = `${fx(scales[0].k)} (${scales[0].of})`;
      scaleLabel = 'MEASURED from the settings and the pack, the rule STATED';
    }
    const most = scales[scales.length - 1].k, least = scales[0].k;
    // the part that is cut thinnest decides the kind (the fewest px to one L)
    const pxOf = (p) => pack.json.parts[p].pxPerL;
    const thin = row.parts.reduce((a, b) => (pxOf(b) < pxOf(a) ? b : a));
    const perWindow = windows.map((win) => {
      const atStart = drawnOverCut({ windowPxPerL: win.pxPerL, zoom: start, partPxPerL: pxOf(thin), scale: most });
      const atOne = drawnOverCut({ windowPxPerL: win.pxPerL, zoom: 1, partPxPerL: pxOf(thin), scale: most });
      const star = zoomAtOne({ windowPxPerL: win.pxPerL, partPxPerL: pxOf(thin), scale: most });
      const worst = worstFrame(pack.json.frames, row.frames, (win.pxPerL / start) * most, LEAST_SIDE_PX);
      return {
        window: win.key, atStart, atOne, star, worst,
        leastAtStart: drawnOverCut({ windowPxPerL: win.pxPerL, zoom: start, partPxPerL: pxOf(thin), scale: least }),
        closer: secondsCloser(star, zoom), crowdAt: crowdAt(star, crowd),
      };
    });
    // the bytes: the frames' own, their share of the sheets; and both if every part were cut for the worst window
    const byPart = row.parts.map((p) => {
      const names = row.mine.filter((n) => n.startsWith(`${p}/`));
      const factor = cutFactor(windows.map((win) => drawnOverCut({ windowPxPerL: win.pxPerL, zoom: start, partPxPerL: pxOf(p), scale: most })));
      return { part: p, pxPerL: pxOf(p), closer: pack.json.parts[p].closer, frames: names.length, bytes: frameBytes(pack.json, names), factor, loaded: w.pack !== 'land' || loadedPart(p), heavy: w.pack !== 'land' || loadedHeavy(p), group: groupOf.get(p) };
    });
    const framesBytes = byPart.reduce((s, p) => s + p.bytes, 0);
    const framesCut = byPart.reduce((s, p) => s + p.bytes * p.factor, 0);
    const sheetBytes = row.mine.length ? shares[w.pack].get(w.kind) ?? 0 : 0;
    const sheetLevel = !row.mine.length ? 0 : w.pack === 'land' ? sharesLoaded.get(w.kind) ?? 0 : sheetBytes;
    const grow = framesBytes > 0 ? framesCut / framesBytes : 1;
    const growOf = (b) => { const t = b.reduce((s, p) => s + p.bytes, 0); return t > 0 ? b.reduce((s, p) => s + p.bytes * p.factor, 0) / t : 1; };
    const growLevel = growOf(byPart.filter((p) => p.loaded));
    const sheetHeavy = !row.mine.length ? 0 : w.pack === 'land' ? sharesHeavy.get(w.kind) ?? 0 : sheetBytes;
    const sheetHeavyCut = sheetHeavy * growOf(byPart.filter((p) => p.heavy));
    out.push({
      kind: w.kind, pack: pack.key, packFile: pack.file, parts: row.parts, frames: row.frames.length, sharedWith: row.mine.length ? null : row.sharedWith,
      scaleSaid, scaleLabel, scaleRule: w.scale, source: `${w.source} l.${w.sourceLine}`, why: w.why, thin, thinPx: pxOf(thin), perWindow, byPart,
      framesBytes, framesCut, sheetBytes, sheetCut: sheetBytes * grow, sheetLevel, sheetLevelCut: sheetLevel * growLevel, sheetHeavy, sheetHeavyCut,
    });
  }
  const ledger = fs.existsSync(path.join(root, LEDGER_FILE))
    ? readText(root, LEDGER_FILE).split('\n').filter((l) => /^# (danger line|peak|level\t)/.test(l) && (!l.startsWith('# level') || l.includes(`\t${lv.land}\t`))).map((l) => l.slice(2).split('\t').slice(0, 4).join(' | '))
    : [];
  const others = [];
  const hud = r.pins.hud_points;
  for (const [key, what] of [['items', 'the single pictures a screen places by name (a weapon, a relic on a card)'], ['ui', 'the kit\'s pieces (the HUD, the cards, the plates)']]) {
    const file = PACK_OF(key);
    if (!fs.existsSync(path.join(root, file))) { others.push(`The pack \`${key}\`: ${file} is not in this tree. UNKNOWN.`); continue; }
    const j = readJson(root, file);
    let bytes = 0, n = 0;
    for (const name of Object.keys(j.frames ?? {})) { const f = j.frames[name], sh = j.sheets?.[f.sheet]; const w = f.w ?? sh?.width, h = f.h ?? sh?.height; if (w > 0 && h > 0) { bytes += w * h * BYTES_A_PIXEL; n++; } }
    others.push(`The pack \`${key}\`, ${what}: ${n} pictures, ${whole(bytes)} B as textures were every one loaded (MEASURED, ${file}; which of them a ride holds is the ledger's, pipeline/PICTURE-MEMORY.tsv). They are laid in points of the screen by the screens, not in L: ${hud.file} l.${hud.line} keeps them at the same device pixels at every zoom, so the closer start draws them no larger, and (b) is 0 s. Drawn over cut is their size in points times the window's px to a point over the picture's px: UNKNOWN here (no file this script reads holds the size in points of each place).`);
  }
  others.push('The danger marks, the rings and the lines of the ground: drawn by code as shapes (src/world/marks/, `sink.add`), no picture and no cut: they are as sharp at every zoom (STATED, read in src/world/marks/paint.ts; not pinned).');
  others.push('The flash of a hit body made at the draw, and the words the page makes itself: textures no pack holds (pipeline/PICTURE-MEMORY.tsv counts them). Not in this table.');
  return { others, ledger, reads: r.said, rule, windows, level: lv, zoom, crowd, rateHolds, steepest, ratePerS: need(r, 'rate_per_s'), packs, loads, heaviest, rows: out, where: where.length };
}

// ---------- the words ----------

const fx = (v, d = 2) => v.toFixed(d);
const mb = (b) => `${(b / 1e6).toFixed(1)} MB`; // a million bytes, as pipeline/PICTURE-MEMORY.tsv writes it
const whole = (b) => Math.round(b).toLocaleString('en-US');

function secondsSaid(c) {
  if (c.closer.how === 'never') return '0 s';
  if (c.closer.how === 'always') return `${fx(c.closer.seconds, 0)} s, ALWAYS`;
  return `${fx(c.closer.seconds, 0)} s, ${c.closer.how === 'ring' ? 'RING' : 'CLOCK'}; crowd ${fx(c.crowdAt, 0)}`;
}

function gitHead(root) {
  const run = (...a) => { const r = spawnSync('git', a, { cwd: root, encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } }); return r.status === 0 ? r.stdout.trim() : 'UNKNOWN'; };
  return { head: run('rev-parse', 'HEAD'), tree: run('rev-parse', 'HEAD^{tree}') };
}

export function markdown(t, { root = ROOT, at = '' } = {}) {
  const g = gitHead(root);
  const L = [];
  const win = (k) => t.windows.find((w) => w.key === k);
  L.push('# What is drawn above its cut at the closer start');
  L.push('');
  L.push(`Made by \`node pipeline/drawn-over-cut.mjs\`; never by hand. ${at ? `Made ${at}. ` : ''}Read from the tree of commit ${g.head} (tree ${g.tree}). The level: ${t.level.code}.`);
  L.push('');
  L.push('The lead\'s row of Dec 6, 2026, 5:18 AM MT: one row a kind of picture drawn in a ride, by the four windows: (a) drawn pixels over cut pixels at the start value of the field\'s view and at 1.00; (b) for how many seconds of the level the view is closer than the zoom at which the kind is drawn at 1.00; (c) the bytes on the card today and if cut so that it is drawn at no more than 1.00 at the start value.');
  L.push('');
  L.push('## How to read a figure');
  L.push('');
  L.push('- MEASURED: summed by the script from the files named under "What was read". No test holds a figure of this table: by the lead\'s rule a figure of a builder\'s own probe is STATED until a test holds it, so read MEASURED here as "summed by the script on this tree", and the sums themselves as held by `pipeline/tests/drawn-over-cut.test.mjs` on made-up packs.');
  L.push('- STATED: read by the data builder from the painter\'s line the row names. The script only holds that line to its words (it stops by name when the file no longer holds them); it does not run the painter.');
  L.push('- UNKNOWN: not read. Where a row\'s scale at the draw is UNKNOWN the figure is that of the part laid at its own size.');
  L.push('- Drawn over cut is of the PART: the window\'s px to one L at the zoom, times the scale the painter lays at, over the part\'s px to one L in the pack. Over 1.00 the picture is drawn larger than it was cut (it blurs); under 1.00 it is drawn smaller. The worst picture is the frame whose own pixels (its w and h beside its wL and hL, which carry the rounding of the cut) are drawn furthest over; frames under ' + LEAST_SIDE_PX + ' px a side are left out of that, since one px of rounding is too large a share of them.');
  L.push('');
  L.push('## The windows and the view (MEASURED)');
  L.push('');
  L.push(`| window | px | shown at 1.00, L | px to one L at 1.00 | px to one L at the start ${fx(t.zoom.start)} |`);
  L.push('|---|---|---|---|---|');
  for (const w of t.windows) L.push(`| ${w.name} (\`${w.key}\`) | ${w.width} x ${w.height} | ${fx(w.widthL)} x ${fx(w.heightL)} | ${fx(w.pxPerL)} | ${fx(w.pxPerL / t.zoom.start)} |`);
  L.push('');
  L.push(`The packs: \`${t.packs.land.file}\` at ${t.packs.land.json.pxPerL} px to one L (${whole(t.packs.land.json.memoryBytes)} B of sheets, whole); \`${t.packs.common.file}\` at ${t.packs.common.json.pxPerL} (${whole(t.packs.common.json.memoryBytes)} B). A part may carry a px to one L of its own (the rows below name it).`);
  L.push('');
  L.push('## The zoom\'s schedule in the level (MEASURED from the settings and the level\'s row; the rule STATED from the pinned lines)');
  L.push('');
  L.push(`- The field's value starts at ${fx(t.zoom.start)}. THE CLOCK'S FLOOR holds it for ${t.zoom.holdS} s, then widens by the smooth step to 1.00 where the level's clock stands at ${fx(t.zoom.fullS, 0)} s (the level is ${t.level.lengthRaw}, ${t.level.lengthS} s).`);
  L.push(t.level.first
    ? `- A RING ENDS THE CLOSE VIEW: the level's first ring fight is "${t.level.first.raw}" (${t.level.first.name}), at ${t.level.first.atS} s of the level's clock; from the first tick of its warning the field's value is 1.00 to the level's end. ${t.level.first.atS < t.zoom.fullS ? `That is before the floor is whole: the floor stands at ${fx(t.zoom.start + (1 - t.zoom.start) * smoothStep((t.level.first.atS - t.zoom.holdS) / (t.zoom.fullS - t.zoom.holdS)), 3)} there.` : 'The floor is whole before it.'}`
    : '- The level has no ring fight in the data: the floor\'s own end stands.');
  L.push(`- IT HANGS ON THE CROWD TOO, AND NOT ON THE CLOCK ALONE: the field goes toward the WIDER of the floor and the crowd's ask (the smoothed count of live enemies in the base rectangle: ${t.crowd.lo} or fewer ask the start value, ${t.crowd.hi} or more ask 1.00, the same step between). So every figure of seconds below is the MOST the clock allows; a crowd ends the close view sooner, and the table names the count at which it does. How large the crowd of ${t.level.code} is, second by second, is UNKNOWN here: no file this script reads holds it.`);
  L.push(`- The rate: the field's value moves no faster than ${t.ratePerS} a second; the floor's steepest rise is ${t.steepest.toFixed(5)} a second, so the rate ${t.rateHolds ? 'never holds the floor back' : 'HOLDS THE FLOOR BACK: the seconds below are then too few'}. A crowd's ask can be held back by the rate; that is not summed here.`);
  L.push('- The seconds are of the level\'s clock, which parks in a boss\'s warning and fight. A ring fight itself is shown wider than 1.00 (kit/addenda/033), so in a ring nothing is drawn larger than at 1.00.');
  L.push('');
  L.push('## (a) Drawn pixels over cut pixels');
  L.push('');
  L.push(`Each cell: at the start ${fx(t.zoom.start)} / at 1.00. The scale column is what the painter lays the picture at (STATED or UNKNOWN, as it says).`);
  L.push('');
  L.push(`| kind | parts, px to one L | scale at the draw | ${t.windows.map((w) => w.name).join(' | ')} | worst picture (${win(worstWindow(t)).name}, at the start) |`);
  L.push(`|---|---|---|${t.windows.map(() => '---').join('|')}|---|`);
  for (const r of t.rows) {
    const worst = r.perWindow.find((p) => p.window === worstWindow(t)).worst;
    const span = r.scaleRule === 'settings/unit';
    L.push(`| ${r.kind} | ${r.parts.length} of \`${r.pack}\`, ${r.thinPx}${r.byPart.some((p) => p.pxPerL !== r.thinPx) ? ' at the least' : ''}${r.byPart.some((p) => p.closer) ? ' (cut for the closer start)' : ''} | ${r.scaleLabel}: ${r.scaleSaid} | ${r.perWindow.map((p) => (span ? `${fx(p.leastAtStart)} to ${fx(p.atStart)} / to ${fx(p.atOne)}` : `${fx(p.atStart)} / ${fx(p.atOne)}`)).join(' | ')} | ${worst ? `\`${worst.name}\` ${fx(worst.over)}` : 'none of ' + LEAST_SIDE_PX + ' px a side'} |`);
  }
  L.push('');
  L.push('## (b) Seconds of the level the view is closer than the zoom at which the kind is drawn at 1.00');
  L.push('');
  L.push('Each cell: the zoom at which the kind is drawn at 1.00, then the most seconds of the level\'s clock the view is closer than that. MEASURED by the clock\'s floor and the first ring fight. CLOCK: the floor comes to that zoom then. RING: the level\'s first ring fight ends the close view before the floor comes there. ALWAYS: over its cut at 1.00 too (by more than one part in a thousand), so the level\'s whole length. "crowd N": the close view ends sooner once the crowd\'s smoothed count stands at N live enemies in the base rectangle; whether and when the level\'s crowd comes to N is UNKNOWN here. Where a row gives a least and a most scale, this is for the most.');
  L.push('');
  L.push(`| kind | ${t.windows.map((w) => w.name).join(' | ')} |`);
  L.push(`|---|${t.windows.map(() => '---').join('|')}|`);
  for (const r of t.rows) L.push(`| ${r.kind} | ${r.perWindow.map((p) => `${fx(p.star, 3)}: ${secondsSaid(p)}`).join(' | ')} |`);
  L.push('');
  L.push('## (c) Bytes on the card (width x height x 4)');
  L.push('');
  L.push(`- "Frames" is THE DATA BUILDER'S SUM, MEASURED: every frame's w x h x 4. "Sheets" is each sheet's width x height x 4 (MEASURED, the pack's own sizes) shared among the kinds by their frames' pixels on it (the data builder's sharing: a sheet holds margins and empty ground that belong to no kind).`);
  L.push(`- "If cut" is THE DATA BUILDER'S SUM: the bytes times the square of the worst window's drawn over cut at the start, part by part, where that is over 1.00; unchanged where it is not. It is no lay: how the frames pack into sheets after a cut (the margins, the sheet side of at most 4096 px, a part split over more sheets) is THE SHEETS BUILDER'S figure and is UNKNOWN in this table: what he gives stands in the data builder's report beside it.`);
  L.push('- "If cut" asks nothing of the SOURCE. A part can be cut closer only where its source picture holds the pixels: the packer never scales a picture up. Whether a part\'s source holds them is not read here (the sources are the painters\' and the sheets builder\'s): where it does not, the row\'s "if cut" is the size of a picture that would have to be painted anew, and what that costs is UNKNOWN.');
  L.push(`- WHICH WINDOW DECIDES. One pack serves the four windows, so "no more than 1.00 at the start" is decided by the window with the most px to one L, ${win(worstWindow(t)).name}. A part at the pack's ${t.packs.land.json.pxPerL} px to one L would grow, were one window alone to decide: ${t.windows.map((w) => `${w.name} by ${fx(cutFactor([drawnOverCut({ windowPxPerL: w.pxPerL, zoom: t.zoom.start, partPxPerL: t.packs.land.json.pxPerL, scale: 1 })]), 3)}`).join(', ')}.`);
  if (t.ledger.length) L.push(`- THE LEDGER'S OWN LINES today (\`${LEDGER_FILE}\`, quoted, not summed here): ${t.ledger.map((l) => `"${l}"`).join('; ')}.`);
  L.push(t.loads
    ? `- "In ${t.level.code}" counts of the land's pack what the level loads (\`${LOADS_FILE}\`: its base and the groups ${[...t.loads.groups].join(', ')}; ${whole(t.loads.bytes)} B by that file); the base pack is loaded whole in every ride.`
    : `- \`${LOADS_FILE}\` has no row of ${t.level.code}: the level's column counts the parts with no group alone.`);
  L.push('');
  L.push(`| kind | frames | frames, B | sheets in ${t.level.code}, B | sheets, the land whole, B | grows by | sheets in ${t.level.code} if cut, B | more in ${t.level.code} | sheets whole if cut, B | more, whole |`);
  L.push('|---|---|---|---|---|---|---|---|---|---|');
  let sum = { f: 0, l: 0, w: 0, lc: 0, wc: 0 };
  for (const r of t.rows) {
    if (r.sharedWith) { L.push(`| ${r.kind} | ${r.frames} | the same pictures as "${r.sharedWith}": counted there | | | | | | | |`); continue; }
    sum = { f: sum.f + r.framesBytes, l: sum.l + r.sheetLevel, w: sum.w + r.sheetBytes, lc: sum.lc + r.sheetLevelCut, wc: sum.wc + r.sheetCut };
    L.push(`| ${r.kind} | ${r.frames} | ${whole(r.framesBytes)} | ${whole(r.sheetLevel)} | ${whole(r.sheetBytes)} | ${fx(r.framesBytes > 0 ? r.framesCut / r.framesBytes : 1, 3)} | ${whole(r.sheetLevelCut)} | ${mb(r.sheetLevelCut - r.sheetLevel)} | ${whole(r.sheetCut)} | ${mb(r.sheetCut - r.sheetBytes)} |`);
  }
  L.push(`| ALL ROWS | | ${whole(sum.f)} | ${whole(sum.l)} (${mb(sum.l)}) | ${whole(sum.w)} (${mb(sum.w)}) | | ${whole(sum.lc)} (${mb(sum.lc)}) | ${mb(sum.lc - sum.l)} | ${whole(sum.wc)} (${mb(sum.wc)}) | ${mb(sum.wc - sum.w)} |`);
  L.push('');
  if (t.heaviest) {
    L.push(`### The land's heaviest level, ${t.heaviest.code} (the level the ledger's peak counts; ${whole(t.heaviest.bytes)} B of the land's pack by \`${LOADS_FILE}\`)`);
    L.push('');
    L.push(`| kind | sheets in ${t.heaviest.code}, B | if cut, B | more |`);
    L.push('|---|---|---|---|');
    let h = 0, hc = 0;
    for (const r of t.rows) {
      if (r.sharedWith) continue;
      h += r.sheetHeavy; hc += r.sheetHeavyCut;
      L.push(`| ${r.kind} | ${whole(r.sheetHeavy)} | ${whole(r.sheetHeavyCut)} | ${mb(r.sheetHeavyCut - r.sheetHeavy)} |`);
    }
    L.push(`| ALL ROWS | ${whole(h)} (${mb(h)}) | ${whole(hc)} (${mb(hc)}) | ${mb(hc - h)} |`);
    L.push('');
  }
  L.push('## Part by part (MEASURED)');
  L.push('');
  L.push(`| kind | part | px to one L | frames | frames, B | in ${t.level.code} | in ${t.heaviest ? t.heaviest.code : 'the heaviest'} | ${t.windows.map((w) => `${w.name}, start / 1.00`).join(' | ')} | grows by if cut |`);
  L.push(`|---|---|---|---|---|---|---|${t.windows.map(() => '---').join('|')}|---|`);
  for (const r of t.rows) {
    if (r.sharedWith) continue;
    const most = r.perWindow[0].atStart / drawnOverCut({ windowPxPerL: t.windows[0].pxPerL, zoom: t.zoom.start, partPxPerL: r.thinPx, scale: 1 });
    for (const p of r.byPart) {
      L.push(`| ${r.kind} | \`${p.part}\`${p.closer ? ` (closer: \`${p.closer}\`)` : ''} | ${p.pxPerL} | ${p.frames} | ${whole(p.bytes)} | ${p.loaded ? 'yes' : 'no'} | ${p.heavy ? 'yes' : 'no'} | ${t.windows.map((w) => `${fx(drawnOverCut({ windowPxPerL: w.pxPerL, zoom: t.zoom.start, partPxPerL: p.pxPerL, scale: most }))} / ${fx(drawnOverCut({ windowPxPerL: w.pxPerL, zoom: 1, partPxPerL: p.pxPerL, scale: most }))}`).join(' | ')} | ${fx(p.factor, 3)} |`);
    }
  }
  L.push('');
  L.push('## What is in a ride and in no row');
  L.push('');
  for (const o of t.others) L.push(`- ${o}`);
  L.push('');
  L.push('## How each kind is laid (the painter\'s line each row is pinned to)');
  L.push('');
  L.push('| kind | scale | line | what it says |');
  L.push('|---|---|---|---|');
  for (const r of t.rows) L.push(`| ${r.kind} | ${r.scaleLabel}: ${r.scaleSaid} | ${r.source} | ${r.why} |`);
  L.push('');
  L.push('## What was read (every setting by its name, every rule by its line)');
  L.push('');
  L.push('| what | how | where | it reads | why |');
  L.push('|---|---|---|---|---|');
  for (const s of t.reads) L.push(`| ${s.what} | ${s.how} | ${s.where} | ${s.value} | ${s.why} |`);
  L.push(`| the windows | the list \`windows\` | ${WINDOWS_FILE} | ${t.windows.map((w) => `${w.key} ${w.width} x ${w.height}`).join(', ')} | the four judged windows |`);
  L.push(`| the level | the land's level, its \`Length\` and its \`fights\` | ${LEVELS_FILE} | ${t.level.code}: ${t.level.lengthRaw}${t.level.first ? `; first fight "${t.level.first.raw}"` : ''} | the level of the seconds |`);
  L.push(`| the kinds | ${t.where} rows | ${WHERE_FILE} | | a row names a pack's parts, its frames, the painter's line and the scale that line gives |`);
  L.push('');
  return L.join('\n') + '\n';
}

/** The window that draws largest (the most px to one L at 1.00): the one a cut for "no more than 1.00" is decided by. */
function worstWindow(t) {
  return t.windows.reduce((a, b) => (b.pxPerL > a.pxPerL ? b : a)).key;
}

// ---------- the call ----------

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (name) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
  try {
    const t = tableOf(arg('--root') ? path.resolve(arg('--root')) : ROOT, { land: Number(arg('--land') ?? 1), level: Number(arg('--level') ?? 1) });
    const text = markdown(t, { at: arg('--at') ?? '', root: arg('--root') ? path.resolve(arg('--root')) : ROOT });
    const to = arg('--write');
    if (to) { fs.writeFileSync(path.resolve(to), text); process.stdout.write(`${to}: ${t.rows.length} rows, ${text.length} characters\n`); }
    else process.stdout.write(text);
  } catch (e) {
    if (!(e instanceof CutError)) throw e;
    process.stderr.write(`${e.message}\n`);
    process.exit(1);
  }
}
