// The stills of the striped lingering patch, from the marks' dev page of a pack (dev/pack.html, the lay
// `patch`: dev/patch-lay.ts; the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3):
//   node src/world/marks/dev/patch-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land and window the same moment of the same four patches, as <land>-<window>-<shot>.png:
//   none       no mark (the floor and the rider)
//   tell       the patches in their tell, half run (the mark's own tell)
//   live-00    live, just laid; live-50, half their time gone; live-90, nine tenths gone (the three moments
//              of the fixture, research/round6/tools/mark_paint.py l.64, STEPS)
//   today-50   live-50 with no word on the patches: as the game draws them today
//   bodies-50  live-50 with three bodies of the pack standing on the patches
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/patch/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L and the middle of each patch on the screen, for the sheet (dev/patch-sheet.py),
// which reads everything it says of a mark from the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`patch still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/patch';
const PAGE = '/src/world/marks/dev/pack.html';
// The shots: the asking of the page for each, and the share of the live time gone (null: none is live).
const SHOTS = [
  ['none', { marks: 'none', pack: 'none' }, null],
  ['tell', { marks: 'tell', pack: 'none' }, null],
  ['live-00', { marks: 'live', pack: 'none', spent: 0 }, 0],
  ['live-50', { marks: 'live', pack: 'none', spent: 0.5 }, 0.5],
  ['live-90', { marks: 'live', pack: 'none', spent: 0.9 }, 0.9],
  ['today-50', { marks: 'live', pack: 'none', spent: 0.5, word: false }, 0.5],
  ['bodies-50', { marks: 'live', pack: 'free', spent: 0.5 }, 0.5],
];

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/marks/dev/pack.html'] },
  cacheDir: at('out/work/marks/.vite-pack'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;

try {
  mkdirSync(at(OUT), { recursive: true });
  const facts = [];
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
    // Nothing is asked of another site: a request that is not to this server is refused and counted.
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate(() => ({ shared: window.packDev.shared, land: window.packDev.land, faults: window.packDev.faults() }));
    if (!world.shared || !world.land) throw new Error(`the packs do not stand (shared ${world.shared}, la1 ${world.land}): ${world.faults.join(' | ')}`);
    for (const land of lands) {
      for (const [shot, ask, spent] of SHOTS) {
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'patch', ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        facts.push({ file, land, window: name, width, height, shot, spent, word: ask.word !== false && ask.marks !== 'none', enemies: loaded.enemies, hazards: loaded.hazards, pxPerL: loaded.pxPerL, patches: loaded.packs, bytes: bytes.length, sha256: sha });
        console.log(`patch still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`patch still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`patch still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`patch still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`patch still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`patch still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
