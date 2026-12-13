// KIT 53: THE MEASURE OF A WORD IN ITS BOX, on the painted still.
//
// The lead's rule of Dec 6, 2026, 1:50 AM MT: "a word alone on a label plate stands in the middle of the plate's
// PAINTED FACE: up and down the capitals' and figures' height middle on the face's middle within 2 px; across the
// ink ends equally far from the face's painted ends or the nearest painted thing within 2 px ... No ink on a
// border ... a head word stands on the middle of what it crowns ... Measured on the PAINTED still". His word of
// 2:05 AM MT: each row of the kit's table is a test that "asserts the measure it will hold (the middle within
// 2 px, the air from the painted ends)". The readers judge a cure by the two grounds of a word (the sixth reader,
// 2:42 AM MT: "A PLATE HAS MOVED when |T - B| <= 2 ... or |L - R| <= 2 on the same still"): that is the figure
// held here, the stricter of the two readings.
//
// HOW IT MEASURES, as the floor's readers do ("ink by colour threshold; gap = pixels of the box's own ground from
// the ink to the first other thing"). Two stills of one moment are read, drawn by tests/world/kit/stills.mjs: the
// moment as the game paints it, and the same with no word on it (--wordless). THE INK of a word is where the two
// differ by more than INK levels of 255 inside the word's box of the layout (with SEARCH px about it), and of
// those px the letters' own: the lighter than the ground or the darker, whichever are more (so a letter's shade
// and its outline are no ink, as a reader's threshold leaves them out). THE FACE is walked on the wordless
// still: from the ink's middle row up and down each column of the ink, and from the ink's two ends left and right
// along each row, while the paint stays the ground's: a walk ends where the paint steps by more than STEP levels
// against the mean of the WINDOW px behind it (a rim, a stud, a seal, a point). Up and down the face's end is the
// middle reach of the columns (the median: a rim is straight); across it is the median of the ink's rows (the
// readers' gap, said beside), and the rule's own is the LEAST reach over the rows of the face's own height: "the
// nearest painted thing", a stud at the face's middle or at its corners, the root of a point (no letter of any
// height may stand over it).
//
// No size of the game is typed: a word's box is read from the carried layout, the scale from the still's width
// over the layout's ground, the air from the register's row (`face_air`).
//
//   node tests/world/kit/lay_measure.mjs --from <dir> [--text 125,150] [--lay <the stills tool's trial file>]
// prints every row's cells measured on stills already drawn into <dir>/words and <dir>/bare (stills.mjs --out).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { seatGrows } from '../../../pipeline/art/ui_kit.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
/** The windows of the stills tool and the family of layouts each is drawn from. */
export const FAMILY = { wide: 'computer', ipad: 'ipad', phoneUpright: 'upright_phone', phoneSideways: 'sideways_phone' };
export const WINDOWS = Object.keys(FAMILY);
/** The rule's own figure, as the readers judge it (the sixth reader, Dec 6, 2026, 2:42 AM MT: "A PLATE HAS MOVED
 * when |T - B| <= 2 ... or |L - R| <= 2"): the two grounds of a word are alike within this many px of the still,
 * and a head's middle stands within as many of the middle of what it crowns. */
export const WITHIN_PX = 2;
/** A NAME WITH NO TAIL, HELD BY ITS MIDDLE (row (w); KIT 157): the lead's rule of Dec 6, 2026, 1:50 AM MT in its
 * own words, "the capitals' and figures' height middle on the face's middle within 2 px", by his YES of Dec 11,
 * 2026, 3:39 AM MT to the kit builder's question on KIT 155 ("the clause is turned to the words of my order of
 * Dec 6"). The middles stand half as far apart as the two clear heights differ (as tests/world/kit/
 * ui_kit.lot_O1794.test.ts reckons its rows): a middle WITHIN_PX px off the face's middle leaves the rows clear
 * over the capital and the rows clear under the letters twice as many rows apart. Until KIT 157 the clause asked
 * the two clear heights alike within WITHIN_PX rows, which is the middle within half of that. */
export const MIDDLE_APART = 2 * WITHIN_PX;
/** Levels of 255 by which the worded still differs from the wordless one where a letter stands. */
const INK = 24;
/** Px about a word's box of the layout in which its ink is looked for. */
const SEARCH = 6;
/** Levels of 255: a rim, a stud or a point against the ground behind a walk; and the px of ground behind it. */
const STEP = 40;
const WINDOW = 12;
/** Px each side of a walk whose mean is walked. */
const SMOOTH = 2;
/** The share of a face's rows a painted thing must stand on to end the face's room (a stud does; a dent of hammered gold does not). */
const RUN_SHARE = 0.12;
const BYTES = 4;
/** Levels of 255: a row is of the lit flat face where its light is within this many of the face's own (the lead's
 * rule of Dec 6, 2026, 6:41 AM MT: "a row counts as the lit flat face when its light is within 4 of the face's own"). */
const FACE_LIT = 4;
/** Rows of the lit flat face that stay clear under a tail (the same mail: "would leave 2 clear rows of the face under it")
 * and, by the lead's ruling of 7:21 AM MT the same day, over the capital as well ("no fewer than 2 clear rows of the
 * face over the capital AS WELL AS under the tail, in every window and at Text 100 and 150"): one figure for both. */
export const TAIL_CLEAR = 2;
/** A line HANGS A TAIL where its ink reaches under the row its letters stand on by this share, or more, of the
 * least tail the type's own table tells for a capital as high (src/ui/face-ink.json `tails` over `caps`, read,
 * never typed): a round letter's foot dips a row or two under the line, a tail a quarter of an em. */
const TAIL_SEEN = 0.5;
/** The shares of the fullest row's ink that a row of the capitals' top and a row of the baseline hold (the sixth reader's). */
const CAP_SHARE = 0.08;
const BASE_SHARE = 0.35;

const layoutPath = (screen, moment, window, text) => join(ROOT, 'src', 'ui', 'layouts', screen, `${moment}_${FAMILY[window]}${text ? `_t${text}` : ''}.json`);
const stillPath = (dir, kind, screen, moment, window, text) => join(dir, kind, screen, `${moment}_${window}${text ? `_t${text}` : ''}.png`);

/** A TRIAL'S ELEMENTS (the stills tool's `--lay` file: a layout's name to its elements), read in the place of the
 * carried layout's where the stills were drawn from them (`--lay <file>` of this script): a tool's trial, never a
 * moment of the game, and never set by a test of npm test. */
let TRIAL = null;
export const tryLay = (map) => { TRIAL = map; };

/** THE COMPOSER'S PASS OVER A CARRIED LAYOUT (the third screens' helper, by the kit builder's lend of Dec 12, 2026,
 * 8:09:22 PM MT; rows (p) and (q)). Where the game lays a piece of a carried file anew at its composer (the file
 * stays the carry's; src/ui/one-middle.ts moves the Level up title across), the box a word's ink is looked for in
 * is the box the composer lays, not the file's: before, a piece moved across was looked for where it had stood.
 * A pure function of the carried file, file in, file out, handed in by the test for the rows it names; null (as
 * it stands unless a test sets it): the file is read byte for byte as carried. IT MOVES THE BOX THE SEARCH STARTS
 * FROM AND NOTHING ELSE: the ink is found on the painted still or the cell throws (`read`, "no ink"), and a
 * piece the game did not move is then read off its place, a fault. Never laid over a tool's trial. */
let COMPOSED = null;
export const layAsComposed = (pass) => { COMPOSED = pass; };

/** Every element of a carried layout with its box in px of a still `width` px wide (a child's box is in its parent's). */
export function elementsOf(screen, moment, window, text, width) {
  const tried = TRIAL?.[`${moment}_${FAMILY[window]}${text ? `_t${text}` : ''}`];
  const carried = tried ? { elements: tried } : JSON.parse(readFileSync(layoutPath(screen, moment, window, text), 'utf8'));
  const lay = tried || COMPOSED === null ? carried : COMPOSED(carried);
  const k = width / lay.elements[0].box[2];
  const out = [];
  const walk = (list, ox, oy) => {
    for (const e of list) {
      const b = e.box ?? [0, 0, 0, 0];
      const x = ox + b[0], y = oy + b[1];
      out.push({ ...e, px: [x * k, y * k, (x + b[2]) * k, (y + b[3]) * k] });
      walk(e.children ?? [], x, y);
    }
  };
  walk(lay.elements, 0, 0);
  return out;
}

export function stillOf(dir, kind, screen, moment, window, text) {
  const path = stillPath(dir, kind, screen, moment, window, text);
  if (!existsSync(path)) throw new Error(`the still ${path} is not drawn`);
  return decodePng(readFileSync(path), path);
}

const at = (img, x, y) => { const i = (y * img.width + x) * BYTES; return [img.data[i], img.data[i + 1], img.data[i + 2]]; };
const light = (c) => c[0] + c[1] + c[2];
const apart = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length === 0 ? NaN : s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };

/**
 * The ink of a word: the box [x0, y0, x1, y1] (whole px, both ends counted) of the letters' own px inside `rect`,
 * with `cap` and `base`, the rows of the capitals' top and of the baseline as the sixth reader takes them (his
 * rule of Dec 6, 2026, 2:42 AM MT: "cap top = first row holding at least 8% of the fullest row's ink; baseline =
 * last row holding at least 35% of it (tails hang and are not counted)"); null where the two stills are one.
 */
