// The stills of the Siege-Breaker Ogre's charge lane, from the marks' dev page of a pack (dev/pack.html, the
// lay `lane`, the lane `breaker`: dev/lane-lay.ts and dev/breaker-hand.ts; the lead's row of Dec 5, 2026,
// 8:05 PM MT: "Show the band as built beside the band with two chevrons at its front, at four moments of the
// tell (a quarter, a half, three quarters, the last step), the computer and the upright phone at 100
// percent, on the palest and the darkest floor of land 1, with the Ogre standing in it"):
//   node src/world/marks/dev/breaker-still.mjs --windows wide,phoneUpright
// For each window and floor the same lane at the same place, a part of the drawn picture each (the lane, the
// Ogre and a margin), as <window>-<floor>-<shot>.png:
//   floor            no mark and no body but the rider: the floor the sheet reads the paint against
//   ogre             the Ogre and no mark
//   built-NN         the tell NN hundredths run, the lane as the game draws it today (way B's band), the Ogre in it
//   two-NN           the same tick with the two chevrons laid at the band's front by hand (dev/breaker-hand.ts)
//   m-built-NN, m-two-NN   the same pair with no body, for the sheet's measures
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/. The PNGs go
// to out/work/marks/breaker/ (git ignores it), with FACTS.json beside them: for each still the window, the
// pixels to one L, the part, the places in the part of the lane's first end, its middle and the rider, the
// way of the lane, the ticks of its tell and how many chevrons the page laid by hand, for the sheet
// (dev/breaker-sheet.py), which reads everything it says of the paint from the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`breaker still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/breaker';
const PAGE = '/src/world/marks/dev/pack.html';
const LAND = 'LA1';
const LANE = 'breaker';
// The sheet's own, no number of the game (dev/aid-still.mjs, PLACES: the pale and the dark piece of land 1's floor): the lane's middle lies there.
const PLACES = { pale: { x: 2.2, y: -2.4 }, dark: { x: -1.0, y: 4.2 } };
// The four moments of the row, in hundredths of the tell: the last is the tell's last step.
const MOMENTS = [25, 50, 75, 100];
// The part's reach, in L: beside the lane's two ends, and about the Ogre's feet left, right, up, down.
const BESIDE = 1.5;
const OGRE = [1.6, 1.6, 2.6, 0.9];

function shots() {
  const out = [['floor', { marks: 'none', pack: 'none' }], ['ogre', { marks: 'none', pack: 'free' }]];
  for (const pc of MOMENTS) {
    const nn = String(pc).padStart(2, '0');
    for (const [pre, pack] of [['', 'free'], ['m-', 'none']]) {
      out.push([`${pre}built-${nn}`, { marks: 'tell', pack, share: pc / 100, word: false }]);
      out.push([`${pre}two-${nn}`, { marks: 'tell', pack, share: pc / 100, word: false, band: true }]);
    }
  }
  return out;
}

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
    const { hz, tell, strike } = await page.evaluate((q) => window.packDev.laneTicks(q), LANE);
    for (const [floor, place] of Object.entries(PLACES)) {
      let proved = false;
      for (const [shot, ask] of shots()) {
        const before = await page.evaluate(() => window.packDev.bandLaid());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land: LAND, lay: 'lane', lane: LANE, place, ...ask });
        const px = loaded.pxPerL;
        const [mid, from, rider] = loaded.packs;
        const far = { x: mid.x * 2 - from.x, y: mid.y * 2 - from.y };
        const long = Math.hypot(far.x - from.x, far.y - from.y);
        const u = { x: (far.x - from.x) / long, y: (far.y - from.y) / long };
        // The Ogre's feet: his hurt radius behind the lane's first end; the lane is that radius twice wide (dev/lane-lay.ts).
        const half = await page.evaluate((q) => window.packDev.laneHalfL(q), LANE);
        const halfPx = half * px;
        const feet = { x: from.x - u.x * halfPx, y: from.y - u.y * halfPx };
        const x0 = Math.min(from.x - BESIDE * px, far.x - BESIDE * px, feet.x - OGRE[0] * px);
        const x1 = Math.max(from.x + BESIDE * px, far.x + BESIDE * px, feet.x + OGRE[1] * px);
        const y0 = Math.min(from.y - BESIDE * px, far.y - BESIDE * px, feet.y - OGRE[2] * px);
        const y1 = Math.max(from.y + BESIDE * px, far.y + BESIDE * px, feet.y + OGRE[3] * px);
        const x = Math.max(0, Math.round(x0));
        const y = Math.max(0, Math.round(y0));
        const w = Math.min(width - x, Math.round(x1 - x0));
        const h = Math.min(height - y, Math.round(y1 - y0));
        const bytes = pngBytes(await page.evaluate((q) => window.packDev.pngPart(q.x, q.y, q.w, q.h), { x, y, w, h }));
        const file = `${OUT}/${name}-${floor}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const laid = (await page.evaluate(() => window.packDev.bandLaid())) - before;
        // The page lays the chevrons by hand at each picture of a tell it draws where it is asked, and never elsewhere.
        if (ask.band === true ? laid === 0 : laid !== 0) throw new Error(`${file}: the page laid ${laid} chevrons by hand`);
        facts.push({
          file, window: name, width, height, pxPerL: px, floor, shot, marks: ask.marks, bodies: ask.pack !== 'none', share: ask.share ?? 0, band: ask.band === true, laid,
          hz, tellTicks: tell, strikeTicks: strike, part: { x, y, w, h }, from: { x: from.x - x, y: from.y - y }, mid: { x: mid.x - x, y: mid.y - y }, far: { x: far.x - x, y: far.y - y },
          feet: { x: feet.x - x, y: feet.y - y }, rider: { x: rider.x - x, y: rider.y - y }, way: Math.atan2(u.y, u.x), longPx: long, halfL: half,
          enemies: loaded.enemies, hazards: loaded.hazards, sha: createHash('sha256').update(bytes).digest('hex').slice(0, 16),
        });
        console.log(`breaker still: ${file} ${w}x${h} of ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards, ${laid} chevrons by hand, ${bytes.length} bytes`);
        if (!proved && shot === 'two-50') {
          // The part against the whole picture, once a floor: the same state, the same px (the sheet holds them equal).
          const whole = pngBytes(await page.evaluate(() => window.packDev.png()));
          writeFileSync(at(`${OUT}/whole-${name}-${floor}.png`), whole);
          facts.push({ file: `${OUT}/whole-${name}-${floor}.png`, window: name, width, height, wholeOf: file, part: { x, y, w, h } });
          proved = true;
        }
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`breaker still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`breaker still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`breaker still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, places: PLACES, moments: MOMENTS, stills: facts }, null, 1));
  console.log(`breaker still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`breaker still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
