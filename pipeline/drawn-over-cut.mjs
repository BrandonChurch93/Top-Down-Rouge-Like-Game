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
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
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
const VIEWS_FILE = 'src/data/views.json';
const ROSTERS_FILE = 'src/data/rosters.json';
const CATALOGUE_FILE = 'src/data/catalogue.json';
const SLOTS_FILE = 'src/data/plan-tables/ENEMIES-behaviours.json';
const PROVENANCE_FILE = 'src/data/provenance/settings.json';
/** How a kind comes into a level (the column `stands` of the kinds' file). */
const STANDS = { start: 'from the level\'s start', ring: 'in a ring fight alone', roster: 'by the land\'s roster', slots: 'by the level\'s elite slots' };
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

/** A row label of the plan's levels ("1", "3 to 5") holds a level (src/sim/director/plan.ts reads the labels so). */
export function holdsLevel(label, level) {
  const m = /^(\d+)(?: to (\d+))?$/.exec(String(label).trim());
  if (!m) return false;
  const from = Number(m[1]);
  const to = m[2] === undefined ? from : Number(m[2]);
  return level >= from && level <= to;
}

/**
 * The body of each elite slot of a level and the second of the level's clock its slot falls due: the row of
 * the letters that holds the level, the land's row of the bodies of the letters, and the level's times, one a slot.
 */
export function slotsOf({ letters, bodies, land, level, timesS }) {
  const row = letters.rows.find((r) => holdsLevel(r[0], level));
  const of = bodies.rows.find((r) => r[0] === land);
  if (!row || !of) throw new CutError(`FAULT, the plan's tables of the elite slots hold no row for level ${level} of ${land}`);
  const slots = row.slice(1);
  if (slots.length !== timesS.length) throw new CutError(`FAULT, level ${level} of ${land} has ${slots.length} elite slots and ${timesS.length} times`);
  return slots.map((letter, i) => {
    const column = bodies.header.findIndex((h) => h.split(',')[0].trim() === letter);
    const name = of[column];
    if (column < 0 || !name) throw new CutError(`FAULT, the plan holds no body for the elite slot letter ${letter} of ${land}`);
    return { slot: i + 1, letter, name, atS: timesS[i] };
  });
}

/**
 * Whether a level shows this picture of a regular: the body is met by then; from the level of the tougher tier
 * on, the further picture where the pack holds one, and the first where it holds none (src/world/sheets/levels.ts).
 */
export function regularShown({ met, level, further, hasFurther, furtherFrom }) {
  if (!(met <= level)) return false;
  const tier = level >= furtherFrom;
  return further ? tier : !(tier && hasFurther);
}

/**
 * Whether a thing that first comes at `firstS` of the level's clock (null: never outside a ring fight) stands
 * in the window while the view is closer than its cut (`closeS` seconds from the level's start). A slot that
 * falls due within `clearS` before the level's first ring fight waits for the fight to end, and the ring has
 * ended the close view by then.
 */
export function standsIn({ firstS, closeS, ringS, clearS }) {
  if (firstS === null || firstS === undefined) return false;
  if (!(firstS < closeS)) return false;
  if (ringS !== undefined && firstS > ringS - clearS) return false;
  return true;
}

/**
 * The bodies a level meets before a second, each once at its first second, in the order of their coming: by
 * a row of the minute plan (its start), by an event (the second of its first turn), by the gold runner (his
 * times). A second equal to the bound is outside it.
 */
export function metIn({ rows, events, gold }, beforeS) {
  if (!(beforeS > 0)) throw new CutError(`The bound of the first seconds is above 0, got ${beforeS}`);
  const comes = [];
  for (const r of rows) for (const body of r.bodies) comes.push({ body, atS: r.startS, by: 'wave' });
  for (const e of events) for (const body of e.bodies) comes.push({ body, atS: e.firstS, by: e.kind });
  if (gold) for (const atS of gold.timesS) comes.push({ body: gold.body, atS, by: 'gold' });
  const out = [];
  for (const c of comes.filter((x) => x.atS < beforeS).sort((a, b) => a.atS - b.atS)) if (!out.some((o) => o.body === c.body)) out.push(c);
  return out;
}