export function inkOf(worded, bare, rect) {
  const x0 = Math.max(0, Math.floor(rect[0] - SEARCH)), y0 = Math.max(0, Math.floor(rect[1] - SEARCH));
  const x1 = Math.min(worded.width - 1, Math.ceil(rect[2] + SEARCH)), y1 = Math.min(worded.height - 1, Math.ceil(rect[3] + SEARCH));
  const boxes = { lighter: null, darker: null };
  const counts = { lighter: 0, darker: 0 };
  const rows = { lighter: new Map(), darker: new Map() };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const w = at(worded, x, y), b = at(bare, x, y);
    if (apart(w, b) <= INK) continue;
    const which = light(w) > light(b) ? 'lighter' : 'darker';
    counts[which]++;
    rows[which].set(y, (rows[which].get(y) ?? 0) + 1);
    const box = boxes[which] ?? (boxes[which] = [x, y, x, y]);
    if (x < box[0]) box[0] = x; if (x > box[2]) box[2] = x; if (y < box[1]) box[1] = y; if (y > box[3]) box[3] = y;
  }
  const which = counts.lighter >= counts.darker ? 'lighter' : 'darker';
  const box = boxes[which];
  if (!box) return null;
  const fullest = Math.max(...rows[which].values());
  const held = (share) => [...rows[which]].filter(([, n]) => n >= fullest * share).map(([y]) => y);
  box.cap = Math.min(...held(CAP_SHARE));
  box.base = Math.max(...held(BASE_SHARE));
  box.rows = rows[which];
  return box;
}

/**
 * The lines of a word's ink, top to bottom: the runs of rows that hold a letter's px (`rows` of inkOf), each with
 * its `top` and `end`, its `cap` and `base` by the same two shares of its own fullest row, and `tail`, the rows
 * its ink hangs under the line its letters stand on. A name of one line is one run.
 */
export function linesOf(ink) {
  const ys = [...ink.rows.keys()].sort((a, b) => a - b);
  const runs = [];
  for (const y of ys) {
    const last = runs[runs.length - 1];
    if (last && y === last.end + 1) last.end = y; else runs.push({ top: y, end: y });
  }
  return runs.map((run) => {
    let fullest = 0;
    for (let y = run.top; y <= run.end; y++) fullest = Math.max(fullest, ink.rows.get(y));
    let cap = run.end, base = run.top;
    for (let y = run.top; y <= run.end; y++) {
      const n = ink.rows.get(y);
      if (n >= fullest * CAP_SHARE && y < cap) cap = y;
      if (n >= fullest * BASE_SHARE && y > base) base = y;
    }
    return { ...run, cap, base, tail: run.end - base, capital: base - cap + 1 };
  });
}

/** The paint at (x, y) as the mean of SMOOTH px across a walk along (dx, dy): the grain of leather and of hammered gold is no step. */
function across5(bare, x, y, dx, dy) {
  const sum = [0, 0, 0];
  let n = 0;
  for (let k = -SMOOTH; k <= SMOOTH; k++) {
    const px = x + (dy !== 0 ? k : 0), py = y + (dx !== 0 ? k : 0);
    if (px < 0 || py < 0 || px >= bare.width || py >= bare.height) continue;
    const p = at(bare, px, py);
    sum[0] += p[0]; sum[1] += p[1]; sum[2] += p[2]; n++;
  }
  return [sum[0] / n, sum[1] / n, sum[2] / n];
}

/** How many px the ground runs on the wordless still from (x, y) along (dx, dy) before a step of paint or the still's end. */
function reach(bare, x, y, dx, dy) {
  const behind = [across5(bare, x, y, dx, dy)];
  let n = 0;
  for (;;) {
    x += dx; y += dy;
    if (x < 0 || y < 0 || x >= bare.width || y >= bare.height) break;
    const from = behind.slice(-WINDOW);
    const mean = [0, 1, 2].map((c) => from.reduce((sum, p) => sum + p[c], 0) / from.length);
    const p = across5(bare, x, y, dx, dy);
    if (apart(p, mean) > STEP) break;
    behind.push(p);
    n++;
  }
  return n;
}

/**
 * Where the flat of a face ends right of (x, y) on the wordless still: the first px, back from the walk's step, that
 * is of the flat no more. The walk steps at a lit rim; a plate whose rim lies past a dark groove (the greyed button:
 * 4 px that fall from the flat's light to none) has its flat end where the groove begins. A px is of the flat where
 * its light is within FACE_LIT of the flat's own, the median of the ground walked.
 */
function flatEnd(bare, x, y) {
  const n = reach(bare, x, y, 1, 0);
  const walked = Array.from({ length: n }, (_, i) => across5(bare, x + 1 + i, y, 1, 0));
  const ground = [0, 1, 2].map((c) => median(walked.map((p) => p[c])));
  let end = x + n + 1;
  while (end - 1 > x && apart(across5(bare, end - 1, y, 1, 0), ground) > FACE_LIT) end--;
  return end;
}

/**
 * The face about a word's ink, walked on the wordless still: its four ends in px of the still, `least` the nearest
 * painted thing left and right over the rows of the face's own height, `across` the median over the ink's rows
 * (the readers' gap). `gaps` are the ground from the ink to each: [left, top, right, bottom] by `across`, and
 * `leastGaps` [left, right] by `least`. A gap up or down is under 0 where the ink stands over the face's end.
 */
export function faceOf(bare, ink) {
  const [x0, y0, x1, y1] = ink;
  const mid = Math.round((y0 + y1) / 2);
  const ups = [], downs = [];
  for (let x = x0; x <= x1; x++) { ups.push(reach(bare, x, mid, 0, -1)); downs.push(reach(bare, x, mid, 0, 1)); }
  const top = mid - median(ups), bottom = mid + median(downs);
  const lefts = new Map(), rights = new Map();
  for (let y = Math.ceil(top) + 1; y <= Math.floor(bottom) - 1; y++) { lefts.set(y, reach(bare, x0, y, -1, 0)); rights.set(y, reach(bare, x1, y, 1, 0)); }
  const inkRows = (m) => [...m].filter(([y]) => y >= y0 && y <= y1).map(([, v]) => v);
  // The least reach, each row taken as the median of itself and its neighbours over RUN_SHARE of the face's rows:
  // a dent of the grain ends no face, a stud and the root of a point do (the measure's own grain: about 1 px).
  const least = (m) => { const v = [...m.values()]; const half = Math.max(1, Math.round(v.length * RUN_SHARE / 2)); return Math.min(...v.map((_, i) => median(v.slice(Math.max(0, i - half), i + half + 1)))); };
  const across = [median(inkRows(lefts)), median(inkRows(rights))];
  return {
    top, bottom, height: bottom - top + 1,
    gaps: [across[0], (ink.cap ?? y0) - top, across[1], bottom - (ink.base ?? y1)],
    leastGaps: [least(lefts), least(rights)],
  };
}

/** The painted box of a wax seal inside its box of the layout: the px of the wordless still that are the wax's red. */
export function waxOf(bare, rect) {
  let box = null;
  for (let y = Math.max(0, Math.floor(rect[1])); y <= Math.min(bare.height - 1, Math.ceil(rect[3])); y++) for (let x = Math.max(0, Math.floor(rect[0])); x <= Math.min(bare.width - 1, Math.ceil(rect[2])); x++) {
    const [r, g, b] = at(bare, x, y);
    // Wax: red well over green and blue (the seal's own colour; no gold, no iron and no leather of the kit is so).
    if (!(r > 2 * g && r > 2 * b && r > STEP * 2)) continue;
    box ??= [x, y, x, y];
    if (x < box[0]) box[0] = x; if (x > box[2]) box[2] = x; if (y < box[1]) box[1] = y; if (y > box[3]) box[3] = y;
  }
  return box;
}

