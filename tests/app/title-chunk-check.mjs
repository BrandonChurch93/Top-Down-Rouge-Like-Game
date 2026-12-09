// node tests/app/title-chunk-check.mjs [--window=<name>]
// A LAID TITLE KEEPS ITS CONTROLS WHILE THE WIDTHS' CHUNK IS OWED (the lead's ruling of Dec 6, 2026, 10:52 AM MT:
// "one test that a laid Title keeps its controls while the widths' chunk is owed (the latent case made by
// holding the chunk back), so the player's door is covered by a test and not by the margin").
// The composer measures one-line words by the widths' table (src/ui/compose.ts, src/ui/own-words.ts
// `lineMeasure`), a chunk of its own (src/ui/face-table.ts) asked at the first composing. Until it has come
// "the words stand wrapped as before, and the screen is composed again when the table has come"
// (src/app/game.ts): the Title waits for its own pictures and for nothing else.
// The built page by the player's own door (no mode, a fresh save), on a server that HOLDS THE CHUNK BACK: it
// is answered HOLD_MS after it was asked, every other file at once. The page is looked at from inside every
// LOOK_MS (`window.game.laid()`, `window.game.controls()`).
// The proof holds when:
//   1. the chunk was asked, and the Title was painted while it was still held back;
//   2. from that painting to the chunk's coming RIDE could be pressed at every look;
//   3. after the chunk has come the Title still stands with RIDE to press, its box where it was (the lead's
//      bound of 10:55 AM MT: "the second laying may not move a control's box under a finger");
//   4. on a second visit a pointer's press on RIDE while the chunk is held back, between the two layings, is
//      kept: the ride's state stands ("a press between the two layings is taken").
// Last line: `title-chunk: PASS` or `title-chunk: FAIL`; exit code 0 only on PASS.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { ensureBuilt, launch } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own, in ms (no number of the game): how long the chunk is held back, each wait's far limit, the
// rest between two looks of the page and between two askings of it, and how long it is watched after the chunk.
const HOLD_MS = 12000;
const PATIENCE_MS = 240000;
const LOOK_MS = 4;
const REST_MS = 50;
const AFTER_MS = 1000;
const RIDE = 'menu.title.ride';
const CHUNK = /\/face-table-[^/]*\.js$/;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.txt': 'text/plain' };

ensureBuilt();
const dir = at('dist');
/** The chunk's askings of this visit: when each was asked and when its answer went (ms of this machine's clock). */
let chunk = [];
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = normalize(join(dir, path));
  if (!file.startsWith(dir + sep) && file !== dir) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
  const send = () => { res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(readFileSync(file)); };
  if (!CHUNK.test(path)) { send(); return; }
  const row = { asked: Date.now(), come: null };
  chunk.push(row);
  setTimeout(() => { row.come = Date.now(); send(); }, HOLD_MS);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`;

/** Put in the page before its own code: one row at every look in which what is seen has changed. */
const watch = ({ look, ride }) => {
  const M = (window.__titleChunk = { rows: [], faults: [], epoch: Date.now() - performance.now() });
  const tick = () => {
    try {
      const g = window.game;
      if (g && g.controls) {
        const laid = g.laid ? g.laid() : null;
        const k = g.controls().find((b) => b.id === ride) || null;
        const row = { laid, ride: k !== null && k.enabled, state: g.state() !== null, box: k === null ? null : [k.x, k.y, k.width, k.height].join(' ') };
        const was = M.rows[M.rows.length - 1];
        if (!was || was.laid !== row.laid || was.ride !== row.ride || was.state !== row.state || was.box !== row.box) M.rows.push({ t: performance.now(), ...row });
      }
    } catch (e) { M.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    setTimeout(tick, look);
  };
  tick();
};

const only = process.argv.find((a) => a.startsWith('--window='))?.slice('--window='.length) ?? null;
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`title-chunk: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`title-chunk: drawing with ${drawing}; the chunk is held back ${HOLD_MS} ms`);

