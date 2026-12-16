// NO BODY USES THE DANGER COLOUR, HELD AT THE CUT (the keeper's row O3229; the bodies builder's failing test
// tests/world/bodies/danger.test.ts). THE PLAN: game-plan/GAME-PLAN-settings.md, the body test (l.121), its point
// (a) (l.122: a part the body's card names as a danger source is not counted, by a box), point (b) (l.123: the
// remedy is by code, the script's recolour) and point (c) (l.124: "It is measured when the build cuts its sprites,
// and recoloured by the same script if it is over the line. Both the measure and the recolour are run on the sprite
// at its final cut size").
// THE SCRIPT is research/round6/tools/danger_check.py (PIL and numpy). The packer is one node process, so the
// script's measure (`measure`, `counted`, `to_lab`) and its recolour (`recolour`, `to_rgb`) are written here once
// more, step for step, and tests/world/sheets/danger.test.ts holds this file to the script's own answer, byte for
// byte (a stored record on every seat; the script itself where python3 with numpy stands).
// NO NUMBER OF THE GAME IS TYPED HERE: the body's alpha, the window, the two colours, the line and the distance the
// recolour pushes to are read out of the plan's own sentences (`ruleOf`). What is typed is the script's own
// arithmetic (the sRGB and CIELAB conversions under D65, its passes and its margin), each beside the script's line.
// A PART SAYS IT ITSELF: `"dangerTest": true` at the top of its part.json (a body that can hurt the knight; the
// knight's rig and his mount do not say it, l.126 point (e)). A frame's row may carry `"dangerExclude"`, a list of
// boxes [left, top, right, bottom] in the pixels of the frame's own source picture, right and bottom not included
// (the script's `--exclude`, l.18 to l.20 and l.106 of it). Nothing here reads a clock or a random number.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The plan's file the rule is read from. */
export const PLAN_FILE = 'game-plan/GAME-PLAN-settings.md';
/** The word a part says to be measured, and the word of a frame's boxes (part.json and pack.json). */
export const TEST_WORD = 'dangerTest', BOX_WORD = 'dangerExclude';

/** The plan's sentence of the measure (l.121): the body's alpha, the window, the stroke, the fill, the line. */
const MEASURE = /body = alpha over (\d+);[^\n]*?CIELAB dE76 is under (\d+(?:\.\d+)?) \(strictly less\) from the default core stroke `#([0-9A-Fa-f]{6})` or fill `#([0-9A-Fa-f]{6})`\. A body passes at no more than (\d+(?:\.\d+)?)% of its body pixels in the window/;
/** The plan's sentence of the remedy (l.123): how far from the nearer danger colour a moved pixel comes to lie. */
const REMEDY = /colour pushed straight away from the nearer danger colour to dE76 (\d+(?:\.\d+)?)/;

// The script's own arithmetic (danger_check.py): `_W` and `_M` (l.36, l.37), the passes of `recolour` (l.124:
// "pushing away from one danger colour can land near the other"), its margin past the target in the a*b* plane
// (l.133) and the length under which a pixel has no direction of its own (l.136).
const WHITE = [0.95047, 1.0, 1.08883];
const M = [[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]];
const PASSES = 3, MARGIN = 0.5, NO_DIRECTION = 1e-6;

/** The inverse of the script's matrix (its `np.linalg.inv(_M)`), by the adjugate. */
const INV = (() => {
  const [[a, b, c], [d, e, f], [g, h, i]] = M;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]];
})();