const round1 = (n) => Math.round(n * 10) / 10;
const named = (els, name) => { const e = els.find((el) => el.name === name); if (!e) throw new Error(`the layout holds no element named "${name}"`); return e; };
const register = () => JSON.parse(readFileSync(join(ROOT, 'public', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).parts;
/** The length of a cut list's soft end in the layout's unit, as the kit names it in the register (`list_fade.pt`; pipeline/art/ui_kit.mjs, LIST_FADE). */
const listFade = () => {
  const pt = JSON.parse(readFileSync(join(ROOT, 'public', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).list_fade?.pt;
  if (typeof pt !== 'number' || !(pt > 0)) throw new Error('the register names no length of a cut list\'s soft end (`list_fade.pt`)');
  return pt;
};

/** One cell read: the two stills, the layout's elements in px, and the ink and face of a named word. */
function read(dir, cell, text) {
  const [screen, moment] = cell.moment.split('/');
  const worded = stillOf(dir, `words${cell.variant ?? ''}`, screen, moment, cell.window, text);
  const bare = stillOf(dir, `bare${cell.variant ?? ''}`, screen, moment, cell.window, text);
  const els = elementsOf(screen, moment, cell.window, text, worded.width);
  const word = (name) => {
    const ink = inkOf(worded, bare, named(els, name).px);
    if (!ink) throw new Error(`${cell.moment} ${cell.window}: no ink of "${name}" is found (the two stills are one in its box)`);
    return { ink, face: faceOf(bare, ink) };
  };
  return { worded, bare, els, word };
}

/**
 * THE ROWS of the kit's table of Dec 6, 2026, 2:04 AM MT (the lead's letters), in the order the third screens
 * helper takes them (the lead's word of 2:05 AM MT). Each row: `cells`, the moments and windows it is measured
 * in, with the word's name in the carried layout; `measure(dir, cell, text)`, which gives `off`, the figure of
 * the rule in px (what must be at most WITHIN_PX, or at least 0 where `least` is true), and `says`.
 */
const across = (word) => (dir, cell, text) => {
  const { ink, face } = read(dir, cell, text).word(word(cell));
  const [l, r] = face.leastGaps;
  return { off: Math.abs(l - r), says: `ink x${ink[0]}..${ink[2]}, L${round1(l)} R${round1(r)} to the nearest painted thing (on the capitals' rows alone L${round1(face.gaps[0])} R${round1(face.gaps[2])}): L and R ${round1(Math.abs(l - r))} px apart, the word ${l > r ? 'right' : 'left'} of the room's middle` };
};
/**
 * Across, on a plate that ends in a point: the room is read ON THE CAPITALS' ROWS ALONE (the lead's ruling of Dec 6,
 * 2026, 3:23 AM MT, on the level plate: its room ends at the plate's edge over the capitals' rows, not at the root
 * of the point, which lies under and over them). The median reach over the ink's rows, the readers' gap.
 */
const acrossCapitals = (word) => (dir, cell, text) => {
  const { ink, face } = read(dir, cell, text).word(word(cell));
  const l = face.gaps[0], r = face.gaps[2];
  return { off: Math.abs(l - r), says: `ink x${ink[0]}..${ink[2]}, L${round1(l)} R${round1(r)} to the nearest painted thing on the capitals' rows (over the face's whole height L${round1(face.leastGaps[0])} R${round1(face.leastGaps[1])}): L and R ${round1(Math.abs(l - r))} px apart, the word ${l > r ? 'right' : 'left'} of the room's middle` };
};
const air = (word) => (dir, cell, text) => {
  const { ink, face } = read(dir, cell, text).word(word(cell));
  const share = register()[cell.part].face_air;
  const needs = face.height * share;
  const least = Math.min(...face.leastGaps);
  return { off: least - needs, least: true, says: `ink x${ink[0]}..${ink[2]}, L${round1(face.leastGaps[0])} R${round1(face.leastGaps[1])} to the nearest painted thing on a face ${round1(face.height)} px high: the air is ${share} of it, ${round1(needs)} px, and the nearer end stands ${round1(least)}` };
};
const upDown = (word) => (dir, cell, text) => {
  const { ink, face } = read(dir, cell, text).word(word(cell));
  const [, t, , b] = face.gaps;
  // Both hold only where no ink stands over the face's end AND T and B are alike: the worse of the two is the figure.
  const over = Math.max(0, -t, -b);
  return { off: Math.max(Math.abs(t - b), over > 0 ? over + WITHIN_PX : 0), says: `capitals y${ink.cap}..${ink.base}, face y${round1(face.top)}..${round1(face.bottom)}, T${round1(t)} B${round1(b)}: T and B ${round1(Math.abs(t - b))} px apart, the word ${t > b ? 'low' : 'high'}${over > 0 ? `, ${round1(over)} px of ink over the face's end` : ''}` };
};
const crowned = (word, by) => (dir, cell, text) => {
  const r = read(dir, cell, text);
  const { ink } = r.word(word(cell));
  let box;
  if (cell.crown.seal) box = waxOf(r.bare, named(r.els, cell.crown.seal).px);
  else box = r.word(cell.crown.word).ink;
  if (!box) throw new Error(`${cell.moment} ${cell.window}: what the head crowns ("${cell.crown.seal ?? cell.crown.word}") is not found painted`);
  const mine = (ink[0] + ink[2]) / 2, its = (box[0] + box[2]) / 2;
  return { off: Math.abs(mine - its), says: `head ink x${ink[0]}..${ink[2]} (middle ${round1(mine)}), the ${by(cell)} x${box[0]}..${box[2]} (middle ${round1(its)}): ${round1(Math.abs(mine - its))} px ${mine < its ? 'left' : 'right'} of it` };
};
/**
 * (r): A WORD WITH A TAIL STANDS WITHIN ITS PLATE'S LIT FLAT FACE (the lead's row of Dec 6, 2026, 6:41 AM MT, on the
 * gate clock's "Escaping": "the capitals stand on the lit face's first row and the ink fills the face, 0 clear
 * rows: no line of words cures it, the plate is too low for its words"). The lit flat face is read on the wordless
 * still under the word's own columns: the rows about the ink's middle whose light (the mean of the three channels
 * over those columns) is within FACE_LIT of the middle row's. The letters are the ink's box, its shadow left out
 * (`inkOf`): the figure is the lesser of the rows clear over the letters' top and of the rows clear under their
 * lowest row, each less TAIL_CLEAR, and holds at 0 or more (the lead's ruling of 7:21 AM MT: as many clear rows over
 * the capital as under the tail). It is asked in the four windows at Text 100 and again at the largest Text size the
 * carried layouts of the moment name (AT_TEXT).
 */
const tailRoom = (word) => (dir, cell, text) => {
  const r = read(dir, cell, text);
  const { ink } = r.word(word(cell));
  const rowLight = (y) => { let sum = 0; for (let x = ink[0]; x <= ink[2]; x++) sum += light(at(r.bare, x, y)); return sum / (ink[2] - ink[0] + 1) / 3; };
  const mid = Math.round((ink[1] + ink[3]) / 2), own = rowLight(mid);
  let top = mid, foot = mid;
  while (top > 0 && Math.abs(rowLight(top - 1) - own) <= FACE_LIT) top--;
  while (foot < r.bare.height - 1 && Math.abs(rowLight(foot + 1) - own) <= FACE_LIT) foot++;
  const over = ink[1] - top, under = foot - ink[3];
  return { off: Math.min(over, under) - TAIL_CLEAR, least: true, says: `letters y${ink[1]}..${ink[3]}, the lit flat face y${top}..${foot} (${foot - top + 1} rows): ${over < 0 ? `${-over} rows of the letters over the face's top` : `${over} rows clear over the capital`}, ${under < 0 ? `${-under} rows of a tail under the face's foot` : `${under} rows clear under the tail`}, ${TAIL_CLEAR} asked of each` };
};
/**
 * (u), (v), (w), (x): A PLATE IS HIGH ENOUGH FOR ITS WORD (the lead's rows of Dec 6, 2026, 8:38 and 8:40 AM MT, on the
 * readers' tables: "ten plates in all ... too short for their words ... the face grows, the word does not shrink").
 * What a plate must hold is the lead's rule of 6:41 AM MT, ONE PLATE, ONE LINE: "(iii) a word with no tail stands on
 * the same line as a word with one", with 2 clear rows of the lit flat face under the tail and, by 7:21 AM MT, over
 * the capital as well. So a word with no tail is given the ROOM of a tail: the greatest share a tail takes of its
 * line's capital among the cells of the row in the cell's own window, at the same Text size (`tails`: measured on
 * the stills, never typed; KIT 158: the deepest tail of the cell's own window, held on made stills by
 * tests/world/kit/ui_kit.lay_share.test.ts).
 * The capital is the first line's (`linesOf`), the tail the last line's. The face is read on the wordless still
 * under the word's own columns, about the middle row of the ink, as row (r) reads it; and its last row by the
 * lead's bound of 8:08 AM MT ("the last row whose light is within 4 levels of the face's light beside the word's
 * foot"): where the row the letters stand on lies on the face so read, the walk down goes on from that row by
 * that row's own light, and the walk up from the capital's first row by its own. A face that darkens to its foot by
 * degrees is one face: the letters' row is on it where the last row so read leads to it with no step of light. The figure is the lesser of the
 * rows clear over the capital and under the tail's room, each less TAIL_CLEAR, and holds at 0 or more.
 *
 * `byMiddle` (row (w), KIT 97; row (x), KIT 168): A NAME WITH NO TAIL IS HELD BY ITS MIDDLE ALONE (the lead's ruling of Dec 6, 2026,
 * 9:11 AM MT, over (iii) of 6:41 AM, as the composer's code says it, src/ui/strip-words.ts: "line (ii) binds a
 * plate only where the word carries a letter with a tail; capitals with no tail are held by the middle alone";
 * his order of 10:06 AM MT on "Greatsword" on the one large strip: "the lift comes only for a word that has a
 * tail"). So a line that hangs no tail (`hangs`: read on the still against the type's own table) is given no
 * tail's room: it holds where TAIL_CLEAR rows of the face are clear over its capital and as many under the row
 * its letters stand on, and the capitals' middle stands within WITHIN_PX px of the face's middle: the two clear
 * heights no more than MIDDLE_APART rows apart (the lead's rule of 1:50 AM MT: "the capitals' and figures' height
 * middle on the face's middle within 2 px"; KIT 157, above). ONE BASELINE IN A ROW (his ruling of 5:37 AM
 * MT: "a lift for a tail is the ROW's and not the word's"): a name with no tail that stands on the very row a
 * tailed name of the same still stands on is one of that row, and is asked a tail's room as that name is.
 * A name that hangs a tail is asked what it was asked before.
 *
 * WHAT A CELL TELLS BESIDE ITS FIGURE (KIT 155, row O1921): `short`, the rows the face is too low for its word
 * (0 or less: high enough); `by`, how it was held: 'room' (a tail's room asked under the letters) or 'middle' (a
 * name with no tail, alone on its row); `over` and `under`, the rows of the face clear over the capital and under
 * the tail's room (by 'middle': under the row the letters stand on). So a test can hold THE PLATE (high enough for
 * every name, every tail's room kept) apart from the place of a word with no tail on a plate that is high enough.
 */
const FACE_INK = JSON.parse(readFileSync(join(ROOT, 'src', 'ui', 'face-ink.json'), 'utf8')).weights;
/** The least tail of the type as a share of its capital's height, over every weight the table tells. */
const LEAST_TAIL = Math.min(...Object.values(FACE_INK).map((face) => Math.min(...Object.values(face.tails)) / face.caps));
const hangs = (run) => run.tail >= TAIL_SEEN * LEAST_TAIL * run.capital;
export const plateHolds = (word, cellsOf, byMiddle = false) => {
  const shares = new Map();
  const lines = (dir, cell, text) => {
    const r = read(dir, cell, text);
    const { ink } = r.word(word(cell));
    // The word's own lines: a run of rows that lies wholly outside the word's box of the layout is the edge of a
    // neighbour's letters caught in the SEARCH px about the box, and is no line of this word.
    const box = named(r.els, word(cell)).px;
    const own = linesOf(ink).filter((run) => run.end >= box[1] && run.top <= box[3]);
    if (own.length === 0) throw new Error(`${cell.moment} ${cell.window}: no line of "${word(cell)}" stands in its box of the layout`);
    return { r, ink, lines: own };
  };
  /** The greatest share a tail takes of its capital among the row's cells OF THE CELL'S OWN WINDOW at the Text size
   * of `text` (KIT 158): the letters of a window are drawn at that window's size, and the stills of a cell's own
   * window lie in the folder whenever the cell is measured (GROUPS, below), so the figure is one whatever else lies
   * there and whichever window is measured first. Until KIT 158 it was read among the cells of every window whose
   * stills lay in the folder and the first figure was kept: since KIT 144 that was the computer's, for all four. */
  const tails = (dir, cell, text) => {
    const key = `${dir}|${text}|${cell.window}`;
    if (!shares.has(key)) {
      shares.set(key, Math.max(0, ...cellsOf().filter((c) => (c.text ?? '') === text && c.window === cell.window).map((c) => {
        try { const last = lines(dir, c, text).lines.at(-1); return last.tail / last.capital; } catch { return 0; }
      })));
    }
    return shares.get(key);
  };
  return (dir, cell, text) => {
    const { r, ink, lines: runs } = lines(dir, cell, text);
    const first = runs[0], last = runs.at(-1);
    const rowLight = (y) => { let sum = 0; for (let x = ink[0]; x <= ink[2]; x++) sum += light(at(r.bare, x, y)); return sum / (ink[2] - ink[0] + 1) / 3; };
    const mid = Math.round((first.top + last.end) / 2), own = rowLight(mid);
    let top = mid, foot = mid;
    while (top > 0 && Math.abs(rowLight(top - 1) - own) <= FACE_LIT) top--;
    while (foot < r.bare.height - 1 && Math.abs(rowLight(foot + 1) - own) <= FACE_LIT) foot++;
    // The row the letters stand on is on the face as well where the face's last row so read leads to it without a
    // step: every row from that one down to it within FACE_LIT of that one's light (a face that darkens to its foot
    // by degrees is one face; the frame under it is a step).
    if (last.base > foot) { const edge = rowLight(foot); let y = foot; while (y < last.base && Math.abs(rowLight(y + 1) - edge) <= FACE_LIT) y++; if (y === last.base) foot = y; }
    if (last.base <= foot) { const beside = rowLight(last.base); foot = last.base; while (foot < r.bare.height - 1 && Math.abs(rowLight(foot + 1) - beside) <= FACE_LIT) foot++; }
    if (first.cap >= top) { const beside = rowLight(first.cap); top = first.cap; while (top > 0 && Math.abs(rowLight(top - 1) - beside) <= FACE_LIT) top--; }
    const over = first.cap - top;
    // ONE BASELINE IN A ROW (the lead's ruling of Dec 6, 2026, 5:37 AM MT): the names of the same still that stand
    // on this name's own row and hang a tail. Their tails, and this name's own, are the tail the row keeps clear
    // rows under: the ink that is there, not a share carried over from another window (until KIT 97 the room was the
    // greatest share of a tail among all the row's cells at the Text size, which asked a row more than the ink of some).
    const mates = !byMiddle ? [] : cellsOf().flatMap((other) => {
      if (other === cell || other.moment !== cell.moment || other.window !== cell.window || (other.text ?? '') !== (cell.text ?? '')) return [];
      try { const its = lines(dir, other, text).lines.at(-1); return hangs(its) && its.base === last.base ? [its.tail] : []; } catch { return []; }
    });
    if (byMiddle && !hangs(last)) {
      if (mates.length === 0) {
        const below = foot - last.base, apart = Math.abs(over - below);
        const short = 2 * TAIL_CLEAR - (over + below);
        const verdict = short > 0 ? `the face is ${short} row${short === 1 ? '' : 's'} too low for its word` : Math.min(over, below) < TAIL_CLEAR || apart > MIDDLE_APART ? 'the face is high enough and the word stands off its middle' : 'the plate holds its word';
        return { off: Math.min(over - TAIL_CLEAR, below - TAIL_CLEAR, MIDDLE_APART - apart), least: true, short, by: 'middle', over, under: below, says: `${runs.length} line${runs.length === 1 ? '' : 's'}; the capital from y${first.cap}, the letters stand on y${last.base}, no tail (${last.tail} row${last.tail === 1 ? '' : 's'} of a round foot): held by its middle; the lit flat face y${top}..${foot} (${foot - top + 1} rows): ${over < 0 ? `${-over} rows of the capital over the face's top` : `${over} rows clear over the capital`}, ${below < 0 ? `${-below} rows of the letters under the face's foot` : `${below} clear under the letters`}, ${apart} apart; ${TAIL_CLEAR} are asked of each and the middle within ${WITHIN_PX} px, no more than ${MIDDLE_APART} apart: ${verdict}` };
      }
    }
    const room = byMiddle ? Math.max(last.tail, ...mates) : Math.max(last.tail, Math.round(tails(dir, cell, text) * last.capital));
    const under = foot - (last.base + room);
    const short = 2 * TAIL_CLEAR - (over + under);
    const verdict = short > 0 ? `the face is ${short} row${short === 1 ? '' : 's'} too low for its word` : Math.min(over, under) < TAIL_CLEAR ? 'the face is high enough and the word stands off its line' : 'the plate holds its word';
    return { off: Math.min(over, under) - TAIL_CLEAR, least: true, short, by: 'room', over, under, says: `${runs.length} line${runs.length === 1 ? '' : 's'}; the capital from y${first.cap}, the letters stand on y${last.base}, a tail of ${last.tail} rows and a tail's room of ${room}; the lit flat face y${top}..${foot} (${foot - top + 1} rows): ${over < 0 ? `${-over} rows of the capital over the face's top` : `${over} rows clear over the capital`}, ${under < 0 ? `${-under} rows of a tail's room under the face's foot` : `${under} rows clear under a tail's room`}; ${TAIL_CLEAR} are asked of each: ${verdict}` };
  };
};
/**
 * (p): ONE PANEL, ONE MIDDLE (the lead's ruling of Dec 6, 2026, 2:47 AM MT: "the title stands on the window's
 * middle with or without the pill; the pill stands beside it (or under it) and moves nothing"). The title's ink
 * against the middle of the still, with the "1 of 3" pill beside the plate and without it.
 */
const onWindow = (word) => (dir, cell, text) => {
  const r = read(dir, cell, text);
  const { ink } = r.word(word(cell));
  const mine = (ink[0] + ink[2]) / 2, its = r.worded.width / 2;
  return { off: Math.abs(mine - its), says: `${cell.pill ? 'with' : 'without'} the pill: title ink x${ink[0]}..${ink[2]} (middle ${round1(mine)}), the window's middle ${round1(its)}: ${round1(Math.abs(mine - its))} px ${mine < its ? 'left' : 'right'} of it` };
};
/**
 * (n): A NAME ON ONE LINE STANDS ON THE MIDDLE OF ITS BOX (the first reader's row 44; the lead's word of Dec 6, 2026,
 * 3:23 AM MT: "ROW 44: yes, the one-line name on the box's middle, a red row in the next rev"). The carried layout
 * cuts the name's box for three lines and lays the word at its foot (`valign: bottom`), so a name of one line hangs
 * low beside the picture it names. The capitals' middle (the rows of `cap` and `base`) against the middle of the
 * element's own box, up and down. A name that takes more than one line is no cell of this row.
 */
const inBox = (word) => (dir, cell, text) => {
  const r = read(dir, cell, text);
  const { ink } = r.word(word(cell));
  const box = named(r.els, word(cell)).px;
  const mine = (ink.cap + ink.base) / 2, its = (box[1] + box[3]) / 2;
  return { off: Math.abs(mine - its), says: `capitals y${ink.cap}..${ink.base} (middle ${round1(mine)}), the name's box y${round1(box[1])}..${round1(box[3])} (middle ${round1(its)}): ${round1(Math.abs(mine - its))} px ${mine < its ? 'above' : 'under'} it` };
};
/**
 * (l): A LIST THAT IS CUT ENDS SOFTLY (the first reader's rows P24 and P25, the mapper's O1752; the lead's ruling of
 * Dec 6, 2026, 4:27 AM MT: "a rule of the painter, drawn by code as the dim layers are (the third helper's), the
 * kit gives the 24 by name in kit.json with the red row"). The kit paints nothing of it: it names the length and
 * holds this row. `cell.list` is the list the layout cuts (`clip`), `cell.cut` a painted thing its foot cuts
 * through. On the still as the game paints it, along the list's LAST row of px, the columns of the cut thing that
 * stand apart from the list's ground beside it (the mean of the SEARCH px left of the thing, SEARCH px off it, on
 * the same row) by more than INK levels are counted: a soft end leaves none standing, a hard cut leaves the
 * thing's rims. And the same count one soft end's length above (the named length times the still's scale), which
 * must be more than WITHIN_PX: a thing simply not painted is no soft end. Only the thing's place across and the
 * list's foot are read from the layout, so a list scrolled on is measured as one that is not. The foot alone: the
 * head of a list scrolled on is no cell yet.
 */
const softEnd = (dir, cell, text) => {
  const r = read(dir, cell, text);
  const list = named(r.els, cell.list), cut = named(r.els, cell.cut);
  const k = (list.px[2] - list.px[0]) / list.box[2];
  const length = Math.round(listFade() * k);
  const last = Math.ceil(list.px[3]) - 1;
  const x0 = Math.floor(cut.px[0]), x1 = Math.ceil(cut.px[2]);
  const stand = (y) => {
    const ground = [0, 0, 0];
    for (let x = x0 - 2 * SEARCH; x < x0 - SEARCH; x++) { const p = at(r.worded, x, y); ground[0] += p[0] / SEARCH; ground[1] += p[1] / SEARCH; ground[2] += p[2] / SEARCH; }
    let n = 0;
    for (let x = x0; x <= x1; x++) if (apart(at(r.worded, x, y), ground) > INK) n++;
    return n;
  };
  const [atFoot, above] = [stand(last), stand(last - length)];
  const painted = above > WITHIN_PX;
  return { off: painted ? atFoot : x1 - x0 + 1, says: `the list's last row y${last}, "${cell.cut}" x${x0}..${x1}: ${atFoot} px of it stand on that row against the ground beside it; ${length} px above (y${last - length}, the named ${listFade()} at this still's scale) ${above} px stand${painted ? '' : ': the thing is not painted, which is no soft end'}` };
};
/** (g): the seal of a head plate stands clear of a painted experience bar: its wax's top at or under the bar's foot, or no bar painted beside it. */
const clear = (dir, cell, text) => {
  const r = read(dir, cell, text);
  const wax = waxOf(r.bare, named(r.els, cell.seal).px);
  if (!wax) throw new Error(`${cell.moment} ${cell.window}: the seal "${cell.seal}" is not found painted`);
  const bar = named(r.els, cell.bar).px;
  // The bar is painted beside the seal where the still, half a seal left and right of the wax on the bar's middle row, is no ground of the screen's edge.
  const row = Math.round((bar[1] + bar[3]) / 2), half = Math.round((wax[2] - wax[0]) / 2);
  const edge = at(r.bare, wax[0] - half, Math.max(0, Math.floor(bar[1]) - 2));
  // KIT 110: the bar is paint where it stands off the ground by more than INK, the figure a letter is paint by, and
  // no longer by STEP, a rim's figure. The chest's own ground (the apps builder's show a015b1f7, src/ui/compose.ts
  // CHEST_GROUND) dims the ride under the chest's page and moves nothing: the bar's fill stood 36 levels off the
  // ground (MEASURED on that tree), under STEP, and the row read "not painted: clear" with 28 px of the seal still
  // on the bar: BLINDED, not cured (the second screens helper's find, Dec 7, 2026, 6:55 PM MT). The levels are said.
  const steps = [wax[0] - half, wax[2] + half].map((x) => apart(at(r.bare, x, row), edge));
  const painted = steps.some((step) => step > INK);
  const foot = Math.ceil(bar[3]);
  return { off: painted ? wax[1] - foot : 0, least: true, says: `seal's wax y${wax[1]}..${wax[3]}, the experience bar's box y${round1(bar[1])}..${round1(bar[3])}, ${steps.join(' and ')} levels off the ground left and right of the seal (paint over ${INK}), ${painted ? 'painted beside the seal' : 'not painted beside the seal'}: ${painted ? `${foot - wax[1]} px of the seal on the bar` : 'clear'}` };
};

/**
 * THE LEVEL'S FIGURE AT ANOTHER LENGTH (the lead's word of Dec 6, 2026, 2:23 AM MT: "a figure that changes during
 * play beside an icon fixed at its side ... the figure's middle stands on the middle of THE ROOM FROM THE ICON'S
 * END TO THE FACE'S INNER EDGE, to 2 px, whatever its length ... the level plate at one and at two figures"). The
 * carried moment says two figures; the stills tool's `--lay` draws the same elements with the level of a ride's
 * first minute, one figure, into the folders `words.level1` and `bare.level1`: the tool's trial, no moment of the game.
 */
export const LEVEL_ONE = { variant: '.level1', moment: 'hud/hud_wave', word: 'level', value: 'run_level', level: 1 };
export function levelOneLay() {
  const [screen, moment] = LEVEL_ONE.moment.split('/');
  const out = {};
  for (const window of WINDOWS) {
    const lay = JSON.parse(readFileSync(layoutPath(screen, moment, window, ''), 'utf8'));
    const set = (list) => list.map((e) => ({ ...e, ...(e.name === LEVEL_ONE.word ? { vars: { ...e.vars, [LEVEL_ONE.value]: LEVEL_ONE.level } } : {}), ...(e.children ? { children: set(e.children) } : {}) }));
    out[`${moment}_${FAMILY[window]}`] = set(lay.elements);
  }
  return out;
}

/**
 * THE GATE CLOCK'S WORD AT THE LARGEST TEXT SIZE (row r; the lead's ruling of Dec 6, 2026, 7:21 AM MT: "in every
 * window and at Text 100 and 150"). The size is not typed: it is the largest the carried layouts of the moment name
 * (their `_t<size>` files). The stills tool draws the moment with `--text <size>` into the folders `words.text` and
 * `bare.text`.
 */
const escaping = 'boss_bar/bar_runner_escaping';
const textMost = (at) => {
  const [screen, moment] = at.split('/');
  const sizes = readdirSync(join(ROOT, 'src', 'ui', 'layouts', screen)).map((f) => new RegExp(`^${moment}_.*_t(\\d+)\\.json$`).exec(f)?.[1]).filter(Boolean).map(Number);
  if (sizes.length === 0) throw new Error(`the carried layouts of ${at} name no Text size but the first`);
  return String(Math.max(...sizes));
};
export const AT_TEXT = { variant: '.text', moment: escaping, text: textMost(escaping) };

const four = (moment, more = {}) => WINDOWS.map((window) => ({ moment, window, ...more }));
/** A moment's four windows at Text 100 and again at the largest Text size (the stills of AT_TEXT's variant). */
const fourAtBoth = (moment, more = {}) => {
  if (textMost(moment) !== AT_TEXT.text) throw new Error(`the carried layouts of ${moment} name ${textMost(moment)} as their largest Text size, and the gate clock's ${AT_TEXT.text}`);
  return [...four(moment, more), ...four(moment, { ...more, variant: AT_TEXT.variant, text: AT_TEXT.text })];
};
/** The five moments that show a boss's name on its plate. The boss bar's carried layouts are one at every Text size
 * (it is not a thing that scales), so the row is asked at Text 100 alone. */
const BOSS_NAMES = ['bar_level_clear', 'bar_runner_escaping', 'bar_giant', 'bar_twin', 'bar_dread'].flatMap((moment) => four(`boss_bar/${moment}`));
/** The words on the pills under a boss's bar: three moments, the four windows (on the upright phone the layout
 * draws them on the plain dark pill, in the three other windows on the section's pill). None of the four words
 * hangs a tail, so each is given a tail's room, and the tail's share of its capital is measured on the chest's
 * names of the same window (the row's `cellsOf`; KIT 158), never typed. Like the boss's name, the pills are one at every Text size. */
const BOSS_PILLS = [['bar_level_clear', 'Level clear'], ['bar_twin', 'One health for both'], ['bar_lord_guarded', 'Guarded'], ['bar_lord_guarded', 'phase tag']].flatMap(([moment, name]) => four(`boss_bar/${moment}`, { name }));
const PALE_PILLS = ['Knight\'s Lance kind', 'Greatsword kind'].flatMap((name) => fourAtBoth('level_up/hand_standard', { name }));
/** The chest's name plates that stand upright on the still: the one card of the one-item chest and the middle card
 * of three in every window, and the first card of three on the two phones, where the three stand in rows (on the
 * computer and the iPad the two side cards of the fan are turned, and a turned plate is not read by rows). The
 * first card's name hangs a tail; the middle card's hangs none and is given a tail's room.
 * KIT 73: and the names of the Treasure summary and of the chest that overflows (the sixth reader's C25, P25 and
 * P26 on the landed main 7e5612b0: "the tail stands on the face's last row, 0 clear"), one with a tail and one
 * without in each: the same ribbon, upright in every window. Not where the carried layout lays the summary as
 * lines with no ribbon (the phone held sideways at the largest Text size: NO_RIBBON, read from the layouts). */
const UPRIGHT_ROWS = ['phoneUpright', 'phoneSideways'];
const ribboned = (cell) => elementsOf(...cell.moment.split('/'), cell.window, cell.text, 1).some((el) => el.name === cell.name);
const CHEST_NAMES = [
  ...fourAtBoth('chest/chest_peak_one', { name: 'Greatsword name' }),
  ...fourAtBoth('chest/chest_peak_three', { name: 'Greatsword name' }),
  ...fourAtBoth('chest/chest_peak_three', { name: 'Knight\'s Lance name' }).filter((cell) => UPRIGHT_ROWS.includes(cell.window)),
  ...['Knight\'s Lance name', 'Greatsword name'].flatMap((name) => fourAtBoth('chest/chest_summary_no_redraw', { name })).filter(ribboned),
  ...['Gilded Spurs name', 'Greatsword name'].flatMap((name) => fourAtBoth('chest/chest_overflow', { name })).filter(ribboned),
];
/**
 * (k): A SEATED WORD STANDS ON THE MIDDLE OF ITS ROOM AFTER THE RULE (the lead's order of Dec 8, 2026, 12:12 AM MT, on
 * the third screens helper's finding of 12:10 AM MT: "sideways phone, Main Menu, Text 100: the word LEVEL SELECT on
 * button.gold stands hard right in the room after the seat's rule, its last T on the upper right rivet"; and his
 * ruling of 12:16 AM MT: "the ink's middle on the middle of the room from the rule's gap to the face's painted end
 * within 2 px (2 px taken for a painted still), no ink on a rivet"). The cure is the painter's (src/ui/seat.ts, the
 * third screens helper's); this is the measure of the painted still.
 *
 * THE ROOM. Its start is the kit's own sum on the plate's box of the carried layout (the register's row that
 * carries a `seat`; pipeline/art/ui_kit.mjs, `seatGrows`): the rule's middle `rule_in` of the plate's grown height
 * from the plate's left end, half its `rule_thick` more, and the `gap`. That the rule IS PAINTED THERE is read on
 * the wordless still: the walk left from the ink must end on the rule's edge (`rule_edge_thick` about the same
 * middle, to WITHIN_PX), or the cell is not measured. Its end is read on the wordless still, never the plate's box:
 * A THING PAINTED ON THE FACE IN THE WORD'S ROWS (a rivet) where one stands and the room to it holds the word (the
 * lead's ruling of Dec 8, 2026, 1:54 AM MT, (b): "THE RIVET ENDS THE ROOM AT EVERY TEXT SIZE on a plate whose face
 * bears a picture in the rows of the word"), and else THE END OF THE FACE'S FLAT (`flatEnd`).
 *
 * KIT 117, THE MEND (the lead's yes of Dec 8, 2026, 4:01 AM MT). Until it this measure took three things wrongly, and
 * the third screens helper's cure did not hold by it for the measure's reasons, not the painter's (the red:
 * assets-src/ui-kit/red/KIT 117 row (k) ...): (1) ON GOLD THE ROOM WENT TO THE FACE'S END AND NOT TO THE RIVET. A
 * rivet is told from the plate's own shape as the helper's painter tells it: a row holds a painted thing where the
 * face ends further in than in a row above it AND in a row below it, by more than the rule's edge is thick, on a run
 * of RUN_SHARE of the face's rows or more. A cut corner narrows the face to its top or its foot and to nothing past
 * it: it ends no room. (2) THE GREYED FACE WAS READ 3.6 PX TOO WIDE: the walk steps at the plate's lit rim, which
 * lies past a dark groove 4 px broad; the flat ends where the groove begins (`flatEnd`). (3) AT TEXT 150 THE RULE
 * WAS NOT READ: the rule stands in the lower rows of the plate alone, and the word at that size stands mostly over
 * its top (20 of the 59 rows of the ink on the greyed plate), so the median of the ink's rows walks past it; the
 * nearest painted thing left of the ink over the face's rows finds it, and either reading is taken.
 * Lengths are of the still's px as a ruler lays them: a px k lies from k to k + 1, so an ink x0..x1 is x1 + 1 - x0 wide.
 *
 * THE FIGURE: the further of the word's ink and of the line's under it from the room's middle, across. NO INK ON A
 * RIVET: the nearest painted thing right of the room's middle over the rows of the face's own height (a rivet at
 * the face's corner) is walked from the room's middle, where no ink is, so that an ink that stands on it is seen:
 * the ground between the ink's right end and it must be more than nothing (the greyed plate paints no rivet: its
 * nearest painted thing is the bevel of its cut corner, and the same is asked of it). A word that the rule does not push (its
 * own middle in its box clears the room's start) is asked nothing by this row, and the cell is then not measured.
 */
const seatWords = () => {
  const row = Object.values(register()).find((part) => part.seat !== undefined);
  if (!row) throw new Error('the register holds no row with a `seat`');
  return row.seat;
};
const seated = (dir, cell, text) => {
  const r = read(dir, cell, text);
  const plate = named(r.els, cell.plate).px, box = named(r.els, cell.name).px;
  const seat = seatWords();
  const wide = plate[2] - plate[0], high = plate[3] - plate[1];
  const along = high * seatGrows(seat, wide, high);
  const ruleAt = plate[0] + seat.rule_in * along;
  const edgeHalf = (Math.max(seat.rule_edge_thick ?? 0, seat.rule_thick) * along) / 2;
  const from = ruleAt + (seat.rule_thick * along) / 2 + seat.gap * along;
  const { ink, face } = r.word(cell.name);
  const where = `${cell.moment} ${cell.window}`;
  // THE START: the rule's painted edge, by the median of the ink's rows or, where the rule stands in few of them, as
  // the nearest painted thing left of the ink over the face's rows.
  const onRule = (x) => x >= ruleAt - edgeHalf - WITHIN_PX && x <= ruleAt + edgeHalf + WITHIN_PX;
  const lefts = [ink[0] - face.gaps[0] - 1, ink[0] - face.leastGaps[0] - 1];
  const found = lefts.find(onRule);
  if (found === undefined) throw new Error(`${where}: the painted thing left of the ink is found at x${lefts[0]} by the median of the ink's rows and at x${lefts[1]} as the nearest over the face's rows, and the kit's row lays the rule's edge x${round1(ruleAt - edgeHalf)}..${round1(ruleAt + edgeHalf)}: the room's start is not read`);
  const inkWide = ink[2] + 1 - ink[0];
  if ((box[0] + box[2] - inkWide) / 2 >= from) throw new Error(`${where}: the word, ${inkWide} px wide, clears the rule on its own box's middle (it would start at x${round1((box[0] + box[2] - inkWide) / 2)}, the room at x${round1(from)}): the rule pushes nothing and this row asks nothing of it`);
  // THE END. The flat's end, the median over the ink's rows; then the face's reach right in each of its rows, walked
  // from the middle of the room to that end, and the rows a painted thing narrows.
  const flats = [];
  for (let y = ink[1]; y <= ink[3]; y++) flats.push(flatEnd(r.bare, ink[2], y));
  const flat = median(flats);
  const walkFrom = Math.round((from + flat) / 2);
  const rows = [];
  for (let y = Math.ceil(face.top) + 1; y <= Math.floor(face.bottom) - 1; y++) rows.push({ y, to: walkFrom + reach(r.bare, walkFrom, y, 1, 0) + 1 });
  const narrowedBy = 2 * edgeHalf;
  const narrowed = rows.map((row, i) => Math.min(Math.max(-Infinity, ...rows.slice(0, i).map((a) => a.to)), Math.max(-Infinity, ...rows.slice(i + 1).map((b) => b.to))) - row.to > narrowedBy);
  const runs = [];
  rows.forEach((row, i) => { if (!narrowed[i]) return; const last = runs[runs.length - 1]; if (last && last[last.length - 1].y === row.y - 1) last.push(row); else runs.push([row]); });
  const wordRows = [ink.cap ?? ink[1], ink.base ?? ink[3]];
  const rivetRows = runs.filter((run) => run.length >= RUN_SHARE * rows.length).flat().filter((row) => row.y >= wordRows[0] && row.y <= wordRows[1]);
  const rivet = rivetRows.length ? Math.min(...rivetRows.map((row) => row.to)) : undefined;
  const toRivet = rivet !== undefined && inkWide <= rivet - from;
  const end = toRivet ? rivet : flat;
  const middle = (from + end) / 2;
  const off = (x) => (x[0] + x[2] + 1) / 2 - middle;
  const under = r.word(cell.under).ink;
  // No ink on a rivet: the nearest painted thing, walked on the wordless still over the rows of the face's own height.
  const at0 = walkFrom;
  const thing = at0 + faceOf(r.bare, Object.assign([at0, ink[1], at0, ink[3]], { cap: ink.cap, base: ink.base })).leastGaps[1] + 1;
  const ground = thing - 1 - ink[2];
  const side = (d) => `${round1(Math.abs(d))} px ${d > 0 ? 'right' : 'left'} of it`;
  return {
    off: Math.max(Math.abs(off(ink)), Math.abs(off(under)), ground > 0 ? 0 : WITHIN_PX + 1 - ground),
    says: `the plate's box x${round1(plate[0])}..${round1(plate[2])}; the rule ends at x${round1(from - seat.gap * along)} by the kit's row (its painted edge is found at x${found}) and the gap is ${round1(seat.gap * along)} px: the room x${round1(from)}..${end}, ${toRivet ? `to the thing painted on the face in ${rivetRows.length} of the word's rows y${wordRows[0]}..${wordRows[1]} (a rivet; the face's flat ends at x${flat})` : rivet !== undefined ? `to the end of the face's flat (a thing is painted on the face in the word's rows from x${rivet}, and the room to it does not hold a word ${inkWide} px wide)` : `to the end of the face's flat (nothing is painted on the face in the word's rows y${wordRows[0]}..${wordRows[1]})`}, middle ${round1(middle)} (to the box's end the middle would be ${round1((from + plate[2]) / 2)}); the word's ink x${ink[0]}..${ink[2]}, middle ${round1((ink[0] + ink[2] + 1) / 2)}: ${side(off(ink))}; the line under it x${under[0]}..${under[2]}, middle ${round1((under[0] + under[2] + 1) / 2)}: ${side(off(under))}; the nearest painted thing right of x${walkFrom} over the face's height (a rivet, or the plate's cut corner where it has none) begins at x${thing}: ${ground > 0 ? `${ground} px of ground between the ink and it, no ink on it` : ground < 0 ? `${-ground} px of the ink's box stand on it` : 'the ink ends hard on it, no ground between'}`,
  };
};
/**
 * (y), KIT 135: THE FILL OF A FULL SLIDER REACHES ITS RIM (the kit builder's find of Dec 10, 2026, 10:06 AM MT, and
 * the lead's yes of 10:13 AM MT: "YES to your red row on the painted still as an expected fail over KIT 134"). On
 * the two phones, in Settings' Sound, one row of the track's dark floor shows between the fill of a slider that
 * stands at its full value and the rim under it, the whole length of the fill; on the computer and on the iPad
 * none. First seen with the commit 289d3673 of the screens' line ("a picture laid by its slices stands on whole
 * pixels", src/ui/paint.ts `wholeBox`; found by git bisect on stills of this moment: its parent 899573b9 paints no
 * such row, nor does main 57b00891). The cure is the painter's (the app builder's order sa54); this is the measure.
 *
 * HOW IT IS READ. In the slider's box of the carried layout, over the middle half of its width, each column is
 * walked on the painted still: the track is the rows from the first to the last that stand off the column's
 * ground (the px on the box's first row) by more than INK. The fill's light is the median of those rows' light
 * (a full slider's track is fill and rim in every row). A ROW SHOWS THE FLOOR where its light is under FLOOR_SHOWS
 * of that median, with a lit row of the track over it and another under it (BETWEEN the rims: a rim's soft last row
 * against the ground is dark and is no floor), in more than half the columns. THE FIGURE: the rows that show the
 * floor, and none is asked. Only
 * a slider at its full value is asked (`value` of the layout's element, read): one that is not is not measured.
 * Sixteen cells: the Master and the Effects volume, the four windows, Text 100 and the largest Text size.
 */
/** The share of the fill's light under which a row between a full slider's rims shows the track's floor. MEASURED
 * Dec 10, 2026, on stills of Settings' Sound: the bare floor under the fill stands at 0.23 of the fill's light
 * (99 of 765 against 422; the phones on KIT 134); the darkest row of a whole fill, the one the rim half covers,
 * at 0.80 (336; main 57b00891). Half lies between the two. */
const FLOOR_SHOWS = 0.5;
const floorShows = (dir, cell, text) => {
  const r = read(dir, cell, text);
  const el = named(r.els, cell.name);
  if (el.value !== 1) throw new Error(`${cell.moment} ${cell.window}: the slider "${cell.name}" stands at ${el.value}, not at its full value: this row asks nothing of it`);
  const img = r.worded;
  const [x0, y0, x1, y1] = [Math.ceil(el.px[0]), Math.ceil(el.px[1]), Math.floor(el.px[2]), Math.floor(el.px[3])];
  const from = Math.round(x0 + (x1 - x0) / 4), to = Math.round(x1 - (x1 - x0) / 4);
  const shown = new Map();
  let columns = 0, darkest = Infinity, first = Infinity, last = -Infinity;
  const fills = [];
  for (let x = from; x < to; x++) {
    const ground = at(img, x, y0);
    const painted = [];
    for (let y = y0; y <= y1; y++) if (apart(at(img, x, y), ground) > INK) painted.push(y);
    if (painted.length === 0) continue;
    columns++;
    const top = painted[0], foot = painted[painted.length - 1];
    first = Math.min(first, top); last = Math.max(last, foot);
    const lights = [];
    for (let y = top; y <= foot; y++) lights.push(light(at(img, x, y)));
    const fill = median(lights);
    fills.push(fill);
    // BETWEEN the rims: a dark row counts where a lit row of the track stands over it and another under it. The
    // soft last row of a rim against the ground is dark and is no floor (main 57b00891 paints one, 129 of 765).
    const lit = lights.map((l) => l >= FLOOR_SHOWS * fill);
    const firstLit = lit.indexOf(true), lastLit = lit.lastIndexOf(true);
    lights.forEach((l, i) => { if (!lit[i] && i > firstLit && i < lastLit) { shown.set(top + i, (shown.get(top + i) ?? 0) + 1); darkest = Math.min(darkest, l); } });
  }
  if (columns === 0) throw new Error(`${cell.moment} ${cell.window}: no track of "${cell.name}" is found painted in its box x${x0}..${x1} y${y0}..${y1}`);
  const rows = [...shown].filter(([, n]) => n > columns / 2).sort((a, b) => a[0] - b[0]);
  const fill = median(fills);
  return {
    off: -rows.length, least: true,
    says: `the track is painted y${first}..${last} over the ${columns} columns x${from}..${to - 1}, the fill's light ${round1(fill)} of 765: ${rows.length === 0 ? 'no row between its rims shows the floor' : `${rows.length} row${rows.length > 1 ? 's' : ''} of the track's floor show${rows.length > 1 ? '' : 's'} between the fill and the rim, ${rows.map(([y, n]) => `y${y} in ${n} of ${columns} columns`).join(', ')}, the darkest at ${round1(darkest)} of 765 (${round1(darkest / fill * 100) / 100} of the fill's)`}`,
  };
};
/** The two sliders of Settings' Sound that the carried moment lays at their full value, in the four windows, at Text
 * 100 and at the largest Text size (the lead's word of Dec 10, 2026, 10:16 AM MT: "if your row can hold them cheaply,
 * add them"). */
const FULL_SLIDERS = ['Master volume slider', 'Effects volume slider'].flatMap((name) => fourAtBoth('settings/group_sound', { name }));
const SEATED = ['main_menu/early_locked', 'main_menu/second_tab'].map((moment) => ({ moment, window: 'phoneSideways', plate: 'LEVEL SELECT', name: 'LEVEL SELECT word', under: 'LEVEL SELECT helper' }));
export const ROWS = [
  { row: 'h', what: 'the level plate: "Level 21" between the seal and the plate\'s edge over the capitals\' rows', rule: `the figure as far from the seal as from the plate's edge on the capitals' rows, to ${WITHIN_PX} px, at two figures and at one`,
    cells: [...four('hud/hud_wave'), ...four('hud/hud_wave', { variant: LEVEL_ONE.variant })], measure: acrossCapitals(() => 'level') },
  { row: 'b', what: 'a head word on the middle of what it crowns (the upright phone)', rule: `the head's middle within ${WITHIN_PX} px of the middle of the seal, or of the line it stands over`,
    cells: [
      { moment: 'land_view/level_open', window: 'phoneUpright', crown: { seal: 'header crest seal' } },
      { moment: 'upgrades/forge_save_a', window: 'phoneUpright', crown: { seal: 'header crest seal' } },
      { moment: 'loadout/save_a', window: 'phoneUpright', crown: { word: 'land and level' } },
    ], measure: crowned(() => 'screen title', (cell) => (cell.crown.seal ? 'seal' : 'line under it')) },
  { row: 'c', what: 'GOLD on its head plate with a stud at each end', rule: `the word as far from the one stud as from the other, to ${WITHIN_PX} px`,
    cells: [...four('victory/victory_first_clear'), ...four('defeat/defeat_standard')], measure: across(() => 'strip GOLD') },
  { row: 'e', what: 'BUY, its coin and its price as one group on the gold button', rule: `the group as far from the face's one end as from the other, to ${WITHIN_PX} px`,
    cells: four('upgrades/first_defeat_buy'), measure: across(() => 'BUY') },
  { row: 'd', what: 'a tab\'s word and END THE RUN beside their studs', rule: 'the nearer end of the ink no nearer a stud than the face\'s height times the register\'s `face_air`',
    cells: [...four('settings/group_sound', { name: 'tab Danger Marks', part: 'tab' }), ...four('end_run_confirm/end_run_confirm', { name: 'END THE RUN', part: 'button.warn' })], measure: air((cell) => cell.name) },
  { row: 'a', what: 'the boss\'s name of two lines on its plate', rule: `no ink over the face's top or foot, and the capitals' top as far from the one as the baseline from the other, to ${WITHIN_PX} px`,
    cells: [{ moment: 'boss_bar/bar_dread', window: 'phoneUpright' }, { moment: 'boss_bar/bar_giant', window: 'phoneUpright' }], measure: upDown(() => 'boss name') },
  { row: 'f', what: 'the achievements\' figure in its bar\'s well', rule: `no ink over the well's rim, and the figures' top as far from it as their foot, to ${WITHIN_PX} px`,
    cells: ['wide', 'ipad'].map((window) => ({ moment: 'codex_achievements/list_save_a', window })), measure: upDown(() => 'Dawnbringer count') },
  { row: 't', what: 'the six plates of the sixth reader\'s ten whose word stands high (his rows 5 to 10)', rule: `the capitals' top as far from the face's top as the baseline from its foot, to ${WITHIN_PX} px`,
    cells: [
      { moment: 'chest/chest_war_chest', window: 'ipad', name: 'chest gold amount' },
      { moment: 'victory/victory_first_clear', window: 'ipad', name: 'UPGRADES' },
      { moment: 'title/first_ride', window: 'ipad', name: 'RIDE' },
      { moment: 'boss_bar/bar_dread', window: 'ipad', name: 'boss name' },
      { moment: 'boss_bar/bar_level_clear', window: 'ipad', name: 'Level clear' },
      { moment: 'settings/group_sound', window: 'wide', name: 'tab Display' },
    ], measure: upDown((cell) => cell.name) },
  { row: 's', what: 'the gold and the kills beside their icons on the top strip (the sixth reader\'s rows 1 and 2)', rule: `the figure as far from its icon as from the pill's inner edge, to ${WITHIN_PX} px`,
    cells: [...four('hud/hud_wave', { name: 'gold' }), ...four('hud/hud_wave', { name: 'kills' })], measure: across((cell) => cell.name) },
  { row: 'p', what: 'the LEVEL UP plate on the window\'s middle, with the "1 of 3" pill and without it', rule: `the title's middle within ${WITHIN_PX} px of the window's middle, with the pill beside it and without`,
    cells: ['wide', 'ipad'].flatMap((window) => [{ moment: 'level_up/hand_standard', window, pill: true }, { moment: 'level_up/hand_pick_banish', window, pill: false }]), measure: onWindow(() => 'title banner word') },
  { row: 'q', what: 'the Level up heading on the window\'s middle on the two phones, with the "1 of 3" pill and without it', rule: `the heading's middle within ${WITHIN_PX} px of the window's middle on both phones, with the pill and without`,
    cells: [['phoneUpright', 'panel head word'], ['phoneSideways', 'head word']].flatMap(([window, name]) => [{ moment: 'level_up/hand_standard', window, name, pill: true }, { moment: 'level_up/hand_pick_banish', window, name, pill: false }]), measure: onWindow((cell) => cell.name) },
  { row: 'n', what: 'the armoury\'s entry name of one line on the middle of its box (the first reader\'s row 44)', rule: `the capitals' middle within ${WITHIN_PX} px of the middle of the name's box, up and down`,
    cells: four('codex_armoury/early'), measure: inBox(() => 'entry name') },
  { row: 'l', what: 'the foot of a list that is cut through a painted thing (the first reader\'s P24; the phone held sideways)', rule: `no more than ${WITHIN_PX} px of the cut thing stand on the list's last row, and it stands one soft end's length above (the register's \`list_fade\`)`,
    cells: [['list_not_approved', 'Move Left slot 1'], ['after_reset_not_approved', 'Move Left slot 1'], ['swap_not_approved', 'Hold slot 1']].map(([moment, cut]) => ({ moment: `remap_keys/${moment}`, window: 'phoneSideways', list: 'action list', cut })), measure: softEnd },
  { row: 'r', what: 'the gate clock\'s word "Escaping" within its strip\'s lit flat face (the lead\'s row of 6:41 AM)', rule: `${TAIL_CLEAR} rows of the lit flat face clear over the capital and as many under the tail, at Text 100 and ${AT_TEXT.text}`,
    cells: [...four(escaping), ...four(escaping, { variant: AT_TEXT.variant, text: AT_TEXT.text })], measure: tailRoom(() => 'Escaping') },
  { row: 'u', what: 'the boss\'s name plate high enough for its name (the lead\'s rows of 8:38 AM; the readers\' tables)', rule: `${TAIL_CLEAR} rows of the lit flat face clear over the capital and as many under a tail's room (the deepest tail of the cell's own window), in the five moments and the four windows`,
    cells: BOSS_NAMES, measure: plateHolds(() => 'boss name', () => BOSS_NAMES) },
  { row: 'v', what: 'the pale pill on a Level Up card high enough for its word (the lead\'s row of 8:40 AM; the sixth reader\'s C21)', rule: `${TAIL_CLEAR} rows of the lit flat face clear over the capital and as many under a tail's room (the deepest tail of the cell's own window), at Text 100 and ${AT_TEXT.text}`,
    cells: PALE_PILLS, measure: plateHolds((cell) => cell.name, () => PALE_PILLS) },
  { row: 'w', what: 'the chest\'s name plate high enough for its name (the lead\'s row of 8:40 AM; the sixth reader\'s C30 and P30)', rule: `${TAIL_CLEAR} rows of the lit flat face clear over the capital and as many under a tail's room; a name with no tail by its middle, the capitals' middle within ${WITHIN_PX} px of the face's (the rows clear over and under no more than ${MIDDLE_APART} apart); at Text 100 and ${AT_TEXT.text}`,
    cells: CHEST_NAMES, measure: plateHolds((cell) => cell.name, () => CHEST_NAMES, true) },
  { row: 'x', what: 'the pill under a boss\'s bar high enough for its word (the lead\'s row of 10:42 AM; the seventh reader\'s row 3)', rule: `${TAIL_CLEAR} rows of the lit flat face clear over the capital and as many under a tail's room; a word with no tail by its middle, the capitals' middle within ${WITHIN_PX} px of the face's (the rows clear over and under no more than ${MIDDLE_APART} apart); in the three moments and the four windows`,
    // (KIT 168: read as row (w) is, `byMiddle`. A tail's room is the row's own ink: the word's tail and its mates' on the same still, so the chest's names are no cells of it.)
    cells: BOSS_PILLS, measure: plateHolds((cell) => cell.name, () => BOSS_PILLS, true) },
  { row: 'g', what: 'the TREASURE plate\'s seal and the experience bar (the phone held sideways)', rule: 'the seal\'s wax clear of a painted experience bar',
    cells: [{ moment: 'chest/chest_summary_one', window: 'phoneSideways', seal: 'title banner crest seal', bar: 'experience bar' }], measure: clear },
  { row: 'k', what: 'LEVEL SELECT on its seated plate where the rule pushes the word: the Main Menu on the phone held sideways, the gold plate and the greyed one (the lead\'s order of Dec 8, 12:12 AM)', rule: `the ink's middle of the word, and of the line under it, within ${WITHIN_PX} px of the middle of the room from the rule's gap to the rivet in the word's rows, or to the end of the face's flat where no rivet stands there, and no ink on a rivet`,
    cells: SEATED, measure: seated },
  { row: 'y', what: 'the fill of a full slider up to its rim: Settings\' Sound, the Master and the Effects volume (the kit builder\'s find of Dec 10, 10:06 AM)', rule: `no row of the track's floor shows between the fill of a slider at its full value and its rim, in the four windows, at Text 100 and ${AT_TEXT.text}`,
    cells: FULL_SLIDERS, measure: floorShows },
];

/** The moments the rows are measured in, for the stills tool. */
export const MOMENTS = [...new Set(ROWS.flatMap((r) => r.cells.map((c) => c.moment)))];
/** The moments that are measured at the largest Text size as well (the stills of AT_TEXT's variant). */
export const TEXT_MOMENTS = [...new Set(ROWS.flatMap((r) => r.cells.filter((c) => c.variant === AT_TEXT.variant).map((c) => c.moment)))];

/** One cell of a row measured on its own two stills (a measure reads no still but its cell's: `read`). */
export function measureCell(row, cell, dir, text = '') {
  const m = row.measure(dir, cell, cell.text ?? text);
  const holds = m.least ? m.off >= 0 : m.off <= WITHIN_PX;
  const fault = m.least ? -m.off : m.off - WITHIN_PX;
  return { ...cell, ...m, holds, fault };
}
/** A row's measured cells as one: the cells, the worst of them (the greatest fault) and whether every one holds. */
export function rowOf(cells) {
  const worst = cells.reduce((a, b) => (b.fault > a.fault ? b : a));
  return { cells, worst, holds: cells.every((c) => c.holds) };
}
/** A row measured in every cell: each cell's figure and words, and the worst cell (the greatest fault). */
export function measureRow(row, dir, text = '') {
  return rowOf(row.cells.map((cell) => measureCell(row, cell, dir, text)));
}

/**
 * THE STILLS IN GROUPS, SO THAT FEW STAND ON THE DISK AT A TIME (KIT 144, row O2862 of the keeper's list: "the hold
 * of disk of tests/world/kit/ui_kit.lay.test.ts is made smaller", asked by the lead on Dec 10, 2026). A cell is
 * measured on its own two stills and no other, so the stills of a group are drawn, the group's cells measured and
 * the group's stills removed before the next group is drawn. The groups, in the order they are drawn: the level
 * plate at one figure (the stills tool's `--lay`), the moments at the largest Text size (`--text`, that size alone),
 * and then the moments at the size the page opens at, WHICH ARE THE MANY, a window at a time. Each group names the
 * moments its own cells read in its own windows and no other: no still is drawn that no cell reads.
 * A group: its name, the variant of its folders (`words<variant>`, `bare<variant>`), its windows, the Text size where
 * it is not the page's own, its moments, and which of them each of its windows draws (the stills tool's `--cells`).
 */
const groupOf = (name, cells, more = {}) => {
  const windows = WINDOWS.filter((w) => cells.some((c) => c.window === w));
  return { name, variant: cells[0].variant ?? '', windows, moments: [...new Set(cells.map((c) => c.moment))], cells: Object.fromEntries(windows.map((w) => [w, [...new Set(cells.filter((c) => c.window === w).map((c) => c.moment))]])), ...more };
};
const cellsWhere = (keep) => ROWS.flatMap((r) => r.cells).filter(keep);
export const GROUPS = [
  groupOf('the level plate at one figure', cellsWhere((c) => c.variant === LEVEL_ONE.variant), { lay: true }),
  groupOf(`Text ${AT_TEXT.text}`, cellsWhere((c) => c.variant === AT_TEXT.variant), { text: AT_TEXT.text }),
  ...WINDOWS.map((w) => groupOf(`the page's own Text size, ${w}`, cellsWhere((c) => c.variant === undefined && c.window === w))),
];
/** The group a cell's stills are drawn in. */
export const groupIs = (group, cell) => (cell.variant ?? '') === group.variant && group.windows.includes(cell.window) && (group.variant !== '' || group.windows.length === 1);
/** The stills a group's cells read, as paths under the folder the stills are drawn into, sorted. */
export const stillsOf = (group) => [...new Set(ROWS.flatMap((r) => r.cells).filter((c) => groupIs(group, c)).flatMap((c) => {
  const [screen, moment] = c.moment.split('/');
  return ['words', 'bare'].map((kind) => stillPath('', `${kind}${group.variant}`, screen, moment, c.window, c.text));
}))].sort();

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? undefined : process.argv[i + 1]; };
  const dir = arg('--from');
  if (!dir) { console.error('lay_measure: --from <dir of stills> is asked'); process.exit(2); }
  if (arg('--lay')) tryLay(JSON.parse(readFileSync(arg('--lay'), 'utf8')));
  for (const text of ['', ...(arg('--text') ?? '').split(',').filter(Boolean)]) {
    for (const row of ROWS) {
      let m;
      try { m = measureRow(row, dir, text); } catch (e) { console.log(`(${row.row}) Text ${text || '100'}: NOT MEASURED: ${e.message}`); continue; }
      console.log(`(${row.row}) Text ${text || '100'}: ${m.holds ? 'HOLDS' : 'DOES NOT HOLD'}: ${row.what}`);
      for (const c of m.cells) console.log(`    ${c.holds ? 'holds' : 'FAULT'} ${c.moment}${c.variant ?? ''}${c.name ? ` "${c.name}"` : ''} ${c.window}: ${c.says}`);
    }
  }
}
