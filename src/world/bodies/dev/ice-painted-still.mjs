// The stills of THE PAINTED ICE'S SHEET (the lead's mail of Dec 4, 2026, 9:28 AM MT, (b)): a frozen body
// standing still, wearing the game's ice (../ice.ts: the crystals, of code), the painted piece (./ice-painted.ts:
// two pictures a body, laid by the page from the take as it came; NOT BUILT in the game, nothing cut) or no ice
// (bare), on the palest and the darkest place of land 1's painted floor, at the px a L of each of the four
// windows: the regular alone, the elite alone (its rim), and five regulars side by side.
//   node src/world/bodies/dev/ice-painted-still.mjs --seed <seed> --floors <folder>
//   --floors <folder>   the folder of floors.json (assets-src/body-common/ice-built-proof.py floors <folder>)
//   --modes a,b,c       the stills' modes (dev.ts, iceStill), instead of the sheets' five of the takes
//   --tag <name>        the stills' own name: out/work/bodies/<name>-... and out/work/bodies/<NAME>.json
//                       THE CUT'S SHEET (assets-src/body-ice/cut-proof.py): --modes code,glass,built,wash,bare --tag icecut
//                       (`built`: the game's own picture with the pack made of assets-src as it is, the painted pieces where
//                       the part body-ice is cut; `code`: the game's ice of code; `wash`: `built` without the pieces)
// Writes out/work/bodies/icep-<body>-<mode>-<window>-<floor>.png and out/work/bodies/ICE-PAINTED.json.
// assets-src/body-ice/painted-proof.py reads them, proves that the stills set side by side differ, and lays
// the sheet.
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
if (typeof a.floors !== 'string') { console.error('bodies painted ice: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
// `glass`: the same pieces laid more see-through, the row no wider than the ice's box
// `held`: the second take's lay (./ice-painted.ts, HELD_ICE); `norim`: the bare elite without its rim, for the sheet's own measure of the rim alone
const MODES = typeof a.modes === 'string' ? a.modes.split(',') : ['built', 'painted', 'held', 'glass', 'bare'];
const TAG = typeof a.tag === 'string' ? a.tag : 'icep';
const LIST = TAG === 'icep' ? 'ICE-PAINTED' : TAG.toUpperCase();
/** The page's own: how many held bodies stand side by side (the lead's five), and how far apart as a share of the body's still alone (a pack stands shoulder to shoulder). */
const FIVE = 5, APART = 0.62;
const BODIES = [
  { name: 'regular', look: 'body-la1-boar-raider', form: 'regular', count: 1 },
  { name: 'elite', look: 'body-la1-boar-raider-elite', form: 'elite', count: 1 },
  { name: 'five', look: 'body-la1-boar-raider', form: 'regular', count: FIVE },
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
let cost = null, take = null, take2 = null;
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
    take = await page.evaluate(() => window.bodiesDev.loadPaintedIce(1));
    take2 = await page.evaluate(() => window.bodiesDev.loadPaintedIce(2));
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      // the gap of the five: a share of the regular's own still alone, in L
      let gapL = 0;
      for (const b of BODIES) {
        for (const mode of b.name === 'elite' ? [...MODES, 'norim'] : MODES) {
          const s = await page.evaluate(([look, form, m, px, fl, w, more]) => window.bodiesDev.iceStill(look, form, m === 'norim' ? 'bare' : m, px, fl, w, 1, more), [b.look, b.form, mode, cam.pxPerL, under, win, { count: b.count, gapL, painted: true, norim: mode === 'norim' }]);
          if (b.name === 'regular' && mode === MODES[0]) gapL = (s.width / cam.pxPerL) * APART;
          const file = `${OUT}/${TAG}-${b.name}-${mode}-${name}-${floor}.png`;
          const bytes = pngBytes(s.url);
          writeFileSync(at(file), bytes);
          stills.push({ file, body: b.name, look: b.look, form: b.form, count: b.count, gapL: b.count > 1 ? gapL : 0, mode, window: name, floor, floorFile: f.file, cameraZoom: cam.zoom, pxPerL: cam.pxPerL, windowWidthPx: width, windowHeightPx: height, capRow: win.capRow, width: s.width, height: s.height, shapes: s.shapes, box: s.box, place: s.place, frames: s.frames, sha256: createHash('sha256').update(bytes).digest('hex') });
          console.log(`bodies painted ice: ${file}  ${s.width}x${s.height}  ${s.shapes} a body; ${cam.pxPerL.toFixed(2)} px a L`);
        }
      }
    }
    if (errors.length) { failed = true; console.error(`bodies painted ice: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/${LIST}.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, modes: MODES, bodies: BODIES, five: FIVE, floors: `${a.floors}/floors.json`, cost, take, take2, stills }, null, 2) + '\n');
  console.log(`bodies painted ice: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
