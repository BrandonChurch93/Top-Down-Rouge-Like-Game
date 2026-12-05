// The stills of the Fox's dust trail, from the marks' dev page of a pack (dev/pack.html, the lay `trail`:
// dev/trail-lay.ts and dev/trail-hand.ts; the lead's rulings of Dec 5, 2026, 3:56 AM MT, point 3, and 5:37 AM MT):
//   node src/world/marks/dev/trail-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land and window the same fight, as <land>-<window>-<shot>.png:
//   floor        no trail handed and the stand-in gone: the ring and the floor alone (the sheet reads the body against it)
//   today        no trail handed: the ring, the Runner's stand-in and the rider, as the game draws them today
//   open         the trail from the Runner in the open: straight from the rider, then along the wall
//   later        the same after the Runner rode 20 strides of its Run (a third of a second) along it
//   later-today  that moment with no trail handed
//   wall         after 45 strides: the Runner on the wall, the trail along it
//   wall-today   that moment with no trail handed
//   on           the first moment with the rider planted on the trail (the view is his)
//   on-today     that moment with no trail handed
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/trail/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, and where the Runner's place and every place of its trail lie on the screen,
// for the sheet (dev/trail-sheet.py), which reads everything it says of the dust from the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { toward } from './toward.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`trail still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/trail';
const PAGE = '/src/world/marks/dev/pack.html';
// The shots: the asking of the page for each, and the strides the Runner has ridden.
const SHOTS = [
  ['floor', { word: false, nobody: true }, 0],
  ['today', { word: false }, 0],
  ['open', {}, 0],
  ['later', { ridden: 20 }, 20],
  ['later-today', { ridden: 20, word: false }, 20],
  ['wall', { ridden: 45 }, 45],
  ['wall-today', { ridden: 45, word: false }, 45],
  ['on', { on: true }, 0],
  ['on-today', { on: true, word: false }, 0],
];

// `--toward <share>`: the land's one dust served at another lift toward white, for a sheet alone (dev/toward.mjs).
// `--only <shot,shot>`: those shots alone.
const lift = toward(a.toward);
if (typeof a.only === 'string') {
  const only = a.only.split(',');
  for (const o of only) if (!SHOTS.some((s) => s[0] === o)) { console.error(`trail still: there is no shot "${o}"`); process.exit(1); }
  SHOTS.splice(0, SHOTS.length, ...SHOTS.filter((s) => only.includes(s[0])));
}
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error', plugins: lift.plugins,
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
        const before = await page.evaluate(() => window.packDev.trailsHanded());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'trail', marks: 'none', pack: 'none', ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const handed = (await page.evaluate(() => window.packDev.trailsHanded())) - before;
        if ((handed > 0) !== (ask.word !== false)) throw new Error(`${shot}: the page handed ${handed} trails`);
        facts.push({ file, land, window: name, width, height, shot, ridden: left, word: ask.word !== false, on: ask.on === true, handed, enemies: loaded.enemies, hazards: loaded.hazards, pxPerL: loaded.pxPerL, runner: loaded.packs[0], path: loaded.packs.slice(1), bytes: bytes.length, sha256: sha });
        console.log(`trail still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`trail still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`trail still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`trail still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, toward: lift.share, stills: facts }, null, 1) + '\n');
  if (!lift.hit()) { failed = true; console.error('trail still: --toward was asked and the figure was not met in the source served'); }
  if (lift.share !== null) console.log(`trail still: the land's dust served ${lift.share} toward white (numbers.ts on the disk is untouched)`);
  console.log(`trail still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`trail still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
