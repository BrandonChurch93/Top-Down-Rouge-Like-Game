// The game's page for the walk and the judged list's views: the built site in the driven drive, opened at
// one window of config/showcase.json, read through window.showcase (src/capture/game-interface.ts) alone.
// No number of the game is typed here: the windows are config/showcase.json's, their touch and device scale
// the plan's reference shapes (through windowSpecs of the play proof), the address the play proof's seam.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { inflateSync } from 'node:zlib';
import { at, readJson } from '../lib.mjs';
import { pngBytes } from '../browser.mjs';
import { SEAM, windowSpecs } from '../playproof.mjs';
import { windowsOf } from '../../src/core/config.mjs';
import { SCROLLS } from './views-read.mjs';

/** The names of the game's windows, in the config's order: `formats.game` where it stands, else the keys of `windows`. */
export function windowNames(cfg = readJson('config/showcase.json')) {
  const keys = Object.keys(windowsOf(cfg));
  const listed = Array.isArray(cfg.formats?.game) ? cfg.formats.game.filter((n) => keys.includes(n)) : [];
  return listed.length ? listed : keys;
}

/**
 * The windows asked for by name (all when none is named), as { name, width, height, touch, deviceScale }.
 * @param {string[] | null} [names]
 * @param {object} [cfg]
 */
export function windowsAsked(names = null, cfg = readJson('config/showcase.json')) {
  const all = windowNames(cfg);
  const asked = names === null || names.length === 0 ? all : names;
  const unknown = asked.filter((n) => !all.includes(n));
  if (unknown.length) throw new Error(`There is no window "${unknown.join('", "')}" in config/showcase.json. The windows are: ${all.join(', ')}.`);
  return windowSpecs(asked);
}

/** A call of window.showcase, by name. */
export function call(page, name, ...given) {
  return page.evaluate(([n, a]) => window.showcase[n](...a), [name, given]);
}

/**
 * The word of the address by which the page KEEPS THE SAVE of the game in its own storage, as a player's page
 * does (src/app/mode.ts, GAME_QUERY: `save=page` beside `scene=game`; held to the app's own reading of an
 * address by tests/capture/view-ridden.test.ts). Without it the driven page keeps nothing and reads nothing.
 */
export const SAVE_WORD = '&save=page';

/**
 * A fresh page of the built site with the game in the driven drive, at a window. The viewport is the
 * window's size in device pixels at a device scale factor of 1 (Phase 0's convention). Every request that
 * leaves this machine is refused and counted. Throws when the page lacks a call of `needs`.
 * `save`: the page keeps its save (SAVE_WORD), and the entries given, a name of the page's storage to its
 * words, are laid into the storage before the page's own code runs, each where the storage holds no such name
 * yet: an empty list is the page of a first launch that keeps what it then earns; the entries read from a page
 * that has ridden (pageStorage) are that save met at a launch.
 * @param {import('playwright-core').Browser} browser
 * @param {string} baseUrl
 * @param {{ name: string, width: number, height: number, touch?: boolean }} window
 * @param {{ needs?: string[], save?: Record<string, string> }} [options]
 */
export async function openGamePage(browser, baseUrl, window, options = {}) {
  const needs = options.needs ?? [];
  const context = await browser.newContext({
    viewport: { width: window.width, height: window.height }, deviceScaleFactor: 1, hasTouch: window.touch === true,
    colorScheme: 'dark', reducedMotion: 'no-preference',
  });
  const outside = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
  const keeps = options.save !== undefined && options.save !== null;
  if (keeps) {
    await context.addInitScript((entries) => {
      for (const [name, words] of Object.entries(entries)) if (localStorage.getItem(name) === null) localStorage.setItem(name, words);
    }, options.save);
  }
  const address = `${SEAM.url(window.name)}${keeps ? SAVE_WORD : ''}`;
  try {
    await page.goto(`${baseUrl}${address}`, { waitUntil: 'load' });
    await page.evaluate(() => window.showcase.ready);
    const missing = await page.evaluate((names) => names.filter((n) => typeof window.showcase[n] !== 'function'), needs);
    if (missing.length) throw new Error(`window.showcase lacks ${missing.join(', ')}: the app is not in this build, or it does not call installGameInterface (src/capture/game-interface.ts)`);
  } catch (e) {
    await context.close();
    throw new Error(`The page at ${address} did not open as the game's: ${String(e.message ?? e).split('\n')[0]}${faults.length ? ` (${faults.join('; ')})` : ''}`);
  }
  return { page, context, outside, faults, address, close: () => context.close() };
}

