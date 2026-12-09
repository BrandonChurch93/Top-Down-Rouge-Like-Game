// node pipeline/art/ui_kit.contrast.mjs [screen ...]: every word the kit's screens lay on a part of the kit,
// its ink against the face of the picture behind it, held to the rule's floor.
//
//   node pipeline/art/ui_kit.contrast.mjs                 the kit's screens (SCREENS of ui_kit.mjs)
//   node pipeline/art/ui_kit.contrast.mjs victory defeat  these screens
//   --words                                               every word, not one line a pair
//   --off                                                 every control's word as it would stand turned off
//
// THE RULE. game-plan/LEAD-RULINGS.md l.394 (LR307): "Label contrast is the label's colour against the fill
// directly behind it ... On a composed screen these are read from the layout file, not from pixels." The floors:
// src/data/ui/rules.json `contrast` (normal, large, disabled), read by name; `large` holds from the family's
// `large_text` (rules.json `shapes`), `disabled` for a control in an off state (the compose tool's SCHEMA.md
// l.284: "under 4.5 to 1; under 3 to 1 for text of 18 pt or more and for a disabled label"). The ratio is the
// WCAG contrast ratio of two colours (the mathematics of a picture's light, not a number of the game).
//
// WHAT IS READ. The layouts of a screen, every family and Text size, walked in the order they are drawn.
//   The ink: the element's own `color`, else the treatment of its style (styles.json): `color`, or of a `fill`
//     that is a gradient its first solid stop, which is the one colour the binder paints a word in today
//     (src/ui/compose.ts l.72, parsePaint: "a gradient gives its first solid colour"). The stop nearest the
//     ground is measured beside it (`least`) and judged by nobody: it says what a painted gradient would have
//     to pass. A word whose control stands in a state the styles give a label of its own
//     (`states.<state>.label`) is read in that treatment.
//   The ground: the face of the word's own part; with none, the last part or plain fill drawn before it that
//     holds the word's middle. A part's face is read from the picture the kit ships (the bytes of build()):
//     a plate's between its caps, a frame's `floor_fill`, its `floor`'s picture or its own middle, a piece's
//     middle; the median colour of the pixels that are opaque there. A state that is a picture of the kit
//     (the register's `states`) is that picture.
//   Out of sight, and counted: a word whose middle lies outside the window of a list that scrolls (`clip`), as
//     the layout lays it. A face drawn inside such a window is a ground only inside it.
//   Not measured, and said: a word with no part of the kit under it (it lies on the field or a stand-in), and a
//     word on a WebP when python3 with Pillow is not on the machine.
// What the live measure does not see: what the binder does to a word beyond the styles.
//
// THE OFF STATE (--off). A binder turns a control off in the run (src/ui/binders/results.ts l.89: Next level and
// Upgrades) and the composer draws it at a share of its alpha, plate and word alike (src/ui/compose.ts l.343 to
// 344). No layout holds that state, so it is reckoned: the share is read from the composer's own line, never
// typed here; the plate is laid at that share over the face under it, the word at that share over the plate so
// laid, colour by colour as a canvas lays one picture over another; the floor is `contrast.disabled`. Every word
// that lies on its own part (a plate with a label) is so reckoned, since any of them may be turned off. Beside
// it the kit's own off form: the treatment the styles give an off state's label (`states.disabled.label`) on
// the kit's `button.disabled`. A reckoning from the layout and the kit's faces, the measure on a still apart.
//
//
// THE DEAD PLATES (--dead; KIT 9, the lead's order of Dec 3, 2026, 1:31 PM MT). A plate the record calls painted
// in the off state already (`painted_as`, research/round7/compose/SCHEMA.md l.555) is drawn whole with the dead
// label's ink on it. The measure is the screens' own (tests/ui/compose-dead.test.ts l.52 to l.70): the plate's
// middle row of pixels between its caps, every pixel that is whole, the ink against each; the least of them is
// held to `contrast.disabled`. That test opens a PNG alone and leaves a WebP "to the kit's own measure": this
// one. `--dead` measures every such plate of the register and compares with the record
// assets-src/ui-kit/dead.json; `--dead --write` writes the record. The record holds each plate's sha256, so
// the test (tests/world/kit/ui_kit.dead.test.ts) holds a WebP on a machine with no Pillow too: the same bytes
// give the same pixels. A dead plate drawn by code has no picture and is named as not measured.
//
// It reads no clock and no random number.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { decodePng } from './lib/png.mjs';
import { LAYOUTS, ROOT, SCREENS, SRC, build, cutOf } from './ui_kit.mjs';

