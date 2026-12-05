// THE PICTURES OF THE BASE CUT WIDER THAN ANY WINDOW DRAWS THEM: THE MEASURE AND THE PLAN OF THEIR TRIM (the
// lead's ruling of Dec 5, 2026, 2:12 AM MT: "TRIM THE 51 TO THEIR WIDEST DRAW ...: no picture under its widest
// draw of the table (round up so every slice of binds.json stays a whole px), the slices scaled with it, --check
// of the table before and after"; and of 2:18 AM MT, (a): "the four icons (resume, restart, quit, close) cut
// again from their 1254 px takes at their widest draw, in the trims' rev: free and exact").
//
//   node pipeline/art/ui_kit.trim.mjs            writes assets-src/ui-kit/trim/asked.json
//   node pipeline/art/ui_kit.trim.mjs --check    writes nothing; exit 1 where a trimmed or recut picture is drawn
//                                                larger than it is cut in some window, or the made pictures are
//                                                not those of asked.json
//   node pipeline/art/ui_kit.trim.mjs --where kit/<file> ...   writes nothing; where the page draws each file
//                                                largest in each window, as JSON (for the proof sheet)
//
// THE MEASURE is ui_kit.base_draws.mjs's (the game's own composer, every carried layout in every window the game
// is shown or recorded in: the four judged, the stores' two more, the film's). It is taken on the kit built with
// NO trim (`build(root, { trim: {} })`), so that a plan never stands on its own result.
//
// WHICH PICTURES. A picture of the base (its hold `run`, as BASE-TABLE.md counts it) that the page draws, and
// draws nowhere as large as it is cut. Not one the record marks `turned`, not a floor (`px_per_pt`: the lead,
// 2:18 AM MT, (d): "the floors stay as their row lays them"), not a plate laid in units (`unit`). A track's
// well's mask goes with its track, by the same lines.
//
// THE PLAN OF ONE PICTURE. Its cut lines are those of every row that draws the file: a frame's four slices, a
// plate's two caps, a middle the record gives in px. ONE scale is taken for the file, the largest it is drawn
// at, rounded UP so that the one measure the game scales the picture by comes out a whole px: a frame's top
// slice (src/ui/kit-register.ts `lay`: its corners are drawn `slice_pt` over its top slice), a plate's height,
// a whole picture's longer side. Every stretch between two cut lines is then that scale of its own length,
// rounded up to a whole px, and is made by itself (assets-src/ui-kit/trim/make.py): so every cut lies on a whole
// px, at the very place of the picture it lay on before, and no stretch has fewer px than its widest draw.
// The numbers of a row that are px of its picture are given in the made file's px: the cuts exactly (they are
// lines of the plan), the others (a well, a band, a note of the record) by the plan's lines and rounded to the
// nearest px. The bounds of a well with a mask are read on the made mask by make.py and stand in trim.json.
//
// THE ICONS CUT AGAIN FROM THEIR TAKES (`RECUT`): a piece that assets-src/ui-kit/pieces/make.py reduces once from
// a take is not trimmed (that would be a second reduction) and not enlarged: it is made again from the take at
// the height of its widest draw, which this script gives pieces/make.py under `recut`.
// Reads no clock and no random number.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT, SRC, TRIM, build, sizeOf } from './ui_kit.mjs';
import { drawsOf } from './ui_kit.base_draws.mjs';

export const ASKED = 'trim/asked.json';
/** The hold of the base (pipeline/PICTURE-MEMORY.tsv: "The base stays loaded (a pack's hold "run", or none)"). */
const BASE = 'run';
/** Less than this of a px is no px more (a scale is a quotient of two sizes). */
const HAIR = 1e-6;
/** The pieces made from a take by one reduction (assets-src/ui-kit/pieces/make.py, its last branch): made again at their widest draw. */
export const RECUT = ['icon.close', 'icon.guide_arrow', 'icon.quit', 'icon.restart', 'icon.resume'];
const NOTE = 'Written by `node pipeline/art/ui_kit.trim.mjs`; never by hand. The plan of the trim: every picture of the base that no window draws as large as it is cut (`rows`, by the file it ships as), with the file it is made of (`of`), its size (`from`), the largest scale it is drawn at and where (`scale`, `widest`), its cut lines and where each comes to lie (`x`, `y`: px of the file, px of the made file), the made size, and the numbers of each row that draws it in the made file\'s px. `recut`: the pieces made again from their takes, each with the height of its widest draw. Read by assets-src/ui-kit/trim/make.py and assets-src/ui-kit/pieces/make.py.';

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const whole = (v) => Math.max(1, Math.ceil(v - HAIR));

