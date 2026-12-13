// node tests/capture/live-pairs.mjs [--window ipad,phoneUpright] [--dist DIR] [--out DIR]
// THE ONE MEASURE OF ROW O3482 ON THE LIVE ADDRESS (the keeper's pick 2586 of Dec 13, 2026, 5:36 AM MT: "the
// same pairs (the three touch windows; the title and the first Level up choice; by pixels against by points
// with the device's scale) on the LIVE address"; the lead's cap99 of Dec 12, 2026, 9:15 PM MT: "Count the pixels
// that differ and send the two stills of the worst pair on one sheet"; his cap100 of 10:42 PM closed the
// DRIVEN address and left this one: "The LIVE address is not measured and stays UNKNOWN").
//
// WHAT IT DOES: the BUILT page (this tree's dist/, or the folder of --dist) is served on this machine and, for
// every TOUCH window asked (all three unless --window names some), opened on the LIVE address TWICE:
//   BY POINTS  as the window's device opens it, by the one opener of a live page (tools/lib/game-page.mjs,
//              openLivePage: the size in points, the device's scale, touch); the opener says what the page
//              laid and stops where the family is not the window's own;
//   BY PIXELS  as the capture's opener of the DRIVEN page opens a window (openGamePage: the window's pixels at
//              one px a point, touch as the plan's shape says), but on the PLAIN address. This opening is the
//              thing measured, so it is this tool's own and stops on no family: what the page laid is said.
// In each opening TWO screens are taken as the browser draws the page (what a device shows): the TITLE as it
// stands with RIDE, and THE FIRST LEVEL UP CHOICE of a ride begun by RIDE and steered by real keys on the
// page's own clock (a self-pause of the page is resumed by the page's own door). A screen is taken AT REST:
// still after still, a span apart, until two in a row are the same picture, byte for byte; those two are
// kept. A hand is dealt card by card, and under software drawing the deal outlasts any fixed wait (seen Dec
// 13, 2026, 5:57 AM MT: four seconds after the hand stood its second card was half faded in). Where a screen
// does not come to rest in REST_STILLS stills it is measured as it moves and SAID NOT AT REST. What parts
// the two stills kept is THE FLOOR of the measure: none at rest.
// THE FIGURE of a pair (by pixels against by points): the pixels with any channel other; those with a channel
// other by more than EDGE (this tool's own bound for "past the edge smoothing of the drawing", no number of
// the game); the greatest step of a channel; the box of the pixels past EDGE. Two sizes are said as such and
// every pixel is counted. A screen that one of the two openings did not reach is NOT MEASURED, said with its
// reason, and is never counted as a pair that agrees.
// SAID BESIDE EVERY HAND, NOT HELD: a live ride runs on the page's own clock, so two rides are not one ride:
// the tick of the hand, the cards and the field under it are each ride's own. The hand's figure therefore
// bounds what the two openings part by from above; the title's has no ride in it.
// THE SHEET: the two stills of the worst pair (among the pairs at rest, where there is one) side by side, made
// ONLY where this tool has proved that they differ (the count and both sums are said in the sheet's line).
// WHAT IT DOES NOT DO: it builds nothing, plays and writes no stored ride, calls no git, judges no look.
// WRITES: --out (out/work/live-pairs by default): measure.json, the stills, sheet.png where one is made.
// Last line: `live-pairs: MEASURED ...` or `live-pairs: NOT ALL MEASURED ...`; exit code 0 only where every
// pair asked was measured.
// No number of the game is typed: the windows are the config's, the shapes the data's; the spans and bounds
// below are this tool's own patience.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { args, at, mt, writeJson } from '../../tools/lib.mjs';
import { deviceWindow, laidOf, openLivePage, windowsAsked } from '../../tools/lib/game-page.mjs';
import { blank, decodePng, encodePng, fit, paste, sha256 } from '../../tools/lib/png.mjs';
import { knownWords } from '../../tools/lib/replay-run.mjs';

