// The stills of the ICE SHEETS (the lead's mails of Dec 4, 2026, 6:00 and 7:39 AM MT): one frozen body,
// standing still, wearing the game's ice (../ice.ts: the crystals) or a look kept for the sheets alone
// (./ice-offers.ts: offer B as the sheet showed it, offer A, the former block), on the palest and the darkest
// floor, at the wide window's and the upright phone's px a L.
//   node src/world/bodies/dev/ice-still.mjs --seed <seed> --floors <folder>
//   --floors <folder>   the folder of floors.json (assets-src/body-common/ice-proof.py floors): the two floors,
//                       cut at each window's px a L, wide enough for the tallest body
//   --out out/work/bodies   another folder under out/ for what it writes
// Writes <out>/ice-<body>-<mode>-<window>-<floor>.png and <out>/ICE.json (each still's size, the box the ice
// was laid round on it, the shapes its ice cost, the cap rows). assets-src/body-common/ice-proof.py and
// ice-built-proof.py read them, prove that the stills of one body differ, and lay the sheets.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
/** The two windows the sheet is asked in, by their names in config/showcase.json. */
const WINDOWS = ['wide', 'phoneUpright'];
if (typeof a.floors !== 'string') { console.error('bodies ice: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
/** The ice: the game's (the crystals; a rimmed body stands IN its crystal), the same crystal laid whole OVER the body (as every body wore it before the second hold; a body with no rim wears it so still), offer B as the sheet showed it, offer A, the former block; and the frozen body bare, against which a proof measures the ice (dev.ts, ICE_LAYS). */
const MODES = ['built', 'over', 'offered', 'cut', 'block', 'bare'];
/** The bodies of the sheet: a regular, an elite, and the three giants of land 1, by their look and form (../index.ts, PAINTED; ../big/keys.json). */
const BIG = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts;
const big = (part) => { const k = BIG[part]; if (!k) throw new Error(`src/world/bodies/big/keys.json holds no part ${part}`); return { name: part, look: k.look, form: k.form }; };
const BODIES = [
  { name: 'body-la1-boar-raider', look: 'body-la1-boar-raider', form: 'regular' },
  { name: 'body-la1-boar-raider-elite', look: 'body-la1-boar-raider-elite', form: 'elite' },
  big('body-la1-giant-boar-raider'), big('body-la1-siege-breaker-ogre'), big('body-la1-ironclad-captain'),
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
let cost = null;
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
    // the window's px a L: the camera of a run begun in it, as the game sets it
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    cost = await page.evaluate(() => window.bodiesDev.iceCost());
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      for (const b of BODIES) {
        for (const mode of MODES) {
          const s = await page.evaluate(([look, form, m, px, fl, w]) => window.bodiesDev.iceStill(look, form, m, px, fl, w), [b.look, b.form, mode, cam.pxPerL, under, win]);
          const file = `${OUT}/ice-${b.name}-${mode}-${name}-${floor}.png`;
          const bytes = pngBytes(s.url);
          writeFileSync(at(file), bytes);
          stills.push({ file, body: b.name, look: b.look, form: b.form, mode, window: name, floor, floorFile: f.file, zoom: 1, cameraZoom: cam.zoom, pxPerL: cam.pxPerL, basePxPerL: cam.basePxPerL, windowWidthPx: width, windowHeightPx: height, capRow: win.capRow, width: s.width, height: s.height, shapes: s.shapes, box: s.box, lean: s.lean, darkPx: s.darkPx, place: s.place, frames: s.frames, sha256: createHash('sha256').update(bytes).digest('hex') });
          console.log(`bodies ice: ${file}  ${s.width}x${s.height}  ${s.shapes} shapes; block ${s.box.w.toFixed(1)}x${s.box.h.toFixed(1)} px; ${cam.pxPerL.toFixed(2)} px a L`);
        }
      }
    }
    if (errors.length) { failed = true; console.error(`bodies ice: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/ICE.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, modes: MODES, bodies: BODIES, floors: `${a.floors}/floors.json`, cost, stills }, null, 2) + '\n');
  console.log(`bodies ice: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
