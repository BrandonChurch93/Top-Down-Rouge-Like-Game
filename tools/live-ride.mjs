// node tools/live-ride.mjs --hands FILE.mjs [--window wide,ipad] [--dist DIR] [--out DIR]
// THE DRIVER OF A LIVE RIDE (the keeper's row O3484: "a live ride of a touch window is opened as
// tests/doorways/window-opened.mjs opens it (the size in points, the device's scale, touch); the driver and the
// probe print in every log the family and the scale the page laid; a ride whose family is not the named
// window's own stops with a word"; the lead's cap102 of Dec 13, 2026, 4:53 AM MT: the driver is a tool of the
// capture's paths, "a new file under tools ... that opens every window by openLivePage, prints laidLine in every
// log and stops with the word where the family the page laid is not the named windows own").
//
// WHAT IT DOES: the BUILT page (this tree's dist/, or the folder of --dist) is served on this machine and opened
// in the machine's Chromium, one window after another (those of --window, or every window of
// config/showcase.json), each ON THE LIVE ADDRESS AS ITS DEVICE OPENS IT, by the one opener of such a page
// (tools/lib/game-page.mjs, openLivePage): the size in points, the device's scale, touch; the plain address; the
// page's own clock. The opener reads what the page laid and says it in ONE line (laidLine), which this driver
// puts into its log and its record for every window. Where the page laid another family than the window's own,
// that window is NOT RIDDEN: the line carries the word, the hands are never called, and the command ends with 1
// after the other windows.
// THE HANDS are a file of the caller's own (--hands FILE.mjs), whose default export is ONE function. For each
// window it is called once with:
//   page      the open page (a Playwright page: real keys, a real mouse, a real finger, and the page's own doors)
//   context   the browser's context of that page
//   window    the window as its device opens it (deviceWindow: name, family, widthPx, heightPx, context)
//   laid      what the page laid (laidOf: family, scale, the canvas, what the browser gave the page)
//   line      the line of what the page laid, as the log holds it: for a log of the hands' own
//   say       a line into the driver's log, under the window's name
//   out       the folder of --out, made: for what the hands keep (working files; nothing in the repo)
// When the function ends the window is ridden; when it throws, the window is NOT RIDDEN TO ITS END, said with
// the fault. After the hands, for every window opened: the faults the page said, and the requests that would
// have left this machine (the opener refuses every one), each by name.
// WHAT IT DOES NOT DO: it builds nothing (where the folder holds no built page it says so and ends), plays and
// writes no stored ride, calls no git, and opens no page by any other road than the opener: the driven page
// (?mode=capture) is openGamePage's, not this command's.
// WRITES: --out (out/work/live-ride by default): record.json, and what the hands keep there.
// Last line: `live-ride: ALL RIDDEN ...` or `live-ride: NOT ALL RIDDEN ...`; exit code 0 only where every window
// asked was ridden to the end of its hands.
// No number of the game is typed: the windows are the config's, the shapes the data's.
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { args, at, mt, writeJson } from './lib.mjs';
import { launch, serveDist } from './browser.mjs';
import { NOT_OWN_FAMILY, openLivePage, windowsAsked } from './lib/game-page.mjs';
import { knownWords } from './lib/replay-run.mjs';

/** Where the record lies unless --out says another folder. */
export const OUT = 'out/work/live-ride';
/** The command's words (tools/lib/replay-run.mjs, knownWords). */
export const WORDS = { hands: 'value', window: 'value', dist: 'value', out: 'value' };
/** The driver's word for a window that was not ridden, or not to the end of its hands. */
export const NOT_RIDDEN = 'NOT RIDDEN';

/** The first line of what a fault says. */
const words = (e) => String(e?.message ?? e).split('\n')[0];

/**
 * The windows `names`, one after another, each opened by openLivePage and handed to `hands`. Every line of the
 * opener goes through `say`, so the log holds for every window what the page laid; the hands' own lines go the
 * same way under the window's name. A window is ridden where its hands end without a fault.
 * @param {{ browser: import('playwright-core').Browser, baseUrl: string, names: string[], hands: (ride: object) => unknown, say?: (line: string) => void, out?: string | null }} ask
 * @returns {Promise<{ ok: boolean, rows: { window: string, line: string | null, laid: object | null, ridden: boolean, why: string | null, faults: string[], outside: string[] }[] }>}
 */
