// The stills of the Rallying Roar's gust, from the marks' dev page of a pack (dev/pack.html, the lay `gust`:
// dev/gust-lay.ts and dev/gust-hand.ts; the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3):
//   node src/world/marks/dev/gust-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land and window the same ring at the same place, the window on the ring's middle, as
// <land>-<window>-<shot>.png:
//   tell-today    the tell half run, nothing handed: the Roar as the game draws it today
//   tell-nobody   the same without the Warlord's STAND-IN: the sheet reads the stand-in from the picture
//   tell-NN       the tell NN hundredths run, the gust handed by hand: litter stirring at the banner's foot
//   tell-alone    the tell half run, handed, with no body on the foot: the litter about a banner alone
//   live-NN       the strike, the gust's front NN hundredths of its way, handed, guards of the pack in its way
//   today-NN      the same with nothing handed: the sheet reads the litter as what differs between the two
//   bare-NN, bare-today-NN   the same pair with no guards
//   near-NN, near-today-NN   the same pair, the window on the rider: the game's camera follows the knight
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/gust/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, the places on the screen of the ring's middle, the rider, the banner's foot,
// a point of the ring wall and each guard, and how many gusts the page handed, for the sheet (dev/gust-sheet.py), which reads
// everything it says of the gust from the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`gust still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/gust';
const PAGE = '/src/world/marks/dev/pack.html';
// The shots: the asking of the page for each.
const SHOTS = [];
SHOTS.push(['tell-today', { marks: 'tell', pack: 'none', share: 0.5 }]);
SHOTS.push(['tell-nobody', { marks: 'tell', pack: 'none', share: 0.5, nobody: true }]);
for (const pc of [20, 50, 80]) SHOTS.push([`tell-${pc}`, { marks: 'tell', pack: 'none', share: pc / 100, gust: true }]);
SHOTS.push(['tell-alone', { marks: 'tell', pack: 'none', share: 0.5, nobody: true, gust: true }]);
for (const pc of [15, 35, 55, 75, 95, 100]) {
  SHOTS.push([`live-${pc}`, { marks: 'live', pack: 'free', share: pc / 100, gust: true }]);
  SHOTS.push([`today-${pc}`, { marks: 'live', pack: 'free', share: pc / 100 }]);
}
SHOTS.push(['bare-55', { marks: 'live', pack: 'none', share: 0.55, gust: true }]);
SHOTS.push(['bare-today-55', { marks: 'live', pack: 'none', share: 0.55 }]);
SHOTS.push(['near-75', { marks: 'live', pack: 'free', share: 0.75, gust: true, near: true }]);
SHOTS.push(['near-today-75', { marks: 'live', pack: 'free', share: 0.75, near: true }]);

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
      for (const [shot, ask] of SHOTS) {
        const before = await page.evaluate(() => window.packDev.gustsHanded());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'gust', ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const handed = (await page.evaluate(() => window.packDev.gustsHanded())) - before;
        // The page hands the gust at each picture it draws where it is asked, and none where it is not.
        if (ask.gust ? handed === 0 : handed !== 0) throw new Error(`${shot}: the page handed ${handed} gusts`);
        facts.push({ file, land, window: name, width, height, shot, live: ask.marks === 'live', share: ask.share, gust: ask.gust === true, body: ask.nobody !== true, guards: ask.pack !== 'none', near: ask.near === true, enemies: loaded.enemies, hazards: loaded.hazards, pxPerL: loaded.pxPerL, middle: loaded.packs[0], rider: loaded.packs[1], banner: loaded.packs[2], wall: loaded.packs[3], guardsAt: loaded.packs.slice(4), handed, bytes: bytes.length, sha256: sha });
        console.log(`gust still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards (${handed} handed), ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`gust still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`gust still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`gust still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`gust still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`gust still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