/** The data's file of the reference shapes: for each family its window in points, its px a point and whether a finger touches it. */
export const SHAPES_FILE = 'src/data/ui/rules.json';

/** How long a live page is waited for before it is given up, in milliseconds: the opener's own patience, no number of the game. */
export const LIVE_PATIENCE_MS = 60_000;

/**
 * A judged window AS ITS DEVICE OPENS IT (row O3484): the family whose reference shape in the data is the
 * window (its points times its px a point are the window's pixels in config/showcase.json), and the browser's
 * context that opens it so: the size in POINTS, the device's scale, touch. The reckoning is the one of
 * tests/app/true-window.mjs, which tests/doorways/window-opened.mjs hands on; tests/capture/live-window.test.ts
 * holds the two equal for every window. No number is typed: all are the config's and the data's.
 * @param {string} name a window of config/showcase.json
 * @param {object} [cfg]
 * @param {Record<string, { pt?: number[], px_per_pt?: number, touch?: boolean }>} [shapes]
 * @returns {{ name: string, family: string, widthPx: number, heightPx: number, context: { viewport: { width: number, height: number }, deviceScaleFactor: number, hasTouch: boolean } }}
 */
export function deviceWindow(name, cfg = readJson('config/showcase.json'), shapes = readJson(SHAPES_FILE).shapes) {
  const all = windowNames(cfg);
  if (!all.includes(name)) throw new Error(`There is no window "${name}" in config/showcase.json. The windows are: ${all.join(', ')}.`);
  const win = windowsOf(cfg)[name];
  const family = Object.keys(shapes).find((f) => Array.isArray(shapes[f].pt) && shapes[f].pt[0] * shapes[f].px_per_pt === win.width && shapes[f].pt[1] * shapes[f].px_per_pt === win.height);
  if (family === undefined) throw new Error(`No family of ${SHAPES_FILE} has a reference window of ${win.width} by ${win.height} px: the window "${name}" cannot be opened as a device opens it.`);
  const shape = shapes[family];
  return { name, family, widthPx: win.width, heightPx: win.height, context: { viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch === true } };
}

/**
 * What the page laid, read from the page itself: the family and the one scale of the window rule
 * (window.showcase.layout()), and what the browser gave the page. Null family where the page answers no layout.
 * @param {{ evaluate(f: unknown, given?: unknown): Promise<unknown> }} page
 */
export function laidOf(page) {
  return page.evaluate(() => {
    const layout = window.showcase.layout();
    return {
      family: layout?.family ?? null, scale: layout?.scale ?? null, widthPx: layout?.widthPx ?? null, heightPx: layout?.heightPx ?? null,
      devicePixelRatio: window.devicePixelRatio, innerWidth: window.innerWidth, innerHeight: window.innerHeight, touchPoints: window.navigator.maxTouchPoints,
    };
  });
}

/** The word of a ride that is stopped because the page laid another family than the window's own. */
export const NOT_OWN_FAMILY = 'NOT THE WINDOW\'S OWN FAMILY';

/**
 * The line every log of a live ride carries (row O3484): the window, how it was opened, the family and the
 * scale the page laid, the window's own family; and, where the two families part, the word of the stop.
 * @param {ReturnType<typeof deviceWindow>} own
 * @param {{ family: string | null, scale: number | null } | null} laid
 * @returns {{ ok: boolean, text: string }}
 */
