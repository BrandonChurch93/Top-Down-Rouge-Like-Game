// The stills of THE LIVE FRONT OF A KEPT MARK, from the marks' dev page of a pack (dev/pack.html, the lay
// `front`: dev/front-lay.ts and dev/front-hand.ts; the lead's ruling of Dec 5, 2026, 3:56 AM MT: "red first
// on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST"):
//   node src/world/marks/dev/front-still.mjs --lands LA5,LA2 --windows wide,phoneUpright --cards G1,A2,A3,B2
// For each land, window and card the same mark at the same place, as <land>-<window>-<card>-<shot>.png:
//   floor          no mark at all: the floor the sheet reads the paint against
//   tell-NN        the tell NN hundredths run (0, 50, 100): the whole printed footprint
//   today-NN       the strike NN hundredths run, handed as the scene under this page hands it: the whole
//                  footprint live and no part (no front is shown)
//   strike-NN      the same tick, the front that hurts handed beside it (WorldItem.part)
// The strike's moments are the tool's own, a card each: its first tick, its last, and between them the
// moments at which the card's fronts stand apart (A3: the outer front half way, the harmless gap between
// the two beats, the inner front half way).
// A fan (G1, A2) has the land's own lord at its point (a stand-in for the card's lord on another lord's
// land); --nolord leaves him out. --only strike-50,today-50: of the shots, these alone (the floor is always shot).
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/front/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, the places on the screen of the mark's point or middle, of the rider and of
// the far end of its reach, and how many marks the page handed with a front, for the sheet
// (dev/front-sheet.py), which reads everything it says of the paint from the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`front still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA5', 'LA2'];
const cards = typeof a.cards === 'string' ? a.cards.split(',') : ['G1', 'A2', 'A3', 'B2'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/front';
const PAGE = '/src/world/marks/dev/pack.html';
const ONLY = typeof a.only === 'string' ? a.only.split(',') : null;
const TELL = [0, 50, 100];
// The strike's moments, a card each, in hundredths of its time (the tool's own: no number of the game).
const SPENT = { G1: [0, 50, 100], A2: [0, 50, 100], A3: [0, 20, 50, 80, 100], B2: [0, 50, 100] };
const nn = (pc) => String(pc).padStart(2, '0');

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
      for (const card of cards) {
        if (!SPENT[card]) throw new Error(`there is no card "${card}" of the fronts: ${Object.keys(SPENT).join(', ')}`);
        const said = await page.evaluate((c) => window.packDev.frontCard(c), card);
        const lord = !said.round && !a.nolord;
        const shots = [['floor', { marks: 'none' }]];
        for (const pc of TELL) shots.push([`tell-${nn(pc)}`, { marks: 'tell', share: pc / 100 }]);
        for (const pc of SPENT[card]) {
          shots.push([`today-${nn(pc)}`, { marks: 'live', spent: pc / 100, word: false }]);
          shots.push([`strike-${nn(pc)}`, { marks: 'live', spent: pc / 100 }]);
        }
        for (const [shot, given] of shots) {
          if (ONLY && shot !== 'floor' && !ONLY.includes(shot)) continue;
          const ask = { land, lay: 'front', front: card, pack: 'none', lord, ...given };
          const before = await page.evaluate(() => window.packDev.frontsHanded());
          const loaded = await page.evaluate((q) => window.packDev.load(q), ask);
          const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
          const file = `${OUT}/${land}-${name}-${card}-${shot}.png`;
          writeFileSync(at(file), bytes);
          const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
          const handed = (await page.evaluate(() => window.packDev.frontsHanded())) - before;
          // The page hands a front where the word is asked of a strike, and never else. (A strike's moment
          // at which no front is live, A3's gap between its beats, hands none: the sheet says so.)
          if (!(ask.marks === 'live' && ask.word !== false) && handed !== 0) throw new Error(`${shot}: the page handed ${handed} marks with a front`);
          const [middle, rider, far] = loaded.packs;
          facts.push({ file, land, window: name, width, height, card, name: said.name, round: said.round, reach: said.reach, hz: said.hz, tellTicks: said.tell, strikeTicks: said.strike, shot, share: ask.share ?? null, spent: ask.spent ?? null, live: ask.marks === 'live', word: ask.word !== false, lord, hazards: loaded.hazards, enemies: loaded.enemies, pxPerL: loaded.pxPerL, middle, rider, far, handed, sha256_16: sha });
          console.log(`front still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${handed} handed, ${bytes.length} bytes, sha256 ${sha}`);
        }
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`front still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`front still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`front still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`front still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`front still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
