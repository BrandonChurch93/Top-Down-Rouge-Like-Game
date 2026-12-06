// node tests/doorways/ride-first-measure.mjs dist=<folder of a built site> [rate=<bytes a second>] [tag=<word>] [windows=<name,name>] [read=<ms>] [shot=<folder>]
// A MEASURE, not a test (the lead's rulings of Dec 6, 2026, 8:13 and 9:59 AM MT, the T53 peak row: "hand in
// megabytes at the peak, the wait after RIDE and the wait on the result screen until the way back is open, each
// at 1,500,000 B a second and on a fast line, before and after, and the still of the way back"). It judges
// nothing: it prints lines that begin `ride-first:` and, last, one line of JSON. Two built sites are read by one
// command each (`dist=`), so a build before a cure and the build after it are measured the same way.
//
// THE PAGE is opened as a player opens it (the address alone, by the clock, a cold context), in the judged
// windows (tools/lib.mjs `config().windows`, as tests/doorways/picture-memory-check.mjs opens them: megabytes are
// judged in these). THE LINE is one bucket of bytes a second for every answer (the way of
// tests/app/title-line-measure.mjs, the apps builder's, read and not moved); the answers may be kept by the
// browser, as a host of built files says.
// THE ROAD, each press a player's (the pointer on the control's box, on the screen that is laid):
//   the Title stands; RIDE is pressed `read` ms later (0: in the step it stood); the ride's first step;
//   Pause, Leave, End the run, End the run again: the Defeat screen; its way back, Main menu, pressed the
//   moment it can be; the Main menu stands.
// WHAT IS SAID, a window:
//   - the wait after RIDE: the press to the rules' first step, ms;
//   - megabytes: the most the card held from the address to the Main menu, by the ledger's own count
//     (TALLY_SCRIPT of src/app/doorways/picture-memory.mjs), and where; and the most the kit's own pictures held
//     UNPACKED beside it (the bitmaps the page's own call made and has not closed: a picture of the kit is made
//     so, src/ui/paint.ts `keptIo`; a land's sheets are not, and are counted on the card alone), and where;
//   - the files of the menus (the ledger's rows of that group): how many had come by the press, in the wait,
//     in the ride, and from the ride's end on;
//   - the wait on the result screen: from the step the ride ended to the last byte of a menus' file asked from
//     then on (after it a press on the way back waits for no file), and from the press on the way back to the
//     Main menu laid with its controls;
//   - whether any painted frame of the way back showed the menu with fewer of the menus' pictures than it holds
//     when it stands (an empty menu), by the sizes no other picture has, as tests/doorways/stand-in-check.mjs.
// `shot=<folder>`: two stills a window: the result screen the moment after the press on its way back, and the
// first painted frame the Main menu is laid on.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { launch } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { LEDGER, MENUS, TALLY_SCRIPT, landCodes } from '../../src/app/doorways/picture-memory.mjs';
import { ofLands, ownSizes } from './held-together.mjs';
import { liveScreens } from './live-screens.mjs';

const arg = (name, fallback = null) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? fallback;
const dir = resolve(arg('dist', at('dist')));
/** The measure's own: the line, its patience, the rest between two askings, how long the ride goes before it is left. No number of the game. */
const RATE = Number(arg('rate', '1500000'));
const TAG = arg('tag', dir);
const READ_MS = Number(arg('read', '0'));
const SHOT = arg('shot');
const ONLY = arg('windows')?.split(',') ?? null;
const PATIENCE_MS = Number(arg('patience', '600000'));
const REST_MS = 20;
const RIDDEN_MS = 2000;
const SETTLE_MS = 1500;
const AGAIN_MS = 2000;
const BYTES_A_MB = 1000000;
const mb = (bytes) => (bytes / BYTES_A_MB).toFixed(1);
if (!existsSync(join(dir, 'index.html'))) { console.log(`ride-first: no built site at ${dir}`); process.exit(1); }

// The kit's own pictures unpacked: each bitmap the page's own call makes is counted until it is closed.
const BITMAPS_SCRIPT = `(() => {
  const tally = { liveBytes: 0, peakBytes: 0, made: 0, closed: 0 };
  window.__bitmaps = tally;
  if (typeof createImageBitmap !== 'function' || typeof ImageBitmap === 'undefined') return;
  const sizes = new WeakMap();
  const real = window.createImageBitmap;
  window.createImageBitmap = function (...a) {
    return real.apply(this, a).then((bitmap) => {
      try { const bytes = bitmap.width * bitmap.height * 4; sizes.set(bitmap, bytes); tally.made += 1; tally.liveBytes += bytes; if (tally.liveBytes > tally.peakBytes) tally.peakBytes = tally.liveBytes; } catch (e) { /* the count never breaks the page */ }
      return bitmap;
    });
  };
  const close = ImageBitmap.prototype.close;
  ImageBitmap.prototype.close = function (...a) {
    try { const bytes = sizes.get(this); if (bytes !== undefined) { sizes.delete(this); tally.closed += 1; tally.liveBytes -= bytes; } } catch (e) { /* as above */ }
    return close.apply(this, a);
  };
})();`;

