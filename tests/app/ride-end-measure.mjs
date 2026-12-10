// node tests/app/ride-end-measure.mjs dist=<folder of a built site> [rate=<bytes a second>] [tag=<word>] [windows=<name,name>] [read=<ms>] [ridden=<ms>] [patience=<ms>] [loud=1]
// A MEASURE, not a test (O1666, the lead's sa39 of Dec 10, 2026, 1:08 AM MT: "the screen after a short rides end
// was laid 7,029 to 7,448 ms after it"). It judges nothing: it prints lines that begin `ride-end:` and, last, one
// line of JSON. Two built sites are read by one command each (`dist=`), a build before a cure and the build after.
//
// IT IS the packs' builder's tests/doorways/ride-first-measure.mjs (read, not moved: his file), with the road's
// end as this build walks it: End the run, confirmed, leaves the ride for the Main menu (the lead's ruling of
// Dec 9, 2026, 3:57 AM MT: the road to Defeat is a real death), so the screen after the ride's end is the Main
// menu and no result screen stands between. The page, the line (one bucket of bytes a second for every answer),
// the windows, the presses and the ledger's count are his, as his file says them.
// THE ROAD: the Title stands; RIDE is pressed `read` ms later; the ride's first step; `ridden` ms of the ride;
// Pause, Leave, End the run, End the run again; the Main menu stands.
// WHAT IS SAID, a window: the wait after RIDE; the files of the menus come by the press, in the wait, asked in the
// ride and from the ride's end; the files that are not the menus' asked after the first step (the level after's
// sheets), their bytes, when the first was asked and the last had come; from the ride's end (the player's last
// press) to the last byte of a menus' file, to the Main menu laid with its controls, and to the first painted
// frame that holds as many of the menus' own pictures as the menu holds when it stands.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { launch } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { LEDGER, MENUS, TALLY_SCRIPT, landCodes } from '../../src/app/doorways/picture-memory.mjs';
import { ofLands, ownSizes } from '../doorways/held-together.mjs';
import { liveScreens } from '../doorways/live-screens.mjs';

