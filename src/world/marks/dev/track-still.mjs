// The stills of the Bolt's track, from the marks' dev page of a pack (dev/pack.html, the lay `lane`, the lane
// `fan`: dev/lane-lay.ts, an elite Skirmisher's Fan Shot of land 1, three Bolt lines together; the lead's
// word of Dec 5, 2026, 1:19 PM MT: "the Bolts track red first, a sheet to me first"; GAME-PLAN-settings.md
// l.150 to l.159):
//   node src/world/marks/dev/track-still.mjs --windows wide,phoneUpright
// For each window and floor the same fan at the same place, a part of the drawn picture each (the three
// lines, their maker and a margin), as <window>-<floor>-<shot>.png:
//   floor            no mark and no body but the rider: the floor the sheet reads the paint against
//   maker            the Crossbowman and no mark
//   built-NN         the tell NN hundredths run, the lines as the game draws a Bolt line today (way B's band)
//   track-NN         the same tick, each line handed to the game's painter with the track's name (dev/chevron-hand.ts,
//                    the look `track`: numbers.ts, TRACK; the painter's child track.ts behind its lever)
//   m-built-NN, m-track-NN   the same pair with no body, for the sheet's measures
// HAND-SET: the state (the fan, its maker, the rider), and the kind `boltLine` on each line, which the
// Skirmisher's hand does not print today (dev/lane-lay.ts). The page is served by the pinned Vite from the
// source, with no build: nothing here is in dist/. The PNGs go to out/work/marks/track/ (git ignores it), with
// FACTS.json beside them for the sheet (dev/track-sheet.py), which reads everything it says of the paint from
// the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`track still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/track';
const PAGE = '/src/world/marks/dev/pack.html';
const LAND = 'LA1';
const LANE = 'fan';
// The sheet's own, no number of the game (dev/aid-still.mjs, PLACES: the pale and the dark piece of land 1's floor): the centre line's middle lies there.
const PLACES = { pale: { x: 2.2, y: -2.4 }, dark: { x: -1.0, y: 4.2 } };
// The five moments, in hundredths of the tell: the first frame, three between, the tell's last step.
const MOMENTS = [0, 25, 50, 75, 100];
// The part's reach, in L: beside every end of a line, and about the maker's feet left, right, up, down.
const BESIDE = 0.9;
const MAKER = [1.2, 1.2, 2.0, 0.8];

function shots() {
  const out = [['floor', { marks: 'none', pack: 'none' }], ['maker', { marks: 'none', pack: 'free' }]];
  for (const pc of MOMENTS) {
    const nn = String(pc).padStart(2, '0');
    for (const [pre, pack] of [['', 'free'], ['m-', 'none']]) {
      out.push([`${pre}built-${nn}`, { marks: 'tell', pack, share: pc / 100, word: false }]);
      out.push([`${pre}track-${nn}`, { marks: 'tell', pack, share: pc / 100, chevrons: 'track' }]);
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
        const before = await page.evaluate(() => window.packDev.chevronsHanded());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land: LAND, lay: 'lane', lane: LANE, place, ...ask });
        const px = loaded.pxPerL;
        const [mid, from, rider, ...ends] = loaded.packs;
        const lines = ends.slice(0, 3);
        if (lines.length !== 3) throw new Error(`${name}-${floor}-${shot}: the page told ${lines.length} far ends of the fan's lines`);
        const far = lines[0];
        const xs = [from.x, ...lines.map((p) => p.x)];
        const ys = [from.y, ...lines.map((p) => p.y)];
        const x0 = Math.min(...xs.map((v) => v - BESIDE * px), from.x - MAKER[0] * px);
        const x1 = Math.max(...xs.map((v) => v + BESIDE * px), from.x + MAKER[1] * px);
        const y0 = Math.min(...ys.map((v) => v - BESIDE * px), from.y - MAKER[2] * px);
        const y1 = Math.max(...ys.map((v) => v + BESIDE * px), from.y + MAKER[3] * px);
        const x = Math.max(0, Math.round(x0));
        const y = Math.max(0, Math.round(y0));
        const w = Math.min(width - x, Math.round(x1 - x0));
        const h = Math.min(height - y, Math.round(y1 - y0));
        const half = await page.evaluate((q) => window.packDev.laneHalfL(q), LANE);
        const bytes = pngBytes(await page.evaluate((q) => window.packDev.pngPart(q.x, q.y, q.w, q.h), { x, y, w, h }));
        const file = `${OUT}/${name}-${floor}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const handed = (await page.evaluate(() => window.packDev.chevronsHanded())) - before;
        // The page hands the track's name to each line in its tell at each picture it draws where it is asked, and never elsewhere.
        if (ask.chevrons === 'track' ? handed === 0 || handed % 3 !== 0 : handed !== 0) throw new Error(`${file}: the page handed ${handed} lines the track's name`);
        facts.push({
          file, window: name, width, height, pxPerL: px, floor, shot, marks: ask.marks, bodies: ask.pack !== 'none', share: ask.share ?? 0, track: ask.chevrons === 'track', handed,
          hz, tellTicks: tell, strikeTicks: strike, part: { x, y, w, h }, from: { x: from.x - x, y: from.y - y }, mid: { x: mid.x - x, y: mid.y - y }, far: { x: far.x - x, y: far.y - y },
          ends: lines.map((p) => ({ x: p.x - x, y: p.y - y })), rider: { x: rider.x - x, y: rider.y - y }, halfL: half,
          enemies: loaded.enemies, hazards: loaded.hazards, sha: createHash('sha256').update(bytes).digest('hex').slice(0, 16),
        });
        console.log(`track still: ${file} ${w}x${h} of ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards, ${handed} lines handed the track's name, ${bytes.length} bytes`);
        if (!proved && shot === 'track-50') {
          // The part against the whole picture, once a floor: the same state, the same px (the sheet holds them equal).
          const whole = pngBytes(await page.evaluate(() => window.packDev.png()));
          writeFileSync(at(`${OUT}/whole-${name}-${floor}.png`), whole);
          facts.push({ file: `${OUT}/whole-${name}-${floor}.png`, window: name, width, height, wholeOf: file, part: { x, y, w, h } });
          proved = true;
        }
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`track still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`track still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`track still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, places: PLACES, moments: MOMENTS, stills: facts }, null, 1));
  console.log(`track still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`track still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
