// The stills of a swept cone's edge, from the marks' dev page of a pack (dev/pack.html, the lay `sweep`:
// dev/sweep-lay.ts and dev/sweep-hand.ts; the mapper's row O1474; the lead's ruling of Dec 5, 2026, 3:56 AM
// MT: "red first on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST"):
//   node src/world/marks/dev/sweep-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land, window and card (V1 Gate Sweep, V5 Banner Reversal) the same cone at the same place, as
// <land>-<window>-<card>-<shot>.png:
//   floor          no mark at all: the floor the sheet reads the paint against
//   today-NN       the tell NN hundredths run, as the game draws the cone today (the crescent)
//   bare-NN        the same tick, the cone handed with the word of the sweep, the edge alone
//   filled-NN      the same tick, the edge with the fill behind it
//   live-NN        the strike NN hundredths run, as the rules lay it and the game draws it (no word reaches it)
// Reduce Motion's steps are not shot: the row's bit is the scene's to hand, and the painter's steps are held
// by its test (tests/world/marks/sweep.test.ts).
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/sweep/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, the places on the screen of the apex, the rider, the far end of the fan's
// middle line and of its two sides, and how many cones the page handed with the word, for the sheet
// (dev/sweep-sheet.py), which reads everything it says of the edge from the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`sweep still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const cards = typeof a.cards === 'string' ? a.cards.split(',') : ['V1', 'V5'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/sweep';
const PAGE = '/src/world/marks/dev/pack.html';
// The shares of the tell and of the strike the sheet shows.
const SHARES = [0, 25, 50, 75, 100];
const SPENT = [0, 50, 100];
const SHOTS = [['floor', { marks: 'none', pack: 'none' }]];
for (const pc of SHARES) {
  const nn = String(pc).padStart(2, '0');
  SHOTS.push([`today-${nn}`, { marks: 'tell', pack: 'none', share: pc / 100, word: false }]);
  SHOTS.push([`bare-${nn}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'bare' }]);
  SHOTS.push([`filled-${nn}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'filled' }]);
}
for (const pc of SPENT) SHOTS.push([`live-${String(pc).padStart(2, '0')}`, { marks: 'live', pack: 'none', spent: pc / 100, edge: 'filled' }]);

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
        const said = await page.evaluate((c) => window.packDev.sweepCard(c), card);
        for (const [shot, ask] of SHOTS) {
          const before = await page.evaluate(() => window.packDev.sweepsHanded());
          const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'sweep', sweep: card, ...ask });
          const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
          const file = `${OUT}/${land}-${name}-${card}-${shot}.png`;
          writeFileSync(at(file), bytes);
          const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
          const handed = (await page.evaluate(() => window.packDev.sweepsHanded())) - before;
          // The page hands the cone with the word at each picture of its tell it draws, where the word is asked, and never else.
          const wanted = ask.marks === 'tell' && ask.word !== false;
          if (wanted ? handed === 0 : handed !== 0) throw new Error(`${shot}: the page handed ${handed} cones with the word`);
          const [apex, rider, mid, enters, leaves] = loaded.packs;
          facts.push({ file, land, window: name, width, height, card, name: said.name, turn: said.turn, tellTicks: said.tell, strikeTicks: said.strike, shot, share: ask.share ?? null, spent: ask.spent ?? null, edge: wanted ? ask.edge : null, live: ask.marks === 'live', hazards: loaded.hazards, enemies: loaded.enemies, pxPerL: loaded.pxPerL, apex, rider, mid, enters, leaves, handed, sha256_16: sha });
          console.log(`sweep still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${handed} handed, ${bytes.length} bytes, sha256 ${sha}`);
        }
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`sweep still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`sweep still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`sweep still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`sweep still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`sweep still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
