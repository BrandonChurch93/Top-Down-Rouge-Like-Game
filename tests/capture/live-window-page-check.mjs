// node tests/capture/live-window-page-check.mjs [--window wide,ipad] [--dist DIR] [--out DIR]
// THE OPENER OF A LIVE RIDE ON THE BUILT PAGE, IN THE MACHINE'S CHROMIUM (row O3484 of the keeper's list: "a
// live ride of a touch window is opened as tests/doorways/window-opened.mjs opens it (the size in points, the
// device's scale, touch); the driver and the probe print in every log the family and the scale the page laid; a
// ride whose family is not the named window's own stops with a word").
// tests/capture/live-window.test.ts holds openLivePage (tools/lib/game-page.mjs) on a browser of words: what the
// opener asks of a browser, what it says and where it stops. This check is the half with a real browser and the
// built page, run by hand (it needs a built site and a browser, which the test list has not).
//
// EACH WINDOW of config/showcase.json (or those of --window) is opened three ways, one after another, each in a
// fresh context that is closed before the next:
//   1. BY THE OPENER: openLivePage, the plain address, the window as its device opens it. HELD: it hands a page
//      (so the page laid the window's own family: the opener throws where it did not), its line is said once and
//      is the line it hands, the canvas the page says is the window's pixels of the config, the browser gave the
//      page the points and the scale of deviceWindow, the page said no fault and asked for nothing outside.
//   2. THE CONTROL: the same plain address in a window of that many PIXELS at one px a point with no touch (the
//      context of openGamePage but with no touch), the family read by laidOf. SAID, and HELD only so far:
//      where a finger touches the window (deviceWindow), the page must lay ANOTHER family than its own, or the
//      opener's stop is not what parts the two openings and this check says so as a FAIL. (MEASURED by the apps'
//      builder, Dec 9, 2026, on main c0a13e39, tests/doorways/window-opened.mjs: the computer's family in all
//      four windows so opened; the lead's kp110 of Dec 12, 2026.)
//   3. THE DRIVEN PAGE, by openGamePage: the family read by laidOf. SAID, not judged here (MEASURED Dec 12, 2026,
//      row O3482: the window's own family at scale 1).
// --dist DIR: the built site to serve, where it is not this tree's own dist/ (a tree laid without a build may
// read the site of another: the record then names the folder, and the check says whose page it measured).
// It writes its record and one still of each opening by the opener (working pictures; no look is judged) under
// --out (out/work/live-window by default), and nothing else. No number of the game is typed: the windows are
// the config's, the shapes the data's.
// Last line: `live-window page-check: ALL PASS` or `live-window page-check: FAIL`; exit code 0 only on ALL PASS.
import { mkdirSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { args, at, mt, writeJson } from '../../tools/lib.mjs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { LIVE_PATIENCE_MS, NOT_OWN_FAMILY, deviceWindow, laidOf, openGamePage, openLivePage, windowsAsked } from '../../tools/lib/game-page.mjs';

const a = args();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/live-window';
const DIST = typeof a.dist === 'string' ? (isAbsolute(a.dist) ? a.dist : at(a.dist)) : at('dist');
const say = (line) => console.log(`live-window page-check: ${line}`);

/** A promise given up after the opener's own patience (LIVE_PATIENCE_MS) with the words `what`: a call into a page has no limit of its own. */
function inTime(promise, what) {
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`${what} in ${LIVE_PATIENCE_MS / 1000} s`)), LIVE_PATIENCE_MS); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

/** The plain address in a window of the config's pixels at one px a point, no touch: the control. */
async function byPixels(browser, baseUrl, window) {
  const context = await browser.newContext({ viewport: { width: window.width, height: window.height }, deviceScaleFactor: 1, hasTouch: false, colorScheme: 'dark', reducedMotion: 'no-preference' });
  try {
    // Nothing leaves this machine here either.
    await context.route('**/*', (route) => (route.request().url().startsWith(baseUrl) || /^(data|blob):/.test(route.request().url()) ? route.continue() : route.abort()));
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: 'load' });
    await inTime(page.evaluate(() => window.showcase.ready), 'the page did not say it is ready');
    return await inTime(laidOf(page), 'the page did not say what it laid');
  } finally {
    await context.close();
  }
}

