// THE COUNTED WORK OF A HAND'S FIRST PAINT (the lead's row of Dec 5, 2026, 10:05 PM MT: "a test of COUNTED
// WORK for the first paint of a hand (textures made, texts laid, draws), red first on todays hand, that the new
// hand must pass"). WHY COUNTED: the picture in which the first hand opens is the page's longest task between a
// new player's first step and that hand (MEASURED by the prober, Dec 5, 2026, 8:58 to 9:24 PM MT, the full
// upright window: 127, 152, 166, 195 and 231 ms over five rides of one tree on one machine), and a time that
// spreads so judges nothing; what the picture DOES is the same in every ride. The plan's line behind it:
// game-plan/BALANCE-feel.md l.412, the stall of more than half a second that pauses the run.
// This file holds what the check (tests/doorways/hand-paint-check.mjs) lays under the page, the lines, and the
// judging of a measured row; tests/doorways/hand-paint.test.ts holds them on made numbers and judges the row
// of the tree (tests/doorways/hand-paint.row.json). Every number here is the check's own, none of the game's.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The calls of WebGL that draw: each is one draw. */
export const DRAWS = Object.freeze(['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']);
/** The calls of WebGL that lay a picture's dots on the card. */
export const LAYS = Object.freeze(['texImage2D', 'texSubImage2D']);
/** The calls of a canvas that write a text on it. */
export const WRITES = Object.freeze(['fillText', 'strokeText']);
/** What is laid on the card, by where its dots come from: worked out in script (an array of bytes), a canvas (a word the page wrote), a picture (a decoded file), or nothing (room alone). */
export const KINDS = Object.freeze(['script', 'canvas', 'picture', 'empty']);
/** The door the count stands at in the page. */
export const DOOR = '__handPaint';
/** The row of the tree, beside this file. */
export const ROW_FILE = 'tests/doorways/hand-paint.row.json';
/** The screen of a hand, by its id. */
export const HAND = 'level_up';

/**
 * Laid under the page before its own scripts: the work the page asks of the card and of its canvases is
 * counted in `window[DOOR]`, and made as the page asked it. `textures`: the textures made (createTexture);
 * `laid` and `pixels`: the layings on the card and their dots, by KINDS; `draws`: the draws; `measured`: the
 * texts measured (measureText); `written`: the texts written on a canvas (WRITES).
 */
export const WORK_SCRIPT = `(() => {
  const kinds = ${JSON.stringify(KINDS)};
  const none = () => Object.fromEntries(kinds.map((k) => [k, 0]));
  const work = { textures: 0, laid: none(), pixels: none(), draws: 0, measured: 0, written: 0 };
  window[${JSON.stringify(DOOR)}] = work;
  const is = (source, name) => typeof globalThis[name] !== 'undefined' && source instanceof globalThis[name];
  const kindOf = (source) => (source === null || source === undefined ? 'empty' : ArrayBuffer.isView(source) || source instanceof ArrayBuffer ? 'script' : is(source, 'HTMLCanvasElement') || is(source, 'OffscreenCanvas') ? 'canvas' : 'picture');
  const side = (source, name, other) => Number(source[name] ?? source[other] ?? 0);
  const wrap = (proto, name, make) => { const own = proto[name]; if (typeof own === 'function') proto[name] = make(own); };
  // The long form of a laying names the sides (a width and a height before the dots); the short form gives a source that knows its own.
  const forms = { texImage2D: { long: 9, width: 3 }, texSubImage2D: { long: 9, width: 4 } };
  for (const name of ['WebGL2RenderingContext', 'WebGLRenderingContext']) {
    const card = globalThis[name];
    if (typeof card === 'undefined') continue;
    wrap(card.prototype, 'createTexture', (own) => function (...given) { work.textures += 1; return own.apply(this, given); });
    for (const lay of ${JSON.stringify(LAYS)}) {
      wrap(card.prototype, lay, (own) => function (...given) {
        const form = forms[lay];
        const long = given.length >= form.long;
        const source = long ? given[form.long - 1] : given[given.length - 1];
        const kind = kindOf(source);
        work.laid[kind] += 1;
        work.pixels[kind] += long ? Number(given[form.width]) * Number(given[form.width + 1]) : side(source, 'width', 'videoWidth') * side(source, 'height', 'videoHeight');
        return own.apply(this, given);
      });
    }
    for (const draw of ${JSON.stringify(DRAWS)}) wrap(card.prototype, draw, (own) => function (...given) { work.draws += 1; return own.apply(this, given); });
  }
  for (const name of ['CanvasRenderingContext2D', 'OffscreenCanvasRenderingContext2D']) {
    const pen = globalThis[name];
    if (typeof pen === 'undefined') continue;
    wrap(pen.prototype, 'measureText', (own) => function (...given) { work.measured += 1; return own.apply(this, given); });
    for (const write of ${JSON.stringify(WRITES)}) wrap(pen.prototype, write, (own) => function (...given) { work.written += 1; return own.apply(this, given); });
  }
})()`;

