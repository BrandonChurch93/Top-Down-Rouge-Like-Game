// A hit under the three words of the player's `flashing` (on, reduced, off) on a giant and on a small body,
// each alone on the strips' flat ground through its own painter, at 100 and 400 percent of the wide window
// (the lead's mail of Dec 4, 2026, 5:16 AM MT, 4: the reduced hit's tint is the bodies' pick, plan.ts,
// reducedHitTint, and both painters lay it):
//   node src/world/bodies/dev/tint-still.mjs
//   --out out/work/bodies      another folder under out/ for what it writes
// The giant is drawn by the giants' own dev page (src/world/bodies/big/dev/, read and not edited here; as its
// hit.mjs asks it: the first key of the flinch with the flash's flag set), the small body by the bodies' page
// (the hit's first tick), both from the packs still.mjs makes (out/work/bodies/pack/), at the wide window's px a
// L with no zoom. It plays no run of the rules beyond the bodies' page's first tick, which says the px a L.
// It writes tint-<body>-<zoom>x.png and TINT.json; body-common/tint-proof.py lays them as one sheet.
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
const WINDOW = 'wide';
/** The ground of the strips, as still.mjs has it. */
const GROUND = 0x626e24;
/** The words of `flashing`, in the order drawn (game-plan/GAME-PLAN-settings.md l.36). */
const WORDS = ['on', 'reduced', 'off'];
/** The enlargements: the window's own size, and the lead's 400 percent. */
const ZOOMS = [1, 4];
const GIANT = 'body-la1-giant-boar-raider';
const SMALL = 'body-la1-boar-raider';
const BIG_KEYS = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts;

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', `${OUT}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const serve = (configFile, entry, cache) => createServer({
  configFile, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: [entry] }, cacheDir: at(`${OUT}/${cache}`),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const { width, height } = cfg.windows[WINDOW];
const stills = [];
let failed = false;
const open = async (server, path, ready) => {
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + path);
  await page.waitForFunction(ready, null, { timeout: 120000 });
  return { page, context, errors };
};
const keep = (name, part, zoom, s, more) => {
  const file = `${OUT}/tint-${name}-${zoom}x.png`;
  const bytes = pngBytes(s.url);
  writeFileSync(at(file), bytes);
  stills.push({ file, body: name, part, words: WORDS, window: WINDOW, zoom, width: s.width, height: s.height, frames: s.frames, ground: GROUND, ...more, sha256: createHash('sha256').update(bytes).digest('hex') });
  console.log(`bodies tint: ${file}  ${s.width}x${s.height}  ${part}; ${WORDS.join(', ')}; ${more.pxPerL.toFixed(2)} px a L`);
};

const small = await serve(false, 'src/world/bodies/dev/index.html', '.vite');
const big = await serve(at('vite.config.ts'), 'src/world/bodies/big/dev/index.html', '.vite-big');
try {
  mkdirSync(at(OUT), { recursive: true });
  // the small body, by the bodies' page: the hit's first tick under no word (the white shape), reduced and off
  {
    const { page, context, errors } = await open(small, '/src/world/bodies/dev/index.html', () => Boolean(window.bodiesDev));
    await page.evaluate(() => window.bodiesDev.load());
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(WINDOW)]);
    const moments = WORDS.map((w) => (w === 'on' ? { hit: 0 } : { hit: 0, flashing: w }));
    for (const zoom of ZOOMS) {
      const s = await page.evaluate(([m, px, z, g, b, win]) => window.bodiesDev.strip(m, px, z, g, 1, b, false, win), [moments, cam.pxPerL, zoom, GROUND, SMALL, { widthPx: width, heightPx: height, capRow: pageRowOf(WINDOW) }]);
      keep('small', SMALL, zoom, s, { pxPerL: cam.pxPerL, basePxPerL: cam.basePxPerL, cameraZoom: cam.zoom, moments, page: 'src/world/bodies/dev/' });
    }
    if (errors.length) { failed = true; console.error(`bodies tint: the bodies' page said: ${errors.join(' | ')}`); }
    await context.close();
    // the giant, by the giants' page, at the same px a L
    const look = BIG_KEYS[GIANT]?.look;
    if (!look) throw new Error(`src/world/bodies/big/keys.json holds no part ${GIANT}`);
    const g = await open(big, '/src/world/bodies/big/dev/index.html', () => Boolean(window.bigDev));
    await g.page.evaluate(([u]) => window.bigDev.load(u), [`/${OUT}/pack/`]);
    await g.page.evaluate(([id]) => window.bigDev.pick(id), [look]);
    const hit = (await g.page.evaluate(() => window.bigDev.moments())).find((m) => m.flash);
    if (!hit) throw new Error("the giants' page names no moment with a flash");
    const list = WORDS.map((w) => ({ ...hit, flashing: w, label: `${hit.label}, flashing ${w}` }));
    for (const zoom of ZOOMS) {
      const s = await g.page.evaluate(([m, px, z, gr, n]) => window.bigDev.strip(m, px, z, gr, n), [list, cam.pxPerL, zoom, GROUND, WORDS.length]);
      keep('giant', GIANT, zoom, s, { pxPerL: cam.pxPerL, basePxPerL: cam.basePxPerL, cameraZoom: cam.zoom, moments: list, look, page: 'src/world/bodies/big/dev/' });
    }
    if (g.errors.length) { failed = true; console.error(`bodies tint: the giants' page said: ${g.errors.join(' | ')}`); }
    await g.context.close();
  }
  writeFileSync(at(`${OUT}/TINT.json`), JSON.stringify({ browser: version, drawing, seed, window: WINDOW, words: WORDS, stills }, null, 2) + '\n');
  console.log(`bodies tint: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await small.close();
  await big.close();
}
process.exit(failed ? 1 : 0);