const arg = (name, fallback = null) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? fallback;
const dir = resolve(arg('dist', at('dist')));
/** The measure's own: the line, its patience, the rest between two askings, how long the ride goes before it is left. No number of the game. */
const RATE = Number(arg('rate', '1500000'));
const TAG = arg('tag', dir);
const READ_MS = Number(arg('read', '0'));
const SHOT = arg('shot');
const ONLY = arg('windows')?.split(',') ?? null;
const PATIENCE_MS = Number(arg('patience', '180000'));
const REST_MS = 20;
/** The frames measure: how long from the first step (0: not measured), and the bound a frame is counted over (the lead's order of 12:29 PM MT, Dec 6, 2026: "frames over 33 thousandths of a second"). */
const FRAMES_MS = Number(arg('frames', '0'));
const OVER_MS = 33;
const FRAMES_REST_MS = 1000;
const RIDDEN_MS = Math.max(Number(arg('ridden', '2000')), FRAMES_MS > 0 ? FRAMES_MS + FRAMES_REST_MS : 0);
const SIZE = arg('size');
const SETTLE_MS = 1500;
const AGAIN_MS = 2000;
const BYTES_A_MB = 1000000;
const mb = (bytes) => (bytes / BYTES_A_MB).toFixed(1);
if (!existsSync(join(dir, 'index.html'))) { console.log(`ride-end: no built site at ${dir}`); process.exit(1); }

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
console.log(`ride-end: ${TAG}: Chromium ${version}, ${drawing}; the line ${RATE} bytes a second, the answers kept by the browser; RIDE pressed ${READ_MS} ms after the Title stood; ${menus.length} files of the ${MENUS} in the ledger`);
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (ONLY === null || ONLY.includes(name)));
if (SIZE !== null) { const [width, height] = SIZE.split('x').map(Number); windows.push([`small ${SIZE}`, { width, height }]); }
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
          P.rows.push({ t: Date.now(), p: performance.now(), screen: sc.id, laid: g.laid ? g.laid() : `${sc.id}/${sc.moment ?? ''}`, holding: g.world?.().holding === true, controls: (() => { try { return g.controls().filter((k) => k.enabled).length; } catch { return 0; } })(), card: m.liveBytes, bitmaps: b.liveBytes, menus: own.reduce((n, k) => n + (m.held[k] ?? 0), 0), land: lands.reduce((n, k) => n + (m.held[k] ?? 0), 0), tick: s === null ? null : s.clock.tick });
        } catch (e) { /* a word of the page that throws ends no watching */ }
      };
      requestAnimationFrame(frame);
      try { await window.showcase?.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
      return { at: Date.now() };
    }, { patience: PATIENCE_MS, own: menusOwn, lands: landOwn }).catch((e) => ({ fault: String(e.message ?? e).slice(0, 200) }));
    if (stood.fault) { console.log(`ride-end: ${TAG}: ${name}: the Title did not stand: ${stood.fault}; faults ${JSON.stringify(faults)}`); await context.close(); continue; }

    // A press as a player makes it: the pointer on the control's box, when the screen laid holds it live. Answers the time of the press, or null.
    const boxOf = (id) => page.evaluate((c) => {
      const stage = document.getElementById('stage'); const k = window.game.controls().find((b) => b.id === c && b.enabled);
      if (!k || !stage) return null;
      const r = stage.getBoundingClientRect();
      return { x: r.left + r.width * (k.x + k.width / 2) / stage.width, y: r.top + r.height * (k.y + k.height / 2) / stage.height };
    }, id);
    // `leaves`: the press is made again while the screen it was made on still stands (a press that fell in a frame
    // that took none is no player's road ended); the time answered is the last press's.
    // `later`: the screens further down the road: one of them standing already is taken as reached, and the
    // press is not made (the ride pauses itself where the page's frames come far apart, as on a software card).
    const press = async (screens, id, leaves = true, later = []) => {
      const until = Date.now() + PATIENCE_MS;
      const mine = [screens].flat();
      let last = null;
      while (Date.now() < until) {
        const on = await page.evaluate(() => window.game.screen().id);
        if (last !== null && !mine.includes(on)) return last;
        if (later.includes(on)) return Date.now();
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
    const said = (word) => { if (arg('loud') !== null) console.log(`ride-end: ${TAG}: ${name}: ${word} at ${Date.now() - from} ms`); };
    said('the Title stood');
    const pressed = await press('title', TITLE_RIDE, false);
    said('RIDE pressed');
    const step = pressed === null ? null : await wait(() => { const s = window.game.state(); return s !== null && s.clock.tick > 0 ? Date.now() : null; });
    if (step === null) { console.log(`ride-end: ${TAG}: ${name}: the ride did not begin (RIDE pressed: ${pressed !== null}); faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    said('the first step');
    await page.waitForTimeout(RIDDEN_MS);
    // The frames of the ride's beginning (`frames=`): from the first painted frame the rules had stepped in.
    // Said at once: the road's end may not be walked after so long a ride (a Level Up stands and waits for a card).
    let framesLine = null;
    if (FRAMES_MS > 0) {
      const rows = (await page.evaluate(() => window.__rideFirst)).rows;
      const first = rows.findIndex((r) => r.tick !== null && r.tick > 0);
      const span = rows.slice(first).filter((r) => r.p <= rows[first].p + FRAMES_MS);
      // A frame's time is the time since the frame before it; it is the ride's when both stood on a screen of the ride itself.
      const gaps = span.slice(1).map((r, i) => ({ ms: r.p - span[i].p, ride: LIVE.includes(r.screen) && LIVE.includes(span[i].screen) }));
      const told = (list) => { const sorted = list.map((g) => g.ms).sort((x, y) => x - y); const round = (n) => Math.round(n * 10) / 10; return list.length === 0 ? { count: 0, over: 0, longestMs: null, middleMs: null, meanMs: null } : { count: list.length, over: list.filter((g) => g.ms > OVER_MS).length, longestMs: round(sorted.at(-1)), middleMs: round(sorted[Math.floor(sorted.length / 2)]), meanMs: round(sorted.reduce((n, g) => n + g, 0) / sorted.length) }; };
      const [lo, hi] = [span[0].t, span.at(-1).t];
      // What the step of the first frame asked for is on the line before that frame is painted: counted from the frame before it.
      const asked = log.filter((r) => ofMenus(r.path) && r.asked >= (first > 0 ? rows[first - 1].t : lo) && r.asked <= hi);
      const lastByte = asked.length ? Math.max(...asked.map((r) => r.done ?? Infinity)) : null;
      // The ride's own files of that time (every file not of the menus that was asked or still on the line in it): the
      // menus' bytes share the line with them, and what they wait longer for is the asking's cost on a slow line.
      const own = log.filter((r) => !ofMenus(r.path) && r.asked <= hi && (r.done === null || r.done >= lo));
      const ownLast = own.length ? Math.max(...own.map((r) => r.done ?? Infinity)) : null;
      const kinds = {}; for (const r of own) { const k = extname(r.path) || r.path; kinds[k] = (kinds[k] ?? 0) + 1; }
      // The frames while the bytes were on the line, and the frames after: the asking's own time is the first of the two.
      const [whole, ofRide] = [told(gaps), told(gaps.filter((g) => g.ride))];
      const during = lastByte === null ? null : told(span.slice(1).map((r, i) => ({ r, g: gaps[i] })).filter(({ r, g }) => g.ride && r.t <= lastByte).map(({ g }) => g));
      framesLine = {
        framesMs: FRAMES_MS, framesCount: whole.count, framesOver: whole.over, framesLongestMs: whole.longestMs, framesMiddleMs: whole.middleMs, framesMeanMs: whole.meanMs,
        rideFrames: ofRide.count, rideFramesOver: ofRide.over, rideFramesLongestMs: ofRide.longestMs, rideFramesMiddleMs: ofRide.middleMs, rideFramesMeanMs: ofRide.meanMs,
        framesSteps: (span.findLast((r) => r.tick !== null)?.tick ?? 0) - span[0].tick, framesLastScreen: span.at(-1).screen,
        framesMenusAsked: asked.length, framesMenusBytes: sum(asked), framesMenusLastByteMs: lastByte === null ? null : lastByte - lo,
        rideOwnFiles: own.length, rideOwnBytes: sum(own), rideOwnLastByteMs: ownLast === null ? null : ownLast - lo, rideOwnKinds: kinds, rideOwnLargest: [...own].sort((x, y) => y.bytes - x.bytes).slice(0, 4).map((r) => `${r.path.split('/').slice(-2).join('/')} ${r.bytes} B, asked ${r.asked - lo} ms, come ${r.done === null ? '-' : r.done - lo} ms`),
        askingFrames: during?.count ?? null, askingFramesOver: during?.over ?? null, askingFramesLongestMs: during?.longestMs ?? null, askingFramesMiddleMs: during?.middleMs ?? null,
      };
      const f = framesLine;
      console.log(`ride-end: ${TAG}: ${name}: the first ${f.framesMs} ms of the ride: ${f.framesCount} frames, ${f.framesOver} of them more than ${OVER_MS} ms after the frame before, the longest ${f.framesLongestMs} ms, the middle one ${f.framesMiddleMs} ms, the mean ${f.framesMeanMs} ms; of them on a screen of the ride itself ${f.rideFrames}, ${f.rideFramesOver} over ${OVER_MS} ms, the longest ${f.rideFramesLongestMs} ms, the middle one ${f.rideFramesMiddleMs} ms, the mean ${f.rideFramesMeanMs} ms; the rules' steps taken ${f.framesSteps}; the last frame stood on ${f.framesLastScreen}; files of the ${MENUS} asked in that time ${f.framesMenusAsked} (${f.framesMenusBytes} B, the last byte ${f.framesMenusLastByteMs ?? '-'} ms after the first step's frame${during === null ? '' : `; the ride's frames until that byte: ${f.askingFrames}, ${f.askingFramesOver} over ${OVER_MS} ms, the longest ${f.askingFramesLongestMs} ms, the middle one ${f.askingFramesMiddleMs} ms`}); the ride's own files on the line in that time ${f.rideOwnFiles} (${f.rideOwnBytes} B, ${JSON.stringify(f.rideOwnKinds)}, the last byte ${f.rideOwnLastByteMs ?? '-'} ms after the first step's frame; the largest: ${f.rideOwnLargest.join('; ')})`);
    }
    // After so long a ride a screen may stand that is no step of this road (a Level Up waits for a card): the frames are said, the road's end is not walked.
    const onNow = await page.evaluate(() => window.game.screen().id);
    if (framesLine !== null && ![LIVE, ...END.map(([on]) => on)].flat().includes(onNow)) {
      table.push({ tag: TAG, rate: RATE, window: name, rideMs: step - pressed, ...framesLine });
      console.log(`ride-end: ${TAG}: ${name}: RIDE to the first step ${step - pressed} ms; the road's end is not walked: ${onNow} stands`);
      await context.close(); continue;
    }
    let walked = true;
    // THE RIDE'S END on this road is the player's last press of it (End the run, pressed again): the rules end the
    // run in the step that takes it. The page's own frame after it is no stamp of the end: a frame of this
    // machine's drawing is long, and what the page asks for in the step of the end is on the line before that
    // frame is over (MEASURED on the first measure of the cure: the first gang of the bytes was counted "in the ride").
    let endPress = null;
    for (const [i, [screens, id]] of END.entries()) { endPress = await press(screens, id, true, END.slice(i + 1).flatMap(([on]) => on)); if (endPress === null) { walked = false; break; } said(`pressed ${id}`); }
    const [result, back] = [endPress, endPress];
    const menu = !walked ? null : await wait((id) => ((window.game.laid ? window.game.laid().startsWith(`${id}/`) : window.game.screen().id === id) && window.game.controls().some((k) => k.enabled) ? Date.now() : null), MENU);
    if (menu === null) { const stands = await page.evaluate(() => { const g = window.game; const s = g.state(); return `${g.laid ? g.laid() : g.screen().id} is laid, step ${s === null ? '-' : s.clock.tick}, the controls ${g.controls().filter((k) => k.enabled).map((k) => k.id).slice(0, 8).join(', ')}`; }).catch((e) => String(e.message ?? e).slice(0, 120)); console.log(`ride-end: ${TAG}: ${name}: the road was not walked to the ${MENU} (the ride left: ${walked}; ${stands}); faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    await page.waitForTimeout(SETTLE_MS);

    const seen = await page.evaluate(() => window.__rideFirst);
    const frames = seen.rows;
    const ended = endPress;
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
    const whole = frames.find((r) => r.t > ended && r.laid.startsWith(`${MENU}/`) && r.menus >= stands) ?? null;
    // What the page asked after the first step that is no file of the menus: the level after's sheets.
    const ahead = all.filter((r) => !ofMenus(r.path) && r.asked > step);
    const afterStep = menusFiles.filter((r) => r.asked > step);
    const least = (list, key) => (list.length ? Math.min(...list.map((r) => r[key])) : null);
    const most2 = (list) => (list.length ? Math.max(...list.map((r) => r.done ?? Infinity)) : null);
    const together = frames.filter((r) => r.t > pressed && r.menus > 0 && r.land > 0);
    const line = {
      tag: TAG, rate: RATE, window: name, readMs: READ_MS, titleMs: stood.at - from, rideMs: step - pressed,
      cardPeak: card.card, cardPeakAt: where(card), bitmapsPeak: bitmaps.bitmaps, bitmapsPeakAt: where(bitmaps), bothPeak: both.card + both.bitmaps, bothPeakAt: where(both),
      menusByPress: came(0, pressed).length, menusInWait: came(pressed, step).length, menusInWaitBytes: sum(came(pressed, step)), menusAskedInRide: inRide.length,
      menusFromEnd: fromEnd.length, menusFromEndBytes: sum(fromEnd), endToLastByteMs: Number.isFinite(lastByte) ? lastByte - ended : null,
      endToMenuMs: menu - ended, endToWholeMs: whole === null ? null : whole.t - ended, riddenMs: ended - step,
      menusFirstAskedMs: afterStep.length ? least(afterStep, 'asked') - step : null, menusLastByteMs: afterStep.length && Number.isFinite(most2(afterStep)) ? most2(afterStep) - step : null, menusAfterStep: afterStep.length, menusAfterStepBytes: sum(afterStep),
      aheadFiles: ahead.length, aheadBytes: sum(ahead), aheadBeforeEnd: ahead.filter((r) => r.asked < ended).length, aheadFirstAskedMs: ahead.length ? least(ahead, 'asked') - step : null, aheadLastByteMs: ahead.length && Number.isFinite(most2(ahead)) ? most2(ahead) - step : null,
      emptyMenuFrames: empty.length, menusStand: stands, framesWithMenusAndLand: together.length, frames: frames.length, faults: faults.length,
    };
    if (framesLine !== null) Object.assign(line, framesLine);
    table.push(line);
    console.log(`ride-end: ${TAG}: ${name}: the Title stood after ${line.titleMs} ms; RIDE to the first step ${line.rideMs} ms (files of the ${MENUS} come by the press ${line.menusByPress}, in the wait ${line.menusInWait}, ${line.menusInWaitBytes} B; asked in the ride ${line.menusAskedInRide})`);
    console.log(`ride-end: ${TAG}: ${name}: the card held at most ${mb(line.cardPeak)} MB (${line.cardPeakAt}); the kit's pictures unpacked at most ${mb(line.bitmapsPeak)} MB (${line.bitmapsPeakAt}); the two in one frame at most ${mb(line.bothPeak)} MB (${line.bothPeakAt}); frames holding pictures of the ${MENUS} and a land's together after the press: ${line.framesWithMenusAndLand}`);
    console.log(`ride-end: ${TAG}: ${name}: after the first step: ${line.menusAfterStep} files of the ${MENUS} asked, ${line.menusAfterStepBytes} B, the first ${line.menusFirstAskedMs} ms after the step, the last byte ${line.menusLastByteMs} ms after it; ${line.aheadFiles} files that are not the ${MENUS}' asked, ${line.aheadBytes} B (${line.aheadBeforeEnd} of them before the ride's end), the first ${line.aheadFirstAskedMs} ms after the step, the last byte ${line.aheadLastByteMs} ms after it`);
    console.log(`ride-end: ${TAG}: ${name}: the ride left ${line.riddenMs} ms after its first step; from the ride's end: ${line.menusFromEnd} files of the ${MENUS} asked, ${line.menusFromEndBytes} B, the last byte ${line.endToLastByteMs} ms after the end; the ${MENU} laid with its controls ${line.endToMenuMs} ms after the end; the first frame with all its pictures (${line.menusStand}) ${line.endToWholeMs} ms after the end; frames laid on the ${MENU} with fewer: ${line.emptyMenuFrames}; page faults ${line.faults}`);
    await context.close();
  }
} finally {
  await browser.close();
  clearInterval(pumping);
  server.close();
}
console.log(`ride-end-json: ${JSON.stringify(table)}`);