/** No work. */
export function noWork() {
  const none = () => Object.fromEntries(KINDS.map((k) => [k, 0]));
  return { textures: 0, laid: none(), pixels: none(), draws: 0, measured: 0, written: 0 };
}

/** The work done between two readings of the count: the later less the earlier, count by count. */
export function workBetween(before, after) {
  const each = (a, b) => Object.fromEntries(KINDS.map((k) => [k, b[k] - a[k]]));
  return { textures: after.textures - before.textures, laid: each(before.laid, after.laid), pixels: each(before.pixels, after.pixels), draws: after.draws - before.draws, measured: after.measured - before.measured, written: after.written - before.written };
}

/**
 * THE LINES a hand's first picture is held to, each a count of one picture.
 * PICK (the lead's mail of Dec 5, 2026, 10:05 PM MT names the three counts, "textures made, texts laid,
 * draws", and no number for them; game-plan/BALANCE-feel.md l.412 names the stall of half a second and no
 * share of it for one picture): the numbers below are the check's own, typed here once.
 * - `scriptMost`: no picture is worked out dot by dot in script and laid on the card in the picture a hand
 *   opens in; what a hand needs of such is made before the ride's clock begins (the land's first picture,
 *   which the plan's line leaves out). MEASURED today: 2 to 4 of 256 by 256 dots, 22 to 47 ms of the task.
 * - `texturesMost` and `writtenMost`: about a half of the least of today's four windows (39 textures made,
 *   186 texts written), so the new hand is held to half of today's counted work of words.
 * - `drawsTimes`: the picture a hand opens in draws no more than this many times the draws of the ride's
 *   picture before it (a guard; today's hand is within it).
 * - `afterMost`: the picture after the opening one, the hand standing, makes no texture, lays nothing on the
 *   card and writes no text (a guard against a hand that pays its opening over the pictures after it).
 * To undo: these constants, or a row of the data read by name.
 */
export const LINES = Object.freeze({
  where: 'the lead\'s mail of Dec 5, 2026, 10:05 PM MT; game-plan/BALANCE-feel.md l.412',
  scriptMost: 0,
  texturesMost: 20,
  writtenMost: 100,
  drawsTimes: 2,
  afterMost: 0,
});

/** The counts judged, by name, in the order told. */
export const COUNTS = Object.freeze(['script', 'textures', 'written', 'draws', 'after']);

/** Everything laid on the card in a picture, of every kind. */
const laidWhole = (work) => KINDS.reduce((sum, kind) => sum + work.laid[kind], 0);

/**
 * The judging of one window's row: what it did (`got`) and the most it may (`most`) for each of COUNTS, and
 * whether it is over. `window` is `{ opened, before, after }`: the work of the picture the hand opened in, of
 * the ride's picture before it, and of the picture after it.
 */
export function judgeWindow(window, lines = LINES) {
  const { opened, before, after } = window;
  const row = (count, got, most) => ({ count, got, most, over: got > most });
  return [
    row('script', opened.laid.script, lines.scriptMost),
    row('textures', opened.textures, lines.texturesMost),
    row('written', opened.written, lines.writtenMost),
    row('draws', opened.draws, before.draws * lines.drawsTimes),
    row('after', after.textures + laidWhole(after) + after.written, lines.afterMost),
  ];
}

/** The faults of a whole row for one count: a line a window, named by its window, for each that is over. */
export function over(row, count, lines = LINES) {
  return Object.entries(row.windows).flatMap(([name, window]) => judgeWindow(window, lines).filter((j) => j.count === count && j.over).map((j) => `${name}: ${j.count} ${j.got}, the most ${j.most}`));
}

/** What a row lacks to be judged: a window of `names` it does not hold, one that reached no hand, one whose counts are not whole numbers. */
export function rowFaults(row, names) {
  const faults = [];
  const whole = (n) => Number.isInteger(n) && n >= 0;
  const sound = (work) => work !== null && typeof work === 'object' && whole(work.textures) && whole(work.draws) && whole(work.measured) && whole(work.written) && KINDS.every((k) => whole(work.laid?.[k]) && whole(work.pixels?.[k]));
  if (row === null || typeof row !== 'object' || row.windows === null || typeof row.windows !== 'object') return ['the row holds no windows'];
  for (const name of names) {
    const window = row.windows[name];
    if (window === undefined) { faults.push(`${name}: no row`); continue; }
    if (window.screen !== HAND) faults.push(`${name}: the picture judged is of ${String(window.screen)}, not of ${HAND}`);
    if (!whole(window.step) || window.step < 1) faults.push(`${name}: no step of the hand`);
    for (const part of ['opened', 'before', 'after']) if (!sound(window[part])) faults.push(`${name}: the counts of ${part} are not whole`);
  }
  for (const name of Object.keys(row.windows)) if (!names.includes(name)) faults.push(`${name}: a row of no window of the rule`);
  return faults;
}

/** The row of the tree, read; null where there is none. */
export function readRow(file = join(dirname(fileURLToPath(import.meta.url)), '..', '..', ROW_FILE)) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}

/** The row as it is written: two spaces, a line's end at the end. */
export function rowText(row) {
  return `${JSON.stringify(row, null, 2)}\n`;
}