// The line: each 5 ms the bucket gains RATE * dt bytes and hands them out in slices, one answer after another.
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const SLICE = 8192;
const TICK_MS = 5;
const active = []; let budget = 0; let last = Date.now(); let turn = 0;
/** Every answer of this server: when it was asked, when its last byte went, its bytes. */
let log = [];
const pump = () => {
  const now = Date.now(); budget = Math.min(budget + (RATE * (now - last)) / 1000, RATE * 0.05); last = now;
  while (budget >= 1 && active.length > 0) {
    turn %= active.length; const a = active[turn];
    const n = Math.min(SLICE, a.buf.length - a.off, Math.floor(budget));
    a.res.write(a.buf.subarray(a.off, a.off + n)); a.off += n; budget -= n;
    if (a.off >= a.buf.length) { a.res.end(); a.row.done = Date.now(); active.splice(turn, 1); } else turn += 1;
  }
};
const pumping = setInterval(pump, TICK_MS);
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = normalize(join(dir, path));
  if (!file.startsWith(dir + sep) && file !== dir) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
  const buf = readFileSync(file);
  const row = { path, bytes: buf.length, asked: Date.now(), done: null };
  log.push(row);
  res.on('close', () => { const i = active.findIndex((a) => a.res === res); if (i >= 0) active.splice(i, 1); });
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'public, max-age=600', 'content-length': buf.length });
  active.push({ res, buf, off: 0, row });
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`;

// The menus' files and the sizes that tell their pictures and a land's on the card (the ledger's rows).
const rows = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t')).map(([group, file, width, height]) => ({ group, file, size: `${width}x${height}` }));
const menus = rows.filter((r) => r.group === MENUS);
const others = new Set(rows.filter((r) => r.group !== MENUS).map((r) => r.size));
const menusOwn = [...new Set(menus.map((r) => r.size))].filter((size) => !others.has(size));
const landOwn = ownSizes(rows, ofLands(landCodes()));
const ofMenus = (path) => menus.some((r) => path.endsWith(`/${r.file}`));
const sum = (list) => list.reduce((n, r) => n + r.bytes, 0);

const LIVE = liveScreens();
const END = [[LIVE, 'pause'], ['pause', 'run.pause.leave'], ['leave_prompt', 'run.pause.leave_end_btn'], ['end_run_confirm', 'run.pause.leave_end_btn']];
const [TITLE_RIDE, RESULT, WAY_BACK, MENU] = ['menu.title.ride', 'defeat', 'run.result.main_menu', 'main_menu'];

const { browser, version, drawing } = await launch({});
console.log(`ride-first: ${TAG}: Chromium ${version}, ${drawing}; the line ${RATE} bytes a second, the answers kept by the browser; RIDE pressed ${READ_MS} ms after the Title stood; ${menus.length} files of the ${MENUS} in the ledger`);
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (ONLY === null || ONLY.includes(name)));
const table = [];
try {
  for (const [name, win] of windows) {
    const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
    await context.addInitScript(TALLY_SCRIPT);
    await context.addInitScript(BITMAPS_SCRIPT);
    const page = await context.newPage();
    const faults = []; page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 160)));
    log = [];
    const from = Date.now();
    await page.goto(url, { waitUntil: 'commit' });
    // Every painted frame is kept from the first: the screen, what is laid, the card's bytes, the kit's bitmaps, the menus' and the lands' own pictures.
    const stood = await page.evaluate(async ({ patience, own, lands }) => {
      const until = Date.now() + patience;
      while (!(window.game && window.game.controls) && Date.now() < until) await new Promise((d) => setTimeout(d, 10));
      if (!(window.game && window.game.controls)) return { fault: 'no window.game' };
      const g = window.game;
      const P = (window.__rideFirst = { rows: [], ended: null });
      const frame = () => {
        requestAnimationFrame(frame);
        try {
          const m = window.__pictureMemory; const b = window.__bitmaps; const sc = g.screen(); const s = g.state();
          if (P.ended === null && s !== null && s.run !== undefined && s.run.end !== undefined && s.run.end !== null) P.ended = Date.now();
          P.rows.push({ t: Date.now(), screen: sc.id, laid: g.laid ? g.laid() : `${sc.id}/${sc.moment ?? ''}`, holding: g.world?.().holding === true, controls: (() => { try { return g.controls().filter((k) => k.enabled).length; } catch { return 0; } })(), card: m.liveBytes, bitmaps: b.liveBytes, menus: own.reduce((n, k) => n + (m.held[k] ?? 0), 0), land: lands.reduce((n, k) => n + (m.held[k] ?? 0), 0), tick: s === null ? null : s.clock.tick });
        } catch (e) { /* a word of the page that throws ends no watching */ }
      };
      requestAnimationFrame(frame);
      try { await window.showcase?.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
      return { at: Date.now() };
    }, { patience: PATIENCE_MS, own: menusOwn, lands: landOwn }).catch((e) => ({ fault: String(e.message ?? e).slice(0, 200) }));
    if (stood.fault) { console.log(`ride-first: ${TAG}: ${name}: the Title did not stand: ${stood.fault}; faults ${JSON.stringify(faults)}`); await context.close(); continue; }

    // A press as a player makes it: the pointer on the control's box, when the screen laid holds it live. Answers the time of the press, or null.
    const boxOf = (id) => page.evaluate((c) => {
      const stage = document.getElementById('stage'); const k = window.game.controls().find((b) => b.id === c && b.enabled);
      if (!k || !stage) return null;
      const r = stage.getBoundingClientRect();
      return { x: r.left + r.width * (k.x + k.width / 2) / stage.width, y: r.top + r.height * (k.y + k.height / 2) / stage.height };
    }, id);
    // `leaves`: the press is made again while the screen it was made on still stands (a press that fell in a frame
    // that took none is no player's road ended); the time answered is the last press's.
    const press = async (screens, id, leaves = true) => {
      const until = Date.now() + PATIENCE_MS;
      const mine = [screens].flat();
      let last = null;
      while (Date.now() < until) {
        const on = await page.evaluate(() => window.game.screen().id);
        if (last !== null && !mine.includes(on)) return last;
        const box = mine.includes(on) ? await boxOf(id) : null;
        if (box !== null) {
          last = Date.now();
          await page.mouse.click(box.x, box.y);
          if (!leaves) return last;
          const turned = Date.now() + AGAIN_MS;
          while (Date.now() < turned && mine.includes(await page.evaluate(() => window.game.screen().id))) await page.waitForTimeout(REST_MS);
          continue;
        }
        await page.waitForTimeout(REST_MS);
      }
      return null;
    };
    const wait = async (ask, arg) => {
      const until = Date.now() + PATIENCE_MS;
      while (Date.now() < until) { const got = await page.evaluate(ask, arg); if (got !== null && got !== false) return got; await page.waitForTimeout(REST_MS); }
      return null;
    };

    if (READ_MS > 0) await page.waitForTimeout(READ_MS);
    const said = (word) => { if (arg('loud') !== null) console.log(`ride-first: ${TAG}: ${name}: ${word} at ${Date.now() - from} ms`); };
    said('the Title stood');
    const pressed = await press('title', TITLE_RIDE, false);
    said('RIDE pressed');
    const step = pressed === null ? null : await wait(() => { const s = window.game.state(); return s !== null && s.clock.tick > 0 ? Date.now() : null; });
    if (step === null) { console.log(`ride-first: ${TAG}: ${name}: the ride did not begin (RIDE pressed: ${pressed !== null}); faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    said('the first step');
    await page.waitForTimeout(RIDDEN_MS);
    let walked = true;
    for (const [screens, id] of END) { if (await press(screens, id) === null) { walked = false; break; } said(`pressed ${id}`); }
    const result = walked ? await wait((id) => (window.game.screen().id === id && window.game.controls().some((k) => k.enabled) ? Date.now() : null), RESULT) : null;
    const back = result === null ? null : await press(RESULT, WAY_BACK, false);
    if (back !== null && SHOT !== null) { mkdirSync(SHOT, { recursive: true }); await page.screenshot({ path: join(SHOT, `${TAG}--${RATE}--${name}--after-the-press-on-the-way-back.png`) }).catch(() => undefined); }
    const menu = back === null ? null : await wait((id) => ((window.game.laid ? window.game.laid().startsWith(`${id}/`) : window.game.screen().id === id) && window.game.controls().some((k) => k.enabled) ? Date.now() : null), MENU);
    if (menu !== null && SHOT !== null) await page.screenshot({ path: join(SHOT, `${TAG}--${RATE}--${name}--the-menu-laid.png`) }).catch(() => undefined);
    if (menu === null) { console.log(`ride-first: ${TAG}: ${name}: the road was not walked to the ${MENU} (the ride left: ${walked}, the ${RESULT} screen: ${result !== null}, its way back pressed: ${back !== null}); faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    await page.waitForTimeout(SETTLE_MS);

    const seen = await page.evaluate(() => window.__rideFirst);
    const frames = seen.rows;
    const ended = seen.ended ?? result;
    const all = log.slice();
    const most = (key) => frames.reduce((best, r) => (best === null || r[key] > best[key] ? r : best), null);
    const where = (r) => `${r.laid}${r.tick === null ? '' : `, step ${r.tick}`}, ${r.t <= pressed ? 'before the press' : r.t <= step ? 'in the wait' : r.t <= ended ? 'in the ride' : r.t <= back ? 'on the result screen' : 'on the way back'}`;
    const [card, bitmaps] = [most('card'), most('bitmaps')];
    const both = frames.reduce((best, r) => (best === null || r.card + r.bitmaps > best.card + best.bitmaps ? r : best), null);
    const menusFiles = all.filter((r) => ofMenus(r.path));
    const came = (lo, hi) => menusFiles.filter((r) => r.done !== null && r.done > lo && r.done <= hi);
    const fromEnd = menusFiles.filter((r) => r.asked >= ended);
    const lastByte = fromEnd.reduce((t, r) => Math.max(t, r.done ?? Infinity), ended);
    const inRide = menusFiles.filter((r) => r.asked > step && r.asked < ended);
    // The menu when it stands: the menus' own pictures of the last frames; a frame of the way back laid on the menu with fewer is an empty menu.
    const stands = frames.at(-1).menus;
    const empty = frames.filter((r) => r.t > back && r.laid.startsWith(`${MENU}/`) && r.menus < stands);
    const together = frames.filter((r) => r.t > pressed && r.menus > 0 && r.land > 0);
    const line = {
      tag: TAG, rate: RATE, window: name, readMs: READ_MS, titleMs: stood.at - from, rideMs: step - pressed,
      cardPeak: card.card, cardPeakAt: where(card), bitmapsPeak: bitmaps.bitmaps, bitmapsPeakAt: where(bitmaps), bothPeak: both.card + both.bitmaps, bothPeakAt: where(both),
      menusByPress: came(0, pressed).length, menusInWait: came(pressed, step).length, menusInWaitBytes: sum(came(pressed, step)), menusAskedInRide: inRide.length,
      menusFromEnd: fromEnd.length, menusFromEndBytes: sum(fromEnd), endToLastByteMs: Number.isFinite(lastByte) ? lastByte - ended : null,
      endToResultMs: result - ended, resultToPressMs: back - result, pressToMenuMs: menu - back, endToMenuMs: menu - ended,
      emptyMenuFrames: empty.length, menusStand: stands, framesWithMenusAndLand: together.length, frames: frames.length, faults: faults.length,
    };
    table.push(line);
    console.log(`ride-first: ${TAG}: ${name}: the Title stood after ${line.titleMs} ms; RIDE to the first step ${line.rideMs} ms (files of the ${MENUS} come by the press ${line.menusByPress}, in the wait ${line.menusInWait}, ${line.menusInWaitBytes} B; asked in the ride ${line.menusAskedInRide})`);
    console.log(`ride-first: ${TAG}: ${name}: the card held at most ${mb(line.cardPeak)} MB (${line.cardPeakAt}); the kit's pictures unpacked at most ${mb(line.bitmapsPeak)} MB (${line.bitmapsPeakAt}); the two in one frame at most ${mb(line.bothPeak)} MB (${line.bothPeakAt}); frames holding pictures of the ${MENUS} and a land's together after the press: ${line.framesWithMenusAndLand}`);
    console.log(`ride-first: ${TAG}: ${name}: from the ride's end: ${line.menusFromEnd} files of the ${MENUS} asked, ${line.menusFromEndBytes} B, the last byte ${line.endToLastByteMs} ms after the end; the result screen took a press ${line.endToResultMs} ms after the end; its way back pressed ${line.resultToPressMs} ms later; the ${MENU} laid with its controls ${line.pressToMenuMs} ms after that press (${line.endToMenuMs} ms after the end); frames of the way back laid on the ${MENU} with fewer of its pictures than it stands with (${line.menusStand}): ${line.emptyMenuFrames}; page faults ${line.faults}`);
    await context.close();
  }
} finally {
  await browser.close();
  clearInterval(pumping);
  server.close();
}
console.log(`ride-first-json: ${JSON.stringify(table)}`);
