// A hit under the three words of the player's `flashing` (on, reduced, off) on a giant and on a small body,
// each alone through its own painter at 100 percent of each of the four windows (the manager's BUILD-47 and
// the lead's mail of Dec 4, 2026, 6:12 AM MT: under reduced the hit is a capped pulse in on's colour, plan.ts,
// reducedHitTint, and both painters lay it):
//   node src/world/bodies/dev/tint-still.mjs --seed <seed> --floors <folder>
//   --floors <folder>      the folder of floors.json (body-common/rim-proof.py floors): the palest and the
//                          darkest floor, cut at each window's px a L
//   --out out/work/bodies  another folder under out/ for what it writes
// The giant is drawn by the giants' own dev page (src/world/bodies/big/dev/, read and not edited here; as its
// hit.mjs asks it: the first key of the flinch with the flash's flag set), the small body by the bodies' page
// (the hit's first tick), both from the packs still.mjs makes (out/work/bodies/pack/), at each window's px a
// L with no zoom. It plays no run of the rules beyond the bodies' page's first tick, which says the px a L.
// THE GROUNDS. The giants' page lays no floor under a body, so every strip is drawn three times: on the strips'
// flat ground, on black and on white. A body drawn over black and over white says its own colour and how much
// of the ground shows through each pixel, and body-common/tint-proof.py lays it over a floor by that. The
// bodies' page can lay a floor: the small body is drawn on both floors too, and the proof holds the laid
// picture against the drawn one before it is believed.
// It writes tint-<body>-<window>-<ground>.png and TINT.json.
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
/** The four windows, by their names in config/showcase.json. */
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
if (typeof a.floors !== 'string') { console.error('bodies tint: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
/** The ground of the strips, as still.mjs has it. */
const GROUND = 0x626e24;
/** The words of `flashing`, in the order drawn (game-plan/GAME-PLAN-settings.md l.36). */
const WORDS = ['on', 'reduced', 'off'];
/** The flat grounds every strip is drawn on: the strips' own, and the two that say a body's own opacity. Levels of a picture, no numbers of the game. */
const GROUNDS = { flat: GROUND, black: 0x000000, white: 0xffffff };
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
const stills = [];
let failed = false;
const open = async (server, path, ready, width, height) => {
  if (!server.httpServer.listening) await server.listen();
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
const keep = (name, part, window, ground, s, more) => {
  const file = `${OUT}/tint-${name}-${window}-${ground}.png`;
  const bytes = pngBytes(s.url);
  writeFileSync(at(file), bytes);
  stills.push({ file, body: name, part, words: WORDS, window, zoom: 1, ground, groundRgb: GROUNDS[ground] ?? null, width: s.width, height: s.height, frames: s.frames, ...more, sha256: createHash('sha256').update(bytes).digest('hex') });
  console.log(`bodies tint: ${file}  ${s.width}x${s.height}  ${part}; ${WORDS.join(', ')}; ${more.pxPerL.toFixed(2)} px a L`);
};

const small = await serve(false, 'src/world/bodies/dev/index.html', '.vite');
const big = await serve(at('vite.config.ts'), 'src/world/bodies/big/dev/index.html', '.vite-big');
try {
  mkdirSync(at(OUT), { recursive: true });
  const cams = {};
  // the small body, by the bodies' page, a window a page: the hit's first tick under no word (the white
  // shape), reduced and off; on the three flat grounds and on the two floors
  const moments = WORDS.map((w) => (w === 'on' ? { hit: 0 } : { hit: 0, flashing: w }));
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const { page, context, errors } = await open(small, '/src/world/bodies/dev/index.html', () => Boolean(window.bodiesDev), width, height);
    await page.evaluate(() => window.bodiesDev.load());
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    cams[name] = cam;
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    const facts = { pxPerL: cam.pxPerL, basePxPerL: cam.basePxPerL, cameraZoom: cam.zoom, moments, page: 'src/world/bodies/dev/', windowWidthPx: width, windowHeightPx: height };
    for (const [ground, rgb] of Object.entries(GROUNDS)) {
      const s = await page.evaluate(([m, px, g, b, w]) => window.bodiesDev.strip(m, px, 1, g, 1, b, false, w), [moments, cam.pxPerL, rgb, SMALL, win]);
      keep('small', SMALL, name, ground, s, facts);
    }
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      const more = { floor: `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}` };
      const s = await page.evaluate(([m, px, g, b, w, mo]) => window.bodiesDev.strip(m, px, 1, g, 1, b, false, w, mo), [moments, cam.pxPerL, GROUND, SMALL, win, more]);
      keep('small', SMALL, name, floor, s, { ...facts, floor: f.file });
    }
    if (errors.length) { failed = true; console.error(`bodies tint: the bodies' page said (${name}): ${errors.join(' | ')}`); }
    await context.close();
  }
  // the giant, by the giants' page, at the same px a L of each window (its strip reads nothing of the page's size)
  {
    const look = BIG_KEYS[GIANT]?.look;
    if (!look) throw new Error(`src/world/bodies/big/keys.json holds no part ${GIANT}`);
    const { width, height } = cfg.windows[WINDOWS[0]];
    const g = await open(big, '/src/world/bodies/big/dev/index.html', () => Boolean(window.bigDev), width, height);
    await g.page.evaluate(([u]) => window.bigDev.load(u), [`/${OUT}/pack/`]);
    await g.page.evaluate(([id]) => window.bigDev.pick(id), [look]);
    const hit = (await g.page.evaluate(() => window.bigDev.moments())).find((m) => m.flash);
    if (!hit) throw new Error("the giants' page names no moment with a flash");
    const list = WORDS.map((w) => ({ ...hit, flashing: w, label: `${hit.label}, flashing ${w}` }));
    for (const name of WINDOWS) {
      const cam = cams[name];
      for (const [ground, rgb] of Object.entries(GROUNDS)) {
        const s = await g.page.evaluate(([m, px, gr, n]) => window.bigDev.strip(m, px, 1, gr, n), [list, cam.pxPerL, rgb, WORDS.length]);
        keep('giant', GIANT, name, ground, s, { pxPerL: cam.pxPerL, basePxPerL: cam.basePxPerL, cameraZoom: cam.zoom, moments: list, look, page: 'src/world/bodies/big/dev/', windowWidthPx: cfg.windows[name].width, windowHeightPx: cfg.windows[name].height });
      }
    }
    if (g.errors.length) { failed = true; console.error(`bodies tint: the giants' page said: ${g.errors.join(' | ')}`); }
    await g.context.close();
  }
  writeFileSync(at(`${OUT}/TINT.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, words: WORDS, grounds: GROUNDS, floors: `${a.floors}/floors.json`, stills }, null, 2) + '\n');
  console.log(`bodies tint: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await small.close();
  await big.close();
}
process.exit(failed ? 1 : 0);