export function laidLine(own, laid) {
  const ok = laid !== null && laid !== undefined && laid.family === own.family;
  const { viewport, deviceScaleFactor, hasTouch } = own.context;
  const opened = `opened as its device (${viewport.width} by ${viewport.height} points at ${deviceScaleFactor} px a point, ${hasTouch ? 'touch' : 'no touch'})`;
  const text = `${own.name}: ${opened}; the page laid the family ${laid?.family ?? null} at scale ${laid?.scale ?? null}; the window's own family is ${own.family}`;
  return { ok, text: ok ? text : `${text}: ${NOT_OWN_FAMILY}, this window is not ridden and nothing of it is measured` };
}

/** A promise given up after `ms` with the words `what`: a call into a page has no limit of its own. */
function within(promise, ms, what) {
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(what)), ms); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

/**
 * A fresh page of the built site ON THE LIVE ADDRESS, in a window opened AS ITS DEVICE OPENS IT (row O3484).
 * The live page drops the window's name (src/app/mode.ts) and lays a family by the window's points and its
 * touch alone: opened by its pixels at one px a point, every window is laid as the computer (MEASURED Dec 12,
 * 2026, the lead's kp110). So here: the context of deviceWindow (points, the device's scale, touch); the PLAIN
 * address, with at most words that name no mode and no window; and after the page says ready the family and the
 * scale it laid are read and SAID in one line, through `say` (console.log where none is given, so that no
 * caller leaves the line out of its log). Where the family is not the window's own, the line is said, what was
 * opened is closed and the call THROWS with the word NOT_OWN_FAMILY: nothing of that window is ridden.
 * Every request that leaves this machine is refused and counted, as in openGamePage. The driven page keeps
 * openGamePage: its address names its window and the page lays that window's own family.
 * @param {import('playwright-core').Browser} browser
 * @param {string} baseUrl
 * @param {string} name a window of config/showcase.json
 * @param {{ say?: (line: string) => void, address?: string, script?: string | Function, patienceMs?: number }} [options]
 *   `address`: words after the base address (never `mode=` or `window=`); `script`: laid into the page before
 *   its own code runs; `patienceMs`: how long the page is waited for.
 */
