// The stills of THE VETERAN'S RING, THREE WAYS (the lead's order of Dec 4, 2026, 10:49 PM MT, for Brandon's eye: "A SHEET AND NOTHING
// BUILT ... one veteran of land 1 ... drawn by the game on the palest and the darkest floor of land 1, wide and upright phone, at 100
// and 300 percent, three ways side by side: (1) as built, the gold rim then the bone-white ring; (2) the second ring in the rim's own
// gold in place of the bone-white ...; (3) the bone-white ring at half its strength. Beside each a plain elite, so that the eye tells
// veteran from elite in each way. ... No code of the game moves for it.").
//   node src/world/bodies/dev/ring-way-still.mjs --seed <seed> --floors <folder of floors.json>
// The lever is the page's (dev.ts, outlineStill, RingHow): NOT BUILT, nothing of the game. Writes, under out/work/bodies/ringway/:
//   <way>-<window>-<floor>.png   the veteran and, beside it, the same elite plain, living, on land 1's painted floor
//   alone-<who>-<window>.png     a measure's stills: the veteran as built and the plain elite, each alone on flat black
//   RINGWAY.json                 what was laid and where
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = 'out/work/bodies/ringway';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
if (typeof a.floors !== 'string') { console.error('bodies ring ways: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
const WINDOWS = ['wide', 'phoneUpright'];
/** The three ways (dev.ts, RingHow). */
const WAYS = ['built', 'gold', 'half'];
/** PICK (the lead's "the Boar Raider elite or the Gargoyle Hound elite ..., your pick"): the Boar Raider elite, the first elite a rider meets. */
const ELITE = { look: 'body-la1-boar-raider-elite', form: 'elite' };
/** The page's own: how far apart the two stand, as a share of one's still alone (each stands clear of the other). */
const APART = 0.9;

// the page reads its packs from out/work/bodies/pack alone
const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const stills = [], alone = [];
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
let lines = null;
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
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    const still = (bodies, under, way) => page.evaluate(([b, p, fl, w, r]) => window.bodiesDev.outlineStill(b, p, fl, w, 'pair', 'sbe', r), [bodies, cam.pxPerL, under, win, way]);
    lines ??= await page.evaluate(() => window.bodiesDev.ringLines());

    // each alone on flat black: how wide one stands, and what the measure reads of the ring
    const one = {};
    for (const [who, veteran] of [['veteran', true], ['plain', false]]) {
      const s = await still([{ ...ELITE, x: 0, y: 0, veteran }], 'black', 'built');
      const file = `${OUT}/alone-${who}-${name}.png`;
      const bytes = pngBytes(s.url);
      writeFileSync(at(file), bytes);
      one[who] = s;
      alone.push({ file, who, window: name, pxPerL: cam.pxPerL, width: s.width, height: s.height, place: s.place, ringLays: s.ringLays, sha256: sha(bytes) });
    }
    if (one.veteran.ringLays === 0 || one.plain.ringLays !== 0) throw new Error(`the veteran laid ${one.veteran.ringLays} shapes of the ring's light line and the plain elite ${one.plain.ringLays}`);
    const gapL = Math.round(one.veteran.width * APART) / cam.pxPerL;
    // the veteran first, the plain elite beside it, both facing as the game faces a body by default
    const pair = [{ ...ELITE, x: 0, y: 0, id: 0, veteran: true }, { ...ELITE, x: gapL, y: 0, id: 1 }];
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      for (const way of WAYS) {
        const s = await still(pair, under, way);
        const file = `${OUT}/${way}-${name}-${floor}.png`;
        const bytes = pngBytes(s.url);
        writeFileSync(at(file), bytes);
        stills.push({ file, way, window: name, windowWidthPx: width, windowHeightPx: height, floor, floorFile: f.file, pxPerL: cam.pxPerL, cameraZoom: cam.zoom, zoom: cam.zoom, width: s.width, height: s.height, place: s.place, gapPx: gapL * cam.pxPerL, ringLays: s.ringLays, frames: s.frames, sha256: sha(bytes) });
        console.log(`bodies ring ways: ${file}  ${s.width}x${s.height}; ${s.ringLays} shapes of the ring's light line; ${cam.pxPerL.toFixed(2)} px a L`);
      }
    }
    if (errors.length) { failed = true; console.error(`bodies ring ways: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/RINGWAY.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, ways: WAYS, elite: ELITE, apart: APART, floors: `${a.floors}/floors.json`, lines, stills, alone }, null, 1));
  console.log(`bodies ring ways: ${version}, ${drawing}; ${stills.length} stills of the sheet, ${alone.length} of the measure`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
