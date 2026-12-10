// node tests/doorways/ride-first-measure.mjs dist=<folder of a built site> [rate=<bytes a second>] [tag=<word>] [windows=<name,name>] [read=<ms>] [ridden=<ms>] [frames=<ms>] [size=<width>x<height>] [shot=<folder>] [still=result] [patience=<ms>] [loud=1]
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
//   Pause, Leave, End the run, End the run again; the Main menu stands. (Since the screens app builder's road,
//   c21f4cb6, End the run leaves to the Main menu and its last press is the way back. On a build before it the
//   Defeat screen stood between: there its way back, Main menu, is pressed the moment it can be. The measure
//   takes whichever stands, so a build before a cure and the build after it are still read by one command each.)
// WHAT IS SAID, a window:
//   - the wait after RIDE: the press to the rules' first step, ms;
//   - megabytes: the most the card held from the address to the Main menu, by the ledger's own count
//     (TALLY_SCRIPT of src/app/doorways/picture-memory.mjs), and where; and the most the kit's own pictures held
//     UNPACKED beside it (the bitmaps the page's own call made and has not closed: a picture of the kit is made
//     so, src/ui/paint.ts `keptIo`; a land's sheets are not, and are counted on the card alone), and where;
//   - the files of the menus (the ledger's rows of that group): how many had come by the press, in the wait,
//     in the ride, and from the ride's end on;
//   - the wait on the way back (on a build with a result screen, the wait on it): from the ride's end (the player's last press of the leaving) to the last byte of a menus' file asked from
//     then on (after it a press on the way back waits for no file), and from the press on the way back to the
//     Main menu laid with its controls;
//   - whether any painted frame of the way back showed the menu with fewer of the menus' pictures than it holds
//     when it stands (an empty menu), by the sizes no other picture has, as tests/doorways/stand-in-check.mjs.
//     THE FIRST ROW LAID ON THE MENU IS SAID APART, and is no painted frame of it: this measure's watching is
//     begun before the page's own loop, so a row is read BEFORE its frame is painted, and the menu's pictures
//     are made at its first painting. MEASURED Dec 9, 2026, 11:28:59 to 11:29:56 PM MT, the wide window, by the
//     browser's own cast of what it shows (a probe, in no commit): the row that first says the menu is laid
//     held 1 of its 8 pictures; the picture shown for it was still the frame before (the End the run panel),
//     and the next picture shown was the menu whole. No picture of the menu short of its pictures was shown.
//     And the menu is taken as standing when two rows laid on it, a rest apart, count the same (it was the
//     last row after a fixed wait: MEASURED the same night, a row read 1 and 0 of the menu's pictures as
//     "what it stands with" where the frames of a software card come over half a second apart).
// EVERY FILE THE PAGE ASKS OF THE NET, BY WHEN IT ASKS (row O1666 of the keeper's list: "to name the files
//     asked of the net at a ride's first step and say which of them must come then"): a line of each window
//     counts them by the press of RIDE, in the wait from the press to the ride's first step, and from that
//     step to the ride's end, by their kinds, each file once (tests/doorways/asked-when.mjs); `named=1` names
//     each file asked from the first step with its bytes and when it was asked, sent for and come. The time
//     of an asking is the browser's word of it to this check (the page's own asking), not the server's row:
//     a browser sends for six files of one site at a time, and on this line a file asked at the first step is
//     sent for seconds after. `ridden=<ms>` rides that long before the end is pressed: a ride of the 2 s this
//     measure rides by itself ends before the line has brought what the first step asked.
// `frames=<ms>` (the lead's order of Dec 6, 2026, 12:29 PM MT: "the frames of the first 15 seconds of a ride on
// the slow and on the fast line, with and without the asking (the count of frames over 33 thousandths of a
// second and the longest frame), so that the asking is shown to cost the ride nothing"): the page's painted
// frames from the first one the rules had stepped in, for that long: how many, how many came more than
// OVER_MS after the frame before, the longest, the middle one; the same of the frames that stood on a screen of
// the ride itself (the ride pauses itself where frames come far apart, and a Level Up stops it for a card), and
// of those of them painted while the bytes were on the line; the rules' steps taken; the menus' files asked and
// come in that time. It is said at once, before the road's end is walked. The ride then goes on for at least that long before it is left. "With
// the asking" is a build that asks the bytes of the menus' rows left from the ride's first step, "without" a
// build that asks them later or never: the two are told apart by `dist=`. The server of this measure runs on
// the machine that draws: its own work of handing out the bytes is in the frames "with".
// `size=<width>x<height>`: one window more, of that size (a judged window on a software card paints no frame
// within OVER_MS, asking or none: a small one can).
// `shot=<folder>`: two stills a window: the result screen the moment after the press on its way back (only on
// a build where a result screen stood), and the first painted frame the Main menu is laid on.
// `still=result` with it: one still more, the result screen as it stands before the press (the press then waits
// for the still: the time "its way back pressed" holds it).
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { launch } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { LEDGER, MENUS, TALLY_SCRIPT, landCodes } from '../../src/app/doorways/picture-memory.mjs';
import { askedWhen, byKind as kindsOf, kindOf as kindOfFile } from './asked-when.mjs';
import { END_ROAD, FALL_BACK, MENU, PAUSE } from './end-road.mjs';
import { ofLands, ownSizes } from './held-together.mjs';
import { liveScreens } from './live-screens.mjs';
import { familyLine, openedAs } from './window-opened.mjs';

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
/** The frames measure: how long from the first step (0: not measured), and the bound a frame is counted over (the lead's order of 12:29 PM MT, Dec 6, 2026: "frames over 33 thousandths of a second"). */
const FRAMES_MS = Number(arg('frames', '0'));
const OVER_MS = 33;
const FRAMES_REST_MS = 1000;
const RIDDEN_MS = Math.max(Number(arg('ridden', '2000')), FRAMES_MS > 0 ? FRAMES_MS + FRAMES_REST_MS : 0);
const SIZE = arg('size');
const SETTLE_MS = 1500;
// The rest between the two rows by which the menu is taken as standing. The measure's own.
const STANDS_REST_MS = 1000;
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
// The kind of a file of the site, by its path alone (row O1666: "to name the files asked of the net at a ride's
// first step"; tests/doorways/asked-when.mjs): a land's own, the menus' (a row of the ledger's group), a
// script, else the folder it lies in.
const KINDS = { lands: landCodes().map((code) => `/assets/${code.toLowerCase()}/`), menus: ofMenus, menusName: MENUS };
const kindOf = (path) => kindOfFile(path, KINDS);
const byKind = (list) => kindsOf(list, KINDS);
const kindsText = (kinds) => Object.entries(kinds).map(([k, v]) => `${k} ${v.files} (${v.bytes} B)`).join(', ') || 'none';