export async function openLivePage(browser, baseUrl, name, options = {}) {
  const say = options.say ?? ((line) => console.log(line));
  const address = options.address ?? '';
  const patienceMs = options.patienceMs ?? LIVE_PATIENCE_MS;
  if (/(^|[?&])(mode|window)=/.test(address)) throw new Error(`A live ride names no mode and no window in its address (given: ${address}): the driven page is openGamePage's.`);
  const own = deviceWindow(name);
  const context = await browser.newContext({ ...own.context, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const outside = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  if (options.script !== undefined) await context.addInitScript(options.script);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
  let laid;
  try {
    await page.goto(`${baseUrl}${address}`, { waitUntil: 'load', timeout: patienceMs });
    await within(page.evaluate(() => window.showcase.ready), patienceMs, `the page did not say ready in ${patienceMs} ms`);
    laid = await within(laidOf(page), patienceMs, `the page did not answer its layout in ${patienceMs} ms`);
  } catch (e) {
    await context.close();
    throw new Error(`The live page${address === '' ? '' : ` at ${address}`} did not open as the game's in the window "${name}": ${String(e.message ?? e).split('\n')[0]}${faults.length ? ` (${faults.join('; ')})` : ''}`);
  }
  const line = laidLine(own, laid);
  say(line.text);
  if (!line.ok) {
    await context.close();
    throw new Error(line.text);
  }
  return { page, context, outside, faults, address, own, laid, line: line.text, close: () => context.close() };
}

/**
 * What the page's storage holds: each name with its words, as openGamePage's `save` lays them.
 * @param {{ evaluate(f: unknown, given?: unknown): Promise<unknown> }} page
 */
export function pageStorage(page) {
  return page.evaluate(() => {
    const held = {};
    for (let i = 0; i < localStorage.length; i++) {
      const name = localStorage.key(i);
      if (name !== null) held[name] = localStorage.getItem(name);
    }
    return held;
  });
}

const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
/** Where a PNG keeps its width and its height: after the eight bytes of its head and the eight of its first chunk's length and name. */
const PNG_WIDTH_AT = 16;
const PNG_HEIGHT_AT = 20;

/** The width and height a PNG says it has, read from its first chunk. Throws on bytes that are no PNG. */
export function pngSize(bytes) {
  if (bytes.length < PNG_HEIGHT_AT + 4 || PNG_HEAD.some((b, i) => bytes[i] !== b) || bytes.toString('latin1', 12, PNG_WIDTH_AT) !== 'IHDR') throw new Error('These bytes are no PNG.');
  return { width: bytes.readUInt32BE(PNG_WIDTH_AT), height: bytes.readUInt32BE(PNG_HEIGHT_AT) };
}

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** What a PNG's first chunk says after its size: bits a sample, the kind of colour, and whether its rows are woven. */
const PNG_BITS_AT = 24;
const PNG_COLOUR_AT = 25;
const PNG_WOVEN_AT = 28;
/** The kinds of colour read here, by the bytes a pixel: red, green, blue; and those with how far it is see-through. */
const PNG_BYTES_A_PIXEL = { 2: 3, 6: 4 };
const PNG_BITS = 8;
const OPAQUE = 255;

/**
 * The pixels of a PNG, four bytes each (red, green, blue, how far see-through), row by row from the top:
 * { width, height, data }. Read with node's own inflate and the five filters of a PNG's rows, so that the walk
 * can look at the very bytes of a still it kept (tools/lib/walk-list.mjs, ringSides) with no browser and no
 * package. It reads what the page's canvas writes: eight bits a sample, colour with or without the fourth
 * byte, rows not woven; anything else is refused by name.
 * @param {Buffer} bytes a PNG
 */
export function pngPixels(bytes) {
  const { width, height } = pngSize(bytes);
  const [bits, colour, woven] = [bytes[PNG_BITS_AT], bytes[PNG_COLOUR_AT], bytes[PNG_WOVEN_AT]];
  const per = PNG_BYTES_A_PIXEL[colour];
  if (bits !== PNG_BITS || per === undefined || woven !== 0) throw new Error(`This PNG is not read here: ${bits} bits a sample, colour kind ${colour}${woven ? ', woven rows' : ''}.`);
  const parts = [];
  for (let at = PNG_HEAD.length; at + 8 <= bytes.length;) {
    const length = bytes.readUInt32BE(at);
    if (bytes.toString('latin1', at + 4, at + 8) === 'IDAT') parts.push(bytes.subarray(at + 8, at + 8 + length));
    at += length + 12;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const row = width * per;
  if (raw.length !== (row + 1) * height) throw new Error(`This PNG holds ${raw.length} bytes of rows, not the ${(row + 1) * height} of ${width} x ${height}.`);
  const data = new Uint8Array(width * height * 4);
  let before = new Uint8Array(row);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (row + 1)];
    const line = raw.subarray(y * (row + 1) + 1, (y + 1) * (row + 1));
    const now = new Uint8Array(row);
    for (let i = 0; i < row; i++) {
      const left = i >= per ? now[i - per] : 0;
      const up = before[i];
      const corner = i >= per ? before[i - per] : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) { const p = left + up - corner; const [a, b, c] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)]; add = a <= b && a <= c ? left : b <= c ? up : corner; }
      else if (filter !== 0) throw new Error(`This PNG's row ${y} has the filter ${filter}, which no PNG has.`);
      now[i] = (line[i] + add) & OPAQUE;
    }
    for (let x = 0; x < width; x++) {
      const [from, to] = [x * per, (y * width + x) * 4];
      data[to] = now[from]; data[to + 1] = now[from + 1]; data[to + 2] = now[from + 2]; data[to + 3] = per === 4 ? now[from + 3] : OPAQUE;
    }
    before = now;
  }
  return { width, height, data };
}

