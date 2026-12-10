// node tests/app/title-press-measure.mjs dist=<folder> [rate=<bytes a second>] [runs=<n>] [door=live|capture] [window=a,b] [tag=<word>]
// A MEASURE, not a test (the lead's order of Dec 6, 2026, 10:33 AM MT): what a player meets between the page's
// first painted Title and the first step in which the Title holds a control that takes a press, in ms, on a cold
// visit (nothing kept by the browser) on a line of `rate` bytes a second (the bucket of
// tests/app/title-line-measure.mjs), by the player's own door (no mode) and by the capture door
// (mode=capture&scene=game), in the windows as their devices have them. And whether a press of RIDE made in
// that gap is lost or kept: from the second run of a window on, the pointer goes down on RIDE's box (as the
// first run found it) at the first look that finds the Title painted with no RIDE to press; on the capture door
// at the page's `ready` itself, before anything is asked of the page.
// The page is looked at from inside every LOOK_MS: `window.game.laid()` (the composition that stands on the
// canvas), `window.game.controls()`. It judges nothing: lines that begin `title-press:` and one line of JSON.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { launch } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const arg = (name, fallback = null) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? fallback;
const dir = resolve(arg('dist', at('dist')));
/** The measure's own: the line, how often, the door, its patience and how often it looks. No number of the game. */
const RATE = Number(arg('rate', '1500000'));
const RUNS = Number(arg('runs', '2'));
const DOOR = arg('door', 'live');
const TAG = arg('tag', DOOR);
const WINDOWS = (arg('window', 'wide,phoneUpright')).split(',');
const STAND_MS = 600000;
const LOOK_MS = 4;
const AFTER_MS = 1500;
const RIDE = 'menu.title.ride';
if (!existsSync(join(dir, 'index.html'))) { console.log(`title-press: no built site at ${dir}`); process.exit(1); }
const rules = JSON.parse(readFileSync(at('src', 'data', 'ui', 'rules.json'), 'utf8'));

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.txt': 'text/plain' };
const active = []; let budget = 0; let last = Date.now(); let turn = 0;
let log = [];
const pump = () => {
  const now = Date.now(); budget = Math.min(budget + (RATE * (now - last)) / 1000, RATE * 0.05); last = now;
  while (budget >= 1 && active.length > 0) {
    turn %= active.length; const a = active[turn];
    const n = Math.min(8192, a.buf.length - a.off, Math.floor(budget));
    a.res.write(a.buf.subarray(a.off, a.off + n)); a.off += n; budget -= n;
    if (a.off >= a.buf.length) { a.res.end(); a.row.done = Date.now(); active.splice(turn, 1); } else turn += 1;
  }
};
const pumping = setInterval(pump, 5);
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
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store', 'content-length': buf.length });
  active.push({ res, buf, off: 0, row });
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`;

/** Put in the page before its own code. `box`: where RIDE stood in this window's first run (client px), or null. */
const watch = ({ box, look, ride, capture }) => {
  const M = (window.__titlePress = { rows: [], ready: null, press: null, faults: [], epoch: Date.now() - performance.now() });
  const down = (why) => {
    const c = document.getElementById('stage');
    if (!c || box === null || M.press !== null) return;
    const init = { clientX: box.x, clientY: box.y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, bubbles: true, cancelable: true };
    M.press = { t: performance.now(), why };
    c.dispatchEvent(new PointerEvent('pointerdown', init));
    window.dispatchEvent(new PointerEvent('pointerup', { ...init, buttons: 0 }));
  };
  const seen = () => {
    const g = window.game;
    const laid = g.laid ? g.laid() : null;
    const cs = g.controls();
    const k = cs.find((b) => b.id === ride) || null;
    const c = document.getElementById('stage');
    const r = c ? c.getBoundingClientRect() : null;
    return { t: performance.now(), laid, controls: cs.length, ride: k !== null && k.enabled, state: g.state() !== null,
      at: k !== null && r !== null ? { x: r.left + r.width * (k.x + k.width / 2) / c.width, y: r.top + r.height * (k.y + k.height / 2) / c.height } : null };
  };
  let hooked = false;
  const tick = () => {
    try {
      const g = window.game;
      if (g && g.controls) {
        if (!hooked && window.showcase && window.showcase.ready) {
          hooked = true;
          // The capture door: the press goes down at `ready` itself, before anything is asked of the page.
          window.showcase.ready.then(() => { M.ready = { t: performance.now() }; if (capture) down('at ready'); M.ready.seen = seen(); }, (e) => M.faults.push(String(e)));
        }
        if (!capture || M.ready !== null) {
          const row = seen();
          const was = M.rows[M.rows.length - 1];
          if (!was || was.laid !== row.laid || was.controls !== row.controls || was.ride !== row.ride || was.state !== row.state) M.rows.push(row);
          if (!capture && row.laid !== null && row.laid.startsWith('title') && !row.ride && !row.state) down('the Title painted, no RIDE');
        }
      }
    } catch (e) { M.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    setTimeout(tick, look);
  };
  tick();
};

const { browser, version, drawing } = await launch({});
console.log(`title-press: ${TAG}: Chromium ${version}, ${drawing}; door ${DOOR}; the line ${RATE} bytes a second, no-store; ${RUNS} runs; looks every ${LOOK_MS} ms`);
const windows = config().windows;
const table = [];
try {
  for (const name of WINDOWS) {
    const win = windows[name];
    const family = Object.keys(rules.shapes).find((f) => rules.shapes[f].pt[0] * rules.shapes[f].px_per_pt === win.width && rules.shapes[f].pt[1] * rules.shapes[f].px_per_pt === win.height);
    if (!family) { console.log(`title-press: ${name}: no family of rules.json has a reference window of ${win.width} by ${win.height} px`); continue; }
    const shape = rules.shapes[family];
    let box = null;
    for (let run = 1; run <= RUNS; run++) {
      const context = await browser.newContext({ viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch });
      await context.addInitScript(watch, { box, look: LOOK_MS, ride: RIDE, capture: DOOR === 'capture' });
      const page = await context.newPage();
      const faults = []; page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 160)));
      log = [];
      const from = Date.now();
      await page.goto(DOOR === 'capture' ? `${url}?mode=capture&scene=game&window=${name}` : url, { waitUntil: 'commit' });
      const done = await page.evaluate(async ({ patience, after }) => {
        const until = Date.now() + patience;
        const M = () => window.__titlePress;
        while (Date.now() < until && !(M() && M().rows.some((r) => r.ride || r.state))) await new Promise((d) => setTimeout(d, 20));
        await new Promise((d) => setTimeout(d, after));
        return M() ?? null;
      }, { patience: STAND_MS, after: AFTER_MS }).catch((e) => ({ fault: String(e.message ?? e).slice(0, 200) }));
      if (done === null || done.fault) { console.log(`title-press: ${TAG}: ${name}: run ${run}: nothing read: ${JSON.stringify(done)}; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
      const ms = (t) => (t === null || t === undefined ? null : Math.round(t));
      const rows = done.rows;
      const painted = rows.find((r) => r.laid !== null && r.laid.startsWith('title')) ?? null;
      const pressable = rows.find((r) => r.ride) ?? null;
      if (box === null && pressable !== null) box = pressable.at;
      const rode = rows.find((r) => r.state) ?? null;
      const chunk = log.filter((r) => /face-table/.test(r.path)).map((r) => ({ asked: r.asked - done.epoch, done: r.done === null ? null : r.done - done.epoch, bytes: r.bytes }))[0] ?? null;
      const line = {
        tag: TAG, door: DOOR, rate: RATE, window: name, run,
        navToPageMs: ms(done.epoch - from),
        readyMs: ms(done.ready?.t), atReady: done.ready?.seen ? { laid: done.ready.seen.laid, controls: done.ready.seen.controls, ride: done.ready.seen.ride } : null,
        paintedMs: ms(painted?.t), pressableMs: ms(pressable?.t), gapMs: painted !== null && pressable !== null ? ms(pressable.t - painted.t) : null,
        table: chunk === null ? null : { askedMs: ms(chunk.asked), comeMs: ms(chunk.done), bytes: chunk.bytes },
        press: done.press === null ? null : { atMs: ms(done.press.t), why: done.press.why, rodeMs: ms(rode?.t), kept: rode !== null },
        firstRows: rows.slice(0, 6).map((r) => ({ t: ms(r.t), laid: r.laid, controls: r.controls, ride: r.ride, state: r.state })),
        faults: [...faults, ...done.faults].slice(0, 3),
      };
      table.push(line);
      console.log(`title-press: ${JSON.stringify(line)}`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  clearInterval(pumping);
  server.close();
}
console.log(`title-press-json: ${JSON.stringify(table)}`);
