// The stills of THE THAW'S SHEET (the manager's BUILD-56 point 1, "A THAW IS SHOWN"; the lead's order of
// Dec 4, 2026, 11:07 AM MT): a body held, then the ticks of the thaw after its hold's end, on the palest and
// the darkest place of land 1's painted floor, at the px a L of each of the four windows: the regular alone,
// the elite alone, five regulars side by side.
//   node src/world/bodies/dev/thaw-still.mjs --seed <seed> --floors <folder>
//   --floors <folder>   the folder of floors.json (assets-src/body-ice/painted-proof.py floors <folder>)
//   --every <n>         a still every n ticks of the thaw (the page's own; 2 where none is said)
// Each body in three ways (dev.ts, iceStill, `more.thaw`): `move` the thaw as the game lays it; `calm` the same
// under Reduce Motion; `bare` the free body alone on that tick, and the held body with no ice and no wash on the
// hold's last picture (what the proof measures the thaw and the hold against). In two
// modes: `built` with the pack made of assets-src as it is (the painted pieces where the part body-ice is cut),
// `code` with a book without the pieces (the ice of code). The thaw's ticks are the page's (iceCost().thaw:
// ../plan.ts, thawTimes); none is typed here.
// Writes out/work/bodies/thaw-<body>-<mode>-<way>-<tick>-<window>-<floor>.png and out/work/bodies/THAW.json.
// assets-src/body-ice/thaw-proof.py reads them, proves that the stills set side by side differ, measures and
// lays the sheets.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
// the page reads its packs from out/work/bodies/pack alone: no other folder
const OUT = 'out/work/bodies';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
if (typeof a.floors !== 'string') { console.error('bodies thaw: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
/** The page's own: a still every so many ticks; how many bodies stand side by side (the lead's five), and how far apart as a share of the regular's still alone (as the cut's sheet). */
const EVERY = typeof a.every === 'string' ? Number(a.every) : 2;
const FIVE = 5, APART = 0.62;
/** The hold's last picture: the page's word for it (dev.ts, iceStill: a tick below 0). */
const HELD = -1;
const BODIES = [
  { name: 'regular', look: 'body-la1-boar-raider', form: 'regular', count: 1, shown: [['built', 'move'], ['built', 'calm'], ['built', 'bare'], ['code', 'move'], ['code', 'calm']] },
  { name: 'elite', look: 'body-la1-boar-raider-elite', form: 'elite', count: 1, shown: [['built', 'move'], ['built', 'calm'], ['built', 'bare']] },
  { name: 'five', look: 'body-la1-boar-raider', form: 'regular', count: FIVE, shown: [['built', 'move'], ['built', 'calm'], ['built', 'bare'], ['code', 'move'], ['code', 'calm']] },
];

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', `${OUT}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at(`${OUT}/.vite`),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const stills = [];
let failed = false;
let cost = null, ticks = null;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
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
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    cost = await page.evaluate(() => window.bodiesDev.iceCost());
    // the hold's last picture, then the thaw's own tick and every EVERY-th after it, and the tick its life is over at
    ticks = [HELD];
    for (let t = 0; t < cost.thaw.ticks; t += EVERY) ticks.push(t);
    ticks.push(cost.thaw.ticks);
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      // the gap of the five: a share of the regular's own held still alone (no thaw's room), in L, as the cut's sheet has it
      const alone = await page.evaluate(([look, form, px, fl, w]) => window.bodiesDev.iceStill(look, form, 'built', px, fl, w, 1, { count: 1, gapL: 0, painted: true }), [BODIES[0].look, BODIES[0].form, cam.pxPerL, under, win]);
      const gapL = (alone.width / cam.pxPerL) * APART;
      for (const b of BODIES) {
        for (const [mode, way] of b.shown) {
          for (const tick of ticks) {
            const thaw = { tick, reduce: way === 'calm', bare: way === 'bare' };
            const s = await page.evaluate(([look, form, m, px, fl, w, more]) => window.bodiesDev.iceStill(look, form, m, px, fl, w, 1, more), [b.look, b.form, tick === HELD && way === 'bare' ? 'bare' : mode, cam.pxPerL, under, win, { count: b.count, gapL: b.count > 1 ? gapL : 0, thaw }]);
            const file = `${OUT}/thaw-${b.name}-${mode}-${way}-${tick === HELD ? 'held' : tick}-${name}-${floor}.png`;
            const bytes = pngBytes(s.url);
            writeFileSync(at(file), bytes);
            stills.push({ file, body: b.name, look: b.look, form: b.form, count: b.count, gapL: b.count > 1 ? gapL : 0, mode, way, tick, window: name, floor, floorFile: f.file, cameraZoom: cam.zoom, pxPerL: cam.pxPerL, windowWidthPx: width, windowHeightPx: height, capRow: pageRowOf(name), width: s.width, height: s.height, laid: s.shapes, box: s.box, place: s.place, sha256: createHash('sha256').update(bytes).digest('hex') });
          }
          console.log(`bodies thaw: ${b.name}, ${mode}, ${way}, ${name}, ${floor}: ${ticks.length} stills; ${cam.pxPerL.toFixed(2)} px a L`);
        }
      }
    }
    if (errors.length) { failed = true; console.error(`bodies thaw: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/THAW.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, bodies: BODIES, five: FIVE, every: EVERY, held: HELD, ticks, floors: `${a.floors}/floors.json`, cost, stills }, null, 2) + '\n');
  console.log(`bodies thaw: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