/**
 * One picture of the game as it stands, written as a PNG. Gives { file, bytes, sha256, width, height }.
 * `options` are gamePng's (the interface on or off, the alpha of the drawing).
 */
export async function keepStill(page, file, options = {}) {
  const { png, ...still } = await stillBytes(page, options);
  mkdirSync(dirname(at(file)), { recursive: true });
  writeFileSync(at(file), png);
  return { file, ...still };
}

/**
 * One picture of the game as it stands, as the bytes of a PNG and written nowhere: { png, bytes, sha256,
 * width, height }. For a clip, whose pictures go to the encoder as they come (tools/views.mjs, writeClip).
 */
export async function stillBytes(page, options = {}) {
  const png = pngBytes(await call(page, 'gamePng', options));
  return { png, bytes: png.length, sha256: sha256(png), ...pngSize(png) };
}

/**
 * A ride loaded for a picture, DRAWN ONCE BEFORE ITS STEPS ARE TAKEN. The page asks for files at a ride's load
 * (the layouts of the window's family, 76 of them in the upright phone, MEASURED Dec 9, 2026, MT), and the
 * scene lays a damage number at its birth by what the page holds then (src/scenes/level/model.ts,
 * stackNumbers): steps taken before the files came gave another picture of the same step than steps taken
 * after them, and by turns where the two raced (tests/capture/ride-load.test.ts has the figures). A picture
 * waits for what the page asked for (src/app/game.ts, draw), so after one the ride is stepped as a player's
 * page plays it. The picture is kept nowhere: `before` says its bytes, sha256, width and height, `info` what
 * the page said of the ride. `picture` are gamePng's options, as the view's own pictures are asked.
 * Every tool that draws a ride loads it here and by no call of its own.
 * @param {{ evaluate(f: unknown, given?: unknown): Promise<unknown> }} page
 * @param {unknown} replay the replay's file as it was read
 */
export async function loadRide(page, replay, picture = {}) {
  const info = await call(page, 'loadReplay', replay);
  const { png: _png, ...before } = await stillBytes(page, picture);
  return { info, before };
}

// A still with its list turned to its end (the lead's row for T53, Dec 6, 2026, 8:51 AM MT). The list is moved
// as a player's mouse wheel moves it (src/app/game.ts, onWheel: the list under the pointer), and nothing of the
// game is set from outside.
// PICK (the contract's Game says nowhere which lists a screen holds or where they lie: src/contracts/game.ts;
// the plan names no place for the wheel): the wheel is tried at the window's MIDDLE first, then at the middles
// of the window's halves, then at the middles of its quarters (WHEEL_PLACES), one window's height a turn, and
// the list is the first of these places where a turn moves the picture. So no place of a screen and no length
// is typed here. A place where the pointer alone moves the picture (a control that lights under it) is passed
// over with no turn: what moves there is no list. A screen with no list at any of the places is refused by
// name. The middle alone was the pick until Dec 9, 2026: the Defeat inside a ring lays its list in a right
// column on the sideways phone, and the wheel at the middle met the box beside it. To undo: a door of the page
// that names its lists and their boxes, and the wheel is turned over each.

/** The words a still may ask of its list: the views' own list (tools/lib/views-read.mjs), given on from here. */
export { SCROLLS };
/** The most turns of the wheel before a list is called one that never stands still: a bound of this tool, no number of the game. */
export const TURNS_MOST = 32;
/** How long the page is given to hear one turn of the wheel, in milliseconds: a wait of this tool. */
const WHEEL_HEARD_MS = 5000;

