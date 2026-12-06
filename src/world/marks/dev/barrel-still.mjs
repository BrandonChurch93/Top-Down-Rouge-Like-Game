// The stills of the Great Barrel's three fuse marks, from the marks' dev page of a pack (dev/pack.html, the
// lay `barrel`: dev/barrel-lay.ts; the lead's rulings of Dec 5, 2026, 3:56 AM MT, point 3, and 4:49 AM MT):
//   node src/world/marks/dev/barrel-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land and window the same ring at the same place, as <land>-<window>-<shot>.png:
//   none       no mark (the floor and the rider)
//   first      the first frame of a first loop's longer tell (the lay reads how much longer by name): the
//              time of more marks than the card counts still to run, the three marks whole
//   m3, m2, m1 the time of two marks and a half, of one and a half, of half a mark left: the third, the
//              second, the first mark half burnt
//   last       a tenth of the last mark's time left
//   live       the strike's first tick: the barrel bursts
//   today-m2   m2 with no word on the ring: as the game draws it today
//   bodies-m2  m2 with four bodies of the pack standing on the marks' line
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/barrel/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, the ring's middle on the screen and the marks' time asked, for the sheet
// (dev/fuse-sheet.py), which reads everything it says of a mark from the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`barrel still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/barrel';
const PAGE = '/src/world/marks/dev/pack.html';
// The shots: the asking of the page for each, and the time left to the burst in fuse marks (null: no tell, or the lay's own reckoning).
const SHOTS = [
  ['none', { marks: 'none', pack: 'none' }, null],
  ['first', { marks: 'tell', pack: 'none', first: true }, null],
  ['m3', { marks: 'tell', pack: 'none', left: 2.5 }, 2.5],
  ['m2', { marks: 'tell', pack: 'none', left: 1.5 }, 1.5],
  ['m1', { marks: 'tell', pack: 'none', left: 0.5 }, 0.5],
  ['last', { marks: 'tell', pack: 'none', left: 0.1 }, 0.1],
  ['live', { marks: 'live', pack: 'none' }, null],
  ['today-m2', { marks: 'tell', pack: 'none', left: 1.5, word: false }, 1.5],
  ['bodies-m2', { marks: 'tell', pack: 'free', left: 1.5 }, 1.5],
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
      for (const [shot, ask, left] of SHOTS) {
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'barrel', ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        facts.push({ file, land, window: name, width, height, shot, left, word: ask.word !== false && ask.marks !== 'none', enemies: loaded.enemies, hazards: loaded.hazards, pxPerL: loaded.pxPerL, middle: loaded.packs[0], bytes: bytes.length, sha256: sha });
        console.log(`barrel still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`barrel still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`barrel still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`barrel still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`barrel still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`barrel still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
