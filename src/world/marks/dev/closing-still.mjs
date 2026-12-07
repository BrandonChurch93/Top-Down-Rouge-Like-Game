// The stills of A CLOSING WEDGE WITH AN OPEN HOLE, from the marks' dev page of a pack (dev/pack.html, the lay
// `closing`: dev/pack-places.ts, CLOSING; tests/world/marks/closing-hole.test.ts; the lead's order of Dec 6,
// 2026, 6:57 PM MT, and his rule of Dec 5, 3:56 AM MT: "a sheet ... TO ME FIRST"):
//   node src/world/marks/dev/closing-still.mjs --lands LA2 --windows wide,phoneUpright --out <folder>
// NO CARD OF THE GAME IS SUCH A BAND: each is a stand-in of this page, hand-set, a plain danger mark that
// nobody made. For each land, window and band (before, beyond, narrow), as <land>-<window>-<band>-<shot>.png,
// EVERY PICTURE HELD STILL (the page's word `still`: the player's Screen shake handed as none, dev/pack.ts):
//   floor   no mark at all: the floor the sheet reads the paint against
//   tell    the band in its tell, half run
//   live    the band in its strike
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/closing/ (git ignores it), with FACTS.json beside them, for
// dev/seen-hole-sheet.py (the same still of two revs of the source, and the floor beside each).
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`closing still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA2'];
const bands = typeof a.bands === 'string' ? a.bands.split(',') : ['before', 'beyond', 'narrow'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/closing';
const PAGE = '/src/world/marks/dev/pack.html';
const SHOTS = [['floor', { marks: 'none' }], ['tell', { marks: 'tell' }], ['live', { marks: 'live' }]];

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
      for (const band of bands) {
        for (const [shot, ask] of SHOTS) {
          const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'closing', band, pack: 'none', still: true, ...ask });
          const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
          const file = `${OUT}/${land}-${name}-${band}-${shot}.png`;
          writeFileSync(at(file), bytes);
          const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
          if (loaded.hazards !== (ask.marks === 'none' ? 0 : 1)) throw new Error(`${shot}: the page laid ${loaded.hazards} marks`);
          facts.push({ file, land, window: name, width, height, band, shot, held: true, hazards: loaded.hazards, enemies: loaded.enemies, pxPerL: loaded.pxPerL, packs: loaded.packs, sha256: sha });
          console.log(`closing still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${bytes.length} bytes, sha256 ${sha}`);
        }
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`closing still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`closing still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`closing still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`closing still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`closing still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