/**
 * The places of a window where the hand tries its wheel, in the order tried, each a share of the window's
 * width and of its height: the middle, the middles of the two halves side by side and of the two halves one
 * over the other, the middles of the four quarters. Halves and quarters of a window: a pick of this tool
 * (above), no number of the game.
 */
export const WHEEL_PLACES = Object.freeze([
  { name: 'the window\'s middle', x: 1 / 2, y: 1 / 2 },
  { name: 'the middle of the window\'s right half', x: 3 / 4, y: 1 / 2 },
  { name: 'the middle of the window\'s left half', x: 1 / 4, y: 1 / 2 },
  { name: 'the middle of the window\'s lower half', x: 1 / 2, y: 3 / 4 },
  { name: 'the middle of the window\'s upper half', x: 1 / 2, y: 1 / 4 },
  { name: 'the middle of the window\'s lower right quarter', x: 3 / 4, y: 3 / 4 },
  { name: 'the middle of the window\'s lower left quarter', x: 1 / 4, y: 3 / 4 },
  { name: 'the middle of the window\'s upper right quarter', x: 3 / 4, y: 1 / 4 },
  { name: 'the middle of the window\'s upper left quarter', x: 1 / 4, y: 1 / 4 },
].map((p) => Object.freeze(p)));

/**
 * The hand that turns a real page's wheel: `picture()` names the picture as it stands (the sha256 of the
 * game's own PNG), `rest(k)` lays the pointer on the k-th of `places` (WHEEL_PLACES by name) with no turn, and
 * `turn(way)` turns one window's height down (1) or up (-1) where the pointer rests (the window's middle until
 * it is laid elsewhere) and comes back when the page has heard the wheel.
 * @param {{ mouse: { move(x: number, y: number): Promise<unknown>, wheel(dx: number, dy: number): Promise<unknown> }, evaluate(f: unknown, given?: unknown): Promise<unknown> }} page
 * @param {{ name: string, width: number, height: number }} window
 * @param {(() => Promise<string>) | Record<string, unknown>} [picture] another way to name the picture, or gamePng's options
 */
export function wheelHand(page, window, picture = {}) {
  const pointOf = (place) => [window.width * place.x, window.height * place.y];
  let [x, y] = pointOf(WHEEL_PLACES[0]);
  const named = typeof picture === 'function' ? picture : async () => sha256(pngBytes(await call(page, 'gamePng', picture)));
  return {
    picture: named,
    places: WHEEL_PLACES.map((p) => p.name),
    rest: async (k) => {
      const place = WHEEL_PLACES[k];
      if (place === undefined) throw new Error(`the hand has no place ${k} to rest at: it has ${WHEEL_PLACES.length}`);
      [x, y] = pointOf(place);
      await page.mouse.move(x, y);
    },
    turn: async (way) => {
      // The page's own listener is on its canvas; this one, on the window, hears the same turn after it.
      await page.evaluate(() => { window.__wheelHeard = new Promise((heard) => window.addEventListener('wheel', () => heard(true), { once: true })); });
      await page.mouse.move(x, y);
      await page.mouse.wheel(0, way * window.height);
      const heard = await page.evaluate((ms) => Promise.race([window.__wheelHeard, new Promise((late) => setTimeout(() => late(false), ms))]), WHEEL_HEARD_MS);
      if (heard !== true) throw new Error(`the wheel never reached the page of the window ${window.name} (turned at ${x} by ${y})`);
    },
  };
}

/**
 * Turn the list under the hand to its end: down, a turn at a time, until a turn leaves the picture as it was.
 * A hand that can rest at places (`places`, `rest`) is laid on each in its order until a first turn moves the
 * picture: there the list lies. A place where the pointer alone moves the picture is passed over with no turn.
 * Gives { first, end, turns } and, of a hand with places, `place`: the picture before, the picture at the end,
 * the turns that moved it, and the name of the place it was turned at.
 * Throws where no first turn moves anything (no list there, or one that is whole in its box), the pointer
 * laid back on the hand's first place; and where the picture still moves after `most` turns.
 * @param {{ picture(): Promise<string>, turn(way: number): Promise<void>, places?: readonly string[], rest?(k: number): Promise<void> }} hand
 */
