// The stills of the Dead Fuse's neutral spark, from the marks' dev page of a pack (dev/pack.html, the lay
// `spark`: dev/spark-lay.ts and dev/spark-hand.ts; the lead's ruling of Dec 6, 2026, 6:58 AM MT: "a sheet
// first: the spark as built beside one or two cures at 100 and 300 percent on the palest and darkest floor,
// nothing wired"):
//   node src/world/marks/dev/spark-still.mjs --set floor --floors LA1.1 --windows wide
//   node src/world/marks/dev/spark-still.mjs --windows wide,phoneUpright --places <PLACES.json>
// --set floor: for each level and window the bare floor about the rider, as <level>-<window>-floor.png: the
// sheet's tool (dev/spark-sheet.py find) reads the darkest and the palest place of a pop's size from one and
// writes PLACES.json ({ "<name>": { floor, x, y } }, the level's id and the place in L of the world).
// --set sheet (the default): for each place of --places (the window looks at it), window and look (built: as
// the game paints the spark; pointed, small: the page's cures by hand) the same pops on the same ticks, as
// <name>-<window>-<look>-<shot>.png:
//   bare          no mark at all (once a floor and window: the floor the sheet reads the paint against)
//   link-NN       one link of a chain, NN ticks after its Sapper died: its first tick, the tick it goes off
//                 (the chain's delay over: its strike's first), its last tick
//   heap          the heap (dev/spark-lay.ts, heapOf), a delay and half a strike after its first pop died: the
//                 first ring in its strike, the second in its delay
//   washed        the same, a danger ring in its tell laid after the pops, half over them
// HAND-SET, every one: no Sapper stands, no body falls, no puff and no grit; the rules lay such pops, the
// page lays them by the same call. The page is served by the pinned Vite from the source, with no build:
// nothing here is in dist/. The PNGs go to out/work/marks/spark/ (git ignores it), with FACTS.json beside
// them: for each still the window, the pixels to one L, the place of the pop on the screen, the card's
// radius and ticks, and how many sparks the page laid in a cure.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`spark still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const floorOf = (id, name = id, place = null) => {
  const m = /^(LA\d+)\.(\d+)$/.exec(id);
  if (!m) { console.error(`spark still: "${id}" is no level id (as in LA1.1)`); process.exit(1); }
  return { id: name, floor: id, land: m[1], level: Number(m[2]), place };
};
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/spark';
// `--point-one`: the page at one pixel a point in every window, as it stood before MARKS 132 (pack.ts, `?point=one`), for a proof alone.
const PAGE = '/src/world/marks/dev/pack.html' + (a['point-one'] === true || a['point-one'] === 'true' ? '?point=one' : '');
const SET = typeof a.set === 'string' ? a.set : 'sheet';
if (!['sheet', 'floor'].includes(SET)) { console.error(`spark still: there is no set "${SET}": sheet, floor`); process.exit(1); }
if (SET === 'sheet' && typeof a.places !== 'string') { console.error('spark still: the set sheet asks --places <PLACES.json>'); process.exit(1); }
const floors = SET === 'floor'
  ? (typeof a.floors === 'string' ? a.floors.split(',') : ['LA1.1']).map((id) => floorOf(id))
  : Object.entries(JSON.parse(readFileSync(at(a.places), 'utf8'))).map(([name, p]) => floorOf(p.floor, name, { x: p.x, y: p.y }));
const LOOKS = typeof a.looks === 'string' ? a.looks.split(',') : ['built', 'pointed', 'small'];
const nn = (n) => String(n).padStart(2, '0');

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
    const card = await page.evaluate(() => window.packDev.sparkCard());
    const shoot = async (floor, look, shot, ask) => {
      const before = await page.evaluate(() => window.packDev.sparksHanded());
      const place = floor.place;
      const asked = { land: floor.land, level: floor.level, lay: 'spark', pack: 'none', marks: 'tell', ...(place ? { place } : {}), ...(look !== 'built' && look !== 'floor' ? { cure: look } : {}), ...ask };
      const loaded = await page.evaluate((q) => window.packDev.load(q), asked);
      const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
      const file = `${OUT}/${floor.id}-${name}-${look}-${shot}.png`.replace('-floor-floor', '-floor');
      writeFileSync(at(file), bytes);
      const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
      const handed = (await page.evaluate(() => window.packDev.sparksHanded())) - before;
      // The page lays a spark in a cure where a cure is asked and a pop stands, and never else.
      const wanted = asked.cure !== undefined && loaded.hazards > 0;
      if (wanted ? handed === 0 : handed !== 0) throw new Error(`${file}: the page laid ${handed} sparks in a cure`);
      facts.push({ file, name: floor.id, floor: floor.floor, window: name, width, height, look, shot, step: ask.step ?? null, hazards: loaded.hazards, handed, pxPerL: loaded.pxPerL, at: loaded.packs[0], place: place ?? null, card, sha });
      console.log(`spark still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${handed} in a cure, ${bytes.length} bytes, sha256 ${sha}`);
    };
    for (const floor of floors) {
      if (SET === 'floor') { await shoot(floor, 'floor', 'floor', { marks: 'none' }); continue; }
      await shoot(floor, 'built', 'bare', { marks: 'none' });
      const heapStep = card.delay + Math.floor(card.strike / 2);
      for (const look of LOOKS) {
        for (const step of [0, card.delay, card.delay + card.strike - 1]) await shoot(floor, look, `link-${nn(step)}`, { step, link: true });
        await shoot(floor, look, 'heap', { step: heapStep, heap: true });
        await shoot(floor, look, 'washed', { step: heapStep, heap: true, washed: true });
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`spark still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`spark still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`spark still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/${SET === 'floor' ? 'FLOORS' : 'FACTS'}.json`), JSON.stringify({ browser: version, drawing, set: SET, stills: facts }, null, 1) + '\n');
  console.log(`spark still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`spark still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
