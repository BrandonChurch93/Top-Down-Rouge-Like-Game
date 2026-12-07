// The stills of A CURE'S SHEET OF A BODY'S DARKS (the lead's row of Dec 6, 2026, 5:20 PM MT: "one sheet of a cure, the
// darks of the tougher form lifted at two strengths beside today, on the palest and the darkest floor of land 1, the
// computer and the upright phone at true size and 300 percent"). NOTHING OF THE GAME IS BUILT OR CHANGED BY IT.
//   node src/world/bodies/dev/darks-still.mjs --seed <seed> --floors <folder of floors.json> --part <a body's part>
//        --out out/work/bodies/<folder> [--form regular] [--windows wide,phoneUpright] [--src out/<a trial's sources>]
// ONE BODY ALONE, living, at tick 0, as the game's own line lays it (the page's outlineStill at its `pair`: the frames
// as they lie in the pack; a further picture, a regular's tougher form, by its part): on flat black and on flat white
// with no contact shadow (a measure reads the body's own opaque pixels from the two) and, with its shadow, on each
// floor of floors.json (cuts of land 1's painted floor as the game draws it, made by the sheet's script).
//   --src out/x   the packs are made of that folder and not of assets-src/ (a TRIAL's sources, written under out/ by a
//                 trial's script), into out/work/bodies/pack-trial: the page loads them from there.
// Writes <out>/<window>-<ground>.png and <out>/STILLS.json. No size is typed: px a L is the window's own camera's.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const need = (name) => { if (typeof a[name] !== 'string') { console.error(`bodies darks: --${name} is asked`); process.exit(1); } return a[name]; };
const seed = Number(need('seed'));
const FLOORS = JSON.parse(readFileSync(at(`${need('floors')}/floors.json`), 'utf8'));
const PART = need('part');
const FORM = typeof a.form === 'string' ? a.form : 'regular';
const OUT = need('out');
if (!OUT.startsWith('out/')) { console.error('bodies darks: --out is under out/ alone'); process.exit(1); }
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const TRIAL = typeof a.src === 'string';
if (TRIAL && !a.src.startsWith('out/')) { console.error('bodies darks: --src names a trial\'s sources under out/ alone'); process.exit(1); }
const PACK = TRIAL ? 'out/work/bodies/pack-trial' : 'out/work/bodies/pack';
if (TRIAL) rmSync(at(PACK), { recursive: true, force: true });
const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', TRIAL ? a.src : 'assets-src', '--out', PACK, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const stills = [];
try {
  rmSync(at(OUT), { recursive: true, force: true });
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    if (!cfg.windows[name]) throw new Error(`"${name}" is no window of the game`);
    if (!FLOORS[name]) throw new Error(`floors.json holds no floor of the window "${name}"`);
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
    await page.evaluate((b) => (b === null ? window.bodiesDev.load() : window.bodiesDev.load(b)), TRIAL ? `/${PACK}/` : null);
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    const still = (under, parts) => page.evaluate(([b, p, fl, w, pa]) => window.bodiesDev.outlineStill(b, p, fl, w, 'pair', pa), [[{ look: PART, form: FORM, x: 0, y: 0 }], cam.pxPerL, under, win, parts]);
    const grounds = [['black', 'black', 'be', null], ['white', 'white', 'be', null], ...Object.entries(FLOORS[name]).map(([floor, f]) => [floor, `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`, 'sbe', f.file])];
    for (const [ground, under, parts, floorFile] of grounds) {
      const s = await still(under, parts);
      const file = `${OUT}/${name}-${ground}.png`;
      if (!s.url.startsWith('data:image/png')) throw new Error(`${file}: the page gave no PNG (${s.width}x${s.height}; the page said: ${errors.join(' | ')})`);
      writeFileSync(at(file), pngBytes(s.url));
      stills.push({ file, window: name, ground, parts, floorFile, pxPerL: cam.pxPerL, zoom: cam.zoom, width: s.width, height: s.height, place: s.place, frames: s.frames });
    }
    console.log(`bodies darks: ${name}: ${PART} (${FORM}) alone at tick 0 on ${grounds.map(([g]) => g).join(', ')}; ${cam.pxPerL.toFixed(2)} px a L, zoom ${cam.zoom}`);
    if (errors.length) { failed = true; console.error(`bodies darks: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/STILLS.json`), JSON.stringify({ browser: version, drawing, seed, part: PART, form: FORM, src: TRIAL ? a.src : 'assets-src', pack: PACK, floors: `${a.floors}/floors.json`, stills }, null, 1) + '\n');
} catch (e) {
  failed = true;
  console.error(`bodies darks: ${e.stack ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