export async function turnToEnd(hand, most = TURNS_MOST) {
  const first = await hand.picture();
  const places = typeof hand.rest === 'function' && Array.isArray(hand.places) ? hand.places : null;
  let end = first;
  let place;
  const tried = [];
  for (let k = 0; k < (places === null ? 1 : places.length) && end === first; k++) {
    if (places !== null) {
      await hand.rest(k);
      // The pointer alone moved the picture: a control lit under it. A turn here would prove no list.
      if ((await hand.picture()) !== first) { tried.push(`${places[k]} (the pointer alone moves the picture there: no turn)`); continue; }
      tried.push(places[k]);
    }
    await hand.turn(1);
    const now = await hand.picture();
    if (now !== first) { end = now; place = places === null ? undefined : places[k]; }
  }
  if (end === first) {
    if (places === null) throw new Error('no list under the window\'s middle moved when the wheel was turned: the view asks a list at its end, and the screen that stands holds none there, or one that is whole in its box');
    await hand.rest(0);
    throw new Error(`no list moved when the wheel was turned at any of the ${places.length} places of the window (${tried.join('; ')}): the view asks a list at its end, and the screen that stands holds none at these places, or one that is whole in its box`);
  }
  for (let turns = 1; turns < most; turns++) {
    await hand.turn(1);
    const now = await hand.picture();
    if (now === end) return { first, end, turns, ...(place === undefined ? {} : { place }) };
    end = now;
  }
  throw new Error(`the picture still moves after ${most} turns of the wheel: this is no list that comes to an end`);
}

/**
 * Turn the list back to where it stood before turnToEnd: as many turns up where the hand rests, and the picture must be the first
 * one again, so that the still after this one is not a turned one unsaid.
 * @param {{ picture(): Promise<string>, turn(way: number): Promise<void> }} hand
 * @param {{ first: string, turns: number }} turned
 */
export async function turnBack(hand, turned) {
  for (let k = 0; k < turned.turns; k++) await hand.turn(-1);
  const now = await hand.picture();
  if (now !== turned.first) throw new Error(`the list did not come back to where it stood: after ${turned.turns} turns up the picture is ${now.slice(0, 12)}, and it was ${turned.first.slice(0, 12)} before the list was turned`);
}

/**
 * The door by which the walk's hand reaches the lists of a real page (tools/lib/walk-list.mjs, bringLists and
 * putBack): `lists()` is the page's own word of its lists (window.game.lists(), src/app/list-boxes.ts: each by
 * its name, its box in the canvas's pixels, how far it can move and has), `turn(list, by)` one turn of the wheel
 * over the list's middle by so many of the list's own pixels, heard by the page as a player's wheel is (src/app/
 * game.ts, onWheel: the list under the pointer), and two pictures of the page's clock awaited after it.
 * THE WHEEL IS SENT WITH NO MOVE OF THE POINTER (the browser's own door, Input.dispatchMouseEvent of a
 * mouseWheel at the place): a pointer laid over a list could light a control under it, in this still and in
 * the ones after it. The place is the list's middle brought from the canvas's pixels to the page's by the
 * canvas's own box (as tools/playproof.mjs `pagePoint` does); the turn is the list's pixels over the window's
 * device scale, since the page takes a turn in the page's pixels and lays it by that scale. `pxPerUnit()` is the
 * canvas's pixels a unit of the layout, by which the hand lays a file's place: the layout's scale by the
 * window's device scale, the page's own rule (src/ui/window-rule.ts, place: pxPerUnit = scale * d). No number
 * of the game is typed here. Gives null where the page has no such word of its lists: the hand then does nothing.
 * @param {{ evaluate(f: unknown, given?: unknown): Promise<unknown> }} page
 * @param {{ send(method: string, params: object): Promise<unknown> }} session the page's session (context.newCDPSession(page))
 */
