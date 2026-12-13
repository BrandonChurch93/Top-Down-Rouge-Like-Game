// The stills of THE SHEET OF A LONG HOLD THAT TELLS ITS END (the manager's BUILD-56 point 1 (g),
// work/manager/BUILD-56.md l.14: "A LONG HOLD TELLS ITS END BEFORE IT COMES"; the mapper's row O1222): a body
// held as long as the Stillwater Phial holds, calm, then the ticks of the telling, on the palest and the
// darkest place of land 1's painted floor, at the px a L of each of the four windows: the regular alone, the
// elite alone, five regulars side by side.
//   node src/world/bodies/dev/hold-end-still.mjs --seed <seed> --floors <folder>
//   --floors <folder>   the folder of floors.json (assets-src/body-ice/painted-proof.py floors <folder>)
// Each body in two ways (dev.ts, iceStill, `more.hold`): `move` the telling as the game lays it; `calm` the same
// under Reduce Motion. In two modes: `built` with the pack made of assets-src as it is (the painted pieces where
// the part body-ice is cut), `code` with a book without the pieces (the ice of code).
// WHICH TICKS: none is typed here. The page says, tick by tick of the telling, how far the game's own code sets
// the ice aside (iceCost().hold.shiftOfBox) and how strong it is under Reduce Motion (.see). With motion: the
// calm hold, the telling's first tick, then every tick on which the ice stands farthest to a side (each turn of
// the tremble), and the hold's last tick. Under Reduce Motion: the calm hold, the telling's first tick, the
// middle and the end of its one still change, and the hold's last tick.
// Writes out/work/bodies/holdend-<body>-<mode>-<way>-<tick>-<window>-<floor>.png and out/work/bodies/HOLD-END.json.
// assets-src/body-ice/hold-end-proof.py reads them, proves that the stills set side by side differ, measures and
// lays the sheet.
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
if (typeof a.floors !== 'string') { console.error('bodies hold end: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
/** The page's own: how many bodies stand side by side (the lead's five), and how far apart as a share of the regular's still alone (as the cut's sheet). */
const FIVE = 5, APART = 0.62;
/** The calm hold: the page's word for a still before the telling. */
const CALM = 'calm-hold';
const BODIES = [
  { name: 'regular', look: 'body-la1-boar-raider', form: 'regular', count: 1, shown: [['built', 'move'], ['built', 'calm'], ['code', 'move']] },
  { name: 'elite', look: 'body-la1-boar-raider-elite', form: 'elite', count: 1, shown: [['built', 'move']] },
  { name: 'five', look: 'body-la1-boar-raider', form: 'regular', count: FIVE, shown: [['built', 'move'], ['built', 'calm']] },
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
    const hold = cost.hold, last = hold.tellTicks - 1;
    // with motion: every tick on which the ice stands farther aside than on the tick before it and the tick after it
    const turns = [];
    for (let k = 1; k < last; k++) {
      const here = Math.abs(hold.shiftOfBox[k]);
      if (here > Math.abs(hold.shiftOfBox[k - 1]) && here >= Math.abs(hold.shiftOfBox[k + 1])) turns.push(k);
    }
    // under Reduce Motion: the middle and the end of the one still change
    const eased = [Math.ceil(hold.easeTicks / 2), hold.easeTicks];
    ticks = { move: [CALM, 0, ...turns, last], calm: [CALM, 0, ...eased, last] };
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      // the gap of the five: a share of the regular's own held still alone, in L, as the cut's sheet has it
      const alone = await page.evaluate(([look, form, px, fl, w]) => window.bodiesDev.iceStill(look, form, 'built', px, fl, w, 1, { count: 1, gapL: 0, painted: true }), [BODIES[0].look, BODIES[0].form, cam.pxPerL, under, win]);
      const gapL = (alone.width / cam.pxPerL) * APART;
      for (const b of BODIES) {
        for (const [mode, way] of b.shown) {
          for (const tick of ticks[way]) {
            // the ticks of the hold left: more than a telling's for the calm hold; else the telling's own count down
            const left = tick === CALM ? hold.tellTicks + 1 : hold.tellTicks - tick;
            const s = await page.evaluate(([look, form, m, px, fl, w, more]) => window.bodiesDev.iceStill(look, form, m, px, fl, w, 1, more), [b.look, b.form, mode, cam.pxPerL, under, win, { count: b.count, gapL: b.count > 1 ? gapL : 0, painted: true, hold: { left, reduce: way === 'calm' } }]);
            const file = `${OUT}/holdend-${b.name}-${mode}-${way}-${tick}-${name}-${floor}.png`;
            const bytes = pngBytes(s.url);
            writeFileSync(at(file), bytes);
            stills.push({ file, body: b.name, look: b.look, form: b.form, count: b.count, gapL: b.count > 1 ? gapL : 0, mode, way, tick, left, window: name, floor, floorFile: f.file, cameraZoom: cam.zoom, pxPerL: cam.pxPerL, windowWidthPx: width, windowHeightPx: height, width: s.width, height: s.height, boxPx: s.box, shiftPx: s.holdShiftPx, see: s.holdSee, laid: s.shapes, sha256: createHash('sha256').update(bytes).digest('hex') });
          }
          console.log(`bodies hold end: ${b.name}, ${mode}, ${way}, ${name}, ${floor}: ${ticks[way].length} stills; ${cam.pxPerL.toFixed(2)} px a L`);
        }
      }
    }
    if (errors.length) { failed = true; console.error(`bodies hold end: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/HOLD-END.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, bodies: BODIES, five: FIVE, calm: CALM, ticks, floors: `${a.floors}/floors.json`, cost, stills }, null, 2) + '\n');
  console.log(`bodies hold end: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