/** Where the measure lies unless --out says another folder. */
export const OUT = 'out/work/live-pairs';
/** The command's words (tools/lib/replay-run.mjs, knownWords). */
export const WORDS = { window: 'value', dist: 'value', out: 'value' };
/** A channel's step past which a pixel counts as more than edge smoothing: a bound of this tool. */
export const EDGE = 16;
/** The two openings, in the order they are made, and the two screens. */
export const WAYS = ['points', 'pixels'];
export const SCREENS = ['title', 'hand'];
/** The word of a pair that was not measured. */
export const NOT_MEASURED = 'NOT MEASURED';
/** The tool's own patience, in milliseconds: the page and its Title, the ride's first step, the first hand (the holds of a key summed), one hold of a key, the span between two stills of a screen. */
export const SPANS = { title: 60_000, start: 120_000, hand: 300_000, steer: 500, settle: 2_000 };
/** How many holds of a key in a row the ride's tick may stand still, the page not under its Pause, before the ride is given up: this tool's patience. */
export const STILL_HOLDS = 40;
/** How many stills of a screen are taken at most, after the first, while it has not come to rest: this tool's patience. */
export const REST_STILLS = 30;
/** The word of a screen that did not come to rest. */
export const NOT_AT_REST = 'NOT AT REST';
/** The real keys held, one after the other. */
const KEYS = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
/** The page's own names of the two controls pressed and of the hand's screen (the data's and the flow's; tests/capture/live-ride-hands.mjs presses the first two the same way). */
export const RIDE = 'menu.title.ride';
export const RESUME = 'run.pause.resume';
export const HAND = 'level_up';
/** The page's own name of the screen of its Pause. */
export const PAUSE = 'pause';
/** The sheet's greatest size, in px, and the gap between its two stills: bounds of this tool. */
const SHEET = { width: 2400, height: 1400, gap: 16 };

/**
 * The browser's context of a window opened BY PIXELS: what openGamePage of tools/lib/game-page.mjs opens
 * (tests/capture/live-pairs.test.ts holds the two equal by the opener's own text).
 * @param {{ width: number, height: number, touch?: boolean }} window
 */
export function pixelsContext(window) {
  return { viewport: { width: window.width, height: window.height }, deviceScaleFactor: 1, hasTouch: window.touch === true };
}

/**
 * The pixels of two pictures that differ. Two sizes: every pixel of the greater is counted and nothing else is said.
 * @param {Uint8Array} aBytes a PNG
 * @param {Uint8Array} bBytes a PNG
 */
export function differ(aBytes, bBytes) {
  const a = decodePng(aBytes);
  const b = decodePng(bBytes);
  const sizes = [[a.width, a.height], [b.width, b.height]];
  if (a.width !== b.width || a.height !== b.height) return { sizes, sameSize: false, pixels: Math.max(a.width * a.height, b.width * b.height), any: null, pastEdge: null, greatest: null, box: null };
  let any = 0; let past = 0; let greatest = 0;
  let x0 = a.width; let y0 = a.height; let x1 = -1; let y1 = -1;
  for (let i = 0; i < a.data.length; i += 4) {
    const d = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2]), Math.abs(a.data[i + 3] - b.data[i + 3]));
    if (d === 0) continue;
    any += 1;
    if (d > greatest) greatest = d;
    if (d > EDGE) {
      past += 1;
      const p = i / 4; const x = p % a.width; const y = (p - x) / a.width;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return { sizes, sameSize: true, pixels: a.width * a.height, any, pastEdge: past, greatest, box: past > 0 ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : null };
}

/** A figure in words. */
export const told = (d) => (d.sameSize ? `${d.any} of ${d.pixels} px differ, ${d.pastEdge} past ${EDGE} of 255, the greatest step ${d.greatest}${d.box ? `, the box of those past ${EDGE}: ${d.box.join(',')}` : ''}` : `TWO SIZES, ${d.sizes[0].join(' by ')} and ${d.sizes[1].join(' by ')} px: every one of ${d.pixels} px counted`);

/** How heavy a figure is: the pixels past EDGE, then the pixels of any difference; two sizes weigh every pixel. */
const weight = (d) => (d.sameSize ? [d.pastEdge, d.any] : [d.pixels, d.pixels]);

/** Whether a measured pair's screen was at rest in both openings (a row that says nothing of rest is taken as at rest). */
const atRest = (row) => row.rest?.points !== false && row.rest?.pixels !== false;

/**
 * The worst of the measured pairs: the most pixels past EDGE, then the most pixels of any difference; the
 * first of the rows at a tie. Among the pairs whose screen was at rest in both openings where there is one (a
 * screen that moves differs from itself); among all the measured where none was at rest. Null where no pair
 * was measured.
 * @param {{ measured: boolean, differ?: ReturnType<typeof differ>, rest?: { points: boolean, pixels: boolean } | null }[]} rows
 */