export async function wheelDoor(page, session) {
  const has = await page.evaluate(() => typeof window.game?.lists === 'function' && typeof window.game?.core?.window === 'function');
  if (has !== true) return null;
  return {
    lists: () => page.evaluate(() => window.game.lists()),
    pxPerUnit: () => page.evaluate(() => window.showcase.layout().scale * window.game.core.window().deviceScale),
    turn: async (list, by) => {
      const on = await page.evaluate(() => {
        const box = document.querySelector('canvas').getBoundingClientRect();
        const layout = window.showcase.layout();
        return { left: box.left, top: box.top, perX: box.width / layout.widthPx, perY: box.height / layout.heightPx, deviceScale: window.game.core.window().deviceScale };
      });
      const sideways = list.axis === 'x';
      await session.send('Input.dispatchMouseEvent', {
        type: 'mouseWheel', pointerType: 'mouse',
        x: on.left + (list.x + list.width / 2) * on.perX, y: on.top + (list.y + list.height / 2) * on.perY,
        deltaX: sideways ? by / on.deviceScale : 0, deltaY: sideways ? 0 : by / on.deviceScale,
      });
      await page.evaluate(() => new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn))));
    },
  };
}

/**
 * The door of a real page's focus, for the walk's hand on it (tools/lib/walk-list.mjs, bringFocus and
 * focusBack): `focus()` the id the page's focus stands on, by the page's own word (window.game.focus(): none
 * while no key was the last device); `press(key)` one key pressed and let go as a player's hand does, and two
 * of the page's frames after it; `controls()` the page's controls and `placed(id)` what it says of one's
 * place (its drawn box in the picture's pixels, `unseen` where a list hides it); `pxPerUnit()` the picture's
 * pixels a unit of the layout (the page's scale by the window's device scale: the ring's lines are laid by
 * it). No pointer is moved or pressed. Gives null where the page has no such word of its focus.
 * @param {{ evaluate(f: unknown, given?: unknown): Promise<unknown>, keyboard: { press(key: string): Promise<unknown> } }} page
 */
export async function keysDoor(page) {
  const has = await page.evaluate(() => typeof window.game?.focus === 'function' && typeof window.game?.controls === 'function' && typeof window.game?.placed === 'function' && typeof window.game?.core?.window === 'function');
  if (has !== true) return null;
  return {
    focus: () => page.evaluate(() => window.game.focus()),
    press: async (key) => {
      await page.keyboard.press(key);
      await page.evaluate(() => new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn))));
    },
    controls: () => page.evaluate(() => window.game.controls().map((c) => ({ id: c.id, enabled: c.enabled }))),
    placed: (id) => page.evaluate((asked) => window.game.placed(asked), id),
    pxPerUnit: () => page.evaluate(() => window.showcase.layout().scale * window.game.core.window().deviceScale),
  };
}

/** A still's record in words, where its list was turned: how far, in how many turns, and the picture it was before. */
export const turnedWords = (r) => (typeof r.scroll === 'string' ? `; its list turned to its ${r.scroll} by ${r.turns} ${r.turns === 1 ? 'turn' : 'turns'} of the wheel at ${typeof r.wheelAt === 'string' ? r.wheelAt : 'the window\'s middle'} (the picture before the wheel: sha256 ${String(r.plainSha256).slice(0, 12)})` : '');

/** A still's record in words, where it stands some calls of the loop after its ride's last step: how many, and the picture of the step itself it was held against. */
export const afterEndSaid = (r) => (Number.isInteger(r.afterEnd) ? `; ${r.afterEnd} ${r.afterEnd === 1 ? 'call' : 'calls'} of the loop after the ride's last step, in the death moment${typeof r.endSha256 === 'string' ? ` (the picture of the step itself is another: sha256 ${r.endSha256.slice(0, 12)})` : ''}` : '');