/** sRGB, 8 bits a channel, to CIELAB under D65 (the script's `to_lab`). */
export function labOf(r, g, b) {
  const lin = (v) => { const c = v / 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const R = lin(r), G = lin(g), B = lin(b);
  const fx = f((M[0][0] * R + M[0][1] * G + M[0][2] * B) / WHITE[0]);
  const fy = f((M[1][0] * R + M[1][1] * G + M[1][2] * B) / WHITE[1]);
  const fz = f((M[2][0] * R + M[2][1] * G + M[2][2] * B) / WHITE[2]);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/** A half goes to the even whole number, as numpy's `round` does (the script's `np.round`). */
export function roundEven(v) {
  const lo = Math.floor(v), d = v - lo;
  return d < 0.5 ? lo : d > 0.5 ? lo + 1 : lo % 2 === 0 ? lo : lo + 1;
}

/** CIELAB under D65 back to sRGB, 8 bits a channel, clipped into the gamut (the script's `to_rgb`). */
export function rgbOf(L, a, b) {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const back = (f) => (f ** 3 > 0.008856 ? f ** 3 : (f - 16 / 116) / 7.787);
  const X = back(fx) * WHITE[0], Y = back(fy) * WHITE[1], Z = back(fz) * WHITE[2];
  return INV.map((row) => {
    const c = Math.min(1, Math.max(0, row[0] * X + row[1] * Y + row[2] * Z));
    return roundEven((c > 0.0031308 ? 1.055 * c ** (1 / 2.4) - 0.055 : 12.92 * c) * 255);
  });
}

/**
 * The rule as the plan's text says it: `{ over, window, line, target, colours, danger }`. A plan that does not hold
 * both sentences is refused by name: nothing is measured by a number of this file's own.
 * @param {string} plan the text of game-plan/GAME-PLAN-settings.md
 */
export function ruleOf(plan) {
  const m = MEASURE.exec(plan), r = REMEDY.exec(plan);
  if (!m) throw new Error(`${PLAN_FILE}: the body test's sentence of the measure (the body's alpha, the window, the two colours and the line) is not found`);
  if (!r) throw new Error(`${PLAN_FILE}: the body test's sentence of the remedy (how far a recoloured pixel is pushed) is not found`);
  const colours = [m[3], m[4]].map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));
  return { over: Number(m[1]), window: Number(m[2]), line: Number(m[5]), target: Number(r[1]), colours, danger: colours.map(([R, G, B]) => labOf(R, G, B)) };
}

const rules = new Map();
/** The rule of a tree, read once from its plan. */
export function dangerRule(root) {
  if (!rules.has(root)) rules.set(root, ruleOf(readFileSync(join(root, PLAN_FILE), 'utf8')));
  return rules.get(root);
}

/** Whether the pixel (x, y) lies in one of the boxes [left, top, right, bottom], right and bottom not included. */
const inBox = (boxes, x, y) => boxes.some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1);
/** The distance (dE76) of a CIELAB colour from a danger colour. */
const far = (L, a, b, c) => Math.sqrt((L - c[0]) ** 2 + (a - c[1]) ** 2 + (b - c[2]) ** 2);

/**
 * The script's `measure`: `{ body, hit, share }`: the counted pixels (alpha over the plan's number, in no box), those
 * of them in the window (strictly nearer than the window to the stroke or the fill) and their share in percent.
 */
export function measure(img, boxes, rule) {
  const { width, height, data } = img;
  let body = 0, hit = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    if (data[i + 3] <= rule.over || inBox(boxes, x, y)) continue;
    body++;
    const [L, a, b] = labOf(data[i], data[i + 1], data[i + 2]);
    if (Math.min(far(L, a, b, rule.danger[0]), far(L, a, b, rule.danger[1])) < rule.window) hit++;
  }
  return { body, hit, share: (100 * hit) / Math.max(body, 1) };
}

/**
 * The script's `recolour`: a picture of the same size with every counted pixel nearer than the target to a danger
 * colour moved out: its lightness kept, its a*b* pushed straight away from the NEARER danger colour (towards grey
 * where it has no direction of its own) to the target and the script's margin, its alpha kept. As the script, in
 * passes: a push away from one danger colour can land near the other. The picture given is not written to.
 */
export function recolour(img, boxes, rule) {
  const { width, height } = img, data = Uint8Array.from(img.data);
  const [c0, c1] = rule.danger;
  for (let pass = 0; pass < PASSES; pass++) {
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i + 3] <= rule.over || inBox(boxes, x, y)) continue;
      const [L, a, b] = labOf(data[i], data[i + 1], data[i + 2]);
      const d0 = far(L, a, b, c0), d1 = far(L, a, b, c1);
      if (Math.min(d0, d1) >= rule.target) continue;
      const c = d1 < d0 ? c1 : c0;
      const dl = L - c[0], r = Math.sqrt(Math.max(rule.target ** 2 - dl ** 2, 0)) + MARGIN;
      const va = a - c[1], vb = b - c[2], norm = Math.sqrt(va ** 2 + vb ** 2), grey = Math.sqrt(c[1] ** 2 + c[2] ** 2);
      const ua = norm > NO_DIRECTION ? va / Math.max(norm, NO_DIRECTION) : -c[1] / grey, ub = norm > NO_DIRECTION ? vb / Math.max(norm, NO_DIRECTION) : -c[2] / grey;
      const [R, G, B] = rgbOf(L, c[1] + ua * r, c[2] + ub * r);
      data[i] = R; data[i + 1] = G; data[i + 2] = B;
    }
  }
  return { width, height, data };
}