export async function rideWindows({ browser, baseUrl, names, hands, say = (line) => console.log(line), out = null }) {
  const rows = [];
  for (const name of names) {
    const row = { window: name, line: null, laid: null, ridden: false, why: null, faults: [], outside: [] };
    rows.push(row);
    const said = [];
    let opened;
    try {
      opened = await openLivePage(browser, baseUrl, name, { say: (line) => { said.push(line); say(line); } });
    } catch (e) {
      // The opener closed what it opened. Where the page laid another family its line, said above, carries the
      // word; any other fault of the opening is said here.
      row.line = said[0] ?? null;
      row.why = words(e);
      if (!row.why.includes(NOT_OWN_FAMILY)) say(`${name}: ${NOT_RIDDEN}: ${row.why}`);
      // PICK (the row's "a ride whose family is not the named window's own stops with a word" names the window's
      // ride and no end of the whole run): this window stops here and the other windows asked are ridden; the run
      // is red by `ok`, by the command's exit code and by its last line. TO UNDO: `break` here in place of `continue`.
      continue;
    }
    row.line = opened.line;
    row.laid = opened.laid;
    try {
      await hands({ page: opened.page, context: opened.context, window: opened.own, laid: opened.laid, line: opened.line, say: (line) => say(`${name}: ${line}`), out });
      row.ridden = true;
    } catch (e) {
      row.why = `the hands stopped: ${words(e)}`;
      say(`${name}: ${NOT_RIDDEN} TO ITS END: ${row.why}`);
    } finally {
      row.faults = [...opened.faults];
      row.outside = [...opened.outside];
      say(`${name}: the page said ${row.faults.length} fault(s)${row.faults.length ? `: ${row.faults.join(' | ')}` : ''}`);
      say(`${name}: ${row.outside.length} request(s) that would have left this machine, all refused${row.outside.length ? `: ${row.outside.join(', ')}` : ''}`);
      await opened.close();
    }
  }
  return { ok: rows.every((row) => row.ridden), rows };
}

/**
 * The one function of a hands file, by the file's path (from the repo's top, or whole).
 * @param {string} path
 * @returns {Promise<(ride: object) => unknown>}
 */
export async function loadHands(path) {
  const file = at(path);
  if (!existsSync(file)) throw new Error(`The hands file ${path} is not there (looked for ${file}).`);
  const loaded = await import(pathToFileURL(file).href);
  if (typeof loaded.default !== 'function') throw new Error(`The hands file ${path} gives no function: its default export is the one function called for each window (see the head of tools/live-ride.mjs).`);
  return loaded.default;
}

/**
 * The command. `doors`: what starts the browser and the server (tools/browser.mjs), handed in so that a test
 * can ride the command on a browser of words.
 * @param {{ _?: string[], [word: string]: unknown }} [a] the words of the command line (tools/lib.mjs, args)
 * @param {{ launch: typeof launch, serveDist: typeof serveDist }} [doors]
 */
export async function main(a = args(), doors = { launch, serveDist }) {
  // Before anything is started: a word that is not the command's, then what the command cannot ride.
  knownWords(a, WORDS, { tool: 'node tools/live-ride.mjs', head: 'tools/live-ride.mjs' });
  if (typeof a.hands !== 'string') throw new Error('node tools/live-ride.mjs takes --hands FILE.mjs: the file whose one function rides each window (see the head of tools/live-ride.mjs).');
  const names = windowsAsked(typeof a.window === 'string' ? a.window.split(',') : null).map((window) => window.name);
  const hands = await loadHands(a.hands);
  const dist = at(typeof a.dist === 'string' ? a.dist : 'dist');
  if (!existsSync(join(dist, 'index.html'))) throw new Error(`There is no built page in ${dist} (no index.html): this command builds nothing. Build the tree, or name a built folder by --dist.`);
  const out = at(typeof a.out === 'string' ? a.out : OUT);
  mkdirSync(out, { recursive: true });
  const say = (line) => console.log(`live-ride: ${line}`);
  const launched = await doors.launch();
  let server = null;
  let ridden;
  try {
    server = await doors.serveDist(dist);
    say(`the built site of ${dist}${dist === at('dist') ? '' : ' (NOT this tree\'s own dist/)'}; the browser ${launched.version}, drawing by ${launched.drawing}; the hands of ${a.hands}; the windows ${names.join(', ')}`);
    ridden = await rideWindows({ browser: launched.browser, baseUrl: server.url, names, hands, say, out });
  } finally {
    if (server !== null) await server.close();
    await launched.browser.close();
  }
  // The record names no commit: this command asks nothing of git; the one who rides it says the tree.
  writeJson(join(out, 'record.json'), { made: mt(), node: process.version, browser: launched.version, drawing: launched.drawing, dist, distIsThisTrees: dist === at('dist'), hands: a.hands, ok: ridden.ok, rows: ridden.rows });
  const rode = ridden.rows.filter((row) => row.ridden).map((row) => row.window);
  const not = ridden.rows.filter((row) => !row.ridden).map((row) => row.window);
  say(`the record: ${join(out, 'record.json')}`);
  say(ridden.ok ? `ALL RIDDEN: ${rode.join(', ')}` : `NOT ALL RIDDEN: ${NOT_RIDDEN} ${not.join(', ')}; ridden ${rode.length ? rode.join(', ') : 'none'}`);
  return ridden.ok ? 0 : 1;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/live-ride.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`live-ride: ${e.message ?? e}`);
    process.exit(1);
  });
}