export function worstOf(rows) {
  const measured = rows.filter((row) => row.measured);
  const still = measured.filter(atRest);
  let worst = null;
  for (const row of still.length ? still : measured) {
    if (worst === null || weight(row.differ)[0] > weight(worst.differ)[0] || (weight(row.differ)[0] === weight(worst.differ)[0] && weight(row.differ)[1] > weight(worst.differ)[1])) worst = row;
  }
  return worst;
}

/**
 * The sheet of two stills side by side, the first on the left: made ONLY where the two are proved to differ
 * (another sum, and a pixel that differs or another size). Null otherwise: a sheet of two equal stills is not made.
 * @param {Uint8Array} leftBytes
 * @param {Uint8Array} rightBytes
 * @returns {{ bytes: Uint8Array, size: number[], proved: string } | null}
 */
export function sheetOf(leftBytes, rightBytes) {
  const sums = [sha256(leftBytes), sha256(rightBytes)];
  const d = differ(leftBytes, rightBytes);
  if (sums[0] === sums[1] || (d.sameSize && d.any === 0)) return null;
  const each = { width: Math.floor((SHEET.width - SHEET.gap) / 2), height: SHEET.height };
  const left = fit(decodePng(leftBytes), each.width, each.height);
  const right = fit(decodePng(rightBytes), each.width, each.height);
  const made = blank(left.width + SHEET.gap + right.width, Math.max(left.height, right.height), [255, 0, 255, 255]);
  paste(made, left, 0, 0);
  paste(made, right, left.width + SHEET.gap, 0);
  return { bytes: encodePng(made), size: [made.width, made.height], proved: `the two stills differ: ${told(d)}; sha256 ${sums[0].slice(0, 12)} and ${sums[1].slice(0, 12)}` };
}

/** A promise given up after `ms` with the words `what`: a call into a page has no limit of its own. */
function within(promise, ms, what) {
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(what)), ms); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

/**
 * A fresh page of the built site ON THE LIVE ADDRESS in a window opened BY PIXELS (pixelsContext): the opening
 * this tool measures. What the page laid is read and said in one line; nothing stops it, whatever the family.
 * Every request that leaves this machine is refused and kept by name, as the openers do.
 * @param {import('playwright-core').Browser} browser
 * @param {string} baseUrl
 * @param {{ name: string, width: number, height: number, touch?: boolean }} asked the window (not named `window`: the
 *   functions handed to the page below say `window` and mean the page's own)
 * @param {{ say: (line: string) => void, patienceMs?: number }} options
 */
export async function openLiveByPixels(browser, baseUrl, asked, { say, patienceMs = SPANS.title }) {
  const own = deviceWindow(asked.name);
  const shape = pixelsContext(asked);
  const context = await browser.newContext({ ...shape, colorScheme: 'dark', reducedMotion: 'no-preference' });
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
  let laid;
  try {
    await page.goto(baseUrl, { waitUntil: 'load', timeout: patienceMs });
    await within(page.evaluate(() => window.showcase.ready), patienceMs, `the page did not say ready in ${patienceMs} ms`);
    laid = await within(laidOf(page), patienceMs, `the page did not answer its layout in ${patienceMs} ms`);
  } catch (e) {
    await context.close();
    throw new Error(`The live page did not open as the game's in the window "${asked.name}" by pixels: ${String(e.message ?? e).split('\n')[0]}${faults.length ? ` (${faults.join('; ')})` : ''}`);
  }
  const line = `${asked.name}: opened BY PIXELS (${shape.viewport.width} by ${shape.viewport.height} px at ${shape.deviceScaleFactor} px a point, ${shape.hasTouch ? 'touch' : 'no touch'}); the page laid the family ${laid.family} at scale ${laid.scale}; the window's own family is ${own.family}${laid.family === own.family ? '' : ': ANOTHER FAMILY, measured as it is'}`;
  say(line);
  return { page, context, outside, faults, own, laid, line, close: () => context.close() };
}

/** What the page says of the ride now. */
const now = (page) => page.evaluate(() => {
  const g = window.game;
  const s = g.state();
  return { screen: g.screen().id, tick: s === null || s === undefined ? null : s.clock.tick, over: s?.run?.overlay?.kind ?? null };
});