/**
 * The faults of a part.json's two words, as the packer says them (readPart). `"dangerTest"` may only be true, and
 * no frame of a part that says it is stored with loss (`"lossy"`): the sheet would not be the picture measured.
 * `"dangerExclude"` stands on a frame of one "file" (not a "sheet" of cells) of a part that says the test, and is a
 * list of boxes of four whole numbers, left under right and top under bottom, none below 0.
 * @param {Record<string, unknown>} m the manifest
 * @returns {string[]}
 */
export function dangerWords(m) {
  const faults = [];
  if (m[TEST_WORD] !== undefined && m[TEST_WORD] !== true) faults.push(`"${TEST_WORD}" may only be true: the part holds a body that can hurt the knight and is measured and recoloured at the cut (${PLAN_FILE}, the body test); a part that is not measured does not say the word`);
  for (const f of Array.isArray(m.frames) ? m.frames : []) {
    if (f === null || typeof f !== 'object') continue;
    if (m[TEST_WORD] === true && f.lossy !== undefined) faults.push(`the frame ${f.name}: "lossy" stands on a part that says "${TEST_WORD}": true: a picture stored with loss is not the picture that was measured at the cut`);
    if (f[BOX_WORD] === undefined) continue;
    const what = `the frame ${f.name}: "${BOX_WORD}"`;
    if (m[TEST_WORD] !== true) faults.push(`${what} stands on a part that does not say "${TEST_WORD}": true: a box left out of no measure`);
    if (f.sheet !== undefined) faults.push(`${what} is for one "file", not for a "sheet" of cells`);
    const boxes = f[BOX_WORD];
    if (!Array.isArray(boxes) || !boxes.length || !boxes.every((b) => Array.isArray(b) && b.length === 4 && b.every((v) => Number.isInteger(v) && v >= 0) && b[0] < b[2] && b[1] < b[3])) faults.push(`${what} is a list of boxes [left, top, right, bottom] in the pixels of the frame's own source picture: whole numbers from 0, left under right and top under bottom`);
  }
  return faults;
}

/**
 * A frame's boxes carried from its source picture to its cut: `cell` is the corner of the trimmed piece in the
 * source, `cw` by `ch` the trimmed piece, `w` by `h` the cut. Each box is rounded OUTWARD (a pixel of the cut that
 * holds any of the box is left out: the danger source's own edge keeps its colour) and clipped to the cut; a box
 * that holds no pixel of the cut is not carried.
 * @param {number[][] | undefined} boxes
 * @returns {number[][]}
 */
export function boxesAtCut(boxes, cell, cw, ch, w, h) {
  const sx = w / cw, sy = h / ch, out = [];
  for (const [x0, y0, x1, y1] of boxes ?? []) {
    const b = [Math.max(0, Math.floor((x0 - cell[0]) * sx)), Math.max(0, Math.floor((y0 - cell[1]) * sy)), Math.min(w, Math.ceil((x1 - cell[0]) * sx)), Math.min(h, Math.ceil((y1 - cell[1]) * sy))];
    if (b[0] < b[2] && b[1] < b[3]) out.push(b);
  }
  return out;
}

/**
 * The body test of one frame at its cut (the plan's point (c)): measured, and recoloured where it is over the line.
 * `{ img, before, after }`: `img` is the picture given where it was at or under the line (`after` null), and the
 * recoloured picture where it was over (`after` its measure, which the caller says where it is still over the line:
 * a colour the script's push cannot bring out of the window).
 */
export function heldAtCut(img, boxes, rule) {
  const before = measure(img, boxes, rule);
  if (before.share <= rule.line) return { img, before, after: null };
  const made = recolour(img, boxes, rule);
  return { img: made, before, after: measure(made, boxes, rule) };
}