/** Where a place of the file comes to lie on the made file, by the plan's lines (between two lines, in proportion). */
const at = (lines, v) => {
  for (let i = 1; i < lines.length; i++) {
    const [a, a2] = lines[i - 1], [b, b2] = lines[i];
    if (v <= b || i === lines.length - 1) return a2 + ((v - a) * (b2 - a2)) / (b - a);
  }
  return v;
};

/** The plan of one file: null where nothing of it would be smaller. `rows` are the register's rows (no trim) that draw it. */
export function planOf(W, H, rows, scale) {
  const frames = rows.filter(([, r]) => r.kind === 'frame' && r.slice);
  const plates = rows.filter(([, r]) => r.kind === 'plate' && Array.isArray(r.caps));
  const xs = new Set([0, W]), ys = new Set([0, H]);
  for (const [, r] of frames) { xs.add(r.slice.left); xs.add(W - r.slice.right); ys.add(r.slice.top); ys.add(H - r.slice.bottom); }
  for (const [, r] of plates) { xs.add(r.caps[0]); xs.add(W - r.caps[1]); }
  for (const [, r] of rows) if (Array.isArray(r.middle)) for (const m of r.middle) xs.add(m);
  for (const v of [...xs, ...ys]) if (!Number.isInteger(v)) throw new Error(`a cut at ${v} px is no whole px`);
  for (const v of xs) if (v < 0 || v > W) throw new Error(`a cut at ${v} px lies outside a width of ${W}`);
  for (const v of ys) if (v < 0 || v > H) throw new Error(`a cut at ${v} px lies outside a height of ${H}`);
  // The one scale: the measure the game scales the picture by, a whole px.
  const [by, of] = frames.length > 0 ? ['the top slice of a frame', frames[0][1].slice.top] : plates.length > 0 ? ['the height of a plate', H] : ['the longer side of a whole picture', Math.max(W, H)];
  const k = whole(of * scale) / of;
  if (!(k < 1)) return null;
  const lines = (set) => {
    const places = [...set].sort((a, b) => a - b);
    const out = [[0, 0]];
    for (let i = 1; i < places.length; i++) out.push([places[i], out[i - 1][1] + whole((places[i] - places[i - 1]) * k)]);
    return out;
  };
  const x = lines(xs), y = lines(ys);
  const [W2, H2] = [x[x.length - 1][1], y[y.length - 1][1]];
  if (W2 >= W && H2 >= H) return null;
  const X = (v) => at(x, v), Y = (v) => at(y, v);
  const near = (v) => Math.round(v);
  const sides = (four) => [near(X(four[0])), near(Y(four[1])), W2 - near(X(W - four[2])), H2 - near(Y(H - four[3]))];
  const numbers = {};
  for (const [name, r] of rows) {
    const n = {};
    if (r.slice) n.slice = { left: X(r.slice.left), top: Y(r.slice.top), right: W2 - X(W - r.slice.right), bottom: H2 - Y(H - r.slice.bottom) };
    if (Array.isArray(r.caps)) n.caps = [X(r.caps[0]), W2 - X(W - r.caps[1])];
    if (Array.isArray(r.well)) n.well = sides(r.well);
    if (Array.isArray(r.well_record)) n.well_record = sides(r.well_record);
    if (Array.isArray(r.band_px)) n.band_px = sides(r.band_px);
    if (Array.isArray(r.clear_from)) n.clear_from = [near(X(r.clear_from[0])), W2 - near(X(W - r.clear_from[1]))];
    if (Array.isArray(r.middle)) n.middle = r.middle.map((m) => X(m));
    // A run is the record's note of how long the picture's middle is: the made file's, by its own ends where the
    // note was the file less its ends, else in proportion.
    const ends = Array.isArray(r.caps) ? r.caps : r.slice ? [r.slice.left, r.slice.right] : null;
    const ends2 = n.caps ?? (n.slice ? [n.slice.left, n.slice.right] : null);
    if (typeof r.run === 'number') n.run = ends && r.run === W - ends[0] - ends[1] ? W2 - ends2[0] - ends2[1] : near((r.run * W2) / W);
    else if (Array.isArray(r.run)) n.run = [ends && r.run[0] === W - ends[0] - ends[1] ? W2 - ends2[0] - ends2[1] : near((r.run[0] * W2) / W), ...r.run.slice(1).map((v) => near((v * H2) / H))];
    for (const v of [...Object.values(n.slice ?? {}), ...(n.caps ?? []), ...(n.middle ?? [])]) if (!Number.isInteger(v)) throw new Error(`${name}: a cut comes to lie at ${v} px, no whole px`);
    numbers[name] = n;
  }
  return { by, x, y, size: [W2, H2], rows: numbers };
}