/**
 * A screen AT REST: stills of the page as the browser draws it, a span apart, until two in a row are the same,
 * byte for byte, or REST_STILLS were taken after the first. The last two are handed, with whether they are the
 * same (`rest`) and how many stills were taken.
 */
async function rested(page, spans) {
  let before = await page.screenshot({ type: 'png' });
  for (let taken = 2; ; taken++) {
    await page.waitForTimeout(spans.settle);
    const after = await page.screenshot({ type: 'png' });
    const rest = sha256(before) === sha256(after);
    if (rest || taken > REST_STILLS) return { stills: [before, after], rest, taken };
    before = after;
  }
}

/**
 * The two screens of ONE opened page: the Title as it stands with RIDE, then the first hand of a ride begun by
 * RIDE and steered by real keys. Each as `{ stills: [bytes, bytes], rest, taken, at }` (the two stills kept,
 * whether the screen was at rest, the stills taken), or `{ stills: null, why }` where the page did not come to
 * it in this tool's patience.
 * @param {{ waitForFunction: Function, evaluate: Function, keyboard: { down: Function, up: Function }, waitForTimeout: Function, screenshot: Function }} page
 * @param {(line: string) => void} say
 * @param {typeof SPANS} [spans]
 */
export async function twoScreens(page, say, spans = SPANS) {
  const none = (why) => ({ stills: null, why });
  const stands = await page.waitForFunction((ride) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === ride && c.enabled), RIDE, { timeout: spans.title }).then(() => true, () => false);
  if (!stands) {
    const why = `the Title did not stand with RIDE in ${spans.title} ms: ${JSON.stringify(await now(page))}`;
    return { title: none(why), hand: none(`no ride was begun: ${why}`) };
  }
  const title = { ...await rested(page, spans), at: await now(page) };
  await page.evaluate((ride) => { window.game.pressControl(ride); }, RIDE);
  const began = await page.waitForFunction(() => (window.game.state()?.clock.tick ?? 0) > 0, null, { timeout: spans.start }).then(() => true, () => false);
  if (!began) return { title, hand: none(`no ride began in ${spans.start} ms after RIDE: ${JSON.stringify(await now(page))}`) };
  let resumed = 0;
  let still = 0;
  let last = await now(page);
  for (let k = 0, held = 0; last.screen !== HAND && held < spans.hand; k++, held += spans.steer) {
    if (last.screen === PAUSE) { await page.evaluate((resume) => { window.game.pressControl(resume); }, RESUME); resumed += 1; }
    const key = KEYS[k % KEYS.length];
    await page.keyboard.down(key);
    await page.waitForTimeout(spans.steer);
    await page.keyboard.up(key);
    const next = await now(page);
    still = next.screen !== PAUSE && next.screen !== HAND && next.tick === last.tick ? still + 1 : 0;
    last = next;
    if (still >= STILL_HOLDS) return { title, hand: none(`the ride's tick stood still over ${STILL_HOLDS} holds of a key, the page not under its Pause (resumed ${resumed} time(s) before): ${JSON.stringify(last)}`) };
  }
  if (last.screen !== HAND) return { title, hand: none(`no hand stood after ${spans.hand} ms of holds of a key (the page's own Pause resumed ${resumed} time(s)): ${JSON.stringify(last)}`) };
  say(`the first hand stands: ${JSON.stringify(last)}; the page's own Pause was resumed ${resumed} time(s) on the way`);
  const hand = await rested(page, spans);
  const at = await now(page);
  if (at.screen !== HAND) return { title, hand: none(`the hand did not stay while its stills were taken: ${JSON.stringify(at)}`) };
  return { title, hand: { ...hand, at } };
}

/**
 * THIS CHECK'S OWN RIDE ON A PAGE HANDED TO IT, for the proof of row O3077 (tests/capture/ride-land.test.ts: a
 * check that begins a ride by the tool's door and keeps a picture is ridden on a page of words whose land
 * enters first, and must shoot no picture of the ride before the ride's first step). It is `twoScreens`
 * itself, the one place this check presses RIDE and shoots: no browser is opened and nothing is written.
 * @param {Parameters<typeof twoScreens>[0]} page
 * @param {{ say: (line: string) => void }} with_
 */