/** The bytes more when only the named parts are cut: each named part's bytes times its factor less one. */
export function moreOf(parts, named) {
  return parts.reduce((s, p) => s + (named.has(p.part) ? p.bytes * (p.factor - 1) : 0), 0);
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
  const prov = fs.existsSync(path.join(root, PROVENANCE_FILE)) ? readJson(root, PROVENANCE_FILE) : {};
  const lineOf = (name) => (prov[name]?.file ? ` (${prov[name].file} l.${prov[name].line})` : '');
  const out = { numbers: {}, pins: {}, views: {}, said: [] };
  for (const r of tsv(own, READS_FILE)) {
    if (r.how === 'setting') {
      const s = settings[r.of];
      if (!s || typeof s.value !== 'number') throw new CutError(`FAULT, ${READS_FILE} l.${r.line}: ${SETTINGS_FILE} holds no number under the name ${r.of}`);
      out.numbers[r.what] = { name: r.of, value: s.value, raw: s.raw };
      out.said.push({ what: r.what, how: `the setting \`${r.of}\``, where: `${SETTINGS_FILE}${lineOf(r.of)}`, value: s.raw ?? String(s.value), why: r.why });
    } else if (r.how === 'view') {
      const v = readJson(root, VIEWS_FILE)[r.of];
      if (!v || !Array.isArray(v.rows)) throw new CutError(`FAULT, ${READS_FILE} l.${r.line}: ${VIEWS_FILE} holds no view ${r.of} with rows`);
      out.views[r.what] = v;
      out.said.push({ what: r.what, how: `the view \`${r.of}\` of the setting \`${v.setting}\``, where: `${VIEWS_FILE}${lineOf(v.setting)}`, value: v.rows.map((x) => `${x.label}: ${x.times_s.join(', ')}`).join('; '), why: r.why });
    } else if (r.how === 'pin') {
      const line = pinLine(r.of, readText(root, r.of), r.reads);
      out.pins[r.what] = { file: r.of, line, words: r.reads };
      out.said.push({ what: r.what, how: 'a line held to its words', where: `${r.of} l.${line}`, value: `\`${r.reads}\``, why: r.why });
    } else throw new CutError(`${READS_FILE} l.${r.line}: a row is a setting, a view or a pin, got "${r.how}"`);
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
  return { number: level, code: `${la.code}.${level}`, land: la.code, levels: la.levels.map((l) => l.level), fights: fights.map((f) => ({ atS: f.at_s, raw: f.raw, name: f.cardName ?? (f.lord ? la.lord?.name : undefined) })), lengthS: len.value * perUnit, lengthRaw: len.raw, first: first ? { atS: first.at_s, raw: first.raw, name: first.cardName } : null };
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
    if (!(r.stands in STANDS)) throw new CutError(`${WHERE_FILE} l.${r.line}: a kind stands as one of ${Object.keys(STANDS).join(', ')}, got "${r.stands}"`);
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

/** The cells of a table's line of the plan, as the made tables keep a header. */
const cellsOf = (line) => line.split('|').map((c) => c.trim()).filter((c) => c !== '');

/**
 * When the things of a land's levels come: for every level its length, the zoom's schedule, its first ring
 * fight and the body and the second of each elite slot; the land's roster by the look of each body. Read from
 * the made data; the two tables of the slots are found by the cells of the plan's own lines (the pins).
 */
function scheduleOf(root, r, landNumber, code, zoomOf) {
  const tables = readJson(root, SLOTS_FILE).tables ?? [];
  const tableBy = (pin) => {
    const header = cellsOf(pin.words);
    const t = tables.find((x) => x.header.length === header.length && x.header.every((h, i) => h === header[i]));
    if (!t) throw new CutError(`FAULT, ${SLOTS_FILE} holds no table under the header of ${pin.file} l.${pin.line}`);
    return t;
  };
  const letters = tableBy(r.pins.slot_letters), bodies = tableBy(r.pins.slot_bodies);
  const times = r.views.elite_times;
  if (!times) throw new CutError(`FAULT, ${READS_FILE} names no view for "elite_times"`);
  const looks = new Map();
  for (const group of Object.values(readJson(root, CATALOGUE_FILE).groups ?? {})) {
    for (const id of group.order ?? []) {
      const item = group.items[id];
      const land = item?.Land?.raw, shown = item?.['Shown name']?.raw;
      if (land === code && shown !== undefined && !looks.has(shown)) looks.set(shown, id);
    }
  }
  const roster = new Map();
  for (const body of readJson(root, ROSTERS_FILE).lands?.find((l) => l.code === code)?.bodies ?? []) {
    const met = body.fields?.['First met']?.level;
    if (looks.has(body.name) && typeof met === 'number') roster.set(looks.get(body.name), { name: body.name, met });
  }
  const first = levelOf(root, landNumber, 1);
  const levels = first.levels.map((n) => {
    const lv = n === 1 ? first : levelOf(root, landNumber, n);
    const row = times.rows.find((x) => x.levels.includes(n));
    if (!row) throw new CutError(`FAULT, the view of ${times.setting} holds no times for level ${n}`);
    const slots = slotsOf({ letters, bodies, land: code, level: n, timesS: row.times_s }).map((s) => {
      if (!looks.has(s.name)) throw new CutError(`FAULT, ${CATALOGUE_FILE} holds no body "${s.name}" of ${code} (the elite slot ${s.letter})`);
      return { ...s, look: looks.get(s.name) };
    });
    return { ...lv, zoom: zoomOf(lv), slots };
  });
  return { levels, roster, furtherFrom: need(r, 'further_from'), clearS: need(r, 'clear_before') };
}

/** The director's modules this script asks (the tree's own code, loaded by the tree's own vite; nothing of them is copied here). */
const DIRECTOR = '/src/sim/director/index.ts';
const DIRECTOR_SWEEP = '/src/sim/director/sweep.ts';
const CONTRACT = '/src/sim/contract/index.ts';

/**
 * What the director's own plan sends in each level of a land, asked of the tree's code and not copied: the
 * bodies of each row of the minute plan (`rowsOfLevel`, `minutePlan`), of each event at its first second
 * (`EVENT_KINDS`, `ev_<kind>_first_s`, `eventBody` by every outcome of its draw; the sweep's flock in the
 * stampede's place where the level has met it, `sweepBody`), and the gold runner with his times (`goldRunner`,
 * `goldTimesS`). No ride: these are the plan's seconds, not the seconds a run reached.
 */
export async function directorPlan(root, landNumber) {
  const fault = (what) => new CutError(`FAULT, the director's plan cannot be asked: ${what}`);
  let vite;
  try {
    vite = await import(pathToFileURL(createRequire(path.join(root, 'package.json')).resolve('vite')).href);
  } catch (e) { throw fault(`no vite in ${root} (${e.message})`); }
  const server = await vite.createServer({ root, configFile: false, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const dir = await server.ssrLoadModule(DIRECTOR), sweep = await server.ssrLoadModule(DIRECTOR_SWEEP), contract = await server.ssrLoadModule(CONTRACT);
    for (const [mod, file, names] of [[dir, DIRECTOR, ['rowsOfLevel', 'minutePlan', 'taughtBodies', 'eventBody', 'EVENT_KINDS', 'goldRunner', 'goldTimesS']], [sweep, DIRECTOR_SWEEP, ['sweepBody']], [contract, CONTRACT, ['makeFixture', 'levelId']]]) {
      for (const n of names) if (mod[n] === undefined) throw fault(`${file} exports no ${n}`);
    }
    const { data } = contract.makeFixture();
    const la = readJson(root, LEVELS_FILE).lands?.find((l) => l.number === landNumber);
    if (!la) throw fault(`${LEVELS_FILE} holds no land ${landNumber}`);
    const perMinute = 60; // seconds in a minute of the clock: no number of the game
    return la.levels.map((l) => {
      const level = data.level(contract.levelId({ land: landNumber, level: l.level }));
      const rows = dir.rowsOfLevel(level).map((row) => ({ startS: row.startS, bodies: dir.minutePlan(data, level, row.startS / perMinute).slots.map((x) => String(x.body)) }));
      const taught = dir.taughtBodies(data, level), flock = sweep.sweepBody(data, level);
      const events = [];
      if (taught.length > 0) {
        for (const kind of dir.EVENT_KINDS) {
          const firstS = data.number(`ev_${kind}_first_s`);
          if (kind === 'stampede' && flock !== null) { events.push({ kind: 'sweep', firstS, bodies: [String(flock.id)] }); continue; }
          const bodies = [];
          let outcomes = 1;
          for (let k = 0; k < outcomes; k++) {
            const body = dir.eventBody(kind, taught, (n) => { if (n > outcomes) outcomes = n; return k < n ? k : n - 1; });
            if (!bodies.includes(String(body.id))) bodies.push(String(body.id));
          }
          events.push({ kind, firstS, bodies });
        }
      }
      const runner = dir.goldRunner(data, level);
      return { level: l.level, rows, events, gold: runner ? { body: String(runner.id), timesS: dir.goldTimesS(level) } : null };
    });
  } finally {
    await server.close();
  }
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
  const zoomOf = (l) => ({ start, holdS: need(r, 'hold_s'), fullS: need(r, 'full_share') * l.lengthS, ringS: l.first?.atS, lengthS: l.lengthS });
  const zoom = zoomOf(lv);
  const sched = scheduleOf(root, r, land, lv.land, zoomOf);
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
  const partOf = (n) => n.split('/')[0];
  // the sheet bytes of each part, pack by pack; and of the land's pack level by level, as each level loads it
  const partBytes = Object.fromEntries(Object.entries(packs).map(([name, pack]) => [name, sheetShares(pack.json, partOf)]));
  const landLevels = sched.levels.map((L) => {
    const l = loadsOf(root, L.code, lv.land).level;
    const frames = Object.fromEntries(Object.entries(packs.land.json.frames).filter(([n]) => loadedIn(l)(partOf(n))));
    return { number: L.number, code: L.code, loads: l, partBytes: sheetShares({ sheets: packs.land.json.sheets, frames }, partOf) };
  });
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
      // can it stand in the window while the view is closer than its cut: level by level of the land, window by window
      const looksOfPart = (pack.json.looks ?? []).filter((l) => l.part === p);
      const stand = sched.levels.map((L) => {
        let comes = [];
        if (w.stands === 'start') comes = [{ atS: 0 }];
        else if (w.stands === 'roster') {
          const shown = looksOfPart.some((l) => {
            const body = sched.roster.get(l.look);
            const others = pack.json.looks.filter((o) => o.kind === l.kind && o.look === l.look && o.form === l.form);
            const firstPicture = Math.min(...others.map((o) => o.picture ?? 0));
            return body !== undefined && regularShown({ met: body.met, level: L.number, further: (l.picture ?? 0) > firstPicture, hasFurther: others.some((o) => (o.picture ?? 0) > firstPicture), furtherFrom: sched.furtherFrom });
          });
          if (shown) comes = [{ atS: 0 }];
        } else if (w.stands === 'slots') comes = L.slots.filter((s) => looksOfPart.some((l) => l.look === s.look));
        const per = windows.map((win) => {
          const closeS = secondsCloser(zoomAtOne({ windowPxPerL: win.pxPerL, partPxPerL: pxOf(p), scale: most }), L.zoom).seconds;
          return comes.some((c) => standsIn({ firstS: c.atS, closeS, ringS: L.zoom.ringS, clearS: w.stands === 'slots' ? sched.clearS : 0 }));
        });
        return { level: L.number, code: L.code, comes, per };
      });
      const over = windows.map((win) => drawnOverCut({ windowPxPerL: win.pxPerL, zoom: start, partPxPerL: pxOf(p), scale: most }) > 1 + AT_CUT);
      const can = windows.map((_, i) => stand.some((s) => s.per[i]));
      const factorCan = cutFactor(windows.filter((_, i) => can[i]).map((win) => drawnOverCut({ windowPxPerL: win.pxPerL, zoom: start, partPxPerL: pxOf(p), scale: most })));
      return { part: p, pxPerL: pxOf(p), closer: pack.json.parts[p].closer, frames: names.length, bytes: frameBytes(pack.json, names), factor, factorCan, stand, can, over, looks: looksOfPart.map((l) => l.look), loaded: w.pack !== 'land' || loadedPart(p), heavy: w.pack !== 'land' || loadedHeavy(p), group: groupOf.get(p) };
    });
    const framesBytes = byPart.reduce((s, p) => s + p.bytes, 0);
    const framesCut = byPart.reduce((s, p) => s + p.bytes * p.factor, 0);
    const sheetBytes = row.mine.length ? shares[w.pack].get(w.kind) ?? 0 : 0;
    const sheetLevel = !row.mine.length ? 0 : w.pack === 'land' ? sharesLoaded.get(w.kind) ?? 0 : sheetBytes;
    const grow = framesBytes > 0 ? framesCut / framesBytes : 1;
    const growOf = (b, by = 'factor') => { const t = b.reduce((s, p) => s + p.bytes, 0); return t > 0 ? b.reduce((s, p) => s + p.bytes * p[by], 0) / t : 1; };
    const growLevel = growOf(byPart.filter((p) => p.loaded));
    const sheetHeavy = !row.mine.length ? 0 : w.pack === 'land' ? sharesHeavy.get(w.kind) ?? 0 : sheetBytes;
    const sheetHeavyCut = sheetHeavy * growOf(byPart.filter((p) => p.heavy));
    out.push({
      kind: w.kind, pack: pack.key, packFile: pack.file, parts: row.parts, frames: row.frames.length, sharedWith: row.mine.length ? null : row.sharedWith,
      scaleSaid, scaleLabel, scaleRule: w.scale, source: `${w.source} l.${w.sourceLine}`, why: w.why, thin, thinPx: pxOf(thin), perWindow, byPart,
      stands: w.stands,
      framesBytes, framesCut, sheetBytes, sheetCut: sheetBytes * grow, sheetLevel, sheetLevelCut: sheetLevel * growLevel, sheetHeavy, sheetHeavyCut,
      sheetCan: sheetBytes * growOf(byPart, 'factorCan'), sheetLevelCan: sheetLevel * growOf(byPart.filter((p) => p.loaded), 'factorCan'), sheetHeavyCan: sheetHeavy * growOf(byPart.filter((p) => p.heavy), 'factorCan'),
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
  return { others, ledger, reads: r.said, rule, windows, level: lv, zoom, crowd, rateHolds, steepest, ratePerS: need(r, 'rate_per_s'), packs, loads, heaviest, sched, pins: r.pins, partBytes, landLevels, rows: out, where: where.length };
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

export function markdown(t, { root = ROOT, at = '', first = null, took = null } = {}) {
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
  // (d) the lead's column of Dec 6, 2026, 5:41 AM MT
  {
    const P = t.pins, S = t.sched, wi = t.windows.findIndex((w) => w.key === worstWindow(t)), W = t.windows[wi];
    const at = (pin) => `${pin.file} l.${pin.line}`;
    const said = (name) => t.reads.find((x) => x.what === name);
    const ranges = (ns) => { const out = []; for (const n of ns) { const last = out[out.length - 1]; if (last && last[1] === n - 1) last[1] = n; else out.push([n, n]); } return out.map(([a, b]) => (a === b ? `${a}` : `${a} to ${b}`)).join(', '); };
    const packPx = t.packs.land.json.pxPerL;
    L.push('## (d) Can it stand in the window while the close view holds');
    L.push('');
    L.push('The lead\'s column of Dec 6, 2026, 5:41 AM MT. No ride: each answer is summed from the made data by the lines named here (the rule STATED from the pinned lines, the sums MEASURED). "Can" is said of a PART and of the LAND: a pack is cut once for all its levels, so a part can where in at least one level of the land it comes while the view of that window is still closer than the part\'s cut.');
    L.push('');
    L.push(`- A RING ENDS THE CLOSE VIEW (${at(P.zoom_ring)}: "${P.zoom_ring.words} ... ${P.ring_alike.words}"). Every fight of a level is a ring fight, and from the warning of the first the view is at 1.00 or wider to the level's end. So a giant, a boss, the lord, what a boss carries, a boss's own solids and the wall of a ring come when the close view has ended, in every level and every window: NO. Nothing new comes by the waves in a warning or a fight (${at(P.queue_stands)}).`);
    L.push(`- AN ELITE comes by its slot. The body of each slot: the plan's two tables (${at(P.slot_letters)} and l.${P.slot_bodies.line}, made into \`${SLOTS_FILE}\`); the second of each slot: ${said('elite_times').how}, ${said('elite_times').where}; a slot falls due on the tick the level's clock stands at its time and no sooner (${at(P.slot_due)}); a slot due within ${S.clearS} s before a fight waits for the fight's end (${said('clear_before').how}, ${said('clear_before').where}; ${at(P.slot_clear)}). An elite stands in the close view where its slot falls due before the view is at the part's cut.`);
    L.push(`- A REGULAR is in a level's waves from the level its roster row first meets it (\`${ROSTERS_FILE}\`, \`First met\`; ${at(P.roster_met)}), in its further picture from level ${S.furtherFrom} on where the pack holds one (${said('further_from').how}, ${said('further_from').where}; ${at(P.further_picture)}). THE SECOND a regular first comes in a level was NOT READ (the minute plan, the lessons and the events are the director's): it is counted from the level's start, so "yes" for a regular is STATED.`);
    L.push('- Everything else (the ground, the walls, the props, the pickups, the knight, the marks, the effects) is there from the level\'s start. Which effect a ride shows hangs on the weapons the player takes: not read.');
    L.push('');
    L.push(`### The levels of ${S.levels[0].land} (the close view's end is for a part at the pack's ${packPx} px to one L laid at its own size)`);
    L.push('');
    L.push(`| level | length | first ring fight | ${t.windows.map((w) => `${w.name}: closer for`).join(' | ')} | the elite slots: the body and the second (IN: it stands in the close view on ${W.name}) |`);
    L.push(`|---|---|---|${t.windows.map(() => '---').join('|')}|---|`);
    for (const lv of S.levels) {
      const close = t.windows.map((w) => secondsCloser(zoomAtOne({ windowPxPerL: w.pxPerL, partPxPerL: packPx, scale: 1 }), lv.zoom));
      const slots = lv.slots.map((x) => `${x.slot} ${x.name} ${x.atS} s${standsIn({ firstS: x.atS, closeS: close[wi].seconds, ringS: lv.zoom.ringS, clearS: S.clearS }) ? ' IN' : ''}`).join('; ');
      L.push(`| ${lv.code} | ${lv.lengthRaw} | ${lv.first ? `"${lv.first.raw}" (${lv.first.name ?? 'the lord'}), ${lv.first.atS} s` : 'none'} | ${close.map((c) => `${fx(c.seconds, 0)} s`).join(' | ')} | ${slots} |`);
    }
    L.push('');
    L.push('### Kind by kind');
    L.push('');
    L.push(`Each cell: can the kind stand in that window while the view is closer than its cut, in at least one level of the land. "n of m": so many of its parts that are drawn over their cut at the start can. "at its cut": no part of the kind is drawn over 1.00 at the start there, so the question does not arise.`);
    L.push('');
    L.push(`| kind | how it comes | ${t.windows.map((w) => w.name).join(' | ')} | the parts that cannot (${W.name}) |`);
    L.push(`|---|---|${t.windows.map(() => '---').join('|')}|---|`);
    for (const r of t.rows) {
      if (r.sharedWith) continue;
      const cells = t.windows.map((w, i) => {
        const m = r.byPart.filter((p) => p.over[i]), n = m.filter((p) => p.can[i]).length;
        return m.length === 0 ? 'at its cut' : n === m.length ? 'YES' : n === 0 ? 'NO' : `${n} of ${m.length}`;
      });
      const cannot = r.byPart.filter((p) => p.over[wi] && !p.can[wi]).map((p) => `\`${p.part}\``);
      L.push(`| ${r.kind} | ${STANDS[r.stands]} | ${cells.join(' | ')} | ${cannot.length === 0 ? '' : cannot.length === r.byPart.length && r.byPart.length > 1 ? 'every one' : cannot.join(', ')} |`);
    }
    L.push('');
    L.push(`### The bodies, part by part (${W.name}, the window that decides)`);
    L.push('');
    L.push(`| kind | part | in the close view | the levels of the land in which it stands in the close view (an elite: with the second of its slot) |`);
    L.push('|---|---|---|---|');
    for (const r of t.rows) {
      if (r.sharedWith || r.stands === 'start') continue;
      for (const p of r.byPart) {
        const ins = p.stand.filter((x) => x.per[wi]);
        const levels = r.stands === 'slots'
          ? ins.map((x) => `${x.level} (${Math.min(...x.comes.map((c) => c.atS))} s)`).join(', ')
          : ranges(ins.map((x) => x.level));
        const never = r.stands === 'ring' ? 'none: it comes in a ring fight alone' : r.stands === 'slots'
          ? `none: its slots fall due at ${[...new Set(p.stand.flatMap((x) => x.comes.map((c) => `${c.atS} s (level ${x.level})`)))].join(', ') || 'no second of any level'}`
          : 'none: no level of the land shows it';
        L.push(`| ${r.kind} | \`${p.part}\` | ${p.can[wi] ? 'YES' : 'NO'} | ${ins.length ? levels : never} |`);
      }
    }
    L.push('');
    L.push('### The bytes if only what can stand in the close view is cut for the start (THE DATA BUILDER\'S SUMS, as in (c): no lay, and nothing asked of the sources)');
    L.push('');
    const hv = t.heaviest ? t.heaviest.code : null;
    L.push(`| kind | ${hv ? `more in ${hv} (the peak), every part | more in ${hv}, only the parts that can | ` : ''}more in ${t.level.code}, every part | more in ${t.level.code}, only the parts that can | more, the land whole, only the parts that can |`);
    L.push(`|---|${hv ? '---|---|' : ''}---|---|---|`);
    const sum = { h: 0, hc: 0, l: 0, lc: 0, wc: 0, w: 0 };
    for (const r of t.rows) {
      if (r.sharedWith) continue;
      const d = { h: r.sheetHeavyCut - r.sheetHeavy, hc: r.sheetHeavyCan - r.sheetHeavy, l: r.sheetLevelCut - r.sheetLevel, lc: r.sheetLevelCan - r.sheetLevel, wc: r.sheetCan - r.sheetBytes, w: r.sheetCut - r.sheetBytes };
      for (const k of Object.keys(sum)) sum[k] += d[k];
      L.push(`| ${r.kind} | ${hv ? `${mb(d.h)} | ${mb(d.hc)} | ` : ''}${mb(d.l)} | ${mb(d.lc)} | ${mb(d.wc)} |`);
    }
    L.push(`| ALL ROWS | ${hv ? `${mb(sum.h)} | ${mb(sum.hc)} | ` : ''}${mb(sum.l)} | ${mb(sum.lc)} | ${mb(sum.wc)} (every part: ${mb(sum.w)}) |`);
    L.push('');
    if (hv) L.push(`- AT THE PEAK, ${hv}: ${mb(sum.h)} more if every part is cut for the start, ${mb(sum.hc)} more if only the parts that can stand in the close view are; the ${mb(sum.h - sum.hc)} between them are the parts that cannot.`);
    L.push(`- "Only the parts that can" leaves at today's cut every part that cannot stand in the close view in any window, and cuts the others for the worst of the windows in which they can.`);
    L.push(`- The rows of the ground and the walls stand in these sums as in (c): whether their sources hold the pixels is not read here.`);
    L.push('');
  }
  if (first) {
    const f = onlyFirst(t, first.plan, first.firstS, first.kinds);
    const by = { wave: 'the waves', gold: 'the gold runner', sweep: 'the Crow Sweep', stampede: 'a stampede', ring: 'an event ring', ambush: 'an ambush' };
    L.push(`## (e) Only the regulars met in the first ${f.firstS} s of each level, and ${f.kinds.map((k) => `"${k}"`).join(', ')}`);
    L.push('');
    L.push(`The lead's order of Dec 6, 2026, 6:06 AM MT: "the same sums if ONLY the regulars met in the first 300 s of each level and the common effects are cut at the closer view's size ... per level of land 1, with the megabytes the knight's own denser cut already took". The ${f.firstS} s are the order's (\`--first-s\`), the kinds beside the regulars are named at the call (\`--first-kinds\`).`);
    L.push('');
    L.push(`- WHO IS MET, AND WHEN: asked of the director's own code on this tree, loaded by the tree's vite and not copied (\`${DIRECTOR.slice(1)}\`: \`rowsOfLevel\`, \`minutePlan\`, \`taughtBodies\`, \`eventBody\`, \`EVENT_KINDS\`, \`goldRunner\`, \`goldTimesS\`; \`${DIRECTOR_SWEEP.slice(1)}\`: \`sweepBody\`; the settings \`ev_<kind>_first_s\`). A body is met at the start of the first row of the minute plan that holds it, at an event's first second (every outcome of the event's draw counted), or at a gold runner's time. These are the PLAN'S seconds: no ride; an event waits for its gap and its place, so it may come later than its first second, never sooner. MEASURED that the plan says so; STATED that a ride shows it then.`);
    L.push('- NOT COUNTED: what a body bears (a Summoner\'s raise, a Splitter\'s children: bodies of the same land\'s regulars, met or not by this list), and an elite (section (d)).');
    L.push(`- A pack is cut once for all its levels: THE PARTS CUT are those met in the first ${f.firstS} s of ANY level of the land (${f.cut.size} of the ${f.cut.size + f.uncut.length} regular parts${f.uncut.length ? `; not cut: ${f.uncut.map((p) => `\`${p}\``).join(', ')}` : ''}). Each level pays for the cut parts it loads. "Only its own" is what the level would pay were the parts of its own first ${f.firstS} s alone cut.`);
    L.push(`- The ${f.firstS} s are taken as the order writes them. AFTER THE RING marks a body the plan first sends at or after the level's first ring fight, when the close view has ended (section (d)).`);
    L.push(`- The factor is that of (c): each part cut for the worst window. THE DATA BUILDER'S SUMS: no lay.`);
    L.push('');
    L.push(`| level | the regulars met in its first ${f.firstS} s (the second, and what brings it) | the land's pack in the level today, B | more, the cut parts it loads | more, only its own | ${f.beside.map((b) => `more, ${b.kind}`).join(' | ')} | MORE IN ALL |`);
    L.push(`|---|---|---|---|---|${f.beside.map(() => '---').join('|')}|---|`);
    for (const l of f.levels) {
      const all = l.moreCut + l.beside.reduce((a, b) => a + b, 0);
      const ringS = t.sched.levels.find((x) => x.number === l.level)?.zoom.ringS;
      L.push(`| ${l.code} | ${l.met.map((m) => `${m.name} ${m.atS} s (${by[m.by] ?? m.by}${ringS !== undefined && m.atS >= ringS ? ', AFTER THE RING' : ''})${m.parts.length ? '' : ' NO PART'}`).join('; ')} | ${l.L.loads ? whole(l.L.loads.bytes) : 'no row'} | ${mb(l.moreCut)} | ${mb(l.moreOwn)} | ${l.beside.map((b) => mb(b)).join(' | ')} | ${mb(all)} |`);
    }
    L.push('');
    L.push('The parts cut, with the levels that meet each in their first seconds and the sheet bytes each holds where it is loaded:');
    L.push('');
    L.push('| part | px to one L | grows by | met in the first seconds of the levels | its share of the sheets, B (the most of any level) | more |');
    L.push('|---|---|---|---|---|---|');
    const spans = (ns) => { const out = []; for (const n of ns) { const last = out[out.length - 1]; if (last && last[1] === n - 1) last[1] = n; else out.push([n, n]); } return out.map(([a, b]) => (a === b ? `${a}` : `${a} to ${b}`)).join(', '); };
    for (const part of [...f.cut].sort()) {
      const p = t.rows.flatMap((r) => (r.stands === 'roster' ? r.byPart : [])).find((x) => x.part === part);
      const most = Math.max(...f.levels.map((l) => l.L.partBytes.get(part) ?? 0));
      L.push(`| \`${part}\` | ${p.pxPerL} | ${fx(p.factor, 3)} | ${spans(f.levels.filter((l) => l.parts.has(part)).map((l) => l.level))} | ${whole(most)} | ${mb(most * (p.factor - 1))} |`);
    }
    L.push('');
    if (took) {
      L.push(`### What the knight's own denser cut already took (this tree beside ${took.said})`);
      L.push('');
      L.push('Every part whose px to one L differs between the two trees\' packs; its bytes are its share of the sheets it lies on (THE DATA BUILDER\'S SUM), the pack\'s whole sheets are MEASURED from the two `pack.json`.');
      L.push('');
      L.push('| pack | part | px to one L before | now | its share of the sheets before, B | now, B | more |');
      L.push('|---|---|---|---|---|---|---|');
      for (const k of took.packs) {
        if (k.missing) { L.push(`| \`${k.key}\` | ${k.file} is not in the other tree | | | | | |`); continue; }
        for (const p of k.parts) L.push(`| \`${k.key}\` | \`${p.part}\` | ${p.pxWas} | ${p.pxNow} | ${whole(p.was)} | ${whole(p.now)} | ${mb(p.now - p.was)} |`);
        L.push(`| \`${k.key}\` | THE PACK'S SHEETS WHOLE${k.parts.length ? '' : ' (no part\'s px to one L differs: what differs between the trees here is no denser cut)'} | | | ${whole(k.totalWas)} | ${whole(k.totalNow)} | ${mb(k.totalNow - k.totalWas)} |`);
      }
      L.push('');
    }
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

/**
 * The sums if only the regulars a level meets before a second, and the named kinds beside them, are cut for
 * the start (the lead's order of Dec 6, 2026, 6:06 AM MT): level by level of the land. A pack is cut once for
 * all its levels, so the parts cut are those met in the first seconds of ANY level; each level then pays for
 * the cut parts it loads.
 */
export function onlyFirst(t, plan, firstS, kinds) {
  const roster = t.rows.filter((r) => r.stands === 'roster' && !r.sharedWith);
  const beside = kinds.map((k) => {
    const r = t.rows.find((x) => x.kind === k && !x.sharedWith);
    if (!r) throw new CutError(`FAULT, ${WHERE_FILE} holds no kind "${k}" (--first-kinds)`);
    return r;
  });
  const nameOf = (id) => t.sched.roster.get(id)?.name ?? id;
  const levels = plan.map((pl) => {
    const L = t.landLevels.find((x) => x.number === pl.level);
    if (!L) throw new CutError(`FAULT, the director's plan names a level ${pl.level} the land does not hold`);
    const met = metIn(pl, firstS).map((m) => {
      const parts = roster.flatMap((r) => r.byPart).filter((p) => p.looks.includes(m.body) && p.stand.find((x) => x.level === pl.level)?.comes.length > 0).map((p) => p.part);
      return { ...m, name: nameOf(m.body), parts };
    });
    return { level: pl.level, code: L.code, L, met, parts: new Set(met.flatMap((m) => m.parts)) };
  });
  const cut = new Set(levels.flatMap((l) => [...l.parts]));
  const besideMore = beside.map((r) => ({ kind: r.kind, pack: r.pack, more: r.pack === 'land' ? null : moreOf(r.byPart.map((p) => ({ part: p.part, bytes: t.partBytes[r.pack].get(p.part) ?? 0, factor: p.factor })), new Set(r.byPart.map((p) => p.part))), row: r }));
  for (const l of levels) {
    const ofLevel = roster.flatMap((r) => r.byPart).map((p) => ({ part: p.part, bytes: l.L.partBytes.get(p.part) ?? 0, factor: p.factor }));
    l.moreCut = moreOf(ofLevel, cut);
    l.moreOwn = moreOf(ofLevel, l.parts);
    l.beside = besideMore.map((b) => b.more ?? moreOf(b.row.byPart.map((p) => ({ part: p.part, bytes: l.L.partBytes.get(p.part) ?? 0, factor: p.factor })), new Set(b.row.byPart.map((p) => p.part))));
  }
  return { firstS, kinds, levels, cut, beside: besideMore, uncut: roster.flatMap((r) => r.byPart).filter((p) => !cut.has(p.part)).map((p) => p.part) };
}

/**
 * What a denser cut already took: the parts whose px to one L in this tree's packs differ from another
 * tree's (--before), each with its share of the sheets in both, and each pack's sheets whole in both.
 */
export function tookOf(beforeRoot, packs) {
  const out = [];
  for (const [key, pack] of Object.entries(packs)) {
    const file = path.join(beforeRoot, pack.file);
    if (!fs.existsSync(file)) { out.push({ key, file: pack.file, missing: true }); continue; }
    const before = JSON.parse(fs.readFileSync(file, 'utf8'));
    const total = (j) => Object.values(j.sheets).reduce((s, x) => s + x.width * x.height * BYTES_A_PIXEL, 0);
    const partOf = (n) => n.split('/')[0];
    const now = sheetShares(pack.json, partOf), was = sheetShares(before, partOf);
    const parts = Object.keys(pack.json.parts).filter((p) => before.parts?.[p] && Math.abs(before.parts[p].pxPerL - pack.json.parts[p].pxPerL) > AT_CUT)
      .map((p) => ({ part: p, pxNow: pack.json.parts[p].pxPerL, pxWas: before.parts[p].pxPerL, now: now.get(p) ?? 0, was: was.get(p) ?? 0 }));
    out.push({ key, file: pack.file, totalNow: total(pack.json), totalWas: total(before), parts });
  }
  return out;
}

// ---------- the call ----------

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (name) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
  try {
    const root = arg('--root') ? path.resolve(arg('--root')) : ROOT, land = Number(arg('--land') ?? 1);
    const t = tableOf(root, { land, level: Number(arg('--level') ?? 1) });
    // section (e) is made where the call names the bound of the first seconds; the number is the caller's
    const first = arg('--first-s') ? { firstS: Number(arg('--first-s')), kinds: (arg('--first-kinds') ?? '').split(';').map((k) => k.trim()).filter(Boolean), plan: await directorPlan(root, land) } : null;
    const took = arg('--before') ? { said: arg('--before-said') ?? arg('--before'), packs: tookOf(path.resolve(arg('--before')), t.packs) } : null;
    const text = markdown(t, { at: arg('--at') ?? '', root, first, took });
    const to = arg('--write');
    if (to) { fs.writeFileSync(path.resolve(to), text); process.stdout.write(`${to}: ${t.rows.length} rows, ${text.length} characters\n`); }
    else process.stdout.write(text);
  } catch (e) {
    if (!(e instanceof CutError)) throw e;
    process.stderr.write(`${e.message}\n`);
    process.exit(1);
  }
}
