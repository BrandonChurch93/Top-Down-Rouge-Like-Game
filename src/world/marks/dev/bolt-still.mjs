// The stills of a bent bolt of three pieces painted as ONE line, from the marks' dev page of a pack
// (dev/pack.html, the lay `bolt`: dev/bolt-lay.ts and dev/bolt-hand.ts; bolt-one.ts; the lead's rule of
// Dec 5, 2026, 3:56 AM MT, point 3):
//   node src/world/marks/dev/bolt-still.mjs --lands LA5,LA2 --windows wide,phoneUpright
// For each land and window the same bolt, as <land>-<window>-<shot>.png:
//   floor        nothing laid: the floor and the rider alone (the sheet reads the marks against it)
//   today-early  no list handed: each piece whole, as the game draws them today; the first piece's tell a third run
//   one-early    the same tick, each piece handed the list and the one line's name
//   today-late, one-late    the first piece's tell nearly run
//   today-flown, one-flown  the first piece's tell run: it is live and so not on the ground; the other two stand
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/bolt/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, and where the bolt's mouth, its two joints, its tip and the rider lie on the
// screen, for the sheet (dev/bolt-sheet.py).
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`bolt still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA5'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/bolt';
const PAGE = '/src/world/marks/dev/pack.html';
// The shots: the asking of the page for each. The shares are the stills' own (of the first piece's tell).
const EARLY = 0.35;
const LATE = 0.85;
const SHOTS = [
  ['floor', { marks: 'none' }],
  ['today-early', { word: false, share: EARLY }],
  ['one-early', { share: EARLY }],
  ['today-late', { word: false, share: LATE }],
  ['one-late', { share: LATE }],
  ['today-flown', { word: false, share: 1, flown: 1 }],
  ['one-flown', { share: 1, flown: 1 }],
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
      for (const [shot, ask] of SHOTS) {
        const before = await page.evaluate(() => window.packDev.boltsHanded());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'bolt', marks: 'tell', pack: 'none', ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const handed = (await page.evaluate(() => window.packDev.boltsHanded())) - before;
        const asked = ask.marks !== 'none' && ask.word !== false;
        if ((handed > 0) !== asked) throw new Error(`${shot}: the page handed ${handed} pieces a list`);
        facts.push({ file, land, window: name, width, height, shot, word: asked, flown: ask.flown ?? 0, share: ask.share ?? 0, handed, hazards: loaded.hazards, pxPerL: loaded.pxPerL, places: loaded.packs.slice(0, -1), rider: loaded.packs[loaded.packs.length - 1], sha256: sha });
        console.log(`bolt still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${handed} handed, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`bolt still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`bolt still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`bolt still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`bolt still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`bolt still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