export const shootsOn = (page, { say }) => twoScreens(page, say);

/**
 * The measure of every window asked. `open(way, window)`: an opened page of that window by 'points' or by
 * 'pixels' (`{ page, laid, faults, outside, close }`); it throws where the window is not to be measured.
 * @param {{ windows: { name: string }[], open: (way: string, window: object) => Promise<any>, say: (line: string) => void, out?: string | null, spans?: typeof SPANS }} asked
 * @returns {Promise<{ ok: boolean, rows: object[], openings: object[], stills: Record<string, Uint8Array[]> }>} `stills`: for each
 *   measured pair, by `<window>-<screen>`, its two stills, by pixels and by points
 */
export async function measurePairs({ windows, open, say, out = null, spans = SPANS }) {
  const rows = [];
  const openings = [];
  const stills = {};
  for (const window of windows) {
    const taken = {};
    for (const way of WAYS) {
      const row = { window: window.name, way, opened: false, laid: null, why: null, faults: [], outside: [], at: {} };
      openings.push(row);
      let opened = null;
      try {
        opened = await open(way, window);
        row.opened = true;
        row.laid = opened.laid;
        const screens = await twoScreens(opened.page, (line) => say(`${window.name} by ${way}: ${line}`), spans);
        taken[way] = screens;
        for (const screen of SCREENS) row.at[screen] = screens[screen].stills === null ? { why: screens[screen].why } : screens[screen].at;
      } catch (e) {
        row.why = String(e.message ?? e).split('\n')[0];
        say(`${window.name} by ${way}: NOT OPENED OR NOT RIDDEN: ${row.why}`);
      } finally {
        if (opened !== null) {
          row.faults = [...opened.faults];
          row.outside = [...opened.outside];
          await opened.close();
          say(`${window.name} by ${way}: the page said ${row.faults.length} fault(s)${row.faults.length ? `: ${row.faults.join(' | ')}` : ''}; requests that would have left this machine, all refused: ${row.outside.length}${row.outside.length ? `: ${row.outside.join(', ')}` : ''}`);
        }
      }
    }
    for (const screen of SCREENS) {
      const base = `${window.name}-${screen}`;
      const row = { window: window.name, screen, measured: false, why: null, files: null, sha256: null, differ: null, floor: null, rest: null, taken: null };
      rows.push(row);
      const lacks = WAYS.filter((way) => taken[way] === undefined || taken[way][screen].stills === null);
      if (lacks.length) {
        row.why = lacks.map((way) => `by ${way}: ${taken[way] === undefined ? 'the window was not opened or not ridden' : taken[way][screen].why}`).join('; ');
        say(`${window.name} ${screen}: ${NOT_MEASURED}: ${row.why}`);
        continue;
      }
      // The still kept of a screen is the later of its two: the same picture as the earlier where the screen is at rest.
      const [pointsBefore, points] = taken.points[screen].stills;
      const [pixelsBefore, pixels] = taken.pixels[screen].stills;
      row.measured = true;
      stills[base] = [pixels, points];
      row.files = [`${base}-pixels.png`, `${base}-points.png`];
      row.sha256 = [sha256(pixels), sha256(points)];
      row.differ = differ(pixels, points);
      row.floor = { points: differ(pointsBefore, points), pixels: differ(pixelsBefore, pixels) };
      row.rest = { points: taken.points[screen].rest, pixels: taken.pixels[screen].rest };
      row.taken = { points: taken.points[screen].taken, pixels: taken.pixels[screen].taken };
      const rest = (way) => (row.rest[way] ? `at rest after ${row.taken[way]} stills` : `${NOT_AT_REST} after ${row.taken[way]} stills, ${told(row.floor[way])}`);
      if (out !== null) {
        writeFileSync(join(out, row.files[0]), pixels);
        writeFileSync(join(out, row.files[1]), points);
      }
      say(`${window.name} ${screen}, by pixels against by points: ${told(row.differ)}; the screen by points ${rest('points')}; by pixels ${rest('pixels')}`);
    }
  }
  return { ok: rows.length > 0 && rows.every((row) => row.measured), rows, openings, stills };
}

/**
 * The command. `doors`: what starts the browser and the server (tools/browser.mjs), handed in so that a test
 * can ride the command without either; where none is handed they are loaded here.
 * @param {{ _?: string[], [word: string]: unknown }} [a] the words of the command line (tools/lib.mjs, args)
 * @param {{ launch: Function, serveDist: Function } | null} [doors]
 */
