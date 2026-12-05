// The stills of the falling block's growing shadow, from the marks' dev page of a pack (dev/pack.html, the
// lay `block`: dev/block-lay.ts; the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3):
//   node src/world/marks/dev/block-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land and window the same ring at the same place, as <land>-<window>-<shot>.png:
//   t00 t25 t50 t75 t95  the tell at that share run: the rider on the ring's middle at the lock, then riding
//                        out of it at his own speed
//   live                 the strike's first tick: the block lands
//   today50              t50 with no word on the ring: as the game draws it today
//   stays50 stays95      the rider stands where the ring locked on him
//   hover50 hover95      the Skylord's STAND-IN aloft over the ring's middle (the rider rides out)
//   hover-today50        hover50 with no word on the ring
//   bodies75             t75 with three bodies of the pack: two on the rim, one inside
//   today00 ... today-live, stays-today50, stays-today95, hover-today95
//                        the same moments with no word: the sheet reads the shadow as what differs
//   under50 under95      t50 and t95 with the shadow laid UNDER the wash (dev/block-under.ts): a sheet's
//                        alone, the other place it could lie (numbers.ts, DROP, PICK 50)
//   deeper25 deeper50 deeper95 deeper-hover95
//                        the shadow at the sheet's OFFER of a deeper strength (dev/block-under.ts): a
//                        sheet's alone, after the approved pictures of the airdrop ring
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/block/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, the ring's middle and the rider's place on the screen and the share asked,
// for the sheet (dev/block-sheet.py), which reads everything it says of the shadow from the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`block still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/block';
const PAGE = '/src/world/marks/dev/pack.html';
// The shots: the asking of the page for each, and the share of the tell run (null: the strike).
const SHOTS = [
  ['t00', { marks: 'tell', pack: 'none', share: 0 }, 0],
  ['t25', { marks: 'tell', pack: 'none', share: 0.25 }, 0.25],
  ['t50', { marks: 'tell', pack: 'none', share: 0.5 }, 0.5],
  ['t75', { marks: 'tell', pack: 'none', share: 0.75 }, 0.75],
  ['t95', { marks: 'tell', pack: 'none', share: 0.95 }, 0.95],
  ['live', { marks: 'live', pack: 'none', share: 1 }, null],
  ['today50', { marks: 'tell', pack: 'none', share: 0.5, word: false }, 0.5],
  ['stays50', { marks: 'tell', pack: 'none', share: 0.5, stays: true }, 0.5],
  ['stays95', { marks: 'tell', pack: 'none', share: 0.95, stays: true }, 0.95],
  ['hover50', { marks: 'tell', pack: 'none', share: 0.5, aloft: true }, 0.5],
  ['hover95', { marks: 'tell', pack: 'none', share: 0.95, aloft: true }, 0.95],
  ['hover-today50', { marks: 'tell', pack: 'none', share: 0.5, aloft: true, word: false }, 0.5],
  ['bodies75', { marks: 'tell', pack: 'free', share: 0.75 }, 0.75],
  ['today00', { marks: 'tell', pack: 'none', share: 0, word: false }, 0],
  ['today25', { marks: 'tell', pack: 'none', share: 0.25, word: false }, 0.25],
  ['today75', { marks: 'tell', pack: 'none', share: 0.75, word: false }, 0.75],
  ['today95', { marks: 'tell', pack: 'none', share: 0.95, word: false }, 0.95],
  ['today-live', { marks: 'live', pack: 'none', share: 1, word: false }, null],
  ['stays-today50', { marks: 'tell', pack: 'none', share: 0.5, stays: true, word: false }, 0.5],
  ['stays-today95', { marks: 'tell', pack: 'none', share: 0.95, stays: true, word: false }, 0.95],
  ['hover-today95', { marks: 'tell', pack: 'none', share: 0.95, aloft: true, word: false }, 0.95],
  ['under50', { marks: 'tell', pack: 'none', share: 0.5, under: true }, 0.5],
  ['under95', { marks: 'tell', pack: 'none', share: 0.95, under: true }, 0.95],
  ['deeper25', { marks: 'tell', pack: 'none', share: 0.25, deeper: true }, 0.25],
  ['deeper50', { marks: 'tell', pack: 'none', share: 0.5, deeper: true }, 0.5],
  ['deeper95', { marks: 'tell', pack: 'none', share: 0.95, deeper: true }, 0.95],
  ['deeper-hover95', { marks: 'tell', pack: 'none', share: 0.95, deeper: true, aloft: true }, 0.95],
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
        const before = await page.evaluate(() => window.packDev.shadesTurned());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'block', ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const turned = (await page.evaluate(() => window.packDev.shadesTurned())) - before;
        if ((turned > 0) !== (ask.under === true)) throw new Error(`${shot}: the page laid ${turned} shadows under the wash`);
        facts.push({ file, land, window: name, width, height, shot, share: left, live: ask.marks === 'live', word: ask.word !== false, stays: ask.stays === true, aloft: ask.aloft === true, under: ask.under === true, deeper: ask.deeper === true, enemies: loaded.enemies, hazards: loaded.hazards, pxPerL: loaded.pxPerL, middle: loaded.packs[0], rider: loaded.packs[1], bytes: bytes.length, sha256: sha });
        console.log(`block still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`block still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`block still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`block still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`block still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`block still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