/** The plan of the whole kit, measured on the kit with no trim. */
export async function planOfKit(root = ROOT) {
  const made = build(root, { trim: {} });
  if (made.faults.length > 0) throw new Error(`the kit has faults: ${made.faults[0]}`);
  const parts = made.register.parts;
  const { windows, draws } = await drawsOf(root, made);
  /** file to its rows, its hold, and the tracks whose well's mask it is */
  const of = new Map();
  const maskOf = new Map();
  for (const [name, row] of Object.entries(parts)) {
    const f = of.get(row.file) ?? { rows: [], hold: row.hold };
    f.rows.push([name, row]);
    of.set(row.file, f);
    if (row.well_mask) maskOf.set(row.well_mask, { track: name, file: row.file });
  }
  const fileOf = (name) => parts[name]?.file;
  const recutFiles = new Set(RECUT.map(fileOf));
  const recut = {};
  for (const name of RECUT) {
    const row = parts[name];
    const d = row ? draws.get(row.file) : undefined;
    if (!row || !d) throw new Error(`${name}: a piece cut again from its take, and the page draws none of that name`);
    recut[name] = { high: whole(row.size[1] * d.all.scale), scale: d.all.scale, widest: { window: d.all.window, layout: d.all.layout, how: d.all.how } };
  }
  const rows = {};
  const left = [];
  for (const [file, f] of [...of].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (f.hold !== BASE || recutFiles.has(file) || maskOf.has(file)) continue;
    const d = draws.get(file);
    if (!d) continue;
    // The scale of the file: its own, and its mask's where the page lays one (the same lines serve both).
    const masks = [...maskOf].filter(([, m]) => m.file === file);
    const scale = Math.max(d.all.scale, ...masks.map(([m]) => draws.get(m)?.all.scale ?? 0));
    if (!(scale < 1 - HAIR)) continue;
    const why = f.rows.some(([, r]) => r.turned === true) ? 'the record marks it turned' : f.rows.some(([, r]) => typeof r.px_per_pt === 'number') ? 'a floor, laid as its row lays it' : f.rows.some(([, r]) => r.unit !== undefined) ? 'a plate laid in units' : null;
    if (why !== null) { left.push({ file, why }); continue; }
    const from = made.sources.get(file);
    const bytes = made.files.get(file);
    const [W, H] = sizeOf(bytes, file);
    const plan = planOf(W, H, f.rows, scale);
    if (plan === null) continue;
    const row = { of: from, of_sha256: sha256(bytes), from: [W, H], scale, widest: { window: d.all.window, layout: d.all.layout, how: d.all.how }, by: plan.by, x: plan.x, y: plan.y, size: plan.size, rows: plan.rows };
    rows[file] = row;
    for (const [mask, m] of masks) {
      const mbytes = made.files.get(mask);
      const [mw, mh] = sizeOf(mbytes, mask);
      if (mw !== W || mh !== H) throw new Error(`${mask} is ${mw} x ${mh}, its track ${W} x ${H}`);
      rows[mask] = { of: made.sources.get(mask), of_sha256: sha256(mbytes), from: [W, H], scale, widest: row.widest, by: plan.by, x: plan.x, y: plan.y, size: plan.size, follows: file, track: m.track, mask: true };
    }
  }
  return { asked: { note: NOTE, windows: windows.map((w) => w.name), recut, rows, ...(left.length > 0 ? { left } : {}) }, made };
}

const json = (o) => `${JSON.stringify(o, null, 2)}\n`;