export async function main(a = args(), doors = null) {
  // Before anything is started: a word that is not the command's, then what the command cannot measure.
  knownWords(a, WORDS, { tool: 'node tests/capture/live-pairs.mjs', head: 'tests/capture/live-pairs.mjs' });
  const asked = windowsAsked(typeof a.window === 'string' ? a.window.split(',') : null);
  const windows = asked.filter((window) => window.touch === true);
  if (windows.length === 0) throw new Error(`No touch window is asked (${asked.map((w) => w.name).join(', ')}): the measure is of the touch windows; a window with no touch is opened one way alone.`);
  const dist = at(typeof a.dist === 'string' ? a.dist : 'dist');
  if (!existsSync(join(dist, 'index.html'))) throw new Error(`There is no built page in ${dist} (no index.html): this command builds nothing. Build the tree, or name a built folder by --dist.`);
  const out = at(typeof a.out === 'string' ? a.out : OUT);
  mkdirSync(out, { recursive: true });
  const say = (line) => console.log(`live-pairs: ${line}`);
  const { launch, serveDist } = doors ?? await import('../../tools/browser.mjs');
  const launched = await launch();
  let server = null;
  let measured;
  try {
    server = await serveDist(dist);
    const baseUrl = server.url;
    say(`the built site of ${dist}${dist === at('dist') ? '' : ' (NOT this tree\'s own dist/)'}; the browser ${launched.version}, drawing by ${launched.drawing}; EDGE ${EDGE} of 255; the windows ${windows.map((w) => w.name).join(', ')}`);
    const open = (way, window) => (way === 'points' ? openLivePage(launched.browser, baseUrl, window.name, { say }) : openLiveByPixels(launched.browser, baseUrl, window, { say }));
    measured = await measurePairs({ windows, open, say, out });
  } finally {
    if (server !== null) await server.close();
    await launched.browser.close();
  }
  const worst = worstOf(measured.rows);
  let sheet = null;
  if (worst !== null) {
    const made = sheetOf(...measured.stills[`${worst.window}-${worst.screen}`]);
    if (made === null) say(`NO SHEET: the worst pair (${worst.window} ${worst.screen}) does not differ in one pixel; a sheet of two equal stills is not made`);
    else {
      writeFileSync(join(out, 'sheet.png'), made.bytes);
      sheet = { file: 'sheet.png', left: worst.files[0], right: worst.files[1], size: made.size, sha256: sha256(made.bytes), proved: made.proved };
      say(`SHEET ${join(out, 'sheet.png')}, ${made.size.join(' by ')} px: left ${worst.files[0]} (by pixels), right ${worst.files[1]} (by points). PROVED: ${made.proved}`);
    }
  }
  // The record names no commit: this command asks nothing of git; the one who rides it says the tree.
  writeJson(join(out, 'measure.json'), { made: mt(), node: process.version, browser: launched.version, drawing: launched.drawing, dist, distIsThisTrees: dist === at('dist'), edge: EDGE, spans: SPANS, stillHolds: STILL_HOLDS, restStills: REST_STILLS, ok: measured.ok, rows: measured.rows, openings: measured.openings, worst: worst === null ? null : { window: worst.window, screen: worst.screen }, sheet });
  say(`the record: ${join(out, 'measure.json')}`);
  const not = measured.rows.filter((row) => !row.measured).map((row) => `${row.window} ${row.screen}`);
  const moving = measured.rows.filter((row) => row.measured && !atRest(row)).map((row) => `${row.window} ${row.screen}`);
  say(moving.length ? `${NOT_AT_REST} in an opening, measured as it moved: ${moving.join(', ')}` : 'every screen measured was at rest in both openings');
  say(measured.ok ? `MEASURED: ${measured.rows.map((row) => `${row.window} ${row.screen}`).join(', ')}` : `NOT ALL MEASURED: ${NOT_MEASURED} ${not.join(', ')}; measured ${measured.rows.length - not.length} of ${measured.rows.length}`);
  return measured.ok ? 0 : 1;
}

if (process.argv[1] && at(process.argv[1]) === at('tests/capture/live-pairs.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`live-pairs: ${e.message ?? e}`);
    process.exit(1);
  });
}