async function main() {
  const windows = windowsAsked(typeof a.window === 'string' ? a.window.split(',') : null);
  mkdirSync(at(OUT), { recursive: true });
  const launched = await launch();
  const server = await serveDist(DIST);
  const rows = [];
  let pass = true;
  const fail = (row, words) => { pass = false; row.faults.push(words); say(`FAIL  ${row.window}: ${words}`); };
  try {
    say(`the built site of ${DIST}; the browser ${launched.version}, drawing by ${launched.drawing}`);
    for (const window of windows) {
      const own = deviceWindow(window.name);
      const row = { window: window.name, own, faults: [] };
      rows.push(row);
      // 1. By the opener.
      const said = [];
      let opened = null;
      try {
        opened = await openLivePage(launched.browser, server.url, window.name, { say: (line) => said.push(line) });
      } catch (e) {
        fail(row, `the opener did not hand a page: ${String(e.message ?? e).split('\n')[0]}`);
      }
      for (const line of said) say(`OPENER   ${line}`);
      row.opener = { said, laid: opened?.laid ?? null };
      if (opened !== null) {
        try {
          const { laid } = opened;
          const { viewport, deviceScaleFactor, hasTouch } = own.context;
          if (said.length !== 1 || said[0] !== opened.line) fail(row, `the opener said ${said.length} line(s), and the line it hands is ${said[0] === opened.line ? 'that one' : 'another'}`);
          if (laid.widthPx !== own.widthPx || laid.heightPx !== own.heightPx) fail(row, `the page's canvas is ${laid.widthPx} by ${laid.heightPx} px, the window's is ${own.widthPx} by ${own.heightPx}`);
          if (laid.innerWidth !== viewport.width || laid.innerHeight !== viewport.height || laid.devicePixelRatio !== deviceScaleFactor) fail(row, `the browser gave the page ${laid.innerWidth} by ${laid.innerHeight} points at ${laid.devicePixelRatio} px a point, not ${viewport.width} by ${viewport.height} at ${deviceScaleFactor}`);
          if ((laid.touchPoints > 0) !== hasTouch) fail(row, `the browser gave the page ${laid.touchPoints} touch point(s), and ${hasTouch ? 'a finger touches' : 'no finger touches'} this window`);
          row.opener.still = `${OUT}/${window.name}.png`;
          await opened.page.screenshot({ path: at(row.opener.still) });
          if (opened.faults.length) fail(row, `the page said: ${opened.faults.slice(0, 3).join('; ')}`);
          if (opened.outside.length) fail(row, `the page asked for ${opened.outside.length} outside address(es): ${opened.outside.slice(0, 3).join(', ')}`);
        } finally {
          await opened.close();
        }
      }
      // 2. The control: by pixels, on the same plain address.
      try {
        const laid = await byPixels(launched.browser, server.url, window);
        // The control's own words: laidLine says "opened as its device", which this opening is not.
        const ownFamily = laid.family === own.family;
        const text = `${window.name}: opened by its pixels (${window.width} by ${window.height}) at one px a point, no touch; the page laid the family ${laid.family} at scale ${laid.scale}; the window's own family is ${own.family}${ownFamily ? '' : `: ${NOT_OWN_FAMILY}`}`;
        row.pixels = { laid, ownFamily, text };
        say(`CONTROL  ${text}`);
        if (own.context.hasTouch && ownFamily) fail(row, 'opened by its pixels the page laid the window\'s own family too: the opener\'s stop is not what parts the two openings here');
      } catch (e) {
        fail(row, `the control did not open: ${String(e.message ?? e).split('\n')[0]}`);
      }
      // 3. The driven page, said.
      try {
        // A driven page that never says ready is left behind at the opener's patience; the browser's close at the end closes it.
        const driven = await inTime(openGamePage(launched.browser, server.url, window), 'the driven page did not open');
        try {
          const laid = await inTime(laidOf(driven.page), 'the driven page did not say what it laid');
          row.driven = { address: driven.address, laid };
          say(`DRIVEN   ${window.name} at ${driven.address}: the page laid the family ${laid.family} at scale ${laid.scale}; the window's own family is ${own.family} (said, not judged)`);
        } finally {
          await driven.close();
        }
      } catch (e) {
        row.driven = { fault: String(e.message ?? e).split('\n')[0] };
        say(`DRIVEN   ${window.name}: not opened (said, not judged): ${row.driven.fault}`);
      }
    }
  } finally {
    await server.close();
    await launched.browser.close();
  }
  // The record names no commit: this check asks nothing of git; the one who rides it says the tree.
  writeJson(`${OUT}/record.json`, { made: mt(), node: process.version, browser: launched.version, drawing: launched.drawing, dist: DIST, distIsThisTrees: DIST === at('dist'), pass, rows });
  say(`the record: ${join(OUT, 'record.json')}`);
  say(pass ? 'ALL PASS' : 'FAIL');
  return pass ? 0 : 1;
}

main().then((code) => { process.exitCode = code; }, (e) => { console.error(e); say('FAIL'); process.exitCode = 1; });