const LIVE = liveScreens();
// The presses of the leaving are the folder's own road (tests/doorways/end-road.mjs; end-road.test.ts walks it).
const END = [[LIVE, PAUSE], ...END_ROAD];
// The result screen of a build before the screens app builder's road (c21f4cb6) and its way back: Defeat stood
// after End the run there, as it stands after a fall (tests/doorways/end-road.mjs, FALL_BACK).
const [TITLE_RIDE, [[RESULT, WAY_BACK]]] = ['menu.title.ride', FALL_BACK];

const { browser, version, drawing } = await launch({});
console.log(`ride-first: ${TAG}: Chromium ${version}, ${drawing}; the line ${RATE} bytes a second, the answers kept by the browser; RIDE pressed ${READ_MS} ms after the Title stood; ${menus.length} files of the ${MENUS} in the ledger`);
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (ONLY === null || ONLY.includes(name)));
if (SIZE !== null) { const [width, height] = SIZE.split('x').map(Number); windows.push([`small ${SIZE}`, { width, height, small: true }]); }
const table = [];
try {
  for (const [name, win] of windows) {
    // A judged window as its device opens it (tests/doorways/window-opened.mjs, row O2087); the small window of `size=` is
    // opened by its px, one px a point, no touch, as it always was, and the family the page lays in it is said.
    const device = win.small === true ? null : openedAs(name);
    const context = device !== null ? await browser.newContext(device.context)
      : await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 }); // not a judged window
    await context.addInitScript(TALLY_SCRIPT);
    await context.addInitScript(BITMAPS_SCRIPT);
    const page = await context.newPage();
    const faults = []; page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 160)));
    log = [];
    // What the PAGE asks of the net, at the time it asks (row O1666). The server's own row of a file is written
    // when the browser sends for it, and a browser sends for six files of one site at a time: on a slow line a
    // file the page asked at the ride's first step is sent for seconds later. The time is this check's clock at
    // the browser's word of the asking (a few thousandths of a second after it).
    const asks = [];
    page.on('request', (q) => { try { const u = new URL(q.url()); if (u.protocol === 'http:' || u.protocol === 'https:') asks.push({ path: decodeURIComponent(u.pathname), t: Date.now() }); } catch { /* an address that is none */ } });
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
    if (stood.fault) { console.log(`ride-first: ${TAG}: ${name}: the Title did not stand: ${stood.fault}; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    const family = await page.evaluate(() => { try { return window.game.layout().family; } catch { return null; } });
    console.log(`ride-first: ${TAG}: ${device !== null ? familyLine(name, family).text : `${name}: no judged window; the page lays the family ${family}`}`);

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
    const said = (word) => { if (arg('loud') !== null) console.log(`ride-first: ${TAG}: ${name}: ${word} at ${Date.now() - from} ms`); };
    said('the Title stood');
    const pressed = await press('title', TITLE_RIDE, false);
    said('RIDE pressed');
    const step = pressed === null ? null : await wait(() => { const s = window.game.state(); return s !== null && s.clock.tick > 0 ? Date.now() : null; });
    if (step === null) { console.log(`ride-first: ${TAG}: ${name}: the ride did not begin (RIDE pressed: ${pressed !== null}); faults ${JSON.stringify(faults)}`); await context.close(); continue; }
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
      console.log(`ride-first: ${TAG}: ${name}: the first ${f.framesMs} ms of the ride: ${f.framesCount} frames, ${f.framesOver} of them more than ${OVER_MS} ms after the frame before, the longest ${f.framesLongestMs} ms, the middle one ${f.framesMiddleMs} ms, the mean ${f.framesMeanMs} ms; of them on a screen of the ride itself ${f.rideFrames}, ${f.rideFramesOver} over ${OVER_MS} ms, the longest ${f.rideFramesLongestMs} ms, the middle one ${f.rideFramesMiddleMs} ms, the mean ${f.rideFramesMeanMs} ms; the rules' steps taken ${f.framesSteps}; the last frame stood on ${f.framesLastScreen}; files of the ${MENUS} asked in that time ${f.framesMenusAsked} (${f.framesMenusBytes} B, the last byte ${f.framesMenusLastByteMs ?? '-'} ms after the first step's frame${during === null ? '' : `; the ride's frames until that byte: ${f.askingFrames}, ${f.askingFramesOver} over ${OVER_MS} ms, the longest ${f.askingFramesLongestMs} ms, the middle one ${f.askingFramesMiddleMs} ms`}); the ride's own files on the line in that time ${f.rideOwnFiles} (${f.rideOwnBytes} B, ${JSON.stringify(f.rideOwnKinds)}, the last byte ${f.rideOwnLastByteMs ?? '-'} ms after the first step's frame; the largest: ${f.rideOwnLargest.join('; ')})`);
    }
    // After so long a ride a screen may stand that is no step of this road (a Level Up waits for a card): the frames are said, the road's end is not walked.
    const onNow = await page.evaluate(() => window.game.screen().id);
    if (framesLine !== null && ![LIVE, ...END.map(([on]) => on)].flat().includes(onNow)) {
      table.push({ tag: TAG, rate: RATE, window: name, rideMs: step - pressed, ...framesLine });
      console.log(`ride-first: ${TAG}: ${name}: RIDE to the first step ${step - pressed} ms; the road's end is not walked: ${onNow} stands`);
      await context.close(); continue;
    }
    let walked = true;
    // THE RIDE'S END on this road is the player's last press of it (End the run, pressed again): the rules end the
    // run in the step that takes it. The page's own frame after it is no stamp of the end: a frame of this
    // machine's drawing is long, and what the page asks for in the step of the end is on the line before that
    // frame is over (MEASURED on the first measure of the cure: the first gang of the bytes was counted "in the ride").
    let endPress = null;
    for (const [i, [screens, id]] of END.entries()) { endPress = await press(screens, id, true, END.slice(i + 1).flatMap(([on]) => on)); if (endPress === null) { walked = false; break; } said(`pressed ${id}`); }
    // WHERE THE ROAD ENDS. Since the screens app builder's road (c21f4cb6; the plan's exact-rules l.113, l.224 J18)
    // End the run leaves to the Main menu with no screen between: its last press is the way back. A build before
    // it stood on the result screen first, with a way back to press. This measure reads a build before a cure and
    // the build after it the same way (`dist=`), so whichever of the two stands first with a control is taken, and
    // the result screen's own waits are said only where it stood.
    const ends = walked ? await wait(([result, menu]) => {
      const g = window.game;
      if (!g.controls().some((k) => k.enabled)) return null;
      const id = g.screen().id;
      if (id === result) return { result: Date.now() };
      return (g.laid ? g.laid().startsWith(`${menu}/`) : id === menu) ? { menu: Date.now() } : null;
    }, [RESULT, MENU]) : null;
    const result = ends?.result ?? null;
    if (result !== null && SHOT !== null && arg('still') === 'result') { mkdirSync(SHOT, { recursive: true }); await page.screenshot({ path: join(SHOT, `${TAG}--${RATE}--${name}--the-result-screen-before-the-press.png`) }).catch(() => undefined); }
    const back = ends === null ? null : result === null ? endPress : await press(RESULT, WAY_BACK, false);
    if (back !== null && result !== null && SHOT !== null) { mkdirSync(SHOT, { recursive: true }); await page.screenshot({ path: join(SHOT, `${TAG}--${RATE}--${name}--after-the-press-on-the-way-back.png`) }).catch(() => undefined); }
    const menu = back === null ? null : ends.menu ?? await wait((id) => ((window.game.laid ? window.game.laid().startsWith(`${id}/`) : window.game.screen().id === id) && window.game.controls().some((k) => k.enabled) ? Date.now() : null), MENU);
    if (menu !== null && SHOT !== null) await page.screenshot({ path: join(SHOT, `${TAG}--${RATE}--${name}--the-menu-laid.png`) }).catch(() => undefined);
    if (menu === null) { const stands = await page.evaluate(() => { const g = window.game; const s = g.state(); return `${g.laid ? g.laid() : g.screen().id} is laid, step ${s === null ? '-' : s.clock.tick}, the controls ${g.controls().filter((k) => k.enabled).map((k) => k.id).slice(0, 8).join(', ')}`; }).catch((e) => String(e.message ?? e).slice(0, 120)); console.log(`ride-first: ${TAG}: ${name}: the road was not walked to the ${MENU} (the ride left: ${walked}, the ${RESULT} screen: ${result !== null}, its way back pressed: ${back !== null}; ${stands}); faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    await page.waitForTimeout(SETTLE_MS);
    // The menu stands: two rows laid on it, read a rest apart, count the same of the menus' pictures.
    if (menu !== null) await wait(async ({ id, rest }) => {
      const rows = window.__rideFirst.rows; const a = rows.at(-1);
      if (!a || !String(a.laid).startsWith(`${id}/`)) return null;
      await new Promise((done) => setTimeout(done, rest));
      const b = rows.at(-1);
      return b !== a && b.menus === a.menus && String(b.laid).startsWith(`${id}/`) ? true : null;
    }, { id: MENU, rest: STANDS_REST_MS });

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
    // EVERY file the page asked of the net, by when it asked (row O1666): by the press of RIDE, in the wait from
    // the press to the ride's first step, and from that step to the ride's end. The first step lies between the
    // last painted frame that held no step and the first that held one: what was asked after the first of the
    // two is "from the first step" (the page asks at the step, before the frame that shows it is painted).
    const firstStepped = frames.findIndex((r) => r.tick !== null && r.tick > 0);
    const stepFrom = firstStepped > 0 ? frames[firstStepped - 1].t : step;
    const sized = (r) => { const row = all.find((x) => x.path === r.path); const file = join(dir, r.path); return { path: r.path, bytes: row ? row.bytes : existsSync(file) && statSync(file).isFile() ? statSync(file).size : 0, t: r.t, sent: row ? row.asked : null, done: row ? row.done : null }; };
    // A file asked twice is told once, at its first asking (the second is answered by what the browser kept:
    // the server's log holds one sending of it); how many askings were such is said beside.
    const askedBy = askedWhen(asks.map(sized), { pressed, stepFrom, ended });
    const again = askedBy.again;
    const fromStepFiles = askedBy.fromStep.map((r) => ({ path: r.path, kind: kindOf(r.path), bytes: r.bytes, askedMsAfterStep: r.t - stepFrom, sentMsAfterStep: r.sent === null ? null : r.sent - stepFrom, cameMsAfterStep: r.done === null ? null : r.done - stepFrom }));
    const notComeByEnd = askedBy.fromStep.filter((r) => r.done === null || r.done > ended);
    const lateInWait = askedBy.inWait.filter((r) => r.done === null || r.done > stepFrom);
    // The menu when it stands: the menus' own pictures of the last frames; a frame of the way back laid on the menu with fewer is an empty menu.
    const stands = frames.at(-1).menus;
    const laidOn = frames.filter((r) => r.t > back && r.laid.startsWith(`${MENU}/`));
    // The first row laid on the menu is read before its frame is painted (the header): it is said apart.
    const empty = laidOn.slice(1).filter((r) => r.menus < stands);
    const firstRow = laidOn.length > 0 ? laidOn[0].menus : null;
    const together = frames.filter((r) => r.t > pressed && r.menus > 0 && r.land > 0);
    const line = {
      tag: TAG, rate: RATE, window: name, readMs: READ_MS, titleMs: stood.at - from, rideMs: step - pressed,
      cardPeak: card.card, cardPeakAt: where(card), bitmapsPeak: bitmaps.bitmaps, bitmapsPeakAt: where(bitmaps), bothPeak: both.card + both.bitmaps, bothPeakAt: where(both),
      menusByPress: came(0, pressed).length, menusInWait: came(pressed, step).length, menusInWaitBytes: sum(came(pressed, step)), menusAskedInRide: inRide.length,
      menusFromEnd: fromEnd.length, menusFromEndBytes: sum(fromEnd), endToLastByteMs: Number.isFinite(lastByte) ? lastByte - ended : null,
      endToResultMs: result === null ? null : result - ended, resultToPressMs: result === null ? null : back - result, pressToMenuMs: menu - back, endToMenuMs: menu - ended,
      askedAgain: again, askedByPress: askedBy.byPress.length, askedByPressBytes: sum(askedBy.byPress), askedInWait: byKind(askedBy.inWait), askedInWaitNotComeByStep: lateInWait.map((r) => r.path), stepToEndMs: ended - stepFrom, askedFromStep: byKind(askedBy.fromStep), askedFromStepNotComeByEnd: notComeByEnd.length, askedFromStepFiles: fromStepFiles,
      emptyMenuFrames: empty.length, menuFirstRow: firstRow, menusStand: stands, framesWithMenusAndLand: together.length, frames: frames.length, faults: faults.length,
    };
    if (framesLine !== null) Object.assign(line, framesLine);
    table.push(line);
    console.log(`ride-first: ${TAG}: ${name}: the Title stood after ${line.titleMs} ms; RIDE to the first step ${line.rideMs} ms (files of the ${MENUS} come by the press ${line.menusByPress}, in the wait ${line.menusInWait}, ${line.menusInWaitBytes} B; asked in the ride ${line.menusAskedInRide})`);
    console.log(`ride-first: ${TAG}: ${name}: every file the page asked of the net (${again} askings more were of a file asked before): by the press of RIDE ${line.askedByPress} (${line.askedByPressBytes} B); in the wait from the press to the first step ${askedBy.inWait.length} (${sum(askedBy.inWait)} B: ${kindsText(line.askedInWait)}), ${lateInWait.length} of them not come by that step; from the first step to the ride's end, ${line.stepToEndMs} ms, ${askedBy.fromStep.length} (${sum(askedBy.fromStep)} B: ${kindsText(line.askedFromStep)}), ${notComeByEnd.length} of them not come by the end`);
    if (arg('named') !== null) for (const r of fromStepFiles) console.log(`ride-first: ${TAG}: ${name}: from the first step: ${r.path} (${r.kind}), ${r.bytes} B, asked ${r.askedMsAfterStep} ms after it, sent for ${r.sentMsAfterStep ?? 'not'} ms, come ${r.cameMsAfterStep ?? 'not'} ms`);
    console.log(`ride-first: ${TAG}: ${name}: the card held at most ${mb(line.cardPeak)} MB (${line.cardPeakAt}); the kit's pictures unpacked at most ${mb(line.bitmapsPeak)} MB (${line.bitmapsPeakAt}); the two in one frame at most ${mb(line.bothPeak)} MB (${line.bothPeakAt}); frames holding pictures of the ${MENUS} and a land's together after the press: ${line.framesWithMenusAndLand}`);
    console.log(`ride-first: ${TAG}: ${name}: from the ride's end: ${line.menusFromEnd} files of the ${MENUS} asked, ${line.menusFromEndBytes} B, the last byte ${line.endToLastByteMs} ms after the end; ${result === null ? `no result screen stood (End the run leaves to the ${MENU}: its last press is the way back); the ${MENU} laid with its controls ${line.endToMenuMs} ms after the end` : `the result screen took a press ${line.endToResultMs} ms after the end; its way back pressed ${line.resultToPressMs} ms later; the ${MENU} laid with its controls ${line.pressToMenuMs} ms after that press (${line.endToMenuMs} ms after the end)`}; frames of the way back laid on the ${MENU} with fewer of its pictures than it stands with (${line.menusStand}): ${line.emptyMenuFrames} after its first row (that row, read before its frame is painted, held ${line.menuFirstRow}); page faults ${line.faults}`);
    await context.close();
  }
} finally {
  await browser.close();
  clearInterval(pumping);
  server.close();
}
console.log(`ride-first-json: ${JSON.stringify(table)}`);
