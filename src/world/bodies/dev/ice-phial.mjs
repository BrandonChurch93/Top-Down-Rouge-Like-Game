// A REAL LEVEL WITH A FREEZE AT ITS FULLEST (the lead's order of Dec 6, 2026, 8:18 AM MT, for the fifth way of the
// ice's veil: "the draws MEASURED, not read ... on a real level with a Freeze at its fullest ..., frame at the 95th
// and draw calls a frame before and after"; "a real level with a Freeze, stills at 100 and 300 percent, computer
// and upright phone, palest and darkest floor"; "ONE trial beside it ...: the added lay in the ice's colour and not
// the body's own"). The real level of land 1 on the page of the bodies (dev.ts): the game's own painted floor, marks,
// effects, knight and great bodies, the real rules riding the seed by the page's rider, kept alive. THE FREEZE IS THE
// RULES' OWN: the rider rides at a Stillwater Phial that lies on the field (dev.ts, rideToPhial), and the tick drawn
// is `--into` ticks after its touch. Nothing of the run is written.
//   node src/world/bodies/dev/ice-phial.mjs --seed <seed> [--windows wide,phoneUpright] [--seconds 900] [--from 0] [--least 0] [--rider round] [--starter <weapon id>] [--nth 0] [--into 12] [--pictures 120] [--scout] [--out out/work/bodies/phial]
// `--scout`: the ride alone, no picture: the crowd every 20 s and every Phial touched, so that `--from`, `--least` and
// `--nth` (which touch of the ride) can name the fullest Freeze the ride gives.
// Of the tick found, in each window:
//  - THE STILLS (PNG): the veil's ways (dev.ts, veilWay): `built` (the fifth way: the body in the ice's colour and the
//    same picture added), `tint` (the colour alone), `shape` (the frame's shape in the ice's colour added in the added
//    picture's place); and `floor`: no body, no ice, no health mark, no mark of danger (dev.ts, hold), for the floor
//    under each held body.
//  - THE DRAW CALLS of one picture in each way and in `game` (no wrap of the page at all), counted on the canvas'
//    own context.
//  - THE TIME of one picture in each way, each picture one call timed from outside the page (the page reads no clock),
//    the ways in turns of ten; what a call into the page costs is measured and taken off.
// Facts to <out>/PHIAL.json. The page is served by Vite's dev server (not the built site).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/phial';
const seed = num(a.seed, 1);
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const SECONDS = num(a.seconds, 900), FROM = num(a.from, 0), LEAST = num(a.least, 0), NTH = num(a.nth, 0), INTO = num(a.into, 12), PICTURES = num(a.pictures, 120);
/** How many pictures of one way are timed before the next way's turn. The page's own, no number of the game. */
const TURN = 10;
/** How the page's rider rides while no Phial is ridden at (dev.ts, ride), and the starter weapon (null: the first ride's own). */
const RIDER = typeof a.rider === 'string' ? a.rider : 'round';
const STARTER = typeof a.starter === 'string' ? a.starter : null;
const WAYS = ['game', 'built', 'tint', 'shape'];

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const ms = (from) => Number(process.hrtime.bigint() - from) / 1e6;
const sorted = (list) => [...list].sort((x, y) => x - y);
const mid = (list) => sorted(list)[Math.floor(list.length / 2)];
const round = (n) => Math.round(n * 1000) / 1000;
const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const facts = { tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`, seed, rider: RIDER, starter: STARTER ?? 'the first ride\'s own', keptAlive: true, level: 'the first ride\'s', from: FROM, least: LEAST, nth: NTH, into: INTO, browser: version, drawing, page: 'Vite\'s dev server, not the built site', picturesTimed: PICTURES, windows: {} };
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const row = pageRowOf(name);
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/bodies/dev/index.html`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate(() => window.bodiesDev.load());
    // the game's own floor, marks, effects, knight and great bodies, as the app's `install` names them; the bodies'
    // painters are the game's own lines (load: installBodies), not the page's counted ones (no paint('on'))
    const marks = await page.evaluate(() => { window.bodiesDev.floorOn(); return window.bodiesDev.marksOn(); });
    const game = await page.evaluate(() => window.bodiesDev.gameOn());
    await page.evaluate(([s, r, rd, st]) => { window.bodiesDev.ride(rd); window.bodiesDev.startRun(r, s, true, st); }, [seed, row, RIDER, STARTER]);
    const t0 = process.hrtime.bigint();
    const found = await page.evaluate(([sec, from, least, into, nth]) => window.bodiesDev.rideToPhial(sec, from, least, into, nth), [SECONDS, FROM, LEAST, INTO, NTH]);
    const w = { width, height, capRow: row, marks, game, rideMs: round(ms(t0)), scout: found.scout, touches: found.touches, phialsBorn: found.born };
    facts.windows[name] = w;
    console.log(`bodies ice phial: ${name}: the ride (${(w.rideMs / 1000).toFixed(0)} s): crowd in view every 20 s: ${found.scout.map((s) => `${s.s}:${s.inView}/${s.enemies}${s.phials ? `p${s.phials}` : ''}`).join(' ')}`);
    console.log(`bodies ice phial: ${name}: Phials touched: ${found.touches.map((t) => `tick ${t.tick}: ${t.heldInView} held in view of ${t.inView} (${t.held} held in all)`).join('; ') || 'none'}; a Phial more on the field at ticks: ${found.born.join(', ') || 'never'}`);
    if (found.tick === null) { if (!a.scout) { failed = true; console.error(`bodies ice phial: ${name}: the ride touched no Phial number ${NTH} within ${SECONDS} s`); } await context.close(); continue; }
    const heldInView = found.held.filter((h) => h.inView);
    w.tick = found.tick; w.touchedAt = found.touchedAt; w.clockS = found.clockS; w.pxPerL = found.pxPerL; w.enemies = found.enemies; w.inView = found.inView;
    w.held = { all: found.held.length, inView: heldInView.length, bakedInView: heldInView.filter((h) => h.baked).length, bodies: found.held };
    console.log(`bodies ice phial: ${name}: tick ${found.tick} (${INTO} ticks after the touch): ${heldInView.length} held in view (${w.held.bakedInView} of baked parts) of ${found.inView} bodies in view; ${found.pxPerL.toFixed(2)} px a L`);
    if (a.scout) { await context.close(); continue; }
    // THE STILLS
    w.stills = {};
    for (const [what, way, held] of [['built', 'built', []], ['tint', 'tint', []], ['shape', 'shape', []], ['floor', 'game', ['bodies', 'ice', 'health', 'danger']]]) {
      const shot = await page.evaluate(([wy, h]) => { window.bodiesDev.hold([]); const wrapped = window.bodiesDev.veilWay(wy); const off = window.bodiesDev.hold(h); window.bodiesDev.glCalls(true); const url = window.bodiesDev.png(0); const calls = window.bodiesDev.glCalls(true); window.bodiesDev.hold([]); return { url, off, wrapped, calls }; }, [way, held]);
      const bytes = pngBytes(shot.url);
      const file = `${OUT}/phial-${name}-${what}.png`;
      writeFileSync(at(file), bytes);
      w.stills[what] = { file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), heldBack: shot.off, wrapped: shot.wrapped.wrapped, addedPictures: shot.calls.frost, drawCalls: shot.calls.draws };
    }
    // THE DRAW CALLS of one picture a way (the second of two: the first warms the pool)
    w.drawCalls = {};
    for (const way of WAYS) {
      w.drawCalls[way] = await page.evaluate((wy) => { const b = window.bodiesDev; b.veilWay(wy); b.pictures(1, 0); b.glCalls(true); b.pictures(1, 0); return b.glCalls(true); }, way);
    }
    // THE TIMES
    const times = Object.fromEntries(WAYS.map((m) => [m, []]));
    const empty = [];
    for (let done = 0; done < PICTURES; done += TURN) {
      for (const way of WAYS) {
        await page.evaluate((wy) => { window.bodiesDev.veilWay(wy); window.bodiesDev.pictures(2, 0); }, way);
        for (let i = 0; i < TURN; i++) {
          const t = process.hrtime.bigint();
          await page.evaluate(() => window.bodiesDev.pictures(1, 0));
          times[way].push(ms(t));
        }
      }
      for (let i = 0; i < TURN; i++) {
        const t = process.hrtime.bigint();
        await page.evaluate(() => window.bodiesDev.pictures(0, 0));
        empty.push(ms(t));
      }
    }
    await page.evaluate(() => window.bodiesDev.veilWay('game'));
    const call = mid(empty);
    w.timeMs = { aCallIntoThePage: round(call) };
    for (const way of WAYS) {
      const s = sorted(times[way]);
      w.timeMs[way] = { pictures: s.length, median: round(mid(s) - call), ninetyFifth: round(s[Math.floor(s.length * 0.95)] - call), worst: round(s[s.length - 1] - call) };
    }
    w.timeMs.builtOverTint = { median: round(w.timeMs.built.median / w.timeMs.tint.median), ninetyFifth: round(w.timeMs.built.ninetyFifth / w.timeMs.tint.ninetyFifth) };
    w.timeMs.shapeOverTint = { median: round(w.timeMs.shape.median / w.timeMs.tint.median), ninetyFifth: round(w.timeMs.shape.ninetyFifth / w.timeMs.tint.ninetyFifth) };
    console.log(`bodies ice phial: ${name}: draw calls a picture: ${WAYS.map((m) => `${m} ${w.drawCalls[m].draws} (${w.drawCalls[m].frost} added pictures)`).join(', ')}`);
    console.log(`bodies ice phial: ${name}: a picture, median / 95th ms: ${WAYS.map((m) => `${m} ${w.timeMs[m].median} / ${w.timeMs[m].ninetyFifth}`).join(', ')}; built over tint ${w.timeMs.builtOverTint.median} / ${w.timeMs.builtOverTint.ninetyFifth}; shape over tint ${w.timeMs.shapeOverTint.median} / ${w.timeMs.shapeOverTint.ninetyFifth}`);
    if (errors.length) { failed = true; console.error(`bodies ice phial: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/PHIAL${a.scout ? '-SCOUT' : ''}.json`), JSON.stringify(facts, null, 1) + '\n');
  console.log(`bodies ice phial: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
