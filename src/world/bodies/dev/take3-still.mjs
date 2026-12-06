// The stills of TAKE 3 OF THE ICE, NOTHING CUT (the lead's yes of Dec 4, 2026, 4:12 PM MT: "one take of the
// clusters ... three separate upright clusters of pale ice, taller than broad, open at the middle, foot broad ...
// the kept take beside the two pieces of today on a sheet before anything is cut").
//   node src/world/bodies/dev/take3-still.mjs --seed <seed> --floors <folder of floors.json>
// Held bodies side by side on land 1's painted floor, at its palest and at its darkest place, in each of the four
// windows, at the game's size, each row drawn three ways:
//   today   the game's own picture with the pack made of assets-src as it is: behind a Boar Raider the cut's two
//           upright clusters, pressed to its box (../ice.ts, clusterOf);
//   take    the same lay, the game's own, but the three pieces of assets-src/body-ice/original/t3_ice.png stand
//           for the three clusters, by their own shapes (dev.ts, IceLever.take; ./ice-painted.ts, TAKE3). The
//           take is read as it came and parted in the page's memory: NOTHING IS CUT, no file is written, no
//           part.json and no frame of a pack is changed. NOT BUILT: a lever of the dev page alone.
//   none    a measure's own, on no sheet as a look: the same row with no cluster behind any body (IceLever.drop),
//           so that what a cluster changes of the picture can be counted in each of the two ways.
// The rows: five held Boar Raiders (the lead's five; the floors' cuts are made for five); five with a Gargoyle Hound
// among them. Writes out/work/bodies/take3/<row>-<today|take|none>-<window>-<floor>.png and TAKE3.json (what was
// laid, and what cluster stood behind each body: its piece, its height and breadth, whether its shape was pressed).
// assets-src/body-ice/take3-proof.py measures the stills and lays the sheet.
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
const WORK = 'out/work/bodies', OUT = `${WORK}/take3`;
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
if (typeof a.floors !== 'string') { console.error('bodies take 3: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
/** The ways of a row (dev.ts, IceLever): the two that are shown, and for the measure alone the same row with no cluster behind any body. */
const WAYS = { today: {}, take: { take: 3 }, none: { drop: ['cluster-'] } };
/** The page's own: how many held bodies stand side by side, and how far apart as a share of one body's still alone (ice-painted-still.mjs: a pack stands shoulder to shoulder). */
const FIVE = 5, APART = 0.62;
const BOAR = { look: 'body-la1-boar-raider', form: 'regular' };
const HOUND = { look: 'body-la1-gargoyle-hound', form: 'regular' };
const ROWS = [
  { name: 'five', count: FIVE, among: undefined },
  { name: 'hound', count: FIVE, among: { at: 2, ...HOUND } },
];

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', `${WORK}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at(`${WORK}/.vite`),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const stills = [];
let failed = false;
let take = null;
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
    take = await page.evaluate(() => window.bodiesDev.loadPaintedIce(3));
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    // the gap of a row: a share of one held Boar Raider's still alone, in L
    const one = await page.evaluate(([look, form, px, fl, w]) => window.bodiesDev.iceStill(look, form, 'built', px, fl, w, 1, {}), [BOAR.look, BOAR.form, cam.pxPerL, `data:image/png;base64,${readFileSync(at(Object.values(FLOORS[name])[0].file)).toString('base64')}`, win]);
    const gapL = (one.width / cam.pxPerL) * APART;
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      for (const row of ROWS) {
        for (const [way, lay] of Object.entries(WAYS)) {
          const more = { count: row.count, gapL, lay, ...(row.among === undefined ? {} : { among: row.among }) };
          const s = await page.evaluate(([look, form, px, fl, w, m]) => window.bodiesDev.iceStill(look, form, 'built', px, fl, w, 1, m), [BOAR.look, BOAR.form, cam.pxPerL, under, win, more]);
          const file = `${OUT}/${row.name}-${way}-${name}-${floor}.png`;
          const bytes = pngBytes(s.url);
          writeFileSync(at(file), bytes);
          stills.push({ file, row: row.name, count: row.count, among: row.among ?? null, gapL, way, window: name, floor, floorFile: f.file, zoom: cam.zoom, pxPerL: cam.pxPerL, basePxPerL: cam.pxPerL * cam.zoom, windowWidthPx: width, windowHeightPx: height, capRow: win.capRow, width: s.width, height: s.height, box: s.box, place: s.place, tall: s.tall, sha256: createHash('sha256').update(bytes).digest('hex') });
          console.log(`bodies take 3: ${file}  ${s.width}x${s.height}  ${s.tall.map((t) => `${t.piece}${t.pressed ? ' PRESSED' : ''}`).join(', ')}; ${cam.pxPerL.toFixed(2)} px a L`);
        }
      }
    }
    if (errors.length) { failed = true; console.error(`bodies take 3: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/TAKE3.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, ways: Object.keys(WAYS), rows: ROWS, floors: `${a.floors}/floors.json`, take, stills }, null, 2) + '\n');
  console.log(`bodies take 3: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
