// The stills of THE LOOK OF A SPENT STRIKE, from the marks' dev page of a pack (dev/pack.html; dev/spent-hand.ts
// hands the contract's word and the look by hand; numbers.ts, SPENT; paint.ts, paintSpent; the lead's ruling
// of Dec 6, 2026, 3:30 PM MT and his rule of Dec 5, 3:56 AM MT, point 3):
//   node src/world/marks/dev/spent-still.mjs --lands LA5,LA2 --windows wide,phoneUpright
// For each land and window, as <land>-<window>-<shot>.png, EVERY PICTURE HELD STILL (the page's word `still`:
// the player's Screen shake handed as none, dev/pack.ts):
//   pair-floor                          the lay `pair` with its two packs and no mark
//   pair-tell, pair-live                a ring and a lane under two packs: half through their tell | in their strike, as the game draws it
//   pair-shell, pair-cold, pair-dark    the same strike handed as SPENT, in each of the three looks
//   v1-floor                            the lay `sweep` (Castellan Vane's swept cone V1, the lord's stand-in, the rider in the fan) with no mark
//   v1-tell, v1-live                    its tell's last moment | its strike part run, in the kept look (the part crossed at full)
//   v1-shell, v1-cold, v1-dark          that strike handed as SPENT: the whole fan as locked, in each of the three looks
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/spent/ (git ignores it), with FACTS.json beside them, for dev/spent-sheet.py.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`spent still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA5'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/spent';
const PAGE = '/src/world/marks/dev/pack.html';
// The stills' own: how much of the tell of the pair is run, and how much of the swept cone's strike.
const HALF = 0.5;
const RUN = 0.4;
const LOOKS = ['shell', 'cold', 'dark'];
const PAIR = { lay: 'pair', pack: 'free', still: true };
const V1 = { lay: 'sweep', sweep: 'V1', pack: 'none', edge: 'filled', lord: true, still: true };
const STRUCK = { marks: 'live', spent: RUN, part: true, strike: 'kept' };
const SHOTS = [
  ['pair-floor', { ...PAIR, marks: 'none' }, null],
  ['pair-tell', { ...PAIR, marks: 'tell', share: HALF }, null],
  ['pair-live', { ...PAIR, marks: 'live' }, null],
  ...LOOKS.map((look) => [`pair-${look}`, { ...PAIR, marks: 'live', spentLook: look }, look]),
  ['v1-floor', { ...V1, marks: 'none' }, null],
  ['v1-tell', { ...V1, marks: 'tell', share: 1 }, null],
  ['v1-live', { ...V1, ...STRUCK }, null],
  ...LOOKS.map((look) => [`v1-${look}`, { ...V1, ...STRUCK, spentLook: look }, look]),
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
      for (const [shot, ask, look] of SHOTS) {
        const before = await page.evaluate(() => window.packDev.spentHanded());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const handed = (await page.evaluate(() => window.packDev.spentHanded())) - before;
        if ((handed > 0) !== (look !== null)) throw new Error(`${shot}: the page handed ${handed} marks as spent`);
        facts.push({ file, land, window: name, width, height, shot, look, held: ask.still === true, handed, hazards: loaded.hazards, enemies: loaded.enemies, pxPerL: loaded.pxPerL, packs: loaded.packs, sha256: sha });
        console.log(`spent still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${handed} handed as spent, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`spent still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`spent still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`spent still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`spent still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`spent still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