const STYLES = 'src/data/ui/styles.json';
const RULES = 'src/data/ui/rules.json';
const COMPOSER = 'src/ui/compose.ts';
/** The composer's line that dims a control a binder turned off: the alpha is divided by the number it names. */
const OFF_LINE = /el\.off === true \? ([0-9.]+) : 1/;
/** The kit's plate of a control that is off, and the state of the styles whose label is drawn on it. */
const OFF_PART = 'button.disabled';
const OFF_STATE = 'disabled';
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const BYTE = 255;

/** The light of a colour, by the sRGB curve of IEC 61966-2-1 and the weights of ITU-R BT.709 (WCAG's relative luminance). */
export function light([r, g, b]) {
  const lin = (c) => { const v = c / BYTE; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** The WCAG contrast ratio of two colours. */
export function ratio(a, b) {
  const la = light(a), lb = light(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/** The opaque colours a CSS value names: `#rgb`, `#rrggbb`; a gradient gives each of its stops. Clear and half-clear colours are left out. */
export function coloursOf(css) {
  const out = [];
  for (const m of String(css).matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g)) {
    let h = m[1];
    if (h.length === 4 || h.length === 8) continue; // a colour with an alpha of its own (`#0000`): no ground and no ink
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    out.push([0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));
  }
  return out;
}

const WEBP = `
import sys, io
from PIL import Image
im = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGBA')
sys.stdout.buffer.write(im.width.to_bytes(4, 'big') + im.height.to_bytes(4, 'big') + im.tobytes())
`;

/** The first bytes of every PNG file. */
const PNG_HEAD = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

/** A picture of the kit to its pixels: a PNG by the pipeline's own reader, a WebP through Pillow (as pipeline/art/lib/webp.mjs writes one). Null when the WebP cannot be read here. */
function pixels(bytes, file) {
  if (file.endsWith('.png') || bytes.subarray(0, PNG_HEAD.length).equals(PNG_HEAD)) return decodePng(bytes);
  const r = spawnSync('python3', ['-c', WEBP], { input: bytes, maxBuffer: 1 << 30 });
  if (r.status !== 0) return null;
  const out = r.stdout;
  return { width: out.readUInt32BE(0), height: out.readUInt32BE(4), data: out.subarray(8) };
}

/** The median colour of the opaque pixels of a box of a picture; null when fewer than a row of them is opaque. */
function median(img, x0, y0, x1, y1) {
  const ch = [[], [], []];
  for (let y = Math.max(0, y0); y < Math.min(img.height, y1); y += 1) {
    for (let x = Math.max(0, x0); x < Math.min(img.width, x1); x += 1) {
      const i = (y * img.width + x) * 4;
      if (img.data[i + 3] !== BYTE) continue;
      for (let c = 0; c < 3; c += 1) ch[c].push(img.data[i + c]);
    }
  }
  if (ch[0].length < Math.max(1, x1 - x0)) return null;
  return ch.map((v) => { v.sort((a, b) => a - b); return v[v.length >> 1]; });
}

/** The faces read of a build, held by the build's own object (facesOf). */
const READ = new WeakMap();

/**
 * The faces of the register's parts: name to { colour, why } or { colour: null, why }.
 * @param {{ register: { parts: Record<string, any> }, files: Map<string, Uint8Array> }} made what build() gives
 */
export function facesOf(made) {
  // One build, one reading: the faces are a function of what build() gave alone, and reading them decodes every
  // picture of the register. They are held by that object, so a second asking of the same build reads nothing
  // again (the kit's contrast test asks three times; Q1's measure of Dec 3, 2026, 9:53 AM MT: 5.6 s a reading).
  const held = READ.get(made);
  if (held) return held;
  const parts = made.register.parts;
  const read = new Map();
  const picture = (row) => {
    // (A picture let go ships as the lossless WebP of its PNG, pipeline/art/ui_kit.mjs LOSSLESS: the PNG as cut is read, the same pixels by the pipeline's own reader.)
    if (!read.has(row.file)) read.set(row.file, pixels(Buffer.from(cutOf(made, row.file)), row.file));
    return read.get(row.file);
  };
  const faces = new Map();
  const face = (name) => {
    if (faces.has(name)) return faces.get(name);
    const row = parts[name];
    let out;
    if (row === undefined) out = { colour: null, why: 'no part of the kit' };
    else if (row.kind === 'frame' && typeof row.floor_fill === 'string') out = { colour: coloursOf(row.floor_fill)[0] ?? null, why: `floor_fill ${row.floor_fill}` };
    else if (row.kind === 'frame' && typeof row.floor === 'string') out = { ...face(row.floor), why: `its floor ${row.floor}` };
    else {
      const img = picture(row);
      if (img === null) out = { colour: null, why: 'a WebP, and python3 with Pillow is not on this machine' };
      else {
        const { width: w, height: h } = img;
        // A plate: between its caps, the middle half of its height. A frame with a middle of its own: inside its slice. A piece: its middle half both ways.
        // A plate the record marks `turned` runs down its picture: its caps are the top and the bottom.
        const box = row.kind === 'plate' && row.turned === true && row.caps && h - row.caps[1] > row.caps[0] ? [w >> 2, row.caps[0], w - (w >> 2), h - row.caps[1]]
          : row.kind === 'plate' && row.caps && w - row.caps[1] > row.caps[0] ? [row.caps[0], h >> 2, w - row.caps[1], h - (h >> 2)]
          : row.kind === 'frame' ? [row.slice.left, row.slice.top, w - row.slice.right, h - row.slice.bottom]
            : [w >> 2, h >> 2, w - (w >> 2), h - (h >> 2)];
        const colour = median(img, ...box);
        out = { colour, why: colour === null ? 'its middle is clear: it has no face of its own' : `the middle of ${row.file}` };
      }
    }
    faces.set(name, out);
    return out;
  };
  for (const name of Object.keys(parts)) face(name);
  READ.set(made, faces);
  return faces;
}

/**
 * Every word of the screens, with its ink, its ground and its floor.
 * @returns {{ words: Array<{ screen: string, file: string, family: string, name: string, style: string, ink: string, ground: string | null, face: string | null, ratio: number | null, floor: number, rule: string, why: string }>, floors: Record<string, number> }}
 */
export function wordsOf(root = ROOT, screens = SCREENS, made = build(root)) {
  const st = readJson(join(root, STYLES));
  const rules = readJson(join(root, RULES));
  const parts = made.register.parts;
  const faces = facesOf(made);
  const offStates = Object.entries(st.states).filter(([k, v]) => !k.startsWith('_') && typeof v.label === 'string').map(([k]) => k);
  const words = [];
  for (const screen of screens) {
    const dir = join(root, LAYOUTS, screen);
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const layout = readJson(join(dir, f));
      const family = layout.shape;
      const large = rules.shapes[family].large_text;
      const drawn = []; // the faces drawn so far: { rect, ground, colour, why }
      const walk = (e, ox, oy, off, win) => {
        const [bx, by, bw, bh] = e.box ?? [0, 0, 0, 0];
        const rect = { x: ox + bx, y: oy + by, w: bw, h: bh };
        // The window of a list that scrolls: what lies outside it along the axis it cuts is not in sight.
        const cut = (r) => (win === null ? r : { x: Math.max(r.x, win.x0), y: Math.max(r.y, win.y0), w: Math.min(r.x + r.w, win.x1) - Math.max(r.x, win.x0), h: Math.min(r.y + r.h, win.y1) - Math.max(r.y, win.y0) });
        const state = typeof e.state === 'string' ? e.state : undefined;
        const isOff = off || e.off === true || (state !== undefined && offStates.includes(state));
        let own = null;
        if (typeof e.part === 'string') {
          const row = parts[e.part];
          const name = row?.states?.[state] ?? e.part;
          const fc = faces.get(name) ?? { colour: null, why: made.register.by_code[e.part] !== undefined ? 'a part the kit draws by code: no picture to read a face from' : 'no part of the kit: a stand-in of the binder' };
          own = { rect: cut(rect), ground: state !== undefined && name === e.part ? `${e.part} | ${state}` : name, colour: fc.colour, why: fc.why, kit: row !== undefined };
          drawn.push(own);
        } else if (typeof e.fill === 'string' && coloursOf(e.fill).length === 1 && !e.fill.includes('gradient')) {
          drawn.push({ rect: cut(rect), ground: `fill ${e.fill}`, colour: coloursOf(e.fill)[0], why: 'a plain fill of the layout', kit: false });
        }
        const styleRow = typeof e.style === 'string' ? st.styles[e.style] : undefined;
        if (styleRow !== undefined && (e.text_key !== undefined || e.text !== undefined)) {
          const treatment = isOff && state !== undefined && typeof st.states[state]?.label === 'string' ? st.states[state].label : styleRow.treatment;
          const t = st.treatments[treatment] ?? {};
          const inks = coloursOf(e.color ?? t.color ?? t.fill ?? '');
          const mx = rect.x + rect.w / 2, my = rect.y + rect.h / 2;
          const seen = win === null || (mx >= win.x0 && mx <= win.x1 && my >= win.y0 && my <= win.y1);
          let ground = own;
          let under = null; // the face under the word's own part: what an off control lets through
          for (let i = drawn.length - 1; (ground === null || under === null) && i >= 0; i -= 1) {
            if (drawn[i] === own) continue;
            const r = drawn[i].rect;
            if (!(mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h)) continue;
            if (ground === null) ground = drawn[i];
            else if (under === null) under = drawn[i];
            if (own === null) break;
          }
          const rule = isOff ? 'disabled' : typeof e.size === 'number' && e.size >= large ? 'large' : 'normal';
          const measured = seen && ground?.colour && inks.length > 0;
          words.push({
            screen, file: f, family, name: e.name ?? '', style: e.style, treatment, seen,
            ink: inks.length ? hex(inks[0]) : null,
            ground: seen ? ground?.ground ?? null : null, kit: seen ? ground?.kit ?? false : false, face: seen && ground?.colour ? hex(ground.colour) : null,
            ratio: measured ? ratio(inks[0], ground.colour) : null,
            least: measured ? Math.min(...inks.map((c) => ratio(c, ground.colour))) : null,
            floor: rules.contrast[rule], rule,
            own: own !== null, under: seen && own !== null && under?.colour ? { ground: under.ground, face: hex(under.colour) } : null,
            why: !seen ? 'out of sight: outside the window of a list that scrolls' : ground === null ? 'no part and no plain fill under it (the field, or a picture of the scene)' : ground.colour === null ? ground.why : inks.length === 0 ? 'its treatment names no opaque colour' : ground.why,
          });
        }
        let inner = win;
        if (typeof e.clip === 'string') {
          const w0 = win ?? { x0: -Infinity, y0: -Infinity, x1: Infinity, y1: Infinity };
          inner = { ...w0 };
          if (e.clip !== 'y') { inner.x0 = Math.max(w0.x0, rect.x); inner.x1 = Math.min(w0.x1, rect.x + rect.w); }
          if (e.clip !== 'x') { inner.y0 = Math.max(w0.y0, rect.y); inner.y1 = Math.min(w0.y1, rect.y + rect.h); }
        }
        for (const c of e.children ?? []) walk(c, rect.x, rect.y, isOff, inner);
      };
      for (const e of layout.elements ?? []) walk(e, 0, 0, false, null);
    }
  }
  return { words, floors: rules.contrast };
}

/** One row a pair: a ground, a treatment and a floor's name, with the least ratio of its words, how many they are and where the least stands. */
export function pairsOf(words) {
  const pairs = new Map();
  for (const w of words) {
    const key = [w.screen, w.ground ?? '(none)', w.treatment, w.rule].join(' | ');
    const p = pairs.get(key) ?? { screen: w.screen, ground: w.ground, kit: w.kit, treatment: w.treatment, styles: [], rule: w.rule, floor: w.floor, ink: w.ink, face: w.face, ratio: null, least: null, words: 0, at: null, why: w.why };
    p.words += 1;
    if (!p.styles.includes(w.style)) p.styles.push(w.style);
    if (w.ratio !== null && (p.ratio === null || w.ratio < p.ratio)) { p.ratio = w.ratio; p.ink = w.ink; p.face = w.face; p.at = `${w.file}: ${w.name}`; }
    if (w.least !== null && (p.least === null || w.least < p.least)) p.least = w.least;
    pairs.set(key, p);
  }
  return [...pairs.values()].sort((a, b) => (a.screen < b.screen ? -1 : a.screen > b.screen ? 1 : (a.ratio ?? Infinity) - (b.ratio ?? Infinity)));
}

/** The share of its alpha the composer leaves a control a binder turned off, read from its own line; null when the line is not found there. */
export function offShare(root = ROOT) {
  const m = OFF_LINE.exec(readFileSync(join(root, COMPOSER), 'utf8'));
  const by = m ? Number(m[1]) : NaN;
  return Number.isFinite(by) && by > 0 ? 1 / by : null;
}

/** One colour laid at a share of its alpha over another, channel by channel (a canvas's source-over). */
const over = (top, under, share) => top.map((v, i) => v * share + under[i] * (1 - share));

/**
 * Every word in sight that lies on its own part, as it would stand were its control turned off: one row a
 * screen, ground, treatment and face under the ground. `ratio` is null when nothing of the kit lies under the part.
 */
export function offOf(words, share, floor) {
  const rows = new Map();
  for (const w of words) {
    if (!w.seen || !w.own || w.ratio === null) continue;
    const key = [w.screen, w.ground, w.treatment, w.under?.face ?? '(none)'].join(' | ');
    const row = rows.get(key) ?? { screen: w.screen, ground: w.ground, treatment: w.treatment, under: w.under?.ground ?? null, live: w.ratio, ink: null, face: null, ratio: null, floor, words: 0, at: `${w.file}: ${w.name}` };
    row.words += 1;
    if (w.under !== null && share !== null && row.ratio === null) {
      const plate = over(coloursOf(w.face)[0], coloursOf(w.under.face)[0], share);
      const ink = over(coloursOf(w.ink)[0], plate, share);
      Object.assign(row, { ink: hex(ink), face: hex(plate), ratio: ratio(ink, plate) });
    }
    rows.set(key, row);
  }
  return [...rows.values()].sort((a, b) => (a.screen < b.screen ? -1 : a.screen > b.screen ? 1 : (a.ratio ?? Infinity) - (b.ratio ?? Infinity)));
}

/** The kit's own off form: the ink of the label the styles give an off state, on the kit's plate of a control that is off. */
export function kitOff(root = ROOT, made = build(root)) {
  const st = readJson(join(root, STYLES));
  const rules = readJson(join(root, RULES));
  const treatment = st.states[OFF_STATE]?.label;
  const t = st.treatments[treatment] ?? {};
  const [ink] = coloursOf(t.color ?? t.fill ?? '');
  const face = facesOf(made).get(OFF_PART)?.colour ?? null;
  return { part: OFF_PART, treatment, ink: ink ? hex(ink) : null, face: face ? hex(face) : null, ratio: ink && face ? ratio(ink, face) : null, floor: rules.contrast.disabled };
}

/** The record of the dead plates' measure, under assets-src/ui-kit/: written by `--dead --write`, never by hand. */
export const DEAD = 'dead.json';
/** The screens' test whose measure this is. */
const DEAD_RULE = 'tests/ui/compose-dead.test.ts';

/**
 * The ink against a plate's middle row of pixels between its caps, every pixel that is whole (the screens' own
 * measure of a dead plate). `middle` is the middle one of the ratios in order.
 * @param {{ width: number, height: number, data: Uint8Array }} img
 * @param {[number, number]} caps the plate's caps, left and right, in pixels
 * @param {number[]} ink
 * @returns {{ row: number, pixels: number, least: number | null, middle: number | null, most: number | null }}
 */
export function deadRow(img, caps, ink) {
  const y = Math.floor(img.height / 2);
  const seen = [];
  for (let x = caps[0]; x < img.width - caps[1]; x += 1) {
    const i = (y * img.width + x) * 4;
    if (img.data[i + 3] === BYTE) seen.push(ratio(ink, [img.data[i], img.data[i + 1], img.data[i + 2]]));
  }
  seen.sort((a, b) => a - b);
  const at = (n) => (seen.length ? seen[n] : null);
  return { row: y, pixels: seen.length, least: at(0), middle: at(seen.length >> 1), most: at(seen.length - 1) };
}

/**
 * Every plate of the register painted in the off state already, measured: the dead label's ink on its middle row.
 * @returns {{ state: string, treatment: string, ink: string | null, floor: number, rule: string, rows: Record<string, object>, not_measured: { part: string, why: string }[] }}
 */
export function deadPlates(root = ROOT, made = build(root)) {
  const st = readJson(join(root, STYLES));
  const rules = readJson(join(root, RULES));
  const treatment = st.states[OFF_STATE]?.label;
  const t = st.treatments[treatment] ?? {};
  const [ink] = coloursOf(t.color ?? t.fill ?? '');
  // `painted_as` stands in the record's row (assets-src/ui-kit/kit.json); the register's row of a picture does not carry it.
  const kit = readJson(join(root, SRC, 'kit.json')).rows;
  const rows = {};
  const not = [];
  for (const [part, row] of Object.entries(made.register.parts).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    if (kit[part]?.painted_as !== OFF_STATE) continue;
    const bytes = made.files.get(row.file);
    const head = { file: row.file, sha256: createHash('sha256').update(bytes).digest('hex'), size: row.size, caps: row.caps ?? [0, 0] };
    const img = ink ? pixels(Buffer.from(bytes), row.file) : null;
    rows[part] = img === null ? { ...head, least: null, why: ink ? 'a WebP, and python3 with Pillow is not on this machine' : `the styles give the state ${OFF_STATE} no label's ink` } : { ...head, ...deadRow(img, head.caps, ink) };
  }
  for (const [part, row] of Object.entries(made.register.by_code).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    if (row.painted_as === OFF_STATE) not.push({ part, why: `drawn by code (${row.kind}): no picture; its face is laid at a share of its alpha over what stands under it, so its ground is the screen's, not the kit's` });
  }
  return { state: OFF_STATE, treatment, ink: ink ? hex(ink) : null, floor: rules.contrast.disabled, rule: DEAD_RULE, rows, not_measured: not };
}

/**
 * What is wrong between the record and the tree as it stands: a plate with no row or a row with no plate, a row
 * of other bytes, another ink or floor, a least ratio under the floor, a live measure that is not the record's.
 * A plate that cannot be read here (`least` null in `live`) is held by the record's sha256 alone.
 * @param {ReturnType<typeof deadPlates>} live
 * @param {any} record
 */
export function deadFaults(live, record) {
  const faults = [];
  const near = (a, b) => Math.abs(a - b) < 1 / 100; // two ratios told apart at the second place, as they are printed
  if (record === null || typeof record !== 'object' || typeof record.rows !== 'object') return [`${SRC}/${DEAD} is not there or holds no rows (node pipeline/art/ui_kit.contrast.mjs --dead --write)`];
  if (Object.keys(live.rows).length === 0) faults.push(`no plate of the register is painted as ${live.state}: nothing is measured`);
  if (record.ink !== live.ink) faults.push(`the dead label's ink is ${live.ink}, and the record was measured with ${record.ink}`);
  if (record.floor !== live.floor) faults.push(`contrast.disabled is ${live.floor}, and the record holds ${record.floor}`);
  for (const part of Object.keys(record.rows)) if (!live.rows[part]) faults.push(`${part}: a row of the record, and no plate of the register painted as ${live.state}`);
  for (const [part, now] of Object.entries(live.rows)) {
    const held = record.rows[part];
    if (!held) { faults.push(`${part}: a plate painted as ${live.state} with no row of the record`); continue; }
    if (held.sha256 !== now.sha256) { faults.push(`${part}: ${now.file} is not the file the record measured (sha256)`); continue; }
    if (held.caps?.[0] !== now.caps[0] || held.caps?.[1] !== now.caps[1]) faults.push(`${part}: the caps are ${now.caps}, and the record measured between ${held.caps}`);
    if (typeof held.least !== 'number' || !(held.pixels > 0)) { faults.push(`${part}: the record holds no measure`); continue; }
    if (held.least < live.floor) faults.push(`${part}: the dead ink reads ${held.least.toFixed(2)} to 1 at the least on its plate, under contrast.disabled ${live.floor}`);
    if (now.least !== null && (now.pixels !== held.pixels || !near(now.least, held.least) || !near(now.middle, held.middle) || !near(now.most, held.most))) faults.push(`${part}: measured here ${now.pixels} pixels, ${now.least.toFixed(2)}, ${now.middle.toFixed(2)}, ${now.most.toFixed(2)}; the record holds ${held.pixels}, ${held.least.toFixed(2)}, ${held.middle.toFixed(2)}, ${held.most.toFixed(2)}`);
  }
  return faults;
}

function dead(argv) {
  const live = deadPlates();
  const path = join(ROOT, SRC, DEAD);
  const two = (n) => n.toFixed(2);
  for (const [part, r] of Object.entries(live.rows)) console.log(`ui kit dead plate: ${part} (${r.file}): ${r.least === null ? `not measured: ${r.why}` : `${live.treatment} ${live.ink} on its middle row, ${r.pixels} pixels: least ${two(r.least)}, middle ${two(r.middle)}, most ${two(r.most)} to 1 ${r.least >= live.floor ? 'PASS' : 'MISS'}`} (disabled ${live.floor})`);
  for (const n of live.not_measured) console.log(`ui kit dead plate: ${n.part}: not measured: ${n.why}`);
  if (argv.includes('--write')) {
    const unread = Object.entries(live.rows).filter(([, r]) => r.least === null);
    if (unread.length) { console.log(`ui kit dead plates: not written: ${unread.map(([p]) => p).join(', ')} not measured`); process.exitCode = 1; return; }
    const note = `Written by \`node pipeline/art/ui_kit.contrast.mjs --dead --write\`; never by hand. Every plate of the register painted in the off state already (\`painted_as\`), and the dead label's ink on it by the screens' own measure (${DEAD_RULE}): the plate's middle row of pixels (\`row\`) between its caps, every whole pixel, the WCAG ratio of the ink against each; least, middle and most. The ink is styles.json's treatment of \`states.${OFF_STATE}.label\`, the floor rules.json's \`contrast.disabled\`. The sha256 is the shipped file's: tests/world/kit/ui_kit.dead.test.ts holds the record to the files as they stand.`;
    writeFileSync(path, `${JSON.stringify({ note, ...live }, null, 2)}\n`);
  }
  const faults = deadFaults(live, existsSync(path) ? readJson(path) : null);
  for (const f of faults) console.log(`ui kit dead plates: FAULT ${f}`);
  console.log(`ui kit dead plates: ${Object.keys(live.rows).length} plates painted as ${live.state}, ${Object.values(live.rows).filter((r) => r.least !== null).length} measured here, ${live.not_measured.length} by code not measured; ${faults.length} faults against ${SRC}/${DEAD}`);
  if (faults.length) process.exitCode = 1;
}

function main(argv) {
  if (argv.includes('--dead')) { dead(argv); return; }
  const screens = argv.filter((a) => !a.startsWith('--'));
  const { words: all, floors } = wordsOf(ROOT, screens.length ? screens : SCREENS);
  const words = all.filter((w) => w.seen);
  const two = (n) => n.toFixed(2);
  if (argv.includes('--off')) {
    const share = offShare();
    const rows = offOf(words, share, floors.disabled);
    for (const r of rows) console.log(`${r.ratio === null ? 'not reckoned' : `${two(r.ratio)} to 1 ${r.ratio >= r.floor ? 'PASS' : 'MISS'}`} (disabled ${r.floor})  ${r.screen}: ${r.treatment} on ${r.ground} over ${r.under ?? 'nothing of the kit'}: ${r.ink ?? '-'} on ${r.face ?? '-'}; live ${two(r.live)}  [${r.words} words; first at ${r.at}]`);
    const k = kitOff();
    console.log(`ui kit contrast, the kit's own off form: ${k.treatment} ${k.ink} on ${k.part} ${k.face}: ${k.ratio === null ? 'not measured' : `${two(k.ratio)} to 1 ${k.ratio >= k.floor ? 'PASS' : 'MISS'}`} (disabled ${k.floor})`);
    const got = rows.filter((r) => r.ratio !== null);
    console.log(`ui kit contrast, off: ${share === null ? `the composer's line is not found in ${COMPOSER}: nothing reckoned` : `the composer leaves an off control ${share} of its alpha (${COMPOSER})`}; ${rows.length} pairs of a word on its own part, ${got.length} reckoned, ${got.filter((r) => r.ratio < r.floor).length} under the floor of ${floors.disabled} were they turned off (no fault of this script's: which control a binder turns off is the binder's)`);
    return;
  }
  const line = (p) => `${p.ratio === null ? 'not measured' : `${two(p.ratio)} to 1 ${p.ratio >= p.floor ? 'PASS' : 'MISS'}${two(p.least) !== two(p.ratio) ? ` (least stop ${two(p.least)})` : ''}`} (${p.rule} ${p.floor})  ${p.screen}: ${p.treatment} ${p.ink ?? '-'} on ${p.ground ?? 'no part'} ${p.face ?? '-'}`;
  if (argv.includes('--words')) for (const w of words) console.log(`${line(w)}  ${w.file}: ${w.name}`);
  else for (const p of pairsOf(words)) console.log(`${line(p)}  [${p.words} words; styles ${p.styles.join(', ')}${p.at ? `; least at ${p.at}` : `; ${p.why}`}]`);
  const measured = words.filter((w) => w.ratio !== null);
  const miss = measured.filter((w) => w.ratio < w.floor);
  console.log(`ui kit contrast: ${words.length} words in sight (${all.length - words.length} more out of sight in a list that scrolls), ${measured.length} measured, ${miss.length} under their floor, ${words.length - measured.length} not measured; floors normal ${floors.normal}, large ${floors.large}, disabled ${floors.disabled} (${RULES})`);
  if (miss.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