async function main(argv) {
  const check = argv.includes('--check');
  const path = join(ROOT, SRC, ASKED);
  // --where <file> ...: every layout that draws each of these files, by window (the scale and the element's
  // box in px of the window), as JSON on the standard output: read by the trim's proof sheet.
  if (argv.includes('--where')) {
    const made = build(ROOT);
    const { windows, draws } = await drawsOf(ROOT, made);
    // (a part's name or a file it ships as)
    const names = argv.slice(argv.indexOf('--where') + 1);
    const fileOf = (n) => made.register.parts[n]?.file ?? n;
    console.log(JSON.stringify({ windows, where: Object.fromEntries(names.map((n) => [n, { file: fileOf(n), kind: made.register.parts[n]?.kind ?? null, size: made.register.parts[n]?.size ?? null, places: Object.values(draws.get(fileOf(n))?.places ?? {}) }])) }, null, 1));
    return;
  }
  if (!check) {
    const { asked } = await planOfKit(ROOT);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, json(asked));
    const files = Object.values(asked.rows);
    const sum = (list, f) => list.reduce((s, r) => s + f(r), 0);
    console.log(`trim: ${files.length} pictures asked smaller (${files.filter((r) => r.mask).length} of them masks), ${sum(files, (r) => r.from[0] * r.from[1] * 4)} bytes loaded now, ${sum(files, (r) => r.size[0] * r.size[1] * 4)} after; ${Object.keys(asked.recut).length} pieces cut again from their takes: ${Object.entries(asked.recut).map(([n, r]) => `${n} ${r.high} px high`).join(', ')}`);
    return;
  }
  // --check: the kit as it is built now, with its trims, in every window.
  const faults = [];
  if (!existsSync(path)) faults.push(`${SRC}/${ASKED} is not there`);
  const asked = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { rows: {}, recut: {} };
  const index = existsSync(join(ROOT, SRC, TRIM)) ? JSON.parse(readFileSync(join(ROOT, SRC, TRIM), 'utf8')) : { rows: {} };
  const bare = (rows) => JSON.stringify(Object.fromEntries(Object.entries(rows).map(([f, r]) => { const { file: _f, sha256: _s, well: _w, ...rest } = r; return [f, { ...rest, rows: rest.rows && Object.fromEntries(Object.entries(rest.rows).map(([n, v]) => { const { well: _well, ...numbers } = v; return [n, numbers]; })) }]; })));
  if (bare(asked.rows) !== bare(index.rows)) faults.push(`${SRC}/${TRIM} is not made of ${SRC}/${ASKED} as it stands (run ${SRC}/trim/make.py)`);
  const made = build(ROOT);
  for (const f of made.faults) faults.push(f);
  const parts = made.register.parts;
  const { draws } = await drawsOf(ROOT, made);
  let most = 0;
  const held = [...Object.keys(index.rows), ...Object.keys(asked.recut ?? {}).map((n) => parts[n]?.file).filter(Boolean)];
  for (const file of held) {
    const d = draws.get(file);
    if (!d) continue;
    most = Math.max(most, d.all.scale);
    if (d.all.scale > 1 + HAIR) faults.push(`${file} is drawn at ${d.all.scale.toFixed(4)} times its cut (${d.all.window}; ${d.all.layout}): under its widest draw (run pipeline/art/ui_kit.trim.mjs, then ${SRC}/trim/make.py or ${SRC}/pieces/make.py)`);
  }
  for (const [name, r] of Object.entries(asked.recut ?? {})) if (parts[name] && parts[name].size[1] !== r.high) faults.push(`${name} is ${parts[name].size[1]} px high, and ${SRC}/${ASKED} asks ${r.high} (run ${SRC}/pieces/make.py and the kit's --take)`);
  // What the measure would ask now, where it is not what stands: said, and no fault while nothing is under its draw.
  const now = (await planOfKit(ROOT)).asked;
  const moved = Object.keys({ ...now.rows, ...asked.rows }).filter((f) => JSON.stringify(now.rows[f]?.size) !== JSON.stringify(asked.rows[f]?.size));
  if (moved.length > 0) console.log(`trim: NOTE: the measure would now ask another size of ${moved.length} pictures (${moved.slice(0, 6).join(', ')}${moved.length > 6 ? ', ...' : ''}); none is a fault while no picture is under its widest draw`);
  for (const f of faults) console.error(`trim: FAULT: ${f}`);
  console.log(`trim: ${Object.keys(index.rows).length} trimmed pictures and ${Object.keys(asked.recut ?? {}).length} pieces cut again, the largest drawn at ${most.toFixed(4)} times its cut${faults.length === 0 ? ', whole' : ''}`);
  if (faults.length > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await main(process.argv.slice(2));