try {
  const [name, win] = Object.entries(config().windows).filter(([n, w]) => typeof w === 'object' && (only === null || n === only))[0] ?? [];
  if (name === undefined) throw new Error(`No window named ${only} in config/showcase.json.`);
  const visit = async () => {
    const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
    await context.addInitScript(watch, { look: LOOK_MS, ride: RIDE });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
    chunk = [];
    await page.goto(`${url}?window=${name}`);
    const until = async (test, arg) => {
      const t0 = Date.now();
      while (Date.now() - t0 < PATIENCE_MS) { if (await test(arg)) return true; await new Promise((r) => setTimeout(r, REST_MS)); }
      return false;
    };
    return { context, page, faults, until };
  };
  const painted = (r) => r.laid !== null && r.laid.startsWith('title');
  const ms = (t) => (t === null || t === undefined ? null : Math.round(t));

  // The first visit: the Title through the chunk's holding and after it.
  {
    const v = await visit();
    const asked = await v.until(() => chunk.length > 0);
    const come = asked && await v.until(() => chunk[0].come !== null);
    await v.page.waitForTimeout(AFTER_MS);
    const told = await v.page.evaluate(() => window.__titleChunk);
    const at0 = asked ? chunk[0].asked - told.epoch : null;
    const at1 = come ? chunk[0].come - told.epoch : null;
    const first = told.rows.find(painted) ?? null;
    say(asked && come && first !== null && first.t < at1,
      `${name}: the chunk was asked at ${ms(at0)} ms and held back to ${ms(at1)} ms; the Title was painted at ${ms(first?.t)} ms${first !== null && at1 !== null && first.t >= at1 ? ', only after the chunk came' : ''}`);
    const held = told.rows.filter((r) => first !== null && r.t >= first.t && r.t < at1);
    say(first !== null && first.t < at1 && held.length > 0 && held.every((r) => painted(r) && r.ride),
      `${name}: from the painting to the chunk's coming RIDE could be pressed at every look (${held.length} changes seen: ${JSON.stringify(held.slice(0, 4).map((r) => ({ t: ms(r.t), laid: r.laid, ride: r.ride })))})`);
    // The window is the judged one AS ITS DEVICE OPENS IT (tests/app/true-window.mjs): the family the page lays is the window's own.
    const laidFamily = await v.page.evaluate(() => window.game?.layout().family ?? null);
    say(laidFamily === trueWindow(name).family, `${name}: the page lays the family of the window, ${trueWindow(name).family} (it lays ${laidFamily})`);
    const last = told.rows[told.rows.length - 1];
    const boxes = [...new Set(told.rows.filter((r) => first !== null && r.t >= first.t).map((r) => r.box))];
    say(come && last !== undefined && painted(last) && last.ride && last.t <= at1 + AFTER_MS && boxes.length === 1 && boxes[0] !== null,
      `${name}: after the chunk has come the Title stands with RIDE to press (${JSON.stringify(last === undefined ? null : { t: ms(last.t), laid: last.laid, ride: last.ride })}); RIDE's box from the first painting on: ${JSON.stringify(boxes)}`);
    say(v.faults.length === 0 && told.faults.length === 0, `${name}: the page threw nothing (${JSON.stringify([...v.faults, ...told.faults].slice(0, 3))})`);
    await v.context.close();
  }

  // The second visit: a pointer's press on RIDE while the chunk is held back.
  {
    const v = await visit();
    const stands = await v.until(() => v.page.evaluate(() => { const M = window.__titleChunk; const r = M && M.rows[M.rows.length - 1]; return !!r && r.laid !== null && r.laid.startsWith('title') && r.ride; }));
    const box = stands ? await v.page.evaluate((ride) => {
      const c = document.getElementById('stage');
      const k = window.game.controls().find((b) => b.id === ride);
      if (!k || !c) return null;
      const r = c.getBoundingClientRect();
      return { x: r.left + r.width * (k.x + k.width / 2) / c.width, y: r.top + r.height * (k.y + k.height / 2) / c.height };
    }, RIDE) : null;
    const heldAtPress = chunk.length > 0 && chunk[0].come === null;
    if (box !== null) await v.page.mouse.click(box.x, box.y);
    const rode = box !== null && await v.until(() => v.page.evaluate(() => window.game.state() !== null));
    say(stands && box !== null && heldAtPress && rode,
      `${name}: a pointer's press on RIDE while the chunk is held back is kept: ${JSON.stringify({ titleStood: stands, chunkHeldAtPress: heldAtPress, rideStands: rode })}`);
    say(v.faults.length === 0, `${name}: the page threw nothing on the second visit (${JSON.stringify(v.faults.slice(0, 3))})`);
    await v.context.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`title-chunk: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
